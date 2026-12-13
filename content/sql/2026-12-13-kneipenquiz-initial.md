# Lieferbericht: Kneipenquiz (Grundbestand)

- **Datum:** 13.12.2026
- **SQL-Datei:** `content/sql/2026-12-13-kneipenquiz-initial.sql`
- **Kategorie-ID:** `kneipenquiz`
- **Titel:** „Kneipenquiz“
- **Sprache:** Deutsch (`de-DE`)
- **Status:** Datei erstellt, **nicht** in die Anwendungs-DB importiert. Übernahme durch den
  Betreiber im Admin-Backend (`/admin/sql`, erst Testlauf, dann Ausführen) oder in pgAdmin.

## 1. Idee und Rubrikenkonzept

Das Kneipenquiz bildet einen klassischen Quizabend am Tresen nach: kurze Fragen, bei denen
die ganze Runde mitraten kann, und Rubriken, die sich wie typische Quizrunden anfühlen.
Bewusst nah am Alltag und mit Augenzwinkern, damit es sich von den Themen „Allgemeinwissen“
und „Popkultur“ abhebt. Die Rubrikennamen tragen dafür einen Aufhänger.

| Rubrik-ID         | Name                     | Inhalt                                               |
| :---------------- | :----------------------- | :--------------------------------------------------- |
| `prost`           | Prost! Getränke & Tresen | Bier, Wein, Spirituosen, Cocktails, Kneipenkultur    |
| `anpfiff`         | Anpfiff: Sport           | Fußball, Olympia, Darts, Kneipen- und Fernsehsport   |
| `ohrwurm`         | Ohrwurm: Musik           | Partyhits, Schlager, Evergreens, Eurovision          |
| `flimmerkiste`    | Flimmerkiste: Film & TV  | Kinoklassiker, Serien, deutsches Fernsehen           |
| `fernweh`         | Fernweh: Länder & Städte | Hauptstädte, Flüsse, Währungen, Erdkunde-Klassiker   |
| `typisch-deutsch` | Typisch deutsch          | Bräuche, Orte, Erfindungen, Bundesländer, Skat       |
| `abgekuerzt`      | Abgekürzt                | „Wofür steht …?“ – Alltags-, Firmen- und Kunstwörter |
| `kurioses`        | Kurioses & Rekorde       | Tierfakten, Rekorde, verblüffendes Weltwissen        |

Acht Rubriken sorgen dafür, dass bei jeder Reglerstellung drei Rubriken nicht auf dem Brett
stehen und die Spaltenauswahl von Partie zu Partie wechselt.

**Mögliche weitere Rubriken für spätere Lieferungen:** „Essen & Imbiss“, „Werbung & Marken“,
„Redewendungen“, „Zahlen bitte!“ (Schätz- und Zahlenfragen), „Jahrzehnte: 80er/90er“,
„Promis & Klatsch“.

## 2. Umfang

- **Rubriken:** 8
- **Fragen:** 72, je Rubrik genau eine Frage pro Stufe 1–9
- **Stufen:** `level = source_level = difficulty_score = Ausgangsstufe`, Bewertungszähler 0
- **Frage-IDs:** `<präfix>-<zufällige Lieferungskennung>-<stufe>`, z. B. `prost-4430d3-1`

Der Grundbestand ist bewusst schlank: Er macht das Thema in allen Reglerstellungen spielbar,
für viel Abwechslung zwischen Partien braucht es aber weitere Fragen je Stufe
(Zielgröße laut `content/README.md`: rund 11 Fragen je Rubrik und Stufe).

## 3. Fragen und Antworten

### Rubrik 1: Prost! Getränke & Tresen (`prost`)

1. **Stufe 1:** _Wie heißt das große Volksfest, das jedes Jahr auf der Münchner Theresienwiese gefeiert wird?_
   - **Antwort:** Oktoberfest
   - **Hinweis:** Auch „Wiesn“ gilt.
2. **Stufe 2:** _Wie heißt das Mischgetränk aus Bier und Zitronenlimonade, das vor allem in Süddeutschland so genannt wird?_
   - **Antwort:** Radler
   - **Hinweis:** In Norddeutschland auch „Alsterwasser“; beides gilt.
