# 02 Verhalten

Quelle: Handbuch (HB), ergänzt um Fotos. Jede Anwendung hat einen eigenen Abschnitt; Unterpunkte werden in den jeweiligen Programmierphasen verfeinert.

## 2.1 Tastenbedienung allgemein

| Regel | Quelle |
|---|---|
| `2nd` schaltet die Zweitbelegung für **genau einen** Tastendruck; `2ND` erscheint in der Statuszeile. Zweites Drücken hebt auf. | HB S. 2 |
| Mehrfachbelegung: wiederholtes Drücken wechselt die Funktion an der Cursorstelle. ▶ beendet. Tasten: `x yzt abcd`, `sin`, `cos`, `tan`, `ln log`, `e□ 10□`, `! nCr nPr`, `π e i`. | HB S. 5 |
| `on` schaltet ein bzw. bricht laufende Berechnung ab (Fehler „Break“). `2nd on` = aus. Beim Wiedereinschalten bleiben Anzeige, Verlauf, Einstellungen, Speicher erhalten. | HB S. 1 |
| Automatische Abschaltung nach ca. 3 min: in der App **nicht** nachgebildet (App-Sitzung bleibt). Zustand wird beim Schließen gespeichert. | HB S. 1, Entscheidung |
| Kontrast: `2nd` `+` (◐▶) macht die Anzeige eine Stufe dunkler, `2nd` `−` (◀◐) eine Stufe heller. Je Stufe muss `2nd` neu gedrückt werden. | HB S. 1, Tastenbeschriftung |
| Kontrast in der App: neun Stufen (−4 … +4, Anfang 0 = bisheriges Aussehen); an den Enden passiert nichts mehr. Heller: Pixel und Statuszeile werden blasser, bleiben aber lesbar. Dunkler: Pixel fast schwarz, die nicht gesetzten Pixel scheinen durch. Die Stufe wird gespeichert. Wirkt auf jedem Bildschirm und ändert sonst nichts (Eingabe, Menü, Meldung bleiben). Am Gerät sind es ebenfalls 8 Schritte von ganz hell bis ganz dunkel, und ein Reset stellt den Kontrast zurück (Philipp 30.12.). Ganz dunkel scheinen das ganze Pixelfeld und alle ausgeschalteten Anzeigen der Statuszeile mit etwa 13 % durch (IMG_6397), ganz hell bleibt gut ein Viertel der normalen Deckkraft, auch bei DEG (IMG_6398). [offen: die Zwischenstufen sind gleichmäßig verteilt] | Entscheidung, Gerät |
| Tastenfeedback: kurzes optisches Eindrücken. Vibration ist in iOS-Safari nicht verfügbar. | Technische Grenze |

## 2.2 Editor (Hauptbildschirm)

| Regel | Quelle |
|---|---|
| Standard ist **Überschreiben**: Eingabe ersetzt das Zeichen unter dem Cursor. Am Ende wird angehängt. | HB S. 2 |
| `2nd delete` (insert) schaltet auf **Einfügen**; Cursor wird zum Unterstrich. Jede Cursorbewegung beendet das Einfügen: `1 2 3 4 ◀ ◀ 2nd delete 9 ▶ 8` ergibt 12938 | HB S. 10, IMG_4998, IMG_6390 |
| `delete` löscht das Zeichen am Cursor; am Ende einen Schritt zurück und löschen. | HB S. 10 |
| `clear` löscht die Eingabezeile; bei leerer Zeile den ganzen Bildschirm. **In einem MathPrint-Feld** (Hochzahl, Bruch …): Feld mit Inhalt → `clear` leert es, der Cursor steht im leeren Kästchen. Leeres Feld → `clear` entfernt das ganze Element auf der Hauptzeile (alle Ebenen). Beispiel 1²³⁴⁵: 1× clear → 1²³⁴□, 2× → 1 (Philipp 11.12.). | HB S. 10, IMG_0486 |
| ◀ ▶ bewegen den Cursor; `2nd ◀`/`2nd ▶` an Anfang/Ende. | HB S. 6 |
| ▲ ▼ im Bruch wechseln Zähler/Nenner; sonst ▲ in den Verlauf. | HB S. 6, 14 |
| Verlauf: Eintrag mit ▲▼ markieren, `enter` fügt ihn an der Cursorstelle ein. `2nd ▲` im Nenner springt in den Verlauf, Einfügen in den Nenner. | HB S. 6, 15 |
| Operator am Zeilenanfang (`+ − × ÷ ^ x² …`) setzt automatisch `ans` davor. | HB S. 7 |
| Bruchtaste nach einer Zahl übernimmt die Zahl in den Zähler. | HB S. 15, Foto |
| Bei `enter` können zur Klarstellung Klammern eingefügt werden (z. B. gemischte Zahl). | HB S. 15 |
| Verschachtelung bis 4 Ebenen; Eingabegrenze → Schachbrett-Cursor. | HB S. 1, 76 |
| Nach Ergebnis: neue Zahl beginnt neuen Ausdruck; Operator setzt `ans` fort. | HB S. 7 |
| `answer` (`2nd (−)`) fügt `ans` ein; ans = 13 Stellen. | HB S. 7–8 |
| `2nd 1` … `2nd 6` tippen die Hex-Ziffern A … F (Beschriftung über den Tasten; in DEC führt das zu Syntax) (Hinweis Philipp 11.12.) | Tastatur |
| `2nd □/□` fügt die Kehrwert-Vorlage 1/□ ein; auf leerer Zeile mit `ans` im Nenner. | IMG_5022 |
| `2nd 7` fügt die Vorlage für die gemischte Zahl □ □/□ ein. | IMG_5023, HB S. 14 |
| Taste ÷ erscheint als `/`; rein rationale Quotienten werden dezimal, π-/Wurzelformen bleiben exakt (03, 3.1). Die Bruchvorlage liefert Brüche. | IMG_5029, IMG_5046–5054 |
| `◀▶≈` legt bei **jedem** Druck eine neue Zeile an: Eingabe = bisher angezeigtes Ergebnis + ↔, Ergebnis = andere Darstellung (exakt ↔ dezimal). Die dezimale Eingabe steht in voller Länge: `2.828427124746↔` → `2√2`. Auch Dezimalergebnisse: nach `1 ÷ 8 enter` ergibt die Taste die Zeile `0.125↔` = 1/8 (IMG_6392); ohne passenden Bruch entsteht ebenfalls eine neue Zeile, rechts steht dieselbe Dezimalzahl (1÷1001; 1÷999 wird noch zum Bruch, Philipp 30.12.). `2nd ◀▶≈` = f◀▶d. | IMG_5109–5112, HB-Bilder 07-028, 19-086 |

## 2.3 Modi (HB S. 3–4)

Menüzeilen in dieser Reihenfolge, Standard fett:

1. **DEGREE** RADIAN GRADIAN
2. **NORMAL** SCI ENG
3. **FLOAT** 0 1 2 3 4 5 6 7 8 9
4. **REAL** a+bi r∠θ
5. **DEC** HEX BIN OCT
6. **MATHPRINT** CLASSIC

Bedienung: Pfeile wählen, `enter` übernimmt, `clear` oder `2nd mode` (quit) zurück. Moduswechsel löscht die Anzeige nicht, gilt ab nächster Berechnung.

## 2.4 Menüs allgemein (HB S. 5)

- Auswahl mit ▲▼ und `enter` oder direkt mit der Ziffer.
- ◀ ▶ wechselt Reiter.
- `clear` = zurück ohne Auswahl, `2nd mode` = zum Hauptbildschirm.
- Menü fügt die Funktion an der Cursorstelle ein bzw. startet die Anwendung.

## 2.5 Menüinhalte (wörtlich)

