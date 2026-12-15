/**
 * Liste des genres de films, chargée une seule fois.
 * Tâche FI1 · Arthur
 */
import { defineStore } from 'pinia'
import { getMovieGenres } from '@/api/genres'

export const useGenresStore = defineStore('genres', {
  state: () => ({
    list: [], // [{ id: 878, name: 'Science-Fiction' }, …]
    loading: false, // true pendant l'appel à TMDB
    error: null, // message d'erreur si l'appel échoue
  }),

  getters: {
    // Donne le nom d'un genre à partir de son id : nameById(878) → 'Science-Fiction'.
    // Number(id) : l'id peut arriver en texte depuis l'URL ('878').
    // ?.name ?? '' : si le genre n'est pas trouvé, on renvoie un texte vide
    nameById: (state) => (id) => state.list.find((g) => g.id === Number(id))?.name ?? '',
  },

  actions: {
    /**
     * Charge la liste des genres depuis TMDB, une seule fois.
     * Peut être appelée par plusieurs composants (SearchFilters, ActiveFilters) sans danger :
     * - liste déjà remplie → on ne fait rien ;
     * - appel déjà en cours → on ne fait rien non plus (sinon deux composants montés
     *   en même temps lanceraient deux fois la même requête).
     */
    async load() {
      if (this.list.length > 0 || this.loading) return

      this.loading = true
      this.error = null

      try {
        this.list = await getMovieGenres()
      } catch (e) {
        // On garde le message : la liste reste vide et un prochain load() réessaiera
        this.error = e.message
      } finally {
        this.loading = false
      }
    },
  },
})
