# 05 Testkatalog

Jeder Fall ist eine Tastenfolge ab Werkseinstellung (nach Reset) mit Sollergebnis. Automatische Tests drücken die Tasten im Rechnerkern und vergleichen die Ausgabe (Text und, wo angegeben, Pixelbild).

Schreibweise: Tasten in eckigen Klammern, `2nd` als `[2nd]`, Brucheingabe `[n/d]`, Zähler/Nenner-Wechsel `[▼]`, Verlassen `[▶]`.

## 5.1 Grundrechnen und Brüche

| ID | Tastenfolge | Soll | HB |
|---|---|---|---|
| G01 | [n/d]1[▼]2[▶][+][n/d]1[▼]3[▶][enter] | 5/6 | Foto IMG_4985 |
| G02 | [2nd][x²]8[enter] | 2√2 | Foto IMG_4985 |
| G03 | [n/d]3[▼]4[▶][+]1[2nd][7]7[▼]12[enter] | 7/3 | S. 15 |
| G04 | 9[n/d]2[▶][math]1[enter] | 4 1/2 | S. 15 |
| G05 | [n/d]1.2[+]1.3[▼]4[enter] | 0.625 | S. 15 |
| G06 | 2[2nd][÷][×]150[enter] | 3 | S. 16 |
| G07 | 3[2nd][÷][×]5000[+]2.3[2nd][÷][×]7300[enter] | 317.9 | S. 16 |
| G08 | (G07) [×]280[enter] | 89012 | S. 17 |
| G09 | 2[x□]3[x□]2[enter] | 512 | S. 8 |
| G10 | 3[x²][x²][enter] | 81 | S. 8 |
| G11 | [(][(−)]3[)][x²][enter] / [(−)]3[x²][enter] | 9 / −9 | S. 10 |
| G12 | 10[x□][(−)]2[enter] | 1/100 | S. 18 |
| G13 | 6[2nd][x□]64[enter] | 2 | S. 18 |

## 5.2 Pi, Umwandeln

| ID | Tastenfolge | Soll | HB |
|---|---|---|---|
| P01 | [π]12[x²][enter] | 144π | S. 19 |
| P02 | (P01) [◀▶≈] | 452.3893421 | S. 19 |
| P03 | [2nd][x²]8[enter][◀▶≈] | 2.828427125 | S. 7 |

## 5.3 MATH / NUM / DMS / R▶P

| ID | Ausdruck | Soll | HB |
|---|---|---|---|
| M01 | lcm(6,9) | 18 | S. 20 |
| M02 | gcd(18,33) | 3 | S. 20 |
| M03 | 253▶Pfactor | 11∗23 | S. 20 |
| M04 | Σ(x=1..4) 2x | 20 | S. 20 |
| M05 | Π(x=1..5) 1/x | 1/120 | S. 20 |
| N01 | abs(−√5) | √5 | S. 21 |
| N02 | round(1.245,1) | 1.2 | S. 21 |
| N03 | 4.9→x; iPart(x); fPart(x) | 4; 0.9 | S. 21 |
| N04 | int(−5.6) | −6 | S. 22 |
| N05 | min(4,−5); max(.6,.7) | −5; 0.7 | S. 22 |
| N06 | mod(17,12) | 5 | S. 22 |
| D01 | 1.5▶DMS | 1°30′0″ | S. 23 |
| D02 | 12°31′45″+26°54′38″ ▶DMS | 39°26′23″ | S. 23 |
| R01 | P▶Rx(5,30); P▶Ry(5,30) | 5√3/2; 5/2 | S. 24–25 |
| R02 | R▶Pr(3,4); R▶Pθ(3,4) | 5; 53.13010235 | S. 25 |

## 5.4 Trigonometrie, Log

| ID | Modus | Ausdruck | Soll | HB |
|---|---|---|---|---|
| T01 | DEG | sin(30) | 1/2 | S. 24 |
| T02 | DEG | tan(45); tan⁻¹(1); 5cos(60) | 1; 45; 5/2 | S. 25 |
| T03 | RAD | tan(π/4); tan⁻¹(1); 5cos(π/4) | 1; π/4; 5√2/2 | S. 26 |
| T04 | DEG | tan⁻¹(7/3) | 66.80140949 | S. 27 |
| T05 | DEG | tan(90) | Fehler Domain | S. 75 |
| L01 | | log(1); ln(5)∗2 | 0; 3.218875825 | S. 28 |
| L02 | | 10^2; e^.5 | 100; 1.648721271 | S. 28 |
| L03 | | log₇(8) | 1.068621561 | IMG_5010 |
| T06 | DEG | sin(15); cos(15); tan(15) | (√6−√2)/4; (√6+√2)/4; 2−√3 | IMG_5035 |

