/**
 * Tests de l'action fetchResults du store search (tâche R3).
 * L'API TMDB est remplacée par un faux client : les tests ne font aucun appel réseau.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSearchStore } from '@/stores/search'
import { tmdb } from '@/api/tmdb'

vi.mock('@/api/tmdb', () => ({
  tmdb: { get: vi.fn() },
}))

/** Une page de résultats telle que TMDB la renvoie (/search/movie ou /movie/popular) */
const tmdbPage = {
  data: {
    results: [
      { id: 438631, title: 'Dune', release_date: '2021-09-15' },
      { id: 693134, title: 'Dune : Deuxième partie', release_date: '2024-02-27' },
    ],
    total_results: 42,
    total_pages: 3,
  },
}

describe('store search · fetchResults', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('loading passe à true pendant l’appel, puis revient à false', async () => {
    // Réponse « en attente » : on décide nous-mêmes quand TMDB répond
    let answer
    tmdb.get.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve
      }),
    )
    const store = useSearchStore()
    store.query = 'dune'

    const pending = store.fetchResults()
    expect(store.loading).toBe(true)

    answer(tmdbPage)
    await pending
    expect(store.loading).toBe(false)
  })

  it('remplit results, totalResults et totalPages', async () => {
    tmdb.get.mockResolvedValueOnce(tmdbPage)
    const store = useSearchStore()
    store.query = 'dune'
    store.page = 2

    await store.fetchResults()

    expect(store.results).toHaveLength(2)
    // Les films sont au format commun MovieCard
    expect(store.results[0]).toMatchObject({
      id: 438631,
      type: 'movie',
      title: 'Dune',
      year: '2021',
    })
    expect(store.totalResults).toBe(42)
    expect(store.totalPages).toBe(3)
    expect(store.error).toBe(null)
    // Avec du texte : recherche par titre, à la bonne page
    expect(tmdb.get).toHaveBeenCalledWith('/search/movie', { params: { query: 'dune', page: 2 } })
  })

  it('sans texte : charge les films populaires', async () => {
    tmdb.get.mockResolvedValueOnce(tmdbPage)
    const store = useSearchStore()

    await store.fetchResults()

    expect(tmdb.get).toHaveBeenCalledWith('/movie/popular', { params: { page: 1 } })
    expect(store.results).toHaveLength(2)
  })

  it("en cas d'erreur : error contient le message et loading revient à false", async () => {
    tmdb.get.mockRejectedValueOnce(new Error('Network Error'))
    const store = useSearchStore()
    store.query = 'dune'

    await store.fetchResults()

    expect(store.error).toBe('Network Error')
    expect(store.loading).toBe(false)
  })

  it("efface l'ancienne erreur au chargement suivant", async () => {
    tmdb.get.mockRejectedValueOnce(new Error('Network Error')).mockResolvedValueOnce(tmdbPage)
    const store = useSearchStore()
    store.query = 'dune'

    await store.fetchResults()
    await store.fetchResults()

    expect(store.error).toBe(null)
    expect(store.results).toHaveLength(2)
  })

  it('sans texte mais avec un tri : appelle /discover/movie (T1)', async () => {
    tmdb.get.mockResolvedValueOnce(tmdbPage)
    const store = useSearchStore()
    store.query = ''
    store.sort = 'rating'
    await store.fetchResults()
    expect(tmdb.get.mock.calls[0][0]).toBe('/discover/movie')
    expect(store.results).toHaveLength(2)
  })

  it('avec du texte et sans tri : garde la pertinence de TMDB (T2)', async () => {
    tmdb.get.mockResolvedValueOnce(tmdbPage)
    const store = useSearchStore()
    store.query = 'dune'
    await store.fetchResults()
    expect(store.results.map((movie) => movie.id)).toEqual([438631, 693134])
  })

  it('avec du texte et un tri : trie chaque page reçue de /search/movie (T2)', async () => {
    tmdb.get.mockResolvedValue(tmdbPage)
    const store = useSearchStore()
    store.query = 'dune'
    store.sort = 'date'

    for (const page of [1, 2]) {
      store.page = page
      await store.fetchResults()
      expect(tmdb.get).toHaveBeenLastCalledWith('/search/movie', {
        params: { query: 'dune', page },
      })
      expect(store.results.map((movie) => movie.id)).toEqual([693134, 438631])
    }
  })
})
