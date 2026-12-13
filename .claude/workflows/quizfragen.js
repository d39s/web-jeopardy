export const meta = {
  name: 'quizfragen',
  description: 'Quizfragen je Rubrik erzeugen oder Bestand prüfen: Entwurf, Dubletten, Fakten, blinde Schwierigkeitsbewertung',
  whenToUse:
    'Neue Fragen für eine Rubrik schreiben lassen (modus "erzeugen") oder vorhandene Fragen eines Themas auf Klassiker, Dubletten, Fakten und Stufe prüfen (modus "pruefen"). Ablauf und Argumente: docs/fragen-workflow.md.',
  phases: [
    { title: 'Vorbereiten', detail: 'Korpus bauen, Bestand exportieren' },
    { title: 'Schreiben', detail: 'drei Schreiber, je ein Stufenband' },
    { title: 'Zusammenführen', detail: 'Entwürfe zusammenführen, automatische Prüfung' },
    { title: 'Bewerten', detail: 'Dubletten, Fakten, drei blinde Stufenbewerter' },
    { title: 'Auswerten', detail: 'deterministische Entscheidung und Bericht' },
  ],
}

// Argumente (siehe docs/fragen-workflow.md):
// { modus: 'erzeugen' | 'pruefen', thema, themaTitel, rubrik, rubrikName, rubrikBeschreibung,
//   ziel = 11, api?, lauf?, zusatz?: string[] }
const A = args || {}
const modus = A.modus === 'pruefen' ? 'pruefen' : 'erzeugen'
if (!A.thema) throw new Error('Argument "thema" fehlt.')
if (modus === 'erzeugen' && (!A.rubrik || !A.rubrikName || !A.rubrikBeschreibung))
  throw new Error('Im Modus "erzeugen" sind rubrik, rubrikName und rubrikBeschreibung Pflicht.')
const ziel = A.ziel || 11
const dir = `content/.work/${A.thema}/${modus === 'pruefen' ? 'pruefung-' : ''}${A.rubrik || 'alle'}${A.lauf ? '-' + A.lauf : ''}`
const CLI = 'npm run -s questions --'
const Q = 'content/quiz-qualitaet'
const themaTitel = A.themaTitel || A.thema
const korpusArgs = [A.api ? `--api ${A.api}` : '', ...(A.zusatz || []).map((f) => `--zusatz ${f}`)].join(' ').trim()

const RAHMEN = `Du arbeitest im Repository web-jeopardy (Arbeitsverzeichnis = Repo-Wurzel) am Fragen-Workflow,
beschrieben in docs/fragen-workflow.md. Thema: „${themaTitel}“ (ID ${A.thema})${A.rubrik ? `, Rubrik ${A.rubrikName ? `„${A.rubrikName}“ ` : ''}(ID ${A.rubrik})` : ''}.
Arbeitsverzeichnis des Laufs: ${dir}. Werkzeuge: \`${CLI} <befehl>\`. Verändere keine Dateien außerhalb von ${dir},
keine Datenbank und kein Git. Alle Texte auf Deutsch mit echten Umlauten.`

const KEYS = {
  type: 'array',
  items: {
    type: 'object',
    properties: { key: { type: 'string' }, stufe: { type: 'integer' } },
    required: ['key', 'stufe'],
  },
}

