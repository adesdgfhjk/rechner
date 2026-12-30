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
- Seit 30.12. ist die neue App die Hauptversion unter `/rechner/`. Dieselbe Fassung liegt weiter unter `/rechner/v2/`, damit Home-Bildschirm-Symbole aus der Testzeit funktionieren (eine Weiterleitung würde dort aus der App in den Browser führen). Die alte App (Version 43) ist unter `/rechner/alt/` archiviert.
- Veröffentlichen: `app/tools/publish.sh` (Typprüfung, Tests, Bauen, Kopieren an beide Adressen), dann nach `main` pushen.
- Offline-Speicher (Service Worker) mit Versionsnummer; beim Start prüft die App auf eine neue Version und lädt sie beim nächsten Öffnen automatisch. Damit verschwindet das Problem „iPhone zeigt alte Version“.
  - Umsetzung: Vorlage `app/sw.js`; `vite.config.ts` setzt beim Bauen Version (Prüfsumme aller Dateien) und Dateiliste ein. Geöffnet wird immer aus dem Speicher, die Suche nach einer neuen Version läuft daneben (beim Start und beim Zurückholen der App).
  - Eine neue Version wird nur ganz oder gar nicht übernommen: fehlt eine Datei oder passt die Startseite nicht zum Programm (Zwischenspeicher bei GitHub), bleibt die alte.
  - Jede Adresse hat einen eigenen Speicher (`rechner-offline|Adresse|Version`) und löscht nur ihre eigenen alten. An der Hauptadresse löst sie den Offline-Speicher der alten App ab (`rechner-v43`).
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

## Phase 7 – Plan (14.12.2026)

Handbuch-Bilder: Matrizen 12 (55-256 … 56-268), Vektoren 17 (S. 58–59), Gleichungslöser 34 (S. 60–64).

| Schritt | Inhalt | Quelle |
|---|---|---|
| 7a | Matrizen: Wertetyp Matrix im Auswerter (neben den Zahlen), Menü NAMES/MATH/EDIT, Dimensionsseite, Matrix-Bildschirm zum Eingeben und für Ergebnisse, det, Transponierte, Inverse, ref, rref, + − × und Skalar | HB S. 54–56 |
| 7b | Vektoren: Menü, Eingabe, DotProduct, CrossProduct, norm, Matrix × Vektor | HB S. 56–59 |
| 7c | Numerischer Gleichungslöser (num-solv) | HB S. 60–61 |
| 7d | Polynom-Löser (poly-solv), Grad 2 und 3 | HB S. 61–63 |
| 7e | Lineare Gleichungssysteme (sys-solv), 2×2 und 3×3 | HB S. 63–64 |

Offen vor 7a (Fotos angefragt): Menü NAMES mit Dimensionsanzeige, Anzeige einer Matrix als Ergebnis, Fehlerbilder bei falscher Dimension und singulärer Matrix, Dimensionsseite einer noch nicht definierten Matrix.

Stand 14.12. abends: 7a gebaut (02, 2.23), neuer Rechenkern `eval/matrix.ts`. Als Nächstes 7b Vektoren.

Stand 25.12.: 7a nach Gerätefotos korrigiert, 7b Vektoren gebaut (02, 2.24). Als Nächstes 7c num-solv.

Stand 25.12. mittags: 7b nach Fotos bestätigt, 7c num-solv gebaut (02, 2.25; `eval/solve.ts`). Als Nächstes 7d poly-solv.

Stand 25.12. nachmittags: 7c nach Fotos korrigiert, 7d poly-solv gebaut (02, 2.26; `eval/poly.ts`). Als Nächstes 7e sys-solv.

Stand 25.12. mittags: 7d nach Fotos korrigiert (Grad 3), 7e sys-solv gebaut (02, 2.27; `eval/linsys.ts`). Phase 7 damit vollständig; als Nächstes Phase 8.

## Phase 8 – Abnahme gegen die Handbuch-Bilder (begonnen 25.12.2026)

Stand: 240 von 340 Handbuch-Bildern pixelgenau in `app/test/hb.test.ts`, 100 fehlen noch.

Erster Block (HB S. 19–23, 25 Bilder): 20 stimmen. Dabei korrigiert:
- Modus-Bildschirm (22-100, 23-103, 23-106): mittlere Schrift statt kleiner, eine Spalte weiter links, Abstand vor Ziffern 6 statt 8 Spalten, Pfeil in der Form der Assistenten bei x = 185; kleines `i` unten schmaler.

