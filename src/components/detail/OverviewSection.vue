<script>
/**
 * OverviewSection — infos détaillées : date de sortie, durée, genres, note et votes.
 * Tâche M6 · Sellé
 *
 * Props : movie (MovieDetail)
 */
export default {
  name: 'OverviewSection',

  props: {
    movie: { type: Object, required: true },
  },

  computed: {
    // « 2021-09-15 » → « 15 septembre 2021 » (vide si la date est inconnue)
    releaseDateLong() {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.movie.releaseDate ?? '')
      if (!match) return null
      // new Date(année, mois, jour) évite le décalage d'un jour dû aux fuseaux horaires
      const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
      return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    },

    // 155 → « 2 h 35 min » ; 45 → « 45 min »
    runtimeText() {
      const minutes = this.movie.runtime
      if (!minutes) return null
      const h = Math.floor(minutes / 60)
      const m = minutes % 60
      if (h === 0) return `${m} min`
      return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')} min`
    },

    genresText() {
      return this.movie.genres?.length ? this.movie.genres.join(', ') : null
    },

    ratingText() {
      return this.movie.voteCount > 0 ? this.movie.rating.toFixed(1) : null
    },

    votesText() {
      return this.movie.voteCount > 0
        ? `${this.movie.voteCount.toLocaleString('fr-FR')} votes`
        : null
    },
  },
}
</script>

<template>
  <dl class="overview">
    <div class="item">
      <dt>Date de sortie</dt>
      <dd>{{ releaseDateLong ?? 'Non renseignée' }}</dd>
    </div>
    <div class="item">
      <dt>Durée</dt>
      <dd>{{ runtimeText ?? 'Non renseignée' }}</dd>
    </div>
    <div class="item">
      <dt>Genres</dt>
      <dd>{{ genresText ?? 'Non renseignés' }}</dd>
    </div>
    <div class="item">
      <dt>Note</dt>
      <dd v-if="ratingText" class="rating">
        <svg class="star" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
          />
        </svg>
        <strong>{{ ratingText }}</strong> / 10
        <span class="votes">· {{ votesText }}</span>
      </dd>
      <dd v-else>Pas encore de note</dd>
    </div>
  </dl>
</template>

<style scoped>
.overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--space-4);
  margin: 0;
  padding: var(--space-6);
  border: 1px solid var(--cf-border);
  border-radius: var(--radius-panel);
  background: var(--cf-surface);
}

dt {
  margin-bottom: var(--space-1);
  font-size: 13px;
  color: var(--cf-muted);
}

dd {
  margin: 0;
  color: var(--cf-text);
}

.rating {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-1);
}

.star {
  color: var(--cf-star);
}

.votes {
  color: var(--cf-text-2);
}
</style>
