# 04 Tastatur

Beleg: IMG_4995 (Gesamtansicht von oben), IMG_4996/4997 (Nahaufnahmen), ältere Fotos in `Referenzfotos/`.

## 4.1 Raster

5 Spalten, 9 Reihen. Navigationsfeld belegt Reihe 1–2, Spalte 4–5. Zweitbelegung steht **über** der Taste.

| Reihe | Sp. 1 | Sp. 2 | Sp. 3 | Sp. 4 | Sp. 5 |
|---|---|---|---|---|---|
| 1 | **2nd** | mode · *quit* | delete · *insert* | Navigationsfeld ▲▼◀▶ | |
| 2 | ln log · *d/dx□* | math · *matrix* | data · *stat-reg/distr* | (Navigationsfeld) | |
| 3 | e□ 10□ · *∫□□ dx* | EE · *vector* | ! nCr nPr · *random* | table · *expr-eval* | clear |
| 4 | π e i · *complex* | sin sin⁻¹ · *num-solv* | cos cos⁻¹ · *poly-solv* | tan tan⁻¹ · *sys-solv* | ÷ · *%* |
| 5 | x□ · *□√* | □/□ · *1/□* | ( · *constants* | ) · *op* | × · *set op* |
| 6 | x² · *√* | 7 · *□□/□* | 8 · *convert* | 9 · *base n* | − · *◀◐* |
| 7 | x yzt abcd · *clear var* | 4 · *D* | 5 · *E* | 6 · *F* | + · *◐▶* |
| 8 | sto→ · *recall* | 1 · *A* | 2 · *B* | 3 · *C* | ◀▶≈ · *f◀▶d* |
| 9 | on · *off* | 0 · *reset* | . · *,* | (−) · *answer* | enter |

*Kursiv* = Zweitbelegung. `2nd □/□` = Kehrwert-Vorlage 1/□ (IMG_5022), `2nd 7` = gemischte Zahl (IMG_5023).

## 4.2 Farben (aus IMG_4995, Tageslicht; Feinabgleich in Phase 5)

Nach Vergleich Seite an Seite (IMG_0467–0476) neutraler gewählt, weil das iPhone die ersten Werte lila wiedergab: Gehäuse #252527, Funktionstasten #121213, Ziffern #8f9297, Operatoren #535e6b, Navigationsfeld #56616c, 2nd #a9c6ef, LCD #aab39b. Die Tabelle unten bleibt als Messung aus dem Foto.

| Element | Farbe ca. |
|---|---|
| Gehäuse | dunkles Braun-Anthrazit #2e252a, Rand heller grau |
| Funktionstasten (Reihe 1–5 Sp. 1–4, Sp. 1 bis Reihe 9) | fast schwarz #1a151b, Schrift weiß |
| Zifferntasten 0–9, `.`, `(−)` | mittelgrau #817e8f, Schrift weiß |
| Operatortasten ÷ × − + ◀▶≈ enter, clear | schiefer-blaugrau #434959 bzw. etwas heller; `clear` schwarz |
| 2nd | hellblau #adbfe9, Schrift schwarz |
| Navigationsfeld | grau-violett #756f7d, Pfeile als kleine Dreiecke |
| Zweitbelegung (Schrift über Taste) | hellblau wie 2nd-Taste |
| Buchstaben A–F | hellblau |

Hinweis: `clear` ist im Foto schwarz (Reihe 3), ÷ × − + ◀▶≈ enter sind blaugrau.

## 4.3 Maße (relativ, Spaltenabstand = 100)

| Maß | Wert |
|---|---|
| Spaltenabstand | 100 |
| Tastenbreite | 75 |
| Höhe Funktions-/Operatortaste | 54 |
| Höhe Zifferntaste | 64 |
| Reihenabstand Reihe 1–5 | 80 |
| Reihenabstand Reihe 5–9 | 91 |
| Navigationsfeld | 158 × 116 |
| Ecken | leicht gerundet, Radius ca. 8 |
| Beschriftung über der Taste | Höhe ca. 15, mittig |

Die Werte werden in Phase 5 mit entzerrtem Foto auf ±1 % genau vermessen.

## 4.4 Display-Rahmen

- Seitenverhältnis von LCD-Fenster zu Tastenfeld nach IMG_4995.
- Das LCD wird auf die volle Breite skaliert, die eine ganzzahlige Pixelgröße zulässt; Restfläche ist Gehäuse.

