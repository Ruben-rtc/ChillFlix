<script>
/**
 * App — composant racine : le header, la page de l'adresse actuelle, puis le footer.
 */
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'

export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'App',
  // components : les composants utilisés dans le template (obligatoire en Options API)
  components: { AppHeader, AppFooter },
}
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="app-main">
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.app-main {
  flex: 1;
  /*padding-block: var(--space-8) var(--space-16);*/
}
</style>
