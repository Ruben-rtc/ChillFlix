# Génère les 3 diagrammes C4 de ChillFlix en SVG (thème sombre, couleurs ChillFlix)
# Lancer depuis doc/c4/ : python generer.py  (réécrit les 3 fichiers .svg)
from xml.sax.saxutils import escape as e

FONT = "Inter, 'Segoe UI', system-ui, -apple-system, sans-serif"
BG, CARD, BORDER = "#0B0E13", "#121722", "#232B3A"
TXT, TXT2, TXT3 = "#F4F6FA", "#AEB7C6", "#7C8799"
RED = "#E50914"
COL = {
    "person":   ("#3B5BDB", "#1E3A8A"),
    "system":   ("#E50914", "#9F0710"),
    "container":("#F0444F", "#B3121D"),
    "external": ("#3A4252", "#2A303C"),
}
LAYER = {  # niveau 3 : couleur par couche
    "router": "#E50914", "pages": "#4C7DFF", "comp": "#A26BFA",
    "stores": "#F5A524", "api": "#22C08A", "ext": "#6B7486",
}

def defs():
    g = ""
    for k, (a, b) in COL.items():
        g += f'<linearGradient id="g-{k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
    return f'''<defs>{g}
<marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8F9AAD"/></marker>
<filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/></filter>
</defs>'''

