/**
 * Point de départ de l'application : crée l'app Vue et lui ajoute ses outils.
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

// Styles globaux : les variables de couleurs/espacements (tokens) puis les styles de base
import './assets/tokens.css'
import './assets/base.css'

// Crée l'application à partir du composant racine App.vue
const app = createApp(App)

app.use(createPinia()) // active Pinia : les stores (search, genres) deviennent utilisables partout
app.use(router) // active le router : les adresses /recherche, /film/:id…

// Affiche l'application dans la <div id="app"> de index.html
app.mount('#app')
