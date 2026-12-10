/* Proov legal texts. Provider details live in PROOV_PROVIDER; fill in the legal entity when it exists. */
window.PROOV_PROVIDER = { name: 'Hostio', web: 'https://hostio.ba', email: 'emir.atic2007@gmail.com', entity: '', address: '', reg: '', vat: '' };
window.PROOV_LEGAL = {
bs: {
  updated: 'Posljednja izmjena: 10. 12. 2026.',
  privacy: { title: 'Politika privatnosti', sections: [
    ['Ko obrađuje podatke', ['Proov je aplikacija za firme s terenskim ekipama. Pruža je Hostio (podaci ispod, u dijelu Kontakt).',
      'Za podatke o računu firme (ime i email vlasnika, naziv firme) Hostio je voditelj obrade.',
      'Za podatke o radnicima, projektima, fotografijama i vremenu rada koje firma unosi u Proov voditelj obrade je ta firma (poslodavac). Hostio te podatke obrađuje samo u njeno ime i po njenim uputama, kao izvršilac obrade (član 28 GDPR). Radnici se za svoja prava obraćaju svom poslodavcu.']],
    ['Koje podatke obrađujemo', [
      '• Račun: ime, email adresa i lozinka (čuva se samo u šifrovanom obliku).',
      '• Firma: naziv, grad, djelatnost, logo.',
      '• Radnici: ime, a ako ih poslodavac unese i telefon, pozicija, fotografija, datum rođenja, adresa, vrsta zaposlenja, licence, vještine, jezici, veličine opreme, hitni kontakt i napomene.',
      '• Rad: zadaci, fotografije zadataka s vremenom slanja, razlozi za doradu, odobrenja, početak i kraj rada na objektu.',
      '• Lokacija (GPS): samo u trenutku kad radnik pošalje fotografiju, potvrdi zadatak, započne ili završi rad, te lokacija objekta koju unese poslodavac. Proov ne prati lokaciju u pozadini.',
      '• Tehnički podaci: IP adresa i vrijeme pristupa u zapisima pružalaca hostinga, te podaci u memoriji preglednika (prijava, jezik, fotografije koje čekaju slanje).']],
    ['Svrhe i pravni osnov', [
      '• Pružanje usluge vlasniku računa: izvršenje ugovora (član 6(1)(b) GDPR).',
      '• Dokumentovanje izvršenih radova, primopredaja investitoru i evidencija radnog vremena na objektu: pravna obaveza ili legitimni interes poslodavca (član 6(1)(c) i (f) GDPR). Lokacija se bilježi samo uz konkretnu radnju i služi kao dokaz gdje je rad izveden.',
      '• Sigurnost i sprečavanje zloupotrebe: legitimni interes (član 6(1)(f) GDPR).',
      'Proov ne koristi podatke za oglašavanje, ne prodaje ih i ne donosi automatizovane odluke o radnicima.']],
    ['Ko još ima pristup (podizvršioci)', [
      '• Supabase Inc.: baza podataka, prijava i pohrana fotografija; serveri u Frankfurtu (EU).',
      '• Cloudflare Inc.: isporuka web stranice i anonimna statistika posjeta (Cloudflare Web Analytics: bez kolačića, bez praćenja između stranica, IP adresa se ne čuva).',
      '• Resend (Plus Five Five, Inc.), slanje s EU servera (Irska): emailovi za potvrdu adrese i novu lozinku, samo email adresa i ime vlasnika računa.',
      '• Translated srl (MyMemory), Italija: samo tekstovi koje radnik sam odluči prevesti dugmetom za prevod.',
      '• OpenStreetMap Foundation: prikaz mapa i pretraga adresa; preglednik pri tome šalje IP adresu.',
      '• Google: samo ako korisnik sam otvori navigaciju ili mapu, tada se otvara Google Maps.',
      'Gdje pružalac ima sjedište izvan EU, prenos je zaštićen standardnim ugovornim klauzulama EU ili okvirom EU–SAD za privatnost podataka.']],
    ['Koliko dugo čuvamo podatke', [
      'Podaci se čuvaju dok firma koristi Proov. Kad vlasnik obriše firmu (Postavke → Podaci i privatnost), baza i sve fotografije se brišu odmah; kopije u sigurnosnim rezervama nestaju istekom njihovog ciklusa.',
      'Kad poslodavac obriše lične podatke radnika, brišu se ime, kontakt, fotografija i profil, a evidencija rada ostaje anonimno uz projekte kao poslovna evidencija poslodavca.',
      'Fotografije poslane kao dokaz ne mogu se mijenjati, kako bi ostale vjerodostojne.']],
    ['Tvoja prava', [
      'Imaš pravo na uvid, ispravku, brisanje, ograničenje obrade, prenosivost podataka i prigovor. Vlasnik firme može sam izvesti sve podatke (JSON) i obrisati firmu u postavkama. Radnici se obraćaju svom poslodavcu, a mi mu pomažemo da zahtjev ispuni.',
      'Imaš pravo podnijeti pritužbu nadzornom tijelu: u BiH Agenciji za zaštitu ličnih podataka, a u EU tijelu za zaštitu podataka u svojoj zemlji.']],
    ['Sigurnost', ['Sve veze su šifrovane (HTTPS). Pristup je ograničen po ulogama: radnici vide samo svoje projekte, a detaljne profile samo uprava. Fotografije se čuvaju privatno i prikazuju preko vremenski ograničenih linkova.']],
    ['Kolačići i memorija preglednika', ['Proov ne koristi kolačiće za praćenje ni oglase. U pregledniku se čuva samo ono što je nužno za rad: prijava, izabrani jezik i fotografije koje čekaju signal. Zato nije potreban pristanak na kolačiće.']],
    ['Kontakt', ['Za pitanja o privatnosti pišite na {email}.']],
    ['Izmjene', ['Ovu politiku možemo izmijeniti kad se usluga promijeni. Datum posljednje izmjene je na vrhu stranice.']]
  ] },
  terms: { title: 'Uslovi korištenja', sections: [
    ['Usluga', ['Proov omogućava firmama planiranje terenskih projekata, dokumentovanje radova fotografijama, evidenciju vremena na objektu i izradu izvještaja. Uslugu pruža Hostio. Registracijom firme prihvatate ove uslove u ime firme.']],
    ['Račun i pristup', ['Vlasnik računa odgovara za tačnost podataka, čuvanje lozinke i za to ko dobija linkove za prijavu. Linkovi za radnike su lični; ako link dospije u pogrešne ruke, napravite novi u aplikaciji.']],
    ['Obaveze firme', ['Firma odgovara da ima pravni osnov za podatke koje unosi, posebno o radnicima, i da je radnike obavijestila o obradi, uključujući fotografije, lokaciju u trenutku radnje i evidenciju vremena. Proov radnicima pri prvoj prijavi prikazuje kratku obavijest o tome.',
      'Nije dozvoljeno unositi nezakonit sadržaj, podatke osoba bez pravnog osnova ili koristiti Proov za tajno praćenje.']],
    ['Dostupnost i odgovornost', ['Trudimo se da usluga radi neprekidno, ali je ne možemo garantovati. Proov se trenutno pruža u fazi uvođenja. Za indirektnu štetu i izgubljenu dobit ne odgovaramo, osim ako je prouzrokovana namjerno ili krajnjom nepažnjom; zakonska odgovornost prema potrošačima ostaje netaknuta.']],
    ['Naknade', ['Za vrijeme faze uvođenja korištenje je besplatno. O uvođenju plaćenih paketa obavijestit ćemo vas unaprijed, a nastavak korištenja nakon toga je vaš izbor.']],
    ['Prestanak', ['Firmu možete obrisati u bilo kom trenutku u postavkama; time se brišu svi podaci i fotografije. Prije toga možete izvesti podatke.']],
    ['Ugovor o obradi podataka (član 28 GDPR)', [
      'Za lične podatke radnika i projekata firma je voditelj obrade, a Hostio izvršilac. Hostio:',
      '• obrađuje podatke samo radi pružanja Proova i po uputama firme izraženim kroz korištenje aplikacije;',
      '• obavezuje osobe s pristupom na povjerljivost;',
      '• primjenjuje tehničke i organizacijske mjere iz Politike privatnosti (šifrovane veze, pristup po ulogama, privatna pohrana, serveri u EU);',
      '• angažuje podizvršioce navedene u Politici privatnosti i o promjenama obavještava firmu, koja može prigovoriti;',
      '• pomaže firmi pri ostvarivanju prava radnika i pri obavezama sigurnosti i obavještavanja o povredi podataka, o kojoj obavještava bez nepotrebnog odlaganja;',
      '• po prestanku usluge briše podatke (brisanje firme u postavkama) i na zahtjev daje informacije potrebne za dokazivanje usklađenosti.']],
    ['Mjerodavno pravo', ['Primjenjuje se pravo države sjedišta pružaoca, uz prinudne propise zaštite podataka i potrošača države korisnika.']],
    ['Kontakt', ['{email}']]
  ] },
  imprint: { title: 'Impressum', sections: [['Pružalac', ['{entityBlock}']], ['Kontakt', ['Email: {email}', 'Web: {web}']], ['Odgovornost za sadržaj', ['Sadržaj koji firme i radnici unose u Proov je njihov; Hostio ga ne pregleda prije objave.']]] },
  footer: { privacy: 'Privatnost', terms: 'Uslovi', imprint: 'Impressum' }
},
en: {
  updated: 'Last updated: 10 December 2026',
  privacy: { title: 'Privacy policy', sections: [
    ['Who processes the data', ['Proov is an app for companies with field teams, provided by Hostio (details under Contact).',
      'For company account data (owner name and email, company name) Hostio is the controller.',
      'For data about workers, projects, photos and working time that a company enters into Proov, that company (the employer) is the controller. Hostio processes this data only on its behalf and on its instructions, as a processor (Article 28 GDPR). Workers exercise their rights with their employer.']],
    ['What we process', [
      '• Account: name, email address and password (stored only in hashed form).',
      '• Company: name, city, industry, logo.',
      '• Workers: name and, if the employer enters them, phone, position, photo, date of birth, address, employment type, licences, skills, languages, gear sizes, emergency contact and notes.',
      '• Work: tasks, task photos with upload time, rework reasons, approvals, start and end of work on site.',
      '• Location (GPS): only at the moment a worker sends a photo, confirms a task, starts or stops work, plus the site location entered by the employer. Proov never tracks location in the background.',
      '• Technical data: IP address and access time in the hosting providers\' logs, and data in browser storage (sign-in, language, photos waiting to upload).']],
    ['Purposes and legal basis', [
      '• Providing the service to the account owner: performance of a contract (Art. 6(1)(b) GDPR).',
      '• Documenting completed work, handover to the client and recording working time on site: the employer\'s legal obligation or legitimate interest (Art. 6(1)(c) and (f) GDPR). Location is recorded only with a specific action, as proof of where the work was done.',
      '• Security and preventing misuse: legitimate interest (Art. 6(1)(f) GDPR).',
      'Proov does not use data for advertising, does not sell it and makes no automated decisions about workers.']],
    ['Who else has access (sub-processors)', [
      '• Supabase Inc.: database, sign-in and photo storage; servers in Frankfurt (EU).',
      '• Cloudflare Inc.: website delivery and anonymous visit statistics (Cloudflare Web Analytics: no cookies, no cross-site tracking, IP addresses are not stored).',
      '• Resend (Plus Five Five, Inc.), sending from EU servers (Ireland): emails to confirm the address and reset the password; only the account owner\'s email address and name.',
      '• Translated srl (MyMemory), Italy: only texts a worker chooses to translate with the translate button.',
      '• OpenStreetMap Foundation: map display and address search; the browser sends its IP address.',
      '• Google: only if a user opens directions or a map, which opens Google Maps.',
      'Where a provider is based outside the EU, transfers are protected by EU Standard Contractual Clauses or the EU–US Data Privacy Framework.']],
    ['How long we keep data', [
      'Data is kept while the company uses Proov. When the owner deletes the company (Settings → Data and privacy), the database records and all photos are deleted immediately; copies in backups expire with their cycle.',
      'When an employer erases a worker\'s personal data, the name, contact details, photo and profile are deleted, and the work records stay with the projects anonymously as the employer\'s business records.',
      'Photos sent as proof cannot be changed, so that they remain trustworthy.']],
    ['Your rights', [
      'You have the right of access, rectification, erasure, restriction, data portability and objection. The company owner can export all data (JSON) and delete the company in Settings. Workers contact their employer, and we help the employer fulfil the request.',
      'You may lodge a complaint with a supervisory authority, in the EU with the data protection authority of your country.']],
    ['Security', ['All connections are encrypted (HTTPS). Access is role-based: workers see only their own projects and detailed profiles are visible to management only. Photos are stored privately and shown through time-limited links.']],
    ['Cookies and browser storage', ['Proov uses no tracking or advertising cookies. The browser stores only what is necessary to work: sign-in, chosen language and photos waiting for signal. No cookie consent is therefore required.']],
    ['Contact', ['For privacy questions write to {email}.']],
    ['Changes', ['We may change this policy when the service changes. The date of the last change is at the top of the page.']]
  ] },
  terms: { title: 'Terms of use', sections: [
    ['Service', ['Proov lets companies plan field projects, document work with photos, record time on site and produce reports. The service is provided by Hostio. By registering a company you accept these terms on its behalf.']],
    ['Account and access', ['The account owner is responsible for accurate data, keeping the password safe and deciding who receives sign-in links. Worker links are personal; if a link reaches the wrong person, create a new one in the app.']],
    ['Company obligations', ['The company is responsible for having a legal basis for the data it enters, especially about workers, and for informing workers about the processing, including photos, location at the moment of an action and time records. Proov shows workers a short notice about this when they first sign in.',
      'It is not allowed to enter unlawful content, data of people without a legal basis, or to use Proov for covert monitoring.']],
    ['Availability and liability', ['We work to keep the service running but cannot guarantee uninterrupted availability. Proov is currently offered in an introductory phase. We are not liable for indirect damage or lost profit unless caused intentionally or by gross negligence; statutory liability towards consumers remains unaffected.']],
    ['Fees', ['Use is free during the introductory phase. We will announce paid plans in advance, and continuing to use Proov afterwards is your choice.']],
    ['Termination', ['You can delete the company at any time in Settings, which deletes all data and photos. You can export the data beforehand.']],
    ['Data processing agreement (Article 28 GDPR)', [
      'For personal data of workers and projects the company is the controller and Hostio the processor. Hostio:',
      '• processes the data only to provide Proov and on the company\'s instructions given through the use of the app;',
      '• binds everyone with access to confidentiality;',
      '• applies the technical and organisational measures described in the Privacy policy (encrypted connections, role-based access, private storage, EU servers);',
      '• uses the sub-processors listed in the Privacy policy and informs the company of changes, to which it may object;',
      '• assists the company with workers\' requests and with security and breach-notification duties, and reports a personal data breach without undue delay;',
      '• deletes the data when the service ends (deleting the company in Settings) and provides the information needed to demonstrate compliance on request.']],
    ['Governing law', ['The law of the provider\'s country of establishment applies, together with the mandatory data protection and consumer rules of the user\'s country.']],
    ['Contact', ['{email}']]
  ] },
  imprint: { title: 'Legal notice', sections: [['Provider', ['{entityBlock}']], ['Contact', ['Email: {email}', 'Web: {web}']], ['Responsibility for content', ['Content that companies and workers enter into Proov belongs to them; Hostio does not review it before it is published.']]] },
  footer: { privacy: 'Privacy', terms: 'Terms', imprint: 'Legal notice' }
},
de: {
  updated: 'Zuletzt geändert: 10. Dezember 2026',
  privacy: { title: 'Datenschutzerklärung', sections: [
    ['Wer die Daten verarbeitet', ['Proov ist eine App für Firmen mit Außenteams und wird von Hostio angeboten (Angaben unter Kontakt).',
      'Für Daten des Firmenkontos (Name und E-Mail des Inhabers, Firmenname) ist Hostio Verantwortlicher.',
      'Für Daten über Mitarbeiter, Projekte, Fotos und Arbeitszeiten, die eine Firma in Proov erfasst, ist diese Firma (der Arbeitgeber) Verantwortlicher. Hostio verarbeitet diese Daten nur in ihrem Auftrag und nach ihren Weisungen als Auftragsverarbeiter (Art. 28 DSGVO). Mitarbeiter machen ihre Rechte beim Arbeitgeber geltend.']],
    ['Welche Daten wir verarbeiten', [
      '• Konto: Name, E-Mail-Adresse und Passwort (nur als Hash gespeichert).',
      '• Firma: Name, Stadt, Branche, Logo.',
      '• Mitarbeiter: Name und, falls der Arbeitgeber sie erfasst, Telefon, Position, Foto, Geburtsdatum, Adresse, Beschäftigungsart, Nachweise, Fähigkeiten, Sprachen, Kleidergrößen, Notfallkontakt und Notizen.',
      '• Arbeit: Aufgaben, Aufgabenfotos mit Zeitpunkt, Gründe für Nacharbeit, Freigaben, Beginn und Ende der Arbeit vor Ort.',
      '• Standort (GPS): nur in dem Moment, in dem ein Mitarbeiter ein Foto sendet, eine Aufgabe bestätigt, die Arbeit beginnt oder beendet, sowie der vom Arbeitgeber erfasste Objektstandort. Proov verfolgt den Standort nie im Hintergrund.',
      '• Technische Daten: IP-Adresse und Zugriffszeit in den Protokollen der Hosting-Anbieter sowie Daten im Browserspeicher (Anmeldung, Sprache, noch nicht hochgeladene Fotos).']],
    ['Zwecke und Rechtsgrundlagen', [
      '• Bereitstellung des Dienstes für den Kontoinhaber: Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO).',
      '• Dokumentation ausgeführter Arbeiten, Übergabe an den Bauherrn und Erfassung der Arbeitszeit vor Ort: rechtliche Verpflichtung oder berechtigtes Interesse des Arbeitgebers (Art. 6 Abs. 1 lit. c und f DSGVO). Der Standort wird nur bei einer konkreten Handlung als Nachweis des Arbeitsortes erfasst.',
      '• Sicherheit und Missbrauchsvermeidung: berechtigtes Interesse (Art. 6 Abs. 1 lit. f DSGVO).',
      'Proov nutzt die Daten nicht für Werbung, verkauft sie nicht und trifft keine automatisierten Entscheidungen über Mitarbeiter.']],
    ['Wer außerdem Zugriff hat (Unterauftragsverarbeiter)', [
      '• Supabase Inc.: Datenbank, Anmeldung und Fotospeicher; Server in Frankfurt (EU).',
      '• Cloudflare Inc.: Auslieferung der Website und anonyme Besuchsstatistik (Cloudflare Web Analytics: keine Cookies, kein seitenübergreifendes Tracking, IP-Adressen werden nicht gespeichert).',
      '• Resend (Plus Five Five, Inc.), Versand über EU-Server (Irland): E-Mails zur Bestätigung der Adresse und zum Zurücksetzen des Passworts; nur E-Mail-Adresse und Name des Kontoinhabers.',
      '• Translated srl (MyMemory), Italien: nur Texte, die ein Mitarbeiter selbst über die Übersetzen-Schaltfläche übersetzen lässt.',
      '• OpenStreetMap Foundation: Kartendarstellung und Adresssuche; der Browser übermittelt dabei seine IP-Adresse.',
      '• Google: nur wenn ein Nutzer selbst Route oder Karte öffnet, wodurch Google Maps geöffnet wird.',
      'Bei Anbietern außerhalb der EU erfolgt die Übermittlung auf Grundlage der EU-Standardvertragsklauseln oder des EU-US Data Privacy Framework.']],
    ['Speicherdauer', [
      'Daten werden gespeichert, solange die Firma Proov nutzt. Löscht der Inhaber die Firma (Einstellungen → Daten und Datenschutz), werden Datenbankeinträge und alle Fotos sofort gelöscht; Kopien in Backups laufen mit ihrem Zyklus ab.',
      'Löscht der Arbeitgeber die personenbezogenen Daten eines Mitarbeiters, werden Name, Kontaktdaten, Foto und Profil gelöscht; die Arbeitsnachweise bleiben anonym bei den Projekten als Geschäftsunterlagen des Arbeitgebers.',
      'Als Nachweis gesendete Fotos können nicht verändert werden, damit sie glaubwürdig bleiben.']],
    ['Ihre Rechte', [
      'Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch. Der Firmeninhaber kann alle Daten (JSON) exportieren und die Firma in den Einstellungen löschen. Mitarbeiter wenden sich an ihren Arbeitgeber; wir unterstützen ihn bei der Erfüllung.',
      'Sie können sich bei einer Datenschutzaufsichtsbehörde beschweren, insbesondere in dem EU-Land Ihres Aufenthalts oder Arbeitsplatzes.']],
    ['Sicherheit', ['Alle Verbindungen sind verschlüsselt (HTTPS). Der Zugriff ist rollenbasiert: Mitarbeiter sehen nur ihre Projekte, detaillierte Profile nur die Leitung. Fotos werden privat gespeichert und über zeitlich begrenzte Links angezeigt.']],
    ['Cookies und Browserspeicher', ['Proov verwendet keine Tracking- oder Werbe-Cookies. Im Browser wird nur gespeichert, was für den Betrieb nötig ist: Anmeldung, gewählte Sprache und Fotos, die auf Empfang warten. Eine Cookie-Einwilligung ist daher nicht erforderlich.']],
    ['Kontakt', ['Bei Fragen zum Datenschutz schreiben Sie an {email}.']],
    ['Änderungen', ['Wir können diese Erklärung anpassen, wenn sich der Dienst ändert. Das Datum der letzten Änderung steht oben auf der Seite.']]
  ] },
  terms: { title: 'Nutzungsbedingungen', sections: [
    ['Dienst', ['Proov ermöglicht Firmen, Außeneinsätze zu planen, Arbeiten mit Fotos zu dokumentieren, Zeiten vor Ort zu erfassen und Berichte zu erstellen. Anbieter ist Hostio. Mit der Registrierung einer Firma akzeptieren Sie diese Bedingungen in deren Namen.']],
    ['Konto und Zugang', ['Der Kontoinhaber ist für richtige Angaben, die Geheimhaltung des Passworts und die Vergabe von Anmeldelinks verantwortlich. Mitarbeiterlinks sind persönlich; gelangt ein Link an die falsche Person, erstellen Sie in der App einen neuen.']],
    ['Pflichten der Firma', ['Die Firma ist dafür verantwortlich, eine Rechtsgrundlage für die erfassten Daten zu haben, insbesondere über Mitarbeiter, und die Mitarbeiter über die Verarbeitung zu informieren, einschließlich Fotos, Standort im Moment einer Handlung und Zeiterfassung. Proov zeigt Mitarbeitern bei der ersten Anmeldung einen kurzen Hinweis dazu.',
      'Unzulässig sind rechtswidrige Inhalte, Daten von Personen ohne Rechtsgrundlage und die Nutzung von Proov zur verdeckten Überwachung.']],
    ['Verfügbarkeit und Haftung', ['Wir bemühen uns um einen störungsfreien Betrieb, können ihn aber nicht garantieren. Proov wird derzeit in einer Einführungsphase angeboten. Für mittelbare Schäden und entgangenen Gewinn haften wir nur bei Vorsatz oder grober Fahrlässigkeit; die gesetzliche Haftung gegenüber Verbrauchern bleibt unberührt.']],
    ['Entgelte', ['Während der Einführungsphase ist die Nutzung kostenlos. Kostenpflichtige Pakete kündigen wir vorher an; die weitere Nutzung danach ist Ihre Entscheidung.']],
    ['Beendigung', ['Sie können die Firma jederzeit in den Einstellungen löschen; dabei werden alle Daten und Fotos gelöscht. Vorher können Sie die Daten exportieren.']],
    ['Auftragsverarbeitungsvertrag (Art. 28 DSGVO)', [
      'Für personenbezogene Daten von Mitarbeitern und Projekten ist die Firma Verantwortlicher und Hostio Auftragsverarbeiter. Hostio:',
      '• verarbeitet die Daten nur zur Bereitstellung von Proov und nach den Weisungen der Firma, die sich aus der Nutzung der App ergeben;',
      '• verpflichtet alle Personen mit Zugriff zur Vertraulichkeit;',
      '• trifft die in der Datenschutzerklärung beschriebenen technischen und organisatorischen Maßnahmen (verschlüsselte Verbindungen, rollenbasierter Zugriff, privater Speicher, Server in der EU);',
      '• setzt die in der Datenschutzerklärung genannten Unterauftragsverarbeiter ein und informiert die Firma über Änderungen, denen sie widersprechen kann;',
      '• unterstützt die Firma bei Betroffenenanfragen sowie bei Sicherheits- und Meldepflichten und meldet Datenschutzverletzungen unverzüglich;',
      '• löscht die Daten bei Beendigung (Löschen der Firma in den Einstellungen) und stellt auf Anfrage die zum Nachweis erforderlichen Informationen bereit.']],
    ['Anwendbares Recht', ['Es gilt das Recht des Sitzstaates des Anbieters, unbeschadet zwingender Datenschutz- und Verbraucherschutzvorschriften des Staates des Nutzers.']],
    ['Kontakt', ['{email}']]
  ] },
  imprint: { title: 'Impressum', sections: [['Anbieter', ['{entityBlock}']], ['Kontakt', ['E-Mail: {email}', 'Web: {web}']], ['Verantwortung für Inhalte', ['Inhalte, die Firmen und Mitarbeiter in Proov erfassen, gehören diesen; Hostio prüft sie nicht vor der Veröffentlichung.']]] },
  footer: { privacy: 'Datenschutz', terms: 'Nutzungsbedingungen', imprint: 'Impressum' }
}
};
