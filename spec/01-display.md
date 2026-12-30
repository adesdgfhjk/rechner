# 01 Display

Belege: Fotos in `Referenzfotos/` und IMG_4985–4993, HB S. 1–2.

## 1.1 Aufbau

| Bereich | Spezifikation |
|---|---|
| Punktmatrix | **192 × 64 Pixel**, monochrom (Punkt an/aus). Entspricht 4 Zeilen à 16 Zeichen in großer Schrift (16 × 12 px Zelle, 4 × 16 px Zeile). HB S. 1 |
| Statuszeile | Über der Matrix, **keine Pixelmatrix**, sondern feste Segmentsymbole: `2ND`, `FIX`, `SCI`, `ENG`, `DEG`/`RAD`/`GRAD`, `L1 L2 L3`, `H B O`, Busy-Symbol (Sanduhr zwischen DEG und ▲▼, Form nach IMG_5181, Lage nach IMG_5177; sichtbar, solange das Gerät rechnet. In der App nur bei Integral, Ableitung, Summe und Produkt, und nur so lange, wie die App tatsächlich rechnet), Verlauf-Pfeile ▲▼, Mehrfachtasten-Symbol. HB S. 2, IMG_4985, IMG_4993 |
| Lage der Statussymbole | Genaue Spalten nach IMG_6397 in 06 (30.12.); die folgenden Anteile sind frühere Schätzungen. Von links (Anteil der Displaybreite, ca.): `2ND` 0,05 · `FIX` 0,19 · `H/B/O` 0,27 · `SCI/ENG` 0,47 · `DEG/RAD/GRAD` 0,57 · ▲▼ 0,95, rechts daneben ▸ = Mehrfachtaste aktiv (IMG_5012). Jedes Symbol hat eine feste Stelle, inaktive Symbole sind unsichtbar (IMG_4993, IMG_5017–5022). Feinvermessung in Phase 3. |
| Farben | LCD-Grund hell grünlich-grau, Pixel fast schwarz, inaktive Pixel als sehr schwacher „Geisterraster“. Kalibrierung gegen Foto unter Tageslicht. |
| Darstellung | Ganzzahlige Skalierung (jeder LCD-Pixel = n × n Bildschirmpixel), kein Weichzeichnen. Kleine Lücke zwischen den Punkten wie beim echten LCD. |

## 1.2 Zeichensätze

| Satz | Zelle | Verwendung |
|---|---|---|
| Groß | 10 × 14 Glyphe, Vorschub 12 | Normale Eingabe und Ergebnisse, generische Menüs |
| Klein | 6 × 10 Glyphe, Vorschub 8 (einzelne Zeichen mit eigenem Vorschub) | Brüche, Hochzahlen, Mode-Menü, Exponent `E` in Ergebnissen |
| Variablen | eigene kursive Formen `x y z t a b c d e i` | Variablennamen, Konstanten e und i |

Regeln:

