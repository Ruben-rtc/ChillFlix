<script>
/**
 * ResultsGrid — grille de MediaCard (5 colonnes ordi, 4 tablette, 2 mobile).
 * TMDB renvoie 20 films par page : 5, 4 et 2 colonnes donnent toujours des lignes complètes.
 * Tâche R7 · Sellé
 *
 * Lit le store « search » (results, loading) : this.searchStore dans le script,
 * searchStore dans le template.
 */
import { mapStores } from 'pinia'
import { useSearchStore } from '@/stores/search'
import MediaCard from '@/components/ui/MediaCard.vue'
import CardSkeleton from '@/components/ui/CardSkeleton.vue'

export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'ResultsGrid',

  // components : les composants utilisés dans le template (obligatoire en Options API)
  components: { MediaCard, CardSkeleton },

  // computed : des valeurs calculées à partir d'autres données, recalculées automatiquement
  computed: {
    // mapStores donne accès au store « search » sous le nom searchStore
    ...mapStores(useSearchStore),
  },
}
</script>

<template>
  <div class="results-grid">
    <template v-if="searchStore.loading">
      <CardSkeleton v-for="n in 20" :key="n" />
    </template>
    <template v-else>
      <MediaCard v-for="film in searchStore.results" :key="film.id" :item="film" />
    </template>
  </div>
</template>

<style scoped>
.results-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 32px 16px;
}

@media (min-width: 600px) {
  .results-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 32px 24px;
  }
}

/* Ordinateur : 5 colonnes (20 films = 4 lignes complètes, pas de trous sur la dernière ligne) */
@media (min-width: 1024px) {
  .results-grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
}
</style>
