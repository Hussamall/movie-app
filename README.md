# 🎬 Movie App (Vue 3 + PWA)

Eine Web-App zum Durchsuchen und Filtern von Filmen, mit Trailer-Links und Merkliste für gesehene Filme.
Sie lässt sich wie eine normale App installieren und funktioniert auch offline.
Die Daten stammen von der [TMDB API](https://www.themoviedb.org/).

## 🚀 Funktionen

- 🔎 **Suche** nach Filmen – startet automatisch kurz nach dem Tippen
- 🎭 **Genre-Filter**, auch zusammen mit der Suche
- ↕️ **Sortierung** nach Titel (A–Z, Z–A)
- 🎲 **Zufallsfilm** aus der aktuellen Auswahl
- 📑 **Mehr laden**, solange es weitere Ergebnisse gibt
- ℹ️ **Detailansicht** mit Bild, Bewertung, Erscheinungsdatum und Handlung
- 🎬 **Trailer** als Link zu YouTube
- ✓ **Gesehen-Liste** – Filme markieren, bleibt im Browser gespeichert
- 📱 **Installierbar (PWA)** mit eigenem 🎬-Icon
- 📴 **Offline nutzbar** – zuletzt geladene Filme und Poster bleiben verfügbar
- 🖥️ **Responsive** – für Desktop und Handy
- ⌨️ **Tastatur**: Enter öffnet einen Film, Escape schließt die Detailansicht

## ▶️ Starten

Die App braucht keinen Build-Schritt, aber einen lokalen Server (der Service Worker läuft nicht beim direkten Öffnen von `index.html`):

```bash
python3 -m http.server 8000
```

Dann im Browser `http://localhost:8000` öffnen.

## 🛠️ Technik

- [Vue 3](https://vuejs.org/) über CDN (Options API)
- [TMDB API](https://developer.themoviedb.org/docs) für Filme, Genres und Trailer
- PWA: `manifest.json` und Service Worker (`sw.js`)
- HTML5, CSS3

## 📁 Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Aufbau der Seite |
| `script.js` | App-Logik (Vue) |
| `style.css` | Design |
| `manifest.json` | Name, Farben und Icons für die Installation |
| `sw.js` | Offline-Speicher (Service Worker) |
| `icon-192.png`, `icon-512.png` | App-Icons |

> **Hinweis:** Nach Änderungen an `index.html`, `style.css` oder `script.js` die `VERSION` in `sw.js` erhöhen (z. B. `'v1'` → `'v2'`), damit Nutzer die neue Version bekommen.
