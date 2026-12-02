<script>
/**
 * RecommendationsCarousel — films recommandés, en MediaCard dans un BaseCarousel.
 * Tâche M8 · Ruben
 *
 * Props : movies (MovieCard[])
 * TODO M8 : ne rien afficher si la liste est vide.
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
  <BaseCarousel v-slot="{ item }" :items="movies" class="recommendations-carousel">
    <MediaCard :item="item" />
  </BaseCarousel>
</template>

<style scoped>
/* Les flèches du carrousel ne couvrent que les affiches, pas le titre et la note en dessous
   (environ 60 px) : le chevron est ainsi centré sur l'affiche. */
.recommendations-carousel {
  --carousel-arrow-bottom: 60px;
}
</style>
