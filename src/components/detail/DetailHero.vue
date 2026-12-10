<script>
/**
 * DetailHero — haut de la fiche : image de fond, affiche, titre, année, durée, genres, note, synopsis.
 * Tâche M3 · Arthur
 *
 * Props : movie (format MovieDetail, voir src/api/movies.js)
 * Maquette : D2 (ordinateur), T2 (tablette), M2 (mobile) dans Design/.
 */
import { tmdbImage } from '@/utils/image'
import noPoster from '@/assets/no-poster.svg'

export default {
  name: 'DetailHero',

  // props : le film à afficher, envoyé par MovieView
  props: {
    movie: { type: Object, required: true },
  },

  computed: {
    // Image de fond en deux tailles : le navigateur choisit selon la largeur de l'écran
    // (w780 sur tablette et mobile, w1280 sur ordinateur). null s'il n'y en a pas.
    backdropSrc() {
      return tmdbImage(this.movie.backdropPath, 'w1280')
    },
    backdropSrcset() {
      if (!this.movie.backdropPath) {
        return null
      }
      const small = tmdbImage(this.movie.backdropPath, 'w780')
      const large = tmdbImage(this.movie.backdropPath, 'w1280')
      return `${small} 780w, ${large} 1280w`
    },

    // Affiche, ou image par défaut s'il n'y en a pas
    posterSrc() {
      return tmdbImage(this.movie.posterPath, 'w342') ?? noPoster
    },

    // Durée du film 155 → « 2 h 35 », 90 → « 1 h 30 », 45 → « 45 min », null → null
    runtimeLabel() {
      const minutes = this.movie.runtime
      if (!minutes) {
        return null
      }
      const hours = Math.floor(minutes / 60)
      const rest = minutes % 60
      if (hours === 0) {
        return `${rest} min`
      }
      const restWithZero = String(rest).padStart(2, '0')
      return `${hours} h ${restWithZero}`
    },

    // Note:  7.787 → « 7,8 ». null si personne n'a encore voté (TMDB renvoie alors 0)
    ratingLabel() {
      if (!this.movie.voteCount) {
        return null
      }
      return this.movie.rating.toLocaleString('fr-CH', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })
    },
  },
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <!-- Image de fond : décorative (alt vide). Sans image, le fond --cf-surface reste visible. -->
    <div class="hero__backdrop">
      <img
        v-if="backdropSrc"
        class="hero__backdrop-img"
        :src="backdropSrc"
        :srcset="backdropSrcset"
        sizes="100vw"
        alt=""
        fetchpriority="high"
      />
    </div>

    <div class="container hero__content">
      <img class="hero__poster" :src="posterSrc" :alt="`Affiche de ${movie.title}`" />

      <div class="hero__panel">
        <p class="hero__eyebrow">Film</p>
        <h1 id="hero-title" class="hero__title">{{ movie.title }}</h1>

        <div class="hero__tags">
          <!-- Ordre de la maquette : année, durée, genres, note -->
          <ul class="hero__facts">
            <li v-if="movie.year" class="hero__pill">{{ movie.year }}</li>
            <li v-if="runtimeLabel" class="hero__pill">{{ runtimeLabel }}</li>
          </ul>

          <ul v-if="movie.genres.length > 0" class="hero__genres">
            <li v-for="genre in movie.genres" :key="genre" class="hero__pill">{{ genre }}</li>
          </ul>

          <p v-if="ratingLabel" class="hero__pill hero__rating">
            <svg
              class="hero__star"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
              />
            </svg>
            <span class="visually-hidden">Note TMDB :</span>
            {{ ratingLabel }} / 10
          </p>
        </div>

        <p v-if="movie.overview" class="hero__overview">{{ movie.overview }}</p>
        <p v-else class="hero__overview hero__overview--empty">Aucun synopsis disponible</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* ---------- Ordinateur (D2) : le texte est posé sur l'image ---------- */
.hero {
  position: relative;
}

.hero__backdrop {
  position: relative;
  height: 560px;
  overflow: hidden;
  background: var(--cf-surface); /* fond de repli : pas d'image ou image en chargement */
}

.hero__backdrop-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Voile pour que le texte reste lisible : sombre à gauche, fondu vers le fond de page en bas */
.hero__backdrop::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, var(--cf-bg) 0%, transparent 35%),
    linear-gradient(
      to right,
      color-mix(in srgb, var(--cf-bg) 78%, transparent) 0%,
      color-mix(in srgb, var(--cf-bg) 10%, transparent) 100%
    );
}

.hero__content {
  position: absolute;
  bottom: 40px;
  left: 0;
  right: 0;
  display: flex;
  align-items: flex-end;
  gap: var(--space-8);
}

.hero__poster {
  flex-shrink: 0;
  width: 240px;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  border-radius: 12px;
  background: var(--cf-surface-2);
}

