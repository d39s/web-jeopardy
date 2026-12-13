-- Bereinigung: 59 Fragen aus kneipenquiz löschen, die die Bestandsprüfung verworfen hat.
-- Datei: content/sql/2026-12-13-kneipenquiz-bereinigung.sql – erzeugt mit „npm run questions -- bereinigung“; keine Migration.
-- Löscht nur wortgleich gespeicherte Fragen und bricht ab, bevor eine Rubrik unter 5 Fragen fällt.
BEGIN;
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

-- 59 Fragen mit dem Text zum Zeitpunkt der Prüfung
INSERT INTO bereinigung (topic_id, id, question, answer, grund) VALUES
('kneipenquiz', 'prost-4430d3-1', 'Wie heißt das große Volksfest, das jedes Jahr auf der Münchner Theresienwiese gefeiert wird?', 'Oktoberfest', 'Kneipenquiz-Klassiker (3/3): Oktoberfest auf der Theresienwiese ist Standardfrage jedes Kneipenquiz (klassiker.json).'),
('kneipenquiz', 'prost-4430d3-2', 'Wie heißt das Mischgetränk aus Bier und Zitronenlimonade, das vor allem in Süddeutschland so genannt wird?', 'Radler', 'Kneipenquiz-Klassiker (2/3): Radler/Alsterwasser als Bier-Limo-Mischung ist ein bekannter Quiz-Klassiker.'),
('kneipenquiz', 'prost-4430d3-4', 'Welche vier Zutaten erlaubt das deutsche Reinheitsgebot für Bier, wenn man die Hefe mitzählt?', 'Wasser, Malz, Hopfen und Hefe', 'Kneipenquiz-Klassiker (3/3): Reinheitsgebot-Zutaten stehen in fast jeder Bierrunde (klassiker.json). Faktenprüfung: Die Frage nennt die Hefe schon selbst und verlangt eine Liste aus drei weiteren Teilen (Richtlinie: höchstens zwei); dazu ist unklar, ob „Gerste“ statt „Malz“ zählt. Außerdem Klassiker.'),
('kneipenquiz', 'prost-4430d3-5', 'Aus welcher Pflanze wird Tequila gebrannt?', 'Blaue Agave', 'Dublette von allgemeinwissen/essen-und-trinken-4-10: Korpus essen-und-trinken-4-10 fragt umgekehrt nach Tequila aus blauer Agave; zudem Quiz-Klassiker. Kneipenquiz-Klassiker (2/3): Korpus essen-und-trinken-4-10 fragt umgekehrt nach Tequila aus blauer Agave; zudem Quiz-Klassiker.'),
('kneipenquiz', 'prost-4430d3-6', 'Welche Rebsorte ist in Deutschland nach Rebfläche die meistangebaute?', 'Riesling', 'Dublette von allgemeinwissen/essen-und-trinken-5-09: Korpus essen-und-trinken-5-09: Riesling als häufigste deutsche Rebsorte, dieselbe Tatsache.'),
('kneipenquiz', 'sport-9d9c50-1', 'Wie viele Spieler einer Fußballmannschaft stehen zu Spielbeginn auf dem Platz, Torwart eingeschlossen?', 'Elf', 'Kneipenquiz-Klassiker (3/3): Elf Spieler pro Fußballmannschaft ist Grundwissen jeder Sportrunde (klassiker.json).'),
('kneipenquiz', 'sport-9d9c50-2', 'Wie viele Ringe zeigt die olympische Flagge?', 'Fünf', 'Kneipenquiz-Klassiker (3/3): Anzahl der olympischen Ringe ist Standard-Klassiker (klassiker.json).'),
('kneipenquiz', 'sport-9d9c50-3', 'In welcher Sportart spricht man von „Strike“ und „Spare“?', 'Bowling', 'Kneipenquiz-Klassiker (2/3): Strike und Spare beim Bowling steht in klassiker.json.'),
('kneipenquiz', 'sport-9d9c50-4', 'Welcher Sprinter lief 2009 in Berlin die 100 Meter in 9,58 Sekunden?', 'Usain Bolt', 'Kneipenquiz-Klassiker (3/3): Bolts 9,58 s von Berlin 2009 ist die Standard-Leichtathletikfrage (klassiker.json).'),
('kneipenquiz', 'sport-9d9c50-5', 'Wer schoss im WM-Finale 2014 gegen Argentinien das Siegtor für Deutschland?', 'Mario Götze', 'Kneipenquiz-Klassiker (3/3): Götzes WM-Siegtor 2014 steht in praktisch jedem deutschen Kneipenquiz (klassiker.json).'),
('kneipenquiz', 'sport-9d9c50-6', 'In welcher Sportart wird um den Stanley Cup gespielt?', 'Eishockey', 'Kneipenquiz-Klassiker (2/3): Stanley Cup und Eishockey ist eine bekannte Quizfrage.'),
('kneipenquiz', 'sport-9d9c50-7', 'Welcher Schachweltmeister verlor 1997 einen Wettkampf gegen den IBM-Rechner Deep Blue?', 'Garri Kasparow', 'Kneipenquiz-Klassiker (2/3): Kasparow gegen Deep Blue steht in klassiker.json.'),
('kneipenquiz', 'sport-9d9c50-8', 'Wie viele Punkte zählt beim Darts ein Treffer ins innere Bullseye?', '50', 'Kneipenquiz-Klassiker (2/3): Bullseye-Punktzahl beim Darts steht in klassiker.json.'),
('kneipenquiz', 'sport-9d9c50-9', 'Welcher Verein wurde in der ersten Bundesliga-Saison 1963/64 Deutscher Meister?', '1. FC Köln', 'Kneipenquiz-Klassiker (2/3): Erster Bundesliga-Meister 1. FC Köln steht in klassiker.json.'),
('kneipenquiz', 'musik-73bfdc-1', 'Welche Band aus Liverpool sang „Yellow Submarine“?', 'The Beatles', 'Kneipenquiz-Klassiker (2/3): Beatles und Yellow Submarine steht in klassiker.json.'),
('kneipenquiz', 'musik-73bfdc-2', 'Wie viele Luftballons besingt Nena in ihrem Hit von 1983?', '99', 'Dublette von popkultur/deutsche-popkultur-3-01: Korpus deutsche-popkultur-3-01 fragt umgekehrt nach Nena und „99 Luftballons“; dazu Dauerklassiker. Kneipenquiz-Klassiker (3/3): Korpus deutsche-popkultur-3-01 fragt umgekehrt nach Nena und „99 Luftballons“; dazu Dauerklassiker.'),
('kneipenquiz', 'musik-73bfdc-3', 'Welche Sängerin landete 2013 mit „Atemlos durch die Nacht“ einen Dauerbrenner?', 'Helene Fischer', 'Kneipenquiz-Klassiker (2/3): „Atemlos durch die Nacht“ von Helene Fischer ist eine sehr häufige Schlagerfrage.'),
('kneipenquiz', 'musik-73bfdc-4', 'Mit welchem Lied gewann Lena 2010 den Eurovision Song Contest?', 'Satellite', 'Kneipenquiz-Klassiker (3/3): Lenas ESC-Sieg mit „Satellite“ ist Standardfrage deutscher Musikrunden (klassiker.json).'),
('kneipenquiz', 'musik-73bfdc-5', 'Mit welchem Lied gewann ABBA 1974 den Eurovision Song Contest?', 'Waterloo', 'Kneipenquiz-Klassiker (3/3): ABBA mit „Waterloo“ 1974 ist der ESC-Klassiker schlechthin (klassiker.json).'),
('kneipenquiz', 'musik-73bfdc-9', 'Wie lautete der Geburtsname von Freddie Mercury?', 'Farrokh Bulsara', 'Kneipenquiz-Klassiker (2/3): Freddie Mercurys Geburtsname steht in klassiker.json.'),
('kneipenquiz', 'tv-f376f0-1', 'Wie heißt die gelbe Zeichentrickfamilie aus Springfield?', 'Die Simpsons', 'Dublette von popkultur/serien-1-01: Korpus serien-1-01 fragt umgekehrt nach Springfield als Heimatstadt der Simpsons; zudem Dauerklassiker. Kneipenquiz-Klassiker (3/3): Korpus serien-1-01 fragt umgekehrt nach Springfield als Heimatstadt der Simpsons; zudem Dauerklassiker.'),
('kneipenquiz', 'tv-f376f0-2', 'Welche Krimireihe läuft seit 1970 sonntagabends im Ersten?', 'Tatort', 'Dublette von popkultur/deutsche-popkultur-4-01: Korpus deutsche-popkultur-4-01 fragt dieselbe Tatsache (Tatort seit 1970 sonntags in der ARD). Kneipenquiz-Klassiker (3/3): Korpus deutsche-popkultur-4-01 fragt dieselbe Tatsache (Tatort seit 1970 sonntags in der ARD).'),
('kneipenquiz', 'tv-f376f0-3', 'Welcher Schauspieler spielte in „Titanic“ (1997) den Jack Dawson?', 'Leonardo DiCaprio', 'Kneipenquiz-Klassiker (2/3): DiCaprio als Jack in „Titanic“ steht in klassiker.json.'),
('kneipenquiz', 'tv-f376f0-4', 'Welcher Schauspieler verkörperte James Bond im ersten offiziellen Kinofilm „James Bond jagt Dr. No“?', 'Sean Connery', 'Kneipenquiz-Klassiker (3/3): Sean Connery als erster Bond ist eine der häufigsten Filmfragen (klassiker.json).'),
('kneipenquiz', 'tv-f376f0-5', 'Wie heißt die Kneipe, in der Homer Simpson sein Duff-Bier trinkt?', 'Moe’s Taverne', 'Kneipenquiz-Klassiker (2/3): Moe’s Taverne als Homers Stammkneipe steht in klassiker.json.'),
('kneipenquiz', 'tv-f376f0-6', 'Wie heißt das Café, in dem sich die Clique in der Serie „Friends“ trifft?', 'Central Perk', 'Dublette von popkultur/serien-2-01: Korpus serien-2-01 fragt identisch nach dem Café Central Perk in „Friends“. Kneipenquiz-Klassiker (3/3): Korpus serien-2-01 fragt identisch nach dem Café Central Perk in „Friends“.'),
('kneipenquiz', 'tv-f376f0-7', 'Wer moderierte die erste Sendung von „Wetten, dass..?“ im Jahr 1981?', 'Frank Elstner', 'Dublette von popkultur/deutsche-popkultur-7-01: Korpus deutsche-popkultur-7-01 fragt dieselbe Tatsache (Frank Elstner erster Moderator 1981). Kneipenquiz-Klassiker (2/3): Korpus deutsche-popkultur-7-01 fragt dieselbe Tatsache (Frank Elstner erster Moderator 1981).'),
('kneipenquiz', 'tv-f376f0-9', 'Wie heißt das Lokal, das Humphrey Bogart als Rick im Film „Casablanca“ betreibt?', 'Rick’s Café Américain', 'Kneipenquiz-Klassiker (2/3): Rick’s Café in „Casablanca“ steht in klassiker.json.'),
('kneipenquiz', 'welt-4d2b85-1', 'In welcher Stadt steht der Eiffelturm?', 'Paris', 'Dublette von allgemeinwissen/kunst-und-literatur-1-10: Korpus kunst-und-literatur-1-10 fragt umgekehrt nach dem Eiffelturm in Paris; zudem Dauerklassiker. Kneipenquiz-Klassiker (3/3): Korpus kunst-und-literatur-1-10 fragt umgekehrt nach dem Eiffelturm in Paris; zudem Dauerklassiker.'),
('kneipenquiz', 'welt-4d2b85-2', 'Welches europäische Land hat die Umrisse eines Stiefels?', 'Italien', 'Kneipenquiz-Klassiker (3/3): Italien als Stiefel steht in jeder Erdkunderunde (klassiker.json).'),
('kneipenquiz', 'welt-4d2b85-3', 'Mit welcher Währung bezahlt man in der Schweiz?', 'Schweizer Franken', 'Kneipenquiz-Klassiker (2/3): Schweizer Franken ist die Standard-Währungsfrage.'),
('kneipenquiz', 'welt-4d2b85-4', 'Welcher Fluss fließt durch Wien, Budapest und Belgrad?', 'Donau', 'Dublette von allgemeinwissen/erdkunde-2-01: Korpus erdkunde-2-01 fragt wortgleich nach der Donau durch Wien, Budapest und Belgrad. Kneipenquiz-Klassiker (2/3): Korpus erdkunde-2-01 fragt wortgleich nach der Donau durch Wien, Budapest und Belgrad.'),
('kneipenquiz', 'welt-4d2b85-5', 'Wie heißt die Hauptstadt von Australien?', 'Canberra', 'Dublette von allgemeinwissen/erdkunde-3-01: Korpus erdkunde-3-01 fragt dieselbe Tatsache (Hauptstadt Australiens Canberra); zudem Dauerklassiker. Kneipenquiz-Klassiker (3/3): Korpus erdkunde-3-01 fragt dieselbe Tatsache (Hauptstadt Australiens Canberra); zudem Dauerklassiker.'),
('kneipenquiz', 'welt-4d2b85-6', 'In welchem Land liegt die Wüstenstadt Timbuktu?', 'Mali', 'Kneipenquiz-Klassiker (2/3): Timbuktu in Mali steht in klassiker.json.'),
('kneipenquiz', 'welt-4d2b85-8', 'Welcher Regierungssitz gilt mit rund 3600 Metern Höhe als der höchstgelegene der Welt?', 'La Paz', 'Dublette von allgemeinwissen/erdkunde-4-05: Korpus erdkunde-4-05 fragt dieselbe Tatsache (La Paz höchstgelegener Regierungssitz). Kneipenquiz-Klassiker (2/3): Korpus erdkunde-4-05 fragt dieselbe Tatsache (La Paz höchstgelegener Regierungssitz).'),
('kneipenquiz', 'welt-4d2b85-9', 'Welche beiden Staaten sind die einzigen doppelten Binnenländer der Welt, also nur von Binnenländern umgeben?', 'Liechtenstein und Usbekistan', 'Dublette von allgemeinwissen/erdkunde-9-04: Korpus erdkunde-9-04 fragt dieselbe Tatsache (Liechtenstein und Usbekistan als doppelte Binnenländer). Kneipenquiz-Klassiker (2/3): Korpus erdkunde-9-04 fragt dieselbe Tatsache (Liechtenstein und Usbekistan als doppelte Binnenländer).'),
('kneipenquiz', 'dtl-d20963-1', 'Welches Berliner Wahrzeichen mit Quadriga steht am Pariser Platz?', 'Brandenburger Tor', 'Kneipenquiz-Klassiker (3/3): Brandenburger Tor mit Quadriga ist Standardfrage (klassiker.json).'),
('kneipenquiz', 'dtl-d20963-2', 'An welchem Datum wird der Tag der Deutschen Einheit gefeiert?', '3. Oktober', 'Kneipenquiz-Klassiker (3/3): 3. Oktober als Tag der Deutschen Einheit steht in jedem Deutschland-Quiz (klassiker.json).'),
('kneipenquiz', 'dtl-d20963-3', 'Wie nennt man die „fünfte Jahreszeit“, die am 11.11. um 11:11 Uhr beginnt?', 'Karneval', 'Kneipenquiz-Klassiker (2/3): Karneval als „fünfte Jahreszeit“ ab 11.11. ist ein bekannter Klassiker.'),
('kneipenquiz', 'dtl-d20963-4', 'An welchem Fluss liegt der Loreley-Felsen?', 'Rhein', 'Kneipenquiz-Klassiker (2/3): Loreley am Rhein steht in klassiker.json.'),
('kneipenquiz', 'dtl-d20963-6', 'Wie viele Karten erhält beim Skat jeder der drei Spieler?', 'Zehn', 'Kneipenquiz-Klassiker (2/3): Kartenzahl beim Skat steht in klassiker.json.'),
('kneipenquiz', 'dtl-d20963-7', 'Wie heißt die Landeshauptstadt von Rheinland-Pfalz?', 'Mainz', 'Kneipenquiz-Klassiker (2/3): Landeshauptstädte, gerade Mainz, sind ein Kneipenquiz-Standard.'),
('kneipenquiz', 'dtl-d20963-8', 'In welcher Stadt soll Herta Heuwer 1949 die Currywurst erfunden haben?', 'Berlin', 'Kneipenquiz-Klassiker (2/3): Herta Heuwer und die Currywurst stehen in klassiker.json.'),
('kneipenquiz', 'abk-f16bc5-3', 'Wofür steht die Abkürzung „ADAC“?', 'Allgemeiner Deutscher Automobil-Club', 'Kneipenquiz-Klassiker (2/3): Auflösung von ADAC ist eine häufige Abkürzungsfrage.'),
('kneipenquiz', 'abk-f16bc5-4', 'Wofür steht die Abkürzung „GmbH“?', 'Gesellschaft mit beschränkter Haftung', 'Kneipenquiz-Klassiker (2/3): Auflösung von GmbH ist eine häufige Abkürzungsfrage.'),
('kneipenquiz', 'abk-f16bc5-5', 'Aus welchem Namen und welcher Stadt setzt sich der Firmenname „Haribo“ zusammen?', 'Hans Riegel, Bonn', 'Kneipenquiz-Klassiker (3/3): Haribo = Hans Riegel Bonn steht in fast jeder „Wusstest du?“-Liste (klassiker.json).'),
('kneipenquiz', 'abk-f16bc5-6', 'Wofür steht die Abkürzung „NATO“?', 'North Atlantic Treaty Organization', 'Kneipenquiz-Klassiker (2/3): Auflösung von NATO steht in klassiker.json.'),
('kneipenquiz', 'abk-f16bc5-7', 'Wofür steht das Kunstwort „Radar“?', 'Radio Detection and Ranging', 'Kneipenquiz-Klassiker (2/3): Auflösung von Radar steht in klassiker.json.'),
('kneipenquiz', 'abk-f16bc5-8', 'Wofür steht das Kunstwort „Laser“?', 'Light Amplification by Stimulated Emission of Radiation', 'Kneipenquiz-Klassiker (2/3): Auflösung von Laser steht in klassiker.json.'),
('kneipenquiz', 'abk-f16bc5-9', 'Wofür stand „Hapag“ im Namen der Reederei Hapag-Lloyd ursprünglich?', 'Hamburg-Amerikanische Packetfahrt-Actien-Gesellschaft', 'Kneipenquiz-Klassiker (2/3): Auflösung von Hapag steht in klassiker.json.'),
('kneipenquiz', 'kurios-9674c2-1', 'Wie viele Beine hat eine Spinne?', 'Acht', 'Dublette von allgemeinwissen/natur-1-03: Korpus natur-1-03 fragt dieselbe Tatsache (acht Beine einer Spinne). Kneipenquiz-Klassiker (3/3): Korpus natur-1-03 fragt dieselbe Tatsache (acht Beine einer Spinne).'),
('kneipenquiz', 'kurios-9674c2-2', 'Welches ist das größte heute lebende Tier der Erde?', 'Blauwal', 'Dublette von allgemeinwissen/natur-1-07: Korpus natur-1-07 fragt dieselbe Tatsache (Blauwal größtes Tier). Kneipenquiz-Klassiker (3/3): Korpus natur-1-07 fragt dieselbe Tatsache (Blauwal größtes Tier).'),
('kneipenquiz', 'kurios-9674c2-3', 'Welches ist das schnellste Landtier der Welt?', 'Gepard', 'Dublette von allgemeinwissen/natur-2-02: Korpus natur-2-02 fragt dieselbe Tatsache (Gepard schnellstes Landtier). Kneipenquiz-Klassiker (3/3): Korpus natur-2-02 fragt dieselbe Tatsache (Gepard schnellstes Landtier).'),
('kneipenquiz', 'kurios-9674c2-4', 'Welche Farbe hat der Flugschreiber, die sogenannte Blackbox, in der Regel?', 'Orange', 'Kneipenquiz-Klassiker (3/3): Orange Blackbox steht in praktisch jeder „Wusstest du?“-Liste (klassiker.json).'),
('kneipenquiz', 'kurios-9674c2-5', 'Wie viele Herzen hat ein Oktopus?', 'Drei', 'Dublette von allgemeinwissen/natur-4-04: Korpus natur-4-04 fragt umgekehrt nach dem Kraken mit drei Herzen; zudem Dauerklassiker. Kneipenquiz-Klassiker (3/3): Korpus natur-4-04 fragt umgekehrt nach dem Kraken mit drei Herzen; zudem Dauerklassiker.'),
('kneipenquiz', 'kurios-9674c2-6', 'Welches Lebensmittel wurde in ägyptischen Gräbern nach Jahrtausenden noch genießbar gefunden, weil es bei richtiger Lagerung kaum verdirbt?', 'Honig', 'Kneipenquiz-Klassiker (3/3): Unverderblicher Honig aus Pharaonengräbern ist ein Standard-„Wusstest du?“-Fakt (klassiker.json). Faktenprüfung: Der Fund von noch genießbarem Honig in ägyptischen Gräbern ist eine schlecht belegte Anekdote; eine dokumentierte Verkostung gibt es nicht, die Tutanchamun-Krüge waren fast leer.'),
('kneipenquiz', 'kurios-9674c2-7', 'Auf welchem Planeten unseres Sonnensystems dauert eine Umdrehung um die eigene Achse länger als ein Umlauf um die Sonne?', 'Venus', 'Kneipenquiz-Klassiker (3/3): Venustag länger als Venusjahr ist ein Standard-„Wusstest du?“-Fakt (klassiker.json).'),
('kneipenquiz', 'kurios-9674c2-8', 'Gegen welches Sultanat führte Großbritannien 1896 den kürzesten bekannten Krieg der Geschichte, der weniger als eine Stunde dauerte?', 'Sansibar', 'Kneipenquiz-Klassiker (3/3): Kürzester Krieg gegen Sansibar steht in fast jeder Rekordliste (klassiker.json).'),
('kneipenquiz', 'kurios-9674c2-9', 'Welches Beuteltier hinterlässt würfelförmigen Kot?', 'Wombat', 'Kneipenquiz-Klassiker (3/3): Würfelförmiger Wombat-Kot ist ein Standard-„Wusstest du?“-Fakt (klassiker.json).');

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

UPDATE question_reports qr SET resolved_at = now(), resolved_by = 'bereinigung:2026-12-13-kneipenquiz-bereinigung'
FROM treffer t
WHERE qr.topic_id = t.topic_id AND qr.question_id = t.id AND qr.resolved_at IS NULL;

DELETE FROM questions q USING treffer t WHERE q.topic_id = t.topic_id AND q.id = t.id;
COMMIT;
