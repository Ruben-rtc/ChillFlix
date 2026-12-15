/**
 * Tests de la tâche FI1 : liste des genres (src/api/genres.js et action load() du store genres).
 * L'API TMDB est remplacée par un faux client : les tests ne font aucun appel réseau.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { getMovieGenres } from '@/api/genres'
import { useGenresStore } from '@/stores/genres'
import { tmdb } from '@/api/tmdb'

vi.mock('@/api/tmdb', () => ({
  tmdb: { get: vi.fn() },
}))

/** Réponse de TMDB pour /genre/movie/list (extrait) */
const genres = [
  { id: 878, name: 'Science-Fiction' },
  { id: 12, name: 'Aventure' },
]

describe('getMovieGenres', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('appelle /genre/movie/list et renvoie le tableau des genres', async () => {
    tmdb.get.mockResolvedValue({ data: { genres } })

    expect(await getMovieGenres()).toEqual(genres)
    expect(tmdb.get).toHaveBeenCalledWith('/genre/movie/list')
  })
})

describe('store genres · load', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('remplit la liste au premier appel', async () => {
    tmdb.get.mockResolvedValue({ data: { genres } })
    const store = useGenresStore()

    await store.load()

    expect(store.list).toEqual(genres)
    expect(store.nameById(878)).toBe('Science-Fiction')
    expect(store.loading).toBe(false)
  })

  it("n'appelle TMDB qu'une seule fois, même si load() est appelé plusieurs fois", async () => {
    tmdb.get.mockResolvedValue({ data: { genres } })
    const store = useGenresStore()

    // Deux composants qui chargent en même temps, puis un troisième plus tard
    await Promise.all([store.load(), store.load()])
    await store.load()

    expect(tmdb.get).toHaveBeenCalledTimes(1)
  })

  it("garde le message d'erreur si l'appel échoue, et réessaie au prochain load()", async () => {
    tmdb.get.mockRejectedValueOnce(new Error('Network Error'))
    const store = useGenresStore()

    await store.load()
    expect(store.list).toEqual([])
    expect(store.error).toBe('Network Error')
    expect(store.loading).toBe(false)

    tmdb.get.mockResolvedValueOnce({ data: { genres } })
    await store.load()
    expect(store.list).toEqual(genres)
    expect(store.error).toBe(null)
  })
})
