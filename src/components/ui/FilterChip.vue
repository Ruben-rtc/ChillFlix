<script>
/**
 * FilterChip — pastille d'un filtre actif avec une croix pour le retirer.
 * Tâche FI5 · Sellé
 *
 * Props : label (ex. « Genre : Science-Fiction ») — Événement : remove
 * La croix est un vrai <button> : elle se vise au clavier (Tab) et se lit par les lecteurs d'écran.
 */
export default {
  name: 'FilterChip',
  props: {
    label: { type: String, required: true },
  },
  emits: ['remove'],
}
</script>

<template>
  <span class="chip">
    {{ label }}
    <button
      type="button"
      class="remove"
      :aria-label="`Retirer le filtre ${label}`"
      @click="$emit('remove')"
    >
      <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          d="M6 6l12 12M18 6L6 18"
        />
      </svg>
    </button>
  </span>
</template>

<style scoped>
/* Pastille : 36 px de haut, bords complètement arrondis */
.chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: 36px;
  padding: 0 var(--space-3) 0 var(--space-4);
  border-radius: var(--radius-pill);
  background: var(--cf-surface-2);
  color: var(--cf-text);
  font-size: 14px;
  white-space: nowrap;
}

/* Bouton sans habillage du navigateur : seule la croix de 14 px se voit */
.remove {
  position: relative; /* sert d'ancre à la zone tactile étendue (::after) */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-1);
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--cf-muted);
  cursor: pointer;
}

/* Zone tactile de 44 px (design.md) : la croix reste petite, mais le doigt a de la place */
.remove::after {
  content: '';
  position: absolute;
  inset: -11px;
}

.remove:hover {
  color: var(--cf-text);
}

.remove:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
</style>