| Taste | Reiter: Einträge | HB |
|---|---|---|
| `math` | MATH: 1:▶n/d◀▶Un/d 2:lcm( 3:gcd( 4:▶Pfactor 5:sum( 6:prod( 7:nDeriv( 8:fnInt( · NUM: 1:abs( 2:round( 3:iPart( 4:fPart( 5:int( 6:min( 7:max( 8:mod( · DMS: 1:° 2:′ 3:″ 4:r 5:g 6:▶DMS · R▶P: 1:P▶Rx( 2:P▶Ry( 3:R▶Pr( 4:R▶Pθ( | S. 6, 19–24 |
| `2nd sto→` (recall) | RECALL VAR: 1:x=Wert … 8:d=Wert, Wert in der eingestellten Notation, x kursiv. Auswahl fügt den **Wert** in voller Länge ein (ENG: Anzeige 196ᴇ3, eingefügt 196000) | S. 5, Bilder 12-045, 12-053, 13-054 |
| `2nd x` (clear var) | 1:Yes 2:No | S. 10–11 |
| `2nd 0` (reset) | RESET: 1:No 2:Yes | S. 10, Foto |
| `data` (im Editor) | CLR: 1:Clear L1 2:Clear L2 3:Clear L3 4:Clear ALL · FORMULA: 1:Add/Edit Frmla 2:Clear L1 Frmla 3:Clear L2 Frmla 4:Clear L3 Frmla 5:Clear ALL · OPS: 1:Sort Sm-Lg… 2:Sort Lg-Sm… 3:Sequence… 4:Sum List… | S. 48 |
| `2nd data` | STAT-REG: 1:StatVars 2:1-VAR STATS 3:2-VAR STATS 4:LinReg ax+b 5:PropReg ax 6:RecipReg a/x+b 7:QuadraticReg 8:CubicReg 9:LnReg a+blnx A:PwrReg ax^b B:ExpReg ab^x C:expReg ae^(bx) · DISTR: 1:Normalpdf 2:Normalcdf 3:invNormal 4:Binomialpdf 5:Binomialcdf 6:Poissonpdf 7:Poissoncdf | S. 32–35 |
| `2nd !` (random) | RANDOM: 1:rand 2:randint(. `n→rand` setzt den Startwert. Generator: kombinierter Kongruenzgenerator, Startwert n → s1 = n, s2 = 0; damit 5→rand, rand = 0.000093165, randint(3,5) = 5 wie im Handbuch **[offen: Folge ohne Startwert am Gerät nicht geprüft]** | S. 44, Bilder 44-207, 44-210 |
| `table` | 1:Add/Edit Func 2:f( 3:g( | S. 51 |
| `2nd math` (matrix) | NAMES: 1:[A] 2:[B] 3:[C] 4:[Ans] 5:[I2] 6:[I3] · MATH: 1:Determinant 2:T Transpose 3:Inverse 4:ref 5:rref · EDIT: 1:[A] 2:[B] 3:[C] | S. 54–55 |
| `2nd EE` (vector) | NAMES: 1:[u] 2:[v] 3:[w] 4:[Ans] · MATH: 1:DotProduct 2:CrossProduct 3:norm · EDIT: 1:[u] 2:[v] 3:[w] | S. 57 |
| `2nd 9` (base n) | CONVR: 1:▶Hex 2:▶Bin 3:▶Dec 4:▶Oct · TYPE: 1:h 2:b 3:d 4:o · LOGIC: 1:and 2:or 3:xor 4:xnor 5:not( 6:2's( 7:nand | S. 64–66 |
| `2nd (` (constants) | NAMES: 1:c Speed Light 2:g GravityAccel 3:h Planck Const 4:NA AvogadroNum 5:R IdealGasCnst 6:me ElectrnMass 7:mp ProtonMass 8:mn NeutronMass 9:mμ MuonMass, ab hier ohne Nummer: G UnvrslGravty · F FaradayConst · a0 Bohr Radius · re ElectronRad · k Boltzmann · e ElectronChrg · u AtomicMassU · atm StdAtmsphr · ε0 PrmttvtyVac · μ0 PrmbltyVac · Cc CoulombCnst. UNITS: c m/s · g m/s² · h J s · NA molculs/mol · R J/mol/K · me kg · mp kg · mn kg · mμ kg · G m³/kg/s² · F Coulombs/mol · a0 m · re m · k J/K · e Coulombs · u kg · atm Pa · ε0 F/m · μ0 N/A² · Cc m/F. Jede Zeile hat 16 Zeichenstellen: Nummer (ab dem 10. Eintrag leer), Zeichen `:`/`↑`/`↓`, Symbol, Leerstelle, Text. Auswahl fügt das Symbol ohne Leerzeichen in die Eingabe ein; nebeneinander stehende Konstanten werden multipliziert (`c me` = 2.730924488ᴇ⁻22). Werte in `app/src/eval/consts.ts` (HB S. 68–69). | S. 67–69, IMG_4838–4843, IMG_5113–5135 |
| `2nd 8` (convert) | CONVERSIONS: 1:English-Metric 2:Temperature 3:Speed, Length 4:Pressure 5:Power, Energy. Untermenü: Titel invertiert, zwei Spalten in mittlerer Schrift (links hin, rechts zurück), 4 Zeilen je Seite, ↑ oben rechts immer, ↓ unten rechts bei weiteren Seiten. English-Metric: in/cm, ft/m, yd/m, mile/km · acre/m², gal US/L, gal UK/L, oz/gm · lb/kg. Temperature: °F/°C, °C/K. Speed, Length: km/h / m/s, LitYr/m, pc/m, Ang/m. Pressure: atm/Pa, mmHg/Pa. Power, Energy: J/kWh, J/cal, hp/kW. `enter` fügt ` a▶b` ans Ende der Eingabe, `clear` zurück zu CONVERSIONS. Ergebnis immer dezimal. | S. 69–71, HB-Bilder 69-339 … 71-346, IMG_5128–5131 |
| `2nd π` (complex) | 1:∠ 2:polar angle 3:magnitude 4:▶r∠θ 5:▶a+bi 6:conjugate 7:real 8:imaginary | S. 72–73 |

Exakte Schreibweise, Reiternamen und Zeilenumbrüche werden vor der Umsetzung je Menü per Foto geprüft. Erledigt: MATH, DMS, R◂▸P, COMPLEX, Konstanten (NAMES und UNITS) und Umrechnungen am 30.12. mit den Fotos verglichen (IMG_4840–4855, 5114–5133, 5173), keine Abweichung.

## 2.6 Anwendungen

Für jede Anwendung gilt: Ablauf, Eingabefelder und Ergebnisanzeige nach HB; `2nd mode` verlässt sie schnell (HB S. 10). Detailablauf wird in der jeweiligen Phase aus HB und Fotos ausgeschrieben.

| Anwendung | Taste | HB | Kernregeln |
|---|---|---|---|
| Speichern/Abrufen | `sto→`, `x`-Taste, recall | S. 10–13 | 8 Variablen x y z t a b c d, reell oder komplex |
| Dateneditor | `data` | S. 47–51 | 3 Listen, je 50 Elemente, Formeln, nur DEC |
| Statistik/Regression | `2nd data` | S. 31–42 | Ergebnisvariablen-Tabelle HB S. 35–36; Titelleiste zeigt letzte Berechnung |
| Verteilungen | `2nd data` ▶ | S. 33–35, 42 | SINGLE/LIST/ALL bei Binomial |
| Wahrscheinlichkeit | `! nCr nPr`, random | S. 43–45 | n! bis 69 |
| Gespeicherte Operation | `2nd ×` (set op), `2nd )` (op) | S. 46–47 | Iterationszähler n |
| Funktionstabelle | `table` | S. 51–54 | f(x), g(x), Start/Step/Auto/Ask-x; nur DEC und reell |
| Matrizen | `2nd math` | S. 54–56 | bis 3 × 3 |
| Vektoren | `2nd EE` | S. 56–59 | Dimension bis 3 |
| Num. Gleichungslöser | `2nd sin` | S. 59–60 | Startwerte, Grenzen, LEFT-RIGHT |
| Polynomlöser | `2nd cos` | S. 60–61 | Grad 2 und 3, Scheitelpunktform bei Grad 2 |
| Gleichungssysteme | `2nd tan` | S. 61–64 | 2 × 2, 3 × 3, unendlich viele Lösungen |
| Zahlensysteme | `2nd 9`, Mode | S. 64–66 | Ziffern A–F über `2nd 1…6` |
| Ausdruck auswerten | `2nd table` | S. 66–67 | Fragt Variablen ab |
| Konstanten | `2nd (` | S. 67–69 | |
| Umrechnungen | `2nd 8` | S. 69–71 | nur am Ende eines Ausdrucks |
| Komplexe Zahlen | `2nd π` | S. 71–73 | |
| CLASSIC-Modus | Mode | S. 4, 8, 15 | Einzeilige Darstellung; Potenzen links nach rechts |

## 2.7 Fehler und Meldungen

Alle Texte wörtlich nach HB S. 74–78 (u. a. Argument, Bad Guess, Bounds, Break, Change mode to DEC., Dimension mismatch, Division by 0, Domain, Expression is too long, Formula, Frequency, Input must be Real, Invalid data type, Invalid Dimension, Invalid equation, Invalid function, List Dimension, Max iterations reached, Memory limit reached, No sign change found, Overflow, Singular matrix, Statistics, Syntax, Tolerance not met, TRIALS, Undefined).

- `clear` schließt den Fehler, Cursor steht an oder nahe der Fehlerstelle.
- `2nd mode` schließt den Fehler und geht zum Hauptbildschirm.
- Aussehen siehe 01, 1.6 (IMG_5005).

## 2.8 Reset und Speicherung

- `2nd 0` → RESET: Yes stellt Werkseinstellungen her, löscht Variablen, Verlauf, Statistik, gespeicherte Operation, ans; zeigt Startbildschirm 1.7.
- Startbildschirm nur nach Reset (01, 1.7).
- `on` + `clear` gleichzeitig setzt das Gerät sofort zurück, ohne Rückfrage; ausgelöst wird erst, wenn beide Tasten losgelassen sind. Danach erscheint derselbe Startbildschirm wie nach `2nd 0` (Philipp 13.12., IMG_5176). In der App: beide Tasten gleichzeitig berühren.
- Die App speichert den gesamten Zustand lokal auf dem iPhone und stellt ihn beim nächsten Start wieder her (entspricht „Ausschalten behält alles“).

## 2.12 Gespeicherte Operation (HB S. 46–47, Bilder 46-212 … 47-222)
- `2nd ×` (set op): Bildschirm `op=` mit Eingabezeile ab Spalte 37. Leer: Hinweis „Enter operation.“ / „Set op:[enter]“ in Zeile 3 und 4, Pfeil ↓ unten rechts. Operatoren stehen hier ohne `ans` davor. `clear` löscht die Operation, `2nd quit` verlässt den Bildschirm.
- `enter` speichert und zeigt die Meldung „Operation set! / [2nd][op] pastes / to Home Screen.“ (Zeilen zentriert, Zeile 2 und 3 ab Pixelzeile 24). Beliebige Taste schließt sie.
- `2nd )` (op): hängt die Operation an die Eingabe und rechnet sofort. Ohne Eingabe wird das letzte Ergebnis als Zahl eingesetzt. Vor dem Ergebnis steht `n=1` in kleiner Schrift, 11 px Abstand; folgt op direkt auf ein op-Ergebnis, zählt n weiter.
- Ohne gespeicherte Operation: Fehlerbildschirm mit Titel `Error` und den Zeilen „[2nd] [set op]: / Operation / is not defined.“, alle zentriert (IMG_5169). `clear` führt zurück.
- Die Operation bleibt gespeichert (auch nach Schließen der App); Reset löscht sie.

## 2.13 Zahlensysteme und Logik (HB S. 64–66, Bilder 65-320 … 66-327)
- Modus DEC/HEX/BIN/OCT legt fest, wie Zahlen ohne Kennbuchstabe gelesen und Ergebnisse angezeigt werden. Ergebnisse in HEX/BIN/OCT tragen den Kennbuchstaben h/b/o. Statuszeile zeigt H, B oder O.
- `2nd 9` TYPE: Kennbuchstabe h, b, d, o direkt hinter der Zahl, unabhängig vom Modus. Hex-Ziffern A–F über `2nd 1` … `2nd 6` (fette Form).
- `2nd 9` CONVR: `▶Hex ▶Bin ▶Dec ▶Oct` am Ende der Eingabe, auf leerer Zeile mit `ans` davor.
- `2nd 9` LOGIC: `and or xor xnor nand` als Operatoren mit Leerzeichen davor und danach, `not(` und `2's(` als Funktionen. Rang: and/nand unter + −, or/xor/xnor darunter.
- Wortbreite 10 Stellen je System: BIN 10 Bit, OCT 30 Bit, HEX 40 Bit, negative Zahlen im Zweierkomplement (11111 xnor 10101 = 1111110101b; 2's(FF) = FFFFFFFF01h).
- Fehlerarten: ungültige Ziffer → Syntax (IMG_5143); nicht ganzzahliger Wert bei Logik → Domain (IMG_5144); Zahl außerhalb der Wortbreite (512▶Bin) → Overflow (IMG_5170, IMG_5171).
- Eine Zeile mit genau 16 Zeichen wird ganz gezeigt, ohne Rollpfeil.

## 2.14 Komplexe Zahlen (HB S. 71–73, Bilder 73-347 … 73-353)
- `i` über die Taste π (dritter Druck). Rechnen: + − × ÷, Kehrwert, x², ganzzahlige Potenzen, Betrag, Winkel, Konjugation, Real- und Imaginärteil. Andere Funktionen melden bei komplexem Argument „Invalid data type“.
- `2nd π` (complex), Titel `COMPLEX`: 1:∠ 2:polar angle → `angle(` 3:magnitude → Betragsvorlage `|□|` 4:`▶r∠θ` 5:`▶a+bi` 6:conjugate → `conj(` 7:real → `real(` 8:imaginary → `imag(`. Titel, Schreibweise und zeilenweises Blättern nach IMG_5172–5174.
- `r∠θ` gibt eine Zahl in Polarform ein, θ im eingestellten Winkelmaß, Rang wie die Multiplikation.
- Anzeige: Modus REAL und a+bi zeigen `a+bi`, Modus r∠θ zeigt `r∠θ` mit dezimalem Winkel (Vielfache von π exakt, siehe unten). `▶r∠θ` / `▶a+bi` am Ende der Eingabe hat Vorrang. Verschwindet der Imaginärteil, ist das Ergebnis reell.
- Wurzel aus einer negativen Zahl: im Modus REAL Fehler Domain, in a+bi und r∠θ das imaginäre Ergebnis (HB S. 18).
- Komplexe Werte lassen sich in Variablen speichern.
- Komplexe Ergebnisse sind dezimal, nie Bruch oder Wurzel: `(1+i)/2` = `0.5+0.5i` (IMG_5175). Ganze Zahlen bleiben ganz. In der Polarform erscheint ein Winkel in RADIAN, der ein Vielfaches von π ist, als Bruch: `i` → `1∠π/2` (IMG_6412).

## 2.15 Modus CLASSIC (HB S. 4–5, 8, 14–16, 19, 28–30; Bilder 04-013 … 05-023, 16-064 … 16-067)

Ein- und Ausgabe stehen in einer Zeile, es gibt keine Vorlagen mit Feldern. Jede Taste, die im MathPrint-Modus eine Vorlage öffnet, schreibt Zeichen:

| Taste | Zeichen | Beleg |
|---|---|---|
| Bruchtaste | dicker Schrägstrich `⁄`, davor und danach Zahl oder Klammerausdruck | HB S. 14, Bild 04-013 |
| `2nd 7` (gemischte Zahl) | `␣` zwischen ganzem Teil und Bruch: `4␣5⁄9` | Bild 04-017 |
| `x□` | `^`; mehrere Potenzen werden von links nach rechts gerechnet: 2^3^2 = 64 | HB S. 8, Bild 04-019 |
| `x²` | kleine 2 in der Zeile, die Zeile wird nicht höher | Bild 16-067 |
| `2nd x²` (Wurzel) | `√(` ohne Überstrich | Bild 05-021 |
| `2nd x□` (x-te Wurzel) | `ˣ√` zwischen Wurzelexponent und Radikand: `3ˣ√64` | Bild 05-023 |
| `e□` / `10□` | `e^(` / `10^(`; die 10 steht als schmales Zeichen in einer einzigen Zeichenstelle | IMG_5187, IMG_5188 |
| logBASE | `logBASE(Wert,Basis)` | HB S. 28 |
| sum, prod | `sum(Ausdruck,Variable,untere,obere)`, `prod(…)` | HB S. 19 |
| nDeriv, fnInt | `nDeriv(Ausdruck,Variable,Punkt[,Toleranz])`, `fnInt(Ausdruck,Variable,untere,obere[,Toleranz])` | HB S. 19, 30 |
| `2nd` Bruchtaste (1/□) | kleine `⁻¹` oben bündig in der Zeile: `5⁻¹` | IMG_5184 |

- Ergebnisse: Bruch `7⁄3`, gemischte Zahl `4␣1⁄2` (Bilder 16-064, 16-065). ◀▶≈ arbeitet wie im MathPrint-Modus, die neue Eingabezeile steht in klassischen Zeichen (Bild 04-013).
- Intern werden die Zeichen in dieselben Elemente gefaltet wie die MathPrint-Vorlagen (`editor/classic.ts`); der Rechenkern kennt nur eine Schreibweise.
- Ergebnisse mit π und Wurzel bleiben exakt: `2π` → `2π` (IMG_5182), `√(2)` → `√(2)` (IMG_5183).
- Der Wechsel zwischen MATHPRINT und CLASSIC leert den Hauptbildschirm samt Verlauf (IMG_5185). Klassische Eingabezeilen innerhalb von MathPrint (Daten, Tabelle) folgen mit Phase 6.

## 2.16 Dateneditor, Schritt 6a (HB S. 47–50; IMG_5189–5192)

- `data` öffnet den Editor mit markierter Zelle L1(1) (IMG_5189). `2nd quit` führt zum Hauptbildschirm; dessen Eingabezeile bleibt erhalten.
- Pfeile bewegen die Markierung; in jeder Liste bis zur leeren Endzelle (sieben Striche). `2nd ▲` springt an den Anfang, `2nd ▼` ans Ende. Vier Zeilen sind sichtbar, die Listen rollen gemeinsam.
- Tippen beginnt die Eingabe in der Bearbeitungszeile; sie ist eine klassische Zeile (2.15). `enter` oder ▼ rechnet aus, schreibt den Wert in die Zelle und geht eine Zeile nach unten (IMG_5190); in der Endzelle wird angehängt, sonst überschrieben. `clear` leert die Bearbeitungszeile.
- `delete` auf einer Zelle löscht sie, die folgenden rücken auf, die Markierung bleibt stehen (IMG_5192).
- Markierte Zelle mit Wert: die Bearbeitungszeile zeigt `L1(2)=2` (IMG_5191). Bei Formel-Listen ist der Zellname invertiert (HB S. 48) – folgt mit 6b.
- Höchstens 50 Werte je Liste; komplexe Werte sind nicht zulässig (Invalid data type). Fehler zeigen den Fehlerbildschirm und führen in den Editor zurück.
- `data` im Editor öffnet CLR · FORMULA · OPS. CLR ist eingebaut (Clear L1/L2/L3/ALL). FORMULA und OPS werden angezeigt, ihre Einträge wirken erst mit Schritt 6b.
- Listen werden gespeichert; Reset leert sie.
- Lange Dezimalzahlen werden in der Zelle auf 60 Pixel Breite gerundet (Ziffer 8, Punkt 4 Pixel): 1÷3 steht als `0.333333`. Die Bearbeitungszeile zeigt den Wert der markierten Zelle in voller Länge: `L1(1)=0.3333333333333` (IMG_5193).
- Beim erneuten Öffnen ist wieder L1(1) markiert, die Daten bleiben (IMG_5194).
- **[offen]** ◀▶≈ und `sto` auf einer Zelle (6b); Assistenten für Sort Sm-Lg und Sort Lg-Sm (kein Handbuch-Bild).

## 2.17 Dateneditor, Schritt 6b Teil 1: Assistenten Sortieren und Summe (HB S. 49–50, Bilder 50-232, 50-233; IMG_5195, IMG_5196)

- Menü OPS → 1 `Sort Sm-Lg...` / 2 `Sort Lg-Sm...`: Assistent `SORT SMALL-LARGE` bzw. `SORT LARGE-SMALL` mit den Zeilen `SORT LIST: L1 L2 L3` (Quelle), `→ LIST: L1 L2 L3` (Ziel) und der Schaltfläche `SORT`. Die Quelle bleibt unverändert, das Ziel erhält die sortierte Kopie; danach ist die erste Zelle der Zielliste markiert (IMG_5196).
- Menü OPS → 4 `Sum List...`: Assistent `SUM LIST` mit `SUM LIST: L1 L2 L3` und `CALC`; danach `SUM OF LIST=…`, `STORE: No x y z t a b c d` und `DONE`. Die Summe wird in der gewählten Variablen gespeichert.
- Bedienung: ◀ ▶ bewegen den Cursor in der Zeile, `enter` übernimmt die Option und geht zur nächsten Zeile, ▲ ▼ wechseln die Zeile, `enter` auf der Schaltfläche führt aus. `clear` oder `2nd quit` brechen ab.
- Darstellung: gewählte Option invertiert, Option unter dem Cursor blinkt als voller Block, Schaltfläche nur invertiert, wenn der Cursor darauf steht (01, 1.15).
- Vorbelegung: Quelle L1, Ziel L2, unabhängig von der markierten Liste (IMG_5195, IMG_5198). Titel `SORT LARGE-SMALL` und Zeichen `G` nach IMG_5198; Pfeil `→` vom Foto abgelesen.
- `clear` tut im Assistenten nichts (Philipp 13.12.); in einem Eingabefeld leert es das Feld. `2nd quit` führt im Listen-Bildschirm auf den Hauptbildschirm (IMG_6396).
- Menü OPS → 3 `Sequence...`: Seite 1 `SEQUENCE FILL` mit `FILL LIST: L1 L2 L3` und dem Hinweis `1≤dim(list)≤50`; `enter` oder ▼ führt zu Seite 2 mit den Feldern `EXPR IN x:`, `START x:`, `END x:`, `STEP SIZE:` und der Schaltfläche `SEQUENCE FILL` (Bilder 49-229, 50-230). Die Felder sind klassische Eingabezeilen. Das Ergebnis ersetzt die Zielliste, x behält seinen alten Wert; Schrittweite 0 → Domain **[offen: am Gerät nicht geprüft]**.
- Felder des Folgen-Assistenten sind vorbelegt: Start 0, Ende 1, Schrittweite 1; die erste getippte Taste ersetzt den Wert (IMG_5199). Mehr als 50 Werte: Fehler `List Dimension / 1≤dim(list)≤50` (IMG_5200).

## 2.18 Listenformeln (HB S. 48–51, Bilder 49-225 … 51-241)

- Menü FORMULA → 1 `Add/Edit Frmla` oder `sto` auf einer markierten Zelle öffnet die Formel der markierten Liste: die Spalte wird dunkel, unten steht Schloss-Zeichen, `L2=` und die Formel als klassische Zeile.
- `data` in der Formel öffnet `NAMES` (1:L1 2:L2 3:L3) und fügt den Listennamen ein. `enter` übernimmt die Formel, `clear` leert die Zeile, eine leere Formel löscht sie.
- Die Formel wird Zeile für Zeile über die Länge der verwendeten Listen gerechnet; `▶f↔d` am Ende wandelt Brüche in Dezimalzahlen. Ändert sich eine verwendete Liste, rechnen die Formel-Listen nach.
- Liste mit Formel: der Zellname unten ist invertiert, solange nichts getippt ist. `enter` auf einer Zelle mit Wert holt den Wert in die Bearbeitungszeile; mit `sto` und einer Variablen wird er gespeichert (Bild 51-241). Dabei steht der Cursor am Anfang der Zeile. Ein getippter Wert ersetzt die Zelle, die übrigen Werte bleiben, und die Formel ist danach gelöscht (IMG_6405).
- FORMULA → 2–4 löscht die Formel einer Liste, 5 alle; die Werte bleiben stehen.
- Verweis auf die eigene Liste: Fehler `Formula` (IMG_5201). Formel ohne L1, L2 oder L3: ebenfalls `Formula` (HB S. 76). Verschieden lange Listen in einer Formel: Dimension mismatch **[offen]**.
- Klassische Zeile in kleiner Schrift: Malzeichen 10 px breit, Geteiltstrich 2 px stark, Variablen als gerade Buchstaben, Cursor-Block einen Pixel weiter links (Bilder 51-238, 51-241).
- `2nd recall` ist im Listen-Bildschirm erlaubt und fügt den Variablenwert in die Bearbeitungszeile ein (Bild 51-242). ◀▶≈ auf einer markierten Zelle zeigt den Bruch in der untersten Zeile als Dezimalzahl, die Zelle selbst bleibt ein Bruch; nach `enter` steht unten wieder der Bruch (IMG_6404, Philipp 30.12.).

## 2.19 Statistik, Schritt 6c – Analyse und Plan (HB S. 31–41, Bilder 36-152 … 41-196; noch nicht programmiert)

Ablauf am Gerät nach den Handbuch-Bildern 37-154 … 37-163:
1. `2nd data` öffnet das Menü `STAT-REG · DISTR` (große Schrift, wie die übrigen Menüs). STAT-REG: 1:StatVars 2:1-VAR STATS 3:2-VAR STATS 4:LinReg ax+b 5:PropReg ax 6:RecipReg a/x+b 7:QuadraticReg 8:CubicReg 9:LnReg a+blnx, danach ohne Nummer PwrReg ax^b, ExpReg ab^x, expReg ae^(bx). DISTR: Normalpdf, Normalcdf, invNormal, Binomialpdf, Binomialcdf, Poissonpdf, Poissoncdf.
2. 1-VAR STATS / 2-VAR STATS öffnen einen Assistenten in mittlerer Schrift, gleiche Bauart wie Sortieren und Summe: `DATA: L1 L2 L3` (bei 2-Var `xDATA:` und `yDATA:`), `FREQ: ONE L1 L2 L3`, Schaltfläche `CALC`.
3. Danach erscheint die Ergebnisliste als Menü mit invertiertem Titel `1-Var:L1,1` bzw. `2-Var:L1,L2,1` und den Einträgen `n=4`, `x̄=52.5`, `Sx=5` … `enter` auf einem Eintrag setzt das Variablenzeichen in die Rechenzeile des Hauptbildschirms (Bild 37-157: `x̄` → 52.5).
4. `1:StatVars` zeigt dieselbe Liste erneut; vor der ersten Berechnung kommt ein Hinweis.

Reihenfolge der Umsetzung: (a) Menü und Assistenten 1-Var/2-Var, (b) Rechenkern der Kennwerte samt Quartilen und linearer Regression, (c) Ergebnisliste und Einfügen der Variablen, (d) die neun weiteren Regressionen mit Speichern in f(x)/g(x), (e) Verteilungen (Schritt 6d).

Stand 14.12.: (a) bis (c) für **eine Liste** eingebaut – Menü `2nd data`, Assistent 1-VAR STATS, Ergebnisliste, StatVars, Übernehmen in die Rechenzeile. Handbuch-Bilder 37-154 … 37-158 pixelgenau.
- Ergebnisliste 1-Var nach IMG_5202–5206: n, x̄, Sx, σx, Σx, Σx², minX, Q1, Med, Q3, maxX. Werte dezimal, ganze Zahlen ganz. Quartile sind die Mediane der unteren und oberen Hälfte (Prüfwerte für 1, 2, 4, 7: Q1 = 1.5, Med = 3, Q3 = 5.5).
- Häufigkeiten aus einer Liste: Titel `1-Var:L1,L2`. Nicht ganzzahlige Häufigkeiten: Sx entfällt (HB S. 36: am Gerät `Sx=Error`) **[offen: Darstellung]**.
- StatVars ohne vorherige Berechnung: Hinweis `Calculate / 1-Var,2-Var Stat / or a regression.` in den Zeilen 9, 25, 41, ohne Kopfzeile (IMG_5209). Leere oder ungleich lange Listen: `Error / Statistics` (IMG_5210).
- 2-VAR STATS (Bilder 37-162, 37-163 pixelgenau): Assistent mit `xDATA:` (vorbelegt L1), `yDATA:` (L2), `FREQ:`; Titel der Ergebnisliste `2-Var:L1,L2,1`. Reihenfolge nach IMG_5211–5217: n, x̄, Sx, σx, ȳ, Sy, σy, Σx, Σx², Σy, Σy², Σxy, a, b, r², r, x'(, y'(, minX, maxX, minY, maxY. Prüfwerte für (1;3), (2;5), (4;8) aus den Fotos sind als Test hinterlegt.
- a und b der Ausgleichsgeraden y = ax + b sind eigene Zeichen (nicht die Speichervariablen a, b) und werden mit der größten Genauigkeit gezeigt, die in 12 Zeichen passt: `a=1.6428571429` **[offen: Regel aus einem Foto]**. `x'(` und `y'(` sind Funktionen: y'(x) = ax + b, x'(y) = (y − b)/a.
- Zeichen σ und ȳ nach der Nahaufnahme IMG_5218 Pixel für Pixel abgelesen. Großes X (Bild 37-163) und kleines w (Bild 41-188) der großen Schrift nach dem Handbuch korrigiert.

### Regressionen (HB S. 32–33, 40–41; Bilder 41-183 … 41-190 pixelgenau außer den unten genannten; IMG_5220–5222)
- Menüeinträge mit kursivem x: `LinReg  ax+b`, `PropReg ax`, `RecipReg a/x+b`, `QuadraticReg`, `CubicReg`, `LnReg a+blnx`, `PwrReg ax^b`, `ExpReg ab^x`, `expReg ae^(bx)` (kursives e). Belegt sind LinReg, PwrReg, ExpReg, expReg (Bilder 41-183, 41-188); die Abstände der übrigen sind angenommen **[offen]**.
- Assistent ohne Titel: `xDATA:`, `yDATA:`, `FREQ:`, `RegEQ→: NO f(x) g(x)`, unten links die Modellgleichung in mittlerer Schrift (`y=ax+b`, `y=ab^x` belegt), rechts `CALC`.
- Ergebnisliste direkt nach CALC: nur die Regressionswerte, Titel `ax+b:L1,L2,1` (IMG_5221, IMG_5222: a, b, r², r). StatVars zeigt danach diese Werte und dahinter die Kennwerte der beiden Listen; ȳ steht damit an 9. Stelle (HB S. 41).
- a, b, c, d, r², r, R² erscheinen mit der größten Genauigkeit, die in 12 Zeichen passt (Vorzeichen zählt mit); was über Spalte 16 hinausragt, schneidet der Bildrand ab (`r²=0.994360902`). Die App rundet auf 12 Zeichen wie auf den Fotos; die Handbuch-Bilder 40-178 und 40-179 zeigen in der letzten Stelle abgeschnittene Werte und sind deshalb nicht als Sollbilder aufgenommen.
- Rechenwege: LinReg exakt wie 2-VAR STATS; PropReg a = Σxy/Σx²; RecipReg Gerade in 1/x; LnReg Gerade in ln x (a Achsenabschnitt, b Steigung); PwrReg Gerade in ln x und ln y; ExpReg und expReg Gerade in x und ln y; Quadratic/Cubic über die Normalgleichungen mit R². Prüfwert: ExpReg für {0…4}, {10,14,23,35,48} ergibt a = 9.8752598923, b = 1.4998307325 wie Bild 41-190.
- `RegEQ→` f(x) oder g(x) speichert die Gleichung für die Funktionstabelle (Schritt 6e); bis dahin ohne sichtbare Wirkung.
- Nach IMG_5223–5230: QuadraticReg hat die Formelzeile `y=ax^2+bx+c` und den Titel `QuadReg:L1,L2,1`; RecipReg `y=a/x+b` und `a/x+b:L1,L2,1`. Prüfwerte für (1;3), (2;5), (4;8): QuadReg a = −0.166666667, b = 2.5, c = 0.6666666667; RecipReg a = −6.285714286, b = 9, r² = 0.909774436. StatVars nach einer Regression: Regressionswerte, dann n, x̄, Sx, σx, ȳ, Sy … maxX, minY, maxY (IMG_5229, IMG_5230; Bild 42-191 pixelgenau, damit sind auch σ und ȳ am Handbuch bestätigt).
- **[offen]** Titel und Formelzeile für PropReg, CubicReg, LnReg, PwrReg, expReg nach demselben Muster gebildet; ob x'( und y'( nach einer Regression in StatVars stehen; die Verteilungen fehlen noch.

## 2.20 Verteilungen (Schritt 6d, Stand 14.12.2026)

Quellen: Handbuch S. 33–34 (Beschreibung), S. 42–43 (Beispiel, Bilder 42-196 … 43-203), Gerätefotos IMG_5231–5245.

- Aufruf: `2nd` `data`, `▶` zum Reiter DISTR, Eintrag wählen. Alle sieben Einträge sind bedienbar.
- Rechenkern in `eval/stats.ts`, geprüft in `test/verteilung.test.ts`.

**Seiten**

| Verteilung | Seite 1 | Feldseiten | Abschluss |
|---|---|---|---|
| Normalpdf | – | `x=` (leer), `mean=mu=` (0), `sigma=` (1) | CALC → Ergebnisseite |
| Normalcdf | – | Seite A: `mean=mu=` (0), `sigma=` (1); Seite B: `LOWERBnd=` (⁻1E99), `UPPERBnd=` (1E99) | CALC → Ergebnisseite |
| invNormal | – | `area=` (1), `mean=mu=` (0), `sigma=` (1) | CALC → Ergebnisseite |
| Binomialpdf/-cdf | `x: SINGLE LIST ALL` | `TRIALS=n=` (1), `p(SUCCESS)=` (1); bei SINGLE zusätzlich `x=` (0) | SINGLE: CALC → Ergebnisseite; LIST/ALL: Listenseite |
| Poissonpdf/-cdf | `x: SINGLE LIST` | `mean=mu=` (1); bei SINGLE zusätzlich `x=` | wie Binomial |

- In Klammern die Vorbelegung (IMG_5232, 5237, 5240, 5242, 5244, 5245). Feldinhalte bleiben bis zum Reset erhalten (IMG_5235).
- Seite 1 (Bild 43-198, IMG_5231): Optionen ab x = 23, 80, 120; SINGLE vorgewählt; die Auswahl wandert mit dem Cursor; `enter` oder `▼` führt weiter.
- Feldseiten (Bild 43-199): Titel mit Zusatz (`Binomialpdf  LIST`, zwei Leerstellen), Inhalt direkt hinter der Beschriftung. Beim Betreten eines gefüllten Feldes steht der Cursor als Block auf dem ersten Zeichen, die erste Ziffer ersetzt den alten Wert (IMG_5235). Nach dem Tippen steht der Cursor hinter dem Text, 8 Pixel breit, 1 Pixel links vom Schreibpunkt. `enter`/`▼` nächstes Feld, danach CALC bzw. die nächste Seite; `▲` zurück.
- Bei ALL steht unten links invertiert `0≤n≤49` (IMG_5235).
- Listenseite (Bild 43-200): `xLIST:` (ab x = 17) und `SAVE  TO:`, Optionen ab x = 71, 95, 119, Vorbelegung L1 und L2, Schaltfläche CALC. Ergebnis im Listen-Bildschirm; Markierung bei LIST auf dem ersten Wert der x-Liste (Bild 43-201), bei ALL auf dem ersten Wert der Zielliste (IMG_5236).
- Ergebnisseite (IMG_5234, IMG_5243): Titel, `VALUE=` mit dem Wert in voller Länge (13 Stellen; kleine Werte mit Exponent: `4.230370987868E⁻5`), Leerzeile, `STORE: No x y z t a b c d`, unten links `SOLVE AGAIN`, unten rechts `QUIT`. SOLVE AGAIN führt zur ersten Seite der Verteilung, QUIT zurück zum Ausgangsbildschirm; der Wert wird vorher in der gewählten Variablen gespeichert.
- Zellen im Listen-Bildschirm: kleine Werte in Exponentialschreibweise, wenn diese mehr gültige Stellen zeigt als die gekürzte Dezimalzahl; Nullen am Ende der Mantisse entfallen (IMG_5236: `1.1E⁻8`, `3.299E⁻7`, `4.7E⁻6`, `4.23E⁻5`). Das Handbuch-Bild 43-201 zeigt `4.230E⁻5`; das Gerät geht vor, der Test für dieses Bild hat deshalb eine Toleranz.
- Unterste Zeile des Listen-Bildschirms und Summenzeile (Bild 43-203): Wert in voller Länge; reicht er über den Bildrand, endet er mit `…` (IMG_5236: `L1(1)=0.0000000109951162…`).
- Fehler: keine nichtnegative ganze Zahl → `Input must be non-negative Integer`; ALL mit n > 49 → `TRIALS: Enter 0≤n≤49`; sigma ≤ 0 → `Enter sigma>0`; area außerhalb 0…1 → `Enter 0≤area≤1`; LOWER > UPPER → `Bounds: Enter LOWER≤UPPER` (Handbuch S. 66–70).
- Die mittlere Schrift der Assistenten hat ein eigenes G (in `SINGLE`). Das kleine v (in `invNormal`) ist vom Foto IMG_5244 abgelesen.
- Listenseite bei ALL (IMG_5249): Leerzeile, `SAVE FOR 0≤x≤n`, darunter `SAVE TO: L1 L2 L3` mit L1 vorgewählt, CALC.
- Ergebnisseite, am Gerät geprüft (Philipp 14.12., IMG_5248): `▼` von STORE nach unten, `▶` wechselt zwischen SOLVE AGAIN und QUIT, SOLVE AGAIN führt zur ersten Seite der Verteilung.
- **[offen]** Grenze, ab der VALUE mit Exponent erscheint; ob x von Binomial und Poisson dasselbe Feld ist und ob mu/sigma zwischen den Normal-Funktionen geteilt werden; Fehlertext bei leerer x-Liste; genaue Pixel der Feldseiten ohne Handbuch-Bild.

## 2.21 Funktionstabelle (Schritt 6e, 14.12.2026)

Quelle: Handbuch S. 51–53, Bilder 52-243 … 54-255 und 42-192 … 42-194 (alle 16 pixelgenau).

- Taste `table`: Menü `FUNCTION TABLE` mit `1:Add/Edit Func`, `2:f(`, `3:g(` (Bild 53-250).
- `f(` und `g(` fügen den Funktionsaufruf in die Rechenzeile ein; `f(8)` liefert den Wert, die Variable x bleibt unverändert (Bild 53-251). Nicht definierte Funktion → `Invalid function` (HB S. 76).
- Add/Edit Func: Seite `f(x)=`, dann Seite `g(x)=`, jeweils Rechenzeile in großer Schrift (MathPrint), Pfeile ▲▼ in der rechten Spalte. Die Klammern von `f(x)` sind die geraden der Textschrift. `enter`/`▼` weiter, `▲` zurück, `clear` leert die Funktion, `2nd quit` zum Hauptbildschirm. Beim Öffnen steht der Cursor am Zeilenanfang.
- Zu lange Funktion (Bild 42-192): Ausschnitt bis Spalte 175, dahinter ein Dreieck (12 Zeilen, ab Spalte 175, zwei Zeilen über den Ziffern beginnend); um das Dreieck ist ein Bereich freigestellt.
- TABLE SETUP (Bild 52-244): Titel `TABLE  SETUP` (zwei Leerstellen), Felder `Start=` und `Step=`, Zeile `Auto` (x = 1) und `x = ?` (x = 66), Schaltfläche CALC. `enter`/`▼` weiter; in der Auswahlzeile `◀▶` wählen, `enter` übernimmt und springt auf CALC. Werte bleiben bis zum Reset erhalten (Vorbelegung 0, 1, Auto).
- Tabelle (Bilder 53-246, 54-255): Trennlinien in Spalte 63 und 128, Kopfzeile (kursives x ab 25; `f(x)` mit f ab 81, Klammern ab 87/103, x ab 94; `g(x)` mit hohem g ab 141, Klammern ab 148/164, x ab 155), drei Zeilen ab 13/25/37, Markierung 60 breit auf dem x-Wert, unten `x=` und der markierte Wert.
- Auto: x = Start + Zeile · Step, `▲▼` rollen unbegrenzt. x = ?: drei Zeilen; Wert tippen, `enter` trägt ein und geht eine Zeile weiter, in der dritten Zeile bleibt die Markierung stehen (Bild 53-249); Werte lassen sich überschreiben.
- `clear` in der Tabelle führt zurück zu TABLE SETUP (Handbuch S. 52), `2nd quit` zum Hauptbildschirm.
- Regression mit RegEQ→f(x)/g(x): die Gleichung wird mit den angezeigten Koeffizienten als Rechenzeile gespeichert (Bild 42-192 zeigt den Anfang `9.8752598…`).
- Am Gerät geprüft (IMG_5263–5267, Philipp 14.12.): Bei x = ? ist die Tabelle anfangs leer, die markierte leere Zelle ist ein dauerhaft schwarzer Balken (kein Blinken), unten steht `x=`. Ein Rechenfehler erscheint in der Zelle als `Error`. Ist nur f definiert, bleibt die dritte Spalte ohne Kopf.
- `▶` setzt die Markierung auf den Funktionswert derselben Zeile, nicht weiter als bis zur letzten belegten Spalte; unten steht dann `f(x)=Wert` (IMG_5266). `◀` zurück. In den Funktionsspalten ist keine Eingabe möglich.
- Die Regressionsgleichung wird mit voller Stellenzahl gespeichert (IMG_5267: Zeilenende `…00000001`). Ist die Zeile nach links verschoben, steht direkt hinter `f(x)=` ein nach links zeigendes Dreieck.
- **[offen]** Genaue Pixel der Zeile `f(x)=Wert` und des linken Dreiecks; Schreibweise der Regressionsgleichung außer LinReg; die letzten Stellen der Koeffizienten weichen vom Gerät ab (Gerät 1.5000000000001, App 1.5); `◀▶≈` auf einem Tabellenwert; Zeichen ▸ in der Statusleiste von Bild 53-247; `▲` im Feld Start.

## 2.22 Ausdruck auswerten: `2nd` `table` (Schritt 6f, 14.12.2026)

Quelle: Handbuch S. 66–67, Bilder 67-328 … 67-336 (alle 9 pixelgenau).

- `2nd` `table` öffnet die Seite `Expr=` (große Schrift, gerades x im Wort). Ist der Ausdruck leer, steht in der dritten Zeile `Enter Expression`. Rechts unten Pfeil ▼, kein Pfeil ▲.
- Übernahme (Handbuch S. 66): Steht in der Rechenzeile ein Term, wird er nach `Expr=` übernommen; ist im Protokoll ein Eintrag markiert, dieser. Sonst bleibt der zuletzt eingegebene Ausdruck stehen (Bild 67-333), bis zum Reset.
- `enter`/`▼`: Für jede im Ausdruck verwendete Variable folgt eine Seite `x=…` mit dem gespeicherten Wert (Pfeile ▲▼). `clear` leert, `enter` speichert den Wert in der Variablen und geht weiter; `▲` zurück. Nach der letzten Variablen wird der Ausdruck berechnet und erscheint mit Ergebnis im Protokoll des Hauptbildschirms (Bild 67-332). Ohne Variablen sofort.
- `2nd quit` führt zum Hauptbildschirm.
- Cursor am Ende eines Feldes in großer Schrift (Block mit hellem Pfeil): Pfeil mit den Zeilenbreiten 1,2,3,4,5,5,4,3,2,1 (Bilder 67-331, 67-334), eine Spalte schmaler als bisher vom Foto abgelesen.
- Wurzel in kleiner Schrift (Zähler eines Ergebnisbruchs, Bild 67-332): dieselbe kräftige Form wie in großer Schrift (Striche 2 Pixel).
- Komplexe Ergebnisse: Brüche werden dezimal gezeigt (IMG_5175), ganzzahlige Wurzelvielfache bleiben stehen: `4√10+3√5i` (Bild 67-336). Der Randabstand einer Wurzel am Ende steht hinter dem i.
- Das Zeichen ▸ in der Statusleiste (Bilder 67-329, 67-335, 53-247) zeigt die laufende Mehrfachbelegung einer Taste an (x→y→z, π→e→i).
- Am Gerät geprüft (IMG_5268, IMG_5269): √(−2) im Modus a+bi ergibt `√2i`; die Variablen werden in der Reihenfolge ihres ersten Auftretens abgefragt (bei `z+x` zuerst z).
- **[offen]** Cursor beim Öffnen eines vorhandenen Ausdrucks; ob `▼` in der letzten Variablen rechnet (jetzt nur `enter`); Wurzeln mit Nenner und Vielfache von π in komplexen Ergebnissen (jetzt dezimal).

## 2.23 Matrizen (Schritt 7a, 14.12.2026)

Quellen: Handbuch S. 54–56, Bilder 55-256 … 56-268 (12 Bilder; 11 pixelgenau, 55-256 mit 40 Pixeln Abweichung, siehe unten), Gerätefotos IMG_5271–5275.

- `2nd` `math` öffnet das Menü NAMES / MATH / EDIT. `◀` vom ersten Reiter springt auf EDIT. Der Reiter EDIT steht eine Spalte weiter links, solange er gewählt ist (55-256 gegen 56-260).
- NAMES: `[A]`, `[B]`, `[C]`, `[Ans]`, `[I2]`, `[I3]`; hinter einer definierten Matrix steht die Größe (`[A] 2×2`, IMG_5272). Auswahl fügt den Namen in die Rechenzeile ein. Namen in eckigen Klammern stehen im Menü zwei Spalten weiter links als normaler Text.
- MATH: `Determinant` → `det(`, `ᵀ Transpose` → `ᵀ`, `Inverse` → kleines `⁻¹` ohne Zeilenerhöhung (Bild 56-264), `ref reduced` → `ref(`, `rref reduced` → `rref(`.
- EDIT: Matrix wählen → Größenseite (Bild 55-257): Titel `MATRIX [A]`, `ROWS:` und `COLUMNS:` je `1 2 3` (Optionen ab x = 71, 85, 99), Schaltfläche `MATRIX EDITOR` (invertiert ohne Rand oben und links). Vorgewählt ist die aktuelle Größe, sonst 1×1 (IMG_5271).
- Matrix-Bildschirm (Bilder 56-259, 56-263, 56-265): Klammern in Spalte 0 und 2 + 63·Spaltenzahl, Zeilen ab 1 mit 13 Pixeln Abstand, Werte in kleiner Schrift rechtsbündig (Spaltenende 59 + 63·k), Markierung 55 breit ab 6 + 63·k. Unten `A(2,2)=Wert`. Beim Bearbeiten endet die Klammer eine Zeile früher und die Trennlinie liegt in Zeile 51; beim Ergebnis Zeile 50, und der Name `Ans(1,1)=` ist dunkel hinterlegt.
- Bearbeiten: Wert tippen (einzeilige Eingabe wie im Listen-Bildschirm); `enter` übernimmt und geht zur nächsten Zelle in Leserichtung, die Pfeile übernehmen und bewegen in ihre Richtung. `2nd quit` zum Hauptbildschirm.
- Rechnen: Matrix ± Matrix, Matrix × Matrix, Zahl × Matrix, −Matrix, Matrix², ganzzahlige Potenz, det, ᵀ, ⁻¹, ref, rref. Zellen sind reelle Zahlen, gerechnet wird exakt (Brüche bleiben Brüche: Inverse von 1 2 / 3 4 = −2 1 / 3⁄2 −1⁄2).
- Ein Matrix-Ergebnis steht in `[Ans]` und erscheint sofort im Matrix-Bildschirm (IMG_5274); dort bewegen die Pfeile die Markierung, Eingaben sind gesperrt. Ein Zahlenergebnis (det) erscheint normal im Protokoll.
- Fehler: `Dimension mismatch` (IMG_5275), `Undefined` (Matrix nicht definiert), `Singular matrix`, `Invalid data type` (Matrix in einer Zahlenfunktion, Division).
- Matrizen bleiben gespeichert; Reset löscht sie.
- Am Gerät geprüft (IMG_6147–6153, 25.12.2026): EDIT hat drei Einträge mit `3:` (das Handbuch-Bild 55-256 zeigt `3↓`, das Gerät geht vor) und zeigt wie NAMES die Größe. Pfeile bewegen die Markierung in ihre Richtung (`▼` von (1,1) nach (2,1)); `enter` geht in Leserichtung weiter. Die Tastenfolge `1 ▼ 2 ▼ 3 ▼ 4 ▼` aus dem Handbuch passt dazu nicht. Ein Matrix-Ergebnis erzeugt im Protokoll einen Eintrag mit dem Ergebnis `[Ans]`. NAMES zeigt `[Ans] 2×2`. Eine 3×3-Matrix füllt die Bildbreite, wie gebaut.
- Die Menüs matrix und vector lassen sich direkt aus dem Matrix-Bildschirm öffnen (Handbuch S. 57).
- `◀▶≈` auf einer Zelle zeigt den Bruch in der untersten Zeile als Dezimalzahl, wie im Listen-Bildschirm (Philipp 30.12.); für Vektoren ebenso angenommen.
- **[offen]** Verhalten beim Verkleinern; Pivotwahl bei ref; das Malkreuz der Größenangabe ist vom Foto abgelesen.

## 2.24 Vektoren (Schritt 7b, 25.12.2026)

Quelle: Handbuch S. 56–59, Bilder 58-269 … 59-280 (12 Bilder; 11 pixelgenau, 58-269 mit 40 Pixeln Abweichung wegen `3↓`, wie bei den Matrizen).

- `2nd` `EE` öffnet das Menü NAMES (`[u]`, `[v]`, `[w]`, `[Ans]`) / MATH (`DotProduct` → `DotP(`, `CrossProduct` → `CrossP(`, `norm magnitude` → `norm(`) / EDIT.
- EDIT: Dimensionsseite (Bild 58-270): Titel `VECTOR [u]`, `DIMENSION: 1 2 3` (Optionen ab x = 87, 101, 115), Schaltfläche `VECTOR EDITOR` (eine Spalte weiter links als andere Schaltflächen).
- Vektor-Bildschirm (Bilder 58-271, 58-275): wie eine Matrix mit einer Zeile; unten `u2=Wert`. Die Namen u, v, w haben dort eigene Buchstabenformen und laufen proportional (Index ab x = 11 bei u, 9 bei v). Ergebnis: `Ans1=` dunkel hinterlegt.
- Rechnen: Vektor ± Vektor, Zahl × Vektor, Matrix × Vektor (Vektor als Spalte), DotP, CrossP, norm; exakt (norm([2 3]) = √13). `[Ans]` ist das letzte Matrix- oder Vektor-Ergebnis.
- Fehler: `Dimension mismatch`, `Undefined`, `Invalid data type` (z. B. Vektor × Vektor).
- Am Gerät geprüft (IMG_6154–6156): Das Menü zeigt `[u] dim=1`; das w im Vektor-Bildschirm ist 10 Pixel breit (Index ab x = 13) und nach der Nahaufnahme gezeichnet; `CrossP` mit Vektoren verschiedener Dimension meldet `Invalid dimension` (zwei Zeilen, kleines d).
- **[offen]** Kreuzprodukt zweier zweidimensionaler Vektoren (jetzt mit z = 0 gerechnet, Ergebnis dreidimensional).

## 2.25 Numerischer Gleichungslöser: `2nd` `sin` (Schritt 7c, 25.12.2026)

Quelle: Handbuch S. 59–60, Bilder 59-281 … 60-290 (alle 10 pixelgenau).

- Gleichungsseite (Bild 59-281): zwei gepunktete Felder mit `=` dazwischen, beginnend in Spalte 2; darunter `Enter equation` / `to solve.`, solange beide Seiten leer sind; Pfeil ▼. Die Gleichung ist ein fester Knoten mit linker und rechter Seite: `▶` am Ende der linken Seite springt nach rechts, der Cursor kann die Gleichung nicht verlassen, `clear` leert beide Seiten. Die Gleichung bleibt bis zum Reset gespeichert.
- `enter`/`▼`: für jede Variable in der Reihenfolge ihres Auftretens eine Seite `EDIT VARIABLE IF NEEDED` mit `x=Wert` (Bild 59-284, Inhalt ab Zeile 13). Die erste Eingabe ersetzt den angezeigten Wert. `enter` speichert und geht weiter, `▲` zurück.
- Danach `SELECT SOLUTION VAR` (Bild 60-287): `SOLVE FOR:` und die Variablen ab x = 83 mit 3 Pixeln Abstand; die Auswahl wandert mit dem Cursor; `enter`/`▼` weiter.
- `ENTER SOLUTION BOUNDS` (Bild 60-288): Textzeile `SOLVE ON [LOWER,UPPER]:`, Felder `LOWER=` und `UPPER=` ab x = 9 (Vorbelegung ⁻1E99 und 1E99), Schaltfläche SOLVE.
- Lösungsseite (Bilder 60-289, 60-290): Titel `NUMERIC SOLVER SOLUTION`, `b=Wert` in großer Schrift mit fester Grundlinie (Ziffern in den Zeilen 23–36), 13 Stellen, reicht bis an den Bildrand; unten `LEFT-RIGHT=` und die Differenz beider Seiten. `◀▶≈` schaltet auf den Bruch um, wenn die Lösung ein Bruch mit kleinem Nenner ist, der die Gleichung genau erfüllt. Die Lösung steht danach in der Variablen.
- Verfahren (`eval/solve.ts`): Sekantenschritte vom Startwert (dem gespeicherten Wert der Lösungsvariablen), sonst Suche nach einem Vorzeichenwechsel in wachsenden Schritten innerhalb der Grenzen, dann Regula falsi. Das Verfahren des Geräts ist nicht dokumentiert; bei mehreren Lösungen kann die App eine andere finden als das Gerät.
- Am Gerät geprüft (IMG_6157–6159, Philipp 25.12.): keine Lösung → `No sign change found. Try new guess.` (drei Zeilen). `clear` leert nur die Seite der Gleichung, in der der Cursor steht; beim Öffnen steht er links. Eine Lösung, die länger ist als die Zeile, endet nach ganzen Zeichen mit einem Dreieck (`x=⁻1.4142135623▸`). Vom Startwert −5 findet x² = 2 die negative Lösung, LEFT-RIGHT = 0. Nach der Lösung folgt mit `enter` die Seite `NUMERIC SOLVER` mit `SOLVE AGAIN` (pulsiert) und `QUIT` in der dritten Zeile.
- 1÷x = 0 mit Startwert 0: `Max iterations reached. Try new guess.` (IMG_6411). Nach einer Mehrfachtaste (x, π …) schließt der erste Pfeil nur die Auswahl ab; von der linken zur rechten Seite braucht es dann zweimal `▶` (Philipp 30.12.; HB-Bild 59-282 ebenso). Ohne Mehrfachtaste (`5 ▶`) springt schon der erste Druck auf die rechte Seite (Philipp 30.12.). Gilt für alle Eingabezeilen.
- **[offen]** genaue Pixel des Dreiecks auf der Lösungsseite; Verfahren bei mehreren Lösungen.

## 2.26 Polynom-Löser: `2nd` `cos` (Schritt 7d, 25.12.2026)

Quelle: Handbuch S. 60–61, Bilder 60-291 … 61-298 (alle 8 pixelgenau).

- Menü `POLY SOLVER` mit `1:ax²+bx+c=0` und `2:ax³+bx²+cx+d=0` (x kursiv, Exponenten klein und hochgestellt).
- Koeffizientenseiten `a=`, `b=`, `c=` (`d=`): große Schrift ab Zeile 12, Pfeile ▲▼, kein Titel. Die Koeffizienten sind die Variablen a, b, c, d: ihr Wert wird angezeigt, die erste Eingabe ersetzt ihn, `enter`/`▼` speichert. Nach dem letzten Koeffizienten wird gerechnet. a = 0 → `Highest degree coefficient cannot be zero.`
- Lösungsseiten (Bilder 61-295, 61-296): Titel = die Gleichung in mittlerer Schrift, darunter `x1=…` in großer Schrift (Grundlinie Zeile 39). Lösungen reell oder komplex, unabhängig vom Modus. `◀▶≈` schaltet das Zahlenformat der Lösung um.
- Grad 2 exakt über die Lösungsformel, zuerst die Lösung mit +√. Grad 3: eine reelle Nullstelle numerisch, dann Grad 2; ist die Nullstelle ein Bruch mit kleinem Nenner, der die Gleichung genau erfüllt, wird exakt weitergerechnet.
- Seite STORE (Bild 61-297): ohne Titel; je Lösung `STORE x1:` mit `No x y z t` (ab x = 77, 103, 121, 137, 153), darunter `QuadEQ→:` mit `No f(x) g(x)` (ab 77, 103, 140); Schaltfläche STORE zwei Spalten weiter links als üblich.
- Danach bei Grad 2 die Scheitelpunktform (Bild 61-298): Titel `FORM:  a(x−h)²+k=0`, Zeilen `a=`, `h=`, `k=`, unten `SOLVE AGAIN` (pulsiert, wenn gewählt) und `QUIT`. SOLVE AGAIN führt zum Menü, QUIT zum Hauptbildschirm.
- Grad 3 am Gerät geprüft (IMG_6160–6164, 25.12.): x³−6x²+11x−6 liefert x1=3, x2=2, x3=1 (reelle Lösungen von groß nach klein). Die Seite STORE hat vier Zeilen (`STORE x1:` … `STORE x3:`, `CubicEQ→:`), darunter direkt `SOLVE AGAIN` und `QUIT`; eine Schaltfläche STORE und eine weitere Seite gibt es nicht. `▼` führt von der letzten Zeile auf SOLVE AGAIN.
- Gespeichert wird bei Grad 3 mit `enter` auf QUIT (IMG_6185), nicht schon beim Auswählen (IMG_6166).
- Komplexe Lösungen (IMG_6408, 6409, x³ − 1 = 0): reelle Lösung zuerst; der Realteil bleibt ein Bruch, der Imaginärteil ist dezimal (`x2=⁻1/2+0.8660254…i`). Zu lange Lösungen verschieben `▶` und `◀` um je 12 Spalten, `x2=` bleibt stehen; rechts ▶, links ◀. Die letzten Stellen (0.866025404) sind nicht fotografiert, für Grad 2 ist dasselbe angenommen.
- Ist a beim Öffnen 0, meldet das Gerät `Highest degree coefficient cannot be zero.`, bevor a eingegeben ist (HB S. 76, Philipp 30.12.); nach `clear` steht `a=0`. Umgesetzt, wenn a beim Öffnen 0 ist.
- **[offen]** ob `▼` im letzten Koeffizienten rechnet (jetzt ja).

## 2.27 Gleichungssysteme: `2nd` `tan` (Schritt 7e, 25.12.2026)

Quelle: Handbuch S. 61–64, Bilder 62-299 … 64-319 (alle 21 pixelgenau).

- Menü `SYSTEM SOLVER` mit `1:2x2 Linear EQs` und `2:3x3 Linear Sys`.
- Eingabe 2×2 (Bild 62-300): zwei Zeilen `( a)x + ( b)y= c` in kleiner Schrift, Zeilen ab 1 und 13. Ein negativer zweiter Koeffizient steht als `- ( |b|)` (Bild 62-301). Markiert ist das Klammerpaar samt Wert (55 Spalten).
- Eingabe 3×3 (Bild 63-308): erweiterte Matrix mit Klammern, gepunkteten Linien bei x = 48 und 96, durchgezogener Linie bei x = 144; Werte rechtsbündig an 47, 95, 143, 191; Markierung 43 Spalten breit.
- Beide: Schaltfläche `SOLVE` rechts in Zeile 39, Linie in Zeile 51, darunter der Wert der markierten Zelle bzw. die laufende Eingabe (klassische Zeile). Alle Werte beginnen bei 0.
- Tasten wie im Matrix-Bildschirm: `enter` übernimmt und geht in Leserichtung weiter, nach dem letzten Wert auf SOLVE; Pfeile bewegen die Markierung, `▼` aus der letzten Zeile führt auf SOLVE. `enter` auf SOLVE rechnet.
- Lösungsseiten: Titel `LINEAR SYSTEM SOLUTION`, `x=…`, `y=…`, `z=…` in großer Schrift (Grundlinie 37), Brüche gestapelt. `◀▶≈` schaltet die Lösung auf Dezimalzahl; ist sie zu lang, endet sie mit einem Dreieck bei x = 183 (Bild 62-303). Die Lösungen werden in x, y, z gespeichert.
- Unendlich viele Lösungen: erst die Seite `INFINITE SOLUTIONS` (Bild 64-315), dann die geschlossene Form (`x=4-2y-3z`, `y=y`, `z=z`).
- Letzte Seite: `SOLVE AGAIN` und `QUIT` in Zeile 27, Markierung 13 Zeilen hoch (Bild 62-306); SOLVE AGAIN führt zum Menü. Die gleiche Lage gilt jetzt für die Seite des numerischen Lösers (2.25).
- Markierung der vierten Spalte (3×3): 147…189, damit die rechte Klammer frei bleibt (abgeleitet aus Spalte 1; Pixelfehler oben rechts am 25.12. behoben).
- Am Gerät geprüft (IMG_6165–6172, Philipp 25.12.):
  - 2×2: Zwischen den beiden Summanden liegt ein eigenes Vorzeichenfeld. Nach dem ersten Wert steht die Markierung auf `+`; erst das nächste `enter` führt zum zweiten Wert (deshalb nennt das Handbuch `1/3 enter enter`).
  - Die Markierung der rechten Seite reicht vom Gleichheitszeichen bis zum Rand (148…191); im 3×3 liegt sie in der vierten Spalte zwischen Linie und Klammer (147…189).
  - Die eingegebenen Werte stehen beim nächsten Aufruf wieder da; 2×2 und 3×3 haben getrennte Werte (bis zum Reset).
  - x+y=1, x+y=1 meldet `INFINITE SOLUTIONS`.
  - Polynom-Löser Grad 3: Auswahl `x` bei `STORE x1:` und danach `2nd quit` speichert nicht (x behält den alten Wert).
  - Vorzeichenfeld (IMG_6173–6176): das Zeichen ist 8 Spalten breit markiert, unten steht `Press [+] or [-]`. Nur die Tasten `+` und `−` wirken; `(-)` und Ziffern tun nichts, `enter` geht weiter zum zweiten Wert.
  - `−` im Vorzeichenfeld setzt das Minus und springt zum zweiten Wert (IMG_6177).
  - Keine Lösung (IMG_6182): eine einzige Seite ohne Titel mit `NO SOLUTION` (Zeile 14, ab Spalte 62 ±1), unten `SOLVE AGAIN` und `QUIT`, nur der Pfeil nach oben.
  - Polynom-Löser Grad 3: gespeichert wird mit `enter` auf `QUIT` (IMG_6185: x = 3).
- **[offen]** direkt getippter negativer zweiter Wert (jetzt wird er zu `- ( |b|)`); Schreibweise der geschlossenen Form bei Brüchen; negativer erster Koeffizient (jetzt `(-2)x`); ob bei Grad 3 auch `enter` auf SOLVE AGAIN speichert (jetzt ja).