Befunde aus dem ersten Block, behoben am 25.12. (alle fünf Bilder jetzt pixelgenau, Stand 245 von 340):
- 21-094: `abs(` aus dem Menü NUM setzt im Modus MathPrint die Betragsstriche.
- 20-092, 20-093: Summe und Produkt – Zeichen bleibt an seinem Platz, darunter `x=Start` mit kursivem x (eine Zeile höher als die Ziffern), Produktzeichen in der Form des Handbuchs, Klammern des Summanden in MathPrint-Form.
- 24-111, 24-112, 20-093: Klammerpaare, deren Inhalt unter die Zeile reicht (Bruch), sind so hoch wie der Inhalt (`stretchParen` in `layout/box.ts`); das gilt für Funktionsklammern und einfache Klammern in der großen Zeile. Auch ein Inhalt, der nur nach oben ragt (Exponent), streckt die Klammern (IMG_6198: `(x²)`).
- Kleines x (Bruch, Grenzen) ist kursiv.

Nachtrag 25.12. (Philipp, IMG_6186/6187):
- Blinken: Periode 1,056 s (zehnmal Aufleuchten in 9,5 s gestoppt). Der blinkende Teil erscheint schlagartig, verblasst und bleibt rund 0,3 s weg. Umsetzung in `app.ts` (`blinkAlpha`) und `lcd/render.ts` (Überblenden zweier Zustände). Das Verblassen über die ganze Leuchtzeit wirkte unnatürlich; Kompromiss: voll sichtbar, in den letzten 0,16 s weich aus.
- Home-Bildschirm-App: Icon und Manifest liegen jetzt auch unter `v2/` (`app/public/`); Name „TI-30X Pro“.
- Layout als Home-Bildschirm-App: Mindestabstand 54 px unter der Statusleiste (iOS meldete dort keinen sicheren Bereich, das Display lag unter der Uhr), Höhe über `100dvh`, Gerät mittig im freien Bereich. Im Browser bei 402 × 874 geprüft.
- `clear`: der Cursor verschwindet und ist 0,5 s später wieder da (Philipp 25.12.); danach läuft das Blinken neu an.
- `2nd on` (off): Anzeige und Statuszeile leer, nur `on` wirkt; nach dem Einschalten Hauptbildschirm, Verlauf und Speicher bleiben. Eine angefangene Eingabe ist danach weg (IMG_6391).
- Icon: aus der echten Oberfläche erzeugt (`app/tools/icon.py`): Anzeigefeld mit x² und Cursor mittig, darunter die ersten vier Tastenreihen.
- Blinken, Stand 25.12. nachmittags (Philipp): Periode 1,038 s (gestoppt 1,056 s; im Vergleich mit dem Gerät: 1,045 s ganz wenig zu langsam, 1,024 s minimal zu schnell), Erscheinen 0,11 s eingeblendet, Ausgehen 0,24 s weich; 0,3 s weg. Fehler behoben: unter dem ausgeblendeten Cursor fehlte der Pixelschatten, die Stelle wirkte heller.
- Einschalten mit `on` dauert 0,4 s; `on` + `clear` im ausgeschalteten Zustand setzt zurück, ebenfalls nach 0,4 s (Philipp 25.12.).
- Start: das Gerät wird erst eingeblendet, wenn die Tasten aufgebaut sind (`#dev.ready`); vorher stand kurz nur das Display da, weil es fest in der Seite steht und die Tasten erst vom Programm gezeichnet werden.
- Icon: das alte Icon, Anzeige und 2nd-Farbe aktualisiert, auf 92 % verkleinert für Abstand zu den iOS-Rundungen (`app/tools/icon.py`).
- Abgenommen am 25.12. (Philipp): Blinken mit Periode 1,038 s, Einblenden 0,11 s, Ausgehen 0,24 s, 0,3 s weg; Icon bei 92 %.
- Display-Ränder (25.12.), gemessen an zwei gerade aufgenommenen Fotos mit bekannter Pixellage (IMG_6172, IMG_6173; 4,43 Fotopixel je LCD-Pixel): Seiten 7–9,5 Pixelbreiten (App 8,5), oben 14 Pixelzeilen (Mitte der Statusschrift 4,4 Zeilen über der Pixelfläche), unten 5. Statusschrift: DEG rund 12 Pixelbreiten breit, unverzerrt. Die App hatte ursprünglich 2 / 9,4 / 2,5. Zwei Zwischenstände nach dem schräg aufgenommenen IMG_6198 (13 je Seite; dann unten 8,8 und gestreckte Schrift) hat Philipp als falsch erkannt – für Randmaße nur gerade aufgenommene Fotos verwenden. Umsetzung über `--px` in `index.html`. Der Schatten ausgeschalteter Pixel ist abgeschwächt (0,012).
- Größe insgesamt: die App nutzt die volle Breite des iPhones; das Tastenfeld ist damit etwa 7 % größer als am Gerät (Gerät 81 mm breit, Tastenfeld rund 76 % davon; iPhone rund 71,5 mm). Bewusst so belassen.
- Kein Querformat: quer gehalten wird die Seite um 90° zurückgedreht (`html.land`, `fit()` in `app.ts`). Neu gezeichnet wird nur bei echter Größenänderung – vorher zeichnete jede Größenmeldung neu und die Anpassung schaukelte sich auf.
- Maße vom Gerät mit dem Messschieber (Philipp 25.12.): Glas 59,00 × 24,10 mm; Tastenfeld von der linken Kante π bis zur rechten Kante ÷ 59,60 mm; Glas-Unterkante bis Oberkante 2nd 8,15 mm. Die App setzt das über das Tastenfeld um (91,54u = 59,60 mm): Glas 90,62u × 37,02u, Abstand 12,52u; im Browser nachgemessen 59,06 × 24,09 mm und 8,14 mm. Pixelfläche im Glas: 8,5 Pixelbreiten je Seite, oben 15,6 Zeilen, unten 5,8 (Verhältnis aus den Fotos, Summe aus dem Höhenmaß). Diese Maße gelten vor allen Fotomessungen.
- Statuszeile mit festen Feldern (Philipp 25.12.): jede Anzeige hat ihren eigenen Platz und wird nur ein- oder ausgeschaltet; vorher teilten sich DEG/RAD/GRAD ein Feld, ebenso SCI/ENG und H/B/O. Lage aus der Statuszeile der Handbuch-Bilder (LCD-Spalten): FIX 28–36, H 41–44, B 46–49, SCI 74–82, ENG 84–96, DEG 100–112, RAD 114–127, ▲ 175–179, ▼ 182–186, ▸ 188–191. [offen: GRAD (jetzt Mitte Spalte 139,5) und O (jetzt 52,5) – kein Handbuch-Bild]
- Offene Klammer wächst sofort mit dem Inhalt hinter ihr, nicht erst beim Schließen (Philipp 25.12.).
- IMG_6200/6201 (25.12.): RAD sitzt am Gerät rechts neben DEG an eigener Stelle (Mitte etwa Spalte 121; DEG etwa 108,5 – aus vier Fotos gemittelt, App 56,3 % und 62,8 %). GRAD weiter offen.
- Zappeln beim ersten Öffnen als Home-Bildschirm-App (Philipp 25.12.): Ursache war eine Rückkopplung – das Canvas wurde auf ganze Gerätepixel aufgerundet und konnte einen Bruchteil breiter sein als sein Platz; die Seite lief über, iOS passte das Fenster an, das löste eine neue Größenmeldung und ein neues Zeichnen aus. Jetzt wird abgerundet, die Canvas-Größe nur bei Änderung gesetzt, Größenmeldungen werden 150 ms gesammelt, und die Querlage kommt vom Lagesensor statt aus der Fenstergröße. [offen: auf dem iPhone bestätigen]
- Winkelanzeige (IMG_6202, 6211, 25.12.): GRAD sitzt nicht rechts von RAD, sondern überlappt beide. Die Anzeige besteht aus drei festen Teilen DE · G · RAD (Buchstaben bei den Spalten 100–103, 105–107, 109–112, 114–117, 119–122, 124–127): DEG = DE+G, RAD = RAD, GRAD = G+RAD. Damit passen Handbuch (DEG 100–112, RAD 114–127) und Fotos (GRAD Mitte etwa Spalte 117, sichtbare Lücke zwischen G und RAD) zusammen. Der Eintrag „GRAD offen“ oben ist damit erledigt; O (Oktal) bleibt offen.
- Warum erst jetzt: die Statuszeile liegt außerhalb der 192 × 64 Pixel und wurde früh als einfache Textfelder gebaut (dabei kam auch die Sanduhr dazu). Die Pixelvergleiche mit dem Handbuch prüfen nur die 64 Zeilen der Pixelfläche; die 8 Zeilen Statusleiste der Handbuch-Bilder wurden bisher nicht ausgewertet.
- Zappeln beim ersten Öffnen, zweiter Anlauf (Philipp 25.12.: weiter vorhanden, rund 5 s, danach zu klein): das Layout hing über `vw`, `dvh` und `env()` an den Fenstermaßen, die iOS beim ersten Start einer Home-Bildschirm-App sekundenlang wechselnd meldet. Als Home-Bildschirm-App auf iPhone/iPad (`navigator.standalone`) berechnet `app.ts` die Größe jetzt einmal aus `screen.width`/`screen.height` und setzt feste Pixelwerte (`html.fixed`); danach hängt nichts mehr an Fenstermeldungen. Im Browser bleibt die Anpassung an das Fenster. Im Test bleiben Breite und Lage bei geänderten Fenstermaßen unverändert. [offen: auf dem iPhone bestätigen]
- Statuszeile gegen das Handbuch geprüft (25.12.): `hb.test.ts` vergleicht jetzt für jedes geprüfte Handbuch-Bild auch die acht Zeilen der Statusleiste – welche Anzeigen leuchten (Listenmarken, FIX, H/B/O, SCI/ENG, DEG/RAD/GRAD, ▲, ▼, ▸). 240 Bilder stimmen. Dabei gefunden und behoben: in Menüs leuchteten ▲/▼ der Statuszeile je nach Blätterstand; im Handbuch sind sie in Menüs immer aus (22 Bilder).
- `clear` auf leerer Zeile räumt nur den Bildschirm; der Verlauf bleibt und ist mit ▲ wieder da (am Gerät bestätigt, IMG_6213; Handbuch-Bilder 56-264, 56-267, 58-274, 58-276, 58-277 zeigen ▲ bei leerem Bildschirm). Umsetzung: `histHide` in `calc.ts`. Die fünf Bilder sind jetzt auch in der Statusprüfung (245 Bilder).
- Home-Bildschirm-App, dritter Stand (IMG_6214): kein Zappeln mehr, aber unten abgeschnitten – das sichtbare Fenster endete 62 pt über dem unteren Bildschirmrand, der feste Aufbau rechnete mit der vollen Höhe. Jetzt nimmt `setFixed()` die gemeldete Fensterhöhe (höchstens die Bildschirmhöhe), setzt daraus feste Pixelwerte und zieht sie nur nach, wenn die Fenstermaße 400 ms ruhig waren. [offen: auf dem iPhone bestätigen]
- Home-Bildschirm-App, vierter Stand (IMG_6216/6217): bekannter iOS-26-Fehler (WebKit 301108) – mit durchscheinender Statusleiste ist das Fenster um die Statusleistenhöhe zu kurz (812 statt 874 pt), teils erst kurz nach dem Start. Erstes Öffnen: volle Größe gerechnet, dann abgeschnitten; zweites Öffnen: auf 812 eingepasst, Streifen unten. Maßnahmen: Wurzel `html` in der Home-Bildschirm-App 100vh (dokumentierter Weg, damit das Fenster wächst; für iOS 26 nicht gesichert) und Nachmessen 0,3/1/2,5/5 s nach dem Start sowie beim Zurückkehren. Rückfalllösung, falls der Streifen bleibt: Statusleiste undurchsichtig (`default`), dann App neu hinzufügen. [offen: iPhone-Test]
- Philipps iPhone läuft mit iOS 27.4 Beta (Build 24D5036, letzter Buchstabe l oder i). Der Fensterfehler ist für iOS 26 gemeldet; für 27.4 ist er nur durch seine Bildschirmfotos belegt.
- Home-Bildschirm-App, fünfter Stand (IMG_6218/6219): 100vh an der Wurzel hat das Fenster nicht wachsen lassen (beide Öffnungen 812 pt, Streifen unten) und ist wieder entfernt. Deshalb Statusleiste jetzt undurchsichtig (`apple-mobile-web-app-status-bar-style` = `default`): die Seite beginnt unter der Leiste und reicht bis zum unteren Bildschirmrand. `setFixed()` erkennt die Betriebsart am gemeldeten oberen Sicherheitsabstand (>0 = alte Installation mit durchscheinender Leiste) und setzt oben 0 / unten 34 pt. Wirkt erst nach neuem Hinzufügen zum Home-Bildschirm. [offen: iPhone-Test, Farbe der Statusleiste]
- Home-Bildschirm-App, sechster Stand (IMG_6220/6221): mit undurchsichtiger Statusleiste passt die Größe (Glas 353,7 pt breit, Leiste in Körperfarbe, kein Streifen). Rest: ab dem zweiten Öffnen meldete das iPhone kurz die volle Höhe, die App war einen Sekundenbruchteil zu groß. Jetzt startet sie mit der zuletzt bestätigten Größe (`localStorage` `rechner-v2-fenster`) und übernimmt einen neuen Wert erst nach zwei gleichen Messungen. [offen: iPhone-Test]
- Messprotokoll eingebaut: fünfmal schnell auf das Display tippen zeigt Stand (Bauzeit), Bildschirm- und Fenstermaße und den zeitlichen Ablauf der Größenfindung. Anlass: Philipp meldet nach dem sechsten Stand weiter kurzes Zoomen beim Öffnen; unklar, ob alte Version aus dem Zwischenspeicher, falscher Startwert oder das Startbild von iOS.
- Home-Bildschirm-App gelöst (IMG_6222, Protokoll vom Gerät): iPhone meldet beim Start 402x874, nach 10 ms resize auf 402x812; die App nimmt die gemerkten 812 und bleibt dabei. Philipp 25.12.: »hat nichts gezoomt, sieht alles gut aus«. Das Zoomen davor war die alte Version aus dem Zwischenspeicher. Das Messprotokoll bleibt eingebaut (fünfmal aufs Display tippen).

