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
    }
  },

  // watch : surveille une valeur et exécute du code quand elle change
  // ici : quand la liste change (vraies données chargées), on recalcule les flèches
  watch: {
    items() {
      // $nextTick : attend que Vue ait affiché les nouvelles cases avant de mesurer
      this.$nextTick(this.updateArrows)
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
     * Calcule de combien de pixels avancer pour passer à la « page » suivante, comme Netflix :
     * on saute toutes les cases entièrement visibles, la case coupée devient la première.
     */
    pageWidth() {
      const track = this.$refs.track // la rangée
      const item = track.firstElementChild // la première case (toutes font la même largeur)
      if (!track || !item) return 0 // sécurité : la rangée ou la première case n'existe pas (encore)

      // gap = l'espace entre deux cases (lu dans le CSS, 24 px ordi / 16 px mobile)
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      // step = une case + son espace
      const step = item.offsetWidth + gap
      // perPage = combien de cases entières tiennent dans la largeur visible (au moins 1)
      const perPage = Math.max(1, Math.floor((track.clientWidth + gap) / step))

      return perPage * step
    },

    /** Flèche gauche : recule d'une page (toutes les cases visibles). */
    scrollPrev() {
      this.$refs.track.scrollBy({ left: -this.pageWidth(), behavior: 'smooth' })
    },

    /** Flèche droite : avance d'une page (toutes les cases visibles). */
    scrollNext() {
      this.$refs.track.scrollBy({ left: this.pageWidth(), behavior: 'smooth' })
    },

    /**
     * Regarde où en est le défilement et met à jour atStart / atEnd.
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
           l'id TMDB, ou la position (index) s'il n'y a pas d'id. -->
      <div v-for="(item, index) in items" :key="item.id ?? index" class="carousel__item">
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
  padding-block: 16px;
  margin-block: -16px; /* remonte le padding pour que la rangée touche le haut et le bas du cadre */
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
  z-index: 1; /* au-dessus des cartes */
  display: none; /* cachées par défaut (téléphone, iPad) ; affichées seulement sur ordi, voir en bas */
  align-items: center; /* centré verticalement */
  justify-content: center; /* centré horizontalement */
  width: 48px;
  padding: 0;
  border: none;
  color: var(--cf-text);
  cursor: pointer;
}

/* Flèche gauche : dégradé du noir (bord) vers le transparent (centre) */
.carousel__arrow--prev {
  left: 0;
  background: linear-gradient(to right, rgb(11 14 19 / 0.9), transparent);
}

/* Flèche droite : même chose dans l'autre sens */
.carousel__arrow--next {
  right: 0;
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
    z-index: 2; /* devant les cartes voisines et les flèches */
  }

  .carousel__item:hover :deep(.poster) {
    transform: scale(1.02); /* grossit un peu */
  }

  /* Le premier grossit vers la droite et le dernier vers la gauche, pour ne pas sortir du bord */
  .carousel__item:first-child :deep(.poster) {
    transform-origin: left bottom;
  }

  .carousel__item:last-child :deep(.poster) {
    transform-origin: right bottom;
  }
}
</style>
