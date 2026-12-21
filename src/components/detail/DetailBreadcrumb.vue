<script>
/**
 * DetailBreadcrumb — Accueil > Résultats > Titre du film, + bouton Retour.
 * Tâche M4 · Sellé
 *
 * Props : title
 * « Résultats » ramène à la dernière recherche (filtres conservés, gardée dans le store).
 * « Retour » revient à la page précédente si on vient du site, sinon à l'accueil.
 */
import { mapStores } from 'pinia'
import { useSearchStore } from '@/stores/search'

export default {
  name: 'DetailBreadcrumb',

  props: {
    title: { type: String, required: true },
  },

  computed: {
    ...mapStores(useSearchStore), // donne this.searchStore

    // Dernière recherche (avec ses filtres), ou la page de résultats simple s'il n'y en a pas
    resultsUrl() {
      return this.searchStore.lastSearchUrl ?? '/recherche'
    },
  },

  methods: {
    goBack() {
      // vue-router note dans l'historique la page d'où l'on vient (null si la fiche est la
      // première page ouverte : lien partagé, nouvel onglet…)
      const cameFromSite = window.history.state?.back != null
      if (cameFromSite) {
        this.$router.back() // l'URL des résultats contient déjà la recherche et les filtres
      } else {
        this.$router.push('/')
      }
    },
  },
}
</script>

<template>
  <div class="breadcrumb-bar">
    <button type="button" class="back" @click="goBack">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path
          d="M15 5l-7 7 7 7"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      Retour
    </button>

    <nav aria-label="Fil d'Ariane">
      <ol>
        <li><RouterLink to="/">Accueil</RouterLink></li>
        <li><RouterLink :to="resultsUrl">Résultats</RouterLink></li>
        <li class="current" aria-current="page">{{ title }}</li>
      </ol>
    </nav>
  </div>
</template>

<style scoped>
.breadcrumb-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-4);
  padding-block: var(--space-4);
}

.back {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  min-height: 44px; /* zone cliquable minimale (design.md) */
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--cf-border-2);
  border-radius: var(--radius);
  background: transparent;
  color: var(--cf-text);
  font: inherit;
  cursor: pointer;
}

.back:hover {
  background: var(--cf-surface-2);
}

.back:focus-visible,
a:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

ol {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  color: var(--cf-text-2);
}

li + li::before {
  content: '›';
  margin-right: var(--space-2);
  color: var(--cf-muted);
}

a {
  color: var(--cf-text-2);
  text-decoration: none;
}

a:hover {
  color: var(--cf-text);
  text-decoration: underline;
}

.current {
  color: var(--cf-text);
  font-weight: 600;
}
</style>