### Handbuch-Bilder Seiten 25–28 (25.12., Abend)

- 20 neue Bilder in den Pixeltests (25-113/114/116/117/118, 26-119/120/121/122/125, 27-126 bis 27-133, 28-134/135); Stand 265 von 340.
- `⁻¹` an Funktionsnamen (sin⁻¹, tan⁻¹ …) neu nach den Handbuch-Bildern 25-117, 26-120, 27-126: Minus 4 Pixel breit in den Zeilen 5–6, die kleine 1 direkt dahinter, Klammer 4 Pixel näher. Vorher hing das Minus höher und der Abstand war größer (keine Fotoquelle).
- Statuszeile ▼: leuchtet nur, solange keine Eingabezeile gezeigt wird (nach `enter`) oder im Verlauf geblättert wird. Passt zu allen 265 geprüften Bildern; vorher wich 26-123 ab.
- Ist der Verlauf nach oben weggeschoben, bleibt die oberste Pixelzeile leer (27-128, 27-129, auch 26-123).
- [erledigt durch IMG_6235/6236, siehe unten] 25-115: nach vier Rechnungen (zwei davon zwei Zeilen hoch) zeigt das Handbuch nur die letzten zwei, darüber und darunter je eine leere Zeile, ▼ aus. Die App zeigt drei Rechnungen ohne leere Zeile. Dagegen 47-222 (gespeicherte Operation): vier volle Zeilen, ▼ an. Vermutung: läuft der Verlauf über, erscheint unten die leere Eingabezeile, und oben angeschnittene Rechnungen werden nicht gezeichnet.
- [erledigt, siehe IMG_6224 unten] 26-123: `clear` und dann `◂▸≈` – das Handbuch zeigt die umgewandelte Zeile 3 Pixel tiefer als die App, darunter das Ergebnis, ganz oben einen Pixelrest der vorigen Rechnung. Der Verlauf ist dort also nach `clear` wieder sichtbar.
- [erledigt: eigene Zeichen \ue012/\ue028/\ue01e] 28-136: `10^□` hat im Handbuch eine schmale »10« (Zeichen `\ue012`) statt großer Ziffern, und Funktionsnamen und Klammern im Exponenten haben eigene Formen (Buchstaben wie in der mittleren Schrift, Klammern 3 Pixel stark). 28-137: das `e` von `e^□` ist unten 1 Pixel schmaler als das Variablen-e.
- Noch nicht bearbeitet: Seiten 28–31 ab Bild 28-138 (Ableitung, Integral), dazu die Reste der Seiten 3–18 und 36–44.
- Gerät, IMG_6224: nach `clear` setzt `◂▸≈` nur das Zeichen ◂▸ in die leere Eingabezeile (Cursor dahinter, ▲ an, ▼ aus); gerechnet wird erst mit `enter`. Umgesetzt (`toggleLast`/`toggleNow`, Test in `tasten.test.ts`). Direkt nach einem Ergebnis wandelt die Taste weiter sofort um. [offen: ◂▸ hinter einer angefangenen Eingabe; Bild nach `enter` – Handbuch 26-123 zeigt dort einen Pixelrest der vorigen Rechnung]
- Gerät, IMG_6223: vier Rechnungen mit einzeiligen Ein- und Ausgaben (Eingabe und Ergebnis je eine Zeile) – der Bildschirm zeigt vier volle Zeilen ohne leere Eingabezeile, ▲ und ▼ an. Das macht die App schon so. Der Fall aus Handbuch-Bild 25-115 (zwei Zeilen hohe Brüche) ist damit noch nicht geklärt, weil am Gerät 5,4 statt 5,30 eingegeben war.
- Gerät, IMG_6236: `clear`, `◂▸≈`, `enter` → Fehler Syntax. Die App macht das jetzt genauso (der Sonderfall »enter wandelt um« ist wieder entfernt). Handbuch-Bild 26-123 lässt sich mit dieser Tastenfolge am Gerät nicht erzeugen → als nicht nachstellbar abgelegt.
- Gerät, IMG_6235: vier Polar-Rechnungen mit 5,30 im Gleitkomma-Modus – unten bündig, die angeschnittene zweite Rechnung wird oben teilweise gezeichnet, keine leere Eingabezeile, ▲ und ▼ an. Die App zeigt dasselbe Bild. Handbuch-Bild 25-115 (FIX 1, leere Zeilen oben und unten) weicht davon ab und bleibt ohne Test; das Gerät hat Vorrang.

