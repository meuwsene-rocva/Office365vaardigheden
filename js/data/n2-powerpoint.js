(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-powerpoint-w1",
    "level": 2,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 1,
    "isExam": false,
    "title": "Dia-indelingen kiezen en een heldere presentatiestructuur bouwen",
    "subtitle": "Een korte kennismakingspresentatie met titel-, inhouds- en tweecolomsdia opzetten voor je BPV-bedrijf",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 2.1",
      "MO-310 3.1"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "2.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Kiest passende dia-indelingen (Titeldia, Titel en inhoud, Twee kolommen) voor een heldere presentatie-opbouw.",
      "Wijzigt de diavolgorde en groepeert dia’s in duidelijke secties voor een logische presentatiestructuur.",
      "Verbergt een reserve-dia voor het publiek en noteert korte houvastpunten in de sprekersnotities."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken twee korte stage-introducties: één met een duidelijke opbouw en één chaotische stapel losse tekstvakken, en bespreken wat een publiek onthoudt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont hoe vaste dia-indelingen in PowerPoint automatisch voor consistente marges en leesbare titels zorgen en hoe je dia’s in de miniatuurbalk herordent."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de PowerPoint-simulator een kennismakingspresentatie van vier dia’s met passende indelingen, logische volgorde en duidelijke diatitels."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wanneer je op stage of school een korte presentatie geeft en waarom een sterke openings- en slotdia essentieel zijn."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun diastructuur via de checklist en registreren hun voortgang voor Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Dia-indelingen",
        "tekst": "Kies voor de eerste dia \"Titeldia\" en voor inhoudsdia’s \"Titel en inhoud\" of \"Twee kolommen\"."
      },
      {
        "titel": "Nieuwe dia & indeling kiezen",
        "tekst": "Druk op Ctrl+M voor een nieuwe dia en kies via Start → Indeling direct de juiste structuur (Titeldia, Titel en inhoud of Twee kolommen)."
      },
      {
        "titel": "Snel wisselen & opslaan",
        "tekst": "Gebruik Ctrl+Z om een fout direct ongedaan te maken en F5 om je presentatie vanaf dia 1 in volledig scherm te testen."
      }
    ],
    "docenttips": "Leer studenten direct om de knop “Indeling” te gebruiken in plaats van steeds handmatig nieuwe tekstvakken op een lege dia te tekenen.",
    "bpvReflectie": [
      "Waarom helpt een vaste diavolgorde (introductie → kern → afsluiting) je publiek om je verhaal te volgen?",
      "Hoeveel kernpunten zet je maximaal op één dia?"
    ],
    "missions": [
      {
        "id": "n2-powerpoint-w1-m1",
        "title": "Opdracht 1: Presentatiestructuur met 3 dia’s opzetten",
        "engine": "powerpoint",
        "briefing": "Maak de basisstructuur voor je stagepresentatie: geef dia 1 een titel met \"Stage\", voeg een derde dia toe (minimaal 3 dia’s) en kies op dia 2 de indeling \"Twee kolommen\".",
        "hint": "Pas de diatitel aan, klik op \"+ Nieuwe dia\", selecteer dia 2 en kies bij Indeling \"Twee kolommen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Dia 1 bevat \"Stage\" in de titel"
          },
          {
            "id": "c2",
            "label": "Presentatie heeft minimaal 3 dia’s"
          },
          {
            "id": "c3",
            "label": "Dia 2 gebruikt indeling Twee kolommen"
          }
        ],
        "config": {
          "deckTitle": "Stagepresentatie_N2.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Concept presentatie",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Ondertitel",
                  "content": "MBO Niveau 2"
                }
              ]
            },
            {
              "id": "s2",
              "title": "Mijn werkzaamheden",
              "layout": "content",
              "section": "Kern",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Taken",
                  "content": "Balie en magazijn"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideTitleIncludes",
              "slideIndex": 0,
              "text": "stage"
            },
            "c2": {
              "type": "minSlides",
              "count": 3
            },
            "c3": {
              "type": "slideLayout",
              "slideIndex": 1,
              "layout": "two-column"
            }
          },
          "completionSummary": "Goed uitgevoerd (Presentatiestructuur met 3 dia’s opzetten): daarmee ziet het publiek in één oogopslag waar elke dia over gaat."
        }
      },
      {
        "id": "n2-powerpoint-w1-m2",
        "title": "Opdracht 2: Diavolgorde verbeteren en sectie benoemen",
        "engine": "powerpoint",
        "briefing": "De slotdia staat per ongeluk te vroeg. Verplaats een dia met \"Omhoog\" of \"Omlaag\" om de volgorde logisch te maken en geef de sectie een naam met \"Afsluiting\".",
        "hint": "Gebruik de knoppen Omhoog/Omlaag en het sectieveld op tabblad Start.",
        "checklist": [
          {
            "id": "c1",
            "label": "Diavolgorde aangepast"
          },
          {
            "id": "c2",
            "label": "Sectie \"Afsluiting\" opgeslagen"
          }
        ],
        "config": {
          "deckTitle": "Volgorde_N2.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Welkom",
              "layout": "title",
              "section": "Start",
              "objects": []
            },
            {
              "id": "s2",
              "title": "Vragen en dankwoord",
              "layout": "content",
              "section": "Midden",
              "objects": []
            },
            {
              "id": "s3",
              "title": "Belangrijkste leerpunten",
              "layout": "content",
              "section": "Midden",
              "objects": []
            }
          ],
          "checks": {
            "c1": {
              "type": "slideReordered"
            },
            "c2": {
              "type": "sectionExists",
              "name": "afsluiting"
            }
          },
          "completionSummary": "Goed uitgevoerd (Diavolgorde verbeteren en sectie benoemen): daarmee sluit de diavolgorde logisch aan op de verhaallijn van je presentatie."
        }
      },
      {
        "id": "n2-powerpoint-w1-m3",
        "title": "Opdracht 3: Reserve-dia verbergen voor het publiek",
        "engine": "powerpoint",
        "briefing": "Dia 2 bevat extra achtergrondcijfers die je alleen op verzoek laat zien. Selecteer dia 2, klik op \"Dia verbergen\" en schrijf bij dia 1 een korte sprekersnotitie (≥12 tekens) dat de cijfers klaarstaan.",
        "hint": "Selecteer dia 2 → \"Dia verbergen\", klik daarna op dia 1 en sla een sprekersnotitie op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Reserve-dia 2 verborgen voor de reguliere diavoorstelling"
          },
          {
            "id": "c2",
            "label": "Sprekersnotitie (≥12 tekens) toegevoegd aan dia 1"
          }
        ],
        "config": {
          "deckTitle": "ReserveDia_N2.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Overzicht stagebedrijf",
              "layout": "title",
              "section": "Start",
              "objects": []
            },
            {
              "id": "s2",
              "title": "Extra cijferbijlage",
              "layout": "content",
              "section": "Bijlage",
              "objects": []
            }
          ],
          "checks": {
            "c1": {
              "type": "slideHidden",
              "slideIndex": 1,
              "value": true
            },
            "c2": {
              "type": "slideNotesMinLength",
              "slideIndex": 0,
              "minLength": 12
            }
          },
          "completionSummary": "Goed uitgevoerd (Reserve-dia verbergen voor het publiek): zo houd je achtergrondinformatie paraat zonder je hoofdpresentatie te vertragen."
        }
      }
    ]
  },
  {
    "id": "n2-powerpoint-w2",
    "level": 2,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 2,
    "isExam": false,
    "title": "Leesbare teksten, contrast en afbeeldingen op dia’s",
    "subtitle": "Volgepropte tekstdia’s omzetten naar bondige kernpunten met scherpe foto’s en leesbaar contrast bij Wijkteam West",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 3.1",
      "MO-310 3.3"
    ],
    "digCompRefs": [
      "3.2 (Niveau A)",
      "3.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Herstelt slecht kleurcontrast met het thema Hoog Contrast (WCAG) en schakelt duidelijke dianummers in voor het publiek.",
      "Voegt een relevante werkplekfoto toe aan een dia en voorziet deze van toegankelijke alt-tekst voor schermlezers.",
      "Past via het Diamodel centraal de ROCvA Huisstijl en een consistente organisatievoettekst toe op alle dia’s."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We projecteren een “foute voorbeelddia” van Wijkteam West met 120 woorden in gele letters op een lichte achtergrond en ervaren samen waarom niemand meer luistert."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de 5×5-vuistregel, hoog kleurcontrast en het respecteren van auteursrecht bij afbeeldingen uit aan de hand van praktische voorbeelden."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de PowerPoint-simulator snoeien studenten tekstdia’s terug naar korte bullets, verhogen het contrast en plaatsen scherpe, rechtenvrije beelden op een evenwichtige positie."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten geven elkaar één tip over hoe een beeld het verhaal van een spreker versterkt in plaats van alleen maar opvulling te zijn."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten lopen de contrast- en leesbaarheidschecks na en slaan Week 2 op in hun voortgangspaspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Contrast & leesbaarheid",
        "tekst": "Kies bij Ontwerpen een thema met hoog contrast (zoals ROCvA Huisstijl of Hoog Contrast) en zet dianummers aan."
      },
      {
        "titel": "Alt-tekst bij afbeelding",
        "tekst": "Elke foto krijgt een korte beschrijving zodat iedereen de dia kan begrijpen."
      },
      {
        "titel": "Voettekst via het Diamodel",
        "tekst": "Stel op tabblad Ontwerpen één keer een vaste voettekst in zodat organisatie en onderwerp automatisch op elke dia terugkomen."
      }
    ],
    "docenttips": "Wijs op de valkuil “uitrekken aan de zijkant van een foto”; laat zien dat schalen altijd vanuit een hoekpunt gebeurt om vervormde gezichten te voorkomen.",
    "bpvReflectie": [
      "Waarom is slecht kleurcontrast (zoals lichtgrijs op wit) vervelend bij een presentatie op een beamer?",
      "Hoe ondersteunt een goede foto jouw mondelinge uitleg in plaats van af te leiden?"
    ],
    "missions": [
      {
        "id": "n2-powerpoint-w2-m1",
        "title": "Opdracht 1: Contrast verbeteren met Hoog Contrast thema",
        "engine": "powerpoint",
        "briefing": "De huidige presentatie is slecht leesbaar achterin de zaal. Kies op \"Ontwerpen\" het thema \"Hoog Contrast (WCAG)\" en schakel \"Dianummers\" in.",
        "hint": "Ga naar Ontwerpen → Thema: Hoog Contrast (WCAG) + Dianummers.",
        "checklist": [
          {
            "id": "c1",
            "label": "Thema Hoog Contrast (WCAG) geactiveerd via Diamodel"
          },
          {
            "id": "c2",
            "label": "Dianummers ingeschakeld voor alle dia’s"
          }
        ],
        "config": {
          "deckTitle": "WijkteamWest_Leesbaarheid_N2.pptx",
          "initialTab": "diamodel",
          "slides": [
            {
              "id": "s1",
              "title": "Buurtbijeenkomst Wijkteam West",
              "subtitle": "Informatieavond voor bewoners en mantelzorgers",
              "layout": "title",
              "section": "Introductie",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Doel bijeenkomst",
                  "content": "Korte uitleg over het wekelijkse inloopspreekuur en ondersteuning in de wijk."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Hulpvragen en inloopspreekuur",
              "layout": "content",
              "section": "Inhoud",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Kernpunten",
                  "content": "Elke dinsdag en donderdag 09:00–12:00 • Gratis advies over wonen, werk en formulieren."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Contact en locatie Buurthuis West",
              "layout": "content",
              "section": "Afsluiting",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Bereikbaarheid",
                  "content": "Balie Buurthuis West • Telefoon 020-5550148 • Spreekuur zonder afspraak."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "highcontrast"
            },
            "c2": {
              "type": "masterConfig",
              "showSlideNumbers": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Wijkteam West (Contrast verbeteren met Hoog Contrast thema): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      },
      {
        "id": "n2-powerpoint-w2-m2",
        "title": "Opdracht 2: Werkplekfoto invoegen en beschrijven met alt-tekst",
        "engine": "powerpoint",
        "briefing": "Voeg op tabblad \"Invoegen\" een afbeelding in op dia 1 en vul daarna een beschrijvende alt-tekst (≥10 tekens) in via \"Alt-tekst opslaan\".",
        "hint": "Klik op \"+ Afbeelding\", typ een alt-tekst in het objectpaneel en klik op \"Alt-tekst opslaan\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Afbeelding toegevoegd aan de dia"
          },
          {
            "id": "c2",
            "label": "Alt-tekst van minimaal 10 tekens opgeslagen"
          }
        ],
        "config": {
          "deckTitle": "FotoDia_N2.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Mijn werkplek in beeld",
              "layout": "content",
              "section": "Start",
              "objects": []
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "image"
            },
            "c2": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 10
            }
          },
          "completionSummary": "Goed uitgevoerd voor Wijkteam West (Werkplekfoto invoegen en beschrijven met alt-tekst): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      },
      {
        "id": "n2-powerpoint-w2-m3",
        "title": "Opdracht 3: Voettekst via het Diamodel toevoegen aan alle dia’s",
        "engine": "powerpoint",
        "briefing": "Voor de gezamenlijke presentatie van Wijkteam West en ROCvA Westpoort zet je via \"Ontwerpen\" een vaste voettekst met \"Westpoort\" op alle dia’s en activeer je het thema \"ROCvA Huisstijl\".",
        "hint": "Typ \"ROCvA Westpoort\" in het voettekstveld, klik \"Voettekst toepassen\" en kies het ROCvA-thema.",
        "checklist": [
          {
            "id": "c1",
            "label": "Thema ROCvA Huisstijl geactiveerd"
          },
          {
            "id": "c2",
            "label": "Voettekst met \"Westpoort\" op alle dia’s ingesteld"
          }
        ],
        "config": {
          "deckTitle": "WijkteamWest_Huisstijl_N2.pptx",
          "initialTab": "diamodel",
          "slides": [
            {
              "id": "s1",
              "title": "Samenwerking Wijkteam West & Stageklas",
              "subtitle": "Buurtproject Zorg & Dienstverlening",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Projectteam",
                  "content": "Stagiairs MBO Niveau 2 ondersteunen bij bewonersactiviteiten."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Activiteitenkalender oktober",
              "layout": "content",
              "section": "Programma",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Planning",
                  "content": "Week 1: Koffieochtend • Week 2: Digitaal loket • Week 3: Buurtlunch."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Afspraken en begeleiding",
              "layout": "content",
              "section": "Afsluiting",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Evaluatie",
                  "content": "Elke vrijdag korte terugkoppeling met de wijkcoördinator."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "rocva"
            },
            "c2": {
              "type": "masterConfig",
              "footerIncludes": "westpoort"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Wijkteam West (Voettekst via het Diamodel toevoegen aan alle dia’s): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      }
    ]
  },
  {
    "id": "n2-powerpoint-w3",
    "level": 2,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 3,
    "isExam": false,
    "title": "Vormen, tabellen en nette uitlijning gebruiken",
    "subtitle": "Een processtappenplan met uitgelijnde vormen en een overzichtelijke tabel samenstellen voor Facilitair Beheer Campus",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 3.4",
      "MO-310 3.5",
      "MO-310 4.1"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "3.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Presenteert kerngegevens overzichtelijk in een compacte PowerPoint-tabel met een passende Vergelijkingsindeling.",
      "Lijnt meerdere dia-objecten strak uit met de uitlijnfuncties en voegt ze met Groeperen samen tot één geheel.",
      "Visualiseert cijfers met een overzichtelijke PowerPoint-grafiek en groepeert bijbehorende dia-objecten netjes samen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Facilitair Beheer Campus wil het nieuwe meldproces voor kapotte apparatuur op één heldere infodia tonen; we bespreken waarom visuele blokken sneller werken dan tekst."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je vormen toevoegt, uitlijnt (Boven/Midden uitlijnen, Horizontaal verdelen) en wanneer je een kleine compacte tabel op een dia zet."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten ontwerpen in de PowerPoint-simulator een driestappen-procesdiagram met uitgelijnde vormen en bouwen daarnaast een compacte contacttabel op de vervolgdia."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bekijken twee studentresultaten op het scherm en benoemen waarom strakke uitlijning direct een verzorgde, betrouwbare indruk maakt op opdrachtgevers."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle vorm-, uitlijn- en tabelchecks en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Tabellen & Uitlijning",
        "tekst": "Zet cijfers op een dia liever in een compacte tabel en lijn objecten strak uit met \"Netjes uitlijnen\"."
      },
      {
        "titel": "Tabellen & objecten uitlijnen",
        "tekst": "Voeg een tabel toe via Invoegen → Tabel en zet losse vakken recht met Start → Schikken → Uitlijnen zodat je dia rustig oogt."
      },
      {
        "titel": "Handige sneltoetsen op de dia",
        "tekst": "Gebruik Ctrl+D om een geselecteerd object direct te dupliceren en Ctrl+Z als een verplaatsing niet naar wens is."
      }
    ],
    "docenttips": "Laat studenten bewust zien dat de knop “Uitlijnen” sneller en preciezer werkt dan op het oog met de muis schuiven.",
    "bpvReflectie": [
      "Waarom oogt een dia met uitgelijnde blokken professioneler dan scheef geplaatste tekstvakken?",
      "Hoeveel rijen en kolommen houd je maximaal aan in een PowerPoint-tabel?"
    ],
    "missions": [
      {
        "id": "n2-powerpoint-w3-m1",
        "title": "Opdracht 1: Compacte overzichtstabel op de dia plaatsen",
        "engine": "powerpoint",
        "briefing": "Voor de kwartaalbespreking van Facilitair Beheer Campus wil je voorjaar en zomer overzichtelijk naast elkaar tonen. Voeg via \"Invoegen\" een Tabel toe op dia 1 en zet de dia-indeling via Start op \"Vergelijking\".",
        "hint": "Invoegen → Tabel (of Illustraties & Media ▾ → Gegevenstabel); Start → Indeling: Vergelijking.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gegevenstabel toegevoegd aan de dia"
          },
          {
            "id": "c2",
            "label": "Dia-indeling op Vergelijking ingesteld"
          }
        ],
        "config": {
          "deckTitle": "TabelDia_N2.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Overzicht meldingen en winkelacties",
              "layout": "content",
              "section": "Inhoud",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Toelichting",
                  "content": "Vergelijking voorjaar en zomer op de campus"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "table"
            },
            "c2": {
              "type": "slideLayout",
              "slideIndex": 0,
              "layout": "comparison"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Facilitair Beheer Campus (Compacte overzichtstabel op de dia plaatsen): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      },
      {
        "id": "n2-powerpoint-w3-m2",
        "title": "Opdracht 2: Objecten netjes uitlijnen op de dia",
        "engine": "powerpoint",
        "briefing": "Op dia 1 staan twee losse elementen. Lijn ze via \"Invoegen\" eerst strak uit met \"Netjes uitlijnen\" en groepeer ze daarna met \"Objecten groeperen\" zodat ze samen verplaatsen.",
        "hint": "Klik op \"Invoegen\" op zowel \"Netjes uitlijnen\" als \"Objecten groeperen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Beide dia-objecten netjes uitgelijnd"
          },
          {
            "id": "c2",
            "label": "Beide dia-objecten samengevoegd met Groeperen"
          }
        ],
        "config": {
          "deckTitle": "Uitlijning_N2.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Teamrollen op een rij",
              "layout": "two-column",
              "section": "Inhoud",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Blok Links",
                  "content": "Ontvangst klanten",
                  "aligned": false
                },
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Blok Rechts",
                  "content": "Voorraadbeheer",
                  "aligned": false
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
          "completionSummary": "Goed uitgevoerd voor Facilitair Beheer Campus (Objecten netjes uitlijnen op de dia): zo ogen alle elementen op de dia strak uitgelijnd in plaats van rommelig geplaatst."
        }
      },
      {
        "id": "n2-powerpoint-w3-m3",
        "title": "Opdracht 3: Visualisatie met grafiek toevoegen en groeperen",
        "engine": "powerpoint",
        "briefing": "Voor het maandoverleg van Facilitair Beheer Campus voeg je op Invoegen een Grafiek toe bij het tekstblok en klik je op \"Objecten groeperen\" zodat tekst en grafiek samen één net blok vormen.",
        "hint": "Kies Invoegen → Illustraties & Media ▾ → Grafiek en klik daarna op \"Objecten groeperen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Grafiekobject ingevoegd"
          },
          {
            "id": "c2",
            "label": "Objecten op de dia gegroepeerd"
          }
        ],
        "config": {
          "deckTitle": "GrafiekGroep_N2.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Resultaten Q2",
              "layout": "content",
              "section": "Resultaat",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Kerncijfer",
                  "content": "+15% klanttevredenheid"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "chart"
            },
            "c2": {
              "type": "objectsGrouped",
              "minCount": 2
            }
          },
          "completionSummary": "Goed uitgevoerd voor Facilitair Beheer Campus (Visualisatie met grafiek toevoegen en groeperen): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      }
    ]
  },
  {
    "id": "n2-powerpoint-w4",
    "level": 2,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 4,
    "isExam": false,
    "title": "Rustige dia-overgangen en sprekersnotities toevoegen",
    "subtitle": "Professionele overgangen kiezen zonder afleiding en korte spreeknotities schrijven voor een klantpresentatie bij Bakkerij De Molen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.3",
      "MO-310 5.1"
    ],
    "digCompRefs": [
      "2.2 (Niveau A)",
      "5.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Past één rustige, consistente dia-overgang toe op de presentatie in plaats van drukke kermiseffecten.",
      "Schrijft korte, ondersteunende sprekersnotities onder elke dia zodat de dia zelf overzichtelijk blijft.",
      "Test de presentatie in Presentatorweergave en exporteert een verzorgde PDF om netjes met collega’s te delen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een korte clip met overdreven draaiende en stuiterende overgangen bij Bakkerij De Molen en bespreken waarom zulke effecten het publiek afleiden van de boodschap."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert rustige zakelijke overgangen (Vervagen, Duwen) met “Overal toepassen” en laat zien hoe sprekersnotities je helpen vrij te presenteren zonder voor te lezen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de PowerPoint-simulator vervangen studenten drukke overgangen door één uniforme zakelijke overgang en schrijven zij kernachtige sprekersnotities bij elke klantdia."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "In tweetallen oefenen studenten één minuut presenteren met gebruik van hun eigen sprekersnotities en bespreken wat dit met hun zelfvertrouwen doet."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken de voortgang van Week 4 en bereiden zich voor op de PowerPoint-praktijkproef."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Rustige overgangen",
        "tekst": "Kies één rustige overgang (zoals Vervagen) en pas deze consequent op alle dia’s toe."
      },
      {
        "titel": "Sprekersnotities",
        "tekst": "Zet je spreektekst in het notitievak onder de dia, niet voluit op de dia zelf."
      },
      {
        "titel": "Presentatorweergave & PDF-export",
        "tekst": "Oefen je spreekregie op tabblad Diavoorstelling met Presentatorweergave en deel de definitieve versie als PDF."
      }
    ],
    "docenttips": "Tip voor onzekere sprekers: sprekersnotities mogen korte steekwoorden zijn, geen hele zinnen — zo blijf je oogcontact houden met het publiek.",
    "bpvReflectie": [
      "Waarom werken drukke animaties op elke regel averechts tijdens een zakelijke presentatie?",
      "Hoe helpen korte steekwoorden in je sprekersnotities om rustig en vrij te presenteren?"
    ],
    "missions": [
      {
        "id": "n2-powerpoint-w4-m1",
        "title": "Opdracht 1: Rustige overgang Vervagen op alle dia’s instellen",
        "engine": "powerpoint",
        "briefing": "Bakkerij De Molen presenteert het nieuwe assortiment aan zakelijke horecaklanten. Open het tabblad \"Overgangen\", kies de rustige overgang \"Vervagen\" en klik op \"Overal toepassen\" voor een professionele eenheid.",
        "hint": "Klik op tabblad Overgangen eerst op \"Vervagen\" en daarna op \"Overal toepassen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Rustige overgang Vervagen geselecteerd"
          },
          {
            "id": "c2",
            "label": "Overgang consequent toegepast op alle dia’s"
          }
        ],
        "config": {
          "deckTitle": "BakkerijDeMolen_Overgangen_N2.pptx",
          "initialTab": "overgangen",
          "slides": [
            {
              "id": "s1",
              "title": "Klantpresentatie Bakkerij De Molen",
              "subtitle": "Ambachtelijk brood- en banketassortiment voor horeca",
              "layout": "title",
              "section": "Welkom",
              "transition": "none",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Introductie",
                  "content": "Dagverse levering in Amsterdam Westpoort en omgeving."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Nieuw broodassortiment & allergenen",
              "layout": "content",
              "section": "Assortiment",
              "transition": "none",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Producten",
                  "content": "Desembrood, volkoren bollen en glutenvrije opties met duidelijke etikettering."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Bezorgtijden en bestelafspraken",
              "layout": "content",
              "section": "Logistiek",
              "transition": "none",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Levering",
                  "content": "Bestellen vóór 16:00 uur • Levering volgende ochtend tussen 06:30 en 08:00."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "transitionApplied",
              "transition": "fade"
            },
            "c2": {
              "type": "transitionApplied",
              "allSlides": true,
              "transition": "fade"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bakkerij De Molen (Rustige overgang Vervagen op alle dia’s instellen): daarmee verloopt de overgang tussen dia’s rustig en verzorgd zonder het publiek af te leiden."
        }
      },
      {
        "id": "n2-powerpoint-w4-m2",
        "title": "Opdracht 2: Sprekersnotities schrijven voor je presentatie",
        "engine": "powerpoint",
        "briefing": "Schrijf in het vak \"Sprekersnotities\" onder dia 1 een duidelijke spreekhint van minimaal 15 tekens voor de klantpresentatie van Bakkerij De Molen, sla deze op en test je notities via tabblad \"Diavoorstelling\" → \"Presentatorweergave\".",
        "hint": "Sla eerst je sprekersnotitie op en klik op tabblad Diavoorstelling op \"Presentatorweergave\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Sprekersnotities (≥15 tekens) opgeslagen bij dia 1"
          },
          {
            "id": "c2",
            "label": "Presentatorweergave geopend om sprekersnotities te testen"
          }
        ],
        "config": {
          "deckTitle": "BakkerijDeMolen_Notities_N2.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Horecaleveringen Bakkerij De Molen",
              "subtitle": "Snel, vers en betrouwbaar in Amsterdam West",
              "layout": "title",
              "section": "Start",
              "notes": "",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Kernboodschap",
                  "content": "Vaste bezorgroute en persoonlijk aanspreekpunt voor elke klant."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Kwaliteitscontrole versproducten",
              "layout": "content",
              "section": "Kwaliteit",
              "notes": "",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Hygiëne & versheid",
                  "content": "Dagelijkse temperatuurcheck en HACCP-registratie vóór vertrek."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Contact met planning en bakkerij",
              "layout": "content",
              "section": "Contact",
              "notes": "",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Bereikbaarheid",
                  "content": "Orderdesk ma–za 05:30–16:30 • Spoedwijzigingen telefonisch doorgeven."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideNotesMinLength",
              "slideIndex": 0,
              "minLength": 15
            },
            "c2": {
              "type": "presenterOrExport",
              "presenterView": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bakkerij De Molen (Sprekersnotities schrijven voor je presentatie): daarmee spreek je vrij en voorbereid vanuit je sprekersnotities zonder de dia vol te schrijven."
        }
      },
      {
        "id": "n2-powerpoint-w4-m3",
        "title": "Opdracht 3: Presentatie oefenen in Presentatorweergave en exporteren",
        "engine": "powerpoint",
        "briefing": "De klantpresentatie van Bakkerij De Molen is klaar voor de generale repetitie. Ga naar \"Diavoorstelling\", test je dia’s met \"Presentatorweergave\" en exporteer een versie als PDF voor je praktijkbegeleider.",
        "hint": "Klik op tabblad Diavoorstelling op beide knoppen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Presentatorweergave getest"
          },
          {
            "id": "c2",
            "label": "Presentatie geëxporteerd als PDF"
          }
        ],
        "config": {
          "deckTitle": "BakkerijDeMolen_Eindversie_N2.pptx",
          "initialTab": "presenteren",
          "slides": [
            {
              "id": "s1",
              "title": "Eindpresentatie Bakkerij De Molen",
              "subtitle": "Klantgesprek horeca — najaarsaanbod 2026",
              "layout": "title",
              "section": "Start",
              "notes": "Begin met welkomstwoord en deel kort de 3 onderdelen van dit klantgesprek.",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Agenda",
                  "content": "1. Assortiment • 2. Leverbetrouwbaarheid • 3. Proeflevering afspreken."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Klantfeedback en leverbetrouwbaarheid",
              "layout": "content",
              "section": "Resultaten",
              "notes": "Benoem het percentage op tijd geleverde bestellingen (98,4%) en vraag naar voorkeuren.",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Prestaties",
                  "content": "98,4% op tijd geleverd • Klantwaardering 8,7 bij lokale horecapartners."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Afsluiting en vervolgafspraken",
              "layout": "content",
              "section": "Afsluiting",
              "notes": "Bedank de aanwezigen en spreek een datum af voor het proefpakket.",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Vervolg",
                  "content": "Gratis proefpakket inplannen en PDF-overzicht direct nasturen."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "presenterOrExport",
              "presenterView": true
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "pdf"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bakkerij De Molen (Presentatie oefenen in Presentatorweergave en exporteren): zo ga je voorbereid het podium op of deel je een nette hand-out zonder opmaakverschuivingen."
        }
      }
    ]
  },
  {
    "id": "n2-powerpoint-w5",
    "level": 2,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef PowerPoint Niveau 2: Stagepresentatie opleveren",
    "subtitle": "Een complete vijf-diapresentatie met consistente indeling, tabel, afbeelding, overgang en sprekersnotities opleveren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 2.1",
      "MO-310 3.5",
      "MO-310 5.1"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.4 (Niveau A)"
    ],
    "leerdoelen": [
      "Bouwt een gestructureerde stagepresentatie van minimaal drie dia’s op met ROCvA Huisstijl en consistente dianummers.",
      "Integreert een compacte tabel en werkplekfoto met alt-tekst en lijnt de dia-objecten strak uit.",
      "Rondt de stagepresentatie af met een rustige overgang op alle dia’s, sprekersnotities en PDF-export (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef PowerPoint Niveau 2 met de eindopdracht: een kant-en-klare BPV-stagepresentatie voor de terugkomdag op school."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent zet de kwaliteitseisen van de Praktijkproef nog één keer naast elkaar en herhaalt dat een score van ≥ 80% het A4 PDF-oefencertificaat vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten voltooien 50 minuten zelfstandig de Praktijkproef in de PowerPoint-simulator: indelingen kiezen, tekst inkorten, beeld en tabel uitlijnen, overgang en sprekersnotities."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten benoemen welk onderdeel van presenteren in PowerPoint zij het sterkst beheersen en waar ze bij een volgende presentatie extra op gaan letten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en leveren het bewijs direct in via Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 PowerPoint",
        "tekst": "Zorg voor 3 dia’s, ROCvA-huisstijl, afbeelding met alt-tekst, rustige overgangen, sprekersnotities en PDF-export."
      },
      {
        "titel": "Huisstijl & toegankelijkheid",
        "tekst": "Kies via Ontwerpen → Thema’s direct de ROCvA-huisstijl en voeg via Afbeeldingsopmaak → Alt-tekst een korte beschrijving toe bij elke foto."
      },
      {
        "titel": "Overgangen, notities & PDF",
        "tekst": "Stel op Overgangen een rustige overgang (Vervagen) in op alle dia’s, typ sprekersnotities onder de dia en exporteer via Bestand → PDF."
      }
    ],
    "docenttips": "Laat studenten vóór het afronden alle vijf dia’s nog één keer snel doorlopen in de miniatuurbalk om te controleren of titel, contrast en overgang overal kloppen.",
    "bpvReflectie": [
      "Wat viel je op toen je jouw stagepresentatie via de Presentatorweergave en toegankelijkheidscontrole naliep?",
      "Welke tip geef je een klasgenoot voor een sterke 5-minuten stagepresentatie?"
    ],
    "missions": [
      {
        "id": "n2-powerpoint-w5-m1",
        "title": "Praktijkproef 1: Stagepresentatie opbouwen met 3 dia’s en ROCvA-thema",
        "engine": "powerpoint",
        "briefing": "Geef dia 1 een titel met \"BPV\", voeg een derde dia toe (minimaal 3 dia’s) en kies bij Ontwerpen het thema \"ROCvA Huisstijl\" met dianummers.",
        "hint": "Pas de titel aan, voeg een dia toe en stel bij Ontwerpen thema + dianummers in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deck heeft minimaal 3 dia’s"
          },
          {
            "id": "c3",
            "label": "Titel van dia 1 bevat \"BPV\""
          },
          {
            "id": "c2",
            "label": "ROCvA Huisstijl en dianummers actief"
          }
        ],
        "config": {
          "deckTitle": "Stagepresentatie_Eind_N2.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Mijn presentatie",
              "layout": "title",
              "section": "Start",
              "objects": []
            },
            {
              "id": "s2",
              "title": "Taken en ervaringen",
              "layout": "content",
              "section": "Kern",
              "objects": []
            }
          ],
          "checks": {
            "c1": {
              "type": "minSlides",
              "count": 3
            },
            "c3": {
              "type": "slideTitleIncludes",
              "slideIndex": 0,
              "text": "bpv"
            },
            "c2": {
              "type": "masterConfig",
              "theme": "rocva",
              "showSlideNumbers": true
            }
          },
          "completionSummary": "Strakke start! Een vaste huisstijl en dianummers geven je stagepresentatie meteen een rustige, zakelijke uitstraling."
        }
      },
      {
        "id": "n2-powerpoint-w5-m2",
        "title": "Praktijkproef 2: Tabel, afbeelding met alt-tekst en uitlijning",
        "engine": "powerpoint",
        "briefing": "Voeg op Invoegen een Tabel toe, voorzie de werkplekfoto op dia 2 van alt-tekst (≥10 tekens) en klik op \"Netjes uitlijnen\".",
        "hint": "Zet eerst een tabel op dia 1 (Invoegen → Tabel of Illustraties & Media ▾ → Gegevenstabel), selecteer de afbeelding op dia 2 voor alt-tekst en lijn objecten uit.",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabel toegevoegd op een dia"
          },
          {
            "id": "c3",
            "label": "Objecten netjes uitgelijnd"
          },
          {
            "id": "c2",
            "label": "Afbeelding voorzien van alt-tekst (≥10 tekens)"
          }
        ],
        "config": {
          "deckTitle": "Stagepresentatie_Media_N2.pptx",
          "initialTab": "invoegen",
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "table"
            },
            "c3": {
              "type": "objectsAligned",
              "minCount": 1
            },
            "c2": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 10
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "BPV-presentatie — Mijn werkzaamheden bij De Kade",
              "subtitle": "MBO Niveau 2 · Praktijkproef PowerPoint",
              "layout": "title",
              "section": "Introductie",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Korte samenvatting",
                  "content": "Overzicht van taken, roosters en samenwerking met collega’s.",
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
              "title": "Dagelijkse praktijk op mijn stageplek",
              "subtitle": "",
              "layout": "content",
              "section": "Praktijk",
              "objects": [
                {
                  "id": "o2",
                  "type": "image",
                  "label": "Werkplekfoto balie",
                  "content": "Foto van stagiair bij de ontvangstbalie van De Kade",
                  "altText": "",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Netjes vormgegeven! Uitgelijnde objecten, een tabel en alt-tekst maken je dia’s voor iedereen goed leesbaar."
        }
      },
      {
        "id": "n2-powerpoint-w5-m3",
        "title": "Praktijkproef 3: Overgang, sprekersnotities en eind-PDF",
        "engine": "powerpoint",
        "briefing": "Pas overgang \"Vervagen\" toe op alle dia’s, schrijf sprekersnotities (≥15 tekens) en exporteer de presentatie als PDF.",
        "hint": "Overgangen → Vervagen → Overal toepassen; sprekersnotities (≥15 tekens) opslaan; Diavoorstelling → PDF.",
        "checklist": [
          {
            "id": "c1",
            "label": "Overgang Vervagen toegepast op alle dia’s"
          },
          {
            "id": "c3",
            "label": "Sprekersnotities (≥15 tekens) opgeslagen"
          },
          {
            "id": "c2",
            "label": "Geëxporteerd als PDF"
          }
        ],
        "config": {
          "deckTitle": "Stagepresentatie_PDF_N2.pptx",
          "initialTab": "overgangen",
          "checks": {
            "c1": {
              "type": "transitionApplied",
              "allSlides": true,
              "transition": "fade"
            },
            "c3": {
              "type": "slideNotesMinLength",
              "minLength": 15
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "pdf"
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "BPV-presentatie — Eindoplevering",
              "subtitle": "MBO College Westpoort · Stagebeoordeling",
              "layout": "title",
              "section": "Start",
              "transition": "none",
              "notes": "",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Agenda",
                  "content": "1. Stagebedrijf  2. Mijn taken  3. Wat ik heb geleerd",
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
              "title": "Belangrijkste leerresultaten",
              "subtitle": "",
              "layout": "content",
              "section": "Kern",
              "transition": "none",
              "notes": "",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Resultaten",
                  "content": "Zelfstandig klanten ontvangen, voorraad bijhouden en rapportages maken.",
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
              "title": "Dank voor uw aandacht & vragen",
              "subtitle": "",
              "layout": "content",
              "section": "Afsluiting",
              "transition": "none",
              "notes": "",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Contact",
                  "content": "Stagebeoordeling bespreken met praktijkopleider en SLB-docent.",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Klaar om te presenteren! Subtiele overgangen, sprekersnotities en een PDF-hand-out helpen je ontspannen voor de groep staan."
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
