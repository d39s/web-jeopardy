#!/usr/bin/env tsx
/**
 * Werkzeuge für den Fragen-Workflow (npm run questions -- <befehl>). Alles Deterministische
 * liegt hier: Bestandskorpus, Format- und Dublettenprüfung, Auswertung der Agentenurteile
 * und SQL-Erzeugung. Ablauf und Dateiformate: docs/fragen-workflow.md.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createHash } from 'node:crypto';
import { evaluate, renderReport, shortfall } from './evaluate';
import type { Decision } from './evaluate';
import { checkReportPath, parseWorkflowFile } from './files';
import type {
  Candidate,
  CandidateFile,
  DraftFile,
  DuplicateFile,
  FactFile,
  LevelFile,
  WorkflowFile,
} from './files';
import { buildCleanup, buildDelivery, parseDelivery, questionId } from './sql';
import type { DeliveryTopic } from './sql';
import { classify, fingerprint, lint, matchesClassic, prepareClassics, similarity } from './text';
import type { Classic, ClassicEntry, SimilarityClass } from './text';

const root = fileURLToPath(new URL('../..', import.meta.url));
const WORK = join(root, 'content/.work');
const DEFAULT_CORPUS = join(WORK, 'korpus.json');
const QUALITY = join(root, 'content/quiz-qualitaet');
const TEMPLATE = join(root, '.github/skills/create-jeopardy-questions/assets/add-content.sql');

interface CorpusEntry {
  topicId: string;
  rubricId: string;
  rubricName?: string;
  id: string;
  level: number;
  question: string;
  answer: string;
  note?: string;
  quelle: string;
}

interface Corpus {
  quellen: string[];
  fragen: CorpusEntry[];
}

function readJson(file: string): unknown {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function writeJson(file: string, value: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function load<T extends WorkflowFile>(file: string, art: T['art']): T {
  if (!existsSync(file)) fail(`${file} fehlt.`);
  const parsed = parseWorkflowFile(readJson(file));
  if ('issues' in parsed) fail(`${file} ist ungültig:\n- ${parsed.issues.join('\n- ')}`);
  if (parsed.file.art !== art) fail(`${file} hat art „${parsed.file.art}“, erwartet „${art}“.`);
  return parsed.file as T;
}

function loadCorpus(file: string): Corpus {
  if (!existsSync(file)) fail(`${file} fehlt – zuerst „npm run questions -- korpus“ ausführen.`);
  return readJson(file) as Corpus;
}

const rel = (file: string) => relative(root, file);

// ---------------------------------------------------------------------------------------------
// korpus: alle bekannten Fragen aus JSON-Seeds, SQL-Lieferungen und optional der Live-API

interface PoolJson {
  id: string;
  rubrics: {
    id: string;
    name: string;
    clues: { id: string; level: number; question: string; answer: string; note?: string }[];
  }[];
}

function fromPool(pool: PoolJson, quelle: string): CorpusEntry[] {
  return pool.rubrics.flatMap((rubric) =>
    rubric.clues.map((clue) => ({
      topicId: pool.id,
      rubricId: rubric.id,
      rubricName: rubric.name,
      id: clue.id,
      level: clue.level,
      question: clue.question,
      answer: clue.answer,
      ...(clue.note ? { note: clue.note } : {}),
      quelle,
    })),
  );
}

async function corpusCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      api: { type: 'string' },
      out: { type: 'string' },
      zusatz: { type: 'string', multiple: true },
    },
  });
  const entries = new Map<string, CorpusEntry>();
  const sources: string[] = [];
  const add = (entry: CorpusEntry) => entries.set(`${entry.topicId}/${entry.id}`, entry);

  const topics = join(root, 'content/topics');
  const index = readJson(join(topics, 'index.json')) as { categories: { file: string }[] };
  for (const category of index.categories) {
    const file = join(topics, category.file);
    fromPool(readJson(file) as PoolJson, rel(file)).forEach(add);
    sources.push(rel(file));
  }
  const sqlDir = join(root, 'content/sql');
  for (const name of readdirSync(sqlDir)
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    const file = join(sqlDir, name);
    const delivered = parseDelivery(readFileSync(file, 'utf8'));
    if (!delivered.length) continue;
    delivered.forEach((q) => add({ ...q, quelle: rel(file) }));
    sources.push(rel(file));
  }

  if (values.api) {
    // Die Live-Datenbank ist maßgeblich: Ihre Themen ersetzen die Dateistände vollständig.
    const base = values.api.replace(/\/$/, '');
    const live = (await (await fetch(`${base}/api/v1/topics/index.json`)).json()) as {
      categories: { id: string }[];
    };
    for (const { id } of live.categories) {
      const response = await fetch(`${base}/api/v1/pools/${encodeURIComponent(id)}.json`);
      if (!response.ok) {
        console.warn(`Pool ${id} nicht abrufbar (${response.status}), Dateistand bleibt.`);
        continue;
      }
      for (const [key, entry] of entries) if (entry.topicId === id) entries.delete(key);
      fromPool((await response.json()) as PoolJson, `${base} (live)`).forEach(add);
      sources.push(`${base}/api/v1/pools/${id}.json`);
    }
  }

  // Angenommene Fragen früherer Läufe, die noch in keiner SQL-Lieferung stehen.
  for (const file of values.zusatz ?? []) {
    const extra = load<CandidateFile>(file, 'kandidaten');
    for (const q of extra.questions)
      add({
        topicId: extra.topicId,
        rubricId: q.rubricId,
        id: `lauf:${q.key}`,
        level: q.level,
        question: q.question,
        answer: q.answer,
        quelle: rel(file),
      });
    sources.push(rel(file));
  }

  const out = values.out ?? DEFAULT_CORPUS;
  const fragen = [...entries.values()];
  writeJson(out, { quellen: sources, fragen } satisfies Corpus);
  const perTopic = new Map<string, number>();
  for (const entry of fragen) perTopic.set(entry.topicId, (perTopic.get(entry.topicId) ?? 0) + 1);
  console.log(`${fragen.length} Fragen nach ${rel(out)} geschrieben:`);
  for (const [topic, count] of perTopic) console.log(`  ${topic}: ${count}`);
}

// ---------------------------------------------------------------------------------------------
// Kandidatendateien

/** Reihenfolge ohne Hinweis auf die Stufe: stabil, aber nach Hash statt nach Entwurf sortiert. */
function blindOrder(candidates: Candidate[]): Candidate[] {
  const hash = (key: string) => createHash('sha256').update(key).digest('hex');
  return [...candidates].sort((a, b) => hash(a.key).localeCompare(hash(b.key)));
}

