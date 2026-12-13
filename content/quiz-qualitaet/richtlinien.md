# Richtlinien für gute Quizfragen

Gilt für alle Themen, besonders fürs Kneipenquiz. Schreibende und prüfende Agenten im
[Fragen-Workflow](../../docs/fragen-workflow.md) arbeiten nach dieser Datei. Wer die Regeln
schärfen will, ändert sie hier und nicht im Workflow.

## Die Runde, für die wir schreiben

Teams aus drei bis fünf Leuten, gemischtes Alter, in einer Kneipe. Die Moderation liest die
Frage **einmal laut** vor, es gibt kein Handy und etwa 30 Sekunden Bedenkzeit. Die Musterlösung
muss die Moderation ohne Nachschlagen werten können.

## 1. Frisch statt Klassiker

Die häufigste Kritik an Quizfragen lautet: „Kenn ich schon.“ Fragen, die in jedem
Kneipenquiz, jeder „Wusstest du?“-Liste oder jedem Quizbuch stehen, sind wertlos, egal wie
gut sie formuliert sind.

- Nichts aus [`klassiker.json`](klassiker.json), auch nicht umformuliert oder umgedreht.
  „Welches Land hat die Hauptstadt Canberra?“ ist derselbe Klassiker.
- Keine Standardrekorde (größtes, höchstes, schnellstes, kleinstes …), außer mit
  ungewöhnlichem Blickwinkel.
- Gute Quellen für frische Fragen:
  - Entstehung und Herkunft (Namen, Marken, Redewendungen, Erfindungen)
  - Zusammenhänge („Was haben X und Y gemeinsam?“ mit eindeutiger Lösung)
  - Alltag und Region
  - Jüngere Ereignisse mit Jahreszahl (Stand 2025)
  - Bekannte Dinge von der unbekannten Seite
- Bekanntes darf vorkommen, aber mit neuem Dreh: nicht „Wer sang Bohemian Rhapsody?“,
  sondern eine Frage, bei der man um die Ecke denken muss.

## 2. Eine Frage, eine Antwort

- Die Musterlösung ist **eindeutig** und kurz, meist 1–4 Wörter.
- Gleichwertige Varianten, Schreibweisen und Toleranzen gehören in den Hinweis, z. B.
  „Auch ‚Alsterwasser‘ gilt.“ oder „± 2 Jahre gelten als richtig.“
- Zahlen und Jahreszahlen nur mit festgelegter Toleranz oder wenn die Zahl allgemein
  gerundet bekannt ist.
- Keine Fragen mit mehreren gleich richtigen Antworten. Wo eine Liste gefragt ist, sind es
  höchstens zwei Teile, und der Hinweis sagt, ob beide nötig sind.

## 3. Beim ersten Hören verständlich

- Höchstens etwa 180 Zeichen, ein Hauptsatz plus höchstens ein Nebensatz.
- Keine Verneinungen („Welches Land ist **nicht** …“), keine Auswahllisten, keine Verweise
  auf Bilder oder „folgende“.
- Die Antwort steht nicht schon in der Frage, auch nicht als Wortteil.
- Keine Fangfragen und keine Wortspiele, deren Lösung Ansichtssache ist.
- Fachbegriffe nur, wenn die Zielstufe sie voraussetzt.

## 4. Schwierigkeit kommt vom Wissen, nicht von der Formulierung

- Die Stufe misst, **wie viele Teams die Antwort wissen**. Maßstab und Ankerfragen stehen
  in [`schwierigkeit.json`](schwierigkeit.json).
- Eine schwere Frage ist schwer, weil wenige das wissen, nicht weil die Frage verschachtelt
  ist.
- Gute schwere Fragen sind **erratbar**: Ein Hinweis in der Frage lässt Teams kombinieren
  („Der Name dieser Stadt bedeutet ‚Pferdefurt‘ …“).
- Leichte Fragen sind trotzdem nicht banal: Die ganze Runde soll mitraten wollen.

## 5. Stimmt das wirklich?

- Nur gesicherte, nachprüfbare Fakten. Bei Zweifel lieber weglassen.
- Keine Mythen als Fakten (Goldfisch-Gedächtnis, Napoleons Größe), außer ausdrücklich als
  Mythos gefragt.
- Zeitabhängiges mit Jahr oder „Stand 2025“ eingrenzen. Keine Rekorde ohne Stand.
- „Gilt als“ und „soll“ nur, wo die Quellenlage tatsächlich strittig ist. Die Musterlösung
  muss trotzdem eindeutig sein.
- In `begruendung` steht der Kernfakt mit Quelle in einem Satz (z. B. „Laut Deutschem
  Weininstitut 2024 …“).

## 6. Passend und abwechslungsreich

- Die Frage gehört erkennbar in ihre Rubrik.
- Unterthemen streuen: höchstens zwei Fragen je Person, Werk oder Ereignis in einer
  Lieferung.
- Nicht zehnmal dieselbe Frageform („Wie heißt …?“) hintereinander.

## 7. Sprache und Ton

- Deutsch mit echten Umlauten und ß, typografische Anführungszeichen „…“, Frage endet mit „?“.
- Kneipentauglich, gern mit Augenzwinkern.
- Keine Herabsetzung von Gruppen, kein Tagespolitik-Streit, keine Tragödien als Pointe.

## Beispiele

| Schwach                                                     | Warum                  | Besser                                                                                                             |
| ----------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Wie heißt die Hauptstadt von Australien?                    | Klassiker              | Streichen. Frischer: In welcher Stadt tagte das australische Parlament bis 1927? (Melbourne, Stufe 7)              |
| Wie viele Herzen hat ein Oktopus?                           | Klassiker              | Welche Farbe hat das Blut von Tintenfischen, weil es Kupfer statt Eisen transportiert? (Blau, Stufe 6)             |
| Welches Land ist nicht Mitglied der EU: Norwegen, Schweden? | Verneinung und Auswahl | Welches skandinavische Land stimmte 1972 gegen den EG-Beitritt und 1994 gegen den EU-Beitritt? (Norwegen, Stufe 5) |
| Welcher Fluss ist der längste, der in Deutschland fließt?   | Antwort strittig       | Rubrik oder Frage so eingrenzen, dass es genau eine Lösung gibt.                                                   |
