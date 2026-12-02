<script>
/**
 * BaseCarousel — rangée horizontale avec flèches, réutilisée pour les acteurs et les recommandations.
 * Tâche M7 · Ruben
 *
 * Rangée qui défile horizontalement (souris, trackpad, doigt) avec scroll-snap.
 * Flèches façon Netflix : bandes en dégradé sur toute la hauteur, affichées seulement
 * quand il y a quelque chose à faire défiler (gauche cachée au début, droite cachée à la fin).
 * Ordi (souris) : défilement par page avec les flèches uniquement, comme Netflix.
 * Téléphone et iPad (doigt) : pas de flèches, on défile au doigt avec le scroll-snap.
 */
export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'BaseCarousel',

  // props : les données reçues du composant parent (on les lit, on ne les modifie pas)
  // ici : la liste à afficher (acteurs ou films)
  props: {
    items: { type: Array, required: true },
  },

  // data : les variables du composant ; quand elles changent, l'affichage se met à jour
  // ici : est-ce qu'on est au début / à la fin de la rangée (pour cacher la bonne flèche)
  data() {
    return {
      atStart: true, // au début : pas de flèche gauche
      atEnd: true, // à la fin (ou tout tient dans la largeur) : pas de flèche droite
      partial: [], // positions (index) des cases coupées au bord : ni zoom ni clic sur elles (ordi)
    }
  },

  // watch : surveille une valeur et exécute du code quand elle change
  // ici : quand la liste change (vraies données chargées, ou autre film ouvert),
  // on revient au début de la rangée et on recalcule les flèches
  watch: {
    items() {
      // $nextTick : attend que Vue ait affiché les nouvelles cases avant de mesurer
      this.$nextTick(() => {
        const track = this.$refs.track
        if (!track) return // sécurité : la rangée n'existe pas (liste vide → message à la place)
        // behavior: 'instant' : saut direct au début, sans animation (c'est une nouvelle liste)
        track.scrollTo({ left: 0, behavior: 'instant' })
        this.updateArrows()
      })
    },
  },

  // mounted : exécuté une fois, quand le composant vient d'apparaître dans la page
  mounted() {
    this.updateArrows()
    // Si on redimensionne la fenêtre, la largeur visible change : on recalcule
    window.addEventListener('resize', this.updateArrows)
  },

  // beforeUnmount : exécuté juste avant que le composant disparaisse (on quitte la fiche)
  beforeUnmount() {
    // On retire l'écouteur, sinon il continuerait de tourner pour rien
    window.removeEventListener('resize', this.updateArrows)
  },

  // methods : les fonctions du composant, appelées depuis le template (@click, @scroll…)
  methods: {
    /**
     * Mesures de la rangée, lues dans la page et le CSS :
     * step = une case + son espace, pad = petite marge de côté de la rangée (place pour le zoom),
     * peek = place laissée à gauche pour le bout du film d'avant,
     * perPage = combien de cases entières tiennent à côté de ce bout (au moins 1).
     */
    measure() {
      const track = this.$refs.track // la rangée
      const item = track.firstElementChild // la première case (toutes font la même largeur)
      const style = getComputedStyle(track)
      const gap = parseFloat(style.columnGap) || 0 // espace entre deux cases (CSS gap)
      const step = item.offsetWidth + gap
      const pad = parseFloat(style.paddingLeft) || 0 // padding de côté du CSS
      const peek = parseFloat(style.scrollPaddingLeft) || 0 // scroll-padding-left du CSS
      const perPage = Math.max(1, Math.floor((track.clientWidth - peek - pad + gap) / step))
      return { step, pad, peek, perPage }
    },

    /** Position (index) de la première case entière visible (0 au début de la rangée). */
    firstIndex() {
      const { step, pad, peek } = this.measure()
      const scrolled = this.$refs.track.scrollLeft
      return scrolled <= 0 ? 0 : Math.round((scrolled + peek - pad) / step)
    },

    /**
     * Fait défiler pour que la case n° index soit la première entière, avec le bout du film
     * d'avant visible à gauche (sous la flèche), comme Netflix. Index 0 = tout au début.
     */
    scrollToIndex(index) {
      const { step, pad, peek } = this.measure()
      const left = index <= 0 ? 0 : index * step + pad - peek
      this.$refs.track.scrollTo({ left, behavior: 'smooth' })
    },

    /** Flèche gauche : recule d'une page (autant de cases qu'il en tient en entier). */
    scrollPrev() {
      if (!this.$refs.track?.firstElementChild) return // sécurité : rangée vide
      const index = this.firstIndex() - this.measure().perPage
      // Si on arrive à la 1re ou 2e case, on revient tout au début (pas de mini-page d'une case)
      this.scrollToIndex(index <= 1 ? 0 : index)
    },

    /** Flèche droite : avance d'une page ; la case coupée à droite devient la première. */
    scrollNext() {
      if (!this.$refs.track?.firstElementChild) return // sécurité : rangée vide
      const first = this.firstIndex()
      // La première case coupée à droite = la première de partial qui vient après les cases entières
      let index = first + this.measure().perPage
      for (let i = 0; i < this.partial.length; i++) {
        if (this.partial[i] > first) {
          index = this.partial[i]
          break
        }
      }
      this.scrollToIndex(index)
    },

    /**
     * Regarde où en est le défilement et met à jour atStart, atEnd et les cases coupées (partial).
     * Appelée au chargement, à chaque défilement (@scroll) et quand la fenêtre change de taille.
     */
    updateArrows() {
      const track = this.$refs.track
      if (!track) return // sécurité : la rangée n'existe pas (encore)

      // scrollLeft = de combien de pixels on a déjà défilé depuis le début
      this.atStart = track.scrollLeft <= 0
      // scrollWidth = largeur totale de toutes les cases ; on est à la fin quand
      // ce qu'on a défilé + ce qu'on voit = tout (le - 1 évite les erreurs d'arrondi)
      this.atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1

      // Quelles cases ne sont pas en entier entre les lignes de la page ? On compare leurs
      // positions à l'écran (getBoundingClientRect) avec la rangée, sans sa marge de côté
      const box = track.getBoundingClientRect()
      const { pad } = this.measure()
      const left = box.left + pad
      const right = box.right - pad
      const partial = []
      for (let i = 0; i < track.children.length; i++) {
        const item = track.children[i].getBoundingClientRect()
        // Coupée si elle dépasse à gauche ou à droite (le 1 px évite les erreurs d'arrondi)
        if (item.left < left - 1 || item.right > right + 1) {
          partial.push(i)
        }
      }
      this.partial = partial
    },
  },
}
</script>