// ---------------------------------------------------------------------------------------------
phase('Vorbereiten')
const exportZiel = modus === 'pruefen' ? `${dir}/kandidaten.json` : `${dir}/bestand.json`
const prep = await agent(
  `${RAHMEN}

Bereite den Lauf vor und führe nacheinander aus:
1. \`${CLI} korpus --out ${dir}/korpus.json ${korpusArgs}\`
2. \`${CLI} export --thema ${A.thema}${A.rubrik ? ` --rubrik ${A.rubrik}` : ''} --out ${exportZiel} --korpus ${dir}/korpus.json\`
${modus === 'pruefen' ? `3. \`${CLI} pruefen ${dir}/kandidaten.json --korpus ${dir}/korpus.json\`` : ''}
Der export-Befehl gibt eine JSON-Zeile mit "bestand" (Schlüssel "rubrik/stufe" → Anzahl) und "keys" ([key, stufe]) aus.
Gib zurück: bestand als Liste {rubrik, stufe, anzahl} und keys als Liste {key, stufe}, unverändert aus der Ausgabe.
Wenn ein Befehl scheitert, beschreibe den Fehler in "fehler".`,
  {
    label: 'vorbereiten',
    effort: 'low',
    schema: {
      type: 'object',
      properties: {
        bestand: {
          type: 'array',
          items: {
            type: 'object',
            properties: { rubrik: { type: 'string' }, stufe: { type: 'integer' }, anzahl: { type: 'integer' } },
            required: ['rubrik', 'stufe', 'anzahl'],
          },
        },
        keys: KEYS,
        fehler: { type: 'string' },
      },
      required: ['bestand', 'keys'],
    },
  },
)
if (!prep || prep.fehler) throw new Error(`Vorbereitung gescheitert: ${prep ? prep.fehler : 'kein Ergebnis'}`)

let keys = prep.keys

// ---------------------------------------------------------------------------------------------
if (modus === 'erzeugen') {
  phase('Schreiben')
  const vorhanden = {}
  for (const b of prep.bestand) if (b.rubrik === A.rubrik) vorhanden[b.stufe] = b.anzahl
  // Überschuss, weil Klassiker, Dubletten und Faktenfehler wegfallen und die Bewerter Stufen verschieben.
  const entwurf = {}
  for (let stufe = 1; stufe <= 9; stufe++) {
    const fehlt = Math.max(0, ziel - (vorhanden[stufe] || 0))
    // Schreiber überschätzen die Schwierigkeit erfahrungsgemäß; hohe Stufen brauchen mehr Überschuss.
    const faktor = stufe >= 7 ? 2 : stufe >= 5 ? 1.7 : 1.5
    // Bei kleinem Bedarf trifft ein knapper Überschuss die Stufe oft gar nicht; daher mindestens sechs.
    entwurf[stufe] = fehlt ? Math.max(6, Math.ceil(fehlt * faktor) + 1) : 0
  }
  const baender = [
    { name: 'leicht', stufen: [1, 2, 3] },
    { name: 'mittel', stufen: [4, 5, 6] },
    { name: 'schwer', stufen: [7, 8, 9] },
  ].filter((b) => b.stufen.some((s) => entwurf[s] > 0))
  log(`Ziel ${ziel} je Stufe; Entwürfe je Stufe: ${JSON.stringify(entwurf)}`)

  const geschrieben = await parallel(
    baender.map((band) => () => {
      const auftrag = band.stufen.filter((s) => entwurf[s] > 0).map((s) => `Stufe ${s}: ${entwurf[s]} Fragen`).join(', ')
      return agent(
        `${RAHMEN}

Du schreibst neue Quizfragen für die Rubrik „${A.rubrikName}“: ${A.rubrikBeschreibung}

Auftrag: ${auftrag}. Genau diese Anzahl je Stufe.

Lies zuerst vollständig:
- ${Q}/richtlinien.md – verbindliche Regeln für gute Fragen.
- ${Q}/schwierigkeit.json – Maßstab: Stufe = Anteil der Teams, die die Antwort wissen. Ziele für jede Frage
  bewusst auf die Mitte des Anteilsbereichs ihrer Stufe. Achtung, gemessene Erfahrung aus früheren Läufen:
  Schreiber überschätzen die Schwierigkeit im Schnitt um zwei Stufen, weil Teams kombinieren und raten. Was dir
  wie Stufe 7 vorkommt, wissen oft 40 % der Teams (Stufe 4–5). Stufe 7–9 heißt wirklich: höchstens jedes
  achte Team kommt darauf.
- ${Q}/klassiker.json – diese Fakten sind tabu, auch umformuliert oder umgedreht.
- ${dir}/bestand.json – vorhandene Fragen dieser Rubrik; keine davon erneut abfragen.
Der Gesamtbestand aller Themen liegt in ${dir}/korpus.json (über 2000 Fragen, groß). Suche darin per grep
nach der Antwort, wenn du vermutest, dass eine Tatsache schon abgefragt wird, und nimm dann eine andere.

Vorgehen:
1. Sammle zuerst 12–20 Unterthemen der Rubrik und verteile die Fragen darüber (höchstens zwei Fragen je Person,
   Werk oder Ereignis). Andere Schreiber übernehmen die übrigen Stufenbänder; ${band.name === 'leicht' ? 'du hast die leichten Stufen' : band.name === 'mittel' ? 'du hast die mittleren Stufen' : 'du hast die schweren Stufen'}.
2. Frisch statt abgedroschen: Wenn eine Tatsache in Quizbüchern, „Wusstest du?“-Listen oder anderen Kneipenquiz
   häufig vorkommt, ersetze sie. Lieber ein überraschender Blickwinkel auf Bekanntes als Obskures.
