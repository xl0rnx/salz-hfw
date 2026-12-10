# Salz-HFW

Statische, responsive Website zur mineralischen Nährstoffbilanz. Keine Stammlösungsverwaltung, keine externen Skripte und kein Backend.

**Status:** Rechnerische Planungsentwürfe, nicht chemisch oder biologisch validiert. Historische EC- und Säurewerte stammen aus dem alten TriPart-Plan und sind keine Messungen der neuen Salzansätze. Produktdeklarationen, Sicherheitsdatenblätter, Reinheit und Gebinde vor Verwendung prüfen.

## Website verwenden

- [GitHub Pages](https://xl0rnx.github.io/salz-hfw/) (sobald Pages aktiviert und das Deployment erfolgreich ist).
- Lokal: Repository klonen und im Verzeichnis `python -m http.server 8000` ausführen. Anschließend http://localhost:8000 öffnen. Direktes Öffnen der HTML-Datei per file:// kann den JSON-Abruf blockieren.
- Node.js wird ausschließlich für die Tests benötigt: `node test.js`.

## Funktionen

- Rechner mit allen neun Profilen, Volumenauswahl, zwei Spurenelementvarianten, editierbaren Einwaagen und Waagenrundung.
- Wasseranalyse 2026 mit editierbaren Ausgangswerten und ausdrücklicher Kennzeichnung unbekannter Konzentrationen.
- Dynamische elementare Massenbilanz, Ca:Mg-Verhältnis, deklarierte Nitrat- und Ammoniumanteile, Soll-Ist-Abgleich.
- Phosphoreintrag durch die tatsächlich eingegebene Säuremenge einschließlich automatischer MKP-Bilanz. Keine automatische pH-Dosierung.
- Phasenübersicht sowie Matrix der modellierten Einwaagen.
- Editierbare Gebinde und Preise, Kosten pro Ansatz und 100 L. Die vorhandene Bittersalzpackung ist zunächst mit null zusätzlichen Anschaffungskosten angesetzt.
- Historische Messwerte, lokales Messprotokoll und CSV-Export.
- Kopieren, Drucken und JSON-Export des aktuellen Ansatzes.
- Literatur- und Produktquellen, Kennzeichnung nicht vollständig ausgewerteter Referenzen.

## Dateien

| Datei | Aufgabe |
| --- | --- |
| index.html | Layout und Ansichten |
| app.js | Browserlogik, Eingaben, Darstellung, Export |
| calculator.js | Unabhängige Massenbilanz und Selbsttests |
| nutrient_schedule.json | Wasser, Produktdeklarationen, Profile, Zielbereiche und Quellen |
| test.js | Automatisierte Rechentests |
| .github/workflows/pages.yml | Test und Pages-Deployment |

Die JSON-Datei ist die fachliche Datenbasis. Im Rechner sind die hinterlegten Modellwerte nicht mit einer Dosierfreigabe gleichzusetzen. Bei unbekannten Wasserwerten wird nur der bekannte rechnerische Anteil ausgewiesen; Ni ist nicht bilanziert. Bei Abweichungen zwischen Chargen und Datenblatt muss die Datengrundlage korrigiert werden. EC und pH werden nicht vorhergesagt.

## GitHub Pages

Unter Settings → Pages → Build and deployment → Source **GitHub Actions** wählen. Anschließend den Workflow „Test and deploy Pages“ starten oder einen Commit auf main auslösen. Die tatsächliche Veröffentlichung hängt von den Repository-Einstellungen und einem erfolgreichen Workflow ab.

## Datenschutz

Wasserwerte, Preise, Auswahl und Messprotokoll werden ausschließlich im lokalen Browserspeicher abgelegt. Es erfolgt kein Upload der Messprotokolle. Ein Browserwechsel oder das Löschen der Website-Daten entfernt diese Einstellungen; CSV-/JSON-Exporte separat sichern.
