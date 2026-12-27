(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-powerpoint-w1",
    "level": 3,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 1,
    "isExam": false,
    "title": "Het diamodel (Slide Master) aanpassen en secties ordenen",
    "subtitle": "Huisstijlkleuren, voettekst en vaste indelingen centraal instellen via het Diamodel en een projectpitch opdelen in secties",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.1",
      "MO-310 2.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Past lettertype, huisstijlkleuren, voettekst en logo centraal aan in het Diamodel (Slide Master) voor alle dia’s tegelijk.",
      "Verdeelt een grotere presentatie in logische, benoemde secties om overzicht en volgorde strak te beheren.",
      "Kiest de Vergelijkingsindeling voor gestructureerde keuzedia’s en bereidt de toelichting voor met gerichte sprekersnotities."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een team heeft 24 losse dia’s waarin het logo op elke dia net ergens anders staat; we laten zien waarom het Diamodel dit in één minuut voor alle dia’s oplost."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het verschil tussen de bovenste hoofddia in het Diamodel en de onderliggende indelingen, en toont hoe je secties toevoegt en hernoemt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten passen in de PowerPoint-simulator het Diamodel aan (huisstijlkleur, vaste voettekst en logo) en structureren de projectpitch in drie overzichtelijke secties."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wanneer een vaste huisstijl in een bedrijfspresentatie verplicht is en hoeveel tijd het Diamodel bij grote projectpitches bespaart."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren op elke dia of de masterinstellingen doorwerken en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-310 Diamodel (Slide Master)",
        "tekst": "Zet logo, voettekst, thema en dianummers één keer in het Diamodel zodat elke dia automatisch klopt."
      },
      {
        "titel": "Diamodel openen & aanpassen",
        "tekst": "Ga naar Beeld → Diamodel om thema, logo, voettekst en dianummers eenmalig op masterniveau in te stellen voor alle dia’s tegelijk."
      },
      {
        "titel": "Secties & dia-sneltoetsen",
        "tekst": "Orden lange presentaties met Start → Sectie → Sectie toevoegen. Gebruik Ctrl+M voor een nieuwe dia en Ctrl+D om een dia te dupliceren."
      }
    ],
    "docenttips": "Waarschuw studenten om na het bewerken van het Diamodel eerst op “Modelweergave sluiten” te klikken voordat ze normale dia-inhoud typen.",
    "bpvReflectie": [
      "Waarom bespaart het aanpassen van het Diamodel enorm veel tijd bij een presentatie van 25 dia’s?",
      "Hoe helpen secties in PowerPoint om een teampresentatie netjes te verdelen?"
    ],
    "missions": [
      {
        "id": "n3-powerpoint-w1-m1",
        "title": "Opdracht 1: Huisstijl centraal instellen in het Diamodel (MO-310)",
        "engine": "powerpoint",
        "briefing": "Richt op \"Ontwerpen\" de bedrijfshuisstijl in: activeer \"Logo in Diamodel\", kies thema \"ROCvA Huisstijl\", zet \"Dianummers\" aan en voeg voettekst \"MBO Westpoort\" toe.",
        "hint": "Alle vier de instellingen staan op het tabblad Ontwerpen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Logo en ROCvA-thema in Diamodel actief"
          },
          {
            "id": "c2",
            "label": "Voettekst \"Westpoort\" en dianummers op alle dia’s"
          }
        ],
        "config": {
          "deckTitle": "Diamodel_MO310.pptx",
          "initialTab": "diamodel",
          "slides": [
            {
              "id": "s1",
              "title": "Projectpitch Digitalisering Klantbalie",
              "subtitle": "Voorstel verbeterteam MBO College Westpoort",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Aanleiding",
                  "content": "Uniforme presentatiestijl nodig voor 24 dia’s van vier teamleden."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Huidige situatie en wachttijden",
              "layout": "content",
              "section": "Analyse",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Meetpunten",
                  "content": "Gemiddelde wachttijd 14 minuten door losse formulieren en herinvoer."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Voorgestelde verbeterstappen",
              "layout": "content",
              "section": "Plan",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Aanpak",
                  "content": "Digitale intake via Forms, opvolging in Planner en centrale SharePoint-map."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "rocva",
              "logoAdded": true
            },
            "c2": {
              "type": "masterConfig",
              "footerIncludes": "westpoort",
              "showSlideNumbers": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Huisstijl centraal instellen in het Diamodel): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      },
      {
        "id": "n3-powerpoint-w1-m2",
        "title": "Opdracht 2: Presentatie indelen in duidelijke secties",
        "engine": "powerpoint",
        "briefing": "De projectpitch voor Havenkwartier Logistics groeit uit tot een uitgebreid voorstel. Dupliceer dia 2 voor een extra inhoudsdia en organiseer de presentatie door een sectie met \"Advies\" in de naam aan te maken.",
        "hint": "Gebruik op Start \"Dupliceren\" en sla daarna de sectienaam \"Advies\" op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Presentatie uitgebreid naar minimaal 3 dia’s"
          },
          {
            "id": "c2",
            "label": "Sectie \"Advies\" aangemaakt"
          }
        ],
        "config": {
          "deckTitle": "Havenkwartier_Secties_MO310.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Projectpitch Havenkwartier Logistics",
              "subtitle": "Optimalisatie orderverwerking en klantcommunicatie",
              "layout": "title",
              "section": "Introductie",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Team",
                  "content": "Projectgroep Logistiek & Administratie — Niveau 3"
                }
              ]
            },
            {
              "id": "s2",
              "title": "Analyse klantverzoeken Q2",
              "layout": "content",
              "section": "Analyse",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Bevindingen",
                  "content": "68% van de vragen gaat over levertijden en ontbrekende track-and-trace."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "minSlides",
              "count": 3
            },
            "c2": {
              "type": "sectionExists",
              "name": "advies"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Havenkwartier Logistics (Presentatie indelen in duidelijke secties): zo heeft de presentatie een logische opbouw met genoeg ruimte zonder overvolle dia’s."
        }
      },
      {
        "id": "n3-powerpoint-w1-m3",
        "title": "Opdracht 3: Vergelijkingsindeling en sprekersnotities per sectie",
        "engine": "powerpoint",
        "briefing": "Voor de definitieve afronding bij Havenkwartier bereid je een presentatie voor waarin “Vergelijkingsindeling en sprekersnotities per sectie” helder en overtuigend moet overkomen op het publiek. Voor de leverancierskeuze van Havenkwartier zet je dia 2 op indeling \"Vergelijking\" zodat beide offertes naast elkaar staan, en noteer je in de sprekersnotities (≥20 tekens) de kernboodschap voor de spreker.",
        "hint": "Selecteer dia 2, kies Indeling: Vergelijking en sla je sprekersnotities op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Dia 2 gebruikt indeling Vergelijking"
          },
          {
            "id": "c2",
            "label": "Sprekersnotities (≥20 tekens) opgeslagen"
          }
        ],
        "config": {
          "deckTitle": "Leveranciers_SectieNotities_MO310.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Leveranciersselectie Scansystemen 2026",
              "subtitle": "Beslisvoorstel voor het managementteam",
              "layout": "title",
              "section": "Start",
              "notes": "",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Doel",
                  "content": "Keuze tussen twee nieuwe barcodescanners voor het magazijn."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Offerte Optie A versus Optie B",
              "layout": "content",
              "section": "Vergelijk",
              "notes": "",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Vergelijkingscriteria",
                  "content": "Aanschafprijs, accuduur, garantie en koppeling met Microsoft 365."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Planning pilot en besluitvorming",
              "layout": "content",
              "section": "Besluit",
              "notes": "",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Mijlpalen",
                  "content": "Proefweek in september · Definitieve bestelling vóór 1 oktober."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideLayout",
              "slideIndex": 1,
              "layout": "comparison"
            },
            "c2": {
              "type": "slideNotesMinLength",
              "minLength": 20
            }
          },
          "completionSummary": "Goed uitgevoerd voor Havenkwartier (Vergelijkingsindeling en sprekersnotities per sectie): zo blijven tekst en beeld netjes in balans volgens de presentatiestandaard."
        }
      }
    ]
  },
  {
    "id": "n3-powerpoint-w2",
    "level": 3,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 2,
    "isExam": false,
    "title": "SmartArt, tabellen en grafieken professioneel integreren",
    "subtitle": "Een lange opsomming omzetten in een SmartArt-procesdiagram en verkoopcijfers direct in een dia-grafiek visualiseren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 4.1",
      "MO-310 4.2",
      "MO-310 4.3"
    ],
    "digCompRefs": [
      "3.2 (Niveau B)",
      "3.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Zet droge opsommingstekst om in een helder SmartArt-diagram met beschrijvende alt-tekst dat processtappen direct zichtbaar maakt.",
      "Integreert een compacte tabel en een overzichtelijke kolom- of cirkelgrafiek met nette objectuitlijning op één resultatendia.",
      "Configureert het Hand-outmodel met een herkenbare koptekst en exporteert een verzorgde hand-out voor vergaderdeelnemers."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We vergelijken een saaie opsommingsdia met tien regels tekst naast een strakke SmartArt- en grafiekdia met exact dezelfde inhoud en meten wat het publiek sneller begrijpt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je bestaande tekst omzet naar SmartArt, een datagrafiek met nette legenda invoegt en tabelstijlen rustig op de huisstijl afstemt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de PowerPoint-simulator converteren studenten een projectfasering naar SmartArt, bouwen een grafiek op basis van kwartaalcijfers en optimaliseren een KPI-tabel."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken waarom te veel cijfers in een PowerPoint-tabel slecht werken op een beamer en hoe je hoofdlijnen van details scheidt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren SmartArt, tabel en grafieklabels op de checklist en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-310 SmartArt & Grafieken",
        "tekst": "Zet processen om naar SmartArt en onderbouw cijfers met een tabel of grafiek."
      },
      {
        "titel": "SmartArt, tabellen & grafieken",
        "tekst": "Gebruik Invoegen → SmartArt voor processtappen, Invoegen → Tabel voor kernwaarden en Invoegen → Grafiek voor trends — beperk tekst per dia."
      },
      {
        "titel": "Alt-tekst & leesbaarheid",
        "tekst": "Geef elke visuele grafiek of afbeelding direct een korte alt-tekst zodat ook collega’s met een schermlezer de kernboodschap meekrijgen."
      }
    ],
    "docenttips": "Leer studenten om een SmartArt-type te kiezen op basis van de relatie (proces = pijlen, hiërarchie = organigram, cyclus = herhaling) in plaats van willekeurig op uiterlijk.",
    "bpvReflectie": [
      "Wanneer werkt een SmartArt-procesdiagram beter dan een standaard lijst met bullets?",
      "Hoe zorg je dat een grafiek in PowerPoint ook zonder mondelinge uitleg begrijpelijk blijft?"
    ],
    "missions": [
      {
        "id": "n3-powerpoint-w2-m1",
        "title": "Opdracht 1: Werkproces visualiseren met SmartArt",
        "engine": "powerpoint",
        "briefing": "Vervang droge tekst door een visueel proces: voeg op \"Invoegen\" een \"SmartArt\" toe en schrijf er een duidelijke alt-tekst (≥10 tekens) bij.",
        "hint": "Klik bij Invoegen op \"SmartArt\" (of \"Illustraties & Media ▾ → SmartArt-procesdiagram\"), vul de alt-tekst in en klik op \"Alt-tekst opslaan\".",
        "checklist": [
          {
            "id": "c1",
            "label": "SmartArt-diagram toegevoegd"
          },
          {
            "id": "c2",
            "label": "Alt-tekst (≥10 tekens) opgeslagen bij SmartArt"
          }
        ],
        "config": {
          "deckTitle": "SmartArt_MO310.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Klantproces in 3 stappen",
              "layout": "content",
              "section": "Proces",
              "objects": []
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "smartart"
            },
            "c2": {
              "type": "objectAltText",
              "objectType": "smartart",
              "minLength": 10
            }
          },
          "completionSummary": "Goed uitgevoerd (Werkproces visualiseren met SmartArt): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      },
      {
        "id": "n3-powerpoint-w2-m2",
        "title": "Opdracht 2: Gegevenstabel en grafiek integreren op een resultatendia",
        "engine": "powerpoint",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek bereid je een presentatie voor waarin “Gegevenstabel en grafiek integreren op een resultatendia” helder en overtuigend moet overkomen op het publiek. Voor de kwartaalbespreking van verkoopteam Westpoort combineer je op dia 1 zowel een compacte \"Tabel\" als een \"Grafiek\" via \"Invoegen\" en lijn je beide visuele elementen strak uit.",
        "hint": "Voeg via Invoegen een Tabel en via Illustraties & Media ▾ → Grafiek toe en klik op \"Netjes uitlijnen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabel op de dia geplaatst"
          },
          {
            "id": "c3",
            "label": "Grafiek op de dia geplaatst"
          },
          {
            "id": "c2",
            "label": "Objecten uitgelijnd"
          }
        ],
        "config": {
          "deckTitle": "DataVisual_MO310.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Kwartaalresultaten en prognose",
              "layout": "two-column",
              "section": "Cijfers",
              "objects": []
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "table"
            },
            "c3": {
              "type": "objectTypeExists",
              "objectType": "chart"
            },
            "c2": {
              "type": "objectsAligned",
              "minCount": 2
            }
          },
          "completionSummary": "Goed uitgevoerd (Gegevenstabel en grafiek integreren op een resultatendia): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      },
      {
        "id": "n3-powerpoint-w2-m3",
        "title": "Opdracht 3: Hand-outmodel voorbereiden voor vergaderdeelnemers",
        "engine": "powerpoint",
        "briefing": "Deelnemers van het kwartaaloverleg ontvangen een gedrukte samenvatting om aantekeningen bij te maken. Stel bij \"Ontwerpen\" een hand-out koptekst met \"Projectteam\" in en exporteer via \"Diavoorstelling\" als Hand-out.",
        "hint": "Vul bij Ontwerpen de Hand-out koptekst in en klik bij Diavoorstelling op \"Hand-out (3 dia’s/pagina)\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Hand-outmodel koptekst \"Projectteam\" opgeslagen"
          },
          {
            "id": "c2",
            "label": "Geëxporteerd als Hand-out"
          }
        ],
        "config": {
          "deckTitle": "Projectteam_Handout_MO310.pptx",
          "initialTab": "diamodel",
          "slides": [
            {
              "id": "s1",
              "title": "Kwartaaloverleg Projectteam Westpoort",
              "subtitle": "Stand van zaken verkoop en klantservice Q2",
              "layout": "title",
              "section": "Overleg",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Vergaderdoel",
                  "content": "Evaluatie omzetdoelen en planning voor het derde kwartaal."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Voortgang KPI-tabel per team",
              "layout": "content",
              "section": "Cijfers",
              "objects": [
                {
                  "id": "o2",
                  "type": "table",
                  "label": "KPI-overzicht",
                  "content": "Team | Doel | Behaald\nBalie | 90% | 94%\nOnline | 85% | 88%"
                }
              ]
            },
            {
              "id": "s3",
              "title": "Actiepunten en vervolgafspraken",
              "layout": "content",
              "section": "Acties",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Deadlines",
                  "content": "Nieuwe klanttraining afronden vóór 15 september."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "handoutHeaderIncludes": "projectteam"
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "handout"
            }
          },
          "completionSummary": "Goed uitgevoerd (Hand-outmodel voorbereiden voor vergaderdeelnemers): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      }
    ]
  },
  {
    "id": "n3-powerpoint-w3",
    "level": 3,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 3,
    "isExam": false,
    "title": "Objecten uitlijnen, groeperen, laagvolgorde en alt-tekst",
    "subtitle": "Een complexe infographic op een dia strak uitlijnen, groeperen, op de juiste laag zetten en toegankelijk maken met alt-tekst",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 3.4",
      "MO-310 3.5"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "2.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Lijnt meerdere vormen en tekstblokken nauwkeurig uit en groepeert ze tot één verplaatsbaar en overzichtelijk geheel.",
      "Voorziet visuele dia-objecten van beschrijvende alt-tekst en doorloopt de Toegankelijkheidscontrole foutloos.",
      "Stemt een presentatie professioneel af met een donker zakelijk kleurenthema en een gestructureerd SmartArt-procesblok."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Op een rommelige infographic-dia staat een achtergrondblok vóór de tekst en staan vier kaarten scheef; we zien hoe snel een nette opmaak hersteld wordt met objectbeheer."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert Uitlijnen, Verdelen, Groeperen, het Selectiedeelvenster voor laagvolgorde en het invullen van toegankelijke alt-tekst."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten repareren in de PowerPoint-simulator de infographic-dia: lagen ordenen, blokken uitlijnen en verdelen, samenhangende iconen groeperen en alt-tekst toevoegen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom groeperen onmisbaar is zodra je een samengesteld diagram wilt verschuiven of kopiëren naar een andere dia."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren uitlijning, groepering, laagvolgorde en alt-tekst en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-310 Uitlijnen & Groeperen",
        "tekst": "Groepeer bij elkaar horende objecten zodat je ze samen kunt verplaatsen of animeren."
      },
      {
        "titel": "Uitlijnen, groeperen & volgorde",
        "tekst": "Selecteer meerdere objecten met Shift+klik, lijn ze uit via Start → Schikken → Uitlijnen en groepeer ze met Ctrl+G (degroeperen: Ctrl+Shift+G)."
      },
      {
        "titel": "Toegankelijke afbeeldingen",
        "tekst": "Controleer de laagvolgorde (Naar voren / Naar achteren) zodat tekst nooit achter een afbeelding verdwijnt en vul altijd alt-tekst in."
      }
    ],
    "docenttips": "Wijs erop dat decoratieve vormen gemarkeerd kunnen worden als decoratief, terwijl informatieve beelden altijd een beknopte alt-tekst nodig hebben.",
    "bpvReflectie": [
      "Waarom is het groeperen van iconen en bijschriften zo handig als een dia later wordt aangepast?",
      "Hoe voorkomt de Toegankelijkheidscontrole dat afbeeldingen zonder alt-tekst in de eindversie belanden?"
    ],
    "missions": [
      {
        "id": "n3-powerpoint-w3-m1",
        "title": "Opdracht 1: Dia-objecten uitlijnen en groeperen tot één blok",
        "engine": "powerpoint",
        "briefing": "Op dia 1 staan twee losse blokken. Lijn ze via \"Invoegen\" uit met \"Netjes uitlijnen\" en groepeer ze daarna met \"Objecten groeperen\".",
        "hint": "Gebruik \"Netjes uitlijnen\" en \"Objecten groeperen\" op tabblad Invoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Objecten uitgelijnd"
          },
          {
            "id": "c2",
            "label": "Objecten gegroepeerd tot één geheel"
          }
        ],
        "config": {
          "deckTitle": "Groeperen_MO310.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Organogram afdeling",
              "layout": "content",
              "section": "Team",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Teamleider",
                  "content": "Aansturing en planning"
                },
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Coördinator",
                  "content": "Kwaliteit en roosters"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "objectsAligned",
              "minCount": 2
            },
            "c2": {
              "type": "objectsGrouped",
              "minCount": 2
            }
          },
          "completionSummary": "Goed uitgevoerd (Dia-objecten uitlijnen en groeperen tot één blok): zo ogen alle elementen op de dia strak uitgelijnd in plaats van rommelig geplaatst."
        }
      },
      {
        "id": "n3-powerpoint-w3-m2",
        "title": "Opdracht 2: Toegankelijkheidscontrole laten slagen met volledige alt-tekst",
        "engine": "powerpoint",
        "briefing": "De werkplekfoto op dia 2 van het veiligheidsoverzicht mist nog alt-tekst. Vul eerst een duidelijke alt-tekst (≥12 tekens) in bij de afbeelding en voer daarna op \"Diavoorstelling\" de \"Toegankelijkheid controleren\" uit.",
        "hint": "Als je de controle draait zonder alt-tekst krijg je een foutmelding. Vul eerst de alt-tekst op dia 2 in!",
        "checklist": [
          {
            "id": "c1",
            "label": "Afbeelding op dia 2 heeft alt-tekst (≥12 tekens)"
          },
          {
            "id": "c2",
            "label": "Toegankelijkheidscontrole foutloos geslaagd"
          }
        ],
        "config": {
          "deckTitle": "MagazijnVeiligheid_WCAG_MO310.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Veiligheidsinstructie Logistiek Centrum West",
              "subtitle": "Infographic werkplekindeling voor nieuwe medewerkers",
              "layout": "title",
              "section": "Introductie",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Doel",
                  "content": "Toegankelijke veiligheidsinstructie die ook met schermlezers werkt."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Magazijnroute en werkstations",
              "layout": "content",
              "section": "Werkplek",
              "objects": [
                {
                  "id": "o2",
                  "type": "image",
                  "label": "Werkplekfoto magazijn",
                  "content": "Overzichtsfoto van veilige looppaden, stellingen en inpakbalie",
                  "altText": ""
                }
              ]
            },
            {
              "id": "s3",
              "title": "Checklist persoonlijke beschermingsmiddelen",
              "layout": "content",
              "section": "Afspraken",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Regels",
                  "content": "Veiligheidsschoenen verplicht op de werkvloer · Nooduitgangen vrijhouden."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 12
            },
            "c2": {
              "type": "presenterOrExport",
              "accessibilityChecked": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Toegankelijkheidscontrole laten slagen met volledige alt-tekst): zo blijft de presentatie toegankelijk bij delen of omzetten naar een schermlezer-vriendelijke PDF."
        }
      },
      {
        "id": "n3-powerpoint-w3-m3",
        "title": "Opdracht 3: Donker zakelijk thema en gestructureerde tekstblokken",
        "engine": "powerpoint",
        "briefing": "Techniekcollectief IJmond presenteert het nieuwe onderhoudsproces op een groot scherm in de werkplaats. Kies bij Ontwerpen het thema \"Donker zakelijk\" en voeg via Invoegen een SmartArt-procesblok toe.",
        "hint": "Ontwerpen → Donker zakelijk; Invoegen → SmartArt (of Illustraties & Media ▾ → SmartArt-procesdiagram).",
        "checklist": [
          {
            "id": "c1",
            "label": "Thema Donker zakelijk actief"
          },
          {
            "id": "c2",
            "label": "SmartArt-procesblok toegevoegd"
          }
        ],
        "config": {
          "deckTitle": "TechniekIJmond_Stijl_MO310.pptx",
          "initialTab": "diamodel",
          "slides": [
            {
              "id": "s1",
              "title": "Klantpresentatie Techniekcollectief IJmond",
              "subtitle": "Preventief onderhoud en storingsdienst 2026",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Profiel",
                  "content": "24/7 technische service voor installaties in Noord-Holland."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Stappenplan preventief onderhoud",
              "layout": "content",
              "section": "Proces",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Oude tekstlijst",
                  "content": "Inspectie uitvoeren, meetrapport vastleggen, onderdelen vervangen en vrijgeven."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Servicegarantie en responstijden",
              "layout": "content",
              "section": "Service",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "SLA",
                  "content": "Storingen binnen 4 uur opgelost · Jaarlijkse keuring inbegrepen."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "dark"
            },
            "c2": {
              "type": "objectTypeExists",
              "objectType": "smartart"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Ontwerpen het (Donker zakelijk thema en gestructureerde tekstblokken): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      }
    ]
  },
  {
    "id": "n3-powerpoint-w4",
    "level": 3,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 4,
    "isExam": false,
    "title": "Gerichte animaties, overgangen en presentatiecontrole uitvoeren",
    "subtitle": "Stapsgewijze animaties in de juiste volgorde zetten, timing instellen, opmerkingen verwerken en een verborgen back-updia maken",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.5",
      "MO-310 2.2",
      "MO-310 5.1",
      "MO-310 5.2"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "5.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Past een vloeiende Morph-overgang en gerichte verschijningsanimaties functioneel toe zonder de boodschap af te leiden.",
      "Bereidt een overtuigende presentatie voor met gestructureerde sprekersnotities en test de timing in Presentatorweergave.",
      "Voert een volledige toegankelijkheidscontrole met alt-tekst uit en levert de eindversie verzorgd op als PDF."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Tijdens een pitch komen de grafieklabels pas ná de conclusie in beeld en verschijnt er nog een interne opmerking “cijfer checken!” op het grote scherm."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het Animatiedeelvenster (volgorde en timing), Dia verbergen voor Q&A-slides en het afhandelen van presentatie-opmerkingen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de PowerPoint-simulator corrigeren studenten de animatievolgorde, stellen vloeiende timing in, verwerken collega-opmerkingen en verbergen de detailbijlage netjes."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe een verborgen back-updia met extra cijfers je tijdens een examen- of directiepitch direct professioneel laat reageren op kritische vragen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren animatievolgorde, verborgen dia en opmerkingenvrije eindstatus voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-310 Morph & Gerichte animaties",
        "tekst": "Gebruik \"Morph\" of \"Vervagen\" voor vloeiende overgangen en \"Verschijnen\" om punten stap voor stap te tonen."
      },
      {
        "titel": "Morph-overgang & subtiele animaties",
        "tekst": "Kies op tabblad Overgangen voor Vervagen of Morphing voor rustige overgangen en pas op Animaties hooguit één gerichte animatie per hoofdpunt toe."
      },
      {
        "titel": "Controleren vóór verzending",
        "tekst": "Draai Controleren → Toegankelijkheid controleren, druk op F5 om de hele presentatie door te lopen en exporteer via Bestand → PDF."
      }
    ],
    "docenttips": "Geef als richtlijn: gebruik animatie alleen om het publiek stap voor stap door een verhaal te leiden, nooit om elke regel op elke dia te laten binnenvliegen.",
    "bpvReflectie": [
      "Hoe voorkomt het stapsgewijs laten verschijnen van punten dat het publiek al vooruit leest?",
      "Waar let je op bij een laatste presentatiecontrole vóór een klantpitch?"
    ],
    "missions": [
      {
        "id": "n3-powerpoint-w4-m1",
        "title": "Opdracht 1: Morph-overgang en gerichte animatie Verschijnen instellen",
        "engine": "powerpoint",
        "briefing": "Tijdens je stage op het leerbedrijf bereid je een presentatie voor waarin “Morph-overgang en gerichte animatie Verschijnen instellen” helder en overtuigend moet overkomen op het publiek. Stel op tabblad \"Overgangen\" de overgang \"Morph\" in op alle dia’s en koppel op tabblad \"Animaties\" de animatie \"Verschijnen\" aan het geselecteerde object op dia 1.",
        "hint": "Ga naar Overgangen → Morph → Overal toepassen, en kies daarna op Animaties voor \"Verschijnen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Morph-overgang op alle dia’s toegepast"
          },
          {
            "id": "c2",
            "label": "Animatie Verschijnen gekoppeld aan object"
          }
        ],
        "config": {
          "deckTitle": "ZorgpuntWest_Animaties_MO310.pptx",
          "initialTab": "animaties",
          "slides": [
            {
              "id": "s1",
              "title": "Klantpitch Zorgpunt West — Digitale Intake",
              "subtitle": "Stapsgewijze toelichting voor het teamoverleg",
              "layout": "title",
              "section": "Start",
              "transition": "none",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Kernboodschap",
                  "content": "Minder papierwerk en kortere wachttijd bij nieuwe cliëntaanmeldingen.",
                  "animation": "none"
                }
              ]
            },
            {
              "id": "s2",
              "title": "Verbeterplan intakeproces in drie fasen",
              "layout": "content",
              "section": "Proces",
              "transition": "none",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Processtappen",
                  "content": "1. Online aanmelding · 2. Controle balie · 3. Planning intakegesprek.",
                  "animation": "none"
                }
              ]
            },
            {
              "id": "s3",
              "title": "Uitrolplanning najaar 2026",
              "layout": "content",
              "section": "Planning",
              "transition": "none",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Mijlpalen",
                  "content": "Pilot in oktober · Volledige overstap per 1 december.",
                  "animation": "none"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "transitionApplied",
              "allSlides": true,
              "transition": "morph"
            },
            "c2": {
              "type": "animationApplied",
              "animation": "appear"
            }
          },
          "completionSummary": "Goed uitgevoerd (Morph-overgang en gerichte animatie Verschijnen instellen): daarmee verloopt de overgang tussen dia’s rustig en verzorgd zonder het publiek af te leiden."
        }
      },
      {
        "id": "n3-powerpoint-w4-m2",
        "title": "Opdracht 2: Presentatorweergave testen met sprekersnotities",
        "engine": "powerpoint",
        "briefing": "Bereid de generale repetitie voor de eindpresentatie van het Pilot Klantportaal voor: vul onder dia 1 sprekersnotities (≥20 tekens) in en test de presentatie via \"Diavoorstelling\" → \"Presentatorweergave\".",
        "hint": "Sla eerst de notities op en klik daarna bij Diavoorstelling op Presentatorweergave.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sprekersnotities (≥20 tekens) ingevuld"
          },
          {
            "id": "c2",
            "label": "Presentatorweergave getest"
          }
        ],
        "config": {
          "deckTitle": "Klantportaal_Oefenen_MO310.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Eindpresentatie Pilot Klantportaal",
              "subtitle": "Servicedesk & Klantcontact — Resultaten Q3",
              "layout": "title",
              "section": "Introductie",
              "notes": "",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Samenvatting",
                  "content": "Zes weken proefdraaien met digitale storingsmeldingen en statusupdates."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Gemeten tijdwinst bij de servicedesk",
              "layout": "content",
              "section": "Resultaten",
              "notes": "",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Cijfers",
                  "content": "32% minder telefoontjes over orderstatus en klantscore gestegen naar 8,5."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Vervolg en vragen uit de zaal",
              "layout": "content",
              "section": "Afsluiting",
              "notes": "",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Discussie",
                  "content": "Ruimte voor vragen over uitrol naar overige filialen."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideNotesMinLength",
              "minLength": 20
            },
            "c2": {
              "type": "presenterOrExport",
              "presenterView": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Presentatorweergave testen met sprekersnotities): daarmee spreek je vrij en voorbereid vanuit je sprekersnotities zonder de dia vol te schrijven."
        }
      },
      {
        "id": "n3-powerpoint-w4-m3",
        "title": "Opdracht 3: Presentatie controleren en als PDF delen",
        "engine": "powerpoint",
        "briefing": "Voordat de klantpitch voor Retail West wordt verstuurd, voer je de eindcontrole uit: voorzie de afbeelding op dia 2 van alt-tekst (≥10 tekens), draai \"Toegankelijkheid controleren\" en exporteer de eindversie als PDF.",
        "hint": "Selecteer op dia 2 de afbeelding, sla een alt-tekst (≥10 tekens) op, draai daarna Toegankelijkheid controleren en exporteer als PDF.",
        "checklist": [
          {
            "id": "c3",
            "label": "Afbeelding op dia 2 voorzien van alt-tekst (≥10 tekens)"
          },
          {
            "id": "c1",
            "label": "Toegankelijkheidscontrole foutloos geslaagd"
          },
          {
            "id": "c2",
            "label": "Eindversie geëxporteerd als PDF"
          }
        ],
        "config": {
          "deckTitle": "RetailWest_Controle_MO310.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Eindoplevering Klantpitch Retail West",
              "subtitle": "Nieuwe winkelindeling en bewegwijzering 2026",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Overzicht",
                  "content": "Definitief voorstel voor filiaalmanagers en opdrachtgever."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Winkelindeling en looproute klanten",
              "layout": "content",
              "section": "Ontwerp",
              "objects": [
                {
                  "id": "o2",
                  "type": "image",
                  "label": "Plattegrond winkelvloer",
                  "content": "Schets van entree, actieplein, servicebalie en zelfscankassa’s",
                  "altText": ""
                }
              ]
            },
            {
              "id": "s3",
              "title": "Planning verbouwing en communicatie",
              "layout": "content",
              "section": "Planning",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Vervolg",
                  "content": "Ombouw in week 42 · Oplevering met nieuwe bewegwijzering op vrijdag."
                }
              ]
            }
          ],
          "checks": {
            "c3": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 10
            },
            "c1": {
              "type": "presenterOrExport",
              "accessibilityChecked": true
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "pdf"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Retail West (Presentatie controleren en als PDF delen): zo blijft de presentatie toegankelijk bij delen of omzetten naar een schermlezer-vriendelijke PDF."
        }
      }
    ]
  },
  {
    "id": "n3-powerpoint-w5",
    "level": 3,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef PowerPoint Niveau 3 (MO-310): Projectpitch voor de directie",
    "subtitle": "Een complete huisstijl-presentatie bouwen vanuit het Diamodel met secties, SmartArt, grafiek, uitgelijnde objecten, alt-tekst en animaties",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.1",
      "MO-310 3.5",
      "MO-310 4.3",
      "MO-310 5.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "2.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Richt vanuit het Diamodel zelfstandig een huisstijlconforme directiepitch in met logo, voettekst, dianummers en minimaal drie dia’s.",
      "Visualiseert projectstappen met SmartArt en past objectuitlijning en groepering foutloos toe op de dia.",
      "Rondt de directiepitch af met een rustige overgang, alt-tekst, geslaagde Toegankelijkheidscontrole en PDF-export (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef PowerPoint Niveau 3 (MO-310): de directie verwacht een strakke, toegankelijke projectpitch die op alle punten aan de huisstijl voldoet."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent zet de MO-310-eisen van de Praktijkproef op een rij en benadrukt dat een volledige score van ≥ 80% het printbare A4 PDF-certificaat vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig door alle Praktijkproef-missies in de PowerPoint-simulator (Diamodel, secties, SmartArt, grafiek, uitlijnen/alt-tekst en animaties)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop vergelijken studenten welke stap in de praktijkproef het meeste kwaliteit opleverde voor het eindresultaat van de presentatie."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% op de MO-310 PowerPoint-praktijkproef vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-310 Praktijkproef",
        "tekst": "Combineer Diamodel (logo + voettekst + dianummers), SmartArt/grafiek, uitlijnen, alt-tekst, overgangen en toegankelijkheidscontrole."
      },
      {
        "titel": "Diamodel, SmartArt & groeperen",
        "tekst": "Stel thema, logo, voettekst en dianummers in via Beeld → Diamodel, voeg SmartArt toe via Invoegen en groepeer objecten met Ctrl+G."
      },
      {
        "titel": "Toegankelijkheid & PDF-export",
        "tekst": "Geef afbeeldingen op dia 2 duidelijke alt-tekst, voer Toegankelijkheid controleren uit en sla de definitieve directiepitch op als PDF."
      }
    ],
    "docenttips": "Tip studenten om altijd met het Diamodel en de secties te starten voordat ze losse dia-objecten uitlijnen; anders moeten ze later dubbel werk doen.",
    "bpvReflectie": [
      "Welke onderdelen uit het Diamodel maken jouw directiepitch direct herkenbaar als één geheel?",
      "Hoe toets je in 2 minuten of een presentatie klaar is voor de directie?"
    ],
    "missions": [
      {
        "id": "n3-powerpoint-w5-m1",
        "title": "Praktijkproef MO-310 (1): Diamodel en secties voor directiepitch",
        "engine": "powerpoint",
        "briefing": "Configureer het Diamodel: thema \"ROCvA Huisstijl\", Logo in Diamodel aan, voettekst \"Directiepitch\" en dianummers aan; voeg een derde dia toe.",
        "hint": "Ontwerpen voor huisstijl + Start voor de extra dia.",
        "checklist": [
          {
            "id": "c1",
            "label": "Diamodel compleet (ROCvA, logo, voettekst, dianummers)"
          },
          {
            "id": "c2",
            "label": "Minimaal 3 dia’s in de pitch"
          }
        ],
        "config": {
          "deckTitle": "Directiepitch_MO310.pptx",
          "initialTab": "diamodel",
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "rocva",
              "logoAdded": true,
              "footerIncludes": "directiepitch",
              "showSlideNumbers": true
            },
            "c2": {
              "type": "minSlides",
              "count": 3
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "Directiepitch — Digitalisering Klantservice 2026",
              "subtitle": "Projectteam Westpoort · MO-310 Praktijkproef",
              "layout": "title",
              "section": "Introductie",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Doelstelling",
                  "content": "Snellere klachtafhandeling en centrale dossieropslag in Microsoft 365.",
                  "altText": "",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            },
            {
              "id": "s2",
              "title": "Huidige knelpunten en verbeterpotentieel",
              "subtitle": "",
              "layout": "content",
              "section": "Analyse",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Knelpunten",
                  "content": "Losse Excel-lijsten, dubbele versies en 18% langere doorlooptijd.",
                  "altText": "",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Consistente directiepitch! Via het Diamodel borg je huisstijl, logo en dianummers in één keer voor de hele presentatie."
        }
      },
      {
        "id": "n3-powerpoint-w5-m2",
        "title": "Praktijkproef MO-310 (2): SmartArt, uitlijnen en groeperen",
        "engine": "powerpoint",
        "briefing": "Visualiseer de nieuwe werkstroom op dia 1 van de directiepitch: voeg een SmartArt-procesobject toe naast het proceskader, lijn alle objecten strak uit en groepeer ze tot één verplaatsbaar blok.",
        "hint": "Invoegen → SmartArt (of Illustraties & Media ▾ → SmartArt-procesdiagram); daarna Netjes uitlijnen en Objecten groeperen.",
        "checklist": [
          {
            "id": "c1",
            "label": "SmartArt-object toegevoegd op dia 1"
          },
          {
            "id": "c3",
            "label": "Objecten netjes uitgelijnd"
          },
          {
            "id": "c2",
            "label": "Objecten gegroepeerd"
          }
        ],
        "config": {
          "deckTitle": "Directiepitch_Visual_MO310.pptx",
          "initialTab": "invoegen",
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "smartart"
            },
            "c3": {
              "type": "objectsAligned",
              "minCount": 1
            },
            "c2": {
              "type": "objectsGrouped",
              "minCount": 2
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "Nieuwe werkstroom in drie fasen",
              "subtitle": "Directiepitch — Visuele opbouw",
              "layout": "content",
              "section": "Oplossing",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Proceskader",
                  "content": "Intake via Forms → Opvolging in Planner → Dossier in SharePoint",
                  "altText": "",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            },
            {
              "id": "s2",
              "title": "Verwachte tijdsbesparing per afdeling",
              "subtitle": "",
              "layout": "two-column",
              "section": "Resultaat",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Kerncijfer",
                  "content": "Gemiddeld 4,5 uur tijdwinst per medewerker per week vanaf Q3.",
                  "altText": "",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Visueel overtuigend! SmartArt en strak gegroepeerde objecten maken je procesvoorstel in één oogopslag begrijpelijk."
        }
      },
      {
        "id": "n3-powerpoint-w5-m3",
        "title": "Praktijkproef MO-310 (3): Overgang, alt-tekst, controle en PDF-export",
        "engine": "powerpoint",
        "briefing": "Voor de eindoplevering op je stageplek bereid je een presentatie voor waarin “Praktijkproef MO-310 (3): Overgang, alt-tekst, controle en PDF-export” helder en overtuigend moet overkomen op het publiek. Zet overgang \"Vervagen\" op alle dia’s, voorzie de afbeelding op dia 2 van alt-tekst (≥10 tekens), draai \"Toegankelijkheid controleren\" en exporteer als PDF.",
        "hint": "Overgangen → Vervagen → Overal toepassen; vul alt-tekst (≥10 tekens) op dia 2 in vóór Toegankelijkheid controleren; exporteer daarna als PDF.",
        "checklist": [
          {
            "id": "c1",
            "label": "Overgang Vervagen op alle dia’s toegepast"
          },
          {
            "id": "c4",
            "label": "Afbeelding op dia 2 voorzien van alt-tekst (≥10 tekens)"
          },
          {
            "id": "c3",
            "label": "Toegankelijkheidscontrole foutloos geslaagd"
          },
          {
            "id": "c2",
            "label": "Directiepitch opgeslagen als PDF"
          }
        ],
        "config": {
          "deckTitle": "Directiepitch_Eind_MO310.pptx",
          "initialTab": "overgangen",
          "checks": {
            "c1": {
              "type": "transitionApplied",
              "allSlides": true,
              "transition": "fade"
            },
            "c4": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 10
            },
            "c3": {
              "type": "presenterOrExport",
              "accessibilityChecked": true
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "pdf"
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "Directiepitch — Definitieve versie",
              "subtitle": "Klaar voor toegankelijkheidscontrole en export",
              "layout": "title",
              "section": "Start",
              "transition": "none",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Samenvatting",
                  "content": "Voorstel goedgekeurd door projectteam; wacht op directiebesluit.",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            },
            {
              "id": "s2",
              "title": "Kwartaalontwikkeling klanttevredenheid",
              "subtitle": "",
              "layout": "content",
              "section": "Cijfers",
              "transition": "none",
              "objects": [
                {
                  "id": "o2",
                  "type": "image",
                  "label": "Grafiekafbeelding KPI",
                  "content": "Staafgrafiek stijging klantscore van 7,2 naar 8,4 in Q1-Q2",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            },
            {
              "id": "s3",
              "title": "Besluitvorming en planning Q3",
              "subtitle": "",
              "layout": "content",
              "section": "Besluit",
              "transition": "none",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Vervolg",
                  "content": "Pilotstart 1 september · Evaluatie na 6 weken.",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Toegankelijk en deelklaar! Alt-tekst, toegankelijkheidscontrole en PDF-export zorgen dat iedere stakeholder de pitch probleemloos opent."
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
