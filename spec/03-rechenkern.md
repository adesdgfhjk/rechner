# 03 Rechenkern

## 3.1 Zahlenmodell

| Typ | Beschreibung | Quelle |
|---|---|---|
| Dezimal | **13 signifikante Stellen** intern, Exponent −99 … +99. Anzeige im FLOAT-Modus bis 10 Stellen plus Vorzeichen und Komma. Rundung auf Anzeige erst bei der Ausgabe. | HB S. 3, 8 |
| Bruch | Ganzzahliger Zähler/Nenner, automatisch gekürzt, unecht ausgegeben. 1/1234567 erscheint dezimal (IMG_5029). **Taste ÷:** Ist das Ergebnis rein rational und nicht ganzzahlig, erscheint es dezimal: 1÷3 → 0.333333333, 1÷999 → 0.001001001 (IMG_5046–5047). π- und Wurzelformen bleiben exakt: π÷2 → π/2, √8÷2 → √2 (IMG_5053–5054). Die Bruchvorlage liefert Brüche: 1/3, 1/999, 1/1000 (IMG_5048, IMG_5052). Grenze des Bruchformats: Vorlage 1/1000 bleibt Bruch, 1/9999 und 1/10000 werden dezimal (IMG_5052, IMG_5055–5056); **Nenner ≤ 1000** (1/1001 dezimal, IMG_5058). √2÷2 → √2/2 (IMG_5057). Ganzzahlen ab 11 Stellen erscheinen dezimal (IMG_5025). | HB S. 14 |
| Wurzelterm | a·√b / c in einfachster Form, auch Summen aus zwei Gliedern wie (√6−√2)/4 (IMG_5035). Reihenfolge: rationaler Teil zuerst, dann Radikanden absteigend. √1000001, √10000012, √100000001 erscheinen dezimal (IMG_5030–5033). √1003 und √10007 ebenfalls dezimal (IMG_5039); √999 = 3√111, √1000 = 10√10, √998 = √998 exakt (IMG_5049–5051). Regel: exakt, wenn der **vereinfachte Radikand ≤ 999** ist. | HB S. 7, Fotos |
| π-Vielfaches | (a/b)·π | HB S. 19 |
| Komplex | Paar aus zwei Zahlen obiger Typen; Ausgabe a+bi oder r∠θ nach Modus | HB S. 71 |
| Matrix / Vektor | Bis 3 × 3 bzw. Dimension 3, Elemente reell | HB S. 54–57 |
| Liste | Bis 50 reelle Elemente | HB S. 47 |

Regeln:

- Sobald eine Dezimalzahl eingegeben oder berechnet wird, ist das Ergebnis dezimal. HB S. 14
- Konstanten für Berechnungen: π ≈ 3,14159265359, e ≈ 2,718281828459. HB S. 19, 28
- Überlauf (|x| ≥ 1E100) → Fehler „Overflow“.
- **Keine JavaScript-Gleitkommazahlen im Rechenkern.** Grundlage ist eine eigene Dezimalarithmetik auf Ganzzahlbasis (BigInt), Funktionen (sin, ln, …) mit Schutzstellen und Rundung auf 13 Stellen.

## 3.2 Anzeigeformate

| Modus | Regel |
|---|---|
| NORMAL FLOAT | Höchstens **10 Ziffernstellen einschließlich der führenden 0**, Endnullen entfallen. Positionsschreibweise für 1E−9 ≤ \|x\| < 1E10, sonst E-Schreibweise mit 10-stelliger Mantisse. Belege: 1234567890 · 12345678901 → 1.23456789E10 · 0.00001234 · 0.000000001234 → 0.000000001 · 1.234E−10 · 1/1234567 → 0.00000081 (IMG_5024–5029). Genaue Grenze zwischen 1E−10 und 1E−9 nicht belegt. |
| SCI | Eine Stelle vor dem Komma + E-Exponent. Gilt auch für ganze Zahlen (2ᴇ5) und Null (0ᴇ0); Brüche bleiben Brüche (HB-Bilder 12-053, 17-074, 17-076) |
| ENG | Mantisse 1–999, Exponent Vielfaches von 3 |
| FIX 0–9 | Feste Nachkommastellen, gerundet |
| Dezimalpunkt | Punkt `.`; führende Null bei 0,x beim Ergebnis (IMG_4987); die Eingabe „.5“ bleibt „.5“ |

## 3.3 Rangfolge (EOS, HB S. 8–9)

1. Klammern
2. Präfixfunktionen mit `)` (sin, log, …) und R▶P-Befehle
3. Postfixfunktionen (x², Winkelzeichen)
4. Potenzen `^` und x-te Wurzel (MathPrint: rechts nach links, 2^3^2 = 512; CLASSIC: links nach rechts = 64); x² und x⁻¹ immer links nach rechts (3²² = 81)
5. Negation (−)
6. Brüche
7. nPr, nCr
8. Multiplikation, implizite Multiplikation, Division, Winkel ∠
9. Addition, Subtraktion
10. and, nand
11. or, xor, xnor
12. Umwandlungen (▶n/d◀▶Un/d, f◀▶d, ▶DMS)
13. sto→
14. enter

