/** Nombre de votes minimum pour « Mieux notés » : le même que dans discoverMovies (T1) */
const MIN_VOTES = 100

/**
 * Trie une liste de films dans le navigateur (quand il y a un texte de recherche,
 * TMDB ne sait pas trier).
 * Seule la page reçue (20 films au maximum) est triée, pas tous les résultats de la recherche.
 * Tâche T2 · Ruben
 * @param {import('../api/search').MovieCard[]} movies
 * @param {'rating' | 'date' | 'title' | null} sort  null = pertinence (ordre reçu)
 * @returns {import('../api/search').MovieCard[]} une nouvelle liste (celle reçue n'est pas modifiée)
 */
export function sortMovies(movies, sort) {
  // Mieux notés : sans les films qui ont trop peu de votes (un 10/10 donné par 1 personne)
  if (sort === 'rating') {
    return movies
      .filter((movie) => movie.voteCount >= MIN_VOTES)
      .sort((a, b) => b.rating - a.rating) // b - a : du plus grand au plus petit
  }

  // Plus récents : sans les films pas encore sortis, ni ceux sans date.
  // Les dates '2021-09-15' se comparent comme du texte : l'ordre alphabétique = l'ordre du temps
  if (sort === 'date') {
    const today = new Date().toISOString().slice(0, 10)
    return movies
      .filter((movie) => movie.releaseDate !== '' && movie.releaseDate <= today)
      .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
  }

  // Titre A → Z : 'fr' classe les accents correctement (« Élysium » avant « Zodiac »)
  // [...movies] : on trie une copie, car sort() modifie le tableau
  if (sort === 'title') {
    return [...movies].sort((a, b) => a.title.localeCompare(b.title, 'fr'))
  }

  // Aucun tri (ou tri inconnu dans l'URL) : pertinence, l'ordre donné par TMDB
  return movies
}