## 5.4a Anzeigeformat (Fotos IMG_5024–5033)

| ID | Eingabe | Soll |
|---|---|---|
| Z01 | 1234567890 | 1234567890 |
| Z02 | 12345678901 | 1.23456789E10 |
| Z03 | 0.0001234 ; 0.00001234 | 0.0001234 ; 0.00001234 |
| Z04 | 0.000000001234 ; 0.0000000001234 | 0.000000001 ; 1.234E−10 |
| Z05 | 1÷1234567 | 0.00000081 |
| Z06 | √1000001 ; √10000012 ; √100000001 | 1000.0005 ; 3162.279558 ; 10000.00005 |
| Z07 | ⁸√48394333583 | 21.65705075 |
| Z08 | 1÷1000 ; 1÷9999 ; 1÷10000 | 0.001 ; 0.00010001 ; 0.0001 |
| Z09 | √1003 ; √10007 | 31.67017524 ; 100.0349939 |
| Z11 | 1÷999 ; 1÷3 ; Vorlage 1/3 | 0.001001001 ; 0.333333333 ; 1/3 |
| Z12 | √999 ; √1000 ; √998 | 3√111 ; 10√10 ; √998 |
| Z13 | Vorlage 1/999 ; 1/1000 ; 1/1001 | 1/999 ; 1/1000 ; 0.000999001 |
| Z15 | 9.9∗8.25−93∗⁴ᵉ√32 ; 34992log₉.₅(8.4) ; 8! ; ⁵⁵⁵⁵⁵⁵√55555 | −46.23702718 ; 33079.2676 ; 40320 ; 1.000019665 (IMG_0478–0482) |
| Z14 | π÷2 ; √8÷2 | π/2 ; √2 |
| Z10 | 1+1+1+1+1+1+1+1+1+1 | 10 (Eingabe mit ▶ gekürzt, IMG_5041) |

## 5.5 Analysis

| ID | Ausdruck | Soll | HB |
|---|---|---|---|
| A01 | d/dx(x²+5x) an x=−1 | 3 | S. 29 |
| A02 | d/dx(x²−4x) an x=2 | 0 | S. 30 |
| A03 | RAD ∫₀^π sin(x)dx | 2 | S. 30 |
| A04 | ∫₀³ x^5 dx | 121.5 | S. 30 |
| A05 | ∫₋₂⁰ (−x²+4)dx; ∫₀² (−x²+4)dx | 16/3 beide (5.333333333) | S. 31 |

## 5.6 Statistik und Wahrscheinlichkeit

| ID | Fall | Soll | HB |
|---|---|---|---|
| S01 | L1={45,55,55,55}, 1-Var | x̄=52.5 | S. 36 |
| S02 | L1={12,13,10,11}, L2={1,.5,1,.5}, 1-Var mit Häufigkeit | x̄=11.33333333, n=3, Σx=34 | S. 38–39 |
| S03 | wie S02, letzte Note 15 | x̄=12 | S. 39 |
| S04 | L1={1..5}, L2={5,8,11,14,17}, LinReg | a=3, b=2, r=1 | S. 40 |
| S05 | Bremstest L1={33,49,65,79}, L2={5.3,14.45,20.21,38.45}, 2-Var | a=0.67732519, b=−18.66637321, y′(55)=18.58651224 | S. 39–40 |
| W01 | 4! ; 52 nCr 5 ; 8 nPr 3 ; 25 nCr 3 | 24 ; 2598960 ; 336 ; 2300 | S. 44–45 |

## 5.7 Matrizen, Vektoren, Löser

| ID | Fall | Soll | HB |
|---|---|---|---|
| X01 | [A]=[[1,2],[3,4]]: det | −2 | S. 55 |
| X02 | [A]ᵀ ; [A]⁻¹ ; rref([A]) | [[1,3],[2,4]] ; [[−2,1],[3/2,−1/2]] ; [[1,0],[0,1]] | S. 56 |
| V01 | u=[1/2,8], v=[2,3]: u+v ; DotP ; norm(v) | [5/2,11] ; 25 ; √13 | S. 57–59 |
| Q01 | x²−2x+2=0 | x1=1+i, x2=1−i | S. 61 |
| Y01 | 1/3x+2/3y=37/90, 2/5x−1/5y=28/75 | x=149/150, y=3/25 | S. 62 |
| Y02 | 5x−2y+3z=−9, 4x+3y+5z=4, 2x+4y−2z=14 | x=0, y=3, z=−1 | S. 63 |

## 5.8 Speicher, Operationen, Tabelle