3. Schreibe nur Fakten, deren du dir sicher bist. Für Zahlen, Jahre, Rekorde und alles nach 2020 prüfe per
   WebSearch, wenn du unsicher bist. In "begruendung" steht der Kernfakt mit Quelle in einem Satz.
4. Akzeptierte Varianten, Toleranzen und Moderationshinweise gehören in "note" (sonst null).
5. Schreibe die Datei ${dir}/entwurf-${band.name}.json im Format
   {"art":"entwurf","questions":[{"level":<1-9>,"question":"…?","answer":"…","note":null|"…","begruendung":"…"}]}
   und prüfe sie mit \`${CLI} format ${dir}/entwurf-${band.name}.json\`; korrigiere, bis sie gültig ist.
6. Lies deine Fragen zum Schluss einmal so, als würdest du sie laut vorlesen, und bessere holprige Stellen nach.

Gib die Datei und die Anzahl je Stufe zurück.`,
        {
          label: `schreiben:${band.name}`,
          phase: 'Schreiben',
          schema: {
            type: 'object',
            properties: {
              datei: { type: 'string' },
              jeStufe: { type: 'array', items: { type: 'object', properties: { stufe: { type: 'integer' }, anzahl: { type: 'integer' } }, required: ['stufe', 'anzahl'] } },
            },
            required: ['datei', 'jeStufe'],
          },
        },
      )
    }),
  )
  const dateien = geschrieben.filter(Boolean).map((g) => g.datei)
  if (dateien.length < baender.length) log(`Achtung: ${baender.length - dateien.length} Schreiber ohne Ergebnis; ihre Stufen fehlen in diesem Lauf.`)
  if (!dateien.length) throw new Error('Kein Entwurf geschrieben.')

  phase('Zusammenführen')
  const merged = await agent(
    `${RAHMEN}

Führe nacheinander aus:
1. \`${CLI} zusammenfuehren --thema ${A.thema} --rubrik ${A.rubrik} --name "${A.rubrikName}" --out ${dir}/kandidaten.json ${dateien.join(' ')}\`
2. \`${CLI} pruefen ${dir}/kandidaten.json --korpus ${dir}/korpus.json\`
Schritt 1 gibt eine JSON-Zeile mit "keys" ([key, stufe]) aus, Schritt 2 eine Zusammenfassung.
Gib keys als Liste {key, stufe} zurück und die Zusammenfassung aus Schritt 2 als Text. Scheitert ein Befehl, nenne den Fehler in "fehler".`,
    {
      label: 'zusammenfuehren',
      effort: 'low',
      schema: {
        type: 'object',
        properties: { keys: KEYS, pruefung: { type: 'string' }, fehler: { type: 'string' } },
        required: ['keys', 'pruefung'],
      },
    },
  )
  if (!merged || merged.fehler) throw new Error(`Zusammenführen gescheitert: ${merged ? merged.fehler : 'kein Ergebnis'}`)
  keys = merged.keys
  log(`${keys.length} Kandidaten; automatische Prüfung: ${merged.pruefung}`)
}

if (!keys.length) throw new Error('Keine Fragen zu bewerten.')

// ---------------------------------------------------------------------------------------------
phase('Bewerten')
// Faktenprüfung in zwei Hälften, abwechselnd nach Stufe verteilt, damit beide ähnlich schwer arbeiten.
const sortiert = [...keys].sort((a, b) => a.stufe - b.stufe || (a.key < b.key ? -1 : 1))
const haelften = [sortiert.filter((_, i) => i % 2 === 0), sortiert.filter((_, i) => i % 2 === 1)].filter((h) => h.length)

const DATEI_ERGEBNIS = {
  type: 'object',
  properties: { datei: { type: 'string' }, anzahl: { type: 'integer' }, auffaellig: { type: 'string' } },
  required: ['datei', 'anzahl'],
}

