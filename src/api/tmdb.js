/**
 * Client HTTP de l'API TMDB : tous les appels à TMDB passent par ici.
 * Le jeton est lu dans .env.local (VITE_TMDB_TOKEN), voir .env.example.
 * Doc : https://developer.themoviedb.org/reference/intro/getting-started
 */
import axios from 'axios'

// axios.create prépare un client avec des réglages communs à toutes les requêtes :
// on écrit ensuite seulement tmdb.get('/search/movie', …) au lieu de l'adresse complète
export const tmdb = axios.create({
  baseURL: 'https://api.themoviedb.org/3', // début de toutes les adresses TMDB
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`, // le jeton prouve à TMDB qui on est
  },
  params: { language: 'fr-FR' }, // titres, synopsis et genres en français
})
