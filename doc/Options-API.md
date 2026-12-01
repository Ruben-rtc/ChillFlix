# Options API — aide-mémoire ChillFlix

Tous les composants de ChillFlix sont écrits en **Options API** : un composant est **un seul objet** `export default { … }`, rangé en **options** (des « cases » au rôle fixe).

```vue
<script>
export default {
  name: 'MonComposant',
  components: { … },
  props: { … },
  emits: [ … ],
  data() { return { … } },
  computed: { … },
  watch: { … },
  methods: { … },
}
</script>
```

Dans le `<script>`, on accède à tout avec **`this`** (`this.searchText`, `this.$router`…). Dans le `<template>`, on écrit les noms **sans `this`**.

## Les options, dans l'ordre officiel

| Option | À quoi ça sert | Exemple dans ChillFlix |
| --- | --- | --- |
| `name` | Le nom du composant (Vue DevTools, messages d'erreur) | `name: 'SearchBar'` |
| `components` | Les composants utilisés dans le template. **Obligatoire** en Options API : un composant importé mais pas déclaré ici ne s'affiche pas | `SearchView.vue` déclare `ResultsGrid`, `BasePagination`… |
| `props` | Les données **reçues du parent**. On les lit, on ne les modifie pas | `MediaCard.vue` reçoit `item` (le film) |
| `emits` | Les **événements envoyés au parent** avec `this.$emit('nom', valeur)` | `BasePagination.vue` envoie `change` avec le numéro de page |
| `data()` | Les **variables du composant**. Quand elles changent, l'affichage se met à jour tout seul | `SearchBar.vue` : `searchText` (relié au champ par `v-model`) |
| `computed` | Des **valeurs calculées** à partir d'autres données. Recalculées automatiquement quand ces données changent. On les utilise comme des variables (sans parenthèses) | `MediaCard.vue` : `poster` (adresse de l'affiche ou image par défaut) |
| `watch` | **Surveille** une valeur et exécute du code quand elle change. `immediate: true` = aussi une première fois au chargement | `SearchView.vue` : relance la recherche quand l'adresse change |
| `methods` | Les **fonctions** du composant, appelées depuis le template (`@click`, `@submit`) ou depuis d'autres options | `SearchBar.vue` : `onSubmit()` |

## computed ou methods ?

- **computed** : une **valeur** qui dépend d'autres données (`countLabel` → « 42 films »). Vue la garde en mémoire et la recalcule seulement si nécessaire. Pas de paramètre.
- **methods** : une **action** (aller sur une page, envoyer un événement) ou un calcul qui a besoin d'un paramètre (`isCurrent(item)`).

## Les stores Pinia (src/stores)

Les stores suivent la même idée, avec d'autres noms :

| Store Pinia | Équivalent dans un composant |
| --- | --- |
| `state` | `data` |
| `getters` | `computed` |
| `actions` | `methods` |

Dans un composant, on accède à un store avec :

- `...mapStores(useSearchStore)` dans `computed` → `this.searchStore` (tout le store) ;
- `...mapState(useSearchStore, ['query'])` dans `computed` → `this.query` (seulement certaines valeurs).

## Les objets fournis par Vue Router

- `this.$route` : l'adresse **actuelle** (on la lit). Ex. `this.$route.query.q` = le texte de `?q=dune`.
- `this.$router` : le **router** (on s'en sert pour changer de page). Ex. `this.$router.push({ path: '/recherche', query: { q: 'dune' } })`.
