# 06 Architektur

## 6.1 Grundsätze

1. **Rechenkern ohne Oberfläche:** Ein Tastendruck geht als Ereignis in einen reinen Zustandsautomaten. Ausgabe ist ein 192 × 64-Bild plus Statussymbole. Dadurch ist alles ohne Browser testbar.
2. **Pixelgenau statt Browsertext:** Das Display ist ein Bildpuffer, gezeichnet mit eigenen Pixelschriften. Kein CSS-Text im LCD.
3. **Spezifikation → Test → Code:** Jede Regel hat eine Abschnittsnummer, jeder Test verweist darauf.
4. **Keine Gleitkommazahlen im Rechenkern** (siehe 03).

## 6.2 Werkzeuge

| Werkzeug | Zweck | Begründung |
|---|---|---|
| TypeScript (strict) | Sprache | Typen verhindern ganze Fehlerklassen; bereits in v2 Phase 1 bewährt |
| Vite | Bauen | Ein einzelnes, kleines Ausgabepaket; schon im Einsatz |
| Vitest | Tests | Schnell, gleiche Sprache |
| Playwright | Ende-zu-Ende-Tests im Browser (iPhone-Größe) | Prüft Tastatur und Darstellung |
| GitHub Actions | Tests + Veröffentlichung auf GitHub Pages | Nur getesteter Code geht online |

Keine Laufzeitbibliotheken (Framework, Mathebibliothek). Gründe: volle Kontrolle über Rundung und Pixel, kleine Datei, offline-fähig.

## 6.3 Module

```
src/
  lcd/        Bildpuffer, Pixelschriften, Zeichnen auf Canvas        (aus v2 Phase 1, geprüft)
  font/       Glyphentabellen groß/klein/Variablen + Fotobelege        (aus v2 Phase 1, geprüft)
  layout/     MathPrint-Boxen: Bruch, Hochzahl, Wurzel, Vorlagen        (aus v2 Phase 1, erweitert)
  num/        Dezimal-13, Bruch, Wurzelterm, π-Form, Komplex, Matrix
  eval/       Parser (EOS), Funktionen, Fehler
  editor/     Ausdrucksbaum, Cursor, Überschreiben/Einfügen, Verlauf
  apps/       Mode, Menüs, Daten, Statistik, Tabelle, Matrix, Vektor, Löser, Base-n, Konstanten, Umrechnungen, op, expr-eval
  machine/    Zustandsautomat: Taste → neuer Zustand → Bildschirm
  keypad/     Tastatur-Oberfläche (HTML/CSS), Touch-Bedienung
  store/      Speichern/Laden des Zustands (localStorage)
  app.ts      Verbindet alles
test/
  unit/       je Modul
  keys/       Testkatalog 05 als Tastenfolgen
  pixel/      Sollbilder aus Fotos
```

## 6.4 Veröffentlichung

- `main` → GitHub Actions: Tests → Bauen → GitHub Pages.
- Während der Entwicklung liegt v2 unter `/rechner/v2/`; die alte App (Version 43) bleibt unverändert unter `/rechner/`.
- Nach Abnahme ersetzt v2 die Startseite; die alte App wird unter `/rechner/alt/` archiviert.
- Offline-Speicher (Service Worker) mit Versionsnummer; beim Start prüft die App auf eine neue Version und lädt sie beim nächsten Öffnen automatisch. Damit verschwindet das Problem „iPhone zeigt alte Version“.
- Voraussetzung: Claude-GitHub-App mit Schreibrecht auf `adesdgfhjk/rechner` (fehlt noch).

## 6.5 Was aus dem Bestand übernommen wird