| ID | Fall | Soll | HB |
|---|---|---|---|
| K01 | 350∗560→x; 340∗610→y; ENG; 150∗x; 210∗x | 29.4E6 ; 41.16E6 | S. 12–13 |
| K02 | 150∗y; 210∗y (ENG) | 31.11E6 ; 43.554E6 | S. 13 |
| O01 | set op ∗2+3; 4 op; op; op | 11; 25; 53 | S. 46 |
| O02 | set op +35; 0 op ×8 | 280 nach 8 Schritten | S. 47 |
| F01 | f(x)=3600−450x; f(8) | 0 | S. 53 |
| F02 | f(x)=−2x+5, g(x)=x−4, Tabelle | Schnittpunkt (3,−1) | S. 54 |

## 5.9 Zahlensysteme, Komplex, Umrechnung

| ID | Fall | Soll | HB |
|---|---|---|---|
| B01 | DEC: 127▶Hex | 7Fh | S. 65 |
| B02 | BIN: 1111 and 1010 ; 1111 or 1010 | 1010 ; 1111 | S. 66 |
| C01 | RAD, a+bi: 5∠(π/2) | 5i | S. 73 |
| C02 | angle(3+4i) ; abs(3+4i) | 0.927295218 ; 5 | S. 73 |
| C03 | conj(5−6i) ; real(5−6i) | 5+6i ; 5 | S. 73 |
| U01 | (−22)°F▶°C | −30 | S. 71 |

## 5.10 Pixel-Sollbilder (Display)

Für jedes Foto mit eindeutig lesbarem Display wird ein 192 × 64-Sollbild erstellt (Pixel für Pixel abgezählt). Der Test rendert dieselbe Situation und vergleicht pixelgenau.

| ID | Foto | Situation |
|---|---|---|
| D-01 | IMG_4985 | Verlauf: 1/2+1/3 = 5/6, √8 = 2√2 |
| D-02 | IMG_4986 | Markierter Verlaufseintrag e^45, Ergebnis mit E19 |
| D-03 | IMG_4987 | √(10/10) = 1, markiertes Ergebnis |
| D-04 | IMG_4988 | Lange Eingaben mit ∗ und sin( |
| D-05 | IMG_4989–4993 | Seitliches Scrollen mit ◀ ▶, 2ND-Anzeige |
| D-06 | IMG_4995 | Startbildschirm-Aufbau (Inhalt neutral) |
| D-07 | IMG_4998 | Einfüge-Cursor, Hochzahl über ans |
| D-08 | IMG_5005 | Fehlerbildschirm Syntax |
| D-09 | IMG_5010 | logBASE mit Ergebnis |
| D-10 | IMG_5017–5021 | Mode-Menü Seite 1/2, Statuszeile FIX/O/SCI/ENG/GRAD |
| D-11 | IMG_5022, 5023 | Vorlagen 1/ans und gemischte Zahl |
| D-12 | IMG_5004–5006 | Fehler Division by 0, Domain |
| D-13 | IMG_5007–5012 | x-te Wurzel, d/dx, ∫, logBASE leer, Mehrfachtasten-Symbol |
| D-14 | IMG_5024–5036 | Anzeigeformate, sin(15) exakt, seitliches Scrollen |
| D-15 | IMG_5038–5045 | Ergebnis gleiche/nächste Zeile, Scrollen mit ◀/▶ |
| D-16 … | ältere Referenzfotos | Bruch leer, Hochzahl, sin⁻¹, Mode-Menü, RESET, math-Menü |

**[offen: Sollergebnisse in 5.1–5.9, die im HB nur als Bild stehen, am Gerät gegenprüfen – Liste folgt in Phase 3]**

## D-Golden: Pixelvergleich mit Geräte-Fotos
- `app/test/geraet.test.ts`: 17 Fälle IMG_5059–5075, Raster aus `app/test/ref/`, Grenze = gemessene Abweichung + 15 Pixel.

## HB-Golden: Pixelvergleich mit Handbuch-Bildern
- `app/test/hb.test.ts`: je Fall Bildschlüssel, Tastenfolge, erlaubte Abweichung. Stand 13.12.: 82 Fälle, 81 davon mit 0 Pixeln Abweichung.
- Werkzeuge: `tools/hbview.py` (App, Handbuch, Unterschied nebeneinander), `tools/hbfont.py` (Zeichenformen aus den Bildern mit den Schrifttabellen vergleichen und übernehmen).
- 44-207 seit 13.12. pixelgenau (Schriftklammer von der MathPrint-Klammer getrennt). Dazu 8 Bilder zum Modus CLASSIC, alle pixelgenau; Stand 13.12. abends: 109 Vergleiche, alle ohne Abweichung (dazu 19 Bilder des Listen-Bildschirms).

### Behoben 11.12.2026: Operator auf leerer Zeile
- x², x^, !, +, −, ×, ÷, % und die Kehrwert-Vorlage setzen `ans` davor, auch wenn der Verlauf leer ist (ans = 0). Test in `tasten.test.ts`.
