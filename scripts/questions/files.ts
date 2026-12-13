/**
 * Dateiformate des Fragen-Workflows. Agenten schreiben Entwürfe und Urteile als JSON-Dateien
 * in ein Arbeitsverzeichnis; jede Datei nennt ihre Art im Feld `art`. Die Prüfungen hier sind
 * absichtlich streng und sprechen Deutsch, damit ein Agent seine Datei selbst reparieren kann.
 */

export interface Draft {
  level: number;
  question: string;
  answer: string;
  note?: string | null;
  /** Fakt und Quelle in einem Satz; landet nur im Bericht, nicht in der Datenbank. */
  begruendung?: string;
}

export interface Candidate extends Draft {
  key: string;
  rubricId: string;
}

export interface DraftFile {
  art: 'entwurf';
  questions: Draft[];
}

export interface CandidateFile {
  art: 'kandidaten';
  topicId: string;
  rubrics: { id: string; name?: string }[];
  questions: Candidate[];
}

export interface DuplicateVerdict {
  key: string;
  dublette: boolean;
  dubletteVon?: string;
  /** 0 frisch, 1 schon mal gehört, 2 bekannter Klassiker, 3 Standardfrage jedes Kneipenquiz. */
  klassiker: 0 | 1 | 2 | 3;
  grund?: string;
}

export interface DuplicateFile {
  art: 'dubletten';
  urteile: DuplicateVerdict[];
}

export interface FactVerdict {
  key: string;
  urteil: 'ok' | 'korrigieren' | 'verwerfen';
  frage?: string;
  antwort?: string;
  hinweis?: string | null;
  grund?: string;
}

export interface FactFile {
  art: 'fakten';
  urteile: FactVerdict[];
}

export interface LevelVerdict {
  key: string;
  /** Geschätzter Anteil der Teams in Prozent, die die Antwort wissen. */
  anteil: number;
}

export interface LevelFile {
  art: 'stufen';
  bewerter: string;
  urteile: LevelVerdict[];
}

export type WorkflowFile = DraftFile | CandidateFile | DuplicateFile | FactFile | LevelFile;

type Check = (value: unknown, path: string, issues: string[]) => void;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function field(
  record: Record<string, unknown>,
  name: string,
  path: string,
  issues: string[],
  kind: 'string' | 'number' | 'boolean' | 'array',
  optional = false,
): void {
  const value = record[name];
  if (value === undefined || (optional && value === null)) {
    if (!optional) issues.push(`${path}.${name} fehlt.`);
    return;
  }
  const ok = kind === 'array' ? Array.isArray(value) : typeof value === kind;
  if (!ok) issues.push(`${path}.${name} muss ${kind} sein.`);
}

const draftCheck: Check = (value, path, issues) => {
  if (!isObject(value)) return void issues.push(`${path} muss ein Objekt sein.`);
  field(value, 'level', path, issues, 'number');
  field(value, 'question', path, issues, 'string');
  field(value, 'answer', path, issues, 'string');
  field(value, 'note', path, issues, 'string', true);
  field(value, 'begruendung', path, issues, 'string', true);
};

const candidateCheck: Check = (value, path, issues) => {
  draftCheck(value, path, issues);
  if (!isObject(value)) return;
  field(value, 'key', path, issues, 'string');
  field(value, 'rubricId', path, issues, 'string');
};

const duplicateCheck: Check = (value, path, issues) => {
  if (!isObject(value)) return void issues.push(`${path} muss ein Objekt sein.`);
  field(value, 'key', path, issues, 'string');
  field(value, 'dublette', path, issues, 'boolean');
  field(value, 'dubletteVon', path, issues, 'string', true);
  field(value, 'grund', path, issues, 'string', true);
  if (![0, 1, 2, 3].includes(value.klassiker as number))
    issues.push(`${path}.klassiker muss 0, 1, 2 oder 3 sein.`);
};

const factCheck: Check = (value, path, issues) => {
  if (!isObject(value)) return void issues.push(`${path} muss ein Objekt sein.`);
  field(value, 'key', path, issues, 'string');
  if (!['ok', 'korrigieren', 'verwerfen'].includes(value.urteil as string))
    issues.push(`${path}.urteil muss ok, korrigieren oder verwerfen sein.`);
  for (const name of ['frage', 'antwort', 'hinweis', 'grund'])
    field(value, name, path, issues, 'string', true);
  if (
    value.urteil === 'korrigieren' &&
    !value.frage &&
    !value.antwort &&
    value.hinweis === undefined
  )
    issues.push(`${path}: Bei „korrigieren“ mindestens frage, antwort oder hinweis angeben.`);
  if (value.urteil === 'verwerfen' && !value.grund)
    issues.push(`${path}: Bei „verwerfen“ einen grund angeben.`);
};

const levelCheck: Check = (value, path, issues) => {
  if (!isObject(value)) return void issues.push(`${path} muss ein Objekt sein.`);
  field(value, 'key', path, issues, 'string');
  const share = value.anteil;
  if (typeof share !== 'number' || share < 0 || share > 100)
    issues.push(`${path}.anteil muss 0 bis 100 sein.`);
};

function list(record: Record<string, unknown>, name: string, check: Check, issues: string[]): void {
  const value = record[name];
  if (!Array.isArray(value)) return void issues.push(`${name} muss eine Liste sein.`);
  value.forEach((item, index) => check(item, `${name}[${index}]`, issues));
}

function uniqueKeys(items: { key: string }[], issues: string[]): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.key)) issues.push(`key „${item.key}“ kommt doppelt vor.`);
    seen.add(item.key);
  }
}

/** Prüft eine Workflow-Datei; liefert die Datei oder eine Liste deutscher Fehlermeldungen. */
export function parseWorkflowFile(value: unknown): { file: WorkflowFile } | { issues: string[] } {
  const issues: string[] = [];
  if (!isObject(value)) return { issues: ['Datei muss ein JSON-Objekt sein.'] };
  switch (value.art) {
    case 'entwurf':
      list(value, 'questions', draftCheck, issues);
      break;
    case 'kandidaten':
      field(value, 'topicId', 'datei', issues, 'string');
      field(value, 'rubrics', 'datei', issues, 'array');
      list(value, 'questions', candidateCheck, issues);
      if (!issues.length) uniqueKeys(value.questions as Candidate[], issues);
      break;
    case 'dubletten':
      list(value, 'urteile', duplicateCheck, issues);
      if (!issues.length) uniqueKeys(value.urteile as DuplicateVerdict[], issues);
      break;
    case 'fakten':
      list(value, 'urteile', factCheck, issues);
      if (!issues.length) uniqueKeys(value.urteile as FactVerdict[], issues);
      break;
    case 'stufen':
      field(value, 'bewerter', 'datei', issues, 'string');
      list(value, 'urteile', levelCheck, issues);
      if (!issues.length) uniqueKeys(value.urteile as LevelVerdict[], issues);
      break;
    default:
      issues.push('Feld „art“ muss entwurf, kandidaten, dubletten, fakten oder stufen sein.');
  }
  return issues.length ? { issues } : { file: value as unknown as WorkflowFile };
}

/** Standardpfad des Prüfberichts neben der Kandidatendatei; überschreibt nie die Eingabe. */
export function checkReportPath(file: string): string {
  const report = file.replace(/kandidaten(-[^/]*)?\.json$/, 'pruefung$1.json');
  return report !== file ? report : file.replace(/(\.json)?$/, '-pruefung.json');
}
