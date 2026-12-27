(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-teams-w1",
    "level": 2,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 1,
    "isExam": false,
    "title": "De juiste teams en kanalen kiezen op de werkvloer",
    "subtitle": "Vragen en meldingen plaatsen in het passende kanaal in plaats van alles in Algemeen te zetten bij Havenlogistiek Westpoort",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.1 (Niveau A)",
      "1.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Kiest doelgericht het juiste projectkanaal in Microsoft Teams en plaatst een zakelijke werkupdate met @vermelding in plaats van in Algemeen.",
      "Maakt een nieuw openbaar werkkanaal voor teamplanning aan en opent het kanaal met een helder welkomstbericht.",
      "Gebruikt een opvallende Aankondiging met banner en gerichte @vermelding zodat het hele team een belangrijke wijziging direct opmerkt."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij Havenlogistiek Westpoort raken urgente storingen kwijt omdat iedereen verjaardagen, roostervragen en schademeldingen door elkaar in Algemeen zet."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de structuur Team → Kanaal → Gesprek uit en laat zien wanneer je een 1-op-1-chat kiest en wanneer een openbaar teamkanaal."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten zoeken in de Teams-simulator een eerder roosterbericht op en plaatsen drie verschillende werkmeldingen elk in het exact passende teamkanaal."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke kanalen studenten in hun eigen opleiding of stagebedrijf kennen en hoe je voorkomt dat belangrijke berichten ondergesneeuwd raken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun kanaalkeuzes op de live checklist en bewaren Week 1 in het voortgangsoverzicht."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Juiste kanaal kiezen",
        "tekst": "Plaats berichten niet altijd in #Algemeen, maar in het kanaal dat bij het onderwerp hoort."
      },
      {
        "titel": "Kanaal kiezen & snel zoeken",
        "tekst": "Kijk eerst links in de kanaallijst welk kanaal bij je onderwerp past. Met Ctrl+E zoek je in Teams direct naar eerdere berichten of bestanden."
      },
      {
        "titel": "Reageren in de thread",
        "tekst": "Klik onder een bestaand bericht op Beantwoorden in plaats van een nieuw gesprek te starten; zo blijft alle uitleg netjes bij elkaar."
      }
    ],
    "docenttips": "Vraag studenten bij elke casus hardop: “Wie moet dit lezen, en wie hoeft hier juist niet door gestoord te worden?”",
    "bpvReflectie": [
      "Waarom wordt het kanaal #Algemeen snel onoverzichtelijk als iedereen daar losse vragen plaatst?",
      "Welke kanalen heeft het Teams-team van jouw klas of stagebedrijf?"
    ],
    "missions": [
      {
        "id": "n2-teams-w1-m1",
        "title": "Opdracht 1: Het juiste projectkanaal kiezen voor een werkupdate",
        "engine": "teams",
        "briefing": "Kies links het kanaal \"# BPV & Projecten\" (niet #Algemeen!) en plaats daar een korte zakelijke update (≥10 tekens) met een @vermelding voor je begeleider (bijv. \"@Begeleider\").",
        "hint": "Klik links op \"# BPV & Projecten\", typ je update met @Begeleider en druk op Plaatsen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Werkupdate (≥10 tekens) geplaatst in kanaal # BPV & Projecten"
          },
          {
            "id": "c2",
            "label": "Collega of begeleider gericht @vermeld in het bericht"
          }
        ],
        "config": {
          "teamName": "Havenlogistiek Westpoort — Balie & Magazijn",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "stage",
              "name": "BPV & Projecten",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "magazijn",
              "name": "Leveringen & Magazijn",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Daan (Praktijkopleider)",
              "type": "post",
              "text": "Let op: plaats werkupdates voor je stageopdrachten altijd in # BPV & Projecten, zodat #Algemeen overzichtelijk blijft voor het hele team.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "stage",
              "name": "BPV_Weekoverzicht_Westpoort.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "postCreated",
              "channelId": "stage",
              "minLength": 10
            },
            "c2": {
              "type": "postCreated",
              "channelId": "stage",
              "requireMention": true,
              "minLength": 8
            }
          },
          "completionSummary": "Goed uitgevoerd voor Havenlogistiek Westpoort (Het juiste projectkanaal kiezen voor een werkupdate): daarmee ontvangt het team een helder, scanbaar bericht op de juiste plek zonder ruis in andere kanalen."
        }
      },
      {
        "id": "n2-teams-w1-m2",
        "title": "Opdracht 2: Nieuw werkkanaal aanmaken voor de planning",
        "engine": "teams",
        "briefing": "Maak links onderaan een nieuw openbaar kanaal aan met \"Planning\" in de naam en plaats daarna direct een kort welkomstbericht (≥10 tekens) voor je team.",
        "hint": "Typ \"Planning\" bij + Kanaal toevoegen (laat Privékanaal uitgevinkt) en plaats daarna een eerste bericht.",
        "checklist": [
          {
            "id": "c1",
            "label": "Openbaar kanaal \"Planning\" aangemaakt"
          },
          {
            "id": "c2",
            "label": "Eerste welkomstbericht (≥10 tekens) geplaatst in kanaal Planning"
          }
        ],
        "config": {
          "teamName": "Havenlogistiek Westpoort — Balie & Magazijn",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "magazijn",
              "name": "Leveringen & Magazijn",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Daan (Praktijkopleider)",
              "type": "post",
              "text": "Roostervragen en dienstruilen lopen nu door elkaar in #Algemeen. Maak een apart openbaar kanaal voor Planning aan.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Ochtendrooster_Magazijn.xlsx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "channelCreated",
              "nameIncludes": "planning",
              "isPrivate": false
            },
            "c2": {
              "type": "postCreated",
              "channelNameIncludes": "planning",
              "minLength": 10
            }
          },
          "completionSummary": "Goed uitgevoerd voor Havenlogistiek Westpoort (Nieuw werkkanaal aanmaken voor de planning): zo blijven berichten en bestanden per project of vertrouwelijk onderwerp netjes gescheiden."
        }
      },
      {
        "id": "n2-teams-w1-m3",
        "title": "Opdracht 3: Duidelijke aankondiging plaatsen voor het team",
        "engine": "teams",
        "briefing": "Plaats een bericht van het type \"Aankondiging (met banner)\" (≥12 tekens) met een @vermelding (bijv. \"@Team\") zodat iedereen de aangepaste leveringstijd direct opmerkt.",
        "hint": "Kies berichttype \"Aankondiging (met banner)\", gebruik @Team in de tekst en klik op Plaatsen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Aankondiging met banner (≥12 tekens) geplaatst"
          },
          {
            "id": "c2",
            "label": "Gerichte @vermelding opgenomen in de aankondiging"
          }
        ],
        "config": {
          "teamName": "Havenlogistiek Westpoort — Balie & Magazijn",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "magazijn",
              "name": "Leveringen & Magazijn",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Fatima (Shiftcoördinator)",
              "type": "post",
              "text": "De vrachtwagen van leverancier Noordkade komt morgen een uur eerder (07:30 uur). Zet dit als duidelijke Aankondiging met @Team in het kanaal.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Losprocedure_Poort3.pdf",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "postCreated",
              "postType": "announcement",
              "minLength": 12
            },
            "c2": {
              "type": "postCreated",
              "postType": "announcement",
              "requireMention": true,
              "minLength": 8
            }
          },
          "completionSummary": "Goed uitgevoerd voor Havenlogistiek Westpoort (Duidelijke aankondiging plaatsen voor het team): daarmee ontvangt het team een helder, scanbaar bericht op de juiste plek zonder ruis in andere kanalen."
        }
      }
    ]
  },
  {
    "id": "n2-teams-w2",
    "level": 2,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 2,
    "isExam": false,
    "title": "Reageren binnen een gespreksthread en zakelijke chatetiquette",
    "subtitle": "Netjes antwoorden in de lopende thread in plaats van losse berichten starten en professioneel chatten met collega’s",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau A)",
      "2.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Reageert consequent via de knop Beantwoorden binnen de bestaande gespreksthread.",
      "Gebruikt in een threadantwoord een duidelijke, beleefde reactie met gerichte @vermelding zodat de juiste collega direct een melding krijgt.",
      "Plaatst een volledige, zakelijke dienstoverdracht met @vermelding in het juiste projectkanaal zodat collega’s direct verder kunnen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We laten een screenshot zien van een Teams-kanaal vol losse reacties zoals “oké”, “ik kom eraan” en “welke zaal?” zonder enige samenhang."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het verschil tussen “Nieuw bericht starten” en “Beantwoorden” en bespreekt drie gouden regels van zakelijke chatetiquette."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator beantwoorden studenten lopende teamvragen in de juiste thread, bundelen zij een vraag netjes in één bericht en geven zij een bevestigingsreactie."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Klassikaal bespreken we waarom het sturen van één los bericht “Hoi” gevolgd door minuten stilte op de werkvloer onrust geeft bij drukke collega’s."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken hun foutenteller voor per ongeluk gestarte losse berichten en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Reageren in gesprekslijn (thread)",
        "tekst": "Klik altijd op \"Beantwoorden\" onder een bericht in dezelfde gesprekslijn (thread) in plaats van een los nieuw gesprek te openen."
      },
      {
        "titel": "@vermeldingen",
        "tekst": "Gebruik @naam alleen als die collega echt actie moet ondernemen."
      },
      {
        "titel": "Overdracht in het juiste kanaal",
        "tekst": "Plaats een dienstoverdracht niet in #Algemeen, maar in het bijbehorende project- of BPV-kanaal met een gerichte @vermelding."
      }
    ],
    "docenttips": "Laat de bekende “No Hello”-regel kort terugkomen: groet én stel je vraag direct in één helder bericht.",
    "bpvReflectie": [
      "Waarom leidt een los nieuw gesprek in plaats van \"Beantwoorden\" tot verwarring op de werkvloer?",
      "Wat valt er onder zakelijke chatetiquette in Microsoft Teams?"
    ],
    "missions": [
      {
        "id": "n2-teams-w2-m1",
        "title": "Opdracht 1: Netjes antwoorden binnen een bestaande gespreksthread",
        "engine": "teams",
        "briefing": "Je begeleider vraagt wie morgen de ochtendlevering ontvangt. Antwoord direct in de bestaande gesprekslijn (thread) met een beleefd bericht (≥12 tekens) waarin het woord \"morgen\" staat.",
        "hint": "Reageer in de bestaande gesprekslijn (thread) met een volledige zin, bijv. \"Ik vang morgen om 08:30 uur de levering op.\"",
        "checklist": [
          {
            "id": "c1",
            "label": "Antwoord (≥12 tekens) geplaatst in de bestaande gesprekslijn (thread)"
          },
          {
            "id": "c2",
            "label": "Concreet gereageerd met \"morgen\" in dezelfde gesprekslijn (thread)"
          }
        ],
        "config": {
          "teamName": "Retail & Winkelvloer Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "leveringen",
              "name": "Leveringen & Voorraad",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Teamleider",
              "type": "post",
              "text": "Wie kan morgen om 08:30 de ochtendlevering aannemen?",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Leveringsschema_Week24.xlsx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 12
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "includes": "morgen",
              "minLength": 5
            }
          },
          "completionSummary": "Goed uitgevoerd (Netjes antwoorden binnen een bestaande gespreksthread): zo blijft alle afstemming netjes gebundeld onder hetzelfde gesprek in plaats van losse dubbele berichten."
        }
      },
      {
        "id": "n2-teams-w2-m2",
        "title": "Opdracht 2: Gericht een collega @vermelden in een threadantwoord",
        "engine": "teams",
        "briefing": "Reageer in de bestaande gesprekslijn (thread) en gebruik een gerichte @vermelding (bijv. \"@Teamleider\") zodat je begeleider direct een melding ontvangt.",
        "hint": "Zet \"@\" voor de naam in je antwoord in de gesprekslijn (thread) (of klik op de @-knop naast het antwoordveld).",
        "checklist": [
          {
            "id": "c1",
            "label": "Antwoord (≥10 tekens) geplaatst in de bestaande gesprekslijn (thread)"
          },
          {
            "id": "c2",
            "label": "Gerichte @vermelding (bijv. @Teamleider) gebruikt"
          }
        ],
        "config": {
          "teamName": "Retail & Winkelvloer Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "voorraad",
              "name": "Magazijn & Voorraad",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Teamleider",
              "type": "post",
              "text": "Laat even weten zodra de voorraadlijst is bijgewerkt.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Voorraadlijst_Winkelvloer.xlsx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 10
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "requireMention": true,
              "minLength": 5
            }
          },
          "completionSummary": "Goed uitgevoerd (Gericht een collega @vermelden in een threadantwoord): zo blijft alle afstemming netjes gebundeld onder hetzelfde gesprek in plaats van losse dubbele berichten."
        }
      },
      {
        "id": "n2-teams-w2-m3",
        "title": "Opdracht 3: Duidelijke overdrachtsupdate plaatsen in projectkanaal",
        "engine": "teams",
        "briefing": "Schakel naar \"# BPV & Projecten\" en plaats daar een zakelijke overdracht (≥15 tekens) met een @vermelding voor je collega.",
        "hint": "Klik links op \"# BPV & Projecten\" en plaats onderaan een bericht met @naam.",
        "checklist": [
          {
            "id": "c1",
            "label": "Overdrachtsupdate (≥15 tekens) geplaatst in # BPV & Projecten"
          },
          {
            "id": "c2",
            "label": "Collega met @vermelding op de hoogte gebracht"
          }
        ],
        "config": {
          "teamName": "Stagegroep Balie & Receptie — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "stage",
              "name": "BPV & Projecten",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Sanne (Baliecoördinator)",
              "type": "post",
              "text": "Vergeet voor het einde van je middagdienst niet de overdracht voor de avondcollega in # BPV & Projecten te plaatsen met een @vermelding.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "stage",
              "name": "Overdrachtsformulier_Balie.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "postCreated",
              "channelId": "stage",
              "minLength": 15
            },
            "c2": {
              "type": "postCreated",
              "channelId": "stage",
              "requireMention": true,
              "minLength": 8
            }
          },
          "completionSummary": "Goed uitgevoerd (Duidelijke overdrachtsupdate plaatsen in projectkanaal): daarmee ontvangt het team een helder, scanbaar bericht op de juiste plek zonder ruis in andere kanalen."
        }
      }
    ]
  },
  {
    "id": "n2-teams-w3",
    "level": 2,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 3,
    "isExam": false,
    "title": "Bestanden openen en samenwerken in het tabblad Bestanden",
    "subtitle": "Een gedeeld dienstenoverzicht vinden in het kanaaltabblad Bestanden zonder losse kopieën rond te mailen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau A)",
      "1.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Opent en bewerkt een gezamenlijk planningsbestand direct via het tabblad Bestanden in Teams en koppelt Planner als kanaaltabblad.",
      "Pint een veelgebruikt werkhandboek vast als kanaaltabblad en werkt het gelijktijdig in de cloud bij zodat niemand met oude kopieën werkt.",
      "Werkt een gedeelde taaklijst bij in Bestanden en informeert collega’s direct binnen de bijbehorende gespreksthread over de nieuwe stand."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Drie collega’s hebben elk hun eigen gedownloade kopie van het dienstenrooster aangepast en rondgemaild; we zien direct hoe versiechaos ontstaat."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt uit dat het tabblad Bestanden in Teams direct gekoppeld is aan SharePoint en laat zien hoe je in één centrale versie samenwerkt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten openen in de Teams-simulator het tabblad Bestanden, werken het gedeelde overzicht bij en verwijzen collega’s in de thread naar dat ene centrale bestand."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoeveel tijd en misverstanden samenwerken in één cloudbestand scheelt tijdens drukke stageprojecten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle vinkjes voor bestanden en samenwerking en ronden Week 3 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Samenwerken op tabblad Bestanden",
        "tekst": "Open het tabblad Bestanden boven in een kanaal om direct via \"Samen bewerken\" in één actueel teamdocument te werken."
      },
      {
        "titel": "Belangrijk bestand vastpinnen",
        "tekst": "Klik op een veelgebruikt bestand (of app zoals Planner) en kies \"Vastpinnen als tabblad\" zodat het hele team het direct bovenaan ziet."
      },
      {
        "titel": "Update terugkoppelen in gesprekslijn (thread)",
        "tekst": "Laat na het bijwerken van een teambestand even via \"Beantwoorden\" in de bestaande gesprekslijn (thread) weten dat de nieuwe versie klaarstaat."
      }
    ],
    "docenttips": "Benadruk dat “Downloaden en opnieuw mailen” in Teams bijna altijd een stap terug is; werken in het tabblad Bestanden houdt één waarheid in stand.",
    "bpvReflectie": [
      "Waarom is direct samenwerken in het tabblad Bestanden beter dan een Word-bestand telkens heen en weer te mailen?",
      "Welk belangrijk document zou jij bovenaan een Teams-kanaal vastpinnen als tabblad?"
    ],
    "missions": [
      {
        "id": "n2-teams-w3-m1",
        "title": "Opdracht 1: Gezamenlijk planningsbestand direct in Teams bewerken",
        "engine": "teams",
        "briefing": "Open het tabblad \"Bestanden\", klik bij \"Dienstrooster_Balie_Q3.xlsx\" op \"Samen bewerken\" en voeg bovenaan ook het app-tabblad \"Planner\" toe voor je team.",
        "hint": "Klik op \"Samen bewerken\" bij \"Dienstrooster_Balie_Q3.xlsx\" en voeg daarna het app-tabblad \"Planner\" toe.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand Dienstrooster_Balie_Q3.xlsx samen bewerkt in Teams"
          },
          {
            "id": "c2",
            "label": "App-tabblad Planner toegevoegd aan het teamkanaal"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Team Winkel & Diensten — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "roosters",
              "name": "Dienstroosters",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Miriam (Teamleider)",
              "type": "post",
              "text": "Het dienstrooster voor Q3 staat onder Bestanden. Bewerk het direct in Teams zodat niemand op een oude kopie werkt.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Dienstrooster_Balie_Q3.xlsx",
              "edited": false,
              "pinnedAsTab": false
            },
            {
              "id": "tf2",
              "channelId": "algemeen",
              "name": "Pauzeregeling_Winkel.pdf",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "fileAction",
              "fileId": "tf1",
              "edited": true
            },
            "c2": {
              "type": "tabPinned",
              "tabIncludes": "planner"
            }
          },
          "completionSummary": "Goed uitgevoerd (Gezamenlijk planningsbestand direct in Teams bewerken): daarmee werkt het team samen in één centrale versie binnen het kanaal in plaats van losse bijlagen."
        }
      },
      {
        "id": "n2-teams-w3-m2",
        "title": "Opdracht 2: Belangrijk werkbestand vastpinnen als kanaaltabblad",
        "engine": "teams",
        "briefing": "Pin het teamdocument \"Winkelhandboek_Balie.docx\" vast als tabblad zodat elke collega het direct bovenaan het kanaal ziet staan, én bewerk het document samen in de cloud zodat niemand op oude versies werkt.",
        "hint": "Klik bij Winkelhandboek_Balie.docx op \"Vastpinnen als tabblad\" én op \"Samen bewerken\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Winkelhandboek_Balie.docx vastgepind als kanaaltabblad"
          },
          {
            "id": "c2",
            "label": "Winkelhandboek_Balie.docx rechtstreeks samen bewerkt in Teams"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Team Winkel & Diensten — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "balie",
              "name": "Kassa & Balie",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Youssef (Assistent-filiaalmanager)",
              "type": "post",
              "text": "Nieuwe stagiairs vragen dagelijks waar het winkelhandboek staat. Pin het vast bovenaan het kanaal en werk de openingstijden bij.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Winkelhandboek_Balie.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "fileAction",
              "fileId": "tf1",
              "pinnedAsTab": true
            },
            "c2": {
              "type": "fileAction",
              "fileId": "tf1",
              "edited": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Belangrijk werkbestand vastpinnen als kanaaltabblad): daarmee werkt het team samen in één centrale versie binnen het kanaal in plaats van losse bijlagen."
        }
      },
      {
        "id": "n2-teams-w3-m3",
        "title": "Opdracht 3: Collega’s in de thread melden dat het bestand klaar staat",
        "engine": "teams",
        "briefing": "Bewerk eerst \"Taaklijst_Ochtenddienst.docx\" op \"Bestanden\" en laat daarna in het tabblad \"Berichten\" via een antwoord in de bestaande gesprekslijn (thread) weten dat het bestand is bijgewerkt.",
        "hint": "Bestanden → Samen bewerken bij Taaklijst_Ochtenddienst.docx; Berichten → Beantwoorden in de bestaande gesprekslijn (thread).",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand samen bewerkt"
          },
          {
            "id": "c2",
            "label": "Update geplaatst in de bestaande gesprekslijn (thread)"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Team Winkel & Diensten — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "balie",
              "name": "Kassa & Balie",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Miriam (Teamleider)",
              "type": "post",
              "text": "Wie werkt vandaag de taaklijst voor de ochtenddienst bij onder Bestanden? Reageer even in deze thread zodra hij klaar staat.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Taaklijst_Ochtenddienst.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "fileAction",
              "fileId": "tf1",
              "edited": true
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 8
            }
          },
          "completionSummary": "Goed uitgevoerd (Collega’s in de thread melden dat het bestand klaar staat): daarmee werkt het team samen in één centrale versie binnen het kanaal in plaats van losse bijlagen."
        }
      }
    ]
  },
  {
    "id": "n2-teams-w4",
    "level": 2,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 4,
    "isExam": false,
    "title": "Professioneel deelnemen aan een Teams-vergadering",
    "subtitle": "Op tijd toetreden, microfoon dempen, hand opsteken en de juiste schermweergave kiezen tijdens een digitaal werkoverleg",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.1 (Niveau A)",
      "2.6 (Niveau A)"
    ],
    "leerdoelen": [
      "Neemt professioneel deel aan een online Teams-vergadering door de microfoon te dempen bij luisteren en de hand op te steken bij vragen.",
      "Deelt tijdens een online overleg AVG-veilig uitsluitend één toepassingsvenster in plaats van het volledige bureaublad om privéberichten af te schermen.",
      "Plant een online stage-overleg overzichtelijk in Teams en schakelt de Lobby in zodat externe deelnemers gecontroleerd worden binnengelaten."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bespreken een herkenbare online meeting met galmende microfoons, storende achtergronden en mensen die door elkaar praten."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent loopt het voorbereidingsscherm (pre-join) en de belangrijkste vergaderknoppen in Teams langs (Dempen, Camera, Hand opsteken, Chat, Verlaten)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator doorlopen studenten een volledig online werkoverleg: gedempt binnenkomen, achtergrond vervagen, hand opsteken, vraag stellen en netjes afsluiten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken waarom camera aan bij een klein stagegesprek vertrouwen wekt en wat je doet als je internetverbinding wegvalt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle vergaderhandelingen en slaan Week 4 op als opstap naar de praktijkproef."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Online vergaderen",
        "tekst": "Demp je microfoon, steek je hand op om het woord te vragen en deel bij schermdelen altijd alleen het benodigde app-venster!"
      },
      {
        "titel": "Sneltoetsen in Teams-vergadering",
        "tekst": "Gebruik Ctrl+Shift+M om je microfoon direct te dempen/aan te zetten en Ctrl+Shift+K om digitaal je hand op te steken."
      },
      {
        "titel": "Veilig één venster delen",
        "tekst": "Kies bij Delen altijd één specifiek app-venster in plaats van je hele bureaublad, zodat privémails of chatmeldingen niet in beeld komen."
      }
    ],
    "docenttips": "Laat studenten het belang van “microfoon uit zodra je niet praat” koppelen aan eigen ervaring met achtergrondgeluid in de klas of op kantoor.",
    "bpvReflectie": [
      "Wat kan er misgaan als je tijdens een vergadering je volledige bureaublad deelt in plaats van één venster?",
      "Waarom is het netjes om je hand op te steken in plaats van door een spreker heen te praten?"
    ],
    "missions": [
      {
        "id": "n2-teams-w4-m1",
        "title": "Opdracht 1: Deelnemen aan online overleg met nette vergaderetiquette",
        "engine": "teams",
        "briefing": "Open het tabblad \"Vergadering\". Neem deel aan de vergadering, demp je microfoon en steek je hand op.",
        "hint": "Klik op Deelnemen aan vergadering, Microfoon dempen en Hand opsteken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelgenomen aan de vergadering"
          },
          {
            "id": "c2",
            "label": "Microfoon gedempt en hand opgestoken"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "BPV Werkoverleg — Logistiek Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "overleg",
              "name": "Wekelijks Werkoverleg",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Daan (Praktijkopleider)",
              "type": "post",
              "text": "Het wekelijkse werkoverleg begint nu op tabblad Vergadering. Kom gedempt binnen en steek je hand op als je een vraag hebt.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Agenda_Werkoverleg_W4.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true
            },
            "c2": {
              "type": "meetingState",
              "micMuted": true,
              "handRaised": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Deelnemen aan online overleg met nette vergaderetiquette): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n2-teams-w4-m2",
        "title": "Opdracht 2: AVG-veilig een app-venster delen in plaats van bureaublad",
        "engine": "teams",
        "briefing": "Neem eerst deel aan de vergadering en deel daarna via \"Delen → Venster\" uitsluitend het app-venster zodat collega’s je privéberichten en openstaande e-mail niet zien.",
        "hint": "Klik op \"Deelnemen aan vergadering\", open daarna \"Delen\" en kies \"Venster\" (AVG-veilig).",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelgenomen aan de Teams-vergadering"
          },
          {
            "id": "c2",
            "label": "Alleen app-venster AVG-veilig gedeeld (geen volledig bureaublad)"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "BPV Werkoverleg — Logistiek Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "stage",
              "name": "Stagebegeleiding",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Sanne (Stagebegeleider)",
              "type": "post",
              "text": "Je mag zo je voortgangspresentatie laten zien. Let op dat je Outlook-inbox niet in beeld komt: deel alleen het app-venster!",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Presentatie_Stagevoortgang.pptx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true
            },
            "c2": {
              "type": "meetingState",
              "shareMode": "window"
            }
          },
          "completionSummary": "Goed uitgevoerd (AVG-veilig een app-venster delen in plaats van bureaublad): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n2-teams-w4-m3",
        "title": "Opdracht 3: Afspraak voor stage-overleg inplannen in Teams",
        "engine": "teams",
        "briefing": "Zet op tabblad Vergadering eerst de \"Lobby inschakelen\" aan zodat externen netjes wachten, en plan onderaan een nieuwe Teams-vergadering in met \"Stage\" in de titel.",
        "hint": "Activeer de Lobby-schakelaar en vul daarna een vergadertitel met \"Stage\" in → Vergadering plannen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby ingeschakeld voor veilige toegang"
          },
          {
            "id": "c2",
            "label": "Teams-vergadering met \"Stage\" in de titel ingepland"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "BPV Werkoverleg — Logistiek Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "stage",
              "name": "Stagebegeleiding",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Sanne (Stagebegeleider)",
              "type": "post",
              "text": "Plan het tussentijdse stage-overleg met je BPV-docent alvast in via tabblad Vergadering en zet de Lobby aan voor externe deelnemers.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Stagerooster_Gesprekken.xlsx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "lobbyEnabled": true
            },
            "c2": {
              "type": "meetingState",
              "scheduledIncludes": "stage"
            }
          },
          "completionSummary": "Goed uitgevoerd (Afspraak voor stage-overleg inplannen in Teams): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      }
    ]
  },
  {
    "id": "n2-teams-w5",
    "level": 2,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Teams Niveau 2: Samenwerken in een teamdienst",
    "subtitle": "Een complete teamcommunicatieronde uitvoeren: juiste kanaal, thread-reactie, gedeeld bestand bijwerken en vergaderknoppen goed bedienen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "2.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Combineert zakelijk antwoorden in een gespreksthread met @vermelding en het aanmaken van een eigen dienstoverdracht-kanaal.",
      "Werkt een centraal dienstlogboek live bij op het tabblad Bestanden en pint het vast als kanaaltabblad voor snelle toegang tijdens de dienst.",
      "Neemt professioneel deel aan het afsluitende online teamoverleg met gedempte microfoon en AVG-veilig venster-delen (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Teams Niveau 2 met een volledige werkdag in het teamkanaal: van ochtendmelding en bestandswijziging tot online middagbriefing."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent benoemt de kernregels van de Praktijkproef (juiste kanaal, altijd in de thread reageren, niet downloaden/rondmailen, nette vergaderbediening) en de ≥ 80% norm."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig alle Praktijkproef-missies in de Teams-simulator af tot elke teamtaak foutloos is voltooid."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken we welke Teams-gewoonte studenten direct morgen in hun school- of BPV-team gaan toepassen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat met ROCvA-logo en leveren dit in via Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 Teams",
        "tekst": "Combineer kanaalcommunicatie in thread, samenwerken in bestanden en professioneel deelnemen aan een online vergadering."
      },
      {
        "titel": "Thread, @vermelding & nieuw kanaal",
        "tekst": "Reageer in de bestaande thread met @naam zodat je collega direct een melding krijgt, en maak nieuwe thema-kanalen via + Kanaal toevoegen."
      },
      {
        "titel": "Bestanden & vergaderhygiëne",
        "tekst": "Werk samen via tabblad Bestanden, demp je microfoon met Ctrl+Shift+M bij binnenkomst en deel uitsluitend het juiste app-venster."
      }
    ],
    "docenttips": "Check bij studenten met een foutmelding vooral of ze niet per ongeluk een nieuw gesprek zijn gestart in plaats van in de thread te antwoorden.",
    "bpvReflectie": [
      "Hoe zorgen duidelijke Teams-afspraken ervoor dat een teamdienst soepeler verloopt?",
      "Welke vaardigheid in Teams gebruik je straks direct op je stageplek?"
    ],
    "missions": [
      {
        "id": "n2-teams-w5-m1",
        "title": "Praktijkproef 1: Kanaal kiezen en reageren met @vermelding",
        "engine": "teams",
        "briefing": "Reageer in de bestaande gesprekslijn (thread) met een beleefde statusupdate en een @vermelding (≥12 tekens), en maak een nieuw kanaal \"Dienstoverdracht\" aan.",
        "hint": "Beantwoord de bestaande gesprekslijn (thread) met @naam en maak links een nieuw kanaal \"Dienstoverdracht\" aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Antwoord met @vermelding in de gesprekslijn (thread) geplaatst"
          },
          {
            "id": "c2",
            "label": "Kanaal Dienstoverdracht aangemaakt"
          }
        ],
        "config": {
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "requireMention": true,
              "minLength": 12
            },
            "c2": {
              "type": "channelCreated",
              "nameIncludes": "dienst"
            }
          },
          "teamName": "Team Balie & Winkel — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "rooster",
              "name": "Roosters & Pauzes",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Miriam (Teamleider)",
              "type": "post",
              "text": "Goedemorgen team! Plaats hieronder een korte statusupdate van de ochtenddienst en vermeld je collega met @.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Dienstoverdracht_Week25.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Heldere teamcommunicatie! Reageren in de juiste thread met @vermelding en een eigen kanaal houdt collega’s op één lijn."
        }
      },
      {
        "id": "n2-teams-w5-m2",
        "title": "Praktijkproef 2: Teamdocument bijwerken en vastpinnen",
        "engine": "teams",
        "briefing": "Open \"Bestanden\", bewerk het dienstbestand \"Dienstlogboek_Balie_2026.docx\" samen in Teams en pin het vast als kanaaltabblad.",
        "hint": "Open eerst het tabblad \"Bestanden\" in het juiste kanaal. Gebruik bij het dienstlogboek de knoppen \"Samen bewerken\" (om direct in de cloud bij te werken) en \"Vastpinnen als tabblad\" (zodat collega’s het altijd bovenaan zien).",
        "checklist": [
          {
            "id": "c1",
            "label": "Dienstlogboek_Balie_2026.docx samen bewerkt in Microsoft Teams"
          },
          {
            "id": "c2",
            "label": "Dienstlogboek_Balie_2026.docx vastgepind als kanaaltabblad"
          }
        ],
        "config": {
          "initialSection": "files",
          "checks": {
            "c1": {
              "type": "fileAction",
              "fileId": "tf1",
              "edited": true
            },
            "c2": {
              "type": "fileAction",
              "fileId": "tf1",
              "pinnedAsTab": true
            }
          },
          "teamName": "Team Balie & Winkel — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "dienst",
              "name": "Dienstoverdracht",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Miriam (Teamleider)",
              "type": "post",
              "text": "Het dienstlogboek staat klaar op tabblad Bestanden. Werk het bij en pin het vast als tabblad voor de avondploeg.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Dienstlogboek_Balie_2026.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Efficiënt samengewerkt! Een vastgepind teamdocument is voor iedere collega tijdens de dienst met één klik bereikbaar."
        }
      },
      {
        "id": "n2-teams-w5-m3",
        "title": "Praktijkproef 3: Online teamoverleg met AVG-veilig venster delen",
        "engine": "teams",
        "briefing": "Neem deel aan de vergadering, demp je microfoon en deel veilig alleen het benodigde app-venster via \"Delen → Venster\".",
        "hint": "Tabblad Vergadering → Deelnemen → Microfoon dempen → Delen → Venster.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelgenomen aan het overleg en microfoon gedempt"
          },
          {
            "id": "c2",
            "label": "AVG-veilig alleen het app-venster gedeeld"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true,
              "micMuted": true
            },
            "c2": {
              "type": "meetingState",
              "shareMode": "window"
            }
          },
          "teamName": "Team Balie & Winkel — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "dienst",
              "name": "Dienstoverdracht",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "Miriam (Teamleider)",
              "type": "post",
              "text": "We starten om 10:00 uur het teamoverleg. Demp je microfoon bij binnenkomst en deel straks alleen het juiste app-venster.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Agenda_Teamoverleg_Juni.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Professioneel vergaderd! Gedempt binnenkomen en alleen het juiste venster delen voorkomt ruis en datalekken."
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
