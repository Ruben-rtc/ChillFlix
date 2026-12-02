/**
 * Liste des genres de films, chargée une seule fois.
 * Tâche FI1 · Arthur
 */
import { defineStore } from 'pinia'

export const useGenresStore = defineStore('genres', {
  state: () => ({
    list: [], // [{ id: 878, name: 'Science-Fiction' }, …]
  }),

  getters: {
    // Donne le nom d'un genre à partir de son id : nameById(878) → 'Science-Fiction'.
    // Number(id) : l'id peut arriver en texte depuis l'URL ('878').
    // ?.name ?? '' : si le genre n'est pas trouvé, on renvoie un texte vide
    nameById: (state) => (id) => state.list.find((g) => g.id === Number(id))?.name ?? '',
  },

  actions: {
    async load() {
      // TODO FI1 : si list est déjà rempli, ne rien faire ; sinon list = await getMovieGenres()
    },
  },
})
