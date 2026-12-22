/**
 * Store de la recherche : la « boîte » partagée par toute la page de résultats.
 * SearchFilters écrit dedans, ResultsGrid / ResultsHeader / BasePagination lisent dedans.
 * Règle : l'URL (/recherche?q=dune&genre=878&annee=2021&tri=rating&page=2) est la source de vérité,
 * SearchView copie l'URL dans ce store puis appelle fetchResults().
 * Tâche F5 · Ruben (forme du store) — R3 · Ruben, FI4 · Arthur, T1/T2 · Ruben pour les actions.
 */
import { defineStore } from 'pinia'
import { searchMovies, getPopularMovies, discoverMovies } from '@/api/search'
import { sortMovies } from '@/utils/sortMovies'

export const useSearchStore = defineStore('search', {
  // STATE : les données partagées (comme data() dans un composant)
  state: () => ({
    query: '', // texte recherché, ex. 'dune'
    genre: null, // id TMDB du genre, ex. 878
    year: null, // ex. 2021
    sort: null, // null = défaut (pertinence avec texte, popularité sans texte)
    page: 1, // page de résultats affichée
    results: [], // films de la page (format commun MovieCard)
    totalResults: 0, // nombre total de films trouvés
    totalPages: 0, // nombre total de pages
    loading: false, // true pendant l'appel à TMDB (affiche les squelettes)
    error: null, // message d'erreur si l'appel échoue (affiche ErrorState)
    lastSearchUrl: null, // dernière adresse de recherche visitée, ex. '/recherche?q=dune&genre=878' (lien « Résultats » du fil d'Ariane)
  }),

  // GETTERS : des valeurs calculées à partir du state (comme computed)
  getters: {
    // true s'il y a au moins un filtre (genre ou année) : sert à afficher « Tout effacer »
    hasFilters: (state) => state.genre !== null || state.year !== null,
  },

  // ACTIONS : les fonctions du store (comme methods). Dans une action, this = le store
  actions: {
    /**
     * Charge les films correspondant à query et page, et les range dans le store.
     * Appelée par SearchView à chaque changement de l'adresse.
     * Tâche R3 · Ruben
     */
    async fetchResults() {
      // Début du chargement : on efface l'ancienne erreur
      this.loading = true
      this.error = null

      // try : on essaie l'appel ; si une erreur arrive, on passe dans catch
      try {
        // Avec du texte : recherche par titre et année, puis filtre par genre (FI4)
        // et tri (T2) de la page dans le navigateur.
        // Sans texte, avec un tri ou un filtre : /discover/movie (T1, FI4).
        // Sans rien (page d'accueil) : les films populaires.
        let response
        if (this.query) {
          response = await searchMovies(this.query, this.page, this.year)
          // /search/movie ne sait pas filtrer par genre : on garde nous-mêmes les bons films.
          // Limite connue : seuls les 20 films de la page sont filtrés, une page peut donc en
          // montrer moins, et totalResults compte tous les genres.
          // Number() : le genre vient de l'URL en texte ('878'), genreIds contient des nombres
          if (this.genre) {
            const genreId = Number(this.genre)
            response.results = response.results.filter((movie) => movie.genreIds.includes(genreId))
          }
          // /search/movie ne sait pas trier non plus : on trie nous-mêmes les films reçus
          response.results = sortMovies(response.results, this.sort)
        } else if (this.sort || this.genre || this.year) {
          response = await discoverMovies({
            genre: this.genre,
            year: this.year,
            sort: this.sort,
            page: this.page,
          })
        } else {
          response = await getPopularMovies(this.page)
        }

        // On range la réponse dans le store : les composants se mettent à jour tout seuls
        this.results = response.results
        this.totalResults = response.totalResults
        this.totalPages = response.totalPages
      } catch (e) {
        // On attrape l'erreur (wifi coupé, mauvais jeton…) et on garde le message pour ErrorState
        this.error = e.message
      } finally {
        // finally : dans tous les cas (réussite ou erreur), le chargement est terminé
        this.loading = false
      }
    },
  },
})
