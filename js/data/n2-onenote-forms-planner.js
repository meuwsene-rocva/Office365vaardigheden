(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-onenote-forms-planner-w1",
    "level": 2,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 1,
    "isExam": false,
    "title": "Digitaal notitieblok bijhouden in OneNote",
    "subtitle": "Secties en pagina’s aanmaken voor je BPV-logboek met duidelijke dagnotities bij Installatiebedrijf Noordzee",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "3.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Structureert een OneNote-notitieblok overzichtelijk met logische secties en gedateerde pagina’s.",
      "Legt werkafspraken, materiaalmaten en stage-ervaringen gestructureerd vast in duidelijke dagnotities.",
      "Richt een aparte veiligheidssectie met een overzichtspagina voor noodnummers in zodat kritieke werkinfo altijd direct vindbaar is."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We tonen een foto van een volgeplakte werkbank met gele post-its bij Installatiebedrijf Noordzee en bespreken hoeveel klantafspraken zo verloren gaan."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de opbouw van OneNote uit (Notitieblok → Sectie → Pagina) als digitale ringband die automatisch op laptop en telefoon meesynchroniseert."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de OneNote-werkbank van de productiviteitssimulator een BPV-logboek met secties voor Werkbonnen en Leerdoelen en werken drie dagpagina’s netjes uit."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke dagelijkse notities op stage nuttig zijn om direct in OneNote bij te houden voor het eindgesprek met de praktijkbegeleider."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun secties en pagina’s via de checklist en slaan Week 1 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "OneNote-structuur",
        "tekst": "Een notitieblok bestaat uit Secties (tabbladen) met daarbinnen Pagina’s."
      },
      {
        "titel": "Secties & pagina’s ordenen",
        "tekst": "Gebruik in OneNote aparte secties per thema of stageweek en geef elke pagina een duidelijke datum- en onderwerptitel."
      },
      {
        "titel": "Snel noteren met sneltoetsen",
        "tekst": "Gebruik Ctrl+B voor vet, + Pagina toevoegen voor een nieuwe pagina (in de desktop-app van OneNote: Ctrl+N; gebruik hier + Pagina toevoegen) en Ctrl+E om razendsnel door al je secties en aantekeningen te zoeken."
      }
    ],
    "docenttips": "De vergelijking “OneNote = digitale ringband met gekleurde tabbladen” maakt de indeling in secties en pagina’s direct tastbaar.",
    "bpvReflectie": [
      "Waarom raak je in een digitaal OneNote-notitieblok minder snel stage-afspraken kwijt dan op losse briefjes?",
      "Welke secties zou jij aanmaken voor jouw eigen BPV-periode?"
    ],
    "missions": [
      {
        "id": "n2-onenote-forms-planner-w1-m1",
        "title": "Opdracht 1: Nieuwe sectie Stageverslagen aanmaken in OneNote",
        "engine": "productivity",
        "briefing": "Bouw je eigen BPV-notitieblok op in OneNote: maak links een nieuwe sectie \"Stageverslagen\" aan en maak een pagina met \"Week 2\" in de titel.",
        "hint": "Vul links \"+ Sectie\" in en klik daarna bovenaan op \"+ Pagina\".",
        "checklist": [
          {
            "id": "c1",
            "label": "OneNote-sectie met \"Stageverslagen\" aangemaakt"
          },
          {
            "id": "c2",
            "label": "Nieuwe pagina met \"Week 2\" toegevoegd"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "BPV-Logboek — Installatiebedrijf Noordzee",
            "sections": [
              {
                "id": "sec1",
                "name": "Werkbonnen",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Week 1 — Materiaalcheck bus 4",
                    "content": "Koppelingen, koperbuis 15mm en veiligheidsbril gecontroleerd met monteur Rick.",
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
              "nameIncludes": "stageverslag"
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "week 2"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Installatiebedrijf Noordzee (Nieuwe sectie Stageverslagen aanmaken in OneNote): zo orden je notities overzichtelijk per project of stageweek zonder losse papieren aantekeningen."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w1-m2",
        "title": "Opdracht 2: Inwerknotities uitschrijven en opslaan",
        "engine": "productivity",
        "briefing": "Typ direct op het OneNote-notitieblad een korte samenvatting van je eerste stagedag (minimaal 40 tekens — OneNote slaat automatisch op) en markeer de pagina met \"Tag: Belangrijk\".",
        "hint": "Klik direct op het gelinieerde notitieblad, typ je samenvatting (≥40 tekens) en zet \"Tag: Belangrijk\" aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Stage-aantekeningen (≥40 tekens) opgeslagen in OneNote"
          },
          {
            "id": "c2",
            "label": "Pagina gemarkeerd met Tag: Belangrijk"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "BPV-Logboek — Installatiebedrijf Noordzee",
            "sections": [
              {
                "id": "sec1",
                "name": "Inwerken",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Dag 1 — Introductie werkplaats",
                    "content": "",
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
              "contentMinLength": 40
            },
            "c2": {
              "type": "onenotePage",
              "tag": "Belangrijk"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Installatiebedrijf Noordzee (Inwerknotities uitschrijven en opslaan): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w1-m3",
        "title": "Opdracht 3: Aparte sectie Veiligheid aanmaken met korte instructiepagina",
        "engine": "productivity",
        "briefing": "Maak een sectie \"Veiligheid\" aan, voeg daar een pagina \"Noodnummers\" aan toe en sla korte notities (≥25 tekens) op.",
        "hint": "Maak eerst de sectie aan, daarna de pagina en sla de inhoud op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie Veiligheid aangemaakt"
          },
          {
            "id": "c2",
            "label": "Pagina Noodnummers met inhoud opgeslagen"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Werkplaatsnotities — Installatiebedrijf Noordzee",
            "sections": [
              {
                "id": "sec1",
                "name": "Werkplaats & Gereedschap",
                "pages": [
                  {
                    "id": "p1",
                    "title": "PBM-regels magazijn",
                    "content": "Veiligheidsschoenen S3 en gehoorbescherming verplicht in hal 2.",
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
              "nameIncludes": "veiligheid"
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "noodnummers",
              "contentMinLength": 25
            }
          },
          "completionSummary": "Goed uitgevoerd voor Installatiebedrijf Noordzee (Aparte sectie Veiligheid aanmaken met korte instructiepagina): zo orden je notities overzichtelijk per project of stageweek zonder losse papieren aantekeningen."
        }
      }
    ]
  },
  {
    "id": "n2-onenote-forms-planner-w2",
    "level": 2,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 2,
    "isExam": false,
    "title": "Actiepunten en belangrijke notities markeren met OneNote-tags",
    "subtitle": "Tijdens een werkoverleg taken en vragen direct labelen zodat geen enkele werkafspraak wordt vergeten",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "5.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Markeert openstaande taken, belangrijke afspraken en vragen gericht met OneNote-tags (Taak, Belangrijk, Vraag).",
      "Markeert een kritieke deadline met Tag: Belangrijk en koppelt vergaderdetails zodat datum en deelnemers direct vastliggen.",
      "Bouwt een overzichtelijke evaluatiepagina op in OneNote waarin zowel openstaande taken (Tag: Taak) als prioriteiten (Tag: Belangrijk) zijn gemarkeerd."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Na een kort maandagoverleg heeft een stagiair een halve pagina tekst getypt, maar vergeet hij toch de beloofde bestelling; we bekijken hoe tags dat voorkomen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het gebruik van Taak-selectievakjes, Belangrijk-sterren en Vraag-tags in OneNote en laat zien hoe je op tags terugzoekt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de productiviteitssimulator verwerken studenten ruwe overlegnotities door actiepunten te taggen, afgeronde taken af te vinken en open vragen voor de teamleider te markeren."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken met een klasgenoot welke twee tags zij het meest bruikbaar vinden tijdens lessen en stageoverleggen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle juiste tags en afgevinkte taken op groen staan en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Actiepunten taggen (Ctrl+1)",
        "tekst": "Markeer openstaande actiepunten op het tabblad Start met \"Tag: Taak\" (Ctrl+1) zodat je ze vóór het volgende overleg direct terugvindt."
      },
      {
        "titel": "Belangrijk & vergaderdetails (Ctrl+2)",
        "tekst": "Geef kritieke deadlines \"Tag: Belangrijk\" (Ctrl+2) en klik bij Invoegen op \"Vergaderdetails koppelen\" zodat datum en deelnemers vastliggen."
      },
      {
        "titel": "Actiepunten direct opvolgen",
        "tekst": "Schrijf bij elke taaktag direct wie de actie uitvoert en voor welke datum, zodat je aantekeningen echt resultaat opleveren."
      }
    ],
    "docenttips": "Beperk studenten op Niveau 2 tot drie heldere tags (Taak, Belangrijk, Vraag); te veel verschillende labels maken notities weer onoverzichtelijk.",
    "bpvReflectie": [
      "Hoe helpen tags in OneNote om na een overleg direct te zien wat jouw eigen actiepunten zijn?",
      "Wanneer gebruik je de tag \"Taak\" en wanneer de tag \"Belangrijk\"?"
    ],
    "missions": [
      {
        "id": "n2-onenote-forms-planner-w2-m1",
        "title": "Opdracht 1: Actiepunten markeren met OneNote-tag Taak",
        "engine": "productivity",
        "briefing": "Open je OneNote-pagina, vul de afspraken met je praktijkopleider aan (≥35 tekens) en zet de tag \"Tag: Taak\" aan.",
        "hint": "Klik op het gelinieerde OneNote-notitieblad, schrijf minimaal 35 tekens aan stage-afspraken uit en klik op \"Tag: Taak\" (Ctrl+1).",
        "checklist": [
          {
            "id": "c1",
            "label": "Afspraken met praktijkopleider uitgeschreven (≥35 tekens)"
          },
          {
            "id": "c2",
            "label": "Actiepunt gemarkeerd met Tag: Taak"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Maandagoverleg — Installatiebedrijf Noordzee",
            "sections": [
              {
                "id": "sec1",
                "name": "BPV-Overleg",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Actiepunten Week 2",
                    "content": "",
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
              "contentMinLength": 35
            },
            "c2": {
              "type": "onenotePage",
              "tag": "Taak"
            }
          },
          "completionSummary": "Goed uitgevoerd (Actiepunten markeren met OneNote-tag Taak): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w2-m2",
        "title": "Opdracht 2: Belangrijke deadline markeren en vergaderdetails koppelen",
        "engine": "productivity",
        "briefing": "Markeer de notitiepagina met \"Tag: Belangrijk\" en klik op \"Vergaderdetails koppelen\" zodat datum en deelnemers vastliggen.",
        "hint": "Gebruik de knoppen \"Tag: Belangrijk\" (Start) en \"Vergaderdetails koppelen\" (Invoegen) in het OneNote-lint bovenaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Notitiepagina gemarkeerd met Tag: Belangrijk"
          },
          {
            "id": "c2",
            "label": "Vergaderdetails gekoppeld aan de OneNote-pagina"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Teamnotities Balie & Magazijn",
            "sections": [
              {
                "id": "sec1",
                "name": "Weekstarts",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Maandagstart — Besteldeadline leverancier",
                    "content": "Bestelling kleurmateriaal moet uiterlijk woensdag 12:00 uur doorgegeven worden aan magazijnbeheer.",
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
              "tag": "Belangrijk"
            },
            "c2": {
              "type": "onenotePage",
              "meetingLinked": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Belangrijke deadline markeren en vergaderdetails koppelen): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w2-m3",
        "title": "Opdracht 3: Overzichtspagina Evaluatie aanmaken met beide tags",
        "engine": "productivity",
        "briefing": "Maak een pagina met \"Evaluatie\" in de titel, voeg zowel \"Tag: Taak\" als \"Tag: Belangrijk\" toe en sla op.",
        "hint": "Voeg eerst de pagina Evaluatie toe en klik daarna op beide tag-knoppen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Pagina Evaluatie gemarkeerd met Tag: Taak"
          },
          {
            "id": "c2",
            "label": "Pagina Evaluatie gemarkeerd met Tag: Belangrijk"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "BPV-Voortgang — Westpoort N2",
            "sections": [
              {
                "id": "sec1",
                "name": "Gesprekken",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Kennismakingsgesprek",
                    "content": "Leerdoelen afgestemd: zelfstandig werkbonnen invullen en klantvriendelijk afhandelen.",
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
              "titleIncludes": "evaluatie",
              "tag": "Taak"
            },
            "c2": {
              "type": "onenotePage",
              "titleIncludes": "evaluatie",
              "tag": "Belangrijk"
            }
          },
          "completionSummary": "Goed uitgevoerd (Overzichtspagina Evaluatie aanmaken met beide tags): daarmee blijven vergadernotities en actiepunten gestructureerd en doorzoekbaar voor het hele team."
        }
      }
    ]
  },
  {
    "id": "n2-onenote-forms-planner-w3",
    "level": 2,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 3,
    "isExam": false,
    "title": "Een eenvoudig aanmeld- of feedbackformulier maken in Forms",
    "subtitle": "Een korte klanttevredenheidsvragenlijst met verplichte vragen opbouwen voor Sportcentrum Sloterdijk",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "2.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Bouwt een helder Microsoft Forms-feedbackformulier op met meerdere vragen en markeert essentiële velden als Verplicht.",
      "Beperkt een intern Forms-formulier AVG-veilig tot de eigen organisatie en controleert de werking met een proefinzending via Voorbeeld.",
      "Breidt een aanmeldformulier uit met extra vragen en stelt invoervalidatie (1–10) in zodat alleen geldige beoordelingen worden geaccepteerd."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Sportcentrum Sloterdijk verzamelt nu nog papieren feedbackkaartjes bij de balie die niemand overtypt; we bespreken hoe één digitaal formulier direct overzicht geeft."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont de belangrijkste vraagtypen in Microsoft Forms, de schakelaar Vereist en de voorbeeldmodus om je formulier vóór het delen te testen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Forms-modus van de simulator een korte klanttevredenheidsenquête met keuze-, sterren- en open vraag, testen deze en stellen de veilige deellink in."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom korte, duidelijke vragen meer reacties opleveren en waarom je nooit zomaar om geboortedatum of adres vraagt als dat niet nodig is."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun geteste formulier aan de hand van de controlelijst en bewaren Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Microsoft Forms",
        "tekst": "Voeg duidelijke vragen toe, zet belangrijke vragen op \"Verplicht\" en test je formulier altijd via \"Voorbeeld\" door een testantwoord in te vullen en op \"Verzenden\" te klikken."
      },
      {
        "titel": "Vragen bouwen & Verplicht aanzetten",
        "tekst": "Klik op + Nieuwe vraag, kies het juiste vraagtype (Keuze, Tekst of Beoordeling) en schakel Verplicht in voor antwoorden die je niet mag missen."
      },
      {
        "titel": "Testen via Voorbeeld",
        "tekst": "Klik altijd eerst op Voorbeeld om je formulier zelf in te vullen en te verzenden, en controleer via Delen dat alleen de juiste doelgroep kan antwoorden."
      }
    ],
    "docenttips": "Laat studenten hun eigen formulier altijd één keer in de voorbeeldmodus invullen; slordige vraagformuleringen vallen dan direct op.",
    "bpvReflectie": [
      "Waarom is een digitaal Forms-formulier handiger voor aanmeldingen of klantfeedback dan losse papieren strookjes?",
      "Wanneer zet je een formulier op \"Alleen binnen organisatie delen\"?"
    ],
    "missions": [
      {
        "id": "n2-onenote-forms-planner-w3-m1",
        "title": "Opdracht 1: Feedbackformulier uitbreiden en vragen verplicht maken",
        "engine": "productivity",
        "briefing": "Open het tabblad \"Microsoft Forms\" van Sportcentrum Sloterdijk. Voeg een tweede vraag toe (minimaal 2 vragen in totaal) en zet op minimaal één vraag de knop \"Verplicht\" aan.",
        "hint": "Klik op \"+ Nieuwe toevoegen\", typ je vraagtekst en druk op + Vraag toevoegen; klik daarna op een vraagkaart op \"Verplicht\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Formulier uitgebreid naar minimaal 2 vragen"
          },
          {
            "id": "c2",
            "label": "Minimaal één vraag ingesteld als Verplicht"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Klantfeedback Sportcentrum Sloterdijk",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Hoe tevreden ben je over de ontvangst bij de sportbalie?",
                "qType": "rating",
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
              "minCount": 2
            },
            "c2": {
              "type": "formsQuestions",
              "minCount": 1,
              "requireAnyRequired": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Sportcentrum Sloterdijk. Voeg (Feedbackformulier uitbreiden en vragen verplicht maken): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w3-m2",
        "title": "Opdracht 2: Intern formulier veilig delen en testen via Voorbeeld",
        "engine": "productivity",
        "briefing": "Beperk de toegang van het interne medewerkerformulier tot \"Alleen binnen organisatie delen\" (AVG-veilig) en test het formulier door \"Voorbeeld\" te openen, een testantwoord in te vullen en op \"Verzenden\" te klikken.",
        "hint": "Open bovenaan \"Verzamelen van antwoorden\" en kies \"Alleen personen in mijn organisatie\"; klik daarna op \"Voorbeeld\", vul een testantwoord in en klik op \"Verzenden\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Toegang beperkt tot Alleen binnen organisatie delen (AVG)"
          },
          {
            "id": "c2",
            "label": "Formulier getest via Voorbeeld → Verzenden"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Interne Roostervoorkeuren — Sportcentrum Sloterdijk",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Welke dienst heeft jouw voorkeur voor de komende maand?",
                "qType": "choice",
                "options": [
                  "Ochtenddienst (07:00–13:00)",
                  "Avonddienst (16:00–22:00)",
                  "Weekenddienst"
                ],
                "required": true,
                "validation": "",
                "branchTo": ""
              },
              {
                "id": "q2",
                "text": "Heb je nog een opmerking voor de planner?",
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
              "type": "formsShare",
              "scope": "org"
            },
            "c2": {
              "type": "formsShare",
              "previewSubmitted": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Sportcentrum Sloterdijk (Intern formulier veilig delen en testen via Voorbeeld): zo deel je het formulier alleen met de juiste doelgroep en voorkom je dat interne gegevens publiek lekken."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w3-m3",
        "title": "Opdracht 3: Aanmeldformulier met 3 vragen en validatie opleveren",
        "engine": "productivity",
        "briefing": "Voeg twee vragen toe aan het proeflesformulier (totaal ≥3 vragen) en stel op één vraag \"Validatie (1–10)\" in zodat alleen geldige cijfers worden geaccepteerd.",
        "hint": "Voeg vragen toe via \"+ Nieuwe toevoegen\" en klik op een vraagkaart op \"⋯ Validatie / Vertakking\" om \"Validatie (1–10)\" in te schakelen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Aanmeldformulier uitgebreid naar minimaal 3 vragen"
          },
          {
            "id": "c2",
            "label": "Getalvalidatie (1–10) geactiveerd op een vraag"
          }
        ],
        "config": {
          "initialTool": "forms",
          "forms": {
            "title": "Aanmelding Proefles — Sportcentrum Sloterdijk",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Welk rapportcijfer (1–10) geef je jouw huidige conditie?",
                "qType": "text",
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
              "minCount": 3
            },
            "c2": {
              "type": "formsQuestions",
              "minCount": 1,
              "requireValidation": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Sportcentrum Sloterdijk (Aanmeldformulier met 3 vragen en validatie opleveren): daarmee verzamel je gerichte, gestructureerde antwoorden die direct bruikbaar zijn voor verbeteracties."
        }
      }
    ]
  },
  {
    "id": "n2-onenote-forms-planner-w4",
    "level": 2,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 4,
    "isExam": false,
    "title": "Taken bijhouden en verplaatsen op een Planner-bord",
    "subtitle": "Werkopdrachten aanmaken, toewijzen, afvinken en van 'Te doen' naar 'Voltooid' verplaatsen in het magazijnteam",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau A)",
      "5.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Wijst een taakkaart op een Microsoft Planner-bord toe aan een eigenaar met einddatum en verplaatst deze naar de kolom Bezig.",
      "Vinkt alle checklist-subtaken op een lopende Planner-kaart af en verplaatst de voltooide opdracht naar de kolom Afgerond.",
      "Breidt een team-Planner-bord uit met een extra fasebucket (Controle) en voegt een nieuwe concrete projecttaak toe."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In het magazijnteam weten twee collega’s niet wie de retourzendingen oppakt, waardoor het werk blijft liggen; een visueel Kanban-bord maakt direct duidelijk wie wat doet."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de werking van een Microsoft Planner-bord uit met buckets (kolommen), toewijzingen, vervaldatums en checklist-subtaken."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten richten in de Planner-modus van de simulator een magazijnbord in, wijzen drie taken toe, werken checklists bij en schuiven kaarten naar de juiste statuskolom."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe een zichtbaar takenbord helpt om eerlijk samen te werken en op tijd hulp te vragen wanneer een taak blijft hangen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken dat elke taak een eigenaar en juiste kolom heeft en sluiten Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Microsoft Planner Kanban",
        "tekst": "Selecteer een taakkaart, wijs een eigenaar en einddatum toe, vink subtaken af en verplaats naar \"Bezig\" of \"Afgerond\"."
      },
      {
        "titel": "Kaarten toewijzen & checklists",
        "tekst": "Open een taakkaart in Planner om een eigenaar (Toewijzen), einddatum en controlelijst met subtaken in te vullen."
      },
      {
        "titel": "Voortgang bijwerken op het bord",
        "tekst": "Verplaats een kaart van \"Te doen\" naar \"Bezig\" en \"Afgerond\" (via slepen of de 2-tap verplaatsknop) zodat het hele team de actuele status ziet."
      }
    ],
    "docenttips": "Wijs iPad-gebruikers op de duidelijke verplaatsknop op elke Planner-kaart als volledig gelijkwaardig alternatief voor slepen.",
    "bpvReflectie": [
      "Hoe geeft een Planner-bord met buckets (Te doen / Bezig / Afgerond) direct overzicht tijdens de weekstart?",
      "Waarom is het belangrijk dat elke taak een duidelijke eigenaar en einddatum heeft?"
    ],
    "missions": [
      {
        "id": "n2-onenote-forms-planner-w4-m1",
        "title": "Opdracht 1: Taakkaart toewijzen en verplaatsen naar Bezig",
        "engine": "productivity",
        "briefing": "Open het tabblad \"Microsoft Planner\" van het magazijnteam. Selecteer de taakkaart \"Retourzendingen scannen en boeken\", wijs een eigenaar toe (bijv. jouw naam), kies een einddatum en verplaats de kaart naar kolom (bucket) \"Bezig\".",
        "hint": "Selecteer \"Retourzendingen scannen en boeken\", vul eigenaar + datum + kolom (bucket) \"Bezig\" in en klik \"Taak opslaan\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Eigenaar én einddatum toegewezen aan de taakkaart"
          },
          {
            "id": "c2",
            "label": "De taakkaart verplaatst naar kolom (bucket) Bezig"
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
                "title": "Retourzendingen scannen en boeken",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Stage",
                  "Controle"
                ],
                "notes": "Alle retouren van laadperron B vóór 16:00 uur verwerken in het voorraadsysteem.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Pakbonnen controleren",
                    "done": false
                  },
                  {
                    "id": "ck2",
                    "text": "Retouren inboeken in scanner",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Palletplaatsen gangpad 3 aanvullen",
                "assignee": "M. El Amrani",
                "dueDate": "2026-06-22",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Heftruckcontrole vooraf uitgevoerd.",
                "checklist": [
                  {
                    "id": "ck3",
                    "text": "Lijst opgehaald bij voorman",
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
              "bucketId": "doing"
            }
          },
          "completionSummary": "Goed uitgevoerd (Taakkaart toewijzen en verplaatsen naar Bezig): daarmee ligt elke taak vast met duidelijke eigenaar, checklist en einddatum."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w4-m2",
        "title": "Opdracht 2: Subtaken afvinken en taak afronden",
        "engine": "productivity",
        "briefing": "Vink alle subtaken op de taakkaart \"Bestelling verpakkingsmateriaal vrijgeven\" af en verplaats de kaart daarna naar kolom (bucket) \"Afgerond\".",
        "hint": "Klik op beide checklist-knoppen onderaan en kies daarna kolom (bucket) \"Afgerond\" → Taak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle subtaken in de checklist van de taakkaart afgevinkt"
          },
          {
            "id": "c2",
            "label": "De taakkaart verplaatst naar kolom (bucket) Afgerond"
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
                "bucketId": "doing",
                "title": "Bestelling verpakkingsmateriaal vrijgeven",
                "assignee": "S. de Vries",
                "dueDate": "2026-06-24",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Controle"
                ],
                "notes": "Dozen maat M en tape zijn geleverd op laadperron A.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Aantal pallets nageteld",
                    "done": false
                  },
                  {
                    "id": "ck2",
                    "text": "Pakbon getekend en gearchiveerd",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "done",
                "title": "Ochtendbriefing magazijn bijgewoond",
                "assignee": "D. Bakker",
                "dueDate": "2026-06-21",
                "overdue": false,
                "priority": "low",
                "labels": [
                  "Overleg"
                ],
                "notes": "Dagverdeling afgestemd met voorman.",
                "checklist": [
                  {
                    "id": "ck3",
                    "text": "Veiligheidspunt besproken",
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
          "completionSummary": "Goed uitgevoerd (Subtaken afvinken en taak afronden): daarmee ligt elke taak vast met duidelijke eigenaar, checklist en einddatum."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w4-m3",
        "title": "Opdracht 3: Nieuwe bucket en extra projecttaak aanmaken",
        "engine": "productivity",
        "briefing": "Voeg een nieuwe kolom (bucket) \"Controle\" toe aan het magazijn-Planner-bord en maak een nieuwe taak aan (minimaal 2 kaarten op het bord).",
        "hint": "Gebruik \"+ Bucket toevoegen\" (rechts naast de kolommen) en \"+ Taak toevoegen\" (onderaan de kolom (bucket)).",
        "checklist": [
          {
            "id": "c1",
            "label": "Kolom (bucket) Controle toegevoegd"
          },
          {
            "id": "c2",
            "label": "Minimaal 2 taken aanwezig op het Planner-bord"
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
                "title": "Voorraad telling magazijnvak B",
                "assignee": "L. Vermeer",
                "dueDate": "2026-06-26",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Stage"
                ],
                "notes": "Eerste ronde telling voor maandafsluiting.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Barcodescanner ophalen",
                    "done": false
                  }
                ]
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "plannerBucket",
              "nameIncludes": "controle"
            },
            "c2": {
              "type": "plannerCard",
              "minCards": 2
            }
          },
          "completionSummary": "Goed uitgevoerd (Nieuwe bucket en extra projecttaak aanmaken): zo breng je heldere procesfases aan op het teambord zodat iedereen direct de werkstroom ziet."
        }
      }
    ]
  },
  {
    "id": "n2-onenote-forms-planner-w5",
    "level": 2,
    "onderdeel": "onenote-forms-planner",
    "onderdeelLabel": "OneNote, Forms & Planner",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Productiviteit Niveau 2: Van notitie naar afgeronde taak",
    "subtitle": "Een klantvraag noteren in OneNote, een korte terugbel-Form opzetten en de vervolgacties verwerken op het Planner-bord",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Education"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "2.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Legt in OneNote zelfstandig een nieuwe sectie met een gestructureerde BPV-actienotitie en Tag: Taak vast.",
      "Bouwt een verplicht evaluatieformulier in Microsoft Forms, schermt het af voor de eigen organisatie en verifieert de werking via Voorbeeld.",
      "Handelt een taakkaart op het Microsoft Planner-bord volledig af met eigenaar, einddatum, afgevinkte subtaken en status Afgerond (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef Productiviteit Niveau 2 met één doorlopende praktijkcasus waarin OneNote, Forms en Planner hand in hand werken voor een klantmelding."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de opbouw van de drie gekoppelde opdrachten en de slaagnorm van ≥ 80% waarmee het printbare PDF-certificaat beschikbaar komt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten doorlopen 50 minuten zelfstandig de drie Praktijkproef-missies in de productiviteitssimulator over OneNote, Forms en Planner."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de proef bespreken we welke van de drie apps studenten het liefst inzetten voor hun eigen school- en stageplanning en waarom."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten met een score van ≥ 80% vullen hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en leveren dit in via Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 Productiviteit",
        "tekst": "Schakel tussen de drie tabbladen (OneNote, Microsoft Forms en Microsoft Planner) om de hele keten af te ronden."
      },
      {
        "titel": "Keten: OneNote → Forms → Planner",
        "tekst": "Leg afspraken vast met OneNote-tags (Ctrl+1), verzamel feedback met een verplicht Forms-formulier en handel acties af op het Planner-bord."
      },
      {
        "titel": "Controle vóór afronding",
        "tekst": "Test je formulier altijd via Voorbeeld → vul een testantwoord in → Verzenden, beperk delen tot je organisatie en vink alle subtaken op je Planner-kaart af vóór verplaatsen naar Afgerond."
      }
    ],
    "docenttips": "Laat studenten bewust zien hoe dezelfde klantcasus door drie apps reist: vastleggen (OneNote) → uitvragen (Forms) → uitvoeren (Planner).",
    "bpvReflectie": [
      "Hoe sluiten OneNote (notities), Forms (input ophalen) en Planner (taken uitvoeren) op elkaar aan?",
      "Welke van deze drie apps ga je deze week al direct gebruiken voor je opleiding?"
    ],
    "missions": [
      {
        "id": "n2-onenote-forms-planner-w5-m1",
        "title": "Praktijkproef 1 (OneNote): BPV-notitie met tag Taak vastleggen",
        "engine": "productivity",
        "briefing": "Maak in OneNote een sectie \"Praktijkproef\" aan, schrijf een korte actie-notitie (≥30 tekens) en markeer deze met \"Tag: Taak\".",
        "hint": "Open OneNote, maak links met \"+ Sectie\" de sectie \"Praktijkproef\" aan, typ in de notitie minimaal 30 tekens aan concrete vervolgacties en klik op \"Tag: Taak\" (of gebruik Ctrl+1).",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie Praktijkproef aangemaakt"
          },
          {
            "id": "c2",
            "label": "Actie-notitie (≥30 tekens) met Tag: Taak opgeslagen"
          }
        ],
        "config": {
          "initialTool": "onenote",
          "onenote": {
            "notebookName": "Klantmeldingen & BPV — Westpoort",
            "sections": [
              {
                "id": "sec1",
                "name": "Start",
                "pages": [
                  {
                    "id": "p1",
                    "title": "Notitie",
                    "content": "",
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
              "nameIncludes": "praktijkproef"
            },
            "c2": {
              "type": "onenotePage",
              "contentMinLength": 30,
              "tag": "Taak"
            }
          },
          "completionSummary": "Niets meer vergeten! Met gestructureerde OneNote-secties en taaktags houd je al je BPV-afspraken direct terugvindbaar."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w5-m2",
        "title": "Praktijkproef 2 (Forms): Kort evaluatieformulier bouwen en testen",
        "engine": "productivity",
        "briefing": "Open Microsoft Forms, voeg een tweede vraag toe, zet \"Verplicht\" aan, beperk delen tot je organisatie en test het formulier via Voorbeeld door een testantwoord in te vullen en op Verzenden te klikken.",
        "hint": "Zorg voor ≥2 vragen, zet Verplicht aan, kies Alleen binnen organisatie en open daarna Voorbeeld om een testantwoord in te vullen en op Verzenden te klikken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 vragen met verplichte vraag"
          },
          {
            "id": "c2",
            "label": "Alleen organisatie + testinzending via Voorbeeld → Verzenden geslaagd"
          }
        ],
        "config": {
          "initialTool": "forms",
          "checks": {
            "c1": {
              "type": "formsQuestions",
              "minCount": 2,
              "requireAnyRequired": true
            },
            "c2": {
              "type": "formsShare",
              "scope": "org",
              "previewSubmitted": true
            }
          },
          "forms": {
            "title": "Korte Stage-evaluatie Balie Westpoort",
            "sections": 1,
            "questions": [
              {
                "id": "q1",
                "text": "Hoe duidelijk waren de werkinstructies tijdens je inwerkweek?",
                "qType": "rating",
                "required": false,
                "validation": "",
                "branchTo": ""
              }
            ],
            "shareScope": "anyone",
            "previewSubmitted": false,
            "linkedToPlanner": false
          },
          "completionSummary": "Praktisch formulier! Door verplichte vragen, organisatiedeling en een testinzending voorkom je onvolledige reacties."
        }
      },
      {
        "id": "n2-onenote-forms-planner-w5-m3",
        "title": "Praktijkproef 3 (Planner): Taak volledig afhandelen tot Afgerond",
        "engine": "productivity",
        "briefing": "Open Microsoft Planner: wijs de taakkaart een eigenaar en einddatum toe, vink alle subtaken af en verplaats de taakkaart naar kolom (bucket) \"Afgerond\".",
        "hint": "Eigenaar + datum invullen, alle subtaken afvinken, kolom (bucket) Afgerond kiezen en klikken op Taak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Eigenaar en einddatum op de taakkaart ingesteld"
          },
          {
            "id": "c2",
            "label": "Alle subtaken afgevinkt en de taakkaart verplaatst naar kolom (bucket) Afgerond"
          }
        ],
        "config": {
          "initialTool": "planner",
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
              "bucketId": "done",
              "requireAllChecklistDone": true
            }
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
                "title": "BPV-inwerkdossier en baliecheck afronden",
                "assignee": "",
                "dueDate": "",
                "overdue": false,
                "priority": "important",
                "labels": [
                  "Stage",
                  "Controle"
                ],
                "notes": "Laatste praktijkpunten aftekenen voor einde van week 5.",
                "checklist": [
                  {
                    "id": "ck1",
                    "text": "Sleutel- en alarmprotocol doorgenomen",
                    "done": false
                  },
                  {
                    "id": "ck2",
                    "text": "Evaluatie besproken met praktijkopleider",
                    "done": false
                  }
                ]
              },
              {
                "id": "k2",
                "bucketId": "doing",
                "title": "Voorraad folders bijvullen bij receptie",
                "assignee": "S. Bakker",
                "dueDate": "2026-06-20",
                "overdue": false,
                "priority": "medium",
                "labels": [
                  "Overleg"
                ],
                "notes": "Nieuwe opleidingsgidsen ontvangen van drukkerij.",
                "checklist": [
                  {
                    "id": "ck3",
                    "text": "Aantal dozen geteld",
                    "done": true
                  }
                ]
              }
            ]
          },
          "completionSummary": "Taak professioneel afgerond! Duidelijke eigenaren, deadlines en afgevinkte subtaken maken voortgang zichtbaar voor het hele team."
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
