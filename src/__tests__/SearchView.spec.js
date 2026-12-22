/**
 * Tests de SearchView (tâche FI4) : l'URL est copiée dans le store et les filtres arrivent à TMDB.
 * L'API TMDB est remplacée par un faux client : les tests ne font aucun appel réseau.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { shallowMount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SearchView from '@/views/SearchView.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import { useSearchStore } from '@/stores/search'
import { tmdb } from '@/api/tmdb'

vi.mock('@/api/tmdb', () => ({
  tmdb: { get: vi.fn() },
}))

// Monte SearchView avec une adresse donnée ; TMDB ne renvoie aucun film (EmptyState est affiché)
async function mountView(query) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = { push: vi.fn() }
  const wrapper = shallowMount(SearchView, {
    global: { plugins: [pinia], mocks: { $route: { path: '/recherche', query }, $router: router } },
  })
  await flushPromises()
  return { wrapper, router }
}

describe('SearchView · filtres (FI4)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    tmdb.get.mockResolvedValue({ data: { results: [], total_results: 0, total_pages: 0 } })
  })

  it("envoie à TMDB le genre, l'année et le tri lus dans l'URL", async () => {
    await mountView({ genre: '878', annee: '2021', tri: 'title', page: '2' })
    expect(tmdb.get).toHaveBeenCalledWith('/discover/movie', {
      params: { sort_by: 'title.asc', page: 2, with_genres: '878', primary_release_year: '2021' },
    })
  })

  it('un filtre seul suffit pour quitter les films populaires', async () => {
    await mountView({ genre: '878' })
    expect(tmdb.get.mock.calls[0][0]).toBe('/discover/movie')
  })

  it("sans filtre dans l'URL : genre et année valent null, films populaires", async () => {
    await mountView({})
    expect(useSearchStore().genre).toBe(null)
    expect(useSearchStore().year).toBe(null)
    expect(tmdb.get.mock.calls[0][0]).toBe('/movie/popular')
  })

  it("avec un texte : l'année est filtrée par TMDB, le genre dans le navigateur", async () => {
    tmdb.get.mockResolvedValue({
      data: {
        results: [
          { id: 1, title: 'Dune', release_date: '2021-09-15', genre_ids: [878, 12] },
          { id: 2, title: 'Dune Drifter', release_date: '2021-01-01', genre_ids: [28] },
          { id: 3, title: 'Dune sans genre', release_date: '2021-01-01' },
        ],
        total_results: 3,
        total_pages: 1,
      },
    })
    await mountView({ q: 'dune', genre: '878', annee: '2021' })
    expect(tmdb.get).toHaveBeenCalledWith('/search/movie', {
      params: { query: 'dune', page: 1, primary_release_year: '2021' },
    })
    expect(useSearchStore().results.map((movie) => movie.id)).toEqual([1])
  })

  it('« Réinitialiser les filtres » retire genre, année et page, et garde le texte et le tri', async () => {
    const { wrapper, router } = await mountView({
      q: 'dune',
      genre: '878',
      annee: '2021',
      tri: 'rating',
      page: '3',
    })
    await wrapper.findComponent(EmptyState).vm.$emit('reset')
    expect(router.push).toHaveBeenCalledWith({
      path: '/recherche',
      query: { q: 'dune', tri: 'rating' },
    })
  })
})
