/**
 * Test de SearchView (tâche T2) : le tri est gardé quand on change de page.
 * L'API TMDB est remplacée par un faux client : le test ne fait aucun appel réseau.
 */
import { it, expect, vi } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SearchView from '@/views/SearchView.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import { tmdb } from '@/api/tmdb'

vi.mock('@/api/tmdb', () => ({
  tmdb: { get: vi.fn() },
}))

it("garde le texte et le tri dans l'URL quand on change de page", async () => {
  window.scrollTo = vi.fn() // jsdom ne sait pas faire défiler la page
  tmdb.get.mockResolvedValue({ data: { results: [], total_results: 0, total_pages: 0 } })
  const pinia = createPinia()
  setActivePinia(pinia)
  const $route = { path: '/recherche', query: { q: 'dune', tri: 'title' } }
  const $router = { push: vi.fn() }
  const wrapper = shallowMount(SearchView, {
    global: { plugins: [pinia], mocks: { $route, $router } },
  })
  await flushPromises()

  await wrapper.findComponent(BasePagination).vm.$emit('change', 2)

  expect($router.push).toHaveBeenCalledWith({
    path: '/recherche',
    query: { q: 'dune', tri: 'title', page: 2 },
  })
})
