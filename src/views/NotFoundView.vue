<script>
/** Page 404 : adresse inconnue. */
export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'NotFoundView',
}
</script>

<template>
  <div class="container not-found">
    <h1>Page introuvable</h1>
    <p>Cette adresse n'existe pas.</p>
    <RouterLink to="/" class="not-found__link">Retour à l'accueil</RouterLink>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-block: var(--space-16);
}

.not-found__link {
  align-self: flex-start; /* le lien ne s'étire plus sur toute la largeur */
  display: inline-flex;
  align-items: center;
  min-height: 44px; /* zone cliquable minimale (design.md) */
  color: var(--cf-red-text);
  font-weight: 600;
  text-decoration: underline;
}
</style>
