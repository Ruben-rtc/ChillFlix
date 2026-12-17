# Architecture de ChillFlix

ChillFlix est une bibliothèque de films : on cherche un film, on filtre et on trie les résultats, et on ouvre
la fiche d'un film (synopsis, bande-annonce, acteurs, recommandations). Toutes les données viennent de
l'API publique **TMDB** (The Movie Database). Le site est écrit en **Vue.js 3**.

Ce document explique **comment le code fonctionne**, avec des diagrammes du
[modèle C4](https://c4model.com). Le C4 décrit un logiciel en zoomant par niveaux, comme une carte :
on part de très loin (qui utilise le site ?) et on se rapproche jusqu'au code.

## Comment lire ce document

| Ordre | Diagramme | Question à laquelle il répond |
|---|---|---|
| 0 | [Vue.js en bref](#0--vuejs-en-bref) | Les 4 idées de Vue.js à connaître pour lire la suite |
| 1 | [Contexte](#niveau-1--contexte) | Qui utilise ChillFlix, et avec quels systèmes il communique ? |
| 2 | [Conteneurs](#niveau-2--conteneurs) | De quelles grandes briques ChillFlix est fait ? |
| 3 | [Composants](#niveau-3--composants) | Comment le code est-il rangé, et qui parle à qui ? |
| 4a | [Une recherche, étape par étape](#niveau-4a--une-recherche-étape-par-étape) | Que se passe-t-il quand on cherche « dune » ? |
| 4b | [Le store et src/api/](#niveau-4b--le-store-search-et-srcapi) | Que contiennent le store et les fonctions d'accès à TMDB ? |
| 4c | [Les états de la fiche film](#niveau-4c--les-4-états-de-la-fiche-film) | Que voit-on pendant le chargement, en cas d'erreur… ? |

**Conventions dans tous les diagrammes :**

- **Couleurs** : 🔵 bleu = personne ou page · 🔴 rouge ChillFlix = notre système · ⬛ gris pointillé = système externe.
  Aux niveaux 3 et 4, une couleur par couche : router 🔴, pages 🔵, composants 🟣, stores 🟠, accès à TMDB 🟢.
- **Flèche pleine** = ce que le code fait aujourd'hui. **Flèche en pointillés** = prévu mais pas encore codé,
  avec la tâche iceScrum entre parenthèses (ex. « appellera (FI1) »). Dans le diagramme de séquence (4a),
  les pointillés sont des **réponses**.
- Chaque diagramme existe en **SVG** (affiché ici, net à tous les zooms) et en **PNG haute qualité**
  (pour un rapport Word, une présentation ou l'impression), dans [`doc/c4/`](c4/).

---

## 0 · Vue.js en bref

![Vue.js en bref : les 4 idées pour lire ces diagrammes](c4/c4-0-vue-en-bref.svg)

[PNG haute qualité](c4/c4-0-vue-en-bref.png)

**Les 4 idées, en mots :**

1. **Un composant = un fichier `.vue`.** Chaque morceau d'écran (une carte de film, la barre de recherche,
   une page entière) est un fichier en 3 parties : `<template>` (le HTML), `<script>` (le comportement)
   et `<style scoped>` (le CSS, qui ne s'applique qu'à ce composant). Une page est un composant qui en
   assemble d'autres.
2. **La réactivité.** On ne modifie jamais le HTML à la main (pas de `document.getElementById`). On change une
   donnée (`this.loading = false`) et Vue met l'écran à jour tout seul.
3. **Parent ↔ enfant.** Un parent donne des données à son enfant par des **props** ; l'enfant prévient son
   parent par un **événement** (`$emit`). Un enfant ne modifie jamais une prop.
4. **Store et router.** Un **store Pinia** est une « boîte » de données partagée par plusieurs composants.
   **Vue Router** choisit la page à afficher selon l'adresse, sans recharger le site (application à page unique, SPA).

**Lexique** des mots qu'on retrouve dans les diagrammes :

| Mot | Ce que c'est |
|---|---|
| composant | un fichier `.vue` : un morceau d'écran réutilisable (ex. `MediaCard` = une carte de film) |
| page (vue) | un composant affiché par le router pour une adresse (ex. `SearchView` pour `/recherche`) |
| Options API | la façon d'écrire le `<script>` exigée par le cours : un objet avec `props`, `data`, `computed`, `watch`, `mounted`, `methods` |
| `props` | données reçues du composant parent (lecture seule) |
| `data` | données propres au composant ; les changer met l'écran à jour |
| `computed` | valeur calculée à partir d'autres données, recalculée toute seule |
| `watch` | « quand cette valeur change, exécute ce code » (ex. quand l'adresse change, relancer la recherche) |
| `mounted` | code exécuté une fois, quand le composant apparaît à l'écran |
| `methods` | les fonctions du composant |
| `$emit` / `@événement` | l'enfant envoie un événement, le parent l'écoute (ex. `@change="onPageChange"`) |
| `v-if` / `v-for` | dans le template : afficher seulement si… / répéter pour chaque élément d'une liste |
| store (Pinia) | données partagées entre composants : `state` (les données), `getters` (valeurs calculées), `actions` (fonctions) |
| router (Vue Router) | associe chaque adresse à une page ; `$router.push(...)` change d'adresse |
| axios | bibliothèque qui fait les appels HTTP vers TMDB |
| SPA | application à page unique : le navigateur charge le site une fois, ensuite seul le contenu change |

---

## Niveau 1 — Contexte

![C4 niveau 1 — Contexte de ChillFlix](c4/c4-1-contexte.svg)

[PNG haute qualité](c4/c4-1-contexte.png)

Le **visiteur** utilise ChillFlix dans son navigateur. ChillFlix n'a **pas de base de données à lui** :
il demande tout à **TMDB** (films, affiches, acteurs, genres) et affiche les bandes-annonces depuis **YouTube**.

---

## Niveau 2 — Conteneurs

![C4 niveau 2 — Conteneurs de ChillFlix](c4/c4-2-conteneurs.svg)

[PNG haute qualité](c4/c4-2-conteneurs.png)

ChillFlix est fait de deux briques :

- **le serveur de fichiers** (Vite pendant le développement) : il envoie une seule fois au navigateur le HTML,
  le JavaScript et le CSS ;
- **l'application web** : elle tourne ensuite entièrement **dans le navigateur du visiteur**. C'est elle qui
  appelle l'API TMDB (avec un jeton d'accès), affiche les images de TMDB et intègre YouTube.

Il n'y a donc pas de serveur « back-end » à nous : tout le travail se fait dans le navigateur.

---

## Niveau 3 — Composants

![C4 niveau 3 — Composants de l'application web](c4/c4-3-composants.svg)

[PNG haute qualité](c4/c4-3-composants.png)

On ouvre l'application web. Le code est rangé **en couches**, de haut en bas :

1. **Router** (`src/router/`) : lit l'adresse et choisit la page.
2. **Pages** (`src/views/`) : `SearchView` (accueil et résultats), `MovieView` (fiche d'un film), `NotFoundView` (404).
   Une page ne fait presque qu'assembler des composants.
3. **Composants** (`src/components/`), rangés par dossier : `search/` (page de résultats), `detail/` (fiche film),
   `layout/` (en-tête et pied de page, sur toutes les pages), `ui/` (briques réutilisables partout : carte de film,
   carrousel, pagination…).
4. **Stores** (`src/stores/`) : les données partagées. `search` garde la recherche en cours et ses résultats.
5. **Accès à TMDB** (`src/api/`) : les seuls fichiers qui parlent à TMDB, tous via le client `tmdb.js`.

**Règles d'architecture qui en découlent :**

- Seuls les fichiers de `src/api/` appellent TMDB, et tous passent par `tmdb.js` (adresse, jeton, langue au même endroit).
- Les fonctions de `src/api/` renvoient toujours **notre format** (`MovieCard`, `MovieDetail`) : les composants
  ne voient jamais le format brut de TMDB. Si TMDB change, on ne corrige qu'un fichier.
- L'**adresse est la source de vérité** pour la recherche (`/recherche?q=dune&page=2`) : on peut la partager
  ou revenir en arrière, la recherche est la même.
- Les composants de `ui/` ne connaissent ni TMDB ni les stores : ils reçoivent tout par leurs props, ce qui
  permet de les réutiliser (ex. `MediaCard` dans la grille ET dans les recommandations).

---

## Niveau 4a — Une recherche, étape par étape

![C4 niveau 4a — Une recherche, étape par étape](c4/c4-4a-recherche-sequence.svg)

[PNG haute qualité](c4/c4-4a-recherche-sequence.png)

C'est un **diagramme de séquence** : chaque colonne est une partie du code, le temps descend, et chaque
flèche numérotée est un appel (pleine) ou une réponse (pointillés). Les numéros correspondent au tableau :

| Étape | Ce qui se passe |
|---|---|
| 1-2 | Le visiteur tape « dune ». `SearchBar` change l'adresse en `/recherche?q=dune`. |
| 3 | Le router affiche `SearchView`. Son `watch` voit que l'adresse a changé. |
| 4-5 | `SearchView` copie le texte et la page dans le store `search`, puis appelle son action `fetchResults()`. |
| 6 | Le store met `loading` à `true` : grâce à la réactivité, `ResultsGrid` affiche des cartes « squelettes » grises. |
| 7 | Il y a un texte, donc le store appelle `searchMovies('dune', 1)`. Sur l'accueil (sans texte), il appelle `getPopularMovies()`. |
| 8-9 | `searchMovies` appelle TMDB (`GET /search/movie`) avec le jeton et la langue française. TMDB répond 20 films. |
| 10-11 | Chaque film est converti au format commun par `toMovieCard`, puis la fonction renvoie une « page de résultats » (`ListePage`). |
| 12 | Le store range la réponse (`results`, `totalResults`, `totalPages`) et remet `loading` à `false`. |
| 13-14 | Réactivité : `ResultsGrid` affiche les 20 cartes, `ResultsHeader` le nombre de films, et le visiteur voit les résultats. |

Les cas particuliers (accueil, erreur, changement de page) sont résumés en bas du diagramme.

---

## Niveau 4b — Le store search et src/api/

![C4 niveau 4b — Le store search et src/api/](c4/c4-4b-store-api.svg)

[PNG haute qualité](c4/c4-4b-store-api.png)

Le diagramme 4a montrait **l'ordre** des appels ; celui-ci montre **ce que contient** chaque partie :

- **`useSearchStore`** : toutes ses données (`state`) avec leur type, son getter `hasFilters()` et ses actions.
  `lastSearchUrl` est écrit par le router après chaque recherche, pour que le fil d'Ariane de la fiche film
  ramène aux mêmes résultats.
- **`search.js`** : les fonctions qui parlent à TMDB. `discoverMovies` (filtres et tri) est encore à faire (FI4 / T1).
- **`MovieCard`** : le format commun d'un film dans une liste, utilisé par toutes les cartes.
- **`ListePage`** : ce que renvoient les fonctions de recherche (les films de la page, le total, le nombre de pages).
- **`tmdb`** : le client axios configuré une seule fois (adresse de base, jeton, langue `fr-FR`).

---

## Niveau 4c — Les 4 états de la fiche film

![C4 niveau 4c — Les 4 états de la fiche film](c4/c4-4c-fiche-etats.svg)

[PNG haute qualité](c4/c4-4c-fiche-etats.png)

C'est un **diagramme d'états** : `MovieView` affiche toujours **un seul** de ces 4 blocs, choisi dans le
template avec `v-if` / `v-else-if` selon ses données (`loading`, `notFound`, `error`, `movie`).

| Étape | Ce qui se passe |
|---|---|
| 1 | Le visiteur clique sur une carte de film : c'est un lien vers `/film/:id`. Le router affiche `MovieView`. |
| 2 | Au démarrage (`mounted`), `MovieView` appelle `loadMovie()` : état **Chargement**, un squelette gris s'affiche. |
| 3 | `loadMovie()` appelle `getMovie(id)` de `movies.js`, qui récupère en **un seul appel TMDB** la fiche, les acteurs, les vidéos et les recommandations. |
| 4 | Selon la réponse : **Fiche affichée** ; ou **Film introuvable** si TMDB répond 404 ; ou **Erreur** (réseau, TMDB en panne) avec un bouton « Réessayer ». |
| 5 | Clic sur une recommandation : la page reste la même, seul l'`id` change. Le `watch` sur `id` relance `loadMovie()` et on repasse par **Chargement**. |
| 6 | Le fil d'Ariane ramène à la dernière recherche grâce à `lastSearchUrl` (voir 4b). |

---

## Mettre à jour les diagrammes

Les diagrammes sont dessinés par le script [`doc/c4/generer.py`](c4/generer.py). Quand le code change
(une fonction renommée, une tâche terminée : une flèche en pointillés devient pleine…) :

1. modifier le texte ou la flèche dans `generer.py` ;
2. lancer `python generer.py` dans `doc/c4/` (réécrit les SVG) ;
3. refaire les PNG : `rsvg-convert -z 2 c4-1-contexte.svg -o c4-1-contexte.png` (pareil pour les autres).
