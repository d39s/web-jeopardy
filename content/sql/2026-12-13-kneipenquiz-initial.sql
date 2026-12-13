-- Ergänzende PostgreSQL-Inhaltslieferung: Kneipenquiz (Grundbestand); keine Migration.
-- Datei: content/sql/2026-12-13-kneipenquiz-initial.sql
-- Keine bestehenden Themen, Fragen, Scores oder Historien aendern.
BEGIN;
SELECT pg_advisory_xact_lock(391002);
LOCK TABLE topics, rubrics, questions IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE input_topics (
  id varchar(64) PRIMARY KEY,
  title varchar(80) NOT NULL,
  description varchar(300),
  author varchar(80),
  locale varchar(20)
) ON COMMIT DROP;
CREATE TEMP TABLE input_rubrics (
  topic_id varchar(64) NOT NULL,
  id varchar(64) NOT NULL,
  name varchar(40) NOT NULL,
  color varchar(9),
  PRIMARY KEY (topic_id, id)
) ON COMMIT DROP;
CREATE TEMP TABLE input_questions (
  topic_id varchar(64) NOT NULL,
  rubric_id varchar(64) NOT NULL,
  id varchar(64) NOT NULL,
  source_level smallint NOT NULL CHECK (source_level BETWEEN 1 AND 9),
  question varchar(500) NOT NULL,
  answer varchar(500) NOT NULL,
  note varchar(500),
  PRIMARY KEY (topic_id, id)
) ON COMMIT DROP;

-- INPUT_TOPICS: Neue Kategorie Kneipenquiz
INSERT INTO input_topics (id, title, description, author, locale) VALUES
('kneipenquiz', 'Kneipenquiz', 'Der Quizabend am Tresen: Getränke, Sport, Musik, Film und Fernsehen, Länder, typisch Deutsches, Abkürzungen und Kurioses.', 'Projektteam', 'de-DE');

-- INPUT_RUBRICS: 8 Rubriken
INSERT INTO input_rubrics (topic_id, id, name, color) VALUES
('kneipenquiz', 'prost', 'Prost! Getränke & Tresen', NULL),
('kneipenquiz', 'anpfiff', 'Anpfiff: Sport', NULL),
('kneipenquiz', 'ohrwurm', 'Ohrwurm: Musik', NULL),
('kneipenquiz', 'flimmerkiste', 'Flimmerkiste: Film & TV', NULL),
('kneipenquiz', 'fernweh', 'Fernweh: Länder & Städte', NULL),
('kneipenquiz', 'typisch-deutsch', 'Typisch deutsch', NULL),
('kneipenquiz', 'abgekuerzt', 'Abgekürzt', NULL),
('kneipenquiz', 'kurioses', 'Kurioses & Rekorde', NULL);

-- INPUT_QUESTIONS: 72 Fragen (8 Rubriken × Stufen 1–9)
INSERT INTO input_questions (topic_id, rubric_id, id, source_level, question, answer, note) VALUES
-- Rubrik: Prost! Getränke & Tresen (prost)
('kneipenquiz', 'prost', 'prost-4430d3-1', 1, 'Wie heißt das große Volksfest, das jedes Jahr auf der Münchner Theresienwiese gefeiert wird?', 'Oktoberfest', 'Auch „Wiesn“ gilt.'),
('kneipenquiz', 'prost', 'prost-4430d3-2', 2, 'Wie heißt das Mischgetränk aus Bier und Zitronenlimonade, das vor allem in Süddeutschland so genannt wird?', 'Radler', 'In Norddeutschland auch „Alsterwasser“; beides gilt.'),
('kneipenquiz', 'prost', 'prost-4430d3-3', 3, 'Welche Spirituose ist die Basis eines klassischen Mojitos?', 'Rum', 'Klassisch weißer Rum.'),
('kneipenquiz', 'prost', 'prost-4430d3-4', 4, 'Welche vier Zutaten erlaubt das deutsche Reinheitsgebot für Bier, wenn man die Hefe mitzählt?', 'Wasser, Malz, Hopfen und Hefe', 'Der Text von 1516 nennt nur Gerste, Hopfen und Wasser; Hefe war noch nicht als Zutat bekannt.'),
('kneipenquiz', 'prost', 'prost-4430d3-5', 5, 'Aus welcher Pflanze wird Tequila gebrannt?', 'Blaue Agave', 'Agave tequilana; „Agave“ genügt.'),
('kneipenquiz', 'prost', 'prost-4430d3-6', 6, 'Welche Rebsorte ist in Deutschland nach Rebfläche die meistangebaute?', 'Riesling', NULL),
('kneipenquiz', 'prost', 'prost-4430d3-7', 7, 'Welche Bamberger Bierspezialität erhält ihren Geschmack durch Malz, das über Buchenholzfeuer gedarrt wird?', 'Rauchbier', 'Bekanntestes Beispiel: Aecht Schlenkerla Rauchbier.'),
('kneipenquiz', 'prost', 'prost-4430d3-8', 8, 'Wie heißt der runde Tragebehälter, mit dem der Köbes in Köln mehrere Kölschstangen auf einmal serviert?', 'Kranz', 'Auch „Kölschkranz“.'),
('kneipenquiz', 'prost', 'prost-4430d3-9', 9, 'Wie heißt der Arbeitsschritt, bei dem Champagnerflaschen schrittweise gedreht und schräg gestellt werden, damit sich die Hefe im Flaschenhals sammelt?', 'Rütteln', 'Französisch „Remuage“; beides gilt.'),

