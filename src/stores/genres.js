/**
 * Liste des genres de films, chargée une seule fois.
 * Store des genres : la liste des genres de films de TMDB, en français.
 * TMDB désigne les genres par des numéros (878 = Science-Fiction, 12 = Aventure…).
 *
 * La liste ne change jamais pendant la visite : on la demande à TMDB une seule fois.
 * Tâche FI1 · Arthur
 */
import { defineStore } from 'pinia'
import { getMovieGenres } from '@/api/genres'

// defineStore('genres', …) crée le store. 'genres' est son nom (visible dans les Vue DevTools).
// useGenresStore() permet ensuite d'y accéder depuis n'importe quel composant ou test.
export const useGenresStore = defineStore('genres', {
  // STATE : les données partagées (comme data() dans un composant)
  state: () => ({
    list: [], // [{ id: 878, name: 'Science-Fiction' }, …]
    loading: false, // true pendant l'appel à TMDB
    error: null, // message d'erreur si l'appel échoue
  }),

  // GETTERS : des valeurs calculées à partir du state (comme computed)
  getters: {
    // Donne le nom d'un genre à partir de son id : nameById(878) → 'Science-Fiction'.
    // Number(id) : l'id peut arriver en texte depuis l'URL ('878').
    // ?.name ?? '' : si le genre n'est pas trouvé, on renvoie un texte vide
    nameById: (state) => (id) => state.list.find((g) => g.id === Number(id))?.name ?? '',
  },

  // ACTIONS : les fonctions du store (comme methods). Dans une action, this = le store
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
