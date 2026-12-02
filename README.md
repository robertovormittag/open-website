   ___  _   _ _      _   _       _   _ 
  / _ \| | | | | ___| |_| |__   | |_| |
 | | | | |_| | |/ _ \ __| '_ \  |  _  |
 | |_| |  _  | |  __/ |_| | | |_| | | |
  \___/|_| |_|_|\___|\__|_| |_|\___|_|

# open-website Main und Feature Version
This repository is used for Git and GitHub training
## Git Training

This is my first practical Git exercise.

Author: Jochen Wieland
Date: 2026-11-23

## GitHub Training

My first successful git push

## Feature Test

This section was created in the feature-test branch.

## Pull Request Test

This change will be submitted through a GitHub Pull Request.
Eingefuegt 20291124 0132

## VS Code Training

My first Git exercise directly in Visual Studio Code.

## Branch Training in VS Code

My first branch created directly in Visual Studio Code.

## Raumbuchung

Statische Webseite zur Raumbuchung (Grundriss, Platzwahl, Buchungsdialog) unter [`raumbuchung/`](raumbuchung/index.html).
Reines HTML/CSS/JavaScript ohne Abhängigkeiten; Buchungen werden im `localStorage` des Browsers gespeichert.


## Motion-Grafik

15-Sekunden-Präsentationsfilm der Raumbuchung im Apple-Stil: [`promo/raumbuchung-promo.mp4`](promo/raumbuchung-promo.mp4) (1920×1080, 30 fps).
Die Szene liegt als HTML in `promo/index.html` (im Browser öffnen, läuft in Schleife). Neu erzeugen:

```bash
node promo/tools/capture.js   # Screens der App aufnehmen
node promo/tools/render.js    # Einzelbilder rendern und mit ffmpeg zu MP4 kodieren
```
