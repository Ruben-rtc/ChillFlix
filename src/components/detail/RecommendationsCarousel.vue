<script>
/**
 * RecommendationsCarousel — films recommandés, en MediaCard dans un BaseCarousel.
 * Tâche M8 · Ruben
 *
 * Props : movies (MovieCard[])
 * S'il n'y a aucun film : un message à la place du carrousel.
 */
import BaseCarousel from '@/components/ui/BaseCarousel.vue'
import MediaCard from '@/components/ui/MediaCard.vue'

export default {
  name: 'RecommendationsCarousel',
  components: { BaseCarousel, MediaCard },
  props: {
    movies: { type: Array, required: true },
  },
}
</script>

<template>
  <!-- S'il y a au moins un film : le carrousel -->
  <BaseCarousel
    v-if="movies.length > 0"
    v-slot="{ item }"
    :items="movies"
    class="recommendations-carousel"
  >
    <MediaCard :item="item" />
  </BaseCarousel>

  <!-- Sinon : un message -->
  <p v-else class="recommendations-empty">Aucune recommandation pour ce film.</p>
</template>

<style scoped>
/* Les flèches du carrousel ne couvrent que les affiches, pas le titre et la note en dessous
   (environ 60 px) : le chevron est ainsi centré sur l'affiche. */
.recommendations-carousel {
  --carousel-arrow-bottom: 60px;
}

/* Message quand il n'y a aucune recommandation : texte gris, discret */
.recommendations-empty {
  margin: 0;
  color: var(--cf-text-2);
}
</style>
