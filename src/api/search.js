/**
 * Recherche et liste de films.
 *
 * FORMAT COMMUN d'un film dans une liste (utilisé par MediaCard, ResultsGrid, carrousels) :
 * @typedef {Object} MovieCard
 * @property {number} id
 * @property {'movie'} type
 * @property {string} title
 * @property {string} year         ex. '2021' ('' si inconnue)
 * @property {string|null} posterPath  ex. '/abc.jpg' → utiliser tmdbImage() de src/utils/image.js
 * @property {number} rating        note sur 10
 * @property {number} voteCount
 * @property {number} popularity
 * @property {number[]} genreIds
 * @property {string} releaseDate   ex. '2021-09-15'
 */
import { tmdb } from './tmdb'

/** TMDB refuse les pages au-delà de 500, même si total_pages est plus grand. */
const MAX_PAGES = 500

/**
 * Transforme un film renvoyé par TMDB dans le format commun.
 * Tâche R2 · Arthur
 * @returns {MovieCard}
 */
export function toMovieCard(movie) {
  // ?? '' : si TMDB ne donne pas de date, on met un texte vide (évite une erreur avec slice)
  const releaseDate = movie.release_date ?? ''

  // On renomme les champs de TMDB (poster_path…) avec nos noms (posterPath…)
  // et on met une valeur par défaut quand une info manque
  return {
    id: movie.id,
    type: 'movie',
    title: movie.title,
    year: releaseDate.slice(0, 4), // '2021-09-15' → '2021' (les 4 premiers caractères)
    posterPath: movie.poster_path ?? null,
    rating: movie.vote_average ?? 0,
    voteCount: movie.vote_count ?? 0,
    popularity: movie.popularity ?? 0,
    genreIds: movie.genre_ids ?? [],
    releaseDate,
  }
}

/**
 * Recherche des films par texte (/search/movie).
 * Tâche R2 · Arthur
 * @param {string} query  texte recherché
 * @param {number} [page=1]
 * @param {string|null} [year]  année de sortie, ex. '2021' (FI4)
 * @returns {Promise<{ results: MovieCard[], totalResults: number, totalPages: number }>}
 */
export async function searchMovies(query, page = 1, year = null) {
  // Texte sans les espaces au début et à la fin ('' si query n'existe pas)
  const text = (query ?? '').trim()

  // Pas de texte : inutile d'appeler TMDB, on renvoie une liste vide
  if (!text) {
    return { results: [], totalResults: 0, totalPages: 0 }
  }

  const params = { query: text, page } // devient ?query=dune&page=1 dans l'adresse
  // Année : seulement si elle est choisie (FI4). Le genre n'existe pas dans /search/movie
  if (year) params.primary_release_year = year

  // Appel à TMDB : await attend la réponse avant de continuer.
  // { data } récupère directement la partie « data » de la réponse d'axios
  const { data } = await tmdb.get('/search/movie', { params })

  return {
    results: data.results.map(toMovieCard), // chaque film TMDB → format commun
    totalResults: data.total_results,
    totalPages: Math.min(data.total_pages, MAX_PAGES), // jamais plus de 500 pages
  }
}

/**
 * Auteur : Ruben
 * Films populaires (/movie/popular) : affichés quand il n'y a pas de recherche.
 * @param {number} [page=1]
 * @returns {Promise<{ results: MovieCard[], totalResults: number, totalPages: number }>}
 */
export async function getPopularMovies(page = 1) {
  const { data } = await tmdb.get('/movie/popular', {
    params: { page }, // devient ?page=1 dans l'adresse
  })

  // Même format que searchMovies : la grille, le titre et la pagination marchent pareil
  return {
    results: data.results.map(toMovieCard),
    totalResults: data.total_results,
    totalPages: Math.min(data.total_pages, MAX_PAGES),
  }
}

/**
 * Correspondance entre le tri de l'adresse (?tri=…) et le sort_by de TMDB.
 * Tâche T1 · Ruben
 */
const SORT_BY = {
  rating: 'vote_average.desc', // Mieux notés
  date: 'primary_release_date.desc', // Plus récents
  title: 'title.asc', // Titre A → Z
}

/**
 * Liste de films sans texte, filtrée et triée par TMDB (/discover/movie).
 * Tâches FI4 · Arthur (filtres) et T1 · Ruben (tri)
 * @param {{ genre?: string|null, year?: string|null, sort?: string|null, page?: number }} options
 * @returns {Promise<{ results: MovieCard[], totalResults: number, totalPages: number }>}
 */
export async function discoverMovies({ genre, year, sort, page = 1 } = {}) {
  // sort_by : le tri choisi, ou la popularité par défaut (?? = si sort n'est pas dans SORT_BY)
  const params = { sort_by: SORT_BY[sort] ?? 'popularity.desc', page }

  // Filtres : seulement s'ils sont choisis (FI4)
  if (genre) params.with_genres = genre
  if (year) params.primary_release_year = year

  // Mieux notés : au moins 100 votes, sinon un film noté 10/10 par 1 personne passe premier
  if (sort === 'rating') params['vote_count.gte'] = 100
  // Plus récents : seulement les films déjà sortis (pas ceux annoncés pour 2030)
  if (sort === 'date') params['primary_release_date.lte'] = new Date().toISOString().slice(0, 10)

  const { data } = await tmdb.get('/discover/movie', { params })

  return {
    results: data.results.map(toMovieCard),
    totalResults: data.total_results,
    totalPages: Math.min(data.total_pages, MAX_PAGES),
  }
}