### Handbuch-Bilder Seiten 16, 28–31 (25.12., spät)

- 10 neue Bilder in den Pixeltests (16-063, 28-136, 28-137, 29-139, 29-140, 30-141, 30-143, 31-144, 31-145, 31-146); Stand 275 von 340.
- Kleine Schrift im MathPrint-Modus: Klammern haben die eigene Form wie in der großen Schrift (3 Pixel stark, unterer Haken versetzt; Zeichen `\ue010`/`\ue011` in `small.json`, 12 breit); Funktionsnamen stehen mit den Buchstaben der mittleren Schrift (16-063, 28-136). Der Bruchstrich rechnet hinter der kleinen Klammer zu mit 2 leeren Spalten (Feld `p` im Zeichensatz).
- `10^□`: Basis ist die schmale »10« (`\ue028`), dahinter 8 Spalten frei. `e^□`: Basis ist `\ue01e` (unten 1 Pixel schmaler als das Variablen-e).
- Ableitung `d/dx` neu nach 29-139/30-141: d und dx in der mittleren Schrift (x kursiv), Strich 20 breit, Klammern 20 Zeilen hoch, senkrechter Strich 2 breit, »x=Stelle« klein dahinter.
- Integral neu nach 30-142/30-143: Zeichen reicht von 10 Zeilen über dem Integranden bis 9 Zeilen unter die Grundlinie, obere Grenze oben bündig, Klammern so hoch wie der Integrand, hinter dx 4 Spalten frei. Das Gerätefoto IMG_5064 liegt wie IMG_5063 eine Zeile tiefer und eine Spalte weiter rechts (Messunschärfe), seine Testgrenze ist deshalb 330.
- MATH 7 `nDeriv(` und MATH 8 `fnInt(` setzen jetzt eigene Vorlagen mit Toleranzfeld (`nderivT`, `fnintT`): dahinter », ε=…« (neues kleines ε). Bleibt das Feld leer, steht im Protokoll der Standardwert 1ᴇ⁻5 (30-143). [offen: Aussehen des leeren Feldes beim Eingeben]
- `◂▸≈` in einer angefangenen Eingabe setzt das Zeichen ◂▸; `enter` zeigt dann die andere Darstellung: exakt → dezimal, dezimal → Bruch (31-146: Integral ergibt 16/3). Bruchsuche per Kettenbruch, Nenner bis 1000 (am Gerät: 999 ja, 1001 nein, Philipp 30.12.)
- [erledigt durch IMG_6237/6238] 29-138: dieselbe Ableitung mit 2 Pixel starkem Bruchstrich, 19 breit, und »dx«/»x=« 2 Zeilen tiefer als in 29-139/30-141.
- [erledigt durch IMG_6241] 30-142: ∫₀^π x·sin(x) dx im Bogenmaß zeigt als Ergebnis π statt 3.141592654 – erkennt das Gerät Vielfache von π in Dezimalergebnissen?
- [erledigt durch IMG_6240] 31-147/31-148: nach `▲ ▲ enter` (Rechnung in die Eingabe holen) steht die 40 Zeilen hohe Eingabe allein oben, vom Verlauf ist nichts zu sehen; nach `enter` ebenso. Die App richtet unten aus und zeigt den Verlauf angeschnitten darüber.
- [offen] Statuszeile: 30-143 zeigt nach `enter` nur ▲, 29-140 gar keinen Pfeil; beide sind von der Statusprüfung ausgenommen.
- Gerät, IMG_6237/6238: Ableitung per `2nd` `ln log` – Bruchstrich 1 Pixel stark, Aufbau wie 29-139/30-141 und wie die App. Handbuch-Bild 29-138 (2 Pixel starker Strich) ist damit ein Ausreißer und bleibt ohne Test. Leere Vorlage: gepunktete Kästchen in der Klammer und hinter »x=«.
- Gerät, IMG_6239: ∫₀^π sin(x) dx im Bogenmaß ergibt 2 (Test in `tasten.test.ts`). Am Gerät war sin(x) statt x·sin(x) eingegeben; ob ein Dezimalergebnis als π erscheint (30-142), ist damit weiter offen.
- Gerät, IMG_6240: nach `▲ ▲ enter` steht die hohe Eingabezeile allein oben am Rand, vom Verlauf ist nichts zu sehen, nur ▲ leuchtet. Regel in `screen.ts`: Passt der Eintrag direkt über dem untersten nicht ganz ins Bild, steht der unterste allein oben; sonst unten bündig mit angeschnittenem Rest (IMG_6235). Damit stimmen auch 31-147 und 31-148; Stand 277 von 340.
- Steht der Cursor in einer Integralgrenze, ist das Grenzenfeld 1 Spalte breiter (31-147).
- Gerät, IMG_6241: ∫₀^π x·sin(x) dx im Bogenmaß zeigt π, und zwar in der Zeile unter dem Integral rechts (▲ und ▼ an). Umgesetzt: Im Bogenmaß wird ein Integral, das ein einfaches Vielfaches von π ist (Nenner bis 12), als π-Wert ausgegeben. Handbuch-Bild 30-142 zeigt π in derselben Zeile; die App hält sich ans Gerät, das Bild bleibt ohne Test. [offen: Nennergrenze; ob das auch in DEG/GRAD und für andere Dezimalergebnisse gilt]

