# maresal.de · Website im Aufbau (v3)

Statische Seite, keine Abhängigkeiten, keine Cookies, keine externen Dienste.

## Hochladen (GitHub Pages)
Den gesamten Inhalt dieses Ordners in das Repository von maresal.de kopieren und die alten Dateien ersetzen
(index.html, impressum/, datenschutz/, assets/, CNAME). Commit, Push – fertig.

## Aufbau
- `index.html` – Startseite. Das Himmel-Raster wird im Browser aus `assets/img/himmel.jpg` gezeichnet (Regeln: Leitfaden, Raster + Abschluss C).
- Maus über dem Band (Desktop) bzw. Tippen (Mobil): der Himmel öffnet sich über den ganzen Bildschirm. Esc schließt.
- „Bewegung reduzieren“ im System: ohne Animation.
- Uhrzeit: Heilbronn (Europe/Berlin), live.
- Schriften: Archivo Expanded SemiBold (Maresal-Version) und Archivo (variabel), SIL OFL 1.1 – `assets/fonts/OFL-Archivo.txt`.
- Himmelfoto: Unsplash, David Marquez (Unsplash-Lizenz).

## Slogan ändern
In `index.html` die drei Wörter in `<p class="slogan">` ersetzen, z. B. „Aus Einzelteilen / ein / System“.

## Markenbuch (/marke/)
Das Markenbuch liegt unter maresal.de/marke/. Es ist nicht verlinkt und für Suchmaschinen gesperrt (noindex).
Wenn es nicht öffentlich sein soll: den Ordner `marke/` vor dem Hochladen löschen.
