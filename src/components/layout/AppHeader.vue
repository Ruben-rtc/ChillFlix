<script>
/**
 * AppHeader — barre du haut, collée en haut au défilement (72 px).
 * Tâche F4 · Sellé
 *
 * Logo ChillFlix à gauche (lien vers '/'), recherche au centre (SearchBar, tâche R4 · Ruben).
 * Pas de bouton « Mon compte » : l'application n'a pas de comptes utilisateurs.
 */
import SearchBar from '@/components/layout/SearchBar.vue'

export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'AppHeader',
  // components : les composants utilisés dans le template (obligatoire en Options API)
  // ici : la barre de recherche, placée au centre du header
  components: { SearchBar },
}
</script>

<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <RouterLink to="/" class="app-header__logo" aria-label="ChillFlix, retour à l'accueil">
        ChillFlix
      </RouterLink>

      <div class="app-header__search"><SearchBar /></div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  height: var(--header-height);
  background: var(--cf-header);
  border-bottom: 1px solid var(--cf-border);
}

.app-header__inner {
  display: flex;
  align-items: center;
  gap: var(--gutter);
  height: 100%;
}

.app-header__logo {
  flex: none;
  display: inline-flex; /* + min-height : zone cliquable de 44 px (design.md) */
  align-items: center;
  min-height: 44px;
  color: var(--cf-red);
  font-family: var(--font-title);
  font-size: 24px;
  font-weight: 700;
  line-height: 32px;
  letter-spacing: -0.01em;
}

.app-header__search {
  flex: 1;
  min-width: 0;
  max-width: 560px;
  margin-inline: auto;
}
</style>