### Handbuch-Bilder Seiten 3–18 und 36–44, Abschluss der Pixeltests (25.12., Nacht)

- Stand: 336 von 340 Handbuch-Bildern in den Pixeltests, 1165 Tests. Die vier ohne Test sind begründet: 25-115 und 26-123 (am Gerät nicht nachstellbar bzw. anderes Verhalten, IMG_6235/6236), 29-138 (2 Pixel starker Bruchstrich, Gerät zeigt 1 Pixel, IMG_6238), 30-142 (π in derselben Zeile, Gerät zeigt es in der Zeile darunter, IMG_6241).
- Die meisten der 59 neuen Bilder stimmten sofort; sie hatten nur noch keinen Eintrag. Korrekturen, die dabei nötig waren:
  - Statistik mit einer Liste: Häufigkeiten dürfen Dezimalzahlen sein (Gewichte, Anteile). Vorher kam »Error Domain«. Sx erscheint dann als »Sx=Error« (HB S. 36, Bild 39-170). [offen: Median und Quartile in diesem Fall – am Gerät nicht belegt, hier weggelassen]
  - Werte der Statistik-Ergebnisliste: gerundet auf so viele Zeichen, wie hinter »n:Name=« in die 16 Zeichen der Zeile passen (Gerät IMG_5211/5212: x̄=2.3333333333, Sx=1.527525232; IMG_5221: a=1.6428571429, r²=0.994360902). Negative Werte mit dem kurzen hochgestellten Minus (40-178).
  - Bilder 40-178 und 40-179: das Handbuch zeigt die letzte Ziffer von a, b und r abgeschnitten statt gerundet; die App hält sich ans Gerätefoto. Diese beiden Tests haben deshalb eine Toleranz von 120 bzw. 40 Pixeln.
  - ∑ in den Statistiknamen (∑x, ∑xy …): eigenes Zeichen mit doppelten Balken, volle Zeichenhöhe (40-178). Das Summenzeichen der Vorlage `sum(` ist jetzt `\ue02a`.
  - Aus der Ergebnisliste der Statistik führt `data` in den Listen-Bildschirm, Markierung auf L1(1) (39-171).
