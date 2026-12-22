# Movie App

Eine kleine Filmsuche mit der TMDB API. Hab ich gebaut, um Vue 3
auszuprobieren und mal zu sehen, wie PWAs funktionieren.

Live: https://hussamall.github.io/movie-app

![Screenshot](screenshot.png)

Man kann Filme suchen, nach Genre filtern, sortieren und Trailer
auf YouTube öffnen. Filme lassen sich als gesehen markieren oder mit ♡ auf die
Wunschliste setzen (gespeichert im Browser). Installieren geht auch, offline läuft
aber nur ein Teil.

## Starten

Es gibt keinen Build-Schritt, Vue kommt per CDN. Repo klonen, deinen eigenen
TMDB-Key in `script.js` eintragen und `index.html` über einen lokalen
Server öffnen (ich nutze Live Server in VS Code).

## Notizen

Der Service Worker hat mich am meisten Zeit gekostet. Am Anfang hat er so
viel gecacht, dass meine Änderungen gar nicht mehr ankamen und ich dachte,
mein Code wäre kaputt. Gelöst hab ich's mit einer Versionsnummer im Service Worker:
Wenn ich sie hochzähle, wirft er den alten Cache weg.

Der API-Key steht im Frontend und ist damit öffentlich. Für ein
Übungsprojekt ist das okay, für was Echtes würde ich einen kleinen Proxy davorsetzen.
Tests gibt's noch keine.

Neues dunkles Design, ein paar Bugs bei Suche und Trailer gefixt und die App ist jetzt als PWA installierbar.