3. **Stufe 3:** _Welche Spirituose ist die Basis eines klassischen Mojitos?_
   - **Antwort:** Rum
   - **Hinweis:** Klassisch weißer Rum.
4. **Stufe 4:** _Welche vier Zutaten erlaubt das deutsche Reinheitsgebot für Bier, wenn man die Hefe mitzählt?_
   - **Antwort:** Wasser, Malz, Hopfen und Hefe
   - **Hinweis:** Der Text von 1516 nennt nur Gerste, Hopfen und Wasser; Hefe war noch nicht als Zutat bekannt.
5. **Stufe 5:** _Aus welcher Pflanze wird Tequila gebrannt?_
   - **Antwort:** Blaue Agave
   - **Hinweis:** Agave tequilana; „Agave“ genügt.
6. **Stufe 6:** _Welche Rebsorte ist in Deutschland nach Rebfläche die meistangebaute?_
   - **Antwort:** Riesling
7. **Stufe 7:** _Welche Bamberger Bierspezialität erhält ihren Geschmack durch Malz, das über Buchenholzfeuer gedarrt wird?_
   - **Antwort:** Rauchbier
   - **Hinweis:** Bekanntestes Beispiel: Aecht Schlenkerla Rauchbier.
8. **Stufe 8:** _Wie heißt der runde Tragebehälter, mit dem der Köbes in Köln mehrere Kölschstangen auf einmal serviert?_
   - **Antwort:** Kranz
   - **Hinweis:** Auch „Kölschkranz“.
9. **Stufe 9:** _Wie heißt der Arbeitsschritt, bei dem Champagnerflaschen schrittweise gedreht und schräg gestellt werden, damit sich die Hefe im Flaschenhals sammelt?_
   - **Antwort:** Rütteln
   - **Hinweis:** Französisch „Remuage“; beides gilt.

### Rubrik 2: Anpfiff: Sport (`anpfiff`)

1. **Stufe 1:** _Wie viele Spieler einer Fußballmannschaft stehen zu Spielbeginn auf dem Platz, Torwart eingeschlossen?_
   - **Antwort:** Elf
2. **Stufe 2:** _Wie viele Ringe zeigt die olympische Flagge?_
   - **Antwort:** Fünf
3. **Stufe 3:** _In welcher Sportart spricht man von „Strike“ und „Spare“?_
   - **Antwort:** Bowling
4. **Stufe 4:** _Welcher Sprinter lief 2009 in Berlin die 100 Meter in 9,58 Sekunden?_
   - **Antwort:** Usain Bolt
5. **Stufe 5:** _Wer schoss im WM-Finale 2014 gegen Argentinien das Siegtor für Deutschland?_
   - **Antwort:** Mario Götze
   - **Hinweis:** In der 113. Minute, Endstand 1:0 n. V.
6. **Stufe 6:** _In welcher Sportart wird um den Stanley Cup gespielt?_
   - **Antwort:** Eishockey
   - **Hinweis:** Meisterpokal der nordamerikanischen NHL.
7. **Stufe 7:** _Welcher Schachweltmeister verlor 1997 einen Wettkampf gegen den IBM-Rechner Deep Blue?_
   - **Antwort:** Garri Kasparow
   - **Hinweis:** Auch die Schreibweise Kasparov gilt.
8. **Stufe 8:** _Wie viele Punkte zählt beim Darts ein Treffer ins innere Bullseye?_
   - **Antwort:** 50
   - **Hinweis:** Der äußere grüne Ring (Single Bull) zählt 25.
9. **Stufe 9:** _Welcher Verein wurde in der ersten Bundesliga-Saison 1963/64 Deutscher Meister?_
   - **Antwort:** 1. FC Köln

### Rubrik 3: Ohrwurm: Musik (`ohrwurm`)

1. **Stufe 1:** _Welche Band aus Liverpool sang „Yellow Submarine“?_
   - **Antwort:** The Beatles
