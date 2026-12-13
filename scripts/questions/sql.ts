/**
 * Lesen und Schreiben der ergänzenden SQL-Lieferungen aus content/sql.
 * Gelesen werden nur die Eingabeblöcke der Skill-Vorlage (input_rubrics, input_questions);
 * Korrekturskripte ohne diese Blöcke tragen nichts zum Korpus bei.
 */
import { createHash } from 'node:crypto';

type SqlValue = string | number | null;

/** Zerlegt die VALUES-Liste eines INSERT in Tupel; beachtet Strings, '' und Kommentare. */
function parseTuples(sql: string, start: number): SqlValue[][] {
  const rows: SqlValue[][] = [];
  let row: SqlValue[] | null = null;
  let index = start;
  while (index < sql.length) {
    const char = sql[index];
    if (char === '-' && sql[index + 1] === '-') {
      const end = sql.indexOf('\n', index);
      index = end === -1 ? sql.length : end + 1;
    } else if (char === ';' && row === null) {
      break;
    } else if (char === '(' && row === null) {
      row = [];
      index++;
    } else if (char === ')' && row !== null) {
      rows.push(row);
      row = null;
      index++;
    } else if (char === "'" && row !== null) {
      let value = '';
      index++;
      while (index < sql.length) {
        if (sql[index] === "'") {
          if (sql[index + 1] === "'") {
            value += "'";
            index += 2;
            continue;
          }
          index++;
          break;
        }
        value += sql[index];
        index++;
      }
      row.push(value);
    } else if (row !== null && /[A-Za-z0-9.-]/.test(char ?? '')) {
      const match = /^[A-Za-z0-9.-]+/.exec(sql.slice(index));
      const token = match?.[0] ?? '';
      row.push(token.toUpperCase() === 'NULL' ? null : Number(token));
      index += token.length;
    } else {
      index++;
    }
  }
  return rows;
}

function inserts(sql: string, table: string): Record<string, SqlValue>[] {
  const pattern = new RegExp(`INSERT\\s+INTO\\s+${table}\\s*\\(([^)]*)\\)\\s*VALUES`, 'gi');
  const records: Record<string, SqlValue>[] = [];
  for (const match of sql.matchAll(pattern)) {
    const columns = (match[1] ?? '').split(',').map((column) => column.trim());
    for (const tuple of parseTuples(sql, match.index + match[0].length)) {
      records.push(Object.fromEntries(columns.map((column, i) => [column, tuple[i] ?? null])));
    }
  }
  return records;
}

export interface DeliveredQuestion {
  topicId: string;
  rubricId: string;
  rubricName?: string;
  id: string;
  level: number;
  question: string;
  answer: string;
  note?: string;
}

