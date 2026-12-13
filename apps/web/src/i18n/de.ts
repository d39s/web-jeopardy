/**
 * Alle sichtbaren Texte. Beschriftungen, die von Daten abhängen, sind
 * Funktionen – so gilt eine Regel für beliebig viele Teams.
 */
export const de = {
  app: {
    title: 'Jeopardy',
  },

  theme: {
    groupLabel: 'Farbschema auswählen',
    default: 'Standard',
    defaultShort: 'Standard',
    christmasDark: 'Weihnachten Dunkel',
    christmasDarkShort: 'Weihn. Dunkel',
    christmasLight: 'Weihnachten Hell',
    christmasLightShort: 'Weihn. Hell',
  },

  review: {
    entry: 'Fragen bewerten',
    heading: 'Schwierigkeit einschätzen',
    intro:
      'Kategorie wählen, selbst überlegen und die Antwort aufdecken. Danach die Schwierigkeit einschätzen.',
    category: 'Kategorie für die Bewertung',
    allCategories: 'Alle Kategorien',
    categoriesError:
      'Die Kategorien konnten nicht geladen werden. Fragen aus allen Kategorien bleiben verfügbar.',
    verdictHeading: 'Wie passt die Schwierigkeit?',
    back: 'Zurück zum Spiel',
    reveal: 'Antwort anzeigen',
    answer: 'Antwort',
    loading: 'Zufällige Frage wird geladen …',
    saving: 'Bewertung wird gespeichert …',
    loadError: 'Die Frage konnte nicht geladen werden.',
    saveError:
      'Die Bewertung konnte nicht gespeichert werden. Bitte erneut versuchen oder eine neue Frage laden.',
    retry: 'Neue Frage laden',
    saved: 'Bewertung gespeichert.',
    reported: 'Frage gemeldet – danke! Sie wird nicht mehr zur Bewertung angeboten.',
    savedWithRating: (score: number, votes: number) =>
      `Bewertung gespeichert. · Score: ${score.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} · Bewertungen: ${votes}`,
    verdicts: {
      fits: 'Schwierigkeit passt',
      'too-hard': 'zu schwer',
      'too-easy': 'zu leicht',
    },
  },

  report: {
    button: 'Frage melden',
    heading: 'Frage melden?',
    text: 'Die Frage wird zur Prüfung markiert und bis dahin in keinem neuen Spiel mehr gestellt.',
    comment: 'Kommentar (freiwillig)',
    commentPlaceholder: 'Was stimmt nicht? Zum Beispiel falsche oder veraltete Antwort.',
    confirm: 'Melden',
    sending: 'Wird gemeldet …',
    cancel: 'Abbrechen',
    error: 'Die Meldung konnte nicht gesendet werden. Bitte erneut versuchen.',
    done: 'Frage gemeldet – danke!',
  },

  /** Fußzeile der Startseite – welcher Stand gerade ausgeliefert wird. */
  version: {
    version: (version: string) => `Version ${version}`,
    commit: 'Commit',
    commitLink: (commit: string) => `Commit ${commit} auf GitHub ansehen`,
    builtAt: (date: string) => `Stand ${date}`,
    commitUnknown: 'unbekannt',
    separator: ' · ',
  },

  setup: {
    heading: 'Jeopardy',
    intro: 'Teams festlegen, Thema wählen, los geht es.',
    teamsHeading: 'Teams',
    teamsHint: 'Ein Team genügt – dann läuft das Spiel als Übungsmodus.',
    practiceBadge: 'Übungsmodus – Solo-Training, kein Ranking',
    teamLabel: (index: number) => `Name von Team ${index + 1}`,
    addTeam: 'Team hinzufügen',
    removeTeam: (name: string) => `${name} entfernen`,
    maxTeamsReached: (max: number) => `Mehr als ${max} Teams passen nicht auf das Spielfeld.`,
    duplicateName: 'Dieser Name wird bereits verwendet – die Punktebuttons sehen dann gleich aus.',
    timerHeading: 'Bedenkzeit',
    timerHint:
      'Gilt je Frage und Team. Läuft die Zeit ab, ist das nächste Team an der Reihe; ' +
      'antwortet niemand, gilt die Frage als gespielt.',
    timerLabel: 'Bedenkzeit je Frage',
    timerOff: 'Ohne Zeitbegrenzung',
    timerScaleOff: 'Aus',
    timerSeconds: (seconds: number) => `${seconds} Sekunden`,
    timerMinutes: (minutes: number) => (minutes === 1 ? '1 Minute' : `${minutes} Minuten`),
    timerMinutesSeconds: (minutes: number, seconds: number) =>
      `${minutes}:${String(seconds).padStart(2, '0')} Minuten`,

    vetoHeading: 'Veto-Zeit',
    vetoHint:
      'Gilt für ein Team, das per Veto übernimmt. Ohne eigene Angabe bekommt es ' +
      'dieselbe Zeit wie das Team, das die Frage begonnen hat.',
    vetoLabel: 'Veto-Zeit je Übernahme',
    vetoLinked: 'Wie die Bedenkzeit',
    vetoScaleLinked: 'Gekoppelt',
    /** Zweite Zeile unter dem Regler, solange die Zeit gekoppelt ist. */
    vetoDerived: (label: string) => `Damit gilt: ${label}`,
    /** Ein Satz für Abzeichen und Vorlesetexte, in denen keine zweite Zeile passt. */
    vetoLinkedWith: (label: string) => `Wie die Bedenkzeit (${label})`,
    vetoNoTimerHint:
      'Ohne Bedenkzeit läuft auch im Veto keine Uhr – erst mit einer Bedenkzeit ' +
      'lässt sich hier etwas einstellen.',
    sharedVeto: (label: string) => `Veto-Zeit: ${label}`,

    rulesHeading: 'Spielregeln',
    rulesHint: 'Was passiert bei einer falschen Antwort?',
    rulesGroupLabel: 'Verhalten bei falscher Antwort',
    rulesFullTitle: 'Volle Punktzahl',
    rulesFullDescription:
      'Die Punktzahl der Frage wird abgezogen – der Stand fällt nie unter null.',
    rulesHalfTitle: 'Halbe Punktzahl',
    rulesHalfDescription: 'Nur die Hälfte wird abgezogen: Eine 300er-Frage kostet 150 Punkte.',
    rulesKeepTitle: 'Punktestand bleibt',
    rulesKeepDescription: 'Eine falsche Antwort ändert den Punktestand nicht.',
    sharedRuleFull: 'Falsche Antwort kostet die volle Punktzahl',
    sharedRuleHalf: 'Falsche Antwort kostet die halbe Punktzahl',
    sharedRuleNone: 'Falsche Antwort kostet keine Punkte',

    shareHeading: 'Spiel teilen',
    shareHint:
      'Der Link enthält Kategorie, Schwierigkeit, Ziehung, Teams und Zeiten – ' +
      'wer ihn öffnet, bekommt genau dieses Spielfeld.',
    shareLinkLabel: 'Link zur Spielkonfiguration',
    shareCopy: 'Link kopieren',
    shareCopied: 'Link kopiert.',
    shareFailed: 'Der Link konnte nicht kopiert werden.',
    shareUploadWarning:
      'Ein selbst geladenes Fragenset lässt sich nicht per Link teilen – bitte die Datei mitgeben.',
    sharedHeading: 'Geteiltes Spiel',
    sharedIntro: 'Diese Konfiguration wurde geteilt. Bitte die Teamnamen prüfen und anpassen.',
    sharedCategory: (title: string) => `Kategorie: ${title}`,
    sharedDifficulty: (label: string) => `Schwierigkeit: ${label}`,
    sharedDraw: (seed: string) => `Ziehung ${seed}`,
    sharedTimer: (label: string) => `Bedenkzeit: ${label}`,
    sharedConfirm: 'Namen übernehmen',
    sharedDiscard: 'Nicht übernehmen',
    sharedInvalid: 'Der geteilte Link ist unvollständig oder fehlerhaft.',

    topicsHeading: 'Thema',
    categoryHint: 'Zuerst die Kategorie wählen, danach die Schwierigkeit einstellen.',
    categoryBack: 'Andere Kategorie',
    categoryOf: (title: string) => `Kategorie: ${title}`,
    difficultyMark: '?',
    topicsLoading: 'Themen werden geladen …',
    topicsEmpty: 'Es sind noch keine Themen vorhanden.',
    topicsError: 'Die Themenliste konnte nicht geladen werden.',
    poolLoading: 'Fragen werden geladen …',
    poolSize: (clues: number, rubrics: number) => `${clues} Fragen in ${rubrics} Rubriken`,

    difficultyHeading: 'Schwierigkeit',
    difficultyHint:
      'Der Regler verschiebt die Härte des ganzen Spielfelds. Innerhalb einer Partie ' +
      'bleibt es dabei: Die 100er-Karte ist die leichteste, die 500er die schwerste.',
    difficultyLabel: (level: number) => `Schwierigkeit ${level} von 5`,
    difficultySliderLabel: 'Schwierigkeit des Spielfelds',
    /** Name der eingestellten Stufe – steht groß über dem Regler. */
    difficultyName: (level: number) =>
      ['Locker', 'Leicht', 'Ausgewogen', 'Fordernd', 'Für Kenner'][level - 1] ?? 'Ausgewogen',
    difficultyDescription: (level: number) =>
      [
        'Antworten, die den meisten geläufig sind.',
        'Ein Stück über dem Aufwärmen.',
        'Die ganze Bandbreite: von leicht bis knifflig.',
        'Auch die günstigen Karten fordern.',
        'Verlangt Fachwissen bis in die letzte Zeile.',
      ][level - 1] ?? '',
    /** Zweite Zeile unter dem Regler: welche Stufe in welcher Zeile landet. */
    difficultyBand: (levels: string) => `Zeilen 100 bis 500 auf den Stufen ${levels}`,
    difficultyScaleStart: 'Locker',
    difficultyScaleEnd: 'Für Kenner',

    drawHeading: 'Ziehung',
    drawHint: 'Jede Partie zieht ein eigenes Spielfeld aus dem Vorrat.',
    drawNumber: (seed: string) => `Ziehung ${seed}`,
    reshuffle: 'Neu mischen',
    uploadHeading: 'Eigenes Fragenset laden',
    uploadHint: 'JSON-Datei nach dem Schema aus der Dokumentation.',
    uploadLabel: 'JSON-Datei auswählen',
    uploadSuccess: (title: string) => `Eigenes Fragenset geladen: ${title}`,
    start: 'Spiel starten',
    startHint: 'Bitte zuerst eine Kategorie wählen.',
    resumeHeading: 'Laufendes Spiel gefunden',
    resumeText: (title: string) => `Zuletzt gespielt: ${title}`,
    resume: 'Fortsetzen',
    discard: 'Verwerfen',
  },

  board: {
    newGame: 'Neues Spiel',
    newGameConfirm: 'Das laufende Spiel wird beendet und alle Punkte gehen verloren. Fortfahren?',
    fullscreen: 'Vollbild',
    showResult: 'Auswertung',
    exitFullscreen: 'Vollbild beenden',
    cardLabel: (category: string, points: number) => `${category}, ${points} Punkte`,
    cardScoredLabel: (category: string, points: number) =>
      `${category}, ${points} Punkte – bereits gespielt`,
    teamNameLabel: (name: string) => `Name von ${name}`,
    scoreLabel: (name: string, score: number) => `${name}: ${score} Punkte`,
    points: 'Punkte',

    // Ausgang einer gespielten Karte
    resultCorrect: (team: string, points: number) => `${team} richtig, plus ${points} Punkte`,
    resultWrong: (team: string, points: number) => `${team} falsch, minus ${points} Punkte`,
    resultNobody: 'Niemand richtig',
    resultNobodyLong: (points: number) => `Niemand richtig, ${points} Punkte`,
    resultTeamCount: (count: number) => `${count} Teams`,
    /** Zeichen auf der Karte – Farbe allein darf den Ausgang nicht tragen. */
    resultMarkCorrect: '✓',
    resultMarkWrong: '✗',

    // Serien
    /** Zeichen der Serie – die Bedeutung steht daneben im Vorlesetext. */
    streakMarkCorrect: '🔥',
    streakMarkWrong: '🧊',
    streakCorrectLabel: (name: string, count: number) =>
      `${name}: ${count} richtige Antworten in Folge`,
    streakWrongLabel: (name: string, count: number) =>
      `${name}: ${count} falsche Antworten in Folge`,

    // Zugreihenfolge
    turnLabel: (name: string) => `${name} ist am Zug`,
    turnNext: (name: string) => `Nächste Frage beginnt bei ${name}`,
    turnBadge: 'Am Zug',
  },

  clue: {
    pointsLabel: (points: number) => `${points} Punkte`,
    revealAnswer: 'Antwort anzeigen',
    answerHeading: 'Musterlösung',
    close: 'Schließen',
    noteHeading: 'Hinweis für die Moderation',

    // Veto-Runde
    vetoHeading: 'Veto – wer übernimmt?',
    vetoHint: 'Ein Veto startet die Frist neu.',
    vetoButton: (teamName: string) => `Veto: ${teamName}`,
    noVeto: 'Kein Veto – Antwort aufdecken',
    participants: (names: string) => `Bereits dran: ${names}`,
    /** Nur für Screenreader – die Übernahme ist sonst rein visuell. */
    vetoAnnouncement: (teamName: string) => `${teamName} hat übernommen und ist jetzt am Zug.`,

    // Wertung
    settleHeading: 'Wer lag richtig?',
    settleNobody: 'Keine richtige Antwort gegeben',
    /** Zeichen auf den Wertungsknöpfen – Farbe allein darf die Wahl nicht tragen. */
    settleMarkCorrect: '✓',
    settleMarkNobody: '✗',
    settleHintDeduct: (points: number) =>
      `Die übrigen beteiligten Teams verlieren ${points} Punkte.`,
    settleHintKeep: 'Die übrigen beteiligten Teams erhalten keine Punkte.',

    // Bedenkzeit
    timerLabel: (teamName: string) => `Bedenkzeit ${teamName}`,
    vetoTimerLabel: (teamName: string) => `Veto-Zeit ${teamName}`,
    timeUp: 'Zeit abgelaufen',
    /** Zeichen neben „Zeit abgelaufen" – der Zustand hängt nicht an der Farbe. */
    timeUpMark: '⏱',
    timeUpHint: 'Es geht nichts von selbst weiter: Veto zulassen oder die Antwort aufdecken.',
    timerRemaining: (seconds: number) => `noch ${seconds} Sekunden`,
    timerExpiredForTeam: (teamName: string) => `Zeit für ${teamName} abgelaufen`,
    timerPause: 'Pause',
    timerResume: 'Weiter',
  },

  result: {
    heading: 'Endstand',
    practiceHeading: 'Ergebnis',
    practiceSummary: (correct: number, total: number) =>
      `${correct} von ${total} Fragen richtig beantwortet`,
    scoreSummary: (score: number) => `${score} Punkte`,
    rank: (rank: number) => `${rank}.`,
    tie: 'Unentschieden',
    backToBoard: 'Zurück zum Spielfeld',
    newGame: 'Neues Spiel',

    // Reiter der Auswertung
    tabsLabel: 'Auswertung',
    tabRanking: 'Endstand',
    tabStatistics: 'Statistik',
    tabProgress: 'Verlauf',
    tabClues: 'Fragen',

    // Statistik
    statsHeading: 'Zahlen je Team',
    statsTeam: 'Team',
    statsCorrect: 'Richtig',
    statsWrong: 'Falsch',
    statsVetos: 'Vetos',
    statsScore: 'Punkte',
    statsVetoHint: 'Vetos zählen die Fragen, in die ein Team nachträglich eingestiegen ist.',

    // Punkteverlauf
    chartHeading: 'Punkteverlauf',
    chartEmpty: 'Es wurde noch keine Frage gespielt.',
    chartAxisClues: 'Gespielte Fragen',
    chartSummary: (count: number, standings: string) =>
      `Punkteverlauf über ${count} Fragen. Endstand: ${standings}.`,
    chartTeamScore: (name: string, score: number) => `${name} ${score}`,

    // Rückblick auf die Fragen
    cluesHeading: 'Alle Fragen in Spielreihenfolge',
    cluesEmpty: 'Es wurde noch keine Frage gespielt.',
    clueOrder: (order: number) => `Frage ${order}`,
    cluePoints: (points: number) => `${points} Punkte`,
    clueAnswer: 'Antwort',
    clueParticipants: 'Beteiligt',
    clueVetoMark: 'Veto',
    clueNobody: 'Niemand richtig',
    clueWinner: (name: string) => `${name} richtig`,
  },

  admin: {
    heading: 'Admin',
    navLabel: 'Admin-Bereiche',
    nav: { questions: 'Fragen', reports: 'Meldungen', sql: 'SQL einspielen', log: 'Protokoll' },
    signedInAs: (user: string) => `Angemeldet als ${user}`,
    backToGame: 'Zum Spiel',
    loading: 'Wird geladen …',
    notEnabled:
      'Der Admin-Bereich ist nicht aktiviert. Die API braucht dafür ADMIN_AUTH (forward-auth oder lokal dev).',
    noAccess: 'Keine Berechtigung für den Admin-Bereich. Bitte mit einem Admin-Konto anmelden.',
    signIn: 'Erneut anmelden',
    errors: {
      network: 'Die Admin-API ist nicht erreichbar.',
      session: 'Unerwartete Antwort der API – vermutlich ist die Anmeldung abgelaufen.',
      http: (status: number) => `Anfrage fehlgeschlagen (HTTP ${status}).`,
    },
    issuesHeading: 'Probleme im Fragenpool:',

    questions: {
      heading: 'Fragen verwalten',
      topic: 'Thema',
      rubric: 'Rubrik',
      allRubrics: 'Alle Rubriken',
      search: 'Suche in ID, Frage, Antwort und Notiz',
      level: 'Stufe',
      allLevels: 'Alle Stufen',
      noTopics: 'Es sind noch keine Themen vorhanden. Neue Inhalte lassen sich per SQL einspielen.',
      empty: 'Keine Fragen gefunden.',
      create: 'Neue Frage',
      edit: 'Bearbeiten',
      editLabel: (id: string) => `Frage ${id} bearbeiten`,
      columns: {
        rubric: 'Rubrik',
        question: 'Frage',
        answer: 'Antwort',
        level: 'Stufe',
        score: 'Score',
        votes: 'Bewertungen',
        actions: 'Aktionen',
      },
      levelHint: 'Ausgangsstufe → aktuelle Spielstufe',
      reported: (count: number) => (count === 1 ? '1 Meldung' : `${count} Meldungen`),
      reportedHint: 'Gemeldet – kommt bis zur Prüfung in kein neues Spiel.',
      range: (from: number, to: number, total: number) => `${from}–${to} von ${total}`,
      previous: 'Zurück',
      next: 'Weiter',
      topicSummary: (rubrics: number, questions: number) =>
        `${rubrics} Rubriken · ${questions} Fragen`,
    },

    question: {
      createHeading: 'Neue Frage',
      editHeading: 'Frage bearbeiten',
      id: 'ID',
      idHint:
        'Leer lassen für eine automatisch vergebene ID. Kleinbuchstaben, Ziffern, Bindestriche.',
      rubric: 'Rubrik',
      level: 'Ausgangsstufe (1 leicht – 9 schwer)',
      question: 'Frage',
      answer: 'Antwort',
      note: 'Notiz für die Moderation',
      noteHint: 'Akzeptierte Varianten oder Hinweise; optional.',
      rating: (score: number, votes: number) =>
        `Aktueller Score ${score.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} aus ${votes} Bewertungen`,
      votes: (fits: number, tooHard: number, tooEasy: number) =>
        `passt ${fits} · zu schwer ${tooHard} · zu leicht ${tooEasy}`,
      resetRating: 'Score und Bewertungen auf die Ausgangsstufe zurücksetzen',
      resetHint: 'Eine geänderte Ausgangsstufe setzt Score und Bewertungen immer zurück.',
      save: 'Speichern',
      saving: 'Wird gespeichert …',
      cancel: 'Abbrechen',
      delete: 'Löschen',
      confirmDelete: 'Wirklich löschen',
      deleteHint:
        'Löschen lässt sich nicht rückgängig machen; das Protokoll behält den letzten Stand.',
    },

    reports: {
      heading: 'Gemeldete Fragen',
      intro:
        'Gemeldete Fragen kommen in kein neues Spiel und nicht in den Bewertungsmodus, bis die Meldung aufgehoben ist.',
      empty: 'Keine offenen Meldungen.',
      summary: (questions: number, reports: number) =>
        `${questions} ${questions === 1 ? 'Frage' : 'Fragen'} · ${reports} ${reports === 1 ? 'Meldung' : 'Meldungen'}`,
      answer: 'Antwort',
      note: 'Notiz',
      missing: 'Die Frage gibt es nicht mehr – sie wurde gelöscht oder per SQL ersetzt.',
      reportsHeading: (count: number) => (count === 1 ? '1 Meldung' : `${count} Meldungen`),
      sources: { game: 'im Spiel', review: 'beim Bewerten' },
      noComment: 'ohne Kommentar',
      reportedVersion: 'Gemeldeter Stand',
      edit: 'Bearbeiten',
      editLabel: (id: string) => `Frage ${id} bearbeiten`,
      resolve: 'Meldung aufheben',
      resolveLabel: (id: string) => `Meldung zu ${id} aufheben`,
      resolving: 'Wird aufgehoben …',
      resolveHint: 'Danach wird die Frage wieder für neue Spiele verwendet.',
      resolved: (id: string) => `Meldung zu ${id} aufgehoben.`,
    },

    sql: {
      heading: 'SQL einspielen',
      intro:
        'Der Testlauf führt das Skript in einer Transaktion aus und rollt sie danach zurück. Erst nach einem erfolgreichen Testlauf desselben Skripts lässt es sich ausführen.',
      file: 'SQL-Datei wählen',
      script: 'SQL-Skript',
      scriptHint:
        'Ein eigenes BEGIN am Anfang und COMMIT am Ende sind erlaubt; weitere Transaktionssteuerung nicht.',
      filename: (name: string) => `Datei: ${name}`,
      dryRun: 'Testlauf',
      dryRunning: 'Testlauf läuft …',
      execute: 'Ausführen',
      executing: 'Wird ausgeführt …',
      executeHint: 'Ausführen wird nach einem erfolgreichen Testlauf möglich.',
      confirmHeading: 'Skript ausführen?',
      confirmText: (questions: number, topics: number) =>
        `Das Skript wird dauerhaft in die Datenbank geschrieben. Danach gibt es ${questions} Fragen in ${topics} Themen.`,
      confirm: 'Jetzt ausführen',
      cancel: 'Abbrechen',
      dryRunOk: 'Testlauf erfolgreich – es wurde nichts gespeichert.',
      committed: 'Skript ausgeführt und gespeichert.',
      failed: 'Das Skript ist fehlgeschlagen; es wurde nichts gespeichert.',
      blocked: 'Das Skript würde Fragenpools unspielbar machen und wird nicht ausgeführt.',
      location: (line: number, column?: number) =>
        column ? `Zeile ${line}, Spalte ${column}` : `Zeile ${line}`,
      duration: (ms: number) => `${ms.toLocaleString('de-DE')} ms`,
      countsHeading: 'Bestand',
      countsColumns: { what: 'Inhalt', before: 'Vorher', after: 'Nachher' },
      countLabels: { topics: 'Themen', rubrics: 'Rubriken', questions: 'Fragen' },
      topicsHeading: 'Geänderte Themen',
      topicChange: (before: number, after: number) => `${before} → ${after}`,
      statementsHeading: (count: number) => `Anweisungen (${count})`,
      rowCount: (count: number | null) =>
        count === null ? '–' : count === 1 ? '1 Zeile' : `${count} Zeilen`,
      noticesHeading: 'Hinweise der Datenbank',
      issuesHeading: (topicId: string) => `Neue Probleme in ${topicId}`,
    },

    log: {
      heading: 'Protokoll',
      empty: 'Noch keine Admin-Änderungen.',
      more: 'Ältere laden',
      actions: {
        'question.create': 'Frage angelegt',
        'question.update': 'Frage geändert',
        'question.delete': 'Frage gelöscht',
        'question.unflag': 'Meldung aufgehoben',
        'sql.execute': 'SQL ausgeführt',
      } as Record<string, string>,
      details: 'Details',
      showSql: 'SQL anzeigen',
    },
  },

  errors: {
    poolLoad: (title: string) => `Der Fragenvorrat "${title}" konnte nicht geladen werden.`,
    drawFailed: 'Aus diesem Vorrat lässt sich derzeit kein vollständiges Spielfeld ziehen.',
    invalidFile: 'Die Datei entspricht nicht dem erwarteten Format.',
    notJson: 'Die Datei ist kein gültiges JSON.',
    issuesHeading: 'Gefundene Probleme:',
    unexpected: 'Unerwarteter Fehler.',
    boundary: 'Es ist ein Fehler aufgetreten. Bitte die Seite neu laden.',
  },
} as const;
