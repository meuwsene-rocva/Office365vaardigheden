(function (global) {
  'use strict';

  const STORAGE_KEY = 'sector_profile';

  const SECTOR_PROFILES = Object.freeze([
    Object.freeze({
      id: 'algemeen',
      label: 'Algemeen MBO (Standaard)',
      shortLabel: 'Algemeen',
      accentColor: '#1B1918',
      tagline: 'De standaard Westpoort-beroepscasussen over alle MBO-sectoren.',
      companies: Object.freeze(['MBO College Westpoort']),
      role: 'MBO-stagiair',
      engines: Object.freeze({}),
    }),
    Object.freeze({
      id: 'techniek-logistiek',
      label: 'Techniek & Logistiek',
      shortLabel: 'Techniek & Logistiek',
      accentColor: '#B45309',
      tagline: 'Magazijnbeheer, werkorders, voorraadlijsten, veiligheidsinstructies en leverancierscontact.',
      companies: Object.freeze(['Distributiecentrum Westpoort', 'Techniekbedrijf Havenkwartier']),
      role: 'Logistiek & Technisch medewerker (BPV)',
      engines: Object.freeze({
        word: Object.freeze({
          docExample: 'Werkinstructie heftruck & magazijnveiligheid (A4-handboek)',
          qualityFocus: 'Heldere kopstijlen, genummerde veiligheidsstappen en alt-tekst bij technische schema’s zodat monteurs en nieuwe krachten foutloos werken.',
          bpvQuestion: 'Welke werkinstructie of veiligheidsprocedure op jouw techniek- of logistiekstage kun je overzichtelijker maken met vaste Word-kopstijlen?',
          sandboxDocTitle: 'Werkinstructie_Magazijnveiligheid_Westpoort.docx',
          sandboxLead: 'Werkinstructie voor ontvangst goederen en veilig werken in Distributiecentrum Westpoort.',
        }),
        excel: Object.freeze({
          docExample: 'Voorraadbeheer, magazijnuren & materiaalbegroting',
          qualityFocus: 'Dynamische formules (SOM, ALS, X.ZOEKEN) en vaste tariefverwijzingen ($B$1) voorkomen bestelfouten en voorraadtekorten.',
          bpvQuestion: 'Welke voorraad-, uren- of materiaallijst op jouw leerbedrijf wordt betrouwbaarder met formules en celvergrendeling?',
          sandboxSheetTitle: 'Voorraad_Werkbonnen_Westpoort.xlsx',
        }),
        powerpoint: Object.freeze({
          docExample: 'Toolboxmeeting veiligheid & procesverbetering op de werkvloer',
          qualityFocus: 'Korte kernpunten, hoog contrast en duidelijke schema’s zodat een hele ploeg de afspraken in 5 minuten begrijpt.',
          bpvQuestion: 'Welk proces of verbetervoorstel uit de werkplaats of het magazijn kun je in 3 heldere dia’s presenteren tijdens werkoverleg?',
          sandboxDeckTitle: 'Toolboxmeeting Veiligheid — Havenkwartier',
        }),
        outlook: Object.freeze({
          docExample: 'Leveranciersmeldingen, spoedzendingen & ploegoverleg plannen',
          qualityFocus: 'Concrete onderwerpregels met ordernummer, juiste bijlagen en alertheid op nep-vrachtfacturen (phishing).',
          bpvQuestion: 'Hoe voorkom je op jouw logistieke of technische stage dat een spoedorder of leveringswijziging via e-mail wordt gemist?',
          sandboxMailContext: 'Afstemming levering en inspectieronde met Distributiecentrum Westpoort',
        }),
        onedrive: Object.freeze({
          docExample: 'Gedeelde mappenstructuur voor werkbonnen, pakbonnen en keuringsrapporten',
          qualityFocus: 'Consistente bestandsnamen zonder spaties en strikte rechten op klant- en leveranciersgegevens.',
          bpvQuestion: 'Hoe zorgt een vaste mappenstructuur met datumcodes ervoor dat pakbonnen en keuringsrapporten direct terugvindbaar blijven?',
        }),
        teams: Object.freeze({
          docExample: 'Ploegoverdracht, storingskanaal & gedeelde montagelijst',
          qualityFocus: 'Reageren in de juiste storings-thread met gerichte @vermelding voorkomt dubbele ritten of stilstand.',
          bpvQuestion: 'Welke afspraken gelden in jullie werkplaats of magazijn voor snelle meldingen via Teams versus bellen?',
        }),
        productivity: Object.freeze({
          docExample: 'Onderhoudslogboek (OneNote), veiligheidsinspectie (Forms) & werkorderbord (Planner)',
          qualityFocus: 'Koppeling van taken aan een eigenaar en deadline houdt onderhouds- en verzendplanningen op schema.',
          bpvQuestion: 'Hoe houd je tijdens je stage overzicht op openstaande werkorders, inspecties en actiepunten?',
        }),
        'security-ai': Object.freeze({
          docExample: 'Beschermen van leveranciersdata, wachtwoordbeheer op gedeelde terminals & veilige AI-prompts',
          qualityFocus: 'Altijd uitloggen op gedeelde vloer-pc’s, MFA gebruiken en nooit tekeningen of klantgegevens in publieke AI plakken.',
          bpvQuestion: 'Welke bedrijfsgegevens (zoals technische tekeningen of leveranciersprijzen) mogen bij jouw leerbedrijf nooit in publieke AI worden gedeeld?',
        }),
      }),
    }),
    Object.freeze({
      id: 'zorg-welzijn',
      label: 'Zorg & Welzijn',
      shortLabel: 'Zorg & Welzijn',
      accentColor: '#0F766E',
      tagline: 'Cliëntoverdracht, zorgplannen, roosterafstemming en extra strenge AVG-privacybescherming.',
      companies: Object.freeze(['Woonzorgcentrum De Kade', 'Kinderopvang Het Anker']),
      role: 'Zorg- & Welzijnsondersteuner (BPV)',
      engines: Object.freeze({
        word: Object.freeze({
          docExample: 'Activiteitenplan, nieuwsbrief voor familie & geanonimiseerd verslag',
          qualityFocus: 'Duidelijke B1-taal, overzichtelijke koppen en toegankelijke alt-tekst zodat ook mantelzorgers en schermlezers alles kunnen lezen.',
          bpvQuestion: 'Hoe zorg je dat een nieuwsbrief of activiteitenoverzicht voor cliënten en familie begrijpelijk en AVG-veilig blijft?',
          sandboxDocTitle: 'Activiteitenplan_DeKade_2026.docx',
          sandboxLead: 'Overzicht van weekactiviteiten en begeleidingsafspraken bij Woonzorgcentrum De Kade.',
        }),
        excel: Object.freeze({
          docExample: 'Activiteitenbudget, dienstrooster-uren & voorraad zorgmiddelen',
          qualityFocus: 'Nauwkeurige uren- en budgetformules zonder persoonsgegevens van cliënten in losse werkbladen.',
          bpvQuestion: 'Welke plannings- of budgetlijst op jouw zorg- of welzijnsstage moet foutloos optellen zonder cliëntnamen te vermelden?',
          sandboxSheetTitle: 'Activiteitenbudget_DeKade.xlsx',
        }),
        powerpoint: Object.freeze({
          docExample: 'Presentatie teamoverleg, thema-avond familie of BPV-casusbespreking',
          qualityFocus: 'Rustige dia-indeling, goed kleurcontrast en geanonimiseerde voorbeelden zonder herleidbare cliëntfoto’s.',
          bpvQuestion: 'Waar let je op bij afbeeldingen en voorbeelden wanneer je een presentatie maakt over jouw werk in zorg of welzijn?',
          sandboxDeckTitle: 'Teamoverleg Welzijn — Woonzorgcentrum De Kade',
        }),
        outlook: Object.freeze({
          docExample: 'Ouder-/familieberichten met BCC, multidisciplinair overleg & veilige bijlagen',
          qualityFocus: 'BCC bij groepsmails aan familie/ouders is verplicht onder de AVG; wees extra alert op phishing op zorgaccounts.',
          bpvQuestion: 'Waarom is het gebruik van BCC bij mailings aan ouders of mantelzorgers wettelijk zo belangrijk in zorg en welzijn?',
          sandboxMailContext: 'Afstemming teamoverleg en geanonimiseerde planning bij Woonzorgcentrum De Kade',
        }),
        onedrive: Object.freeze({
          docExample: 'Beveiligde teammappen voor protocollen, roosters en geanonimiseerde stageverslagen',
          qualityFocus: 'Nooit openbare links (“Iedereen met de koppeling”) bij interne protocollen of persoonlijke documenten.',
          bpvQuestion: 'Welke documenten mogen in jouw zorgorganisatie alleen binnen de organisatie gedeeld worden en nooit via privé-opslag?',
        }),
        teams: Object.freeze({
          docExample: 'Teamkanaal dienstwissel, vergaderetiquette & gedeelde protocollen',
          qualityFocus: 'Bespreek geen herleidbare cliëntgegevens in openbare kanalen en controleer welk scherm je deelt in overleggen.',
          bpvQuestion: 'Hoe voorkom je bij schermdelen of berichten in Teams dat vertrouwelijke cliëntinformatie zichtbaar wordt?',
        }),
        productivity: Object.freeze({
          docExample: 'Overdrachtsnotities (OneNote), tevredenheidspeiling (Forms) & activiteitentaken (Planner)',
          qualityFocus: 'Anonieme formulieren voor familie/cliënten en heldere taakverdeling voor activiteiten en voorbereiding.',
          bpvQuestion: 'Hoe kun je Forms of Planner inzetten voor een activiteitenmiddag of kwaliteitsverbetering op je stageplek?',
        }),
        'security-ai': Object.freeze({
          docExample: 'Art. 9 AVG bijzondere persoonsgegevens, datalek melden binnen 72 uur & veilige AI',
          qualityFocus: 'Medische gegevens en BSN zijn bijzondere persoonsgegevens: altijd anonimiseren vóór delen of AI-gebruik.',
          bpvQuestion: 'Wat doe je op jouw zorg- of welzijnsstage direct wanneer een e-mail met cliëntgegevens per ongeluk naar de verkeerde ontvanger gaat?',
        }),
      }),
    }),
    Object.freeze({
      id: 'economie-retail',
      label: 'Economie, Retail & Administratie',
      shortLabel: 'Economie & Retail',
      accentColor: '#1D4ED8',
      tagline: 'Klantoffertes, omzet- en margeberekeningen, verkooppresentaties en professionele klantenservice.',
      companies: Object.freeze(['Groothandel Vers & Co', 'Sportwinkel IJ-Plein']),
      role: 'Commercieel & Administratief medewerker (BPV)',
      engines: Object.freeze({
        word: Object.freeze({
          docExample: 'Zakelijke klantofferte, afdelingsmededeling & voorwaarden (PDF)',
          qualityFocus: 'Strakke huisstijl, foutloze spelling, overzichtelijke prijstabel en export als vergrendelde PDF naar klanten.',
          bpvQuestion: 'Welke vaste opmaak- en huisstijlregels gelden er voor offertes of brieven bij jouw stagebedrijf?',
          sandboxDocTitle: 'Klantofferte_Sportwinkel_IJPlein.docx',
          sandboxLead: 'Zakelijke offerte en leveringsafspraken voor nieuwe teamkleding via Sportwinkel IJ-Plein.',
        }),
        excel: Object.freeze({
          docExample: 'Weekomzet, btw-berekening, kortingsstaffels & verkoopdashboard',
          qualityFocus: 'Foutloze valuta-/procentopmaak, 21% btw-verwijzing ($B$1) en draaitabellen voor betrouwbare managementrapportages.',
          bpvQuestion: 'Welke berekening (zoals btw, korting of marge) komt op jouw administratieve of retailstage het vaakst terug in Excel?',
          sandboxSheetTitle: 'Weekomzet_Marge_IJPlein.xlsx',
        }),
        powerpoint: Object.freeze({
          docExample: 'Kwartaalpresentatie winkelresultaten & actieplan verkoopteam',
          qualityFocus: 'Eén kernboodschap per dia, duidelijke omzetgrafiek en overtuigende sprekersnotities voor de filiaalmanager.',
          bpvQuestion: 'Hoe presenteer je verkoopcijfers of een actieplan kort en overtuigend aan collega’s of een leidinggevende?',
          sandboxDeckTitle: 'Kwartaalactie & Verkoopcijfers — Vers & Co',
        }),
        outlook: Object.freeze({
          docExample: 'Klantbevestigingen, factuurcontrole, nieuwsbrief met BCC & klantafspraken',
          qualityFocus: 'Klantvriendelijke toon, professionele handtekening, tijdige opvolgvlaggen en alertheid op CEO-/factuurfraude.',
          bpvQuestion: 'Hoe herken je op de financiële administratie of klantenservice een vervalste spoedfactuur in Outlook?',
          sandboxMailContext: 'Bevestiging bestelling en kwartaalafspraak voor Sportwinkel IJ-Plein',
        }),
        onedrive: Object.freeze({
          docExample: 'Klantdossiers, factuurarchief per boekjaar & gedeelde prijslijsten',
          qualityFocus: 'Eenduidige naamgeving (Jaar_Maand_Klant) en versiebeheer voorkomen dat een verouderde prijslijst wordt verstuurd.',
          bpvQuestion: 'Wat kan er misgaan op een commerciële afdeling wanneer twee collega’s in verschillende kopieën van dezelfde prijslijst werken?',
        }),
        teams: Object.freeze({
          docExample: 'Verkoopkanaal winkelacties, afstemming backoffice & leveranciersoverleg',
          qualityFocus: 'Actiepunten duidelijk vastleggen in het juiste kanaal zodat winkelvloer en administratie op één lijn zitten.',
          bpvQuestion: 'Hoe voorkomt jouw team in Teams dat acties rondom klantorders of winkelacties tussen wal en schip vallen?',
        }),
        productivity: Object.freeze({
          docExample: 'Klantgespreksverslagen (OneNote), klanttevredenheid (Forms) & actieplanning (Planner)',
          qualityFocus: 'Gestructureerde klantfeedback direct omzetten in concrete verbeteracties op het teambord.',
          bpvQuestion: 'Hoe kun je een korte Forms-klantpeiling gebruiken om de service op jouw stagebedrijf te verbeteren?',
        }),
        'security-ai': Object.freeze({
          docExample: 'Klantgegevens (IBAN/e-mail) beschermen, MFA tegen accountovername & AI-factcheck op voorwaarden',
          qualityFocus: 'Controleer AI-gegenereerde verkoopteksten altijd op echte voorwaarden en deel nooit klantlijsten in openbare chatbots.',
          bpvQuestion: 'Waarom moet je klant- en factuurgegevens altijd weglaten wanneer je AI gebruikt om een zakelijke e-mail op te stellen?',
        }),
      }),
    }),
    Object.freeze({
      id: 'ict-creatief',
      label: 'ICT & Creatieve Industrie',
      shortLabel: 'ICT & Creatief',
      accentColor: '#6D28D9',
      tagline: 'Servicedesk-tickets, projectdocumentatie, sprintplanningen, klantpitches en digitale veiligheid.',
      companies: Object.freeze(['Servicedesk Westpoort', 'Studio Noord Media']),
      role: 'ICT- & Mediamedewerker (BPV)',
      engines: Object.freeze({
        word: Object.freeze({
          docExample: 'Handleiding servicedesk, functioneel ontwerp & revisieverslag met wijzigingen',
          qualityFocus: 'Automatische inhoudsopgave, wijzigingen bijhouden bij reviews en toegankelijke documentatie volgens WCAG.',
          bpvQuestion: 'Hoe helpen automatische kopstijlen en revisiemodus bij het schrijven van een technische handleiding of ontwerpvoorstel?',
          sandboxDocTitle: 'Handleiding_Servicedesk_Westpoort.docx',
          sandboxLead: 'Standaard handleiding voor ticketafhandeling en klantcommunicatie bij Servicedesk Westpoort.',
        }),
        excel: Object.freeze({
          docExample: 'SLA-ticketoverzicht, urenregistratie per sprint & projectcalculatie',
          qualityFocus: 'Foutloze KPI-formules (AANTAL.ALS, GEMIDDELDE.ALS, X.ZOEKEN) en gegevensvalidatie voor betrouwbare rapportages.',
          bpvQuestion: 'Welke ticket-, sprint- of projectcijfers kun je op jouw ICT- of mediastage sneller analyseren met Excel-tabellen en formules?',
          sandboxSheetTitle: 'Sprint_Ticketoverzicht_Westpoort.xlsx',
        }),
        powerpoint: Object.freeze({
          docExample: 'Sprintdemo, conceptpitch voor opdrachtgever & UX-presentatie',
          qualityFocus: 'Consistente huisstijl via Diamodel, scherpe visuele hiërarchie, toegankelijke alt-tekst en strakke timing.',
          bpvQuestion: 'Hoe gebruik je het Diamodel en sprekersnotities om een professionele sprintdemo of klantpitch neer te zetten?',
          sandboxDeckTitle: 'Sprintdemo & Conceptpitch — Studio Noord Media',
        }),
        outlook: Object.freeze({
          docExample: 'Ticketupdates, release-aankondigingen, phishinganalyse & demo-afspraken',
          qualityFocus: 'Inspectie van e-mailheaders (SPF/DKIM/DMARC), herkennen van gevaarlijke macrobijlagen en heldere SLA-opvolging.',
          bpvQuestion: 'Welke signalen in e-mailheaders en bijlagen controleer je als eerste wanneer een gebruiker een verdachte mail meldt?',
          sandboxMailContext: 'Sprintdemo plannen en incident-update versturen voor Studio Noord Media',
        }),
        onedrive: Object.freeze({
          docExample: 'SharePoint-projectbibliotheek voor opleverbestanden, assets en versieherstel',
          qualityFocus: 'Metadata-status (Concept/Definitief), versiegeschiedenis en gecontroleerde gasttoegang voor opdrachtgevers.',
          bpvQuestion: 'Hoe voorkomt versiebeheer in SharePoint/OneDrive dat je bij een klantoplevering werkt in een verouderd bestand?',
        }),
        teams: Object.freeze({
          docExample: 'Projectkanalen per opdrachtgever, stand-up vergaderingen & gedeelde bestanden',
          qualityFocus: 'Gescheiden kanalen (inclusief privékanalen voor vertrouwelijke projecten) en heldere besluitvorming in threads.',
          bpvQuestion: 'Wanneer kies je op jouw ICT- of mediabedrijf voor een privékanaal in Teams in plaats van een standaardkanaal?',
        }),
        productivity: Object.freeze({
          docExample: 'Kennisbanknotities (OneNote), gebruikersfeedback (Forms) & sprintbord (Planner)',
          qualityFocus: 'Doorzoekbare kennisbank, gestructureerde gebruikersfeedback en transparante sprinttaken met labels en deadlines.',
          bpvQuestion: 'Hoe sluit het werken met Planner-buckets en OneNote-documentatie aan op het project- of sprintwerk op je stage?',
        }),
        'security-ai': Object.freeze({
          docExample: 'MFA-nummervergelijking, auteursrecht/CC-licenties op media & kritische Copilot-audit',
          qualityFocus: 'Herken AI-hallucinaties, respecteer beeld- en codelicenties (CC-BY/MIT) en lek nooit broncode of klantdata naar publieke AI.',
          bpvQuestion: 'Welke spelregels hanteert jouw leerbedrijf voor beeldlicenties en verantwoord gebruik van AI-assistenten?',
        }),
      }),
    }),
  ]);

  const PROFILE_MAP = Object.create(null);
  for (let i = 0; i < SECTOR_PROFILES.length; i += 1) {
    PROFILE_MAP[SECTOR_PROFILES[i].id] = SECTOR_PROFILES[i];
  }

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

  function normalizeSectorId(rawId) {
    const cleaned = safeString(rawId).trim().toLowerCase();
    if (cleaned && Object.prototype.hasOwnProperty.call(PROFILE_MAP, cleaned)) {
      return cleaned;
    }
    return 'algemeen';
  }

  function getSectorProfile(rawId) {
    const id = normalizeSectorId(rawId);
    return PROFILE_MAP[id] || SECTOR_PROFILES[0];
  }

  function parseSectorFromSearch(searchInput) {
    const rawSearch =
      typeof searchInput === 'string'
        ? searchInput
        : (typeof global.location !== 'undefined' && global.location && typeof global.location.search === 'string'
            ? global.location.search
            : '');
    if (!rawSearch) {
      return '';
    }
    try {
      const params = new URLSearchParams(rawSearch);
      const raw = params.get('sector');
      if (!raw) {
        return '';
      }
      const norm = normalizeSectorId(raw);
      return norm;
    } catch (_err) {
      return '';
    }
  }

  function getActiveSector(storage, searchInput) {
    const fromQuery = parseSectorFromSearch(searchInput);
    if (fromQuery) {
      return fromQuery;
    }
    const store = storage || (global.O365 && global.O365.SafeStorage) || null;
    if (store && typeof store.get === 'function') {
      try {
        return normalizeSectorId(store.get(STORAGE_KEY, 'algemeen'));
      } catch (_err) {
        return 'algemeen';
      }
    }
    return 'algemeen';
  }

  function saveActiveSector(storage, rawId) {
    const normalized = normalizeSectorId(rawId);
    const store = storage || (global.O365 && global.O365.SafeStorage) || null;
    if (store) {
      try {
        if (normalized === 'algemeen' && typeof store.remove === 'function') {
          store.remove(STORAGE_KEY);
        } else if (typeof store.set === 'function') {
          store.set(STORAGE_KEY, normalized);
        }
      } catch (_err) {
        // Ignore storage restrictions
      }
    }
    return normalized;
  }

  function resolveEngineKey(rawEngine) {
    const key = safeString(rawEngine).trim().toLowerCase();
    if (key === 'onedrive-sharepoint' || key === 'verkenner') {
      return 'onedrive';
    }
    if (key === 'onenote-forms-planner' || key === 'onenote' || key === 'forms' || key === 'planner') {
      return 'productivity';
    }
    if (key === 'veilig-ai' || key === 'copilot' || key === 'security') {
      return 'security-ai';
    }
    return key;
  }

  function getSectorContextForEngine(rawSectorId, rawEngine) {
    const id = normalizeSectorId(rawSectorId);
    if (id === 'algemeen') {
      return null;
    }
    const profile = getSectorProfile(id);
    const engKey = resolveEngineKey(rawEngine);
    const engSpec =
      profile.engines && Object.prototype.hasOwnProperty.call(profile.engines, engKey)
        ? profile.engines[engKey]
        : null;
    if (!engSpec) {
      return null;
    }
    return {
      sectorId: profile.id,
      sectorLabel: profile.label,
      shortLabel: profile.shortLabel,
      accentColor: profile.accentColor,
      company: profile.companies[0],
      companies: profile.companies.slice(),
      role: profile.role,
      docExample: engSpec.docExample,
      qualityFocus: engSpec.qualityFocus,
      bpvQuestion: engSpec.bpvQuestion,
      sandboxDocTitle: engSpec.sandboxDocTitle || '',
      sandboxLead: engSpec.sandboxLead || '',
      sandboxSheetTitle: engSpec.sandboxSheetTitle || '',
      sandboxDeckTitle: engSpec.sandboxDeckTitle || '',
      sandboxMailContext: engSpec.sandboxMailContext || '',
    };
  }

  function applySectorToUrl(rawUrl, rawSectorId) {
    const url = safeString(rawUrl).trim();
    const id = normalizeSectorId(rawSectorId);
    if (!url || id === 'algemeen') {
      return url;
    }
    if (/^(?:javascript|data|vbscript):/i.test(url)) {
      return '';
    }
    if (/[?&]sector=/i.test(url)) {
      return url.replace(/([?&]sector=)[^&#]*/i, '$1' + encodeURIComponent(id));
    }
    const hashIdx = url.indexOf('#');
    const basePart = hashIdx >= 0 ? url.slice(0, hashIdx) : url;
    const hashPart = hashIdx >= 0 ? url.slice(hashIdx) : '';
    const sep = basePart.indexOf('?') >= 0 ? '&' : '?';
    return basePart + sep + 'sector=' + encodeURIComponent(id) + hashPart;
  }

  const SectorProfiles = Object.freeze({
    STORAGE_KEY,
    SECTOR_PROFILES,
    normalizeSectorId,
    getSectorProfile,
    parseSectorFromSearch,
    getActiveSector,
    saveActiveSector,
    getSectorContextForEngine,
    applySectorToUrl,
  });

  global.O365 = global.O365 || {};
  global.O365.SectorProfiles = SectorProfiles;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SectorProfiles;
  }
})(typeof window !== 'undefined' ? window : globalThis);