<template>
  <!-- 1. Le cadre : il contient tout le carrousel -->
  <div class="carousel">
    <!-- 2. Flèche gauche : cachée quand on est au début (v-if) ; @click appelle scrollPrev() -->
    <button
      v-if="!atStart"
      type="button"
      class="carousel__arrow carousel__arrow--prev"
      aria-label="Précédent"
      @click="scrollPrev"
    >
      <!-- Chevron en SVG : toujours parfaitement centré. aria-hidden : le lecteur d'écran lit l'aria-label -->
      <svg
        viewBox="0 0 24 24"
        width="28"
        height="28"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m15 18-6-6 6-6" />
      </svg>
    </button>

    <!-- 3. La rangée qui défile. ref="track" = son nom pour this.$refs.track ;
         @scroll : à chaque défilement, on recalcule quelles flèches afficher -->
    <div ref="track" class="carousel__track" @scroll="updateArrows">
      <!-- Une case par élément de la liste : v-for répète cette div pour chaque item de items
           (item = l'élément, index = sa position 0, 1, 2…).
           :key donne un identifiant unique à chaque case pour que Vue s'y retrouve quand la liste change :
           l'id TMDB, ou la position (index) s'il n'y a pas d'id.
           :class ajoute la classe carousel__item--partial seulement si la case est coupée au bord. -->
      <div
        v-for="(item, index) in items"
        :key="item.id ?? index"
        class="carousel__item"
        :class="{ 'carousel__item--partial': partial.includes(index) }"
      >
        <!-- Le contenu de la case : c'est le parent qui décide (acteur ou film) -->
        <slot :item="item" />
      </div>
    </div>

    <!-- 4. Flèche droite : cachée quand on est à la fin (v-if) ; @click appelle scrollNext() -->
    <button
      v-if="!atEnd"
      type="button"
      class="carousel__arrow carousel__arrow--next"
      aria-label="Suivant"
      @click="scrollNext"
    >
      <svg
        viewBox="0 0 24 24"
        width="28"
        height="28"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m9 18 6-6-6-6" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
/* Le cadre : sert de repère pour placer les flèches par-dessus */
.carousel {
  position: relative;
}

/* La rangée : les cases côte à côte, et on peut défiler de gauche à droite */
.carousel__track {
  display: flex; /* par défaut les div sont les unes sous les autres, avec flex elles sont côte à côte */
  gap: var(--gutter); /* espace entre les cases (24 px ordi, 16 px mobile) */
  overflow-x: auto; /* la rangée garde la largeur de la page ; quand ça dépasse, on peut défiler horizontalement */
  scroll-snap-type: x mandatory; /* lorsque le défilement s'arrête, il « s'aimante » au début d'une case */
  scroll-behavior: smooth; /* défilement en douceur (utile pour les flèches) */
  scrollbar-width: none; /* cache la barre de défilement grise */
  /* Un peu de place tout autour (16 px en haut/bas, 8 px sur les côtés) : l'affiche agrandie
     au survol peut dépasser un peu la ligne sans être coupée par overflow.
     La marge négative compense : les cartes restent alignées avec le reste de la page. */
  padding: 16px 8px;
  margin: -16px -8px;
  /* Après un défilement, l'aimantation laisse 8 + 48 px à gauche (marge + largeur de la flèche) :
     on y voit le bout du film d'avant, sous la flèche, comme Netflix */
  scroll-padding-left: 56px;
}

/* Une case : largeur fixe, pour que la dernière visible soit coupée (on devine la suite) */
.carousel__item {
  flex: 0 0 160px; /* chaque case fait exactement 160 px de large */
  /* min-width: 0 : sans ça, une case flex s'élargit pour faire tenir un titre long sur une ligne
     (titre en nowrap) au lieu de le couper avec « … » */
  min-width: 0;
  scroll-snap-align: start; /* c'est le début de chaque case qui « s'aimante » */
}

/* Les flèches façon Netflix : une bande sur toute la hauteur de la rangée, sur le bord */
.carousel__arrow {
  position: absolute; /* placées par rapport au cadre (.carousel est en position: relative) */
  top: 0; /* de tout en haut… */
  /* … jusqu'en bas. Le parent peut remonter le bas de la bande avec --carousel-arrow-bottom
     (ex. pour ne couvrir que les affiches, sans le titre en dessous) : le chevron reste centré
     sur la zone voulue. Par défaut 0 = toute la hauteur. */
  bottom: var(--carousel-arrow-bottom, 0);
  z-index: 3; /* au-dessus des cartes, même d'une carte survolée (z-index 2) */
  display: none; /* cachées par défaut (téléphone, iPad) ; affichées seulement sur ordi, voir en bas */
  align-items: center; /* centré verticalement */
  justify-content: center; /* centré horizontalement */
  width: 56px; /* 48 px dans la ligne + les 8 px de marge de la rangée */
  padding: 0;
  border: none;
  color: var(--cf-text);
  cursor: pointer;
}

/* Flèche gauche : dégradé du noir (bord) vers le transparent (centre) */
.carousel__arrow--prev {
  left: -8px; /* collée au vrai bord de la rangée (qui dépasse de 8 px) */
  background: linear-gradient(to right, rgb(11 14 19 / 0.9), transparent);
}

/* Flèche droite : même chose dans l'autre sens */
.carousel__arrow--next {
  right: -8px; /* collée au vrai bord de la rangée (qui dépasse de 8 px) */
  background: linear-gradient(to left, rgb(11 14 19 / 0.9), transparent);
}

/* Survol de la flèche : le chevron grossit un peu (transition = en douceur) */
.carousel__arrow svg {
  transition: transform 0.2s;
}

.carousel__arrow:hover svg {
  transform: scale(1.2);
}

/* Ordi (souris ou trackpad) : flèches visibles, et défilement uniquement par les flèches comme Netflix.
   hover: hover = l'appareil peut survoler ; pointer: fine = pointeur précis (pas un doigt).
   Téléphone et iPad ne remplissent pas ces conditions : pas de flèches, on défile au doigt. */
@media (hover: hover) and (pointer: fine) {
  .carousel__arrow {
    display: flex; /* pour centrer le chevron dans la bande */
  }

  .carousel__track {
    overflow-x: hidden; /* bloque le défilement au trackpad ; scrollBy() dans le code marche toujours */
  }

  /* Survol d'un film : seule l'affiche grossit (pas le titre ni la note), façon Netflix.
     :deep() est nécessaire car .poster est dans MediaCard, un autre composant (style scoped). */
  .carousel__item :deep(.poster) {
    transition: transform 0.25s ease;
    transform-origin: center bottom; /* grossit vers le haut : ne recouvre pas le titre en dessous */
  }

  .carousel__item:hover {
    position: relative; /* nécessaire pour que z-index fonctionne */
    z-index: 2; /* devant les cartes voisines (mais sous les flèches, z-index 3) */
  }

  .carousel__item:hover :deep(.poster) {
    transform: scale(1.02); /* grossit un peu */
  }

  /* Case coupée au bord : ignore la souris (pas de zoom, pas de clic), comme Netflix.
     pointer-events: none = le survol et le clic passent à travers, vers la flèche au-dessus. */
  .carousel__item--partial {
    pointer-events: none;
  }
}
</style>
