<script>
/**
 * BaseCarousel — rangée horizontale avec flèches, réutilisée pour les acteurs et les recommandations.
 * Tâche M7 · Ruben
 *
 * Props : items — Slot : chaque élément, ex. <BaseCarousel :items="x" v-slot="{ item }">…</BaseCarousel>
 * TODO M7 : overflow-x: auto + scroll-snap ; flèches gauche/droite (scrollBy) cachées sur mobile.
 */
export default {
  name: 'BaseCarousel',
  props: {
    items: { type: Array, required: true },
  },
}
</script>

<template>
  <!-- 1. Le cadre : il contient tout le carrousel -->
  <div class="carousel">
    <!-- 2. Flèche gauche -->
    <button type="button" class="carousel__arrow carousel__arrow--prev" aria-label="Précédent">
      ‹
    </button>

    <!-- 3. La rangée qui défile. ref="track" = son nom pour le JavaScript (étape 4) -->
    <div ref="track" class="carousel__track">
      <!-- Une case par élément de la liste -->
      <div v-for="(item, index) in items" :key="item.id ?? index" class="carousel__item">
        <!-- Le contenu de la case : c'est le parent qui décide (acteur ou film) -->
        <slot :item="item" />
      </div>
    </div>

    <!-- 4. Flèche droite -->
    <button type="button" class="carousel__arrow carousel__arrow--next" aria-label="Suivant">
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
  display: flex; /* met les cases en ligne au lieu de les empiler */
  gap: var(--gutter); /* espace entre les cases (24 px ordi, 16 px mobile) */
  overflow-x: auto; /* si ça dépasse : barre de défilement horizontale (molette, trackpad, doigt) */
  scroll-snap-type: x mandatory; /* le défilement « s'aimante » au début d'une case */
  scroll-behavior: smooth; /* défilement en douceur (utile pour les flèches) */
  scrollbar-width: none; /* cache la barre de défilement grise */
}

/* Une case : largeur fixe, pour que la dernière visible soit coupée (on devine la suite) */
.carousel__item {
  flex: 0 0 160px; /* ne grandit pas, ne rétrécit pas, fait toujours 160 px */
  scroll-snap-align: start; /* c'est le début de chaque case qui « s'aimante » */
}
</style>
