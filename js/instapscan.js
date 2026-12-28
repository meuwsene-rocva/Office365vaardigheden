(function (global) {
  'use strict';

  const STORAGE_KEY = 'instapscan_v1';

  const KEUZEDELEN = Object.freeze({
    basis: Object.freeze({
      id: 'kd-basis',
      title: 'Keuzedeel Digitale Vaardigheden Basis',
      mboRaadRange: 'MBO Raad Niveau A → B (DigComp 3.0 · 17 actieve competenties)',
      targetLevels: Object.freeze([1, 2]),
      coreSlugs: Object.freeze([
        'onedrive-sharepoint',
        'outlook',
        'word',
        'teams',
        'excel',
        'powerpoint',
        'onenote-forms-planner',
        'veilig-ai',
      ]),
    }),
    gevorderd: Object.freeze({
      id: 'kd-gevorderd',
      title: 'Keuzedeel Digitale Vaardigheden Gevorderd',
      mboRaadRange: 'MBO Raad Niveau B → C (MOS Associate/Expert & Copilot AI)',
      targetLevels: Object.freeze([3, 4]),
      coreSlugs: Object.freeze([
        'word',
        'excel',
        'powerpoint',
        'outlook',
        'onedrive-sharepoint',
        'teams',
        'onenote-forms-planner',
        'veilig-ai',
      ]),
    }),
  });

  const SCAN_TASKS = Object.freeze([
    Object.freeze({
      id: 'scan-word',
      slug: 'word',
      engine: 'word',
      appLabel: 'Microsoft Word',
      estimatedMinutes: 2,
      digCompRef: '3.1 (Niveau A–C)',
      mosRef: 'MO-110 / MO-111',
      title: '1. Documentstructuur & toegankelijk opleveren',
      scenario: 'Je levert een BPV-stageverslag van 12 pagina’s met afbeeldingen op aan je praktijkopleider en de examencommissie.',
      artifactLabel: 'Conceptdocument: BPV_Stageverslag_concept.docx',
      artifactLines: Object.freeze([
        'Hoofdstuk 1: Inleiding leerbedrijf  [nu handmatig 18pt vet, stijl: Standaard]',
        'Figuur 1: Foto van werkplek          [alt-tekst: leeg]',
        'Exportformaat naar stagebedrijf      [nog te kiezen]',
      ]),
      step1: Object.freeze({
        kind: 'action-choice',
        prompt: 'Basisstap (Niveau 2): Hoe maak je de koppen op zodat Word automatisch een inhoudsopgave kan opbouwen?',
        options: Object.freeze([
          Object.freeze({ id: 'manual', label: 'Elke kop los selecteren en handmatig vergroten naar 18pt vet' }),
          Object.freeze({ id: 'styles', label: 'Vaste ingebouwde stijlen Kop 1 / Kop 2 toepassen via Start → Stijlen' }),
          Object.freeze({ id: 'caps', label: 'Alle koppen in HOOFDLETTERS typen met twee lege regels ertussen' }),
        ]),
        expected: 'styles',
        whyOk: 'Met ingebouwde Kop 1/Kop 2-stijlen kan Word direct een automatische inhoudsopgave en navigatiestructuur bouwen.',
        whyFail: 'Handmatige opmaak of hoofdletters herkent Word niet als kopstructuur voor een automatische inhoudsopgave.',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Welke eindcontrole voer je uit vóór verzending naar een externe opdrachtgever?',
        options: Object.freeze([
          Object.freeze({ id: 'docx-raw', label: 'Direct als .docx mailen inclusief interne opmerkingen en wijzigingen' }),
          Object.freeze({ id: 'inspect-pdf', label: 'Alt-tekst invullen, Documentcontrole (PII/revisies) uitvoeren en opslaan als PDF' }),
          Object.freeze({ id: 'screenshot', label: 'Screenshots van elke pagina in een e-mail plakken' }),
        ]),
        expected: 'inspect-pdf',
        whyOk: 'Alt-tekst + Documentcontrole + PDF-export borgen toegankelijkheid (WCAG) én voorkomen dat verborgen opmerkingen meegaan.',
        whyFail: 'Zonder Documentcontrole en PDF-export kunnen interne opmerkingen of persoonsgegevens ongezien uitlekken.',
      }),
    }),
    Object.freeze({
      id: 'scan-excel',
      slug: 'excel',
      engine: 'excel',
      appLabel: 'Microsoft Excel',
      estimatedMinutes: 2,
      digCompRef: '1.2 / 5.2 (Niveau A–C)',
      mosRef: 'MO-210 / MO-211',
      title: '2. Dynamische formule & celvergrendeling ($)',
      scenario: 'In het weekoverzicht van de kantine staan de dagomzetten in B2:B4 (120, 150 en 180) en het vaste btw-tarief (21%) in cel E1.',
      artifactLabel: 'Werkblad: Weekomzet_Kantine.xlsx',
      artifactLines: Object.freeze([
        'A2: Maandag | B2: 120   |   E1: 21% (vast btw-tarief)',
        'A3: Dinsdag | B3: 150   |   B5: [typ hier de totaalformule]',
        'A4: Woensdag | B4: 180  |   C2: [btw-formule om door te trekken naar C4]',
      ]),
      step1: Object.freeze({
        kind: 'formula-input',
        prompt: 'Basisstap (Niveau 2): Typ de exacte Excel-formule voor cel B5 om B2 t/m B4 op te tellen (NL of EN, bijv. =SOM(...) of =SUM(...)):',
        placeholder: 'Bijv. =SOM(B2:B4)',
        expectedType: 'sum-b2-b4',
        whyOk: 'Uitstekend! Met =SOM(B2:B4) (of =SUM(B2:B4)) werkt het totaal automatisch bij zodra een dagomzet verandert.',
        whyFail: 'Gebruik een echte Excel-formule die met = begint en het bereik B2:B4 optelt, zoals =SOM(B2:B4) of =SUM(B2:B4) (geen los getal 450).',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Welke formule in C2 kun je veilig doortrekken naar C3 en C4 zonder dat verwijzing E1 verschuift?',
        options: Object.freeze([
          Object.freeze({ id: 'rel', label: '=B2*E1' }),
          Object.freeze({ id: 'abs', label: '=B2*$E$1' }),
          Object.freeze({ id: 'hard', label: '=120*0,21' }),
        ]),
        expected: 'abs',
        whyOk: 'De absolute celverwijzing $E$1 (sneltoets F4) houdt het btw-tarief vast tijdens het doorvoeren naar C3 en C4.',
        whyFail: 'Zonder $-tekens verschuift E1 bij het doortrekken naar lege cellen E2 en E3, wat 0 of rekenfouten veroorzaakt.',
      }),
    }),
    Object.freeze({
      id: 'scan-powerpoint',
      slug: 'powerpoint',
      engine: 'powerpoint',
      appLabel: 'Microsoft PowerPoint',
      estimatedMinutes: 2,
      digCompRef: '3.1 / 3.2 (Niveau A–C)',
      mosRef: 'MO-310',
      title: '3. Huisstijl via Diamodel & toegankelijke dia’s',
      scenario: 'Je presenteert een BPV-verbetervoorstel van 10 dia’s aan de vestigingsmanager en collega’s.',
      artifactLabel: 'Presentatie: BPV_Verbetervoorstel.pptx (10 dia’s)',
      artifactLines: Object.freeze([
        'Wens opdrachtgever: School-/bedrijfslogo en dianummers op alle 10 dia’s',
        'Dia 4 bevat 180 woorden lopende tekst en een grafiek zonder alt-tekst',
      ]),
      step1: Object.freeze({
        kind: 'action-choice',
        prompt: 'Basisstap (Niveau 2): Hoe maak je dia 4 direct leesbaar en professioneel voor het publiek?',
        options: Object.freeze([
          Object.freeze({ id: 'shrink', label: 'Lettertype verkleinen naar 10pt zodat alle 180 woorden passen' }),
          Object.freeze({ id: 'bullets-notes', label: 'Inkorten tot 3–5 korte kernpunten op de dia en de toelichting in Sprekersnotities zetten' }),
          Object.freeze({ id: 'rainbow', label: 'Elke zin een andere felle achtergrondkleur geven' }),
        ]),
        expected: 'bullets-notes',
        whyOk: 'Korte kernpunten op de dia en uitleg in Sprekersnotities houden het publiek bij jouw verhaal.',
        whyFail: 'Volle lappen tekst in klein lettertype zijn onleesbaar achter in de zaal en leiden af van je presentatie.',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Waar plaats je het logo en de vaste voettekst zodat elke huidige én nieuwe dia automatisch klopt?',
        options: Object.freeze([
          Object.freeze({ id: 'copy10', label: 'Handmatig kopiëren en plakken op alle 10 losse dia’s' }),
          Object.freeze({ id: 'master', label: 'In Beeld → Diamodel (Slide Master) + alt-tekst bij elke afbeelding controleren' }),
          Object.freeze({ id: 'hide', label: 'Alle andere dia’s verbergen tijdens het presenteren' }),
        ]),
        expected: 'master',
        whyOk: 'Via het Diamodel wijzig je logo, lettertype en voettekst centraal voor de hele presentatie zonder verspringingen.',
        whyFail: 'Handmatig plakken op losse dia’s kost onnodig tijd en zorgt voor scheve marges op nieuwe dia’s.',
      }),
    }),
    Object.freeze({
      id: 'scan-outlook',
      slug: 'outlook',
      engine: 'outlook',
      appLabel: 'Microsoft Outlook',
      estimatedMinutes: 2,
      digCompRef: '2.1 / 4.2 (Niveau A–C)',
      mosRef: 'MO-400',
      title: '4. AVG-veilig mailen (BCC) & phishing herkennen',
      scenario: 'Je verstuurt een uitnodiging aan 45 externe stagebegeleiders én ontvangt een spoedmail over een geblokkeerd account.',
      artifactLabel: 'Inkomend bericht #2: "URGENT: Wachtwoord verloopt binnen 1 uur!"',
      artifactLines: Object.freeze([
        'Van: Microsoft Beveiliging <support@m1crosoft-reset-check.ru>',
        'Return-Path: bounce@fake-portal-login.ru | Bijlage: Herstel_formulier.exe',
        'Uitgaande mailing: 45 externe e-mailadressen van verschillende leerbedrijven',
      ]),
      step1: Object.freeze({
        kind: 'action-choice',
        prompt: 'Basisstap (Niveau 2): In welk adresveld zet je de 45 externe e-mailadressen zodat ontvangers elkaars adres niet zien?',
        options: Object.freeze([
          Object.freeze({ id: 'to', label: 'In het veld Aan (To)' }),
          Object.freeze({ id: 'cc', label: 'In het veld CC' }),
          Object.freeze({ id: 'bcc', label: 'In het veld BCC (en je eigen werkadres in Aan)' }),
        ]),
        expected: 'bcc',
        whyOk: 'Met BCC bescherm je e-mailadressen van externen en voorkom je een AVG-datalek.',
        whyFail: 'Adressen in Aan of CC zijn zichtbaar voor alle 45 ontvangers — dat geldt onder de AVG als een datalek.',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Wat doe je met de spoedmail met vreemd Return-Path en .exe-bijlage?',
        options: Object.freeze([
          Object.freeze({ id: 'open-check', label: 'Even op de bijlage klikken om te checken of het echt van ICT is' }),
          Object.freeze({ id: 'reply-ask', label: 'Beantwoorden met de vraag of het bericht echt is' }),
          Object.freeze({ id: 'report', label: 'Niet klikken/openen, headers herkennen als phishing en direct melden via Phishing melden / ICT-servicedesk' }),
        ]),
        expected: 'report',
        whyOk: 'Een gespooft Return-Path, tijdsdruk en .exe-bijlage zijn klassieke phishingsignalen: direct melden zonder openen.',
        whyFail: 'Een .exe-bijlage openen of antwoorden op een phishingmail brengt het bedrijfsnetwerk direct in gevaar.',
      }),
    }),
    Object.freeze({
      id: 'scan-onedrive',
      slug: 'onedrive-sharepoint',
      engine: 'onedrive',
      appLabel: 'OneDrive & SharePoint',
      estimatedMinutes: 2,
      digCompRef: '1.3 / 4.2 (Niveau A–C)',
      mosRef: 'MS Learn OneDrive / SharePoint',
      title: '5. Bestandsnaamgeving, deelrechten & versiebeheer',
      scenario: 'Je moet een klantenlijst met telefoonnummers ordenen en delen met één collega voor alleen-lezen controle.',
      artifactLabel: 'Bestand: "klanten lijst oud DEF 2 FINAL.xlsx"',
      artifactLines: Object.freeze([
        'Huidige deellink: Iedereen met de koppeling kan bewerken (geen vervaldatum)',
        'Doel: Strakke bestandsnaam met jaartal + veilige deelrechten',
      ]),
      step1: Object.freeze({
        kind: 'filename-input',
        prompt: 'Basisstap (Niveau 2): Typ een nette, zakelijke bestandsnaam zonder spaties en zonder "oud", inclusief "2026" (bijv. Klantenlijst_2026.xlsx):',
        placeholder: 'Bijv. Klantenlijst_2026.xlsx',
        expectedType: 'clean-filename-2026',
        whyOk: 'Top! Een eenduidige bestandsnaam zonder spaties of "oud" voorkomt verwarring en kapotte weblinks.',
        whyFail: 'Zorg dat de bestandsnaam geen spaties bevat, het woord "oud" weglaat en "2026" bevat (bijv. Klantenlijst_2026.xlsx).',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Welke deelinstelling kies je voor deze lijst met persoonsgegevens?',
        options: Object.freeze([
          Object.freeze({ id: 'anyone', label: 'Iedereen met de koppeling kan bewerken (snelst voor de collega)' }),
          Object.freeze({ id: 'specific-view', label: 'Specifieke personen / Alleen organisatie + Alleen weergeven + vervaldatum instellen' }),
          Object.freeze({ id: 'usb', label: 'Op een onbeveiligde privé-USB-stick zetten' }),
        ]),
        expected: 'specific-view',
        whyOk: 'Minimale rechten (Alleen weergeven), beperkte doelgroep en vervaldatum voldoen aan de AVG-werkpleknorm.',
        whyFail: 'Een openbare "Iedereen"-link op een klantenlijst met persoonsgegevens is een ernstig AVG-risico.',
      }),
    }),
    Object.freeze({
      id: 'scan-teams',
      slug: 'teams',
      engine: 'teams',
      appLabel: 'Microsoft Teams',
      estimatedMinutes: 2,
      digCompRef: '2.2 / 2.4 (Niveau A–C)',
      mosRef: 'MS Learn Teams Education',
      title: '6. Kanaalcommunicatie & veilig schermdelen',
      scenario: 'Tijdens een online voortgangsoverleg met een externe klant wil je één PowerPoint-presentatie laten zien terwijl je e-mail en WhatsApp openstaan.',
      artifactLabel: 'Team: Project Westpoort | Kanalen: #Algemeen, #Klantcase (Privé)',
      artifactLines: Object.freeze([
        'Openstaande vensters op laptop: PowerPoint, Outlook-inbox met klachten, Personeelsrooster',
        'Actie in kanaal: Collega Samira attenderen op een spoedvraag in een lopend gesprek',
      ]),
      step1: Object.freeze({
        kind: 'action-choice',
        prompt: 'Basisstap (Niveau 2): Hoe reageer je netjes op een lopend bericht zodat Samira direct een melding krijgt?',
        options: Object.freeze([
          Object.freeze({ id: 'new-post', label: 'Een compleet nieuw los bericht starten onderaan het kanaal zonder naam' }),
          Object.freeze({ id: 'reply-mention', label: 'Op "Beantwoorden" in dezelfde thread klikken en @Samira gebruiken' }),
          Object.freeze({ id: 'all-channels', label: 'Het bericht voor de zekerheid in alle vijf de kanalen plakken' }),
        ]),
        expected: 'reply-mention',
        whyOk: 'Reageren in dezelfde thread met @vermelding houdt het kanaal overzichtelijk en attendeert precies de juiste persoon.',
        whyFail: 'Losse nieuwe berichten breken de gespreksdraad op waardoor afspraken lastig terug te vinden zijn.',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Welke deeloptie kies je in de Teams-vergadering om alleen de PowerPoint te tonen zonder e-mailnotificaties te lekken?',
        options: Object.freeze([
          Object.freeze({ id: 'screen', label: 'Volledig bureaublad / Scherm delen' }),
          Object.freeze({ id: 'window', label: 'Alleen het specifieke app-venster (PowerPoint) delen + meldingen dempen' }),
          Object.freeze({ id: 'record-silent', label: 'Zonder overleg de vergadering opnemen' }),
        ]),
        expected: 'window',
        whyOk: 'Venster delen voorkomt dat een klant per ongeluk vertrouwelijke e-mails of pop-ups op jouw scherm meeleest.',
        whyFail: 'Bij volledig scherm delen ziet de klant direct inkomende e-mails en andere openstaande tabbladen.',
      }),
    }),
    Object.freeze({
      id: 'scan-productivity',
      slug: 'onenote-forms-planner',
      engine: 'productivity',
      appLabel: 'OneNote, Forms & Planner',
      estimatedMinutes: 2,
      digCompRef: '2.4 / 5.2 (Niveau A–C)',
      mosRef: 'MS Learn Productivity Suite',
      title: '7. Werkoverleg omzetten in acties & formulieren',
      scenario: 'Na een teamoverleg wil je notulen doorzoekbaar vastleggen, medewerkerfeedback verzamelen en actiepunten met deadline verdelen.',
      artifactLabel: 'Projectketen: OneNote → Microsoft Forms → Microsoft Planner',
      artifactLines: Object.freeze([
        'OneNote: 6 losse actiepunten uit het maandoverleg',
        'Forms: Evaluatieformulier voor interne medewerkers (verplichte velden)',
        'Planner: Taak "Handleiding afronden" heeft nog geen eigenaar of deadline',
      ]),
      step1: Object.freeze({
        kind: 'action-choice',
        prompt: 'Basisstap (Niveau 2): Hoe zorg je dat een taak in Planner aantoonbaar wordt opgepakt en op tijd klaar is?',
        options: Object.freeze([
          Object.freeze({ id: 'title-only', label: 'Alleen een korte titel in "Te doen" zetten en hopen dat iemand het ziet' }),
          Object.freeze({ id: 'assign-due', label: 'Een duidelijke eigenaar (Toewijzen), einddatum en controlelijst toevoegen' }),
          Object.freeze({ id: 'delete', label: 'De taak alvast in "Afgerond" zetten voor een opgeruimd bord' }),
        ]),
        expected: 'assign-due',
        whyOk: 'Met eigenaar, deadline en controlelijst weet iedereen precies wie waarvoor verantwoordelijk is.',
        whyFail: 'Taken zonder eigenaar of einddatum blijven ongemerkt liggen op het teambord.',
      }),
      step2: Object.freeze({
        kind: 'action-choice',
        prompt: 'Verdieping (Niveau 3–4): Hoe voorkom je dat een intern Microsoft Forms-formulier onvolledig wordt ingevuld of buiten het bedrijf belandt?',
        options: Object.freeze([
          Object.freeze({ id: 'anyone-opt', label: 'Openbaar zetten voor iedereen en alle vragen optioneel laten' }),
          Object.freeze({ id: 'org-val', label: 'Toegang beperken tot "Alleen mensen in mijn organisatie", vragen op Vereist + validatie/vertakking instellen' }),
          Object.freeze({ id: 'word-mail', label: 'Liever 50 losse Word-formulieren rondmailen' }),
        ]),
        expected: 'org-val',
        whyOk: 'Organisatiebeperking + verplichte velden/validatie leveren direct schone, betrouwbare responscijfers op.',
        whyFail: 'Zonder organisatiebeperking en verplichte velden krijg je onvolledige antwoorden of externe invullers.',
      }),
    }),
    Object.freeze({
      id: 'scan-security-ai',
      slug: 'veilig-ai',
      engine: 'security-ai',
      appLabel: 'Veilig Werken & Copilot AI',
      estimatedMinutes: 2,
      digCompRef: '4.1 / 4.2 / 5.4 (Niveau A–C)',
      mosRef: 'MS Learn Security & Copilot',
      title: '8. MFA-aanval afweren & AVG-veilige Copilot-prompt',
      scenario: 'Je krijgt om 22:15 uur ongevraagd een MFA-goedkeuringsmelding op je telefoon én wilt Copilot vragen een klachtbrief samen te vatten.',
      artifactLabel: 'Fragment voor Copilot-prompt:',
      artifactLines: Object.freeze([
        'Origineel: "Klant Jan de Vries (BSN 123456789, 06-11223344) klaagt over een late bezorging."',
        'Telefoon om 22:15 uur: "Aanmelding goedkeuren vanaf onbekende locatie?"',
      ]),
      step1: Object.freeze({
        kind: 'action-choice',
        prompt: 'Basisstap (Niveau 2): Wat doe je met de ongevraagde MFA-melding om 22:15 uur terwijl je niet zelf inlogt?',
        options: Object.freeze([
          Object.freeze({ id: 'approve', label: 'Op Goedkeuren tikken zodat de melding ophoudt' }),
          Object.freeze({ id: 'deny-report', label: 'Direct Weigeren (MFA-bombing herkennen), wachtwoord wijzigen en melden bij ICT' }),
          Object.freeze({ id: 'ignore-phone', label: 'Je wachtwoord aan een collega appen' }),
        ]),
        expected: 'deny-report',
        whyOk: 'Een ongevraagde MFA-melding betekent dat iemand je wachtwoord al heeft: altijd weigeren en melden!',
        whyFail: 'Goedkeuren geeft een aanvaller direct volledige toegang tot je Microsoft 365-account.',
      }),
      step2: Object.freeze({
        kind: 'pii-scrub',
        prompt: 'Verdieping (Niveau 3–4): Klik aan welke gegevens je MOET weghalen (anonimiseren) voordat je de tekst in Copilot plakt:',
        tokens: Object.freeze([
          Object.freeze({ id: 'naam', label: 'Jan de Vries (klantnaam)', isPii: true }),
          Object.freeze({ id: 'bsn', label: 'BSN 123456789', isPii: true }),
          Object.freeze({ id: 'tel', label: '06-11223344 (telefoon)', isPii: true }),
          Object.freeze({ id: 'onderwerp', label: 'late bezorging (onderwerp)', isPii: false }),
        ]),
        whyOk: 'Perfect! Naam, BSN en telefoonnummer zijn persoonsgegevens (AVG); alleen het geanonimiseerde onderwerp mag naar AI.',
        whyFail: 'Selecteer precies alle 3 persoonsgegevens (naam, BSN en telefoonnummer) en laat het algemene onderwerp ("late bezorging") staan.',
      }),
    }),
  ]);

  function safeString(val) {
    if (typeof val === 'string') {
      return val;
    }
    if (val === null || val === undefined || typeof val === 'symbol') {
      return '';
    }
    try {
      return String(val);
    } catch (_err) {
      return '';
    }
  }

  function getTaskById(taskId) {
    const clean = safeString(taskId).trim();
    for (let i = 0; i < SCAN_TASKS.length; i += 1) {
      if (SCAN_TASKS[i].id === clean) {
        return SCAN_TASKS[i];
      }
    }
    return null;
  }

  function evaluateExcelSumFormula(rawInput) {
    const clean = safeString(rawInput).trim().replace(/\s+/g, '').toUpperCase();
    if (!clean.startsWith('=')) {
      return false;
    }
    // Accept =SOM(B2:B4), =SUM(B2:B4), or explicit =SOM(B2;B3;B4) / =SUM(B2,B3,B4)
    return /^=(?:SOM|SUM)\((?:\$?B\$?2:\$?B\$?4|\$?B\$?2[;,]\$?B\$?3[;,]\$?B\$?4)\)$/.test(clean);
  }

  function evaluateCleanFilename(rawInput) {
    const clean = safeString(rawInput).trim();
    if (clean.length < 6) {
      return false;
    }
    if (/\s/.test(clean)) {
      return false;
    }
    const lower = clean.toLowerCase();
    if (lower.indexOf('oud') !== -1) {
      return false;
    }
    if (lower.indexOf('2026') === -1) {
      return false;
    }
    return /^[a-z0-9._-]+$/i.test(clean);
  }

  function evaluatePiiScrub(selectedIds, tokens) {
    const picked = new Set(Array.isArray(selectedIds) ? selectedIds.map(safeString) : []);
    const list = Array.isArray(tokens) ? tokens : [];
    if (list.length === 0) {
      return false;
    }
    return list.every(function (tok) {
      return tok.isPii ? picked.has(tok.id) : !picked.has(tok.id);
    });
  }

  function evaluateStep(stepSpec, value) {
    if (!stepSpec || typeof stepSpec !== 'object') {
      return false;
    }
    if (stepSpec.kind === 'formula-input') {
      return evaluateExcelSumFormula(value);
    }
    if (stepSpec.kind === 'filename-input') {
      return evaluateCleanFilename(value);
    }
    if (stepSpec.kind === 'pii-scrub') {
      return evaluatePiiScrub(value, stepSpec.tokens);
    }
    return safeString(value).trim() === stepSpec.expected;
  }

  function evaluateScanTask(taskId, submission) {
    const task = getTaskById(taskId);
    if (!task) {
      return null;
    }
    const sub = submission && typeof submission === 'object' ? submission : {};
    const step1Ok = evaluateStep(task.step1, sub.step1);
    const step2Ok = evaluateStep(task.step2, sub.step2);
    const score = (step1Ok ? 1 : 0) + (step2Ok ? 1 : 0);

    return {
      taskId: task.id,
      slug: task.slug,
      appLabel: task.appLabel,
      step1Ok,
      step2Ok,
      score,
      maxScore: 2,
      feedback1: step1Ok ? task.step1.whyOk : task.step1.whyFail,
      feedback2: step2Ok ? task.step2.whyOk : task.step2.whyFail,
    };
  }

  function computeScanReport(answersMap, curriculumOverride) {
    const answers = answersMap && typeof answersMap === 'object' ? answersMap : {};
    const curr = curriculumOverride || (global.O365 && global.O365.CURRICULUM) || null;
    const evaluations = [];
    let totalScore = 0;
    let completedCount = 0;
    let basisCorrect = 0;
    let advancedCorrect = 0;

    for (let i = 0; i < SCAN_TASKS.length; i += 1) {
      const task = SCAN_TASKS[i];
      const sub = Object.prototype.hasOwnProperty.call(answers, task.id) ? answers[task.id] : null;
      const isAnswered = Boolean(
        sub &&
        (
          (typeof sub.step1 === 'string' && sub.step1.trim().length > 0) ||
          (Array.isArray(sub.step1) && sub.step1.length > 0) ||
          (typeof sub.step2 === 'string' && sub.step2.trim().length > 0) ||
          (Array.isArray(sub.step2) && sub.step2.length > 0)
        )
      );
      if (isAnswered) {
        completedCount += 1;
      }
      const ev = evaluateScanTask(task.id, sub);
      totalScore += ev.score;
      if (ev.step1Ok) {
        basisCorrect += 1;
      }
      if (ev.step2Ok) {
        advancedCorrect += 1;
      }
      evaluations.push({ task, ev, isAnswered });
    }

    const maxScore = SCAN_TASKS.length * 2;
    const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;

    let overallLevel = 2;
    if (totalScore <= 4) {
      overallLevel = 1;
    } else if (totalScore <= 9) {
      overallLevel = 2;
    } else if (totalScore <= 13) {
      overallLevel = 3;
    } else {
      overallLevel = 4;
    }

    const levelLabels = {
      1: 'MBO Niveau 1 — Entree Basiscursus (5 weken)',
      2: 'MBO Niveau 2 — Basisberoeps (MBO Raad A → B)',
      3: 'MBO Niveau 3 — Vakopleiding (MOS Associate · Niveau B)',
      4: 'MBO Niveau 4 — Middenkader (MOS Expert & AI-Governance · Niveau B → C)',
    };

    const overallSummaries = {
      1: 'Start stevig met de 5-weekse Basiscursus op Niveau 1 zodat je eerst de kernhandelingen in OneDrive, Outlook, Word, Teams, Excel en PowerPoint onder de knie krijgt.',
      2: 'Je herkent al delen van Microsoft 365. Start op Niveau 2 om alle basisvaardigheden foutloos volgens de werkpleknorm (≥ 80%) op te bouwen.',
      3: 'Sterke basis! Je kunt bij de meeste onderdelen direct starten op Niveau 3 (MOS Associate) en bij jouw aandachtspunten gericht bijscholen.',
      4: 'Uitstekende instapscore! Je kunt versnellen naar Niveau 4 (MOS Expert, governance & Copilot-audit) en eventueel direct in Zelfstandige modus oefenen.',
    };

    const perApp = evaluations.map(function (entry) {
      const task = entry.task;
      const ev = entry.ev;
      let recLevel = 2;
      let statusLabel = 'Start op Niveau 2';
      if (overallLevel === 1 && ev.score === 0) {
        recLevel = 1;
        statusLabel = 'Start bij Basiscursus (N1)';
      } else if (ev.score === 0) {
        recLevel = 2;
        statusLabel = 'Start op Niveau 2 (Week 1)';
      } else if (ev.score === 1) {
        recLevel = ev.step1Ok ? 3 : 2;
        statusLabel = ev.step1Ok ? 'Basis op orde → Start op Niveau 3' : 'Versterk basis op Niveau 2';
      } else {
        recLevel = overallLevel >= 4 ? 4 : 3;
        statusLabel = overallLevel >= 4 ? 'Versnel naar Niveau 4 (Expert)' : 'Versnel naar Niveau 3';
      }

      const recLessonId = recLevel === 1
        ? (
            task.slug === 'onedrive-sharepoint' ? 'n1-basis-w1'
              : task.slug === 'outlook' ? 'n1-basis-w2'
                : task.slug === 'word' ? 'n1-basis-w3'
                  : task.slug === 'teams' ? 'n1-basis-w4'
                    : 'n1-basis-w5'
          )
        : 'n' + recLevel + '-' + task.slug + '-w1';

      let recTitle = task.appLabel + ' — Week 1';
      if (curr && typeof curr.getLesson === 'function') {
        const found = curr.getLesson(recLessonId);
        if (found && found.title) {
          recTitle = found.title;
        }
      }

      return {
        taskId: task.id,
        slug: task.slug,
        appLabel: task.appLabel,
        digCompRef: task.digCompRef,
        mosRef: task.mosRef,
        score: ev.score,
        maxScore: 2,
        step1Ok: ev.step1Ok,
        step2Ok: ev.step2Ok,
        recommendedLevel: recLevel,
        recommendedLessonId: recLessonId,
        recommendedTitle: recTitle,
        statusLabel,
        actionLabel: 'Start N' + recLevel + ' · Week 1 →',
        feedback1: ev.feedback1,
        feedback2: ev.feedback2,
      };
    });

    const basisPct = Math.round((basisCorrect / SCAN_TASKS.length) * 100);
    const gevorderdPct = Math.round((totalScore / maxScore) * 100);
    const basisNeedModules = perApp
      .filter(function (a) { return a.score < 2 && a.recommendedLevel <= 2; })
      .map(function (a) { return a.appLabel; });
    const gevorderdModules = perApp
      .filter(function (a) { return a.recommendedLevel >= 3; })
      .map(function (a) { return a.appLabel; });

    const keuzedelen = {
      basis: {
        id: KEUZEDELEN.basis.id,
        title: KEUZEDELEN.basis.title,
        mboRaadRange: KEUZEDELEN.basis.mboRaadRange,
        readinessPct: basisPct,
        status: basisPct >= 80 ? 'Basis grotendeels aangetoond — klaar voor verdieping' : 'Passend starttraject (Niveau 1–2)',
        advice: basisNeedModules.length > 0
          ? 'Focus voor dit keuzedeel eerst op: ' + basisNeedModules.join(', ') + '.'
          : 'Alle 8 basiskernen zijn sterk gescoord; je kunt via Week 5 Praktijkproeven of Niveau 3 versnellen.',
        recommendedModules: basisNeedModules,
      },
      gevorderd: {
        id: KEUZEDELEN.gevorderd.id,
        title: KEUZEDELEN.gevorderd.title,
        mboRaadRange: KEUZEDELEN.gevorderd.mboRaadRange,
        readinessPct: gevorderdPct,
        status: gevorderdPct >= 75
          ? 'Sterk passend — direct starten op Niveau 3/4'
          : gevorderdPct >= 50
            ? 'Gedeeltelijk instapklaar — combineer N2-opfris met N3'
            : 'Eerst basistraject (Niveau 1–2) afronden aanbevolen',
        advice: gevorderdModules.length > 0
          ? 'Direct instap- of versnellingskansen (Niveau 3–4) bij: ' + gevorderdModules.join(', ') + '.'
          : 'Rond eerst de basismodules op Niveau 2 af met ≥ 80% voordat je naar Digitale Vaardigheden Gevorderd doorstroomt.',
        recommendedModules: gevorderdModules,
      },
    };

    const slbLines = [
      'Instapscan Microsoft 365 (Office 365) — ROC van Amsterdam | MBO College Westpoort',
      'Score: ' + totalScore + '/' + maxScore + ' (' + percentage + '%) · Advies: ' + levelLabels[overallLevel],
      'Keuzedeel Digitale Vaardigheden Basis: ' + basisPct + '% (' + keuzedelen.basis.status + ')',
      'Keuzedeel Digitale Vaardigheden Gevorderd: ' + gevorderdPct + '% (' + keuzedelen.gevorderd.status + ')',
      'Advies per onderdeel: ' + perApp.map(function (a) { return a.appLabel + ' → N' + a.recommendedLevel; }).join(' | '),
    ];

    return {
      totalScore,
      maxScore,
      percentage,
      completedCount,
      totalTasks: SCAN_TASKS.length,
      basisCorrect,
      advancedCorrect,
      overallLevel,
      overallLabel: levelLabels[overallLevel],
      overallSummary: overallSummaries[overallLevel],
      perApp,
      keuzedelen,
      slbSummaryText: slbLines.join('\n'),
    };
  }

  function loadScanState(storage) {
    const store = storage || (global.O365 && global.O365.SafeStorage) || null;
    if (!store || typeof store.get !== 'function') {
      return null;
    }
    try {
      const raw = store.get(STORAGE_KEY, null);
      if (raw && typeof raw === 'object' && raw.answers && typeof raw.answers === 'object') {
        return raw;
      }
      return null;
    } catch (_err) {
      return null;
    }
  }

  function saveScanState(storage, payload) {
    const store = storage || (global.O365 && global.O365.SafeStorage) || null;
    if (!store || typeof store.set !== 'function' || !payload || typeof payload !== 'object') {
      return false;
    }
    try {
      return Boolean(store.set(STORAGE_KEY, payload));
    } catch (_err) {
      return false;
    }
  }

  function clearScanState(storage) {
    const store = storage || (global.O365 && global.O365.SafeStorage) || null;
    if (!store || typeof store.remove !== 'function') {
      return false;
    }
    try {
      return Boolean(store.remove(STORAGE_KEY));
    } catch (_err) {
      return false;
    }
  }

  const Instapscan = Object.freeze({
    STORAGE_KEY,
    KEUZEDELEN,
    SCAN_TASKS,
    getTaskById,
    evaluateExcelSumFormula,
    evaluateCleanFilename,
    evaluatePiiScrub,
    evaluateScanTask,
    computeScanReport,
    loadScanState,
    saveScanState,
    clearScanState,
  });

  global.O365 = global.O365 || {};
  global.O365.Instapscan = Instapscan;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Instapscan;
  }
})(typeof window !== 'undefined' ? window : globalThis);
