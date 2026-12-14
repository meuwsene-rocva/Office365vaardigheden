(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-veilig-ai-w1",
    "level": 3,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 1,
    "isExam": false,
    "title": "AVG-anonimisering bij documenten, e-mail en AI-gebruik",
    "subtitle": "Gevoelige klant- en cliëntgegevens herkennen en verwijderen uit een rapport voordat het wordt gedeeld of samengevat met AI",
    "durationMinutes": 90,
    "mosRefs": [
      "MBO Raad 4.2",
      "Zelfverzekerd Digitaal"
    ],
    "digCompRefs": [
      "4.2 (Niveau B)",
      "2.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Onderscheidt gewone en bijzondere persoonsgegevens (zoals gezondheid, BSN, financiële data) in complexe werkteksten.",
      "Anonimiseert en pseudonimiseert een cliëntrapport zodanig dat personen ook indirect niet meer herleidbaar zijn.",
      "Past de juiste AVG-beslisregel toe voordat gegevens intern gedeeld of ingevoerd worden in een AI-hulpmiddel."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een medewerker wil een lang klantverslag snel laten samenvatten door een publieke AI-tool, maar er staan namen, geboortedata en medische details in; we analyseren het datalek."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt het verschil uit tussen directe en indirecte herleidbaarheid (bijv. “de enige 62-jarige bewoner op de 3e etage”) en demonstreert zorgvuldige anonimisering."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten sporen in de AVG-redactietool van de simulator alle directe én indirecte persoonsgegevens op en anonimiseren het rapport volledig vóór verzending en AI-samenvatting."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken het verschil tussen een beveiligde school-/bedrijfsomgeving van Copilot en een gratis publieke chatbot qua gegevensbescherming."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle gevoelige fragmenten correct gemaskeerd zijn en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "AVG-anonimisering (Niveau B)",
        "tekst": "Anonimiseer zowel directe (BSN, naam) als indirect herleidbare klantgegevens voordat je bestanden deelt of in AI gebruikt."
      },
      {
        "titel": "Directe & indirecte PII herkennen",
        "tekst": "Anonimiseer altijd BSN, naam, telefoonnummer, privé-e-mail, IBAN en geboortedatum, maar laat zakelijke afdelingscontext leesbaar staan."
      },
      {
        "titel": "AVG-check vóór AI of overleg",
        "tekst": "Klik na anonimiseren op \"Redactie controleren\" en meld een daadwerkelijk lek altijd direct bij de Functionaris Gegevensbescherming (FG)."
      }
    ],
    "docenttips": "Laat studenten specifiek zoeken naar indirecte herkenningspunten (combinatie van woonplaats + zeldzaam beroep + datum); dat tilt AVG-bewustzijn echt naar Niveau B.",
    "bpvReflectie": [
      "Wat is het verschil tussen anonimiseren en pseudonimiseren op de werkvloer?",
      "Wanneer moet een organisatie een datalek binnen 72 uur melden bij de Autoriteit Persoonsgegevens?"
    ],
    "missions": [
      {
        "id": "n3-veilig-ai-w1-m1",
        "title": "Opdracht 1: Volledige AVG-anonimisering van klantcase vóór overleg",
        "engine": "security-ai",
        "briefing": "Anonimiseer op \"AVG & Redactie\" alle directe persoonsgegevens uit de klantrapportage (laat de zakelijke afdelingscontext leesbaar staan) en bevestig met \"Redactie controleren\".",
        "hint": "Klik op de drie gevoelige fragmenten en druk daarna op \"Redactie controleren\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle directe persoonsgegevens geanonimiseerd (zonder zakelijke tekst te wissen)"
          },
          {
            "id": "c2",
            "label": "Anonimisering gecontroleerd via \"Redactie controleren\""
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "avgVerified"
            }
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Evaluatieverslag Team Zorg & Welzijn — Kwartaal 2:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Cliënt H. van den Berg (geboren 22-11-1958)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "heeft ondersteuning aangevraagd voor thuisadministratie;",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "BSN 482910374",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "bereikbaar via 06-73829104 en h.vdberg@prive-thuis.example",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Afdeling: Wijkteam Westpoort-Noord.",
                "isPii": false,
                "redacted": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w1-m2",
        "title": "Opdracht 2: Datalek-escalatie en AVG-veilige prompt combineren",
        "engine": "security-ai",
        "briefing": "Meld het datalek bij de Functionaris Gegevensbescherming (FG) op AVG & Redactie en voer daarna op Copilot AI een geanonimiseerde prompt uit (met Doel, Context en AVG-check).",
        "hint": "AVG & Redactie → Datalek melden; Copilot AI → Doel + Context + AVG-check + Uitvoeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "Datalek gemeld bij de FG"
          },
          {
            "id": "c2",
            "label": "AVG-veilige prompt met context uitgevoerd"
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "datalekGemeld"
            },
            "c2": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requirePiiScrub": true
            }
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Export loonadministratie — Incidentticket #881:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Medewerker R. Koster — IBAN NL18INGB0004829103",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "bijlage abusievelijk verstuurd naar externe leverancier;",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "r.koster@prive-mail.example (06-29481022)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "Afdeling: Personeelszaken Westpoort.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Bij een mogelijk datalek meld je dit direct intern bij de Functionaris Gegevensbescherming (FG).",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Een datalek hoeft pas na zes maanden gemeld te worden als het om minder dan vijftig personen gaat.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Anonimiseren betekent dat gegevens niet meer herleidbaar zijn tot een individuele persoon.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Persoonsgegevens in Excel-bijlagen vallen niet onder de AVG zolang het bestand een wachtwoord heeft.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w1-m3",
        "title": "Opdracht 3: Personeelsdossier opschonen vóór extern advies",
        "engine": "security-ai",
        "briefing": "Verwijder alle herleidbare werknemersgegevens (naam, IBAN, e-mail) uit deze HR-casus zodat een externe adviseur veilig kan meedenken, en rond af met \"Redactie controleren\".",
        "hint": "Anonimiseer de drie HR-persoonsgegevens en klik op \"Redactie controleren\".",
        "checklist": [
          {
            "id": "c1",
            "label": "HR-persoonsgegevens (naam, IBAN, e-mail) volledig geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "HR-casus gevalideerd met \"Redactie controleren\""
          }
        ],
        "config": {
          "initialMode": "avg",
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Adviesvraag verzuimbeleid betreft medewerker",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "K. Bakker (personeelsnr 44102)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "uitbetaling op",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "NL21INGB0004455667",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "contact via",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "k.bakker89@prive.nl",
                "isPii": true,
                "redacted": false
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "avgVerified"
            }
          }
        }
      }
    ]
  },
  {
    "id": "n3-veilig-ai-w2",
    "level": 3,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 2,
    "isExam": false,
    "title": "Auteursrecht, Creative Commons-licenties en bronvermelding",
    "subtitle": "Beeldmateriaal en teksten beoordelen op gebruiksrechten, juiste licenties kiezen en bronnen netjes vermelden in zakelijke documenten",
    "durationMinutes": 90,
    "mosRefs": [
      "MBO Raad 3.3",
      "MBO Raad 2.2"
    ],
    "digCompRefs": [
      "3.3 (Niveau B)",
      "2.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Leest Creative Commons-licenties (CC0, CC BY, CC BY-NC, CC BY-ND) en standaard auteursrecht correct af.",
      "Selecteert uitsluitend rechtmatig bruikbaar beeld- en tekstmateriaal voor een commerciële bedrijfspresentatie of website.",
      "Stelt een correcte bron- en naamsvermelding op, inclusief transparante vermelding bij AI-gegenereerd materiaal."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een stagiair plukt een mooie foto uit Google Afbeeldingen voor de bedrijfsfolder en het bedrijf krijgt een schadeclaim van € 450; we bekijken waarom dat zo vaak gebeurt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de bouwstenen van Creative Commons uit (BY, NC, SA, ND), het verschil tussen schoolopdracht en commercieel bedrijfsgebruik, en AI-auteursrechtvragen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de licentie- en broncontrole van de simulator keuren studenten zes bronnen op commercieel gebruik, kiezen veilige alternatieven en stellen correcte naamsvermeldingen op."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waar je betrouwbare rechtenvrije beelden vindt (bijv. eigen foto’s met toestemming of CC0/stockbibliotheek) en hoe je AI-afbeeldingen eerlijk benoemt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun licentiebeoordelingen zonder overtredingen en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Auteursrecht & Licenties (MBO Raad 3.3 B)",
        "tekst": "Zonder toestemming of vrije licentie (CC-BY / CC0) mag je geen teksten of foto’s van anderen hergebruiken. Label AI-content altijd."
      },
      {
        "titel": "CC-BY vs. CC0 vs. Auteursrecht",
        "tekst": "Gebruik CC-BY mét naamsvermelding, CC0 voor publiek domein zonder verplichting en vraag bij auteursrechtelijk beschermde rapporten vooraf toestemming."
      },
      {
        "titel": "Transparant AI-label & duurzaamheid",
        "tekst": "Voeg altijd een herkomst-/AI-label toe als je bronnen met AI samenvat en voorkom onnodige herhaalde AI-generaties."
      }
    ],
    "docenttips": "Maak het verschil tussen “CC BY-NC” (niet-commercieel — mag dus NIET op een bedrijfswebsite!) en “CC BY” concreet met een stagevoorbeeld.",
    "bpvReflectie": [
      "Wat is het verschil tussen een afbeelding onder CC0 (Publiek domein), CC-BY en regulier auteursrecht?",
      "Waarom blijft auteursrecht ook relevant wanneer AI een tekst of afbeelding voor je genereert?"
    ],
    "missions": [
      {
        "id": "n3-veilig-ai-w2-m1",
        "title": "Opdracht 1: Creative Commons CC-BY correct toepassen met AI-label",
        "engine": "security-ai",
        "briefing": "Je gebruikt een open-licentie infographicset in een presentatie die je met AI hebt samengevat. Selecteer op \"Copilot AI & Licenties\" de licentie \"CC-BY met bronvermelding\" en voeg het AI-label toe.",
        "hint": "Kies CC-BY in het licentie-keuzemenu en klik op \"AI-label toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Creative Commons CC-BY geselecteerd"
          },
          {
            "id": "c2",
            "label": "Transparant AI-label toegevoegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "licenseSelected",
              "expected": "cc-by"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Bij Creative Commons CC-BY mag je een infographic hergebruiken mits je auteur, titel en licentie vermeldt.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Met een CC-BY-licentie mag je je eigen naam als enige oorspronkelijke maker op de infographic zetten.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Een transparant AI-label maakt duidelijk welk deel van de samenvatting door AI is ondersteund.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Infographics op overheidswebsites zijn in alle landen automatisch vrij van iedere bronvermelding.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w2-m2",
        "title": "Opdracht 2: Auteursrechtelijk beschermd materiaal herkennen",
        "engine": "security-ai",
        "briefing": "Een collega kopieerde zonder bronvermelding een betaald onderzoeksrapport van een vakblad. Kies de juiste juridische actie (\"Auteursrechtelijk beschermd — eerst toestemming vragen\") én voeg het transparante bron-/AI-herkomstlabel toe.",
        "hint": "Selecteer de juiste auteursrechtkeuze in het keuzemenu en klik op \"AI-label toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Auteursrechtelijke actie \"eerst toestemming vragen\" gekozen"
          },
          {
            "id": "c2",
            "label": "Transparant herkomst-/bronlabel vastgelegd (MBO Raad 3.3)"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "licenseSelected",
              "expected": "copyrighted-ask"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Voor het overnemen van een betaald vakbladartikel in een interne training heb je toestemming of een licentie nodig.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Als een collega een betaald rapport al heeft gedownload, mag het hele bedrijf het vrij publiceren op de website.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Kort citeren met correcte bronvermelding is onder voorwaarden toegestaan volgens het citaatrecht.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Zodra je een artikel door AI laat herschrijven, vervalt elke verplichting om de originele bron te noemen.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w2-m3",
        "title": "Opdracht 3: Bewust en duurzaam omgaan met AI en bronvermelding",
        "engine": "security-ai",
        "briefing": "Combineer verantwoorde contentcreatie met duurzaamheid (MBO Raad 4.4): kies Publiek domein (CC0), voeg het AI-label toe en activeer \"Duurzaam AI- & databeleid toepassen\".",
        "hint": "Kies CC0, klik AI-label toevoegen en klik Duurzaam AI- & databeleid toepassen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Publiek domein (CC0) geselecteerd"
          },
          {
            "id": "c3",
            "label": "Transparant AI-label toegevoegd"
          },
          {
            "id": "c2",
            "label": "Duurzaamheidsmaatregel vastgelegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "licenseSelected",
              "expected": "public-domain"
            },
            "c3": {
              "type": "copilotLabeled"
            },
            "c2": {
              "type": "sustainabilityAction"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Werk met publiek domein (CC0) of eigen beeldmateriaal en voorkom onnodige herhaalde AI-generaties om energie te besparen.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "AI-datacenters gebruiken geen elektriciteit of koelwater zolang je in de browser werkt.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Bestanden opruimen en één heldere prompt schrijven verlaagt zowel opslag- als rekenverbruik.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Publiek domein (CC0) betekent dat alleen grote bedrijven het materiaal mogen gebruiken.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      }
    ]
  },
  {
    "id": "n3-veilig-ai-w3",
    "level": 3,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 3,
    "isExam": false,
    "title": "Doelgerichte Copilot-prompts schrijven voor Word, Excel en Outlook",
    "subtitle": "Een zwakke vraag verbeteren tot een gestructureerde prompt met Doel, Context, Bron en Verwachting zonder vertrouwelijke data",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 2.1"
    ],
    "digCompRefs": [
      "2.1 (Niveau B)",
      "5.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Bouwt een gestructureerde Microsoft Copilot-prompt op volgens het officiële vierluik: Doel, Context, Bron en Verwachting.",
      "Verwijdert vertrouwelijke klant- en persoonsgegevens systematisch uit prompts voordat ze worden uitgevoerd.",
      "Vergelijkt de kwaliteit van een vage prompt met een gerichte beroepsprompt voor Word, Excel of Outlook."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We testen op het bord het verschil tussen “Schrijf een mail” en een scherpe prompt met doelgroep, toon, lengte en kernpunten voor een leveringsvertraging."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent introduceert het Microsoft Learn promptmodel (Doel + Context + Bron + Verwachting) en laat concrete voorbeelden zien voor Word, Excel-uitleg en Outlook."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Copilot-promptbouwer van de simulator drie complete beroepsprompts op, verwijderen PII-lekken en kiezen de juiste outputstructuur."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe goede prompts ook hun eigen schrijfvaardigheid verbeteren omdat je eerst scherp moet nadenken over doel en doelgroep."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle vier promptelementen en de AVG-check op groen staan en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Microsoft 365 Copilot Prompt-formule",
        "tekst": "Een sterke prompt bevat 4 bouwstenen: Doel + Context + Bron + Verwachting (toon/vorm)."
      },
      {
        "titel": "De 4-delige Copilot-formule",
        "tekst": "Vul altijd Doel (wat), Context (voor wie/waarom), Bron (welk document/kader) en Verwachting (toon, lengte, opmaak) in voor direct bruikbare output."
      },
      {
        "titel": "AVG-check & spaarzaam prompten",
        "tekst": "Vink de AVG-check aan vóór uitvoeren en formuleer je prompt in één keer scherp om onnodig energieverbruik door herhaalpogingen te beperken."
      }
    ],
    "docenttips": "Laat studenten bij “Verwachting” altijd concrete randvoorwaarden opnemen: gewenste toon (B1/zakelijk), opmaak (3 bullets) en maximale lengte.",
    "bpvReflectie": [
      "Waarom levert een prompt met alle vier de bouwstenen (Doel, Context, Bron, Verwachting) een veel beter resultaat op dan één korte zin?",
      "Voor welke dagelijkse taak in Word, Excel of Outlook helpt Copilot jou het meest?"
    ],
    "missions": [
      {
        "id": "n3-veilig-ai-w3-m1",
        "title": "Opdracht 1: Complete 4-delige Copilot-prompt bouwen voor Word",
        "engine": "security-ai",
        "briefing": "Vul in de Copilot Prompt-bouwer alle vier de velden in (Doel, Context, Bron én Verwachting), bevestig de AVG-check en voer de prompt uit.",
        "hint": "Vul alle 4 de tekstvakken in (zonder persoonsgegevens!), vink AVG-check aan en klik Uitvoeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "AVG-check bevestigd (geen persoonsgegevens in de prompt)"
          },
          {
            "id": "c2",
            "label": "Complete 4-delige Copilot-prompt (Doel+Context+Bron+Verwachting) uitgevoerd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPiiScrubbed"
            },
            "c2": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Een sterke 4-delige Copilot-prompt bevat Doel, Context, Bron en Verwachting voor het gewenste resultaat.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Copilot werkt alleen als je alle promptvelden in het Engels schrijft zonder leestekens.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Door vooraf de AVG-check te doen voorkom je dat gevoelige klantgegevens in prompts terechtkomen.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "In Microsoft Word vervangt Copilot automatisch de eindverantwoordelijkheid van de auteur.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w3-m2",
        "title": "Opdracht 2: Copilot-prompt voor Excel-formulehulp opstellen en labelen",
        "engine": "security-ai",
        "briefing": "Bouw een prompt met Doel, Context en Verwachting om een Excel-uitleg voor collega’s te schrijven, check AVG, voer uit en zet het AI-label aan.",
        "hint": "Vul Doel, Context, Verwachting in, klik AVG-check → Uitvoeren → AI-label toevoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gestructureerde Excel-prompt uitgevoerd"
          },
          {
            "id": "c2",
            "label": "AI-herkomstlabel aangezet"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c2": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Je kunt Copilot vragen om een Excel-formule zoals SOM.ALS of VERT.ZOEKEN stap voor stap uit te leggen.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Excel ondersteunt sinds 2025 geen Nederlandse functienamen zoals SOM en ALS meer.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Controleer gegenereerde formules altijd op een testrij voordat je ze naar het hele werkblad doorvoert.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Met het dollarteken ($) in Excel maak je een getal automatisch twee keer zo groot.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w3-m3",
        "title": "Opdracht 3: Zakelijke Outlook-conceptmail prompten zonder datalek",
        "engine": "security-ai",
        "briefing": "Formuleer een volledige 4-delige prompt (Doel+Context+Bron+Verwachting) voor een klantvriendelijke herinneringsmail zonder klantnamen of BSN’s, en schakel duurzaam AI-gebruik in.",
        "hint": "Vermijd woorden als BSN of privé-e-mail in de prompt; vul alle 4 de velden in + AVG-check + duurzaamheid.",
        "checklist": [
          {
            "id": "c1",
            "label": "4-delige Outlook-prompt veilig uitgevoerd"
          },
          {
            "id": "c2",
            "label": "Bewust/duurzaam AI-gebruik bevestigd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c2": {
              "type": "sustainabilityAction"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Een geanonimiseerde Outlook-prompt vraagt om een zakelijke toon zonder echte klantnamen of factuurnummers te noemen.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Outlook verstuurt elk Copilot-concept direct naar alle contactpersonen zonder jouw akkoord.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Eén goed voorbereide 4-delige prompt bespaart herhaalde AI-runs en vermindert energieverbruik.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "In zakelijke herinneringsmails moet je altijd het BSN van de klant in de onderwerpregel zetten.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      }
    ]
  },
  {
    "id": "n3-veilig-ai-w4",
    "level": 3,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 4,
    "isExam": false,
    "title": "AI-output kritisch factchecken en transparant labelen",
    "subtitle": "Feitelijke fouten, verzonnen cijfers en ongepaste toon in een door AI geschreven concept opsporen, corrigeren en als AI-ondersteund labelen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 1.2 & 3.3"
    ],
    "digCompRefs": [
      "1.2 (Niveau B)",
      "3.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Herkent typische AI-hallucinaties zoals verzonnen wetsartikelen, niet-bestaande bronnen, rekenfouten en te stellige beweringen.",
      "Controleert AI-output systematisch tegen betrouwbare primaire bronnen en corrigeert onjuistheden en ongepaste toon.",
      "Labelt AI-ondersteunde beroepsproducten transparant conform school- en bedrijfsrichtlijnen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een door AI geschreven adviesbrief klinkt vloeiend en overtuigend, maar noemt een verzonnen subsidiebedrag en een verouderd wetsjaar; studenten spotten de valkuil."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt uit waarom taalmodellen soms overtuigend “hallucineren” en demonstreert een snelle 3-punts factcheck (Cijfers, Bronnen, Toon/Context) plus transparant labelen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de AI-factchecktool van de simulator markeren studenten alle feitelijke fouten en verzonnen bronnen in een Copilot-concept, corrigeren de tekst en voegen het vereiste AI-label toe."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom een goed klinkende tekst gevaarlijker kan zijn dan een slecht geschreven tekst als niemand de feiten controleert."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle verborgen AI-fouten gevonden en hersteld zijn voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "AI Factcheck & Labeling",
        "tekst": "Controleer elke wet, norm, datum en bronvermelding uit AI-output altijd tegen een betrouwbare primaire bron!"
      },
      {
        "titel": "Hallucinaties opsporen",
        "tekst": "Wees extra alert op zelfverzekerde AI-uitspraken over wetten, percentages, jaartallen en verplichtingen — verifieer die altijd bij een primaire bron."
      },
      {
        "titel": "Labelen & licentie borgen",
        "tekst": "Markeer onjuiste beweringen, zet het transparante AI-label aan en leg de juiste bronlicentie (zoals CC-BY) vast vóór publicatie."
      }
    ],
    "docenttips": "Laat studenten één vuistregel onthouden: “Hoe zekerder een AI-tekst klinkt over getallen, jaartallen of regels, hoe belangrijker jouw eigen broncheck is.”",
    "bpvReflectie": [
      "Waarom verzinnen taalmodellen soms overtuigend klinkende maar niet-bestaande bronnen of wetsartikelen?",
      "Hoe controleer je een AI-samenvatting van een beleidsdocument op weggelaten nuances?"
    ],
    "missions": [
      {
        "id": "n3-veilig-ai-w4-m1",
        "title": "Opdracht 1: Hallucinaties opsporen in een AI-beleidssamenvatting",
        "engine": "security-ai",
        "briefing": "Lees de 4 zinnen uit de AI-output zorgvuldig. Markeer uitsluitend de onjuiste/verzonnen beweringen (hallucinaties) en voeg het transparante AI-label toe.",
        "hint": "Klik alleen de 2 onjuiste uitspraken aan en klik daarna op \"AI-label toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle hallucinaties nauwkeurig gemarkeerd (geen valse meldingen)"
          },
          {
            "id": "c2",
            "label": "AI-label toegevoegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "SharePoint-documentbibliotheken ondersteunen versiegeschiedenis zodat teams wijzigingen kunnen terugzien.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "De Nederlandse Arbowet verbiedt het gebruik van Microsoft Teams op laptops met een scherm kleiner dan 17 inch.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Met een vervaldatum op een deellink beperk je hoe lang een externe relatie toegang houdt.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Elke MBO-school in Nederland moet volgens de AVG alle e-mails na precies 24 uur automatisch wissen.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      },
      {
        "id": "n3-veilig-ai-w4-m2",
        "title": "Opdracht 2: Verzonnen wetsartikelen in AI-klantadvies vangen",
        "engine": "security-ai",
        "briefing": "Copilot schreef een kort klantadvies over garantie en privacy. Markeer eerst de twee verzonnen/onjuiste beweringen (hallucinaties) en voeg daarna het transparante AI-herkomstlabel toe voordat het document wordt gedeeld.",
        "hint": "Klik op beide onjuiste AI-beweringen en klik daarna op \"AI-label toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Beide onjuiste AI-beweringen (hallucinaties) foutloos onderschept"
          },
          {
            "id": "c2",
            "label": "Transparant AI-herkomstlabel toegevoegd aan het document"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Klanten hebben recht op inzage in hun opgeslagen persoonsgegevens onder de AVG.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Volgens Artikel 999 van de Digitale Koffiewet moet elke winkel 10 jaar garantie geven.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Bij een datalek informeer je direct de leidinggevende of Functionaris Gegevensbescherming.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Microsoft Excel ondersteunt uitsluitend Engelse functienamen en nooit Nederlandse.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          }
        }
      },
      {
        "id": "n3-veilig-ai-w4-m3",
        "title": "Opdracht 3: Factcheck afronden met licentie- en bronkeuze",
        "engine": "security-ai",
        "briefing": "Markeer de onjuiste beweringen in de AI-output, voeg het AI-label toe en kies \"Creative Commons (CC-BY met bronvermelding)\" voor de bijbehorende bronnen.",
        "hint": "Markeer de hallucinaties, klik AI-label en selecteer CC-BY.",
        "checklist": [
          {
            "id": "c1",
            "label": "Hallucinaties onderschept in de AI-output"
          },
          {
            "id": "c3",
            "label": "Transparant AI-label geactiveerd"
          },
          {
            "id": "c2",
            "label": "Bronlicentie CC-BY vastgelegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c3": {
              "type": "copilotLabeled"
            },
            "c2": {
              "type": "licenseSelected",
              "expected": "cc-by"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Factchecken betekent cijfers, wetten en citaten uit AI-output verifiëren bij een betrouwbare primaire bron.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Als Copilot een jaartal en bronnaam noemt, bestaat die publicatie gegarandeerd echt.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Bij open materiaal onder CC-BY blijft naamsvermelding van de oorspronkelijke maker verplicht.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Hallucinaties komen alleen voor bij afbeeldingen en nooit bij zakelijke samenvattingen.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          }
        }
      }
    ]
  },
  {
    "id": "n3-veilig-ai-w5",
    "level": 3,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Veilig & Copilot AI Niveau 3: Verantwoord werken met M365 en AI",
    "subtitle": "Een volledige werkcasus afronden: AVG-gegevens anonimiseren, licentie kiezen, een sterke Copilot-prompt bouwen en fouten in de AI-tekst corrigeren",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 1.2–4.2"
    ],
    "digCompRefs": [
      "1.2 (Niveau B)",
      "2.1 (Niveau B)",
      "4.2 (Niveau B)",
      "5.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Combineert AVG-anonimisering, juiste licentiekeuze en gestructureerde Copilot-prompting (Doel/Context/Bron/Verwachting) in één beroepscasus.",
      "Factcheckt gegenereerde AI-output op hallucinaties en voorziet het eindproduct van correcte bronvermelding en transparant AI-label.",
      "Behaalt minimaal 80% op de Praktijkproef Veilig & Copilot AI Niveau 3 en levert het A4 PDF-certificaat in via Canvas LMS."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Veilig & Copilot AI Niveau 3: voor een nieuw klantadvies combineer je privacy, auteursrecht, slimme Copilot-prompts en kritische eindcontrole."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent overloopt de vier onderdelen van de Praktijkproef en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat ontgrendelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de Security/AI-simulator tot AVG-check, licentie, promptkwaliteit en factcheck op groen staan."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop benoemen studenten welke persoonlijke leerdoelen zij hebben om op de werkvloer bij te blijven met snelle AI- en privacy-ontwikkelingen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en uploaden dit in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N3 Veilig & Copilot AI",
        "tekst": "Combineer AVG-anonimisering, 4-delige Copilot-prompt, hallucinatie-factcheck, AI-label en licentiekeuze."
      },
      {
        "titel": "AVG + Phishing combineren",
        "tekst": "Anonimiseer alle persoonsgegevens op AVG & Redactie en rapporteer op Phishing & Fraude uitsluitend echte rode vlaggen bij ICT-beveiliging."
      },
      {
        "titel": "4-delige prompt, factcheck & CC-BY",
        "tekst": "Bouw een volledige AVG-veilige prompt, markeer alle hallucinaties in de AI-output, voeg het AI-label toe en kies Creative Commons CC-BY."
      }
    ],
    "docenttips": "Bespreek na de proef kort welk AI-label studenten in hun eigen opleiding mogen gebruiken; dat koppelt de simulator direct aan het actuele schoolbeleid.",
    "bpvReflectie": [
      "Hoe pas je de combinatie van AVG, auteursrecht en Copilot-factchecking toe tijdens je BPV?",
      "Wat is jouw persoonlijke gouden regel bij het inzetten van generatieve AI op de werkvloer?"
    ],
    "missions": [
      {
        "id": "n3-veilig-ai-w5-m1",
        "title": "Praktijkproef 1: Klantcase anonimiseren en phishing onderscheppen",
        "engine": "security-ai",
        "briefing": "Anonimiseer alle persoonsgegevens op \"AVG & Redactie\" en meld op \"Phishing & Fraude\" alle echte rode vlaggen bij ICT-beveiliging.",
        "hint": "Werk eerst AVG & Redactie af en schakel daarna naar Phishing & Fraude.",
        "checklist": [
          {
            "id": "c1",
            "label": "Klantcase volledig AVG-geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "Phishingkenmerken gemarkeerd en gemeld bij ICT"
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "phishingFlagsFound",
              "requiredAction": "report_ict"
            }
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Projectdossier Klantservice Havenkwartier — Intake 2026:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Contactpersoon M. Yilmaz (06-62019485)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "verzoekt overdracht van onderhoudshistorie;",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "BSN 571029384",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "privé-adres: m.yilmaz@privepost.example",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Team: Binnendienst Westpoort.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "phishing": {
            "channel": "E-mail (Outlook — Projectteam)",
            "sender": "facturatie@leverancier-havenkwartier.invalid",
            "message": "Spoedwijziging rekeningnummer! Maak openstaande factuur € 6.420 vandaag vóór 16:00 uur over op ons nieuwe IBAN NL88FAKE0091827364 en bevestig via portaal-factuurcheck.invalid/akkoord.",
            "flags": [
              {
                "id": "fl1",
                "label": "Afwijkend afzenderdomein (leverancier-havenkwartier.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Onverwachte IBAN-wijziging onder tijdsdruk (\"vóór 16:00 uur\")",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Verdachte bevestigingslink (portaal-factuurcheck.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Normale vermelding van een factuurbedrag in euro",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "completionSummary": "Scherp gehandeld! Je combineert AVG-anonimisering met snelle phishing-escalatie en beschermt zo klant én organisatie."
        }
      },
      {
        "id": "n3-veilig-ai-w5-m2",
        "title": "Praktijkproef 2: Complete 4-delige Copilot-prompt veilig uitvoeren",
        "engine": "security-ai",
        "briefing": "Bouw op \"Copilot AI & Licenties\" een volledige prompt (Doel + Context + Bron + Verwachting), bevestig de AVG-check en voer de prompt uit.",
        "hint": "Vul alle 4 de promptvelden zonder persoonsgegevens, klik AVG-check en Uitvoeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "AVG-check op de Copilot-prompt bevestigd"
          },
          {
            "id": "c2",
            "label": "Volledige 4-delige prompt (Doel+Context+Bron+Verwachting) uitgevoerd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPiiScrubbed"
            },
            "c2": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Een 4-delige prompt (Doel, Context, Bron, Verwachting) levert direct een gerichter zakelijk concept op.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Je moet altijd het volledige klantadres in het veld Context zetten zodat Copilot beleefder schrijft.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Na uitvoering controleer je het concept altijd op juistheid en geschiktheid voor de ontvanger.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Microsoft 365 Copilot slaat automatisch alle privéwachtwoorden op in SharePoint.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          },
          "completionSummary": "Professioneel geprompt! Een complete 4-delige prompt mét AVG-check levert direct bruikbare en veilige zakelijke concepten op."
        }
      },
      {
        "id": "n3-veilig-ai-w5-m3",
        "title": "Praktijkproef 3: Hallucinaties vangen, labelen en licentie kiezen",
        "engine": "security-ai",
        "briefing": "Markeer alle hallucinaties in de AI-output, voeg het AI-label toe en kies \"Creative Commons (CC-BY met bronvermelding)\".",
        "hint": "Markeer de 2 onjuiste uitspraken, klik AI-label en kies CC-BY.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle hallucinaties in de AI-output onderschept"
          },
          {
            "id": "c3",
            "label": "Transparant AI-label toegevoegd"
          },
          {
            "id": "c2",
            "label": "Juiste licentie (CC-BY) vastgelegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c3": {
              "type": "copilotLabeled"
            },
            "c2": {
              "type": "licenseSelected",
              "expected": "cc-by"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Met een transparant AI-label en CC-BY bronvermelding werk je aantoonbaar betrouwbaar op de werkvloer.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Volgens de MBO Raad is het verboden om in Word ooit een inhoudsopgave automatisch te genereren.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Microsoft Teams-kanalen helpen om projectcommunicatie en bestanden per onderwerp te ordenen.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Een Creative Commons CC-BY-licentie betekent dat je verplicht 500 euro per presentatie moet betalen.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          },
          "completionSummary": "Kritisch en transparant! Hallucinaties onderscheppen, AI labelen en CC-BY toepassen maken je werk aantoonbaar betrouwbaar."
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
