# Fragen-Workflow: bessere Fragen schreiben und prüfen

Neue Quizfragen entstehen nicht in einem Rutsch, sondern in einem Ablauf mit getrennten Rollen.
Mehrere Agenten schreiben, prüfen Fakten, suchen Dubletten und schätzen die Schwierigkeit
unabhängig voneinander. Was angenommen wird, entscheidet am Ende ein getestetes Skript, nicht
ein Agent. Derselbe Ablauf prüft auch vorhandene Fragen.

## Bausteine

| Baustein                                                                                    | Aufgabe                                                                    |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [`content/quiz-qualitaet/richtlinien.md`](../content/quiz-qualitaet/richtlinien.md)         | Regeln für gute Fragen; Grundlage für Schreiber und Prüfer                 |
| [`content/quiz-qualitaet/klassiker.json`](../content/quiz-qualitaet/klassiker.json)         | Abgedroschene Fakten, die tabu sind; frei erweiterbar                      |
| [`content/quiz-qualitaet/schwierigkeit.json`](../content/quiz-qualitaet/schwierigkeit.json) | Maßstab Stufe ↔ Anteil der Teams, mit Ankerfragen zur Kalibrierung         |
| `npm run questions -- <befehl>` (`scripts/questions/`)                                      | Korpus, Format- und Dublettenprüfung, Auswertung, SQL-Erzeugung            |
| [`.claude/workflows/quizfragen.js`](../.claude/workflows/quizfragen.js)                     | Claude-Code-Workflow, der die Agenten steuert                              |
| [Skill create-jeopardy-questions](../.github/skills/create-jeopardy-questions/SKILL.md)     | Derselbe Ablauf für andere Agenten (Codex, Copilot) ohne Workflow-Werkzeug |

Arbeitsdateien liegen in `content/.work/` und sind nicht versioniert. Versioniert wird nur
die fertige SQL-Lieferung mit Bericht in `content/sql/`.

## Ablauf im Modus „erzeugen“ (je Rubrik)

1. **Vorbereiten.** `korpus` sammelt alle bekannten Fragen aus JSON-Seeds, SQL-Lieferungen und
   optional der Live-API. `export` legt den Bestand der Rubrik ab.
2. **Schreiben.** Drei Schreiber teilen sich die Stufen 1–3, 4–6 und 7–9. Sie arbeiten nach den
   Richtlinien, meiden Klassiker und Bestand und schreiben 50 % (Stufe 1–4) bis 100 % (Stufe 7–9) mehr Entwürfe als nötig.
3. **Zusammenführen.** `zusammenfuehren` vergibt Schlüssel und erzeugt zusätzlich eine blinde
   Fassung ohne Stufe. `pruefen` meldet Formatfehler, Klassiker-Treffer und textähnliche Fragen
   im Bestand und in der eigenen Lieferung.
4. **Bewerten,** sechs Agenten parallel:
   - **Dubletten und Klassiker:** bestätigt oder verwirft die Verdachtsfälle der Vorprüfung, sucht
     per grep nach derselben Tatsache in anderen Worten und vergibt einen Klassiker-Wert von 0 bis 3.
   - **Fakten und Verständlichkeit,** zwei Agenten: prüfen per Websuche, ob die Lösung stimmt und
     eindeutig ist, ob die Frage beim Vorlesen verständlich ist und zur Rubrik passt. Urteil:
     ok, korrigieren oder verwerfen.
   - **Schwierigkeit,** drei Agenten: Moderation, Statistik und Quizteam schätzen **blind**, ohne
     die beabsichtigte Stufe, den Anteil der Teams, die die Antwort wissen. Kalibriert wird an den
     Ankerfragen, danach folgt ein paarweiser Abgleich der eigenen Schätzungen.
5. **Auswerten.** `auswerten` entscheidet deterministisch (`scripts/questions/evaluate.ts`).

## Wie die Auswertung entscheidet

- **Verworfen:** Formatfehler, Dublette, Klassiker-Wert ab 2 oder Faktenurteil „verwerfen“.
- **Korrigiert:** Korrekturen der Faktenprüfung werden übernommen und erneut formal geprüft.
- **Stufe:** Median der drei Anteilsschätzungen, umgerechnet mit der Skala aus
  `schwierigkeit.json`. Weicht sie von der Stufe des Schreibers ab, gilt die Bewertung.
- **Reserve:** Fragen ohne vollständige Urteile oder mit stark uneinigen Bewertern (Spanne ab
  vier Stufen) sowie alles über dem Ziel je Stufe. Bevorzugt werden frische, unstrittige Fragen.
- **Fehlbestand:** Stufen, die das Ziel nicht erreichen, stehen im Bericht. Ein weiterer Lauf
  füllt sie.

Bekannte Grenze: Die drei Bewerter laufen auf demselben Modell und liegen oft sehr nah
beieinander; ihre Fehler sind also nicht unabhängig. Im ersten Prüflauf stuften sie die
Ausgangsstufen im Schnitt etwa zwei Stufen leichter ein. Die Schreiber werden deshalb darauf
hingewiesen, und für die Stufen 7–9 entstehen mehr Entwürfe (Faktor 2 statt 1,5).

Warum das trägt: Ein einzelnes Modell schätzt absolute Schwierigkeit ungenau, vergleicht aber
recht zuverlässig. Deshalb gibt es feste Anker, drei unabhängige Blickwinkel, den Median statt
eines Einzelurteils und eine Markierung bei Uneinigkeit. Echte Spielerbewertungen aus
„Fragen bewerten“ korrigieren die Stufe danach weiter. Sobald genug davon vorliegen, sollten die
Anker in `schwierigkeit.json` durch Fragen mit belegter Stufe ersetzt werden.

