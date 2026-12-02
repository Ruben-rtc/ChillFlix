<script>
/**
 * SearchBar — champ de recherche dans le header.
 * Tâche R4 · Ruben
 *
 * Entrée → /recherche?q=… ; rien si le texte est vide ; croix d'effacement ;
 * champ prérempli avec le q de l'adresse.
 */
export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'SearchBar',

  // data : les variables du composant ; quand elles changent, l'affichage se met à jour
  // ici : le texte tapé dans le champ (relié par v-model)
  data() {
    return {
      searchText: '',
    }
  },

  // watch : surveille une valeur et exécute du code quand elle change
  // Surveille le q de l'adresse pour préremplir le champ (lien partagé, F5, bouton Retour)
  watch: {
    '$route.query.q': {
      handler(nouveauQ) {
        // ?? '' : s'il n'y a pas de q dans l'adresse, le champ est vide
        this.searchText = nouveauQ ?? ''
      },
      immediate: true, // aussi au chargement de la page, pas seulement aux changements
    },
  },

  // methods : les fonctions du composant, appelées depuis le template (@click, @submit…)
  methods: {
    /** Appelée quand on appuie sur Entrée dans le champ (@submit.prevent du formulaire). */
    onSubmit() {
      const query = this.searchText.trim() // enlève les espaces au début et à la fin
      if (!query) return // champ vide : on ne fait rien
      // Va sur la page de résultats avec le texte dans l'adresse : /recherche?q=dune
      this.$router.push({ path: '/recherche', query: { q: query } })
    },
  },
}
</script>

<template>
  <form class="searchbar" role="search" @submit.prevent="onSubmit">
    <label class="visually-hidden" for="search-input">Rechercher un film</label>

    <!-- Loupe décorative, ignorée par les lecteurs d'écran -->
    <svg
      class="searchbar__icon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>

    <input
      id="search-input"
      v-model="searchText"
      class="searchbar__input"
      type="search"
      placeholder="Rechercher un film…"
      autocomplete="off"
    />

    <button
      v-if="searchText"
      type="button"
      class="searchbar__clear"
      aria-label="Effacer la recherche"
      @click="searchText = ''"
    >
      ×
    </button>
  </form>
</template>

<style scoped>
/* Cadre : sert de repère pour placer la loupe et la croix par-dessus le champ */
.searchbar {
  position: relative;
  width: 100%;
  max-width: 340px;
  margin-inline: auto;
}

/* Champ : 340 × 44 px, fond sombre, bordure, rayon 10 px (maquette D1, point 5) */
.searchbar__input {
  width: 100%;
  height: 44px;
  padding: 0 40px; /* place pour la loupe à gauche et la croix à droite */
  background: var(--cf-surface-2);
  border: 1px solid var(--cf-border-2);
  border-radius: var(--radius);
  color: var(--cf-text);
  font-size: 14px;
  font-weight: 500;
}

.searchbar__input::placeholder {
  color: var(--cf-muted);
}

.searchbar__input:hover {
  border-color: var(--cf-muted);
}

/* Cache la croix automatique de Chrome/Edge (type="search") : on a la nôtre */
.searchbar__input::-webkit-search-cancel-button {
  display: none;
}

/* Loupe : à gauche, centrée verticalement */
.searchbar__icon {
  position: absolute;
  top: 50%;
  left: 12px;
  transform: translateY(-50%);
  color: var(--cf-muted);
  pointer-events: none; /* un clic sur la loupe tombe dans le champ */
}

/* Croix : à droite, centrée verticalement, zone cliquable de 44 px */
.searchbar__clear {
  position: absolute;
  top: 50%;
  right: 0;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  padding: 0;
  background: none;
  border: none;
  color: var(--cf-muted);
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}

.searchbar__clear:hover {
  color: var(--cf-text);
}
</style>
