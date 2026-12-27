(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-onedrive-sharepoint-w1",
    "level": 2,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 1,
    "isExam": false,
    "title": "Logische mappenstructuur bouwen in OneDrive",
    "subtitle": "Losse stage- en werkdocumenten ordenen in een heldere mappenboom voor Administratiekantoor Amstel",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Productivity"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "5.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Ontwerpt een logische hoofd- en submappenstructuur in OneDrive op basis van klant, jaar of project.",
      "Maakt een aparte archiefmap in OneDrive aan en verplaatst verouderde bestanden veilig zonder dubbele kopieën achter te laten.",
      "Plaatst bestaande losse documenten op de juiste plek zodat nieuwe collega’s niet hoeven te zoeken."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen een overvolle OneDrive-hoofdmap van Administratiekantoor Amstel met 35 losse bestanden en meten hoe lang het duurt om één factuur terug te vinden."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je een overzichtelijke mappenboom opbouwt (maximaal drie lagen diep) en hoe je lijstweergave en sortering op wijzigingsdatum instelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de OneDrive-simulator een gestructureerde mappenboom voor Klanten, Administratie en Stage en verplaatsen alle losse bestanden netjes."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Klassikaal vergelijken we twee mappenstructuren en bespreken we waarom te veel lege of diep geneste mappen op stage juist onhandig zijn."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle mappen- en weergavevinkjes en slaan hun resultaat voor Week 1 op in het Voortgangspaspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Mappenstructuur",
        "tekst": "Nummer je hoofdmappen (bijv. 01_Stage, 02_Opdrachten, 03_Archief) zodat ze altijd in logische volgorde blijven staan."
      },
      {
        "titel": "Nieuwe map in één klik",
        "tekst": "Klik op + Nieuw → Map (of gebruik Ctrl+Shift+N in Windows Verkenner) en geef elke map een korte, duidelijke naam zonder losse spaties."
      },
      {
        "titel": "Logische hoofd- en submappen",
        "tekst": "Scheid school, stage en projecten in aparte hoofdmappen zodat je bestanden tijdens een overleg binnen vijf seconden terugvindt."
      }
    ],
    "docenttips": "Laat studenten direct op de sorteerknoppen klikken (Naam, Gewijzigd) — veel MBO-studenten kennen die standaardfunctie nog niet.",
    "bpvReflectie": [
      "Waarom helpt een genummerde mappenstructuur om bestanden op je stage binnen tien seconden terug te vinden?",
      "Welke drie hoofdmappen gebruik je zelf het liefst in je ROCvA OneDrive?"
    ],
    "missions": [
      {
        "id": "n2-onedrive-sharepoint-w1-m1",
        "title": "Opdracht 1: Logische mappenstructuur aanleggen in OneDrive",
        "engine": "onedrive",
        "briefing": "Bouw een heldere OneDrive-structuur voor je opleiding: maak de hoofdmappen \"01_BPV_Stage\" en \"02_Schoolopdrachten\" aan.",
        "hint": "Klik met je rechtermuisknop op het lege vlak → Nieuw ▸ Map (of gebruik \"+ Nieuw ▾ → Map\" / Ctrl+Shift+N), typ de mapnaam en druk op Enter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Map met \"Stage\" aangemaakt in OneDrive"
          },
          {
            "id": "c2",
            "label": "Map met \"School\" aangemaakt in OneDrive"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Administratiekantoor Amstel",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Startchecklist_Amstel_2026.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Inwerkdocument)"
              ],
              "metadata": {
                "afdeling": "Administratie",
                "status": "Definitief"
              },
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Inwerkrooster_Balie_Amstel.pdf",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Weekplanning)"
              ],
              "metadata": {
                "afdeling": "Balie",
                "status": "Definitief"
              },
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "folderExists",
              "nameIncludes": "stage",
              "area": "onedrive"
            },
            "c2": {
              "type": "folderExists",
              "nameIncludes": "school",
              "area": "onedrive"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Administratiekantoor Amstel (Logische mappenstructuur aanleggen in OneDrive): zo bouwen jij en je collega’s op een vaste mappenstructuur waarin elk bestand direct vindbaar is."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w1-m2",
        "title": "Opdracht 2: Archiefmap aanmaken en oud document verplaatsen",
        "engine": "onedrive",
        "briefing": "Maak een map \"03_Archief\" aan en verplaats het verouderde bestand vanuit Mijn bestanden naar deze archiefmap door het te slepen naar de map (of via de knop \"Verplaatsen\" in de werkbalk).",
        "hint": "Maak eerst \"03_Archief\" via Rechtermuisknop → Nieuw ▸ Map (of + Nieuw ▾) en sleep het bestand daarna op de gele map (of gebruik de knop \"Verplaatsen\" in de werkbalk).",
        "checklist": [
          {
            "id": "c1",
            "label": "Map Archief aangemaakt"
          },
          {
            "id": "c2",
            "label": "Oud document verplaatst naar Archief"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Rooster_vorig_jaar.xlsx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "folderExists",
              "nameIncludes": "archief"
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderNameIncludes": "archief"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Administratiekantoor Amstel (Archiefmap aanmaken en oud document verplaatsen): zo bouwen jij en je collega’s op een vaste mappenstructuur waarin elk bestand direct vindbaar is."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w1-m3",
        "title": "Opdracht 3: Losse stagebestanden sorteren in de juiste hoofdmappen",
        "engine": "onedrive",
        "briefing": "Zet \"BPV_Logboek_2026.docx\" in de map \"01_Stage\" en \"Evaluatie_Docent.pdf\" in de map \"02_Beoordelingen\".",
        "hint": "Sleep elk bestand direct op de juiste gele map in Verkenner, of klik op \"Verplaatsen\" in de werkbalk / gebruik Knippen (Ctrl+X) en Plakken (Ctrl+V).",
        "checklist": [
          {
            "id": "c1",
            "label": "BPV_Logboek verplaatst naar 01_Stage"
          },
          {
            "id": "c2",
            "label": "Evaluatie verplaatst naar 02_Beoordelingen"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "fl-st",
              "name": "01_Stage",
              "area": "onedrive"
            },
            {
              "id": "fl-be",
              "name": "02_Beoordelingen",
              "area": "onedrive"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "BPV_Logboek_2026.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Evaluatie_Docent.pdf",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "fl-st"
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f2",
              "folderId": "fl-be"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Administratiekantoor Amstel (Losse stagebestanden sorteren in de juiste hoofdmappen): zo staan werkbestanden op de afgesproken team- of archieflocatie in plaats van verspreid in losse mappen."
        }
      }
    ]
  },
  {
    "id": "n2-onedrive-sharepoint-w2",
    "level": 2,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 2,
    "isExam": false,
    "title": "Eenduidige bestandsnamen kiezen en bestanden verplaatsen",
    "subtitle": "Chaosbestanden zoals 'definitief2_echt.docx' hernoemen volgens vaste datumnotatie en naar de juiste map verplaatsen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Productivity"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "1.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Hernoemt onduidelijke bestanden volgens een vaste naamconventie (JJJJ-MM-DD_Onderwerp_Versie).",
      "Hernoemt onduidelijke scans met een herkenbaar onderwerp zonder spaties en verplaatst ze direct naar de juiste jaarmap.",
      "Werkt een conceptbestand bij naar een eenduidig versienummer (v2) zonder spaties en plaatst het in de gedeelde SharePoint-bibliotheek."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Op het bord staan vijf versies naast elkaar: offerte_nieuw.docx, offerte_def.docx en offerte_echt_laatste.docx; studenten raden welke naar de klant moet en ontdekken het risico."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de voordelen van ISO-datumnotatie (JJJJ-MM-DD) uit voor automatisch chronologisch sorteren en demonstreert slim zoeken en verplaatsen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de OneDrive-simulator sporen studenten verstopte bestanden op, hernoemen zij ze volgens de bedrijfsregel zonder verboden tekens en zetten elk bestand in de goede map."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke verboden tekens (/ \\ : * ? \") foutmeldingen geven bij opslaan en welke naamconventie studenten voor hun eigen BPV-map gaan gebruiken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren dat geen enkel chaosbestand meer over is en leggen Week 2 vast in het voortgangsoverzicht."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Eenduidige bestandsnamen",
        "tekst": "Gebruik JJJJ-MM-DD_Onderwerp_v1.docx zonder spaties of vage woorden als \"definitief2\"."
      },
      {
        "titel": "Snel hernoemen met F2",
        "tekst": "Selecteer een bestand en druk op F2 (of klik op Naam wijzigen) om vage namen zoals \"oud_def2\" te vervangen door datum + onderwerp."
      },
      {
        "titel": "Verplaatsen zonder dubbele kopieën",
        "tekst": "Gebruik Ctrl+X (knippen) en Ctrl+V (plakken) of de knop Verplaatsen zodat je geen dubbele versies in verschillende mappen krijgt."
      }
    ],
    "docenttips": "Laat op het scherm direct zien dat 2026-03-09 automatisch netjes vóór 2026-11-02 sorteert, terwijl 9-3-2026 door elkaar husselt.",
    "bpvReflectie": [
      "Waarom werken datums in formaat 2026-06-15 beter bij sorteren op naam dan 15-06-2026?",
      "Welke problemen ontstaan er als collega’s bestanden opslaan als \"Document (1)\" of \"Nieuw_def_ECHT\"?"
    ],
    "missions": [
      {
        "id": "n2-onedrive-sharepoint-w2-m1",
        "title": "Opdracht 1: Slordige bestandsnaam omzetten naar standaardnaam zonder spaties",
        "engine": "onedrive",
        "briefing": "Wijzig de naam van \"verslag def def oud.docx\" naar een strakke bestandsnaam zonder spaties met \"2026\" en \"Verslag\" erin, zonder het woord \"oud\".",
        "hint": "Selecteer het bestand, druk op F2 (of klik op \"Naam wijzigen\" in de werkbalk), typ bijv. 2026-06_Verslag_BPV.docx en druk op Enter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand bevat \"2026\" en \"Verslag\" zonder spaties"
          },
          {
            "id": "c2",
            "label": "Woord \"oud\" volledig verwijderd"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "verslag def def oud.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "verslag",
              "noSpaces": true
            },
            "c2": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "2026",
              "excludes": "oud"
            }
          },
          "completionSummary": "Goed uitgevoerd (Slordige bestandsnaam omzetten naar standaardnaam zonder spaties): daarmee verdwijnen onduidelijke namen zoals “Document1” en herkent iedereen direct versie en onderwerp."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w2-m2",
        "title": "Opdracht 2: Factuur hernoemen met klantnaam en naar map Facturen verplaatsen",
        "engine": "onedrive",
        "briefing": "Wijzig de naam van \"scan0091.pdf\" zodat \"Factuur\" zonder spaties in de naam staat en verplaats het bestand naar de map \"Facturen_2026\".",
        "hint": "Gebruik eerst \"Naam wijzigen (F2)\" voor \"Factuur_2026_091.pdf\" en sleep het bestand daarna naar de gele map Facturen_2026 (of klik op \"Verplaatsen\" in de werkbalk).",
        "checklist": [
          {
            "id": "c1",
            "label": "Scan hernoemd met \"Factuur\" zonder spaties"
          },
          {
            "id": "c2",
            "label": "Bestand verplaatst naar Facturen_2026"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "fl-f",
              "name": "Facturen_2026",
              "area": "onedrive"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "scan0091.pdf",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "factuur",
              "noSpaces": true
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "fl-f"
            }
          },
          "completionSummary": "Goed uitgevoerd (Factuur hernoemen met klantnaam en naar map Facturen verplaatsen): daarmee verdwijnen onduidelijke namen zoals “Document1” en herkent iedereen direct versie en onderwerp."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w2-m3",
        "title": "Opdracht 3: Versienummer netjes bijwerken en ordenen",
        "engine": "onedrive",
        "briefing": "Wijzig de naam van \"Handleiding_concept.docx\" naar een naam met \"v2\" (zonder \"concept\" en zonder spaties) en zet het in de SharePoint-bibliotheek.",
        "hint": "Klik op \"Naam wijzigen (F2)\" voor \"Handleiding_v2.docx\" en verplaats het bestand daarna via \"Verplaatsen\" naar \"SharePoint — Teamdocumenten\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand hernoemd met \"v2\" zonder \"concept\""
          },
          {
            "id": "c2",
            "label": "Verplaatst naar SharePoint — Teamdocumenten"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "Handleiding_concept.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "v2",
              "excludes": "concept",
              "noSpaces": true
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "sp-team"
            }
          },
          "completionSummary": "Goed uitgevoerd (Versienummer netjes bijwerken en ordenen): daarmee verdwijnen onduidelijke namen zoals “Document1” en herkent iedereen direct versie en onderwerp."
        }
      }
    ]
  },
  {
    "id": "n2-onedrive-sharepoint-w3",
    "level": 2,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 3,
    "isExam": false,
    "title": "Veilig een link delen met alleen lezen of bewerken",
    "subtitle": "Een dienstrooster delen met directe collega's zonder de optie 'Iedereen met de link kan bewerken' open te zetten",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "2.2 (Niveau A)",
      "4.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Voorkomt datalekken op klantbestanden door een openbare link direct te beperken tot Specifieke personen met alleen leesrechten.",
      "Stelt het juiste deelbereik en machtigingsniveau (binnen organisatie met Kan bewerken) in voor samenwerking aan een projectplan.",
      "Beveiligt een tijdelijke deellink op een stageverslag met Specifieke personen, Alleen weergeven en een automatische vervaldatum."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een openbaar gedeeld dienstrooster met telefoonnummers van collega’s belandt bij een buitenstaander; we analyseren welke ene verkeerde vink dit veroorzaakte."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht het deeldialoog in OneDrive stap voor stap toe en laat het verschil zien tussen Alleen weergeven (rooster lezen) en Kan bewerken (samen aan een verslag werken)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten configureren in de OneDrive-simulator veilige deellinks voor drie werkscenario’s en herstellen een te ruim gedeeld personeelsbestand naar veilige rechten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken twee praktijksituaties op stage: wanneer geef je een stagebegeleider alleen leesrechten en wanneer juist bewerkrechten?"
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle AVG-deelcontroles geslaagd zijn zonder waarschuwingen en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Veilig delen",
        "tekst": "Kies \"Alleen personen binnen organisatie\" of \"Specifieke personen\" en geef alleen \"Kan bewerken\" als iemand echt mag wijzigen."
      },
      {
        "titel": "Deelrechten via Delen-dialoog",
        "tekst": "Klik op een bestand → Delen en kies \"Personen binnen organisatie\" met \"Alleen weergeven\" als collega’s niets mogen overschrijven."
      },
      {
        "titel": "AVG-check bij klantbestanden",
        "tekst": "Kies bij bestanden met persoonsgegevens nooit \"Iedereen met de link\" en stel waar mogelijk altijd een vervaldatum in."
      }
    ],
    "docenttips": "Laat de foutfeedback op “Iedereen met de link kan bewerken” klassikaal één keer voorbijkomen zodat iedereen de gevaren van anonieme bewerklinks direct herkent.",
    "bpvReflectie": [
      "Waarom is \"Iedereen met de link kan bewerken\" bijna altijd een slecht idee op de werkvloer?",
      "Wanneer geef je een collega alleen leesrechten (\"Alleen weergeven\")?"
    ],
    "missions": [
      {
        "id": "n2-onedrive-sharepoint-w3-m1",
        "title": "Opdracht 1: Openbare link met persoonsgegevens direct dichtzetten",
        "engine": "onedrive",
        "briefing": "Het bestand \"Klantgegevens_Amstel_BPV.xlsx\" staat onveilig op \"Iedereen met de link\" + bewerken! Beperk de deelrechten tot \"Specifieke personen\" met alleen \"Alleen weergeven (Lezen)\".",
        "hint": "Selecteer \"Klantgegevens_Amstel_BPV.xlsx\", klik op \"Delen\" in de werkbalk, kies Specifieke personen + Alleen weergeven en klik op \"Deelrechten opslaan\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Openbare \"Iedereen\"-link gedicht naar Specifieke personen"
          },
          {
            "id": "c2",
            "label": "Machtiging teruggezet van Bewerken naar Alleen weergeven (Lezen)"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "fl-amstel",
              "name": "01_Administratie_Amstel",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Administratiekantoor Amstel",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Dienstrooster_Balie_Juni.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Vastgesteld rooster)"
              ],
              "metadata": {
                "afdeling": "Balie",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Klantgegevens_Amstel_BPV.xlsx",
              "folderId": "root",
              "deleted": false,
              "containsPii": true,
              "version": "1.0",
              "versions": [
                "1.0 (Export relatiebeheer)"
              ],
              "metadata": {
                "afdeling": "Administratie",
                "status": "Vertrouwelijk"
              },
              "share": {
                "scope": "anyone",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileShared",
              "fileId": "f2",
              "scope": "specific",
              "forbidAnyone": true
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f2",
              "role": "view"
            }
          },
          "completionSummary": "Goed uitgevoerd (Openbare link met persoonsgegevens direct dichtzetten): daarmee voorkom je een AVG-datalek door bestanden alleen met de juiste doelgroep en rechten te delen."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w3-m2",
        "title": "Opdracht 2: Projectplan veilig delen binnen de organisatie om samen te werken",
        "engine": "onedrive",
        "briefing": "Deel het projectplan met \"Alleen personen binnen organisatie\" en machtiging \"Kan bewerken\" zodat je klasgenoten direct kunnen meewerken.",
        "hint": "Selecteer het document → klik op \"Delen\" → kies Alleen personen binnen organisatie + Kan bewerken → Deelrechten opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelbereik ingesteld op Alleen personen binnen organisatie"
          },
          {
            "id": "c2",
            "label": "Machtiging ingesteld op Kan bewerken"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "Projectplan_Team2.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileShared",
              "fileId": "f1",
              "scope": "org"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f1",
              "role": "edit"
            }
          },
          "completionSummary": "Goed uitgevoerd (Projectplan veilig delen binnen de organisatie om samen te werken): daarmee voorkom je een AVG-datalek door bestanden alleen met de juiste doelgroep en rechten te delen."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w3-m3",
        "title": "Opdracht 3: Tijdelijke deellink met vervaldatum instellen",
        "engine": "onedrive",
        "briefing": "Deel het stageverslag met \"Specifieke personen\" (Alleen weergeven) én stel een vervaldatum in zodat de link na de beoordeling automatisch verloopt.",
        "hint": "Selecteer het bestand, klik op \"Delen\" in de werkbalk (of Rechtermuisknop → Delen), kies de rechten + vervaldatum en klik op Deelrechten opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelbereik ingesteld op Specifieke personen (Alleen weergeven)"
          },
          {
            "id": "c2",
            "label": "Vervaldatum ingevuld zodat de link automatisch verloopt"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "Stageverslag_Beoordeling.pdf",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileShared",
              "fileId": "f1",
              "scope": "specific",
              "role": "view"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f1",
              "requireExpiry": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Tijdelijke deellink met vervaldatum instellen): daarmee voorkom je een AVG-datalek door bestanden alleen met de juiste doelgroep en rechten te delen."
        }
      }
    ]
  },
  {
    "id": "n2-onedrive-sharepoint-w4",
    "level": 2,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 4,
    "isExam": false,
    "title": "Werken in een gedeelde SharePoint-map en de Prullenbak gebruiken",
    "subtitle": "Het verschil tussen eigen OneDrive en team-SharePoint toepassen en een gewist leveringsdocument terughalen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "5.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Herstelt per ongeluk verwijderde werkbestanden veilig uit de cloud-Prullenbak naar hun oorspronkelijke locatie.",
      "Verplaatst een gezamenlijk handboek vanuit persoonlijke OneDrive naar de gedeelde SharePoint-bibliotheek met interne bewerkrechten.",
      "Haalt na een foutieve bewerking een eerdere documentversie (v1.0) terug via Versiegeschiedenis en geeft het bestand een eenduidige naam."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een vertrekkende stagiair had alle klantafspraken alleen op de eigen OneDrive staan en een collega wiste per ongeluk de pakbon; we bekijken wat er dan misgaat."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent tekent het simpele verschil op het bord: OneDrive = jouw eigen kluisje, SharePoint = de gezamenlijke teamkast, en demonstreert herstel vanuit de Prullenbak."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de OneDrive/SharePoint-simulator verplaatsen studenten teamdocumenten naar de SharePoint-bibliotheek en halen zij een gewiste leveringsbon foutloos terug uit de Prullenbak."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe lang gewiste bestanden in de Prullenbak blijven staan en waarom je na een stage-overdracht altijd checkt of teamfiles in SharePoint staan."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle herstel- en bibliotheekmissies en bereiden zich voor op de praktijkproef van Week 5."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Prullenbak herstellen",
        "tekst": "Per ongeluk een bestand verwijderd? Open het tabblad Prullenbak en klik op \"Herstellen\" zodat het terugkeert op de oude plek."
      },
      {
        "titel": "SharePoint vs OneDrive",
        "tekst": "OneDrive is voor jouw eigen werkbestanden; verplaats gezamenlijke teamdocumenten naar SharePoint zodat het hele team meewerkt."
      },
      {
        "titel": "Versies & Naam wijzigen (F2)",
        "tekst": "Herstel bij een foutieve wijziging een eerdere versie via \"Versies\" en geef het document met \"Naam wijzigen (F2)\" een duidelijke naam."
      }
    ],
    "docenttips": "De metafoor “OneDrive = eigen bureau/kluisje, SharePoint = afdelingskast” blijft bij alle MBO-niveaus direct hangen.",
    "bpvReflectie": [
      "Waarom zet je gezamenlijke afdelingsbestanden op SharePoint en niet in je persoonlijke OneDrive?",
      "Hoe helpt de Prullenbak je wanneer een collega per ongeluk een belangrijk bestand wist?"
    ],
    "missions": [
      {
        "id": "n2-onedrive-sharepoint-w4-m1",
        "title": "Opdracht 1: Per ongeluk verwijderd bestand herstellen uit de Prullenbak",
        "engine": "onedrive",
        "briefing": "Een stagiair heeft per ongeluk twee bestanden verwijderd: \"Rooster_Juni_2026.xlsx\" én \"Inwerkchecklist_2026.docx\". Open het tabblad \"Prullenbak\" en herstel beide bestanden direct.",
        "hint": "Klik bovenaan op \"Prullenbak\" en druk bij beide verwijderde bestanden op \"Herstellen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Rooster_Juni_2026.xlsx hersteld uit de Prullenbak"
          },
          {
            "id": "c2",
            "label": "Inwerkchecklist_2026.docx hersteld uit de Prullenbak"
          }
        ],
        "config": {
          "initialArea": "recycle",
          "files": [
            {
              "id": "f1",
              "name": "Rooster_Juni_2026.xlsx",
              "folderId": "sp-team",
              "deleted": true,
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Inwerkchecklist_2026.docx",
              "folderId": "sp-team",
              "deleted": true,
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRestored",
              "fileId": "f1"
            },
            "c2": {
              "type": "fileRestored",
              "fileId": "f2"
            }
          },
          "completionSummary": "Goed uitgevoerd (Per ongeluk verwijderd bestand herstellen uit de Prullenbak): daarmee red je per ongeluk verwijderde werkdocumenten op tijd uit de Prullenbak."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w4-m2",
        "title": "Opdracht 2: Teambestand verplaatsen naar de gedeelde SharePoint-bibliotheek",
        "engine": "onedrive",
        "briefing": "Het gezamenlijke handboek staat nog privé in jouw Mijn bestanden. Verplaats het naar \"SharePoint — Teamdocumenten\" én deel het binnen de organisatie met bewerkrechten zodat het hele team erin kan werken.",
        "hint": "Sleep het bestand naar \"SharePoint — Teamdocumenten\" (of gebruik de knop \"Verplaatsen\") en klik daarna op \"Delen\" om \"Alleen personen binnen organisatie\" + \"Kan bewerken\" op te slaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Teambestand verplaatst naar SharePoint — Teamdocumenten"
          },
          {
            "id": "c2",
            "label": "Gedeeld binnen organisatie met bewerkrechten"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "Teamhandboek_Balie.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "sp-team"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f1",
              "scope": "org",
              "role": "edit"
            }
          },
          "completionSummary": "Goed uitgevoerd (Teambestand verplaatsen naar de gedeelde SharePoint-bibliotheek): zo staan werkbestanden op de afgesproken team- of archieflocatie in plaats van verspreid in losse mappen."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w4-m3",
        "title": "Opdracht 3: Vorige versie 1.0 terughalen na foutieve bewerking",
        "engine": "onedrive",
        "briefing": "In versie 2.0 van \"Werkafspraken_balie_oud.docx\" zijn per ongeluk belangrijke regels weggehaald. Herstel versie 1.0 via \"Versies\" en geef het bestand daarna met \"Naam wijzigen (F2)\" een nette naam zonder \"oud\" en zonder spaties (met \"Definitief\" of \"2026\").",
        "hint": "Selecteer het document, klik op \"Versies\" in de werkbalk → \"Versie 1.0 herstellen\" en gebruik daarna \"Naam wijzigen (F2)\" (bijv. \"Werkafspraken_Balie_2026.docx\").",
        "checklist": [
          {
            "id": "c1",
            "label": "Goedgekeurde versie 1.0 van het document hersteld"
          },
          {
            "id": "c2",
            "label": "Bestand netjes hernoemd zonder \"oud\" en zonder spaties"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "fl-bpv",
              "name": "01_Balie_Documenten",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Teamdocumenten",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Werkafspraken_balie_oud.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurd door praktijkopleider)",
                "2.0 (Per ongeluk regels gewist tijdens typen)"
              ],
              "metadata": {
                "afdeling": "Balie",
                "status": "Herstel nodig"
              },
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Telefoonlijst_Receptie.pdf",
              "folderId": "fl-bpv",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Definitief)"
              ],
              "metadata": {
                "afdeling": "Receptie",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "versionRestored",
              "fileId": "f1",
              "version": "1.0"
            },
            "c2": {
              "type": "fileRenamed",
              "fileId": "f1",
              "excludes": "oud",
              "noSpaces": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Vorige versie 1.0 terughalen na foutieve bewerking): zo herstel je foutieve wijzigingen binnen enkele seconden zonder verloren werk opnieuw te maken."
        }
      }
    ]
  },
  {
    "id": "n2-onedrive-sharepoint-w5",
    "level": 2,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef OneDrive & SharePoint Niveau 2: Digitale projectmap inrichten",
    "subtitle": "Een complete projectmap bouwen, bestanden correct hernoemen, veilig met leesrechten delen en een verwijderd bestand herstellen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "2.2 (Niveau B)",
      "4.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Richt zelfstandig een overzichtelijke OneDrive-projectmap in met een eenduidige, spatieloze bestandsnaam volgens datumconventie.",
      "Stelt AVG-veilige deelrechten binnen de organisatie in met uitsluitend leesrechten en een automatische vervaldatum voor klantbestanden.",
      "Redt een per ongeluk gewist notulenbestand uit de Prullenbak en plaatst het direct in de gedeelde SharePoint-teammap (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef OneDrive & SharePoint Niveau 2: een nieuw afdelingsproject start maandag en jij richt de volledige digitale werkomgeving veilig en netjes in."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de beoordelingspunten van de Praktijkproef: structuur, bestandsnamen, veilige rechten zonder over-sharing, herstel en de slaagnorm van ≥ 80%."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle opdrachten van de Praktijkproef in de OneDrive/SharePoint-simulator tot elk controlepunt groen kleurt."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken studenten welke fout bij cloudbeheer het gevaarlijkst is op een BPV-plek en hoe zij die nu standaard voorkomen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 OneDrive & SharePoint",
        "tekst": "Richt een projectmap in, hernoem netjes, verplaats naar SharePoint, herstel een verwijderd bestand en deel AVG-veilig."
      },
      {
        "titel": "Mappen, hernoemen & Prullenbak",
        "tekst": "Maak je projectmap met + Nieuw → Map, hernoem bestanden met F2 en herstel verwijderde bestanden via Prullenbak → Herstellen."
      },
      {
        "titel": "Veilig delen & SharePoint",
        "tekst": "Zet klantbestanden via Delen op \"Alleen personen binnen organisatie\" + \"Alleen weergeven\" met vervaldatum en plaats teamwerk in SharePoint."
      }
    ],
    "docenttips": "Wijs studenten er vóór de start op dat ze de deelrechten pas bevestigen nadat ze zowel doelgroep als Alleen lezen/Bewerken hebben gecontroleerd.",
    "bpvReflectie": [
      "Wat zijn de drie belangrijkste regels voor veilig en overzichtelijk cloudwerken in jouw BPV-bedrijf?",
      "Hoe leg je aan een nieuwe stagiair het verschil uit tussen OneDrive en SharePoint?"
    ],
    "missions": [
      {
        "id": "n2-onedrive-sharepoint-w5-m1",
        "title": "Praktijkproef 1: Projectmap aanmaken, bestand hernoemen en verplaatsen",
        "engine": "onedrive",
        "briefing": "Maak een map \"Project_2026\" aan, wijzig de naam van \"concept_oud.docx\" naar een nette naam met \"2026\" zonder spaties en zonder \"oud\", en verplaats het bestand naar de nieuwe map.",
        "hint": "Maak eerst de map via Rechtermuisknop → Nieuw ▸ Map (of + Nieuw ▾), klik op \"Naam wijzigen (F2)\" en sleep het bestand daarna naar de nieuwe map (of gebruik \"Verplaatsen\").",
        "checklist": [
          {
            "id": "c1",
            "label": "Map \"Project_2026\" aangemaakt"
          },
          {
            "id": "c2",
            "label": "Bestand netjes hernoemd (bevat \"2026\", geen spaties, zonder \"oud\")"
          },
          {
            "id": "c3",
            "label": "Bestand verplaatst naar map Project_2026"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "concept_oud.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "folderExists",
              "nameIncludes": "project"
            },
            "c2": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "2026",
              "excludes": "oud",
              "noSpaces": true
            },
            "c3": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderNameIncludes": "project"
            }
          },
          "completionSummary": "Goed georganiseerd! Eenduidige bestandsnamen en een logische mappenstructuur besparen jou en je team elke dag zoektijd."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w5-m2",
        "title": "Praktijkproef 2: AVG-veilige deelrechten instellen met vervaldatum",
        "engine": "onedrive",
        "briefing": "Deel het klantbestand NIET openbaar, maar stel \"Alleen personen binnen organisatie\" met \"Alleen weergeven (Lezen)\" én een vervaldatum in.",
        "hint": "Selecteer het klantbestand → Alleen personen binnen organisatie + Alleen weergeven + datum → Deelrechten opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelrechten van het klantbestand beperkt tot Alleen personen binnen organisatie (Lezen)"
          },
          {
            "id": "c2",
            "label": "Vervaldatum toegevoegd aan de deellink van het klantbestand"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "checks": {
            "c1": {
              "type": "fileShared",
              "fileId": "f2",
              "scope": "org",
              "forbidAnyone": true,
              "role": "view"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f2",
              "requireExpiry": true
            }
          },
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive",
              "parentId": null
            },
            {
              "id": "fl-bpv",
              "name": "BPV_Balie_2026",
              "area": "onedrive",
              "parentId": "root"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Teamdocumenten",
              "area": "sharepoint",
              "parentId": null
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Rooster_Balie_Week25.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              },
              "version": "1.0",
              "versions": [
                "1.0 (Definitief)"
              ],
              "metadata": {
                "afdeling": "Balie",
                "status": "Goedgekeurd"
              }
            },
            {
              "id": "f2",
              "name": "Klantcontacten_Westpoort_AVG.xlsx",
              "folderId": "root",
              "deleted": false,
              "containsPii": true,
              "share": {
                "scope": "anyone",
                "role": "edit",
                "expiry": ""
              },
              "version": "1.0",
              "versions": [
                "1.0 (Initieel)"
              ],
              "metadata": {
                "afdeling": "Klantenservice",
                "status": "Vertrouwelijk"
              }
            }
          ],
          "completionSummary": "Veilig gedeeld! Alleen-lezen binnen de organisatie met vervaldatum voorkomt dat klantgegevens ongewenst rondzwerven."
        }
      },
      {
        "id": "n2-onedrive-sharepoint-w5-m3",
        "title": "Praktijkproef 3: Bestand uit Prullenbak redden en naar SharePoint zetten",
        "engine": "onedrive",
        "briefing": "Herstel het gewiste notulenbestand uit de Prullenbak en zorg dat het in \"SharePoint — Teamdocumenten\" staat.",
        "hint": "Prullenbak → Herstellen; controleer daarna de maplocatie.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gewist bestand hersteld"
          },
          {
            "id": "c2",
            "label": "Bestand staat in SharePoint — Teamdocumenten"
          }
        ],
        "config": {
          "initialArea": "recycle",
          "files": [
            {
              "id": "f1",
              "name": "Notulen_Projectgroep.docx",
              "folderId": "root",
              "deleted": true,
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRestored",
              "fileId": "f1"
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "sp-team"
            }
          },
          "completionSummary": "Bestand gered! Via de Prullenbak en SharePoint raak je op stage geen belangrijk teamwerk meer kwijt."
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