-- Rubrik: Anpfiff: Sport (anpfiff)
('kneipenquiz', 'anpfiff', 'sport-9d9c50-1', 1, 'Wie viele Spieler einer Fußballmannschaft stehen zu Spielbeginn auf dem Platz, Torwart eingeschlossen?', 'Elf', NULL),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-2', 2, 'Wie viele Ringe zeigt die olympische Flagge?', 'Fünf', NULL),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-3', 3, 'In welcher Sportart spricht man von „Strike“ und „Spare“?', 'Bowling', NULL),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-4', 4, 'Welcher Sprinter lief 2009 in Berlin die 100 Meter in 9,58 Sekunden?', 'Usain Bolt', NULL),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-5', 5, 'Wer schoss im WM-Finale 2014 gegen Argentinien das Siegtor für Deutschland?', 'Mario Götze', 'In der 113. Minute, Endstand 1:0 n. V.'),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-6', 6, 'In welcher Sportart wird um den Stanley Cup gespielt?', 'Eishockey', 'Meisterpokal der nordamerikanischen NHL.'),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-7', 7, 'Welcher Schachweltmeister verlor 1997 einen Wettkampf gegen den IBM-Rechner Deep Blue?', 'Garri Kasparow', 'Auch die Schreibweise Kasparov gilt.'),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-8', 8, 'Wie viele Punkte zählt beim Darts ein Treffer ins innere Bullseye?', '50', 'Der äußere grüne Ring (Single Bull) zählt 25.'),
('kneipenquiz', 'anpfiff', 'sport-9d9c50-9', 9, 'Welcher Verein wurde in der ersten Bundesliga-Saison 1963/64 Deutscher Meister?', '1. FC Köln', NULL),

-- Rubrik: Ohrwurm: Musik (ohrwurm)
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-1', 1, 'Welche Band aus Liverpool sang „Yellow Submarine“?', 'The Beatles', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-2', 2, 'Wie viele Luftballons besingt Nena in ihrem Hit von 1983?', '99', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-3', 3, 'Welche Sängerin landete 2013 mit „Atemlos durch die Nacht“ einen Dauerbrenner?', 'Helene Fischer', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-4', 4, 'Mit welchem Lied gewann Lena 2010 den Eurovision Song Contest?', 'Satellite', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-5', 5, 'Mit welchem Lied gewann ABBA 1974 den Eurovision Song Contest?', 'Waterloo', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-6', 6, 'Welcher Sänger nahm „Ein Stern (… der deinen Namen trägt)“ ursprünglich auf, bevor er es 2007 mit DJ Ötzi zum Hit machte?', 'Nik P.', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-7', 7, 'Welche Kölner Band singt „Viva Colonia“?', 'Höhner', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-8', 8, 'Wer sang 1975 „Wann wird’s mal wieder richtig Sommer?“', 'Rudi Carrell', NULL),
('kneipenquiz', 'ohrwurm', 'musik-73bfdc-9', 9, 'Wie lautete der Geburtsname von Freddie Mercury?', 'Farrokh Bulsara', NULL),

