import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildDelivery, parseDelivery, questionId } from './sql';

const template = readFileSync(
  new URL('../../.github/skills/create-jeopardy-questions/assets/add-content.sql', import.meta.url),
  'utf8',
);

describe('SQL-Lieferungen', () => {
  const questions = [
    {
      rubricId: 'prost',
      id: 'prost-qa',
      level: 2,
      question: "Was trinkt O'Brien?",
      answer: 'Stout',
      note: null,
    },
    {
      rubricId: 'prost',
      id: 'prost-qb',
      level: 5,
      question: 'Welches Glas (rund)?',
      answer: 'Stange',
      note: 'Kölsch; „Stangen“ gilt.',
    },
  ];

  it('füllt die Vorlage und liest die eigenen Eingabeblöcke wieder ein', () => {
    const sql = buildDelivery(
      template,
      '-- Kopf',
      'kneipenquiz',
      null,
      [{ id: 'prost', name: 'Prost!' }],
      questions,
    );
    expect(sql.startsWith('-- Kopf\nBEGIN;')).toBe(true);
    expect(sql).toContain("'Was trinkt O''Brien?'");
    expect(sql).toContain('pg_advisory_xact_lock(391002)');
    expect(sql.trimEnd().endsWith('COMMIT;')).toBe(true);
    expect(parseDelivery(sql)).toEqual([
      {
        topicId: 'kneipenquiz',
        rubricId: 'prost',
        rubricName: 'Prost!',
        id: 'prost-qa',
        level: 2,
        question: "Was trinkt O'Brien?",
        answer: 'Stout',
      },
      {
        topicId: 'kneipenquiz',
        rubricId: 'prost',
        rubricName: 'Prost!',
        id: 'prost-qb',
        level: 5,
        question: 'Welches Glas (rund)?',
        answer: 'Stange',
        note: 'Kölsch; „Stangen“ gilt.',
      },
    ]);
  });

  it('legt ein neues Thema nur auf Wunsch an', () => {
    const sql = buildDelivery(
      template,
      '-- Kopf',
      'neu',
      { id: 'neu', title: 'Neu', locale: 'de-DE' },
      [],
      questions,
    );
    expect(sql).toContain("('neu', 'Neu', NULL, NULL, 'de-DE');");
    expect(sql).not.toContain('INSERT INTO input_rubrics (topic_id');
  });

  it('liest bestehende Lieferungen aus content/sql', () => {
    const sql = readFileSync(
      new URL('../../content/sql/2026-12-13-kneipenquiz-initial.sql', import.meta.url),
      'utf8',
    );
    const delivered = parseDelivery(sql);
    expect(delivered).toHaveLength(72);
    expect(delivered[0]).toMatchObject({
      topicId: 'kneipenquiz',
      rubricId: 'prost',
      level: 1,
      answer: 'Oktoberfest',
    });
  });

  it('bildet stabile, gültige IDs aus dem Inhalt', () => {
    const id = questionId('kneipenquiz', 'typisch-deutsch', 'Frage?');
    expect(id).toBe(questionId('kneipenquiz', 'typisch-deutsch', ' Frage? '));
    expect(id).not.toBe(questionId('kneipenquiz', 'typisch-deutsch', 'Andere Frage?'));
    expect(id).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    expect(questionId('t', 'x'.repeat(64), 'F').length).toBeLessThanOrEqual(64);
  });
});
