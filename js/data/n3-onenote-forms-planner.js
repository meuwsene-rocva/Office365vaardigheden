(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-onenote-forms-planner-w1",
    "level": 3,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 1,
    "isExam": false,
    "title": "Vergadernotities structureren en koppelen in OneNote",
    "subtitle": "Een teamnotitieblok met sectiegroepen, vaste vergadersjablonen en doorzoekbare actiepunt-tags inrichten voor ICT-servicedesk Westpoort",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "2.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Richt in OneNote een sectie voor teamnotulen in, koppelt vergaderdetails en labelt openstaande acties met Tag: Taak.",
      "Documenteert concrete kwartaalbesluiten overzichtelijk op een aparte OneNote-pagina en markeert prioriteiten met Tag: Belangrijk.",
      "Zet gemarkeerde OneNote-actiepunten direct door naar het Microsoft Planner-bord als toegewezen taak met eigenaar en einddatum."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij ICT-servicedesk Westpoort schrijft elke collega vergadernotulen in een los Word-bestand met een andere opmaak, waardoor niemand meer weet wat vorige maand is besloten."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert sectiegroepen, subpagina’s, vergadersjablonen en het tag-overzicht in OneNote als gedeeld teamgeheugen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de OneNote-werkbank van de simulator een teamnotitieblok met vergadersjabloon, vullen notulen met subpagina’s in en markeren besluiten en actiepunten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je notulen kort en actiegericht houdt (wie doet wat vóór wanneer?) in plaats van een woordelijk verslag."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren secties, sjabloononderdelen en actie-tags en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Vergadernotulen in OneNote",
        "tekst": "Koppel vergaderdetails, tag actiepunten en bundel notulen per projectsectie zodat collega’s alles terugvinden."
      },
      {
        "titel": "Vergaderdetails & taaktags",
        "tekst": "Koppel op tabblad Invoegen de vergaderdetails aan je notulenpagina en markeer actiepunten met Tag: Taak (Ctrl+1) zodat opvolging helder blijft."
      },
      {
        "titel": "Snel structureren in OneNote",
        "tekst": "Gebruik + Pagina toevoegen voor een nieuwe pagina (in de desktop-app van OneNote: Ctrl+N; gebruik hier + Pagina toevoegen), Ctrl+B voor kopjes of actienamen en Ctrl+E om direct door het hele projectnotitieblok te zoeken."
      }
    ],
    "docenttips": "Laat de “Wie-Wat-Wanneer”-regel terugkomen bij elk actiepunt in OneNote; een actie zonder eigenaar of datum blijft in de praktijk liggen.",
    "bpvReflectie": [
      "Waarom werken gekoppelde OneNote-vergadernotulen beter voor een team dan losse Word-bestanden per vergadering?",
      "Hoe zorg je dat besluiten en actiepunten direct opvallen in jouw notulen?"
    ],
    "missions": [
      {
        "id": "n3-onenote-forms-planner-w1-m1",
        "title": "Opdracht 1: Teamnotulen-sectie aanmaken en vergaderdetails koppelen",
        "engine": "productivity",
        "briefing": "Op de werkplek bij ICT-servicedesk Westpoort helpt een gestructureerde werkwijze rond “Teamnotulen-sectie aanmaken en vergaderdetails koppelen” om afspraken, feedback en acties scherp te houden. Maak in OneNote een sectie \"Teamnotulen\" aan, open een pagina en klik op \"Vergaderdetails koppelen\" en \"Tag: Taak\".",
        "hint": "Maak eerst de sectie Teamnotulen aan en klik daarna op Vergaderdetails koppelen + Tag: Taak.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie Teamnotulen aangemaakt"
          },
          {
            "id": "c2",
            "label": "Vergaderdetails gekoppeld en gemarkeerd met Tag: Taak"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Teamgeheugen — ICT-Servicedesk Westpoort",
            "sections": [
              {
                "id": "sec1",
                "name": "Storingen & Tickets",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Weekoverleg Servicedesk — Agenda",
                    "content": "Agendapunten: printerstoring gebouw B, doorlooptijd wachtwoordresets en zomerrooster.",
                    "tags": [],
                    "meetingLinked": false
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "onenoteSection",
              "nameIncludes": "notulen"
            },
            "c2": {
              "type": "onenotePage",
              "tag": "Taak",
              "meetingLinked": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-servicedesk Westpoort (Teamnotulen-sectie aanmaken en vergaderdetails koppelen): zo orden je notities overzichtelijk per project of stageweek zonder losse papieren aantekeningen."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w1-m2",
        "title": "Opdracht 2: Besluitenlijst uitschrijven met Belangrijk-tag",
        "engine": "productivity",
        "briefing": "In de vervolgstap van het praktijkdossier bij ICT-servicedesk Westpoort helpt een gestructureerde werkwijze rond “Besluitenlijst uitschrijven met Belangrijk-tag” om afspraken, feedback en acties scherp te houden. Maak een pagina \"Besluiten_Q3\", noteer minimaal 50 tekens aan concrete vergaderbesluiten en markeer met \"Tag: Belangrijk\".",
        "hint": "Nieuwe pagina \"Besluiten_Q3\" → tekst ≥50 tekens → Tag: Belangrijk.",
        "checklist": [
          {
            "id": "c1",
            "label": "Pagina Besluiten_Q3 aangemaakt met concrete besluiten (≥50 tekens)"
          },
          {
            "id": "c2",
            "label": "Besluitenpagina gemarkeerd met Tag: Belangrijk"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Teamgeheugen — ICT-Servicedesk Westpoort",
            "sections": [
              {
                "id": "sec1",
                "name": "Kwartaaloverleg",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Voorbereiding Q3",
                    "content": "Overzicht van openstaande SLA-afspraken en bezetting op vrijdagmiddag.",
                    "tags": [],
                    "meetingLinked": false
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "onenotePage",
              "titleIncludes": "besluiten",
              "contentMinLength": 50
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "besluiten",
              "tag": "Belangrijk"
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-servicedesk Westpoort (Besluitenlijst uitschrijven met Belangrijk-tag): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w1-m3",
        "title": "Opdracht 3: Actiepunten uit OneNote doorzetten naar Planner",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding bij ICT-servicedesk Westpoort helpt een gestructureerde werkwijze rond “Actiepunten uit OneNote doorzetten naar Planner” om afspraken, feedback en acties scherp te houden. Zet eerst \"Tag: Taak\" op je OneNote-pagina en maak daarna op tabblad \"Microsoft Planner\" een nieuwe taak aan (totaal ≥2 kaarten) met eigenaar en einddatum.",
        "hint": "Begin in OneNote (Tag: Taak) en schakel daarna naar het tabblad Microsoft Planner.",
        "checklist": [
          {
            "id": "c1",
            "label": "Actiepunt getagd in OneNote"
          },
          {
            "id": "c2",
            "label": "Opvolgtaak met eigenaar en datum aangemaakt in Planner"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Teamgeheugen — ICT-Servicedesk Westpoort",
            "sections": [
              {
                "id": "sec1",
                "name": "Servicedesk Notulen",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Opvolging Ticketachterstand",
                    "content": "Actie: nieuwe standaardantwoorden voor MFA-herstel inrichten en verdelen op het Planner-bord.",
                    "tags": [],
                    "meetingLinked": false
                  }
                ]
              }
            ]
          },
          "planner": {
            "buckets": [
              {
                "id": "todo",
                "name": "Te doen"
              },
              {
                "id": "doing",
                "name": "Bezig"
              },
              {
                "id": "done",
                "name": "Afgerond"
              }
            ],
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "MFA-herstelhandleiding bijwerken",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Controle"
                ],
                "notes": "Gebaseerd op besluiten uit het maandagoverleg.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Stappenplan screenshots verversen",
                    "done": false
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "onenotePage",
              "tag": "Taak"
            },
            "c2": {
              "type": "plannerCard",
              "minCards": 2,
              "requireAssignee": true,
              "requireDueDate": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-servicedesk Westpoort (Actiepunten uit OneNote doorzetten naar Planner): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      }
    ]
  },
  {
    "id": "n3-onenote-forms-planner-w2",
    "level": 3,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 2,
    "isExam": false,
    "title": "Microsoft Forms bouwen met secties, validatie en organisatie-instellingen",
    "subtitle": "Een professioneel stage-evaluatieformulier opzetten met getalsvalidatie, verplichte velden en afgeschermde interne toegang",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "4.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Verdeelt een intern Microsoft Forms-onderzoek in overzichtelijke secties en stelt alle benodigde vragen in als Verplicht.",
      "Voegt numerieke invoervalidatie (1–10) en AVG-organisatiedeling toe aan een formulier en test de uitvoer met een proefinzending.",
      "Breidt een meldingsformulier uit met een vervolgvraag en koppelt de inzendingen direct aan het Microsoft Planner-takenbord."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een eerdere stage-enquête leverde antwoorden op als “ongeveer tien uur” in een cijferveld en werd per ongeluk ook door buitenstaanders ingevuld."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe secties een formulier overzichtelijk houden, hoe beperkingen/validatie schone data afdwingen en welke reactie-instellingen bij interne formulieren horen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Forms-simulator bouwen studenten een stage-evaluatie in twee secties, stellen getalsvalidatie (1–40 uur) in en vergrendelen het formulier op alleen interne medewerkers."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken wanneer je “Naam vastleggen” aan- of juist uitzet (anonieme feedback versus officiële aanmelding)."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen hun validatieregels en interne toegangsinstelling in de voorbeeldmodus en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Forms met Secties & Validatie",
        "tekst": "Deel langere formulieren op met \"+ Sectie\", valideer cijfervelden en beperk interne enquêtes tot \"Alleen binnen organisatie\"."
      },
      {
        "titel": "Secties & getalvalidatie",
        "tekst": "Verdeel langere formulieren met + Sectie toevoegen in logische blokken en stel bij cijfervragen validatie (bijv. 1–10) plus Verplicht in."
      },
      {
        "titel": "Organisatiedeling & Voorbeeld testen",
        "tekst": "Beperk het formulier via Delen tot \"Alleen personen binnen organisatie\", open Voorbeeld om een geldig testantwoord in te vullen en klik op Verzenden."
      }
    ],
    "docenttips": "Laat studenten bij het testen expres een ongeldige waarde (bijv. 99 uur of tekst) invoeren zodat ze zelf zien dat hun validatie echt werkt.",
    "bpvReflectie": [
      "Hoe verhoogt het indelen in secties met validatie de kwaliteit van binnengekomen antwoorden?",
      "Waarom test je een intern formulier altijd eerst zelf via Voorbeeld voordat je de link deelt?"
    ],
    "missions": [
      {
        "id": "n3-onenote-forms-planner-w2-m1",
        "title": "Opdracht 1: Intern formulier opdelen in 2 secties met verplichte vragen",
        "engine": "productivity",
        "briefing": "Bouw in Microsoft Forms een intern medewerkersonderzoek: voeg een tweede sectie toe (\"+ Sectie\"), voeg een vraag toe (≥2 vragen) en zet alle vragen op \"Verplicht\".",
        "hint": "Klik op \"+ Nieuwe toevoegen\" voor + Sectie en + Vraag toevoegen, en zet elke vraag op \"Verplicht\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Formulier opgedeeld in minimaal 2 secties met ≥2 vragen"
          },
          {
            "id": "c2",
            "label": "Alle vragen ingesteld op Verplicht"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Stage- en Werkplekevaluatie — Havenkwartier",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Op welke afdeling loop je dit blok stage?",
                "qType": "choice",
                "options": [
                  "Servicedesk",
                  "Klantcontact",
                  "Projectbureau"
                ],
                "required": false,
                "validation": "",
                "branchTo": ""
              }
            ],
            "shareScope": "anyone",
            "previewSubmitted": false,
            "linkedToPlanner": false
          },
          "checks": {
            "c1": {
              "type": "formsQuestions",
              "minCount": 2,
              "minSections": 2
            },
            "c2": {
              "type": "formsQuestions",
              "minCount": 2,
              "requireAllRequired": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Intern formulier opdelen in 2 secties met verplichte vragen): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w2-m2",
        "title": "Opdracht 2: Invoervalidatie en AVG-organisatiedeling configureren",
        "engine": "productivity",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek helpt een gestructureerde werkwijze rond “Invoervalidatie en AVG-organisatiedeling configureren” om afspraken, feedback en acties scherp te houden. Zet op vraag 1 \"Validatie (1–10)\" aan, beperk delen tot \"Alleen binnen organisatie delen\" en test je formulier door \"Voorbeeld\" te openen, een geldig getal in te vullen en op \"Verzenden\" te klikken.",
        "hint": "Klik bij vraag 1 op \"⋯ Validatie / Vertakking\" voor Validatie (1–10), open bovenaan \"Verzamelen van antwoorden\" voor \"Alleen personen in mijn organisatie\", open daarna \"Voorbeeld\", vul een geldig testantwoord in (1–10) en klik op \"Verzenden\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Validatie (1–10) actief"
          },
          {
            "id": "c2",
            "label": "Alleen binnen organisatie én getest via Voorbeeld → Verzenden"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Tussentijdse BPV-Beoordeling (Intern)",
            "sections": 2,
            "questions": [
              {
                "id": "q1",
                "text": "Welk rapportcijfer (1–10) geef je de begeleiding op je afdeling?",
                "qType": "text",
                "required": true,
                "validation": "",
                "branchTo": ""
              },
              {
                "id": "q2",
                "text": "Welke begeleidingstip wil je meegeven voor de volgende periode?",
                "qType": "text",
                "required": false,
                "validation": "",
                "branchTo": ""
              }
            ],
            "shareScope": "anyone",
            "previewSubmitted": false,
            "linkedToPlanner": false
          },
          "checks": {
            "c1": {
              "type": "formsQuestions",
              "minCount": 1,
              "requireValidation": true
            },
            "c2": {
              "type": "formsShare",
              "scope": "org",
              "previewSubmitted": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Invoervalidatie en AVG-organisatiedeling configureren): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w2-m3",
        "title": "Opdracht 3: Antwoorden direct koppelen aan Planner-takenbord",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding op je stageplek helpt een gestructureerde werkwijze rond “Antwoorden direct koppelen aan Planner-takenbord” om afspraken, feedback en acties scherp te houden. Voeg een vervolgvraag toe (≥2 vragen) en activeer \"Resultaten koppelen aan Planner\" zodat inkomende meldingen direct als taak zichtbaar zijn.",
        "hint": "Voeg een vraag toe via \"+ Nieuwe toevoegen\" en open bovenaan \"Verzamelen van antwoorden\" (of tab Antwoorden) voor \"Resultaten koppelen aan Planner\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Vervolgvraag toegevoegd (minimaal 2 vragen in het formulier)"
          },
          {
            "id": "c2",
            "label": "Forms-resultaten gekoppeld aan Microsoft Planner"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "IT-Storingsmeldingen — Servicedesk Westpoort",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "In welk lokaal of op welke werkplek treedt de storing op?",
                "qType": "text",
                "required": true,
                "validation": "",
                "branchTo": ""
              }
            ],
            "shareScope": "org",
            "previewSubmitted": false,
            "linkedToPlanner": false
          },
          "checks": {
            "c1": {
              "type": "formsQuestions",
              "minCount": 2
            },
            "c2": {
              "type": "formsShare",
              "linkedToPlanner": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Antwoorden direct koppelen aan Planner-takenbord): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      }
    ]
  },
  {
    "id": "n3-onenote-forms-planner-w3",
    "level": 3,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 3,
    "isExam": false,
    "title": "Projectplanning opzetten met Planner-buckets, checklists en deadlines",
    "subtitle": "Een evenementenplanning verdelen in buckets, subtaken en toewijzingen met realistische vervaldatums en voortgangslabels",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "5.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Structureert een teamproject in logische Planner-buckets per fase of discipline (Voorbereiding, Uitvoering, Communicatie).",
      "Werkt taakkaarten uit met prioriteit, vervaldatum, kleurlabels, eigenaar en concrete checklist-subtaken.",
      "Breidt een projectsprint uit met meerdere nieuwe Planner-taken en voorziet projectkaarten direct van een eigenaar en einddatum."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een open dag op de campus nadert en alle acties staan in één ongestructureerde lijst zonder prioriteit of deadlines; we brengen overzicht aan met Planner."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het opzetten van buckets, prioriteiten (Dringend/Belangrijk), kleurlabels en checklists op taakkaarten in Microsoft Planner."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten richten in de Planner-simulator het evenementenbord in met drie buckets, maken vijf complete taakkaarten met deadlines en subtaken en wijzen teamleden toe."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom te grote container-taken (“Evenement regelen”) niet werken en hoe subtaken op een checklist werk behapbaar maken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren buckets, deadlines, labels en toewijzingen en bewaren Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Projectplanning in Planner",
        "tekst": "Maak per projectfase een bucket (bijv. Voorbereiding, Uitvoering, Oplevering) met eigenaren, deadlines en checklists."
      },
      {
        "titel": "Buckets, checklists & deadlines",
        "tekst": "Richt aparte Planner-buckets in per projectfase, vul per kaart eigenaar en einddatum in en splits groot werk op in afvinkbare checklist-items."
      },
      {
        "titel": "Overzicht bewaren",
        "tekst": "Werk kaarten dagelijks bij van Te doen → Bezig → Afgerond zodat je projectleider direct ziet welke taken op schema liggen."
      }
    ],
    "docenttips": "Wijs op het verschil tussen één eigenaar per taak en “iedereen toevoegen”: als zes mensen aan één kaart hangen, voelt niemand zich eindverantwoordelijk.",
    "bpvReflectie": [
      "Hoe voorkomt een bucket-indeling per projectfase dat taken door elkaar lopen?",
      "Wanneer splits je één grote taak liever op in checklist-subtaken binnen dezelfde kaart?"
    ],
    "missions": [
      {
        "id": "n3-onenote-forms-planner-w3-m1",
        "title": "Opdracht 1: Projectbuckets aanmaken voor Voorbereiding en Oplevering",
        "engine": "productivity",
        "briefing": "Voor de komende open dag op de campus verdelen we alle acties over duidelijke projectfasen. Richt op Microsoft Planner twee nieuwe projectbuckets in: \"Voorbereiding\" en \"Oplevering\".",
        "hint": "Gebruik \"+ Bucket toevoegen\" (rechts naast de kolommen) twee keer op het Planner-bord.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bucket Voorbereiding aangemaakt"
          },
          {
            "id": "c2",
            "label": "Bucket Oplevering aangemaakt"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "buckets": [
              {
                "id": "todo",
                "name": "Te doen"
              },
              {
                "id": "doing",
                "name": "Uitvoering"
              },
              {
                "id": "done",
                "name": "Afgerond"
              }
            ],
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Bewegwijzering en plattegrond Open Dag",
                "assignee": "K. Benali",
                "dueDate": "2026-06-25",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Overleg",
                  "Controle"
                ],
                "notes": "Route van hoofdingang naar werkplaatsen uittekenen.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Borden reserveren bij facilitair",
                    "done": true
                  },
                  {
                    "id": "ck2",
                    "text": "QR-bordjes printen",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Catering en ontvangstbalie afstemmen",
                "assignee": "E. de Jong",
                "dueDate": "2026-06-27",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Koffie, thee en lunchpakketten voor 250 bezoekers.",
                "checklist": [
                  {
                    "id": "ck3",
                    "text": "Offerte cateraar goedgekeurd",
                    "done": true
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerBucket",
              "nameIncludes": "voorbereiding"
            },
            "c2": {
              "type": "plannerBucket",
              "nameIncludes": "oplevering"
            }
          },
          "completionSummary": "Goed uitgevoerd (Projectbuckets aanmaken voor Voorbereiding en Oplevering): zo breng je heldere procesfases aan op het teambord zodat iedereen direct de werkstroom ziet."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w3-m2",
        "title": "Opdracht 2: Taak inrichten met eigenaar, deadline en afgevinkte checklist",
        "engine": "productivity",
        "briefing": "Bewerk de taakkaart \"Standinrichting Techniekplein\": wijs een eigenaar toe, stel een einddatum in, vink alle checklist-items af en verplaats naar \"Bezig\".",
        "hint": "Selecteer \"Standinrichting Techniekplein\" → vul eigenaar + einddatum + bucket Bezig in → vink checklist af → Taak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Eigenaar én einddatum toegewezen aan de taakkaart"
          },
          {
            "id": "c2",
            "label": "Alle checklist-items afgevinkt en de taakkaart verplaatst naar Bezig"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "buckets": [
              {
                "id": "todo",
                "name": "Te doen"
              },
              {
                "id": "doing",
                "name": "Bezig"
              },
              {
                "id": "done",
                "name": "Afgerond"
              }
            ],
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Standinrichting Techniekplein",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Stage",
                  "Controle"
                ],
                "notes": "Demo-opstelling met twee laptops, verlengkabels en ROCvA-banners.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Stroompunten in hal gecontroleerd",
                    "done": false
                  },
                  {
                    "id": "ck2",
                    "text": "Banners en folders klaargezet",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "done",
                "title": "Uitnodigingen scholen verzonden",
                "assignee": "R. Visser",
                "dueDate": "2026-06-18",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Alle decanen hebben het programma ontvangen.",
                "checklist": [
                  {
                    "id": "ck3",
                    "text": "Mailinglijst gecontroleerd",
                    "done": true
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerCard",
              "cardId": "k1",
              "requireAssignee": true,
              "requireDueDate": true
            },
            "c2": {
              "type": "plannerCard",
              "cardId": "k1",
              "bucketId": "doing",
              "requireAllChecklistDone": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Taak inrichten met eigenaar, deadline en afgevinkte checklist): daarmee ligt elke taak vast met duidelijke eigenaar, checklist en einddatum."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w3-m3",
        "title": "Opdracht 3: Uitbreiden van de sprint met 2 nieuwe projecttaken",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding op je stageplek helpt een gestructureerde werkwijze rond “Uitbreiden van de sprint met 2 nieuwe projecttaken” om afspraken, feedback en acties scherp te houden. Voeg 2 nieuwe taken toe aan het evenementenbord (minimaal 3 taken totaal) en wijs aan een projecttaak direct een eigenaar en einddatum toe.",
        "hint": "Klik twee keer op \"+ Taak toevoegen\" en vul daarna bij de nieuwe taak een eigenaar en einddatum in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sprint uitgebreid met 2 nieuwe taken (minimaal 3 taken totaal)"
          },
          {
            "id": "c2",
            "label": "Eigenaar en einddatum toegewezen aan een projecttaak"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "buckets": [
              {
                "id": "todo",
                "name": "Te doen"
              },
              {
                "id": "doing",
                "name": "Bezig"
              },
              {
                "id": "done",
                "name": "Afgerond"
              }
            ],
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Vrijwilligersrooster Open Dag samenstellen",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Student-ambassadeurs indelen op ochtend- en middagblok.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Aanmeldingen per klas verzamelen",
                    "done": false
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerCard",
              "minCards": 3
            },
            "c2": {
              "type": "plannerCard",
              "requireAssignee": true,
              "requireDueDate": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Uitbreiden van de sprint met 2 nieuwe projecttaken): daarmee ligt elke taak vast met duidelijke eigenaar, checklist en einddatum."
        }
      }
    ]
  },
  {
    "id": "n3-onenote-forms-planner-w4",
    "level": 3,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 4,
    "isExam": false,
    "title": "Knelpunten en achterstallige taken opsporen in Planner",
    "subtitle": "Overbelaste teamleden en verlopen deadlines herkennen op het takenbord en de werkverdeling tijdig bijsturen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "1.1 (Niveau B)",
      "5.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Spoort een verlopen knelpunt-taak in de kolom Te doen op, herplant de einddatum met een eigenaar en zet deze actief in Bezig.",
      "Rondt een goedgekeurde achterstallige spoedtaak op het Planner-bord gecontroleerd af door de checklist af te vinken en naar Afgerond te verplaatsen.",
      "Legt leerpunten en een concreet verbetervoorstel uit de knelpuntanalyse vast op een gemarkeerde OneNote-pagina (Tag: Belangrijk)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Eén collega blijkt zes urgente taken tegelijk te hebben waarvan er twee al te laat zijn, terwijl een andere collega nog ruimte heeft; via de filterweergave zie je dit in tien seconden."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je in Planner schakelt tussen groepering op Bucket, Toegewezen aan en Voortgang en hoe je achterstallige taken filtert en herverdeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Planner-simulator analyseren studenten een scheefgelopen projectbord, filteren achterstallige kaarten, herverdelen twee taken naar een vrij teamlid en passen deadlines aan."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je op een vakopleiding of stage professioneel en collegiaal bespreekt dat een taak dreigt uit te lopen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of de werkbelasting in balans is en er geen onbeheerde verlopen taken meer staan en ronden Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Knelpunten & Verlopen taken",
        "tekst": "Kaarten met een rode rand zijn verlopen! Pak deze direct op, wijs een eigenaar toe en verplaats ze uit Te doen."
      },
      {
        "titel": "Verlopen taken signaleren",
        "tekst": "Filter op achterstallige (rode) deadlines in Te doen, wijs direct een beschikbare collega toe en verplaats de kaart naar Bezig of Afgerond."
      },
      {
        "titel": "Werkdruk in balans houden",
        "tekst": "Controleer per teamlid hoeveel kaarten openstaan voordat je nieuwe taken toewijst; zo voorkom je opstoppingen vlak voor oplevering."
      }
    ],
    "docenttips": "Laat studenten eerst de grafiek-/overzichtsstand bekijken voordat ze schuiven — zo leren ze sturen op feiten in plaats van op gevoel.",
    "bpvReflectie": [
      "Hoe herken je in Microsoft Planner snel waar de knelpunten in een team zitten?",
      "Welke actie onderneem je als één collega vijf verlopen taken tegelijk heeft?"
    ],
    "missions": [
      {
        "id": "n3-onenote-forms-planner-w4-m1",
        "title": "Opdracht 1: Verlopen knelpunt-taak direct oppakken en herplannen",
        "engine": "productivity",
        "briefing": "De taakkaart staat rood gemarkeerd als \"Verlopen\" in \"Te doen\"! Wijs direct een eigenaar en nieuwe einddatum toe en verplaats de taakkaart naar \"Bezig\" zodat er geen verlopen taken meer stil liggen in Te doen.",
        "hint": "Selecteer de rode verlopen taak, kies eigenaar + nieuwe datum + bucket \"Bezig\" en klik Taak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Geen verlopen taken meer stil in bucket Te doen"
          },
          {
            "id": "c2",
            "label": "De knelpunt-taak toegewezen en in uitvoering gezet"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "SPOED: Klantofferte versturen",
                "assignee": "",
                "dueDate": "2026-05-01",
                "overdue": true,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "Klant wacht op herziene offerte; herverdelen omdat oorspronkelijke eigenaar ziek is.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Prijzen checken",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Levertijden navragen bij groothandel",
                "assignee": "T. Hendriks",
                "dueDate": "2026-06-28",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Bevestiging verwacht voor 15:00 uur.",
                "checklist": [
                  {
                    "id": "ck2",
                    "text": "Mail verstuurd naar leverancier",
                    "done": true
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerNoOverdueInTodo"
            },
            "c2": {
              "type": "plannerCard",
              "cardId": "k1",
              "bucketId": "doing",
              "requireAssignee": true,
              "requireDueDate": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Verlopen knelpunt-taak direct oppakken en herplannen): daarmee voorkom je dat verlopen taken ongemerkt blijven liggen en houd je de teamplanning realistisch."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w4-m2",
        "title": "Opdracht 2: Knelpunt volledig afronden met checklistcontrole",
        "engine": "productivity",
        "briefing": "De achterstallige factuurcorrectie is inmiddels inhoudelijk goedgekeurd door de teamleider. Open de spoedkaart op het Planner-bord, vink de controle-subtaak af en verplaats de kaart naar \"Afgerond\".",
        "hint": "Selecteer de spoedkaart \"Knelpunt: Factuurcorrectie\", vink de controle-subtaak af en zet de bucket op \"Afgerond\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Controle-subtaak op de spoedkaart afgevinkt"
          },
          {
            "id": "c2",
            "label": "De spoedkaart verplaatst naar bucket Afgerond"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Knelpunt: Factuurcorrectie",
                "assignee": "Sanne",
                "dueDate": "2026-05-02",
                "overdue": true,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "Creditnota opgesteld na akkoord financiële administratie.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Akkoord manager",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "done",
                "title": "Debiteurenlijst week 23 bijgewerkt",
                "assignee": "N. Yilmaz",
                "dueDate": "2026-06-19",
                "overdue": false,
                "priority": "low",
                "labels": [
                  "Controle"
                ],
                "notes": "Gecontroleerd met boekhouding.",
                "checklist": [
                  {
                    "id": "ck2",
                    "text": "Export opgeslagen op SharePoint",
                    "done": true
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerCard",
              "cardId": "k1",
              "requireAllChecklistDone": true
            },
            "c2": {
              "type": "plannerCard",
              "cardId": "k1",
              "bucketId": "done"
            }
          },
          "completionSummary": "Goed uitgevoerd (Knelpunt volledig afronden met checklistcontrole): daarmee ligt elke taak vast met duidelijke eigenaar, checklist en einddatum."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w4-m3",
        "title": "Opdracht 3: Leerpunten uit knelpuntanalyse vastleggen in OneNote",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding op je stageplek helpt een gestructureerde werkwijze rond “Leerpunten uit knelpuntanalyse vastleggen in OneNote” om afspraken, feedback en acties scherp te houden. Schakel naar OneNote, maak een pagina \"Knelpuntanalyse\" aan met minimaal 35 tekens verbetervoorstel en markeer met \"Tag: Belangrijk\".",
        "hint": "OneNote → + Pagina \"Knelpuntanalyse\" → tekst schrijven → Tag: Belangrijk.",
        "checklist": [
          {
            "id": "c1",
            "label": "Pagina Knelpuntanalyse aangemaakt met verbetervoorstel (≥35 tekens)"
          },
          {
            "id": "c2",
            "label": "Knelpuntanalyse gemarkeerd met Tag: Belangrijk"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Evaluatie & Verbetering — Havenkwartier",
            "sections": [
              {
                "id": "sec1",
                "name": "Sprintterugblik",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Werkdrukmeting Week 23",
                    "content": "Twee collega’s hadden zes urgente taken tegelijk openstaan door ontbrekende weekstart-triage.",
                    "tags": [],
                    "meetingLinked": false
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "onenotePage",
              "titleIncludes": "knelpunt",
              "contentMinLength": 35
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "knelpunt",
              "tag": "Belangrijk"
            }
          },
          "completionSummary": "Goed uitgevoerd (Leerpunten uit knelpuntanalyse vastleggen in OneNote): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      }
    ]
  },
  {
    "id": "n3-onenote-forms-planner-w5",
    "level": 3,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Productiviteit Niveau 3: Klantproject organiseren",
    "subtitle": "Een complete projectworkflow opzetten: OneNote-notulen met tags, gevalideerd Forms-intakeformulier en een strak Planner-takenbord",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "3.1 (Niveau B)",
      "5.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Organiseert zelfstandig klantprojectnotulen in een nieuwe OneNote-sectie met gekoppelde vergaderdetails en actiepunt-tag.",
      "Bouwt een intern beveiligd Microsoft Forms-intakeformulier met meerdere secties, verplichte vragen, invoervalidatie (1–10) en Planner-koppeling.",
      "Lost een achterstallig knelpunt op het Microsoft Planner-bord volledig op met eigenaar, datum, afgevinkte checklist en verplaatsing naar Afgerond (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef Productiviteit Niveau 3: als projectcoördinator breng je OneNote, Forms en Planner samen voor een nieuw klanttraject."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de samenhang van de drie praktijksimulaties en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten voeren 50 minuten zelfstandig de Praktijkproef uit over OneNote (notulensjabloon & tags), Forms (secties, validatie & interne toegang) en Planner (buckets & knelpuntherstel)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de Praktijkproef bespreken studenten hoe zij deze keten van noteren, uitvragen en plannen kunnen inzetten tijdens hun afstudeer- of BPV-project."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in via Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N3 Klantproject",
        "tekst": "Organiseer het volledige klantproject over OneNote (notulen), Forms (validatie + org-share) en Planner (knelpunt oplossen)."
      },
      {
        "titel": "OneNote + Forms koppelen",
        "tekst": "Maak de sectie Klantproject met vergaderdetails en Tag: Taak (Ctrl+1), en bouw een Forms-intake met ≥2 secties, validatie en Planner-koppeling."
      },
      {
        "titel": "Planner-knelpunt oplossen",
        "tekst": "Los achterstallige kaarten op het Planner-bord op door eigenaar, datum en subtaken bij te werken en de taak naar Afgerond te verplaatsen."
      }
    ],
    "docenttips": "Wijs studenten op de duidelijke modus-tabs in de productiviteitssimulator zodat ze geen van de drie onderdelen (OneNote, Forms, Planner) overslaan.",
    "bpvReflectie": [
      "Hoe houd je als vakspecialist op MBO Niveau 3 overzicht over notulen, klantinput en taakdeadlines?",
      "Wat werkt het best om collega’s actief te laten meewerken in een gezamenlijk Planner-bord?"
    ],
    "missions": [
      {
        "id": "n3-onenote-forms-planner-w5-m1",
        "title": "Praktijkproef 1: Projectnotulen met vergaderdetails en tag in OneNote",
        "engine": "productivity",
        "briefing": "Voor de eindoplevering op je stageplek helpt een gestructureerde werkwijze rond “Praktijkproef 1: Projectnotulen met vergaderdetails en tag in OneNote” om afspraken, feedback en acties scherp te houden. Maak in OneNote een sectie \"Klantproject\" aan, koppel vergaderdetails en markeer de pagina met \"Tag: Taak\".",
        "hint": "OneNote → + Sectie \"Klantproject\" → Vergaderdetails koppelen + Tag: Taak.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie Klantproject aangemaakt in OneNote"
          },
          {
            "id": "c2",
            "label": "Vergaderdetails gekoppeld en gemarkeerd met Tag: Taak"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "checks": {
            "c1": {
              "type": "onenoteSection",
              "nameIncludes": "klantproject"
            },
            "c2": {
              "type": "onenotePage",
              "tag": "Taak",
              "meetingLinked": true
            }
          },
          "onenote": {
            "notebookName": "Projectnotitieblok Havenkwartier 2026",
            "sections": [
              {
                "id": "sec1",
                "name": "Overleg & Intake",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Kick-off notulen projectteam",
                    "content": "Afspraken over opleverdata, klantcontact en documentbeheer.",
                    "tags": [],
                    "meetingLinked": false
                  }
                ]
              }
            ]
          },
          "completionSummary": "Volledige verslaglegging! Gekoppelde vergaderdetails en taaktags maken je OneNote-notulen direct uitvoerbaar voor het projectteam."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w5-m2",
        "title": "Praktijkproef 2: Klantintake-formulier met secties, validatie & koppeling",
        "engine": "productivity",
        "briefing": "Voor de eindoplevering op je stageplek helpt een gestructureerde werkwijze rond “Praktijkproef 2: Klantintake-formulier met secties, validatie & koppeling” om afspraken, feedback en acties scherp te houden. Bouw in Microsoft Forms een formulier met ≥2 secties, ≥2 verplichte vragen, getalvalidatie (1–10), deelbereik organisatie én koppeling aan Planner.",
        "hint": "Gebruik + Nieuwe toevoegen (+ Sectie / + Vraag), Verplicht, \"⋯ Validatie / Vertakking\" → Validatie (1–10), en bovenaan Verzamelen van antwoorden (Alleen personen in mijn organisatie + Resultaten koppelen aan Planner).",
        "checklist": [
          {
            "id": "c1",
            "label": "Forms met 2 secties, verplichte vragen en validatie"
          },
          {
            "id": "c2",
            "label": "Organisatiedeling en Planner-koppeling actief"
          }
        ],
        "config": {
          "initialTool": "forms",
          "checks": {
            "c1": {
              "type": "formsQuestions",
              "minCount": 2,
              "minSections": 2,
              "requireValidation": true,
              "requireAllRequired": true
            },
            "c2": {
              "type": "formsShare",
              "scope": "org",
              "linkedToPlanner": true
            }
          },
          "forms": {
            "title": "Klantintake & Tevredenheidsmeting Havenkwartier",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Welk rapportcijfer (1–10) geeft u onze oplevering?",
                "qType": "text",
                "required": false,
                "validation": "",
                "branchTo": ""
              }
            ],
            "shareScope": "anyone",
            "previewSubmitted": false,
            "linkedToPlanner": false
          },
          "completionSummary": "Doordachte intake! Secties, validatie en Planner-koppeling zorgen voor schone klantdata die direct als actie wordt opgepakt."
        }
      },
      {
        "id": "n3-onenote-forms-planner-w5-m3",
        "title": "Praktijkproef 3: Knelpunt op Planner-bord oplossen en afronden",
        "engine": "productivity",
        "briefing": "Los de verlopen taak op in Planner: wijs eigenaar en datum toe, vink de checklist af en verplaats naar \"Afgerond\".",
        "hint": "Selecteer de taakkaart → eigenaar + datum + subtaken afvinken + bucket Afgerond → Taak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Geen verlopen taken meer stil in Te doen"
          },
          {
            "id": "c2",
            "label": "Eigenaar, einddatum, checklist afgerond en naar Afgerond verplaatst"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Klantpresentatie opleveren",
                "assignee": "",
                "dueDate": "",
                "overdue": true,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "Eindpresentatie voor stuurgroep Havenkwartier klaarmaken.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Eindcheck doen",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Samenvatting klantfeedback opstellen",
                "assignee": "M. de Groot",
                "dueDate": "2026-06-29",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Resultaten uit Forms-intake verwerken.",
                "checklist": [
                  {
                    "id": "ck2",
                    "text": "Top 3 verbeterpunten genoteerd",
                    "done": true
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerNoOverdueInTodo"
            },
            "c2": {
              "type": "plannerCard",
              "cardId": "k1",
              "bucketId": "done",
              "requireAssignee": true,
              "requireDueDate": true,
              "requireAllChecklistDone": true
            }
          },
          "completionSummary": "Knelpunt opgelost! Door achterstallige taken te herverdelen en af te ronden houd je de projectplanning gezond."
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