-- Rubrik: Flimmerkiste: Film & TV (flimmerkiste)
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-1', 1, 'Wie heißt die gelbe Zeichentrickfamilie aus Springfield?', 'Die Simpsons', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-2', 2, 'Welche Krimireihe läuft seit 1970 sonntagabends im Ersten?', 'Tatort', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-3', 3, 'Welcher Schauspieler spielte in „Titanic“ (1997) den Jack Dawson?', 'Leonardo DiCaprio', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-4', 4, 'Welcher Schauspieler verkörperte James Bond im ersten offiziellen Kinofilm „James Bond jagt Dr. No“?', 'Sean Connery', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-5', 5, 'Wie heißt die Kneipe, in der Homer Simpson sein Duff-Bier trinkt?', 'Moe’s Taverne', 'Im Original „Moe’s Tavern“.'),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-6', 6, 'Wie heißt das Café, in dem sich die Clique in der Serie „Friends“ trifft?', 'Central Perk', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-7', 7, 'Wer moderierte die erste Sendung von „Wetten, dass..?“ im Jahr 1981?', 'Frank Elstner', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-8', 8, 'Wie heißt die US-Sitcom, die in einer Bostoner Bar spielt und deren Titelsong „Where Everybody Knows Your Name“ heißt?', 'Cheers', NULL),
('kneipenquiz', 'flimmerkiste', 'tv-f376f0-9', 9, 'Wie heißt das Lokal, das Humphrey Bogart als Rick im Film „Casablanca“ betreibt?', 'Rick’s Café Américain', '„Rick’s Café“ genügt.'),

-- Rubrik: Fernweh: Länder & Städte (fernweh)
('kneipenquiz', 'fernweh', 'welt-4d2b85-1', 1, 'In welcher Stadt steht der Eiffelturm?', 'Paris', NULL),
('kneipenquiz', 'fernweh', 'welt-4d2b85-2', 2, 'Welches europäische Land hat die Umrisse eines Stiefels?', 'Italien', NULL),
('kneipenquiz', 'fernweh', 'welt-4d2b85-3', 3, 'Mit welcher Währung bezahlt man in der Schweiz?', 'Schweizer Franken', NULL),
('kneipenquiz', 'fernweh', 'welt-4d2b85-4', 4, 'Welcher Fluss fließt durch Wien, Budapest und Belgrad?', 'Donau', NULL),
('kneipenquiz', 'fernweh', 'welt-4d2b85-5', 5, 'Wie heißt die Hauptstadt von Australien?', 'Canberra', 'Häufige Falschantwort: Sydney.'),
('kneipenquiz', 'fernweh', 'welt-4d2b85-6', 6, 'In welchem Land liegt die Wüstenstadt Timbuktu?', 'Mali', NULL),
('kneipenquiz', 'fernweh', 'welt-4d2b85-7', 7, 'Welcher Binnenstaat Asiens grenzt nur an Russland und China?', 'Mongolei', NULL),
('kneipenquiz', 'fernweh', 'welt-4d2b85-8', 8, 'Welcher Regierungssitz gilt mit rund 3600 Metern Höhe als der höchstgelegene der Welt?', 'La Paz', 'Bolivien; verfassungsmäßige Hauptstadt ist Sucre.'),
('kneipenquiz', 'fernweh', 'welt-4d2b85-9', 9, 'Welche beiden Staaten sind die einzigen doppelten Binnenländer der Welt, also nur von Binnenländern umgeben?', 'Liechtenstein und Usbekistan', 'Beide Namen sind für die volle Punktzahl nötig.'),

-- Rubrik: Typisch deutsch (typisch-deutsch)
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-1', 1, 'Welches Berliner Wahrzeichen mit Quadriga steht am Pariser Platz?', 'Brandenburger Tor', NULL),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-2', 2, 'An welchem Datum wird der Tag der Deutschen Einheit gefeiert?', '3. Oktober', NULL),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-3', 3, 'Wie nennt man die „fünfte Jahreszeit“, die am 11.11. um 11:11 Uhr beginnt?', 'Karneval', 'Auch Fasching oder Fastnacht gelten.'),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-4', 4, 'An welchem Fluss liegt der Loreley-Felsen?', 'Rhein', NULL),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-5', 5, 'Zu welchem Bundesland gehört die Insel Sylt?', 'Schleswig-Holstein', NULL),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-6', 6, 'Wie viele Karten erhält beim Skat jeder der drei Spieler?', 'Zehn', '32 Karten: 3 × 10, zwei liegen im Skat.'),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-7', 7, 'Wie heißt die Landeshauptstadt von Rheinland-Pfalz?', 'Mainz', NULL),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-8', 8, 'In welcher Stadt soll Herta Heuwer 1949 die Currywurst erfunden haben?', 'Berlin', 'Ihr Imbiss stand in Charlottenburg.'),
('kneipenquiz', 'typisch-deutsch', 'dtl-d20963-9', 9, 'Welcher schwäbische Erfinder entwickelte 1958 den Spreizdübel aus Kunststoff?', 'Artur Fischer', NULL),