export function parseDelivery(sql: string): DeliveredQuestion[] {
  const names = new Map<string, string>();
  for (const rubric of inserts(sql, 'input_rubrics'))
    names.set(`${rubric.topic_id}/${rubric.id}`, String(rubric.name));
  return inserts(sql, 'input_questions').map((row) => {
    const key = `${row.topic_id}/${row.rubric_id}`;
    return {
      topicId: String(row.topic_id),
      rubricId: String(row.rubric_id),
      ...(names.has(key) ? { rubricName: names.get(key) } : {}),
      id: String(row.id),
      level: Number(row.source_level),
      question: String(row.question),
      answer: String(row.answer),
      ...(row.note === null || row.note === undefined ? {} : { note: String(row.note) }),
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Erzeugen

export function literal(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

/**
 * Stabile Frage-ID aus Inhalt: Dieselbe Lieferung ergibt bei erneutem Erzeugen dieselben IDs,
 * unabhängige Lieferungen kollidieren praktisch nie. Höchstens 64 Zeichen.
 */
export function questionId(topicId: string, rubricId: string, question: string): string {
  const hash = createHash('sha256')
    .update(`${topicId}\n${rubricId}\n${question.trim()}`)
    .digest('hex');
  return `${rubricId.slice(0, 40)}-q${hash.slice(0, 12)}`;
}

export interface DeliveryTopic {
  id: string;
  title: string;
  description?: string;
  author?: string;
  locale?: string;
}

export interface DeliveryRubric {
  id: string;
  /** Nur angeben, wenn die Rubrik neu ist oder exakt so in der Datenbank steht. */
  name?: string;
}

export interface DeliveryQuestion {
  rubricId: string;
  id: string;
  level: number;
  question: string;
  answer: string;
  note?: string | null;
}

/**
 * Füllt die Eingabeblöcke der Skill-Vorlage. Konfliktprüfung, Positionen und
 * Spielbarkeitsprüfung bleiben unverändert aus der Vorlage.
 */
export function buildDelivery(
  template: string,
  header: string,
  topicId: string,
  topic: DeliveryTopic | null,
  rubrics: DeliveryRubric[],
  questions: DeliveryQuestion[],
): string {
  const [head, rest] = template.split('-- INPUT_TOPICS:');
  const tailStart = rest?.indexOf('\nDO $$') ?? -1;
  if (head === undefined || rest === undefined || tailStart === -1)
    throw new Error('SQL-Vorlage hat nicht das erwartete Format.');
  const tail = rest.slice(tailStart + 1);
  const body = head.replace(/^(?:--[^\n]*\n)+/, header.endsWith('\n') ? header : `${header}\n`);

  const parts: string[] = [];
  if (topic) {
    parts.push(
      '-- INPUT_TOPICS: Neue Kategorie',
      'INSERT INTO input_topics (id, title, description, author, locale) VALUES',
      `(${[topic.id, topic.title, topic.description, topic.author, topic.locale].map(literal).join(', ')});`,
      '',
    );
  } else {
    parts.push('-- INPUT_TOPICS: keine, die Kategorie besteht bereits.', '');
  }
  const named = rubrics.filter((rubric) => rubric.name);
  if (named.length) {
    parts.push(
      `-- INPUT_RUBRICS: ${named.length} Rubriken (bestehende mit identischem Namen werden übersprungen)`,
      'INSERT INTO input_rubrics (topic_id, id, name, color) VALUES',
      named
        .map((rubric) => `(${[topicId, rubric.id, rubric.name].map(literal).join(', ')}, NULL)`)
        .join(',\n') + ';',
      '',
    );
  }
  parts.push(`-- INPUT_QUESTIONS: ${questions.length} Fragen`);
  parts.push(
    'INSERT INTO input_questions (topic_id, rubric_id, id, source_level, question, answer, note) VALUES',
  );
  const byRubric = new Map<string, DeliveryQuestion[]>();
  for (const question of questions)
    byRubric.set(question.rubricId, [...(byRubric.get(question.rubricId) ?? []), question]);
  const blocks = [...byRubric].map(
    ([rubricId, list]) =>
      `-- Rubrik ${rubricId}\n` +
      list
        .map(
          (q) =>
            `(${[
              topicId,
              q.rubricId,
              q.id,
              q.level,
              q.question.trim(),
              q.answer.trim(),
              q.note?.trim() || null,
            ]
              .map(literal)
              .join(', ')})`,
        )
        .join(',\n'),
  );
  parts.push(blocks.join(',\n\n') + ';', '');
  return body + parts.join('\n') + '\n' + tail;
}

// ---------------------------------------------------------------------------------------------
// Bereinigung: Löschempfehlungen einer Bestandsprüfung als abgesichertes Skript

export interface CleanupItem {
  topicId: string;
  id: string;
  /** Text zum Zeitpunkt der Prüfung; nur exakt so gespeicherte Fragen werden gelöscht. */
  question: string;
  answer: string;
  grund: string;
}

/**
 * Löscht die genannten Fragen in einer Transaktion. Sicherungen: Gelöscht wird nur, was noch
 * wortgleich in der Datenbank steht (im Admin-Backend bearbeitete Fragen bleiben), und das
 * Skript bricht ab, bevor eine Rubrik unter fünf Fragen fällt. Offene Meldungen zu gelöschten
 * Fragen gelten wie beim Löschen im Admin-Backend als erledigt.
 */
export function buildCleanup(header: string, source: string, items: CleanupItem[]): string {
  if (!items.length) throw new Error('Keine Fragen zum Löschen.');
  const rows = items
    .map(
      (item) =>
        `(${[item.topicId, item.id, item.question, item.answer, item.grund.slice(0, 500)].map(literal).join(', ')})`,
    )
    .join(',\n');
  return `${header.endsWith('\n') ? header : `${header}\n`}BEGIN;
SELECT pg_advisory_xact_lock(391002);
LOCK TABLE topics, rubrics, questions IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE bereinigung (
  topic_id varchar(64) NOT NULL,
  id varchar(64) NOT NULL,
  question varchar(500) NOT NULL,
  answer varchar(500) NOT NULL,
  grund varchar(500),
  PRIMARY KEY (topic_id, id)
) ON COMMIT DROP;

-- ${items.length} Fragen mit dem Text zum Zeitpunkt der Prüfung
INSERT INTO bereinigung (topic_id, id, question, answer, grund) VALUES
${rows};

-- Nur wortgleich gespeicherte Fragen; inzwischen bearbeitete oder gelöschte bleiben unberührt.
CREATE TEMP TABLE treffer ON COMMIT DROP AS
SELECT b.topic_id, b.id FROM bereinigung b
JOIN questions q ON q.topic_id = b.topic_id AND q.id = b.id
  AND q.question = b.question AND q.answer = b.answer;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM rubrics r
    WHERE r.topic_id IN (SELECT topic_id FROM bereinigung)
      AND (SELECT COUNT(*) FROM questions q
        WHERE q.topic_id = r.topic_id AND q.rubric_id = r.id
          AND NOT EXISTS (SELECT 1 FROM treffer t WHERE t.topic_id = q.topic_id AND t.id = q.id)) < 5
  ) THEN
    RAISE EXCEPTION 'Danach hätte eine Rubrik weniger als 5 Fragen. Zuerst Ersatzfragen einspielen.';
  END IF;
  RAISE NOTICE 'Lösche % von % Fragen; die übrigen fehlen bereits oder wurden bearbeitet.',
    (SELECT COUNT(*) FROM treffer), (SELECT COUNT(*) FROM bereinigung);
END $$;

UPDATE question_reports qr SET resolved_at = now(), resolved_by = ${literal(`bereinigung:${source}`.slice(0, 200))}
FROM treffer t
WHERE qr.topic_id = t.topic_id AND qr.question_id = t.id AND qr.resolved_at IS NULL;

DELETE FROM questions q USING treffer t WHERE q.topic_id = t.topic_id AND q.id = t.id;
COMMIT;
`;
}
