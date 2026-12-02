# Architecture de ChillFlix — modèle C4

Le [modèle C4](https://c4model.com) décrit l'architecture en zoomant par niveaux, comme une carte :

| Niveau | Question | Diagramme |
|---|---|---|
| 1. Contexte | Qui utilise ChillFlix, et avec quoi il communique ? | [Contexte](#niveau-1--contexte) |
| 2. Conteneurs | De quelles grandes briques ChillFlix est fait ? | [Conteneurs](#niveau-2--conteneurs) |
| 3. Composants | Qu'y a-t-il dans l'application web ? | [Composants](#niveau-3--composants) |

Le niveau 4 (code) n'est pas dessiné : le code et ses commentaires suffisent.

**Légende des couleurs** (couleurs standard du C4) :

| Couleur | Signification |
|---|---|
| 🟦 bleu foncé | personne (utilisateur) |
| 🔵 bleu | notre système / nos conteneurs |
| 🩵 bleu clair | nos composants |
| ⬜ gris | système externe (pas fait par nous) |

Les diagrammes sont écrits en [Mermaid](https://mermaid.js.org) : GitHub les affiche directement.

---

## Niveau 1 — Contexte

ChillFlix vu de loin : un visiteur cherche des films, ChillFlix récupère les données chez TMDB.

```mermaid
flowchart TB
    visiteur["<b>Visiteur</b><br/><i>[Personne]</i><br/><br/>Cherche des films, les filtre,<br/>les trie et consulte leur fiche"]

    chillflix["<b>ChillFlix</b><br/><i>[Système logiciel]</i><br/><br/>Bibliothèque de films :<br/>recherche, filtres, tri, fiche détaillée"]

    tmdb["<b>The Movie Database (TMDB)</b><br/><i>[Système externe]</i><br/><br/>Base de données de films :<br/>infos, affiches, acteurs"]

    youtube["<b>YouTube</b><br/><i>[Système externe]</i><br/><br/>Héberge les bandes-annonces"]

    visiteur -- "Utilise<br/>[navigateur web]" --> chillflix
    chillflix -- "Lit les films, genres, acteurs<br/>[API REST JSON, HTTPS]" --> tmdb
    chillflix -- "Affiche la bande-annonce<br/>[iframe, HTTPS]" --> youtube

    classDef person fill:#08427B,stroke:#052E56,color:#fff
    classDef system fill:#1168BD,stroke:#0B4884,color:#fff
    classDef external fill:#999999,stroke:#6B6B6B,color:#fff
    class visiteur person
    class chillflix system
    class tmdb,youtube external
```

---

## Niveau 2 — Conteneurs

On ouvre ChillFlix : c'est une application web qui tourne entièrement dans le navigateur (SPA). Il n'y a pas de serveur ni de base de données à nous : toutes les données viennent de TMDB.

```mermaid
flowchart TB
    visiteur["<b>Visiteur</b><br/><i>[Personne]</i>"]

    subgraph chillflix["ChillFlix [Système logiciel]"]
        direction TB
        serveur["<b>Serveur de fichiers</b><br/><i>[Vite en dév. / hébergement statique]</i><br/><br/>Envoie au navigateur<br/>le HTML, le JS et le CSS"]
        spa["<b>Application web</b><br/><i>[Vue 3, Vue Router, Pinia, axios]</i><br/><br/>Tourne dans le navigateur :<br/>pages, recherche, filtres, tri, fiche film"]
    end

    api["<b>API TMDB</b><br/><i>[Système externe]</i><br/>api.themoviedb.org/3"]
    images["<b>Images TMDB</b><br/><i>[Système externe]</i><br/>image.tmdb.org"]
    youtube["<b>YouTube</b><br/><i>[Système externe]</i><br/>youtube-nocookie.com"]

    visiteur -- "Ouvre le site<br/>[HTTPS]" --> serveur
    serveur -- "Livre l'application" --> spa
    visiteur -- "Clique, cherche, filtre" --> spa
    spa -- "Demande films, genres, fiches<br/>[JSON, HTTPS, jeton Bearer]" --> api
    spa -- "Affiche affiches et photos<br/>[HTTPS]" --> images
    spa -- "Intègre la bande-annonce<br/>[iframe]" --> youtube

    classDef person fill:#08427B,stroke:#052E56,color:#fff
    classDef container fill:#438DD5,stroke:#2E6295,color:#fff
    classDef external fill:#999999,stroke:#6B6B6B,color:#fff
    class visiteur person
    class serveur,spa container
    class api,images,youtube external
    style chillflix fill:#EAF2FB,stroke:#1168BD,stroke-dasharray:5 5,color:#0B4884
```

---

## Niveau 3 — Composants

On ouvre l'application web. Elle est rangée en couches : les **pages** assemblent des **composants**, les données partagées passent par les **stores**, et seuls les fichiers de **`src/api/`** parlent à TMDB.

```mermaid
flowchart TB
    router["<b>Router</b><br/><i>src/router/index.js</i><br/><br/>/ et /recherche · /film/:id · 404"]

    subgraph pages["Pages — src/views/"]
        searchView["<b>SearchView</b><br/>Accueil et résultats :<br/>copie l'URL dans le store"]
        movieView["<b>MovieView</b><br/>Fiche d'un film"]
        notFound["<b>NotFoundView</b><br/>Page 404"]
    end

    subgraph composants["Composants — src/components/"]
        layout["<b>layout/</b><br/>AppHeader · SearchBar · AppFooter"]
        search["<b>search/</b><br/>ResultsHeader · SearchFilters ·<br/>ActiveFilters · ResultsGrid"]
        detail["<b>detail/</b><br/>DetailHero · OverviewSection ·<br/>TrailerPlayer · CastCarousel ·<br/>RecommendationsCarousel"]
        ui["<b>ui/</b> (réutilisables)<br/>MediaCard · BaseCarousel ·<br/>BasePagination · BaseTabs · BaseSelect ·<br/>EmptyState · ErrorState · CardSkeleton"]
    end

    subgraph stores["Stores Pinia — src/stores/"]
        searchStore["<b>search</b><br/>texte, filtres, tri, page,<br/>résultats, chargement, erreur"]
        genresStore["<b>genres</b><br/>liste des genres,<br/>chargée une fois"]
    end

    subgraph api["Accès à TMDB — src/api/"]
        searchApi["<b>search.js</b><br/>searchMovies · getPopularMovies ·<br/>discoverMovies · toMovieCard"]
        moviesApi["<b>movies.js</b><br/>getMovie (fiche, acteurs,<br/>vidéos, recommandations)"]
        genresApi["<b>genres.js</b><br/>getMovieGenres"]
        client["<b>tmdb.js</b><br/>client axios : adresse de base,<br/>jeton, langue fr-FR"]
    end

    tmdb["<b>API TMDB</b><br/><i>[Système externe]</i>"]

    router --> searchView
    router --> movieView
    router --> notFound

    searchView --> search
    searchView --> ui
    movieView --> detail
    detail --> ui
    search --> ui
    layout -- "change l'URL<br/>(/recherche?q=…)" --> router

    searchView -- "lit / écrit" --> searchStore
    search -- "lit" --> searchStore
    search -- "lit" --> genresStore
    movieView -- "appelle" --> moviesApi

    searchStore -- "appelle" --> searchApi
    genresStore -- "appelle" --> genresApi

    searchApi --> client
    moviesApi --> client
    genresApi --> client
    client -- "HTTPS, JSON" --> tmdb

    classDef component fill:#85BBF0,stroke:#5D82A8,color:#000
    classDef external fill:#999999,stroke:#6B6B6B,color:#fff
    class router,searchView,movieView,notFound,layout,search,detail,ui,searchStore,genresStore,searchApi,moviesApi,genresApi,client component
    class tmdb external
    style pages fill:#EAF2FB,stroke:#438DD5,color:#0B4884
    style composants fill:#EAF2FB,stroke:#438DD5,color:#0B4884
    style stores fill:#FFF4E5,stroke:#E8A33D,color:#7A4A00
    style api fill:#EAF7EE,stroke:#3FA65B,color:#1E5E30
```

**Règles qui en découlent :**

- Seuls les fichiers de `src/api/` appellent TMDB, et tous passent par `tmdb.js`. Un composant n'appelle jamais axios lui-même.
- Les fonctions de `src/api/` renvoient toujours **notre format** (`MovieCard`, `MovieDetail`) : les composants ne voient jamais le format brut de TMDB.
- L'URL est la source de vérité pour la recherche : `SearchView` copie l'URL dans le store `search`, puis appelle `fetchResults()`.
- Les composants de `ui/` ne connaissent ni TMDB ni les stores : ils reçoivent tout par leurs props, ce qui permet de les réutiliser.
