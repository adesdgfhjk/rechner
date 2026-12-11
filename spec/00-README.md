# Spezifikation Taschenrechner v2

Stand: 11.12.2026, Spezifikation freigegeben; Phase 2 läuft

Dieser Ordner ist die **einzige verbindliche Quelle** für das Verhalten und Aussehen der App. Code, Tests und Fehlerberichte beziehen sich auf die Abschnittsnummern hier. Steht etwas nicht in der Spezifikation, wird es zuerst hier ergänzt und freigegeben, erst danach programmiert.

## Dokumente

| Nr. | Datei | Inhalt |
|---|---|---|
| 01 | `01-display.md` | Pixelraster, Zeichensatz, Layoutregeln (Bruch, Hochzahl, Wurzel, Cursor, Verlauf, Menüs) |
| 02 | `02-verhalten.md` | Tasten, Zweit- und Mehrfachbelegung, Modi, Menüs, Editor, Anwendungen, Fehler |
| 03 | `03-rechenkern.md` | Zahlenmodell, exakte Formen, Rangfolge, Funktionen, Grenzwerte |
| 04 | `04-tastatur.md` | Tastenraster, Maße, Farben, Beschriftungen, Bedienung am iPhone |
| 05 | `05-testkatalog.md` | Handbuchbeispiele als Tastenfolge mit Sollergebnis, Pixel-Sollbilder |
| 06 | `06-architektur.md` | Module, Werkzeuge, Tests, Veröffentlichung, Umgang mit der alten App |

## Referenzen in Rangfolge

1. **Physisches Gerät und Fotos von Philipp** (iCloud `Taschenrechner/Referenzfotos/`, Projekt-Dateien IMG_4837–4860, IMG_4985–4997). Bei Widerspruch gilt immer das Gerät.
2. **Handbuch** (Projekt-Datei `23af814f…pdf`, Software 1.0). Seitenangaben in dieser Spezifikation als „HB S. n“. Das Handbuch enthält 340 **pixelgenaue Bildschirmfotos** (192 × 72 Punkte, aus dem PDF entnommen nach `app/test/ref/hb.json`, Schlüssel „Seite-Bildnummer“). Für Fragen von 1 Pixel (Zeichenformen, Abstände) gelten diese Bilder, weil die Vermessung der Gerätefotos diese Genauigkeit nicht hat. Die Gerätefotos bestätigen das: nach Übernahme der Handbuch-Formen sank die Abweichung zu IMG_5059, 5061, 5062 auf je 1 Pixel.
3. Alles andere (alte Aufgabenstellung, alte App, Vorlagenfoto) ist **nicht verbindlich**.

Ein Verhalten, das weder durch Foto noch Handbuch belegt ist, wird als **[offen]** markiert und am Gerät geprüft, bevor es programmiert wird.

## Entscheidungen (Protokoll)

| Datum | Entscheidung | Quelle |
|---|---|---|
| 11.12.2026 | Plattform bleibt Web-App auf GitHub Pages, Start vom iPhone-Home-Bildschirm | Philipp |
| 11.12.2026 | Gerät/Fotos vor Handbuch, beide vor allen anderen Unterlagen | Philipp |
| 11.12.2026 | Voller Funktionsumfang, möglichst originalgetreu | Philipp |
| 11.12.2026 | Farben des echten Geräts; Farbangaben der alten Aufgabenstellung überholt | Philipp |
| 11.12.2026 | Startbildschirm nach Reset mit neutralen Zeilen statt Marke/Copyright | Philipp |
| 11.12.2026 | Nur Hochformat, wie das echte Gerät | Philipp |
| 11.12.2026 | Alte App (Version 43) bleibt unverändert unter `/rechner/` online, bis v2 abgenommen ist | Claude (Philipp: „entscheide selber“) |
| 11.12.2026 | Neuaufbau nach Spezifikation, Phase für Phase gegen den Testkatalog | Philipp |
| 11.12.2026 | Spezifikation freigegeben („sieht gut aus“) | Philipp |
| 11.12.2026 | Startbildschirm nur nach Reset; beim Öffnen letzter Zustand | Philipp |
| 11.12.2026 | Fotos IMG_5055–5057: Bruchgrenze Nenner ≤ 1000 (1/1000 Bruch, 1/9999 dezimal), √2÷2 = √2/2 | Claude |
| 11.12.2026 | Phase 3 begonnen: erster Testlink /rechner/v2/ | Claude |
| 11.12.2026 | Tastatur abgenommen („sieht super aus“); Handbuch-Bilder als pixelgenaue Referenz eingeführt | Philipp / Claude |
| 11.12.2026 | Rückmeldung 4: zweites clear im leeren Feld entfernt alle Exponenten bis auf die Basis | Philipp |
| 11.12.2026 | Rückmeldung 3: clear-Regel genau beschrieben, Mode-Cursor blinkt voll schwarz ↔ normal | Philipp |
| 11.12.2026 | Rückmeldung 2 + IMG_5058, IMG_0477–0486: Bruchgrenze 1000 belegt, clear pro Feld, MathPrint-Cursor mit Pfeil, Integral mit Klammern | Philipp / Claude |
| 11.12.2026 | Rückmeldung Philipp + IMG_0467–0476: kein Cursor nach enter, 2nd 1–6 = A–F, Negationszeichen, neutrale Farben | Philipp / Claude |
| 11.12.2026 | Fotos IMG_5052–5054: ÷ nur bei rein rationalen Quotienten dezimal, Vorlage 1/1000 bleibt Bruch | Claude |
| 11.12.2026 | Fotos IMG_5046–5051: Taste ÷ liefert dezimal, Wurzelgrenze = vereinfachter Radikand ≤ 999 | Claude |
| 11.12.2026 | Fotos IMG_5038–5045 eingearbeitet (Bruch-/Wurzelgrenze enger, Ergebnisplatzierung, kein Umbruch) | Claude |
| 11.12.2026 | Fotos IMG_4999–5016, 5024–5036 eingearbeitet (Zahlenformat, Brüche/Wurzeln dezimal ab Grenze, sin 15° exakt, Fehlerbilder, Vorlagen, Scrollen) | Claude |
| 11.12.2026 | Fotos IMG_4998, 5005, 5010, 5017–5023 eingearbeitet (Einfüge-Cursor, Fehlerbild, logBASE, Statuszeile, Vorlagen) | Claude |

## Ablauf

1. Philipp prüft die Dokumente und gibt sie frei (oder korrigiert).
2. Danach Programmierung in den Phasen aus `06-architektur.md`, Abschnitt 6.
3. Jede Phase endet mit grünen Tests und einem Testlink für das iPhone.
4. Erst wenn alle Phasen abgenommen sind, ersetzt v2 die alte App.
