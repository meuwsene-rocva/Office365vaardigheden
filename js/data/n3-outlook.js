(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-outlook-w1",
    "level": 3,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 1,
    "isExam": false,
    "title": "Inbox-regels, kleurcategorieën en slim zoeken in Outlook",
    "subtitle": "Automatische postvakregels maken voor facturen en meldingen, e-mails labelen met categorieën en gericht zoeken in een druk postvak",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 1.3",
      "MO-400 2.3"
    ],
    "digCompRefs": [
      "1.1 (Niveau B)",
      "5.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Bouwt automatische Outlook-regels waarmee facturen en systeemmeldingen direct naar de juiste map verplaatst worden.",
      "Labelt berichten consequent met kleurcategorieën en een opvolgvlag voor direct actieoverzicht.",
      "Automatiseert de archivering van terugkerende stage-updates door een postvakregel direct op bestaande inboxberichten uit te voeren."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Op een druk kantoor komen dagelijks 80 e-mails binnen waaronder automatische bestelbonnen; we laten zien hoe regels en categorieën rust terugbrengen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het aanmaken van een postvakregel (Als voorwaarde → Dan actie), het toekennen van kleurcategorieën en gericht zoeken met zoekfilters."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten richten in de Outlook-simulator twee automatische inboxregels in, kennen categorieën toe aan openstaande projectmails en zoeken met filters een oud contract terug."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke terugkerende mails op een BPV-werkplek ideaal zijn om automatisch te laten sorteren en waar je altijd handmatig wilt blijven controleren."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen of hun nieuwe inboxregel nieuwe berichten correct verplaatst en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-400 Postvakregels",
        "tekst": "Op tabblad Regels maak je automatische regels zodat facturen of stageberichten direct in de juiste map belanden."
      },
      {
        "titel": "Postvakregels & categorieën",
        "tekst": "Open tabblad Regels om inkomende mail met trefwoorden automatisch naar een map te verplaatsen, en gebruik kleurcategorieën voor visuele prioriteit."
      },
      {
        "titel": "Snel zoeken met Ctrl+E",
        "tekst": "Druk op Ctrl+E om direct op afzender, onderwerp of bijlage te zoeken zonder handmatig door honderden berichten te scrollen."
      }
    ],
    "docenttips": "Waarschuw studenten om geen al te brede regel op één algemeen woord (zoals “factuur”) te maken zonder te checken of belangrijke klachtenmails dan niet per ongeluk uit beeld verdwijnen.",
    "bpvReflectie": [
      "Hoeveel tijd besparen automatische inboxregels en kleurcategorieën op een drukke kantoorafdeling?",
      "Welke e-mails zou je zelf automatisch naar een aparte map laten verplaatsen?"
    ],
    "missions": [
      {
        "id": "n3-outlook-w1-m1",
        "title": "Opdracht 1: Automatische inboxregel bouwen voor factuurmail (MO-400)",
        "engine": "outlook",
        "briefing": "Tijdens je stage op het leerbedrijf vraagt de dagelijkse communicatie rond “Automatische inboxregel bouwen voor factuurmail” om een professionele en veilige afhandeling in Outlook. Maak eerst links een map \"Facturen\" aan en stel daarna op tabblad \"Regels\" een regel in die berichten met \"factuur\" automatisch naar \"Facturen\" verplaatst.",
        "hint": "Eerst \"+ Map maken\" met naam \"Facturen\", dan op tabblad Regels trefwoord \"factuur\" → doelmap \"Facturen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Map Facturen aangemaakt"
          },
          {
            "id": "c2",
            "label": "Automatische regel voor \"factuur\" → Facturen actief"
          }
        ],
        "config": {
          "initialView": "rules",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "finance@leverancier.nl",
              "subject": "Factuur 2026-4410 Westpoort",
              "body": "Bijgevoegd de maandfactuur.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "folderCreated",
              "nameIncludes": "facturen"
            },
            "c2": {
              "type": "ruleCreated",
              "contains": "factuur",
              "targetFolder": "Facturen"
            }
          },
          "completionSummary": "Goed uitgevoerd (Automatische inboxregel bouwen voor factuurmail): zo archiveer je e-mails gestructureerd per project of afdeling voor snelle opvolging."
        }
      },
      {
        "id": "n3-outlook-w1-m2",
        "title": "Opdracht 2: Berichten categoriseren en opvolgvlag instellen",
        "engine": "outlook",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek vraagt de dagelijkse communicatie rond “Berichten categoriseren en opvolgvlag instellen” om een professionele en veilige afhandeling in Outlook. Open Postvak IN, geef het klantcontract de categorie \"Belangrijk\" en plaats een \"Opvolgvlag\" zodat het direct in je takenlijst terugkomt.",
        "hint": "Selecteer het bericht en klik op \"Categorie: Belangrijk\" en \"Opvolgvlag\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Klantcontract gecategoriseerd als Belangrijk"
          },
          {
            "id": "c2",
            "label": "Opvolgvlag ingesteld op klantcontract"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "directie@klantbedrijf.nl",
              "subject": "Contractverlenging 2026",
              "body": "Graag deze week bevestigen.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "emailCategorized",
              "emailId": "m1",
              "category": "Belangrijk"
            },
            "c2": {
              "type": "emailFlagged",
              "emailId": "m1"
            }
          },
          "completionSummary": "Goed uitgevoerd (Berichten categoriseren en opvolgvlag instellen): daarmee herken je met kleurlabels direct welke berichten prioriteit of een projectstatus hebben."
        }
      },
      {
        "id": "n3-outlook-w1-m3",
        "title": "Opdracht 3: Automatische archiveringsregel voor stage-updates",
        "engine": "outlook",
        "briefing": "In het drukke afdelingspostvak raken BPV-berichten snel ondergesneeuwd tussen leveranciersmails. Maak op tabblad Regels een regel die berichten met \"stage\" automatisch verplaatst naar map \"Stage\".",
        "hint": "Tabblad Regels → voorwaarde \"stage\", doelmap \"Stage\" → Regel aanmaken & uitvoeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "Postvakregel \"stage\" → Stage actief"
          },
          {
            "id": "c2",
            "label": "Bestaande stagemail automatisch verplaatst naar map Stage"
          }
        ],
        "config": {
          "initialView": "rules",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "bpv-coördinator@rocva.nl",
              "returnPath": "bpv-coördinator@rocva.nl",
              "subject": "Stage-update en tussentijdse beoordeling Q2",
              "body": "Goedemorgen, in de bijlage vind je het rooster voor de stagebezoeken van deze maand.",
              "attachment": "Stageplanning_Q2.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "inkoop@havenkwartier.nl",
              "returnPath": "inkoop@havenkwartier.nl",
              "subject": "Bestelbevestiging kantoorartikelen #482",
              "body": "Uw bestelling van papier en toners wordt woensdagochtend bezorgd.",
              "isPhishing": false
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "receptie@havenkwartier.nl",
              "returnPath": "receptie@havenkwartier.nl",
              "subject": "Bezoekerslijst donderdag",
              "body": "Er staan morgen drie externe leveranciers aangemeld bij de hoofdingang.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "ruleCreated",
              "contains": "stage",
              "targetFolder": "Stage"
            },
            "c2": {
              "type": "emailInFolder",
              "emailId": "m1",
              "folder": "Stage"
            }
          },
          "completionSummary": "Goed uitgevoerd (Automatische archiveringsregel voor stage-updates): daarmee sorteert Outlook terugkerende meldingen automatisch en houd je je Postvak IN rustig."
        }
      }
    ]
  },
  {
    "id": "n3-outlook-w2",
    "level": 3,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 2,
    "isExam": false,
    "title": "Vergaderingen plannen met beschikbaarheid, ruimtes en herhaling",
    "subtitle": "Een tweewekelijks projectoverleg plannen met Planningassistent, vergaderruimte en Teams-koppeling zonder dubbele boekingen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 3.1",
      "MO-400 3.2"
    ],
    "digCompRefs": [
      "2.1 (Niveau B)",
      "2.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Plant een terugkerende hybride teamvergadering op een conflictvrij tijdslot met zowel een fysieke vergaderruimte als een Teams-link.",
      "Stelt agendamachtigingen AVG-bewust in op Alleen bezet/beschikbaar en plant vertrouwelijke klantgesprekken zonder dubbele boeking.",
      "Verstuurt tijdig een zakelijke bevestigingsmail met de vergaderagenda als PDF-bijlage aan het projectteam."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Drie collega’s staan voor een dubbel geboekte spreekkamer en één thuiswerker mist de online link; we bespreken wat er bij het uitnodigen is vergeten."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont het verschil tussen een persoonlijke afspraak en een vergaderverzoek (MO-400 3.2), de Planningassistent, ruimteboekingen en herhalingspatronen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator plannen studenten een tweewekelijks projectoverleg op een vrij slot voor alle vereiste collega’s, reserveren zaal Westpoort B en voegen de Teams-link toe."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken nette vergaderetiquette: op tijd reageren met Accepteren/Voorlopig/Weigeren en een korte agenda in de uitnodiging zetten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren op conflictmeldingen in de agenda en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-400 Vergaderingen & Herhaling",
        "tekst": "Vink op tabblad Agenda zowel een vergaderruimte, Teams-link als \"Wekelijks herhalen\" aan voor vaste teamoverleggen."
      },
      {
        "titel": "Terugkerende vergaderingen & ruimtes",
        "tekst": "Vink op tabblad Agenda zowel Herhaling als Teams-vergadering aan en kies een vrije vergaderruimte zodat hybride deelnemers direct een link krijgen."
      },
      {
        "titel": "Conflicten voorkomen",
        "tekst": "Controleer bestaande agendablokken vóór het opslaan en gebruik Ctrl+2 om in Outlook direct naar je Agenda-weergave te schakelen."
      }
    ],
    "docenttips": "Leg het verschil tussen “Vereist” en “Optioneel” uit met een echt voorbeeld: de projectleider moet aanwezig zijn, een meelezende stagiair kan optioneel aansluiten.",
    "bpvReflectie": [
      "Waarom is het boeken van een vergaderruimte via Outlook handiger dan losse afspraken op de gang?",
      "Wanneer kies je voor \"Alleen bezet/beschikbaar\" bij het delen van je agenda met collega’s?"
    ],
    "missions": [
      {
        "id": "n3-outlook-w2-m1",
        "title": "Opdracht 1: Terugkerende hybride teamvergadering plannen (MO-400)",
        "engine": "outlook",
        "briefing": "Tijdens je stage op het leerbedrijf vraagt de dagelijkse communicatie rond “Terugkerende hybride teamvergadering plannen” om een professionele en veilige afhandeling in Outlook. Plan op tabblad Agenda een wekelijks terugkerend \"Projectoverleg\" op een vrij tijdstip (niet 09:00), met fysieke ruimte (bijv. Vergaderruimte IJ) én Teams-link.",
        "hint": "Zet titel \"Projectoverleg\", tijd 13:30, kies vergaderruimte, vink zowel Teams-vergadering als Wekelijks herhalen aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Terugkerend Projectoverleg conflict-vrij (niet 09:00) ingepland"
          },
          {
            "id": "c2",
            "label": "Vergaderruimte én Microsoft Teams-link toegevoegd"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "projectleider@havenkwartier.nl",
              "returnPath": "projectleider@havenkwartier.nl",
              "subject": "Verzoek: vast wekelijks Projectoverleg inplannen",
              "body": "Kun je ons wekelijkse Projectoverleg inplannen op een vrij tijdslot (niet om 09:00), inclusief vergaderruimte en Teams-link voor thuiswerkers?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Weekstart administratie",
              "date": "2026-06-16",
              "time": "09:00",
              "room": "Lokaal B2.04",
              "teamsLink": false,
              "recurring": true,
              "attendees": "administratie@havenkwartier.nl"
            },
            {
              "id": "ev2",
              "title": "Klantintake Havenkwartier",
              "date": "2026-06-16",
              "time": "11:00",
              "room": "Spreekkamer A1",
              "teamsLink": true,
              "recurring": false,
              "attendees": "relaties@havenkwartier.nl"
            },
            {
              "id": "ev3",
              "title": "Factuurcontrole Q2",
              "date": "2026-06-16",
              "time": "15:00",
              "room": "Flexruimte C1",
              "teamsLink": false,
              "recurring": false,
              "attendees": "finance@havenkwartier.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "projectoverleg",
              "requireRecurring": true,
              "notTime": "09:00"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "projectoverleg",
              "requireRecurring": true,
              "notTime": "09:00",
              "requireRoom": true,
              "requireTeamsLink": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Terugkerende hybride teamvergadering plannen): zo staat het overleg conflictloos met de juiste tijd, locatie of Teams-link in de agenda."
        }
      },
      {
        "id": "n3-outlook-w2-m2",
        "title": "Opdracht 2: Agendamachtigingen AVG-bewust delen",
        "engine": "outlook",
        "briefing": "Collega’s hoeven alleen te zien wanneer je vrij bent, niet de vertrouwelijke onderwerpen van klantgesprekken. Stel op tabblad Agenda eerst het deelniveau in op \"Alleen bezet/beschikbaar\" en plan daarna een vertrouwelijk \"Klantgesprek\" op een vrij tijdstip.",
        "hint": "Kies bij Agendamachtigingen \"Alleen bezet/beschikbaar\" en plan daarna een afspraak met \"Klantgesprek\" in de titel.",
        "checklist": [
          {
            "id": "c1",
            "label": "Agendatoegang AVG-bewust ingesteld op Alleen bezet/beschikbaar"
          },
          {
            "id": "c2",
            "label": "Vertrouwelijk Klantgesprek op een vrij tijdstip ingepland"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "privacy@havenkwartier.nl",
              "returnPath": "privacy@havenkwartier.nl",
              "subject": "Richtlijn agendaprivacy bij vertrouwelijke gesprekken",
              "body": "Stel je agenda voor collega’s standaard in op Alleen bezet/beschikbaar zodat namen en onderwerpen van klantgesprekken afgeschermd blijven.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Afdelingsbriefing ochtend",
              "date": "2026-06-17",
              "time": "09:00",
              "room": "Zaal Westpoort A",
              "teamsLink": false,
              "recurring": false,
              "attendees": "team@havenkwartier.nl"
            },
            {
              "id": "ev2",
              "title": "Inwerkoverleg nieuwe stagiair",
              "date": "2026-06-17",
              "time": "11:00",
              "room": "Spreekkamer B2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "hr@havenkwartier.nl"
            },
            {
              "id": "ev3",
              "title": "Contractbeoordeling leverancier",
              "date": "2026-06-17",
              "time": "14:00",
              "room": "Vergaderruimte IJ",
              "teamsLink": true,
              "recurring": false,
              "attendees": "juridisch@havenkwartier.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sharedCalendar",
              "level": "busy"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "klantgesprek",
              "notTime": "09:00"
            }
          },
          "completionSummary": "Goed uitgevoerd (Agendamachtigingen AVG-bewust delen): daarmee zien collega’s wanneer je beschikbaar bent zonder dat privédetails openbaar worden."
        }
      },
      {
        "id": "n3-outlook-w2-m3",
        "title": "Opdracht 3: Bevestigingsmail met vergaderagenda versturen",
        "engine": "outlook",
        "briefing": "Voor de definitieve afronding op je stageplek vraagt de dagelijkse communicatie rond “Bevestigingsmail met vergaderagenda versturen” om een professionele en veilige afhandeling in Outlook. Verstuur via \"+ Nieuwe e-mail\" de vergaderagenda naar \"projectteam@westpoort.nl\" met onderwerp \"Agenda projectoverleg\" en bijlage \"Agenda_Projectoverleg.pdf\" zodat elke deelnemer zich kan voorbereiden.",
        "hint": "Vergeet de bijlage \"Agenda_Projectoverleg.pdf\" niet toe te voegen voordat je verzendt.",
        "checklist": [
          {
            "id": "c1",
            "label": "Vergaderagenda verzonden aan projectteam@ met \"Agenda\" in onderwerp"
          },
          {
            "id": "c2",
            "label": "PDF-bijlage in dezelfde e-mail meegestuurd"
          }
        ],
        "config": {
          "initialView": "compose",
          "defaultAttachment": "Agenda_Projectoverleg.pdf",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "projectleider@westpoort.nl",
              "returnPath": "projectleider@westpoort.nl",
              "subject": "Stuur agenda projectoverleg rond vóór 16:00",
              "body": "Hoi, wil je de definitieve PDF-agenda voor ons projectoverleg alvast mailen naar projectteam@westpoort.nl?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Projectoverleg Westpoort",
              "date": "2026-06-18",
              "time": "13:30",
              "room": "Vergaderruimte IJ",
              "teamsLink": true,
              "recurring": true,
              "attendees": "projectteam@westpoort.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "projectteam",
              "subjectIncludes": "agenda"
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "projectteam",
              "subjectIncludes": "agenda",
              "requireAttachment": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Bevestigingsmail met vergaderagenda versturen): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      }
    ]
  },
  {
    "id": "n3-outlook-w3",
    "level": 3,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 3,
    "isExam": false,
    "title": "Contactgroepen, opvolgvlaggen en taken beheren",
    "subtitle": "Een distributielijst voor het projectteam aanmaken en dringende klantmails omzetten in taken met deadline en opvolgvlag",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 4.1",
      "MO-400 4.2"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "2.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Maakt een afdelingscontactgroep aan zodat het projectteam in één keer bereikbaar is en legt direct de weekactie als taak vast.",
      "Zet inkomende klantverzoeken om in opvolgvlaggen en concrete opvolgtaken zodat geen enkele afspraak wegzakt.",
      "Configureert een volledige zakelijke handtekening en verstuurt een overzichtelijke statusupdate aan de leidinggevende."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een medewerker vergeet een nieuw teamlid steeds handmatig toe te voegen aan projectmails en laat een belangrijke klantvraag drie dagen ongelezen onderaan de inbox staan."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert Contactgroepen in Personen (MO-400 4.1) en laat zien hoe één klik op een opvolgvlag een mail automatisch als taak met deadline zichtbaar maakt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Outlook-simulator een contactgroep voor Project West, vlaggen urgente klantmails met realistische deadlines en handelen twee taken netjes af."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe opvolgvlaggen en het takenlijstje helpen om je hoofd leeg te houden op drukke BPV-dagen zonder afspraken te vergeten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun contactgroep en takenlijst op de checklist en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-400 Contactgroepen & Taken",
        "tekst": "Onder Personen maak je verzendlijsten via \"Contactgroep maken\" en koppel je opvolgtaken met \"Taak toevoegen\" aan je planning."
      },
      {
        "titel": "Opvolgvlaggen op e-mails",
        "tekst": "Zet in Postvak IN met de vlagknop (sneltoets Insert) een opvolgactie op belangrijke mails voordat je onder Personen taken aanmaakt."
      },
      {
        "titel": "Zakelijke handtekening borgen",
        "tekst": "Configureer een vaste zakelijke handtekening met functie en afdeling zodat statusupdates direct herkenbaar zijn voor managers en klanten."
      }
    ],
    "docenttips": "Laat studenten merken hoe snel je fouten voorkomt met een contactgroep: geen verkeerde naamgenoot meer uit de auto-aanvullijst kiezen.",
    "bpvReflectie": [
      "Hoe voorkomt een contactgroep dat je bij interne aankondigingen telkens één collega vergeet?",
      "Hoe gebruik je opvolgvlaggen en taken samen zodat geen enkel verzoek blijft liggen?"
    ],
    "missions": [
      {
        "id": "n3-outlook-w3-m1",
        "title": "Opdracht 1: Contactgroep aanmaken voor het afdelingsteam",
        "engine": "outlook",
        "briefing": "Op je stageafdeling moet het hele team snel met één groepsadres bereikbaar zijn zonder collega’s te vergeten. Open \"Personen\", maak eerst een nieuwe contactgroep aan voor het afdelingsteam (bijv. \"Afdeling Administratie\") en leg daarna direct een opvolgtaak aan voor de weekacties.",
        "hint": "Gebruik onder \"Personen\" zowel \"Contactgroep maken\" als \"Taak toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 1 afdelingscontactgroep aangemaakt"
          },
          {
            "id": "c2",
            "label": "Opvolgtaak voor de weekacties vastgelegd"
          }
        ],
        "config": {
          "initialView": "contacts",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "teamleider@havenkwartier.nl",
              "returnPath": "teamleider@havenkwartier.nl",
              "subject": "Nieuwe collega’s opnemen in afdelingscontactgroep",
              "body": "Wil je onder Personen een nieuwe contactgroep voor Afdeling Administratie aanmaken en direct de weekactie als taak vastleggen?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Weekoverleg Administratie",
              "date": "2026-06-18",
              "time": "10:00",
              "room": "Spreekkamer B1",
              "teamsLink": false,
              "recurring": true,
              "attendees": "administratie@havenkwartier.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "contactGroupCreated",
              "minCount": 1
            },
            "c2": {
              "type": "taskCreated",
              "minCount": 1
            }
          },
          "completionSummary": "Goed uitgevoerd (Contactgroep aanmaken voor het afdelingsteam): daarmee mail je vaste project- of afdelingsteams sneller en zonder collega’s per ongeluk te vergeten."
        }
      },
      {
        "id": "n3-outlook-w3-m2",
        "title": "Opdracht 2: Opvolgtaken aanmaken vanuit inkomende verzoeken",
        "engine": "outlook",
        "briefing": "In Postvak IN staat een dringend klantverzoek met twee actiepunten. Plaats eerst een opvolgvlag op dit bericht en maak daarna onder \"Personen\" minimaal 2 concrete opvolgtaken aan.",
        "hint": "Postvak → bericht → Opvolgvlag; daarna Personen → 2× Taak toevoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Opvolgvlag op het klantverzoek gezet"
          },
          {
            "id": "c2",
            "label": "Minimaal 2 concrete opvolgtaken toegevoegd"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "accountbeheer@klantwest.nl",
              "returnPath": "accountbeheer@klantwest.nl",
              "subject": "Spoedverzoek: aangepaste offerte en leverdatum bevestigen",
              "body": "Goedemiddag, wilt u vóór morgenmiddag (1) de gecorrigeerde offerte sturen en (2) de nieuwe leverdatum met het magazijn afstemmen?",
              "attachment": "Aanvraag_Aanpassing.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "magazijn@havenkwartier.nl",
              "returnPath": "magazijn@havenkwartier.nl",
              "subject": "Voorraadupdate week 25",
              "body": "Alle standaardartikelen voor Project West zijn weer op voorraad.",
              "isPhishing": false
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "receptie@havenkwartier.nl",
              "returnPath": "receptie@havenkwartier.nl",
              "subject": "Parkeerpas bezoeker vrijdag",
              "body": "De parkeerplaats voor de klantafspraak van vrijdag is gereserveerd.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Deadline terugkoppeling Klantwest",
              "date": "2026-06-19",
              "time": "14:00",
              "room": "Kantoor B2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "verkoop@havenkwartier.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "emailFlagged",
              "emailId": "m1"
            },
            "c2": {
              "type": "taskCreated",
              "minCount": 2
            }
          },
          "completionSummary": "Goed uitgevoerd (Opvolgtaken aanmaken vanuit inkomende verzoeken): zo vergeet je belangrijke vervolgacties niet en blijft je opvolglijst actueel."
        }
      },
      {
        "id": "n3-outlook-w3-m3",
        "title": "Opdracht 3: Zakelijke statusupdate met handtekening verzenden",
        "engine": "outlook",
        "briefing": "Voor de definitieve afronding op je stageplek vraagt de dagelijkse communicatie rond “Zakelijke statusupdate met handtekening verzenden” om een professionele en veilige afhandeling in Outlook. Stel een zakelijke handtekening (≥12 tekens) in en stuur een statusupdate met onderwerp \"Voortgang\" naar \"manager@westpoort.nl\" over de afgeronde teamacties.",
        "hint": "Tabblad \"+ Nieuwe e-mail\" → handtekening invullen & invoegen → verzenden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Zakelijke handtekening (≥12 tekens) geconfigureerd"
          },
          {
            "id": "c2",
            "label": "Statusupdate \"Voortgang\" met handtekening verzonden aan manager"
          }
        ],
        "config": {
          "initialView": "compose",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "manager@westpoort.nl",
              "returnPath": "manager@westpoort.nl",
              "subject": "Vraag om korte voortgangsupdate week 25",
              "body": "Kun je mij vóór 17:00 een korte statusupdate sturen met onderwerp \"Voortgang\" en je volledige zakelijke handtekening?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Weekafsluiting management",
              "date": "2026-06-19",
              "time": "16:00",
              "room": "Spreekkamer C1",
              "teamsLink": true,
              "recurring": true,
              "attendees": "manager@westpoort.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "signatureConfigured",
              "minLength": 12
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "manager",
              "subjectIncludes": "voortgang",
              "requireSignature": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Zakelijke statusupdate met handtekening verzenden): zo straalt elke uitgaande e-mail automatisch professionaliteit uit met vaste contactgegevens."
        }
      }
    ]
  },
  {
    "id": "n3-outlook-w4",
    "level": 3,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 4,
    "isExam": false,
    "title": "Zakelijke escalatiemail en verdachte bijlagen beoordelen",
    "subtitle": "Een professionele klachtenreactie schrijven, afzenderdomeinen en links inspecteren en verdachte macro-bijlagen veilig blokkeren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 2.1",
      "Zelfverzekerd Digitaal"
    ],
    "digCompRefs": [
      "1.2 (Niveau B)",
      "4.1 (Niveau B)",
      "2.6 (Niveau B)"
    ],
    "leerdoelen": [
      "Beoordeelt gevaarlijke macro- en uitvoerbare bijlagen via e-mailheaders, meldt phishing en escaleert het incident bij ICT-beveiliging.",
      "Schrijft een rustige, feitelijke zakelijke escalatiemail met professionele handtekening naar een leverancier bij leveringsproblemen.",
      "Plant bij een verstoorde levering direct een conflictvrij spoedoverleg met Microsoft Teams-link in voor teamleider en inkoop."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In de inbox staan tegelijk een boze klantmail over een te late levering en een ogenschijnlijk officiële “pakbon_spoed.pdf.exe”; studenten bepalen de veilige aanpak."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent bespreekt professioneel de-escalerend mailen (erkennen, feiten, concrete oplossing) en de risico’s van macro-documenten en dubbele extensies."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator formuleren studenten een professionele klachtenreactie en blokkeren en melden zij gevaarlijke bijlagen en vervalste reply-to-berichten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom je een boze mail nooit direct vanuit emotie verstuurt en hoe je bij twijfel over een bijlage telefonisch verifieert bij de echte afzender."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken hun foutenteller bij de bijlage- en tooncontroles en ronden Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Verdachte bijlagen & headers",
        "tekst": "Open nooit .exe-, .scr- of .zip-bijlagen uit onverwachte mails; gebruik \"Headers inspecteren\", escaleer bij ICT-beveiliging en klik op \"Phishing melden\"."
      },
      {
        "titel": "Feitelijke escalatiemail",
        "tekst": "Houd een klachten- of escalatiemail naar een leverancier rustig en feitelijk (ordernummer, concrete vraag) en sluit af met je zakelijke handtekening."
      },
      {
        "titel": "Spoedoverleg met Teams-link",
        "tekst": "Plan bij leveringsknelpunten op tabblad Agenda een vrij tijdslot met Microsoft Teams-link zodat hybride collega’s direct kunnen aansluiten."
      }
    ],
    "docenttips": "Wijs specifiek op het verschil tussen een veilige `.docx`/`.pdf` en een macro-enabled `.docm`/`.xlsm` van een onbekende afzender.",
    "bpvReflectie": [
      "Wat doe je als een collega per ongeluk toch op een verdachte link in een e-mail heeft geklikt?",
      "Waarom is een neutrale, feitelijke toon zo belangrijk bij een zakelijke escalatiemail?"
    ],
    "missions": [
      {
        "id": "n3-outlook-w4-m1",
        "title": "Opdracht 1: Verdachte bijlage inspecteren, escaleren en phishing melden",
        "engine": "outlook",
        "briefing": "In Postvak IN staat een dreigmail met een verdachte bijlage met dubbele extensie. Open de bijlage NIET, maar inspecteer de headers, klik op \"Melden bij ICT-beveiliging\" én meld het bericht als phishing.",
        "hint": "Selecteer de phishingmail → Headers inspecteren → Melden bij ICT-beveiliging → Phishing melden.",
        "checklist": [
          {
            "id": "c1",
            "label": "E-mailheaders van de verdachte e-mail geïnspecteerd"
          },
          {
            "id": "c2",
            "label": "Incident geëscaleerd bij ICT-beveiliging"
          },
          {
            "id": "c3",
            "label": "Verdachte e-mail gemeld als phishing"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "klantenservice@havenkwartier.nl",
              "returnPath": "klantenservice@havenkwartier.nl",
              "subject": "Klacht klant #704: zending drie dagen vertraagd",
              "body": "De klant meldt dat palletzending #704 nog niet is aangekomen. Graag vandaag uitzoeken met de vervoerder.",
              "attachment": "Klachtdossier_704.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "expeditie@pakketdienst-spoedcheck.invalid",
              "returnPath": "mailer@spoof-relay-99.invalid",
              "subject": "LAATSTE WAARSCHUWING: Pakbon #704 nu openen anders retour!",
              "body": "Open direct de bijgevoegde pakbon of bevestig uw inloggegevens op pakbon-bevestiging.invalid/download binnen 30 minuten.",
              "attachment": "Pakbon_Spoed.pdf.exe",
              "phishingLink": "pakbon-bevestiging.invalid/download",
              "isPhishing": true
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "logistiek@havenkwartier.nl",
              "returnPath": "logistiek@havenkwartier.nl",
              "subject": "Laadlijst donderdagochtend",
              "body": "Alle ritten voor donderdagochtend staan ingepland vanaf 07:30 uur.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "headersInspected",
              "emailId": "m2"
            },
            "c2": {
              "type": "incidentEscalated"
            },
            "c3": {
              "type": "phishingReported",
              "emailId": "m2"
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-beveiliging (Verdachte bijlage inspecteren, escaleren en phishing melden): zo verifieer je het echte afzenderdomein achter een vermomde weergavenaam voordat je actie onderneemt."
        }
      },
      {
        "id": "n3-outlook-w4-m2",
        "title": "Opdracht 2: Zakelijke escalatiemail schrijven naar leverancier",
        "engine": "outlook",
        "briefing": "Een zending is drie dagen te laat. Schrijf een nette, zakelijke escalatiemail aan \"service@leverancier.nl\" met \"Levering\" in het onderwerp (bijv. \"Escalatie levering\", ≥35 tekens tekst) en je handtekening.",
        "hint": "Zorg voor een feitelijke toon zonder emotie en vergeet je handtekening niet.",
        "checklist": [
          {
            "id": "c1",
            "label": "Feitelijke escalatiemail (≥35 tekens) verzonden aan leverancier"
          },
          {
            "id": "c2",
            "label": "Zakelijke handtekening meegestuurd in dezelfde escalatiemail"
          }
        ],
        "config": {
          "initialView": "compose",
          "signature": "Met vriendelijke groet, Afdeling Inkoop — Westpoort",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "magazijn@westpoort.nl",
              "returnPath": "magazijn@westpoort.nl",
              "subject": "Melding: order #4418 van leverancier 3 dagen te laat",
              "body": "Kun jij een nette, zakelijke escalatiemail sturen naar service@leverancier.nl met verzoek om een concrete nieuwe levertijd?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Inkoopoverleg leveranciers",
              "date": "2026-06-18",
              "time": "10:00",
              "room": "Spreekkamer A2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "inkoop@westpoort.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "leverancier",
              "subjectIncludes": "levering",
              "bodyMinLength": 35
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "leverancier",
              "subjectIncludes": "levering",
              "bodyMinLength": 35,
              "requireSignature": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Zakelijke escalatiemail schrijven naar leverancier): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      },
      {
        "id": "n3-outlook-w4-m3",
        "title": "Opdracht 3: Spoedoverleg met teamleider plannen over leveringsprobleem",
        "engine": "outlook",
        "briefing": "Naar aanleiding van de vertraagde levering wil de teamleider direct afstemmen met inkoop en magazijn. Plan op tabblad Agenda een \"Spoedoverleg levering\" in met Teams-link op een vrij tijdstip (niet 09:00).",
        "hint": "Agenda → titel \"Spoedoverleg levering\", vrij tijdslot, Teams-link aan → opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Spoedoverleg levering conflict-vrij (niet 09:00) ingepland"
          },
          {
            "id": "c2",
            "label": "Microsoft Teams-link toegevoegd aan het spoedoverleg"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "teamleider@westpoort.nl",
              "returnPath": "teamleider@westpoort.nl",
              "subject": "Plan vandaag een Spoedoverleg levering met Teams-link",
              "body": "Ik werk vanmiddag op locatie Noord; plan ons Spoedoverleg levering daarom met Teams-link op een vrij tijdslot (niet om 09:00).",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Dagstart logistiek",
              "date": "2026-06-18",
              "time": "09:00",
              "room": "Laadperron Kantoor",
              "teamsLink": false,
              "recurring": true,
              "attendees": "logistiek@westpoort.nl"
            },
            {
              "id": "ev2",
              "title": "Magazijninspectie veiligheid",
              "date": "2026-06-18",
              "time": "11:00",
              "room": "Hal B",
              "teamsLink": false,
              "recurring": false,
              "attendees": "bhv@westpoort.nl"
            },
            {
              "id": "ev3",
              "title": "Evaluatie transportpartner",
              "date": "2026-06-18",
              "time": "15:00",
              "room": "Vergaderruimte IJ",
              "teamsLink": true,
              "recurring": false,
              "attendees": "inkoop@westpoort.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "spoedoverleg",
              "notTime": "09:00"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "spoedoverleg",
              "notTime": "09:00",
              "requireTeamsLink": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Spoedoverleg met teamleider plannen over leveringsprobleem): zo staat het overleg conflictloos met de juiste tijd, locatie of Teams-link in de agenda."
        }
      }
    ]
  },
  {
    "id": "n3-outlook-w5",
    "level": 3,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Outlook Niveau 3 (MO-400): Volledig kantoorbeheer",
    "subtitle": "Een drukke werkdag beheersen: inboxregels instellen, terugkerende vergadering met ruimte boeken, taken plannen en phishing afvangen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 1.3",
      "MO-400 3.2",
      "MO-400 4.2"
    ],
    "digCompRefs": [
      "2.1 (Niveau B)",
      "4.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Automatiseert postvakordening met een werkende Outlook-regel en elimineert een verdachte phishingmail zonder deze te beantwoorden.",
      "Plant een terugkerend hybride afdelingsoverleg met vergaderruimte en richt direct een teamcontactgroep en opvolgtaak in.",
      "Verstuurt een extern kwartaalbericht AVG-veilig via BCC met gecontroleerde bijlage en zakelijke handtekening (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Outlook Niveau 3 (MO-400): jij neemt vandaag het volledige mail- en agendabeheer van een drukke afdeling over."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent zet de MO-400-beoordelingscriteria op een rij en benadrukt dat veilig afhandelen zonder agendaconflict of phishingfout bij ≥ 80% het PDF-certificaat oplevert."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de Outlook-simulator (regels, categorieën, terugkerende vergadering, contactgroep, taken en bijlagecheck)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken we welke Outlook-automatisering studenten direct de meeste tijdwinst oplevert tijdens hun vakopleiding en BPV."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-400 Praktijkproef",
        "tekst": "Combineer postvakregel, phishingmelding, terugkerende vergadering, contactgroep en AVG-veilige uitgaande mail."
      },
      {
        "titel": "Regels, phishing & agenda",
        "tekst": "Bouw eerst je postvakregel op tabblad Regels, meld phishing in Postvak IN en plan je terugkerende afdelingsoverleg met ruimte en Teams-link."
      },
      {
        "titel": "AVG-veilige BCC-mailing",
        "tekst": "Zet externe relaties altijd in BCC (nooit in Aan/CC), voeg de gevraagde bijlage toe en sluit af met je zakelijke handtekening."
      }
    ],
    "docenttips": "Laat studenten eerst de verdachte berichten melden en wegwerken voordat ze inboxregels testen — zo werken ze met een veilige, schone inbox.",
    "bpvReflectie": [
      "Welke Outlook-functie uit MO-400 heeft jouw eigen werkstroom het meest versneld?",
      "Hoe waarborg je zowel snelheid als veiligheid in een druk kantoorpostvak?"
    ],
    "missions": [
      {
        "id": "n3-outlook-w5-m1",
        "title": "Praktijkproef MO-400 (1): Inboxregel bouwen en phishing elimineren",
        "engine": "outlook",
        "briefing": "Voor de eindoplevering op je stageplek vraagt de dagelijkse communicatie rond “Praktijkproef MO-400 (1): Inboxregel bouwen en phishing elimineren” om een professionele en veilige afhandeling in Outlook. Stel een postvakregel in die \"stage\" automatisch naar map \"Stage\" verplaatst en rapporteer de phishingmail in Postvak IN.",
        "hint": "Regels → \"stage\" naar Stage; Postvak → verdachte bericht → Phishing melden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Postvakregel \"stage\" → Stage actief"
          },
          {
            "id": "c2",
            "label": "De phishingmail gemeld"
          }
        ],
        "config": {
          "initialView": "rules",
          "checks": {
            "c1": {
              "type": "ruleCreated",
              "contains": "stage",
              "targetFolder": "Stage"
            },
            "c2": {
              "type": "phishingReported",
              "emailId": "m2"
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "bpv-bureau@rocva.nl",
              "returnPath": "bpv-bureau@rocva.nl",
              "subject": "Bevestiging stagebezoek en beoordelingsformulier",
              "body": "Beste student, hierbij de planning voor het tussentijdse stagebezoek. Zorg dat alle stageberichten automatisch in je map Stage terechtkomen.",
              "attachment": "Stagebezoek_2026.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "factuur@kantoorbeheer-incasso.invalid",
              "returnPath": "mailer@spoofed-relay.invalid",
              "subject": "LAATSTE AANMANING: Openstaande factuur binnen 2 uur betalen",
              "body": "Voorkom deurwaarderskosten en betaal direct via incasso-portaal-check.invalid/factuur of open het uitvoerbare bestand in de bijlage.",
              "attachment": "Aanmaning_Spoed.scr",
              "phishingLink": "incasso-portaal-check.invalid/factuur",
              "isPhishing": true
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "facilitair@havenkwartier.nl",
              "returnPath": "facilitair@havenkwartier.nl",
              "subject": "Onderhoud vergaderruimtes vrijdagmiddag",
              "body": "Ter informatie: vrijdag tussen 15:00 en 17:00 uur worden de schermen in vleugel B geüpdatet.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "completionSummary": "Slim kantoorbeheer! Postvakregels besparen dagelijks sorteertijd terwijl snelle phishingmeldingen je organisatie beschermen."
        }
      },
      {
        "id": "n3-outlook-w5-m2",
        "title": "Praktijkproef MO-400 (2): Terugkerend overleg + contactgroep & taak",
        "engine": "outlook",
        "briefing": "Voor de eindoplevering op je stageplek vraagt de dagelijkse communicatie rond “Praktijkproef MO-400 (2): Terugkerend overleg + contactgroep & taak” om een professionele en veilige afhandeling in Outlook. Plan een wekelijks terugkerend \"Afdelingsoverleg\" met ruimte en Teams-link in de Agenda en maak onder Personen een contactgroep én een opvolgtaak aan.",
        "hint": "Agenda (terugkerend + ruimte + Teams) en Personen (Contactgroep maken + Taak toevoegen).",
        "checklist": [
          {
            "id": "c1",
            "label": "Terugkerend Afdelingsoverleg met ruimte en Teams-link gepland"
          },
          {
            "id": "c2",
            "label": "Contactgroep voor het afdelingsteam aangemaakt"
          },
          {
            "id": "c3",
            "label": "Opvolgtaak voor het team geregistreerd"
          }
        ],
        "config": {
          "initialView": "calendar",
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "afdelingsoverleg",
              "requireRoom": true,
              "requireTeamsLink": true,
              "requireRecurring": true
            },
            "c2": {
              "type": "contactGroupCreated",
              "minCount": 1
            },
            "c3": {
              "type": "taskCreated",
              "minCount": 1
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "manager@havenkwartier.nl",
              "returnPath": "manager@havenkwartier.nl",
              "subject": "Wekelijks Afdelingsoverleg + contactgroep Kantoorbeheer",
              "body": "Wil je het wekelijkse Afdelingsoverleg met ruimte en Teams-link in de agenda zetten en direct een contactgroep aanmaken voor het team?",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Leveranciersbezoek faciliteiten",
              "date": "2026-06-19",
              "time": "09:00",
              "room": "Zaal C2.01",
              "teamsLink": false,
              "recurring": false,
              "attendees": "inkoop@havenkwartier.nl"
            },
            {
              "id": "ev2",
              "title": "Werkplekcontrole BHV",
              "date": "2026-06-19",
              "time": "11:00",
              "room": "Vleugel B",
              "teamsLink": false,
              "recurring": false,
              "attendees": "bhv@havenkwartier.nl"
            },
            {
              "id": "ev3",
              "title": "Kwartaalgesprek klantservice",
              "date": "2026-06-19",
              "time": "14:00",
              "room": "Spreekkamer A1",
              "teamsLink": true,
              "recurring": false,
              "attendees": "service@havenkwartier.nl"
            }
          ],
          "completionSummary": "Goed georganiseerd! Terugkerende afdelingsoverleggen en contactgroepen stroomlijnen de samenwerking binnen je hele team."
        }
      },
      {
        "id": "n3-outlook-w5-m3",
        "title": "Praktijkproef MO-400 (3): AVG-veilige BCC-mail met bijlage en handtekening",
        "engine": "outlook",
        "briefing": "De afdeling communicatie vraagt je het kwartaaloverzicht naar 35 externe relaties te mailen. Verstuur een externe mailing met onderwerp \"Kwartaalbericht\" via BCC, inclusief bijlage \"Kwartaalbericht_Q2_2026.pdf\" en zakelijke handtekening.",
        "hint": "Gebruik \"+ Nieuwe e-mail\", vul BCC in, voeg bijlage \"Kwartaalbericht_Q2_2026.pdf\" en handtekening toe en verzend.",
        "checklist": [
          {
            "id": "c1",
            "label": "Kwartaalbericht AVG-veilig via BCC verzonden"
          },
          {
            "id": "c2",
            "label": "Bijlage én zakelijke handtekening meegestuurd in dezelfde e-mail"
          }
        ],
        "config": {
          "initialView": "compose",
          "enforceBccForExternal": true,
          "defaultAttachment": "Kwartaalbericht_Q2_2026.pdf",
          "signature": "Met vriendelijke groet, Kantoorbeheer Westpoort",
          "checks": {
            "c1": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "kwartaal"
            },
            "c2": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "kwartaal",
              "requireAttachment": true,
              "requireSignature": true
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "communicatie@havenkwartier.nl",
              "returnPath": "communicatie@havenkwartier.nl",
              "subject": "Verzending Kwartaalbericht naar 35 externe relaties",
              "body": "Het Kwartaalbericht mag vandaag uit. Stuur de mailing via BCC met de bijlage en je zakelijke handtekening zodat geen enkel extern adres lekt.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "completionSummary": "AVG-veilig verzonden! Met BCC, bijlage en zakelijke handtekening verstuur je externe kwartaalberichten zonder privacyrisico."
        }
      }
    ]
  }
];

  const ns = (global.O365 = global.O365 || {});
  if (typeof ns.registerLessons === 'function') {
    ns.registerLessons(LESSONS);
  } else {
    ns.LESSONS = ns.LESSONS || {};
    for (let i = 0; i < LESSONS.length; i += 1) {
      ns.LESSONS[LESSONS[i].id] = LESSONS[i];
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LESSONS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
