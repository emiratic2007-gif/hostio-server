// Copy for the static SEO pages of proovsite.com.
// Home pages reuse the app's own landing (public/proov/i18n.js); this file adds their meta tags
// and the keyword pages written for German- and English-speaking searchers.
// Every claim here must match what Proov actually does (see claude/proov-tehnicki-pregled.md in the Hostio project).

export const SITE = 'https://proovsite.com';
export const LANGS = ['de', 'en', 'bs', 'fr', 'it'];
export const LOCALE = { de: 'de_DE', en: 'en_GB', bs: 'bs_BA', fr: 'fr_FR', it: 'it_IT' };

// Meta tags and the keyword line above the H1 of each home page.
export const HOME = {
  de: {
    title: 'Fotodokumentation & Arbeitsnachweis per App | Proov',
    desc: 'Die App für Montage- und Außenteams: Projekte planen, jede Aufgabe mit Foto, Uhrzeit und GPS nachweisen, PDF-Bericht zur Abnahme. Auch ohne Empfang.',
    kicker: 'App für Fotodokumentation und Arbeitsnachweis auf der Baustelle',
    sol_h: 'Lösungen für Ihre Arbeit',
    sol_p: 'Wie Proov in Ihrem Alltag hilft, Schritt für Schritt erklärt.',
  },
  en: {
    title: 'Photo Proof of Work App for Field Teams | Proov',
    desc: 'Proov is the app for installation and field crews: plan jobs, prove every task with a photo, time and GPS, and hand over a PDF report. Works without signal.',
    kicker: 'Jobsite photo documentation and proof of work app',
    sol_h: 'Solutions for your work',
    sol_p: 'How Proov fits into your day, explained step by step.',
  },
  bs: {
    title: 'Foto-dokaz rada za terenske ekipe | Proov',
    desc: 'Aplikacija za terenske ekipe: planirate projekte, svaki zadatak se dokazuje fotografijom s vremenom i lokacijom, klijent dobija PDF izvještaj. Radi i bez signala.',
    kicker: 'Aplikacija za foto-dokumentaciju i dokaz izvršenog rada',
  },
  fr: {
    title: 'Preuve photo des travaux pour équipes terrain | Proov',
    desc: 'L’application des équipes terrain : planifiez les chantiers, prouvez chaque tâche par une photo avec heure et GPS, remettez un rapport PDF. Même sans réseau.',
    kicker: 'Application de documentation photo de chantier',
  },
  it: {
    title: 'Prova fotografica dei lavori per squadre sul campo | Proov',
    desc: 'L’app per squadre sul campo: pianifichi i lavori, ogni attività è provata con foto, ora e GPS e consegni un report PDF. Funziona anche senza segnale.',
    kicker: 'App per la documentazione fotografica dei cantieri',
  },
};

// Legal pages: route in the app, slug per language, and which legal.js document they show.
export const LEGAL = {
  privacy: { de: 'datenschutz', en: 'privacy', bs: 'privatnost' },
  terms: { de: 'agb', en: 'terms', bs: 'uslovi' },
  imprint: { de: 'impressum', en: 'imprint', bs: 'impressum' },
};

// Shared words on the keyword pages.
export const UI = {
  de: { home: 'Startseite', register: 'Firma registrieren', login: 'Anmelden', free: 'Kostenlos während der Einführungsphase. Ohne Karte, ohne Verpflichtung.', faq: 'Häufige Fragen', more: 'Mehr erfahren', solutions: 'Lösungen', end_h: 'Die Registrierung dauert zwei Minuten', end_p: 'Sie legen Ihre Firma an, fügen Teams und Vorlagen hinzu und senden Ihren Mitarbeitern einen Anmeldelink.', lang: 'Sprache', related: 'Auch interessant', notfound_h: 'Seite nicht gefunden', notfound_p: 'Diese Adresse gibt es nicht (mehr). Hier geht es weiter:' },
  en: { home: 'Home', register: 'Register your company', login: 'Log in', free: 'Free during the launch phase. No card, no commitment.', faq: 'Frequently asked questions', more: 'Learn more', solutions: 'Solutions', end_h: 'Registration takes two minutes', end_p: 'Create your company, add teams and templates, and send your workers a sign-in link.', lang: 'Language', related: 'Related', notfound_h: 'Page not found', notfound_p: 'This address does not exist (any more). Continue here:' },
};

