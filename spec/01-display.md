# 01 Display

Belege: Fotos in `Referenzfotos/` und IMG_4985–4993, HB S. 1–2.

## 1.1 Aufbau

| Bereich | Spezifikation |
|---|---|
| Punktmatrix | **192 × 64 Pixel**, monochrom (Punkt an/aus). Entspricht 4 Zeilen à 16 Zeichen in großer Schrift (16 × 12 px Zelle, 4 × 16 px Zeile). HB S. 1 |
| Statuszeile | Über der Matrix, **keine Pixelmatrix**, sondern feste Segmentsymbole: `2ND`, `FIX`, `SCI`, `ENG`, `DEG`/`RAD`/`GRAD`, `L1 L2 L3`, `H B O`, Busy-Symbol, Verlauf-Pfeile ▲▼, Mehrfachtasten-Symbol. HB S. 2, IMG_4985, IMG_4993 |
| Lage der Statussymbole | `2ND` links, Winkelmodus mittig, ▲▼ rechts (IMG_4993). Die exakten Positionen der übrigen Symbole werden aus Fotos vermessen. **[offen: Foto mit SCI/FIX/HEX aktiv]** |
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
- Großes Minus: 10 × 2 auf Zeilen 6–7. Kleines Minus: 6 × 2 auf Zeilen 4–5.

## 1.3 MathPrint-Layout

Alle Maße in LCD-Pixeln. Jedes Element ist eine Box mit Breite, Höhe über und unter der Grundlinie.

| Element | Regel | Beleg |
|---|---|---|
| Bruch | Zähler und Nenner in kleiner Schrift, zentriert. 1 px Abstand, 1 px Bruchstrich, 1 px Abstand. Strich = breiteste Zeile + 2 px je Seite. Strich liegt auf Zeile 7 der großen Zeile. Rand außen 2 px links, 4 px rechts. | Fotos Bruch leer und gefüllt |
| Platzhalter | 10 × 10 aus 2 × 2-Blöcken an den Stellen 0, 4, 8, Mitte frei. Klein-Variante entsprechend. | Foto leerer Bruch |
| Hochzahl `^` | Kleine Schrift, Unterkante 4 px unter Oberkante der großen Ziffer (Anhebung 10). | Foto x²+2³ |
| Funktions-Hochzahl `⁻¹` | Oben bündig (Anhebung 4), `⁻` 4 px breit, Vorschub 4. | Foto sin⁻¹ |
| Wurzel | Haken + Überstrich über dem Radikanden; Höhe wächst mit Inhalt. | Foto √8, √(10/10) |
| x-te Wurzel | Kleiner Wurzelexponent links oben am Haken. **[offen: Pixelfoto]** | – |
| Verschachtelung | Höchstens 4 Ebenen (HB S. 1). Danach Cursor „Grenze erreicht“. | HB |
| Ganzzahl-Teil gemischte Zahl | Groß, davor; Bruch klein daneben. **[offen: Pixelfoto]** | – |
| Vorlagen nDeriv, ∫, logBASE, Summe, Produkt | Lehrbuchform. **[offen: Pixelfotos aller Vorlagen]** | – |

## 1.4 Cursor (HB S. 2)

| Art | Aussehen | Wann |
|---|---|---|
| Normal (Überschreiben) | Gefüllter Block, blinkt. Groß 10 × 14, in kleiner Umgebung 8 × 10. | Standard |
| Einfügen | Unterstrich. **[offen: Pixelfoto]** | Nach 2nd + delete |
| Grenze erreicht | Schachbrettmuster | Eingabegrenze/Verschachtelungsgrenze |
| Platzhalter | Leeres Kästchen wie 1.3 | Leeres MathPrint-Element |
| MathPrint-Cursor | Block blinkt im Element, kleiner Pfeil rechts. **[offen: Pixelfoto]** | Cursor in Bruch, Hochzahl usw. |

Blinkrhythmus: **[offen: am Gerät messen, vorläufig 0,5 s an / 0,5 s aus]**.

## 1.5 Hauptbildschirm und Verlauf

- Eingabe linksbündig, Ergebnis **rechtsbündig**: in derselben Zeile, wenn Platz ist, sonst rechts in der nächsten Zeile (HB S. 1, IMG_4985).
- Mehrzeilige Elemente (Brüche) belegen so viele Pixelzeilen wie nötig; Zeilen haben keine feste Höhe.
- Ältere Einträge rollen nach oben aus dem Bild; ▲▼ in der Statuszeile zeigt, dass es mehr gibt.
- Mit ▲ wird ein früherer Eintrag **invertiert** markiert (schwarzer Kasten, helle Schrift), Eingaben links und Ergebnisse rechts einzeln (IMG_4986, IMG_4988, IMG_4989).
- Zu lange Eingaben scrollen seitlich. Am Zeilenrand erscheinen Pfeile ◀ bzw. ▶ in eigener Spalte (IMG_4989–4993).
- Ergebnisse mit Exponent: Mantisse groß, `E` klein, Exponent groß (IMG_4986).

## 1.6 Menüs

| Art | Regel | Beleg |
|---|---|---|
| Generische Menüs | Große Schrift, 16 px Zeilen. Titel(-reiter) oben, aktiver Titel invertiert. Einträge „1:Text“ ohne Leerzeichen nach dem Doppelpunkt. Markierter Eintrag: Nummer invertiert mit 1 px Rand. | Fotos math/RESET |
| Mehrere Reiter (z. B. MATH NUM DMS R▶P) | Reiter nebeneinander in Zeile 1, wechseln mit ◀ ▶. | HB S. 6, Fotos |
| Mehr als 3 Einträge | Liste scrollt, ▲▼-Symbol in der Statuszeile. | Fotos |
| Mode-Menü | Kleine Schrift, Zeilen 13 px Abstand. Aktive Option invertiert (Kasten 1 px Rand, Zeilen −1 bis 10). Cursor-Option blinkt. NORMAL breiter, weil N, M, W 7 px breit (Vorschub 9). | Fotos Mode |
| Meldungen/Fehler | Großer Text, Fehlertexte wörtlich nach HB S. 74–78. **[offen: Pixelfoto eines Fehlerbildschirms]** | HB |

## 1.7 Startbildschirm nach Reset

Wie Gerät (IMG_4995): vier zentrierte Zeilen in großer Schrift. Inhalt **neutral** (Entscheidung 11.12.2026):

```
MEMORY CLEARED
   RECHNER v2
   v2.0.0
 (C)2026 P.B.
```

Zeilen 2–4 sind Platzhalter für Philipps Wunschtext. **[offen: Wortlaut bestätigen]**
