/**
 * Détail d'un film.
 *
 * FORMAT de la fiche (utilisé par MovieView et les composants de src/components/detail) :
 * @typedef {Object} MovieDetail
 * @property {number} id
 * @property {string} title
 * @property {string} year
 * @property {number|null} runtime        en minutes
 * @property {string[]} genres            ex. ['Science-Fiction', 'Aventure']
 * @property {string} overview            synopsis
 * @property {number} rating
 * @property {number} voteCount
 * @property {string|null} posterPath
 * @property {string|null} backdropPath
 * @property {string} releaseDate
 * @property {{ id: number, name: string, character: string, profilePath: string|null }[]} cast
 * @property {string|null} trailerKey     clé YouTube de la bande-annonce
 * @property {import('./search').MovieCard[]} recommendations
 */
import { tmdb } from './tmdb'
import { toMovieCard } from './search'

/** Nombre d'acteurs gardés pour le carrousel « Distribution ». */
const MAX_CAST = 15

/**
 * Cherche la bande-annonce YouTube dans une liste de vidéos TMDB.
 * @param {{ type: string, site: string, key: string }[]} videos
 * @returns {string|null} clé YouTube, ou null s'il n'y en a pas
 */
function findTrailerKey(videos) {
  // On parcourt les vidéos une par une
  for (let i = 0; i < videos.length; i++) {
    const video = videos[i]
    // On garde la première qui est une bande-annonce (pas un teaser…) hébergée sur YouTube
    if (video.type === 'Trailer' && video.site === 'YouTube') {
      return video.key // la clé YouTube, ex. 'n9xhJrPXop4'
    }
  }
  // Aucune bande-annonce trouvée
  return null
}

/**
 * Transforme un acteur de TMDB (credits.cast) dans le format de la fiche.
 */
function toCastMember(person) {
  // Seulement les infos utiles au carrousel, avec nos noms de champs
  return {
    id: person.id,
    name: person.name,
    character: person.character ?? '',
    profilePath: person.profile_path ?? null,
  }
}

/**
 * Récupère toute la fiche d'un film et la transforme au format MovieDetail.
 * Tâche M1 · Arthur
 * Appel : /movie/{id}?append_to_response=credits,videos,recommendations
 * @param {number|string} id  id TMDB du film (ex. 438631 pour Dune)
 * @returns {Promise<MovieDetail>}
 */
export async function getMovie(id) {
  // 1. Un seul appel pour la fiche, la distribution, les vidéos et les recommandations
  const response = await tmdb.get(`/movie/${id}`, {
    params: { append_to_response: 'credits,videos,recommendations' },
  })
  const data = response.data

  // 2. Bande-annonce : d'abord en français…
  const frenchVideos = data.videos?.results ?? []
  let trailerKey = findTrailerKey(frenchVideos)

  // 3. … sinon en anglais (beaucoup de bandes-annonces n'existent qu'en anglais)
  if (trailerKey === null) {
    const englishResponse = await tmdb.get(`/movie/${id}/videos`, {
      params: { language: 'en-US' },
    })
    const englishVideos = englishResponse.data.results ?? []
    trailerKey = findTrailerKey(englishVideos)
  }

  // 4. Transformation au format MovieDetail
  const releaseDate = data.release_date ?? ''
  const genres = data.genres ?? []
  const cast = data.credits?.cast ?? []
  const recommendations = data.recommendations?.results ?? []

  return {
    id: data.id,
    title: data.title,
    year: releaseDate.slice(0, 4),
    runtime: data.runtime || null, // TMDB renvoie 0 quand la durée est inconnue
    // [{ id: 878, name: 'Science-Fiction' }, …] → ['Science-Fiction', …]
    genres: genres.map(function (genre) {
      return genre.name
    }),
    overview: data.overview ?? '',
    rating: data.vote_average ?? 0,
    voteCount: data.vote_count ?? 0,
    posterPath: data.poster_path ?? null,
    backdropPath: data.backdrop_path ?? null,
    releaseDate: releaseDate,
    cast: cast.slice(0, MAX_CAST).map(toCastMember), // les 15 premiers acteurs seulement
    trailerKey: trailerKey,
    recommendations: recommendations.map(toMovieCard), // même format que les cartes de la grille
  }
}
