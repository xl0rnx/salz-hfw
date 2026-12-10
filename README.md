# Salz-HFW v1.2.0

Website: https://xl0rnx.github.io/salz-hfw/

Normaler Betrieb: Phase und Volumen wählen. Einwaagen in 0,01-g-Schritten; kleine Mikronährstoffmengen werden gesondert markiert. Größere Ansätze sind eine Alternative ohne Stammlösung.

Säure und P-Ziel sind voreingestellt. Säurewerte stammen aus historischen TriPart-Messungen/Richtwerten, nicht aus Tests der Salzvariante. Beim ersten Ansatz messen und unter erweiterten Einstellungen je Phase speichern. Werte bleiben lokal und skalieren mit dem Volumen. Bei verändertem Wasser oder Rezept erneut messen. Keine automatische pH-Dosierung.

Vier Planungsprofile; keine chemische oder biologische Validierung. Die alten Mn-/Zn-Referenzen bleiben sichtbar. Produkte, Wasserwerte, Kosten, Quellen, Messprotokoll und Exportfunktionen bleiben erhalten.

## Technische Struktur

index.html ist ein vollständig eigenständiger Build mit eingebetteten Daten und Skripten. Quelldateien: template.html, app.js, calculator.js, nutrient_schedule.json. Nach Änderungen node build.js ausführen und index.html committen. node test.js prüft die Massenbilanz. GitHub Pages verwendet main/root. CI prüft nur Berechnungen und Build.

Einstellungen und Messwerte bleiben lokal im Browser. Keine externen Skripte oder Tracking.
