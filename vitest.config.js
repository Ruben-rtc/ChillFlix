import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config.js'

// vite.config.js exporte une FONCTION (({ command }) => ({ … })) et non un objet,
// pour choisir base selon dev ou build. mergeConfig ne sait fusionner que des objets :
// on donne donc aussi une fonction à defineConfig, qui reçoit les mêmes infos
// (configEnv = { command, mode, … }), on appelle viteConfig(configEnv) pour obtenir
// l'objet de configuration de Vite, puis on y ajoute la partie « test ».
export default defineConfig((configEnv) =>
  mergeConfig(
    viteConfig(configEnv),
    defineConfig({
      test: {
        environment: 'jsdom',
        exclude: [...configDefaults.exclude, 'e2e/**'],
        root: fileURLToPath(new URL('./', import.meta.url)),
      },
    }),
  ),
)
