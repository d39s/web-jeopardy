import { describe, expect, it } from 'vitest';
import { evaluate, levelFromShare, renderReport, shortfall } from './evaluate';
import type { EvaluationInput } from './evaluate';
import { checkReportPath, parseWorkflowFile } from './files';
import type { Candidate } from './files';

const candidate = (key: string, level: number, extra: Partial<Candidate> = {}): Candidate => ({
  key,
  rubricId: 'prost',
  level,
  question: `Frage ${key}?`,
  answer: `Antwort ${key}`,
  ...extra,
});

function input(candidates: Candidate[], overrides: Partial<EvaluationInput> = {}): EvaluationInput {
  const keys = candidates.map((c) => c.key);
  return {
    mode: 'erzeugen',
    candidates,
    duplicates: keys.map((key) => ({ key, dublette: false, klassiker: 0 })),
    facts: keys.map((key) => ({ key, urteil: 'ok' })),
    levels: ['a', 'b', 'c'].map((bewerter) => ({
      art: 'stufen',
      bewerter,
      urteile: keys.map((key) => ({ key, anteil: 50 })),
    })),
    existing: {},
    target: 11,
    ...overrides,
  };
}

describe('levelFromShare', () => {
  it('bildet die Skala aus content/quiz-qualitaet ab', () => {
    expect([95, 90, 89, 75, 60, 45, 30, 20, 12, 5, 4, 0].map(levelFromShare)).toEqual([
      1, 1, 2, 2, 3, 4, 5, 6, 7, 8, 9, 9,
    ]);
  });
});

describe('evaluate', () => {
  it('setzt die Stufe aus dem Median der blinden Bewertungen', () => {
    const data = input([candidate('a', 2)]);
    data.levels = [15, 25, 50].map((anteil, i) => ({
      art: 'stufen',
      bewerter: `r${i}`,
      urteile: [{ key: 'a', anteil }],
    }));
    const [decision] = evaluate(data);
    expect(decision).toMatchObject({
      level: 6,
      originalLevel: 2,
      status: 'angenommen',
      raterLevels: [7, 6, 4],
    });
  });

  it('verwirft Dubletten, Klassiker und falsche Fakten mit Grund', () => {
    const data = input([candidate('d', 4), candidate('k', 4), candidate('f', 4)]);
    data.duplicates = [
      { key: 'd', dublette: true, dubletteVon: 'allgemeinwissen/x', klassiker: 0 },
      { key: 'k', dublette: false, klassiker: 2, grund: 'Steht in jedem Quiz.' },
      { key: 'f', dublette: false, klassiker: 0 },
    ];
    data.facts = [
      { key: 'd', urteil: 'ok' },
      { key: 'k', urteil: 'ok' },
      { key: 'f', urteil: 'verwerfen', grund: 'Jahr falsch.' },
    ];
    const decisions = evaluate(data);
    expect(decisions.map((d) => d.status)).toEqual(['verworfen', 'verworfen', 'verworfen']);
    expect(decisions[0]?.gruende[0]).toContain('allgemeinwissen/x');
    expect(decisions[2]?.gruende[0]).toBe('Faktenprüfung: Jahr falsch.');
  });

  it('übernimmt Korrekturen der Faktenprüfung und prüft das Ergebnis erneut', () => {
    const data = input([candidate('a', 4), candidate('b', 4)]);
    data.facts = [
      { key: 'a', urteil: 'korrigieren', antwort: 'Neu', hinweis: null },
      { key: 'b', urteil: 'korrigieren', frage: 'Wofuer steht das?' },
    ];
    const [a, b] = evaluate(data);
    expect(a).toMatchObject({ answer: 'Neu', note: null, korrigiert: true, status: 'angenommen' });
    expect(b?.status).toBe('verworfen');
  });

  it('stellt ungeprüfte und strittige Fragen zurück statt sie anzunehmen', () => {
    const data = input([candidate('a', 4), candidate('b', 4)]);
    data.facts = [{ key: 'b', urteil: 'ok' }];
    data.levels = [95, 3, 50].map((anteil, i) => ({
      art: 'stufen',
      bewerter: `r${i}`,
      urteile: [
        { key: 'a', anteil },
        { key: 'b', anteil },
      ],
    }));
    const [a, b] = evaluate(data);
    expect(a?.status).toBe('reserve');
    expect(a?.gruende).toContain('Fakten und Verständlichkeit ungeprüft.');
    expect(b?.gruende[0]).toMatch(/uneinig/);
  });

  it('füllt jede Stufe bis zum Ziel und bevorzugt frische Fragen', () => {
    const data = input([candidate('alt', 4), candidate('frisch', 4), candidate('drittes', 4)], {
      existing: { 'prost/4': 9 },
    });
    data.duplicates = [
      { key: 'alt', dublette: false, klassiker: 1 },
      { key: 'frisch', dublette: false, klassiker: 0 },
      { key: 'drittes', dublette: false, klassiker: 0 },
    ];
    const decisions = evaluate(data);
    const status = Object.fromEntries(decisions.map((d) => [d.key, d.status]));
    expect(status).toEqual({ alt: 'reserve', frisch: 'angenommen', drittes: 'angenommen' });
    expect(shortfall(decisions, data.existing, 11, ['prost'])).toHaveLength(8);
  });

  it('wendet im Prüfmodus keine Quote an und schreibt Empfehlungen', () => {
    const data = input([candidate('a', 1), candidate('b', 1)], { mode: 'pruefen', target: 1 });
    data.duplicates = [
      { key: 'a', dublette: false, klassiker: 0 },
      { key: 'b', dublette: false, klassiker: 3, grund: 'Canberra' },
    ];
    const decisions = evaluate(data);
    expect(decisions.map((d) => d.status)).toEqual(['angenommen', 'verworfen']);
    const report = renderReport('Prüfung', 'pruefen', decisions, []);
    expect(report).toContain('## Löschen oder ersetzen');
    expect(report).toContain('## Stufe oder Text anpassen');
  });
});

