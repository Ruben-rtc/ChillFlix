/**
 * Router : fait le lien entre une adresse du navigateur et la page (view) à afficher.
 */
import { createRouter, createWebHistory } from 'vue-router'
import SearchView from '../views/SearchView.vue'
import { useSearchStore } from '../stores/search'

const router = createRouter({
  // Adresses « normales » (/recherche) au lieu d'adresses avec # (/#/recherche)
  history: createWebHistory(import.meta.env.BASE_URL),

  // La liste des pages : quelle adresse affiche quel composant
  routes: [
    // L'accueil renvoie vers la page de d'accueil '/' : (films populaires tant qu'on n'a rien cherché)
    { path: '/recherche', alias: '/', name: 'search', component: SearchView },

    // Fiche d'un film : /film/438631
    {
      path: '/film/:id(\\d+)', // :id = l'id TMDB du film ; \d+ = seulement des chiffres
      name: 'movie',
      component: () => import('../views/MovieView.vue'), // chargé seulement quand on ouvre une fiche
      props: true, // l'id de l'adresse arrive dans MovieView comme une prop
    },

    // Toutes les autres adresses : page 404
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],

  // Où placer la page quand on change d'adresse
  scrollBehavior(to, from, savedPosition) {
    // Bouton Retour du navigateur : on revient là où on était
    if (savedPosition) return savedPosition
    // Lien vers une ancre (#distribution) : on y descend, en laissant la place du header
    if (to.hash) return { el: to.hash, top: 130, behavior: 'smooth' }
    // Sinon : en haut de la page
    return { top: 0 }
  },
})

// Après chaque navigation vers la page de résultats, on garde son adresse complète
// (avec la recherche, les filtres, le tri et la page) pour le lien « Résultats » de la fiche.
router.afterEach((to) => {
  if (to.name === 'search') {
    useSearchStore().lastSearchUrl = to.fullPath
  }
})

export default router