.hero__panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  max-width: 705px;
  padding: 30px var(--space-8);
  border: 1px solid color-mix(in srgb, var(--cf-text) 12%, transparent);
  border-radius: var(--radius-panel);
  background: color-mix(in srgb, var(--cf-bg) 80%, transparent);
}

.hero__eyebrow {
  font-size: 12px;
  line-height: 16px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cf-text-2);
}

.hero__title {
  font-size: 52px;
  line-height: 56px;
}

.hero__tags,
.hero__facts,
.hero__genres {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.hero__facts,
.hero__genres {
  margin: 0;
  padding: 0;
  list-style: none;
}

.hero__pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 var(--space-3);
  border: 1px solid var(--cf-border-2);
  border-radius: var(--radius-pill);
  background: var(--cf-surface);
  font-size: 13px;
  font-weight: 500;
}

.hero__star {
  color: var(--cf-star);
}

.hero__overview {
  color: var(--cf-text-2);
  /* 3 lignes maximum : le synopsis complet est dans la section « Aperçu » */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

.hero__overview--empty {
  color: var(--cf-muted);
  font-style: italic;
}

/* ---------- Tablette (T2) : plus de texte sur l'image, l'affiche chevauche le bas ---------- */
@media (max-width: 1023px) {
  .hero__backdrop {
    height: 280px;
  }

  /* Seulement le fondu en bas : le texte n'est plus posé sur l'image */
  .hero__backdrop::after {
    background: linear-gradient(to top, var(--cf-bg) 0%, transparent 50%);
  }

  /* Grille : affiche à gauche, identité à droite, synopsis dessous sur toute la largeur */
  .hero__content {
    position: static;
    display: grid;
    grid-template-columns: 180px 1fr;
    grid-template-areas:
      'poster eyebrow'
      'poster title'
      'poster tags'
      'overview overview';
    align-items: start;
    column-gap: var(--space-6);
    row-gap: var(--space-2);
    margin-top: -118px; /* l'affiche (270 px) dépasse du fond de 152 px */
  }

  /* Le panneau disparaît : ses enfants se placent directement dans la grille */
  .hero__panel {
    display: contents;
  }

  .hero__poster {
    grid-area: poster;
    width: 180px;
    position: relative; /* passe au-dessus du voile de l'image de fond */
  }

  .hero__eyebrow {
    grid-area: eyebrow;
    margin-top: calc(118px + var(--space-4)); /* commence sous l'image de fond */
  }

  .hero__title {
    grid-area: title;
    font-size: 44px;
    line-height: 48px;
  }

  .hero__tags {
    grid-area: tags;
    margin-top: var(--space-2);
  }

  .hero__overview {
    grid-area: overview;
    margin-top: var(--space-4);
    /* Tablette : synopsis complet */
    display: block;
    -webkit-line-clamp: unset;
    line-clamp: unset;
    overflow: visible;
  }
}

/* ---------- Mobile (M2) : petite affiche, genres sous l'affiche ---------- */
@media (max-width: 599px) {
  .hero__backdrop {
    height: 200px;
  }

  .hero__content {
    grid-template-columns: 108px 1fr;
    grid-template-areas:
      'poster eyebrow'
      'poster title'
      'poster facts'
      'poster rating'
      'genres genres'
      'overview overview';
    column-gap: var(--space-4);
    margin-top: -48px; /* 48 px de l'affiche dans l'image de fond, le reste dessous */
  }

  .hero__poster {
    width: 108px;
    border-radius: var(--radius);
  }

  .hero__eyebrow {
    font-size: 11px;
    margin-top: calc(48px + var(--space-3));
  }

  .hero__title {
    font-size: 32px;
    line-height: 36px;
  }

  /* Les genres quittent la ligne des pastilles pour passer sous l'affiche */
  .hero__tags {
    display: contents;
  }

  /* « 2021 · 2 h 35 » en texte simple, sans pastilles */
  .hero__facts {
    grid-area: facts;
    gap: 0;
    margin-top: var(--space-1);
  }

  .hero__facts .hero__pill {
    gap: 0;
    height: auto;
    padding: 0;
    border: none;
    background: none;
    font-size: 14px;
    line-height: 20px;
    font-weight: 400;
    color: var(--cf-text-2);
  }

  .hero__facts .hero__pill + .hero__pill::before {
    content: '·';
    margin-inline: 6px;
  }

  .hero__rating {
    grid-area: rating;
    justify-self: start;
    margin-top: var(--space-2);
  }

  .hero__genres {
    grid-area: genres;
    margin-top: var(--space-4);
  }

  .hero__overview {
    margin-top: var(--space-2);
    font-size: 15px;
    /* Mobile : 3 lignes, le reste est dans « Aperçu » */
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
  }
}
</style>