function writeCandidates(out: string, file: CandidateFile): void {
  writeJson(out, file);
  // Für die Stufenbewerter: ohne Stufe und Begründung, damit sie unbeeinflusst schätzen.
  const blind = blindOrder(file.questions).map(({ key, question, answer, note }) => ({
    key,
    question,
    answer,
    ...(note ? { note } : {}),
  }));
  writeJson(out.replace(/\.json$/, '-blind.json'), { art: 'blind', questions: blind });
}

function existingCounts(
  corpus: Corpus,
  topicId: string,
  rubricId?: string,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const entry of corpus.fragen) {
    if (entry.topicId !== topicId || (rubricId && entry.rubricId !== rubricId)) continue;
    const key = `${entry.rubricId}/${entry.level}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

function exportCommand(args: string[]): void {
  const { values } = parseArgs({
    args,
    options: {
      thema: { type: 'string' },
      rubrik: { type: 'string' },
      out: { type: 'string' },
      korpus: { type: 'string' },
    },
  });
  if (!values.thema || !values.out)
    fail('Aufruf: export --thema <id> [--rubrik <id>] --out <datei>');
  const corpus = loadCorpus(values.korpus ?? DEFAULT_CORPUS);
  const entries = corpus.fragen.filter(
    (e) => e.topicId === values.thema && (!values.rubrik || e.rubricId === values.rubrik),
  );
  const rubrics = new Map(entries.map((e) => [e.rubricId, e.rubricName]));
  writeCandidates(values.out, {
    art: 'kandidaten',
    topicId: values.thema,
    rubrics: [...rubrics].map(([id, name]) => (name ? { id, name } : { id })),
    questions: entries.map((e) => ({
      key: e.id,
      rubricId: e.rubricId,
      level: e.level,
      question: e.question,
      answer: e.answer,
      ...(e.note ? { note: e.note } : {}),
    })),
  });
  console.log(
    JSON.stringify({
      fragen: entries.length,
      bestand: existingCounts(corpus, values.thema, values.rubrik),
      keys: entries.map((e) => [e.id, e.level]),
    }),
  );
}

function mergeCommand(args: string[]): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      thema: { type: 'string' },
      rubrik: { type: 'string' },
      name: { type: 'string' },
      out: { type: 'string' },
    },
  });
  if (!values.thema || !values.rubrik || !values.out || !positionals.length)
    fail(
      'Aufruf: zusammenfuehren --thema <id> --rubrik <id> [--name <name>] --out <kandidaten.json> <entwurf.json>…',
    );
  const questions: Candidate[] = [];
  for (const file of positionals) {
    const prefix = basename(file, '.json').replace(/^entwurf-?/, '') || 'e';
    load<DraftFile>(file, 'entwurf').questions.forEach((draft, index) =>
      questions.push({
        ...draft,
        key: `${prefix}-${String(index + 1).padStart(3, '0')}`,
        rubricId: values.rubrik!,
      }),
    );
  }
  writeCandidates(values.out, {
    art: 'kandidaten',
    topicId: values.thema,
    rubrics: [values.name ? { id: values.rubrik, name: values.name } : { id: values.rubrik }],
    questions,
  });
  const perLevel: Record<number, number> = {};
  for (const q of questions) perLevel[q.level] = (perLevel[q.level] ?? 0) + 1;
  console.log(
    JSON.stringify({
      kandidaten: questions.length,
      jeStufe: perLevel,
      keys: questions.map((q) => [q.key, q.level]),
    }),
  );
}

// ---------------------------------------------------------------------------------------------
// pruefen: Format, Klassiker-Liste und Textnähe zu Bestand und zur eigenen Lieferung

function loadClassics(): Classic[] {
  const file = join(QUALITY, 'klassiker.json');
  if (!existsSync(file)) return [];
  return prepareClassics((readJson(file) as { eintraege: ClassicEntry[] }).eintraege);
}

interface Match {
  class: Exclude<SimilarityClass, null>;
  score: number;
  question: string;
  answer: string;
}

function checkCommand(args: string[]): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { korpus: { type: 'string' }, out: { type: 'string' } },
  });
  const [file] = positionals;
  if (!file) fail('Aufruf: pruefen <kandidaten.json> [--out <pruefung.json>]');
  const candidates = load<CandidateFile>(file, 'kandidaten');
  const corpus = loadCorpus(values.korpus ?? DEFAULT_CORPUS);
  const classics = loadClassics();
  const corpusPrints = corpus.fragen.map((entry) => ({
    entry,
    print: fingerprint(entry.question, entry.answer),
  }));
  const prints = candidates.questions.map((q) => fingerprint(q.question, q.answer));

  const results = candidates.questions.map((candidate, index) => {
    const print = prints[index]!;
    const klassiker = classics
      .filter((classic) => matchesClassic(print, classic))
      .map((classic) => classic.entry.fakt);

    const korpus: (Match & { topicId: string; id: string; level: number })[] = [];
    for (const { entry, print: other } of corpusPrints) {
      // Im Prüfmodus steht die Frage selbst im Korpus; sie zählt nicht als Dublette.
      if (entry.topicId === candidates.topicId && entry.id === candidate.key) continue;
      const sim = similarity(print, other);
      const kind = classify(sim);
      if (kind)
        korpus.push({
          class: kind,
          score: round(sim.score),
          topicId: entry.topicId,
          id: entry.id,
          level: entry.level,
          question: entry.question,
          answer: entry.answer,
        });
    }
    const lieferung: (Match & { key: string })[] = [];
    candidates.questions.forEach((other, otherIndex) => {
      if (otherIndex === index) return;
      const sim = similarity(print, prints[otherIndex]!);
      const kind = classify(sim);
      if (kind)
        lieferung.push({
          class: kind,
          score: round(sim.score),
          key: other.key,
          question: other.question,
          answer: other.answer,
        });
    });
    const top = <T extends Match>(list: T[]) => list.sort((a, b) => b.score - a.score).slice(0, 4);
    const checked = lint(candidate);
    return {
      key: candidate.key,
      level: candidate.level,
      fehler: checked.errors,
      warnungen: checked.warnings,
      klassiker,
      korpus: top(korpus),
      lieferung: top(lieferung),
    };
  });

  const out = values.out ?? checkReportPath(file);
  writeJson(out, { art: 'pruefung', ergebnisse: results });
  const has = (pick: (r: (typeof results)[number]) => boolean) => results.filter(pick).length;
  console.log(
    JSON.stringify({
      datei: rel(out),
      fragen: results.length,
      formatfehler: has((r) => r.fehler.length > 0),
      warnungen: has((r) => r.warnungen.length > 0),
      klassikerTreffer: has((r) => r.klassiker.length > 0),
      dublettenBestand: has((r) => r.korpus.some((m) => m.class === 'dublette')),
      verdachtBestand: has((r) => r.korpus.some((m) => m.class === 'verdacht')),
      dublettenLieferung: has((r) => r.lieferung.some((m) => m.class === 'dublette')),
      verdachtLieferung: has((r) => r.lieferung.some((m) => m.class === 'verdacht')),
    }),
  );
}

const round = (value: number) => Math.round(value * 100) / 100;

function formatCommand(args: string[]): void {
  let failed = false;
  for (const file of args) {
    const parsed = parseWorkflowFile(readJson(file));
    if ('issues' in parsed) {
      failed = true;
      console.log(`${file}: ungültig\n- ${parsed.issues.join('\n- ')}`);
    } else {
      const items = 'questions' in parsed.file ? parsed.file.questions : parsed.file.urteile;
      console.log(`${file}: ok (${parsed.file.art}, ${items.length} Einträge)`);
    }
  }
  if (failed) process.exit(1);
}

// ---------------------------------------------------------------------------------------------
// auswerten: Urteile zusammenführen und entscheiden

function evaluateCommand(args: string[]): void {
  const { values } = parseArgs({
    args,
    options: {
      dir: { type: 'string' },
      modus: { type: 'string', default: 'erzeugen' },
      ziel: { type: 'string', default: '11' },
      korpus: { type: 'string' },
      titel: { type: 'string' },
    },
  });
  if (!values.dir)
    fail('Aufruf: auswerten --dir <arbeitsverzeichnis> [--modus erzeugen|pruefen] [--ziel 11]');
  const mode = values.modus === 'pruefen' ? 'pruefen' : 'erzeugen';
  const dir = values.dir;
  const files = readdirSync(dir);
  const pick = (prefix: string) =>
    files.filter((n) => n.startsWith(prefix) && n.endsWith('.json')).map((n) => join(dir, n));
  const candidates = load<CandidateFile>(join(dir, 'kandidaten.json'), 'kandidaten');
  const duplicates = pick('dubletten').flatMap((f) => load<DuplicateFile>(f, 'dubletten').urteile);
  const facts = pick('fakten').flatMap((f) => load<FactFile>(f, 'fakten').urteile);
  const levels = pick('stufen').map((f) => load<LevelFile>(f, 'stufen'));
  const target = Number(values.ziel);
  const existing =
    mode === 'erzeugen'
      ? existingCounts(loadCorpus(values.korpus ?? DEFAULT_CORPUS), candidates.topicId)
      : {};

  const decisions = evaluate({
    mode,
    candidates: candidates.questions,
    duplicates,
    facts,
    levels,
    existing,
    target,
  });
  const rubricIds = candidates.rubrics.map((r) => r.id);
  const missing = mode === 'erzeugen' ? shortfall(decisions, existing, target, rubricIds) : [];
  writeJson(join(dir, 'entscheidungen.json'), {
    art: 'entscheidungen',
    modus: mode,
    entscheidungen: decisions,
  });
  if (mode === 'erzeugen') {
    const accepted = (status: Decision['status']) =>
      ({
        art: 'kandidaten',
        topicId: candidates.topicId,
        rubrics: candidates.rubrics,
        questions: decisions
          .filter((d) => d.status === status)
          .map((d) => ({
            key: d.key,
            rubricId: d.rubricId,
            level: d.level,
            question: d.question,
            answer: d.answer,
            ...(d.note ? { note: d.note } : {}),
            ...(d.begruendung ? { begruendung: d.begruendung } : {}),
          })),
      }) satisfies CandidateFile;
    writeJson(join(dir, 'angenommen.json'), accepted('angenommen'));
    writeJson(join(dir, 'reserve.json'), accepted('reserve'));
  }
  const title =
    values.titel ??
    (mode === 'erzeugen' ? `Fragenlauf ${basename(dir)}` : `Bestandsprüfung ${basename(dir)}`);
  writeFileSync(join(dir, 'bericht.md'), renderReport(title, mode, decisions, missing));

  const count = (status: Decision['status']) => decisions.filter((d) => d.status === status).length;
  const perLevel: Record<number, number> = {};
  for (const d of decisions.filter((x) => x.status === 'angenommen'))
    perLevel[d.level] = (perLevel[d.level] ?? 0) + 1;
  console.log(
    JSON.stringify({
      bericht: rel(join(dir, 'bericht.md')),
      kandidaten: decisions.length,
      angenommen: count('angenommen'),
      reserve: count('reserve'),
      verworfen: count('verworfen'),
      stufeGeaendert: decisions.filter((d) => d.level !== d.originalLevel).length,
      angenommenJeStufe: perLevel,
      fehlbestand: missing,
      urteile: {
        dubletten: duplicates.length,
        fakten: facts.length,
        stufenbewerter: levels.length,
      },
    }),
  );
}

// ---------------------------------------------------------------------------------------------
// gesamt: angenommene Fragen mehrerer Läufe für Querprüfung und Lieferung zusammenführen

function combineCommand(args: string[]): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: { out: { type: 'string' }, ohne: { type: 'string', multiple: true } },
  });
  if (!values.out || !positionals.length)
    fail('Aufruf: gesamt --out <datei> [--ohne <rubrik/key>]… <angenommen.json>…');
  const skip = new Set(values.ohne ?? []);
  const rubrics = new Map<string, string | undefined>();
  const questions: Candidate[] = [];
  let topicId: string | undefined;
  for (const file of positionals) {
    const accepted = load<CandidateFile>(file, 'kandidaten');
    if (topicId && accepted.topicId !== topicId)
      fail(`${file} gehört zu ${accepted.topicId}, nicht zu ${topicId}.`);
    topicId = accepted.topicId;
    for (const rubric of accepted.rubrics)
      rubrics.set(rubric.id, rubric.name ?? rubrics.get(rubric.id));
    for (const q of accepted.questions) {
      // Schlüssel bleiben über Läufe hinweg eindeutig, indem das Laufverzeichnis davorsteht
      // (beim Hauptlauf ist das die Rubrik, beim Nachlauf etwa „prost-nachlauf“).
      const key = q.key.includes('/') ? q.key : `${basename(dirname(file))}/${q.key}`;
      if (skip.delete(key)) continue;
      if (questions.some((other) => other.key === key))
        fail(`Schlüssel ${key} kommt in mehreren Dateien vor.`);
      questions.push({ ...q, key });
    }
  }
  if (skip.size) fail(`Nicht gefunden: ${[...skip].join(', ')}`);
  writeJson(values.out, {
    art: 'kandidaten',
    topicId: topicId!,
    rubrics: [...rubrics].map(([id, name]) => (name ? { id, name } : { id })),
    questions,
  } satisfies CandidateFile);
  const perRubric: Record<string, number> = {};
  for (const q of questions) perRubric[q.rubricId] = (perRubric[q.rubricId] ?? 0) + 1;
  console.log(
    JSON.stringify({ datei: rel(values.out), fragen: questions.length, jeRubrik: perRubric }),
  );
}

// ---------------------------------------------------------------------------------------------
// sql: angenommene Fragen als ergänzende Lieferung nach content/sql

function sqlCommand(args: string[]): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      thema: { type: 'string' },
      datum: { type: 'string' },
      zweck: { type: 'string' },
      'neues-thema': { type: 'string' },
      // Bestehende Rubriken nur per ID referenzieren; sonst bricht die Lieferung ab, sobald
      // eine Rubrik in der Datenbank inzwischen anders heißt.
      'ohne-rubriken': { type: 'boolean', default: false },
    },
  });
  if (!values.thema || !values.datum || !values.zweck || !positionals.length)
    fail(
      'Aufruf: sql --thema <id> --datum JJJJ-MM-TT --zweck <kurz> [--neues-thema thema.json] <angenommen.json>…',
    );
  const base = `${values.datum}-${values.thema}-${values.zweck}`;
  const sqlFile = join(root, 'content/sql', `${base}.sql`);
  if (existsSync(sqlFile))
    fail(`${rel(sqlFile)} existiert bereits; Lieferungen werden nicht überschrieben.`);

  const rubrics = new Map<string, string | undefined>();
  const questions: (Candidate & { id: string })[] = [];
  const problems: string[] = [];
  for (const file of positionals) {
    const accepted = load<CandidateFile>(file, 'kandidaten');
    if (accepted.topicId !== values.thema)
      fail(`${file} gehört zu ${accepted.topicId}, nicht zu ${values.thema}.`);
    for (const rubric of accepted.rubrics)
      rubrics.set(rubric.id, rubric.name ?? rubrics.get(rubric.id));
    for (const q of accepted.questions) {
      lint(q).errors.forEach((error) => problems.push(`${file} ${q.key}: ${error}`));
      questions.push({ ...q, id: questionId(values.thema, q.rubricId, q.question) });
    }
  }
  const ids = new Set<string>();
  for (const q of questions) {
    if (ids.has(q.id)) problems.push(`Gleiche Frage doppelt in der Lieferung: ${q.question}`);
    ids.add(q.id);
  }
  if (problems.length) fail(`Keine Lieferung erzeugt:\n- ${problems.join('\n- ')}`);

  const topic = values['neues-thema'] ? (readJson(values['neues-thema']) as DeliveryTopic) : null;
  const header = [
    `-- Ergänzende PostgreSQL-Inhaltslieferung: ${values.thema} (${values.zweck}); keine Migration.`,
    `-- Datei: content/sql/${base}.sql – erzeugt mit „npm run questions -- sql“.`,
    '-- Keine bestehenden Themen, Fragen, Scores oder Historien ändern.',
  ].join('\n');
  questions.sort(
    (a, b) => a.rubricId.localeCompare(b.rubricId) || a.level - b.level || a.id.localeCompare(b.id),
  );
  const sql = buildDelivery(
    readFileSync(TEMPLATE, 'utf8'),
    header,
    values.thema,
    topic,
    [...rubrics].map(([id, name]) => (name && !values['ohne-rubriken'] ? { id, name } : { id })),
    questions,
  );
  writeFileSync(sqlFile, sql);

  const table = [
    '| Rubrik | ' + [1, 2, 3, 4, 5, 6, 7, 8, 9].join(' | ') + ' | Summe |',
    '| --- |' + ' ---: |'.repeat(10),
  ];
  for (const id of [...rubrics.keys()].sort()) {
    const counts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(
      (l) => questions.filter((q) => q.rubricId === id && q.level === l).length,
    );
    table.push(`| \`${id}\` | ${counts.join(' | ')} | ${counts.reduce((a, b) => a + b, 0)} |`);
  }
  const report = [
    `# Lieferbericht: ${values.thema} (${values.zweck})`,
    '',
    `- **Datum:** ${values.datum}`,
    `- **SQL-Datei:** \`content/sql/${base}.sql\``,
    `- **Fragen:** ${questions.length}`,
    '- **Status:** Datei erstellt, **nicht** in die Anwendungs-DB importiert.',
    '- **Entstehung:** Fragen-Workflow (`docs/fragen-workflow.md`): Entwurf, Format- und',
    '  Dublettenprüfung, Fakten- und Verständlichkeitsprüfung, Stufe aus drei blinden Bewertungen.',
    '- **IDs:** `<rubrik>-q<inhaltshash>`; erneutes Erzeugen ergibt dieselben IDs.',
    '',
    '## Fragen je Rubrik und Stufe',
    '',
    ...table,
    '',
    '## Fragen',
    '',
    '| ID | Stufe | Frage | Antwort | Hinweis | Begründung |',
    '| --- | ---: | --- | --- | --- | --- |',
    ...questions.map(
      (q) =>
        `| \`${q.id}\` | ${q.level} | ${q.question.replaceAll('|', '\\|')} | ${q.answer.replaceAll('|', '\\|')} | ${(q.note ?? '').replaceAll('|', '\\|')} | ${(q.begruendung ?? '').replaceAll('|', '\\|')} |`,
    ),
    '',
  ].join('\n');
  writeFileSync(sqlFile.replace(/\.sql$/, '.md'), report);
  console.log(
    `${rel(sqlFile)} mit ${questions.length} Fragen geschrieben (Bericht daneben als .md).`,
  );
}