- Klassischer Modus: `2π ◂▸ enter` und `√(2) ◂▸ enter` ergeben den Dezimalwert in einer Zeile (04-015, 05-021) – bestätigt die Regel »◂▸ in der Eingabe = andere Darstellung«.

### Kontrast und Offline-Speicher (30.12.)

- Kontrast über `2nd` `+` und `2nd` `−` gebaut (Regeln in 02, 2.1; `contrastStyle` in `lcd/render.ts`, Test `kontrast.test.ts`). 1178 Tests.
- Offline-Speicher gebaut (6.4). In Chrome geprüft: Öffnen ohne Netz, neue Version ab dem zweiten Öffnen, unpassende Startseite wird abgelehnt, geräumter Speicher füllt sich wieder, Nebeneinander mit dem Offline-Speicher der alten App. Auf dem iPhone bestätigt: öffnet und rechnet im Flugmodus, Kontrast bleibt gespeichert (Philipp 30.12.).
- Vergleich mit dem Gerät (Philipp 30.12., IMG_6390–6396), drei Abweichungen behoben: Cursorbewegung beendet das Einfügen (6390); `◂▸≈` nach einem Dezimalergebnis liefert den Bruch (6392); `2nd quit` im Assistenten des Listen-Bildschirms führt auf den Hauptbildschirm (6396). Dazu stellt ein Reset den Kontrast zurück. Bestätigt: Eingabe nach Aus- und Einschalten weg (6391), `0.125◂▸` = 1/8 (6394), 8 Kontrastschritte. Der Eintrag »angefangene Eingabe« oben ist damit erledigt. 1181 Tests. FFFFFFFFh = 4294967295 wie in der App (Philipp, zweiter Durchgang).
- Statuszeile neu als eine Zeichnung in LCD-Koordinaten (`index.html`, 192 × 15,6). IMG_6397 (höchster Kontrast) zeigt erstmals alle Anzeigen auf einmal; daraus die Spalten: L1 0–9, 2ND 12–24, FIX 28–37, H 40–44, B 45–48, O 49–53, L2 63–72, SCI 75–84, ENG 86–98, DEG 102–115, RAD 116–128, L3 131–140, Batterie 147–157, Sanduhr 161–167, ◀ 171–174, ▲ 177–181, ▼ 182–187, ▶ 189–192. Damit sind die Lage von O erledigt und 2ND berichtigt (saß an der Stelle von L1; IMG_4993 zeigt 2ND ebenfalls bei 9 %). DEG liegt am Gerät 1–2 Spalten weiter rechts als im Handbuch; das Gerät hat Vorrang. [offen: wann Batterie und ◀ leuchten]
- Umzug auf die Hauptadresse nach bestandenem Vergleich (Aufgaben 1–8, Philipp 30.12.).

