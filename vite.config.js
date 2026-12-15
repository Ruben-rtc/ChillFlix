// Deux outils de Node.js pour manipuler les chemins de fichiers.
// fileURLToPath : transforme une adresse « file:///C:/… » en chemin Windows « C:\… »
// URL : construit une adresse à partir d'un chemin relatif (ici './src')
import { fileURLToPath, URL } from 'node:url'

// defineConfig : fonction de Vite qui « emballe » la configuration.
// Elle ne change rien au fonctionnement, mais elle permet à VS Code de proposer
// l'autocomplétion et de signaler les fautes dans les options.
import { defineConfig } from 'vite'

// Plugin officiel qui apprend à Vite à lire les fichiers .vue
// (sans lui, Vite ne comprendrait pas <template>, <script> et <style>)
import vue from '@vitejs/plugin-vue'

// Plugin qui ajoute les Vue DevTools dans le navigateur pendant le développement
// (le petit panneau pour voir les composants, leurs données et les stores Pinia)
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
// export default : c'est ce que Vite lit quand il démarre.
// Ici, on donne une FONCTION à defineConfig au lieu d'un simple objet.
// Vite appelle cette fonction et lui passe des infos, dont « command » :
//   - 'serve' quand on lance npm run dev (serveur de développement)
//   - 'build' quand on lance npm run build (fabrication du site final dans dist/)
// ({ command }) récupère seulement cette info dans ce que Vite nous donne.
// => ({ … }) : la fonction renvoie directement l'objet de configuration
// (les parenthèses autour des accolades sont obligatoires pour renvoyer un objet).
export default defineConfig(({ command }) => ({
  // base : le dossier dans lequel le site sera publié.
  // Pourquoi : sur GitHub Pages, le site est à ruben-rtc.github.io/ChillFlix/ et non à la racine.
  // Sans ça, le site chercherait ses fichiers JS/CSS à la racine et resterait blanc.
  // condition ? valeurA : valeurB → si on construit le site final, '/ChillFlix/',
  // sinon (npm run dev) '/' : en local, rien ne change, le site reste sur localhost:5173/
  // Le router lit aussi cette valeur (import.meta.env.BASE_URL) pour comprendre les adresses.
  base: command === 'build' ? '/ChillFlix/' : '/',

  // plugins : les extensions que Vite utilise, dans l'ordre de la liste
  plugins: [
    vue(), // lire les fichiers .vue
    vueDevTools(), // ajouter les Vue DevTools (seulement en développement)
  ],

  // resolve : règles pour trouver les fichiers quand on fait un import
  resolve: {
    // alias : des raccourcis de chemins
    alias: {
      // '@' veut dire « le dossier src/ ».
      // Pourquoi : on peut écrire import MediaCard from '@/components/ui/MediaCard.vue'
      // depuis n'importe quel fichier, au lieu de '../../components/ui/MediaCard.vue'.
      // new URL('./src', import.meta.url) : le dossier src/ à côté de ce fichier de config
      // fileURLToPath(...) : converti en vrai chemin que Vite comprend
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})) // une parenthèse ferme la fonction (…) => ({ … }), l'autre ferme defineConfig( … )