- Jede Glyphe ist im Code als Pixeltabelle gespeichert und hat einen **Fotobeleg** (Datei + Ausschnitt). Glyphen ohne Beleg sind [offen].
- Bereits fotogeprüft (alte Schriftquellen, iCloud `schrift/`): Ziffern 0–9 groß und klein, Großbuchstaben, a, b, i, r, Minus, ∗ (Malzeichen).
- Die Null hat einen diagonalen Strich (IMG_4995). Ergebnis-`E` ist ein kleines E auf der Grundlinie (IMG_4986).
- Malzeichen auf dem Display: **∗** (Sternform), nicht × (IMG_4988).
- Divisionszeichen auf dem Display: **/** (Schrägstrich), nicht ÷ (IMG_5029).
- Großes Minus (Subtraktion): 10 × 2 auf Zeilen 6–7. Kleines Minus: 6 × 2 auf Zeilen 4–5.
- Negationszeichen (−) groß: 6 × 2, 4 px nach rechts eingerückt, Zeilen 5–6, Vorschub 12; auch als Vorzeichen negativer Ergebnisse (IMG_0474: `666−−666`).

## 1.3 MathPrint-Layout

Alle Maße in LCD-Pixeln. Jedes Element ist eine Box mit Breite, Höhe über und unter der Grundlinie.

| Element | Regel | Beleg |
|---|---|---|
| Bruch | Zähler und Nenner in kleiner Schrift, zentriert. 1 px Abstand, 1 px Bruchstrich, 1 px Abstand. Strich = breiteste Zeile + 2 px je Seite. Strich liegt auf Zeile 7 der großen Zeile. Rand außen 2 px links, 4 px rechts. | Fotos Bruch leer und gefüllt |
| Platzhalter | 10 × 10 aus 2 × 2-Blöcken an den Stellen 0, 4, 8, Mitte frei. Klein-Variante entsprechend. | Foto leerer Bruch |
| Hochzahl `^` | Kleine Schrift, Unterkante 4 px unter Oberkante der großen Ziffer (Anhebung 10). Verschachtelte Hochzahlen je 6 px höher (1²³⁴⁵). | Foto x²+2³, IMG_0483 |
| Funktions-Hochzahl `⁻¹` | Oben bündig (Anhebung 4), `⁻` 4 px breit, Vorschub 4. | Foto sin⁻¹ |
| Wurzel | Haken + Überstrich über dem Radikanden; Höhe wächst mit Inhalt. | Foto √8, √(10/10) |
| x-te Wurzel | Kleiner Wurzelexponent links oben am Haken, Überstrich über dem Radikanden | IMG_5007 |
| Verschachtelung | Höchstens 4 Ebenen (HB S. 1). Danach Cursor „Grenze erreicht“. | HB |
| logBASE | `log` groß, Basis klein tiefgestellt, dann `(Argument)`: log₇(8) | IMG_5010 |
| Kehrwert-Vorlage (`2nd □/□`) | Bruch mit 1 im Zähler; auf leerer Zeile steht `ans` (klein) im Nenner | IMG_5022 |
| Gemischte Zahl (`2nd 7`) | Großer Platzhalter (gepunktet) für den Ganzzahlteil, daneben kleiner Bruch mit zwei Platzhaltern | IMG_5023 |
| nDeriv | d über dx (klein, als Bruch), dann `(Ausdruck)`, dann senkrechter Strich und klein tiefgestellt `x=Wert`. Leere Felder als gepunktete Platzhalter | IMG_5008, IMG_5011 |
| ∫ | Integralzeichen über die Zeilenhöhe, obere/untere Grenze klein rechts oben/unten, dann Integrand **in Klammern** und `dx` | IMG_5009, IMG_0480 |
| logBASE leer | `log`, Cursor als kleiner Block in der Basis, `(⬚)` | IMG_5012 |
| Summe, Produkt | Lehrbuchform. aus den Handbuch-Bildern 20-092/20-093 abgelesen | – |

## 1.4 Cursor (HB S. 2)

| Art | Aussehen | Wann |
|---|---|---|
| Normal (Überschreiben) | Gefüllter Block, blinkt. Groß 10 × 14, in kleiner Umgebung 8 × 10. | Standard |
| Einfügen | Unterstrich über die volle Zeichenbreite am unteren Zellrand, blinkt; zeigt die Stelle **vor** dem Zeichen rechts davon | Nach 2nd + delete (IMG_4998) |
| Grenze erreicht | Schachbrettmuster | Eingabegrenze/Verschachtelungsgrenze |
| Platzhalter | Leeres Kästchen wie 1.3 | Leeres MathPrint-Element |
| MathPrint-Cursor | Am Ende eines nicht leeren Feldes: gefüllter Block mit hell ausgespartem Pfeil ▶ (zeigt: ▶ verlässt das Element). Leeres aktives Feld: voller Block. | IMG_0483, IMG_0486 |

Blinkrhythmus: am Gerät gemessen: 1,038 s je Runde.

Nach `enter` ist **kein Cursor** sichtbar, bis wieder eine Taste gedrückt wird. Nur bei leerem Speicher (nach Reset) blinkt der Cursor auf der leeren Zeile (Hinweis Philipp 11.12., IMG_0468).

## 1.5 Hauptbildschirm und Verlauf

- Eingabe linksbündig, Ergebnis **rechtsbündig**: in derselben Zeile, wenn Eingabe + mindestens 1 Zeichen Abstand + Ergebnis in 16 Zeichen passen, sonst rechts in der nächsten Zeile. Belege: `1+1+1+1+1+1+1` + `7` gleiche Zeile, `1+1+1+1+1+1+1+1` + `8` nächste Zeile, `1/1000` + `0.001` gleiche Zeile, `1/9999` + `0.00010001` (16 Zeichen) nächste Zeile (HB S. 1, IMG_4985, IMG_5038, IMG_5043–5045).
- Mehrzeilige Elemente (Brüche) belegen so viele Pixelzeilen wie nötig; Zeilen haben keine feste Höhe.
- Ältere Einträge rollen nach oben aus dem Bild; ▲▼ in der Statuszeile zeigt, dass es mehr gibt.
- Mit ▲ wird ein früherer Eintrag **invertiert** markiert (schwarzer Kasten, helle Schrift), Eingaben links und Ergebnisse rechts einzeln (IMG_4986, IMG_4988, IMG_4989).
- Zu lange Eingaben scrollen seitlich. Am Zeilenrand erscheinen Pfeile ◀ bzw. ▶ in eigener Spalte (IMG_4989–4993).
- Ergebnisse mit Exponent: Mantisse groß, `E` klein, Exponent groß (IMG_4986).
- Hochzahlen vergrößern die Zeilenhöhe nach oben (IMG_4998).
- Lange Eingaben scrollen seitlich, ◀ am linken Rand zeigt verdeckten Anfang (reine Zahlenreihe IMG_5036, Bruch IMG_4989, d/dx IMG_5008 mit ▶).
- Kein Zeilenumbruch: auch `1+1+…+1` (19 Zeichen) scrollt beim Tippen mit ◀ (IMG_5040). Im Verlauf erscheint ein zu langer Eintrag mit seinem Anfang und ▶ am rechten Rand (IMG_5041). (IMG_4999 zeigt in Zeile 2 eine neue Eingabe, keinen Umbruch.)

## 1.6 Menüs

| Art | Regel | Beleg |
|---|---|---|
| Generische Menüs | Große Schrift, 16 px Zeilen. Titel(-reiter) oben, aktiver Titel invertiert. Einträge „1:Text“ ohne Leerzeichen nach dem Doppelpunkt. Markierter Eintrag: Nummer invertiert mit 1 px Rand. | Fotos math/RESET |
| Mehrere Reiter (z. B. MATH NUM DMS R▶P) | Reiter nebeneinander in Zeile 1, wechseln mit ◀ ▶. | HB S. 6, Fotos |
| Mehr als 3 Einträge | Liste scrollt, ▲▼-Symbol in der Statuszeile. | Fotos |
| Mode-Menü | Seite 2 zeigt `DEC HEX BIN OCT` und `MATHPRINT CLASSIC`; Statuszeile zeigt sofort H/B/O (IMG_5013–5015). Kleine Schrift, Zeilen 13 px Abstand. Aktive Option invertiert (Kasten 1 px Rand, Zeilen −1 bis 10). Die Option unter dem Cursor blinkt zwischen **vollem schwarzem Block** (Text unsichtbar) und ihrem normalen Zustand (invertiert, wenn gewählt, sonst normal) (Philipp 11.12., IMG_5014/5015/5020). NORMAL breiter, weil N, M, W 7 px breit (Vorschub 9). 6 Zeilen passen nicht auf einmal: Seite 1 = Zeilen 1–4, Seite 2 = Zeilen 5–6 mit kleinem Pfeil ↑ am rechten Rand. Statuszeile zeigt sofort die gewählten Modi. | Fotos Mode, IMG_5017–5021 |
| Fehler | Zeile 1: `Error` invertiert, zentriert. Einzeilige Meldung in Zeile 3 (`Syntax`, `Domain`), zweizeilige in Zeile 2–3 (`Division` / `by 0`), jeweils zentriert, große Schrift. | IMG_5004–5006, HB S. 74–78 |

## 1.7 Startbildschirm nach Reset

Erscheint **nur nach einem Reset** (`2nd 0` → Yes), nicht beim Öffnen der App. Beim Öffnen erscheint der Zustand, in dem die App verlassen wurde (wie Ein-/Ausschalten am Gerät). Beim allerersten Start gilt der Werkszustand: leerer Hauptbildschirm.

Wie Gerät (IMG_4995): vier zentrierte Zeilen in großer Schrift. Inhalt **neutral** (Entscheidung 11.12.2026, Wortlaut bestätigt):

```
MEMORY CLEARED
   RECHNER v2
   v2.0.0
 (C)2026 P.B.
```


## Vermessung Dez. 2026 (IMG_5059–5075)
- Messwerkzeug `app/tools/extract.py` (Foto → 192×64-Raster, Diff-Bild), `app/tools/glyphaudit.py` (Glyphen-Mehrheitsvergleich).
- Geräte-Raster liegen als Golden-Dateien in `app/test/ref/`, geprüft durch `app/test/geraet.test.ts`.
- Übernommen vom Gerät: √-Form (IMG_5062), Platzhalter groß 10×14 (IMG_5063/5064), MathPrint-Cursor mit Pfeil (IMG_5061), Integral-Vorlage mit 2 px ∫ (IMG_5064), Summenzeichen mit 1-px-Balken (IMG_5063), fette Hex-Ziffern A–F (IMG_5060), Glyphen : f θ ° ▶ ↔ ′ ″ ʳ ᵍ, klein = 3 2.
- Restabweichungen (Pixel): 5059 40, 5060 140, 5061 1, 5062 4, 5063 117, 5064 60, 5065 131, 5066 245, 5067 125, 5068 70, 5069 59, 5070 46, 5071 70, 5072 63, 5073 50, 5074 64, 5075 156 — überwiegend Ränder der Markierungsbalken in Menüs und Fotounschärfe.

- Anzeige nutzt die volle verfügbare Breite (krummer Maßstab erlaubt, Pixelkanten auf ganzen Gerätepixeln; Spalt zwischen LCD-Pixeln erst ab Maßstab 6).
- Displayrahmen: Das LCD liegt unter dem Glas (nicht laminiert). Nachgebildet als weicher Schattenabsatz innen am Rand des Displays (oben am stärksten), Glasfläche mit leichtem Verlauf und weichem Schatten; kleine Eckenrundung.
- Displayrahmen (endgültig, Entwurf C): kein schwarzer Rahmen. Das Display liegt mit runden Ecken direkt im Gehäuse und hat nur einen schwachen, weichen Schatten nach innen (oben etwas stärker), keinen Schatten nach außen.

## 1.9 Abgleich mit den Handbuch-Bildern (11.12.2026)
- Ergebnis rechtsbündig: letzte Pixelspalte in Spalte 190 (1 Spalte Rand). Endet das Ergebnis mit einer Wurzel, endet der Überstrich in Spalte 188 (HB 07-027, 07-029).
- Ergebnis steht an der **Unterkante** der Zeile, nicht auf der Grundlinie der Eingabe (HB 09-036, 15-062).
- Gleiche Zeile nur bei mindestens zwei Zeichen Abstand: 4 + 11 Zeichen (`rand`) steht in der nächsten Zeile (HB 44-209); ersetzt die Regel „ein Zeichen“ aus 1.5.
- Wurzel groß: Haken beginnt 1 Spalte links vom bisherigen Maß und 6 Zeilen über der Grundlinie; Breite = 9 + Inhalt + 3 (HB 07-028, 09-036).
- Zeichenformen übernommen: 0, !, Komma, Punkt, %, (, Y, d, y, z, π, Negationszeichen (1 Zeile höher), →, kursives x.
- `nCr`, `nPr` mit je einem Leerzeichen davor und danach (HB 44-205).

## 1.10 Mittlere Schrift (Untermenüs der Umrechnungen)
- 10 Zeilen hoch, Breite je Zeichen, 2 Spalten Abstand, Leerzeichen 4 Spalten. Tabelle `app/src/font/medium.json`.
- Quelle: Handbuch-Bilder 71-341, 71-343, 71-345 (pixelgenau). Aus den Gerätefotos IMG_5128–5131 abgelesen: f, M, ², U, z, Bindestrich. Nachgebildet, weil im Foto zu klein: b, H.
- Aufbau: Titel ab Spalte 1, Zeilen 1–10, invertiert bis 1 Spalte nach dem Text. Einträge alle 12 Zeilen ab Zeile 13, linke Spalte ab x = 9, rechte ab x = 119. Markierung von 9 Spalten links des Textes bis 1 Spalte danach. `K▶°C` steht um die Breite des Gradzeichens eingerückt.
- Weitere Zeichenformen der großen Schrift aus den Handbuch-Bildern übernommen: k, /, W, J, g.

## 1.11 Symbole der Konstanten
- Große Schrift, bis auf sieben Sonderformen: kleines c, g, h (pixelgenau aus HB-Bild 68-337), kleine 0 (Form der kleinen Schrift, unten in der Zelle), ε, μ und schmales C (aus IMG_5132 und IMG_5115 ausgelesen mit `tools/font/read_symbols.py`).
- Hochgestellte ² der großen Schrift aus HB-Bild 68-338 übernommen; ³ danach nachgebildet (IMG_5124 zu klein für Pixelprüfung).
- HB-Bilder 68-337 (NAMES) und 68-338 (UNITS) stimmen pixelgenau.

## 1.12 Abgleich Brüche, Hochzahlen, kleine Schrift (11.12.2026, HB-Bilder 15-059 … 18-084)
- **Zeilenaufbau:** Die Eingabe steht oben in der Zeile. Das Ergebnis steht mit seiner Unterkante auf der Unterkante der Eingabe; ist es höher als die Eingabe (Bruch neben einzeiliger Eingabe), beginnt es oben und ragt nach unten über. Ersetzt die Regel aus 1.9. Bestätigt durch IMG_5065 (Abweichung von 128 auf 10 Pixel gesunken).
- **Bruchstrich groß:** 8 Zeilen über der Grundlinie (auf Höhe der oberen Zeile des Pluszeichens), nicht 7. Länge = tatsächliche Zeichenbreite + 2 je Seite (bei schmalem letzten Zeichen kürzer).
- **Ergebnis endet mit Bruch oder Wurzel:** rechts 2 Spalten mehr frei.
- **Kleine Schrift:** Punkt 2 breit, Vorschub 4. Negationszeichen 4 breit, in Zeilen 2–3. n und s mit 8 Zeilen Höhe.
- **Wurzelexponent:** Unterkante 12 Zeilen über der Grundlinie, Wurzel beginnt 6 Spalten nach dem Exponenten.
- **Gemischte Zahl in längerem Ausdruck:** bekommt bei enter hohe Klammern (23 Zeilen, 12 Spalten breit), HB S. 15.
- **Zeichen EE:** kleines ᴇ, 8 breit, Vorschub 12; getrennt von der Hex-Ziffer E.
- `2nd ◀▶≈` schreibt `▶f↔d`.

## 1.13 Abgleich komplexe Zahlen (HB-Bilder 73-347 … 73-353)
- Betragsstriche: je eine Zeichenstelle breit, Strich 2 px, so hoch wie der Inhalt (ersetzt das schmale Maß aus den Fotos).
- Kleines π: 10 breit, Vorschub 12, 8 Zeilen. Zeichen ∠, j und kursives i aus den Bildern übernommen.
- Im Ergebnis und in `▶a+bi` steht i kursiv.

## 1.14 Klammern und Zeichen im Modus CLASSIC (HB-Bilder 16-067, 44-207; IMG_5175, IMG_5177)

- Es gibt zwei Klammerformen. Die **Schriftklammer** ist oben und unten gleich; sie steht in Menüs, Meldungen, im Startbildschirm und in allen Zeilen des Modus CLASSIC (Bilder 16-067, 44-207).
- In Ausdruckszeilen des MathPrint-Modus zeichnet das Gerät Klammern als eigene Form, deren unterer Haken eine Spalte weiter rechts sitzt (Handbuch-Bilder und IMG_5175, IMG_5177). Das ist kein Fehler der App.
- Neue Zeichen der großen Schrift aus den Handbuch-Bildern: dicker Bruchstrich `⁄`, `␣`, `^`, kleines `ˣ`, Wurzelzeichen ohne Überstrich.
- Startbildschirm: drei Zeilen große Schrift, die vierte Zeile in kleiner Schrift (IMG_5176).

## 1.15 Dateneditor – Maße aus den Handbuch-Bildern 49-223 … 51-241 (Schritt 6a programmiert 13.12.; Bilder 49-223 und 50-236 pixelgenau)

- Drei Spalten mit Anfang x = 0, 65, 130 (Markierung ab Spaltenanfang, Text und Striche ab Anfang + 1); senkrechte Trennlinien in Spalte 63 und 128 von Zeile 0 bis 49; waagrechte Linie in Zeile 50 über die ganze Breite.
- Zellen in **kleiner Schrift** (8 × 10), Text ab x = Spaltenanfang + 1; vier Zellen sichtbar, Oberkanten in Zeile 1, 13, 25, 37 (Raster 12).
- Markierte Zelle: invertierter Balken, bei einer Zelle mit Wert 61 px breit (Bild 49-228), bei der leeren Endzelle 56 px breit (Bild 49-223), Zeilen −1 bis +10 der Zelle; leere Endzelle zeigt sieben Striche `-------`.
- Bearbeitungszeile: kleine Schrift, Oberkante Zeile 53, Text `L1(5)=`: L bei x = 1, die weiteren Zeichen im 7er-Raster ab x = 9, Klammern kräftiger als in der kleinen Schrift; bei markierter Zelle mit Wert ist der Zellname invertiert (Bild 49-228). Formelzustand: Schloss-Zeichen vor `L2=` (Bild 49-225).
- Brüche stehen in Zellen einzeilig mit dickem Strich (`1⁄2`), π und Wurzeln bleiben exakt (Bild 50-231).
- Spaltenköpfe L1 L2 L3 liegen in der Statuszeile über den Spalten, alle drei als dunkles Feld mit heller Schrift (IMG_5189–5192).
- Menüs `data` im Editor: CLR · FORMULA · OPS in großer Schrift (Bilder 49-224, 50-234, 50-235); Assistenten SEQUENCE FILL und SUM LIST in kleiner Schrift mit invertiertem Titel und Schaltfläche rechts unten (Bilder 49-229 … 50-233).

