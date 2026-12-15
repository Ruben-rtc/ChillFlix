/**
 * Liste des genres de films en français (878 = Science-Fiction…).
 * Tâche FI1 · Arthur
 * Doc : https://developer.themoviedb.org/reference/genre-movie-list
 */
import { tmdb } from './tmdb'

/** @returns {Promise<{ id: number, name: string }[]>} */
export async function getMovieGenres() {
  // TMDB renvoie { genres: [{ id: 28, name: 'Action' }, …] } : on ne garde que le tableau.
  // La langue (fr-FR) est déjà réglée dans le client tmdb
  const { data } = await tmdb.get('/genre/movie/list')
  return data.genres
}