describe('parseWorkflowFile', () => {
  it('akzeptiert gültige Urteilsdateien', () => {
    expect(
      parseWorkflowFile({ art: 'stufen', bewerter: 'x', urteile: [{ key: 'a', anteil: 40 }] }),
    ).toHaveProperty('file');
  });
  it('meldet Fehler verständlich', () => {
    const result = parseWorkflowFile({
      art: 'fakten',
      urteile: [
        { key: 'a', urteil: 'verwerfen' },
        { key: 'b', urteil: 'korrigieren' },
        { key: 'c', urteil: 'vielleicht' },
      ],
    });
    expect(result).toEqual({
      issues: [
        'urteile[0]: Bei „verwerfen“ einen grund angeben.',
        'urteile[1]: Bei „korrigieren“ mindestens frage, antwort oder hinweis angeben.',
        'urteile[2].urteil muss ok, korrigieren oder verwerfen sein.',
      ],
    });
    expect(
      parseWorkflowFile({
        art: 'stufen',
        bewerter: 'x',
        urteile: [
          { key: 'a', anteil: 40 },
          { key: 'a', anteil: 3 },
        ],
      }),
    ).toEqual({
      issues: ['key „a“ kommt doppelt vor.'],
    });
    expect(parseWorkflowFile([])).toEqual({ issues: ['Datei muss ein JSON-Objekt sein.'] });
  });
});

describe('checkReportPath', () => {
  it('legt den Bericht neben die Eingabe, ohne sie zu überschreiben', () => {
    expect(checkReportPath('lauf/kandidaten.json')).toBe('lauf/pruefung.json');
    expect(checkReportPath('lauf/kandidaten-x.json')).toBe('lauf/pruefung-x.json');
    expect(checkReportPath('gesamt/lieferung.json')).toBe('gesamt/lieferung-pruefung.json');
  });
});
