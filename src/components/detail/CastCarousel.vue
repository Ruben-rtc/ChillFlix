<script>
/**
 * CastCarousel — acteurs du film (photo, nom, rôle), dans un BaseCarousel. Non cliquables.
 * Tâche M8 · Ruben
 *
 * Props : cast = [{ id, name, character, profilePath }]
 * S'il n'y a aucun acteur : un message à la place du carrousel.
 */
import BaseCarousel from '@/components/ui/BaseCarousel.vue'
import { tmdbImage } from '@/utils/image'
import noProfile from '@/assets/no-profile.svg'

export default {
  // name : le nom du composant (visible dans les Vue DevTools et les messages d'erreur)
  name: 'CastCarousel',

  // components : les composants utilisés dans le template
  components: { BaseCarousel },

  // props : les données reçues du composant parent (on les lit, on ne les modifie pas)
  // ici : la liste des acteurs, envoyée par MovieView
  props: {
    cast: { type: Array, required: true },
  },

  // methods : les fonctions du composant, appelées depuis le template
  methods: {
    /**
     * Adresse de la photo d'un acteur, ou silhouette par défaut s'il n'en a pas.
     * w185 = petite taille TMDB, suffisante pour une case de 160 px.
     */
    photo(person) {
      return tmdbImage(person.profilePath, 'w185') ?? noProfile
    },
  },
}
</script>

<template>
  <!-- S'il y a au moins un acteur : le carrousel -->
  <BaseCarousel v-if="cast.length > 0" v-slot="{ item }" :items="cast" class="cast-carousel">
    <!-- Une case d'acteur : une simple div, pas un lien (les acteurs ne sont pas cliquables) -->
    <div class="cast-card">
      <img class="cast-card__photo" :src="photo(item)" :alt="item.name" loading="lazy" />
      <p class="cast-card__name" :title="item.name">{{ item.name }}</p>
      <!-- Le rôle seulement s'il est connu, pour ne pas laisser une ligne vide -->
      <p v-if="item.character" class="cast-card__role" :title="item.character">
        {{ item.character }}
      </p>
    </div>
  </BaseCarousel>

  <!-- Sinon : un message -->
  <p v-else class="cast-empty">Distribution non disponible.</p>
</template>

<style scoped>
/* Les flèches ne couvrent que les photos, pas le nom et le rôle en dessous :
   le chevron est ainsi centré sur la photo (même principe que les recommandations) */
.cast-carousel {
  --carousel-arrow-bottom: 56px;
}

/* La photo : même format et mêmes coins arrondis que les affiches (MediaCard) */
.cast-card__photo {
  display: block;
  width: 100%;
  aspect-ratio: 2 / 3;
  object-fit: cover; /* remplit le cadre sans déformer la photo */
  border-radius: var(--radius);
  background: var(--cf-surface-2); /* couleur visible pendant le chargement */
}

/* Le nom : en gras, coupé avec « … » s'il est trop long */
.cast-card__name {
  margin: var(--space-2) 0 0;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Le rôle : plus petit, en gris, coupé avec « … » aussi */
.cast-card__role {
  margin: var(--space-1) 0 0;
  font-size: 14px;
  color: var(--cf-text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Message quand il n'y a aucun acteur */
.cast-empty {
  margin: 0;
  color: var(--cf-text-2);
}
</style>