## 4.5 Bedienung am iPhone

| Regel | Begründung |
|---|---|
| Nur Hochformat; im Querformat bleibt das Hochformat-Layout (gedreht wird nicht) | Entscheidung 11.12.2026 |
| Gesamtes Gerät füllt die Bildschirmhöhe ohne Scrollen, Seitenverhältnis bleibt erhalten | Originaltreue |
| Auslösen beim Berühren (touchstart), nicht beim Loslassen; kein Doppeltipp-Zoom, kein Textmarkieren | Schnelles Tippen |
| Gedrückte Taste wird kurz dunkler und 1 px versetzt | Feedback ohne Vibration |
| Navigationsfeld: vier Druckzonen (Dreiecke), Mitte ohne Funktion | Gerät |
| Sichere Bereiche (Notch, Home-Balken) werden freigehalten | iOS |

## Tastatur vom Gerätefoto abgenommen (Dez. 2026, IMG_4995) – ersetzt alle früheren Schrift-/Rasterangaben
- Keine Schriftarten mehr: alle Tastenbeschriftungen und blauen Zweitbeschriftungen sind als Vektorumrisse direkt aus dem entzerrten Foto IMG_4995 nachgezeichnet (`app/tools/keypad/rect.py`, `trace.py` → `app/src/keypad/traced.ts`).
- Tastenlage in Fotopixeln: Spaltenmitten 962/1237/1512/1787/2062; Reihenmitten Außen- und Funktionstasten 1635, 1858, 2081, 2304, 2526, 2747, 2974, 3198, 3422; Zifferntasten eigene Reihen 2756, 3003, 3250, 3497 (größerer Abstand, deshalb sitzt 0 tiefer als on und enter).
- Tastengrößen (nachgemessen): Funktion 214×162, Ziffer 204×174, Operator 207×153, 2nd 207×153; Navigationsfeld 438×336.
- Schwarze Tasten sitzen 5 px höher als der gemessene Schacht, in Spalte 1/5 zusätzlich 3 px nach außen (Deckfläche statt Schatten).
- Nachzeichnen: Foto in einem Schritt entzerrt (2-fach), entrauscht, entfaltet (Richardson–Lucy), Schwelle 55 %; Glanzlichter an Tastenkanten werden verworfen.
- Grenze: Schärfe der Umrisse = Schärfe des Fotos (≈214 px je Taste). Für gestochen scharfe Umrisse Nahaufnahmen verwenden.
- Neu erzeugen: Foto nach /tmp/ref/4995.jpg, dann `python3 rect.py && python3 trace.py` (braucht opencv, potracer).

## Beschriftungen aus Nahaufnahmen (IMG_5078–5081, Dez. 2026)
- Quelle der Umrisse sind jetzt vier iPhone-Nahaufnahmen (ca. 560 px je Taste statt 214); IMG_4995 liefert nur noch das Tastenraster und die Lage der blauen Beschriftungen.
- Ablauf: `reg.py` passt die Nahaufnahmen auf das entzerrte Bild ein (SIFT + Homographie, Abweichung ca. 1 px), `trace_hi.py` zeichnet nach.
- Tastenbeschriftung: Lage wird relativ zur Deckfläche der Taste gemessen (helle Tasten direkt, schwarze über ein Parallaxenmodell je Aufnahme) und auf die Rastertaste gesetzt. Je Taste wird die Aufnahme mit dem besten Kontrast genommen.
- Blaue Beschriftungen: Form aus der Nahaufnahme, Lage per Abgleich mit der Maske aus IMG_4995; farblose Glanzlichter werden über den Blau-Anteil verworfen.
- 2nd: glänzend schwarzer Druck, deshalb über den Blau-Anteil getrennt statt über Helligkeit.
- Die Sony-Aufnahme DSC07516 wird nicht verwendet (weicher, Farbsäume).