def frame(w, h, level, title, subtitle):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" font-family="{FONT}">
{defs()}
<rect width="{w}" height="{h}" rx="28" fill="{BG}"/>
<rect x="1" y="1" width="{w-2}" height="{h-2}" rx="27" fill="none" stroke="{BORDER}"/>
<text x="48" y="58" fill="{RED}" font-size="13" font-weight="700" letter-spacing="2.5">CHILLFLIX · C4 · NIVEAU {level}</text>
<text x="48" y="96" fill="{TXT}" font-size="32" font-weight="800">{e(title)}</text>
<text x="48" y="124" fill="{TXT2}" font-size="15">{e(subtitle)}</text>
'''

def node(cx, y, w, h, kind, title, tag, lines=(), icon=None):
    x = cx - w / 2
    s = f'<g filter="url(#shadow)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="18" fill="url(#g-{kind})"/></g>'
    if kind == "external":
        s += f'<rect x="{x+.5}" y="{y+.5}" width="{w-1}" height="{h-1}" rx="18" fill="none" stroke="#566074" stroke-dasharray="6 5"/>'
    ty = y + 34
    if icon == "person":
        s += f'<circle cx="{cx}" cy="{y-2}" r="22" fill="url(#g-person)" stroke="{BG}" stroke-width="4"/>'
        s += f'<circle cx="{cx}" cy="{y-8}" r="7" fill="#fff" opacity=".9"/><path d="M{cx-12},{y+12} q12,-16 24,0" fill="#fff" opacity=".9"/>'
        ty = y + 42
    s += f'<text x="{cx}" y="{ty}" text-anchor="middle" fill="#fff" font-size="20" font-weight="800">{e(title)}</text>'
    s += f'<text x="{cx}" y="{ty+22}" text-anchor="middle" fill="#fff" fill-opacity=".72" font-size="13" font-weight="600">[{e(tag)}]</text>'
    for i, l in enumerate(lines):
        s += f'<text x="{cx}" y="{ty+50+i*20}" text-anchor="middle" fill="#fff" fill-opacity=".92" font-size="14">{e(l)}</text>'
    return s

def comp(cx, y, w, h, color, title, lines=()):
    x = cx - w / 2
    s = f'<g filter="url(#shadow)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#1A2030"/></g>'
    s += f'<rect x="{x+.5}" y="{y+.5}" width="{w-1}" height="{h-1}" rx="14" fill="none" stroke="{color}" stroke-opacity=".55"/>'
    s += f'<rect x="{x}" y="{y+12}" width="5" height="{h-24}" rx="2.5" fill="{color}"/>'
    s += f'<text x="{x+22}" y="{y+30}" fill="{TXT}" font-size="16" font-weight="800">{e(title)}</text>'
    for i, l in enumerate(lines):
        s += f'<text x="{x+22}" y="{y+52+i*19}" fill="{TXT2}" font-size="13">{e(l)}</text>'
    return s

def pill(x, y, text, tech=None):
    w = max(len(text), len(tech or "")) * 7.2 + 26
    h = 40 if tech else 26
    s = f'<rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="{min(h/2,13)}" fill="{CARD}" stroke="{BORDER}"/>'
    if tech:
        s += f'<text x="{x}" y="{y-3}" text-anchor="middle" fill="{TXT}" font-size="13" font-weight="600">{e(text)}</text>'
        s += f'<text x="{x}" y="{y+13}" text-anchor="middle" fill="{TXT3}" font-size="11.5">[{e(tech)}]</text>'
    else:
        s += f'<text x="{x}" y="{y+4.5}" text-anchor="middle" fill="{TXT}" font-size="13" font-weight="600">{e(text)}</text>'
    return s

def line(pts, dashed=False):
    d = "M" + " L".join(f"{x},{y}" for x, y in pts)
    da = ' stroke-dasharray="6 6"' if dashed else ""
    return f'<path d="{d}" fill="none" stroke="#8F9AAD" stroke-width="1.8"{da} stroke-linejoin="round" marker-end="url(#arrow)"/>'

def band(x, y, w, h, color, label):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="20" fill="{color}" fill-opacity=".07" stroke="{color}" stroke-opacity=".35"/>'
            f'<text x="{x+w-22}" y="{y+26}" text-anchor="end" fill="{color}" font-size="12.5" font-weight="800" letter-spacing="1.6">{e(label.upper())}</text>')

def legend(x, y, items):
    s = ""
    for label, fill, dashed in items:
        s += f'<rect x="{x}" y="{y-13}" width="18" height="18" rx="5" fill="{fill}"' + (' stroke="#566074" stroke-dasharray="3 2"' if dashed else '') + '/>'
        s += f'<text x="{x+26}" y="{y+1}" fill="{TXT2}" font-size="13">{e(label)}</text>'
        x += 26 + len(label) * 7 + 34
    return s

C4LEG = [("Personne", "url(#g-person)", False), ("Notre système", "url(#g-system)", False),
         ("Nos conteneurs", "url(#g-container)", False), ("Système externe", "url(#g-external)", True)]

# ---------- Niveau 1 : contexte ----------
W, H = 1200, 860
s = frame(W, H, 1, "Contexte du système", "Qui utilise ChillFlix, et avec quels systèmes il communique.")
s += line([(600, 300), (600, 384)])
s += line([(520, 550), (345, 640)])
s += line([(680, 550), (855, 640)])
s += pill(600, 342, "Cherche, filtre, trie, consulte", "navigateur web")
s += pill(420, 598, "Lit films, genres, acteurs", "API REST JSON · HTTPS")
s += pill(790, 598, "Affiche la bande-annonce", "iframe · HTTPS")
s += node(600, 180, 340, 120, "person", "Visiteur", "Personne", ["Cherche des films et consulte", "leur fiche"], icon="person")
s += node(600, 388, 420, 160, "system", "ChillFlix", "Système logiciel", ["Bibliothèque de films : recherche,", "filtres, tri et fiche détaillée"])
s += node(300, 644, 360, 130, "external", "The Movie Database", "Système externe", ["Films, affiches, acteurs,", "genres (TMDB)"])
s += node(900, 644, 360, 130, "external", "YouTube", "Système externe", ["Héberge les bandes-annonces"])
s += legend(48, 820, [C4LEG[0], C4LEG[1], C4LEG[3]])
open("./c4-1-contexte.svg", "w").write(s + "</svg>")

# ---------- Niveau 2 : conteneurs ----------
W, H = 1200, 960
s = frame(W, H, 2, "Conteneurs", "ChillFlix est une application web qui tourne dans le navigateur. Toutes les données viennent de TMDB.")
s += f'<rect x="90" y="330" width="1020" height="250" rx="24" fill="{RED}" fill-opacity=".05" stroke="{RED}" stroke-opacity=".6" stroke-dasharray="8 7"/>'
s += f'<text x="114" y="360" fill="{RED}" font-size="13" font-weight="800" letter-spacing="1.6">CHILLFLIX · SYSTÈME LOGICIEL</text>'
s += line([(540, 270), (380, 400)])
s += line([(660, 270), (820, 400)])
s += line([(530, 470), (636, 470)])
s += line([(740, 540), (290, 730)])
s += line([(840, 540), (620, 730)])
s += line([(940, 540), (950, 730)])
s += pill(430, 318, "Ouvre le site", "HTTPS")
s += pill(770, 318, "Clique, cherche, filtre")
s += pill(583, 440, "Livre l'appli")
s += pill(450, 676, "Films, genres, fiches", "JSON · HTTPS · jeton Bearer")
s += pill(712, 650, "Affiches et photos", "HTTPS")
s += pill(946, 650, "Bande-annonce", "iframe")
s += node(600, 160, 300, 110, "person", "Visiteur", "Personne", [], icon="person")
s += node(330, 400, 400, 140, "container", "Serveur de fichiers", "Vite en dév. · hébergement statique", ["Envoie au navigateur le HTML,", "le JavaScript et le CSS"])
s += node(840, 400, 400, 140, "container", "Application web (SPA)", "Vue 3 · Vue Router · Pinia · axios", ["Tourne dans le navigateur : pages,", "recherche, filtres, tri, fiche film"])
s += node(260, 736, 320, 120, "external", "API TMDB", "Système externe", ["api.themoviedb.org/3"])
s += node(620, 736, 320, 120, "external", "Images TMDB", "Système externe", ["image.tmdb.org"])
s += node(980, 736, 320, 120, "external", "YouTube", "Système externe", ["youtube-nocookie.com"])
s += legend(48, 920, [C4LEG[0], C4LEG[2], C4LEG[3]])
open("./c4-2-conteneurs.svg", "w").write(s + "</svg>")

# ---------- Niveau 3 : composants ----------
W, H = 1540, 1330
A, B, C, D = 260, 640, 1020, 1340
BW = 280
s = frame(W, H, 3, "Composants de l'application web", "Les pages assemblent des composants, les données partagées passent par les stores, seul src/api/ parle à TMDB.")
s += band(40, 250, 1460, 150, LAYER["pages"], "Pages · src/views/")
s += band(40, 430, 1460, 190, LAYER["comp"], "Composants · src/components/")
s += band(40, 650, 1460, 140, LAYER["stores"], "Stores Pinia · src/stores/")
s += band(40, 820, 1460, 270, LAYER["api"], "Accès à TMDB · src/api/")
# flèches (derrière les boîtes)
s += line([(640, 210), (A, 290)]); s += line([(880, 210), (C, 290)]); s += line([(990, 210), (D - 40, 290)])
s += line([(A, 380), (A, 470)]); s += line([(C, 380), (C, 470)])
s += line([(A + BW/2, 530), (B - BW/2, 530)]); s += line([(C - BW/2, 530), (B + BW/2, 530)])
s += line([(D + BW/2, 530), (1515, 530), (1515, 175), (1040, 175)])
s += line([(A - BW/2, 335), (75, 335), (75, 725), (A - BW/2, 725)])
s += line([(A, 590), (A, 680)])
s += line([(A + 90, 590), (B - 60, 680)], dashed=True)
s += line([(C + BW/2, 335), (1195, 335), (1195, 895), (C + BW/2, 895)])
s += line([(A, 780), (A, 850)]); s += line([(B, 780), (B, 850)], dashed=True)
s += line([(A, 940), (B - 140, 975)]); s += line([(B, 940), (B, 975)]); s += line([(C, 940), (B + 140, 975)])
s += line([(B, 1050), (B, 1140)])
s += pill(1300, 175, "change l'URL")
s += pill(75, 530, "lit / écrit")
s += pill(A, 634, "lit")
s += pill(470, 634, "lira (FI)")
s += pill(1195, 610, "appelle getMovie")
s += pill(A, 815, "appelle")
s += pill(B, 815, "appellera (FI1)")
s += pill(B, 1095, "HTTPS · JSON")
# boîtes
s += comp(760, 140, 560, 70, LAYER["router"], "Router · src/router/index.js", ["/ et /recherche  ·  /film/:id  ·  404"])
s += comp(A, 290, BW, 90, LAYER["pages"], "SearchView", ["Accueil et résultats :", "copie l'URL dans le store"])
s += comp(C, 290, BW, 90, LAYER["pages"], "MovieView", ["Fiche d'un film : chargement,", "introuvable, erreur, fiche"])
s += comp(D, 290, BW, 90, LAYER["pages"], "NotFoundView", ["Page 404"])
s += comp(A, 470, BW, 120, LAYER["comp"], "search/", ["ResultsHeader · SearchFilters", "ActiveFilters · ResultsGrid"])
s += comp(B, 470, BW, 120, LAYER["comp"], "ui/ (réutilisables)", ["MediaCard · BaseCarousel · BaseTabs", "BasePagination · BaseSelect", "EmptyState · ErrorState", "(aussi utilisés par les pages)"])
s += comp(C, 470, BW, 120, LAYER["comp"], "detail/", ["DetailBreadcrumb · DetailHero", "OverviewSection · TrailerPlayer", "Cast- et RecommendationsCarousel", "(Breadcrumb lit lastSearchUrl)"])
s += comp(D, 470, BW, 120, LAYER["comp"], "layout/", ["AppHeader · SearchBar", "AppFooter", "(sur toutes les pages, via App.vue)"])
s += comp(A, 680, BW, 100, LAYER["stores"], "search", ["texte, filtres, tri, page,", "résultats, chargement, erreur,", "lastSearchUrl (écrit par le router)"])
s += comp(B, 680, BW, 100, LAYER["stores"], "genres", ["liste des genres,", "chargée une seule fois"])
s += comp(A, 850, BW, 90, LAYER["api"], "search.js", ["searchMovies · getPopularMovies", "discoverMovies · toMovieCard"])
s += comp(B, 850, BW, 90, LAYER["api"], "genres.js", ["getMovieGenres"])
s += comp(C, 850, BW, 90, LAYER["api"], "movies.js", ["getMovie : fiche, acteurs,", "vidéos, recommandations"])
s += comp(B, 975, 420, 75, LAYER["api"], "tmdb.js · client axios", ["adresse de base · jeton · langue fr-FR"])
s += node(B, 1140, 360, 100, "external", "API TMDB", "Système externe", [])
s += f'<path d="M1080,1290 h40" stroke="#8F9AAD" stroke-width="1.8" stroke-dasharray="6 6"/><text x="1130" y="1295" fill="{TXT2}" font-size="13">prévu, pas encore codé (tâche)</text>'
s += legend(48, 1295, [("Router", LAYER["router"], False), ("Pages", LAYER["pages"], False), ("Composants", LAYER["comp"], False),
                       ("Stores", LAYER["stores"], False), ("Accès API", LAYER["api"], False), ("Externe", "url(#g-external)", True)])
open("./c4-3-composants.svg", "w").write(s + "</svg>")
print("ok")

# ---------- Niveau 4 : code (le chemin d'une recherche) ----------
MONO = "'JetBrains Mono', 'Cascadia Code', Consolas, 'DejaVu Sans Mono', monospace"

def classbox(x, y, w, color, title, stereo, sections):
    """Boîte façon UML : en-tête coloré + sections. Renvoie (svg, positions des lignes, bas de la boîte)."""
    rows, s, cy = {}, "", y + 62
    body = ""
    for name, lines in sections:
        body += f'<line x1="{x}" y1="{cy-6}" x2="{x+w}" y2="{cy-6}" stroke="{BORDER}"/>'
        body += f'<text x="{x+20}" y="{cy+14}" fill="{color}" font-size="11" font-weight="800" letter-spacing="1.4">{e(name.upper())}</text>'
        cy += 26
        for item in lines:
            key, code, note = (item + (None,))[:3] if isinstance(item, tuple) else (None, item, None)
            body += f'<text x="{x+20}" y="{cy+14}" fill="{TXT}" font-size="13.5" font-family="{MONO}" xml:space="preserve" style="white-space:pre">{e(code)}</text>'
            if note:
                body += f'<text x="{x+w-18}" y="{cy+14}" text-anchor="end" fill="{TXT3}" font-size="12">{e(note)}</text>'
            if key:
                rows[key] = cy + 9
            cy += 23
        cy += 14
    h = cy - y
    s += f'<g filter="url(#shadow)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="#1A2030"/></g>'
    s += f'<rect x="{x+.5}" y="{y+.5}" width="{w-1}" height="{h-1}" rx="16" fill="none" stroke="{color}" stroke-opacity=".6"/>'
    s += f'<path d="M{x},{y+16} a16,16 0 0 1 16,-16 h{w-32} a16,16 0 0 1 16,16 v38 h{-w} z" fill="{color}" fill-opacity=".18"/>'
    s += f'<text x="{x+20}" y="{y+26}" fill="{color}" font-size="11.5" font-weight="700" letter-spacing="1">«{e(stereo)}»</text>'
    s += f'<text x="{x+20}" y="{y+46}" fill="{TXT}" font-size="17" font-weight="800" font-family="{MONO}">{e(title)}</text>'
    return s + body, rows, y + h

W, H = 1700, 1320
s = frame(W, H, "4b", "Code : le store search et src/api/",
          "La structure : ce que contient le store, les fonctions de search.js, et les formats de données qu'elles échangent.")

sv, sv_rows, sv_bottom = classbox(60, 160, 460, LAYER["pages"], "SearchView", "page Vue", [
    ("watch : $route.query", [("w1", "query ← q de l'URL"), ("w2", "page  ← page de l'URL"), ("w3", "searchStore.fetchResults()")]),
])
st, st_rows, st_bottom = classbox(60, sv_bottom + 90, 460, LAYER["stores"], "useSearchStore", "store Pinia · src/stores/search.js", [
    ("state", ["query: string", "genre: number | null", "year: number | null", "sort: string | null", "page: number",
               ("results", "results: MovieCard[]", "← ListePage"), "totalResults: number", "totalPages: number",
               "loading: boolean", "error: string | null", ("lsu", "lastSearchUrl: string | null", "← router (M4)")]),
    ("getters", ["hasFilters(): boolean"]),
    ("actions", [("fetch", "async fetchResults()", "déroulement : niveau 4a"), ("reset", "resetFilters()", "TODO FI4")]),
])
ap, ap_rows, ap_bottom = classbox(640, sv_bottom + 90, 590, LAYER["api"], "search.js", "module · src/api/search.js", [
    ("constante", ["MAX_PAGES = 500"]),
    ("fonctions exportées", [
        ("search", "searchMovies(query, page = 1)", "→ ListePage"),
        ("popular", "getPopularMovies(page = 1)", "→ ListePage"),
        ("discover", "discoverMovies({ genre, year, sort, page })", "TODO FI4/T1"),
        ("tocard", "toMovieCard(filmTMDB)", "→ MovieCard"),
    ]),
])
mc, mc_rows, mc_bottom = classbox(1310, sv_bottom + 90, 350, LAYER["comp"], "MovieCard", "format commun · typedef", [
    ("champs", ["id: number", "type: 'movie'", "title: string", "year: string", "posterPath: string | null",
                "rating: number", "voteCount: number", "popularity: number", "genreIds: number[]", "releaseDate: string"]),
])
lp, lp_rows, lp_bottom = classbox(1310, mc_bottom + 60, 350, LAYER["comp"], "ListePage", "valeur renvoyée", [
    ("champs", [("lp", "results: MovieCard[]"), "totalResults: number", "totalPages: number", "  (≤ MAX_PAGES)"]),
])
tm, tm_rows, tm_bottom = classbox(640, ap_bottom + 90, 590, LAYER["api"], "tmdb", "client axios · src/api/tmdb.js", [
    ("configuration", ["baseURL: 'https://api.themoviedb.org/3'", "Authorization: 'Bearer ' + VITE_TMDB_TOKEN",
                       "params.language: 'fr-FR'"]),
    ("utilisé par search.js", [("get", "tmdb.get(adresse, { params })")]),
])
ext_y = tm_bottom + 90
H = max(ext_y + 210, st_bottom + 120)
s = s.replace(f'height="1320" viewBox="0 0 {W} 1320"', f'height="{H}" viewBox="0 0 {W} {H}"').replace(
    f'width="{W}" height="1320" rx="28"', f'width="{W}" height="{H}" rx="28"').replace(
    f'height="{1320-2}" rx="27"', f'height="{H-2}" rx="27"')

# flèches (derrière les boîtes)
s += line([(290, sv_bottom), (290, sv_bottom + 90)])
# fetchResults → searchMovies / getPopularMovies : deux flèches séparées, qui ne se croisent pas
f = st_rows["fetch"]
s += line([(520, f - 5), (560, f - 5), (560, ap_rows["search"]), (640, ap_rows["search"])])
s += line([(520, f + 5), (600, f + 5), (600, ap_rows["popular"]), (640, ap_rows["popular"])])
s += f'<text x="634" y="{ap_rows["search"] - 8}" text-anchor="end" fill="{TXT2}" font-size="12" font-weight="600">si query</text>'
s += f'<text x="637" y="{ap_rows["popular"] + 20}" text-anchor="end" fill="{TXT2}" font-size="12" font-weight="600">sinon</text>'
# toMovieCard → MovieCard : tout droit
s += line([(1230, ap_rows["tocard"]), (1310, ap_rows["tocard"])])
# les fonctions → ListePage : part du bas de search.js, sous la flèche « crée »
s += line([(1230, ap_bottom - 12), (1270, ap_bottom - 12), (1270, lp_rows["lp"]), (1310, lp_rows["lp"])])
s += line([(935, ap_bottom), (935, ap_bottom + 90)])
s += line([(935, tm_bottom), (935, ext_y)])
s += pill(290, sv_bottom + 45, "copie l'URL dans le store, puis appelle")
s += pill(1270, ap_rows["tocard"] - 22, "crée")
s += pill(1270, (ap_bottom + lp_rows["lp"]) / 2, "renvoie")
s += pill(935, ap_bottom + 45, "chaque fonction appelle tmdb.get(…)")
s += pill(935, tm_bottom + 45, "HTTPS · JSON")
s += sv + st + ap + mc + lp + tm
s += node(935, ext_y, 560, 120, "external", "API TMDB", "Système externe",
          ["GET /search/movie · GET /movie/popular · GET /discover/movie"])
s += legend(48, H - 36, [("Page", LAYER["pages"], False), ("Store", LAYER["stores"], False), ("Module API", LAYER["api"], False),
                         ("Format de données", LAYER["comp"], False), ("Externe", "url(#g-external)", True)])
open("./c4-4b-store-api.svg", "w").write(s + "</svg>")
print("niveau 4 ok")

# ---------- Niveau 4a : diagramme de séquence d'une recherche ----------
def head(cx, y, color, title, sub):
    w = 180
    return (f'<g filter="url(#shadow)"><rect x="{cx-w/2}" y="{y}" width="{w}" height="64" rx="14" fill="#1A2030"/></g>'
            f'<rect x="{cx-w/2+.5}" y="{y+.5}" width="{w-1}" height="63" rx="14" fill="none" stroke="{color}" stroke-opacity=".7"/>'
            f'<rect x="{cx-w/2}" y="{y}" width="{w}" height="5" rx="2.5" fill="{color}"/>'
            f'<text x="{cx}" y="{y+30}" text-anchor="middle" fill="{TXT}" font-size="15" font-weight="800">{e(title)}</text>'
            f'<text x="{cx}" y="{y+49}" text-anchor="middle" fill="{TXT3}" font-size="11.5">{e(sub)}</text>')

def msg(n, x1, x2, y, text, ret=False, code=None):
    s = ""
    if x1 == x2:  # message à soi-même
        s += f'<path d="M{x1},{y-8} h46 v22 h-40" fill="none" stroke="#8F9AAD" stroke-width="1.8" marker-end="url(#arrow)"/>'
        tx, anchor = x1 + 58, "start"
    else:
        da = ' stroke-dasharray="6 5"' if ret else ""
        s += f'<path d="M{x1},{y} L{x2 - (8 if x2 > x1 else -8)},{y}" fill="none" stroke="#8F9AAD" stroke-width="1.8"{da} marker-end="url(#arrow)"/>'
        tx, anchor = (x1 + x2) / 2, "middle"
    if x1 == x2:
        bx = x1 - 20  # pastille à gauche de la ligne de vie
    else:
        bx = min(x1, x2) + 18
        tx, anchor = min(x1, x2) + 38, "start"
    s += f'<circle cx="{bx}" cy="{y-17}" r="11" fill="{RED}"/><text x="{bx}" y="{y-13}" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800">{n}</text>'
    ty = y - 10 if not code else y - 26
    s += f'<text x="{tx}" y="{ty}" text-anchor="{anchor}" fill="{TXT}" font-size="13" font-weight="600">{e(text)}</text>'
    if code:
        s += f'<text x="{tx}" y="{y-9}" text-anchor="{anchor}" fill="{TXT2}" font-size="12" font-family="{MONO}" xml:space="preserve" style="white-space:pre">{e(code)}</text>'
    return s

W = 1760
cols = [("Visiteur", "personne", COL["person"][0]), ("SearchBar", "layout/", LAYER["comp"]), ("Router", "src/router", LAYER["router"]),
        ("SearchView", "page", LAYER["pages"]), ("store search", "Pinia", LAYER["stores"]), ("search.js", "src/api", LAYER["api"]),
        ("API TMDB", "externe", "#6B7486"), ("ResultsGrid", "search/", LAYER["comp"])]
X = [130 + i * 214 for i in range(len(cols))]
V, SB, RT, SV, ST, API, TM, RG = X
steps = [
    (V, SB, "tape « dune » et valide", False, None),
    (SB, RT, "change l'adresse", False, "$router.push('/recherche?q=dune')"),
    (RT, SV, "affiche la page, le watch voit l'URL", False, "watch: $route.query"),
    (SV, ST, "copie l'URL dans le store", False, "query = 'dune' · page = 1"),
    (SV, ST, "lance le chargement", False, "fetchResults()"),
    (ST, RG, "loading = true → cartes squelettes", True, "réactivité"),
    (ST, API, "il y a un texte → recherche", False, "searchMovies('dune', 1)"),
    (API, TM, "appel HTTPS avec jeton + fr-FR", False, "tmdb.get('/search/movie')"),
    (TM, API, "réponse : 20 films (format TMDB)", True, "JSON"),
    (API, API, "chaque film → format commun", False, "toMovieCard() × 20"),
    (API, ST, "renvoie la page de résultats", True, "ListePage"),
    (ST, ST, "range la réponse, fin du chargement", False, "results · totalResults · totalPages · loading = false"),
    (ST, RG, "affiche les 20 cartes MediaCard", True, "réactivité"),
    (RG, V, "voit les résultats", True, None),
]
y0, dy = 300, 66
H = y0 + len(steps) * dy + 215
s = frame(W, H, "4a", "Code : une recherche, étape par étape",
          "Diagramme de séquence : qui appelle qui, dans quel ordre, quand le visiteur cherche « dune ». Flèche pleine = appel, pointillés = réponse.")
for x in X:
    s += f'<line x1="{x}" y1="234" x2="{x}" y2="{y0 + len(steps) * dy - 20}" stroke="#3A4456" stroke-width="1.5" stroke-dasharray="4 6"/>'
for i, (a, b, t, r, c) in enumerate(steps):
    s += msg(i + 1, a, b, y0 + i * dy, t, r, c)
for x, (t, sub, colr) in zip(X, cols):
    s += head(x, 170, colr, t, sub)
ny = y0 + len(steps) * dy + 10
s += f'<rect x="48" y="{ny}" width="{W-96}" height="150" rx="16" fill="{CARD}" stroke="{BORDER}"/>'
notes = [("Sans texte (page d'accueil)", "à l'étape 7, le store appelle getPopularMovies(page) → GET /movie/popular. Le reste est identique."),
         ("En cas d'erreur (wifi, jeton…)", "catch dans fetchResults : error = message → SearchView affiche ErrorState avec « Réessayer »."),
         ("Changement de page", "BasePagination → onPageChange → l'adresse change (?page=2) → on repart de l'étape 3.")]
for i, (t, d) in enumerate(notes):
    s += f'<text x="76" y="{ny + 42 + i * 38}" fill="{RED}" font-size="13.5" font-weight="800">{e(t)}</text>'
    s += f'<text x="330" y="{ny + 42 + i * 38}" fill="{TXT2}" font-size="13.5">{e(d)}</text>'
open("./c4-4a-recherche-sequence.svg", "w").write(s + "</svg>")

# ---------- Niveau 4c : les états de la fiche film ----------
def state(cx, y, w, h, color, title, lines, data):
    x = cx - w / 2
    s = f'<g filter="url(#shadow)"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="#1A2030"/></g>'
    s += f'<rect x="{x+.5}" y="{y+.5}" width="{w-1}" height="{h-1}" rx="22" fill="none" stroke="{color}" stroke-width="2"/>'
    s += f'<text x="{cx}" y="{y+34}" text-anchor="middle" fill="{color}" font-size="19" font-weight="800">{e(title)}</text>'
    for i, l in enumerate(lines):
        s += f'<text x="{cx}" y="{y+60+i*20}" text-anchor="middle" fill="{TXT}" font-size="13.5">{e(l)}</text>'
    s += f'<text x="{cx}" y="{y+h-16}" text-anchor="middle" fill="{TXT3}" font-size="12" font-family="{MONO}">{e(data)}</text>'
    return s

W, H = 1500, 1000
s = frame(W, H, "4c", "Code : les 4 états de la fiche film (MovieView)",
          "MovieView affiche toujours un seul de ces 4 blocs (v-if / v-else-if), selon loading, notFound, error et movie.")
s += f'<circle cx="750" cy="185" r="12" fill="{TXT}"/>'
s += line([(750, 197), (750, 262)])
s += pill(750, 228, "ouverture de /film/:id → mounted() → loadMovie()")
s += line([(640, 400), (300, 560)])
s += line([(750, 400), (750, 560)])
s += line([(860, 400), (1200, 560)])
s += pill(470, 480, "getMovie(id) réussit", "movie = la fiche")
s += pill(750, 480, "TMDB répond 404", "notFound = true")
s += pill(1030, 480, "autre erreur", "error = message")
s += line([(1290, 560), (1290, 330), (900, 330)], dashed=False)
s += pill(1290, 445, "« Réessayer »", "@retry → loadMovie()")
s += line([(210, 560), (210, 330), (600, 330)])
s += pill(210, 445, "clic sur une recommandation", "id change → watch → loadMovie()")
s += state(750, 262, 300, 138, "#AEB7C6", "Chargement", ["squelette gris qui pulse", "« Chargement du film… »"], "loading = true")
s += state(300, 560, 360, 160, "#22C08A", "Fiche affichée", ["fil d'Ariane, haut de fiche, onglets,", "aperçu, bande-annonce, carrousels"], "movie ≠ null")
s += state(750, 560, 300, 160, "#F5A524", "Film introuvable", ["« Ce film n'existe pas… »", "lien « Retour à l'accueil »"], "notFound = true")
s += state(1200, 560, 300, 160, "#E5484D", "Erreur", ["ErrorState avec le message", "et un bouton « Réessayer »"], "error = message")
s += f'<rect x="48" y="780" width="{W-96}" height="150" rx="16" fill="{CARD}" stroke="{BORDER}"/>'
notes = [("loadMovie() au départ", "remet loading = true, notFound = false, error = null, movie = null → retour à « Chargement »."),
         ("Réponse en retard", "si on change de film avant la réponse, l'ancienne réponse est ignorée (requestedId ≠ this.id)."),
         ("finally", "quand la réponse correspond au film affiché, loading = false : le bon bloc remplace le squelette.")]
for i, (t, d) in enumerate(notes):
    s += f'<text x="76" y="{822 + i * 38}" fill="{RED}" font-size="13.5" font-weight="800">{e(t)}</text>'
    s += f'<text x="290" y="{822 + i * 38}" fill="{TXT2}" font-size="13.5">{e(d)}</text>'
open("./c4-4c-fiche-etats.svg", "w").write(s + "</svg>")
print("4a 4c ok")

# ---------- Niveau 0 : Vue.js en bref (pour lire les autres diagrammes) ----------
def card(x, y, w, h, num, title, sub):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="22" fill="{CARD}" stroke="{BORDER}"/>'
            f'<circle cx="{x+36}" cy="{y+40}" r="16" fill="{RED}"/><text x="{x+36}" y="{y+46}" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">{num}</text>'
            f'<text x="{x+64}" y="{y+47}" fill="{TXT}" font-size="21" font-weight="800">{e(title)}</text>'
            f'<text x="{x+28}" y="{y+80}" fill="{TXT2}" font-size="14">{e(sub)}</text>')

def mini(cx, y, w, h, color, title, lines=(), mono=False):
    x = cx - w / 2
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="14" fill="#1A2030" stroke="{color}" stroke-opacity=".8"/>'
    s += f'<rect x="{x}" y="{y+10}" width="5" height="{h-20}" rx="2.5" fill="{color}"/>'
    s += f'<text x="{x+20}" y="{y+27}" fill="{TXT}" font-size="15" font-weight="800"' + (f' font-family="{MONO}"' if mono else '') + f'>{e(title)}</text>'
    for i, l in enumerate(lines):
        s += f'<text x="{x+20}" y="{y+50+i*19}" fill="{TXT2}" font-size="13" font-family="{MONO}" xml:space="preserve" style="white-space:pre">{e(l)}</text>'
    return s

W, H = 1640, 1240
s = frame(W, H, "0 · INTRO", "Vue.js en bref : les 4 idées pour lire ces diagrammes",
          "ChillFlix est écrit avec Vue 3 (Options API). Il suffit de ces 4 idées pour comprendre comment le code fonctionne.")
# 1. composant
X1, Y1, CW, CH = 48, 160, 760, 500
s += card(X1, Y1, CW, CH, 1, "Un composant = un fichier .vue", "Chaque morceau d'écran (une carte, une barre de recherche, une page) est un fichier en 3 parties.")
s += mini(X1 + 380, Y1 + 110, 700, 110, LAYER["pages"], "<template>  ce qu'on voit (HTML)",
          ["<h1>{{ movie.title }}</h1>       ← affiche une donnée", "<p v-if=\"loading\">…</p>         ← affiché seulement si…", "<button @click=\"retry\">         ← réagit à un clic"])
s += mini(X1 + 380, Y1 + 236, 700, 168, LAYER["stores"], "<script>  le comportement (Options API)",
          ["props    : données reçues du parent", "data     : données du composant (état)", "computed : valeurs calculées depuis data",
           "watch    : « quand X change, fais Y »", "mounted  : « au démarrage, fais Y »", "methods  : les fonctions"])
s += mini(X1 + 380, Y1 + 420, 700, 70, LAYER["api"], "<style scoped>  le CSS, qui ne touche que ce composant", [".poster { border-radius: 8px }"])
# 2. réactivité
X2 = 832
s += card(X2, Y1, CW, CH, 2, "La réactivité : on change la donnée, Vue redessine",
          "Pas de document.getElementById() : on modifie data, et l'écran se met à jour tout seul.")
s += line([(X2 + 380, Y1 + 196), (X2 + 560, Y1 + 300)])
s += line([(X2 + 590, Y1 + 400), (X2 + 590, Y1 + 424), (X2 + 170, Y1 + 424), (X2 + 170, Y1 + 404)])
s += line([(X2 + 200, Y1 + 300), (X2 + 330, Y1 + 196)])
s += mini(X2 + 380, Y1 + 116, 330, 80, LAYER["stores"], "1. une donnée change", ["this.loading = false"])
s += mini(X2 + 590, Y1 + 300, 300, 100, LAYER["pages"], "2. Vue met l'écran", ["à jour tout seul", "(squelettes → cartes)"])
s += mini(X2 + 170, Y1 + 300, 300, 100, LAYER["comp"], "3. le visiteur agit", ["@click → une méthode", "change une donnée → 1"])
s += pill(X2 + 380, Y1 + 462, "Dans ChillFlix : le store change results, ResultsGrid affiche les cartes")
# 3. props / événements
Y3 = 684
s += card(X1, Y3, CW, 500, 3, "Parent ↔ enfant : props et événements",
          "Un parent donne des données à son enfant (props) ; l'enfant prévient le parent (événement).")
s += mini(X1 + 380, Y3 + 112, 420, 80, LAYER["pages"], "SearchView  (parent)", ["@change=\"onPageChange\""], mono=True)
s += mini(X1 + 380, Y3 + 330, 420, 80, LAYER["comp"], "BasePagination  (enfant)", ["this.$emit('change', 2)"], mono=True)
s += line([(X1 + 300, Y3 + 192), (X1 + 300, Y3 + 330)])
s += line([(X1 + 460, Y3 + 330), (X1 + 460, Y3 + 192)])
s += pill(X1 + 200, Y3 + 262, "props ↓", ":page=\"1\" :total-pages=\"500\"")
s += pill(X1 + 580, Y3 + 262, "événement ↑", "clic sur « 2 » → change")
s += pill(X1 + 380, Y3 + 455, "Règle : l'enfant ne modifie jamais une prop, il prévient le parent")
# 4. store + router
s += card(X2, Y3, CW, 500, 4, "Partager et naviguer : store Pinia et Vue Router",
          "Le store garde les données partagées ; le router choisit la page selon l'adresse.")
s += mini(X2 + 380, Y3 + 112, 360, 80, LAYER["stores"], "store search  (Pinia)", ["results, loading, error…"])
s += mini(X2 + 170, Y3 + 250, 260, 64, LAYER["pages"], "SearchView", ["écrit dans le store"])
s += mini(X2 + 590, Y3 + 250, 260, 64, LAYER["comp"], "ResultsGrid", ["lit dans le store"])
s += line([(X2 + 220, Y3 + 250), (X2 + 300, Y3 + 192)])
s += line([(X2 + 460, Y3 + 192), (X2 + 540, Y3 + 250)])
s += f'<line x1="{X2+40}" y1="{Y3+340}" x2="{X2+CW-40}" y2="{Y3+340}" stroke="{BORDER}"/>'
s += mini(X2 + 170, Y3 + 370, 260, 64, LAYER["router"], "adresse", ["/film/438631"], mono=False)
s += mini(X2 + 590, Y3 + 370, 260, 64, LAYER["pages"], "MovieView", ["props : id = '438631'"])
s += line([(X2 + 300, Y3 + 402), (X2 + 460, Y3 + 402)])
s += pill(X2 + 380, Y3 + 380, "Vue Router")
s += pill(X2 + 380, Y3 + 466, "Pas de rechargement de page : seul le contenu change (SPA)")
open("./c4-0-vue-en-bref.svg", "w").write(s + "</svg>")
print("0 ok")