const dublettenAuftrag = () =>
  agent(
    `${RAHMEN}

Du prüfst ${keys.length} Fragen in ${dir}/kandidaten.json auf Dubletten und abgedroschene Klassiker.
${modus === 'pruefen' ? 'Es sind bereits vorhandene Fragen; sie selbst stehen auch im Korpus und zählen nicht als Dublette ihrer selbst.' : ''}

Unterlagen:
- ${dir}/pruefung.json: automatische Vorprüfung je key. "korpus" und "lieferung" enthalten textähnliche Fragen
  (class "dublette" = sehr wahrscheinlich, "verdacht" = ansehen), "klassiker" Treffer aus ${Q}/klassiker.json.
- ${dir}/korpus.json: alle vorhandenen Fragen aller Themen. Die Vorprüfung findet nur ähnliche Wörter.
  Suche für jede Frage zusätzlich per grep nach den Kernbegriffen der Antwort und der Frage, um dieselbe
  Tatsache in ganz anderer Formulierung zu finden.

Urteil je key:
- "dublette": true, wenn dieselbe Tatsache schon im Korpus abgefragt wird (auch umgedreht: gefragt nach
  Canberra vs. gefragt nach Australien) oder eine andere Frage dieser Datei dieselbe Tatsache abfragt. Bei zwei
  Fragen dieser Datei markiere nur die schwächere und nenne die andere in "dubletteVon". Gleiche Frageform
  mit anderer Tatsache ist keine Dublette.
- "klassiker": 0 = frisch, 1 = kommt gelegentlich vor, 2 = bekannter Quiz-Klassiker, 3 = steht in praktisch
  jedem Kneipenquiz oder jeder „Wusstest du?“-Liste. Urteile streng aus deinem Wissen über deutsche
  Kneipenquiz, Quizshows, Quizbücher und Trivia-Listen. Treffer aus klassiker.json sind mindestens 2,
  außer die Frage nutzt den Fakt nur als Nebensache.
- "grund": kurz, Pflicht bei dublette=true oder klassiker ≥ 2.

Schreibe ${dir}/dubletten.json als {"art":"dubletten","urteile":[{"key","dublette","dubletteVon"?,"klassiker","grund"?}]}
mit einem Urteil für jeden key, prüfe mit \`${CLI} format ${dir}/dubletten.json\` und korrigiere, bis sie gültig ist.
Gib Datei, Anzahl und in "auffaellig" eine Zeile mit der Zahl der Dubletten und Klassiker zurück.`,
    { label: 'dubletten', phase: 'Bewerten', schema: DATEI_ERGEBNIS },
  )

const faktenAuftrag = (haelfte, index) =>
  agent(
    `${RAHMEN}

Du prüfst Fakten und Verständlichkeit von ${haelfte.length} Fragen aus ${dir}/kandidaten.json, und zwar nur diese keys:
${haelfte.map((k) => k.key).join(', ')}

Lies zuerst ${Q}/richtlinien.md. Prüfe je Frage:
1. Stimmt die Musterlösung? Prüfe per WebSearch alles, was nicht unumstößliches Allgemeinwissen ist:
   Zahlen, Jahre, Rekorde, „erste/einzige/größte“, Zitate, Zuschreibungen, alles Zeitabhängige.
   Gerüchte, Legenden und strittige Zuschreibungen sind kein Fakt.
2. Ist die Antwort eindeutig? Gibt es eine zweite richtige Antwort, die ein Team mit Recht nennen könnte?
3. Versteht man die Frage beim einmaligen Vorlesen? Ergibt sie Sinn, ist sie sprachlich sauber, verrät sie die Antwort nicht?
4. Passt sie zur Rubrik${A.rubrikName ? ` „${A.rubrikName}“` : ''}?
5. Steht im Hinweis, was als richtig gilt (Varianten, Toleranzen), wo es nötig ist?

Urteil je key: "ok"; "korrigieren" mit den neuen Feldern "frage", "antwort" und/oder "hinweis" (nur die
geänderten; die Schwierigkeit soll dabei gleich bleiben, also keine neue Frage daraus machen) und kurzem "grund";
oder "verwerfen" mit "grund", wenn die Frage falsch, mehrdeutig oder nicht zu retten ist.
Sei streng: lieber verwerfen als eine wackelige Frage durchlassen.

Schreibe ${dir}/fakten-${index + 1}.json als {"art":"fakten","urteile":[{"key","urteil","frage"?,"antwort"?,"hinweis"?,"grund"?}]}
mit genau einem Urteil je zugewiesenem key, prüfe mit \`${CLI} format ${dir}/fakten-${index + 1}.json\` und korrigiere,
bis sie gültig ist. Gib Datei, Anzahl und in "auffaellig" die Zahl der Korrekturen und Verwerfungen zurück.`,
    { label: `fakten:${index + 1}`, phase: 'Bewerten', schema: DATEI_ERGEBNIS },
  )