## Begradigung und Satzregeln (Dez. 2026)
- Die Tasten sitzen im Gerät leicht verdreht (gemessen z. B. math +0,9°, table +1,4°, −  −1,1°, sto −1,1°). Jede Beschriftung wird vor dem Nachzeichnen um ihren gemessenen Winkel zurückgedreht (`skew.py`, Schärfe der Zeilen-/Spaltenprofile; Mittel über die Aufnahmen; nur Werte bis ±1,8°). Kursive, Ziffern und Symbole ohne klare Waagerechte: Winkel der Tastenfläche (helle Tasten), sonst 0°.
- Schwarze Tasten: Die Tastenkante ist im Foto nicht verlässlich messbar, deshalb gelten Satzregeln (aus den Messungen gemittelt): waagerecht Rahmen mittig (sin/cos/tan: 11,6 px rechts der Mitte, weil ⁻¹ übersteht); senkrecht Grundlinie 25,2 px unter Tastenmitte (mode, delete, ln log, math, data, e□10□, EE, table, clear, x□, x², sto→, on), Unterkante 55,2 px unter Mitte (! nCr/nPr, sin, cos, tan), Rahmenmitte bei π (−1,8), Bruch (−1,5), ( und ) (beide −4,1), x yzt/abcd (−0,9).
- Schwarze Tasten werden 5 px über der gemessenen Schachtmitte gezeichnet.
- Je Beschriftung wird die Aufnahme genommen, in der sie am mittigsten liegt (schärfste Stelle); eine andere nur bei deutlich besserem Kontrast.

## Nachtrag: Schwellen und Begradigung (Dez. 2026)
- Schwelle Tastenbeschriftung: 66 % zwischen Tastenfläche und Weiß; blaue Beschriftung: 60 % zwischen örtlichem Untergrund (Ring um die Beschriftung) und Kern der Beschriftung – nicht mehr aus dem ganzen Ausschnitt, weil dunkle Tasten und Glanzkanten die Schwelle verschoben haben (Ursache der zu fetten/ausgefransten Bruch-, Integral- und Ableitungssymbole).
- Kontur wird vor dem Vektorisieren geglättet (Gauß 2,2 px bei 4 px je Modellpixel).
- Begradigung von Text nur, wenn zwei unabhängige Messungen (Profilschärfe und Grundlinie) auf 0,3° übereinstimmen; Symbole mit Waagerechter (−, ÷, Bruch, (−), +) nach Profil; sonst Winkel der Tastenfläche (helle Tasten) oder unverändert.
- Bekannte Grenze: Die blauen Beschriftungen oben links (quit, insert, d/dx, ∫, matrix, random …) liegen in IMG_5078 im Glanzbereich und sind dort etwas unruhiger als der Rest.
- „(“ wird als Spiegelbild von „)“ erzeugt (Staubkorn im Foto auf der „(“-Taste); beide dadurch gleich groß und gleich hoch. Auf schwarzen Tasten werden waagerechte Glanzkanten und alles, was bis an den Rand der Tastenfläche reicht, verworfen (hatte bei „)“ einen Strich und eine falsche Lage erzeugt).
- Tasten werden flach gezeichnet: kein Schatten unter der Taste, kein heller Rand, Navigationsfeld ohne Verlauf (Rückmeldung: wirkte wie schlecht fotografiert). Gedrückte Taste wird nur abgedunkelt.
- Der Ziffernblock ist an seinen vier Außenecken stärker verrundet: 7 oben links, 9 oben rechts, (−) unten rechts, 0 unten links (Radius 30 statt 14; übrige Tasten 17).
- Blaue Beschriftungen: entrauscht (Non-Local-Means), Schwelle 67 %; freistehende blasse Teile (i-Punkte) mit 42 % ergänzt; Glanzlichter werden je zusammenhängendem Teil über den mittleren Blau-Anteil verworfen. Beschriftungen werden begradigt, wenn Profil und Grundlinie übereinstimmen.
- Die obersten drei Beschriftungsreihen (quit/insert, d/dx□/matrix/stat-reg/distr, ∫/vector/random/expr-eval) kommen aus der Maske von IMG_4995: In IMG_5078 liegen sie im Lichtreflex (i-Punkte und Ränder gingen verloren).
- Rechentasten +, ◀▶≈, enter und 2nd liegen 6–8 px höher als das Raster (Deckfläche in den Nahaufnahmen gemessen); dadurch sitzt f◀▶d nicht mehr zu hoch.
- Tasten und Navigationsfeld haben einen weichen, kleinen Schatten (drop-shadow 0/13/9 Tastatureinheiten ≈ 3,5 px auf dem iPhone, 70 %) nur unter der Tastenfläche; Navigationsfeld mit leichtem Verlauf. Gedrückt: abgedunkelt, ohne Schatten.
- Schatten und Druck-Rückmeldung ohne CSS-Filter: Safari (iPhone) wendet CSS-Filter nicht auf einzelne SVG-Teile an, deshalb war der Schatten dort unsichtbar und gedrückte Tasten wurden nicht abgedunkelt. Jetzt: eigene Schattenebene (alle Tastenumrisse schwarz, 8 Einheiten nach unten, SVG-Weichzeichner 5, 55 % Deckkraft – nach Rückmeldung „zu stark“ abgeschwächt) und je Taste eine Überlagerung für den Druckzustand (helle/blaue Tasten dunkler, schwarze heller).
- Platzhalter-Kästchen (weiß und blau) werden als saubere Rechtecke mit gleichmäßiger Strichstärke gezeichnet (`regbox`); der Farbklecks in der Ecke des großen Integral-Kästchens ist ein Druckfehler am Gerät und wird nicht nachgebildet.
- 2nd: Umriss aus IMG_4995 (dort glänzt der Druck nicht), Lage aus der Nahaufnahme.
- Kursive blaue Beschriftungen (d/dx, ∫…dx): Haarstriche werden geschlossen, abgerissene Strichenden entfernt.
- Blaue Beschriftungen direkt unter einer Taste (z. B. die 1 von 1/□, %): Im 12-px-Streifen unter der Tastenunterkante zählt nur, was Bildpunkt für Bildpunkt deutlich blau ist – so wird die farblose Glanzkante der Taste abgetrennt, ohne die Spitze der Beschriftung flach abzuschneiden.
- Tastengrößen korrigiert: gezeichnet wird die gemessene Deckfläche + 2 (Funktion 204×148, Ziffer 203×172, Operator 201×149, 2nd 206×154). Vorher war der dunkle Schacht samt Schatten als Tastengröße angesetzt (schwarze Tasten 214×162) – dadurch ragten Unterlängen wie das g von stat-reg/distr in die Taste.
- i-Punkte von insert und quit: Vorlage ist der saubere i-Punkt von „distr“, gesetzt über dem Stamm im gleichen Abstand zur x-Höhe.
- Maske aus IMG_4995: Bei schwarzen Tasten wird nur noch die Deckfläche (plus 10 px Glanzstreifen darunter) gesperrt; dadurch bleibt die Unterlänge des g von stat-reg/distr vollständig.
- Kursive blaue Beschriftungen: Haarstriche (Kreuzung des x) werden aus dem Kern der Nahaufnahme ergänzt, damit das x eine durchgehende Kontur hat. Das blaue % kommt ebenfalls aus IMG_4995.
- Kursives x (d/dx, ∫dx): abgerissene Strichenden werden nicht mehr entfernt, sondern mit einem Strich an das Zeichen angeschlossen (Rückmeldung IMG_5101).