## Ausführen mit Claude Code

Je Rubrik ein Lauf, etwa 12 Agenten. Beispiel:

```text
Workflow quizfragen mit args:
{
  "modus": "erzeugen",
  "thema": "kneipenquiz",
  "themaTitel": "Kneipenquiz",
  "rubrik": "prost",
  "rubrikName": "Prost! Getränke & Tresen",
  "rubrikBeschreibung": "Bier, Wein, Spirituosen, Cocktails, Brauerei- und Kneipenkultur …",
  "ziel": 11
}
```

| Argument                                     | Bedeutung                                                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `modus`                                      | `erzeugen` (Standard) oder `pruefen`                                                            |
| `thema`, `themaTitel`                        | Kategorie-ID und Anzeigename                                                                    |
| `rubrik`, `rubrikName`, `rubrikBeschreibung` | Pflicht beim Erzeugen; die Beschreibung nennt Unterthemen und Zuschnitt                         |
| `ziel`                                       | Fragen je Rubrik und Stufe einschließlich Bestand (Standard 11)                                 |
| `api`                                        | z. B. `http://localhost:3001`: Live-Bestand statt Dateistand als Korpus                         |
| `lauf`                                       | Namenszusatz für das Arbeitsverzeichnis, etwa für einen zweiten Lauf                            |
| `zusatz`                                     | Liste früherer `angenommen.json`, die als Bestand zählen, solange sie noch nicht geliefert sind |

Ergebnis: `content/.work/<thema>/<rubrik>/bericht.md` und `angenommen.json`.

**Bestand prüfen:** `{"modus": "pruefen", "thema": "kneipenquiz"}`, optional mit `rubrik`. Der
Bericht unter `content/.work/<thema>/pruefung-alle/bericht.md` empfiehlt, welche Fragen gelöscht,
umgestuft oder umformuliert werden sollten. Die Datenbank bleibt unverändert; Änderungen erfolgen
im Admin-Backend. Für viele Löschungen auf einmal
erzeugt `npm run questions -- bereinigung --dir content/.work/<thema>/pruefung-alle --datum <JJJJ-MM-TT>`
ein Skript für `/admin/sql`. Es löscht nur Fragen, die noch wortgleich gespeichert sind,
erledigt offene Meldungen zu ihnen und bricht ab, bevor eine Rubrik unter fünf Fragen fällt.
Ersatzfragen deshalb vorher einspielen.

## Aus den Läufen eine Lieferung machen

Parallele Läufe kennen nur den Bestand, den sie beim Start bekommen. Deshalb vor der Lieferung
alle angenommenen Fragen gemeinsam prüfen:

```bash
W=content/.work/kneipenquiz
npm run questions -- korpus
npm run questions -- gesamt --out $W/gesamt/kandidaten.json $W/*/angenommen.json
npm run questions -- pruefen $W/gesamt/kandidaten.json
```

Treffer der Art `dublette` in `lieferung` sind dieselbe Tatsache in zwei Rubriken. Eine davon mit
`--ohne <rubrik/key>` beim erneuten `gesamt` herausnehmen und die Gründe notieren. Fehlstellen
füllt ein Nachlauf mit `"lauf": "nachlauf"` und der Gesamtdatei als `zusatz`. Dann:

```bash
npm run questions -- sql --thema kneipenquiz --datum 2026-12-13 --zweck erweiterung \
  --ohne-rubriken $W/gesamt/kandidaten.json $W/*-nachlauf/angenommen.json
```

Die IDs sind Inhaltshashes (`<rubrik>-q<hash>`): Erneutes Erzeugen ergibt dieselben IDs, und
unabhängige Lieferungen kollidieren nicht. Danach greifen die Regeln aus der
[Agent-Anleitung](content-authoring-handoff.md): erst Testlauf in `/admin/sql`, dann ausführen.

## Ohne Claude Code

Andere Agenten folgen denselben Schritten von Hand (siehe Skill). Entscheidend ist die Trennung:
Schreiber, Prüfer und Bewerter sind getrennte Durchgänge, die Bewerter lesen nur
`kandidaten-blind.json`, und jedes Urteil wird als Datei geschrieben und mit
`npm run questions -- format <datei>` geprüft. `auswerten` und `sql` laufen wie oben.

## Dateiformate

Alle Dateien sind JSON mit einem Feld `art`. Die Prüfung steht in `scripts/questions/files.ts`.

| Datei                    | `art`        | Inhalt                                                                                              |
| ------------------------ | ------------ | --------------------------------------------------------------------------------------------------- |
| `entwurf-<band>.json`    | `entwurf`    | `questions[]`: `level`, `question`, `answer`, `note`, `begruendung`                                 |
| `kandidaten.json`        | `kandidaten` | `topicId`, `rubrics[]`, `questions[]` mit `key` und `rubricId`                                      |
| `dubletten.json`         | `dubletten`  | `urteile[]`: `key`, `dublette`, `dubletteVon?`, `klassiker` (0–3), `grund?`                         |
| `fakten-<n>.json`        | `fakten`     | `urteile[]`: `key`, `urteil` (ok/korrigieren/verwerfen), `frage?`, `antwort?`, `hinweis?`, `grund?` |
| `stufen-<bewerter>.json` | `stufen`     | `bewerter`, `urteile[]`: `key`, `anteil` (0–100)                                                    |
