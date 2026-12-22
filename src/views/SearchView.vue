<script>
/**
 * Page de résultats : /recherche?q=…&genre=…&annee=…&tri=…&page=…
 * Cette page ASSEMBLE seulement : chaque morceau est un composant avec sa propre tâche.
 * Les données passent par le store « search » (src/stores/search.js) :
 * this.searchStore dans le script, searchStore dans le template.
 */
import { mapStores } from 'pinia'
import { useSearchStore } from '@/stores/search'
import ResultsHeader from '@/components/search/ResultsHeader.vue'
import SearchFilters from '@/components/search/SearchFilters.vue'
import ActiveFilters from '@/components/search/ActiveFilters.vue'
import ResultsGrid from '@/components/search/ResultsGrid.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorState from '@/components/ui/ErrorState.vue'

export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'SearchView',

  // components : les composants utilisés dans le template (obligatoire en Options API)
  // ici : les morceaux de la page
  components: {
    ResultsHeader,
    SearchFilters,
    ActiveFilters,
    ResultsGrid,
    BasePagination,
    EmptyState,
    ErrorState,
  },

  // computed : des valeurs calculées à partir d'autres données, recalculées automatiquement
  computed: {
    ...mapStores(useSearchStore), // donne this.searchStore
  },

  // watch : surveille une valeur et exécute du code quand elle change
  // L'option watch surveille l'adresse du navigateur : ce qu'il y a après le ? (q, page…)
  // Tâche R3 · Ruben
  watch: {
    '$route.query': {
      handler(newQuery) {
        // 1. Le texte cherché : ?? '' → s'il n'y a pas de q dans l'adresse, on met un texte vide
        this.searchStore.query = newQuery.q ?? ''

        // 2. La page en nombre : dans l'adresse c'est du texte ('2').
        //    || 1 → si ce n'est pas un nombre valide, ou s'il n'y a pas de page, on prend 1
        this.searchStore.page = Number(newQuery.page) || 1

        // 3. Le tri : ?tri=rating → 'rating' ; pas de tri dans l'adresse → null (ordre par défaut)
        this.searchStore.sort = newQuery.tri ?? null

        // 4. Les filtres : ?genre=878&annee=2021 ; pas de filtre dans l'adresse → null
        this.searchStore.genre = newQuery.genre ?? null
        this.searchStore.year = newQuery.annee ?? null

        // 5. On charge les films : recherche, tri/filtres ou populaires (action du store)
        this.searchStore.fetchResults()
      },
      immediate: true, // Vue exécute le handler une première fois quand la page se crée
    },
  },

  // methods : les fonctions du composant, appelées depuis le template (@click, @submit…)
  methods: {
    /**
     * Appelée par BasePagination quand on clique sur une page.
     * Tâche R8 · Arthur
     * On change seulement « page » dans l'URL et on garde le reste (q, genre, annee, tri).
     * C'est le watch ci-dessus qui voit le changement d'URL et recharge les résultats.
     */
    async onPageChange(page) {
      // ...this.$route.query copie les paramètres actuels, puis on remplace seulement page
      await this.$router.push({
        path: this.$route.path,
        query: { ...this.$route.query, page: page },
      })

      // Remonter en haut pour voir les premiers résultats de la nouvelle page
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },

    /**
     * Appelée par EmptyState au clic sur « Réinitialiser les filtres ».
     * Tâche FI4 · Arthur
     * On retire genre et annee de l'URL (et page, qui n'existe peut-être plus) et on garde q et tri.
     * C'est le watch ci-dessus qui voit le changement d'URL et recharge les résultats.
     */
    resetFilters() {
      const query = { ...this.$route.query }
      delete query.genre
      delete query.annee
      delete query.page
      this.$router.push({ path: this.$route.path, query })
    },
  },
}
</script>

<template>
  <div class="container search-view">
    <ResultsHeader />
    <SearchFilters />
    <ActiveFilters />

    <ErrorState
      v-if="searchStore.error"
      :message="searchStore.error"
      @retry="searchStore.fetchResults()"
    />
    <EmptyState
      v-else-if="!searchStore.loading && searchStore.results.length === 0"
      @reset="resetFilters"
    />
    <ResultsGrid v-else />

    <BasePagination
      :page="searchStore.page"
      :total-pages="searchStore.totalPages"
      @change="onPageChange"
    />
  </div>
</template>

<style scoped>
.search-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}
</style>
