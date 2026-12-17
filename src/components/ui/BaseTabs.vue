<script>
/**
 * BaseTabs — onglets de la fiche, collés sous le header au défilement.
 * Tâche M5 · Sellé
 *
 * Props : tabs = [{ id: 'apercu', label: 'Aperçu' }, …] (id = id de la section à atteindre)
 * Chaque onglet est un lien vers #id ; au clic, la page défile en douceur jusqu'à la section.
 */
export default {
  name: 'BaseTabs',

  props: {
    tabs: { type: Array, required: true },
  },

  data() {
    return {
      // id de l'onglet actif : le premier au départ, puis celui sur lequel on a cliqué
      activeId: this.tabs[0]?.id ?? null,
    }
  },

  methods: {
    goTo(event, tab) {
      const section = document.getElementById(tab.id)
      if (!section) return // pas de section : on laisse le lien # faire son travail

      event.preventDefault() // on remplace le saut brusque par un défilement fluide
      section.scrollIntoView({ behavior: 'smooth' })
      this.activeId = tab.id
    },
  },
}
</script>

<template>
  <nav class="tabs" aria-label="Sections de la fiche">
    <a
      v-for="tab in tabs"
      :key="tab.id"
      :href="`#${tab.id}`"
      class="tab"
      :class="{ 'tab--active': tab.id === activeId }"
      :aria-current="tab.id === activeId ? 'true' : undefined"
      @click="goTo($event, tab)"
    >
      {{ tab.label }}
    </a>
  </nav>
</template>

<style scoped>
/* Les onglets restent visibles sous le header (72 px) pendant le défilement */
.tabs {
  position: sticky;
  top: var(--header-height);
  z-index: 10;
  display: flex;
  gap: var(--space-6);
  overflow-x: auto;
  scrollbar-width: none; /* défilement au doigt ou au pavé tactile, sans barre visible */
  background: var(--cf-bg);
  /* Filet gris dessiné à l'intérieur : les onglets ne dépassent plus vers le bas,
     sinon overflow-x: auto fait aussi apparaître une barre de défilement verticale */
  box-shadow: inset 0 -1px 0 var(--cf-border);
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tab {
  padding: var(--space-3) var(--space-1);
  /* barre de 2 px toujours présente (transparente) pour que rien ne bouge au clic */
  border-bottom: 2px solid transparent;
  color: var(--cf-muted);
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.tab:hover {
  color: var(--cf-text);
}

.tab:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -2px;
  border-radius: var(--radius-tag);
}

.tab--active {
  color: #fff;
  border-bottom-color: var(--cf-red);
}
</style>
