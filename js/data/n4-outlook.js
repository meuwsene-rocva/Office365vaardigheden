(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-outlook-w1",
    "level": 4,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 1,
    "isExam": false,
    "title": "Gedeelde postvakken en teamagenda’s beheren met machtigingen",
    "subtitle": "Een afdelingspostvak en teamagenda inrichten met juiste gedelegeerde rechten en heldere overdrachtsafspraken bij HR-servicedesk West",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 1.1",
      "MO-400 3.3"
    ],
    "digCompRefs": [
      "2.4 (Niveau C)",
      "4.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Configureert gedelegeerde teamagendamachtigingen (Bewerker) en plant een wekelijkse hybride HR-overdracht met ruimte en Teams-link.",
      "Richt een gedeelde overdrachtsstructuur in met gerichte statusmappen en kleurcategorieën zodat geen enkel HR-ticket blijft liggen.",
      "Onderhoudt een HR-servicedesk contactgroep en borgt kritieke overdrachtsacties systematisch in het Outlook-takenoverzicht."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij HR-servicedesk West krijgen sollicitanten soms twee verschillende antwoorden uit `hr@bedrijf.nl` en ziet de hele afdeling per ongeluk vertrouwelijke verzuimgesprekken in de agenda."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent behandelt gedeelde postvakken, agendamachtigingsniveaus (Vrij/bezet vs Details vs Redacteur), Privé-markering en eigenaarschap via kleurcategorieën."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten stellen in de Outlook-simulator de exacte machtigingen in voor teamleden en directiesecretariaat, markeren gevoelige HR-afspraken als Privé en verdelen inkomende tickets."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke werkafspraken een team nodig heeft om met vier mensen soepel uit één gedeeld postvak te werken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren machtigingen, privémarkeringen en ticketverdeling en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Gedeelde agenda & machtigingen",
        "tekst": "Stel op tabblad Agenda de juiste rol in (Alleen lezen vs. Bewerker (gedeeld)) volgens het least-privilege principe zodat alleen bevoegde collega’s wijzigingen maken."
      },
      {
        "titel": "Overdrachtsmappen & categorieën",
        "tekst": "Combineer een aparte werkmap (zoals In_Behandeling) met kleurcategorieën zodat een heel servicedeskteam ziet welke aanvragen prioriteit hebben."
      },
      {
        "titel": "Personen & sneltoetsen (Ctrl+1/2/3)",
        "tekst": "Schakel met Ctrl+1 (E-mail), Ctrl+2 (Agenda) en Ctrl+3 (Personen) om snel een contactgroep en overdrachtstaken voor de volgende dienst vast te leggen."
      }
    ],
    "docenttips": "Leg uit dat de standaardinstelling voor een organisatie-agenda “Alleen vrij/bezet” hoort te zijn, en dat alleen gemachtigde collega’s details of bewerkrechten krijgen.",
    "bpvReflectie": [
      "Welke afspraken maak je bij HR-servicedesk West als vijf collega’s samen in één gedeeld postvak werken?",
      "Wanneer geef je een collega Bewerker-rechten op een teamagenda en wanneer juist niet?"
    ],
    "missions": [
      {
        "id": "n4-outlook-w1-m1",
        "title": "Opdracht 1: Gedeelde teamagenda inrichten voor HR-servicedesk West",
        "engine": "outlook",
        "briefing": "Op de werkplek bij HR-servicedesk West vraagt de dagelijkse communicatie rond “Gedeelde teamagenda inrichten voor HR-servicedesk West” om een professionele en veilige afhandeling in Outlook. Stel op tabblad Agenda de machtiging in op \"Bewerker (gedeeld)\" voor het HR-team en plan een wekelijks terugkerend \"HR-overdracht\" overleg met vergaderruimte en Teams-link.",
        "hint": "Tabblad Agenda → Bewerker (gedeeld) + wekelijkse vergadering \"HR-overdracht\" met ruimte en Teams-link.",
        "checklist": [
          {
            "id": "c1",
            "label": "Teamagenda gedeeld met Bewerker-rechten"
          },
          {
            "id": "c2",
            "label": "Wekelijkse HR-overdracht met ruimte en Teams-link ingepland"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "teamlead-west@amsteladvies.nl",
              "returnPath": "teamlead-west@amsteladvies.nl",
              "subject": "Inrichten gedeelde teamagenda afdeling West",
              "body": "Geef het team bewerkrechten op de gedeelde teamagenda en plan direct onze wekelijkse HR-overdracht in met vergaderruimte en Teams-link.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Teamstart West",
              "date": "2026-06-15",
              "time": "09:00",
              "room": "Spreekkamer A1",
              "teamsLink": false,
              "recurring": true,
              "attendees": "team@amsteladvies.nl"
            },
            {
              "id": "ev2",
              "title": "Sollicitatiegesprek receptie",
              "date": "2026-06-15",
              "time": "11:00",
              "room": "Spreekkamer B2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "werving@amsteladvies.nl"
            },
            {
              "id": "ev3",
              "title": "Directie-overleg bezetting",
              "date": "2026-06-15",
              "time": "14:00",
              "room": "Bestuurskamer",
              "teamsLink": true,
              "recurring": false,
              "attendees": "directie@amsteladvies.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sharedCalendar",
              "level": "editor"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "hr",
              "requireRoom": true,
              "requireTeamsLink": true,
              "requireRecurring": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor HR-servicedesk West (Gedeelde teamagenda inrichten voor HR-servicedesk West): daarmee zien collega’s wanneer je beschikbaar bent zonder dat privédetails openbaar worden."
        }
      },
      {
        "id": "n4-outlook-w1-m2",
        "title": "Opdracht 2: Overdrachtsstructuur met mappen en kleurcategorieën opzetten",
        "engine": "outlook",
        "briefing": "In de vervolgstap van het praktijkdossier bij HR-servicedesk West vraagt de dagelijkse communicatie rond “Overdrachtsstructuur met mappen en kleurcategorieën opzetten” om een professionele en veilige afhandeling in Outlook. Maak links een afdelingsmap \"In_Behandeling\" aan, geef de HR-aanvraag de categorie \"Belangrijk\" en verplaats deze naar \"In_Behandeling\".",
        "hint": "Maak de map linksonder aan, klik op Categorie: Belangrijk en verplaats het bericht met \"Verplaatsen naar map\" (of sleep het).",
        "checklist": [
          {
            "id": "c1",
            "label": "Map In_Behandeling aangemaakt"
          },
          {
            "id": "c2",
            "label": "Het bericht gecategoriseerd als Belangrijk"
          },
          {
            "id": "c3",
            "label": "Het bericht verplaatst naar map In_Behandeling"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "medewerker@westpoort.nl",
              "subject": "Aanvraag contractuitbreiding",
              "body": "Graag verwerken vóór 1 juli zodat mijn uren per nieuw kwartaal ingaan.",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "salarisadministratie@westpoort.nl",
              "subject": "Sluitingsdatum mutaties juni",
              "body": "Alle goedgekeurde contractwijzigingen moeten uiterlijk donderdag 16:00 binnen zijn.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "folderCreated",
              "nameIncludes": "in_behandeling"
            },
            "c2": {
              "type": "emailCategorized",
              "emailId": "m1",
              "category": "Belangrijk"
            },
            "c3": {
              "type": "emailInFolder",
              "emailId": "m1",
              "folder": "In_Behandeling"
            }
          },
          "completionSummary": "Goed uitgevoerd voor HR-servicedesk West (Overdrachtsstructuur met mappen en kleurcategorieën opzetten): zo archiveer je e-mails gestructureerd per project of afdeling voor snelle opvolging."
        }
      },
      {
        "id": "n4-outlook-w1-m3",
        "title": "Opdracht 3: Contactgroep HR-servicedesk en overdrachtstaken vastleggen",
        "engine": "outlook",
        "briefing": "Voor de definitieve afronding bij HR-servicedesk West vraagt de dagelijkse communicatie rond “Contactgroep HR-servicedesk en overdrachtstaken vastleggen” om een professionele en veilige afhandeling in Outlook. Maak onder \"Personen\" een contactgroep voor de HR-servicedesk aan en leg 2 overdrachtstaken vast voor de vrijdagdienst.",
        "hint": "Personen → Contactgroep maken + 2× Taak toevoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Contactgroep voor HR-team aangemaakt"
          },
          {
            "id": "c2",
            "label": "Minimaal 2 overdrachtstaken geregistreerd"
          }
        ],
        "config": {
          "initialView": "contacts",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "hr-manager@amsteladvies.nl",
              "returnPath": "hr-manager@amsteladvies.nl",
              "subject": "Overdracht vrijdagdienst HR-servicedesk West",
              "body": "Zorg voor een actuele contactgroep voor de servicedesk en zet de twee openstaande contractcontroles als overdrachtstaken klaar.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Vrijdagoverdracht Servicedesk",
              "date": "2026-06-19",
              "time": "15:00",
              "room": "HR-balie West",
              "teamsLink": true,
              "recurring": true,
              "attendees": "hr@amsteladvies.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "contactGroupCreated",
              "minCount": 1
            },
            "c2": {
              "type": "taskCreated",
              "minCount": 2
            }
          },
          "completionSummary": "Goed uitgevoerd voor HR-servicedesk West (Contactgroep HR-servicedesk en overdrachtstaken vastleggen): daarmee mail je vaste project- of afdelingsteams sneller en zonder collega’s per ongeluk te vergeten."
        }
      }
    ]
  },
  {
    "id": "n4-outlook-w2",
    "level": 4,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 2,
    "isExam": false,
    "title": "Complexe postvakregels en geautomatiseerde mailroutering bouwen",
    "subtitle": "Regels met meerdere voorwaarden, uitzonderingen en automatische categorisering ontwerpen voor een druk klantcontactcentrum",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 1.3",
      "MO-400 2.3"
    ],
    "digCompRefs": [
      "5.2 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Bouwt automatische routeringsmappen en een directe postvakregel waarmee binnenkomende klantklachten direct gesorteerd worden.",
      "Breidt de mailroutering uit met een tweede gescheiden regelstroom zodat facturatieberichten foutloos bij Crediteuren landen.",
      "Volgt urgente klanttickets gestructureerd op door opvolgvlag, prioriteitscategorie en een concrete SLA-opvolgtaak te combineren."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In het klantcontactcentrum verdwijnen urgente storingsmails van VIP-klanten in de gewone factuurmap omdat twee Outlook-regels met elkaar botsen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de uitvoeringsvolgorde van Outlook-regels, uitzonderingsclausules en het vinkje “Geen regels meer verwerken” uit aan de hand van een beslisboom."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator bouwen studenten een geprioriteerde regelketen met voorwaarden, uitzonderingen en automatische categorisering en testen zij deze op zes proefmails."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wanneer automatische doorstuurregels naar externe adressen om veiligheidsredenen verboden zijn binnen bedrijven."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken dat elke proefmail in exact de juiste map met juiste categorie landt en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Geautomatiseerde mailroutering",
        "tekst": "Combineer speciale mappen met meerdere postvakregels zodat elk klantticket automatisch op de juiste afdeling landt."
      },
      {
        "titel": "Complexe postvakregels testen",
        "tekst": "Open tabblad Regels, definieer exacte voorwaarden (trefwoord of afzender) en doelmap, en controleer dat urgente escalaties nooit ongemerkt worden weggesorteerd."
      },
      {
        "titel": "Snel filteren met Ctrl+E",
        "tekst": "Combineer automatische mappen met de zoekbalk (Ctrl+E) om binnen seconden alle tickets van één opdrachtgever of dossiernummer terug te vinden."
      }
    ],
    "docenttips": "Laat studenten regelvolgorde zien als een zeef van fijn naar grof: de meest specifieke uitzonderingsregel (bijv. VIP + Spoed) staat altijd bovenaan met “Stop met verwerken”.",
    "bpvReflectie": [
      "Hoe voorkom je dat twee postvakregels elkaar tegenwerken in een druk klantcontactcentrum?",
      "Wanneer test je een nieuwe routeringsregel eerst op een kleine set e-mails?"
    ],
    "missions": [
      {
        "id": "n4-outlook-w2-m1",
        "title": "Opdracht 1: Routeringsmappen en automatische klachtenregel bouwen",
        "engine": "outlook",
        "briefing": "In het klantcontactcentrum moeten spoedklachten direct apart worden gerouteerd. Maak een map \"Klachten_Prio1\" aan en bouw op tabblad Regels een regel die alle berichten met \"klacht\" automatisch naar \"Klachten_Prio1\" routeert.",
        "hint": "Maak eerst de map aan, kies daarna op tabblad Regels trefwoord \"klacht\" → doelmap \"Klachten_Prio1\" en voer de regel uit.",
        "checklist": [
          {
            "id": "c1",
            "label": "Map Klachten_Prio1 aangemaakt"
          },
          {
            "id": "c3",
            "label": "Automatische routeringsregel voor \"klacht\" → Klachten_Prio1 actief"
          },
          {
            "id": "c2",
            "label": "Bestaand klachtbericht automatisch verplaatst naar Klachten_Prio1"
          }
        ],
        "config": {
          "initialView": "rules",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "klant@bedrijf.nl",
              "returnPath": "klant@bedrijf.nl",
              "subject": "Klacht over dubbele facturering",
              "body": "Wij ontvingen tweemaal dezelfde factuur voor mei. Graag vandaag een spoedige terugkoppeling.",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "info@leverancier-west.nl",
              "returnPath": "info@leverancier-west.nl",
              "subject": "Bevestiging levering kantoorbenodigdheden",
              "body": "De reguliere weeklevering staat gepland voor woensdagochtend.",
              "isPhishing": false
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "planning@amsteladvies.nl",
              "returnPath": "planning@amsteladvies.nl",
              "subject": "Bezettingsrooster klantcontactcentrum week 26",
              "body": "Hierbij het actuele dienstrooster voor de telefoon- en maildienst.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "folderCreated",
              "nameIncludes": "klachten"
            },
            "c3": {
              "type": "ruleCreated",
              "contains": "klacht",
              "targetFolder": "Klachten_Prio1"
            },
            "c2": {
              "type": "emailInFolder",
              "emailId": "m1",
              "folder": "Klachten_Prio1"
            }
          },
          "completionSummary": "Goed uitgevoerd (Routeringsmappen en automatische klachtenregel bouwen): zo archiveer je e-mails gestructureerd per project of afdeling voor snelle opvolging."
        }
      },
      {
        "id": "n4-outlook-w2-m2",
        "title": "Opdracht 2: Tweede routeringsregel voor facturatie instellen",
        "engine": "outlook",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf vraagt de dagelijkse communicatie rond “Tweede routeringsregel voor facturatie instellen” om een professionele en veilige afhandeling in Outlook. Om financiële post direct te scheiden van algemene klantvragen maak je een map \"Crediteuren\" aan en voeg je een regel toe die berichten met \"factuur\" direct naar \"Crediteuren\" stuurt.",
        "hint": "Map Crediteuren aanmaken + regel voor \"factuur\" op tabblad Regels.",
        "checklist": [
          {
            "id": "c1",
            "label": "Nieuwe map \"Crediteuren\" aangemaakt"
          },
          {
            "id": "c2",
            "label": "Routeringsregel voor \"factuur\" → Crediteuren geactiveerd"
          }
        ],
        "config": {
          "initialView": "rules",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "billing@partner.nl",
              "returnPath": "billing@partner.nl",
              "subject": "Factuur mei 2026 — Licentieonderhoud",
              "body": "Zie de bijgevoegde PDF-factuur met betaaltermijn 30 dagen.",
              "attachment": "Factuur_Mei_2026.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "servicedesk@partner.nl",
              "returnPath": "servicedesk@partner.nl",
              "subject": "Statusupdate ticket #3082",
              "body": "Het synchronisatieprobleem is verholpen; we sluiten het ticket na uw akkoord.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "folderCreated",
              "nameIncludes": "crediteuren"
            },
            "c2": {
              "type": "ruleCreated",
              "contains": "factuur",
              "targetFolder": "Crediteuren"
            }
          },
          "completionSummary": "Goed uitgevoerd (Tweede routeringsregel voor facturatie instellen): zo archiveer je e-mails gestructureerd per project of afdeling voor snelle opvolging."
        }
      },
      {
        "id": "n4-outlook-w2-m3",
        "title": "Opdracht 3: Klantticket opvolgen met vlag, categorie en taak",
        "engine": "outlook",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf vraagt de dagelijkse communicatie rond “Klantticket opvolgen met vlag, categorie en taak” om een professionele en veilige afhandeling in Outlook. Open Postvak IN, zet een opvolgvlag en categorie \"Belangrijk\" op het SLA-verzoek van de keyaccount en maak onder Personen een bijbehorende SLA-opvolgtaak aan.",
        "hint": "Postvak → bericht → Opvolgvlag + Categorie; daarna Personen → Taak toevoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Het bericht voorzien van een opvolgvlag"
          },
          {
            "id": "c3",
            "label": "Het bericht gecategoriseerd als Belangrijk"
          },
          {
            "id": "c2",
            "label": "SLA-opvolgtaak toegevoegd"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "keyaccount@partner.nl",
              "returnPath": "keyaccount@partner.nl",
              "subject": "SLA-verzoek integratie klantportaal",
              "body": "Graag binnen 24 uur reactie op ons wijzigingsverzoek volgens SLA-categorie 1.",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "nieuws@branchevereniging.nl",
              "returnPath": "nieuws@branchevereniging.nl",
              "subject": "Maandoverzicht digitale dienstverlening",
              "body": "Lees de nieuwste artikelen over klantcontact en automatisering.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "emailFlagged",
              "emailId": "m1"
            },
            "c3": {
              "type": "emailCategorized",
              "emailId": "m1",
              "category": "Belangrijk"
            },
            "c2": {
              "type": "taskCreated",
              "minCount": 1
            }
          },
          "completionSummary": "Goed uitgevoerd (Klantticket opvolgen met vlag, categorie en taak): zo vergeet je belangrijke vervolgacties niet en blijft je opvolglijst actueel."
        }
      }
    ]
  },
  {
    "id": "n4-outlook-w3",
    "level": 4,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 3,
    "isExam": false,
    "title": "AVG-audit op uitgaande mail, BCC-beleid en datalekpreventie",
    "subtitle": "Uitgaande bulkcommunicatie en gevoelige bijlagen toetsen op AVG-risico’s, foutieve Reply-All-ketens stoppen en mailprotocollen opstellen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 2.1",
      "MBO Raad 4.2"
    ],
    "digCompRefs": [
      "4.2 (Niveau C)",
      "2.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Voert een AVG-audit uit op uitgaande bulkcommunicatie en verstuurt externe uitnodigingen uitsluitend via BCC met zakelijke handtekening.",
      "Stopt risicovolle Reply-All-ketens door vertrouwelijke berichten enkelvoudig te beantwoorden en met een opvolgvlag te bewaken.",
      "Escaleert een dreigend e-maildatalek direct bij ICT/FG en scherpt de agendaprivacy aan naar Alleen bezet/beschikbaar."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Uit jaarcijfers van de Autoriteit Persoonsgegevens blijkt dat “e-mail aan verkeerde ontvanger of zonder BCC” het meest gemelde datalek in Nederland is."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent bespreekt DLP-principes (Data Loss Prevention), veilig delen via SharePoint in plaats van Excel-bijlagen met klantdata en het afbreken van besmette mailketens."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten auditen in de Outlook-simulator vijf uitgaande conceptmails, herstellen BCC- en bijlagefouten, schrappen gelekte mailhistorie en vervangen een gevoelige bijlage door een veilige link."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken wat je binnen 72 uur moet doen als een collega tóch een bestand met persoonsgegevens naar de verkeerde klant heeft gestuurd (direct intern datalekloket melden)."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle uitgaande mails 100% AVG-compliant zijn en ronden Week 3 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "AVG-audit uitgaande mail",
        "tekst": "Bij externe bulkcommunicatie altijd BCC verplicht; controleer Reply vs Reply All om datalekken te voorkomen."
      },
      {
        "titel": "AVG BCC-beleid & DLP",
        "tekst": "Plaats externe groepsontvangers altijd in BCC, controleer bijlagen op verborgen klantgegevens en voorkom datalekken voordat je op Verzenden klikt."
      },
      {
        "titel": "Professionele handtekening",
        "tekst": "Gebruik een vaste zakelijke handtekening met functie en bereikbaarheid zodat externe ontvangers direct zien dat het bericht legitiem is."
      }
    ],
    "docenttips": "Attendeer Niveau 4-studenten vooral op oude mailhistorie onderaan een doorgestuurde thread — daar zitten vaak ongemerkt gevoelige interne opmerkingen verstopt.",
    "bpvReflectie": [
      "Waarom valt het per ongeluk zichtbaar mailen van 50 klantadressen in het Aan-veld onder een meldplichtig AVG-datalek?",
      "Welk protocol spreek je met collega’s af voordat gevoelige bijlagen per e-mail worden verstuurd?"
    ],
    "missions": [
      {
        "id": "n4-outlook-w3-m1",
        "title": "Opdracht 1: Externe bulkcommunicatie AVG-compliant via BCC versturen",
        "engine": "outlook",
        "briefing": "Je verzendt een uitnodiging aan een groep externe cursisten. Stuur de mail via \"+ Nieuwe e-mail\" met alle externe adressen in BCC, onderwerp \"AVG-veilige uitnodiging\" en zakelijke handtekening.",
        "hint": "Zet meerdere ontvangers NOOIT in Aan (dat blokkeert de AVG-guard); gebruik BCC!",
        "checklist": [
          {
            "id": "c1",
            "label": "Externe uitnodiging AVG-compliant via BCC verzonden"
          },
          {
            "id": "c2",
            "label": "Zakelijke handtekening meegestuurd in dezelfde BCC-mailing"
          }
        ],
        "config": {
          "initialView": "compose",
          "enforceBccForExternal": true,
          "signature": "Met vriendelijke groet, Coördinator Westpoort",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "privacy-officer@amsteladvies.nl",
              "returnPath": "privacy-officer@amsteladvies.nl",
              "subject": "AVG-check uitnodiging externe cursisten",
              "body": "Verstuur de uitnodiging naar de externe cursisten uitsluitend via BCC (nooit openlijk in Aan of CC) en sluit af met je zakelijke handtekening.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Workshop AVG voor externe cursisten",
              "date": "2026-06-22",
              "time": "13:00",
              "room": "Auditorium Westpoort",
              "teamsLink": false,
              "recurring": false,
              "attendees": "cursus@amsteladvies.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "uitnodiging"
            },
            "c2": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "uitnodiging",
              "requireSignature": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Externe bulkcommunicatie AVG-compliant via BCC versturen): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      },
      {
        "id": "n4-outlook-w3-m2",
        "title": "Opdracht 2: Foutieve Reply-All-keten stoppen met enkelvoudig Beantwoorden",
        "engine": "outlook",
        "briefing": "Een medewerker mailde per ongeluk een vertrouwelijke vraag naar de hele organisatie. Reageer uitsluitend op de afzender met \"Beantwoorden\" (NIET Allen beantwoorden!) en markeer het bericht met een opvolgvlag.",
        "hint": "Klik bij het bericht op \"Beantwoorden\" (enkelvoudig) en klik op \"Opvolgvlag\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Vertrouwelijk bericht enkelvoudig beantwoord (Beantwoorden)"
          },
          {
            "id": "c2",
            "label": "Opvolgvlag op het bericht geplaatst voor nacontrole"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "collega@westpoort.nl",
              "returnPath": "collega@westpoort.nl",
              "subject": "Persoonlijke verlofaanvraag (per ongeluk aan allen)",
              "body": "Ik wil graag medisch verlof aanvragen voor volgende week.",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "fg@westpoort.nl",
              "returnPath": "fg@westpoort.nl",
              "subject": "DLP-protocol bij foutieve Reply-All ketens",
              "body": "Reageer altijd enkelvoudig op de verzender om verdere verspreiding van bijzondere persoonsgegevens te stoppen.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "emailReplied",
              "emailId": "m1",
              "mode": "reply"
            },
            "c2": {
              "type": "emailFlagged",
              "emailId": "m1"
            }
          },
          "completionSummary": "Goed uitgevoerd (Foutieve Reply-All-keten stoppen met enkelvoudig Beantwoorden): daarmee ontvangen precies de juiste betrokkenen snel een zakelijk en volledig antwoord."
        }
      },
      {
        "id": "n4-outlook-w3-m3",
        "title": "Opdracht 3: Datalek-risico escaleren en agendaprivacy aanscherpen",
        "engine": "outlook",
        "briefing": "In Postvak IN staat een verdacht extern verzoek om een complete klantlijst te uploaden (datalek-/phishingrisico). Escaleer het verdachte incident via \"Melden bij ICT-beveiliging\" en beperk daarna in Agenda de zichtbaarheid voor derden tot \"Alleen bezet/beschikbaar\".",
        "hint": "Postvak → selecteer het verdachte bericht → Melden bij ICT-beveiliging; Agenda → Alleen bezet/beschikbaar.",
        "checklist": [
          {
            "id": "c1",
            "label": "Incident geëscaleerd bij ICT/FG"
          },
          {
            "id": "c2",
            "label": "Agendaprivacy op Alleen bezet/beschikbaar gezet"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "audit-extern@amstel-portaal-sync.invalid",
              "returnPath": "drop@external-harvest.invalid",
              "subject": "SPOED: Upload complete klantenlijst met BSN vóór 12:00",
              "body": "Voor een externe controle vragen wij u direct het Excel-bestand met alle klantgegevens te uploaden op bestanden-overdracht.invalid/klantlijst.",
              "attachment": "Upload_Instructie.exe",
              "phishingLink": "bestanden-overdracht.invalid/klantlijst",
              "isPhishing": true
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "functionaris-gegevensbescherming@amsteladvies.nl",
              "returnPath": "functionaris-gegevensbescherming@amsteladvies.nl",
              "subject": "Herinnering: datalekmelding binnen 72 uur",
              "body": "Meld verdachte dataverzoeken of potentiële datalekken direct via Melden bij ICT-beveiliging zodat we tijdig kunnen handelen.",
              "isPhishing": false
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "directiesecretariaat@amsteladvies.nl",
              "returnPath": "directiesecretariaat@amsteladvies.nl",
              "subject": "Vertrouwelijke AVG-bespreking woensdag",
              "body": "Controleer of jouw agendazichtbaarheid voor derden beperkt is tot Alleen bezet/beschikbaar.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "AVG-evaluatie klantdata",
              "date": "2026-06-17",
              "time": "09:00",
              "room": "Spreekkamer C2",
              "teamsLink": true,
              "recurring": false,
              "attendees": "fg@amsteladvies.nl"
            },
            {
              "id": "ev2",
              "title": "Dossiercontrole verzuim",
              "date": "2026-06-17",
              "time": "11:00",
              "room": "Kamer B1.08",
              "teamsLink": false,
              "recurring": false,
              "attendees": "hr@amsteladvies.nl"
            },
            {
              "id": "ev3",
              "title": "DLP-update ICT-beheer",
              "date": "2026-06-17",
              "time": "14:00",
              "room": "Bestuurskamer",
              "teamsLink": true,
              "recurring": false,
              "attendees": "ict@amsteladvies.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "incidentEscalated"
            },
            "c2": {
              "type": "sharedCalendar",
              "level": "busy"
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-beveiliging (Datalek-risico escaleren en agendaprivacy aanscherpen): daarmee schakel je direct de juiste beveiligingsroute in om schade door fraude of een datalek te beperken."
        }
      }
    ]
  },
  {
    "id": "n4-outlook-w4",
    "level": 4,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 4,
    "isExam": false,
    "title": "Forensische e-mailheader-analyse en CEO-fraude escaleren",
    "subtitle": "Spoofing in afzenderheaders, verkorte URL’s en urgente CEO-betaalverzoeken analyseren en correct escaleren naar de ICT-servicedesk",
    "durationMinutes": 90,
    "mosRefs": [
      "Zelfverzekerd Digitaal",
      "MBO Raad 4.1"
    ],
    "digCompRefs": [
      "1.2 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontmaskert geraffineerde CEO-fraude door SPF/DKIM- en Return-Path-afwijkingen in e-mailheaders te analyseren, te rapporteren en te escaleren.",
      "Waarschuwt de financiële administratie direct met een heldere, feitelijke waarschuwingsmail en zakelijke handtekening tegen frauduleuze betaalverzoeken.",
      "Plant aansluitend een gestructureerde incidentevaluatie met ICT-servicedesk in op een vrij tijdslot met vergaderruimte en Teams-link."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "De financiële administratie ontvangt een ogenschijnlijk echte mail van de directeur: “Ik zit in overleg, maak vandaag € 14.800 over naar dit nieuwe rekeningnummer, bel me niet.”"
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont hoe je e-mailheaders leest (From vs Reply-To vs Return-Path, SPF/DKIM-fail), hoe CEO-fraude psychologisch werkt en hoe out-of-band verificatie werkt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator inspecteren studenten de technische headers van verdachte directie- en leveranciersmails, markeren het spoofing-bewijs en escaleren de melding naar ICT."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom je bij een verdacht verzoek nooit terugbelt op het telefoonnummer dat in de verdachte mail zelf staat, maar altijd op het bekende interne nummer."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken hun forensische detectie- en escalatiescore voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Forensische header-analyse",
        "tekst": "Vergelijk altijd het zichtbare Van-adres met Return-Path en SPF/DKIM in de e-mailheaders om CEO-fraude te ontmaskeren."
      },
      {
        "titel": "Forensische header-inspectie",
        "tekst": "Open de berichtheaders om From, Return-Path en SPF/DKIM-status te vergelijken; een afwijkend Return-Path of SPF FAIL wijst direct op spoofing."
      },
      {
        "titel": "CEO-fraude direct escaleren",
        "tekst": "Verifieer spoedbetalingen altijd via een apart bekend telefoonnummer, escaleer het incident naar ICT-beveiliging en meld het bericht als phishing."
      }
    ],
    "docenttips": "Focus bij headers op de drie direct herkenbare signalen voor MBO 4: afwijkend `Reply-To`, `SPF: FAIL` / `DKIM: FAIL`, en een lookalike-domein zoals `bedrijff.nl`.",
    "bpvReflectie": [
      "Waarom is CEO-fraude (spoofing van een directeur) zo gevaarlijk voor financiële en administratieve afdelingen?",
      "Welke stappen doorloop je binnen 5 minuten na het ontdekken van een gespoofde spoedbetaling?"
    ],
    "missions": [
      {
        "id": "n4-outlook-w4-m1",
        "title": "Opdracht 1: CEO-fraude via e-mailheaders ontmaskeren en escaleren",
        "engine": "outlook",
        "briefing": "Er komt een urgente betaalopdracht binnen die van de directeur lijkt te komen. Inspecteer de headers om Return-Path en SPF/DKIM FAIL te zien, meld bij ICT-beveiliging en rapporteer als phishing.",
        "hint": "Selecteer het bericht → Headers inspecteren → Melden bij ICT-beveiliging → Phishing melden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Headers geïnspecteerd (SPF/DKIM FAIL vastgesteld)"
          },
          {
            "id": "c2",
            "label": "CEO-fraude geëscaleerd bij ICT-beveiliging"
          },
          {
            "id": "c3",
            "label": "Bericht gemeld als phishing"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "directeur@westpoort-betalingen.invalid",
              "returnPath": "spoof@external-attack.invalid",
              "subject": "VERTROUWELIJK: Direct € 14.500 overmaken (Overname)",
              "body": "Ik zit in een vergadering en kan niet bellen. Maak dit nu direct over naar NL00FAKE999 via westpoort-betalingen-spoed.invalid/overboeken.",
              "attachment": "Betaalinstructie.exe",
              "phishingLink": "westpoort-betalingen-spoed.invalid/overboeken",
              "isPhishing": true
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "controller@westpoort.nl",
              "returnPath": "controller@westpoort.nl",
              "subject": "Betaalbatch week 25 — reguliere fiattering",
              "body": "De reguliere crediteurenbatch staat klaar in het ERP-systeem en volgt het vier-ogenprincipe.",
              "attachment": "Betaalbatch_W25.pdf",
              "isPhishing": false
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "servicedesk@westpoort.nl",
              "returnPath": "servicedesk@westpoort.nl",
              "subject": "Waarschuwing: toename BEC/CEO-fraude in de sector",
              "body": "Controleer bij onverwachte spoedbetalingen altijd de headers (Return-Path, SPF/DKIM) en bel de directeur op het bekende interne nummer.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "headersInspected",
              "emailId": "m1"
            },
            "c2": {
              "type": "incidentEscalated"
            },
            "c3": {
              "type": "phishingReported",
              "emailId": "m1"
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-beveiliging (CEO-fraude via e-mailheaders ontmaskeren en escaleren): zo verifieer je het echte afzenderdomein achter een vermomde weergavenaam voordat je actie onderneemt."
        }
      },
      {
        "id": "n4-outlook-w4-m2",
        "title": "Opdracht 2: Waarschuwingsmail naar financiële administratie sturen",
        "engine": "outlook",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf vraagt de dagelijkse communicatie rond “Waarschuwingsmail naar financiële administratie sturen” om een professionele en veilige afhandeling in Outlook. Stuur via \"+ Nieuwe e-mail\" een korte waarschuwing naar \"administratie@westpoort.nl\" met onderwerp \"Waarschuwing CEO-fraude\" (≥30 tekens) en je handtekening.",
        "hint": "Gebruik \"+ Nieuwe e-mail\", vul Aan, Onderwerp, duidelijke waarschuwing en voeg je handtekening in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Waarschuwing CEO-fraude (≥30 tekens) verzonden aan administratie"
          },
          {
            "id": "c2",
            "label": "Zakelijke handtekening meegestuurd in dezelfde waarschuwing"
          }
        ],
        "config": {
          "initialView": "compose",
          "signature": "Met vriendelijke groet, Security-aanspreekpunt Westpoort",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "ict-security@westpoort.nl",
              "returnPath": "ict-security@westpoort.nl",
              "subject": "Actie: waarschuw financiële administratie voor CEO-fraude",
              "body": "Bedankt voor je escalatie! Wil je administratie@westpoort.nl direct een korte waarschuwingsmail sturen zodat niemand op de spoedbetaling ingaat?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Security briefing teamleiders",
              "date": "2026-06-18",
              "time": "10:00",
              "room": "Bestuurskamer",
              "teamsLink": true,
              "recurring": false,
              "attendees": "security@westpoort.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "administratie",
              "subjectIncludes": "fraude",
              "bodyMinLength": 30
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "administratie",
              "subjectIncludes": "fraude",
              "bodyMinLength": 30,
              "requireSignature": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Waarschuwingsmail naar financiële administratie sturen): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      },
      {
        "id": "n4-outlook-w4-m3",
        "title": "Opdracht 3: Incident-evaluatie inplannen met ICT-servicedesk",
        "engine": "outlook",
        "briefing": "Na de geblokkeerde CEO-fraude evalueer je het meldingsproces met ICT en financiën. Plan op tabblad Agenda een \"Incidentevaluatie ICT\" in met Teams-link en vergaderruimte op een vrij tijdslot.",
        "hint": "Agenda → titel \"Incidentevaluatie ICT\", kies ruimte + Teams-link → opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Incidentevaluatie met ICT ingepland met vergaderruimte"
          },
          {
            "id": "c2",
            "label": "Microsoft Teams-link toegevoegd aan de incidentevaluatie"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "servicedesk-lead@westpoort.nl",
              "returnPath": "servicedesk-lead@westpoort.nl",
              "subject": "Evaluatie afhandeling CEO-fraudemelding",
              "body": "Plan graag op een vrij tijdslot een Incidentevaluatie ICT met zowel een fysieke vergaderruimte als een Teams-link.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Dagstart ICT-beheer",
              "date": "2026-06-19",
              "time": "09:00",
              "room": "ICT-Hub",
              "teamsLink": false,
              "recurring": true,
              "attendees": "ict@westpoort.nl"
            },
            {
              "id": "ev2",
              "title": "Patchoverleg netwerkbeveiliging",
              "date": "2026-06-19",
              "time": "11:00",
              "room": "Spreekkamer B1",
              "teamsLink": true,
              "recurring": false,
              "attendees": "netwerk@westpoort.nl"
            },
            {
              "id": "ev3",
              "title": "Kwartaalaudit AVG en DLP",
              "date": "2026-06-19",
              "time": "15:00",
              "room": "Bestuurskamer",
              "teamsLink": false,
              "recurring": false,
              "attendees": "fg@westpoort.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "incident",
              "requireRoom": true
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "incident",
              "notTime": "09:00",
              "requireRoom": true,
              "requireTeamsLink": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Incident-evaluatie inplannen met ICT-servicedesk): zo staat het overleg conflictloos met de juiste tijd, locatie of Teams-link in de agenda."
        }
      }
    ]
  },
  {
    "id": "n4-outlook-w5",
    "level": 4,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Outlook Niveau 4 (MO-400 Gevorderd): Servicedesk en incidentregie",
    "subtitle": "Een volledig afdelingspostvak aansturen: gedeelde agenda beheren, multi-conditieregel bouwen, AVG-fout onderscheppen en CEO-fraude escaleren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 1.3",
      "MO-400 3.3",
      "MBO Raad 4.1–4.2"
    ],
    "digCompRefs": [
      "2.1 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Analyseert forensische e-mailheaders om CEO-fraude onomstotelijk aan te tonen, escaleert bij ICT-beveiliging en meldt de phishingmail.",
      "Richt een geautomatiseerde mailroutering in en beheert een gedeelde teamagenda met Bewerker-rechten en terugkerend servicedeskoverleg.",
      "Verstuurt een extern serviceprotocol AVG-veilig via BCC compleet met bijlage en zakelijke handtekening (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef Outlook Niveau 4 (MO-400 Gevorderd): als servicedesk-coördinator neem je de volledige regie over rechten, routering, AVG en incidentafhandeling."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent overloopt het gevorderde beoordelingskader en bevestigt dat het afronden met ≥ 80% het A4 PDF-oefencertificaat voor Canvas LMS vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-opdrachten in de Outlook-simulator (gedeelde rechten, regelvolgorde, AVG-audit en CEO-fraude-escalatie)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de proef bespreken studenten hoe zij als toekomstig middenkaderfunctionaris collega’s alert houden op mailprivacy en betaalfraude."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% op de gevorderde MO-400 Outlook-praktijkproef vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-400 Gevorderd Praktijkproef",
        "tekst": "Combineer gedeelde agenda, routeringsregel, AVG-veilige BCC-mail en forensische CEO-fraude-escalatie."
      },
      {
        "titel": "Headers, escalatie & phishing",
        "tekst": "Inspecteer bij CEO-fraude direct de berichtheaders, escaleer naar ICT-beveiliging en rapporteer het bericht als phishing in Postvak IN."
      },
      {
        "titel": "Regels, gedeelde agenda & BCC",
        "tekst": "Richt de automatische stage-regel in, zet teamagendamachtiging op Bewerker en verstuur het externe Serviceprotocol uitsluitend via BCC met bijlage en handtekening."
      }
    ],
    "docenttips": "Wijs studenten erop dat het negeren van een `SPF: FAIL` of een afwijkend `Reply-To`-adres in de praktijkproef zwaar meetelt op de veiligheidsscore.",
    "bpvReflectie": [
      "Hoe borg je op MBO Niveau 4 dat zowel een gedeeld postvak als incident-escalatie vlekkeloos werken?",
      "Welke controle geef je nieuwe collega’s mee om CEO-fraude altijd voor te blijven?"
    ],
    "missions": [
      {
        "id": "n4-outlook-w5-m1",
        "title": "Praktijkproef MO-400 Gevorderd (1): CEO-fraude ontmaskeren & escaleren",
        "engine": "outlook",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf vraagt de dagelijkse communicatie rond “Praktijkproef MO-400 Gevorderd (1): CEO-fraude ontmaskeren & escaleren” om een professionele en veilige afhandeling in Outlook. Inspecteer de headers van het gespoofde directiebericht, escaleer naar ICT-beveiliging en meld het bericht als phishing.",
        "hint": "Postvak → verdachte bericht → Headers inspecteren → Melden bij ICT-beveiliging → Phishing melden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Headers van het gespoofde bericht geïnspecteerd"
          },
          {
            "id": "c3",
            "label": "Incident geëscaleerd bij ICT-beveiliging"
          },
          {
            "id": "c2",
            "label": "CEO-fraude gemeld als phishing"
          }
        ],
        "config": {
          "initialView": "mail",
          "checks": {
            "c1": {
              "type": "headersInspected",
              "emailId": "m2"
            },
            "c3": {
              "type": "incidentEscalated"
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
              "from": "servicedesk-lead@amsteladvies.nl",
              "returnPath": "servicedesk-lead@amsteladvies.nl",
              "subject": "Overdracht piketdienst & openstaande tickets",
              "body": "Hoi, er lopen nog drie reguliere meldingen over gedeelde agenda’s. Let extra op verdachte directiemails — we zagen vanochtend een CEO-fraude poging.",
              "attachment": "Ticketoverzicht_Q2.xlsx",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "directie@amsteladvies-spoed.invalid",
              "returnPath": "bounce-ceo@external-spoof.invalid",
              "subject": "VERTROUWELIJK: Spoedbetaling leverancier vandaag vóór 14:00",
              "body": "Ik ben onderweg naar een klant en onbereikbaar. Maak direct € 14.500 over via treasury-spoed.invalid/akkoord en open de bijgevoegde betaalinstructie.",
              "attachment": "Betaalopdracht_Directie.exe",
              "phishingLink": "treasury-spoed.invalid/akkoord",
              "isPhishing": true
            }
          ],
          "completionSummary": "Forensisch sterk! Door headers te analyseren, CEO-fraude te escaleren en phishing te melden voorkom je grote financiële schade."
        }
      },
      {
        "id": "n4-outlook-w5-m2",
        "title": "Praktijkproef MO-400 Gevorderd (2): Routeringsregel & gedeelde teamagenda",
        "engine": "outlook",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf vraagt de dagelijkse communicatie rond “Praktijkproef MO-400 Gevorderd (2): Routeringsregel & gedeelde teamagenda” om een professionele en veilige afhandeling in Outlook. Maak een postvakregel die \"stage\" automatisch naar map \"Stage\" routeert en stel op Agenda de teammachtiging in op \"Bewerker (gedeeld)\" met een terugkerend \"Servicedesk-overleg\".",
        "hint": "Regels → \"stage\" naar Stage; Agenda → Bewerker (gedeeld) + terugkerend overleg.",
        "checklist": [
          {
            "id": "c1",
            "label": "Routeringsregel actief"
          },
          {
            "id": "c2",
            "label": "Gedeelde teamagenda ingesteld op Bewerker (gedeeld)"
          },
          {
            "id": "c3",
            "label": "Terugkerend Servicedesk-overleg ingepland in de agenda"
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
              "type": "sharedCalendar",
              "level": "editor"
            },
            "c3": {
              "type": "eventScheduled",
              "titleIncludes": "servicedesk",
              "requireRecurring": true
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "hr@amsteladvies.nl",
              "returnPath": "hr@amsteladvies.nl",
              "subject": "Nieuwe stagiairs & machtigingen teamagenda",
              "body": "Zet een automatische postvakregel op voor alle stageberichten naar map Stage en geef het servicedeskteam bewerkrechten op de gedeelde teamagenda.",
              "attachment": "",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "stagebureau@westpoort.nl",
              "returnPath": "stagebureau@westpoort.nl",
              "subject": "Stageplanning nieuwe lichting MBO Westpoort",
              "body": "Hierbij het overzicht van de nieuwe stageplaatsingen voor het servicedeskteam. Graag automatisch routeren naar de map Stage.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Piketoverdracht Servicedesk",
              "date": "2026-06-22",
              "time": "08:30",
              "room": "Servicedesk Hub",
              "teamsLink": true,
              "recurring": true,
              "attendees": "servicedesk@amsteladvies.nl"
            },
            {
              "id": "ev2",
              "title": "Leveranciersoverleg netwerk",
              "date": "2026-06-22",
              "time": "11:00",
              "room": "Spreekkamer A2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "inkoop@amsteladvies.nl"
            },
            {
              "id": "ev3",
              "title": "Maandrapportage klanttevredenheid",
              "date": "2026-06-22",
              "time": "14:00",
              "room": "Bestuurskamer",
              "teamsLink": true,
              "recurring": false,
              "attendees": "directie@amsteladvies.nl"
            }
          ],
          "completionSummary": "Efficiënte servicedeskregie! Geautomatiseerde mailroutering en gedeelde agendamachtigingen houden het hele team wendbaar."
        }
      },
      {
        "id": "n4-outlook-w5-m3",
        "title": "Praktijkproef MO-400 Gevorderd (3): AVG-veilige communicatie via BCC",
        "engine": "outlook",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf vraagt de dagelijkse communicatie rond “Praktijkproef MO-400 Gevorderd (3): AVG-veilige communicatie via BCC” om een professionele en veilige afhandeling in Outlook. Stuur via \"+ Nieuwe e-mail\" een externe update met onderwerp \"Serviceprotocol\", gebruik BCC voor alle externe ontvangers, voeg de bijlage \"Serviceprotocol_2026.pdf\" toe en sluit af met een zakelijke handtekening.",
        "hint": "Vul BCC en Onderwerp in, voeg bijlage \"Serviceprotocol_2026.pdf\" en Handtekening toe en klik op Verzenden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Serviceprotocol AVG-veilig via BCC verzonden"
          },
          {
            "id": "c2",
            "label": "Bijlage én zakelijke handtekening meegestuurd in dezelfde e-mail"
          }
        ],
        "config": {
          "initialView": "compose",
          "enforceBccForExternal": true,
          "defaultAttachment": "Serviceprotocol_2026.pdf",
          "signature": "Met vriendelijke groet, Servicedesk-coördinator Westpoort",
          "checks": {
            "c1": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "service"
            },
            "c2": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "service",
              "requireAttachment": true,
              "requireSignature": true
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "compliance@amsteladvies.nl",
              "returnPath": "compliance@amsteladvies.nl",
              "subject": "AVG-eis externe mailing Serviceprotocol",
              "body": "Verstuur de externe update met onderwerp \"Serviceprotocol\" uitsluitend met BCC voor alle externe klanten, inclusief bijlage en formele handtekening.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "completionSummary": "AVG-compliant gecommuniceerd! Strikt BCC-beleid met bijlage en formele handtekening voorkomt datalekken bij externe updates."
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