| Bestand | Entscheidung | Begründung |
|---|---|---|
| v2 `lcd/`, `layout/box.ts`, Tests | übernehmen | Pixelansatz bewährt, 4 Tests grün |
| Glyphentabellen (iCloud `schrift/`) | übernehmen, je Glyphe Beleg nachtragen | fotogeprüft |
| Alter Rechenkern (BigInt-Brüche, Wurzeln) | Ideen übernehmen, Code neu | teils Gleitkomma, ungetestet, monolithisch |
| Alte Menütexte | nur nach Abgleich mit Fotos/HB | teils geschätzt |
| Alte Tastatur (CSS) | neu nach 04 | Farben/Maße nicht vermessen |
| Python-Testskripte (iCloud `tests/`) | ersetzt durch Vitest/Playwright | eine Sprache |

## 6.6 Phasenplan

| Phase | Inhalt | Abnahme |
|---|---|---|
| 1 ✓ | Bildpuffer, Schriften, erste Layoutboxen | erledigt (v2/) |
| 2 ✓ | Zahlenmodell `num/` + Parser `eval/` (nur Rechnen, ohne Oberfläche) | Testkatalog 5.1–5.5 rechnerisch grün (erledigt 11.12.) |
| 3 (läuft) | Editor + Hauptbildschirm + Verlauf + Cursor + Mode-Menü; erste Tastatur zum Testen | Pixel-Sollbilder D-01 … D-05; Tastenfolgen 5.1–5.5. Stand 11.12.: Editor, Verlauf, Mode-Menü, MATH-Menü, Fehlerbild, Reset, Testlink /rechner/v2/ |
| 4 ✓ | Tastatur nach 04 + iPhone-Bedienung + Speicherung + Veröffentlichung | Test auf Philipps iPhone |
| 5 (läuft) | Menüs math/recall/clear var/reset/constants/convert/complex, Zahlensysteme. Stand 11.12.: recall, random, clear var, reset, Umrechnungen, Konstanten fertig; Abgleich mit Handbuch-Bildern läuft. Brüche, Hochzahlen und kleine Schrift abgeglichen. set op/op, Zahlensysteme und komplexe Zahlen fertig. Phase 5 abgeschlossen; Gerätefragen zu op, 512▶Bin und Menü complex am 13.12. per Foto geklärt (IMG_5169–5175). Als Nächstes: CLASSIC-Darstellung, dann Phase 6 | 5.3, 5.9, Menüfotos, HB-Bilder |
| 6 (begonnen) | Daten, Statistik, Verteilungen, Tabelle, expr-eval. Reihenfolge: 6a Dateneditor (Zellen, Eingabe, Menü CLR) → 6b Formeln und OPS (Sortieren, Folge, Summe) → 6c Statistik und Regression → 6d Verteilungen → 6e Funktionstabelle → 6f expr-eval. Stand 13.12.: 6a fertig (01, 1.15; 02, 2.16), 6a und 6b fertig (Listen-Bildschirm mit Sortieren, Summe, Folge, Formeln; 02, 2.16–2.18); alle 20 Handbuch-Bilder des Editors pixelgenau. Stand 14.12.: 6c fertig (02, 2.19). 6d fertig: alle sieben Verteilungen bedienbar nach Handbuch-Bildern 42-196 … 43-203 und IMG_5231–5245 (02, 2.20). 6e fertig: Funktionstabelle mit f(, g(, TABLE SETUP, Auto und x = ?, 16 Handbuch-Bilder pixelgenau (02, 2.21). 6f fertig: Ausdruck auswerten (02, 2.22). Phase 6 damit abgeschlossen. Als Nächstes Phase 7: Matrizen, Vektoren, Gleichungslöser | 5.6, 5.8 |
| 7 | Matrizen, Vektoren, Löser | 5.7 |
| 8 | Feinschliff, Gerätevergleich Seite an Seite. CLASSIC-Modus am 13.12. vorgezogen (Hauptbildschirm fertig), weil Phase 6 klassische Eingabezeilen braucht | Abnahme durch Philipp |

Jede Phase: Spezifikation verfeinern → Tests schreiben → programmieren → Testlink.