-- Rubrik: Abgekürzt (abgekuerzt)
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-1', 1, 'Wofür steht die Abkürzung „z. B.“?', 'zum Beispiel', NULL),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-2', 2, 'Wofür steht die Abkürzung „Pkw“?', 'Personenkraftwagen', NULL),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-3', 3, 'Wofür steht die Abkürzung „ADAC“?', 'Allgemeiner Deutscher Automobil-Club', NULL),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-4', 4, 'Wofür steht die Abkürzung „GmbH“?', 'Gesellschaft mit beschränkter Haftung', NULL),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-5', 5, 'Aus welchem Namen und welcher Stadt setzt sich der Firmenname „Haribo“ zusammen?', 'Hans Riegel, Bonn', NULL),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-6', 6, 'Wofür steht die Abkürzung „NATO“?', 'North Atlantic Treaty Organization', 'Deutsch: Organisation des Nordatlantikvertrags.'),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-7', 7, 'Wofür steht das Kunstwort „Radar“?', 'Radio Detection and Ranging', NULL),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-8', 8, 'Wofür steht das Kunstwort „Laser“?', 'Light Amplification by Stimulated Emission of Radiation', 'Sinngemäß auf Deutsch genügt: Lichtverstärkung durch stimulierte Emission von Strahlung.'),
('kneipenquiz', 'abgekuerzt', 'abk-f16bc5-9', 9, 'Wofür stand „Hapag“ im Namen der Reederei Hapag-Lloyd ursprünglich?', 'Hamburg-Amerikanische Packetfahrt-Actien-Gesellschaft', 'Schreibweise mit „Aktien“ gilt ebenfalls.'),

-- Rubrik: Kurioses & Rekorde (kurioses)
('kneipenquiz', 'kurioses', 'kurios-9674c2-1', 1, 'Wie viele Beine hat eine Spinne?', 'Acht', NULL),
('kneipenquiz', 'kurioses', 'kurios-9674c2-2', 2, 'Welches ist das größte heute lebende Tier der Erde?', 'Blauwal', NULL),
('kneipenquiz', 'kurioses', 'kurios-9674c2-3', 3, 'Welches ist das schnellste Landtier der Welt?', 'Gepard', NULL),
('kneipenquiz', 'kurioses', 'kurios-9674c2-4', 4, 'Welche Farbe hat der Flugschreiber, die sogenannte Blackbox, in der Regel?', 'Orange', 'Signalfarbe, damit er nach einem Absturz leichter gefunden wird.'),
('kneipenquiz', 'kurioses', 'kurios-9674c2-5', 5, 'Wie viele Herzen hat ein Oktopus?', 'Drei', NULL),
('kneipenquiz', 'kurioses', 'kurios-9674c2-6', 6, 'Welches Lebensmittel wurde in ägyptischen Gräbern nach Jahrtausenden noch genießbar gefunden, weil es bei richtiger Lagerung kaum verdirbt?', 'Honig', NULL),
('kneipenquiz', 'kurioses', 'kurios-9674c2-7', 7, 'Auf welchem Planeten unseres Sonnensystems dauert eine Umdrehung um die eigene Achse länger als ein Umlauf um die Sonne?', 'Venus', 'Rotation etwa 243 Erdtage, Umlauf etwa 225 Erdtage.'),
('kneipenquiz', 'kurioses', 'kurios-9674c2-8', 8, 'Gegen welches Sultanat führte Großbritannien 1896 den kürzesten bekannten Krieg der Geschichte, der weniger als eine Stunde dauerte?', 'Sansibar', 'Britisch-Sansibarischer Krieg, etwa 38 bis 45 Minuten.'),
('kneipenquiz', 'kurioses', 'kurios-9674c2-9', 9, 'Welches Beuteltier hinterlässt würfelförmigen Kot?', 'Wombat', NULL);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM input_questions) THEN
    RAISE EXCEPTION 'Keine Fragen geliefert: SQL-Vorlage zuerst ausfuellen.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM input_topics i JOIN topics t USING (id)
    WHERE (i.title, i.description, i.author, i.locale)
      IS DISTINCT FROM (t.title, t.description, t.author, t.locale)
  ) OR EXISTS (
    SELECT 1 FROM input_rubrics i JOIN rubrics r USING (topic_id, id)
    WHERE (i.name, i.color) IS DISTINCT FROM (r.name, r.color)
  ) OR EXISTS (
    SELECT 1 FROM input_questions i JOIN questions q USING (topic_id, id)
    WHERE (i.rubric_id, i.source_level, i.question, i.answer, i.note)
      IS DISTINCT FROM (q.rubric_id, q.source_level, q.question, q.answer, q.note)
  ) THEN
    RAISE EXCEPTION 'ID-Konflikt mit anderem Inhalt; vorhandene Daten bleiben unveraendert.';
  END IF;
  IF EXISTS (
    SELECT id FROM input_topics WHERE id !~ '^[a-z0-9][a-z0-9-]*$' OR length(trim(title)) = 0
    UNION ALL
    SELECT id FROM input_rubrics WHERE id !~ '^[a-z0-9][a-z0-9-]*$'
      OR topic_id !~ '^[a-z0-9][a-z0-9-]*$' OR length(trim(name)) = 0
    UNION ALL
    SELECT id FROM input_questions WHERE id !~ '^[a-z0-9][a-z0-9-]*$'
      OR topic_id !~ '^[a-z0-9][a-z0-9-]*$' OR rubric_id !~ '^[a-z0-9][a-z0-9-]*$'
      OR length(trim(question)) = 0 OR length(trim(answer)) = 0
  ) THEN
    RAISE EXCEPTION 'Ungueltige ID oder leerer Pflichttext.';
  END IF;
