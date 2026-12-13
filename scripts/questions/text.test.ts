import { describe, expect, it } from 'vitest';
import {
  answerKey,
  classify,
  fingerprint,
  fold,
  lint,
  matchesClassic,
  prepareClassics,
  similarity,
} from './text';

const sim = (q1: string, a1: string, q2: string, a2: string) =>
  similarity(fingerprint(q1, a1), fingerprint(q2, a2));

describe('fold und answerKey', () => {
  it('schreibt Umlaute aus und entfernt Satzzeichen', () => {
    expect(fold('Größe: „Über“ – Straße!')).toBe('groesse ueber strasse');
  });
  it('entfernt Artikel und Klammerzusätze aus Antworten', () => {
    expect(answerKey('Der Riesling (Weißwein)')).toBe('riesling');
    expect(answerKey('Die Hefe')).toBe('hefe');
  });
});

describe('Ähnlichkeit', () => {
  it('erkennt dieselbe Tatsache in anderer Formulierung als Dublette', () => {
    const result = sim(
      'Welcher Fluss fließt durch Wien, Budapest und Belgrad?',
      'Donau',
      'Dieser Fluss fließt durch Wien, Budapest und Belgrad.',
      'Die Donau',
    );
    expect(classify(result)).toBe('dublette');
  });

  it('erkennt umgedrehte Fragen über die Antwort im anderen Fragetext', () => {
    const result = sim(
      'Aus welcher Pflanze wird Tequila gebrannt?',
      'Blaue Agave',
      'Dieser mexikanische Schnaps wird aus der blauen Agave gebrannt.',
      'Tequila',
    );
    expect(result.reversed).toBe(true);
    expect(classify(result)).not.toBeNull();
  });

  it('wertet gleiche Frageschablonen mit anderer Antwort höchstens als Verdacht', () => {
    const result = sim(
      'Wofür steht die Abkürzung „GmbH“?',
      'Gesellschaft mit beschränkter Haftung',
      'Wofür steht die Abkürzung CPU?',
      'Central Processing Unit',
    );
    expect(classify(result)).toBe('verdacht');
  });

  it('ignoriert kurze Allerweltsantworten ohne thematische Nähe', () => {
    const result = sim(
      'Wie viele Ringe zeigt die olympische Flagge?',
      'Fünf',
      'So viele Finger hat eine Hand.',
      'Fünf',
    );
    expect(classify(result)).toBeNull();
    const name = sim(
      'Wer schoss 2014 das Siegtor im WM-Finale?',
      'Mario Götze',
      'Welcher Klempner rettet Prinzessin Peach?',
      'Mario',
    );
    expect(name.sameAnswer).toBe(false);
  });

  it('erkennt Teilantworten mit ausreichender Länge als gleiche Antwort', () => {
    expect(
      sim(
        'Wer traf 2014 im Finale?',
        'Mario Götze',
        'Wer schoss das Tor zum WM-Titel 2014?',
        'Götze',
      ).sameAnswer,
    ).toBe(true);
    expect(
      sim(
        'Wer entwickelte den Dübel?',
        'Artur Fischer',
        'Welcher Erfinder aus Waldachtal?',
        'Fischer',
      ).sameAnswer,
    ).toBe(true);
  });
});

describe('lint', () => {
  const base = { level: 3, question: 'Wie heißt die Stadt?', answer: 'Bonn' };
  it('akzeptiert eine saubere Frage', () => {
    expect(lint(base)).toEqual({ errors: [], warnings: [] });
  });
  it('meldet Stufen außerhalb von 1 bis 9 und leere Texte als Fehler', () => {
    expect(lint({ ...base, level: 10 }).errors).toHaveLength(1);
    expect(lint({ ...base, level: 2.5 }).errors).toHaveLength(1);
    expect(lint({ ...base, answer: ' ' }).errors).toContain('Antwort ist leer.');
  });
  it('verbietet umschriebene Umlaute', () => {
    expect(lint({ ...base, question: 'Wofuer steht das?' }).errors[0]).toMatch(/Umlaute/);
    expect(lint({ ...base, note: 'Gilt auch fuer Bier.' }).errors[0]).toMatch(/Hinweis/);
  });
  it('warnt bei Antwortverrat, Verneinung und fehlendem Fragezeichen', () => {
    const { warnings } = lint({
      level: 3,
      question: 'Welche Stadt ist nicht Bonn',
      answer: 'Bonn',
    });
    expect(warnings).toEqual(
      expect.arrayContaining([
        'Frage endet nicht mit einem Fragezeichen.',
        'Die Antwort steht bereits in der Frage.',
        'Verneinte Frage; beim Vorlesen leicht misszuverstehen.',
      ]),
    );
  });
});

describe('matchesClassic', () => {
  const [canberra, einheit] = prepareClassics([
    {
      fakt: 'Hauptstadt von Australien',
      antwort: 'Canberra',
      stichworte: ['Australien', 'Hauptstadt'],
    },
    { fakt: 'Tag der Deutschen Einheit', antwort: '3. Oktober', stichworte: ['Einheit'] },
  ]);
  const check = (question: string, answer: string, classic = canberra!) =>
    matchesClassic(fingerprint(question, answer), classic);

  it('trifft umformulierte und umgedrehte Klassiker', () => {
    expect(check('Welche Stadt ist Hauptstadt Australiens?', 'Canberra')).toBe(true);
    expect(check('Welches Land hat die Hauptstadt Canberra?', 'Australien')).toBe(true);
  });
  it('lässt ein einzelnes Stichwort ohne passende Antwort nicht genügen', () => {
    expect(
      check('Wofür steht SI bei den SI-Einheiten?', 'Système international d’unités', einheit),
    ).toBe(false);
    expect(check('An welchem Tag feiert man die Deutsche Einheit?', '3. Oktober', einheit)).toBe(
      true,
    );
  });
});