### Nachbesserung 11.12.2026 – r von „distr“, d von d/dx, x von ∫dx
- Kursive Gruppen (d/dx, ∫…dx): nach dem Verbinden der Strichenden wird jedes Zeichen einzeln geschlossen (Ellipse 2,9 px), damit Kerben an Strichkreuzungen verschwinden, ohne dass Nachbarzeichen verschmelzen.
- r von „distr“: Die Fahne endete als Klecks. Sie wird auf die Höhe der Stammoberkante begrenzt und auf gleichmäßige Strichdicke (5,5 px) gebracht. Die Nahaufnahme war hier wegen Lichtreflex schlechter als das Gesamtfoto.

### Zeichen übernommen (11.12.2026, Wunsch Philipp)
- r von „distr“ = r von „matrix“ (gleiche Grundlinie, linke Kante des alten r).
- Beide d von „d/dx“ = d aus „∫…dx“. Dort hängen d und x zusammen: an der dünnsten Stelle getrennt, Ansatz des x am Fuß abgeschnitten, Kerbe unten geschlossen.
- Umsetzung: Gruppen werden erst gesammelt, dann getauscht, dann vektorisiert (`trace_hi.py`, Abschnitt „Zeichen zwischen Gruppen übernehmen“).
- „dx“ beim Integral wird komplett neu gesetzt: d-Vorlage plus x von „d/dx“, im selben Abstand und auf derselben Höhe wie bei „d/dx“. Beide „dx“ sind damit identisch.
