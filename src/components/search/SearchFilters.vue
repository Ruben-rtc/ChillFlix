<script>
/**
 * SearchFilters — filtres Genre et Année + liste « Trier par ».
 * Tâches FI3 · Ruben (filtres) et T1 · Ruben (tri)
 *
 * Chaque choix est écrit dans l'URL (?genre=878&annee=2021&page=1) ;
 * les valeurs affichées sont lues dans l'URL, pour être conservées au Retour.
 */

// mapStores (Pinia) : relie le store des genres au composant ; on l'utilise dans computed
// pour avoir this.genresStore (la liste des genres et l'action load())
import { mapStores } from 'pinia'

// useGenresStore : le store des genres (FI1) ; donné à mapStores pour remplir le menu Genre
import { useGenresStore } from '@/stores/genres'

// BaseSelect : la liste déroulante réutilisable (FI2) ; on l'importe ici pour l'utiliser
// 3 fois dans le template (Genre, Année, Trier par)
import BaseSelect from '@/components/ui/BaseSelect.vue'

// FIRST_YEAR : la plus vieille année proposée ; utilisée dans yearOptions pour arrêter la liste
const FIRST_YEAR = 1950

// export default : rend ce composant disponible aux autres fichiers (SearchView l'importe et l'affiche)
export default {
  // name : le nom du composant, affiché dans les Vue DevTools et les messages d'erreur
  name: 'SearchFilters',

  // components : déclare les composants utilisés dans le template.
  // Sans cette ligne, Vue ne saurait pas ce qu'est la balise <BaseSelect>
  components: { BaseSelect },

  // computed : valeurs calculées, recalculées automatiquement quand ce qu'elles lisent change ;
  // elles sont utilisées dans le template comme des variables (sans parenthèses)
  computed: {
    // donne this.genresStore, utilisé dans genreOptions et dans mounted
    ...mapStores(useGenresStore),

    // genreOptions : les choix du menu Genre, passés à <BaseSelect label="Genre"> (prop options).
    // Se met à jour tout seul quand le store reçoit les genres de TMDB
    genreOptions() {
      const options = [{ value: '', label: 'Tous les genres' }]
      for (let i = 0; i < this.genresStore.list.length; i++) {
        const genre = this.genresStore.list[i]
        // String() : l'URL contient du texte ('878'), les valeurs doivent être du même type
        options.push({ value: String(genre.id), label: genre.name })
      }
      return options
    },

    // yearOptions : les choix du menu Année (de l'année en cours à 1950),
    // passés à <BaseSelect label="Année">
    yearOptions() {
      const options = [{ value: '', label: 'Toutes les années' }]
      const currentYear = new Date().getFullYear()
      for (let year = currentYear; year >= FIRST_YEAR; year--) {
        options.push({ value: String(year), label: String(year) })
      }
      return options
    },

    // sortOptions : les choix du menu Trier par, passés à <BaseSelect label="Trier par">.
    // L'option vide = l'ordre par défaut : « Pertinence » avec un texte, « Popularité » sans texte
    sortOptions() {
      return [
        { value: '', label: this.$route.query.q ? 'Pertinence' : 'Popularité' },
        { value: 'rating', label: 'Mieux notés' },
        { value: 'date', label: 'Plus récents' },
        { value: 'title', label: 'Titre A → Z' },
      ]
    },

    // genre : le genre choisi, lu dans l'URL ($route.query = ce qu'il y a après le ?) ;
    // affiché par <BaseSelect label="Genre"> (prop model-value)
    genre() {
      return this.$route.query.genre ?? null
    },

    // year : l'année choisie, lue dans l'URL ; affichée par <BaseSelect label="Année">
    year() {
      return this.$route.query.annee ?? null
    },

    // sort : le tri choisi, lu dans l'URL (?tri=rating) ; affiché par <BaseSelect label="Trier par">
    sort() {
      return this.$route.query.tri ?? null
    },
  },

  // mounted : exécuté une fois, quand le composant apparaît dans la page
  mounted() {
    // charge les genres pour le menu Genre (le store n'appelle TMDB qu'une seule fois)
    this.genresStore.load()
  },

  // methods : les fonctions du composant, appelées depuis le template
  methods: {
    /**
     * Écrit un filtre dans l'URL et revient à la page 1.
     * Appelée par le template quand on change le Genre ou l'Année ;
     * le watch de SearchView voit le changement d'URL et relance la recherche.
     * @param {string} key   'genre', 'annee' ou 'tri' (nom du paramètre dans l'URL)
     * @param {string|null} value   la valeur choisie, ou null pour « Tous… »
     */
    updateFilter(key, value) {
      // on garde les autres paramètres de l'URL (q, tri…) et on revient à la page 1
      const query = { ...this.$route.query, page: 1 }

      if (value) {
        query[key] = value
      } else {
        delete query[key] // « Tous… » : on enlève le paramètre de l'URL
      }

      // path : on reste sur la même adresse (/ ou /recherche), seuls les paramètres changent
      this.$router.push({ path: this.$route.path, query })
    },
  },
}
</script>

<template>
  <!-- Les 3 listes, placées par le CSS (3 colonnes sur ordi, 1 sur mobile) -->
  <div class="search-filters">
    <!-- <BaseSelect> : le composant importé et déclaré dans components, affiché ici 3 fois.
         label et options sont ses props ; :model-value lit la valeur dans l'URL,
         @update:model-value l'écrit dans l'URL via updateFilter() ($event = la valeur choisie) -->
    <BaseSelect
      label="Genre"
      :options="genreOptions"
      :model-value="genre"
      @update:model-value="updateFilter('genre', $event)"
    />

    <BaseSelect
      label="Année"
      :options="yearOptions"
      :model-value="year"
      @update:model-value="updateFilter('annee', $event)"
    />

    <!-- Trier par (T1) : même principe, le tri est écrit dans l'URL (?tri=rating) -->
    <BaseSelect
      label="Trier par"
      :options="sortOptions"
      :model-value="sort"
      @update:model-value="updateFilter('tri', $event)"
    />
  </div>
</template>

<style scoped>
/* La rangée de filtres : 3 colonnes de même largeur */
.search-filters {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

/* Mobile : une colonne, les listes les unes sous les autres */
@media (max-width: 599px) {
  .search-filters {
    grid-template-columns: 1fr;
  }
}
</style>
