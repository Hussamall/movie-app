# 🎬 Movie App (Vue 3 + PWA)

Eine progressive Web-App (PWA) zum Durchsuchen, Filtern und Anzeigen von Filmen mit Trailer-Unterstützung.  
Die Daten stammen von der [TMDB API](https://www.themoviedb.org/).

## 🚀 Features

- 🔎 **Suche** nach Filmen (debounced, effizient)
- 🎭 **Filter** nach Genres
- ↕️ **Sortierung** (A-Z, Z-A)
- 🎲 **Zufallsfilm** Button
- 📑 **Load More** / Pagination
- 🎬 **Trailer** (YouTube, eingebettet im Modal)
- 📱 **PWA-Unterstützung** (installierbar, offline nutzbar)
- 🖼 **Responsive UI** mit modernen Styles
- ♿ **Accessibility**: Tastatursteuerung, ARIA-Labels

## 🛠️ Tech Stack

- [Vue 3](https://vuejs.org/) (CDN, Composition API)
- [TMDB API](https://developers.themoviedb.org/3) (Filme, Genres, Trailer)
- PWA (Service Worker, `manifest.json`)
- HTML5, CSS3 (responsive, modernes Design)
