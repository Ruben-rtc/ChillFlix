/**
 * Tests de src/api/movies.js (tâche M1) : fiche d'un film avec getMovie.
 * L'API TMDB est remplacée par un faux client : les tests ne font aucun appel réseau.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { getMovie } from '@/api/movies'
import { tmdb } from '@/api/tmdb'

vi.mock('@/api/tmdb', () => ({
  tmdb: { get: vi.fn() },
}))

/** Fabrique un acteur tel que TMDB le renvoie dans credits.cast */
function actor(n) {
  return { id: n, name: `Acteur ${n}`, character: `Rôle ${n}`, profile_path: `/acteur${n}.jpg` }
}

/** Un film tel que TMDB le renvoie avec append_to_response=credits,videos,recommendations */
function duneResponse(frenchVideos) {
  return {
    data: {
      id: 438631,
      title: 'Dune',
      release_date: '2021-09-15',
      runtime: 155,
      genres: [
        { id: 878, name: 'Science-Fiction' },
        { id: 12, name: 'Aventure' },
      ],
      overview: 'Paul Atreides…',
      vote_average: 7.8,
      vote_count: 12000,
      poster_path: '/dune.jpg',
      backdrop_path: '/dune-fond.jpg',
      credits: { cast: [actor(1), actor(2)] },
      videos: { results: frenchVideos },
      recommendations: {
        results: [{ id: 693134, title: 'Dune : Deuxième partie', release_date: '2024-02-27' }],
      },
    },
  }
}

/** Vidéos TMDB */
const frenchTrailer = { type: 'Trailer', site: 'YouTube', key: 'cle-fr' }
const frenchTeaser = { type: 'Teaser', site: 'YouTube', key: 'teaser-fr' }
const englishTrailer = { type: 'Trailer', site: 'YouTube', key: 'cle-en' }

describe('getMovie', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('transforme la fiche TMDB au format MovieDetail', async () => {
    tmdb.get.mockResolvedValueOnce(duneResponse([frenchTrailer]))

    const movie = await getMovie(438631)

    expect(movie).toMatchObject({
      id: 438631,
      title: 'Dune',
      year: '2021',
      runtime: 155,
      genres: ['Science-Fiction', 'Aventure'],
      overview: 'Paul Atreides…',
      rating: 7.8,
      voteCount: 12000,
      posterPath: '/dune.jpg',
      backdropPath: '/dune-fond.jpg',
      releaseDate: '2021-09-15',
    })
    expect(movie.cast[0]).toEqual({
      id: 1,
      name: 'Acteur 1',
      character: 'Rôle 1',
      profilePath: '/acteur1.jpg',
    })
    // Les recommandations ont le même format que les cartes de la grille
    expect(movie.recommendations[0]).toMatchObject({
      id: 693134,
      type: 'movie',
      title: 'Dune : Deuxième partie',
      year: '2024',
    })
  })

  it('bande-annonce française trouvée : un seul appel à TMDB', async () => {
    tmdb.get.mockResolvedValueOnce(duneResponse([frenchTeaser, frenchTrailer]))

    const movie = await getMovie(438631)

    expect(movie.trailerKey).toBe('cle-fr') // le teaser est ignoré
    expect(tmdb.get).toHaveBeenCalledTimes(1)
    expect(tmdb.get).toHaveBeenCalledWith('/movie/438631', {
      params: { append_to_response: 'credits,videos,recommendations' },
    })
  })

  it('pas de bande-annonce française : appel à /movie/{id}/videos en en-US', async () => {
    tmdb.get
      .mockResolvedValueOnce(duneResponse([frenchTeaser]))
      .mockResolvedValueOnce({ data: { results: [englishTrailer] } })

    const movie = await getMovie(438631)

    expect(movie.trailerKey).toBe('cle-en')
    expect(tmdb.get).toHaveBeenCalledTimes(2)
    expect(tmdb.get).toHaveBeenLastCalledWith('/movie/438631/videos', {
      params: { language: 'en-US' },
    })
  })

  it('aucune bande-annonce, ni en français ni en anglais : trailerKey vaut null', async () => {
    tmdb.get
      .mockResolvedValueOnce(duneResponse([]))
      .mockResolvedValueOnce({ data: { results: [] } })

    const movie = await getMovie(438631)

    expect(movie.trailerKey).toBe(null)
  })

  it('film avec des infos manquantes : valeurs par défaut', async () => {
    // TMDB renvoie le strict minimum : pas de date, durée 0, ni genres, ni vidéos…
    tmdb.get
      .mockResolvedValueOnce({ data: { id: 1, title: 'Film inconnu', runtime: 0 } })
      .mockResolvedValueOnce({ data: {} })

    const movie = await getMovie(1)

    expect(movie).toEqual({
      id: 1,
      title: 'Film inconnu',
      year: '',
      runtime: null, // 0 = durée inconnue
      genres: [],
      overview: '',
      rating: 0,
      voteCount: 0,
      posterPath: null,
      backdropPath: null,
      releaseDate: '',
      cast: [],
      trailerKey: null,
      recommendations: [],
    })
  })

  it('distribution limitée à 15 acteurs', async () => {
    const response = duneResponse([frenchTrailer])
    // 20 acteurs : 1, 2, …, 20
    response.data.credits.cast = Array.from({ length: 20 }, (_, i) => actor(i + 1))
    tmdb.get.mockResolvedValueOnce(response)

    const movie = await getMovie(438631)

    expect(movie.cast).toHaveLength(15)
    expect(movie.cast[0].id).toBe(1) // les 15 premiers, dans l'ordre de TMDB
    expect(movie.cast[14].id).toBe(15)
  })
})