END $$;

WITH fresh AS (
  SELECT i.* FROM input_topics i WHERE NOT EXISTS (SELECT 1 FROM topics t WHERE t.id = i.id)
)
INSERT INTO topics (id, title, description, author, locale, position)
SELECT id, title, description, author, locale,
  (SELECT COALESCE(MAX(position), -1) FROM topics) + ROW_NUMBER() OVER (ORDER BY id)
FROM fresh
ON CONFLICT (id) DO NOTHING;

WITH fresh AS (
  SELECT i.* FROM input_rubrics i
  WHERE NOT EXISTS (SELECT 1 FROM rubrics r WHERE r.topic_id = i.topic_id AND r.id = i.id)
)
INSERT INTO rubrics (topic_id, id, name, color, position)
SELECT topic_id, id, name, color,
  COALESCE((SELECT MAX(r.position) FROM rubrics r WHERE r.topic_id = fresh.topic_id), -1)
    + ROW_NUMBER() OVER (PARTITION BY topic_id ORDER BY id)
FROM fresh
ON CONFLICT (topic_id, id) DO NOTHING;

WITH fresh AS (
  SELECT i.* FROM input_questions i
  WHERE NOT EXISTS (SELECT 1 FROM questions q WHERE q.topic_id = i.topic_id AND q.id = i.id)
)
INSERT INTO questions (
  topic_id, rubric_id, id, level, source_level, difficulty_score, question, answer, note, position,
  fits_votes, too_hard_votes, too_easy_votes, unsure_votes
)
SELECT topic_id, rubric_id, id, source_level, source_level, source_level, question, answer, note,
  COALESCE((SELECT MAX(q.position) FROM questions q
    WHERE q.topic_id = fresh.topic_id AND q.rubric_id = fresh.rubric_id), -1)
    + ROW_NUMBER() OVER (PARTITION BY topic_id, rubric_id ORDER BY id),
  0, 0, 0, 0
FROM fresh
ON CONFLICT (topic_id, id) DO NOTHING;

-- Auch fuer reine Ergaenzungen muss der fertige Gesamtpool spielbar bleiben.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM topics t
    WHERE t.id IN (SELECT id FROM input_topics UNION SELECT topic_id FROM input_rubrics
      UNION SELECT topic_id FROM input_questions)
      AND (SELECT COUNT(*) FROM rubrics r WHERE r.topic_id = t.id) < 5
  ) OR EXISTS (
    SELECT 1 FROM rubrics r
    WHERE r.topic_id IN (SELECT id FROM input_topics UNION SELECT topic_id FROM input_rubrics
      UNION SELECT topic_id FROM input_questions)
      AND (SELECT COUNT(*) FROM questions q
        WHERE q.topic_id = r.topic_id AND q.rubric_id = r.id) < 5
  ) THEN
    RAISE EXCEPTION 'Pool unvollstaendig: mindestens 5 Rubriken mit je 5 Fragen erforderlich.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM rubrics r JOIN questions q ON q.topic_id = r.topic_id AND q.id = r.id
    WHERE r.topic_id IN (SELECT id FROM input_topics UNION SELECT topic_id FROM input_rubrics
      UNION SELECT topic_id FROM input_questions)
  ) THEN
    RAISE EXCEPTION 'Rubrik- und Frage-IDs duerfen sich pro Kategorie nicht ueberschneiden.';
  END IF;
END $$;

-- Weitere Strukturregeln separat mit validateQuestionPool pruefen; gleiche Texte sind erlaubt.
COMMIT;