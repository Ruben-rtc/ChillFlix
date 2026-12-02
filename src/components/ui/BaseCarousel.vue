<script>
/**
 * BaseCarousel — rangée horizontale avec flèches, réutilisée pour les acteurs et les recommandations.
 * Auteur : Ruben
 * Date : 02.12.2026
 *
 * Rangée qui défile horizontalement (souris, trackpad, doigt) avec scroll-snap,
 * et deux flèches qui font défiler d'une largeur visible. Flèches cachées sur mobile.
 */
export default {
  name: 'BaseCarousel',
  props: {
    items: { type: Array, required: true },
  },

  // methods : les fonctions du composant, appelées depuis le template (@click)
  methods: {
    /** Fonction de défilement vers la gauche avec une flèche gauche */
    scrollPrev() {
      const track = this.$refs.track // la rangée, avec ref="track" dans le template, $refs permet de récupérer le vrai élément HTML pour agir dessus en JavaScript
      track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' }) // track.clientWidth = largeur visible de la rangée en pixels; scrollBy = défilement en pixels relatif à la position actuelle (positif=droite, négatif=gauche)
    },

    /** Fonction de défilement vers la droite avec une flèche droite */
    scrollNext() {
      const track = this.$refs.track // la rangée, avec ref="track" dans le template
      track.scrollBy({ left: track.clientWidth, behavior: 'smooth' })
    },
  },
}
</script>

<template>
  <!-- 1. Le cadre : il contient tout le carrousel -->
  <div class="carousel">
    <!-- 2. Flèche gauche -->
    <button
      type="button"
      class="carousel__arrow carousel__arrow--prev"
      aria-label="Précédent"
      @click="scrollPrev"
    >
      <!-- @click = quand on clique, on appelle la méthode scrollPrev() -->
      ‹
    </button>

    <!-- 3. La rangée qui défile. ref="track" = son nom pour le JavaScript qu'on utilise dans methods avec this.$refs.track -->
    <div ref="track" class="carousel__track">
      <!-- Une case par élément de la liste : v-for répète cette div pour chaque item de items
     (item = l'élément, index = sa position 0, 1, 2…).
     :key donne un identifiant unique à chaque case pour que Vue s'y retrouve quand la liste change :
     l'id TMDB, ou la position (index) s'il n'y a pas d'id. -->
      <div v-for="(item, index) in items" :key="item.id ?? index" class="carousel__item">
        <!-- Le contenu de la case : c'est le parent qui décide (acteur ou film) -->
        <slot :item="item" />
      </div>
    </div>

    <!-- 4. Flèche droite -->
    <button
      type="button"
      class="carousel__arrow carousel__arrow--next"
      aria-label="Suivant"
      @click="scrollNext"
    >
      <!-- @click = quand on clique, on appelle la méthode scrollNext() -->
      ›
    </button>
  </div>
</template>

<style scoped>
/* Le cadre : sert de repère pour placer les flèches par-dessus (étape 5) */
.carousel {
  position: relative;
}

/* La rangée : les cases côte à côte, et on peut défiler de gauche à droite */
.carousel__track {
  display: flex; /* par défaut les div sont les unes sous les autres, avec flex elles sont côte à côte */
  gap: var(--gutter); /* espace entre les cases (24 px ordi, 16 px mobile) */
  overflow-x: auto; /* la rangée garde la largeur de la page, quand ça dépasse, ça déborde pas, mais on peut défiler horizontalement  */
  scroll-snap-type: x mandatory; /* lorsque le défilement s'arrête, il « s'aimante » au début d'une case */
  scroll-behavior: smooth; /* défilement en douceur (utile pour les flèches) */
  scrollbar-width: none; /* cache la barre de défilement grise */
}

/* Une case : largeur fixe, pour que la dernière visible soit coupée (on devine la suite) */
.carousel__item {
  flex: 0 0 160px; /*chaque case fait exactement 160 pixels de large, comme la page n'est souvent pas un multiple de 160, ça montre qu'il y a une suite (si il y en a une), pour inciter a défiler */
  scroll-snap-align: start; /* c'est le début de chaque case qui « s'aimante » */
}
</style>