2. **Stufe 2:** _Wie viele Luftballons besingt Nena in ihrem Hit von 1983?_
   - **Antwort:** 99
3. **Stufe 3:** _Welche Sängerin landete 2013 mit „Atemlos durch die Nacht“ einen Dauerbrenner?_
   - **Antwort:** Helene Fischer
4. **Stufe 4:** _Mit welchem Lied gewann Lena 2010 den Eurovision Song Contest?_
   - **Antwort:** Satellite
5. **Stufe 5:** _Mit welchem Lied gewann ABBA 1974 den Eurovision Song Contest?_
   - **Antwort:** Waterloo
6. **Stufe 6:** _Welcher Sänger nahm „Ein Stern (… der deinen Namen trägt)“ ursprünglich auf, bevor er es 2007 mit DJ Ötzi zum Hit machte?_
   - **Antwort:** Nik P.
7. **Stufe 7:** _Welche Kölner Band singt „Viva Colonia“?_
   - **Antwort:** Höhner
8. **Stufe 8:** _Wer sang 1975 „Wann wird’s mal wieder richtig Sommer?“_
   - **Antwort:** Rudi Carrell
9. **Stufe 9:** _Wie lautete der Geburtsname von Freddie Mercury?_
   - **Antwort:** Farrokh Bulsara

### Rubrik 4: Flimmerkiste: Film & TV (`flimmerkiste`)

1. **Stufe 1:** _Wie heißt die gelbe Zeichentrickfamilie aus Springfield?_
   - **Antwort:** Die Simpsons
2. **Stufe 2:** _Welche Krimireihe läuft seit 1970 sonntagabends im Ersten?_
   - **Antwort:** Tatort
3. **Stufe 3:** _Welcher Schauspieler spielte in „Titanic“ (1997) den Jack Dawson?_
   - **Antwort:** Leonardo DiCaprio
4. **Stufe 4:** _Welcher Schauspieler verkörperte James Bond im ersten offiziellen Kinofilm „James Bond jagt Dr. No“?_
   - **Antwort:** Sean Connery
5. **Stufe 5:** _Wie heißt die Kneipe, in der Homer Simpson sein Duff-Bier trinkt?_
   - **Antwort:** Moe’s Taverne
   - **Hinweis:** Im Original „Moe’s Tavern“.
6. **Stufe 6:** _Wie heißt das Café, in dem sich die Clique in der Serie „Friends“ trifft?_
   - **Antwort:** Central Perk
7. **Stufe 7:** _Wer moderierte die erste Sendung von „Wetten, dass..?“ im Jahr 1981?_
   - **Antwort:** Frank Elstner
8. **Stufe 8:** _Wie heißt die US-Sitcom, die in einer Bostoner Bar spielt und deren Titelsong „Where Everybody Knows Your Name“ heißt?_
   - **Antwort:** Cheers
9. **Stufe 9:** _Wie heißt das Lokal, das Humphrey Bogart als Rick im Film „Casablanca“ betreibt?_
   - **Antwort:** Rick’s Café Américain
   - **Hinweis:** „Rick’s Café“ genügt.

### Rubrik 5: Fernweh: Länder & Städte (`fernweh`)

1. **Stufe 1:** _In welcher Stadt steht der Eiffelturm?_
   - **Antwort:** Paris
2. **Stufe 2:** _Welches europäische Land hat die Umrisse eines Stiefels?_
   - **Antwort:** Italien
3. **Stufe 3:** _Mit welcher Währung bezahlt man in der Schweiz?_
   - **Antwort:** Schweizer Franken
4. **Stufe 4:** _Welcher Fluss fließt durch Wien, Budapest und Belgrad?_
   - **Antwort:** Donau
5. **Stufe 5:** _Wie heißt die Hauptstadt von Australien?_
   - **Antwort:** Canberra
   - **Hinweis:** Häufige Falschantwort: Sydney.
6. **Stufe 6:** _In welchem Land liegt die Wüstenstadt Timbuktu?_
   - **Antwort:** Mali