Gleiche Ebene: links nach rechts. Endoperatoren (▶Bin, ▶DMS, ▶Pfactor, ▶r∠θ, ▶a+bi) nur auf dem Hauptbildschirm, sonst ignoriert.

## 3.4 Funktionsumfang

| Gruppe | Funktionen | Grenzen/Regeln |
|---|---|---|
| Grundrechenarten, %, x², x^□, √, x-te Wurzel, x⁻¹ | | √ negativer Werte nur in a+bi/r∠θ; x-te Wurzel negativ nur bei ungeradem ganzem x |
| Trigonometrie | sin cos tan und Umkehrungen, DEG/RAD/GRAD. Exakte Werte für Vielfache von 15° (sin 15° = (√6−√2)/4, IMG_5035), Umkehrfunktionen exakt für diese Werte | tan(90°) → Domain; asin/acos \|x\|>1 → Domain |
| Hyperbel | sinh cosh tanh und Umkehrungen | unabhängig vom Winkelmodus |
| Log/Exp | ln, log, logBASE, e^x, 10^x | Argument ≤ 0 → Domain |
| MATH | lcm gcd Pfactor sum prod nDeriv fnInt | nDeriv: symmetrischer Differenzenquotient, H = 1E−5; fnInt: Toleranz 1E−5 **[offen: Verfahren – Gauß-Kronrod]** |
| NUM | abs round iPart fPart int min max mod | |
| DMS | ° ′ ″ r g ▶DMS | |
| R▶P | P▶Rx P▶Ry R▶Pr R▶Pθ | |
| Wahrscheinlichkeit | n! (0–69), nCr, nPr, rand, randint | rand mit Startwert über sto→ |
| Statistik | 1-Var, 2-Var, 9 Regressionen, Ergebnisvariablen HB S. 35–36 | Häufigkeiten auch dezimal, Sx dann Error |
| Verteilungen | Normalpdf/cdf, invNormal, Binomialpdf/cdf, Poissonpdf/cdf | Grenzen HB S. 33–35, 78 |
| Matrizen | + − × Skalar, det, Transponierte, Inverse, ref, rref | |
| Vektoren | + − Skalar, DotP, CrossP, norm | |
| Löser | numerisch, Polynom Grad 2/3, LGS 2×2/3×3 | |
| Zahlensysteme | HEX BIN OCT DEC, and or xor xnor not 2's nand | Wortbreiten HEX mindestens 32 Bit ohne Vorzeichen: FFFFFFFFh = 4294967295 (Philipp 30.12.) ; Wortbreiten HEX 40, OCT 30, BIN 10 Bit nach HB-Bildern 66-325/66-326 |
| Komplex | ∠, angle, abs, ▶r∠θ, ▶a+bi, conj, real, imag | |
| Konstanten | 20 Werte wie HB S. 68–69 (c, g, h, NA, R, me, mp, mn, mμ, G, F, a0, re, k, e, u, atm, ε0, μ0, Cc) | Werte genau wie HB |
| Umrechnungen | 20 Paare (40 Richtungen) HB S. 69–70 | Faktoren aus HB-Tabellen bzw. Normwerten |

## 3.5 Prüfbarkeit

- Jede Funktion bekommt Unit-Tests mit Sollwerten aus HB und aus Gerätefotos.
- Zusätzlich Vergleich gegen eine hochgenaue Referenz (Python mpmath, 30 Stellen) zur Prüfung der 13-Stellen-Rundung.
- Abweichungen zum Gerät werden als Testfall mit Foto aufgenommen.

## 3.6 Umrechnungsfaktoren (`app/src/eval/units.ts`)
in = 2.54 cm · ft = 0.3048 m · yd = 0.9144 m · mile = 1.609344 km · acre = 4046.8564224 m² · gal US = 3.785411784 L · gal UK = 4.54609 L · oz = 28.349523125 gm · lb = 0.45359237 kg · °C = (°F − 32)·5/9 · K = °C + 273.15 · m/s = km/h ÷ 3.6 · LitYr = 9.4607304725808E15 m · pc = 3.085677581491E16 m · Ang = 1E−10 m · atm = 101325 Pa · mmHg = 133.322387415 Pa · kWh = 3600000 J · cal = 4.1868 J · hp = 0.745699871582 kW.
Belegt durch Handbuchbeispiele (°F▶°C, km/h▶m/s, kWh▶J) und am Gerät (IMG_5136–5139): 1 cal = 4.1868 J, 1 hp = 0.745699872 kW, 1 pc = 3.085677581ᴇ16 m, 1 LitYr = 9.460730473ᴇ15 m.