// ---------------------------------------------------------------------------------------------
// bereinigung: Löschempfehlungen einer Bestandsprüfung als SQL für /admin/sql

function cleanupCommand(args: string[]): void {
  const { values } = parseArgs({
    args,
    options: {
      dir: { type: 'string' },
      datum: { type: 'string' },
      zweck: { type: 'string', default: 'bereinigung' },
    },
  });
  if (!values.dir || !values.datum)
    fail('Aufruf: bereinigung --dir <prüfverzeichnis> --datum JJJJ-MM-TT [--zweck bereinigung]');
  const candidates = load<CandidateFile>(join(values.dir, 'kandidaten.json'), 'kandidaten');
  const { modus, entscheidungen } = readJson(join(values.dir, 'entscheidungen.json')) as {
    modus: string;
    entscheidungen: Decision[];
  };
  if (modus !== 'pruefen') fail('Bereinigung nur aus einer Bestandsprüfung (Modus „pruefen“).');
  const original = new Map(candidates.questions.map((q) => [q.key, q]));
  const items = entscheidungen
    .filter((d) => d.status === 'verworfen')
    .map((d) => {
      const q = original.get(d.key);
      if (!q) fail(`${d.key} fehlt in kandidaten.json.`);
      return {
        topicId: candidates.topicId,
        id: d.key,
        question: q.question,
        answer: q.answer,
        grund: d.gruende.join(' '),
      };
    });
  if (!items.length) fail('Die Prüfung empfiehlt keine Löschungen.');
  const base = `${values.datum}-${candidates.topicId}-${values.zweck}`;
  const sqlFile = join(root, 'content/sql', `${base}.sql`);
  if (existsSync(sqlFile))
    fail(`${rel(sqlFile)} existiert bereits; Lieferungen werden nicht überschrieben.`);
  const header = [
    `-- Bereinigung: ${items.length} Fragen aus ${candidates.topicId} löschen, die die Bestandsprüfung verworfen hat.`,
    `-- Datei: content/sql/${base}.sql – erzeugt mit „npm run questions -- bereinigung“; keine Migration.`,
    '-- Löscht nur wortgleich gespeicherte Fragen und bricht ab, bevor eine Rubrik unter 5 Fragen fällt.',
  ].join('\n');
  writeFileSync(sqlFile, buildCleanup(header, base, items));
  const report = [
    `# Bereinigung: ${candidates.topicId}`,
    '',
    `- **SQL-Datei:** \`content/sql/${base}.sql\``,
    `- **Grundlage:** Bestandsprüfung in \`${rel(values.dir)}\``,
    `- **Fragen:** ${items.length}`,
    '- **Status:** Datei erstellt, **nicht** ausgeführt. Im Admin-Backend unter `/admin/sql` erst als',
    '  Testlauf, dann ausführen. Die Meldung im Ergebnis nennt, wie viele Fragen tatsächlich gelöscht werden.',
    '- **Sicherungen:** Gelöscht wird nur, was noch wortgleich gespeichert ist. Bricht ab, wenn eine Rubrik',
    '  danach weniger als 5 Fragen hätte. Offene Meldungen zu gelöschten Fragen gelten als erledigt.',
    '  Bewertungshistorie (`difficulty_votes`) bleibt wie beim Löschen im Admin-Backend erhalten.',
    '',
    '| ID | Frage | Antwort | Grund |',
    '| --- | --- | --- | --- |',
    ...items.map(
      (i) =>
        `| \`${i.id}\` | ${i.question.replaceAll('|', '\\|')} | ${i.answer.replaceAll('|', '\\|')} | ${i.grund.replaceAll('|', '\\|')} |`,
    ),
    '',
  ].join('\n');
  writeFileSync(sqlFile.replace(/\.sql$/, '.md'), report);
  console.log(
    `${rel(sqlFile)} mit ${items.length} Löschungen geschrieben (Bericht daneben als .md).`,
  );
}

// ---------------------------------------------------------------------------------------------

const commands: Record<string, (args: string[]) => void | Promise<void>> = {
  korpus: corpusCommand,
  export: exportCommand,
  zusammenfuehren: mergeCommand,
  pruefen: checkCommand,
  format: formatCommand,
  auswerten: evaluateCommand,
  gesamt: combineCommand,
  bereinigung: cleanupCommand,
  sql: sqlCommand,
};

const [command, ...rest] = process.argv.slice(2);
const run = command ? commands[command] : undefined;
if (!run) fail(`Befehle: ${Object.keys(commands).join(', ')}. Ablauf: docs/fragen-workflow.md`);
await run(rest);
