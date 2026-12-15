/**
 * Tests de FilterChip et ActiveFilters (tâche FI5) : pastilles des filtres actifs.
 * Le router est remplacé par un faux : $route donne l'URL, $router.push est espionné.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import ActiveFilters from '@/components/search/ActiveFilters.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import { useGenresStore } from '@/stores/genres'

function mountFilters(query) {
  const pinia = createPinia()
  setActivePinia(pinia)
  useGenresStore().list = [{ id: 878, name: 'Science-Fiction' }]

  const router = { push: vi.fn() }
  const wrapper = mount(ActiveFilters, {
    global: {
      plugins: [pinia],
      mocks: { $route: { path: '/recherche', query }, $router: router },
    },
  })
  return { wrapper, router }
}

beforeEach(() => {
  setActivePinia(createPinia())
})

describe('Pastille', () => {
  it('affiche le texte et une croix qui est un vrai bouton avec aria-label', () => {
    const wrapper = mount(FilterChip, { props: { label: 'Genre : Science-Fiction' } })
    expect(wrapper.text()).toBe('Genre : Science-Fiction')
    const button = wrapper.find('button')
    expect(button.attributes('type')).toBe('button')
    expect(button.attributes('aria-label')).toBe('Retirer le filtre Genre : Science-Fiction')
  })

  it('émet remove au clic sur la croix', async () => {
    const wrapper = mount(FilterChip, { props: { label: 'Année : 2021' } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('remove')).toHaveLength(1)
  })
})

describe('Filtres actifs', () => {
  it("ne montre rien quand il n'y a aucun filtre", () => {
    const { wrapper } = mountFilters({ q: 'dune' })
    expect(wrapper.html()).toBe('<!--v-if-->')
  })

  it("montre une pastille par filtre lu dans l'URL, puis « Tout effacer »", () => {
    const { wrapper } = mountFilters({ genre: '878', annee: '2021' })
    const chips = wrapper.findAllComponents(FilterChip)
    expect(chips.map((c) => c.props('label'))).toEqual(['Genre : Science-Fiction', 'Année : 2021'])
    expect(wrapper.find('.clear').text()).toBe('Tout effacer')
  })

  it("retire un seul filtre de l'URL et garde le reste (et revient à la page 1)", async () => {
    const { wrapper, router } = mountFilters({ q: 'dune', genre: '878', annee: '2021', page: '3' })
    await wrapper.findAllComponents(FilterChip)[0].vm.$emit('remove')
    expect(router.push).toHaveBeenCalledWith({
      path: '/recherche',
      query: { q: 'dune', annee: '2021' },
    })
  })

  it("« Tout effacer » retire tous les filtres d'un coup", async () => {
    const { wrapper, router } = mountFilters({ q: 'dune', genre: '878', annee: '2021', page: '3' })
    await wrapper.find('.clear').trigger('click')
    expect(router.push).toHaveBeenCalledWith({ path: '/recherche', query: { q: 'dune' } })
  })
})