7. **Stufe 7:** _Welcher Binnenstaat Asiens grenzt nur an Russland und China?_
   - **Antwort:** Mongolei
8. **Stufe 8:** _Welcher Regierungssitz gilt mit rund 3600 Metern Höhe als der höchstgelegene der Welt?_
   - **Antwort:** La Paz
   - **Hinweis:** Bolivien; verfassungsmäßige Hauptstadt ist Sucre.
9. **Stufe 9:** _Welche beiden Staaten sind die einzigen doppelten Binnenländer der Welt, also nur von Binnenländern umgeben?_
   - **Antwort:** Liechtenstein und Usbekistan
   - **Hinweis:** Beide Namen sind für die volle Punktzahl nötig.

### Rubrik 6: Typisch deutsch (`typisch-deutsch`)

1. **Stufe 1:** _Welches Berliner Wahrzeichen mit Quadriga steht am Pariser Platz?_
   - **Antwort:** Brandenburger Tor
2. **Stufe 2:** _An welchem Datum wird der Tag der Deutschen Einheit gefeiert?_
   - **Antwort:** 3. Oktober
3. **Stufe 3:** _Wie nennt man die „fünfte Jahreszeit“, die am 11.11. um 11:11 Uhr beginnt?_
   - **Antwort:** Karneval
   - **Hinweis:** Auch Fasching oder Fastnacht gelten.
4. **Stufe 4:** _An welchem Fluss liegt der Loreley-Felsen?_
   - **Antwort:** Rhein
5. **Stufe 5:** _Zu welchem Bundesland gehört die Insel Sylt?_
   - **Antwort:** Schleswig-Holstein
6. **Stufe 6:** _Wie viele Karten erhält beim Skat jeder der drei Spieler?_
   - **Antwort:** Zehn
   - **Hinweis:** 32 Karten: 3 × 10, zwei liegen im Skat.
7. **Stufe 7:** _Wie heißt die Landeshauptstadt von Rheinland-Pfalz?_
   - **Antwort:** Mainz
8. **Stufe 8:** _In welcher Stadt soll Herta Heuwer 1949 die Currywurst erfunden haben?_
   - **Antwort:** Berlin
   - **Hinweis:** Ihr Imbiss stand in Charlottenburg.
9. **Stufe 9:** _Welcher schwäbische Erfinder entwickelte 1958 den Spreizdübel aus Kunststoff?_
   - **Antwort:** Artur Fischer

### Rubrik 7: Abgekürzt (`abgekuerzt`)

1. **Stufe 1:** _Wofür steht die Abkürzung „z. B.“?_
   - **Antwort:** zum Beispiel
2. **Stufe 2:** _Wofür steht die Abkürzung „Pkw“?_
   - **Antwort:** Personenkraftwagen
3. **Stufe 3:** _Wofür steht die Abkürzung „ADAC“?_
   - **Antwort:** Allgemeiner Deutscher Automobil-Club
4. **Stufe 4:** _Wofür steht die Abkürzung „GmbH“?_
   - **Antwort:** Gesellschaft mit beschränkter Haftung
5. **Stufe 5:** _Aus welchem Namen und welcher Stadt setzt sich der Firmenname „Haribo“ zusammen?_
   - **Antwort:** Hans Riegel, Bonn
6. **Stufe 6:** _Wofür steht die Abkürzung „NATO“?_
   - **Antwort:** North Atlantic Treaty Organization
   - **Hinweis:** Deutsch: Organisation des Nordatlantikvertrags.
7. **Stufe 7:** _Wofür steht das Kunstwort „Radar“?_
   - **Antwort:** Radio Detection and Ranging
8. **Stufe 8:** _Wofür steht das Kunstwort „Laser“?_
   - **Antwort:** Light Amplification by Stimulated Emission of Radiation
   - **Hinweis:** Sinngemäß auf Deutsch genügt: Lichtverstärkung durch stimulierte Emission von Strahlung.
9. **Stufe 9:** _Wofür stand „Hapag“ im Namen der Reederei Hapag-Lloyd ursprünglich?_
   - **Antwort:** Hamburg-Amerikanische Packetfahrt-Actien-Gesellschaft
   - **Hinweis:** Schreibweise mit „Aktien“ gilt ebenfalls.

