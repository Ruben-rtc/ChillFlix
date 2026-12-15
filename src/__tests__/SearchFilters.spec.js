/**
 * Tests de SearchFilters (tâche FI3) : listes Genre / Année / Trier par, écriture dans l'URL.
 * Le router est remplacé par un faux : $route donne l'URL, $router.push est espionné.
 */
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import SearchFilters from '@/components/search/SearchFilters.vue'
import { useGenresStore } from '@/stores/genres'

// Monte SearchFilters avec une adresse donnée et un genre déjà chargé dans le store
// (le store est déjà rempli : load() ne fait donc pas d'appel à TMDB)
function mountFilters(query = {}) {
  const pinia = createPinia()
  setActivePinia(pinia)
  useGenresStore().list = [{ id: 878, name: 'Science-Fiction' }]

  const router = { push: vi.fn() }
  const wrapper = mount(SearchFilters, {
    global: {
      plugins: [pinia],
      mocks: { $route: { path: '/recherche', query }, $router: router },
    },
  })
  // Les 3 <select> dans l'ordre : Genre, Année, Trier par
  const [genre, year, sort] = wrapper.findAll('select')
  return { wrapper, router, genre, year, sort }
}

describe('SearchFilters', () => {
  it('affiche « Tous les genres » puis les genres du store', () => {
    const { genre } = mountFilters()
    const options = genre.findAll('option').map((o) => o.text())
    expect(options).toEqual(['Tous les genres', 'Science-Fiction'])
  })

  it("propose les années de l'année en cours à 1950", () => {
    const { year } = mountFilters()
    const options = year.findAll('option').map((o) => o.text())
    expect(options[0]).toBe('Toutes les années')
    expect(options[1]).toBe(String(new Date().getFullYear()))
    expect(options[options.length - 1]).toBe('1950')
  })

  it("écrit le genre dans l'URL, garde la recherche et revient à la page 1", async () => {
    const { genre, router } = mountFilters({ q: 'dune', page: '3' })
    await genre.setValue('878')
    expect(router.push).toHaveBeenCalledWith({
      path: '/recherche',
      query: { q: 'dune', page: 1, genre: '878' },
    })
  })

  it("« Toutes les années » enlève l'année de l'URL", async () => {
    const { year, router } = mountFilters({ annee: '2021' })
    await year.setValue('')
    expect(router.push).toHaveBeenCalledWith({ path: '/recherche', query: { page: 1 } })
  })

  it("affiche les valeurs lues dans l'URL (conservées au Retour)", () => {
    const { genre, year } = mountFilters({ genre: '878', annee: '2021' })
    expect(genre.element.value).toBe('878')
    expect(year.element.value).toBe('2021')
  })

  it('désactive « Trier par » en attendant T1', () => {
    const { sort } = mountFilters()
    expect(sort.attributes('disabled')).toBeDefined()
  })
})
