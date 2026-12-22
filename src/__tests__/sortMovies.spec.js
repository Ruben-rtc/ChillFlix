/**
 * Tests de src/utils/sortMovies.js (tâche T2) : tri des films dans le navigateur.
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { sortMovies } from '@/utils/sortMovies'

const movies = [
  { id: 1, title: 'Zodiac', rating: 7.7, voteCount: 6000, releaseDate: '2007-03-02' },
  { id: 2, title: 'Alien', rating: 8.2, voteCount: 15000, releaseDate: '1979-05-25' },
  { id: 3, title: 'Élysium', rating: 6.5, voteCount: 9000, releaseDate: '2013-08-07' },
]

// Les ids dans l'ordre obtenu : plus court à comparer que les films entiers
const sortedIds = (list, sort) => sortMovies(list, sort).map((movie) => movie.id)

describe('sortMovies', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("garde l'ordre reçu quand aucun tri n'est choisi (pertinence)", () => {
    expect(sortedIds(movies, null)).toEqual([1, 2, 3])
  })

  it("garde l'ordre reçu quand le tri de l'URL n'existe pas", () => {
    expect(sortedIds(movies, 'nimporte')).toEqual([1, 2, 3])
  })

  it('rating : de la meilleure à la moins bonne note', () => {
    expect(sortedIds(movies, 'rating')).toEqual([2, 1, 3])
  })

  it('rating : garde 100 votes, retire 99 votes', () => {
    const list = [
      { ...movies[0], id: 10, rating: 10, voteCount: 99 },
      { ...movies[0], id: 11, rating: 5, voteCount: 100 },
    ]
    expect(sortedIds(list, 'rating')).toEqual([11])
  })

  it('date : du plus récent au plus ancien', () => {
    expect(sortedIds(movies, 'date')).toEqual([3, 1, 2])
  })

  it("date : garde un film sorti aujourd'hui, retire ceux à venir et ceux sans date", () => {
    // On fixe la date du jour pour que le test donne toujours le même résultat
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-15T12:00:00Z'))
    const list = [
      { ...movies[0], id: 20, releaseDate: '2026-06-15' },
      { ...movies[0], id: 21, releaseDate: '2026-06-16' },
      { ...movies[0], id: 22, releaseDate: '' },
    ]
    expect(sortedIds(list, 'date')).toEqual([20])
  })

  it('title : ordre alphabétique français (« Élysium » avant « Zodiac »)', () => {
    expect(sortedIds(movies, 'title')).toEqual([2, 3, 1])
  })

  it('ne modifie pas le tableau reçu', () => {
    for (const sort of ['rating', 'date', 'title']) sortMovies(movies, sort)
    expect(movies.map((movie) => movie.id)).toEqual([1, 2, 3])
  })
})