### Rubrik 8: Kurioses & Rekorde (`kurioses`)

1. **Stufe 1:** _Wie viele Beine hat eine Spinne?_
   - **Antwort:** Acht
2. **Stufe 2:** _Welches ist das größte heute lebende Tier der Erde?_
   - **Antwort:** Blauwal
3. **Stufe 3:** _Welches ist das schnellste Landtier der Welt?_
   - **Antwort:** Gepard
4. **Stufe 4:** _Welche Farbe hat der Flugschreiber, die sogenannte Blackbox, in der Regel?_
   - **Antwort:** Orange
   - **Hinweis:** Signalfarbe, damit er nach einem Absturz leichter gefunden wird.
5. **Stufe 5:** _Wie viele Herzen hat ein Oktopus?_
   - **Antwort:** Drei
6. **Stufe 6:** _Welches Lebensmittel wurde in ägyptischen Gräbern nach Jahrtausenden noch genießbar gefunden, weil es bei richtiger Lagerung kaum verdirbt?_
   - **Antwort:** Honig
7. **Stufe 7:** _Auf welchem Planeten unseres Sonnensystems dauert eine Umdrehung um die eigene Achse länger als ein Umlauf um die Sonne?_
   - **Antwort:** Venus
   - **Hinweis:** Rotation etwa 243 Erdtage, Umlauf etwa 225 Erdtage.
8. **Stufe 8:** _Gegen welches Sultanat führte Großbritannien 1896 den kürzesten bekannten Krieg der Geschichte, der weniger als eine Stunde dauerte?_
   - **Antwort:** Sansibar
   - **Hinweis:** Britisch-Sansibarischer Krieg, etwa 38 bis 45 Minuten.
9. **Stufe 9:** _Welches Beuteltier hinterlässt würfelförmigen Kot?_
   - **Antwort:** Wombat

## 4. Quellen

Die Fragen beruhen auf allgemein dokumentierten Fakten (u. a. Deutsches Weininstitut für
Rebflächen, Deutscher Brauer-Bund zum Reinheitsgebot, offizielle Ergebnisse von FIFA, World
Athletics, ESC und DFB, gängige Nachschlagewerke für Erdkunde, Abkürzungen und Tierfakten).
Zeitabhängige Angaben sind mit Jahr eingegrenzt.

**Zur Moderation offen bzw. bewusst mit Hinweis versehen:**

- Reinheitsgebot: Der Text von 1516 nennt keine Hefe; die Frage fragt ausdrücklich „mit Hefe“.
- Currywurst: Die Erfindung durch Herta Heuwer in Berlin ist die verbreitete Lesart, der
  Ursprung wird gelegentlich auch Hamburg zugeschrieben. Formulierung daher „soll … haben“.
- Honig aus ägyptischen Gräbern ist eine oft zitierte, aber anekdotische Angabe.
- Stufen sind redaktionelle Ausgangswerte und werden über „Fragen bewerten“ kalibriert.

## 5. Prüfergebnis

Geprüft in einer **isolierten Wegwerf-PostgreSQL** (Docker, `postgres:17-alpine`) mit
aktuellen Migrationen, nicht gegen die Anwendungs-DB:

- Datei ausgeführt: 1 Kategorie, 8 Rubriken, 72 Fragen angelegt.
- Datei erneut ausgeführt: identischer Bestand und identische Positionen, keine Duplikate.
- Pool über `postgresRepository(...).pool('kneipenquiz')` gelesen: `validateQuestionPool` ok.
- `fittingRubrics`: alle 8 Rubriken bedienen jede Reglerstellung 1–5 lückenlos.
- `drawBoard`: je Reglerstellung 50 Ziehungen, alle erfolgreich.
- Konflikttest (gleiche ID, andere Antwort): bricht mit „ID-Konflikt“ ab, Bestand unverändert.
- Admin-Backend-Prüfung `prepareScript` akzeptiert die Datei.
