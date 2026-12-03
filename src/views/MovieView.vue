<script>
/**
 * Fiche d'un film : /film/:id
 * Cette page ASSEMBLE seulement : chaque morceau est un composant avec sa propre tâche.
 * Tâche M2 · Arthur : chargement, erreur, « Film introuvable ».
 */
import { getMovie } from '@/api/movies'
import ErrorState from '@/components/ui/ErrorState.vue'
import DetailBreadcrumb from '@/components/detail/DetailBreadcrumb.vue'
import DetailHero from '@/components/detail/DetailHero.vue'
import BaseTabs from '@/components/ui/BaseTabs.vue'
import OverviewSection from '@/components/detail/OverviewSection.vue'
import TrailerPlayer from '@/components/detail/TrailerPlayer.vue'
import CastCarousel from '@/components/detail/CastCarousel.vue'
import RecommendationsCarousel from '@/components/detail/RecommendationsCarousel.vue'

export default {
  name: 'MovieView',

  components: {
    ErrorState,
    DetailBreadcrumb,
    DetailHero,
    BaseTabs,
    OverviewSection,
    TrailerPlayer,
    CastCarousel,
    RecommendationsCarousel,
  },

  props: {
    id: { type: String, required: true }, // vient de l'URL /film/:id
  },

  data() {
    return {
      movie: null, // la fiche (format MovieDetail), null tant qu'elle n'est pas chargée
      loading: true,
      notFound: false, // TMDB a répondu 404 : ce film n'existe pas
      error: null, // autre problème (réseau, TMDB en panne…)

      tabs: [
        { id: 'apercu', label: 'Aperçu' },
        { id: 'distribution', label: 'Distribution' },
        { id: 'recommandations', label: 'Recommandations' },
      ],
    }
  },

  watch: {
    // Clic sur un film recommandé : on reste sur la même page, seul l'id change
    id() {
      this.loadMovie()
    },
  },

  mounted() {
    this.loadMovie()
  },

  methods: {
    async loadMovie() {
      // On retient l'id demandé : si on change de film avant la réponse,
      // l'ancienne réponse arrive trop tard et doit être ignorée.
      const requestedId = this.id

      this.loading = true
      this.notFound = false
      this.error = null
      this.movie = null

      try {
        // const movie = await setTimeout(getMovie(requestedId), 1000)
        // await new Promise(function (resolve) {
        //   setTimeout(resolve, 3000)
        // })
        const movie = await getMovie(requestedId)
        if (requestedId !== this.id) {
          return
        }
        this.movie = movie
      } catch (error) {
        if (requestedId !== this.id) {
          return
        }
        const status = error.response ? error.response.status : null
        if (status === 404) {
          this.notFound = true
        } else {
          this.error = error.message
        }
      } finally {
        if (requestedId === this.id) {
          this.loading = false
        }
      }
    },
  },
}
</script>

<template>
  <!-- 1. Chargement : squelette gris -->
  <div v-if="loading" class="movie-skeleton" aria-busy="true">
    <p class="visually-hidden" role="status">Chargement du film…</p>
    <div class="movie-skeleton__hero" aria-hidden="true">
      <div class="container movie-skeleton__hero-content">
        <div class="movie-skeleton__poster"></div>
        <div class="movie-skeleton__lines">
          <div class="movie-skeleton__line movie-skeleton__line--title"></div>
          <div class="movie-skeleton__line movie-skeleton__line--meta"></div>
          <div class="movie-skeleton__line"></div>
          <div class="movie-skeleton__line"></div>
          <div class="movie-skeleton__line movie-skeleton__line--short"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- 2. Film inexistant (TMDB répond 404) -->
  <div v-else-if="notFound" class="container movie-not-found">
    <h1>Film introuvable</h1>
    <p>Ce film n'existe pas ou n'est plus disponible.</p>
    <RouterLink to="/" class="movie-not-found__link">Retour à l'accueil</RouterLink>
  </div>

  <!-- 3. Autre erreur (réseau, TMDB en panne…) -->
  <div v-else-if="error" class="container">
    <ErrorState :message="error" @retry="loadMovie" />
  </div>

  <!-- 4. Tout va bien : la fiche -->
  <div v-else-if="movie" class="movie-view">
    <div class="container">
      <DetailBreadcrumb :title="movie.title" />
    </div>

    <DetailHero :movie="movie" />

    <div class="container movie-view__sections">
      <BaseTabs :tabs="tabs" />

      <section id="apercu" aria-labelledby="titre-apercu">
        <h2 id="titre-apercu">Aperçu</h2>
        <OverviewSection :movie="movie" />
        <TrailerPlayer :trailer-key="movie.trailerKey" />
      </section>

      <section id="distribution" aria-labelledby="titre-distribution">
        <h2 id="titre-distribution">Distribution</h2>
        <CastCarousel :cast="movie.cast" />
      </section>

      <section id="recommandations" aria-labelledby="titre-recommandations">
        <h2 id="titre-recommandations">Recommandations</h2>
        <RecommendationsCarousel :movies="movie.recommendations" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.movie-view__sections {
  display: flex;
  flex-direction: column;
  gap: var(--space-12);
  margin-top: var(--space-8);
}

section {
  /* quand un onglet fait défiler jusqu'ici, le titre reste visible sous le header (72 px) et les onglets */
  scroll-margin-top: 140px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* Squelette pendant le chargement */
.movie-skeleton__hero {
  padding-block: var(--space-12);
  background: var(--cf-surface);
  animation: pulse 1.4s ease-in-out infinite;
}

.movie-skeleton__hero-content {
  display: flex;
  gap: var(--space-8);
}

.movie-skeleton__poster {
  flex-shrink: 0;
  width: 240px;
  aspect-ratio: 2 / 3;
  border-radius: var(--radius);
  background: var(--cf-surface-2);
}

.movie-skeleton__lines {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
}

.movie-skeleton__line {
  height: 16px;
  border-radius: var(--radius-tag);
  background: var(--cf-surface-2);
}

.movie-skeleton__line--title {
  width: 60%;
  height: 40px;
  margin-bottom: var(--space-2);
}

.movie-skeleton__line--meta {
  width: 35%;
  margin-bottom: var(--space-4);
}

.movie-skeleton__line--short {
  width: 45%;
}

@keyframes pulse {
  50% {
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .movie-skeleton__hero {
    animation: none;
  }
}

/* Mobile : l'affiche passe au-dessus du texte */
@media (max-width: 599px) {
  .movie-skeleton__hero-content {
    flex-direction: column;
  }

  .movie-skeleton__poster {
    width: 160px;
  }
}

/* Film introuvable (même présentation que la page 404) */
.movie-not-found {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-block: var(--space-16);
}

.movie-not-found__link {
  color: var(--cf-red-text);
  font-weight: 600;
  text-decoration: underline;
}
</style>
