/**
 * Auswertung der Agentenurteile: aus Entwürfen, Dubletten-, Fakten- und Stufenurteilen wird
 * deterministisch entschieden, welche Fragen angenommen, zurückgestellt oder verworfen werden.
 * Die Agenten liefern nur Urteile; die Regeln stehen hier und sind getestet.
 */
import type { Candidate, DuplicateVerdict, FactVerdict, LevelFile } from './files';
import { lint } from './text';

/**
 * Stufe aus dem geschätzten Anteil der Teams, die die Antwort wissen. Gemeint ist eine
 * typische Kneipenquiz-Runde: Teams aus drei bis fünf Leuten, gemischtes Alter, ohne Handy.
 * Untere Grenze in Prozent je Stufe; dieselbe Tabelle steht in content/quiz-qualitaet.
 */
export const SHARE_FLOOR: Record<number, number> = {
  1: 90,
  2: 75,
  3: 60,
  4: 45,
  5: 30,
  6: 20,
  7: 12,
  8: 5,
  9: 0,
};

export function levelFromShare(share: number): number {
  for (let level = 1; level <= 9; level++) if (share >= (SHARE_FLOOR[level] ?? 0)) return level;
  return 9;
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

export type Status = 'angenommen' | 'reserve' | 'verworfen';

export interface Decision {
  key: string;
  rubricId: string;
  status: Status;
  /** Stufe nach Bewertung; bei fehlenden Urteilen die Stufe des Entwurfs. */
  level: number;
  originalLevel: number;
  question: string;
  answer: string;
  note: string | null;
  begruendung?: string;
  shares: number[];
  raterLevels: number[];
  klassiker: number | null;
  fakten: FactVerdict['urteil'] | null;
  korrigiert: boolean;
  gruende: string[];
  hinweise: string[];
}

export interface EvaluationInput {
  mode: 'erzeugen' | 'pruefen';
  candidates: Candidate[];
  duplicates: DuplicateVerdict[];
  facts: FactVerdict[];
  levels: LevelFile[];
  /** Vorhandene Fragen je `rubrik/stufe`; nur im Modus „erzeugen“ für die Quote. */
  existing: Record<string, number>;
  /** Zielanzahl je Rubrik und Stufe einschließlich Bestand. */
  target: number;
}

/** Ab dieser Spanne der Bewerterstufen gilt eine Frage als unklar eingeschätzt. */
const MAX_SPREAD = 4;

export function evaluate(input: EvaluationInput): Decision[] {
  const duplicates = new Map(input.duplicates.map((verdict) => [verdict.key, verdict]));
  const facts = new Map(input.facts.map((verdict) => [verdict.key, verdict]));

  const decisions = input.candidates.map((candidate): Decision => {
    const gruende: string[] = [];
    const fact = facts.get(candidate.key);
    const korrigiert = fact?.urteil === 'korrigieren';
    const question = (korrigiert && fact.frage) || candidate.question;
    const answer = (korrigiert && fact.antwort) || candidate.answer;
    const note = korrigiert && fact.hinweis !== undefined ? fact.hinweis : (candidate.note ?? null);

    const shares = input.levels
      .map((file) => file.urteile.find((verdict) => verdict.key === candidate.key)?.anteil)
      .filter((share): share is number => typeof share === 'number');
    const raterLevels = shares.map(levelFromShare);
    const level = shares.length >= 2 ? levelFromShare(median(shares)) : candidate.level;

    let status: Status = 'angenommen';
    const reject = (reason: string) => {
      status = 'verworfen';
      gruende.push(reason);
    };
    const hold = (reason: string) => {
      if (status === 'angenommen') status = 'reserve';
      gruende.push(reason);
    };

    const checked = lint({ level, question, answer, note });
    checked.errors.forEach(reject);

    const duplicate = duplicates.get(candidate.key);
    if (!duplicate) hold('Nicht auf Dubletten geprüft.');
    else {
      if (duplicate.dublette)
        reject(
          `Dublette${duplicate.dubletteVon ? ` von ${duplicate.dubletteVon}` : ''}${duplicate.grund ? `: ${duplicate.grund}` : '.'}`,
        );
      if (duplicate.klassiker >= 2)
        reject(
          `Kneipenquiz-Klassiker (${duplicate.klassiker}/3)${duplicate.grund ? `: ${duplicate.grund}` : '.'}`,
        );
    }

    if (!fact) hold('Fakten und Verständlichkeit ungeprüft.');
    else if (fact.urteil === 'verwerfen') reject(`Faktenprüfung: ${fact.grund ?? 'verworfen'}`);

    if (shares.length < 2) hold('Zu wenige Stufenurteile.');
    else if (Math.max(...raterLevels) - Math.min(...raterLevels) >= MAX_SPREAD)
      hold(`Bewerter uneinig (Stufen ${raterLevels.join(', ')}).`);

    return {
      key: candidate.key,
      rubricId: candidate.rubricId,
      status,
      level,
      originalLevel: candidate.level,
      question,
      answer,
      note,
      ...(candidate.begruendung ? { begruendung: candidate.begruendung } : {}),
      shares,
      raterLevels,
      klassiker: duplicate?.klassiker ?? null,
      fakten: fact?.urteil ?? null,
      korrigiert,
      gruende,
      hinweise: checked.warnings,
    };
  });

  if (input.mode === 'erzeugen') applyQuota(decisions, input.existing, input.target);
  return decisions;
}

function spread(decision: Decision): number {
  return decision.raterLevels.length
    ? Math.max(...decision.raterLevels) - Math.min(...decision.raterLevels)
    : 9;
}

/** Bevorzugt frische, unstrittige Fragen; der Rest geht als Reserve in spätere Läufe. */
function priority(a: Decision, b: Decision): number {
  return (
    (a.klassiker ?? 3) - (b.klassiker ?? 3) ||
    Number(a.korrigiert) - Number(b.korrigiert) ||
    spread(a) - spread(b) ||
    Math.abs(a.originalLevel - a.level) - Math.abs(b.originalLevel - b.level) ||
    a.hinweise.length - b.hinweise.length ||
    a.key.localeCompare(b.key)
  );
}

function applyQuota(decisions: Decision[], existing: Record<string, number>, target: number): void {
  const groups = new Map<string, Decision[]>();
  for (const decision of decisions.filter((d) => d.status === 'angenommen')) {
    const group = `${decision.rubricId}/${decision.level}`;
    groups.set(group, [...(groups.get(group) ?? []), decision]);
  }
  for (const [group, list] of groups) {
    const free = Math.max(0, target - (existing[group] ?? 0));
    list.sort(priority).forEach((decision, index) => {
      if (index >= free) {
        decision.status = 'reserve';
        decision.gruende.push(`Stufe ${decision.level} ist mit ${target} Fragen bereits voll.`);
      }
    });
  }
}

/** Fehlbestand je Rubrik und Stufe nach der Auswertung – nichts wird stillschweigend gekappt. */
export function shortfall(
  decisions: Decision[],
  existing: Record<string, number>,
  target: number,
  rubricIds: string[],
): { rubricId: string; level: number; fehlen: number }[] {
  const result: { rubricId: string; level: number; fehlen: number }[] = [];
  for (const rubricId of rubricIds) {
    for (let level = 1; level <= 9; level++) {
      const accepted = decisions.filter(
        (d) => d.status === 'angenommen' && d.rubricId === rubricId && d.level === level,
      ).length;
      const missing = target - (existing[`${rubricId}/${level}`] ?? 0) - accepted;
      if (missing > 0) result.push({ rubricId, level, fehlen: missing });
    }
  }
  return result;
}

// ---------------------------------------------------------------------------------------------
// Bericht

function cell(text: string): string {
  return text.replaceAll('|', '\\|').replaceAll('\n', ' ');
}

function row(decision: Decision): string {
  const stufe =
    decision.level === decision.originalLevel
      ? String(decision.level)
      : `${decision.originalLevel} → ${decision.level}`;
  const anteile = decision.shares.length ? decision.shares.map((s) => `${s} %`).join(' / ') : '–';
  const notes = [
    ...decision.gruende,
    ...decision.hinweise,
    decision.korrigiert ? 'Text korrigiert.' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return `| \`${decision.key}\` | ${stufe} | ${anteile} | ${decision.klassiker ?? '–'} | ${cell(decision.question)} | ${cell(decision.answer)} | ${cell(notes)} |`;
}

const TABLE_HEAD = [
  '| Schlüssel | Stufe | Anteile der Bewerter | Klassiker | Frage | Antwort | Anmerkungen |',
  '| --- | --- | --- | --- | --- | --- | --- |',
];

export function renderReport(
  title: string,
  mode: 'erzeugen' | 'pruefen',
  decisions: Decision[],
  missing: { rubricId: string; level: number; fehlen: number }[],
): string {
  const lines = [`# ${title}`, ''];
  const count = (status: Status) => decisions.filter((d) => d.status === status).length;
  if (mode === 'erzeugen') {
    lines.push(
      `Entwürfe: ${decisions.length} · angenommen: ${count('angenommen')} · Reserve: ${count('reserve')} · verworfen: ${count('verworfen')}`,
      '',
    );
    if (missing.length) {
      lines.push(
        '## Fehlbestand',
        '',
        'Diese Stufen erreichen das Ziel nicht; ein weiterer Lauf kann sie füllen.',
        '',
      );
      for (const gap of missing)
        lines.push(`- \`${gap.rubricId}\` Stufe ${gap.level}: ${gap.fehlen} fehlen`);
      lines.push('');
    }
    for (const [status, heading] of [
      ['angenommen', 'Angenommen'],
      ['reserve', 'Reserve'],
      ['verworfen', 'Verworfen'],
    ] as const) {
      const list = decisions.filter((d) => d.status === status).sort((a, b) => a.level - b.level);
      if (!list.length) continue;
      lines.push(`## ${heading}`, '', ...TABLE_HEAD, ...list.map(row), '');
    }
  } else {
    const changed = decisions.filter(
      (d) => d.status === 'angenommen' && (d.level !== d.originalLevel || d.korrigiert),
    );
    const doubtful = decisions.filter((d) => d.status !== 'angenommen');
    lines.push(
      `Geprüft: ${decisions.length} · unverändert gut: ${decisions.length - changed.length - doubtful.length} · ` +
        `Stufe oder Text anpassen: ${changed.length} · löschen oder ersetzen: ${count('verworfen')} · unklar: ${count('reserve')}`,
      '',
      'Die Datenbank wird nicht verändert. Änderungen nimmt der Betreiber im Admin-Backend vor.',
      '',
    );
    if (count('verworfen')) {
      lines.push(
        '## Löschen oder ersetzen',
        '',
        ...TABLE_HEAD,
        ...decisions.filter((d) => d.status === 'verworfen').map(row),
        '',
      );
    }
    if (changed.length)
      lines.push('## Stufe oder Text anpassen', '', ...TABLE_HEAD, ...changed.map(row), '');
    if (count('reserve')) {
      lines.push(
        '## Unklar, bitte selbst ansehen',
        '',
        ...TABLE_HEAD,
        ...decisions.filter((d) => d.status === 'reserve').map(row),
        '',
      );
    }
  }
  return lines.join('\n');
}
