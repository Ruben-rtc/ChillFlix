<script>
/**
 * TrailerPlayer — bande-annonce YouTube intégrée (16:9), ou message s'il n'y en a pas.
 * Tâche M6 · Sellé
 *
 * Props : trailerKey (clé YouTube ou null)
 * On utilise youtube-nocookie.com : le lecteur ne dépose pas de cookie avant la lecture.
 */
export default {
  name: 'TrailerPlayer',
  props: {
    trailerKey: { type: String, default: null },
  },
}
</script>

<template>
  <div class="trailer">
    <iframe
      v-if="trailerKey"
      :src="`https://www.youtube-nocookie.com/embed/${trailerKey}`"
      title="Bande-annonce"
      allowfullscreen
      loading="lazy"
    >
      <a
        :href="`https://www.youtube.com/watch?v=${trailerKey}`"
        target="_blank"
        rel="noopener noreferrer"
      >
        Regarder sur YouTube
      </a>
    </iframe>
    <p v-else class="empty">Pas de bande-annonce disponible</p>
  </div>
</template>

<style scoped>
.trailer {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: var(--radius-panel);
  background: var(--cf-surface-2);
}

iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}

.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  margin: 0;
  color: var(--cf-muted);
}
</style>
