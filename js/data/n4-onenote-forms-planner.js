(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-onenote-forms-planner-w1",
    "level": 4,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 1,
    "isExam": false,
    "title": "Microsoft Forms ontwerpen met vertakkingslogica (branching)",
    "subtitle": "Een dynamisch meldings- en intakeformulier bouwen waarbij antwoorden automatisch naar de juiste vervolgsectie leiden zonder dode paden",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education",
      "MBO Raad 3.1 & 5.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt een dynamisch Microsoft Forms-intakeformulier met meerdere secties, verplichte vragen en voorwaardelijke vertakkingslogica (Branching).",
      "Valideert numerieke invoer (1–10), beperkt de deling AVG-veilig tot de organisatie en test alle vertakkingspaden via Voorbeeld → Verzenden.",
      "Koppelt een vertakt Forms-meldingsformulier direct aan Microsoft Planner zodat urgente meldingen automatisch een opvolgtaak aanmaken."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een facilitair meldingsformulier stelt 28 vragen waarvan er 20 niet relevant zijn voor een simpele sleutelaanvraag, waardoor medewerkers halverwege afhaken."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent tekent een vertakkingsschema op het bord en demonstreert Vertakking toevoegen in Microsoft Forms inclusief het juiste eindpunt per sectie."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Forms-simulator een intakeformulier met drie takken (Storing, Aanvraag, Klacht), koppelen de vertakkingsregels en testen elk pad in de voorbeeldmodus."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom je na de laatste vraag van een tak expliciet “Einde van formulier” kiest — anders ziet de invuller alsnog de volgende irrelevante sectie!"
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle drie paden foutloos zonder lus naar het einde lopen en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Forms Vertakkingslogica (Branching)",
        "tekst": "Verdeel vervolgvragen over meerdere secties en stel via \"⋯ Validatie / Vertakking\" per vraag een vertakking in zodat gebruikers alleen relevante vragen zien."
      },
      {
        "titel": "Validatie, AVG-deling & testinzending",
        "tekst": "Combineer verplichte velden met getalvalidatie (1–10), deel alleen binnen de organisatie en doorloop alle paden via Voorbeeld → Verzenden."
      },
      {
        "titel": "Spoedmeldingen koppelen aan Planner",
        "tekst": "Activeer bij \"Verzamelen van antwoorden\" (of tab Antwoorden) \"Resultaten koppelen aan Planner\" zodat kritieke meldingen direct op het taakbord verschijnen."
      }
    ],
    "docenttips": "Laat studenten eerst de vertakking op papier als simpel stroomdiagram schetsen (3 minuten); dat halveert de foutkans tijdens het bouwen in Forms.",
    "bpvReflectie": [
      "Waarom leidt vertakkingslogica (branching) tot hogere invulpercentages en minder foutieve meldingen?",
      "Hoe voorkom je zogenoemde \"dode paden\" als je een vertakt formulier test?"
    ],
    "missions": [
      {
        "id": "n4-onenote-forms-planner-w1-m1",
        "title": "Opdracht 1: Dynamisch intakeformulier met vertakkingslogica bouwen",
        "engine": "productivity",
        "briefing": "Bouw in Microsoft Forms een dynamisch meldingsformulier: voeg een tweede sectie toe, maak minimaal 2 verplichte vragen aan en activeer \"Vertakking instellen\" op vraag 1.",
        "hint": "+ Nieuwe toevoegen (+ Sectie / + Vraag toevoegen) → zet vragen op Verplicht → klik op vraag 1 op \"⋯ Validatie / Vertakking\" → \"Vertakking instellen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 secties en ≥2 verplichte vragen ingericht"
          },
          {
            "id": "c2",
            "label": "Vertakkingslogica (Branching) geactiveerd op vraag 1"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Facilitair Meldingsformulier — Amstel Advies",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Welk type melding wilt u indienen?",
                "qType": "choice",
                "options": [
                  "Storing werkplek / gebouw",
                  "Sleutel- of pasaanvraag",
                  "Klacht dienstverlening"
                ],
                "required": false,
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
              "minCount": 2,
              "minSections": 2,
              "requireAllRequired": true
            },
            "c2": {
              "type": "formsQuestions",
              "minCount": 1,
              "requireBranching": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Dynamisch intakeformulier met vertakkingslogica bouwen): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w1-m2",
        "title": "Opdracht 2: Branching-paden testen en AVG-deling beperken",
        "engine": "productivity",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Branching-paden testen en AVG-deling beperken” om afspraken, feedback en acties scherp te houden. Stel getalvalidatie (1–10) in op vraag 1, zet het formulier op \"Alleen binnen organisatie delen\" en test de vertakking door \"Voorbeeld\" te openen, een testantwoord (1–10) in te vullen en op \"Verzenden\" te klikken.",
        "hint": "Klik op vraag 1 op \"⋯ Validatie / Vertakking\" voor Validatie (1–10), open bovenaan \"Verzamelen van antwoorden\" voor \"Alleen personen in mijn organisatie\", open daarna \"Voorbeeld\", vul een geldig testantwoord in en klik op \"Verzenden\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Getalvalidatie (1–10) ingesteld op het formulier"
          },
          {
            "id": "c2",
            "label": "AVG-deling beperkt tot organisatie én getest via Voorbeeld → Verzenden"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Facilitair Urgentieformulier — Amstel Advies",
            "sections": 2,
            "questions": [
              {
                "id": "q1",
                "text": "Geef een urgentiescore van 1 (laag) tot 10 (directe actie) voor deze melding.",
                "qType": "text",
                "required": true,
                "validation": "",
                "branchTo": "Sectie 2 (Vervolgvraag)"
              },
              {
                "id": "q2",
                "text": "Op welke verdieping of werkplek doet het probleem zich voor?",
                "qType": "choice",
                "options": [
                  "Begane grond / Receptie",
                  "1e verdieping — Advies",
                  "2e verdieping — Directie & ICT"
                ],
                "required": true,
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
          "completionSummary": "Goed uitgevoerd (Branching-paden testen en AVG-deling beperken): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w1-m3",
        "title": "Opdracht 3: Vertakte meldingen doorzetten naar Planner-keten",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Vertakte meldingen doorzetten naar Planner-keten” om afspraken, feedback en acties scherp te houden. Activeer zowel vertakkingslogica als \"Resultaten koppelen aan Planner\" zodat spoedmeldingen direct een taak triggeren.",
        "hint": "Klik op een vraag op \"⋯ Validatie / Vertakking\" voor Vertakking instellen en open bovenaan \"Verzamelen van antwoorden\" (of tab Antwoorden) voor \"Resultaten koppelen aan Planner\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Vertakkingslogica actief"
          },
          {
            "id": "c2",
            "label": "Koppeling met Microsoft Planner geactiveerd"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Incident- & Spoedintake — Servicedesk Amstel Advies",
            "sections": 2,
            "questions": [
              {
                "id": "q1",
                "text": "Betreft deze melding een kritieke uitval van klantcontact of werkplek?",
                "qType": "choice",
                "options": [
                  "Nee — reguliere aanvraag (SLA 48 uur)",
                  "Ja — kritieke storing (SLA 4 uur)"
                ],
                "required": true,
                "validation": "",
                "branchTo": ""
              },
              {
                "id": "q2",
                "text": "Omschrijf kort de impact voor de afdeling.",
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
              "minCount": 1,
              "requireBranching": true
            },
            "c2": {
              "type": "formsShare",
              "linkedToPlanner": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Vertakte meldingen doorzetten naar Planner-keten): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      }
    ]
  },
  {
    "id": "n4-onenote-forms-planner-w2",
    "level": 4,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 2,
    "isExam": false,
    "title": "Forms-resultaten vertalen naar gestructureerde Planner-acties",
    "subtitle": "Inkomende formuliermeldingen analyseren, prioriteren en omzetten naar opvolgtaken met SLA-deadlines en eigenaren op het Planner-bord",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education",
      "MBO Raad 1.3 & 2.4"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "2.4 (Niveau C)"
    ],
    "leerdoelen": [
      "Richt een prioritaire SLA-bucket in Microsoft Planner in en wijst een urgente storingsmelding direct toe met eigenaar en deadline.",
      "Koppelt een Microsoft Forms SLA-intakeformulier aan Planner en verifieert de geautomatiseerde taakstroom met een proefinzending.",
      "Werkt een verlopen SLA-melding zonder achterstand weg door eigenaar, einddatum en subtaken volledig af te ronden naar Afgerond."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Het nieuwe Forms-meldingsformulier werkt prima, maar de 40 inzendingen blijven ongelezen in een resultatenoverzicht staan zonder dat iemand actie onderneemt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de ketengedachte uit (Intake via Forms → Triage op SLA → Uitvoering op Planner) en toont hoe je prioriteiten en doorlooptijden consistent vertaalt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de productiviteitssimulator beoordelen studenten zes binnengekomen Forms-meldingen, prioriteren urgente SLA-incidenten en maken volledige Planner-actiekaarten met eigenaar en checklist aan."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe organisaties deze handmatige koppeling in Microsoft 365 desgewenst verder automatiseren (bijv. via Power Automate) zodra het proces eenmaal helder is ontworpen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle meldingen met correcte SLA-deadline op het Planner-bord staan en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "SLA-buckets & eigenaarschap",
        "tekst": "Maak aparte kolommen (zoals SLA_Prio1) op het Planner-bord aan en koppel elke urgente melding direct aan een eigenaar en einddatum."
      },
      {
        "titel": "Forms koppelen aan Planner",
        "tekst": "Beperk het intakeformulier tot de organisatie, schakel \"Resultaten koppelen aan Planner\" in en verifieer de stroom via Voorbeeld → Verzenden."
      },
      {
        "titel": "Verlopen SLA-meldingen wegwerken",
        "tekst": "Laat geen verlopen kaarten in Te doen hangen: werk subtaken af en verplaats opgeloste incidenten direct naar Afgerond."
      }
    ],
    "docenttips": "Benadruk dat automatisering een rommelig proces alleen maar sneller rommelig maakt: eerst moet de menselijke triage- en SLA-logica 100% kloppen.",
    "bpvReflectie": [
      "Hoe bewaak je SLA-afspraken (bijv. reactie binnen 24 uur) met een gekoppeld Planner-bord?",
      "Welke rolverdeling spreek je af voor het dagelijks triageren van nieuwe meldingen?"
    ],
    "missions": [
      {
        "id": "n4-onenote-forms-planner-w2-m1",
        "title": "Opdracht 1: SLA-bucket inrichten en inkomende melding prioriteren",
        "engine": "productivity",
        "briefing": "Binnen jouw afdeling op het leerbedrijf helpt een gestructureerde werkwijze rond “SLA-bucket inrichten en inkomende melding prioriteren” om afspraken, feedback en acties scherp te houden. Maak in Planner een bucket \"SLA_Prio1\" aan, wijs de binnengekomen melding \"Storing kassasysteem filiaal West\" toe aan een eigenaar met deadline en verplaats deze naar de nieuwe SLA-bucket.",
        "hint": "+ Bucket \"SLA_Prio1\", selecteer \"Storing kassasysteem filiaal West\", kies bucket SLA_Prio1 + eigenaar + datum → Taak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bucket SLA_Prio1 aangemaakt"
          },
          {
            "id": "c2",
            "label": "De taakkaart toegewezen, gedateerd en in SLA_Prio1 geplaatst"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "buckets": [
              {
                "id": "todo",
                "name": "Nieuwe intake (Forms)"
              },
              {
                "id": "doing",
                "name": "In behandeling"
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
                "title": "Storing kassasysteem filiaal West",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "Binnengekomen via Forms-intake: SLA-reactietijd maximaal 4 uur.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Urgentie bevestigd met filiaalmanager",
                    "done": false
                  },
                  {
                    "id": "ck2",
                    "text": "ICT-monteur ingepland",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Aanvraag extra toegangspas nieuwe collega",
                "assignee": "A. Verhoeven",
                "dueDate": "2026-06-28",
                "overdue": false,
                "priority": "low",
                "labels": [
                  "Overleg"
                ],
                "notes": "Reguliere aanvraag (SLA 48 uur).",
                "checklist": [
                  {
                    "id": "ck3",
                    "text": "Goedkeuring HR ontvangen",
                    "done": true
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerBucket",
              "nameIncludes": "sla"
            },
            "c2": {
              "type": "plannerCard",
              "cardId": "k1",
              "bucketNameIncludes": "sla",
              "requireAssignee": true,
              "requireDueDate": true
            }
          },
          "completionSummary": "Goed uitgevoerd (SLA-bucket inrichten en inkomende melding prioriteren): zo breng je heldere procesfases aan op het teambord zodat iedereen direct de werkstroom ziet."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w2-m2",
        "title": "Opdracht 2: Forms-koppeling en testinzending valideren",
        "engine": "productivity",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Forms-koppeling en testinzending valideren” om afspraken, feedback en acties scherp te houden. Schakel naar Microsoft Forms, koppel de resultaten van het SLA-intakeformulier aan Planner en test de stroom door \"Voorbeeld\" te openen, een testantwoord in te vullen en op \"Verzenden\" te klikken.",
        "hint": "Open in Microsoft Forms \"Verzamelen van antwoorden\" voor \"Resultaten koppelen aan Planner\"; open daarna \"Voorbeeld\", vul een testantwoord in en klik op \"Verzenden\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Microsoft Forms-resultaten gekoppeld aan Planner"
          },
          {
            "id": "c2",
            "label": "Keten getest met een proefinzending via Voorbeeld → Verzenden"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "SLA-Klantmeldingen & Triage — Amstel Advies",
            "sections": 2,
            "questions": [
              {
                "id": "q1",
                "text": "Welke prioriteit heeft deze klantmelding?",
                "qType": "choice",
                "options": [
                  "Prio 2 — Binnen 24 uur",
                  "Prio 1 — Directe escalatie (4 uur)"
                ],
                "required": true,
                "validation": "",
                "branchTo": "Sectie 2 (Vervolgvraag)"
              },
              {
                "id": "q2",
                "text": "Geef het ticket- of klantnummer (zonder persoonsgegevens).",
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
              "type": "formsShare",
              "linkedToPlanner": true
            },
            "c2": {
              "type": "formsShare",
              "previewSubmitted": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Forms-koppeling en testinzending valideren): zo deel je het formulier alleen met de juiste doelgroep en voorkom je dat interne gegevens publiek lekken."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w2-m3",
        "title": "Opdracht 3: Verlopen SLA-melding wegwerken zonder achterstand",
        "engine": "productivity",
        "briefing": "Werk op het Planner-bord de verlopen SLA-melding direct weg: wijs eigenaar + datum toe, vink de subtaken af en verplaats naar \"Afgerond\".",
        "hint": "Selecteer de verlopen taakkaart, vul eigenaar + datum in, vink de checklist af en verplaats de kaart naar \"Afgerond\".",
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
                "title": "SLA-Incident: Levering vertraagd",
                "assignee": "",
                "dueDate": "",
                "overdue": true,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "SLA van 24 uur overschreden; klant direct informeren over nieuwe levertijd.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Klant gebeld",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Weekrapportage SLA-doorlooptijden",
                "assignee": "S. van Dijk",
                "dueDate": "2026-06-29",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Cijfers voor maandagoverleg management.",
                "checklist": [
                  {
                    "id": "ck2",
                    "text": "Forms-export gecontroleerd",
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
          "completionSummary": "Goed uitgevoerd (Verlopen SLA-melding wegwerken zonder achterstand): daarmee voorkom je dat verlopen taken ongemerkt blijven liggen en houd je de teamplanning realistisch."
        }
      }
    ]
  },
  {
    "id": "n4-onenote-forms-planner-w3",
    "level": 4,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 3,
    "isExam": false,
    "title": "Een overdraagbare OneNote-kennisbank opbouwen voor teams",
    "subtitle": "Een gestandaardiseerde afdelingswiki met werkinstructies, zoektags en overdrachtsprotocollen inrichten voor nieuwe medewerkers",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education",
      "MBO Raad 1.3 & 3.2"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "3.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt een gestandaardiseerde OneNote-afdelingswiki met gescheiden secties voor Werkinstructies en Overdracht.",
      "Schrijft een helder, doorzoekbaar overdrachtsprotocol in OneNote en verrijkt dit met Tag: Belangrijk en gekoppelde vergaderdetails.",
      "Borgt periodiek kennisbankonderhoud door de OneNote-pagina te taggen met Taak en een vaste controletaak in Planner in te plannen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Zodra een ervaren medewerker een andere baan krijgt, verdwijnt alle kennis over terugkerende klantaanvragen en storingen uit het team."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het opbouwen van een OneNote-afdelingswiki: startpagina met interne links, vaste pagina-opbouw (Doel, Stappen, Uitzonderingen, Eigenaar/Herzieningsdatum) en tags."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de OneNote-simulator een overdraagbare kennisbank met startindex, drie gestandaardiseerde werkinstructies, interne koppelingen en revisiedata."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe je voorkomt dat een kennisbank veroudert (vaste eigenaar per pagina en halfjaarlijkse reviewdatum)."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen de interne navigatielinks en zoektags van hun kennisbank en bewaren Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Standaardsecties in de teamwiki",
        "tekst": "Structureer de OneNote-kennisbank met gescheiden secties zoals Werkinstructies en Overdracht zodat nieuwe medewerkers direct de weg vinden."
      },
      {
        "titel": "Overdrachtsprotocol & vergaderdetails",
        "tekst": "Schrijf concrete procedures (≥50 tekens), markeer kernregels met Tag: Belangrijk (Ctrl+2) en gebruik \"Vergaderdetails koppelen\"."
      },
      {
        "titel": "Kennisbankonderhoud via Planner",
        "tekst": "Markeer onderhoudspagina’s met Tag: Taak en plan in Microsoft Planner een vaste periodieke controletaak met eigenaar en einddatum."
      }
    ],
    "docenttips": "Laat elke werkinstructiepagina eindigen met “Laatst gecontroleerd door … op …”; dat simpele veld houdt een teamwiki jarenlang betrouwbaar.",
    "bpvReflectie": [
      "Wat maakt een OneNote-kennisbank echt overdraagbaar als een sleutelmedewerker plotseling uitvalt?",
      "Hoe houd je een afdelingswiki actueel zonder dat pagina’s verouderen?"
    ],
    "missions": [
      {
        "id": "n4-onenote-forms-planner-w3-m1",
        "title": "Opdracht 1: Afdelingswiki opzetten met secties Werkinstructies & Overdracht",
        "engine": "productivity",
        "briefing": "Bouw in OneNote een gestandaardiseerde kennisbank voor Amstel Advies: maak de secties \"Werkinstructies\" en \"Overdracht\" aan.",
        "hint": "Voeg links in OneNote beide secties toe via \"+ Sectie\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie Werkinstructies aangemaakt"
          },
          {
            "id": "c2",
            "label": "Sectie Overdracht aangemaakt"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Afdelingswiki — Amstel Advies",
            "sections": [
              {
                "id": "sec1",
                "name": "Startindex & FAQ",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Welkom in de Afdelingswiki",
                    "content": "Doel: alle kernprocedures op één centrale plek met eigenaar en halfjaarlijkse herzieningsdatum.",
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
              "nameIncludes": "werkinstructies"
            },
            "c2": {
              "type": "onenoteSection",
              "nameIncludes": "overdracht"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Afdelingswiki opzetten met secties Werkinstructies & Overdracht): zo orden je notities overzichtelijk per project of stageweek zonder losse papieren aantekeningen."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w3-m2",
        "title": "Opdracht 2: Standaard overdrachtsprotocol schrijven met zoektags",
        "engine": "productivity",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Standaard overdrachtsprotocol schrijven met zoektags” om afspraken, feedback en acties scherp te houden. Maak een pagina \"Protocol_Overdracht\", schrijf een heldere overdrachtsprocedure (≥50 tekens) en voeg zowel \"Tag: Belangrijk\" als \"Vergaderdetails koppelen\" toe.",
        "hint": "Nieuwe pagina → tekst ≥50 tekens → Tag: Belangrijk + Vergaderdetails koppelen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Pagina Protocol_Overdracht geschreven (≥50 tekens)"
          },
          {
            "id": "c2",
            "label": "Tag: Belangrijk én Vergaderdetails gekoppeld"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Afdelingswiki — Amstel Advies",
            "sections": [
              {
                "id": "sec1",
                "name": "Overdracht & Continuïteit",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Sjabloon Werkinstructie",
                    "content": "Vaste opbouw: 1) Doel, 2) Stappenplan, 3) Uitzonderingen, 4) Eigenaar & reviewdatum.",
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
              "titleIncludes": "protocol",
              "contentMinLength": 50
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "protocol",
              "tag": "Belangrijk",
              "meetingLinked": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Standaard overdrachtsprotocol schrijven met zoektags): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w3-m3",
        "title": "Opdracht 3: Onderhoudsactie voor kennisbank inplannen",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Onderhoudsactie voor kennisbank inplannen” om afspraken, feedback en acties scherp te houden. Tag je kennisbankpagina met \"Tag: Taak\" en zet op tabblad Microsoft Planner een controle-taak klaar met eigenaar en einddatum.",
        "hint": "OneNote (Tag: Taak) + Microsoft Planner (+ Taak toevoegen met eigenaar en einddatum).",
        "checklist": [
          {
            "id": "c1",
            "label": "Kennisbank getagd met Taak"
          },
          {
            "id": "c2",
            "label": "Periodieke controle-taak in Planner ingepland"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Afdelingswiki — Amstel Advies",
            "sections": [
              {
                "id": "sec1",
                "name": "Kennisbankbeheer",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Halfjaarlijkse Review Afdelingswiki",
                    "content": "Alle werkinstructies uit Q1/Q2 moeten vóór 1 juli gecontroleerd zijn op actuele AVG- en SLA-regels.",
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
                "name": "In review"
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
                "title": "FAQ Klantcontact controleren op oude links",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Controle"
                ],
                "notes": "Onderdeel van halfjaarlijkse kennisbankronde.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Verouderde procedures markeren",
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
          "completionSummary": "Goed uitgevoerd (Onderhoudsactie voor kennisbank inplannen): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      }
    ]
  },
  {
    "id": "n4-onenote-forms-planner-w4",
    "level": 4,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 4,
    "isExam": false,
    "title": "Knelpuntanalyse en procesverbetering over OneNote, Forms en Planner",
    "subtitle": "Vertragingen, dubbele registraties en kapotte formuliervertakkingen opsporen en het hele ketenproces optimaliseren",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education",
      "MBO Raad 5.1 & 5.3"
    ],
    "digCompRefs": [
      "5.1 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Spoort systeem- en procesfouten op over een volledige keten (kapotte Forms-vertakking, dubbele Planner-taken, verouderde OneNote-procedure).",
      "Analyseert doorlooptijden en werkbelasting om structurele oorzaken van vertraging aan te pakken in plaats van symptomen.",
      "Documenteert en borgt het geoptimaliseerde ketenproces overzichtelijk op een gemarkeerde OneNote-pagina (Tag: Belangrijk)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Klanten klagen dat klachtenformulieren nergens uitkomen, twee collega’s hetzelfde werk dubbel doen en de handleiding in OneNote nog de oude werkwijze beschrijft."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert keten-debugging over Forms, Planner en OneNote: fouten lokaliseren, dubbele registratie schrappen en documentatie synchroon houden met het proces."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de productiviteitssimulator voeren studenten een volledige ketenaudit uit: kapotte vertakking repareren, dubbele/achterstallige Planner-kaarten saneren en de OneNote-procedure updaten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe Niveau 4-professionals met korte procesverbeteringen het werk voor een hele afdeling merkbaar rustiger en foutlozer maken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren dat alle drie ketenschakels foutloos op elkaar aansluiten en ronden Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Procesoptimalisatie over de keten",
        "tekst": "Herstel kapotte formuliervertakkingen, werk verlopen Planner-taken weg en documenteer de verbeterde werkwijze in OneNote."
      },
      {
        "titel": "Knelpuntanalyse over de keten",
        "tekst": "Kijk samen naar Forms-instroom, Planner-achterstanden en OneNote-documentatie om terugkerende fouten bij de bron op te lossen."
      },
      {
        "titel": "Achterstallige taken direct herverdelen",
        "tekst": "Zorg dat geen enkele verlopen kaart blijft hangen in Te doen: wijs eigenaar en realistische datum toe en sluit afgeronde taken met complete checklist."
      }
    ],
    "docenttips": "Moedig studenten aan om de keten als één klantreis door te lopen van begin (invullen Form) tot eind (afvinken taak volgens bijgewerkte OneNote-instructie).",
    "bpvReflectie": [
      "Hoe spoor je dubbele registraties op tussen e-mail, Forms, Planner en OneNote?",
      "Welke procesverbetering levert in jouw organisatie de grootste tijdwinst op?"
    ],
    "missions": [
      {
        "id": "n4-onenote-forms-planner-w4-m1",
        "title": "Opdracht 1: Kapotte formuliervertakking en validatie repareren",
        "engine": "productivity",
        "briefing": "In het bestaande klachtenformulier \"Klachten- & Storingsformulier Klantenservice\" ontbreken zowel getalvalidatie als vertakkingslogica, waardoor meldingen vastlopen. Schakel in Forms \"Validatie (1–10)\", \"Vertakking instellen\" en \"Resultaten koppelen aan Planner\" in.",
        "hint": "Klik op vraag 1 op \"⋯ Validatie / Vertakking\" voor Validatie (1–10) en Vertakking instellen, en open bovenaan \"Verzamelen van antwoorden\" voor \"Resultaten koppelen aan Planner\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Vertakking en validatie op Forms hersteld"
          },
          {
            "id": "c2",
            "label": "Planner-koppeling actief"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Klachten- & Storingsformulier Klantenservice",
            "sections": 2,
            "questions": [
              {
                "id": "q1",
                "text": "Geef een urgentiescore van 1 (laag) tot 10 (kritiek) voor uw klacht.",
                "qType": "text",
                "required": true,
                "validation": "",
                "branchTo": ""
              },
              {
                "id": "q2",
                "text": "Welke afdeling betreft uw klacht?",
                "qType": "choice",
                "options": [
                  "Facturatie & Administratie",
                  "Levering & Logistiek",
                  "Klantenservice"
                ],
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
              "minCount": 1,
              "requireValidation": true,
              "requireBranching": true
            },
            "c2": {
              "type": "formsShare",
              "linkedToPlanner": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Kapotte formuliervertakking en validatie repareren): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w4-m2",
        "title": "Opdracht 2: Achterstallige taken op Planner-bord herverdelen",
        "engine": "productivity",
        "briefing": "Er staat een verlopen blokkade in Te doen. Maak een bucket \"Verbeteracties\" aan, wijs de taakkaart toe aan een collega met datum en verplaats de kaart uit Te doen.",
        "hint": "Maak bucket \"Verbeteracties\" aan en verplaats de taakkaart met eigenaar + datum daarheen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Geen achterstallige taken meer in Te doen"
          },
          {
            "id": "c2",
            "label": "De taakkaart toegewezen in bucket Verbeteracties"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Procesknelpunt: dubbele invoer",
                "assignee": "",
                "dueDate": "",
                "overdue": true,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "Klachten worden nu zowel per mail als in Forms ingevoerd — oorzaak wegnemen.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Analyse",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Oude mail-intake uitfaseren",
                "assignee": "P. Kramer",
                "dueDate": "2026-06-30",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Overleg"
                ],
                "notes": "Auto-reply verwijst door naar nieuwe Forms-link.",
                "checklist": [
                  {
                    "id": "ck2",
                    "text": "Tekst afgestemd met communicatie",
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
              "bucketNameIncludes": "verbeter",
              "requireAssignee": true,
              "requireDueDate": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Achterstallige taken op Planner-bord herverdelen): daarmee voorkom je dat verlopen taken ongemerkt blijven liggen en houd je de teamplanning realistisch."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w4-m3",
        "title": "Opdracht 3: Geoptimaliseerd ketenproces borgen in OneNote",
        "engine": "productivity",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Geoptimaliseerd ketenproces borgen in OneNote” om afspraken, feedback en acties scherp te houden. Documenteer het verbeterde proces op een nieuwe OneNote-pagina \"Procesverbetering\" (≥45 tekens) met \"Tag: Belangrijk\".",
        "hint": "OneNote → + Pagina \"Procesverbetering\" → ≥45 tekens tekst → Tag: Belangrijk.",
        "checklist": [
          {
            "id": "c1",
            "label": "Pagina Procesverbetering met onderbouwing (≥45 tekens) opgeslagen"
          },
          {
            "id": "c2",
            "label": "Procesverbetering gemarkeerd met Tag: Belangrijk"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Ketenaudit & Procesoptimalisatie — Amstel Advies",
            "sections": [
              {
                "id": "sec1",
                "name": "Auditbevindingen Q2",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Oude klachtenstroom (knelpunten)",
                    "content": "Kapotte vertakking in Forms en dubbele registratie tussen mailbox en Planner kostten 3 uur per week.",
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
              "titleIncludes": "proces",
              "contentMinLength": 45
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "proces",
              "tag": "Belangrijk"
            }
          },
          "completionSummary": "Goed uitgevoerd (Geoptimaliseerd ketenproces borgen in OneNote): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      }
    ]
  },
  {
    "id": "n4-onenote-forms-planner-w5",
    "level": 4,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Productiviteit Niveau 4: End-to-end projectketen inrichten",
    "subtitle": "Een volledige werkstroom opleveren: foutloos vertakt Forms-formulier, gebalanceerd Planner-bord zonder achterstand en overdraagbare OneNote-kennisbank",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education",
      "MBO Raad 2.4 & 5.3"
    ],
    "digCompRefs": [
      "2.4 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Levert een gevalideerd en vertakt Microsoft Forms-formulier op met organisatiedeling, Planner-koppeling en geslaagde proefinzending.",
      "Herstelt de balans op het Microsoft Planner-bord door achterstallige taken volledig af te ronden en een Evaluatie-bucket toe te voegen.",
      "Finaliseert een overdraagbare OneNote-kennisbank met een nieuwe eindsectie, gemarkeerd overdrachtsdocument en gekoppelde vergaderdetails (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Productiviteit Niveau 4: als procesontwerper lever je een complete, foutloze werkstroom over Forms, Planner en OneNote op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de geïntegreerde eisen van de Praktijkproef en bevestigt de slaagnorm van ≥ 80% waarmee het printbare A4 PDF-certificaat beschikbaar komt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig door alle ketenmissies in de productiviteitssimulator (vertakt formulier, SLA-triage op Planner, kennisbank-update en ketenvalidatie)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken studenten hoe zij een vergelijkbare digitale keten kunnen voorstellen als verbeteropdracht tijdens hun BPV of afstudeerstage."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% op de Niveau 4 Productiviteit-praktijkproef vullen studenten hun naam in, bewaren of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N4 End-to-End Projectketen",
        "tekst": "Lever een volledig vertakt Forms-formulier, een gebalanceerd Planner-bord zonder achterstand en een overdraagbare OneNote-kennisbank op."
      },
      {
        "titel": "End-to-end keten: Forms → Planner",
        "tekst": "Configureer Forms met ≥2 secties, verplichte vragen, validatie, vertakking, testinzending via Voorbeeld → Verzenden en Planner-koppeling en los alle Planner-achterstanden op."
      },
      {
        "titel": "OneNote-kennisbank finaliseren",
        "tekst": "Richt sectie Kennisbank_Eind in met een complete overdrachtspagina (≥45 tekens), Tag: Belangrijk (Ctrl+2) en gekoppelde vergaderdetails."
      }
    ],
    "docenttips": "Laat studenten bij de Forms-vertakking echt alle antwoordopties één keer in de testmodus doorlopen voordat ze de praktijkproef afronden.",
    "bpvReflectie": [
      "Hoe presenteer je deze geïntegreerde M365-projectketen als advies aan het management?",
      "Welke controle bouw je in zodat de keten ook over een jaar nog foutloos draait?"
    ],
    "missions": [
      {
        "id": "n4-onenote-forms-planner-w5-m1",
        "title": "Praktijkproef 1: Vertakt Forms-formulier met Planner-koppeling opleveren",
        "engine": "productivity",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Praktijkproef 1: Vertakt Forms-formulier met Planner-koppeling opleveren” om afspraken, feedback en acties scherp te houden. Configureer in Microsoft Forms ≥2 secties, ≥2 verplichte vragen, validatie (1–10), vertakkingslogica, organisatiedeling, koppeling aan Planner én een succesvolle testinzending via Voorbeeld → Verzenden.",
        "hint": "Richt secties, verplichte vragen, validatie (1–10) en vertakking in, kies Alleen binnen organisatie + Planner-koppeling en open daarna Voorbeeld om geldige testantwoorden in te vullen en op Verzenden te klikken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Vertakt en gevalideerd formulier (≥2 secties, alle verplicht)"
          },
          {
            "id": "c2",
            "label": "Intern gedeeld, gekoppeld aan Planner én getest via Voorbeeld → Verzenden"
          }
        ],
        "config": {
          "initialTool": "forms",
          "checks": {
            "c1": {
              "type": "formsQuestions",
              "minCount": 2,
              "minSections": 2,
              "requireAllRequired": true,
              "requireValidation": true,
              "requireBranching": true
            },
            "c2": {
              "type": "formsShare",
              "scope": "org",
              "previewSubmitted": true,
              "linkedToPlanner": true
            }
          },
          "forms": {
            "title": "Servicedesk Intake & SLA-escalatie Amstel Advies",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Wat is de prioriteit van uw melding (1 = laag, 10 = kritiek)?",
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
          "completionSummary": "Slimme ketenautomatisering! Vertakte Forms-logica gekoppeld aan Planner zet klantmeldingen direct om in gestructureerde opvolging."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w5-m2",
        "title": "Praktijkproef 2: Gebalanceerd Planner-bord zonder achterstand",
        "engine": "productivity",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Praktijkproef 2: Gebalanceerd Planner-bord zonder achterstand” om afspraken, feedback en acties scherp te houden. Werk op Microsoft Planner de verlopen taak volledig weg (eigenaar + datum + subtaken afgevinkt + naar Afgerond) en maak een bucket \"Evaluatie\" aan.",
        "hint": "Klik rechts op \"+ Bucket toevoegen\" voor \"Evaluatie\" en handel de taakkaart volledig af naar Afgerond.",
        "checklist": [
          {
            "id": "c1",
            "label": "Nul verlopen achterstandstaken meer in Te doen"
          },
          {
            "id": "c3",
            "label": "Bucket \"Evaluatie\" aangemaakt op het Planner-bord"
          },
          {
            "id": "c2",
            "label": "De taakkaart volledig afgerond"
          }
        ],
        "config": {
          "initialTool": "planner",
          "planner": {
            "cards": [
              {
                "id": "k1",
                "bucketId": "todo",
                "title": "Eindoplevering ketenproject",
                "assignee": "",
                "dueDate": "",
                "overdue": true,
                "priority": "urgent",
                "labels": [
                  "Urgent",
                  "Controle"
                ],
                "notes": "Laatste SLA-check vóór livegang van het nieuwe proces.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Goedkeuring",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Overdrachtssessie team plannen",
                "assignee": "J. Vermeulen",
                "dueDate": "2026-06-30",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Overleg"
                ],
                "notes": "Demo van Forms + Planner + OneNote voor de hele afdeling.",
                "checklist": [
                  {
                    "id": "ck2",
                    "text": "Agenda gedeeld in Teams",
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
            "c3": {
              "type": "plannerBucket",
              "nameIncludes": "evaluatie"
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
          "completionSummary": "Proces op orde! Een gebalanceerd Planner-bord zonder achterstallige taken houdt SLA-afspraken en werkdruk onder controle."
        }
      },
      {
        "id": "n4-onenote-forms-planner-w5-m3",
        "title": "Praktijkproef 3: Overdraagbare OneNote-kennisbank finaliseren",
        "engine": "productivity",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf helpt een gestructureerde werkwijze rond “Praktijkproef 3: Overdraagbare OneNote-kennisbank finaliseren” om afspraken, feedback en acties scherp te houden. Maak in OneNote een sectie \"Kennisbank_Eind\" aan, voeg een overdrachtspagina (≥45 tekens) toe met \"Tag: Belangrijk\" en koppel vergaderdetails.",
        "hint": "OneNote → + Sectie \"Kennisbank_Eind\" → tekst ≥45 tekens → Tag: Belangrijk + Vergaderdetails koppelen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie Kennisbank aangemaakt"
          },
          {
            "id": "c2",
            "label": "Overdrachtsdocument compleet met tag en vergaderkoppeling"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "checks": {
            "c1": {
              "type": "onenoteSection",
              "nameIncludes": "kennisbank"
            },
            "c2": {
              "type": "onenotePage",
              "contentMinLength": 45,
              "tag": "Belangrijk",
              "meetingLinked": true
            }
          },
          "onenote": {
            "notebookName": "Kennisbank & Overdracht — Amstel Advies",
            "sections": [
              {
                "id": "sec1",
                "name": "Werkinstructies Q2",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Standaard intakeprocedure",
                    "content": "Korte samenvatting van de dagelijkse ticketverdeling.",
                    "tags": [],
                    "meetingLinked": false
                  }
                ]
              }
            ]
          },
          "completionSummary": "Duurzame kennisborging! Een gestructureerde OneNote-kennisbank met tags en vergaderdetails maakt projecten naadloos overdraagbaar."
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
