/**
 * Adresse d'une image TMDB (affiche, photo d'acteur, image de fond).
 * TMDB donne seulement la fin de l'adresse (ex. '/abc.jpg') : on ajoute le début et la taille.
 */
export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p'

/**
 * @param {string|null} path  fin de l'adresse donnée par TMDB, ex. '/abc.jpg'
 * @param {string} size  w185 (acteurs), w342 (affiches), w1280 (fonds)
 * @returns {string|null} l'adresse complète, ou null s'il n'y a pas d'image
 */
export function tmdbImage(path, size = 'w342') {
  // Pas d'image chez TMDB : on renvoie null, le composant affichera une image par défaut
  if (!path) return null
  // ex. https://image.tmdb.org/t/p/w342/abc.jpg
  return `${TMDB_IMAGE_BASE}/${size}${path}`
}
