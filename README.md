# Salz-HFW v1.4.0

Website: https://xl0rnx.github.io/salz-hfw/

Normaler Betrieb: Phase und Volumen wählen. Die nummerierte Mischreihenfolge steht direkt im Rechner und im Kopiertext/JSON-Export. Einwaagen in 0,01-g-Schritten; kleine Mikronährstoffmengen werden markiert. Jeder Stoff wird einzeln vollständig gelöst; konzentrierte Calcium-, Phosphat- und Sulfatmischungen getrennt halten. pH/EC nach den Salzen messen, pH-Down nur nach tatsächlichem Bedarf und Herstellerangaben, anschließend erneut kontrollieren.

## Kalibrierung

MKP und pH-Down sind feste, unabhängige Phasenwerte (g bzw. ml pro 10 L). Die Ausgangswerte sind literaturgestützte Planungswerte; Säure-Richtwerte stammen vom TriPart-Altplan, keine Messwerte der Salzvariante. Die generative Rezeptur wurde geändert; zuvor gespeicherte generative Kalibrierung wird deshalb nicht übernommen. Unveränderte Phasen bleiben erhalten. Änderungen an Säure beeinflussen ausschließlich die Bilanz, nicht automatisch die MKP-Menge. In „Kalibrierung & erweiterte Einstellungen“ beide Werte erst gemeinsam speichern, wenn sie zur gleichen gemessenen Mischung gehören. Bei Änderung der Rezeptur oder des Wassers erneut prüfen. Frühere einzeln gespeicherte Säurewerte werden nicht übernommen, weil sie nicht eindeutig einer festen MKP-Menge zugeordnet sind. Speicherung nur lokal im Browser. Kein separates Messprotokoll in der Oberfläche; historische Daten bleiben in der JSON-Datei.

Vier Planungsprofile, keine chemische oder biologische Validierung. Die Zinkreferenz wurde nach der Studie von März 2026 angepasst. Die aktuelle Spurenelementmischung unterschreitet sie und ist noch nicht endgültig ausgewählt. Produkte, Wasserwerte, Kosten, Quellen und Exportfunktionen bleiben erhalten.

## Technische Struktur

index.html ist ein eigenständiger Build mit eingebetteten Daten und Skripten. Quelldateien: template.html, app.js, calculator.js, nutrient_schedule.json. Nach Änderungen node build.js ausführen und index.html committen. node test.js prüft die Massenbilanz. GitHub Pages verwendet main/root. CI prüft nur Berechnungen und Build.

Einstellungen verbleiben lokal. Keine externen Skripte oder Tracking.
