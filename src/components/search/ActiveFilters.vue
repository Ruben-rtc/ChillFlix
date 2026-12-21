<script>
/**
 * ActiveFilters — une FilterChip par filtre actif + lien « Tout effacer ».
 * Tâche FI5 · Sellé
 *
 * Les filtres sont lus dans l'URL (?genre=878&annee=2021) : l'URL est la source de vérité.
 * Retirer un filtre = changer l'URL ; SearchView voit le changement et relance la recherche.
 * Rien n'est affiché s'il n'y a aucun filtre.
 */
import { mapStores } from 'pinia'
import { useGenresStore } from '@/stores/genres'
import FilterChip from '@/components/ui/FilterChip.vue'

export default {
  name: 'ActiveFilters',

  components: { FilterChip },

  computed: {
    ...mapStores(useGenresStore), // donne this.genresStore

    // La liste des pastilles : [{ key: 'genre', label: 'Genre : Science-Fiction' }, …]
    chips() {
      const { genre, annee } = this.$route.query
      const chips = []

      if (genre) {
        // nameById renvoie '' tant que la liste des genres n'est pas chargée : on montre l'id
        const name = this.genresStore.nameById(genre) || genre
        chips.push({ key: 'genre', label: `Genre : ${name}` })
      }
      if (annee) {
        chips.push({ key: 'annee', label: `Année : ${annee}` })
      }
      return chips
    },
  },

  created() {
    // Pour afficher le nom du genre (le store ne recharge pas s'il est déjà rempli)
    this.genresStore.load()
  },

  methods: {
    // Retire un ou plusieurs paramètres de l'URL en gardant tous les autres (q, tri…)
    // On enlève aussi page : avec un filtre en moins, la page 3 n'existe peut-être plus.
    removeParams(keys) {
      const query = { ...this.$route.query }
      for (const key of [...keys, 'page']) delete query[key]
      this.$router.push({ path: this.$route.path, query })
    },

    clearAll() {
      this.removeParams(this.chips.map((chip) => chip.key))
    },
  },
}
</script>

<template>
  <div v-if="chips.length" class="active-filters">
    <FilterChip
      v-for="chip in chips"
      :key="chip.key"
      :label="chip.label"
      @remove="removeParams([chip.key])"
    />
    <button type="button" class="clear" @click="clearAll">Tout effacer</button>
  </div>
</template>

<style scoped>
.active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

/* Lien rouge : un <button> (il agit sur la page, il ne mène pas ailleurs) habillé en lien */
.clear {
  min-height: 44px; /* zone cliquable minimale (design.md) */
  padding: var(--space-1) var(--space-2);
  border: 0;
  border-radius: var(--radius-tag);
  background: transparent;
  color: var(--cf-red-text);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.clear:hover {
  text-decoration: underline;
}

.clear:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
</style>
