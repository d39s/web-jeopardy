/**
 * Textwerkzeuge für die Fragenprüfung: Normalisierung, Ähnlichkeit und Formatregeln.
 * Bewusst ohne externe Dienste – die Prüfung läuft lokal und deterministisch. Sie findet
 * Wort- und Formulierungsnähe; gleiche Tatsachen in ganz anderen Worten beurteilt danach
 * ein Agent anhand der hier ermittelten Verdachtsfälle.
 */

/** Kleinbuchstaben, Umlaute ausgeschrieben, nur a–z, 0–9 und einfache Leerzeichen. */
export function fold(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('ä', 'ae')
    .replaceAll('ö', 'oe')
    .replaceAll('ü', 'ue')
    .replaceAll('ß', 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const STOPWORDS = new Set(
  fold(
    `der die das den dem des ein eine einen einem einer eines und oder aber in im ins am an auf aus
     bei mit von vom zu zum zur für als auch noch nur sich seit bis nach über unter um vor durch
     wie welche welcher welches welchen welchem was wer wen wem wessen wo wann wofür womit woher
     wohin warum weshalb heißt heisst nennt nennen man ist sind war waren wurde wurden wird werden
     hat haben hatte gibt gab es er sie ihr ihre ihren ihrem sein seine seinen seinem dieser diese
     dieses jener nicht kein keine viele vielen wie viel welchen jahr jahre jahren the of and
     gilt genannt bekannt bezeichnet sogenannte sogenannten heute damals erste ersten`,
  ).split(' '),
);

const ARTICLES = new Set([
  'der',
  'die',
  'das',
  'den',
  'dem',
  'des',
  'ein',
  'eine',
  'einen',
  'the',
  'a',
  'an',
]);

/** Grobe Stammform: deckt Plural- und Beugungsendungen ab, ohne Wörterbuch. */
function stem(word: string): string {
  const match = /^(.{4,}?)(?:en|er|es|em|e|n|s)$/.exec(word);
  return match?.[1] ?? word;
}

/** Inhaltswörter einer Frage als Stammformen. */
export function contentWords(text: string): Set<string> {
  const words = fold(text)
    .split(' ')
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word));
  return new Set(words.map(stem));
}

/** Zeichen-Trigramme über den gefalteten Text ohne Füllwörter. */
export function trigrams(text: string): Set<string> {
  const words = fold(text)
    .split(' ')
    .filter((word) => word && !STOPWORDS.has(word));
  const joined = ` ${words.join(' ')} `;
  const grams = new Set<string>();
  for (let index = 0; index + 3 <= joined.length; index++)
    grams.add(joined.slice(index, index + 3));
  return grams;
}

/** Vergleichsschlüssel einer Antwort: ohne Klammerzusatz, Artikel und Satzzeichen. */
export function answerKey(answer: string): string {
  const words = fold(answer.replace(/\([^)]*\)/g, ' ')).split(' ');
  while (words.length > 1 && ARTICLES.has(words[0] ?? '')) words.shift();
  return words.join(' ');
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const item of a) if (b.has(item)) shared++;
  return shared / (a.size + b.size - shared);
}

function dice(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const item of a) if (b.has(item)) shared++;
  return (2 * shared) / (a.size + b.size);
}

/** Vorberechnete Merkmale, damit der Vergleich über tausende Fragen schnell bleibt. */
export interface Fingerprint {
  words: Set<string>;
  grams: Set<string>;
  answer: string;
  answerWords: Set<string>;
}

export function fingerprint(question: string, answer: string): Fingerprint {
  return {
    words: contentWords(question),
    grams: trigrams(question),
    answer: answerKey(answer),
    answerWords: contentWords(answer),
  };
}

export interface Similarity {
  /** 0–1: Nähe der Fragentexte (Maximum aus Wort- und Zeichenvergleich). */
  question: number;
  sameAnswer: boolean;
  /** Die Antwort der einen Frage steckt in der anderen Frage: dieselbe Tatsache, umgedreht. */
  reversed: boolean;
  /** 0–1: Gesamtwert für die Sortierung der Verdachtsfälle. */
  score: number;
}

function sameAnswer(a: Fingerprint, b: Fingerprint): boolean {
  if (!a.answer || !b.answer) return false;
  if (a.answer === b.answer) return true;
  // „Mario Götze“ gegen „Götze“: eine Antwort steckt als ganze Wortfolge in der anderen.
  // Kurze Allerweltsantworten („Mario“, „fünf“) zählen dabei nicht.
  const [short, long] =
    a.answer.length < b.answer.length ? [a.answer, b.answer] : [b.answer, a.answer];
  return short.length >= 6 && ` ${long} `.includes(` ${short} `);
}

function answerInQuestion(answer: Set<string>, question: Set<string>): boolean {
  if (answer.size === 0) return false;
  let shared = 0;
  for (const word of answer) if (question.has(word)) shared++;
  return shared / answer.size >= 0.6 && [...answer].some((word) => word.length >= 5);
}

export function similarity(a: Fingerprint, b: Fingerprint): Similarity {
  const question = Math.max(jaccard(a.words, b.words), dice(a.grams, b.grams) * 0.9);
  const same = sameAnswer(a, b);
  const reversed =
    answerInQuestion(a.answerWords, b.words) || answerInQuestion(b.answerWords, a.words);
  return {
    question,
    sameAnswer: same,
    reversed,
    score: Math.min(1, question + (same ? 0.35 : 0) + (reversed ? 0.2 : 0)),
  };
}