### Offene Stellen aufgeräumt (30.12.)

- Fehlermeldungen nach HB S. 74–78 vervollständigt (Test »Fehlermeldungen des Handbuchs«): `Probability: Enter 0≤p≤1`, `Mean: Enter mu>0`, `Frequency: Enter FREQ≥0`, `Step size must not be 0.`, `Invalid equation` (Gleichung ohne Variable oder mit leerer Seite; `clear` führt in die Gleichung zurück), `Bad Guess` (Startwert außerhalb der Grenzen), `Max iterations reached. Try new guess.`, `Singularity` (englischer Text angenommen, das Handbuch druckt nur »Singularität«), `Formula` auch ohne Listennamen.
- In HEX, BIN und OCT melden `table`, `data`, expr-eval, convert, stat-reg/distr, num-solv, poly-solv, sys-solv, matrix und vector `Change mode to DEC.`; die Eingabe bleibt stehen.
- `2nd quit` auf einem Fehlerbildschirm führt immer zum Hauptbildschirm (HB S. 74), auch aus einer App heraus.
- Polynom-Löser Grad 3: im Titel fehlte das Zeichen ³ (Kästchen); Form von IMG_6161 abgelesen.
- Neuer Test `zufall.test.ts` (1500 zufällige Tastenfolgen). Damit gefunden und behoben: falsch geschriebene Zahlen (`1.2.3`, `1ᴇ.5`, `.`) brachen die Rechnung ohne Meldung ab, jetzt `Syntax`; in Hochzahlen fehlten kleine Formen für %, ¹, ˣ, ″, ∏, ∑, Hex-Ziffern, Konstanten und Vektornamen. Diese kleinen Formen sind aus den großen abgeleitet, nicht vom Gerät.
- Was jetzt noch [offen] ist, braucht das Gerät oder ist für die Bedienung ohne Bedeutung.

### Zweiter Gerätevergleich (Philipp 30.12., IMG_6403–6412)

- Bestätigt: 1÷1001 mit `◂▸≈` (6403), `5 enter enter`, Matrixzelle (6406/6407).
- Übernommen: Listenzelle mit Formel (6404/6405), Brüche und Verschieben bei langen komplexen Lösungen im poly-solv (6408/6409), `Highest degree coefficient cannot be zero.` beim Öffnen, `Max iterations reached.` bei 1÷x=0 (6411), Winkel `1∠π/2` (6412).
