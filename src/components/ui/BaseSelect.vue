<script>
/**
 * BaseSelect — liste déroulante réutilisable (Genre, Année, Trier par). S'utilise avec v-model.
 * Tâche FI2 · Sellé
 *
 * Props : label, options = [{ value, label }], modelValue, disabled — Événement : update:modelValue
 * C'est un vrai <select> natif (accessible au clavier et aux lecteurs d'écran), seulement habillé en CSS.
 * Une option dont la valeur est vide ('') remet le modèle à null (ex. « Tous les genres »).
 */
export default {
  name: 'BaseSelect',

  props: {
    label: { type: String, required: true },
    options: { type: Array, required: true },
    modelValue: { type: [String, Number, null], default: null },
    disabled: { type: Boolean, default: false },
  },

  emits: ['update:modelValue'],

  computed: {
    // true si une vraie valeur est choisie : la bordure devient plus claire
    hasValue() {
      return this.modelValue !== null && this.modelValue !== ''
    },
  },

  methods: {
    // Un <select> renvoie toujours du texte : une valeur vide veut dire « aucun choix » → null
    onChange(event) {
      this.$emit('update:modelValue', event.target.value || null)
    },
  },
}
</script>

<template>
  <label class="select" :class="{ 'select--filled': hasValue, 'select--disabled': disabled }">
    <span class="label">{{ label }}</span>

    <!-- modelValue ?? '' : un modèle null sélectionne l'option vide plutôt qu'aucune option -->
    <select :value="modelValue ?? ''" :disabled="disabled" @change="onChange">
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>

    <!-- Chevron décoratif : pointer-events none pour que le clic atteigne le <select> -->
    <svg class="chevron" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M6 9l6 6 6-6"
      />
    </svg>
  </label>
</template>

<style scoped>
.select {
  position: relative;
  display: block;
  height: 52px;
  border: 1px solid var(--cf-border-2);
  border-radius: var(--radius);
  background: var(--cf-surface);
  color: var(--cf-text);
}

/* Une valeur est choisie : bordure plus claire */
.select--filled {
  border-color: var(--cf-text-2);
}

/* Anneau blanc quand le <select> a le focus : 2 px, décalé de 3 px (design.md) */
.select:focus-within {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.select--disabled {
  opacity: 0.4;
}

/* Surtitre : petit texte en majuscules posé en haut du champ */
.label {
  position: absolute;
  top: 8px;
  left: var(--space-4);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--cf-muted);
  pointer-events: none;
}

select {
  width: 100%;
  height: 100%;
  /* padding-top : laisse la place au surtitre ; padding-right : laisse la place au chevron */
  padding: 20px 40px 0 var(--space-4);
  border: 0;
  border-radius: var(--radius);
  background: transparent;
  color: inherit;
  font: inherit;
  appearance: none; /* on enlève la flèche du navigateur, on dessine la nôtre */
  outline: none; /* l'anneau est dessiné par .select:focus-within */
  color-scheme: dark; /* liste d'options sombre */
  cursor: pointer;
}

select:disabled {
  cursor: not-allowed;
}

select option {
  background: var(--cf-surface-2);
  color: var(--cf-text);
}

.chevron {
  position: absolute;
  top: 50%;
  right: var(--space-4);
  translate: 0 -50%;
  color: var(--cf-muted);
  pointer-events: none;
}
</style>