export type SimilarityClass = 'dublette' | 'verdacht' | null;

/**
 * Einordnung eines Paares. Eine Dublette fragt dieselbe Tatsache ab und hat deshalb fast immer
 * dieselbe Antwort oder dreht Frage und Antwort um; gleiche Frageschablonen mit anderer Antwort
 * („Wofür steht die Abkürzung …?“) sind höchstens ein Verdacht. Schwellen sind am Bestand justiert.
 */
export function classify(sim: Similarity): SimilarityClass {
  const related = sim.sameAnswer || sim.reversed;
  if (sim.question >= 0.9 || (related && sim.question >= 0.4)) return 'dublette';
  if (sim.question >= 0.5 || (related && sim.question >= 0.2)) return 'verdacht';
  return null;
}

// ---------------------------------------------------------------------------------------------
// Klassiker-Liste (content/quiz-qualitaet/klassiker.json)

export interface ClassicEntry {
  fakt: string;
  antwort: string;
  stichworte: string[];
}

export interface Classic {
  entry: ClassicEntry;
  print: Fingerprint;
  keywords: Set<string>[];
}

export function prepareClassics(entries: ClassicEntry[]): Classic[] {
  return entries.map((entry) => ({
    entry,
    print: fingerprint(entry.fakt, entry.antwort),
    keywords: entry.stichworte.map((word) => contentWords(word)),
  }));
}

/**
 * Trifft, wenn mindestens zwei Stichworte und damit alle in Frage oder Antwort vorkommen, oder
 * wenn die Antwort gleich ist und ein Stichwort vorkommt. Ein einzelnes Stichwort allein ist zu
 * unscharf: „Einheit“ steht auch in Fragen zu Maßeinheiten.
 */
export function matchesClassic(print: Fingerprint, classic: Classic): boolean {
  const words = new Set([...print.words, ...print.answerWords]);
  const present = classic.keywords.map((set) => [...set].some((word) => words.has(word)));
  const all = present.length >= 2 && present.every(Boolean);
  const answer = similarity(print, classic.print).sameAnswer;
  return all || (answer && (present.length === 0 || present.some(Boolean)));
}

// ---------------------------------------------------------------------------------------------
// Formatregeln

export interface LintInput {
  level: number;
  question: string;
  answer: string;
  note?: string | null;
}

export interface LintResult {
  errors: string[];
  warnings: string[];
}

/** Ersatzschreibweisen für Umlaute, die in Texten nicht vorkommen dürfen. */
const ASCII_UMLAUT =
  /\b\w*(?:fuer|ueber)\b|\b(?:waehrend|koennen|koennte|muessen|moeglich|haeufig|spaeter|frueher|groesst?e?|hoechste?|laenge|laender|staedte|natuerlich|gegenueber|ungefaehr|zurueck|wuerde|hoeren|gehoert|aendern|schoen|beruehmt|beruehmte[nrs]?|erklaert|faehrt|fuehrt|gruend\w*|bevoelkerung|oesterreich|muenchen|koeln|duesseldorf|nuernberg|tuerkei|suedlich|noerdlich)\b/i;

export function lint(input: LintInput): LintResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const question = input.question.trim();
  const answer = input.answer.trim();
  const note = input.note?.trim() ?? '';

  if (!Number.isInteger(input.level) || input.level < 1 || input.level > 9)
    errors.push('Stufe muss eine ganze Zahl von 1 bis 9 sein.');
  if (!question) errors.push('Frage ist leer.');
  if (!answer) errors.push('Antwort ist leer.');
  if (question.length > 500) errors.push('Frage länger als 500 Zeichen.');
  if (answer.length > 500) errors.push('Antwort länger als 500 Zeichen.');
  if (note.length > 500) errors.push('Hinweis länger als 500 Zeichen.');
  for (const [field, text] of [
    ['Frage', question],
    ['Antwort', answer],
    ['Hinweis', note],
  ] as const) {
    const match = ASCII_UMLAUT.exec(text);
    if (match) errors.push(`${field} umschreibt Umlaute („${match[0]}“).`);
  }

  if (question && !question.endsWith('?'))
    warnings.push('Frage endet nicht mit einem Fragezeichen.');
  if (question.length > 220) warnings.push('Frage ist zum Vorlesen sehr lang (über 220 Zeichen).');
  if (answer.length > 60) warnings.push('Antwort ist lang; Musterlösungen sollten knapp sein.');
  const key = answerKey(answer);
  if (key.length >= 4 && ` ${fold(question)} `.includes(` ${key} `))
    warnings.push('Die Antwort steht bereits in der Frage.');
  if (/\b(?:nicht|kein|keine|keinen)\b/i.test(question))
    warnings.push('Verneinte Frage; beim Vorlesen leicht misszuverstehen.');
  if (/\b(?:folgende[nr]?|unten|oben|siehe|Bild|Abbildung)\b/i.test(question))
    warnings.push('Bezieht sich auf etwas, das beim Vorlesen fehlt.');
  return { errors, warnings };
}