// Keyword pages. Each key is one topic; de and en are translations of each other (hreflang pair).
export const PAGES = {
  pv: {
    de: {
      slug: 'photovoltaik-montage-dokumentation',
      title: 'PV-Montage dokumentieren: App für Solarteure | Proov',
      desc: 'PV-Anlagen lückenlos dokumentieren: Montage, DC/AC, Speicher, Wallbox und Inbetriebnahme mit Pflichtfotos, GPS und PDF-Bericht. Die App für Solarteure.',
      nav: 'Photovoltaik-Montage',
      kicker: 'Dokumentation von PV-Anlagen',
      h1: 'PV-Montage dokumentieren, Foto für Foto',
      lead: 'Proov ist die App für Solarteure und PV-Installationsbetriebe. Ihr Montageteam fotografiert jeden Schritt vom Dachhaken bis zur Inbetriebnahme, und Sie erhalten eine vollständige Dokumentation der PV-Anlage für Kunden, Netzbetreiber und Gewährleistung.',
      demo: { title: 'EFH Müller, 9,8 kWp', team: 'Montageteam Süd', tasks: ['Dachhaken', 'Montageschienen', 'Module verlegen'], done: 5, total: 8, lock: 'Projekt abschließen', go: 'Projekt einreichen' },
      sections: [
        { h: 'Warum die Dokumentation einer PV-Anlage so wichtig ist', p: [
          'Nach der Montage sieht niemand mehr, was unter den Modulen liegt. Wie die Dachhaken gesetzt sind, wie die DC-Leitungen geführt wurden und ob der Potentialausgleich angeschlossen ist, lässt sich später nur noch mit Fotos belegen. Fehlt ein Foto, fährt oft ein Team ein zweites Mal aufs Dach.',
          'Eine saubere Dokumentation der PV-Anlage hilft bei der Übergabe an den Kunden, bei der Anmeldung beim Netzbetreiber, bei Garantiefällen und bei späterer Wartung. Proov sorgt dafür, dass diese Fotos jedes Mal entstehen und nicht erst im Büro auffällt, dass etwas fehlt.',
        ] },
        { h: '10 fertige Vorlagen für Solar und Photovoltaik', p: [
          'Bei der Registrierung wählen Sie die Branche „Photovoltaik / Solar“. Proov legt dann zehn Aufgabenvorlagen an, die Sie direkt nutzen oder an Ihren Ablauf anpassen. Zu jeder Aufgabe steht, was das Foto zeigen muss.',
        ], list: [
          'Dachbegehung und Bestandsaufnahme: Dach, Dachkonstruktion, Ausrichtung und Verschattung, Zählerschrank',
          'Aufdachmontage Schrägdach: Absturzsicherung, Dachhaken, Montageschienen, Module, DC-Leitungen',
          'Flachdach mit Ballastsystem: Schutz der Abdichtung, Ballastgestelle, Ballast nach Berechnung',
          'DC-Installation: Strings nach Plan, MC4-Steckverbinder, Überspannungsschutz, Leerlaufspannung und Polarität',
          'Wechselrichter und AC-Anschluss: Typenschild, Sicherung und FI-Schutzschalter, Smart Meter',
          'Batteriespeicher: Aufstellort, Module, Anschluss an den Wechselrichter, Lade- und Entladetest',
          'Wallbox: Zuleitung, Absicherung, PV-Überschussladen, Testladung, Anmeldung beim Netzbetreiber',
          'Inbetriebnahme und Messungen: Isolationsmessung DC, Spannung und Strom je String, Inbetriebnahmeprotokoll und Übergabe',
          'Wartung und Modulreinigung',
          'Reparatur und Reklamation',
        ] },
        { h: 'So läuft eine PV-Montage mit Proov', steps: [
          ['Projekt anlegen', 'Sie erstellen das Projekt aus einer oder mehreren Vorlagen, zum Beispiel Aufdachmontage, DC-Installation und Inbetriebnahme, und weisen Team und Termin zu. Adresse, Ansprechpartner und Zugang stehen auf der Projektseite.'],
          ['Auf dem Dach fotografieren', 'Der Monteur startet die Arbeit, öffnet die Aufgabe und sieht, was das Foto zeigen muss. Jedes Foto wird mit Uhrzeit und GPS gespeichert, auch ohne Empfang auf dem Dach.'],
          ['Prüfen und freigeben', 'Fotos kommen sofort im Büro an. Ein unscharfes oder unvollständiges Foto schicken Sie mit kurzer Begründung zur Nacharbeit zurück. Das freigegebene Projekt erhält einen PDF-Bericht mit allen Nachweisen.'],
        ] },
        { h: 'Für Montageteams und Subunternehmer', p: [
          'Viele PV-Betriebe arbeiten mit eigenen Teams und mit Subunternehmern. In Proov ist ein Subunternehmer ein eigenes Team und sieht nur die ihm zugewiesenen Projekte. Hochgeladene Fotos lassen sich nicht ändern. Die Oberfläche gibt es auf Deutsch, Englisch, Französisch, Italienisch und Bosnisch, und Aufgaben werden in die Sprache jedes Mitarbeiters übersetzt.',
          'Proov läuft im Browser auf Handy, Tablet und Computer. Ihre Monteure installieren nichts aus dem App Store: Sie erhalten einen Link und melden sich ohne Passwort an. Die Daten liegen auf Servern in der Europäischen Union.',
        ] },
      ],
      faq: [
        ['Welche Fotos gehören in die Dokumentation einer PV-Anlage?', 'Üblich sind Fotos von Dach und Dachkonstruktion vor der Montage, von Dachhaken, Schienen und Modulbelegung, von der DC-Leitungsführung und den Steckverbindern, vom Wechselrichter mit Typenschild, vom AC-Anschluss im Zählerschrank, von Speicher und Wallbox sowie von Messwerten und Inbetriebnahmeprotokoll. Die Vorlagen in Proov enthalten diese Schritte bereits.'],
        ['Kann ich die Vorlagen an unseren Ablauf anpassen?', 'Ja. Sie können Aufgaben umbenennen, hinzufügen oder löschen und festlegen, bei welchen Aufgaben ein Foto Pflicht ist. Ein Projekt kann aus mehreren Vorlagen bestehen, zum Beispiel Montage, Speicher und Wallbox.'],
        ['Was passiert, wenn auf dem Dach kein Empfang ist?', 'Fotos und Bestätigungen werden auf dem Handy gespeichert und automatisch gesendet, sobald wieder Verbindung besteht. Die App öffnet sich auch ohne Empfang.'],
        ['Was kostet Proov?', 'Während der Einführungsphase ist Proov kostenlos, ohne Kreditkarte und ohne Verpflichtung.'],
      ],
      related: ['photo', 'proof', 'plan'],
    },
    en: {
      slug: 'solar-installation-documentation',
      title: 'Solar Installation Photo Documentation App | Proov',
      desc: 'Document every solar PV install: mounting, DC/AC, battery, EV charger and commissioning, with required photos, GPS and a PDF report. Built for solar installers.',
      nav: 'Solar installation',
      kicker: 'Solar PV installation documentation',
      h1: 'Document every solar installation, photo by photo',
      lead: 'Proov is the app for solar installers and PV installation companies. Your crew photographs every step from roof hooks to commissioning, and you get complete documentation of the system for the customer, the grid operator and warranty claims.',
      demo: { title: 'Miller house, 9.8 kWp', team: 'Install crew South', tasks: ['Roof hooks', 'Mounting rails', 'Laying the modules'], done: 5, total: 8, lock: 'Finish project', go: 'Submit project' },
      sections: [
        { h: 'Why solar installation photos matter', p: [
          'Once the modules are on, nobody can see what is underneath. How the roof hooks were set, how the DC cables were routed and whether the frame is bonded can only be proven with photos. When a photo is missing, a crew often has to go back up on the roof.',
          'Good photo documentation helps at handover, for grid connection and incentive paperwork, for warranty claims and for later service. Proov makes sure the photos are taken every time, instead of finding out in the office that one is missing.',
        ] },
        { h: '10 ready-made solar PV templates', p: [
          'When you register, choose the “Solar / PV” industry. Proov sets up ten task templates that you can use as they are or adapt to your process. Each task says what the photo has to show.',
        ], list: [
          'Site survey and roof check: roof, rafters, orientation and shading, distribution board',
          'Pitched roof mounting: fall protection, roof hooks, mounting rails, modules, DC cables',
          'Flat roof mounting: membrane protection, ballasted frames, ballast as calculated',
          'DC installation: strings as planned, MC4 connectors, surge protection, open-circuit voltage and polarity',
          'Inverter and AC connection: rating plate, breaker and RCD, smart meter',
          'Battery storage: location, modules, connection to the inverter, charge and discharge test',
          'EV charger (wallbox): supply cable, protection, solar surplus charging, test charge',
          'Commissioning and tests: DC insulation test, voltage and current per string, commissioning report and handover',
          'Service and module cleaning',
          'Repair and warranty claim',
        ] },
        { h: 'How a solar job runs in Proov', steps: [
          ['Create the project', 'Build the project from one or more templates, for example pitched roof mounting, DC installation and commissioning, and assign a crew and a date. Address, site contact and access notes sit on the project page.'],
          ['Photograph on the roof', 'The installer starts work, opens the task and sees what the photo must show. Every photo is saved with time and GPS, even with no signal on the roof.'],
          ['Review and approve', 'Photos reach the office right away. Send a blurry or incomplete one back for rework with a short reason. An approved project gets a PDF report with all the proof.'],
        ] },
        { h: 'For your own crews and subcontractors', p: [
          'Many solar companies work with their own crews and with subcontractors. In Proov a subcontractor is a team of its own and only sees the projects assigned to it. Uploaded photos cannot be changed. The app is available in English, German, French, Italian and Bosnian, and tasks are translated into each worker’s language.',
          'Proov runs in the browser on phone, tablet and computer. Installers do not download anything from an app store: they get a link and sign in without a password. Data is stored on servers in the European Union.',
        ] },
      ],
      faq: [
        ['Which photos should solar installation documentation include?', 'Typically the roof and roof structure before mounting, roof hooks, rails and module layout, DC cable routing and connectors, the inverter with its rating plate, the AC connection in the board, battery and EV charger, and test results and the commissioning report. Proov’s templates already contain these steps.'],
        ['Can I adapt the templates to our process?', 'Yes. You can rename, add or remove tasks and decide which tasks require a photo. One project can combine several templates, for example mounting, battery and EV charger.'],
        ['What if there is no signal on the roof?', 'Photos and confirmations are saved on the phone and sent automatically once there is a connection again. The app also opens without signal.'],
        ['How much does Proov cost?', 'Proov is free during the launch phase, with no card and no commitment.'],
      ],
      related: ['photo', 'proof', 'plan'],
    },
  },

  photo: {
    de: {
      slug: 'fotodokumentation-baustelle',
      title: 'Fotodokumentation Baustelle: App für Handwerker | Proov',
      desc: 'Fotodokumentation auf der Baustelle per App: Pflichtfotos je Aufgabe, Uhrzeit und GPS auf jedem Bild, Nacharbeit und PDF-Bericht. Für Handwerk und Montage.',
      nav: 'Fotodokumentation Baustelle',
      kicker: 'Baustellendokumentation per App',
      h1: 'Fotodokumentation auf der Baustelle, ohne Lücken',
      lead: 'Mit Proov fotografiert Ihr Team jede erledigte Aufgabe direkt in der App. Jedes Foto gehört zur richtigen Aufgabe im richtigen Projekt, mit Uhrzeit und Standort, und am Ende steht ein PDF-Bericht für den Bauherrn.',
      demo: { title: 'Wohnung 7, Bad', team: 'Team A', tasks: ['Abdichtung', 'Bodenfliesen', 'Verfugen'], done: 5, total: 8, lock: 'Projekt abschließen', go: 'Projekt einreichen' },
      sections: [
        { h: 'Schluss mit Fotos in WhatsApp-Gruppen und Galerien', p: [
          'In vielen Betrieben landen Baustellenfotos in Chatgruppen, auf privaten Handys oder gar nicht im Büro. Wer später nachweisen muss, wie eine Abdichtung ausgeführt oder ein Kabel verlegt wurde, sucht lange oder findet nichts.',
          'Proov ordnet jedes Foto beim Aufnehmen der Aufgabe zu, zu der es gehört. Das Projekt lässt sich erst einreichen, wenn jede Aufgabe erledigt und jedes Pflichtfoto aufgenommen ist. So entsteht die Baustellendokumentation während der Arbeit und nicht nachträglich.',
        ] },
        { h: 'Was jedes Foto mitbringt', list: [
          'Aufnahmezeitpunkt vom Handy, auch wenn das Foto erst später hochgeladen wird',
          'GPS-Standort und Entfernung zur Baustelle, wenn das Handy den Standort freigibt',
          'Name des Mitarbeiters und die Aufgabe, zu der das Foto gehört',
          'Hochgeladene Fotos lassen sich nicht ändern oder austauschen',
          'Hinweis, wenn ein Foto unscharf oder zu dunkel ist',
        ] },
        { h: 'So funktioniert die Fotodokumentation mit Proov', steps: [
          ['Aufgaben festlegen', 'Sie erstellen Projekte aus Vorlagen. Zu jeder Aufgabe steht, was das Foto zeigen muss, zum Beispiel „Abdichtung vor dem Fliesen, Ecken sichtbar“.'],
          ['Vor Ort fotografieren', 'Der Mitarbeiter öffnet die Aufgabe am Handy und fotografiert. Ohne Empfang wird das Foto gespeichert und automatisch gesendet, sobald wieder Verbindung besteht.'],
          ['Prüfen, Nacharbeit, Bericht', 'Sie sehen die Fotos sofort. Passt etwas nicht, fordern Sie mit kurzer Begründung Nacharbeit an. Das freigegebene Projekt erhält einen PDF-Bericht mit allen Fotos.'],
        ] },
        { h: 'Für welche Gewerke', p: [
          'Proov wird von Betrieben genutzt, die beim Kunden arbeiten und nachweisen müssen, dass die Arbeit richtig gemacht wurde: Photovoltaik und Solar, Elektro, Sanitär, Klima und Heizung, Fliesen, Fassaden und Bau. Für jede Branche gibt es Startvorlagen, die Sie anpassen können.',
        ] },
      ],
      faq: [
        ['Brauchen meine Mitarbeiter eine App aus dem App Store?', 'Nein. Proov läuft im Browser. Mitarbeiter erhalten einen Link, melden sich ohne Passwort an und können Proov wie eine App auf den Startbildschirm legen.'],
        ['Kann ein Foto nachträglich geändert werden?', 'Nein. Das Foto bleibt mit Aufnahmezeitpunkt und, wenn freigegeben, Aufnahmeort gespeichert. Passt etwas nicht, fordern Sie Nacharbeit an und der Mitarbeiter sendet ein neues Foto.'],
        ['Wie bekommt der Bauherr die Dokumentation?', 'Jedes freigegebene Projekt hat einen Bericht mit allen Aufgaben, Fotos, Uhrzeiten und Namen, den Sie als PDF speichern und weitergeben können.'],
        ['Wo werden die Fotos gespeichert?', 'Auf Servern in der Europäischen Union. Eine Firma kann jederzeit alle Daten exportieren oder ihr Konto löschen.'],
      ],
      related: ['proof', 'pv', 'plan'],
    },
    en: {
      slug: 'construction-photo-documentation',
      title: 'Construction Photo Documentation App | Proov',
      desc: 'Jobsite photo documentation app: required photos for every task, time and GPS on each photo, rework requests and a PDF report. For contractors and crews.',
      nav: 'Construction photo documentation',
      kicker: 'Jobsite photo app',
      h1: 'Construction photo documentation without gaps',
      lead: 'With Proov your crew photographs every finished task right in the app. Each photo belongs to the right task in the right project, with time and location, and at the end there is a PDF report for your client.',
      demo: { title: 'Apartment 7, bathroom', team: 'Team A', tasks: ['Waterproofing', 'Floor tiles', 'Grouting'], done: 5, total: 8, lock: 'Finish project', go: 'Submit project' },
      sections: [
        { h: 'No more jobsite photos lost in group chats', p: [
          'In many companies jobsite photos end up in chat groups, on personal phones or never reach the office at all. When you later need to show how waterproofing was done or a cable was run, you search for a long time or find nothing.',
          'Proov files every photo under the task it belongs to the moment it is taken. A project can only be submitted once every task is done and every required photo is in. The documentation is created during the work, not afterwards.',
        ] },
        { h: 'What every photo comes with', list: [
          'The time it was taken on the phone, even if it is uploaded later',
          'GPS location and distance from the site, when the phone shares its location',
          'The worker’s name and the task the photo belongs to',
          'Uploaded photos cannot be edited or swapped',
          'A warning when a photo is blurry or too dark',
        ] },
        { h: 'How photo documentation works in Proov', steps: [
          ['Define the tasks', 'Create projects from templates. Each task says what the photo must show, for example “Waterproofing before tiling, corners visible”.'],
          ['Photograph on site', 'The worker opens the task on the phone and takes the photo. With no signal the photo is saved and sent automatically once there is a connection.'],
          ['Review, rework, report', 'You see the photos right away. If something is off, ask for rework with a short reason. An approved project gets a PDF report with all photos.'],
        ] },
        { h: 'Which trades use it', p: [
          'Proov is built for companies that work at the customer’s site and need to prove the job was done right: solar and PV, electrical, plumbing, HVAC, tiling, facades and construction. Each industry has starter templates you can adapt.',
        ] },
      ],
      faq: [
        ['Do my workers need to install an app from the app store?', 'No. Proov runs in the browser. Workers get a link, sign in without a password and can add Proov to their home screen like an app.'],
        ['Can a photo be changed afterwards?', 'No. The photo is kept with the time it was taken and, if shared, the place. If something is wrong, you ask for rework and the worker sends a new photo.'],
        ['How does the client get the documentation?', 'Every approved project has a report with all tasks, photos, times and names that you can save as a PDF and pass on.'],
        ['Where are the photos stored?', 'On servers in the European Union. A company can export all its data or delete its account at any time.'],
      ],
      related: ['proof', 'pv', 'plan'],
    },
  },

  proof: {
    de: {
      slug: 'arbeitsnachweis-app',
      title: 'Digitaler Arbeitsnachweis mit Foto: App | Proov',
      desc: 'Digitaler Arbeitsnachweis per App: jede Aufgabe mit Foto, Uhrzeit, GPS und Namen belegt, von der Leitung freigegeben, als PDF-Bericht für den Kunden.',
      nav: 'Digitaler Arbeitsnachweis',
      kicker: 'Arbeitsnachweis und Leistungsnachweis per App',
      h1: 'Der digitale Arbeitsnachweis, mit Foto belegt',
      lead: 'Ein Stundenzettel sagt, dass gearbeitet wurde. Proov zeigt, was erledigt wurde: jede Aufgabe mit Foto, Uhrzeit, Standort und Namen, von der Leitung freigegeben und als PDF-Bericht für den Kunden.',
      demo: { title: 'Büroflächen, 4. OG', team: 'Team B', tasks: ['Unterverteilung', 'Steckdosen', 'Prüfprotokoll'], done: 5, total: 8, lock: 'Projekt abschließen', go: 'Projekt einreichen' },
      sections: [
        { h: 'Nachweis statt Diskussion', p: [
          'Wenn ein Kunde eine Leistung bestreitet oder ein Generalunternehmer eine Abnahme verweigert, zählt, was Sie belegen können. Ein Montagebericht auf Papier oder eine Unterschrift unter einem Stundenzettel zeigt nicht, wie die Arbeit ausgeführt wurde.',
          'Mit Proov entsteht der Leistungsnachweis während der Arbeit: Jede Aufgabe wird mit einem Foto abgeschlossen, das zeigt, was gemacht wurde. Die Leitung prüft und gibt frei, und alles landet in einem Bericht.',
        ] },
        { h: 'Was im Arbeitsnachweis steht', list: [
          'Jede Aufgabe des Projekts mit Status: erledigt, bestätigt, zur Nacharbeit zurückgegeben',
          'Foto mit Aufnahmezeitpunkt und, wenn freigegeben, GPS-Standort',
          'Name des Mitarbeiters, der die Aufgabe erledigt hat',
          'Begründung bei Nacharbeit und das neue Foto danach',
          'Freigabe durch die Leitung und Projekthistorie',
        ] },
        { h: 'Vom Auftrag zum Nachweis in drei Schritten', steps: [
          ['Auftrag als Projekt', 'Sie legen das Projekt mit Aufgaben aus einer Vorlage an und weisen ein Team, einen Subunternehmer oder einzelne Personen zu.'],
          ['Erledigen und belegen', 'Der Mitarbeiter startet die Arbeit, erledigt die Aufgaben und belegt jede mit einem Foto. Ohne Foto lässt sich eine Pflichtaufgabe nicht abschließen.'],
          ['Freigeben und übergeben', 'Sie prüfen, fordern bei Bedarf Nacharbeit an und geben frei. Der PDF-Bericht ist Ihr Arbeitsnachweis für Kunde und Abnahme.'],
        ] },
        { h: 'Auch für Subunternehmer', p: [
          'Gerade wenn Subunternehmer für Sie arbeiten, wollen Sie sehen, was vor Ort passiert ist, bevor Sie eine Rechnung freigeben. In Proov ist jeder Subunternehmer ein eigenes Team mit Zugriff nur auf seine Projekte, und seine Fotos landen direkt in Ihrem Bericht.',
        ] },
      ],
      faq: [
        ['Ersetzt Proov den Stundenzettel?', 'Proov erfasst die Zeit vor Ort zwischen „Arbeit beginnen“ und „Beenden“ und zeigt sie der Leitung. Für die Lohnabrechnung ist Proov nicht gedacht; im Mittelpunkt steht der Nachweis, was erledigt wurde.'],
        ['Kann der Kunde den Nachweis sehen?', 'Sie geben dem Kunden den PDF-Bericht des freigegebenen Projekts. Ein eigener Kundenzugang ist nicht nötig.'],
        ['Können Fotos manipuliert werden?', 'Hochgeladene Fotos lassen sich in Proov nicht ändern oder austauschen. Für Korrekturen gibt es die Nacharbeit, und das neue Foto wird zusätzlich gespeichert.'],
        ['Was kostet Proov?', 'Während der Einführungsphase ist Proov kostenlos, ohne Kreditkarte und ohne Verpflichtung.'],
      ],
      related: ['photo', 'plan', 'pv'],
    },
    en: {
      slug: 'proof-of-work-app',
      title: 'Proof of Work App with Photo, Time & GPS | Proov',
      desc: 'Proof of work app for field crews and subcontractors: every task backed by a photo, time, GPS and name, approved by the office and handed over as a PDF.',
      nav: 'Proof of work app',
      kicker: 'Photo proof of work',
      h1: 'Proof of work, backed by a photo',
      lead: 'A timesheet says someone was working. Proov shows what got done: every task with a photo, time, location and name, approved by the office and handed over as a PDF report.',
      demo: { title: 'Office floor, level 4', team: 'Team B', tasks: ['Sub-distribution board', 'Sockets', 'Test report'], done: 5, total: 8, lock: 'Finish project', go: 'Submit project' },
      sections: [
        { h: 'Evidence instead of arguments', p: [
          'When a customer disputes a job or a main contractor refuses to sign off, what counts is what you can prove. A paper job report or a signature on a timesheet does not show how the work was done.',
          'With Proov the proof of work is created while the work happens: each task is closed with a photo of what was done. The office reviews and approves, and everything ends up in one report.',
        ] },
        { h: 'What the proof of work contains', list: [
          'Every task in the project with its status: done, confirmed, sent back for rework',
          'A photo with the time it was taken and, if shared, the GPS location',
          'The name of the worker who did the task',
          'The reason for any rework and the new photo after it',
          'Approval by the office and the project history',
        ] },
        { h: 'From job to proof in three steps', steps: [
          ['Job as a project', 'Create the project with tasks from a template and assign a crew, a subcontractor or individual people.'],
          ['Do it and prove it', 'The worker starts work, completes the tasks and backs each one with a photo. A task that requires a photo cannot be closed without one.'],
          ['Approve and hand over', 'Review, ask for rework if needed and approve. The PDF report is your proof of work for the client and the sign-off.'],
        ] },
        { h: 'Built for subcontractors too', p: [
          'When subcontractors work for you, you want to see what happened on site before you approve an invoice. In Proov every subcontractor is a team of its own with access only to its projects, and its photos go straight into your report.',
        ] },
      ],
      faq: [
        ['Does Proov replace timesheets?', 'Proov records the time on site between “Start work” and “Stop” and shows it to the office. It is not meant for payroll; the focus is proof of what was done.'],
        ['Can my client see the proof?', 'You give the client the PDF report of the approved project. They do not need an account.'],
        ['Can photos be tampered with?', 'Uploaded photos cannot be edited or replaced in Proov. Corrections go through rework, and the new photo is stored in addition.'],
        ['How much does Proov cost?', 'Proov is free during the launch phase, with no card and no commitment.'],
      ],
      related: ['photo', 'plan', 'pv'],
    },
  },

  plan: {
    de: {
      slug: 'einsatzplanung-zeiterfassung',
      title: 'Einsatzplanung & Zeiterfassung für Montageteams | Proov',
      desc: 'Einsatzplanung für Montageteams: Wochenplan nach Teams, Warnung bei Überschneidungen, Zeit vor Ort pro Mitarbeiter, Baustellenkarte und Mitarbeiterdaten.',
      nav: 'Einsatzplanung & Zeiterfassung',
      kicker: 'Einsatzplanung für Handwerker und Montageteams',
      h1: 'Einsatzplanung, die jeder im Team versteht',
      lead: 'Wer ist heute auf welcher Baustelle, wie lange war das Team vor Ort und läuft ein Zertifikat bald ab? Proov verbindet Wochenplan, Zeit vor Ort, Baustellenkarte und Mitarbeiterdatenbank in einer App.',
      demo: { title: 'Wohnanlage, Haus A', team: 'Team A', tasks: ['Leerrohre', 'Unterverteilung', 'Steckdosen'], done: 5, total: 8, lock: 'Projekt abschließen', go: 'Projekt einreichen' },
      sections: [
        { h: 'Der Wochenplan nach Teams', p: [
          'Der Kalender zeigt pro Team, wer woran und bis wann arbeitet. Neue Projekte entstehen aus Vorlagen in Sekunden. Plant jemand ein Team doppelt ein, warnt Proov sofort. Auf dem Handy sieht jeder Mitarbeiter nur seinen eigenen Tag.',
        ] },
        { h: 'Zeit vor Ort erfassen', p: [
          'Aufgaben bleiben gesperrt, bis der Mitarbeiter auf der Baustelle „Arbeit beginnen“ drückt. Mit „Beenden“ endet die Zeit vor Ort. Die Leitung sieht die Zeit pro Mitarbeiter und Projekt; der Mitarbeiter selbst sieht nur, dass die Arbeit läuft. Ist eine Arbeit länger als 12 Stunden offen, erhalten Mitarbeiter und Leitung einen Hinweis.',
        ] },
        { h: 'Alles, was zur Planung gehört', list: [
          'Karte der heute aktiven Baustellen und Navigation mit einem Tipp',
          'Projektseite mit Adresse, Ansprechpartner, Zugang und Hinweisen',
          'Mitarbeiterdatenbank mit Funktion, Fähigkeiten, Sprachen und Zertifikaten mit Ablaufdatum',
          'Hinweis, bevor ein Zertifikat abläuft',
          'Teams, Subunternehmer oder gezielt ausgewählte Personen pro Projekt',
          'Funktioniert ohne Empfang und sendet später',
        ] },
        { h: 'Planung und Nachweis in einem', p: [
          'Die meisten Planungstools enden, wenn das Team losfährt. In Proov geht es weiter: Das Team belegt jede Aufgabe mit einem Foto, Sie prüfen und geben frei, und am Ende steht ein PDF-Bericht für den Kunden. Plan, Zeit vor Ort und Nachweis gehören zum selben Projekt.',
        ] },
      ],
      faq: [
        ['Ist Proov eine Lohnabrechnungs- oder Stempeluhr-Software?', 'Nein. Proov erfasst die Zeit vor Ort pro Projekt, damit die Leitung sieht, wer wie lange auf welcher Baustelle war. Lohnabrechnung und Urlaubsverwaltung gehören nicht dazu.'],
        ['Sehen Mitarbeiter die Pläne der anderen?', 'Nein. Auf dem Handy sieht jeder Mitarbeiter nur seine eigenen Projekte und seinen Tag. Subunternehmer sehen nur die ihnen zugewiesenen Projekte.'],
        ['Kann ich einzelne Aufgaben bestimmten Personen zuweisen?', 'Ja. Sie weisen ganze Projektteile oder einzelne Aufgaben einer Person zu, und diese sieht sie in ihrer Liste unter „Meine“.'],
        ['Was kostet Proov?', 'Während der Einführungsphase ist Proov kostenlos, ohne Kreditkarte und ohne Verpflichtung.'],
      ],
      related: ['proof', 'photo', 'pv'],
    },
    en: {
      slug: 'crew-scheduling-time-tracking',
      title: 'Crew Scheduling & Time on Site for Field Teams | Proov',
      desc: 'Crew scheduling app for field teams: weekly plan by crew, overlap warnings, time on site per worker, a job site map and certificates with expiry reminders.',
      nav: 'Crew scheduling & time on site',
      kicker: 'Crew management app',
      h1: 'Crew scheduling everyone on the team understands',
      lead: 'Who is on which site today, how long was the crew there, and is someone’s certificate about to expire? Proov brings the weekly plan, time on site, a job site map and your worker database together in one app.',
      demo: { title: 'Housing block, building A', team: 'Team A', tasks: ['Conduits', 'Sub-distribution board', 'Sockets'], done: 5, total: 8, lock: 'Finish project', go: 'Submit project' },
      sections: [
        { h: 'A weekly plan by crew', p: [
          'The calendar shows, crew by crew, who works on what and until when. New projects are created from templates in seconds. If a crew is booked twice, Proov warns you right away. On the phone each worker only sees their own day.',
        ] },
        { h: 'Track time on site', p: [
          'Tasks stay locked until the worker taps “Start work” on site, and “Stop” ends the time on site. The office sees the time per worker and project; the worker only sees that work is running. If work stays open for more than 12 hours, both the worker and the office get a warning.',
        ] },
        { h: 'Everything that goes with planning', list: [
          'A map of today’s active job sites and navigation in one tap',
          'A project page with address, site contact, access and notes',
          'A worker database with role, skills, languages and certificates with expiry dates',
          'A reminder before a certificate expires',
          'Crews, subcontractors or hand-picked people per project',
          'Works without signal and sends later',
        ] },
        { h: 'Planning and proof in one place', p: [
          'Most scheduling tools stop when the crew drives off. Proov keeps going: the crew backs every task with a photo, you review and approve, and the client gets a PDF report. The plan, the time on site and the proof belong to the same project.',
        ] },
      ],
      faq: [
        ['Is Proov payroll or punch clock software?', 'No. Proov records time on site per project so the office can see who was on which site and for how long. Payroll and leave management are not part of it.'],
        ['Can workers see other people’s schedules?', 'No. On the phone each worker only sees their own projects and their day. Subcontractors only see the projects assigned to them.'],
        ['Can I assign tasks to specific people?', 'Yes. Assign whole parts of a project or single tasks to a person, and they see them in their list under “Mine”.'],
        ['How much does Proov cost?', 'Proov is free during the launch phase, with no card and no commitment.'],
      ],
      related: ['proof', 'photo', 'pv'],
    },
  },
};
