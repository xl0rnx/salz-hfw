# Salz-HFW v1.1.0

Statische, responsive Website für eine transparente mineralische Nährstoffbilanz. Keine Stammlösungen, kein Backend. Die Profile sind rechnerische Entwürfe, nicht chemisch oder biologisch validiert.

## Änderungen

- Vier Profile: Wasser, bewurzelte Jungpflanze (provisorisch), vegetative und generative Phase. Keine unbelegte Unterteilung nach Kalenderwochen.
- Sieben Salze; keine zusätzlichen Mn-/Zn-Einzelchelate. Mangan und Zink unterschreiten die alten Referenzgrenzen leicht, ausdrücklich sichtbar. Allgemeine Hydroponikreferenzen sind kein Nachweis einer kulturspezifischen Vollversorgung.
- Einwaagen in 0,1-g-Schritten, auch bei 10 L. Keine Hundertstelgramm-Dosierung. Die tatsächliche Waagengenauigkeit ist zu prüfen.
- Säurefeld zunächst leer: P und MKP bleiben offen. Erst nach Eingabe einer bekannten oder ausdrücklich angenommenen Säuremenge wird eine P-Bilanz erstellt. Keine automatische pH-Dosierung.
- Kompakte Einwaagen und Makroübersicht; erweiterte Einstellungen, vollständige Nährstoffbilanz, Dosiermatrix und Literatur ausklappbar.
- Alte TriPart-Messwerte nur als Historie, keine EC-Prognose.
- Wasseranalyse, Preise, Kosten, manuelle Einwaagen und lokales Messprotokoll mit CSV-/JSON-Export erhalten.

## Bedienung

[GitHub Pages](https://xl0rnx.github.io/salz-hfw/). Lokal: `python -m http.server 8000`, dann http://localhost:8000. Direktes Öffnen per file:// kann JSON blockieren.

Phase und Volumen wählen, Säuremenge eingeben, Einwaagen und Bilanz prüfen. Unbekannte Wasserbestandteile und Abweichungen beachten. Die JSON-Datei dokumentiert Referenzen und Annahmen. Produktetiketten und Sicherheitsdatenblätter prüfen. Nährstoffbilanz ersetzt keine Messung der Lösungsstabilität oder biologischen Eignung.

## Dateien

- index.html: Oberfläche
- app.js: Browserlogik und Export
- calculator.js: Massenbilanz und Selbsttests
- nutrient_schedule.json: Wasser, Produkte, Profile, Quellen
- test.js: Rechentests

`node test.js` führt die Selbsttests aus.

## Veröffentlichung

GitHub Pages ist manuell auf Deploy from a branch / main / root eingerichtet. Der Workflow testet nur JavaScript und Berechnungen und versucht nicht selbst zu deployen.

## Datenschutz

Wasserwerte, Preise, Auswahl und Messprotokoll bleiben im lokalen Browserspeicher. Keine externen Skripte oder Tracking.
