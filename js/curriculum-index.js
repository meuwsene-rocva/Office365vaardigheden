(function () {
  'use strict';

  const CANONICAL_SLUGS = [
    'word',
    'excel',
    'powerpoint',
    'outlook',
    'onedrive-sharepoint',
    'teams',
    'onenote-forms-planner',
    'veilig-ai',
  ];

  const ENGINE_ASSETS = Object.assign(Object.create(null), {
    word: {
      name: 'word',
      displayName: 'Microsoft Word',
      accentColor: '#185ABD',
      scripts: ['js/engines/engine-word.js'],
      styles: ['css/engines-office.css'],
    },
    excel: {
      name: 'excel',
      displayName: 'Microsoft Excel',
      accentColor: '#107C41',
      scripts: ['js/engines/excel-formula.js', 'js/engines/engine-excel.js'],
      styles: ['css/engines-office.css'],
    },
    powerpoint: {
      name: 'powerpoint',
      displayName: 'Microsoft PowerPoint',
      accentColor: '#C43E1C',
      scripts: ['js/engines/engine-powerpoint.js'],
      styles: ['css/engines-office.css'],
    },
    outlook: {
      name: 'outlook',
      displayName: 'Microsoft Outlook',
      accentColor: '#0078D4',
      scripts: ['js/engines/engine-outlook.js'],
      styles: ['css/engines-office.css'],
    },
    onedrive: {
      name: 'onedrive',
      displayName: 'OneDrive & SharePoint',
      accentColor: '#038387',
      scripts: ['js/engines/engine-onedrive.js'],
      styles: ['css/engines-collab.css'],
    },
    teams: {
      name: 'teams',
      displayName: 'Microsoft Teams',
      accentColor: '#5B5FC7',
      scripts: ['js/engines/engine-teams.js'],
      styles: ['css/engines-collab.css'],
    },
    productivity: {
      name: 'productivity',
      displayName: 'OneNote, Forms & Planner',
      accentColor: '#7719AA',
      scripts: ['js/engines/engine-productivity.js'],
      styles: ['css/engines-collab.css'],
    },
    'security-ai': {
      name: 'security-ai',
      displayName: 'Veilig Werken, AVG & Copilot (AI)',
      accentColor: '#6B21A8',
      scripts: ['js/engines/engine-security-ai.js'],
      styles: ['css/engines-collab.css'],
    },
  });

  const LEVELS = [
    {
      level: 1,
      levelSlug: 'niveau-1',
      title: 'MBO Niveau 1 — Entree (5-weken Basiscursus)',
      shortLabel: 'Niveau 1',
      qualificationLabel: 'Entreeopleiding',
      mboRaadNiveau: 'Niveau A (instap)',
      digCompRange: 'DigComp 1–2',
      mosTrack: 'Microsoft Digital Literacy & Microsoft 365 (Office 365) Basis',
      description:
        'Compacte basiscursus van 5 weken (5 × 90 minuten) voor beginnende gebruikers. Studenten oefenen stap voor stap met OneDrive, Outlook, Word, Teams, Excel en PowerPoint in herkenbare stage- en werkpleksituaties.',
      moduleCount: 1,
      lessonCount: 5,
      weeksPerModule: 5,
      minutesPerLesson: 90,
      totalMinutes: 450,
    },
    {
      level: 2,
      levelSlug: 'niveau-2',
      title: 'MBO Niveau 2 — Basisberoepsopleiding',
      shortLabel: 'Niveau 2',
      qualificationLabel: 'Basisberoepsopleiding',
      mboRaadNiveau: 'Niveau A → B',
      digCompRange: 'DigComp 1–3',
      mosTrack: 'MOS Associate Basis (MO-110/210/310/400) & Zelfverzekerd Digitaal',
      description:
        '8 modulaire onderdelen van elk 5 weken (40 × 90 minuten) voor zelfstandig en veilig werken met Microsoft 365 (Office 365) op de werkvloer: van nette documenten en basisformules tot veilig mailen, cloudmappen en AI-basisbewustzijn.',
      moduleCount: 8,
      lessonCount: 40,
      weeksPerModule: 5,
      minutesPerLesson: 90,
      totalMinutes: 3600,
    },
    {
      level: 3,
      levelSlug: 'niveau-3',
      title: 'MBO Niveau 3 — Vakopleiding',
      shortLabel: 'Niveau 3',
      qualificationLabel: 'Vakopleiding',
      mboRaadNiveau: 'Niveau B (referentieniveau)',
      digCompRange: 'DigComp 2–4',
      mosTrack: 'Volledig MOS Associate (MO-110/210/310/400) + Core Expert & Copilot',
      description:
        '8 vakgerichte onderdelen van elk 5 weken (40 × 90 minuten) op het landelijke MBO Raad referentieniveau B. Studenten beheersen stijlen, functies als ALS en VERT.ZOEKEN, diamodellen, Outlook-regels, SharePoint-rechten en doelgerichte Copilot-prompts.',
      moduleCount: 8,
      lessonCount: 40,
      weeksPerModule: 5,
      minutesPerLesson: 90,
      totalMinutes: 3600,
    },
    {
      level: 4,
      levelSlug: 'niveau-4',
      title: 'MBO Niveau 4 — Middenkaderopleiding',
      shortLabel: 'Niveau 4',
      qualificationLabel: 'Middenkaderopleiding',
      mboRaadNiveau: 'Niveau B → C (specialist & regie)',
      digCompRange: 'DigComp 3–5',
      mosTrack: 'MOS Expert (MO-111/211), Gevorderd MO-310/400 & M365 Governance/AI-Audit',
      description:
        '8 verdiepende onderdelen van elk 5 weken (40 × 90 minuten) voor aanstaande middenkaderfunctionarissen. Focus op sjablonen, wildcards, X.ZOEKEN, draaitabellen met slicers, SharePoint-metadata, Teams-governance, vertakte Forms en AVG-/AI-audits.',
      moduleCount: 8,
      lessonCount: 40,
      weeksPerModule: 5,
      minutesPerLesson: 90,
      totalMinutes: 3600,
    },
  ];

  const ONDERDELEN = [
    {
      slug: 'basis',
      title: 'Basiscursus Microsoft 365 (Office 365)',
      shortTitle: 'Basiscursus',
      isBasis: true,
      levels: [1],
      engine: 'multi',
      engines: ['onedrive', 'outlook', 'word', 'teams', 'excel', 'powerpoint'],
      accentColor: '#ED1A3B',
      engineScripts: [
        'js/engines/engine-onedrive.js',
        'js/engines/engine-outlook.js',
        'js/engines/engine-word.js',
        'js/engines/engine-teams.js',
        'js/engines/excel-formula.js',
        'js/engines/engine-excel.js',
        'js/engines/engine-powerpoint.js',
      ],
      engineStyles: ['css/engines-collab.css', 'css/engines-office.css'],
      summary:
        '5-weekse instapcursus voor MBO Niveau 1 (Entree) waarin studenten de dagelijkse basis van OneDrive, Outlook, Word, Teams, Excel en PowerPoint direct oefenen.',
    },
    {
      slug: 'word',
      title: 'Microsoft Word',
      shortTitle: 'Word',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'word',
      engines: ['word'],
      accentColor: '#185ABD',
      engineScripts: ['js/engines/engine-word.js'],
      engineStyles: ['css/engines-office.css'],
      summary:
        'Professionele zakelijke documenten opmaken, structureren, reviseren en automatiseren van basisverslag tot MO-110 en MO-111 Expert-sjablonen.',
    },
    {
      slug: 'excel',
      title: 'Microsoft Excel',
      shortTitle: 'Excel',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'excel',
      engines: ['excel'],
      accentColor: '#107C41',
      engineScripts: ['js/engines/excel-formula.js', 'js/engines/engine-excel.js'],
      engineStyles: ['css/engines-office.css'],
      summary:
        'Rekenen, analyseren en visualiseren met zowel Nederlandse als Engelse formules, van SOM en grafieken tot MO-210 en MO-211 Expert-dashboards.',
    },
    {
      slug: 'powerpoint',
      title: 'Microsoft PowerPoint',
      shortTitle: 'PowerPoint',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'powerpoint',
      engines: ['powerpoint'],
      accentColor: '#C43E1C',
      engineScripts: ['js/engines/engine-powerpoint.js'],
      engineStyles: ['css/engines-office.css'],
      summary:
        'Overtuigende en toegankelijke presentaties bouwen van leesbare basisdia’s tot MO-310 diamodellen, Zoom-navigatie en animatietijdlijnen.',
    },
    {
      slug: 'outlook',
      title: 'Microsoft Outlook',
      shortTitle: 'Outlook',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'outlook',
      engines: ['outlook'],
      accentColor: '#0078D4',
      engineScripts: ['js/engines/engine-outlook.js'],
      engineStyles: ['css/engines-office.css'],
      summary:
        'Zakelijke e-mail, agendabeheer, inboxregels, phishingherkenning en AVG-veilige communicatie op MO-400 basis- tot gevorderd niveau.',
    },
    {
      slug: 'onedrive-sharepoint',
      title: 'OneDrive & SharePoint',
      shortTitle: 'OneDrive & SharePoint',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'onedrive',
      engines: ['onedrive'],
      accentColor: '#038387',
      engineScripts: ['js/engines/engine-onedrive.js'],
      engineStyles: ['css/engines-collab.css'],
      summary:
        'Gestructureerd cloudbeheer van overzichtelijke mappen en veilig delen tot SharePoint-metadata, versiebeheer en externe gast-audits.',
    },
    {
      slug: 'teams',
      title: 'Microsoft Teams',
      shortTitle: 'Teams',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'teams',
      engines: ['teams'],
      accentColor: '#5B5FC7',
      engineScripts: ['js/engines/engine-teams.js'],
      engineStyles: ['css/engines-collab.css'],
      summary:
        'Doelgericht samenwerken in kanalen, threads, bestanden en online vergaderingen tot privékanalen, gekoppelde apps en breakout-room-regie.',
    },
    {
      slug: 'onenote-forms-planner',
      title: 'OneNote, Forms & Planner',
      shortTitle: 'OneNote, Forms & Planner',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'productivity',
      engines: ['productivity'],
      accentColor: '#7719AA',
      engineScripts: ['js/engines/engine-productivity.js'],
      engineStyles: ['css/engines-collab.css'],
      summary:
        'Slim organiseren en projectmatig werken door digitale notities, formulieren met vertakkingslogica en Planner-takenborden te verbinden.',
    },
    {
      slug: 'veilig-ai',
      title: 'Veilig Werken, AVG & Copilot (AI)',
      shortTitle: 'Veilig & Copilot AI',
      isBasis: false,
      levels: [2, 3, 4],
      engine: 'security-ai',
      engines: ['security-ai'],
      accentColor: '#6B21A8',
      engineScripts: ['js/engines/engine-security-ai.js'],
      engineStyles: ['css/engines-collab.css'],
      summary:
        'Cyberweerbaarheid, AVG-privacy, auteursrecht en verantwoord Copilot-gebruik van 2FA en phishingherkenning tot hallucinatie- en governance-audits.',
    },
  ];

  const DIGCOMP_MATRIX = {
    source:
      'MBO Raad / btg ICT & CI — Digitale vaardigheden in alle mbo-beroepen (Servicedocument 3.1, versie mei 2026, op basis van DigComp 3.0)',
    euEmblemAllowed: false,
    activeCount: 17,
    activeCodes: [
      '1.1',
      '1.2',
      '1.3',
      '2.1',
      '2.2',
      '2.4',
      '2.6',
      '3.1',
      '3.2',
      '3.3',
      '4.1',
      '4.2',
      '4.4',
      '5.1',
      '5.2',
      '5.3',
      '5.4',
    ],
    domains: [
      {
        id: 1,
        title: 'Informatie- en datageletterdheid',
        description:
          'Zoeken, filteren, kritisch evalueren (incl. misinformatie en AI-content vanaf niveau B) en gestructureerd beheren van digitale data, informatie en content.',
      },
      {
        id: 2,
        title: 'Communicatie en samenwerking',
        description:
          'Zakelijke interactie, delen en samenwerken met digitale technologie (zoals Microsoft 365) en AI-systemen, inclusief nettiquette en beheer van de eigen digitale identiteit.',
      },
      {
        id: 3,
        title: 'Digitale contentcreatie',
        description:
          'Ontwikkelen, bewerken en integreren van digitale content (MS 365, AI-systemen), toepassen van auteursrecht en licenties en transparant labelen van AI-gegenereerde content.',
      },
      {
        id: 4,
        title: 'Veiligheid',
        description:
          'Beschermen van apparaten, digitale content, persoonlijke gegevens (AVG/privacy) en het milieu in digitale werkomgevingen, inclusief AI-risico’s.',
      },
      {
        id: 5,
        title: 'Digitale wendbaarheid: probleemoplossing en zelflerend vermogen',
        description:
          'Oplossen van ICT-problemen, aanpassen van voorkeursinstellingen, creatief inzetten van digitale tools (incl. AI) en herkennen van eigen ontwikkelmogelijkheden.',
      },
    ],
    competences: [
      {
        code: '1.1',
        domainId: 1,
        title: 'Browsen, zoeken en filteren van data, informatie en digitale content',
        digCompLevels: { A: 3, B: 4, C: 5 },
        niveauA:
          'Kan zelfstandig gericht op zoek gaan naar informatie, data of content in bekende omgevingen waar deze vaker zoekt.',
        niveauB:
          'Kan zelfstandig gericht op zoek gaan naar informatie, data of content en dit ook toepassen in nieuwe contexten.',
        niveauC:
          'Kan anderen tonen, begeleiden en adviseren in het zoeken, combineren en filteren van informatie uit verschillende digitale omgevingen.',
      },
      {
        code: '1.2',
        domainId: 1,
        title: 'Evalueren van data, informatie en digitale content',
        digCompLevels: { A: 1, B: 2, C: 3 },
        niveauA:
          'Kan onder begeleiding de geloofwaardigheid en betrouwbaarheid van gebruikelijke bronnen vaststellen en kennis van fakenieuws toepassen.',
        niveauB:
          'Kan zelfstandig de geloofwaardigheid en betrouwbaarheid van gebruikelijke bronnen vaststellen en AI-gegenereerde content herkennen en op waarde schatten.',
        niveauC:
          'Kan zelfstandig een analyse maken over de geloofwaardigheid en betrouwbaarheid van bronnen en verschillende bronnen (incl. AI-output) met elkaar vergelijken.',
      },
      {
        code: '1.3',
        domainId: 1,
        title: 'Beheren van data, informatie en digitale content',
        digCompLevels: { A: 1, B: 2, C: 3 },
        niveauA:
          'Kan herkennen hoe men informatie kan opslaan, archiveren en ordenen in een bestaande structuur en deze weer terugvinden.',
        niveauB:
          'Kan zelfstandig informatie opslaan, ordenen, archiveren en terugvinden in een bestaande structuur volgens voorgeschreven procedures.',
        niveauC:
          'Kan zelfstandig bepalen welke informatie opgeslagen moet worden, deze ordenen en terugvinden, en de procedures voor databeheer bepalen.',
      },
      {
        code: '2.1',
        domainId: 2,
        title: 'Interactie met en met behulp van digitale technologie',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of onder begeleiding bij vaak voorkomende situaties het geschikte communicatiemiddel kiezen, op basisniveau met kantoorautomatisering werken en basisfuncties van chatbots herkennen.',
        niveauB:
          'Kan zelfstandig het geschikte communicatiemiddel kiezen en gebruiken, zelfstandig werken met kantoorautomatisering en prompts ontwikkelen en verfijnen voor eenvoudige AI-interacties.',
        niveauC:
          'Kan zelfstandig communicatiemiddelen uit een ruim aanbod optimaal inzetten (ook in nieuwe situaties), werken met complexe bedrijfstoepassingen en prompts verfijnen voor uitgebreide AI-interacties.',
      },
      {
        code: '2.2',
        domainId: 2,
        title: 'Delen met behulp van digitale technologie',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan eenvoudige digitale technologie herkennen om data en content te delen, nettiquette hanteren en bron- en naamsvermelding herkennen.',
        niveauB:
          'Kan veelvuldig gebruikte technologie kiezen om content te delen met eenvoudige naamsvermelding en gebruiksrechten en gaat verantwoord om met delen in AI-systemen.',
        niveauC:
          'Kan de geschikte digitale technologie selecteren en inzetten om content te delen met juiste naamsvermelding, gebruiksrechten en verantwoord datagebruik in AI-systemen.',
      },
      {
        code: '2.4',
        domainId: 2,
        title: 'Samenwerken met behulp van digitale technologie',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of onder begeleiding eenvoudige digitale samenwerkingstools kiezen en gebruiken met nettiquette en herkent AI in samenwerkingstools.',
        niveauB:
          'Kan zelfstandig in vaak voorkomende situaties de juiste samenwerkingstools selecteren en voorbeelden geven van ethische, verantwoorde mens-AI-samenwerking.',
        niveauC:
          'Kan zelfstandig de juiste digitale technologieën selecteren en inzetten voor samenwerking, co-creatie of co-constructie en verantwoorde mens-AI-samenwerking.',
      },
      {
        code: '2.6',
        domainId: 2,
        title: 'Beheren van de eigen digitale identiteit',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of onder begeleiding eenvoudige digitale identiteiten herkennen en beschrijven hoe de eigen online reputatie op eenvoudige wijze beschermd wordt.',
        niveauB:
          'Kan zelfstandig veelvoorkomende digitale identiteiten herkennen, creëren en beheren, risico’s benoemen en de eigen online reputatie beschermen.',
        niveauC:
          'Kan zelfstandig een veelvoud aan digitale identiteiten herkennen, profielen creëren en beheren, risico’s vermijden en aan anderen uitleggen hoe reputatiebescherming werkt.',
      },
      {
        code: '3.1',
        domainId: 3,
        title: 'Ontwikkelen van digitale content',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of onder begeleiding content maken en bewerken in eenvoudige formats met gebruiksvriendelijke toepassingen.',
        niveauB:
          'Kan zelfstandig content maken en bewerken in aangedragen, vaak gebruikte formats met gebruiksvriendelijke toepassingen.',
        niveauC:
          'Kan in onbekende situaties zelfstandig content maken en bewerken met eigen gekozen formats en onbekende toepassingen.',
      },
      {
        code: '3.2',
        domainId: 3,
        title: 'Digitale content integreren en bewerken',
        digCompLevels: { A: 1, B: 2, C: 3 },
        niveauA:
          'Kan met begeleiding bestaande content veranderen met gebruiksvriendelijke toepassingen waardoor nieuwe content ontstaat.',
        niveauB:
          'Kan zelfstandig of met begeleiding bestaande content veranderen en integreren waardoor nieuwe content ontstaat.',
        niveauC:
          'Kan zelfstandig bestaande, duidelijk omschreven content met verschillende toepassingen veranderen en integreren tot nieuwe content.',
      },
      {
        code: '3.3',
        domainId: 3,
        title: 'Auteursrecht en licenties',
        digCompLevels: { A: 1, B: 2, C: 3 },
        niveauA:
          'Herkent met begeleiding de basisregels van auteursrecht en licenties en labelt door AI gegenereerde content als zodanig.',
        niveauB:
          'Herkent zelf en past integer de basisregels van auteursrecht en licenties toe, kent AI-auteursrechtvraagstukken en labelt AI-gegenereerde content.',
        niveauC:
          'Past specialistische kennis van auteursrecht en licenties zelfstandig en integer toe op data, informatie en content en labelt AI-gegenereerde content zorgvuldig.',
      },
      {
        code: '4.1',
        domainId: 4,
        title: 'Beveiligen van apparaten',
        digCompLevels: { A: 3, B: 4, C: 5 },
        niveauA:
          'Kan zelfstandig in duidelijke, veelvoorkomende situaties apparaten en digitale content beveiligen, risico’s (incl. AI) inschatten en beveiligingsmaatregelen uitvoeren.',
        niveauB:
          'Kan zelfstandig in verschillende situaties apparaten en content beveiligen, risico’s (incl. AI) bij eigen werkzaamheden inschatten en maatregelen nemen volgens procedures.',
        niveauC:
          'Kan anderen begeleiden bij het beveiligen van apparaten en content, maatregelen voorschrijven, organisatiebrede risico’s (incl. AI) herkennen en een voorbeeldfunctie vervullen.',
      },
      {
        code: '4.2',
        domainId: 4,
        title: 'Beschermen van persoonlijke gegevens en privacy',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan in eenvoudige situaties zelfstandig of met begeleiding persoonlijke gegevens en privacy (AVG) van zichzelf en anderen op eenvoudige wijze beschermen.',
        niveauB:
          'Kan in eenvoudige situaties zelfstandig persoonlijke gegevens en privacy (AVG) van zichzelf en anderen beschermen en integer toepassen.',
        niveauC:
          'Kan in bekende en onbekende situaties zelfstandig en met brede kennis persoonlijke gegevens en privacy (AVG) van zichzelf en anderen beschermen.',
      },
      {
        code: '4.4',
        domainId: 4,
        title: 'Beschermen van het milieu',
        digCompLevels: { A: 3, B: 4, C: 5 },
        niveauA:
          'Kan zelfstandig duidelijk omschreven milieueffecten van digitale technologieën aanwijzen en routinematige maatregelen nemen om deze te minimaliseren.',
        niveauB:
          'Kan zelfstandig methoden benoemen en verschillende maatregelen nemen om milieueffecten van digitale technologieën en gebruik te minimaliseren.',
        niveauC:
          'Kan anderen verschillende methoden laten zien en begeleiden om milieueffecten van digitale technologieën en datagebruik te minimaliseren.',
      },
      {
        code: '5.1',
        domainId: 5,
        title: 'Oplossen van ict-problemen',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of onder begeleiding eenvoudige ICT-problemen aanwijzen, eenvoudige oplossingen herkennen en oplossen.',
        niveauB:
          'Kan zelfstandig duidelijk omschreven en veelvoorkomende ICT-problemen aanwijzen en oplossen.',
        niveauC:
          'Kan in bekende en onbekende situaties zelfstandig en handelingsbekwaam ICT-problemen aanwijzen en oplossen.',
      },
      {
        code: '5.2',
        domainId: 5,
        title: 'Aanpassen van technologie aan de eigen voorkeuren',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of met begeleiding instellingen van een toepassing aanpassen aan enkele eigen voorkeuren.',
        niveauB:
          'Kan zelfstandig de instellingen van een toepassing aanpassen aan de eigen voorkeuren.',
        niveauC:
          'Kan zelfstandig en handelingsbekwaam de instellingen van ook onbekende toepassingen aanpassen aan eigen voorkeuren.',
      },
      {
        code: '5.3',
        domainId: 5,
        title: 'Creatief gebruik van digitale technologie',
        digCompLevels: { A: 2, B: 3, C: 4 },
        niveauA:
          'Kan zelfstandig of met begeleiding eenvoudige digitale tools en toepassingen (incl. AI) gebruiken om te leren en oplossingen te vinden.',
        niveauB:
          'Kan zelfstandig digitale tools en toepassingen (incl. AI) selecteren en inzetten om te leren en problemen in de werksituatie op te lossen.',
        niveauC:
          'Kan zelfstandig digitale tools en toepassingen (incl. AI) selecteren en inzetten om kennis, innovatieve processen en producten te creëren en innovaties te initiëren.',
      },
      {
        code: '5.4',
        domainId: 5,
        title: 'Herkennen van ontwikkelmogelijkheden van de eigen digitale competenties',
        digCompLevels: { A: 1, B: 2, C: 3 },
        niveauA:
          'Kan onder begeleiding op basisniveau herkennen waar de eigen digitale competentie verbeterd moet worden en weet hoe op de hoogte te blijven.',
        niveauB:
          'Kan zelfstandig of onder begeleiding herkennen waar de eigen digitale competentie geactualiseerd moet worden en toont een lerende houding binnen het werkveld.',
        niveauC:
          'Kan zelfstandig uitleggen waar de eigen digitale competentie verbeterd moet worden en aangeven waar mogelijkheden voor verdere ontwikkeling te vinden zijn.',
      },
    ],
    excludedNvtNote:
      'Conform MBO Raad Servicedocument 3.1 (p. 11) zijn vier DigComp-competenties aangemerkt als niet van toepassing (nvt) voor de algemene mbo-beroepscontext en uitgesloten van actieve leskoppelingen: 2.3 (Actief burgerschap), 2.5 (Digitaal gedrag — nettiquette is verweven in 2.2 en 2.4), 3.4 (Computational thinking en programmeren) en 4.3 (Bevorderen van welzijn).',
    excludedNvt: [
      {
        code: '2.3',
        title: 'Actief burgerschap met behulp van digitale technologie',
        status: 'nvt',
        reason:
          'Valt primair onder privésfeer en burgerschap, niet onder algemene beroepsspecifieke kantoorautomatisering.',
      },
      {
        code: '2.5',
        title: 'Digitaal gedrag',
        status: 'nvt',
        reason: 'Nettiquette is in MBO Raad 3.1 verweven in de gedragsitems van 2.2 en 2.4.',
      },
      {
        code: '3.4',
        title: 'Computational thinking en programmeren',
        status: 'nvt',
        reason: 'Gespecialiseerde ICT-competentie buiten de algemene mbo-beroepscontext.',
      },
      {
        code: '4.3',
        title: 'Bevorderen van welzijn',
        status: 'nvt',
        reason: 'Valt primair onder persoonlijke leefstijl en privésfeer.',
      },
    ],
  };

  const MODULE_SPECS = [
    {
      level: 1,
      onderdeel: 'basis',
      title: 'Basiscursus Microsoft 365 (Office 365) — Niveau 1',
      description:
        'Vijf praktijkweken voor Entree-studenten: bestanden ordenen in OneDrive, veilig e-mailen in Outlook, een eerste Word-document opmaken, samenwerken in Teams en afronden met een budget- en presentatiepraktijkproef.',
      mosRefs: ['MS Digital Literacy 1–6', 'Microsoft 365 Basis'],
    },
    {
      level: 2,
      onderdeel: 'word',
      title: 'Microsoft Word — Niveau 2 (Basisdocumenten)',
      description:
        'Van nette alinea-opmaak, koppen en opsommingen tot overzichtelijke tabellen, afbeeldingen en een verzendklaar stageverslag als PDF op MO-110 instapniveau.',
      mosRefs: ['MO-110 (basis)'],
    },
    {
      level: 2,
      onderdeel: 'excel',
      title: 'Microsoft Excel — Niveau 2 (Basisformules & Overzichten)',
      description:
        'Werkbladen inrichten, rekenen met SOM, GEMIDDELDE, MIN en MAX, slim doorvoeren met de vulgreep, foutmeldingen herstellen, filteren en een eerste kolomgrafiek bouwen.',
      mosRefs: ['MO-210 (basis)'],
    },
    {
      level: 2,
      onderdeel: 'powerpoint',
      title: 'Microsoft PowerPoint — Niveau 2 (Leesbare Presentaties)',
      description:
        'Heldere dia-indelingen kiezen, teksten bondig houden met sterk contrast, vormen en tabellen netjes uitlijnen en een complete stagepresentatie met sprekersnotities opleveren.',
      mosRefs: ['MO-310 (basis)'],
    },
    {
      level: 2,
      onderdeel: 'outlook',
      title: 'Microsoft Outlook — Niveau 2 (Zakelijk Mailen & Agenda)',
      description:
        'Professionele e-mails met handtekening versturen, veilig met BCC en bijlagen werken, het postvak ordenen, afspraken plannen en phishing herkennen.',
      mosRefs: ['MO-400 (basis)', 'Zelfverzekerd Digitaal'],
    },
    {
      level: 2,
      onderdeel: 'onedrive-sharepoint',
      title: 'OneDrive & SharePoint — Niveau 2 (Cloudmappen & Veilig Delen)',
      description:
        'Logische mappenstructuren aanleggen, eenduidige bestandsnamen kiezen, veilig links delen met juiste rechten en bestanden herstellen via de Prullenbak.',
      mosRefs: ['MS Learn M365 Productivity & Collaboration'],
    },
    {
      level: 2,
      onderdeel: 'teams',
      title: 'Microsoft Teams — Niveau 2 (Kanalen, Threads & Vergaderen)',
      description:
        'Het juiste kanaal kiezen, netjes binnen threads antwoorden, samenwerken in het tabblad Bestanden en professioneel deelnemen aan een online vergadering.',
      mosRefs: ['MS Learn Teams Education'],
    },
    {
      level: 2,
      onderdeel: 'onenote-forms-planner',
      title: 'OneNote, Forms & Planner — Niveau 2 (Notities, Formulieren & Taken)',
      description:
        'Een overzichtelijk BPV-notitieblok in OneNote bijhouden, actiepunten taggen, een eerste feedbackformulier in Forms bouwen en taken afhandelen op een Planner-bord.',
      mosRefs: ['MS Learn M365 Education'],
    },
    {
      level: 2,
      onderdeel: 'veilig-ai',
      title: 'Veilig Werken, AVG & Copilot (AI) — Niveau 2',
      description:
        'Sterke wachtwoordzinnen en 2FA instellen, phishing en valse QR-codes herkennen, klantgegevens volgens de AVG beschermen en een eerste veilige Copilot-prompt schrijven.',
      mosRefs: ['Zelfverzekerd Digitaal', 'MS Learn Copilot M365'],
    },
    {
      level: 3,
      onderdeel: 'word',
      title: 'Microsoft Word — Niveau 3 (MO-110 Vakbekwaam)',
      description:
        'Volledige MO-110-beheersing: stijlsets, sectie-einden, kolommen, automatische inhoudsopgave, voetnoten, Track Changes, alt-tekst en AVG-documentinspectie.',
      mosRefs: ['MO-110 (volledig)'],
    },
    {
      level: 3,
      onderdeel: 'excel',
      title: 'Microsoft Excel — Niveau 3 (MO-210 Analyse & Functies)',
      description:
        'Volledige MO-210 + kern MO-211: officiële Excel-tabellen, absolute $-verwijzingen, ALS, AANTAL.ALS, SOM.ALS, VERT.ZOEKEN, voorwaardelijke opmaak en toegankelijke grafieken.',
      mosRefs: ['MO-210 (volledig)', 'MO-211 (kern)'],
    },
    {
      level: 3,
      onderdeel: 'powerpoint',
      title: 'Microsoft PowerPoint — Niveau 3 (MO-310 Huisstijl & Visualisatie)',
      description:
        'Centraal werken met het Diamodel, secties, SmartArt, tabellen en grafieken, strak uitlijnen en groeperen met alt-tekst en gerichte animaties met presentatiecontrole.',
      mosRefs: ['MO-310 (kern)'],
    },
    {
      level: 3,
      onderdeel: 'outlook',
      title: 'Microsoft Outlook — Niveau 3 (MO-400 Kantoorbeheer)',
      description:
        'Volledige MO-400: automatische inboxregels, kleurcategorieën, terugkerende vergaderingen met ruimtes, contactgroepen, taken en beoordelen van verdachte bijlagen.',
      mosRefs: ['MO-400 (volledig)', 'Zelfverzekerd Digitaal'],
    },
    {
      level: 3,
      onderdeel: 'onedrive-sharepoint',
      title: 'OneDrive & SharePoint — Niveau 3 (Teambibliotheken & Rechten)',
      description:
        'Teamdocumentbibliotheken inrichten in SharePoint, verfijnd rechtenbeheer met vervaldatums, versiegeschiedenis herstellen en synchronisatieconflicten duurzaam oplossen.',
      mosRefs: ['MS Learn M365 Collaboration'],
    },
    {
      level: 3,
      onderdeel: 'teams',
      title: 'Microsoft Teams — Niveau 3 (Projectkanalen & Klantoverleg)',
      description:
        'Kanalen en aankondigingen met @vermeldingen inrichten, bestanden vastpinnen als tabblad, online vergaderingen met lobby en AVG-opnameregels leiden en veilig een venster delen.',
      mosRefs: ['MS Learn Teams Education'],
    },
    {
      level: 3,
      onderdeel: 'onenote-forms-planner',
      title: 'OneNote, Forms & Planner — Niveau 3 (Projectcoördinatie)',
      description:
        'Teamnotulen koppelen in OneNote, gevalideerde interne formulieren met secties bouwen in Forms en knelpunten met deadlines en checklists aansturen in Planner.',
      mosRefs: ['MS Learn M365 Education'],
    },
    {
      level: 3,
      onderdeel: 'veilig-ai',
      title: 'Veilig Werken, AVG & Copilot (AI) — Niveau 3',
      description:
        'AVG-anonimisering toepassen, auteursrecht en Creative Commons-licenties beoordelen, gestructureerde Copilot-prompts bouwen en AI-output kritisch factchecken en labelen.',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 3.1 (Niveau B)'],
    },
    {
      level: 4,
      onderdeel: 'word',
      title: 'Microsoft Word — Niveau 4 (MO-111 Expert & Automatisering)',
      description:
        'MO-111 Expert-vaardigheden: herbruikbare .dotx-huisstijlsjablonen, jokertekens (wildcards), figuurbijschriften, APA-bronnen, formuliervelden, Afdruk samenvoegen en beveiliging.',
      mosRefs: ['MO-111 (Expert)'],
    },
    {
      level: 4,
      onderdeel: 'excel',
      title: 'Microsoft Excel — Niveau 4 (MO-211 Expert & Dashboards)',
      description:
        'MO-211 Expert-modellen: geneste ALS/EN/OF-logica, SOM.ALS.VOORWAARDEN, X.ZOEKEN, INDEX/VERGELIJKEN, FILTER, gegevensvalidatie, Doelzoeken, Draaitabellen met slicers en beveiliging.',
      mosRefs: ['MO-211 (Expert)'],
    },
    {
      level: 4,
      onderdeel: 'powerpoint',
      title: 'Microsoft PowerPoint — Niveau 4 (MO-310 Gevorderd & Regie)',
      description:
        'Maatwerk diamodellen en hand-outmodellen ontwerpen, niet-lineaire navigatie met Zoom en hyperlinks, bewegingspaden en presentatorweergave met toegankelijkheidsaudit.',
      mosRefs: ['MO-310 (gevorderd)'],
    },
    {
      level: 4,
      onderdeel: 'outlook',
      title: 'Microsoft Outlook — Niveau 4 (MO-400 Gevorderd & Incidentregie)',
      description:
        'Gedeelde postvakken en teamagenda’s met machtigingen, multi-conditie postvakregels, AVG-audits op uitgaande mail en forensische header-analyse bij CEO-fraude.',
      mosRefs: ['MO-400 (gevorderd)', 'MBO Raad 4.1–4.2 (Niveau C)'],
    },
    {
      level: 4,
      onderdeel: 'onedrive-sharepoint',
      title: 'OneDrive & SharePoint — Niveau 4 (Governance & Metadata)',
      description:
        'SharePoint-teamsites en informatiearchitectuur opzetten met metadatakolommen en aangepaste weergaven, externe gasttoegang auditen en duurzame databeheerprocedures vaststellen.',
      mosRefs: ['MS Learn M365 Collaboration', 'MBO Raad 1.3 & 4.2 (Niveau C)'],
    },
    {
      level: 4,
      onderdeel: 'teams',
      title: 'Microsoft Teams — Niveau 4 (Governance, Apps & Conferentieregie)',
      description:
        'Privékanalen met rolrechten en geïntegreerde projecttabs ontwerpen, breakout rooms met schermdeel-hygiëne leiden en teamafspraken voor digitale identiteit borgen.',
      mosRefs: ['MS Learn Teams Education', 'MBO Raad 2.4 & 4.1 (Niveau C)'],
    },
    {
      level: 4,
      onderdeel: 'onenote-forms-planner',
      title: 'OneNote, Forms & Planner — Niveau 4 (Geïntegreerde Projectketen)',
      description:
        'Dynamische Forms met vertakkingslogica koppelen aan SLA-gestuurde Planner-acties, een overdraagbare OneNote-kennisbank bouwen en procesknelpunten optimaliseren.',
      mosRefs: ['MS Learn M365 Education', 'MBO Raad 2.4 & 5.3 (Niveau C)'],
    },
    {
      level: 4,
      onderdeel: 'veilig-ai',
      title: 'Veilig Werken, AVG & Copilot (AI) — Niveau 4 (Audit & Advies)',
      description:
        'MFA-push-moeheid en social engineering stoppen, organisatiebrede AVG-risico’s auditen, iteratieve Copilot-prompts ontwerpen en hallucinatie-, auteursrecht- en duurzaamheidsbeleid adviseren.',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 4.1–5.4 (Niveau C)'],
    },
  ];

  const LESSON_SPECS = [
    // =========================================================================
    // MODULE 1 — MBO Niveau 1: 5-weekse Basiscursus (n1-basis-w1 .. w5)
    // =========================================================================
    {
      level: 1,
      onderdeel: 'basis',
      week: 1,
      engines: ['onedrive'],
      title: 'Starten in Microsoft 365 en ordenen in OneDrive',
      subtitle:
        'Werkmappen aanmaken en stagebestanden netjes hernoemen bij Distributiecentrum Westpoort',
      mosRefs: ['MS Digital Literacy 1 & 6', 'OneDrive Basis'],
      digCompRefs: ['1.3 (Niveau A)', '5.2 (Niveau A)'],
      leerdoelen: [
        'Maakt logische werkmappen aan in OneDrive voor school- en stagebestanden.',
        'Hernoemt onduidelijke losse bestanden naar heldere, herkenbare bestandsnamen met datum.',
        'Verplaatst binnengekomen documenten naar de juiste map zodat collega’s ze direct terugvinden.',
      ],
      fases: {
        start:
          'We bekijken een rommelige digitale werkmap van een eerstejaars stagiair bij Distributiecentrum Westpoort en bespreken waarom verloren werkbonnen op de werkvloer direct vertraging geven.',
        uitleg:
          'De docent toont het verschil tussen lokaal opslaan en OneDrive in Microsoft 365 (Office 365) en laat stap voor stap zien hoe je een map maakt, hernoemt en weergavevoorkeuren aanpast.',
        praktijk:
          'Studenten bouwen in de OneDrive-simulator een mappenstructuur voor Stage en School, hernoemen vijf onduidelijke bestanden en slepen of tikken elk bestand naar de juiste werkmap.',
        reflectie:
          'Klassikaal vergelijken we hoe verschillende studenten hun stagebestanden ordenen en benoemen we één vaste regel voor bestandsnamen die direct bruikbaar is op BPV.',
        afronding:
          'Studenten controleren of alle opdrachten op groen staan, slaan hun score op in het Voortgangspaspoort en noteren één aandachtspunt voor hun eigen OneDrive.',
      },
      docenttips:
        'Laat Entree-studenten eerst op een groot scherm zien dat dubbelklikken op een map opent en één tik selecteert; wijs bij iPad-gebruikers direct op de 2-tiks verplaatsknop.',
    },
    {
      level: 1,
      onderdeel: 'basis',
      week: 2,
      engines: ['outlook'],
      title: 'Zakelijk e-mailen en nepberichten herkennen in Outlook',
      subtitle:
        'Een nette ziekmelding met bijlage sturen en een phishingmail melden in je eerste stageweek',
      mosRefs: ['MS Digital Literacy 3 & 4', 'Outlook Basis'],
      digCompRefs: ['2.1 (Niveau A)', '4.1 (Niveau A)', '4.2 (Niveau A)'],
      leerdoelen: [
        'Stelt een korte, beleefde zakelijke e-mail op met duidelijk onderwerp, aanhef en afsluiting.',
        'Voegt de gevraagde bijlage toe en controleert het adresveld vóór het verzenden.',
        'Herkent opvallende signalen van een phishingmail en meldt deze zonder op een link te klikken.',
      ],
      fases: {
        start:
          'Studenten lezen twee echte voorbeelden: een app-achtige mail zonder onderwerp en een nepbericht over een geblokkeerd stageaccount, en benoemen wat meteen misgaat.',
        uitleg:
          'De docent loopt de vaste onderdelen van een zakelijke Outlook-mail langs en laat drie eenvoudige controles zien waarmee je een valse afzender of verdachte link direct herkent.',
        praktijk:
          'In de Outlook-simulator schrijven studenten een nette ziekmelding met het juiste verzuimformulier als bijlage en filteren en rapporteren zij verdachte phishingberichten uit de inbox.',
        reflectie:
          'We bespreken met de groep wanneer je op stage beter kunt bellen of mailen en wat je doet als je per ongeluk twijfelt over een link van een onbekende afzender.',
        afronding:
          'Studenten checken hun foutenteller in Outlook, bespreken één leermoment over veilig mailen en bevestigen dat Week 2 is vastgelegd in hun voortgangsoverzicht.',
      },
      docenttips:
        'Gebruik voor Niveau 1 een korte voorbeeldstructuur op het bord (Onderwerp – Beste … – Korte reden – Met vriendelijke groet) zodat studenten met faalangst vlot durven beginnen.',
    },
    {
      level: 1,
      onderdeel: 'basis',
      week: 3,
      engines: ['word'],
      title: 'Je eerste werkdocument opmaken en opslaan in Word',
      subtitle:
        'Een overzichtelijke inwerkkaart typen met koppen, opsomming, tabel en PDF-export bij Brasserie Het Dok',
      mosRefs: ['MS Digital Literacy 5', 'Word Basis'],
      digCompRefs: ['3.1 (Niveau A)', '4.4 (Niveau A)'],
      leerdoelen: [
        'Structureert een korte werkinstructie in Word met duidelijke koppen, vetgedrukte kernwoorden en opsommingstekens.',
        'Maakt een eenvoudige tweecoloms-tabel met werktijden en contactgegevens overzichtelijk op.',
        'Exporteert het einddocument digitaal als PDF om onnodig papierverbruik op de werkplek te voorkomen.',
      ],
      fases: {
        start:
          'We bekijken een muur van onopgemaakte tekst voor nieuwe keukenhulpen bij Brasserie Het Dok en ervaren samen waarom een gestructureerde inwerkkaart fouten tijdens spitsuren voorkomt.',
        uitleg:
          'De docent demonstreert de belangrijkste knoppen op het tabblad Start en Invoegen in Word (Kop, Vet, Opsomming, Tabel) en legt uit waarom digitaal delen als PDF papier bespaart.',
        praktijk:
          'Studenten knappen in de Word-simulator stap voor stap de inwerkkaart op, voegen een korte diensttabel in met nette opmaak en exporteren het resultaat als digitale PDF.',
        reflectie:
          'In tweetallen vergelijken studenten hun opgemaakte kaart met het oorspronkelijke rommelige document en benoemen welke opmaakkeuze het document het snelst leesbaar maakt.',
        afronding:
          'Studenten lopen de live controlelijst van alle Word-missies na, bekijken hun eindscore en sluiten Week 3 af in hun digitale voortgangspaspoort.',
      },
      docenttips:
        'Laat snelle leerlingen extra aandacht besteden aan rustige regelafstand en spelling; herinner langzamere typers eraan dat ze eerst de bestaande tekst kunnen selecteren en opmaken.',
    },
    {
      level: 1,
      onderdeel: 'basis',
      week: 4,
      engines: ['teams'],
      title: 'Netjes reageren in Teams en deelnemen aan een online les',
      subtitle:
        'Het juiste kanaal kiezen, op een bericht reageren en microfoon en camera beheren bij Werkplaats Westpoort',
      mosRefs: ['MS Digital Literacy 6', 'Teams Education Basis'],
      digCompRefs: ['2.1 (Niveau A)', '2.4 (Niveau A)', '2.6 (Niveau A)'],
      leerdoelen: [
        'Kiest het passende kanaal binnen Microsoft Teams voor een melding over rooster of materiaal.',
        'Reageert beleefd binnen de lopende gespreksthread in plaats van een nieuw los bericht te starten.',
        'Bedient microfoon, camera en hand-opsteken correct tijdens een online werk- of lesmoment.',
      ],
      fases: {
        start:
          'Studenten zien een drukke Teams-omgeving waar iedereen door elkaar heen post in Algemeen en bespreken hoe je op een werkplek professioneel en herkenbaar online communiceert.',
        uitleg:
          'De docent legt uit hoe Teams, kanalen en gespreksthreads werken, hoe je digitale profiel overkomt op collega’s en welke knoppen je gebruikt bij het binnengaan van een online overleg.',
        praktijk:
          'In de Teams-simulator plaatsen studenten een melding in het juiste werkplaatskanaal, beantwoorden zij een collega in de thread en oefenen zij de juiste vergaderknoppen in een online startoverleg.',
        reflectie:
          'We bespreken twee herkenbare BPV-situaties: wat zeg je als je geluid hapert in een online meeting en waarom schrijf je in een teamkanaal anders dan in een vrienden-appgroep?',
        afronding:
          'Studenten verifiëren hun voltooide Teams-opdrachten, controleren hun score zonder onnodige foutmeldingen en bewaren hun voortgang voor de praktijkproef van volgende week.',
      },
      docenttips:
        'Oefen het begrip “Beantwoorden in een thread” één keer live met de hele klas; dit is de meest voorkomende beginnersfout op zowel school als stage.',
    },
    {
      level: 1,
      onderdeel: 'basis',
      week: 5,
      engines: ['excel', 'powerpoint'],
      title: 'Praktijkproef Basiscursus: Budgetoverzicht en voorsteldia',
      subtitle:
        'Een simpel weekbudget optellen in Excel, een voorsteldia maken in PowerPoint en je Entree-certificaat behalen',
      mosRefs: ['MS Digital Literacy 1–6', 'M365 Basis Praktijkproef'],
      digCompRefs: ['3.1 (Niveau A)', '5.1 (Niveau A)', '5.4 (Niveau A)'],
      leerdoelen: [
        'Berekent totaal en gemiddelde van een eenvoudig weekbudget in Excel met echte formules (=SOM en =GEMIDDELDE).',
        'Maakt één overzichtelijke voorsteldia in PowerPoint met titel, kernpunten en passend beeld voor de stagebegeleider.',
        'Rondt de Praktijkproef Basiscursus zelfstandig af met minimaal 80% score en levert het PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Basiscursus met de eindcasus: de teamleider vraagt een kort lunchbudget en één duidelijke kennismakingsdia, waarbij studenten alle basisvaardigheden combineren.',
        uitleg:
          'De docent licht de spelregels van de Praktijkproef toe: geen hardgecodeerde uitkomsten in Excel, duidelijke leesbare dia in PowerPoint, en de slaagnorm van ≥ 80% voor het officiële certificaat.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan de Praktijkproef over zowel de Excel-simulator (=SOM/=GEMIDDELDE) als de PowerPoint-simulator (voorsteldia) tot alle controlepunten op groen staan.',
        reflectie:
          'Na de Praktijkproef kijken studenten terug op welke Microsoft 365-app hun nu het beste afgaat en welk onderdeel zij op Niveau 2 of tijdens hun BPV als eerste willen versterken.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun volledige naam in, downloaden of printen het A4 PDF-certificaat in ROCvA-huisstijl en leveren dit direct in bij de opdracht in Canvas LMS.',
      },
      docenttips:
        'Laat studenten die net onder de 80% eindigen direct hun foutenlog bekijken en één gerichte herkansing doen met behulp van het Spiekbriefje voordat ze het PDF-certificaat uitdraaien.',
    },

    // =========================================================================
    // MODULE 2 — MBO Niveau 2: Microsoft Word (n2-word-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'word',
      week: 1,
      title: 'Basisopmaak en alinea-indeling voor zakelijke teksten',
      subtitle:
        'Een nette afdelingsmededeling opmaken met lettertype, uitlijning en regelafstand bij Sportwinkel IJ-Plein',
      mosRefs: ['MO-110 2.2'],
      digCompRefs: ['3.1 (Niveau A)', '5.2 (Niveau A)'],
      leerdoelen: [
        'Past een leesbaar zakelijk lettertype, passende tekengrootte en subtiele accenten consistent toe in een mededeling.',
        'Stelt alinea-uitlijning, regelafstand en witruimte na alinea’s in zonder losse lege Enter-regels te gebruiken.',
        'Past persoonlijke weergave- en opmaakinstellingen in Word aan om foutloos en overzichtelijk te werken.',
      ],
      fases: {
        start:
          'We bekijken een uitgeprinte mededeling uit de kantine van Sportwinkel IJ-Plein met vijf lettertypes en rommelige witregels en benoemen wat een klant of collega meteen afschrikt.',
        uitleg:
          'De docent laat het verschil zien tussen losse Enter-regels en alinea-afstand in Word en demonstreert hoe links uitlijnen en rustige regelafstand de leesbaarheid direct verhogen.',
        praktijk:
          'Studenten bouwen in de Word-simulator de winkelmededeling om door lettertype, tekengrootte, nadruk en alinea-instellingen stapsgewijs op zakelijk niveau te brengen.',
        reflectie:
          'We bespreken welke zakelijke berichten studenten op hun BPV tegenkomen (zoals werkroosters of baliebriefjes) en welke vaste opmaakafspraken daar gelden.',
        afronding:
          'Studenten controleren hun score voor Week 1, bekijken eventuele opmaakfouten in de terugkoppeling en leggen hun voortgang vast in het overzicht.',
      },
      docenttips:
        'Laat studenten het verschil ervaren tussen tekst vet maken en tekst schreeuwerig in hoofdletters zetten; dat sluit direct aan bij zakelijke klantcommunicatie.',
    },
    {
      level: 2,
      onderdeel: 'word',
      week: 2,
      title: 'Koppen, opsommingen en genummerde werkinstructies',
      subtitle:
        'Een heldere openings- en sluitingslijst structureren met kopstijlen en lijsten voor Hotel Westpoort',
      mosRefs: ['MO-110 2.2', 'MO-110 3.3'],
      digCompRefs: ['3.1 (Niveau A)', '1.3 (Niveau A)'],
      leerdoelen: [
        'Gebruikt ingebouwde Kop 1- en Kop 2-stijlen om een werkinstructie hiërarchisch en snel scanbaar in te delen.',
        'Kiest doelgericht tussen opsommingstekens voor losse punten en nummering voor vaste stapvolgordes.',
        'Ordent losse werkstappen tot een logisch opgebouwd document dat nieuwe collega’s zonder uitleg kunnen volgen.',
      ],
      fases: {
        start:
          'We starten met een verwarrende sluitingsprocedure van Hotel Westpoort waarbij het alarm al werd aangezet vóór de nooduitgangcontrole, puur doordat nummering en koppen ontbraken.',
        uitleg:
          'De docent legt uit waarom je in Word echte Kop-stijlen gebruikt in plaats van alleen een grotere letter en wanneer je kiest voor een genummerde lijst versus bolletjes.',
        praktijk:
          'In de Word-simulator structureren studenten de openings- en sluitingslijst van de receptie met Kop 1/Kop 2, een genummerde stapvolgorde en een opsomming voor controlepunten.',
        reflectie:
          'Studenten vergelijken twee werkinstructies uit de horeca of retail en bespreken hoe duidelijke koppen stress bij inwerken op de werkvloer verminderen.',
        afronding:
          'Studenten checken alle groene vinkjes op de controlelijst, noteren de sneltoets voor een lijst in hun geheugen en slaan Week 2 op.',
      },
      docenttips:
        'Benadruk het ezelsbruggetje “Volgorde belangrijk = nummers; volgorde vrij = bolletjes” — studenten passen dit daarna vrijwel foutloos toe.',
    },
    {
      level: 2,
      onderdeel: 'word',
      week: 3,
      title: 'Tabellen invoegen en ordenen voor werkoverzichten',
      subtitle:
        'Een weekrooster met diensten en contactpersonen in een Word-tabel bouwen bij Kinderopvang De Kade',
      mosRefs: ['MO-110 3.1', 'MO-110 3.2'],
      digCompRefs: ['3.1 (Niveau A)', '3.2 (Niveau A)'],
      leerdoelen: [
        'Voegt een tabel met het juiste aantal rijen en kolommen in en past bestaande roostergegevens overzichtelijk in cellen.',
        'Voegt rijen toe, verwijdert lege rijen en voorziet de koprij van duidelijke arcering en uitlijning.',
        'Sorteert tabelgegevens logisch zodat diensten en noodnummers in één oogopslag vindbaar zijn.',
      ],
      fases: {
        start:
          'We bekijken een met spaties uitgelijnd dienstrooster van Kinderopvang De Kade dat volledig verspringt bij elke aanpassing en stellen vast waarom tabellen onmisbaar zijn.',
        uitleg:
          'De docent laat zien hoe je een Word-tabel invoegt, rijen toevoegt of verwijdert, een koprij opmaakt en kolommen netjes op breedte brengt.',
        praktijk:
          'Studenten zetten het losse dienstrooster in de Word-simulator om in een strakke tabel, voegen de vrijdagdienst toe, markeren de koprij en ordenen de contactlijst netjes.',
        reflectie:
          'We bespreken met de klas wanneer een tabel in Word volstaat en wanneer je voor rekensommen beter direct naar Excel overstapt.',
        afronding:
          'Studenten controleren hun tabelopmaak aan de hand van de checklist, bekijken eventuele foutmeldingen en bewaren hun resultaat voor Week 3.',
      },
      docenttips:
        'Waarschuw studenten expliciet tegen het uitlijnen van kolommen met tientallen spaties; laat ze direct het verschil zien zodra één naam langer wordt.',
    },
    {
      level: 2,
      onderdeel: 'word',
      week: 4,
      title: 'Afbeeldingen plaatsen, bijsnijden en opslaan als PDF',
      subtitle:
        'Een veiligheidsinstructie met foto, tekstterugloop, koptekst en papierloze PDF-export maken bij Bouwbedrijf Noordzee',
      mosRefs: ['MO-110 1.2', 'MO-110 1.3', 'MO-110 5.1'],
      digCompRefs: ['3.2 (Niveau A)', '4.4 (Niveau A)'],
      leerdoelen: [
        'Plaatst een relevante werkplekfoto in Word, snijdt overbodige randen weg en stelt passende tekstterugloop in.',
        'Voegt een zakelijke kop- en voettekst met paginanummering toe aan een veiligheidsdocument.',
        'Exporteert een definitief document als beveiligde, lay-outvaste PDF om dubbel printen te vermijden.',
      ],
      fases: {
        start:
          'We bekijken een veiligheidsbrief van Bouwbedrijf Noordzee waarin een verschoven foto de tekst half bedekt en bespreken waarom digitale PDF-distributie zowel fouten als papier bespaart.',
        uitleg:
          'De docent demonstreert tekstterugloop (Vierkant/Boven en onder), bijsnijden, kop- en voetteksten en het verschil tussen een bewerkbaar .docx-bestand en een definitieve PDF.',
        praktijk:
          'In de Word-simulator plaatsen en positioneren studenten de PBM-veiligheidsfoto met juiste tekstterugloop, richten koptekst en paginanummers in en exporteren het eindbestand naar PDF.',
        reflectie:
          'Studenten bespreken waarom je een handleiding voor collega’s of klanten als PDF verstuurt en hoe digitaal aanleveren op stage het papierverbruik terugdringt.',
        afronding:
          'Studenten verifiëren alle vier onderdelen in de simulator, slaan hun score op en bereiden zich voor op de Word-praktijkproef van Week 5.',
      },
      docenttips:
        'Laat zien dat “In tekstregel” de afbeelding als grote letter behandelt terwijl “Vierkant” tekst eromheen laat lopen; dit verklaart voor studenten waarom afbeeldingen vaak “springen”.',
    },
    {
      level: 2,
      onderdeel: 'word',
      week: 5,
      title: 'Praktijkproef Word Niveau 2: Stageverslag verzendklaar maken',
      subtitle:
        'Een compleet stageverslag met koppen, tabel, afbeelding, paginanummers en PDF-export afronden voor BPV-inlevering',
      mosRefs: ['MO-110 1.3', 'MO-110 2.2', 'MO-110 3.1'],
      digCompRefs: ['3.1 (Niveau B)', '5.4 (Niveau A)'],
      leerdoelen: [
        'Combineert alinea-opmaak, kopstijlen, opsommingen, tabel en afbeelding tot één samenhangend stageverslag.',
        'Controleert het volledige document zelfstandig op opmaakconsistentie, paginanummers en foutloze PDF-export.',
        'Behaalt minimaal 80% op de Praktijkproef Word Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'De docent introduceert de Praktijkproef Word Niveau 2: een ruw BPV-stageverslag moet binnen de lestijd volledig verzendklaar worden gemaakt volgens de eisen van de stagebegeleider.',
        uitleg:
          'We herhalen kort de beoordelingscriteria van de Praktijkproef: alle opmaakstappen worden live gecontroleerd en voor het certificaat geldt de slaagnorm van ≥ 80%.',
        praktijk:
          'Studenten werken 50 minuten geconcentreerd en zelfstandig door de opdrachten van de Praktijkproef in de Word-simulator: koppen, lijsten, urentabel, foto met terugloop, koptekst en PDF-export.',
        reflectie:
          'Na afronding benoemen studenten welke Word-vaardigheid hen het meeste tijd gaat besparen bij schoolverslagen en welk punt ze in Niveau 3 verder willen ontwikkelen.',
        afronding:
          'Studenten met een score van ≥ 80% vullen hun naam in op het certificaatscherm, printen of bewaren het A4 PDF-certificaat en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Plan de laatste 10 minuten strak zodat ook studenten die één extra poging nodig hebben voor de 80%-grens hun PDF-certificaat rustig kunnen opslaan en inleveren.',
    },

    // =========================================================================
    // MODULE 3 — MBO Niveau 2: Microsoft Excel (n2-excel-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'excel',
      week: 1,
      title: 'Werkbladen inrichten, gegevens invoeren en celopmaak',
      subtitle:
        'Een voorraadlijst met valuta-opmaak, kolombreedtes en koprij opzetten voor Groothandel Vers & Co',
      mosRefs: ['MO-210 1.3', 'MO-210 2.2'],
      digCompRefs: ['1.3 (Niveau A)', '3.1 (Niveau A)'],
      leerdoelen: [
        'Richt een werkblad overzichtelijk in met duidelijke kolomkoppen, passende kolombreedte en logische gegevensinvoer.',
        'Past getalnotaties zoals Valuta (€) en hele getallen toe zonder eurotekens handmatig in cellen te typen.',
        'Geeft een koprij en totaalregel een verzorgde, goed leesbare celopmaak voor collega’s in het magazijn.',
      ],
      fases: {
        start:
          'We bekijken een voorraadbestand van Groothandel Vers & Co vol ####-hekjes en handmatig getypte eurotekens waardoor Excel niet meer kan rekenen.',
        uitleg:
          'De docent legt het verschil uit tussen celwaarde en getalnotatie, laat zien hoe kolombreedte #### oplost en toont een rustige koprij-opmaak.',
        praktijk:
          'Studenten ordenen in de Excel-simulator de voorraadlijst, stellen valuta- en aantalnotaties in, verbreden smalle kolommen en geven de koprij een heldere stijl.',
        reflectie:
          'Klassikaal bespreken we waarom het handmatig typen van “€ 12,50” als tekst in een bedrijfsbestand later voor rekenfouten zorgt.',
        afronding:
          'Studenten controleren alle opdrachten van Week 1, bekijken hun score en slaan hun voortgang op in het paspoort.',
      },
      docenttips:
        'Laat de fout “€ zelf typen vs. valuta-opmaak” visueel zien; zodra studenten merken dat tekst links en getallen rechts uitlijnen, spotten ze dit voortaan zelf.',
    },
    {
      level: 2,
      onderdeel: 'excel',
      week: 2,
      title: 'Basisformules bouwen met SOM, GEMIDDELDE, MIN en MAX',
      subtitle:
        'Weekomzet, laagste dagscore en gemiddelde kassabon berekenen zonder handmatig rekenen bij Webshop FietsPunt',
      mosRefs: ['MO-210 4.2'],
      digCompRefs: ['3.1 (Niveau A)', '5.1 (Niveau A)'],
      leerdoelen: [
        'Bouwt werkende Nederlandse of Engelse basisformules (=SOM/SUM, =GEMIDDELDE/AVERAGE, =MIN, =MAX) met celbereiken.',
        'Verklaart waarom een dynamische formule met celverwijzingen altijd beter is dan een handmatig ingetypt eindbedrag.',
        'Controleert of een formule direct automatisch meerekent zodra een dagomzet verandert.',
      ],
      fases: {
        start:
          'Bij Webshop FietsPunt blijkt een stagiair de weekomzet met een rekenmachine te hebben uitgerekend en ingetypt; na één retourzending klopt het hele weekverslag niet meer.',
        uitleg:
          'De docent demonstreert de opbouw van een Excel-formule (begint altijd met =, functienaam, celbereik tussen haakjes) en laat zien dat zowel NL- als EN-functies werken.',
        praktijk:
          'Studenten bouwen in de Excel-simulator formules voor totale weekomzet, gemiddelde kassabon en laagste en hoogste verkoopdag, waarbij hardgecodeerde getallen direct worden afgekeurd.',
        reflectie:
          'We testen samen wat er gebeurt als de dinsdagomzet met € 200 stijgt en bespreken waar studenten op hun BPV automatische optellingen kunnen inzetten.',
        afronding:
          'Studenten checken in de formulebalk of elke uitkomstcel echt een formule bevat en ronden Week 2 af in het Voortgangspaspoort.',
      },
      docenttips:
        'Wijs studenten erop dat ze zowel Nederlandse (=SOM) als Engelse (=SUM) functies mogen gebruiken, passend bij de taalinstelling op hun stage-laptop.',
    },
    {
      level: 2,
      onderdeel: 'excel',
      week: 3,
      title: 'Doorvoeren met de vulgreep en rekenfouten opsporen',
      subtitle:
        'Urenstaten snel doortrekken met de vulgreep en veelvoorkomende #NAAM?- en #DEEL/0!-fouten oplossen bij Techniekservice IJ',
      mosRefs: ['MO-210 2.1', 'MO-210 4.1'],
      digCompRefs: ['5.1 (Niveau A)', '3.2 (Niveau A)'],
      leerdoelen: [
        'Gebruikt de vulgreep (AutoFill) om reeksen en relatieve vermenigvuldigingsformules foutloos door te voeren.',
        'Herleidt veelvoorkomende Excel-foutcodes (#NAAM?, #DEEL/0!, #WAARDE!) tot hun concrete oorzaak.',
        'Herstelt kapotte formules in een bestaande urenstaat zonder handmatige data te verliezen.',
      ],
      fases: {
        start:
          'Een monteursurenstaat van Techniekservice IJ staat vol #NAAM?- en #DEEL/0!-meldingen vlak voor de salarisronde; studenten speuren samen naar wat er mis is gegaan.',
        uitleg:
          'De docent laat zien hoe de vulgreep relatieve celverwijzingen slim meeschuift en legt de drie meest voorkomende Excel-foutmeldingen helder uit met een kort spiekoverzicht.',
        praktijk:
          'In de Excel-simulator voeren studenten uren-maal-tariefformules door met de vulgreep en repareren zij drie defecte werkbladcellen met echte foutcodes.',
        reflectie:
          'We bespreken een vast drie-stappenplan voor als een formule op de werkvloer een foutcode geeft: klik op de cel, lees de formulebalk en controleer de verwezen cellen.',
        afronding:
          'Studenten verifiëren dat alle foutmeldingen uit het werkblad zijn verdwenen en slaan hun resultaat voor Week 3 op.',
      },
      docenttips:
        'Moedig studenten aan om foutcodes als handige hints te zien in plaats van “kapot”; #NAAM? betekent vrijwel altijd een tikfout in de functienaam.',
    },
    {
      level: 2,
      onderdeel: 'excel',
      week: 4,
      title: 'Gegevens sorteren, filteren en een eerste grafiek maken',
      subtitle:
        'Bestellingen filteren op filiaal en een duidelijke kolomgrafiek met titel plaatsen voor Magazijn Havenwest',
      mosRefs: ['MO-210 3.3', 'MO-210 5.1'],
      digCompRefs: ['1.1 (Niveau A)', '3.1 (Niveau B)'],
      leerdoelen: [
        'Sorteert een bestellijst op bedrag of datum zonder dat rijen uit elkaar getrokken worden.',
        'Past een filter toe om gericht alleen de bestellingen van één specifiek filiaal te tonen.',
        'Maakt een overzichtelijke kolomgrafiek met duidelijke grafiektitel op basis van het juiste gegevensbereik.',
      ],
      fases: {
        start:
          'De magazijnchef van Havenwest wil binnen twee minuten zien welke drie orders van filiaal West het grootst zijn en hoe de weekverkopen zich visueel verhouden.',
        uitleg:
          'De docent demonstreert veilig sorteren, gericht filteren op categorie en het selecteren van exact de juiste cellen (zonder de totaalrij!) voor een kolomgrafiek.',
        praktijk:
          'Studenten sorteren en filteren de bestellijst in de Excel-simulator en genereren een heldere kolomgrafiek met een beschrijvende Nederlandse titel.',
        reflectie:
          'We kijken samen waarom het per ongeluk meeselecteren van de totaalrij een grafiek direct onleesbaar maakt en wanneer een staaf- of kolomgrafiek het sterkst werkt.',
        afronding:
          'Studenten checken of filter, sortering en grafiektitel op groen staan en bewaren hun voortgang als voorbereiding op Week 5.',
      },
      docenttips:
        'Let erop dat studenten het verschil zien tussen filteren (rijen tijdelijk verbergen) en verwijderen; dat voorkomt paniek op de werkvloer.',
    },
    {
      level: 2,
      onderdeel: 'excel',
      week: 5,
      title: 'Praktijkproef Excel Niveau 2: Weekbudget en verkoopgrafiek',
      subtitle:
        'Een compleet afdelingsbudget opmaken, doorrekenen met basisformules, sorteren en visualiseren voor het teamoverleg',
      mosRefs: ['MO-210 2.2', 'MO-210 4.2', 'MO-210 5.1'],
      digCompRefs: ['3.1 (Niveau B)', '5.1 (Niveau B)'],
      leerdoelen: [
        'Richt een compleet afdelingsbudget in met correcte valuta-opmaak, basisformules (=SOM, =GEMIDDELDE, =MIN, =MAX) en doorgevoerde rijen.',
        'Spoort een opzettelijke formulefout op, sorteert de tabel en maakt een leesbare grafiek voor het teamoverleg.',
        'Behaalt minimaal 80% op de Praktijkproef Excel Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef Excel Niveau 2 met de opdracht van de teamleider: één foutloos weekbudget met grafiek dat direct op het scherm tijdens het teamoverleg gebruikt kan worden.',
        uitleg:
          'De docent benoemt de toetseisen van de Praktijkproef: uitsluitend echte formules (geen ingetypte eindgetallen), nul foutcodes en minimaal 80% score voor het PDF-certificaat.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de Excel-simulator: celopmaak, formules met vulgreep, foutopsporing, sorteren en grafiek.',
        reflectie:
          'Na afloop bespreken we welke Excel-handeling het meest uitdagend was en hoe studenten de formulecontrole op stage kunnen toepassen.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat met ROCvA-huisstijl en leveren dit in bij de Canvas LMS-opdracht.',
      },
      docenttips:
        'Moedig studenten aan om na het invullen van elke formule even één invoergetal mentaal te checken: beweegt de formule mee, dan zit de logica goed.',
    },

    // =========================================================================
    // MODULE 4 — MBO Niveau 2: Microsoft PowerPoint (n2-powerpoint-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'powerpoint',
      week: 1,
      title: 'Dia-indelingen kiezen en een heldere presentatiestructuur bouwen',
      subtitle:
        'Een korte kennismakingspresentatie met titel-, inhouds- en tweecolomsdia opzetten voor je BPV-bedrijf',
      mosRefs: ['MO-310 2.1', 'MO-310 3.1'],
      digCompRefs: ['3.1 (Niveau A)', '2.1 (Niveau A)'],
      leerdoelen: [
        'Kiest passende dia-indelingen (Titeldia, Titel en inhoud, Twee inhoud) voor de opbouw van een presentatie.',
        'Voegt dia’s toe, wijzigt de diavolgorde en vult de juiste tekstvakken met heldere koppen.',
        'Bouwt een logische begin-midden-eindstructuur die het publiek in één oogopslag meeneemt.',
      ],
      fases: {
        start:
          'We bekijken twee korte stage-introducties: één met een duidelijke opbouw en één chaotische stapel losse tekstvakken, en bespreken wat een publiek onthoudt.',
        uitleg:
          'De docent toont hoe vaste dia-indelingen in PowerPoint automatisch voor consistente marges en leesbare titels zorgen en hoe je dia’s in de miniatuurbalk herordent.',
        praktijk:
          'Studenten bouwen in de PowerPoint-simulator een kennismakingspresentatie van vier dia’s met passende indelingen, logische volgorde en duidelijke diatitels.',
        reflectie:
          'We bespreken wanneer je op stage of school een korte presentatie geeft en waarom een sterke openings- en slotdia essentieel zijn.',
        afronding:
          'Studenten controleren hun diastructuur via de checklist en registreren hun voortgang voor Week 1.',
      },
      docenttips:
        'Leer studenten direct om de knop “Indeling” te gebruiken in plaats van steeds handmatig nieuwe tekstvakken op een lege dia te tekenen.',
    },
    {
      level: 2,
      onderdeel: 'powerpoint',
      week: 2,
      title: 'Leesbare teksten, contrast en afbeeldingen op dia’s',
      subtitle:
        'Volgepropte tekstdia’s omzetten naar bondige kernpunten met scherpe foto’s en leesbaar contrast bij Wijkteam West',
      mosRefs: ['MO-310 3.1', 'MO-310 3.3'],
      digCompRefs: ['3.2 (Niveau A)', '3.3 (Niveau A)'],
      leerdoelen: [
        'Kort lange lappen tekst in tot maximaal vijf bondige kernpunten met voldoende lettergrootte voor achter in de zaal.',
        'Herstelt slecht kleurcontrast tussen tekst en achtergrond zodat elke dia toegankelijk leesbaar blijft.',
        'Voegt een rechtenvrije, passende afbeelding met korte bronvermelding toe zonder vervorming.',
      ],
      fases: {
        start:
          'We projecteren een “foute voorbeelddia” van Wijkteam West met 120 woorden in gele letters op een lichte achtergrond en ervaren samen waarom niemand meer luistert.',
        uitleg:
          'De docent legt de 5×5-vuistregel, hoog kleurcontrast en het respecteren van auteursrecht bij afbeeldingen uit aan de hand van praktische voorbeelden.',
        praktijk:
          'In de PowerPoint-simulator snoeien studenten tekstdia’s terug naar korte bullets, verhogen het contrast en plaatsen scherpe, rechtenvrije beelden op een evenwichtige positie.',
        reflectie:
          'Studenten geven elkaar één tip over hoe een beeld het verhaal van een spreker versterkt in plaats van alleen maar opvulling te zijn.',
        afronding:
          'Studenten lopen de contrast- en leesbaarheidschecks na en slaan Week 2 op in hun voortgangspaspoort.',
      },
      docenttips:
        'Wijs op de valkuil “uitrekken aan de zijkant van een foto”; laat zien dat schalen altijd vanuit een hoekpunt gebeurt om vervormde gezichten te voorkomen.',
    },
    {
      level: 2,
      onderdeel: 'powerpoint',
      week: 3,
      title: 'Vormen, tabellen en nette uitlijning gebruiken',
      subtitle:
        'Een processtappenplan met uitgelijnde vormen en een overzichtelijke tabel samenstellen voor Facilitair Beheer Campus',
      mosRefs: ['MO-310 3.4', 'MO-310 3.5', 'MO-310 4.1'],
      digCompRefs: ['3.1 (Niveau A)', '3.2 (Niveau A)'],
      leerdoelen: [
        'Bouwt een visueel stappenplan met vormen en pijlen in plaats van alleen platte tekst.',
        'Lijnt meerdere objecten strak uit met de uitlijnfuncties zodat een dia professioneel oogt.',
        'Presenteert kerngegevens in een beknopte, rustig opgemaakte PowerPoint-tabel.',
      ],
      fases: {
        start:
          'Facilitair Beheer Campus wil het nieuwe meldproces voor kapotte apparatuur op één heldere infodia tonen; we bespreken waarom visuele blokken sneller werken dan tekst.',
        uitleg:
          'De docent laat zien hoe je vormen toevoegt, uitlijnt (Boven/Midden uitlijnen, Horizontaal verdelen) en wanneer je een kleine compacte tabel op een dia zet.',
        praktijk:
          'Studenten ontwerpen in de PowerPoint-simulator een driestappen-procesdiagram met uitgelijnde vormen en bouwen daarnaast een compacte contacttabel op de vervolgdia.',
        reflectie:
          'We bekijken twee studentresultaten op het scherm en benoemen waarom strakke uitlijning direct een verzorgde, betrouwbare indruk maakt op opdrachtgevers.',
        afronding:
          'Studenten verifiëren alle vorm-, uitlijn- en tabelchecks en slaan Week 3 op.',
      },
      docenttips:
        'Laat studenten bewust zien dat de knop “Uitlijnen” sneller en preciezer werkt dan op het oog met de muis schuiven.',
    },
    {
      level: 2,
      onderdeel: 'powerpoint',
      week: 4,
      title: 'Rustige dia-overgangen en sprekersnotities toevoegen',
      subtitle:
        'Professionele overgangen kiezen zonder afleiding en korte spreeknotities schrijven voor een klantpresentatie bij Bakkerij De Molen',
      mosRefs: ['MO-310 1.3', 'MO-310 5.1'],
      digCompRefs: ['2.2 (Niveau A)', '5.2 (Niveau A)'],
      leerdoelen: [
        'Past één rustige, consistente dia-overgang toe op de presentatie in plaats van drukke kermiseffecten.',
        'Schrijft korte, ondersteunende sprekersnotities onder elke dia zodat de dia zelf overzichtelijk blijft.',
        'Controleert de weergave en deelt de presentatie op een nette manier met collega’s.',
      ],
      fases: {
        start:
          'We bekijken een korte clip met overdreven draaiende en stuiterende overgangen bij Bakkerij De Molen en bespreken waarom zulke effecten het publiek afleiden van de boodschap.',
        uitleg:
          'De docent demonstreert rustige zakelijke overgangen (Vervagen, Duwen) met “Overal toepassen” en laat zien hoe sprekersnotities je helpen vrij te presenteren zonder voor te lezen.',
        praktijk:
          'In de PowerPoint-simulator vervangen studenten drukke overgangen door één uniforme zakelijke overgang en schrijven zij kernachtige sprekersnotities bij elke klantdia.',
        reflectie:
          'In tweetallen oefenen studenten één minuut presenteren met gebruik van hun eigen sprekersnotities en bespreken wat dit met hun zelfvertrouwen doet.',
        afronding:
          'Studenten checken de voortgang van Week 4 en bereiden zich voor op de PowerPoint-praktijkproef.',
      },
      docenttips:
        'Tip voor onzekere sprekers: sprekersnotities mogen korte steekwoorden zijn, geen hele zinnen — zo blijf je oogcontact houden met het publiek.',
    },
    {
      level: 2,
      onderdeel: 'powerpoint',
      week: 5,
      title: 'Praktijkproef PowerPoint Niveau 2: Stagepresentatie opleveren',
      subtitle:
        'Een complete vijf-diapresentatie met consistente indeling, tabel, afbeelding, overgang en sprekersnotities opleveren',
      mosRefs: ['MO-310 2.1', 'MO-310 3.5', 'MO-310 5.1'],
      digCompRefs: ['3.1 (Niveau B)', '5.4 (Niveau A)'],
      leerdoelen: [
        'Stelt zelfstandig een vijf-diapresentatie samen met passende indelingen, goed contrast, afbeelding en tabel.',
        'Past consistente uitlijning, rustige overgang en bruikbare sprekersnotities foutloos toe.',
        'Behaalt minimaal 80% op de Praktijkproef PowerPoint Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef PowerPoint Niveau 2 met de eindopdracht: een kant-en-klare BPV-stagepresentatie voor de terugkomdag op school.',
        uitleg:
          'De docent zet de kwaliteitseisen van de Praktijkproef nog één keer naast elkaar en herhaalt dat een score van ≥ 80% het officiële PDF-certificaat vrijspeelt.',
        praktijk:
          'Studenten voltooien 50 minuten zelfstandig de Praktijkproef in de PowerPoint-simulator: indelingen kiezen, tekst inkorten, beeld en tabel uitlijnen, overgang en sprekersnotities.',
        reflectie:
          'Studenten benoemen welk onderdeel van presenteren in PowerPoint zij het sterkst beheersen en waar ze bij een volgende presentatie extra op gaan letten.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren het bewijs direct in via Canvas LMS.',
      },
      docenttips:
        'Laat studenten vóór het afronden alle vijf dia’s nog één keer snel doorlopen in de miniatuurbalk om te controleren of titel, contrast en overgang overal kloppen.',
    },

    // =========================================================================
    // MODULE 5 — MBO Niveau 2: Microsoft Outlook (n2-outlook-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'outlook',
      week: 1,
      title: 'Professioneel e-mailen met duidelijke onderwerpregel en handtekening',
      subtitle:
        'Een zakelijke e-mail met vaste handtekening en correcte aanhef versturen namens de receptie van Amstel Advies',
      mosRefs: ['MO-400 2.1', 'MO-400 1.2'],
      digCompRefs: ['2.1 (Niveau A)', '2.6 (Niveau A)'],
      leerdoelen: [
        'Stelt een vaste zakelijke e-mailhandtekening in met naam, functie en bedrijfsgegevens.',
        'Formuleert een concrete onderwerpregel waarmee de ontvanger direct weet waar de mail over gaat.',
        'Verstuurt een verzorgde e-mail met passende aanhef, heldere boodschap en professionele afsluiting.',
      ],
      fases: {
        start:
          'We bekijken drie echte inkomende mails bij de receptie van Amstel Advies zonder onderwerp of afzendergegevens en bespreken welke indruk dat maakt op klanten.',
        uitleg:
          'De docent laat zien hoe je in Outlook een professionele handtekening instelt en geeft voorbeelden van sterke versus vage onderwerpregels.',
        praktijk:
          'Studenten richten in de Outlook-simulator hun receptiehandtekening in en stellen twee zakelijke klantmails op met een scherp onderwerp en beleefde toon.',
        reflectie:
          'We bespreken hoe je e-mailhandtekening en schrijfstijl onderdeel zijn van je professionele digitale identiteit tijdens je stage.',
        afronding:
          'Studenten controleren hun verstuurde mails op de controlelijst en leggen hun voortgang voor Week 1 vast.',
      },
      docenttips:
        'Laat studenten het verschil horen tussen “vraagje” en “Bevestiging afspraak donderdag 14:00 uur” als onderwerp; dat blijft direct hangen.',
    },
    {
      level: 2,
      onderdeel: 'outlook',
      week: 2,
      title: 'Bijlagen controleren en veilig omgaan met Aan, CC en BCC',
      subtitle:
        'Een klantenbericht versturen met BCC zonder e-mailadressen te lekken en de juiste PDF-bijlage toevoegen bij Autoservice West',
      mosRefs: ['MO-400 2.1', 'MO-400 2.2'],
      digCompRefs: ['2.2 (Niveau A)', '4.2 (Niveau A)'],
      leerdoelen: [
        'Past Aan, CC en BCC correct toe zodat externe klantadressen niet zichtbaar zijn voor elkaar (AVG).',
        'Voegt de juiste bestandsbijlage toe en controleert bestandsnaam en bestandsformaat vóór verzending.',
        'Voorkomt datalekken door adressen en bijlagen systematisch te dubbelchecken vóór het klikken op Verzenden.',
      ],
      fases: {
        start:
          'Bij Autoservice West zijn per ongeluk 45 klantmailadressen in het Aan-veld gezet voor een winterbandenactie; we bespreken waarom dat direct een AVG-datalek is.',
        uitleg:
          'De docent legt helder het verschil uit tussen Aan (actie), CC (meelezen intern) en BCC (privacy bij externe groepen) en demonstreert een veilige bijlagecontrole.',
        praktijk:
          'In de Outlook-simulator sturen studenten een actiemail aan meerdere klanten via BCC, zetten een collega in CC en koppelen de juiste wintercheck-PDF in plaats van een intern kladbestand.',
        reflectie:
          'Studenten bedenken twee situaties uit hun eigen opleiding of BPV waarin BCC verplicht is en hoe ze voorkomen dat ze de verkeerde bijlage meesturen.',
        afronding:
          'Studenten controleren of alle privacy- en bijlagecontroles op groen staan en slaan Week 2 op.',
      },
      docenttips:
        'Het ezelsbruggetje “BCC = Blind / Beschermt Contacten” werkt bij MBO Niveau 2 uitstekend om de AVG-regel direct paraat te houden.',
    },
    {
      level: 2,
      onderdeel: 'outlook',
      week: 3,
      title: 'Postvak ordenen met mappen en antwoorden zonder fouten',
      subtitle:
        'Inkomende werkmail sorteren in projectmappen en het verschil tussen Beantwoorden en Allen beantwoorden correct toepassen',
      mosRefs: ['MO-400 2.3'],
      digCompRefs: ['1.3 (Niveau A)', '2.1 (Niveau A)'],
      leerdoelen: [
        'Maakt overzichtelijke submappen aan in Outlook en verplaatst afgehandelde e-mails naar de juiste map.',
        'Kiest bewust tussen Beantwoorden, Allen beantwoorden en Doorsturen afhankelijk van de ontvangers.',
        'Houdt het Postvak IN overzichtelijk zodat dringende werkberichten niet ondersneeuwen.',
      ],
      fases: {
        start:
          'We bekijken een beruchte “Allen beantwoorden”-mailstorm op kantoor en een inbox met 400 ongesorteerde berichten om te zien hoeveel tijd rommelig mailbeheer kost.',
        uitleg:
          'De docent laat zien hoe je mappen maakt, berichten verplaatst (met slepen of 2-tiks verplaatsen) en wanneer Allen beantwoorden wel of juist absoluut niet gepast is.',
        praktijk:
          'Studenten ordenen in de Outlook-simulator een volle ochtendinbox in mappen voor Facturen, Roosters en Klanten en beantwoorden drie berichten met exact de juiste antwoordknop.',
        reflectie:
          'Klassikaal bespreken we het risico van een geïrriteerde opmerking doorsturen of op “Allen beantwoorden” klikken en hoe je een rustige inbox-routine opbouwt.',
        afronding:
          'Studenten verifiëren dat alle mappen en antwoorden goed zijn verwerkt en slaan hun resultaat voor Week 3 op.',
      },
      docenttips:
        'Herinner iPad- en touch-gebruikers eraan dat elk sleepdoel in de Outlook-simulator ook via selecteren en de knop “Verplaats naar map” werkt.',
    },
    {
      level: 2,
      onderdeel: 'outlook',
      week: 4,
      title: 'Afspraken plannen in de agenda en phishingmails herkennen',
      subtitle:
        'Een stagegesprek met herinnering inplannen zonder dubbele boeking en verdachte factuurmails veilig rapporteren',
      mosRefs: ['MO-400 3.1', 'Zelfverzekerd Digitaal'],
      digCompRefs: ['4.1 (Niveau A)', '1.2 (Niveau A)'],
      leerdoelen: [
        'Plant een afspraak met juiste datum, begin- en eindtijd, locatie en herinnering zonder dubbele boeking.',
        'Inspecteert afzenderadres, linkbestemming en urgentiedruk om phishingmails betrouwbaar te onderscheiden van echte mail.',
        'Rapporteert verdachte berichten via de juiste meldknop in plaats van ze te beantwoorden of bijlagen te openen.',
      ],
      fases: {
        start:
          'Studenten onderzoeken een valse “spoedfactuur” naast een echte uitnodiging voor een stagegesprek en noemen drie signalen waarmee je direct het verschil ziet.',
        uitleg:
          'De docent demonstreert hoe je in de Outlook-agenda vrije tijdblokken leest, een herinnering instelt en hoe je veilig een phishingmail controleert zonder te klikken.',
        praktijk:
          'In de Outlook-simulator plannen studenten twee afspraken in open tijdsloten met locatie en herinnering en ontmaskeren en rapporteren zij verdachte phishingberichten.',
        reflectie:
          'We bespreken wat je op je BPV doet als je denkt dat een collega toch op een phishinglink heeft geklikt (direct melden, niet verzwijgen).',
        afronding:
          'Studenten checken hun foutenteller bij de phishingcontrole en sluiten Week 4 af als opstap naar de praktijkproef.',
      },
      docenttips:
        'Laat studenten altijd eerst het echte domein achter de @-apenstaart voorlezen; een valse naam met een vreemd domein valt dan meteen door de mand.',
    },
    {
      level: 2,
      onderdeel: 'outlook',
      week: 5,
      title: 'Praktijkproef Outlook Niveau 2: Ochtenddienst aan de balie',
      subtitle:
        'Een volle werkinbox afhandelen: phishing melden, mail ordenen, BCC-bericht sturen en twee afspraken foutloos inplannen',
      mosRefs: ['MO-400 2.1', 'MO-400 2.3', 'MO-400 3.1'],
      digCompRefs: ['2.1 (Niveau B)', '4.1 (Niveau A)'],
      leerdoelen: [
        'Handelt een realistische balie-inbox integraal af met mappenordening, veilige BCC-mail en correcte bijlage.',
        'Blokkeert en meldt verdachte phishingmails foutloos en plant twee afspraken zonder agendaconflict.',
        'Behaalt minimaal 80% op de Praktijkproef Outlook Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Outlook Niveau 2 met de baliecasus: om 08:30 uur wacht een volle inbox met echte klantvragen, agendaverzoeken en een sluwe phishingmail.',
        uitleg:
          'De docent legt het verloop van de Praktijkproef uit en benadrukt dat veilig werken (geen BCC-lek, geen klik op phishing) zwaar meeweegt voor de slaagnorm van ≥ 80%.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig door alle balie-opdrachten in de Outlook-simulator tot inbox, uitgaande mail, phishingmeldingen en agenda volledig op orde zijn.',
        reflectie:
          'Na de Praktijkproef reflecteren studenten op hoe zij onder tijdsdruk rustig blijven controleren op afzenders, bijlagen en dubbele afspraken.',
        afronding:
          'Studenten met een score van ≥ 80% vullen hun naam in, bewaren of printen het A4 PDF-certificaat en leveren het direct in bij de Canvas LMS-opdracht.',
      },
      docenttips:
        'Wijs studenten erop dat rustig lezen sneller is dan snel klikken: één verkeerde klik op een phishingbijlage kost direct strafpunten op de foutenteller.',
    },

    // =========================================================================
    // MODULE 6 — MBO Niveau 2: OneDrive & SharePoint (n2-onedrive-sharepoint-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'onedrive-sharepoint',
      week: 1,
      title: 'Logische mappenstructuur bouwen in OneDrive',
      subtitle:
        'Losse stage- en werkdocumenten ordenen in een heldere mappenboom voor Administratiekantoor Amstel',
      mosRefs: ['MS Learn M365 Productivity'],
      digCompRefs: ['1.3 (Niveau A)', '5.2 (Niveau A)'],
      leerdoelen: [
        'Ontwerpt een logische hoofd- en submappenstructuur in OneDrive op basis van klant, jaar of project.',
        'Past weergave- en sorteervoorkeuren in de cloudverkenner aan om bestanden sneller terug te vinden.',
        'Plaatst bestaande losse documenten op de juiste plek zodat nieuwe collega’s niet hoeven te zoeken.',
      ],
      fases: {
        start:
          'We openen een overvolle OneDrive-hoofdmap van Administratiekantoor Amstel met 35 losse bestanden en meten hoe lang het duurt om één factuur terug te vinden.',
        uitleg:
          'De docent laat zien hoe je een overzichtelijke mappenboom opbouwt (maximaal drie lagen diep) en hoe je lijstweergave en sortering op wijzigingsdatum instelt.',
        praktijk:
          'Studenten bouwen in de OneDrive-simulator een gestructureerde mappenboom voor Klanten, Administratie en Stage en verplaatsen alle losse bestanden netjes.',
        reflectie:
          'Klassikaal vergelijken we twee mappenstructuren en bespreken we waarom te veel lege of diep geneste mappen op stage juist onhandig zijn.',
        afronding:
          'Studenten controleren alle mappen- en weergavevinkjes en slaan hun resultaat voor Week 1 op in het Voortgangspaspoort.',
      },
      docenttips:
        'Laat studenten direct op de sorteerknoppen klikken (Naam, Gewijzigd) — veel MBO-studenten kennen die standaardfunctie nog niet.',
    },
    {
      level: 2,
      onderdeel: 'onedrive-sharepoint',
      week: 2,
      title: 'Eenduidige bestandsnamen kiezen en bestanden verplaatsen',
      subtitle:
        "Chaosbestanden zoals 'definitief2_echt.docx' hernoemen volgens vaste datumnotatie en naar de juiste map verplaatsen",
      mosRefs: ['MS Learn M365 Productivity'],
      digCompRefs: ['1.3 (Niveau A)', '1.1 (Niveau A)'],
      leerdoelen: [
        'Hernoemt onduidelijke bestanden volgens een vaste naamconventie (JJJJ-MM-DD_Onderwerp_Versie).',
        'Gebruikt de zoek- en filterbalk in OneDrive om een specifiek bestand binnen enkele seconden op te sporen.',
        'Verplaatst hernoemde documenten zonder kopieën achter te laten naar de juiste doelmap.',
      ],
      fases: {
        start:
          'Op het bord staan vijf versies naast elkaar: offerte_nieuw.docx, offerte_def.docx en offerte_echt_laatste.docx; studenten raden welke naar de klant moet en ontdekken het risico.',
        uitleg:
          'De docent legt de voordelen van ISO-datumnotatie (JJJJ-MM-DD) uit voor automatisch chronologisch sorteren en demonstreert slim zoeken en verplaatsen.',
        praktijk:
          'In de OneDrive-simulator sporen studenten verstopte bestanden op, hernoemen zij ze volgens de bedrijfsregel zonder verboden tekens en zetten elk bestand in de goede map.',
        reflectie:
          'We bespreken welke verboden tekens (/ \\ : * ? ") foutmeldingen geven bij opslaan en welke naamconventie studenten voor hun eigen BPV-map gaan gebruiken.',
        afronding:
          'Studenten controleren dat geen enkel chaosbestand meer over is en leggen Week 2 vast in het voortgangsoverzicht.',
      },
      docenttips:
        'Laat op het scherm direct zien dat 2026-03-09 automatisch netjes vóór 2026-11-02 sorteert, terwijl 9-3-2026 door elkaar husselt.',
    },
    {
      level: 2,
      onderdeel: 'onedrive-sharepoint',
      week: 3,
      title: 'Veilig een link delen met alleen lezen of bewerken',
      subtitle:
        "Een dienstrooster delen met directe collega's zonder de optie 'Iedereen met de link kan bewerken' open te zetten",
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['2.2 (Niveau A)', '4.2 (Niveau A)'],
      leerdoelen: [
        'Kiest bij het delen van een cloudlink bewust de juiste doelgroep (Specifieke personen of Personen binnen de organisatie).',
        'Stelt het juiste machtigingsniveau in (Alleen weergeven versus Kan bewerken) passend bij het doel van het document.',
        'Voorkomt datalekken door de gevaarlijke optie “Iedereen met de link kan bewerken” voor interne bestanden te blokkeren.',
      ],
      fases: {
        start:
          'Een openbaar gedeeld dienstrooster met telefoonnummers van collega’s belandt bij een buitenstaander; we analyseren welke ene verkeerde vink dit veroorzaakte.',
        uitleg:
          'De docent licht het deeldialoog in OneDrive stap voor stap toe en laat het verschil zien tussen Alleen weergeven (rooster lezen) en Kan bewerken (samen aan een verslag werken).',
        praktijk:
          'Studenten configureren in de OneDrive-simulator veilige deellinks voor drie werkscenario’s en herstellen een te ruim gedeeld personeelsbestand naar veilige rechten.',
        reflectie:
          'We bespreken twee praktijksituaties op stage: wanneer geef je een stagebegeleider alleen leesrechten en wanneer juist bewerkrechten?',
        afronding:
          'Studenten controleren of alle AVG-deelcontroles geslaagd zijn zonder waarschuwingen en slaan Week 3 op.',
      },
      docenttips:
        'Laat de foutfeedback op “Iedereen met de link kan bewerken” klassikaal één keer voorbijkomen zodat iedereen de gevaren van anonieme bewerklinks direct herkent.',
    },
    {
      level: 2,
      onderdeel: 'onedrive-sharepoint',
      week: 4,
      title: 'Werken in een gedeelde SharePoint-map en de Prullenbak gebruiken',
      subtitle:
        'Het verschil tussen eigen OneDrive en team-SharePoint toepassen en een gewist leveringsdocument terughalen',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['1.3 (Niveau B)', '5.1 (Niveau A)'],
      leerdoelen: [
        'Onderscheidt persoonlijke werkbestanden (OneDrive) van gezamenlijke afdelingsdocumenten (SharePoint-bibliotheek).',
        'Slaat een gezamenlijk leveringsdocument direct op in de juiste gedeelde teammap in plaats van lokaal.',
        'Herstelt een per ongeluk verwijderd bestand veilig uit de cloud-Prullenbak naar de oorspronkelijke locatie.',
      ],
      fases: {
        start:
          'Een vertrekkende stagiair had alle klantafspraken alleen op de eigen OneDrive staan en een collega wiste per ongeluk de pakbon; we bekijken wat er dan misgaat.',
        uitleg:
          'De docent tekent het simpele verschil op het bord: OneDrive = jouw eigen kluisje, SharePoint = de gezamenlijke teamkast, en demonstreert herstel vanuit de Prullenbak.',
        praktijk:
          'In de OneDrive/SharePoint-simulator verplaatsen studenten teamdocumenten naar de SharePoint-bibliotheek en halen zij een gewiste leveringsbon foutloos terug uit de Prullenbak.',
        reflectie:
          'Studenten bespreken hoe lang gewiste bestanden in de Prullenbak blijven staan en waarom je na een stage-overdracht altijd checkt of teamfiles in SharePoint staan.',
        afronding:
          'Studenten verifiëren alle herstel- en bibliotheekmissies en bereiden zich voor op de praktijkproef van Week 5.',
      },
      docenttips:
        'De metafoor “OneDrive = eigen bureau/kluisje, SharePoint = afdelingskast” blijft bij alle MBO-niveaus direct hangen.',
    },
    {
      level: 2,
      onderdeel: 'onedrive-sharepoint',
      week: 5,
      title: 'Praktijkproef OneDrive & SharePoint Niveau 2: Digitale projectmap inrichten',
      subtitle:
        'Een complete projectmap bouwen, bestanden correct hernoemen, veilig met leesrechten delen en een verwijderd bestand herstellen',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['1.3 (Niveau B)', '2.2 (Niveau B)', '4.2 (Niveau A)'],
      leerdoelen: [
        'Richt zelfstandig een nette projectmap in SharePoint in met consistente bestandsnamen volgens datumconventie.',
        'Stelt AVG-veilige leesrechten in voor collega’s en herstelt een verdwenen projectbestand uit de Prullenbak.',
        'Behaalt minimaal 80% op de Praktijkproef OneDrive & SharePoint Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef OneDrive & SharePoint Niveau 2: een nieuw afdelingsproject start maandag en jij richt de volledige digitale werkomgeving veilig en netjes in.',
        uitleg:
          'De docent herhaalt de beoordelingspunten van de Praktijkproef: structuur, bestandsnamen, veilige rechten zonder over-sharing, herstel en de slaagnorm van ≥ 80%.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle opdrachten van de Praktijkproef in de OneDrive/SharePoint-simulator tot elk controlepunt groen kleurt.',
        reflectie:
          'Na afloop bespreken studenten welke fout bij cloudbeheer het gevaarlijkst is op een BPV-plek en hoe zij die nu standaard voorkomen.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS.',
      },
      docenttips:
        'Wijs studenten er vóór de start op dat ze de deelrechten pas bevestigen nadat ze zowel doelgroep als Alleen lezen/Bewerken hebben gecontroleerd.',
    },

    // =========================================================================
    // MODULE 7 — MBO Niveau 2: Microsoft Teams (n2-teams-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'teams',
      week: 1,
      title: 'De juiste teams en kanalen kiezen op de werkvloer',
      subtitle:
        'Vragen en meldingen plaatsen in het passende kanaal in plaats van alles in Algemeen te zetten bij Havenlogistiek Westpoort',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.1 (Niveau A)', '1.1 (Niveau A)'],
      leerdoelen: [
        'Navigeert doelgericht tussen meerdere teams en kanalen op basis van onderwerp en doelgroep.',
        'Zoekt eerdere werkafspraken gericht terug binnen het juiste kanaal zonder collega’s dubbel te vragen.',
        'Plaatst een concrete, duidelijke werkmelding in het passende subkanaal in plaats van in Algemeen.',
      ],
      fases: {
        start:
          'Bij Havenlogistiek Westpoort raken urgente storingen kwijt omdat iedereen verjaardagen, roostervragen en schademeldingen door elkaar in Algemeen zet.',
        uitleg:
          'De docent legt de structuur Team → Kanaal → Gesprek uit en laat zien wanneer je een 1-op-1-chat kiest en wanneer een openbaar teamkanaal.',
        praktijk:
          'Studenten zoeken in de Teams-simulator een eerder roosterbericht op en plaatsen drie verschillende werkmeldingen elk in het exact passende teamkanaal.',
        reflectie:
          'We bespreken welke kanalen studenten in hun eigen opleiding of stagebedrijf kennen en hoe je voorkomt dat belangrijke berichten ondergesneeuwd raken.',
        afronding:
          'Studenten controleren hun kanaalkeuzes op de live checklist en bewaren Week 1 in het voortgangsoverzicht.',
      },
      docenttips:
        'Vraag studenten bij elke casus hardop: “Wie moet dit lezen, en wie hoeft hier juist niet door gestoord te worden?”',
    },
    {
      level: 2,
      onderdeel: 'teams',
      week: 2,
      title: 'Reageren binnen een gespreksthread en zakelijke chatetiquette',
      subtitle:
        'Netjes antwoorden in de lopende thread in plaats van losse berichten starten en professioneel chatten met collega’s',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.4 (Niveau A)', '2.2 (Niveau A)'],
      leerdoelen: [
        'Reageert consequent via de knop Beantwoorden binnen de bestaande gespreksthread.',
        'Schrijft duidelijke, beleefde en volledige chatberichten in plaats van tien losse “hoi”-meldingen achter elkaar.',
        'Gebruikt reacties (zoals duimpje of vinkje) slim om een bericht te bevestigen zonder een kanaal te vervuilen.',
      ],
      fases: {
        start:
          'We laten een screenshot zien van een Teams-kanaal vol losse reacties zoals “oké”, “ik kom eraan” en “welke zaal?” zonder enige samenhang.',
        uitleg:
          'De docent demonstreert het verschil tussen “Nieuw bericht starten” en “Beantwoorden” en bespreekt drie gouden regels van zakelijke chatetiquette.',
        praktijk:
          'In de Teams-simulator beantwoorden studenten lopende teamvragen in de juiste thread, bundelen zij een vraag netjes in één bericht en geven zij een bevestigingsreactie.',
        reflectie:
          'Klassikaal bespreken we waarom het sturen van één los bericht “Hoi” gevolgd door minuten stilte op de werkvloer onrust geeft bij drukke collega’s.',
        afronding:
          'Studenten checken hun foutenteller voor per ongeluk gestarte losse berichten en slaan Week 2 op.',
      },
      docenttips:
        'Laat de bekende “No Hello”-regel kort terugkomen: groet én stel je vraag direct in één helder bericht.',
    },
    {
      level: 2,
      onderdeel: 'teams',
      week: 3,
      title: 'Bestanden openen en samenwerken in het tabblad Bestanden',
      subtitle:
        'Een gedeeld dienstenoverzicht vinden in het kanaaltabblad Bestanden zonder losse kopieën rond te mailen',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.4 (Niveau A)', '1.3 (Niveau A)'],
      leerdoelen: [
        'Vindt en opent gedeelde teamdocumenten via het tabblad Bestanden binnen het juiste Teams-kanaal.',
        'Koppelt een gedeeld bestand uit het kanaal aan een bericht in plaats van losse dubbele bijlagen te uploaden.',
        'Werkt een gezamenlijke taaklijst bij in één centrale versie zodat alle collega’s dezelfde stand zien.',
      ],
      fases: {
        start:
          'Drie collega’s hebben elk hun eigen gedownloade kopie van het dienstenrooster aangepast en rondgemaild; we zien direct hoe versiechaos ontstaat.',
        uitleg:
          'De docent legt uit dat het tabblad Bestanden in Teams direct gekoppeld is aan SharePoint en laat zien hoe je in één centrale versie samenwerkt.',
        praktijk:
          'Studenten openen in de Teams-simulator het tabblad Bestanden, werken het gedeelde overzicht bij en verwijzen collega’s in de thread naar dat ene centrale bestand.',
        reflectie:
          'We bespreken hoeveel tijd en misverstanden samenwerken in één cloudbestand scheelt tijdens drukke stageprojecten.',
        afronding:
          'Studenten controleren alle vinkjes voor bestanden en samenwerking en ronden Week 3 af.',
      },
      docenttips:
        'Benadruk dat “Downloaden en opnieuw mailen” in Teams bijna altijd een stap terug is; werken in het tabblad Bestanden houdt één waarheid in stand.',
    },
    {
      level: 2,
      onderdeel: 'teams',
      week: 4,
      title: 'Professioneel deelnemen aan een Teams-vergadering',
      subtitle:
        'Op tijd toetreden, microfoon dempen, hand opsteken en de juiste schermweergave kiezen tijdens een digitaal werkoverleg',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.1 (Niveau A)', '2.6 (Niveau A)'],
      leerdoelen: [
        'Controleert audio-, camera- en achtergrondinstellingen nog vóór het deelnemen aan een online vergadering.',
        'Dempt de microfoon bij niet-spreken, gebruikt Hand opsteken bij vragen en zet de vergaderchat gepast in.',
        'Presenteert zich verzorgd en professioneel zodat de eigen digitale uitstraling past bij de beroepspraktijk.',
      ],
      fases: {
        start:
          'We bespreken een herkenbare online meeting met galmende microfoons, storende achtergronden en mensen die door elkaar praten.',
        uitleg:
          'De docent loopt het voorbereidingsscherm (pre-join) en de belangrijkste vergaderknoppen in Teams langs (Dempen, Camera, Hand opsteken, Chat, Verlaten).',
        praktijk:
          'In de Teams-simulator doorlopen studenten een volledig online werkoverleg: gedempt binnenkomen, achtergrond vervagen, hand opsteken, vraag stellen en netjes afsluiten.',
        reflectie:
          'Studenten bespreken waarom camera aan bij een klein stagegesprek vertrouwen wekt en wat je doet als je internetverbinding wegvalt.',
        afronding:
          'Studenten verifiëren alle vergaderhandelingen en slaan Week 4 op als opstap naar de praktijkproef.',
      },
      docenttips:
        'Laat studenten het belang van “microfoon uit zodra je niet praat” koppelen aan eigen ervaring met achtergrondgeluid in de klas of op kantoor.',
    },
    {
      level: 2,
      onderdeel: 'teams',
      week: 5,
      title: 'Praktijkproef Teams Niveau 2: Samenwerken in een teamdienst',
      subtitle:
        'Een complete teamcommunicatieronde uitvoeren: juiste kanaal, thread-reactie, gedeeld bestand bijwerken en vergaderknoppen goed bedienen',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.4 (Niveau B)', '2.1 (Niveau B)'],
      leerdoelen: [
        'Combineert kanaalkeuze, thread-reactie en zakelijke chatetiquette foutloos tijdens een drukke teamdienst.',
        'Werkt een centraal bestand bij in het tabblad Bestanden en neemt professioneel deel aan de afsluitende online briefing.',
        'Behaalt minimaal 80% op de Praktijkproef Teams Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Teams Niveau 2 met een volledige werkdag in het teamkanaal: van ochtendmelding en bestandswijziging tot online middagbriefing.',
        uitleg:
          'De docent benoemt de kernregels van de Praktijkproef (juiste kanaal, altijd in de thread reageren, niet downloaden/rondmailen, nette vergaderbediening) en de ≥ 80% norm.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig alle Praktijkproef-missies in de Teams-simulator af tot elke teamtaak foutloos is voltooid.',
        reflectie:
          'Na afloop bespreken we welke Teams-gewoonte studenten direct morgen in hun school- of BPV-team gaan toepassen.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat met ROCvA-logo en leveren dit in via Canvas LMS.',
      },
      docenttips:
        'Check bij studenten met een foutmelding vooral of ze niet per ongeluk een nieuw gesprek zijn gestart in plaats van in de thread te antwoorden.',
    },

    // =========================================================================
    // MODULE 8 — MBO Niveau 2: OneNote, Forms & Planner (n2-onenote-forms-planner-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'onenote-forms-planner',
      week: 1,
      title: 'Digitaal notitieblok bijhouden in OneNote',
      subtitle:
        'Secties en pagina’s aanmaken voor je BPV-logboek met duidelijke dagnotities bij Installatiebedrijf Noordzee',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['1.3 (Niveau A)', '3.1 (Niveau A)'],
      leerdoelen: [
        'Structureert een OneNote-notitieblok overzichtelijk met logische secties en gedateerde pagina’s.',
        'Legt werkafspraken, materiaalmaten en stage-ervaringen gestructureerd vast in duidelijke dagnotities.',
        'Vindt eerdere aantekeningen snel terug zonder losse kwijtgeraakte kladbriefjes.',
      ],
      fases: {
        start:
          'We tonen een foto van een volgeplakte werkbank met gele post-its bij Installatiebedrijf Noordzee en bespreken hoeveel klantafspraken zo verloren gaan.',
        uitleg:
          'De docent legt de opbouw van OneNote uit (Notitieblok → Sectie → Pagina) als digitale ringband die automatisch op laptop en telefoon meesynchroniseert.',
        praktijk:
          'Studenten bouwen in de OneNote-werkbank van de productiviteitssimulator een BPV-logboek met secties voor Werkbonnen en Leerdoelen en werken drie dagpagina’s netjes uit.',
        reflectie:
          'We bespreken welke dagelijkse notities op stage nuttig zijn om direct in OneNote bij te houden voor het eindgesprek met de praktijkbegeleider.',
        afronding:
          'Studenten controleren hun secties en pagina’s via de checklist en slaan Week 1 op.',
      },
      docenttips:
        'De vergelijking “OneNote = digitale ringband met gekleurde tabbladen” maakt de indeling in secties en pagina’s direct tastbaar.',
    },
    {
      level: 2,
      onderdeel: 'onenote-forms-planner',
      week: 2,
      title: 'Actiepunten en belangrijke notities markeren met OneNote-tags',
      subtitle:
        'Tijdens een werkoverleg taken en vragen direct labelen zodat geen enkele werkafspraak wordt vergeten',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['1.3 (Niveau A)', '5.3 (Niveau A)'],
      leerdoelen: [
        'Markeert openstaande taken, belangrijke afspraken en vragen gericht met OneNote-tags (Taak, Belangrijk, Vraag).',
        'Vinkt uitgevoerde actiepunten direct af in het notitieblok om de actuele status zichtbaar te houden.',
        'Zet OneNote creatief in als persoonlijk overzicht voor zowel BPV-opdrachten als werkoverleggen.',
      ],
      fases: {
        start:
          'Na een kort maandagoverleg heeft een stagiair een halve pagina tekst getypt, maar vergeet hij toch de beloofde bestelling; we bekijken hoe tags dat voorkomen.',
        uitleg:
          'De docent demonstreert het gebruik van Taak-selectievakjes, Belangrijk-sterren en Vraag-tags in OneNote en laat zien hoe je op tags terugzoekt.',
        praktijk:
          'In de productiviteitssimulator verwerken studenten ruwe overlegnotities door actiepunten te taggen, afgeronde taken af te vinken en open vragen voor de teamleider te markeren.',
        reflectie:
          'Studenten bespreken met een klasgenoot welke twee tags zij het meest bruikbaar vinden tijdens lessen en stageoverleggen.',
        afronding:
          'Studenten controleren of alle juiste tags en afgevinkte taken op groen staan en ronden Week 2 af.',
      },
      docenttips:
        'Beperk studenten op Niveau 2 tot drie heldere tags (Taak, Belangrijk, Vraag); te veel verschillende labels maken notities weer onoverzichtelijk.',
    },
    {
      level: 2,
      onderdeel: 'onenote-forms-planner',
      week: 3,
      title: 'Een eenvoudig aanmeld- of feedbackformulier maken in Forms',
      subtitle:
        'Een korte klanttevredenheidsvragenlijst met verplichte vragen opbouwen voor Sportcentrum Sloterdijk',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['3.1 (Niveau A)', '2.2 (Niveau A)'],
      leerdoelen: [
        'Bouwt een helder Microsoft Forms-formulier met duidelijke titel, korte inleiding en passende vraagtypen (Keuze, Beoordeling, Tekst).',
        'Stelt essentiële velden in als Vereist en vermijdt het onnodig opvragen van gevoelige persoonsgegevens.',
        'Test het formulier in de voorbeeldweergave en kiest de juiste deelinstelling voor klanten of collega’s.',
      ],
      fases: {
        start:
          'Sportcentrum Sloterdijk verzamelt nu nog papieren feedbackkaartjes bij de balie die niemand overtypt; we bespreken hoe één digitaal formulier direct overzicht geeft.',
        uitleg:
          'De docent toont de belangrijkste vraagtypen in Microsoft Forms, de schakelaar Vereist en de voorbeeldmodus om je formulier vóór het delen te testen.',
        praktijk:
          'Studenten bouwen in de Forms-modus van de simulator een korte klanttevredenheidsenquête met keuze-, sterren- en open vraag, testen deze en stellen de veilige deellink in.',
        reflectie:
          'We bespreken waarom korte, duidelijke vragen meer reacties opleveren en waarom je nooit zomaar om geboortedatum of adres vraagt als dat niet nodig is.',
        afronding:
          'Studenten verifiëren hun geteste formulier aan de hand van de controlelijst en bewaren Week 3.',
      },
      docenttips:
        'Laat studenten hun eigen formulier altijd één keer in de voorbeeldmodus invullen; slordige vraagformuleringen vallen dan direct op.',
    },
    {
      level: 2,
      onderdeel: 'onenote-forms-planner',
      week: 4,
      title: 'Taken bijhouden en verplaatsen op een Planner-bord',
      subtitle:
        "Werkopdrachten aanmaken, toewijzen, afvinken en van 'Te doen' naar 'Voltooid' verplaatsen in het magazijnteam",
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['2.4 (Niveau A)', '5.3 (Niveau A)'],
      leerdoelen: [
        'Maakt concrete taken aan op een Planner-bord met duidelijke titel, uitvoerder en einddatum.',
        'Verplaatst taakkaarten (via slepen of 2-tiks verplaatsen) overzichtelijk tussen de kolommen Te doen, Bezig en Voltooid.',
        'Werkt subtaken op de checklist van een kaart bij zodat het hele team de voortgang live ziet.',
      ],
      fases: {
        start:
          'In het magazijnteam weten twee collega’s niet wie de retourzendingen oppakt, waardoor het werk blijft liggen; een visueel Kanban-bord maakt direct duidelijk wie wat doet.',
        uitleg:
          'De docent legt de werking van een Microsoft Planner-bord uit met buckets (kolommen), toewijzingen, vervaldatums en checklist-subtaken.',
        praktijk:
          'Studenten richten in de Planner-modus van de simulator een magazijnbord in, wijzen drie taken toe, werken checklists bij en schuiven kaarten naar de juiste statuskolom.',
        reflectie:
          'We bespreken hoe een zichtbaar takenbord helpt om eerlijk samen te werken en op tijd hulp te vragen wanneer een taak blijft hangen.',
        afronding:
          'Studenten checken dat elke taak een eigenaar en juiste kolom heeft en sluiten Week 4 af.',
      },
      docenttips:
        'Wijs iPad-gebruikers op de duidelijke verplaatsknop op elke Planner-kaart als volledig gelijkwaardig alternatief voor slepen.',
    },
    {
      level: 2,
      onderdeel: 'onenote-forms-planner',
      week: 5,
      title: 'Praktijkproef Productiviteit Niveau 2: Van notitie naar afgeronde taak',
      subtitle:
        'Een klantvraag noteren in OneNote, een korte terugbel-Form opzetten en de vervolgacties verwerken op het Planner-bord',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['3.1 (Niveau B)', '2.4 (Niveau B)'],
      leerdoelen: [
        'Verwerkt een klantvraag gestructureerd in OneNote met de juiste actiepunt-tags.',
        'Bouwt en test een kort terugbelformulier in Microsoft Forms en zet de vervolgtaken met eigenaar en status op het Planner-bord.',
        'Behaalt minimaal 80% op de Praktijkproef Productiviteit Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef Productiviteit Niveau 2 met één doorlopende praktijkcasus waarin OneNote, Forms en Planner hand in hand werken voor een klantmelding.',
        uitleg:
          'De docent herhaalt de opbouw van de drie gekoppelde opdrachten en de slaagnorm van ≥ 80% waarmee het printbare PDF-certificaat beschikbaar komt.',
        praktijk:
          'Studenten doorlopen 50 minuten zelfstandig de drie Praktijkproef-missies in de productiviteitssimulator over OneNote, Forms en Planner.',
        reflectie:
          'Na de proef bespreken we welke van de drie apps studenten het liefst inzetten voor hun eigen school- en stageplanning en waarom.',
        afronding:
          'Studenten met een score van ≥ 80% vullen hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en leveren dit in via Canvas LMS.',
      },
      docenttips:
        'Laat studenten bewust zien hoe dezelfde klantcasus door drie apps reist: vastleggen (OneNote) → uitvragen (Forms) → uitvoeren (Planner).',
    },

    // =========================================================================
    // MODULE 9 — MBO Niveau 2: Veilig Werken, AVG & Copilot (AI) (n2-veilig-ai-w1 .. w5)
    // =========================================================================
    {
      level: 2,
      onderdeel: 'veilig-ai',
      week: 1,
      title: 'Sterke wachtwoordzinnen en tweestapsverificatie (2FA) instellen',
      subtitle:
        'Je ROCvA- en stage-account beveiligen met een wachtwoordzin en de Authenticator-app activeren',
      mosRefs: ['Zelfverzekerd Digitaal', 'MBO Raad 4.1'],
      digCompRefs: ['4.1 (Niveau A)', '2.6 (Niveau A)'],
      leerdoelen: [
        'Stelt een lange, unieke wachtwoordzin samen zonder voorspelbare persoonsgegevens of hergebruik.',
        'Activeert tweestapsverificatie (MFA/2FA) via een authenticator-app en herkent waarom sms minder veilig is.',
        'Vergrendelt werkapparaten direct bij het verlaten van de werkplek ter bescherming van de eigen digitale identiteit.',
      ],
      fases: {
        start:
          'We bekijken hoe snel zwakke wachtwoorden zoals “Welkom2026!” of een geboortedatum worden gekraakt en wat de schade is als iemand op jouw naam inlogt op stage.',
        uitleg:
          'De docent legt het principe van een wachtwoordzin (vier losse woorden + teken) uit en laat zien hoe tweestapsverificatie met Microsoft Authenticator werkt.',
        praktijk:
          'Studenten configureren in de Security/AI-simulator een sterke unieke wachtwoordzin, schakelen 2FA in en verhelpen zwakke werkplekinstellingen zoals automatisch ingelogd blijven.',
        reflectie:
          'We bespreken hoe je met een wachtwoordmanager unieke wachtwoorden onthoudt en waarom je nooit je school- of stagewachtwoord met een collega deelt.',
        afronding:
          'Studenten verifiëren hun beveiligingsscore in de simulator en bewaren Week 1 in het voortgangspaspoort.',
      },
      docenttips:
        'Laat de Windows-sneltoets Win + L (vergrendelen) direct een keer oefenen; dit is op iedere MBO-werkplek de snelste veiligheidsgewoonte.',
    },
    {
      level: 2,
      onderdeel: 'veilig-ai',
      week: 2,
      title: 'Phishing, smishing en valse QR-codes herkennen op de werkvloer',
      subtitle:
        'Verdachte e-mails, sms-berichten en betaallinks ontmaskeren door afzender, URL en urgentiedruk te controleren',
      mosRefs: ['Zelfverzekerd Digitaal', 'MS Digital Literacy 4'],
      digCompRefs: ['4.1 (Niveau A)', '1.2 (Niveau A)'],
      leerdoelen: [
        'Signaleert typische kenmerken van phishing, smishing (nep-sms) en quishing (valse QR-codes) op de werkvloer.',
        'Controleert het werkelijke domein van een link en afzender in plaats van te vertrouwen op een logo of haastige toon.',
        'Kiest veilig handelen (verifiëren via officieel kanaal en melden) in plaats van klikken of gegevens invullen.',
      ],
      fases: {
        start:
          'Studenten zien drie actuele voorbeelden: een nep-pakket-sms, een overgeplakte parkeer-QR-code en een dringend mailtje van de “ICT-helpdesk”.',
        uitleg:
          'De docent licht vier rode vlaggen toe (tijdsdruk, afwijkend domein, onverwacht verzoek om gegevens, vage aanhef) en toont hoe je links veilig inspecteert.',
        praktijk:
          'In de phishing-inspectietool van de simulator markeren studenten verdachte elementen in berichten en sms’jes en kiezen zij de veilige vervolgactie.',
        reflectie:
          'We bespreken waarom criminelen vaak op vrijdagmiddag of tijdens drukte toeslaan en hoe een 10-secondencheck schade voorkomt.',
        afronding:
          'Studenten bekijken hun detectiescore en eventuele gemiste rode vlaggen en ronden Week 2 af.',
      },
      docenttips:
        'Maak het verschil tussen een echte domeinnaam (`mijn.rocva.nl`) en een lookalike (`rocva-login.veilig-check.com`) visueel duidelijk met kleurmarkering.',
    },
    {
      level: 2,
      onderdeel: 'veilig-ai',
      week: 3,
      title: 'Persoonsgegevens beschermen volgens de AVG-basisregels',
      subtitle:
        'BSN, telefoonnummers en adressen van klanten herkennen en weghalen voordat je een bestand deelt of print',
      mosRefs: ['Zelfverzekerd Digitaal', 'MBO Raad 4.2'],
      digCompRefs: ['4.2 (Niveau A)', '4.4 (Niveau A)'],
      leerdoelen: [
        'Herkent directe en indirecte persoonsgegevens (BSN, naam, adres, telefoon, medische info) in alledaagse werkbestanden.',
        'Verwijdert of anonimiseert overbodige persoonsgegevens uit een document voordat het intern of extern gedeeld wordt.',
        'Past clean-desk- en papierloos-werken-regels toe zodat gevoelige klantgegevens niet bij de printer achterblijven.',
      ],
      fases: {
        start:
          'Bij de afdelingsprinter blijft een uitgeprinte klantenlijst met BSN en adres liggen; we bespreken wat de AVG betekent voor elke MBO-medewerker.',
        uitleg:
          'De docent legt in heldere taal uit wat persoonsgegevens zijn, wat dataminimalisatie inhoudt en waarom digitaal beveiligd werken ook onnodig printen voorkomt.',
        praktijk:
          'Studenten gebruiken de interactieve AVG-anonimiseringstool in de simulator om gevoelige klantvelden uit een overdrachtsbestand te schrappen vóór verzending.',
        reflectie:
          'We bespreken welke klant-, patiënt- of leerlinggegevens studenten op hun eigen BPV zien en welke privacy-afspraken daar gelden.',
        afronding:
          'Studenten controleren of geen enkel BSN of klanttelefoonnummer is achtergebleven en slaan Week 3 op.',
      },
      docenttips:
        'Gebruik de simpele toetsvraag: “Heeft de ontvanger dit gegeven echt nodig om zijn werk te doen?” Zo niet, dan gaat het eruit.',
    },
    {
      level: 2,
      onderdeel: 'veilig-ai',
      week: 4,
      title: 'AI-hulpmiddelen herkennen en een eerste Copilot-vraag stellen',
      subtitle:
        'Het verschil zien tussen menselijke en AI-tekst en een duidelijke, privacyveilige basisprompt voor Copilot opstellen',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 2.1'],
      digCompRefs: ['2.1 (Niveau A)', '3.3 (Niveau A)'],
      leerdoelen: [
        'Onderscheidt wat AI-assistenten zoals Microsoft Copilot wel en niet betrouwbaar kunnen in Microsoft 365.',
        'Stelt een duidelijke, privacyveilige basisprompt op zonder klantnamen of geheime bedrijfsgegevens in te voeren.',
        'Controleert AI-tekst op feitelijke juistheid en vermeldt eerlijk wanneer een tekst met AI-hulp is opgesteld.',
      ],
      fases: {
        start:
          'Studenten vergelijken twee klantmails — één door een medewerker en één door AI met een verzonnen openingstijd — en ontdekken waarom blind kopiëren misgaat.',
        uitleg:
          'De docent laat zien hoe Copilot werkt in Microsoft 365, wat je nooit in een prompt zet (AVG-data!) en waarom je AI-output altijd nakijkt en eerlijk labelt.',
        praktijk:
          'In de Copilot-werkbank van de simulator bouwen studenten een veilige basisprompt, verwijderen privacydata uit een voorbeeldvraag en verbeteren een AI-concepttekst.',
        reflectie:
          'Klassikaal bespreken we wanneer AI een slimme schrijfhulp is op stage en waarom jij altijd eindverantwoordelijk blijft voor wat je verstuurt.',
        afronding:
          'Studenten checken alle prompt- en labelcontroles en slaan Week 4 op als voorbereiding op de praktijkproef.',
      },
      docenttips:
        'Benadruk dat Copilot een “snelle stagiair zonder werkervaring” is: handig voor een eerste opzet, maar jij controleert elk feit voordat het de deur uitgaat.',
    },
    {
      level: 2,
      onderdeel: 'veilig-ai',
      week: 5,
      title: 'Praktijkproef Veilig & AI Niveau 2: Veilig aan het werk in M365',
      subtitle:
        'Een werkplekcheck uitvoeren: 2FA aanzetten, phishing blokkeren, klantgegevens anonimiseren en een veilige AI-prompt controleren',
      mosRefs: ['Zelfverzekerd Digitaal', 'MS Learn Copilot M365'],
      digCompRefs: ['4.1 (Niveau B)', '4.2 (Niveau B)', '3.3 (Niveau A)'],
      leerdoelen: [
        'Beveiligt een werkaccount met sterke wachtwoordzin en 2FA en filtert phishing- en smishingaanvallen foutloos.',
        'Anonimiseert klantgegevens conform de AVG en stelt een veilige, eerlijk gelabelde Copilot-prompt op.',
        'Behaalt minimaal 80% op de Praktijkproef Veilig & AI Niveau 2 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Veilig & AI Niveau 2: de werkplek-veiligheidscheck voor nieuwe medewerkers waarin beveiliging, privacy en AI-gebruik samenkomen.',
        uitleg:
          'De docent herhaalt de vier onderdelen van de Praktijkproef en licht toe dat een foutloze aanpak met ≥ 80% score het officiële PDF-certificaat ontgrendelt.',
        praktijk:
          'Studenten voltooien 50 minuten zelfstandig de Praktijkproef in de Security/AI-simulator: 2FA activeren, phishing vangen, PII weghalen en veilige prompt + AI-label toepassen.',
        reflectie:
          'Studenten benoemen welke veiligheidsregel zij het vaakst bij vrienden of op hun stagebedrijf mis zien gaan en hoe zij zelf het goede voorbeeld geven.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Bespreek na afloop vooral de AVG-anonimisering: één vergeten e-mailadres of BSN in een AI-prompt is een leerzaam gespreksmoment voor de hele groep.',
    },

    // =========================================================================
    // MODULE 10 — MBO Niveau 3: Microsoft Word (n3-word-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'word',
      week: 1,
      title: 'Stijlsets, opmaak kopiëren en zoeken en vervangen in Word',
      subtitle:
        'Een bestaand beleidsdocument van Wijkteam Gezond West snel uniformeren met Kopstijlen, Opmaak kopiëren en Zoeken/Vervangen',
      mosRefs: ['MO-110 1.2', 'MO-110 2.1', 'MO-110 2.2'],
      digCompRefs: ['3.1 (Niveau B)', '3.2 (Niveau B)'],
      leerdoelen: [
        'Uniformeert een lang document razendsnel met ingebouwde stijlsets en aangepaste Kop- en Standaardstijlen.',
        'Gebruikt Opmaak kopiëren (Format Painter) om consistente alinea- en tekenopmaak foutloos over te zetten.',
        'Corrigeert herhaalde naam- en opmaakfouten in één keer via geavanceerd Zoeken en vervangen.',
      ],
      fases: {
        start:
          'Wijkteam Gezond West heeft een twintig pagina’s tellend beleidsstuk samengevoegd uit bijdragen van vier collega’s met vier verschillende opmaakstijlen en een oude organisatienaam.',
        uitleg:
          'De docent demonstreert MO-110 stijlsets, het aanpassen van een stijl zodat het hele document meebeweegt, Opmaak kopiëren en gericht Zoeken en vervangen.',
        praktijk:
          'Studenten werken in de Word-simulator het beleidsstuk om naar één strakke stijlset, kopiëren accentopmaak en vervangen oude termen en dubbele spaties automatisch.',
        reflectie:
          'We bespreken hoeveel uur handwerk je op een vakopleiding of kantoorstage bespaart door met stijlen in plaats van losse handopmaak te werken.',
        afronding:
          'Studenten checken alle stijl- en vervangingsopdrachten op de live checklist en slaan Week 1 op.',
      },
      docenttips:
        'Laat het “aha-moment” van stijlen zien: wijzig één Kop 1-kleur en laat de klas zien dat alle hoofdstukken in één seconde mee veranderen.',
    },
    {
      level: 3,
      onderdeel: 'word',
      week: 2,
      title: 'Sectie-einden, kolommen en wisselende kop- en voetteksten',
      subtitle:
        'Een vakbladartikel en stageportfolio indelen met voorblad zonder paginanummer, tweecolomssectie en liggende bijlage',
      mosRefs: ['MO-110 1.2', 'MO-110 2.3'],
      digCompRefs: ['3.1 (Niveau B)', '5.2 (Niveau B)'],
      leerdoelen: [
        'Past sectie-einden (Volgende pagina en Doorlopend) toe om verschillende pagina-instellingen binnen één document te combineren.',
        'Stelt een tweecolomsindeling in voor een artikelgedeelte en een liggende pagina-afdrukstand voor een brede bijlage.',
        'Ontkoppelt kop- en voetteksten (“Aan vorige koppelen” uit) zodat het voorblad en de bijlage juiste paginanummers krijgen.',
      ],
      fases: {
        start:
          'Studenten bekijken een stageportfolio waar het voorblad “Pagina 1” toont en een brede planningstabel van de pagina valt, en ontdekken waarom een simpel pagina-einde dit niet oplost.',
        uitleg:
          'De docent legt het verschil uit tussen een pagina-einde en een sectie-einde (MO-110 2.3) en laat het ontkoppelen van kop- en voetteksten stap voor stap zien.',
        praktijk:
          'In de Word-simulator bouwen studenten secties in het vakblad- en portfoliodocument: voorblad zonder nummer, doorlopende tweecolomssectie en een liggende bijlagepagina.',
        reflectie:
          'We bespreken bij welke beroepsproducten op Niveau 3 (zoals offertes, jaarverslagen en keuzedeelrapporten) secties onmisbaar zijn.',
        afronding:
          'Studenten controleren sectie-einden, kolommen en paginanummering via de simulator en bewaren Week 2.',
      },
      docenttips:
        'Leer studenten om bij sectiewerk altijd de knop “Alles weergeven (¶)” aan te zetten; onzichtbare sectie-einden zijn anders lastig te debuggen.',
    },
    {
      level: 3,
      onderdeel: 'word',
      week: 3,
      title: 'Automatische inhoudsopgave, voetnoten en toegankelijke tabellen',
      subtitle:
        'Een beroepsrapport voorzien van herhalende tabelkop, gesorteerde tabeldata, voetnoten en automatische inhoudsopgave',
      mosRefs: ['MO-110 3.2', 'MO-110 4.1', 'MO-110 4.2'],
      digCompRefs: ['3.1 (Niveau B)', '1.3 (Niveau B)'],
      leerdoelen: [
        'Genereert en werkt een automatische inhoudsopgave bij op basis van correcte Kop 1- en Kop 2-stijlen.',
        'Voegt professionele voetnoten in voor bron- en begripsverklaringen in een beroepsrapport.',
        'Configureert een lange tabel met herhalende veldnamenrij en gesorteerde gegevens voor optimale leesbaarheid.',
      ],
      fases: {
        start:
          'We bekijken een met de hand getypte inhoudsopgave vol puntjes waarvan alle paginanummers na één aanpassing niet meer kloppen.',
        uitleg:
          'De docent toont hoe echte Kopstijlen direct een automatische inhoudsopgave voeden, hoe je voetnoten invoegt en hoe “Veldnamenrij herhalen” lange tabellen leesbaar houdt.',
        praktijk:
          'Studenten vullen in de Word-simulator een beroepsrapport aan met een automatische inhoudsopgave, twee voetnoten en een gesorteerde tabel met herhalende koprij.',
        reflectie:
          'We bespreken hoe je na laatste wijzigingen nooit vergeet op “Inhoudsopgave bijwerken” te klikken vóór je een rapport naar een opdrachtgever stuurt.',
        afronding:
          'Studenten checken inhoudsopgave, voetnoten en tabelinstellingen en leggen Week 3 vast.',
      },
      docenttips:
        'Als een kop ontbreekt in de automatische inhoudsopgave, laat de student dan eerst controleren of die tekst echt de stijl Kop 1/Kop 2 heeft in plaats van los vetgedrukt.',
    },
    {
      level: 3,
      onderdeel: 'word',
      week: 4,
      title: 'Opmerkingen, wijzigingen bijhouden en documentinspectie (AVG & alt-tekst)',
      subtitle:
        'Een offerte met collega’s reviseren via Track Changes, opmerkingen afhandelen, alt-tekst toevoegen en verborgen metadata wissen',
      mosRefs: ['MO-110 1.4', 'MO-110 5.4', 'MO-110 6.1', 'MO-110 6.2'],
      digCompRefs: ['2.4 (Niveau B)', '4.2 (Niveau B)'],
      leerdoelen: [
        'Schakelt Wijzigingen bijhouden (Track Changes) in en accepteert of weigert revisies van collega’s weloverwogen.',
        'Beantwoordt en lost opmerkingen op zonder interne discussienotities in een klantofferte achter te laten.',
        'Voegt beschrijvende alt-tekst toe aan afbeeldingen en verwijdert verborgen persoonsgegevens via de Documentcontrole.',
      ],
      fases: {
        start:
          'Een bedrijf verstuurt per ongeluk een Word-offerte naar een klant waarin een verborgen opmerking “We kunnen desnoods 15% zakken” nog zichtbaar is; we analyseren dit beroepsrisico.',
        uitleg:
          'De docent demonstreert het tabblad Controleren (Track Changes, Accepteren/Weigeren, Opmerkingen), toegankelijke alt-tekst en de Documentcontrole voor AVG-metadata.',
        praktijk:
          'In de Word-simulator verwerken studenten een gereviseerde offerte: gewenste aanpassingen accepteren, foutieve weigeren, opmerkingen oplossen, alt-tekst schrijven en metadata wissen.',
        reflectie:
          'Studenten bespreken waarom toegankelijkheid (alt-tekst voor schermlezers) en schone metadata vaste onderdelen zijn van vakbekwaam documentbeheer.',
        afronding:
          'Studenten verifiëren dat de Documentcontrole nul waarschuwingen geeft en ronden Week 4 af.',
      },
      docenttips:
        'Laat studenten ervaren dat een goede alt-tekst kort de functie van het beeld beschrijft (“Grafiek kwartaalomzet Q1–Q4”) in plaats van “afbeelding1.jpg”.',
    },
    {
      level: 3,
      onderdeel: 'word',
      week: 5,
      title: 'Praktijkproef Word Niveau 3 (MO-110): Professioneel adviesrapport afronden',
      subtitle:
        'Een lang adviesrapport opmaken met stijlen, secties, inhoudsopgave, revisies verwerken en foutloos door de Documentcontrole halen',
      mosRefs: ['MO-110 1.4', 'MO-110 2.3', 'MO-110 4.2', 'MO-110 6.2'],
      digCompRefs: ['3.1 (Niveau B)', '4.2 (Niveau B)', '5.4 (Niveau B)'],
      leerdoelen: [
        'Integreert stijlsets, sectie-einden, ontkoppelde paginanummers en automatische inhoudsopgave in een compleet adviesrapport.',
        'Verwerkt Track Changes en opmerkingen zorgvuldig, voegt alt-tekst toe en maakt het rapport AVG-schoon via de Documentcontrole.',
        'Behaalt minimaal 80% op de Praktijkproef Word Niveau 3 (MO-110) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Word Niveau 3 (MO-110): een volledig adviesrapport met collega-revisies moet op vakniveau worden opgeleverd voor een externe opdrachtgever.',
        uitleg:
          'De docent bespreekt het MO-110 toetskader van de Praktijkproef en herinnert aan de ≥ 80% certificeringsnorm voor het officiële voortgangsbewijs.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle geïntegreerde MO-110-opdrachten in de Word-simulator tot opmaak, secties, inhoudsopgave, revisies en AVG-inspectie slagen.',
        reflectie:
          'Na de Praktijkproef evalueren studenten op welk MO-110-onderdeel zij al examenklaar zijn en waar zij richting Niveau 4 (MO-111) op willen doorgroeien.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit bij de opdracht in Canvas LMS.',
      },
      docenttips:
        'Adviseer studenten een vaste werkvolgorde in de praktijkproef: eerst revisies verwerken, dan stijlen/secties, dan inhoudsopgave bijwerken, en als allerlaatste de Documentcontrole.',
    },

    // =========================================================================
    // MODULE 11 — MBO Niveau 3: Microsoft Excel (n3-excel-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'excel',
      week: 1,
      title: 'Excel-tabellen, totaalrijen en blokkeren van titels',
      subtitle:
        'Een verkoopexport omzetten in een officiële Excel-tabel met stijlopties, totaalrij, benoemd bereik en vastgezette koprij',
      mosRefs: ['MO-210 1.4', 'MO-210 2.3', 'MO-210 3.1', 'MO-210 3.2'],
      digCompRefs: ['1.3 (Niveau B)', '3.1 (Niveau B)'],
      leerdoelen: [
        'Zet een ruwe verkoopexport om in een officiële Excel-tabel met een zinvolle tabelnaam en gestreepte rijen.',
        'Activeert de automatische Totaalrij en wijst een benoemd bereik toe aan een vaste parameterscel.',
        'Blokkeert de bovenste koprij (Titels blokkeren) zodat kolomkoppen tijdens het scrollen zichtbaar blijven.',
      ],
      fases: {
        start:
          'We openen een lange verkoopexport met 80 rijen zonder kopfixatie en zien hoe snel medewerkers bedragen in de verkeerde kolom intypen tijdens het scrollen.',
        uitleg:
          'De docent legt de voordelen van officiële Excel-tabellen uit (MO-210 3.1: automatisch meegroeien, filterknoppen, Totaalrij) naast benoemde bereiken en Titels blokkeren.',
        praktijk:
          'Studenten converteren in de Excel-simulator de export naar een officiële tabel, activeren de Totaalrij, definiëren een benoemd bereik en blokkeren de koprij.',
        reflectie:
          'We bespreken waarom professionele bedrijven vrijwel altijd in Excel-tabellen werken in plaats van losse gekleurde celbereiken.',
        afronding:
          'Studenten verifiëren alle tabel-, naam- en weergavecontroles en bewaren Week 1 in hun paspoort.',
      },
      docenttips:
        'Laat zien dat een Excel-tabel automatisch nieuwe rijen opneemt in bestaande SOM-formules — dat overtuigt elke student direct.',
    },
    {
      level: 3,
      onderdeel: 'excel',
      week: 2,
      title: 'Absolute $-verwijzingen en voorwaardelijke functies met ALS',
      subtitle:
        'BTW-berekeningen met $-vastzetting en automatische statuslabels met ALS en AANTAL bouwen voor Groothandel Vers & Co',
      mosRefs: ['MO-210 4.1', 'MO-210 4.2'],
      digCompRefs: ['3.1 (Niveau B)', '5.1 (Niveau B)'],
      leerdoelen: [
        'Past absolute celverwijzingen ($B$2) correct toe zodat BTW- en kortingspercentages bij doorvoeren vast blijven staan.',
        'Bouwt werkende =ALS- (of =IF-) formules met drempelwaarden en tekstuitkomsten in zowel NL- als EN-notatie.',
        'Combineert =AANTAL / =AANTALARG om automatisch gevulde rijen en ontbrekende invoer te tellen.',
      ],
      fases: {
        start:
          'Bij Groothandel Vers & Co schuift het 21%-BTW-tarief naar lege cellen zodra een medewerker de formule naar beneden trekt; studenten ontdekken waarom de uitkomsten ineens € 0 zijn.',
        uitleg:
          'De docent demonstreert het dollarteken ($) voor absolute verwijzingen en bouwt stap voor stap een =ALS(voorwaarde; waar; onwaar)-formule met Nederlandse puntkomma’s.',
        praktijk:
          'In de Excel-simulator zetten studenten het BTW-percentage vast met $, voeren de kolom foutloos door en schrijven =ALS-formules voor automatische voorraad- en statuslabels.',
        reflectie:
          'We vergelijken een hardgecodeerd getal “*0,21” met “*$B$2” en bespreken waarom centrale parametercellen cruciaal zijn als een tarief ooit verandert.',
        afronding:
          'Studenten checken in de formulebalk dat alle $-tekens en ALS-logica correct werken en ronden Week 2 af.',
      },
      docenttips:
        'Herinner studenten aan de sneltoets F4 in Excel om snel dollartekens toe te voegen, en wijs op het gebruik van puntkomma `;` bij Nederlandse decimaalkomma’s.',
    },
    {
      level: 3,
      onderdeel: 'excel',
      week: 3,
      title: 'Gegevens tellen, optellen en opzoeken met AANTAL.ALS, SOM.ALS en VERT.ZOEKEN',
      subtitle:
        'Klantkortingen opzoeken uit een prijstabel met VERT.ZOEKEN en omzet per vestiging optellen met SOM.ALS en tekstfuncties',
      mosRefs: ['MO-210 4.3', 'MO-211 3.1', 'MO-211 3.2'],
      digCompRefs: ['1.1 (Niveau B)', '5.3 (Niveau B)'],
      leerdoelen: [
        'Telt en sommeert gegevens op basis van een criterium met =AANTAL.ALS (COUNTIF) en =SOM.ALS (SUMIF).',
        'Haalt gegevens foutloos op uit een referentietabel met =VERT.ZOEKEN (VLOOKUP) met exacte overeenkomst (ONWAAR/0).',
        'Schoont en combineert klantcodes met tekstfuncties zoals =LINKS, =RECHTS of =TEKST.SAMENV.',
      ],
      fases: {
        start:
          'Een verkoopmedewerker typt voor 120 orders handmatig het kortingspercentage over uit een aparte prijstabel; we berekenen hoeveel fouten en tijd dat kost.',
        uitleg:
          'De docent ontleedt de argumenten van SOM.ALS, AANTAL.ALS en VERT.ZOEKEN (zoekwaarde, tabelmatrix met $, kolomindex, ONWAAR) en toont kort een tekstfunctie.',
        praktijk:
          'Studenten koppelen in de Excel-simulator automatisch klantkortingen met VERT.ZOEKEN, berekenen vestigingsomzetten met SOM.ALS/AANTAL.ALS en formatteren artikelcodes.',
        reflectie:
          'We bespreken waarom het vierde argument ONWAAR (0) bij VERT.ZOEKEN essentieel is om verkeerde benaderingsmatches bij klantcodes te voorkomen.',
        afronding:
          'Studenten controleren alle opzoek- en criteriaformules op #N/B-fouten en slaan Week 3 op.',
      },
      docenttips:
        'Laat studenten bij VERT.ZOEKEN altijd eerst de tabelmatrix vastzetten met `$` voordat ze doorvoeren — dat voorkomt 90% van alle #N/B-fouten.',
    },
    {
      level: 3,
      onderdeel: 'excel',
      week: 4,
      title: 'Voorwaardelijke opmaak, sparklines en toegankelijke grafieken',
      subtitle:
        'Voorraadtekorten automatisch rood markeren, sparklines plaatsen en een overzichtsgrafiek met alt-tekst en afdrukbereik inrichten',
      mosRefs: ['MO-210 1.5', 'MO-210 2.4', 'MO-210 5.2', 'MO-210 5.3'],
      digCompRefs: ['3.1 (Niveau B)', '4.4 (Niveau B)'],
      leerdoelen: [
        'Past voorwaardelijke opmaakregels toe zodat voorraadtekorten en uitschieters direct visueel opvallen.',
        'Voegt sparklines in voor snelle trendherkenning per productregel naast de cijfers.',
        'Richt een grafiek met duidelijke titel, gegevenslabels en alt-tekst in en stelt een zuinig afdrukbereik (Passend op 1 pagina) in.',
      ],
      fases: {
        start:
          'We bekijken een rapportage van vier pagina’s waarbij één losse kolom op pagina 4 terechtkomt en niemand ziet welke drie producten bijna op zijn.',
        uitleg:
          'De docent demonstreert Voorwaardelijke opmaak (Markeringsregels, Gegevensbalken), Sparklines, toegankelijke grafiektitels met alt-tekst en Passend op 1 pagina voor duurzaam printen.',
        praktijk:
          'In de Excel-simulator markeren studenten kritieke voorraden automatisch, plaatsen sparklines, werken een grafiek met alt-tekst af en configureren het afdrukbereik.',
        reflectie:
          'Studenten bespreken hoe je met duidelijke kleur- én tekstsignalen ook voor kleurenblinde collega’s een helder overzicht maakt en papierverspilling voorkomt.',
        afronding:
          'Studenten lopen alle opmaak-, grafiek- en afdrukcontroles door en bereiden zich voor op de MO-210-praktijkproef.',
      },
      docenttips:
        'Laat altijd zien dat voorwaardelijke opmaak dynamisch blijft: zodra een voorraad weer wordt aangevuld, verdwijnt de rode markering automatisch.',
    },
    {
      level: 3,
      onderdeel: 'excel',
      week: 5,
      title: 'Praktijkproef Excel Niveau 3 (MO-210): Kwartaalrapportage verkoop',
      subtitle:
        'Een volledige kwartaalspreadsheet opbouwen met Excel-tabel, $-formules, ALS, SOM.ALS, VERT.ZOEKEN, voorwaardelijke opmaak en grafiek',
      mosRefs: ['MO-210 3.1', 'MO-210 4.1', 'MO-210 4.2', 'MO-210 5.3'],
      digCompRefs: ['3.1 (Niveau B)', '5.1 (Niveau B)'],
      leerdoelen: [
        'Bouwt zelfstandig een kwartaalrapportage met officiële Excel-tabel, absolute $-verwijzingen, ALS, SOM.ALS en VERT.ZOEKEN.',
        'Past voorwaardelijke opmaak en een toegankelijke grafiek met titel en alt-tekst foutloos toe zonder hardgecodeerde waarden.',
        'Behaalt minimaal 80% op de Praktijkproef Excel Niveau 3 (MO-210) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef Excel Niveau 3 (MO-210): de verkoopmanager vraagt een betrouwbare kwartaalrapportage waarin alle kernfuncties van Excel Associate samenkomen.',
        uitleg:
          'De docent licht het beoordelingsmodel van de Praktijkproef toe: elke cel wordt op echte formule-AST én uitkomst getoetst, met ≥ 80% als slaagnorm voor het PDF-certificaat.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-opdrachten in de Excel-simulator (tabel, $, ALS, SOM.ALS, VERT.ZOEKEN, voorwaardelijke opmaak en grafiek).',
        reflectie:
          'Na afloop bespreken we welke formule de meeste uitdaging gaf en hoe studenten met de formule-audit zelfstandig fouten opsporen.',
        afronding:
          'Bij een score van ≥ 80% op de MO-210 Excel-praktijkproef vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Herinner studenten eraan dat zowel Nederlandse als Engelse functienamen worden goedgekeurd, zolang ze de bijbehorende scheidingstekens consequent gebruiken.',
    },

    // =========================================================================
    // MODULE 12 — MBO Niveau 3: Microsoft PowerPoint (n3-powerpoint-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'powerpoint',
      week: 1,
      title: 'Het diamodel (Slide Master) aanpassen en secties ordenen',
      subtitle:
        'Huisstijlkleuren, voettekst en vaste indelingen centraal instellen via het Diamodel en een projectpitch opdelen in secties',
      mosRefs: ['MO-310 1.1', 'MO-310 2.3'],
      digCompRefs: ['3.1 (Niveau B)', '5.2 (Niveau B)'],
      leerdoelen: [
        'Past lettertype, huisstijlkleuren, voettekst en logo centraal aan in het Diamodel (Slide Master) voor alle dia’s tegelijk.',
        'Verdeelt een grotere presentatie in logische, benoemde secties om overzicht en volgorde strak te beheren.',
        'Voorkomt handmatig knip- en plakwerk op losse dia’s door lay-outwijzigingen altijd op masterniveau door te voeren.',
      ],
      fases: {
        start:
          'Een team heeft 24 losse dia’s waarin het logo op elke dia net ergens anders staat; we laten zien waarom het Diamodel dit in één minuut voor alle dia’s oplost.',
        uitleg:
          'De docent demonstreert het verschil tussen de bovenste hoofddia in het Diamodel en de onderliggende indelingen, en toont hoe je secties toevoegt en hernoemt.',
        praktijk:
          'Studenten passen in de PowerPoint-simulator het Diamodel aan (huisstijlkleur, vaste voettekst en logo) en structureren de projectpitch in drie overzichtelijke secties.',
        reflectie:
          'We bespreken wanneer een vaste huisstijl in een bedrijfspresentatie verplicht is en hoeveel tijd het Diamodel bij grote projectpitches bespaart.',
        afronding:
          'Studenten controleren op elke dia of de masterinstellingen doorwerken en bewaren Week 1.',
      },
      docenttips:
        'Waarschuw studenten om na het bewerken van het Diamodel eerst op “Modelweergave sluiten” te klikken voordat ze normale dia-inhoud typen.',
    },
    {
      level: 3,
      onderdeel: 'powerpoint',
      week: 2,
      title: 'SmartArt, tabellen en grafieken professioneel integreren',
      subtitle:
        'Een lange opsomming omzetten in een SmartArt-procesdiagram en verkoopcijfers direct in een dia-grafiek visualiseren',
      mosRefs: ['MO-310 4.1', 'MO-310 4.2', 'MO-310 4.3'],
      digCompRefs: ['3.2 (Niveau B)', '3.1 (Niveau B)'],
      leerdoelen: [
        'Zet droge opsommingstekst om in een helder SmartArt-diagram dat de relatie tussen stappen direct zichtbaar maakt.',
        'Integreert een compacte tabel en een overzichtelijke kolom- of cirkelgrafiek met duidelijke gegevenslabels.',
        'Kiest per boodschap het meest effectieve visuele middel (SmartArt, tabel of grafiek) zonder de dia te overladen.',
      ],
      fases: {
        start:
          'We vergelijken een saaie opsommingsdia met tien regels tekst naast een strakke SmartArt- en grafiekdia met exact dezelfde inhoud en meten wat het publiek sneller begrijpt.',
        uitleg:
          'De docent laat zien hoe je bestaande tekst omzet naar SmartArt, een datagrafiek met nette legenda invoegt en tabelstijlen rustig op de huisstijl afstemt.',
        praktijk:
          'In de PowerPoint-simulator converteren studenten een projectfasering naar SmartArt, bouwen een grafiek op basis van kwartaalcijfers en optimaliseren een KPI-tabel.',
        reflectie:
          'Studenten bespreken waarom te veel cijfers in een PowerPoint-tabel slecht werken op een beamer en hoe je hoofdlijnen van details scheidt.',
        afronding:
          'Studenten controleren SmartArt, tabel en grafieklabels op de checklist en ronden Week 2 af.',
      },
      docenttips:
        'Leer studenten om een SmartArt-type te kiezen op basis van de relatie (proces = pijlen, hiërarchie = organigram, cyclus = herhaling) in plaats van willekeurig op uiterlijk.',
    },
    {
      level: 3,
      onderdeel: 'powerpoint',
      week: 3,
      title: 'Objecten uitlijnen, groeperen, laagvolgorde en alt-tekst',
      subtitle:
        'Een complexe infographic op een dia strak uitlijnen, groeperen, op de juiste laag zetten en toegankelijk maken met alt-tekst',
      mosRefs: ['MO-310 3.4', 'MO-310 3.5'],
      digCompRefs: ['3.1 (Niveau B)', '2.2 (Niveau B)'],
      leerdoelen: [
        'Lijnt meerdere vormen en iconen nauwkeurig uit, verdeelt ze gelijkmatig en groepeert ze tot één verplaatsbaar geheel.',
        'Beheert de laagvolgorde (Naar voorgrond / Naar achtergrond) zodat tekst en afbeeldingen elkaar nooit ongewenst bedekken.',
        'Voorziet alle visuele objecten en grafieken van duidelijke alt-tekst voor toegankelijk delen.',
      ],
      fases: {
        start:
          'Op een rommelige infographic-dia staat een achtergrondblok vóór de tekst en staan vier kaarten scheef; we zien hoe snel een nette opmaak hersteld wordt met objectbeheer.',
        uitleg:
          'De docent demonstreert Uitlijnen, Verdelen, Groeperen, het Selectiedeelvenster voor laagvolgorde en het invullen van toegankelijke alt-tekst.',
        praktijk:
          'Studenten repareren in de PowerPoint-simulator de infographic-dia: lagen ordenen, blokken uitlijnen en verdelen, samenhangende iconen groeperen en alt-tekst toevoegen.',
        reflectie:
          'We bespreken waarom groeperen onmisbaar is zodra je een samengesteld diagram wilt verschuiven of kopiëren naar een andere dia.',
        afronding:
          'Studenten verifiëren uitlijning, groepering, laagvolgorde en alt-tekst en slaan Week 3 op.',
      },
      docenttips:
        'Wijs erop dat decoratieve vormen gemarkeerd kunnen worden als decoratief, terwijl informatieve beelden altijd een beknopte alt-tekst nodig hebben.',
    },
    {
      level: 3,
      onderdeel: 'powerpoint',
      week: 4,
      title: 'Gerichte animaties, overgangen en presentatiecontrole uitvoeren',
      subtitle:
        'Stapsgewijze animaties in de juiste volgorde zetten, timing instellen, opmerkingen verwerken en een verborgen back-updia maken',
      mosRefs: ['MO-310 1.5', 'MO-310 2.2', 'MO-310 5.1', 'MO-310 5.2'],
      digCompRefs: ['2.4 (Niveau B)', '5.1 (Niveau B)'],
      leerdoelen: [
        'Bouwt functionele, stapsgewijze animaties op in logische volgorde met passende startopties (Bij klikken / Na vorige).',
        'Verwerkt revisie-opmerkingen van collega’s en verbergt een gedetailleerde back-updia voor eventuele vragen na afloop.',
        'Voert een eindcontrole uit op toegankelijkheid, spelling en opmerkingen voordat de presentatie gedeeld wordt.',
      ],
      fases: {
        start:
          'Tijdens een pitch komen de grafieklabels pas ná de conclusie in beeld en verschijnt er nog een interne opmerking “cijfer checken!” op het grote scherm.',
        uitleg:
          'De docent demonstreert het Animatiedeelvenster (volgorde en timing), Dia verbergen voor Q&A-slides en het afhandelen van presentatie-opmerkingen.',
        praktijk:
          'In de PowerPoint-simulator corrigeren studenten de animatievolgorde, stellen vloeiende timing in, verwerken collega-opmerkingen en verbergen de detailbijlage netjes.',
        reflectie:
          'Studenten bespreken hoe een verborgen back-updia met extra cijfers je tijdens een examen- of directiepitch direct professioneel laat reageren op kritische vragen.',
        afronding:
          'Studenten controleren animatievolgorde, verborgen dia en opmerkingenvrije eindstatus voor Week 4.',
      },
      docenttips:
        'Geef als richtlijn: gebruik animatie alleen om het publiek stap voor stap door een verhaal te leiden, nooit om elke regel op elke dia te laten binnenvliegen.',
    },
    {
      level: 3,
      onderdeel: 'powerpoint',
      week: 5,
      title: 'Praktijkproef PowerPoint Niveau 3 (MO-310): Projectpitch voor de directie',
      subtitle:
        'Een complete huisstijl-presentatie bouwen vanuit het Diamodel met secties, SmartArt, grafiek, uitgelijnde objecten, alt-tekst en animaties',
      mosRefs: ['MO-310 1.1', 'MO-310 3.5', 'MO-310 4.3', 'MO-310 5.2'],
      digCompRefs: ['3.1 (Niveau B)', '2.2 (Niveau B)'],
      leerdoelen: [
        'Levert zelfstandig een huisstijlconforme directiepitch op vanuit het Diamodel met secties, SmartArt en datagrafiek.',
        'Past objectuitlijning, groepering, toegankelijke alt-tekst, logische animatievolgorde en back-updia foutloos toe.',
        'Behaalt minimaal 80% op de Praktijkproef PowerPoint Niveau 3 (MO-310) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef PowerPoint Niveau 3 (MO-310): de directie verwacht een strakke, toegankelijke projectpitch die op alle punten aan de huisstijl voldoet.',
        uitleg:
          'De docent zet de MO-310-eisen van de Praktijkproef op een rij en benadrukt dat een volledige score van ≥ 80% het printbare A4 PDF-certificaat vrijspeelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig door alle Praktijkproef-missies in de PowerPoint-simulator (Diamodel, secties, SmartArt, grafiek, uitlijnen/alt-tekst en animaties).',
        reflectie:
          'Na afloop vergelijken studenten welke stap in de praktijkproef het meeste kwaliteit opleverde voor het eindresultaat van de presentatie.',
        afronding:
          'Bij een score van ≥ 80% op de MO-310 PowerPoint-praktijkproef vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS.',
      },
      docenttips:
        'Tip studenten om altijd met het Diamodel en de secties te starten voordat ze losse dia-objecten uitlijnen; anders moeten ze later dubbel werk doen.',
    },

    // =========================================================================
    // MODULE 13 — MBO Niveau 3: Microsoft Outlook (n3-outlook-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'outlook',
      week: 1,
      title: 'Inbox-regels, kleurcategorieën en slim zoeken in Outlook',
      subtitle:
        'Automatische postvakregels maken voor facturen en meldingen, e-mails labelen met categorieën en gericht zoeken in een druk postvak',
      mosRefs: ['MO-400 1.3', 'MO-400 2.3'],
      digCompRefs: ['1.1 (Niveau B)', '5.2 (Niveau B)'],
      leerdoelen: [
        'Bouwt automatische Outlook-regels waarmee facturen en systeemmeldingen direct naar de juiste map verplaatst worden.',
        'Labelt berichten consequent met kleurcategorieën (bijv. Urgent, Project, Facturatie) voor direct overzicht.',
        'Gebruikt gerichte zoekfilters op afzender, bijlage en trefwoord om in seconden een specifieke mail terug te vinden.',
      ],
      fases: {
        start:
          'Op een druk kantoor komen dagelijks 80 e-mails binnen waaronder automatische bestelbonnen; we laten zien hoe regels en categorieën rust terugbrengen.',
        uitleg:
          'De docent demonstreert het aanmaken van een postvakregel (Als voorwaarde → Dan actie), het toekennen van kleurcategorieën en gericht zoeken met zoekfilters.',
        praktijk:
          'Studenten richten in de Outlook-simulator twee automatische inboxregels in, kennen categorieën toe aan openstaande projectmails en zoeken met filters een oud contract terug.',
        reflectie:
          'We bespreken welke terugkerende mails op een BPV-werkplek ideaal zijn om automatisch te laten sorteren en waar je altijd handmatig wilt blijven controleren.',
        afronding:
          'Studenten testen of hun nieuwe inboxregel nieuwe berichten correct verplaatst en bewaren Week 1.',
      },
      docenttips:
        'Waarschuw studenten om geen al te brede regel op één algemeen woord (zoals “factuur”) te maken zonder te checken of belangrijke klachtenmails dan niet per ongeluk uit beeld verdwijnen.',
    },
    {
      level: 3,
      onderdeel: 'outlook',
      week: 2,
      title: 'Vergaderingen plannen met beschikbaarheid, ruimtes en herhaling',
      subtitle:
        'Een tweewekelijks projectoverleg plannen met Planningassistent, vergaderruimte en Teams-koppeling zonder dubbele boekingen',
      mosRefs: ['MO-400 3.1', 'MO-400 3.2'],
      digCompRefs: ['2.1 (Niveau B)', '2.4 (Niveau B)'],
      leerdoelen: [
        'Leest de beschikbaarheid van meerdere deelnemers af in de Planningassistent en kiest een conflictvrij tijdslot.',
        'Boekt een beschikbare vergaderruimte én activeert een Microsoft Teams-vergaderlink voor hybride deelnemers.',
        'Configureert een terugkerende vergaderreeks met heldere agenda, vereiste versus optionele deelnemers en einddatum.',
      ],
      fases: {
        start:
          'Drie collega’s staan voor een dubbel geboekte spreekkamer en één thuiswerker mist de online link; we bespreken wat er bij het uitnodigen is vergeten.',
        uitleg:
          'De docent toont het verschil tussen een persoonlijke afspraak en een vergaderverzoek (MO-400 3.2), de Planningassistent, ruimteboekingen en herhalingspatronen.',
        praktijk:
          'In de Outlook-simulator plannen studenten een tweewekelijks projectoverleg op een vrij slot voor alle vereiste collega’s, reserveren zaal Westpoort B en voegen de Teams-link toe.',
        reflectie:
          'We bespreken nette vergaderetiquette: op tijd reageren met Accepteren/Voorlopig/Weigeren en een korte agenda in de uitnodiging zetten.',
        afronding:
          'Studenten controleren op conflictmeldingen in de agenda en slaan Week 2 op.',
      },
      docenttips:
        'Leg het verschil tussen “Vereist” en “Optioneel” uit met een echt voorbeeld: de projectleider moet aanwezig zijn, een meelezende stagiair kan optioneel aansluiten.',
    },
    {
      level: 3,
      onderdeel: 'outlook',
      week: 3,
      title: 'Contactgroepen, opvolgvlaggen en taken beheren',
      subtitle:
        'Een distributielijst voor het projectteam aanmaken en dringende klantmails omzetten in taken met deadline en opvolgvlag',
      mosRefs: ['MO-400 4.1', 'MO-400 4.2'],
      digCompRefs: ['1.3 (Niveau B)', '2.1 (Niveau B)'],
      leerdoelen: [
        'Maakt en onderhoudt een contactgroep (distributielijst) zodat het hele projectteam in één keer foutloos gemaild wordt.',
        'Markeert actie-e-mails met opvolgvlaggen en concrete vervaldatums zodat geen enkele klantbelofte wegzakt.',
        'Beheert openstaande en voltooide taken overzichtelijk binnen het Taken-overzicht van Outlook.',
      ],
      fases: {
        start:
          'Een medewerker vergeet een nieuw teamlid steeds handmatig toe te voegen aan projectmails en laat een belangrijke klantvraag drie dagen ongelezen onderaan de inbox staan.',
        uitleg:
          'De docent demonstreert Contactgroepen in Personen (MO-400 4.1) en laat zien hoe één klik op een opvolgvlag een mail automatisch als taak met deadline zichtbaar maakt.',
        praktijk:
          'Studenten bouwen in de Outlook-simulator een contactgroep voor Project West, vlaggen urgente klantmails met realistische deadlines en handelen twee taken netjes af.',
        reflectie:
          'We bespreken hoe opvolgvlaggen en het takenlijstje helpen om je hoofd leeg te houden op drukke BPV-dagen zonder afspraken te vergeten.',
        afronding:
          'Studenten verifiëren hun contactgroep en takenlijst op de checklist en slaan Week 3 op.',
      },
      docenttips:
        'Laat studenten merken hoe snel je fouten voorkomt met een contactgroep: geen verkeerde naamgenoot meer uit de auto-aanvullijst kiezen.',
    },
    {
      level: 3,
      onderdeel: 'outlook',
      week: 4,
      title: 'Zakelijke escalatiemail en verdachte bijlagen beoordelen',
      subtitle:
        'Een professionele klachtenreactie schrijven, afzenderdomeinen en links inspecteren en verdachte macro-bijlagen veilig blokkeren',
      mosRefs: ['MO-400 2.1', 'Zelfverzekerd Digitaal'],
      digCompRefs: ['1.2 (Niveau B)', '4.1 (Niveau B)', '2.6 (Niveau B)'],
      leerdoelen: [
        'Stelt een rustige, oplossingsgerichte zakelijke reactie op bij een geëscaleerde klantklacht met behoud van professionele toon.',
        'Beoordeelt gevaarlijke bestandsextensies (zoals .docm, .xlsm, .zip, .exe) en dubbele extensies in inkomende mailbijlagen.',
        'Inspecteert domeinafwijkingen in afzender en reply-to-adres en blokkeert en rapporteert kwaadaardige berichten correct.',
      ],
      fases: {
        start:
          'In de inbox staan tegelijk een boze klantmail over een te late levering en een ogenschijnlijk officiële “pakbon_spoed.pdf.exe”; studenten bepalen de veilige aanpak.',
        uitleg:
          'De docent bespreekt professioneel de-escalerend mailen (erkennen, feiten, concrete oplossing) en de risico’s van macro-documenten en dubbele extensies.',
        praktijk:
          'In de Outlook-simulator formuleren studenten een professionele klachtenreactie en blokkeren en melden zij gevaarlijke bijlagen en vervalste reply-to-berichten.',
        reflectie:
          'We bespreken waarom je een boze mail nooit direct vanuit emotie verstuurt en hoe je bij twijfel over een bijlage telefonisch verifieert bij de echte afzender.',
        afronding:
          'Studenten checken hun foutenteller bij de bijlage- en tooncontroles en ronden Week 4 af.',
      },
      docenttips:
        'Wijs specifiek op het verschil tussen een veilige `.docx`/`.pdf` en een macro-enabled `.docm`/`.xlsm` van een onbekende afzender.',
    },
    {
      level: 3,
      onderdeel: 'outlook',
      week: 5,
      title: 'Praktijkproef Outlook Niveau 3 (MO-400): Volledig kantoorbeheer',
      subtitle:
        'Een drukke werkdag beheersen: inboxregels instellen, terugkerende vergadering met ruimte boeken, taken plannen en phishing afvangen',
      mosRefs: ['MO-400 1.3', 'MO-400 3.2', 'MO-400 4.2'],
      digCompRefs: ['2.1 (Niveau B)', '4.1 (Niveau B)'],
      leerdoelen: [
        'Configureert automatische inboxregels, kleurcategorieën, contactgroep en taken met opvolgvlag voor een druk kantoorpostvak.',
        'Plant een conflictvrije terugkerende vergadering met ruimte en Teams-link en weert verdachte macro- en phishingmails.',
        'Behaalt minimaal 80% op de Praktijkproef Outlook Niveau 3 (MO-400) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Outlook Niveau 3 (MO-400): jij neemt vandaag het volledige mail- en agendabeheer van een drukke afdeling over.',
        uitleg:
          'De docent zet de MO-400-beoordelingscriteria op een rij en benadrukt dat veilig afhandelen zonder agendaconflict of phishingfout bij ≥ 80% het PDF-certificaat oplevert.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de Outlook-simulator (regels, categorieën, terugkerende vergadering, contactgroep, taken en bijlagecheck).',
        reflectie:
          'Na afloop bespreken we welke Outlook-automatisering studenten direct de meeste tijdwinst oplevert tijdens hun vakopleiding en BPV.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit in Canvas LMS.',
      },
      docenttips:
        'Laat studenten eerst de verdachte berichten melden en wegwerken voordat ze inboxregels testen — zo werken ze met een veilige, schone inbox.',
    },

    // =========================================================================
    // MODULE 14 — MBO Niveau 3: OneDrive & SharePoint (n3-onedrive-sharepoint-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'onedrive-sharepoint',
      week: 1,
      title: 'Documentbibliotheken inrichten in SharePoint voor teamprojecten',
      subtitle:
        'Persoonlijke werkbestanden scheiden van gedeelde SharePoint-bibliotheken en vaste naamconventies afdwingen bij Evenementenbureau Spaarndam',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['1.3 (Niveau B)', '2.4 (Niveau B)'],
      leerdoelen: [
        'Richt een gestructureerde SharePoint-documentbibliotheek in voor een projectteam met duidelijke werk- en archiefmappen.',
        'Migreert gedeelde projectdocumenten vanuit persoonlijke OneDrive-opslag naar de centrale teamomgeving.',
        'Past een eenduidige projectnaamconventie met versienummers en datumnotatie consequent toe op alle teamfiles.',
      ],
      fases: {
        start:
          'Bij Evenementenbureau Spaarndam raakt de draaiboekplanning onvindbaar zodra de projectmedewerker ziek uitvalt omdat de bestanden op zijn privé-OneDrive stonden.',
        uitleg:
          'De docent legt uit hoe SharePoint-documentbibliotheken continuïteit borgen voor teams, hoe ze aansluiten op Microsoft Teams en welke naamgevingsregels versiechaos voorkomen.',
        praktijk:
          'Studenten verplaatsen in de OneDrive/SharePoint-simulator losse projectbestanden naar de centrale teambibliotheek, bouwen de projectstructuur op en uniformeren alle bestandsnamen.',
        reflectie:
          'We bespreken met de klas hoe een heldere teambibliotheek voorkomt dat een project stilvalt bij vakantie, ziekte of het einde van een stageperiode.',
        afronding:
          'Studenten verifiëren hun SharePoint-structuur op de live controlelijst en leggen Week 1 vast.',
      },
      docenttips:
        'Laat Niveau 3-studenten benoemen welke bestanden wél in OneDrive horen (concepten, eigen stageverslag) en welke direct in SharePoint thuishoren (alle teambestanden).',
    },
    {
      level: 3,
      onderdeel: 'onedrive-sharepoint',
      week: 2,
      title: 'Rechtenbeheer: lezen, bewerken, vervaldatum en toegang intrekken',
      subtitle:
        'Gedeelde links nauwkeurig instellen per doelgroep, vervaldatums toevoegen en overbodige bewerkrechten direct dichtzetten',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['2.2 (Niveau B)', '4.2 (Niveau B)'],
      leerdoelen: [
        'Stelt doelgerichte deelrechten in per ontvanger (Alleen weergeven, Controleren of Bewerken) passend bij de rol.',
        'Voegt een vervaldatum en downloadblokkade toe bij tijdelijke externe deellinks met vertrouwelijke inhoud.',
        'Inspecteert de lijst “Toegang beheren” en trekt verouderde of te ruime bewerkrechten direct in.',
      ],
      fases: {
        start:
          'Een oud-leverancier blijkt zes maanden na het evenement nog steeds bewerkrechten te hebben op de financiële begroting; we bekijken hoe dit via “Toegang beheren” opgelost wordt.',
        uitleg:
          'De docent toont het volledige deel- en machtigingenscherm in OneDrive/SharePoint, inclusief vervaldatums, downloaden blokkeren en direct intrekken van bestaande links.',
        praktijk:
          'In de simulator verlenen studenten exact passende rollen aan interne en tijdelijke externe partners, stellen een vervaldatum in en verwijderen twee gevaarlijke oude links.',
        reflectie:
          'Studenten bespreken waarom het principe “minst nodige rechten” (least privilege) zowel foutieve overschrijvingen als AVG-datalekken voorkomt.',
        afronding:
          'Studenten checken de rechtenaudit in de simulator en bewaren Week 2 in het voortgangspaspoort.',
      },
      docenttips:
        'Benadruk dat het verwijderen van een link in “Toegang beheren” direct de toegang stopt zonder het bestand zelf te hoeven verplaatsen of verwijderen.',
    },
    {
      level: 3,
      onderdeel: 'onedrive-sharepoint',
      week: 3,
      title: 'Versiegeschiedenis herstellen en gelijktijdig samenwerken',
      subtitle:
        'Een overschreven offerte terugzetten naar een eerdere versie zonder dataverlies en wijzigingen van collega’s controleren',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['2.4 (Niveau B)', '5.1 (Niveau B)'],
      leerdoelen: [
        'Opent en vergelijkt eerdere documentversies in de SharePoint-versiegeschiedenis op basis van auteur en tijdstip.',
        'Herstelt een per ongeluk overschreven offerte veilig naar de juiste voorgaande versie zonder losse kopieën te maken.',
        'Werkt ordelijk samen in één gedeeld document met duidelijke afspraken over gelijktijdige bewerkingen.',
      ],
      fases: {
        start:
          'Een stagiair heeft per ongeluk drie tabellen uit de definitieve klantofferte gewist en opgeslagen; zonder versiegeschiedenis zou een hele dag werk verloren zijn.',
        uitleg:
          'De docent demonstreert automatische Versiegeschiedenis in OneDrive en SharePoint en legt uit waarom je voortaan geen “_v1, _v2, _v3_definitief”-bestanden meer hoeft aan te maken.',
        praktijk:
          'Studenten analyseren in de OneDrive/SharePoint-simulator het versielogboek van een beschadigde offerte, kiezen de laatste correcte revisie en zetten deze foutloos terug.',
        reflectie:
          'We bespreken wanneer je een eerdere versie herstelt versus downloadt als vergelijkingskopie tijdens gelijktijdige teamredactie.',
        afronding:
          'Studenten controleren of de juiste offerteversie actief is en slaan Week 3 op.',
      },
      docenttips:
        'Laat zien dat het herstellen van een eerdere versie geen geschiedenis wist — de overschreven versie blijft als voorlaatste nummer zichtbaar.',
    },
    {
      level: 3,
      onderdeel: 'onedrive-sharepoint',
      week: 4,
      title: 'Synchronisatieproblemen oplossen en cloudopslag opschonen',
      subtitle:
        'Dubbele kopieën, synchronisatieconflicten en onnodig grote bestanden opsporen en duurzaam archiveren bij Bouwadvies Noord',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['5.1 (Niveau B)', '4.4 (Niveau B)'],
      leerdoelen: [
        'Herkent en lost veelvoorkomende OneDrive-synchronisatiestatussen en conflictbestanden (met computernaam) op.',
        'Spoort dubbele grote mediabestanden en verouderde kladkopieën op om digitale opslagvervuiling te verminderen.',
        'Bepaalt welke bestanden gearchiveerd of definitief opgeruimd worden voor lagere datacenterbelasting en overzicht.',
      ],
      fases: {
        start:
          'Bij Bouwadvies Noord staan acht kopieën van dezelfde bouwtekeningen met synchronisatie-waarschuwingen en een overvolle opslag; we bespreken zowel het werk- als milieueffect.',
        uitleg:
          'De docent licht de cloudstatus-icoontjes, conflictoplossing en duurzaam digitaal opslagbeheer toe (bewust opschonen bespaart energie in datacenters).',
        praktijk:
          'In de simulator lossen studenten twee synchronisatieconflicten op, schonen grote dubbele video’s en kladbestanden op en verplaatsen afgeronde projecten naar het Archief.',
        reflectie:
          'Studenten rekenen globaal door hoeveel overbodige kopieën er op een gemiddelde afdeling rondzwerven en benoemen één maandelijkse opschoonroutine.',
        afronding:
          'Studenten controleren dat alle synchronisatieconflicten en dubbele kopieën opgelost zijn voor Week 4.',
      },
      docenttips:
        'Koppel het thema “opslag opschonen” expliciet aan MBO Raad 4.4 (milieu): onnodige dubbele gigabytes in de cloud verbruiken continu stroom en koeling.',
    },
    {
      level: 3,
      onderdeel: 'onedrive-sharepoint',
      week: 5,
      title: 'Praktijkproef OneDrive & SharePoint Niveau 3: Teamomgeving beheren',
      subtitle:
        'Een projectbibliotheek opzetten, rechten per rol toekennen, een eerdere documentversie herstellen en een datalek via publieke link voorkomen',
      mosRefs: ['MS Learn M365 Collaboration'],
      digCompRefs: ['1.3 (Niveau B)', '2.2 (Niveau B)', '4.2 (Niveau B)'],
      leerdoelen: [
        'Richt zelfstandig een SharePoint-projectbibliotheek in met rolgebonden rechten, vervaldatums en zonder publieke leklinks.',
        'Herstelt een overschreven document via Versiegeschiedenis en lost een synchronisatieconflict zonder dataverlies op.',
        'Behaalt minimaal 80% op de Praktijkproef OneDrive & SharePoint Niveau 3 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef OneDrive & SharePoint Niveau 3: jij bent beheerder van de projectbibliotheek en lost tegelijk een rechtenlek, versiecrash en conflict op.',
        uitleg:
          'De docent herhaalt de vier toetspunten van de Praktijkproef en wijst op de slaagnorm van ≥ 80% waarmee het officiële PDF-certificaat beschikbaar wordt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de OneDrive/SharePoint-simulator tot elk rechten- en herstelcriterium op groen staat.',
        reflectie:
          'Na afloop bespreken studenten welke SharePoint-handeling hen het zekerst maakt in het beheren van gezamenlijke bedrijfsdocumenten.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Herinner studenten eraan om na het aanpassen van een publieke link nog één keer de lijst “Toegang beheren” te openen ter verificatie.',
    },

    // =========================================================================
    // MODULE 15 — MBO Niveau 3: Microsoft Teams (n3-teams-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'teams',
      week: 1,
      title: 'Kanalen structureren en aankondigingen met @vermeldingen inzetten',
      subtitle:
        'Projectkanalen overzichtelijk opzetten en belangrijke roosterwijzigingen gericht communiceren met een aankondiging en @kanaal-vermelding',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.1 (Niveau B)', '2.4 (Niveau B)'],
      leerdoelen: [
        'Maakt logisch benoemde standaardkanalen aan met duidelijke omschrijving voor een nieuw afdelingsproject.',
        'Formatteert een belangrijke mededeling als opvallende Aankondiging met koptekst en duidelijke actiepunten.',
        'Zet @persoon-, @kanaal- en @team-vermeldingen gericht en spaarzaam in zonder onnodige meldingsdrukte.',
      ],
      fases: {
        start:
          'Een belangrijke wijziging van de veiligheidstraining wordt door de helft van het team gemist omdat hij als kort berichtje zonder kop of vermelding tussen de chat verdween.',
        uitleg:
          'De docent demonstreert kanaalstructurering, het opstellen van een Teams-aankondiging met onderwerp en het verschil tussen @persoon, @kanaal en @team.',
        praktijk:
          'Studenten richten in de Teams-simulator twee nieuwe projectkanalen in en plaatsen een heldere rooster-aankondiging met gerichte @vermeldingen.',
        reflectie:
          'We bespreken wanneer een @team-vermelding terecht is (echte urgentie voor iedereen) en wanneer je daarmee collega’s onnodig stoort.',
        afronding:
          'Studenten controleren kanaalnamen, aankondigingsopmaak en @vermeldingen en slaan Week 1 op.',
      },
      docenttips:
        'Laat studenten het verschil ervaren tussen een plat bericht en een Aankondiging met duidelijke kop; op een drukke werkdag vergroot dat de leesbereidheid enorm.',
    },
    {
      level: 3,
      onderdeel: 'teams',
      week: 2,
      title: 'Samenwerken in gedeelde bestanden en kanaal-tabbladen toevoegen',
      subtitle:
        'Belangrijke werkdocumenten vastpinnen als tabblad en via één centrale versie samenwerken in plaats van losse mailbijlagen',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.4 (Niveau B)', '1.3 (Niveau B)'],
      leerdoelen: [
        'Pint veelgebruikte documenten (zoals projectplanning of draaiboek) vast als eigen tabblad bovenaan een Teams-kanaal.',
        'Start een inhoudelijke documentbespreking direct naast het gedeelde bestand in plaats van losse e-mails te sturen.',
        'Houdt de bestandenlijst in het kanaal schoon met logische submappen en één actuele werkversie.',
      ],
      fases: {
        start:
          'Elke maandag vragen vijf collega’s in de chat: “Waar stond die nieuwe planning ook alweer?”; vastpinnen als kanaaltabblad lost dit structureel op.',
        uitleg:
          'De docent toont hoe je een Excel- of Word-bestand uit het tabblad Bestanden als direct tabblad vastpint en hoe co-editing in Teams werkt.',
        praktijk:
          'In de Teams-simulator ordenen studenten het tabblad Bestanden, pinnen zij de projectplanning vast als kanaaltabblad en plaatsen zij een opmerking bij het gezamenlijke draaiboek.',
        reflectie:
          'We bespreken hoeveel tabbladen per kanaal overzichtelijk blijven (maximaal 4–5) zodat een kanaal geen rommelige balk wordt.',
        afronding:
          'Studenten verifiëren vastgepinde tabbladen en centrale bestandsupdates en ronden Week 2 af.',
      },
      docenttips:
        'Wijs erop dat het verwijderen van een kanaaltabblad alleen de snelkoppeling weghaalt en niet het onderliggende SharePoint-bestand wist.',
    },
    {
      level: 3,
      onderdeel: 'teams',
      week: 3,
      title: 'Online vergaderingen organiseren met lobby en opnameregels',
      subtitle:
        'Een klantoverleg plannen, de digitale lobby configureren en AVG-toestemming vragen voordat een opname start',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['4.2 (Niveau B)', '2.2 (Niveau B)'],
      leerdoelen: [
        'Plant een externe Teams-vergadering met een beveiligde digitale lobby zodat gasten niet ongezien binnenkomen.',
        'Stelt presentator- en deelnemersrechten goed in zodat externe bezoekers geen ongewenste controle over de sessie krijgen.',
        'Vraagt aantoonbaar vooraf AVG-toestemming aan alle deelnemers voordat een vergaderopname of transcriptie wordt gestart.',
      ],
      fases: {
        start:
          'Tijdens een vertrouwelijk voorbesprek over een klantofferte stapt de klant vijf minuten te vroeg binnen omdat de lobby openstond; daarna start iemand zonder waarschuwing een opname.',
        uitleg:
          'De docent demonstreert Vergaderopties in Teams (Wie kan de lobby omzeilen, Wie mag presenteren) en licht de wettelijke AVG-regels rond beeld- en geluidsopnames toe.',
        praktijk:
          'Studenten configureren in de Teams-simulator de lobby- en presentatoropties voor een klantgesprek, laten de gast op het juiste moment toe en doorlopen het AVG-opnameprotocol.',
        reflectie:
          'We bespreken wat je doet als één deelnemer bezwaar maakt tegen het opnemen van een online overleg (niet opnemen, wel korte notulen maken).',
        afronding:
          'Studenten checken dat zowel lobbybeveiliging als opnametoestemming foutloos staan ingesteld en slaan Week 3 op.',
      },
      docenttips:
        'Laat studenten onthouden: “Lobby = gesloten spreekkamerdeur”; bij externe klanten zet je “Alleen personen in mijn organisatie” om de lobby te omzeilen.',
    },
    {
      level: 3,
      onderdeel: 'teams',
      week: 4,
      title: 'Meldingen, statusbeheer en veilig een venster delen',
      subtitle:
        'Je beschikbaarheidsstatus en kanaalmeldingen slim afstemmen en alleen het juiste toepassingsvenster delen zonder privémeldingen te tonen',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['5.2 (Niveau B)', '4.1 (Niveau B)', '2.6 (Niveau B)'],
      leerdoelen: [
        'Stelt beschikbaarheidsstatus (Niet storen bij presenteren) en kanaalmeldingen doelgericht in voor geconcentreerd werken.',
        'Deelt tijdens een online meeting specifiek één toepassingsvenster in plaats van het volledige bureaublad.',
        'Voorkomt datalekken en gênante pop-ups door meldingen te dempen en gevoelige tabbladen vooraf te sluiten.',
      ],
      fases: {
        start:
          'Tijdens een klantpresentatie deelt een medewerker zijn hele scherm en schuift er een chatpop-up met salarisgegevens en een interne opmerking over de klant in beeld.',
        uitleg:
          'De docent demonstreert het cruciale verschil tussen “Volledig scherm delen” en “Venster delen”, statusbeheer (Niet storen) en het afstemmen van Teams-meldingen.',
        praktijk:
          'In de Teams-simulator zetten studenten hun status op Niet storen, stellen kanaalmeldingen per prioriteit in en delen uitsluitend het juiste presentatievenster zonder datalek.',
        reflectie:
          'Studenten maken een persoonlijke “3-puntencheck vóór scherm delen” die zij op elke online stage- of schoolpresentatie kunnen gebruiken.',
        afronding:
          'Studenten controleren of alle schermdeel- en statuscontroles groen zijn en bereiden zich voor op Week 5.',
      },
      docenttips:
        'Laat de foutfeedback op “Heel scherm delen terwijl mailbox openstaat” bespreken; dit is in de praktijk één van de meest voorkomende privacy-incidenten.',
    },
    {
      level: 3,
      onderdeel: 'teams',
      week: 5,
      title: 'Praktijkproef Teams Niveau 3: Projectkanaal en klantoverleg leiden',
      subtitle:
        'Een nieuw projectkanaal inrichten, een duidelijke aankondiging plaatsen, een bestand vastpinnen en een veilig klantoverleg met lobby leiden',
      mosRefs: ['MS Learn Teams Education'],
      digCompRefs: ['2.4 (Niveau B)', '4.2 (Niveau B)'],
      leerdoelen: [
        'Richt zelfstandig een projectkanaal in met duidelijke aankondiging, gerichte @vermelding en vastgepind werktabblad.',
        'Leidt een veilig klantoverleg met geconfigureerde lobby, AVG-opnametoestemming, status Niet storen en venster-delen.',
        'Behaalt minimaal 80% op de Praktijkproef Teams Niveau 3 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef Teams Niveau 3: als projectcoördinator richt jij het volledige kanaal in en leid je het online klantoverleg professioneel en AVG-veilig.',
        uitleg:
          'De docent herhaalt de beoordelingseisen van de Praktijkproef en wijst op de slaagnorm van ≥ 80% om het printbare A4 PDF-certificaat te ontgrendelen.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig alle Praktijkproef-opdrachten af in de Teams-simulator (kanaal, aankondiging, tabblad, lobby, AVG-opname en veilig venster delen).',
        reflectie:
          'Na afloop bespreken we hoe studenten deze professionele Teams-werkwijze inzetten bij projectweken en online overleggen met BPV-opdrachtgevers.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en leveren dit in via Canvas LMS.',
      },
      docenttips:
        'Controleer of studenten vóór het delen van het venster ook echt de status “Niet storen” hebben aangezet; dat bespaart onnodige foutpunten.',
    },

    // =========================================================================
    // MODULE 16 — MBO Niveau 3: OneNote, Forms & Planner (n3-onenote-forms-planner-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'onenote-forms-planner',
      week: 1,
      title: 'Vergadernotities structureren en koppelen in OneNote',
      subtitle:
        'Een teamnotitieblok met sectiegroepen, vaste vergadersjablonen en doorzoekbare actiepunt-tags inrichten voor ICT-servicedesk Westpoort',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['1.3 (Niveau B)', '2.4 (Niveau B)'],
      leerdoelen: [
        'Structureert een gedeeld teamnotitieblok met sectiegroepen en subpagina’s voor wekelijkse teamoverleggen.',
        'Richt een herbruikbaar vergadersjabloon in met vaste onderdelen (Aanwezigen, Besluiten, Actiepunten met eigenaar).',
        'Labelt besluiten en actiepunten consequent met zoekbare tags zodat elk teamlid openstaande punten in één overzicht ziet.',
      ],
      fases: {
        start:
          'Bij ICT-servicedesk Westpoort schrijft elke collega vergadernotulen in een los Word-bestand met een andere opmaak, waardoor niemand meer weet wat vorige maand is besloten.',
        uitleg:
          'De docent demonstreert sectiegroepen, subpagina’s, vergadersjablonen en het tag-overzicht in OneNote als gedeeld teamgeheugen.',
        praktijk:
          'Studenten bouwen in de OneNote-werkbank van de simulator een teamnotitieblok met vergadersjabloon, vullen notulen met subpagina’s in en markeren besluiten en actiepunten.',
        reflectie:
          'We bespreken hoe je notulen kort en actiegericht houdt (wie doet wat vóór wanneer?) in plaats van een woordelijk verslag.',
        afronding:
          'Studenten verifiëren secties, sjabloononderdelen en actie-tags en bewaren Week 1.',
      },
      docenttips:
        'Laat de “Wie-Wat-Wanneer”-regel terugkomen bij elk actiepunt in OneNote; een actie zonder eigenaar of datum blijft in de praktijk liggen.',
    },
    {
      level: 3,
      onderdeel: 'onenote-forms-planner',
      week: 2,
      title: 'Microsoft Forms bouwen met secties, validatie en organisatie-instellingen',
      subtitle:
        'Een professioneel stage-evaluatieformulier opzetten met getalsvalidatie, verplichte velden en afgeschermde interne toegang',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['3.1 (Niveau B)', '4.2 (Niveau B)'],
      leerdoelen: [
        'Verdeelt een langer Microsoft Forms-formulier in logische, overzichtelijke secties voor een prettige invulervaring.',
        'Voegt invoervalidatie toe (zoals numerieke grenzen en verplichte keuzes) om foutieve en onvolledige antwoorden te voorkomen.',
        'Beveiligt een intern evaluatieformulier met organisatie-only toegang en één reactie per persoon (AVG-bewust).',
      ],
      fases: {
        start:
          'Een eerdere stage-enquête leverde antwoorden op als “ongeveer tien uur” in een cijferveld en werd per ongeluk ook door buitenstaanders ingevuld.',
        uitleg:
          'De docent laat zien hoe secties een formulier overzichtelijk houden, hoe beperkingen/validatie schone data afdwingen en welke reactie-instellingen bij interne formulieren horen.',
        praktijk:
          'In de Forms-simulator bouwen studenten een stage-evaluatie in twee secties, stellen getalsvalidatie (1–40 uur) in en vergrendelen het formulier op alleen interne medewerkers.',
        reflectie:
          'Studenten bespreken wanneer je “Naam vastleggen” aan- of juist uitzet (anonieme feedback versus officiële aanmelding).',
        afronding:
          'Studenten testen hun validatieregels en interne toegangsinstelling in de voorbeeldmodus en slaan Week 2 op.',
      },
      docenttips:
        'Laat studenten bij het testen expres een ongeldige waarde (bijv. 99 uur of tekst) invoeren zodat ze zelf zien dat hun validatie echt werkt.',
    },
    {
      level: 3,
      onderdeel: 'onenote-forms-planner',
      week: 3,
      title: 'Projectplanning opzetten met Planner-buckets, checklists en deadlines',
      subtitle:
        'Een evenementenplanning verdelen in buckets, subtaken en toewijzingen met realistische vervaldatums en voortgangslabels',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['2.4 (Niveau B)', '5.3 (Niveau B)'],
      leerdoelen: [
        'Structureert een teamproject in logische Planner-buckets per fase of discipline (Voorbereiding, Uitvoering, Communicatie).',
        'Werkt taakkaarten uit met prioriteit, vervaldatum, kleurlabels, eigenaar en concrete checklist-subtaken.',
        'Gebruikt kaartvoorbeelden en labels slim om een realistisch uitvoeringsplan voor het hele team inzichtelijk te maken.',
      ],
      fases: {
        start:
          'Een open dag op de campus nadert en alle acties staan in één ongestructureerde lijst zonder prioriteit of deadlines; we brengen overzicht aan met Planner.',
        uitleg:
          'De docent demonstreert het opzetten van buckets, prioriteiten (Dringend/Belangrijk), kleurlabels en checklists op taakkaarten in Microsoft Planner.',
        praktijk:
          'Studenten richten in de Planner-simulator het evenementenbord in met drie buckets, maken vijf complete taakkaarten met deadlines en subtaken en wijzen teamleden toe.',
        reflectie:
          'We bespreken waarom te grote container-taken (“Evenement regelen”) niet werken en hoe subtaken op een checklist werk behapbaar maken.',
        afronding:
          'Studenten controleren buckets, deadlines, labels en toewijzingen en bewaren Week 3.',
      },
      docenttips:
        'Wijs op het verschil tussen één eigenaar per taak en “iedereen toevoegen”: als zes mensen aan één kaart hangen, voelt niemand zich eindverantwoordelijk.',
    },
    {
      level: 3,
      onderdeel: 'onenote-forms-planner',
      week: 4,
      title: 'Knelpunten en achterstallige taken opsporen in Planner',
      subtitle:
        'Overbelaste teamleden en verlopen deadlines herkennen op het takenbord en de werkverdeling tijdig bijsturen',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['1.1 (Niveau B)', '5.1 (Niveau B)'],
      leerdoelen: [
        'Filtert en groepeert het Planner-bord op Toegewezen aan, Vervaldatum en Voortgang om knelpunten direct bloot te leggen.',
        'Identificeert overbelaste teamleden en achterstallige taken met verlopen deadline nog vóór het project vastloopt.',
        'Herverdeelt taken en actualiseert prioriteiten en vervaldatums zodat de planning weer haalbaar is.',
      ],
      fases: {
        start:
          'Eén collega blijkt zes urgente taken tegelijk te hebben waarvan er twee al te laat zijn, terwijl een andere collega nog ruimte heeft; via de filterweergave zie je dit in tien seconden.',
        uitleg:
          'De docent laat zien hoe je in Planner schakelt tussen groepering op Bucket, Toegewezen aan en Voortgang en hoe je achterstallige taken filtert en herverdeelt.',
        praktijk:
          'In de Planner-simulator analyseren studenten een scheefgelopen projectbord, filteren achterstallige kaarten, herverdelen twee taken naar een vrij teamlid en passen deadlines aan.',
        reflectie:
          'We bespreken hoe je op een vakopleiding of stage professioneel en collegiaal bespreekt dat een taak dreigt uit te lopen.',
        afronding:
          'Studenten controleren of de werkbelasting in balans is en er geen onbeheerde verlopen taken meer staan en ronden Week 4 af.',
      },
      docenttips:
        'Laat studenten eerst de grafiek-/overzichtsstand bekijken voordat ze schuiven — zo leren ze sturen op feiten in plaats van op gevoel.',
    },
    {
      level: 3,
      onderdeel: 'onenote-forms-planner',
      week: 5,
      title: 'Praktijkproef Productiviteit Niveau 3: Klantproject organiseren',
      subtitle:
        'Een complete projectworkflow opzetten: OneNote-notulen met tags, gevalideerd Forms-intakeformulier en een strak Planner-takenbord',
      mosRefs: ['MS Learn M365 Education'],
      digCompRefs: ['2.4 (Niveau B)', '3.1 (Niveau B)', '5.3 (Niveau B)'],
      leerdoelen: [
        'Organiseert een volledig klantproject met gestructureerde OneNote-vergadernotulen en doorzoekbare actiepunt-tags.',
        'Bouwt een intern gevalideerd Forms-intakeformulier met secties en balanceert het bijbehorende Planner-bord zonder achterstand.',
        'Behaalt minimaal 80% op de Praktijkproef Productiviteit Niveau 3 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef Productiviteit Niveau 3: als projectcoördinator breng je OneNote, Forms en Planner samen voor een nieuw klanttraject.',
        uitleg:
          'De docent herhaalt de samenhang van de drie praktijksimulaties en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat vrijspeelt.',
        praktijk:
          'Studenten voeren 50 minuten zelfstandig de Praktijkproef uit over OneNote (notulensjabloon & tags), Forms (secties, validatie & interne toegang) en Planner (buckets & knelpuntherstel).',
        reflectie:
          'Na de Praktijkproef bespreken studenten hoe zij deze keten van noteren, uitvragen en plannen kunnen inzetten tijdens hun afstudeer- of BPV-project.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in via Canvas LMS.',
      },
      docenttips:
        'Wijs studenten op de duidelijke modus-tabs in de productiviteitssimulator zodat ze geen van de drie onderdelen (OneNote, Forms, Planner) overslaan.',
    },

    // =========================================================================
    // MODULE 17 — MBO Niveau 3: Veilig Werken, AVG & Copilot (AI) (n3-veilig-ai-w1 .. w5)
    // =========================================================================
    {
      level: 3,
      onderdeel: 'veilig-ai',
      week: 1,
      title: 'AVG-anonimisering bij documenten, e-mail en AI-gebruik',
      subtitle:
        'Gevoelige klant- en cliëntgegevens herkennen en verwijderen uit een rapport voordat het wordt gedeeld of samengevat met AI',
      mosRefs: ['MBO Raad 4.2', 'Zelfverzekerd Digitaal'],
      digCompRefs: ['4.2 (Niveau B)', '2.2 (Niveau B)'],
      leerdoelen: [
        'Onderscheidt gewone en bijzondere persoonsgegevens (zoals gezondheid, BSN, financiële data) in complexe werkteksten.',
        'Anonimiseert en pseudonimiseert een cliëntrapport zodanig dat personen ook indirect niet meer herleidbaar zijn.',
        'Past de juiste AVG-beslisregel toe voordat gegevens intern gedeeld of ingevoerd worden in een AI-hulpmiddel.',
      ],
      fases: {
        start:
          'Een medewerker wil een lang klantverslag snel laten samenvatten door een publieke AI-tool, maar er staan namen, geboortedata en medische details in; we analyseren het datalek.',
        uitleg:
          'De docent legt het verschil uit tussen directe en indirecte herleidbaarheid (bijv. “de enige 62-jarige bewoner op de 3e etage”) en demonstreert zorgvuldige anonimisering.',
        praktijk:
          'Studenten sporen in de AVG-redactietool van de simulator alle directe én indirecte persoonsgegevens op en anonimiseren het rapport volledig vóór verzending en AI-samenvatting.',
        reflectie:
          'We bespreken het verschil tussen een beveiligde school-/bedrijfsomgeving van Copilot en een gratis publieke chatbot qua gegevensbescherming.',
        afronding:
          'Studenten verifiëren dat alle gevoelige fragmenten correct gemaskeerd zijn en bewaren Week 1.',
      },
      docenttips:
        'Laat studenten specifiek zoeken naar indirecte herkenningspunten (combinatie van woonplaats + zeldzaam beroep + datum); dat tilt AVG-bewustzijn echt naar Niveau B.',
    },
    {
      level: 3,
      onderdeel: 'veilig-ai',
      week: 2,
      title: 'Auteursrecht, Creative Commons-licenties en bronvermelding',
      subtitle:
        'Beeldmateriaal en teksten beoordelen op gebruiksrechten, juiste licenties kiezen en bronnen netjes vermelden in zakelijke documenten',
      mosRefs: ['MBO Raad 3.3', 'MBO Raad 2.2'],
      digCompRefs: ['3.3 (Niveau B)', '2.2 (Niveau B)'],
      leerdoelen: [
        'Leest Creative Commons-licenties (CC0, CC BY, CC BY-NC, CC BY-ND) en standaard auteursrecht correct af.',
        'Selecteert uitsluitend rechtmatig bruikbaar beeld- en tekstmateriaal voor een commerciële bedrijfspresentatie of website.',
        'Stelt een correcte bron- en naamsvermelding op, inclusief transparante vermelding bij AI-gegenereerd materiaal.',
      ],
      fases: {
        start:
          'Een stagiair plukt een mooie foto uit Google Afbeeldingen voor de bedrijfsfolder en het bedrijf krijgt een schadeclaim van € 450; we bekijken waarom dat zo vaak gebeurt.',
        uitleg:
          'De docent legt de bouwstenen van Creative Commons uit (BY, NC, SA, ND), het verschil tussen schoolopdracht en commercieel bedrijfsgebruik, en AI-auteursrechtvragen.',
        praktijk:
          'In de licentie- en broncontrole van de simulator keuren studenten zes bronnen op commercieel gebruik, kiezen veilige alternatieven en stellen correcte naamsvermeldingen op.',
        reflectie:
          'We bespreken waar je betrouwbare rechtenvrije beelden vindt (bijv. eigen foto’s met toestemming of CC0/stockbibliotheek) en hoe je AI-afbeeldingen eerlijk benoemt.',
        afronding:
          'Studenten controleren hun licentiebeoordelingen zonder overtredingen en ronden Week 2 af.',
      },
      docenttips:
        'Maak het verschil tussen “CC BY-NC” (niet-commercieel — mag dus NIET op een bedrijfswebsite!) en “CC BY” concreet met een stagevoorbeeld.',
    },
    {
      level: 3,
      onderdeel: 'veilig-ai',
      week: 3,
      title: 'Doelgerichte Copilot-prompts schrijven voor Word, Excel en Outlook',
      subtitle:
        'Een zwakke vraag verbeteren tot een gestructureerde prompt met Doel, Context, Bron en Verwachting zonder vertrouwelijke data',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 2.1'],
      digCompRefs: ['2.1 (Niveau B)', '5.3 (Niveau B)'],
      leerdoelen: [
        'Bouwt een gestructureerde Microsoft Copilot-prompt op volgens het officiële vierluik: Doel, Context, Bron en Verwachting.',
        'Verwijdert vertrouwelijke klant- en persoonsgegevens systematisch uit prompts voordat ze worden uitgevoerd.',
        'Vergelijkt de kwaliteit van een vage prompt met een gerichte beroepsprompt voor Word, Excel of Outlook.',
      ],
      fases: {
        start:
          'We testen op het bord het verschil tussen “Schrijf een mail” en een scherpe prompt met doelgroep, toon, lengte en kernpunten voor een leveringsvertraging.',
        uitleg:
          'De docent introduceert het Microsoft Learn promptmodel (Doel + Context + Bron + Verwachting) en laat concrete voorbeelden zien voor Word, Excel-uitleg en Outlook.',
        praktijk:
          'Studenten bouwen in de Copilot-promptbouwer van de simulator drie complete beroepsprompts op, verwijderen PII-lekken en kiezen de juiste outputstructuur.',
        reflectie:
          'Studenten bespreken hoe goede prompts ook hun eigen schrijfvaardigheid verbeteren omdat je eerst scherp moet nadenken over doel en doelgroep.',
        afronding:
          'Studenten verifiëren dat alle vier promptelementen en de AVG-check op groen staan en slaan Week 3 op.',
      },
      docenttips:
        'Laat studenten bij “Verwachting” altijd concrete randvoorwaarden opnemen: gewenste toon (B1/zakelijk), opmaak (3 bullets) en maximale lengte.',
    },
    {
      level: 3,
      onderdeel: 'veilig-ai',
      week: 4,
      title: 'AI-output kritisch factchecken en transparant labelen',
      subtitle:
        'Feitelijke fouten, verzonnen cijfers en ongepaste toon in een door AI geschreven concept opsporen, corrigeren en als AI-ondersteund labelen',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 1.2 & 3.3'],
      digCompRefs: ['1.2 (Niveau B)', '3.3 (Niveau B)'],
      leerdoelen: [
        'Herkent typische AI-hallucinaties zoals verzonnen wetsartikelen, niet-bestaande bronnen, rekenfouten en te stellige beweringen.',
        'Controleert AI-output systematisch tegen betrouwbare primaire bronnen en corrigeert onjuistheden en ongepaste toon.',
        'Labelt AI-ondersteunde beroepsproducten transparant conform school- en bedrijfsrichtlijnen.',
      ],
      fases: {
        start:
          'Een door AI geschreven adviesbrief klinkt vloeiend en overtuigend, maar noemt een verzonnen subsidiebedrag en een verouderd wetsjaar; studenten spotten de valkuil.',
        uitleg:
          'De docent legt uit waarom taalmodellen soms overtuigend “hallucineren” en demonstreert een snelle 3-punts factcheck (Cijfers, Bronnen, Toon/Context) plus transparant labelen.',
        praktijk:
          'In de AI-factchecktool van de simulator markeren studenten alle feitelijke fouten en verzonnen bronnen in een Copilot-concept, corrigeren de tekst en voegen het vereiste AI-label toe.',
        reflectie:
          'We bespreken waarom een goed klinkende tekst gevaarlijker kan zijn dan een slecht geschreven tekst als niemand de feiten controleert.',
        afronding:
          'Studenten controleren of alle verborgen AI-fouten gevonden en hersteld zijn voor Week 4.',
      },
      docenttips:
        'Laat studenten één vuistregel onthouden: “Hoe zekerder een AI-tekst klinkt over getallen, jaartallen of regels, hoe belangrijker jouw eigen broncheck is.”',
    },
    {
      level: 3,
      onderdeel: 'veilig-ai',
      week: 5,
      title: 'Praktijkproef Veilig & Copilot AI Niveau 3: Verantwoord werken met M365 en AI',
      subtitle:
        'Een volledige werkcasus afronden: AVG-gegevens anonimiseren, licentie kiezen, een sterke Copilot-prompt bouwen en fouten in de AI-tekst corrigeren',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 1.2–4.2'],
      digCompRefs: ['1.2 (Niveau B)', '2.1 (Niveau B)', '4.2 (Niveau B)', '5.4 (Niveau B)'],
      leerdoelen: [
        'Combineert AVG-anonimisering, juiste licentiekeuze en gestructureerde Copilot-prompting (Doel/Context/Bron/Verwachting) in één beroepscasus.',
        'Factcheckt gegenereerde AI-output op hallucinaties en voorziet het eindproduct van correcte bronvermelding en transparant AI-label.',
        'Behaalt minimaal 80% op de Praktijkproef Veilig & Copilot AI Niveau 3 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Veilig & Copilot AI Niveau 3: voor een nieuw klantadvies combineer je privacy, auteursrecht, slimme Copilot-prompts en kritische eindcontrole.',
        uitleg:
          'De docent overloopt de vier onderdelen van de Praktijkproef en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat ontgrendelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de Security/AI-simulator tot AVG-check, licentie, promptkwaliteit en factcheck op groen staan.',
        reflectie:
          'Na afloop benoemen studenten welke persoonlijke leerdoelen zij hebben om op de werkvloer bij te blijven met snelle AI- en privacy-ontwikkelingen.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en uploaden dit in Canvas LMS.',
      },
      docenttips:
        'Bespreek na de proef kort welk AI-label studenten in hun eigen opleiding mogen gebruiken; dat koppelt de simulator direct aan het actuele schoolbeleid.',
    },

    // =========================================================================
    // MODULE 18 — MBO Niveau 4: Microsoft Word (n4-word-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'word',
      week: 1,
      title: 'Huisstijlsjablonen (.dotx), eigen stijlen en bouwstenen (Snelonderdelen)',
      subtitle:
        'Een herbruikbaar organisatiesjabloon met eigen kleurenpalet, aangepaste alinea- en tabelstijlen en Snelonderdelen ontwerpen voor Amstel Advies',
      mosRefs: ['MO-111 1.1', 'MO-111 2.3', 'MO-111 3.1', 'MO-111 3.2'],
      digCompRefs: ['3.1 (Niveau C)', '5.2 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een herbruikbaar Word-huisstijlsjabloon (.dotx) met eigen kleurenpalet, lettertypeset en vaste stijlhiërarchie.',
        'Maakt en wijzigt aangepaste alinea- en tabelstijlen met strikte regelovergangsopties (Bij volgende alinea houden).',
        'Slaat terugkerende tekstblokken zoals juridische disclaimers op als herbruikbare bouwstenen (Snelonderdelen).',
      ],
      fases: {
        start:
          'Amstel Advies merkt dat adviseurs elk een eigen versie van het briefpapier gebruiken met afwijkende marges en oude disclaimers; één centraal .dotx-sjabloon lost dit definitief op.',
        uitleg:
          'De docent behandelt MO-111 sjabloonontwerp (.dotx vs .docx), aangepaste stijlen, alinea-uitloopregels (Regels bij elkaar houden) en bouwstenen/Snelonderdelen.',
        praktijk:
          'Studenten bouwen in de Word-simulator het officiële Amstel Advies-sjabloon met aangepaste Kop- en tabelstijl, kleurenthema en herbruikbare disclaimer-bouwsteen.',
        reflectie:
          'We bespreken hoe een middenkaderfunctionaris een nieuw huisstijlsjabloon uitrolt zodat collega’s het ook echt moeiteloos gebruiken.',
        afronding:
          'Studenten verifiëren sjablooninstellingen, eigen stijlen en Snelonderdelen op de controlelijst en bewaren Week 1.',
      },
      docenttips:
        'Benadruk het kernverschil tussen .docx en .dotx: dubbelklikken op een .dotx opent automatisch een nieuw naamloos document zodat het bronsjabloon nooit per ongeluk overschreven wordt.',
    },
    {
      level: 4,
      onderdeel: 'word',
      week: 2,
      title: 'Gevorderd zoeken en vervangen met jokertekens (wildcards) en opmaak',
      subtitle:
        'Honderden inconsistente datum- en referentiecodes automatisch opschonen met wildcards en opmaakvervanging zonder handwerk',
      mosRefs: ['MO-111 2.1', 'MO-111 2.2'],
      digCompRefs: ['3.2 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Stelt gerichte jokertekenpatronen (wildcards zoals [0-9]{4}, ?, *) op om variabele codes en data betrouwbaar te matchen.',
        'Combineert Zoeken en vervangen met opmaakcriteria (stijl, vet, kleur) en speciale tekens (^p, ^t) om grote bestanden op te schonen.',
        'Valideert wildcard-vervangingen gecontroleerd op steekproeven voordat “Alles vervangen” wordt uitgevoerd.',
      ],
      fases: {
        start:
          'Een geëxporteerd contractenbestand van 60 pagina’s bevat dubbele alinea-einden, handmatig gekleurde kopjes en 140 inconsistente dossiercodes zoals REF-2026-0412.',
        uitleg:
          'De docent legt de MO-111 wildcard-syntaxis uit ([0-9], [A-Z], {n}, groepen () met \\1) en demonstreert zoeken op opmaak en speciale tekens (^p^p → ^p).',
        praktijk:
          'In de Word-simulator schonen studenten het dossierbestand geautomatiseerd op met wildcardpatronen, speciale tekens en stijlvervanging zonder één foutieve match.',
        reflectie:
          'We bespreken wanneer je beter eerst op “Volgende zoeken” klikt om een wildcard te testen voordat je “Alles vervangen” op een belangrijk bedrijfsdocument loslaat.',
        afronding:
          'Studenten controleren het opgeschoonde resultaat en eventuele gemiste patronen en slaan Week 2 op.',
      },
      docenttips:
        'Laat studenten eerst een eenvoudig cijferpatroon `[0-9]{4}` testen voordat ze hergroepering met `\\1` toepassen; zo groeit het vertrouwen in wildcards snel.',
    },
    {
      level: 4,
      onderdeel: 'word',
      week: 3,
      title: 'Bijschriften, lijst van afbeeldingen, index en bronvermelding',
      subtitle:
        'Een onderzoeks- en kwaliteitsrapport uitrusten met genummerde figuurbijschriften, afbeeldingsoverzicht, register en APA-literatuurlijst',
      mosRefs: ['MO-111 3.3', 'MO-111 3.4', 'MO-111 3.5'],
      digCompRefs: ['1.3 (Niveau C)', '3.3 (Niveau C)'],
      leerdoelen: [
        'Koppelt dynamische, automatisch genummerde bijschriften en kruisverwijzingen aan figuren en tabellen.',
        'Genereert een automatische Lijst van afbeeldingen en markeert vaktermen voor een gestructureerd alfabetisch register (Index).',
        'Beheert bronnen in APA-stijl met citaten en een bijgewerkte literatuurlijst conform auteursrechtelijke normen.',
      ],
      fases: {
        start:
          'In een afstudeer- en kwaliteitsrapport staat in de tekst “zie Figuur 4”, maar na het invoegen van een extra grafiek is dat inmiddels Figuur 5 geworden.',
        uitleg:
          'De docent demonstreert MO-111 referentietools: Bijschriften, Kruisverwijzingen, Lijst van afbeeldingen, Index-markeringen (XE-velden) en Bronnen beheren (APA).',
        praktijk:
          'Studenten voorzien het kwaliteitsrapport in de Word-simulator van genummerde bijschriften, een afbeeldingsoverzicht, drie indextermen en een correcte APA-bronnenlijst.',
        reflectie:
          'We bespreken waarom geautomatiseerde kruisverwijzingen en bronnenbeheer essentieel zijn voor Niveau 4-rapportages, onderzoeken en hbo-doorstroom.',
        afronding:
          'Studenten controleren dat alle velden zijn bijgewerkt zonder foutmeldingen en bewaren Week 3.',
      },
      docenttips:
        'Herinner studenten eraan dat Ctrl+A gevolgd door F9 in Word in één keer alle velden (inhoudsopgave, bijschriften, kruisverwijzingen en index) ververst.',
    },
    {
      level: 4,
      onderdeel: 'word',
      week: 4,
      title: 'Formulierbesturingselementen, afdruk samenvoegen en bewerkingsbeveiliging',
      subtitle:
        'Een vergrendeld intakeformulier met inhoudsbesturing bouwen en gepersonaliseerde brieven genereren via Afdruk samenvoegen',
      mosRefs: ['MO-111 1.2', 'MO-111 4.1', 'MO-111 4.3'],
      digCompRefs: ['3.1 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Voegt inhoudsbesturingselementen (tekstvak, keuzelijst, datumkiezer, selectievakje) in om foutvrije invoerformulieren te bouwen.',
        'Stelt bewerkingsbeperkingen (“Formulieren invullen”) in zodat gebruikers de vaste contracttekst niet kunnen aanpassen.',
        'Koppelt een gegevensbestand aan een hoofddocument via Afdruk samenvoegen (Mail Merge) met voorwaardelijke samenvoegvelden.',
      ],
      fases: {
        start:
          'Een HR-afdeling moet 85 gepersonaliseerde stageovereenkomsten versturen en voorkomt graag dat ontvangers per ongeluk de contractvoorwaarden in het intakeformulier overschrijven.',
        uitleg:
          'De docent demonstreert het tabblad Ontwikkelaars (inhoudsbesturing + bewerking beperken) en de volledige Mail Merge-workflow met gegevensbron, samenvoegvelden en voorbeeldweergave.',
        praktijk:
          'In de Word-simulator bouwen studenten een vergrendeld intakeformulier met drie besturingselementen en voeren zij een gepersonaliseerde Afdruk samenvoegen-run foutloos uit.',
        reflectie:
          'We bespreken het AVG-risico van een verkeerde recordkoppeling bij Mail Merge en waarom je altijd de eerste drie samengevoegde brieven controleert vóór verzending.',
        afronding:
          'Studenten verifiëren formulierbeveiliging en foutloze Mail Merge-uitvoer en ronden Week 4 af.',
      },
      docenttips:
        'Laat studenten het verschil testen tussen “bewerken onbeperkt” en “alleen formuliervelden invullen” zodat ze direct merken waarom beveiliging een formulier pas echt bruikbaar maakt.',
    },
    {
      level: 4,
      onderdeel: 'word',
      week: 5,
      title: 'Praktijkproef Word Niveau 4 (MO-111 Expert): Geautomatiseerd contractpakket',
      subtitle:
        'Een beveiligd huisstijlsjabloon opleveren met wildcard-opschoning, bronvermelding, formuliervelden en foutloze mailmerge-uitvoer',
      mosRefs: ['MO-111 1.2', 'MO-111 2.1', 'MO-111 3.5', 'MO-111 4.3'],
      digCompRefs: ['3.1 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt en beveiligt een MO-111 Expert huisstijlsjabloon met eigen stijlen, bouwsteen en vergrendelde formuliervelden.',
        'Past wildcard-opschoning, bijschriften met bronvermelding en foutloze Afdruk samenvoegen-personalisatie zelfstandig toe.',
        'Behaalt minimaal 80% op de Praktijkproef Word Niveau 4 (MO-111 Expert) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Word Niveau 4 (MO-111 Expert): als senior ondersteuner lever je een volledig geautomatiseerd en beveiligd contractpakket op.',
        uitleg:
          'De docent licht het MO-111 Expert-beoordelingskader toe en bevestigt dat het afronden met ≥ 80% het printbare A4 PDF-certificaat voor Canvas LMS vrijspeelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Expert-opdrachten in de Word-simulator (sjabloon/stijlen, wildcard-cleanup, bijschrift/APA, formulierbeveiliging en Mail Merge).',
        reflectie:
          'Na de Praktijkproef bespreken studenten welke automatisering op MO-111-niveau in hun toekomstige functie het grootste kwaliteitsverschil maakt.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en leveren dit direct in via Canvas LMS.',
      },
      docenttips:
        'Herinner studenten eraan de documentbeveiliging als laatste stap in te schakelen nadat alle wildcards en samenvoegvelden zijn gecontroleerd.',
    },

    // =========================================================================
    // MODULE 19 — MBO Niveau 4: Microsoft Excel (n4-excel-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'excel',
      week: 1,
      title: 'Geneste logica met ALS, EN, OF, SOM.ALS.VOORWAARDEN en AANTAL.ALS.VOORWAARDEN',
      subtitle:
        'Complexe bonus- en kortingsregels met meerdere voorwaarden opbouwen en dynamisch toetsen voor Groothandel Vers & Co',
      mosRefs: ['MO-211 3.1'],
      digCompRefs: ['3.1 (Niveau C)', '5.1 (Niveau C)'],
      leerdoelen: [
        'Bouwt geneste =ALS- of =ALS.VOORWAARDEN-formules gecombineerd met =EN en =OF voor meerlagige bedrijfsregels.',
        'Analyseert verkoopdata op meerdere criteria tegelijk met =SOM.ALS.VOORWAARDEN (SUMIFS) en =AANTAL.ALS.VOORWAARDEN (COUNTIFS).',
        'Test grenswaarden (exact gelijk aan de drempel) om subtiele logicafouten in rekenmodellen op te sporen.',
      ],
      fases: {
        start:
          'Groothandel Vers & Co hanteert een staffelbonus die afhangt van zowel regio, omzetdrempel als klanttevredenheid; losse ALS-formules schieten tekort.',
        uitleg:
          'De docent ontleedt de syntaxis van ALS+EN/OF, ALS.VOORWAARDEN (IFS) en de argumentvolgorde van SOM.ALS.VOORWAARDEN (optelbereik staat vooraan!).',
        praktijk:
          'Studenten bouwen in de Excel-simulator de volledige bonus- en regioberekening met geneste ALS/EN/OF en meervoudige criteria-optellingen in NL- of EN-formules.',
        reflectie:
          'We testen bewust randgevallen (precies € 10.000 omzet: `>=` vs `>`) en bespreken waarom grenswaarde-audits essentieel zijn in financiële modellen.',
        afronding:
          'Studenten verifiëren alle logische formules op grenswaarden en foutcodes en bewaren Week 1.',
      },
      docenttips:
        'Wijs op de meest voorkomende MO-211-vergissing: bij SOM.ALS staat het optelbereik achteraan, maar bij SOM.ALS.VOORWAARDEN staat het optelbereik helemaal vooraan!',
    },
    {
      level: 4,
      onderdeel: 'excel',
      week: 2,
      title: 'Moderne opzoek- en matrixfuncties: X.ZOEKEN, INDEX/VERGELIJKEN en FILTER',
      subtitle:
        'Koppelingen tussen order- en klanttabellen bouwen met X.ZOEKEN, INDEX/VERGELIJKEN en dynamische FILTER/SORTEREN-overzichten',
      mosRefs: ['MO-211 3.2', 'MO-211 3.4'],
      digCompRefs: ['1.1 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Vervangt kwetsbare VERT.ZOEKEN-formules door flexibele =X.ZOEKEN (XLOOKUP) met nette afhandeling voor niet-gevonden codes.',
        'Bouwt tweezijdige opzoekformules met =INDEX en =VERGELIJKEN (INDEX/MATCH) die ook naar links kunnen zoeken.',
        'Creëert dynamische overzichten met =FILTER, =SORTEREN en =UNIEK die direct meeveranderen met brondata.',
      ],
      fases: {
        start:
          'Na het invoegen van één nieuwe kolom in de klantentabel gaan alle oude VERT.ZOEKEN-formules kapot; we zien waarom X.ZOEKEN en INDEX/VERGELIJKEN robuuster zijn.',
        uitleg:
          'De docent legt X.ZOEKEN (incl. foutwaarde-argument), de klassieke INDEX/VERGELIJKEN-combinatie en moderne dynamische matrixfuncties (FILTER, SORTEREN, UNIEK) uit.',
        praktijk:
          'In de Excel-simulator koppelen studenten order- en klanttabellen met X.ZOEKEN en INDEX/VERGELIJKEN en bouwen zij een live gefilterd topklanten-overzicht met FILTER/SORTEREN.',
        reflectie:
          'Studenten vergelijken X.ZOEKEN met INDEX/VERGELIJKEN en benoemen wanneer je welke inzet (moderne M365 versus oudere Excel-versies bij externe partners).',
        afronding:
          'Studenten controleren alle opzoek- en matrixuitkomsten op foutloze dynamische werking en slaan Week 2 op.',
      },
      docenttips:
        'Laat zien hoe het vierde argument van X.ZOEKEN (`"Niet gevonden"`) lelijke `#N/B`-fouten voorkomt zonder een extra ALS.FOUT-schil.',
    },
    {
      level: 4,
      onderdeel: 'excel',
      week: 3,
      title: 'Gegevensvalidatie, formule-gestuurde opmaak en doelzoeken (What-If)',
      subtitle:
        'Invoerfouten voorkomen met keuzelijsten en validatieregels, afwijkingen met formule-opmaak markeren en het break-evenpunt berekenen via Doelzoeken',
      mosRefs: ['MO-211 2.2', 'MO-211 2.3', 'MO-211 3.4'],
      digCompRefs: ['4.1 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Configureert gegevensvalidatie (keuzelijsten, getalbereiken en duidelijke foutmeldingen) om vervuilde invoer bij de bron te stoppen.',
        'Past formule-gestuurde voorwaardelijke opmaak toe om complete rijen automatisch te markeren op basis van status of overschrijding.',
        'Berekent doelscenario’s zoals het break-evenpunt of de benodigde verkoopprijs nauwkeurig met Doelzoeken (Goal Seek).',
      ],
      fases: {
        start:
          'In een afdelingsmodel staan vier verschillende spellingen van “Amsterdam” (“A’dam”, “amsterdam ”) waardoor alle SOM.ALS-totalen mislopen; gegevensvalidatie voorkomt dit.',
        uitleg:
          'De docent demonstreert Gegevensvalidatie met keuzelijst en invoerbericht, formule-gestuurde rijmarkering met gemengde $-verwijzing (`=$E2="Te laat"`) en Doelzoeken (What-If).',
        praktijk:
          'Studenten beveiligen invoervelden in de Excel-simulator met validatieregels, markeren vertraagde rijen via formule-opmaak en bepalen het break-evenvolume met Doelzoeken.',
        reflectie:
          'We bespreken hoe je een Excel-model “hufterproof” ontwerpt voor collega’s die dagelijks data invoeren maar de onderliggende formules niet kennen.',
        afronding:
          'Studenten testen zowel geldige als geblokkeerde invoer en controleren de Doelzoeken-uitkomst voor Week 3.',
      },
      docenttips:
        'Bij formule-gestuurde opmaak over een hele rij is het dollarteken alléén voor de kolom (`=$E2`) het sleutelconcept; oefen dit kort klassikaal.',
    },
    {
      level: 4,
      onderdeel: 'excel',
      week: 4,
      title: 'Draaitabellen, slicers, formulecontrole en werkbladbeveiliging',
      subtitle:
        'Een interactief managementdashboard bouwen met Draaitabel, gegroepeerde periodes, slicers, formule-audit en beveiligde formulecellen',
      mosRefs: ['MO-211 1.2', 'MO-211 3.5', 'MO-211 4.2', 'MO-211 4.3'],
      digCompRefs: ['1.3 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Bouwt een overzichtelijke Draaitabel met juiste rijen, kolommen, waardenvelden en gegroepeerde periodes (kwartalen/maanden).',
        'Koppelt interactieve slicers aan een Draaitabel en Draaigrafiek zodat managers zonder formulekennis kunnen filteren.',
        'Controleert voorgangers/afhankelijken via Formulecontrole en vergrendelt formulecellen terwijl invoercellen bewerkbaar blijven.',
      ],
      fases: {
        start:
          'De vestigingsmanager wil met één klik kunnen schakelen tussen regio’s en kwartalen zonder per ongeluk een complexe totaalformule te overschrijven.',
        uitleg:
          'De docent laat de veldenlijst van Draaitabellen, groeperen, slicers, Formulecontrole (Voorgangers/Afhankelijken) en selectieve werkbladbeveiliging (Geblokkeerd uit op invoercellen) zien.',
        praktijk:
          'In de Excel-simulator bouwen studenten een Draaitabel met kwartaalgroepering en regioslicer, auditen zij een rekenfout en beveiligen zij alle formulecellen van het werkblad.',
        reflectie:
          'We bespreken waarom je na nieuwe brondata altijd op “Alles vernieuwen” klikt bij een Draaitabel en hoe bladbeveiliging modellen duurzaam betrouwbaar houdt.',
        afronding:
          'Studenten testen hun slicers en proberen een vergrendelde formulecel aan te passen ter controle en slaan Week 4 op.',
      },
      docenttips:
        'Benadruk de tweestaps-logica van Excel-beveiliging: eerst de invoercellen ONTGRENDELEN (Geblokkeerd uit), en daarna pas Blad beveiligen aanzetten!',
    },
    {
      level: 4,
      onderdeel: 'excel',
      week: 5,
      title: 'Praktijkproef Excel Niveau 4 (MO-211 Expert): Interactief managementdashboard',
      subtitle:
        'Een beslissingsmodel afronden met X.ZOEKEN, geneste voorwaarden, gegevensvalidatie, Doelzoeken, Draaitabel met slicer en bladbeveiliging',
      mosRefs: ['MO-211 1.2', 'MO-211 2.2', 'MO-211 3.2', 'MO-211 4.2'],
      digCompRefs: ['3.1 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Integreert X.ZOEKEN, geneste ALS/EN/OF-regels en meervoudige voorwaardeformules foutloos in een managementmodel.',
        'Richt gegevensvalidatie, break-even Doelzoeken, een Draaitabel met interactieve slicer en selectieve bladbeveiliging in.',
        'Behaalt minimaal 80% op de Praktijkproef Excel Niveau 4 (MO-211 Expert) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Excel Niveau 4 (MO-211 Expert): als financieel of operationeel analist lever je een foutloos, beveiligd managementdashboard op.',
        uitleg:
          'De docent herhaalt het MO-211 Expert-toetskader: echte formule-AST-validatie, dynamische Draaitabel+slicer, beveiligde formules en de slaagnorm van ≥ 80% voor het PDF-certificaat.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan het geïntegreerde managementdashboard in de Excel-simulator tot alle Expert-checks op groen staan.',
        reflectie:
          'Na afloop bespreken studenten welke Expert-functie hun analytische mogelijkheden het meest vergroot richting hbo of een middenkaderfunctie.',
        afronding:
          'Bij een score van ≥ 80% op de MO-211 Excel Expert-praktijkproef vullen studenten hun naam in, bewaren of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Tip voor de praktijkproef: schakel de werkbladbeveiliging pas als allerlaatste stap in, nadat X.ZOEKEN, Doelzoeken en de Draaitabel volledig geverifieerd zijn.',
    },

    // =========================================================================
    // MODULE 20 — MBO Niveau 4: Microsoft PowerPoint (n4-powerpoint-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'powerpoint',
      week: 1,
      title: 'Maatwerk diamodellen, eigen indelingen en hand-outmodellen ontwerpen',
      subtitle:
        'Een compleet bedrijfssjabloon met eigen dia-indelingen, plekmarkeringen en printklare hand-outmodellen ontwikkelen voor Marketingstudio West',
      mosRefs: ['MO-310 1.1', 'MO-310 1.3'],
      digCompRefs: ['3.1 (Niveau C)', '5.2 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een aangepaste dia-indeling binnen het Diamodel met specifieke plekmarkeringen (Afbeelding, Grafiek, Tekst).',
        'Configureert het Hand-outmodel en Notitiemodel met consistente kop- en voetteksten voor professioneel naslagwerk.',
        'Bewaart en past een herbruikbare organisatietemplate toe zodat het hele team moeiteloos binnen de huisstijl blijft.',
      ],
      fases: {
        start:
          'Marketingstudio West wil een vaste “Case-study”-dia-indeling zodat elke adviseur met één klik een klantsucces in dezelfde visuele stijl kan invullen.',
        uitleg:
          'De docent laat het toevoegen van een eigen indeling met plekmarkeringen in het Diamodel zien, naast het inrichten van het Hand-out- en Notitiemodel.',
        praktijk:
          'Studenten ontwerpen in de PowerPoint-simulator een maatwerk Case-study-indeling met plekmarkeringen en configureren een strak Hand-outmodel met huisstijlvoettekst.',
        reflectie:
          'We bespreken waarom goed ontworpen plekmarkeringen collega’s meer vrijheid én hogere visuele kwaliteit geven dan lege dia’s.',
        afronding:
          'Studenten testen hun nieuwe indeling op een live inhoudsdia en bewaren Week 1.',
      },
      docenttips:
        'Laat het verschil zien tussen een los tekstvak in het Diamodel (vast op de achtergrond, niet bewerkbaar op dia’s) en een Plekmarkering (wel invulbaar door de gebruiker).',
    },
    {
      level: 4,
      onderdeel: 'powerpoint',
      week: 2,
      title: 'Interactieve navigatie met Overzichtszoom, Sectiezoom en hyperlinks',
      subtitle:
        'Een niet-lineaire klantpresentatie bouwen waarmee adviseurs direct naar relevante secties en terug kunnen springen',
      mosRefs: ['MO-310 2.1', 'MO-310 3.2'],
      digCompRefs: ['3.2 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Bouwt een interactief menudashboard met Overzichtszoom of Sectiezoom zodat sprekers flexibel per klantvraag kunnen navigeren.',
        'Koppelt interne hyperlinks en actieknoppen (zoals “Terug naar overzicht”) met duidelijke beschrijvende labels.',
        'Test alle navigatiepaden volledig zodat er geen dode links of vastlopende secties in de presentatie voorkomen.',
      ],
      fases: {
        start:
          'Tijdens een directiegesprek zegt de klant: “Sla de achtergrond maar over, ga direct naar de kosten en planning”; door 20 dia’s heen klikken oogt rommelig.',
        uitleg:
          'De docent demonstreert niet-lineaire navigatie in PowerPoint via Sectiezoom, Overzichtszoom (“Terugkeren naar Zoom”) en toegankelijke interne actieknoppen.',
        praktijk:
          'In de PowerPoint-simulator bouwen studenten een interactieve Overzichtszoom voor vier klantthema’s, voegen terugknoppen toe en testen alle sprongen.',
        reflectie:
          'Studenten bespreken hoe niet-lineaire presentaties een verkoop- of adviesgesprek interactiever maken omdat je direct op de vragen van je gesprekspartner inspeelt.',
        afronding:
          'Studenten verifiëren alle links en zoom-terugsprongen op de controlelijst en ronden Week 2 af.',
      },
      docenttips:
        'Tip studenten om bij Overzichtszoom altijd de optie “Terugkeren naar Zoom” aan te vinken; anders loopt de presentatie na de gekozen sectie gewoon lineair door.',
    },
    {
      level: 4,
      onderdeel: 'powerpoint',
      week: 3,
      title: 'Animatietijdlijn, bewegingspaden en multimediaregeling',
      subtitle:
        'Een technische procesanimatie nauwkeurig timen met bewegingspaden, volgordebeheer en gestructureerde media-afspeelopties',
      mosRefs: ['MO-310 4.5', 'MO-310 5.2'],
      digCompRefs: ['3.1 (Niveau C)', '5.1 (Niveau C)'],
      leerdoelen: [
        'Past nauwkeurige bewegingspaden en overlappende timing (Met vorige / Na vorige + vertraging) toe in het Animatiedeelvenster.',
        'Configureert ingesloten audio- of videofragmenten met bijgesneden start-/eindtijd, volume en afspeeltrigger.',
        'Lost haperende animatieketens en conflicterende triggers systematisch op via de animatietijdlijn.',
      ],
      fases: {
        start:
          'Een logistieke procesanimatie laat de bestelwagen vertrekken voordat de order is goedgekeurd en speelt een niet-bijgesneden video van drie minuten af.',
        uitleg:
          'De docent legt het Animatiedeelvenster als tijdlijn uit (start, duur, vertraging, bewegingspad) en toont het bijsnijden en triggeren van ingesloten media.',
        praktijk:
          'Studenten corrigeren in de PowerPoint-simulator de tijdlijn van een vierstappen-procesanimatie met bewegingspad en stellen de ingesloten demovideo strak in.',
        reflectie:
          'We bespreken hoe je voorkomt dat animaties een zaal met minder snelle apparatuur of online Teams-deelnemers overbelasten.',
        afronding:
          'Studenten spelen de volledige animatietijdlijn één keer door ter controle en bewaren Week 3.',
      },
      docenttips:
        'Leer studenten om complexe animaties kort te houden (0,5–0,8 seconde per beweging); langzame effecten halen het tempo uit een zakelijke presentatie.',
    },
    {
      level: 4,
      onderdeel: 'powerpoint',
      week: 4,
      title: 'Presentatorweergave, toegankelijkheidsaudit en beveiligde distributie',
      subtitle:
        'Een aangepaste diavoorstelling configureren, alle toegankelijkheids- en AVG-issues oplossen, bewerkingen beperken en als eindversie exporteren',
      mosRefs: ['MO-310 1.4', 'MO-310 1.5'],
      digCompRefs: ['2.2 (Niveau C)', '4.2 (Niveau C)'],
      leerdoelen: [
        'Configureert een aangepaste diavoorstelling (Custom Show) voor verschillende doelgroepen vanuit één brondossier.',
        'Voert een volledige toegankelijkheids- en AVG-inspectie uit (leesvolgorde, alt-tekst, contrast, verborgen notities en metadata).',
        'Markeert een presentatie als definitief of exporteert een beveiligde distributieversie (PDF/hand-out) zonder interne sprekersnotities.',
      ],
      fases: {
        start:
          'Een directiedossier moet zowel voor de raad van bestuur (volledig) als voor een externe partner (verkort, zonder interne sprekersnotities of auteursmetadata) worden aangeleverd.',
        uitleg:
          'De docent demonstreert Aangepaste diavoorstelling, de Toegankelijkheidscontrole (incl. leesvolgorde!), Presentatie-inspectie en veilige distributie-export.',
        praktijk:
          'In de PowerPoint-simulator maken studenten een verkorte klant-Custom Show, verhelpen alle leesvolgorde- en contrastfouten, wissen interne metadata en exporteren de eindversie.',
        reflectie:
          'Studenten bespreken waarom sprekersnotities soms gevoelige onderhandelingsinfo bevatten die nooit onbedoeld in een gedeeld bestand mag blijven zitten.',
        afronding:
          'Studenten controleren dat de toegankelijkheids- en AVG-audit 0 fouten geeft en ronden Week 4 af.',
      },
      docenttips:
        'Wijs op de “Leesvolgorde” in de Toegankelijkheidscontrole: voor schermlezers bepaalt die volgorde in welke reeks vakken een dia wordt voorgelezen.',
    },
    {
      level: 4,
      onderdeel: 'powerpoint',
      week: 5,
      title: 'Praktijkproef PowerPoint Niveau 4 (MO-310 Gevorderd): Interactief directiedossier',
      subtitle:
        'Een volledig beveiligde, toegankelijke en niet-lineaire presentatie met maatwerk diamodel, Zoom-navigatie, animatiepad en audit opleveren',
      mosRefs: ['MO-310 1.1', 'MO-310 1.5', 'MO-310 3.2', 'MO-310 5.2'],
      digCompRefs: ['3.1 (Niveau C)', '2.2 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een interactief directiedossier met maatwerk diamodel-indeling, Zoom-menunavigatie en getimede procesanimatie.',
        'Maakt een aangepaste klantvoorstelling en levert een AVG- en toegankelijkheidsschoon eindbestand op zonder metadata-lekken.',
        'Behaalt minimaal 80% op de Praktijkproef PowerPoint Niveau 4 (MO-310 Gevorderd) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef PowerPoint Niveau 4 (MO-310 Gevorderd): als regievoerder lever je een interactief, toegankelijk en beveiligd directiedossier op.',
        uitleg:
          'De docent herhaalt de gevorderde MO-310-eisen van de Praktijkproef en bevestigt de slaagnorm van ≥ 80% voor het officiële PDF-certificaat.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig door alle Praktijkproef-missies in de PowerPoint-simulator (maatwerk model, Zoom-navigatie, animatietijdlijn, Custom Show en audit).',
        reflectie:
          'Na afloop reflecteren studenten op hoe een professioneel vormgegeven en toegankelijk dossier de overtuigingskracht op directieniveau versterkt.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Laat studenten bij de eindaudit extra letten op interne sprekersnotities en alt-tekst op alle diagramobjecten voordat ze de export bevestigen.',
    },

    // =========================================================================
    // MODULE 21 — MBO Niveau 4: Microsoft Outlook (n4-outlook-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'outlook',
      week: 1,
      title: 'Gedeelde postvakken en teamagenda’s beheren met machtigingen',
      subtitle:
        'Een afdelingspostvak en teamagenda inrichten met juiste gedelegeerde rechten en heldere overdrachtsafspraken bij HR-servicedesk West',
      mosRefs: ['MO-400 1.1', 'MO-400 3.3'],
      digCompRefs: ['2.4 (Niveau C)', '4.2 (Niveau C)'],
      leerdoelen: [
        'Configureert gedelegeerde agenda- en postvakmachtigingen (Alleen vrij/bezet, Lezer, Redacteur) passend bij elke functie.',
        'Organiseert een gedeeld afdelingspostvak met categorie-eigenaren zodat geen klantmail dubbel of niet beantwoord wordt.',
        'Beschermt vertrouwelijke HR-afspraken door privémarkeringen en minimaal noodzakelijke inzage-rechten correct in te stellen.',
      ],
      fases: {
        start:
          'Bij HR-servicedesk West krijgen sollicitanten soms twee verschillende antwoorden uit `hr@bedrijf.nl` en ziet de hele afdeling per ongeluk vertrouwelijke verzuimgesprekken in de agenda.',
        uitleg:
          'De docent behandelt gedeelde postvakken, agendamachtigingsniveaus (Vrij/bezet vs Details vs Redacteur), Privé-markering en eigenaarschap via kleurcategorieën.',
        praktijk:
          'Studenten stellen in de Outlook-simulator de exacte machtigingen in voor teamleden en directiesecretariaat, markeren gevoelige HR-afspraken als Privé en verdelen inkomende tickets.',
        reflectie:
          'We bespreken welke werkafspraken een team nodig heeft om met vier mensen soepel uit één gedeeld postvak te werken.',
        afronding:
          'Studenten verifiëren machtigingen, privémarkeringen en ticketverdeling en bewaren Week 1.',
      },
      docenttips:
        'Leg uit dat de standaardinstelling voor een organisatie-agenda “Alleen vrij/bezet” hoort te zijn, en dat alleen gemachtigde collega’s details of bewerkrechten krijgen.',
    },
    {
      level: 4,
      onderdeel: 'outlook',
      week: 2,
      title: 'Complexe postvakregels en geautomatiseerde mailroutering bouwen',
      subtitle:
        'Regels met meerdere voorwaarden, uitzonderingen en automatische categorisering ontwerpen voor een druk klantcontactcentrum',
      mosRefs: ['MO-400 1.3', 'MO-400 2.3'],
      digCompRefs: ['5.2 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt multi-conditie Outlook-regels met uitzonderingen (“behalve als…”) en de optie “Geen regels meer verwerken”.',
        'Richt automatische mailroutering en prioriteitscategorisering in voor urgente storings- en VIP-klantberichten.',
        'Test regelvolgorde en herstelt conflicterende postvakregels die berichten verkeerd sorteren.',
      ],
      fases: {
        start:
          'In het klantcontactcentrum verdwijnen urgente storingsmails van VIP-klanten in de gewone factuurmap omdat twee Outlook-regels met elkaar botsen.',
        uitleg:
          'De docent legt de uitvoeringsvolgorde van Outlook-regels, uitzonderingsclausules en het vinkje “Geen regels meer verwerken” uit aan de hand van een beslisboom.',
        praktijk:
          'In de Outlook-simulator bouwen studenten een geprioriteerde regelketen met voorwaarden, uitzonderingen en automatische categorisering en testen zij deze op zes proefmails.',
        reflectie:
          'We bespreken wanneer automatische doorstuurregels naar externe adressen om veiligheidsredenen verboden zijn binnen bedrijven.',
        afronding:
          'Studenten checken dat elke proefmail in exact de juiste map met juiste categorie landt en slaan Week 2 op.',
      },
      docenttips:
        'Laat studenten regelvolgorde zien als een zeef van fijn naar grof: de meest specifieke uitzonderingsregel (bijv. VIP + Spoed) staat altijd bovenaan met “Stop met verwerken”.',
    },
    {
      level: 4,
      onderdeel: 'outlook',
      week: 3,
      title: 'AVG-audit op uitgaande mail, BCC-beleid en datalekpreventie',
      subtitle:
        'Uitgaande bulkcommunicatie en gevoelige bijlagen toetsen op AVG-risico’s, foutieve Reply-All-ketens stoppen en mailprotocollen opstellen',
      mosRefs: ['MO-400 2.1', 'MBO Raad 4.2'],
      digCompRefs: ['4.2 (Niveau C)', '2.2 (Niveau C)'],
      leerdoelen: [
        'Voert een systematische AVG-audit uit op uitgaande conceptmails (BCC-controle, ontvangersdomeinen, verborgen bijlagedata).',
        'Kiest een veilig alternatief (beveiligde SharePoint-link met beperkte rechten) in plaats van gevoelige bestanden als open e-mailbijlage te mailen.',
        'Stopt risicovolle Reply-All-ketens met interne opmerkingen en formuleert een helder uitgaand mailprotocol voor collega’s.',
      ],
      fases: {
        start:
          'Uit jaarcijfers van de Autoriteit Persoonsgegevens blijkt dat “e-mail aan verkeerde ontvanger of zonder BCC” het meest gemelde datalek in Nederland is.',
        uitleg:
          'De docent bespreekt DLP-principes (Data Loss Prevention), veilig delen via SharePoint in plaats van Excel-bijlagen met klantdata en het afbreken van besmette mailketens.',
        praktijk:
          'Studenten auditen in de Outlook-simulator vijf uitgaande conceptmails, herstellen BCC- en bijlagefouten, schrappen gelekte mailhistorie en vervangen een gevoelige bijlage door een veilige link.',
        reflectie:
          'Studenten bespreken wat je binnen 72 uur moet doen als een collega tóch een bestand met persoonsgegevens naar de verkeerde klant heeft gestuurd (direct intern datalekloket melden).',
        afronding:
          'Studenten verifiëren dat alle uitgaande mails 100% AVG-compliant zijn en ronden Week 3 af.',
      },
      docenttips:
        'Attendeer Niveau 4-studenten vooral op oude mailhistorie onderaan een doorgestuurde thread — daar zitten vaak ongemerkt gevoelige interne opmerkingen verstopt.',
    },
    {
      level: 4,
      onderdeel: 'outlook',
      week: 4,
      title: 'Forensische e-mailheader-analyse en CEO-fraude escaleren',
      subtitle:
        'Spoofing in afzenderheaders, verkorte URL’s en urgente CEO-betaalverzoeken analyseren en correct escaleren naar de ICT-servicedesk',
      mosRefs: ['Zelfverzekerd Digitaal', 'MBO Raad 4.1'],
      digCompRefs: ['1.2 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Leest kernvelden in een e-mailheader (From, Return-Path, Reply-To, SPF/DKIM-status) om domeinspoofing aan te tonen.',
        'Ontmaskert geraffineerde CEO-fraude (BEC) en factuurvervalsing met veranderde IBAN-nummers en kunstmatige geheimhouding.',
        'Escaleert verdachte incidenten compleet (met header-bewijs) naar ICT-security en verifieert betaalverzoeken out-of-band.',
      ],
      fases: {
        start:
          'De financiële administratie ontvangt een ogenschijnlijk echte mail van de directeur: “Ik zit in overleg, maak vandaag € 14.800 over naar dit nieuwe rekeningnummer, bel me niet.”',
        uitleg:
          'De docent toont hoe je e-mailheaders leest (From vs Reply-To vs Return-Path, SPF/DKIM-fail), hoe CEO-fraude psychologisch werkt en hoe out-of-band verificatie werkt.',
        praktijk:
          'In de Outlook-simulator inspecteren studenten de technische headers van verdachte directie- en leveranciersmails, markeren het spoofing-bewijs en escaleren de melding naar ICT.',
        reflectie:
          'We bespreken waarom je bij een verdacht verzoek nooit terugbelt op het telefoonnummer dat in de verdachte mail zelf staat, maar altijd op het bekende interne nummer.',
        afronding:
          'Studenten checken hun forensische detectie- en escalatiescore voor Week 4.',
      },
      docenttips:
        'Focus bij headers op de drie direct herkenbare signalen voor MBO 4: afwijkend `Reply-To`, `SPF: FAIL` / `DKIM: FAIL`, en een lookalike-domein zoals `bedrijff.nl`.',
    },
    {
      level: 4,
      onderdeel: 'outlook',
      week: 5,
      title: 'Praktijkproef Outlook Niveau 4 (MO-400 Gevorderd): Servicedesk en incidentregie',
      subtitle:
        'Een volledig afdelingspostvak aansturen: gedeelde agenda beheren, multi-conditieregel bouwen, AVG-fout onderscheppen en CEO-fraude escaleren',
      mosRefs: ['MO-400 1.3', 'MO-400 3.3', 'MBO Raad 4.1–4.2'],
      digCompRefs: ['2.1 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Beheert een gedeeld afdelingspostvak en teamagenda met passende rolrechten en een foutloze multi-conditie regelketen.',
        'Onderschept een AVG-datalek in uitgaande bulkmail en analyseert en escaleert een CEO-fraude-aanval met header-bewijs.',
        'Behaalt minimaal 80% op de Praktijkproef Outlook Niveau 4 (MO-400 Gevorderd) en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef Outlook Niveau 4 (MO-400 Gevorderd): als servicedesk-coördinator neem je de volledige regie over rechten, routering, AVG en incidentafhandeling.',
        uitleg:
          'De docent overloopt het gevorderde beoordelingskader en bevestigt dat het afronden met ≥ 80% het officiële A4 PDF-certificaat voor Canvas LMS vrijspeelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-opdrachten in de Outlook-simulator (gedeelde rechten, regelvolgorde, AVG-audit en CEO-fraude-escalatie).',
        reflectie:
          'Na de proef bespreken studenten hoe zij als toekomstig middenkaderfunctionaris collega’s alert houden op mailprivacy en betaalfraude.',
        afronding:
          'Bij een score van ≥ 80% op de gevorderde MO-400 Outlook-praktijkproef vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS.',
      },
      docenttips:
        'Wijs studenten erop dat het negeren van een `SPF: FAIL` of een afwijkend `Reply-To`-adres in de praktijkproef zwaar meetelt op de veiligheidsscore.',
    },

    // =========================================================================
    // MODULE 22 — MBO Niveau 4: OneDrive & SharePoint (n4-onedrive-sharepoint-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'onedrive-sharepoint',
      week: 1,
      title: 'SharePoint-teamsites en informatiearchitectuur opzetten',
      subtitle:
        'Een complete afdelingssite met gescheiden bibliotheken voor openbare, interne en vertrouwelijke documenten ontwerpen',
      mosRefs: ['MS Learn M365 Collaboration', 'MBO Raad 1.3'],
      digCompRefs: ['1.3 (Niveau C)', '2.4 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een heldere SharePoint-informatiearchitectuur met gescheiden bibliotheken per vertrouwelijkheidsniveau.',
        'Stelt eigenaarschap, toegangsstructuur en documentbeheerregels vast voor een afdelingssite met meerdere projectgroepen.',
        'Voorkomt wildgroei aan losse schaduwmappen door een logisch en overdraagbaar bibliotheekontwerp neer te zetten.',
      ],
      fases: {
        start:
          'Een groeiende organisatie heeft twaalf losse mappen waarin openbare brochures, interne werkafspraken en vertrouwelijke HR-contracten door elkaar staan.',
        uitleg:
          'De docent behandelt SharePoint-teamsites, het scheiden van bibliotheken op vertrouwelijkheidsniveau (Openbaar, Intern, Vertrouwelijk) en beheerrollen (Eigenaren, Leden, Bezoekers).',
        praktijk:
          'Studenten ontwerpen in de OneDrive/SharePoint-simulator een afdelingssite met drie gescheiden bibliotheken, wijzen rolrechten toe en migreren documenten naar de juiste veiligheidszone.',
        reflectie:
          'We bespreken waarom scheiding op bibliotheekniveau veel veiliger en beheerbaarder is dan honderden losse uitzonderingen op afzonderlijke bestanden.',
        afronding:
          'Studenten controleren de volledige site-architectuur en rolverdeling en bewaren Week 1.',
      },
      docenttips:
        'Laat Niveau 4-studenten het principe “rechten op bibliotheek- of kanaalniveau, niet op elk los bestand” uitleggen aan een medestudent — dat borgt echt beheerniveau C.',
    },
    {
      level: 4,
      onderdeel: 'onedrive-sharepoint',
      week: 2,
      title: 'Metadatakolommen, aangepaste weergaven en filters in SharePoint',
      subtitle:
        'Mappenjungle vervangen door metadatakolommen (Klant, Status, Bewaartermijn) en gefilterde teamweergaven voor razendsnel terugvinden',
      mosRefs: ['MS Learn M365 Collaboration', 'MBO Raad 1.1 & 1.3'],
      digCompRefs: ['1.1 (Niveau C)', '1.3 (Niveau C)'],
      leerdoelen: [
        'Voegt gestructureerde metadatakolommen (Keuze, Datum, Eigenaar) zoals Klant, Status en Bewaartermijn toe aan een SharePoint-bibliotheek.',
        'Tagt projectdocumenten consequent met metadata zodat bestanden op meerdere invalshoeken tegelijk vindbaar worden.',
        'Bouwt en bewaart aangepaste gefilterde en gegroepeerde teamweergaven (bijv. “Alleen ter goedkeuring”) voor collega’s.',
      ],
      fases: {
        start:
          'In een zeven lagen diepe mappenboom weet niemand of een offerte onder `2026/Klanten/Amstel` of onder `Ter goedkeuring/Q2` staat; metadatakolommen lossen dat dilemma op.',
        uitleg:
          'De docent legt uit hoe SharePoint-metadatakolommen werken als slimme eigenschappenlabels en hoe je opgeslagen weergaven met filters en groeperingen maakt.',
        praktijk:
          'In de simulator voegen studenten de kolommen Klant, Documentstatus en Bewaartermijn toe, labelen zes bestanden en slaan een teamweergave “Openstaande concepten” op.',
        reflectie:
          'Studenten vergelijken wanneer een paar hoofdmappen volstaan en wanneer metadatakolommen en weergaven het team structureel sneller laten werken.',
        afronding:
          'Studenten testen hun nieuwe teamweergave met filters en slaan Week 2 op.',
      },
      docenttips:
        'Gebruik de keuzekolom (dropdown) in plaats van vrije tekst voor “Status”; anders ontstaan er varianten zoals “Klaar”, “Definitief” en “Afgerond” die filters breken.',
    },
    {
      level: 4,
      onderdeel: 'onedrive-sharepoint',
      week: 3,
      title: 'Externe gasttoegang auditen en oversharing herstellen',
      subtitle:
        'Een kwartaalaudit uitvoeren op gedeelde links, verlopen externe gastaccounts intrekken en het least-privilege-principe toepassen',
      mosRefs: ['MS Learn M365 Collaboration', 'MBO Raad 4.1 & 4.2'],
      digCompRefs: ['4.1 (Niveau C)', '4.2 (Niveau C)'],
      leerdoelen: [
        'Voert een gestructureerde kwartaalaudit uit op alle gedeelde links en externe gastaccounts in een SharePoint-bibliotheek.',
        'Herkent en herstelt oversharing (zoals anonieme links, te brede bewerkrechten en toegang van vertrokken oud-leveranciers).',
        'Past het least-privilege-principe met vervaldatums en verplichte verificatie consequent toe op legitieme externe samenwerking.',
      ],
      fases: {
        start:
          'Bij een interne AVG-controle blijkt een voormalig freelance ontwerper nog steeds toegang te hebben tot de nieuwe aanbestedingsstukken; het is tijd voor een kwartaalaudit.',
        uitleg:
          'De docent bespreekt de risico’s van oversharing (ook in combinatie met AI-zoekfuncties zoals Copilot die leesbare bestanden indexeren!) en doorloopt de gast-auditchecklist.',
        praktijk:
          'Studenten auditen in de SharePoint-simulator acht gedeelde documenten, trekken verlopen gastaccounts en anonieme links in en schalen te ruime bewerkrechten terug naar Alleen lezen.',
        reflectie:
          'We bespreken de cruciale koppeling tussen SharePoint-rechten en Microsoft Copilot: slecht ingestelde rechten zorgen ervoor dat AI gevoelige bestanden zichtbaar maakt voor onbevoegden.',
        afronding:
          'Studenten controleren of het auditrapport nul oversharing-waarschuwingen telt en bewaren Week 3.',
      },
      docenttips:
        'De relatie “Oversharing in SharePoint = direct datalek bij Copilot-zoekopdrachten” is een actueel en zeer sprekend inzicht voor Niveau 4-studenten.',
    },
    {
      level: 4,
      onderdeel: 'onedrive-sharepoint',
      week: 4,
      title: 'Databeheerprocedures, bewaartermijnen en duurzaam opslagbeleid',
      subtitle:
        'Procedures vaststellen voor archivering, herstelpunten en het periodiek opschonen van overbodige versies ter vermindering van cloud-uitstoot',
      mosRefs: ['MBO Raad 1.3 & 4.4'],
      digCompRefs: ['1.3 (Niveau C)', '4.4 (Niveau C)'],
      leerdoelen: [
        'Stelt een concrete databeheerprocedure op voor levenscyclusbeheer (actief, archief, wettelijke bewaartermijn en vernietiging).',
        'Past opslag- en versiebeheerregels toe zodat grote overbodige tussentijdse versies en dode archieven gecontroleerd worden opgeschoond.',
        'Adviseert collega’s hoe bewust databeheer zowel AVG-bewaartermijnen naleeft als de CO2-voetafdruk van cloudopslag verlaagt.',
      ],
      fases: {
        start:
          'Een organisatie bewaart al negen jaar alle sollicitatiebrieven (AVG-overtreding!) en duizenden verouderde videoversies (onnodige cloud-CO2); we stellen een helder beleid op.',
        uitleg:
          'De docent licht AVG-bewaartermijnen (bijv. sollicitatiegegevens 4 weken, financiële administratie 7 jaar), herstelprocedures en duurzaam databeheer (MBO Raad 1.3 C & 4.4 C) toe.',
        praktijk:
          'In de simulator labelen studenten bestanden met de juiste bewaartermijn, archiveren afgeronde dossiers, verwijderen verlopen persoonsdata en schonen overbodige megabestanden op.',
        reflectie:
          'Studenten berekenen wat het verschil is tussen “alles maar bewaren” en een halfjaarlijkse opschoon- en archiveringsronde voor AVG-compliance én duurzaamheid.',
        afronding:
          'Studenten verifiëren hun bewaartermijnen en duurzaamheidswinst voor Week 4.',
      },
      docenttips:
        'Benoem twee concrete wettelijke voorbeelden die direct herkenbaar zijn op stage: sollicitatiebrieven maximaal 4 weken (of 1 jaar met toestemming) vs. facturen 7 jaar bewaren.',
    },
    {
      level: 4,
      onderdeel: 'onedrive-sharepoint',
      week: 5,
      title: 'Praktijkproef OneDrive & SharePoint Niveau 4: Governance- en AVG-audit',
      subtitle:
        'Een SharePoint-bibliotheek met metadata en weergave inrichten, risicovolle gastrechten intrekken en een databeheerprocedure valideren',
      mosRefs: ['MS Learn M365 Collaboration', 'MBO Raad 1.3 & 4.2'],
      digCompRefs: ['1.3 (Niveau C)', '4.2 (Niveau C)'],
      leerdoelen: [
        'Richt zelfstandig een SharePoint-bibliotheek in met vertrouwelijkheidsscheiding, metadatakolommen en opgeslagen teamweergave.',
        'Voert een volledige gast- en oversharing-audit uit en past AVG-bewaartermijnen en duurzaam versiebeheer foutloos toe.',
        'Behaalt minimaal 80% op de Praktijkproef OneDrive & SharePoint Niveau 4 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We starten de Praktijkproef OneDrive & SharePoint Niveau 4: als informatiebeheerder lever je een veilige, metadata-gedreven en AVG-geaudite SharePoint-omgeving op.',
        uitleg:
          'De docent herhaalt de vier governance-onderdelen van de Praktijkproef en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat vrijspeelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig door alle Praktijkproef-opdrachten in de OneDrive/SharePoint-simulator tot architectuur, metadata, gastaudit en bewaartermijnen slagen.',
        reflectie:
          'Na afloop bespreken studenten welke governance-afspraak zij als eerste zouden invoeren bij een klein MKB-bedrijf met rommelige cloudopslag.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en leveren dit direct in bij Canvas LMS.',
      },
      docenttips:
        'Laat studenten bij de gastaudit in de praktijkproef ook het effect op externe links mét vervaldatum controleren — niet elke externe partner hoeft weg, zolang rechten strikt kloppen.',
    },

    // =========================================================================
    // MODULE 23 — MBO Niveau 4: Microsoft Teams (n4-teams-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'teams',
      week: 1,
      title: 'Privékanalen, rolrechten en teamgovernance inrichten',
      subtitle:
        'Een multidisciplinair team structureren met standaard- en privékanalen voor vertrouwelijke HR- of klantcases zonder rechtenlek',
      mosRefs: ['MS Learn Teams Education', 'MBO Raad 2.4 & 4.2'],
      digCompRefs: ['2.4 (Niveau C)', '4.2 (Niveau C)'],
      leerdoelen: [
        'Bepaalt scherp wanneer een Standaardkanaal, een Privékanaal (slotje) of een apart Team vereist is vanuit AVG en governance.',
        'Richt een Privékanaal in met strikte ledenlijst en voorkomt dat onbevoegde teamleden of stagiairs gevoelige dossiers zien.',
        'Beheert eigenaar- en lidrechten (zoals het beperken van kanaalverwijdering en gastuitnodigingen) op teamniveau.',
      ],
      fases: {
        start:
          'In een groot projectteam met 25 medewerkers en twee externe adviseurs wordt per ongeluk een vertrouwelijke offerte-calculatie in een standaardkanaal geplaatst.',
        uitleg:
          'De docent legt de rechtenarchitectuur van Teams uit: Standaardkanaal (alle teamleden), Privékanaal (geselecteerde subset met eigen SharePoint-site) en Teambeheerinstellingen.',
        praktijk:
          'Studenten richten in de Teams-simulator een multidisciplinair team in met standaardkanalen plus een beveiligd privékanaal “Directie & Financiën” en corrigeren foutieve lidrechten.',
        reflectie:
          'We bespreken waarom te veel privékanalen de samenwerking versnipperen, maar één goed gekozen privékanaal cruciaal is voor vertrouwelijke casussen.',
        afronding:
          'Studenten verifiëren kanaaltypes, slotjes en toegangsrechten op de checklist en bewaren Week 1.',
      },
      docenttips:
        'Benadruk dat leden van een Privékanaal altijd eerst lid van het bovenliggende Team moeten zijn — een subtiel maar belangrijk detail in Teams-beheer.',
    },
    {
      level: 4,
      onderdeel: 'teams',
      week: 2,
      title: 'Kanaal-tabs, geïntegreerde apps en co-creatieprocessen ontwerpen',
      subtitle:
        'SharePoint, Planner, Forms en OneNote slim koppelen in Teams-tabbladen zodat het hele projectteam vanuit één hub samenwerkt',
      mosRefs: ['MS Learn Teams Education', 'MBO Raad 2.4 & 5.3'],
      digCompRefs: ['2.4 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een geïntegreerde projecthub in Teams door SharePoint-weergaven, Planner-borden, Forms en OneNote als kanaaltabs te koppelen.',
        'Richt een co-creatieproces in waarbij teamleden zonder schakelen tussen losse vensters notulen, taken en documenten bijwerken.',
        'Evalueert welke app-koppelingen echte meerwaarde bieden en vermijdt onnodige tabblad-wildgroei.',
      ],
      fases: {
        start:
          'Een projectteam klaagt dat informatie verspreid zit over losse mails, aparte SharePoint-links en vergeten Planner-borden; we bouwen één centrale Teams-hub.',
        uitleg:
          'De docent laat zien hoe Teams fungeert als centrale werkplekschil over SharePoint, Planner, Forms en OneNote heen en demonstreert het netjes benoemen van kanaaltabs.',
        praktijk:
          'In de Teams-simulator koppelen studenten een Planner-takenbord, een OneNote-projecthandboek en een gefilterde SharePoint-bibliotheek als overzichtelijke tabbladen in het projectkanaal.',
        reflectie:
          'Studenten ontwerpen samen een ideale 4-tabbladen-standaard voor een MBO-projectteam en motiveren elke keuze vanuit gebruiksgemak.',
        afronding:
          'Studenten testen de gekoppelde tabs en co-creatieflow en ronden Week 2 af.',
      },
      docenttips:
        'Laat studenten herkenbare, korte tabnamen kiezen (“Takenbord”, “Notulen”, “Contracten”) in plaats van lange standaardnamen met systeemcodes.',
    },
    {
      level: 4,
      onderdeel: 'teams',
      week: 3,
      title: 'Breakout rooms, vergaderrollen en schermdeel-hygiëne leiden',
      subtitle:
        'Een grote online workshop faciliteren met presentatorrollen, breakout rooms en strikte preventie van vertrouwelijke pop-ups',
      mosRefs: ['MS Learn Teams Education', 'MBO Raad 2.1 & 4.1'],
      digCompRefs: ['2.1 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Configureert vooraf vergaderrollen (Organisator, Mede-organisator, Presentator, Deelnemer) voor een grootschalige online workshop.',
        'Maakt en bestuurt breakout rooms (handmatig of automatisch indelen, tijdmelding sturen, groepen veilig terughalen).',
        'Handhaaft strikte schermdeel-hygiëne door uitsluitend vensters te delen, Niet storen te activeren en risicovolle browser-tabs vooraf te sluiten.',
      ],
      fases: {
        start:
          'Een online klantworkshop met 30 deelnemers loopt uit de hand: deelnemers dempen elkaar, de subgroepen komen niet terug in het hoofdoverleg en de host lekt een mailpop-up.',
        uitleg:
          'De docent demonstreert vergaderrollen, breakout-room-regie (aanmaken, toewijzen, aankondiging sturen, sluiten) en het professionele host-draaiboek voor schermdeel-hygiëne.',
        praktijk:
          'Studenten regisseren in de Teams-simulator een online workshop: rollen beperken, drie breakout rooms indelen en aansturen met timerbericht, en veilig presenteren zonder datalek.',
        reflectie:
          'We bespreken waarom een co-host (mede-organisator) bij groepen boven de 15 deelnemers het verschil maakt tussen stress en een soepele sessie.',
        afronding:
          'Studenten controleren alle rollen-, breakout- en schermdeelcontroles en slaan Week 3 op.',
      },
      docenttips:
        'Herinner studenten aan het nut van een 2-minutenwaarschuwing via “Aankondiging maken” voordat je breakout rooms sluit — dat voorkomt abrupt afgekapte gesprekken.',
    },
    {
      level: 4,
      onderdeel: 'teams',
      week: 4,
      title: 'Digitale identiteit, teamafspraken en collega’s coachen in Teams',
      subtitle:
        'Een teamcharter voor reactietijden, naamgeving, opname-ethiek en professioneel profielbeheer opstellen en nieuwe stagiairs begeleiden',
      mosRefs: ['MBO Raad 2.6 & 2.4'],
      digCompRefs: ['2.6 (Niveau C)', '5.4 (Niveau C)'],
      leerdoelen: [
        'Stelt een concreet Teams-samenwerkingscharter op met afspraken over bereikbaarheid, kanaalgebruik, reactietijden en AVG-opname-ethiek.',
        'Beheert de eigen professionele digitale identiteit (profielfoto, functietitel, statusbericht en grenzen buiten werktijd) voorbeeldig.',
        'Coacht een nieuwe stagiair of collega constructief op veelgemaakte Teams-fouten en eigen digitale groeipunten.',
      ],
      fases: {
        start:
          'Nieuwe medewerkers sturen om 22:30 uur @team-berichten, gebruiken vage statusmeldingen en weten niet wanneer je chat, belt of mailt; duidelijke teamafspraken brengen rust.',
        uitleg:
          'De docent behandelt teamcharters (communicatiematrix Chat vs Kanaal vs Mail vs Bellen), professioneel profielbeheer (MBO Raad 2.6 C) en collegiaal coachen.',
        praktijk:
          'In de Teams-simulator stellen studenten een gedragen teamcharter samen, optimaliseren zij profiel- en afwezigheidsinstellingen en geven zij gerichte coachingfeedback op drie stagiaircasussen.',
        reflectie:
          'Studenten bespreken hoe duidelijke afspraken over bereikbaarheid en digitale reputatie werkdruk verlagen en samenwerking verbeteren.',
        afronding:
          'Studenten verifiëren hun teamcharter, profielinstellingen en coachingadviezen voor Week 4.',
      },
      docenttips:
        'Laat Niveau 4-studenten merken dat “regie voeren” niet betekent streng commanderen, maar heldere afspraken maken waar iedereen beter van wordt.',
    },
    {
      level: 4,
      onderdeel: 'teams',
      week: 5,
      title: 'Praktijkproef Teams Niveau 4: Projecthub en online conferentie regisseren',
      subtitle:
        'Een veilige Teams-projectomgeving opleveren met privékanaal, gekoppelde apps, schermdeel-audit en breakout-room-regie',
      mosRefs: ['MS Learn Teams Education', 'MBO Raad 2.4 & 4.1'],
      digCompRefs: ['2.4 (Niveau C)', '4.1 (Niveau C)'],
      leerdoelen: [
        'Bouwt een volledige Teams-projecthub met standaard- en privékanaal, strikte rolrechten en geïntegreerde M365-tabbladen.',
        'Regisseert een grootschalige online conferentie met breakout rooms, presentatorbeperking en foutloze schermdeel-hygiëne.',
        'Behaalt minimaal 80% op de Praktijkproef Teams Niveau 4 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Teams Niveau 4: jij bent digitaal regisseur van zowel de beveiligde projecthub als de online klantconferentie.',
        uitleg:
          'De docent overloopt de vier regie-opdrachten van de Praktijkproef en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat ontgrendelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig door alle Praktijkproef-missies in de Teams-simulator (privékanaal/rechten, geïntegreerde tabs, breakout rooms en schermdeel-audit).',
        reflectie:
          'Na afloop reflecteren studenten op welke vaardigheid hen het best voorbereidt om op de werkvloer een team digitaal op sleeptouw te nemen.',
        afronding:
          'Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS.',
      },
      docenttips:
        'Check dat studenten vóór de breakout-room-start alle rollen en de lobby goed hebben gezet; achteraf corrigeren tijdens een live sessie levert strafpunten op.',
    },

    // =========================================================================
    // MODULE 24 — MBO Niveau 4: OneNote, Forms & Planner (n4-onenote-forms-planner-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'onenote-forms-planner',
      week: 1,
      title: 'Microsoft Forms ontwerpen met vertakkingslogica (branching)',
      subtitle:
        'Een dynamisch meldings- en intakeformulier bouwen waarbij antwoorden automatisch naar de juiste vervolgsectie leiden zonder dode paden',
      mosRefs: ['MS Learn M365 Education', 'MBO Raad 3.1 & 5.3'],
      digCompRefs: ['3.1 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een beslisboom voor een dynamisch Microsoft Forms-formulier met meerdere doelgroepen of meldingstypen.',
        'Configureert voorwaardelijke vertakkingslogica (Branching) tussen vragen en secties, inclusief correcte eindpunten (“Einde van formulier”).',
        'Test alle mogelijke antwoordpaden systematisch om lussen, overgeslagen verplichte velden en dode paden uit te sluiten.',
      ],
      fases: {
        start:
          'Een facilitair meldingsformulier stelt 28 vragen waarvan er 20 niet relevant zijn voor een simpele sleutelaanvraag, waardoor medewerkers halverwege afhaken.',
        uitleg:
          'De docent tekent een vertakkingsschema op het bord en demonstreert Vertakking toevoegen in Microsoft Forms inclusief het juiste eindpunt per sectie.',
        praktijk:
          'Studenten bouwen in de Forms-simulator een intakeformulier met drie takken (Storing, Aanvraag, Klacht), koppelen de vertakkingsregels en testen elk pad in de voorbeeldmodus.',
        reflectie:
          'We bespreken waarom je na de laatste vraag van een tak expliciet “Einde van formulier” kiest — anders ziet de invuller alsnog de volgende irrelevante sectie!',
        afronding:
          'Studenten verifiëren dat alle drie paden foutloos zonder lus naar het einde lopen en bewaren Week 1.',
      },
      docenttips:
        'Laat studenten eerst de vertakking op papier als simpel stroomdiagram schetsen (3 minuten); dat halveert de foutkans tijdens het bouwen in Forms.',
    },
    {
      level: 4,
      onderdeel: 'onenote-forms-planner',
      week: 2,
      title: 'Forms-resultaten vertalen naar gestructureerde Planner-acties',
      subtitle:
        'Inkomende formuliermeldingen analyseren, prioriteren en omzetten naar opvolgtaken met SLA-deadlines en eigenaren op het Planner-bord',
      mosRefs: ['MS Learn M365 Education', 'MBO Raad 1.3 & 2.4'],
      digCompRefs: ['1.3 (Niveau C)', '2.4 (Niveau C)'],
      leerdoelen: [
        'Analyseert gestructureerde Microsoft Forms-inzendingen op urgentie, categorie en benodigde expertise.',
        'Vertaalt binnengekomen meldingen naar eenduidige Planner-taken met SLA-vervaldatum, prioriteit, label en verantwoordelijke eigenaar.',
        'Borgt een sluitende keten zodat geen enkele ingediende melding tussen formulier en uitvoering blijft liggen.',
      ],
      fases: {
        start:
          'Het nieuwe Forms-meldingsformulier werkt prima, maar de 40 inzendingen blijven ongelezen in een resultatenoverzicht staan zonder dat iemand actie onderneemt.',
        uitleg:
          'De docent legt de ketengedachte uit (Intake via Forms → Triage op SLA → Uitvoering op Planner) en toont hoe je prioriteiten en doorlooptijden consistent vertaalt.',
        praktijk:
          'In de productiviteitssimulator beoordelen studenten zes binnengekomen Forms-meldingen, prioriteren urgente SLA-incidenten en maken volledige Planner-actiekaarten met eigenaar en checklist aan.',
        reflectie:
          'We bespreken hoe organisaties deze handmatige koppeling in Microsoft 365 desgewenst verder automatiseren (bijv. via Power Automate) zodra het proces eenmaal helder is ontworpen.',
        afronding:
          'Studenten controleren of alle meldingen met correcte SLA-deadline op het Planner-bord staan en slaan Week 2 op.',
      },
      docenttips:
        'Benadruk dat automatisering een rommelig proces alleen maar sneller rommelig maakt: eerst moet de menselijke triage- en SLA-logica 100% kloppen.',
    },
    {
      level: 4,
      onderdeel: 'onenote-forms-planner',
      week: 3,
      title: 'Een overdraagbare OneNote-kennisbank opbouwen voor teams',
      subtitle:
        'Een gestandaardiseerde afdelingswiki met werkinstructies, zoektags en overdrachtsprotocollen inrichten voor nieuwe medewerkers',
      mosRefs: ['MS Learn M365 Education', 'MBO Raad 1.3 & 3.2'],
      digCompRefs: ['1.3 (Niveau C)', '3.2 (Niveau C)'],
      leerdoelen: [
        'Ontwerpt een gestandaardiseerde OneNote-kennisbank met vaste sectiestructuur, inhoudspagina en interne paginakoppelingen.',
        'Integreert bestaande losse werkinstructies en FAQ’s tot eenduidige, doorzoekbare procedures met datum en eigenaar.',
        'Richt een helder overdrachtsprotocol in zodat nieuwe collega’s en stagiairs zichzelf snel kunnen inwerken.',
      ],
      fases: {
        start:
          'Zodra een ervaren medewerker een andere baan krijgt, verdwijnt alle kennis over terugkerende klantaanvragen en storingen uit het team.',
        uitleg:
          'De docent demonstreert het opbouwen van een OneNote-afdelingswiki: startpagina met interne links, vaste pagina-opbouw (Doel, Stappen, Uitzonderingen, Eigenaar/Herzieningsdatum) en tags.',
        praktijk:
          'Studenten bouwen in de OneNote-simulator een overdraagbare kennisbank met startindex, drie gestandaardiseerde werkinstructies, interne koppelingen en revisiedata.',
        reflectie:
          'Studenten bespreken hoe je voorkomt dat een kennisbank veroudert (vaste eigenaar per pagina en halfjaarlijkse reviewdatum).',
        afronding:
          'Studenten testen de interne navigatielinks en zoektags van hun kennisbank en bewaren Week 3.',
      },
      docenttips:
        'Laat elke werkinstructiepagina eindigen met “Laatst gecontroleerd door … op …”; dat simpele veld houdt een teamwiki jarenlang betrouwbaar.',
    },
    {
      level: 4,
      onderdeel: 'onenote-forms-planner',
      week: 4,
      title: 'Knelpuntanalyse en procesverbetering over OneNote, Forms en Planner',
      subtitle:
        'Vertragingen, dubbele registraties en kapotte formuliervertakkingen opsporen en het hele ketenproces optimaliseren',
      mosRefs: ['MS Learn M365 Education', 'MBO Raad 5.1 & 5.3'],
      digCompRefs: ['5.1 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Spoort systeem- en procesfouten op over een volledige keten (kapotte Forms-vertakking, dubbele Planner-taken, verouderde OneNote-procedure).',
        'Analyseert doorlooptijden en werkbelasting om structurele oorzaken van vertraging aan te pakken in plaats van symptomen.',
        'Herstelt en optimaliseert alle drie tools zodanig dat een aanvraag zonder dubbel werk of vertraging wordt afgehandeld.',
      ],
      fases: {
        start:
          'Klanten klagen dat klachtenformulieren nergens uitkomen, twee collega’s hetzelfde werk dubbel doen en de handleiding in OneNote nog de oude werkwijze beschrijft.',
        uitleg:
          'De docent demonstreert keten-debugging over Forms, Planner en OneNote: fouten lokaliseren, dubbele registratie schrappen en documentatie synchroon houden met het proces.',
        praktijk:
          'In de productiviteitssimulator voeren studenten een volledige ketenaudit uit: kapotte vertakking repareren, dubbele/achterstallige Planner-kaarten saneren en de OneNote-procedure updaten.',
        reflectie:
          'We bespreken hoe Niveau 4-professionals met korte procesverbeteringen het werk voor een hele afdeling merkbaar rustiger en foutlozer maken.',
        afronding:
          'Studenten controleren dat alle drie ketenschakels foutloos op elkaar aansluiten en ronden Week 4 af.',
      },
      docenttips:
        'Moedig studenten aan om de keten als één klantreis door te lopen van begin (invullen Form) tot eind (afvinken taak volgens bijgewerkte OneNote-instructie).',
    },
    {
      level: 4,
      onderdeel: 'onenote-forms-planner',
      week: 5,
      title: 'Praktijkproef Productiviteit Niveau 4: End-to-end projectketen inrichten',
      subtitle:
        'Een volledige werkstroom opleveren: foutloos vertakt Forms-formulier, gebalanceerd Planner-bord zonder achterstand en overdraagbare OneNote-kennisbank',
      mosRefs: ['MS Learn M365 Education', 'MBO Raad 2.4 & 5.3'],
      digCompRefs: ['2.4 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Levert een sluitende end-to-end projectketen op met foutloze Forms-vertakkingslogica zonder dode paden.',
        'Vertaalt meldingen naar een gebalanceerd SLA-Planner-bord zonder knelpunten en koppelt een actuele OneNote-kennisbank.',
        'Behaalt minimaal 80% op de Praktijkproef Productiviteit Niveau 4 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Productiviteit Niveau 4: als procesontwerper lever je een complete, foutloze werkstroom over Forms, Planner en OneNote op.',
        uitleg:
          'De docent herhaalt de geïntegreerde eisen van de Praktijkproef en bevestigt de slaagnorm van ≥ 80% waarmee het printbare A4 PDF-certificaat beschikbaar komt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig door alle ketenmissies in de productiviteitssimulator (vertakt formulier, SLA-triage op Planner, kennisbank-update en ketenvalidatie).',
        reflectie:
          'Na afloop bespreken studenten hoe zij een vergelijkbare digitale keten kunnen voorstellen als verbeteropdracht tijdens hun BPV of afstudeerstage.',
        afronding:
          'Bij een score van ≥ 80% op de Niveau 4 Productiviteit-praktijkproef vullen studenten hun naam in, bewaren of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Laat studenten bij de Forms-vertakking echt alle antwoordopties één keer in de testmodus doorlopen voordat ze de praktijkproef afronden.',
    },

    // =========================================================================
    // MODULE 25 — MBO Niveau 4: Veilig Werken, AVG & Copilot (AI) (n4-veilig-ai-w1 .. w5)
    // =========================================================================
    {
      level: 4,
      onderdeel: 'veilig-ai',
      week: 1,
      title: 'MFA-push-moeheid, social engineering en accountbeveiliging voorschrijven',
      subtitle:
        'Geavanceerde aanvalspatronen (MFA-bombing, whaling) ontmaskeren, direct blokkeren en een beveiligingsadvies opstellen voor het team',
      mosRefs: ['MBO Raad 4.1', 'Zelfverzekerd Digitaal'],
      digCompRefs: ['4.1 (Niveau C)', '2.6 (Niveau C)'],
      leerdoelen: [
        'Herkent geavanceerde aanvalstechnieken zoals MFA-push-moeheid (MFA-bombing), whaling, voice-phishing en nep-helpdeskverzoeken.',
        'Reageert direct en volgens incidentprotocol door ongevraagde MFA-meldingen te weigeren, wachtwoorden te resetten en ICT te alarmeren.',
        'Schrijft concrete beveiligingsmaatregelen (number matching, FIDO2/authenticator, identiteitscontrole) voor aan collega’s.',
      ],
      fases: {
        start:
          'Om 21:40 uur krijgt een teamleider zeven Authenticator-pushmeldingen achter elkaar en daarna een telefoontje van “ICT” met de vraag even op Goedkeuren te tikken.',
        uitleg:
          'De docent legt MFA-fatigue/bombing, number matching, social engineering op directieniveau (whaling) en het belang van een snelle voorbeeldfunctie (MBO Raad 4.1 C) uit.',
        praktijk:
          'Studenten verijdelen in de Security/AI-simulator een MFA-bombing- en social-engineering-aanval, scherpen accountbeleid aan naar number matching en stellen een teammelding op.',
        reflectie:
          'We bespreken waarom schaamte na een beveiligingsfout levensgevaarlijk is voor een organisatie en hoe een veilige meldcultuur schade beperkt.',
        afronding:
          'Studenten controleren hun incidentrespons- en beleidsscore en bewaren Week 1.',
      },
      docenttips:
        'Benadruk de kernregel bij MFA-meldingen: “Heb jij op dit exacte moment niet zelf ingelogd? Altijd WEIGEREN en direct wachtwoord wijzigen + melden!”',
    },
    {
      level: 4,
      onderdeel: 'veilig-ai',
      week: 2,
      title: 'Organisatiebrede AVG-risicoanalyse en datalek-escalatie',
      subtitle:
        'Verborgen persoonsgegevens in gecombineerde M365-bestanden (Excel, Word, SharePoint) opsporen, afschermen en een datalekmelding beoordelen',
      mosRefs: ['MBO Raad 4.2', 'Zelfverzekerd Digitaal'],
      digCompRefs: ['4.2 (Niveau C)', '1.2 (Niveau C)'],
      leerdoelen: [
        'Spoort verborgen en gecombineerde persoonsgegevens op over meerdere M365-bestanden heen (verborgen werkbladen, metadata, gedeelde links).',
        'Beoordeelt de ernst van een privacy-incident aan de hand van risico voor betrokkenen en bepaalt de juiste escalatiestap binnen 72 uur.',
        'Implementeert preventieve AVG-maatregelen (dataminimalisatie, afscherming en verwerkingsafspraken) op afdelingsniveau.',
      ],
      fases: {
        start:
          'Een “geanonimiseerde” Excel-rapportage op SharePoint blijkt een verborgen tabblad met alle klant-BSN’s en adressen te bevatten dat al drie dagen toegankelijk is voor een externe stagiair.',
        uitleg:
          'De docent behandelt organisatiebrede AVG-risico’s (verborgen data, combinatie-herleidbaarheid, 72-uurs meldplicht Autoriteit Persoonsgegevens via de FG) op MBO Raad 4.2 C.',
        praktijk:
          'In de Security/AI-simulator voeren studenten een kruislingse AVG-audit uit op een dossiermap, verwijderen verborgen persoonsdata en doorlopen de officiële datalek-escalatie.',
        reflectie:
          'Studenten vergelijken twee incidenten en argumenteren welk incident alleen intern geregistreerd wordt en welk incident gemeld moet worden aan de Functionaris Gegevensbescherming.',
        afronding:
          'Studenten verifiëren dat alle verborgen AVG-risico’s zijn dichtgezet en de escalatie klopt voor Week 2.',
      },
      docenttips:
        'Laat zien dat een medewerker nooit zelf rechtstreeks de AP belt, maar het incident altijd direct en volledig meldt bij het interne datalekloket / de FG van de organisatie.',
    },
    {
      level: 4,
      onderdeel: 'veilig-ai',
      week: 3,
      title: 'Iteratieve Copilot-promptengineering en kwaliteitskaders in M365',
      subtitle:
        'Complexe prompts stap voor stap verfijnen over Word, Excel en Outlook heen met strikte dataminimalisatie en tooncontrole',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 2.1 & 5.3'],
      digCompRefs: ['2.1 (Niveau C)', '5.3 (Niveau C)'],
      leerdoelen: [
        'Verfijnt een complexe beroepsprompt iteratief (rol, doelgroep, gestructureerd uitvoerformaat, randvoorwaarden en vervolgprompt).',
        'Koppelt veilige, geanonimiseerde context uit Word-, Excel- en Outlook-workflows zonder datalek of schaduw-AI-gebruik.',
        'Stelt een herbruikbare promptbibliotheek met duidelijke kwaliteits- en privacykaders op voor het eigen team.',
      ],
      fases: {
        start:
          'Een eerste AI-concept voor een beleidsnotitie is te algemeen en mist de juiste doelgroeptoon; door slim iteratief door te vragen wordt de output wél direct bruikbaar.',
        uitleg:
          'De docent demonstreert iteratieve promptverfijning (stap 1: structuur, stap 2: inhoud met afgebakende bron, stap 3: kritische review-prompt) binnen veilige M365-grenzen.',
        praktijk:
          'Studenten doorlopen in de Copilot-simulator een driestaps prompt-iteratie over Word, Excel en Outlook, verwijderen risicovolle data en leggen een team-promptsjabloon vast.',
        reflectie:
          'We bespreken het gevaar van “schaduw-AI” (medewerkers die stiekem bedrijfsstukken in een privé-account plakken) en hoe heldere M365-kaders dat voorkomen.',
        afronding:
          'Studenten controleren alle iteratiestappen en privacyfilters en slaan Week 3 op.',
      },
      docenttips:
        'Laat Niveau 4-studenten ook een “kritische controle-prompt” schrijven (bijv. “Noem drie mogelijke zwakke punten of ontbrekende aannames in mijn voorstel”).',
    },
    {
      level: 4,
      onderdeel: 'veilig-ai',
      week: 4,
      title: 'Hallucinatie-audit, auteursrecht bij AI en duurzaam digitaal beleid',
      subtitle:
        'AI-rapporten systematisch verifiëren op verzonnen bronnen, juridische auteursrecht- en licentierisico’s beoordelen en duurzaam AI-/cloudgebruik adviseren',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 1.2, 3.3 & 4.4'],
      digCompRefs: ['1.2 (Niveau C)', '3.3 (Niveau C)', '4.4 (Niveau C)'],
      leerdoelen: [
        'Voert een grondige hallucinatie- en bias-audit uit op een AI-gegenereerd beleidsrapport door elke bron, statistiek en claim te verifiëren.',
        'Beoordeelt auteursrecht, databankrecht en verplichte transparantie-labeling bij AI-teksten en -beelden volgens actuele richtlijnen.',
        'Formuleert een praktisch duurzaamheidsadvies over bewust AI- en cloudgebruik (energie- en waterverbruik van onnodige AI-aanroepen beperken).',
      ],
      fases: {
        start:
          'Een volledig door AI gegenereerd marktrapport citeert drie niet-bestaande CBS-tabellen, gebruikt beschermde afbeeldingen en laat collega’s voor elk simpel spellingsvraagje zware AI-modellen draaien.',
        uitleg:
          'De docent verbindt drie Niveau C-pijlers: grondige bronvergelijking (1.2 C), specialistisch auteursrecht & AI-labeling (3.3 C) en ecologische impact van AI/cloud (4.4 C).',
        praktijk:
          'In de audit-werkbank van de simulator sporen studenten subtiele hallucinaties en bias op, corrigeren licentie- en AI-labels en stellen drie duurzame M365/AI-gebruiksregels op.',
        reflectie:
          'Studenten wegen samen af wanneer een zware AI-query echt waarde toevoegt en wanneer een gewone zoekopdracht of Excel-formule sneller, betrouwbaarder én groener is.',
        afronding:
          'Studenten verifiëren hun volledige auditrapport en duurzaamheidsadvies voor Week 4.',
      },
      docenttips:
        'Bespreek expliciet dat elke onnodige generatieve AI-prompt een veelvoud aan stroom kost van een standaard zoekopdracht — een sterke koppeling met MBO Raad 4.4 C.',
    },
    {
      level: 4,
      onderdeel: 'veilig-ai',
      week: 5,
      title: 'Praktijkproef Veilig & Copilot AI Niveau 4: Security- en AI-governance audit',
      subtitle:
        'Als digitaal aanspreekpunt een volledige audit uitvoeren: MFA-aanval stoppen, AVG-lek dichten, Copilot-prompt verfijnen, hallucinaties vangen en collega’s adviseren',
      mosRefs: ['MS Learn Copilot M365', 'MBO Raad 4.1–5.4'],
      digCompRefs: ['4.1 (Niveau C)', '4.2 (Niveau C)', '5.4 (Niveau C)'],
      leerdoelen: [
        'Voert zelfstandig een integrale security- en AVG-audit uit: stopt MFA-push-aanvallen, schermt verborgen persoonsdata af en escaleert volgens protocol.',
        'Verfijnt een veilige Copilot-prompt, ontmaskert hallucinaties en licentierisico’s en adviseert collega’s over veilig, ethisch en duurzaam AI-gebruik.',
        'Behaalt minimaal 80% op de Praktijkproef Veilig & Copilot AI Niveau 4 en levert het A4 PDF-certificaat in via Canvas LMS.',
      ],
      fases: {
        start:
          'We openen de Praktijkproef Veilig & Copilot AI Niveau 4: als digitaal aanspreekpunt van je afdeling voer je een volledige security-, AVG- en AI-governance audit uit.',
        uitleg:
          'De docent herhaalt de vijf auditonderdelen van de Praktijkproef en bevestigt dat het behalen van ≥ 80% het officiële A4 PDF-certificaat voor Canvas LMS vrijspeelt.',
        praktijk:
          'Studenten werken 50 minuten zelfstandig aan alle auditmissies in de Security/AI-simulator (MFA-verdediging, AVG-lek, iteratieve prompt, hallucinatie-audit en teamadvies).',
        reflectie:
          'Na de Praktijkproef benoemen studenten hoe zij na diplomering bijblijven met ontwikkelingen in cybersecurity, AVG en generatieve AI binnen hun beroepsveld.',
        afronding:
          'Bij een score van ≥ 80% op de Niveau 4 Security- en AI-governance praktijkproef vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS.',
      },
      docenttips:
        'Laat geslaagde Niveau 4-studenten hun belangrijkste adviespunt uit de audit kort pitchen — dat bevestigt hun rol als digitaal aanspreekpunt op de werkvloer.',
    },
  ];

  // ===========================================================================
  // Deterministic Index Builder & Closure-Private Search Index
  // ===========================================================================

  const LEVELS_BY_NUM = Object.create(null);
  for (let i = 0; i < LEVELS.length; i += 1) {
    LEVELS_BY_NUM[LEVELS[i].level] = LEVELS[i];
  }

  const ONDERDELEN_BY_SLUG = Object.create(null);
  for (let i = 0; i < ONDERDELEN.length; i += 1) {
    ONDERDELEN_BY_SLUG[ONDERDELEN[i].slug] = ONDERDELEN[i];
  }

  const COMPETENCES_BY_CODE = Object.create(null);
  for (let i = 0; i < DIGCOMP_MATRIX.competences.length; i += 1) {
    const comp = DIGCOMP_MATRIX.competences[i];
    COMPETENCES_BY_CODE[comp.code] = comp;
  }

  function composeEngineAssets(engineList) {
    const scripts = [];
    const styles = [];
    const seenScripts = new Set();
    const seenStyles = new Set();

    for (let i = 0; i < engineList.length; i += 1) {
      const asset = ENGINE_ASSETS[engineList[i]];
      if (asset) {
        for (let s = 0; s < asset.scripts.length; s += 1) {
          if (!seenScripts.has(asset.scripts[s])) {
            seenScripts.add(asset.scripts[s]);
            scripts.push(asset.scripts[s]);
          }
        }
        for (let st = 0; st < asset.styles.length; st += 1) {
          if (!seenStyles.has(asset.styles[st])) {
            seenStyles.add(asset.styles[st]);
            styles.push(asset.styles[st]);
          }
        }
      }
    }

    return { scripts, styles };
  }

  function compareDigCompRef(a, b) {
    const parse = function (ref) {
      const match = /^(\d+)\.(\d+)\s+\(Niveau\s+([ABC])\)$/.exec(ref);
      if (!match) {
        return { d: 99, c: 99, l: ref };
      }
      return { d: Number(match[1]), c: Number(match[2]), l: match[3] };
    };
    const pa = parse(a);
    const pb = parse(b);
    if (pa.d !== pb.d) {
      return pa.d - pb.d;
    }
    if (pa.c !== pb.c) {
      return pa.c - pb.c;
    }
    return pa.l < pb.l ? -1 : pa.l > pb.l ? 1 : 0;
  }

  const LESSONS = [];
  const BY_ID = Object.create(null);
  const SEARCH_INDEX = Object.create(null);
  const LESSON_IDS_BY_MODULE = Object.create(null);
  const DIGCOMP_BY_MODULE = Object.create(null);

  for (let i = 0; i < LESSON_SPECS.length; i += 1) {
    const spec = LESSON_SPECS[i];
    const onderdeelObj = ONDERDELEN_BY_SLUG[spec.onderdeel];
    const moduleId = 'n' + spec.level + '-' + spec.onderdeel;
    const id = moduleId + '-w' + spec.week;
    const engines = Array.isArray(spec.engines) && spec.engines.length > 0
      ? spec.engines.slice()
      : [onderdeelObj.engine];
    const primaryEngine = engines[0];
    const composed = composeEngineAssets(engines);
    const dataScript = spec.level === 1
      ? 'js/data/n1-basiscursus.js'
      : 'js/data/n' + spec.level + '-' + spec.onderdeel + '.js';
    const standaloneUrl = spec.level === 1
      ? 'lessen/niveau-1/week-' + spec.week + '.html'
      : 'lessen/niveau-' + spec.level + '/' + spec.onderdeel + '/week-' + spec.week + '.html';
    const playerUrl = 'les.html?id=' + id;

    const lesopbouw = [
      { fase: 'Start & Beroepscasus', minuten: 10, beschrijving: spec.fases.start },
      { fase: 'Korte Uitleg & Werkplekcontext', minuten: 15, beschrijving: spec.fases.uitleg },
      { fase: 'Praktische HTML-Game Opdrachten', minuten: 50, beschrijving: spec.fases.praktijk },
      { fase: 'BPV-Reflectie & Bespreking', minuten: 10, beschrijving: spec.fases.reflectie },
      { fase: 'Afronding & Voortgangsbewijs', minuten: 5, beschrijving: spec.fases.afronding },
    ];

    const lesson = {
      id,
      moduleId,
      level: spec.level,
      onderdeel: spec.onderdeel,
      onderdeelLabel: onderdeelObj.title,
      week: spec.week,
      isExam: spec.week === 5,
      title: spec.title,
      subtitle: spec.subtitle,
      durationMinutes: 90,
      accentColor: onderdeelObj.accentColor,
      engines,
      primaryEngine,
      engineScripts: composed.scripts,
      engineStyles: composed.styles,
      dataScript,
      standaloneUrl,
      playerUrl,
      mosRefs: spec.mosRefs.slice(),
      digCompRefs: spec.digCompRefs.slice(),
      leerdoelen: spec.leerdoelen.slice(),
      lesopbouw,
      docenttips: spec.docenttips,
    };

    LESSONS.push(lesson);
    BY_ID[id] = lesson;

    if (!LESSON_IDS_BY_MODULE[moduleId]) {
      LESSON_IDS_BY_MODULE[moduleId] = [];
      DIGCOMP_BY_MODULE[moduleId] = new Set();
    }
    LESSON_IDS_BY_MODULE[moduleId].push(id);
    for (let d = 0; d < lesson.digCompRefs.length; d += 1) {
      DIGCOMP_BY_MODULE[moduleId].add(lesson.digCompRefs[d]);
    }

    const phaseText = lesopbouw
      .map(function (p) {
        return p.fase + ' ' + p.beschrijving;
      })
      .join(' ');
    SEARCH_INDEX[id] = [
      lesson.id,
      lesson.title,
      lesson.subtitle,
      lesson.onderdeel,
      lesson.onderdeelLabel,
      'niveau ' + lesson.level,
      'week ' + lesson.week,
      lesson.mosRefs.join(' '),
      lesson.digCompRefs.join(' '),
      lesson.leerdoelen.join(' '),
      lesson.docenttips,
      phaseText,
    ]
      .join(' ')
      .toLowerCase();
  }

  const MODULES = [];
  const MODULES_BY_ID = Object.create(null);

  for (let i = 0; i < MODULE_SPECS.length; i += 1) {
    const ms = MODULE_SPECS[i];
    const onderdeelObj = ONDERDELEN_BY_SLUG[ms.onderdeel];
    const modId = 'n' + ms.level + '-' + ms.onderdeel;
    const dataScript = ms.level === 1
      ? 'js/data/n1-basiscursus.js'
      : 'js/data/n' + ms.level + '-' + ms.onderdeel + '.js';
    const lessonIds = (LESSON_IDS_BY_MODULE[modId] || []).slice();
    const digCompRefs = Array.from(DIGCOMP_BY_MODULE[modId] || []).sort(compareDigCompRef);

    const mod = {
      id: modId,
      level: ms.level,
      onderdeel: ms.onderdeel,
      onderdeelLabel: onderdeelObj.title,
      title: ms.title,
      description: ms.description,
      accentColor: onderdeelObj.accentColor,
      engine: onderdeelObj.engine,
      dataScript,
      mosRefs: ms.mosRefs.slice(),
      digCompRefs,
      lessonIds,
      weekCount: 5,
      totalMinutes: 450,
    };

    MODULES.push(mod);
    MODULES_BY_ID[modId] = mod;
  }

  // ===========================================================================
  // Public Helper Functions (Defensive Coercion & Fresh-Array Returns)
  // ===========================================================================

  function normalizeLevel(value) {
    if (typeof value === 'number') {
      return Number.isInteger(value) && value >= 1 && value <= 4 ? value : null;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!/^[1-4]$/.test(trimmed)) {
        return null;
      }
      return Number(trimmed);
    }
    return null;
  }

  function normalizeWeek(value) {
    if (typeof value === 'number') {
      return Number.isInteger(value) && value >= 1 && value <= 5 ? value : null;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!/^[1-5]$/.test(trimmed)) {
        return null;
      }
      return Number(trimmed);
    }
    return null;
  }

  function isAllToken(value) {
    if (value === undefined || value === null || value === '') {
      return true;
    }
    if (typeof value === 'string') {
      const lowered = value.trim().toLowerCase();
      return lowered === '' || lowered === 'all' || lowered === 'alle';
    }
    return false;
  }

  function getLevel(level) {
    const lvl = normalizeLevel(level);
    if (lvl === null) {
      return null;
    }
    return LEVELS_BY_NUM[lvl] || null;
  }

  function getOnderdeel(slug) {
    if (typeof slug !== 'string') {
      return null;
    }
    const key = slug.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(ONDERDELEN_BY_SLUG, key)
      ? ONDERDELEN_BY_SLUG[key]
      : null;
  }

  function getEngineAssets(engineName) {
    if (typeof engineName !== 'string') {
      return null;
    }
    const key = engineName.trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(ENGINE_ASSETS, key)) {
      return null;
    }
    const src = ENGINE_ASSETS[key];
    return {
      name: src.name,
      displayName: src.displayName,
      accentColor: src.accentColor,
      scripts: src.scripts.slice(),
      styles: src.styles.slice(),
    };
  }

  function getLesson(id) {
    if (typeof id !== 'string') {
      return null;
    }
    const key = id.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(BY_ID, key) ? BY_ID[key] : null;
  }

  function getLessonAssets(lessonOrId) {
    let lesson = null;
    if (typeof lessonOrId === 'string') {
      lesson = getLesson(lessonOrId);
    } else if (lessonOrId && typeof lessonOrId === 'object' && typeof lessonOrId.id === 'string') {
      lesson = getLesson(lessonOrId.id);
    }
    if (!lesson) {
      return null;
    }
    return {
      engines: lesson.engines.slice(),
      primaryEngine: lesson.primaryEngine,
      engineScripts: lesson.engineScripts.slice(),
      engineStyles: lesson.engineStyles.slice(),
      dataScript: lesson.dataScript,
      standaloneUrl: lesson.standaloneUrl,
      playerUrl: lesson.playerUrl,
    };
  }

  function getCompetence(code) {
    if (typeof code !== 'string') {
      return null;
    }
    const key = code.trim();
    return Object.prototype.hasOwnProperty.call(COMPETENCES_BY_CODE, key)
      ? COMPETENCES_BY_CODE[key]
      : null;
  }

  function getModule(level, onderdeel) {
    const lvl = normalizeLevel(level);
    if (lvl === null || typeof onderdeel !== 'string') {
      return null;
    }
    const slug = onderdeel.trim().toLowerCase();
    const modId = 'n' + lvl + '-' + slug;
    return Object.prototype.hasOwnProperty.call(MODULES_BY_ID, modId)
      ? MODULES_BY_ID[modId]
      : null;
  }

  function getModulesByLevel(level) {
    const lvl = normalizeLevel(level);
    if (lvl === null) {
      return [];
    }
    return MODULES.filter(function (mod) {
      return mod.level === lvl;
    });
  }

  function getLessonsByLevel(level) {
    const lvl = normalizeLevel(level);
    if (lvl === null) {
      return [];
    }
    return LESSONS.filter(function (lesson) {
      return lesson.level === lvl;
    });
  }

  function getLessonsByModule(level, onderdeel) {
    const mod = getModule(level, onderdeel);
    if (!mod) {
      return [];
    }
    return mod.lessonIds.map(function (id) {
      return BY_ID[id];
    });
  }

  function filterLessons(options) {
    const opts = options && typeof options === 'object' ? options : {};

    let levelFilter = null;
    if (!isAllToken(opts.level)) {
      levelFilter = normalizeLevel(opts.level);
      if (levelFilter === null) {
        return [];
      }
    }

    let onderdeelFilter = null;
    if (!isAllToken(opts.onderdeel)) {
      if (typeof opts.onderdeel !== 'string') {
        return [];
      }
      onderdeelFilter = opts.onderdeel.trim().toLowerCase();
    }

    let weekFilter = null;
    if (!isAllToken(opts.week)) {
      weekFilter = normalizeWeek(opts.week);
      if (weekFilter === null) {
        return [];
      }
    }

    const examOnly = opts.examOnly === true;

    let digCompFilter = null;
    if (!isAllToken(opts.digCompCode)) {
      if (typeof opts.digCompCode !== 'string') {
        return [];
      }
      digCompFilter = opts.digCompCode.trim();
    }

    let tokens = null;
    if (typeof opts.query === 'string' && opts.query.trim().length > 0) {
      tokens = opts.query.trim().toLowerCase().split(/\s+/);
    }

    const matches = [];
    for (let i = 0; i < LESSONS.length; i += 1) {
      const lesson = LESSONS[i];
      if (levelFilter !== null && lesson.level !== levelFilter) {
        continue;
      }
      if (onderdeelFilter !== null && lesson.onderdeel !== onderdeelFilter) {
        continue;
      }
      if (weekFilter !== null && lesson.week !== weekFilter) {
        continue;
      }
      if (examOnly && !lesson.isExam) {
        continue;
      }
      if (digCompFilter !== null) {
        const hasRef = lesson.digCompRefs.some(function (ref) {
          return ref === digCompFilter || ref.startsWith(digCompFilter + ' ');
        });
        if (!hasRef) {
          continue;
        }
      }
      if (tokens !== null) {
        const haystack = SEARCH_INDEX[lesson.id];
        let allMatched = true;
        for (let t = 0; t < tokens.length; t += 1) {
          if (haystack.indexOf(tokens[t]) === -1) {
            allMatched = false;
            break;
          }
        }
        if (!allMatched) {
          continue;
        }
      }
      matches.push(lesson);
    }
    return matches;
  }

  const CURRICULUM = {
    VERSION: '1.0.0',
    FRAMEWORK: {
      institution: 'ROC van Amsterdam · MBO College Westpoort',
      namingBridge: 'Microsoft 365 (Office 365)',
      mboRaadSource:
        'MBO Raad Servicedocument Digitale vaardigheden 3.1 (mei 2026, DigComp 3.0)',
      passThresholdPercent: 80,
      lessonDurationMinutes: 90,
    },
    CANONICAL_SLUGS,
    ENGINE_ASSETS,
    LEVELS,
    ONDERDELEN,
    ONDERDELEN_BY_SLUG,
    MODULES,
    MODULES_BY_ID,
    LESSONS,
    BY_ID,
    DIGCOMP_MATRIX,
    getLevel,
    getOnderdeel,
    getEngineAssets,
    getLessonAssets,
    getCompetence,
    getLesson,
    getModule,
    getModulesByLevel,
    getLessonsByLevel,
    getLessonsByModule,
    filterLessons,
  };

  const root = typeof window !== 'undefined' ? window : globalThis;
  root.O365 = root.O365 || {};
  root.O365.CURRICULUM = CURRICULUM;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CURRICULUM;
  }
})();