// Drei Blickwinkel, damit sich Fehleinschätzungen nicht gleichgerichtet aufaddieren.
const BEWERTER = [
  {
    id: 'moderation',
    rolle: 'Du moderierst seit zehn Jahren wöchentlich ein Kneipenquiz in einer deutschen Großstadt und weißt aus Erfahrung, welche Fragen die Runde knackt und an welchen sie scheitert.',
  },
  {
    id: 'durchschnitt',
    rolle: 'Du denkst wie eine nüchterne Statistikerin: Was weiß ein zufällig zusammengesetztes Team aus drei bis fünf Erwachsenen zwischen 20 und 60 Jahren ohne besonderes Interesse am Thema? Teams kombinieren ihr Wissen; ein Treffer genügt, wenn eine Person es weiß.',
  },
  {
    id: 'quizteam',
    rolle: 'Du spielst seit Jahren in einem ambitionierten Quizteam im Mittelfeld der Tabelle und kennst die typische Konkurrenz: einige sehr gute Teams, viele Gelegenheitsteams.',
  },
]

const stufenAuftrag = (bewerter) =>
  agent(
    `${RAHMEN}

${bewerter.rolle}

Schätze für jede der ${keys.length} Fragen in ${dir}/kandidaten-blind.json, wie viel Prozent der Teams einer
typischen Kneipenquiz-Runde (drei bis fünf Leute, kein Handy, etwa 30 Sekunden) sie richtig beantworten.
Öffne keine anderen Dateien aus ${dir} – die beabsichtigte Stufe sollst du nicht kennen.

1. Lies ${Q}/schwierigkeit.json und kalibriere dich an den Ankerfragen mit ihren Anteilen.
2. Schätze jede Frage. Hinweise in "note" nennen akzeptierte Varianten; berücksichtige, dass auch sie zählen.
   Bedenke, dass Teams raten und kombinieren können: Eine erratbare Frage ist leichter als ihr Faktenwissen.
3. Kontrolle: Sortiere deine Schätzungen und vergleiche benachbarte Fragen paarweise – ist die als leichter
   geschätzte wirklich leichter? Korrigiere Widersprüche.

Schreibe ${dir}/stufen-${bewerter.id}.json als {"art":"stufen","bewerter":"${bewerter.id}","urteile":[{"key","anteil"}]}
mit ganzzahligem anteil 0–100 für jeden key, prüfe mit \`${CLI} format ${dir}/stufen-${bewerter.id}.json\` und korrigiere,
bis sie gültig ist. Gib Datei und Anzahl zurück.`,
    { label: `stufen:${bewerter.id}`, phase: 'Bewerten', schema: DATEI_ERGEBNIS },
  )

const bewertet = await parallel([
  dublettenAuftrag,
  ...haelften.map((h, i) => () => faktenAuftrag(h, i)),
  ...BEWERTER.map((b) => () => stufenAuftrag(b)),
])
const fehlend = bewertet.filter((b) => !b).length
if (fehlend) log(`Achtung: ${fehlend} Bewertungen ohne Ergebnis; betroffene Fragen landen in der Reserve.`)
for (const b of bewertet.filter(Boolean)) if (b.auffaellig) log(`${b.datei}: ${b.auffaellig}`)

// ---------------------------------------------------------------------------------------------
phase('Auswerten')
const titel =
  modus === 'pruefen'
    ? `Bestandsprüfung ${themaTitel}${A.rubrikName ? ` – ${A.rubrikName}` : ''}`
    : `Fragenlauf ${themaTitel} – ${A.rubrikName}`
const ergebnis = await agent(
  `${RAHMEN}

Führe aus: \`${CLI} auswerten --dir ${dir} --modus ${modus} --ziel ${ziel} --korpus ${dir}/korpus.json --titel "${titel}"\`
Der Befehl gibt eine JSON-Zeile aus. Meldet er eine ungültige Urteilsdatei, repariere nur deren Format (keine
inhaltlichen Urteile ändern) und führe ihn erneut aus. Gib die JSON-Zeile unverändert als "zusammenfassung" zurück.`,
  {
    label: 'auswerten',
    effort: 'low',
    schema: {
      type: 'object',
      properties: { zusammenfassung: { type: 'string' }, fehler: { type: 'string' } },
      required: ['zusammenfassung'],
    },
  },
)
if (!ergebnis || ergebnis.fehler) throw new Error(`Auswertung gescheitert: ${ergebnis ? ergebnis.fehler : 'kein Ergebnis'}`)
log(ergebnis.zusammenfassung)
return {
  modus,
  verzeichnis: dir,
  bericht: `${dir}/bericht.md`,
  angenommen: modus === 'erzeugen' ? `${dir}/angenommen.json` : null,
  zusammenfassung: ergebnis.zusammenfassung,
}
