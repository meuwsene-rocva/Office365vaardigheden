(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-powerpoint-w1",
    "level": 4,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 1,
    "isExam": false,
    "title": "Maatwerk diamodellen, eigen indelingen en hand-outmodellen ontwerpen",
    "subtitle": "Een compleet bedrijfssjabloon met eigen dia-indelingen, plekmarkeringen en printklare hand-outmodellen ontwikkelen voor Marketingstudio West",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.1",
      "MO-310 1.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "5.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt een maatwerk bedrijfssjabloon in het Diamodel en Hand-outmodel met logo, voettekst, dianummers en klantdossier-koptekst.",
      "Richt een modulair adviesdeck in met maatwerkindelingen (Vergelijking) en overzichtelijke benoemde secties voor adviseurs.",
      "Controleert de presentatie-opbouw in Presentatorweergave en exporteert een professionele klant-hand-out als naslagwerk."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Marketingstudio West wil een vaste “Case-study”-dia-indeling zodat elke adviseur met één klik een klantsucces in dezelfde visuele stijl kan invullen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat het toevoegen van een eigen indeling met plekmarkeringen in het Diamodel zien, naast het inrichten van het Hand-out- en Notitiemodel."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten ontwerpen in de PowerPoint-simulator een maatwerk Case-study-indeling met plekmarkeringen en configureren een strak Hand-outmodel met huisstijlvoettekst."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom goed ontworpen plekmarkeringen collega’s meer vrijheid én hogere visuele kwaliteit geven dan lege dia’s."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen hun nieuwe indeling op een live inhoudsdia en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Maatwerk Diamodel (Ontwerpen)",
        "tekst": "Stel op Ontwerpen eenmalig thema, logo, vaste voettekst en dianummers in zodat het bedrijfssjabloon op elke dia geldt."
      },
      {
        "titel": "Indelingen & secties structureren",
        "tekst": "Voeg dia’s toe (Ctrl+M), kies een passende indeling zoals Vergelijking en groepeer dia’s logisch met Start → Sectie."
      },
      {
        "titel": "Hand-outmodel & Presentatorweergave",
        "tekst": "Configureer de Hand-out koptekst voor vergaderstukken en test spreeknotities op tabblad Diavoorstelling met Presentatorweergave."
      }
    ],
    "docenttips": "Laat het verschil zien tussen een los tekstvak in het Diamodel (vast op de achtergrond, niet bewerkbaar op dia’s) en een Plekmarkering (wel invulbaar door de gebruiker).",
    "bpvReflectie": [
      "Hoe voorkomt een maatwerk huisstijlsjabloon van Marketingstudio West dat adviseurs eigen kleuren of lettertypes mixen?",
      "Wanneer lever je naast de presentatie ook een printklaar hand-outmodel aan?"
    ],
    "missions": [
      {
        "id": "n4-powerpoint-w1-m1",
        "title": "Opdracht 1: Bedrijfssjabloon Marketingstudio West in Diamodel ontwerpen",
        "engine": "powerpoint",
        "briefing": "Bouw het maatwerk diamodel: activeer \"Logo in Diamodel\", thema \"ROCvA Huisstijl\", voettekst \"Marketingstudio West\", dianummers én hand-out koptekst \"Klantdossier\".",
        "hint": "Alle instellingen staan gebundeld op het tabblad Ontwerpen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Diamodel met logo, voettekst \"Marketingstudio\" en dianummers"
          },
          {
            "id": "c2",
            "label": "Hand-outmodel koptekst \"Klantdossier\" opgeslagen"
          }
        ],
        "config": {
          "deckTitle": "Sjabloon_Marketingstudio_N4.pptx",
          "initialTab": "diamodel",
          "slides": [
            {
              "id": "s1",
              "title": "Bedrijfssjabloon Marketingstudio West",
              "subtitle": "Standaard presentatiemodel voor klantadviseurs",
              "layout": "title",
              "section": "Huisstijl",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Doel sjabloon",
                  "content": "Eenduidige typografie, vaste voettekst en herkenbaar klantdossier."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Case-study klantcampagne najaar",
              "layout": "two-column",
              "section": "Cases",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Aanpak & resultaat",
                  "content": "+34% bereik bij regionale MKB-doelgroep binnen zes weken."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Vervolgadvies en kwartaalplanning",
              "layout": "content",
              "section": "Advies",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Beslispunten",
                  "content": "Vaststellen mediabudget en afspraken voor maandelijkse rapportage."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "rocva",
              "logoAdded": true,
              "footerIncludes": "marketingstudio",
              "showSlideNumbers": true
            },
            "c2": {
              "type": "masterConfig",
              "handoutHeaderIncludes": "klantdossier"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Marketingstudio West (Bedrijfssjabloon Marketingstudio West in Diamodel ontwerpen): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      },
      {
        "id": "n4-powerpoint-w1-m2",
        "title": "Opdracht 2: Maatwerkindelingen en secties klaarzetten voor adviseurs",
        "engine": "powerpoint",
        "briefing": "Adviseurs van Marketingstudio West willen twee campagnevoorstellen strak naast elkaar tonen. Voeg een derde dia toe, stel dia 2 in op \"Vergelijking\" en benoem een sectie \"Strategie\".",
        "hint": "Start → + Nieuwe dia, selecteer dia 2 → Vergelijking, sectie \"Strategie\" opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deck heeft minimaal 3 dia’s"
          },
          {
            "id": "c3",
            "label": "Vergelijkingsindeling toegepast op dia 2"
          },
          {
            "id": "c2",
            "label": "Sectie \"Strategie\" aangemaakt"
          }
        ],
        "config": {
          "deckTitle": "Marketingstudio_Indelingen_N4.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Campagnevoorstel Marketingstudio West",
              "subtitle": "Basisstructuur voor klantadvies 2026",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Samenvatting",
                  "content": "Overzicht van twee voorgestelde lanceringsscenario’s."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Scenario A (Lokaal) versus Scenario B (Regionaal)",
              "layout": "content",
              "section": "Analyse",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Vergelijking",
                  "content": "Bereik, verwachte conversie en benodigde inzet per kanaal."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "minSlides",
              "count": 3
            },
            "c3": {
              "type": "slideLayout",
              "slideIndex": 1,
              "layout": "comparison"
            },
            "c2": {
              "type": "sectionExists",
              "name": "strategie"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Marketingstudio West (Maatwerkindelingen en secties klaarzetten voor adviseurs): zo heeft de presentatie een logische opbouw met genoeg ruimte zonder overvolle dia’s."
        }
      },
      {
        "id": "n4-powerpoint-w1-m3",
        "title": "Opdracht 3: Hand-outmodel exporteren voor klantbespreking",
        "engine": "powerpoint",
        "briefing": "Voor de definitieve afronding bij Marketingstudio West bereid je een presentatie voor waarin “Hand-outmodel exporteren voor klantbespreking” helder en overtuigend moet overkomen op het publiek. Exporteer het maatwerksjabloon van Marketingstudio West via \"Diavoorstelling\" als \"Hand-out (3 dia’s/pagina)\" en test de Presentatorweergave voor de klantbespreking.",
        "hint": "Diavoorstelling → Presentatorweergave + Hand-out.",
        "checklist": [
          {
            "id": "c1",
            "label": "Presentatorweergave getest"
          },
          {
            "id": "c2",
            "label": "Hand-out gegenereerd"
          }
        ],
        "config": {
          "deckTitle": "Marketingstudio_Distributie_N4.pptx",
          "initialTab": "presenteren",
          "slides": [
            {
              "id": "s1",
              "title": "Klantbespreking Marketingstudio West",
              "subtitle": "Kwartaalevaluatie en naslagwerk voor opdrachtgever",
              "layout": "title",
              "section": "Start",
              "notes": "Open kort met de doelstellingen uit het vorige kwartaalgesprek.",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Agenda",
                  "content": "1. Bereikcijfers • 2. Conversie • 3. Actieplan Q4."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Campagneresultaten Q2 per kanaal",
              "layout": "two-column",
              "section": "Resultaten",
              "notes": "Licht toe waarom LinkedIn en nieuwsbrief het hoogste rendement leverden.",
              "objects": [
                {
                  "id": "o2",
                  "type": "table",
                  "label": "Kanaalscore",
                  "content": "Kanaal | Bereik | Conversie\nNieuwsbrief | 4.800 | 6,4%\nLinkedIn | 11.200 | 4,1%"
                }
              ]
            },
            {
              "id": "s3",
              "title": "Beslispunten en planning Q3",
              "layout": "content",
              "section": "Vervolg",
              "notes": "Vraag akkoord op de herverdeling van het najaarsbudget.",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Acties",
                  "content": "Start nieuwe campagnereeks op 1 september met maandelijkse KPI-review."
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
              "exportedFormat": "handout"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Marketingstudio West (Hand-outmodel exporteren voor klantbespreking): zo ga je voorbereid het podium op of deel je een nette hand-out zonder opmaakverschuivingen."
        }
      }
    ]
  },
  {
    "id": "n4-powerpoint-w2",
    "level": 4,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 2,
    "isExam": false,
    "title": "Interactieve navigatie met Overzichtszoom, Sectiezoom en hyperlinks",
    "subtitle": "Een niet-lineaire klantpresentatie bouwen waarmee adviseurs direct naar relevante secties en terug kunnen springen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 2.1",
      "MO-310 3.2"
    ],
    "digCompRefs": [
      "3.2 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Bouwt een interactief menudashboard met secties en Overzichtszoom zodat sprekers flexibel per klantvraag kunnen navigeren.",
      "Voegt een verdiepingsdia toe, verbergt deze uit de standaardvolgorde en houdt haar direct bereikbaar via Zoom-navigatie.",
      "Versterkt interactieve Zoom-navigatie met vloeiende Morph-overgangen en duidelijke navigatie-notities voor de spreker."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Tijdens een directiegesprek zegt de klant: “Sla de achtergrond maar over, ga direct naar de kosten en planning”; door 20 dia’s heen klikken oogt rommelig."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert niet-lineaire navigatie in PowerPoint via Sectiezoom, Overzichtszoom (“Terugkeren naar Zoom”) en toegankelijke interne actieknoppen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de PowerPoint-simulator bouwen studenten een interactieve Overzichtszoom voor vier klantthema’s, voegen terugknoppen toe en testen alle sprongen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe niet-lineaire presentaties een verkoop- of adviesgesprek interactiever maken omdat je direct op de vragen van je gesprekspartner inspeelt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle links en zoom-terugsprongen op de controlelijst en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Overzichtszoom & Dia-hyperlink",
        "tekst": "Activeer via Invoegen → Zoom / Koppeling → Overzichtszoom / Dia-hyperlink (of Ctrl+K) een interactief startmenu om op klantvraag te navigeren."
      },
      {
        "titel": "Verdiepingsdia’s verbergen",
        "tekst": "Verberg technische bijlagedia’s via Diavoorstelling → Dia verbergen zodat ze alleen op verzoek via een Zoom-koppeling in beeld komen."
      },
      {
        "titel": "Morph-overgang & sprekersnotities",
        "tekst": "Pas Overgangen → Morph op alle dia’s toe voor vloeiende zooms en noteer in je sprekersnotities welke route je per klantvraag kiest."
      }
    ],
    "docenttips": "Tip studenten om bij Overzichtszoom altijd de optie “Terugkeren naar Zoom” aan te vinken; anders loopt de presentatie na de gekozen sectie gewoon lineair door.",
    "bpvReflectie": [
      "Waarom is een niet-lineaire presentatie met Zoom-navigatie waardevol tijdens een interactief adviesgesprek?",
      "Hoe houd je bij niet-lineaire navigatie overzicht voor het publiek?"
    ],
    "missions": [
      {
        "id": "n4-powerpoint-w2-m1",
        "title": "Opdracht 1: Overzichtszoom-menu bouwen op de startdia",
        "engine": "powerpoint",
        "briefing": "Rust de klantpresentatie van Adviesbureau Amstel uit met niet-lineaire navigatie: maak een sectie \"Klantcases\" aan en activeer op \"Invoegen\" via \"Zoom / Koppeling\" de \"Overzichtszoom / Dia-hyperlink\".",
        "hint": "Start → sectie \"Klantcases\"; Invoegen → Zoom / Koppeling → Overzichtszoom / Dia-hyperlink.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie \"Klantcases\" aangemaakt"
          },
          {
            "id": "c2",
            "label": "Overzichtszoom / dia-hyperlink geactiveerd"
          }
        ],
        "config": {
          "deckTitle": "AmstelAdvies_ZoomNavigatie_N4.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Interactief Adviesdossier Amstel Advies",
              "subtitle": "Flexibel navigeren tijdens het directiegesprek",
              "layout": "title",
              "section": "Hoofdmenu",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Thema’s",
                  "content": "Referentiecases • Kosten & ROI • Implementatieplanning."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Financiële doorrekening en terugverdientijd",
              "layout": "two-column",
              "section": "Financiën",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Kerncijfers",
                  "content": "Investering € 42.000 · Jaarlijkse besparing € 58.000."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Implementatieplan per afdeling",
              "layout": "content",
              "section": "Planning",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Stappen",
                  "content": "Fase 1: Pilot Westpoort • Fase 2: Uitrol vestigingen."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "sectionExists",
              "name": "klantcases"
            },
            "c2": {
              "type": "zoomOrHyperlink",
              "requireZoom": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Adviesbureau Amstel (Overzichtszoom-menu bouwen op de startdia): daarmee houd je grote presentaties overzichtelijk opgedeeld in herkenbare hoofdstukken."
        }
      },
      {
        "id": "n4-powerpoint-w2-m2",
        "title": "Opdracht 2: Verdiepingsdia verbergen maar via Zoom bereikbaar houden",
        "engine": "powerpoint",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf bereid je een presentatie voor waarin “Verdiepingsdia verbergen maar via Zoom bereikbaar houden” helder en overtuigend moet overkomen op het publiek. Voeg een derde dia toe voor technische bijlages in het adviesdossier, verberg die derde dia via \"Dia verbergen\" en schakel Overzichtszoom in zodat de adviseur er alleen op verzoek naartoe springt.",
        "hint": "Start → + Nieuwe dia; Diavoorstelling → Dia verbergen; Invoegen → Zoom / Koppeling → Overzichtszoom.",
        "checklist": [
          {
            "id": "c1",
            "label": "Derde dia toegevoegd en verborgen voor standaardvolgorde"
          },
          {
            "id": "c2",
            "label": "Zoom-navigatie actief"
          }
        ],
        "config": {
          "deckTitle": "AmstelAdvies_NietLineair_N4.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Adviespresentatie Cloudmigratie — Hoofdlijnen",
              "subtitle": "Managementoverzicht zonder technische ballast",
              "layout": "title",
              "section": "Overzicht",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Kernpunten",
                  "content": "Veilige overstap naar SharePoint Online met minimale uitvaltijd."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Verwachte baten voor medewerkers",
              "layout": "content",
              "section": "Baten",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Resultaten",
                  "content": "Eén versie van elk document, automatische back-up en sneller samenwerken."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideHidden",
              "slideIndex": 2,
              "value": true
            },
            "c2": {
              "type": "zoomOrHyperlink",
              "requireZoom": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Verdiepingsdia verbergen maar via Zoom bereikbaar houden): zo houd je achtergrondinformatie paraat zonder je hoofdpresentatie te vertragen."
        }
      },
      {
        "id": "n4-powerpoint-w2-m3",
        "title": "Opdracht 3: Interactieve navigatie versterken met Morph-overgang",
        "engine": "powerpoint",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf bereid je een presentatie voor waarin “Interactieve navigatie versterken met Morph-overgang” helder en overtuigend moet overkomen op het publiek. Stel de vloeiende overgang \"Morph\" in op alle dia’s van het directiedossier en plaats sprekersnotities (≥20 tekens) waarin je aangeeft welke Zoom-route je bij vragen kiest.",
        "hint": "Overgangen → Morph → Overal toepassen; daarna sprekersnotities opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Morph op alle dia’s actief"
          },
          {
            "id": "c2",
            "label": "Navigatie-notities (≥20 tekens) opgeslagen"
          }
        ],
        "config": {
          "deckTitle": "AmstelAdvies_ZoomMorph_N4.pptx",
          "initialTab": "animaties",
          "slides": [
            {
              "id": "s1",
              "title": "Directiegesprek Niet-lineaire Scenario’s",
              "subtitle": "Keuzehulp voor investeringscommissie",
              "layout": "title",
              "section": "Start",
              "transition": "none",
              "notes": "",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Navigatieroute",
                  "content": "Start vanuit het overzicht en spring direct naar Scenario 1 of 2."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Scenario 1: Gefaseerde uitrol in 3 kwartalen",
              "layout": "content",
              "section": "Scenario 1",
              "transition": "none",
              "notes": "",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Kenmerken",
                  "content": "Laag risico · Ruimte voor begeleiding op de werkvloer."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Scenario 2: Versnelde migratie per direct",
              "layout": "content",
              "section": "Scenario 2",
              "transition": "none",
              "notes": "",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Kenmerken",
                  "content": "Snellere kostenbesparing · Intensieve ondersteuning eerste 4 weken."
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
              "type": "slideNotesMinLength",
              "minLength": 20
            }
          },
          "completionSummary": "Goed uitgevoerd (Interactieve navigatie versterken met Morph-overgang): daarmee verloopt de overgang tussen dia’s rustig en verzorgd zonder het publiek af te leiden."
        }
      }
    ]
  },
  {
    "id": "n4-powerpoint-w3",
    "level": 4,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 3,
    "isExam": false,
    "title": "Animatietijdlijn, bewegingspaden en multimediaregeling",
    "subtitle": "Een technische procesanimatie nauwkeurig timen met bewegingspaden, volgordebeheer en gestructureerde media-afspeelopties",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 4.5",
      "MO-310 5.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "5.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Koppelt een doelgericht Bewegingspad aan een SmartArt-procesblok om complexe werkstromen visueel te timen.",
      "Combineert tekst en een datagrafiek door objecten uit te lijnen, te groeperen tot één samengesteld blok en gezamenlijk te animeren.",
      "Controleert de animatievolgorde en spreekregie systematisch in Presentatorweergave aan de hand van concrete regienotities."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een logistieke procesanimatie laat de bestelwagen vertrekken voordat de order is goedgekeurd en speelt een niet-bijgesneden video van drie minuten af."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt het Animatiedeelvenster als tijdlijn uit (start, duur, vertraging, bewegingspad) en toont het bijsnijden en triggeren van ingesloten media."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten corrigeren in de PowerPoint-simulator de tijdlijn van een vierstappen-procesanimatie met bewegingspad en stellen de ingesloten demovideo strak in."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je voorkomt dat animaties een zaal met minder snelle apparatuur of online Teams-deelnemers overbelasten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten spelen de volledige animatietijdlijn één keer door ter controle en bewaren Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Bewegingspaden & Procesanimatie",
        "tekst": "Kies op tabblad Animaties voor \"Bewegingspad\" om een technisch proces gericht in beweging te brengen."
      },
      {
        "titel": "Bewegingspaden & tijdlijn",
        "tekst": "Kies op tabblad Animaties voor Bewegingspad om een procesroute te visualiseren en stem startvolgorde en duur strak op elkaar af."
      },
      {
        "titel": "Professionele maatvoering",
        "tekst": "Combineer één functioneel bewegingspad met een rustige Morph-overgang; te veel losse effecten leiden het bestuur af van de inhoud."
      }
    ],
    "docenttips": "Leer studenten om complexe animaties kort te houden (0,5–0,8 seconde per beweging); langzame effecten halen het tempo uit een zakelijke presentatie.",
    "bpvReflectie": [
      "Wanneer voegt een bewegingspad echt begrip toe aan een technisch of logistiek proces, en wanneer is het overbodig?",
      "Hoe bewaak je de volgorde in een animatietijdlijn met meerdere objecten?"
    ],
    "missions": [
      {
        "id": "n4-powerpoint-w3-m1",
        "title": "Opdracht 1: Procesanimatie timen met Bewegingspad",
        "engine": "powerpoint",
        "briefing": "Binnen jouw afdeling op het leerbedrijf bereid je een presentatie voor waarin “Procesanimatie timen met Bewegingspad” helder en overtuigend moet overkomen op het publiek. Voeg op Invoegen een SmartArt-procesblok toe en koppel daar op tabblad \"Animaties\" via \"Animatie toevoegen ▾ → Bewegingspad\" een bewegingspad aan.",
        "hint": "Voeg via Invoegen → SmartArt (of Illustraties & Media ▾ → SmartArt-procesdiagram) toe en kies op tabblad Animaties voor \"Animatie toevoegen ▾ → Bewegingspad\".",
        "checklist": [
          {
            "id": "c1",
            "label": "SmartArt-procesblok op de dia aanwezig"
          },
          {
            "id": "c2",
            "label": "Animatie Bewegingspad gekoppeld"
          }
        ],
        "config": {
          "deckTitle": "Logistiek_ProcesAnimatie_N4.pptx",
          "initialTab": "animaties",
          "slides": [
            {
              "id": "s1",
              "title": "Procesanimatie Order-to-Delivery",
              "subtitle": "Logistieke keten van bestelling tot aflevering — Amstel Logistiek",
              "layout": "title",
              "section": "Proces",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Proceskader",
                  "content": "Ordercontrole → Pickroute magazijn → Verzendscan → Klantmelding.",
                  "animation": "none"
                }
              ]
            },
            {
              "id": "s2",
              "title": "Knelpunten huidige magazijnstroom",
              "layout": "content",
              "section": "Analyse",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Wachttijd",
                  "content": "Handmatige vrijgave zorgt voor 22 minuten vertraging per rit.",
                  "animation": "none"
                }
              ]
            },
            {
              "id": "s3",
              "title": "Tijdwinst na automatisering",
              "layout": "content",
              "section": "Resultaat",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Doel",
                  "content": "99% foutloze verzending en real-time status voor de klant.",
                  "animation": "none"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "smartart"
            },
            "c2": {
              "type": "animationApplied",
              "animation": "motion-path"
            }
          },
          "completionSummary": "Goed uitgevoerd (Procesanimatie timen met Bewegingspad): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      },
      {
        "id": "n4-powerpoint-w3-m2",
        "title": "Opdracht 2: Samengesteld object uitlijnen, groeperen en animeren",
        "engine": "powerpoint",
        "briefing": "In de vervolgstap van het praktijkdossier bij Amstel Logistiek bereid je een presentatie voor waarin “Samengesteld object uitlijnen, groeperen en animeren” helder en overtuigend moet overkomen op het publiek. Voor het kwartaaldashboard van Amstel Logistiek voeg je een Grafiek toe naast het bestaande tekstblok op dia 1, lijn je beide objecten uit, groepeer je ze tot één geheel en pas je een animatie toe.",
        "hint": "Invoegen → Illustraties & Media ▾ → Grafiek → Netjes uitlijnen → Objecten groeperen; koppel daarna een animatie op tabblad Animaties.",
        "checklist": [
          {
            "id": "c1",
            "label": "Grafiekobject toegevoegd naast het bestaande tekstblok"
          },
          {
            "id": "c3",
            "label": "Tekstblok en grafiek netjes uitgelijnd"
          },
          {
            "id": "c4",
            "label": "Beide objecten gegroepeerd tot één samengesteld blok"
          },
          {
            "id": "c2",
            "label": "Animatie toegepast op het blok"
          }
        ],
        "config": {
          "deckTitle": "AmstelLogistiek_Samengesteld_N4.pptx",
          "initialTab": "invoegen",
          "slides": [
            {
              "id": "s1",
              "title": "Kwartaaldashboard Amstel Logistiek",
              "subtitle": "Doorlooptijd en bezorgscore Q3",
              "layout": "two-column",
              "section": "Dashboard",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "KPI-toelichting",
                  "content": "Leverbetrouwbaarheid steeg van 91% naar 97% na herindeling laadperrons.",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none"
                }
              ]
            },
            {
              "id": "s2",
              "title": "Capaciteitsplanning piekmaanden",
              "layout": "content",
              "section": "Planning",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Inzet",
                  "content": "Extra avondshift in november en december ingepland.",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "chart"
            },
            "c3": {
              "type": "objectsAligned",
              "minCount": 2
            },
            "c4": {
              "type": "objectsGrouped",
              "minCount": 2
            },
            "c2": {
              "type": "animationApplied"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Logistiek (Samengesteld object uitlijnen, groeperen en animeren): daarmee ondersteunen visuele elementen zoals tabellen, grafieken of SmartArt je kernboodschap."
        }
      },
      {
        "id": "n4-powerpoint-w3-m3",
        "title": "Opdracht 3: Animatievolgorde controleren in Presentatorweergave",
        "engine": "powerpoint",
        "briefing": "Bereid de live technische demonstratie van Amstel Logistiek voor: sla regie-aanwijzingen (≥20 tekens) over de animatievolgorde op in de sprekersnotities en test de timing via \"Presentatorweergave\".",
        "hint": "Vul je regienotities onderaan in en open Presentatorweergave via Diavoorstelling.",
        "checklist": [
          {
            "id": "c1",
            "label": "Regienotities (≥20 tekens) opgeslagen"
          },
          {
            "id": "c2",
            "label": "Presentatorweergave getest"
          }
        ],
        "config": {
          "deckTitle": "AmstelLogistiek_TimingCheck_N4.pptx",
          "initialTab": "presenteren",
          "slides": [
            {
              "id": "s1",
              "title": "Regieoverzicht Logistieke Procesdemo",
              "subtitle": "Timing van bewegingspaden en mediafragmenten",
              "layout": "title",
              "section": "Regie",
              "notes": "",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Spreekvolgorde",
                  "content": "Stap 1: Introduceer KPI’s · Stap 2: Start procesanimatie · Stap 3: Conclusie."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Animatievolgorde magazijnstappen",
              "layout": "content",
              "section": "Demo",
              "notes": "",
              "objects": [
                {
                  "id": "o2",
                  "type": "smartart",
                  "label": "Procesketen",
                  "content": "Order ontvangen → Pickscan → Verzending"
                }
              ]
            },
            {
              "id": "s3",
              "title": "Afronding en technische check vooraf",
              "layout": "content",
              "section": "Check",
              "notes": "",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Checklist zaal",
                  "content": "Geluid testen, beeldverhouding 16:9 controleren en Presentatorweergave starten."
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
          "completionSummary": "Goed uitgevoerd voor Amstel Logistiek (Animatievolgorde controleren in Presentatorweergave): daarmee spreek je vrij en voorbereid vanuit je sprekersnotities zonder de dia vol te schrijven."
        }
      }
    ]
  },
  {
    "id": "n4-powerpoint-w4",
    "level": 4,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 4,
    "isExam": false,
    "title": "Presentatorweergave, toegankelijkheidsaudit en beveiligde distributie",
    "subtitle": "Een aangepaste diavoorstelling configureren, alle toegankelijkheids- en AVG-issues oplossen, bewerkingen beperken en als eindversie exporteren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.4",
      "MO-310 1.5"
    ],
    "digCompRefs": [
      "2.2 (Niveau C)",
      "4.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Voert een volledige toegankelijkheidsaudit uit met Hoog Contrast (WCAG), beschrijvende alt-tekst en een foutloze Toegankelijkheidscontrole.",
      "Stelt een aangepaste presentatieversie voor externe doelgroepen samen door vertrouwelijke dia’s te verbergen en gerichte externe inhoud toe te voegen.",
      "Markeert een directiedossier als definitief via het Diamodel, test de Presentatorweergave en exporteert een beveiligde eind-PDF."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een directiedossier moet zowel voor de raad van bestuur (volledig) als voor een externe partner (verkort, zonder interne sprekersnotities of auteursmetadata) worden aangeleverd."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert Aangepaste diavoorstelling, de Toegankelijkheidscontrole (incl. leesvolgorde!), Presentatie-inspectie en veilige distributie-export."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de PowerPoint-simulator maken studenten een verkorte klant-Custom Show, verhelpen alle leesvolgorde- en contrastfouten, wissen interne metadata en exporteren de eindversie."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken waarom sprekersnotities soms gevoelige onderhandelingsinfo bevatten die nooit onbedoeld in een gedeeld bestand mag blijven zitten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren dat de toegankelijkheids- en AVG-audit 0 fouten geeft en ronden Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Toegankelijkheidsaudit & Distributie",
        "tekst": "Los eerst alle ontbrekende alt-teksten op, kies hoog contrast en draai de toegankelijkheidscontrole vóór export."
      },
      {
        "titel": "Presentatorweergave & WCAG-audit",
        "tekst": "Test je notities met Alt+F5 (Presentatorweergave), draai Controleren → Toegankelijkheid controleren en verhelp ontbrekende alt-teksten en contrastproblemen."
      },
      {
        "titel": "Beveiligde PDF-distributie",
        "tekst": "Exporteer het goedgekeurde dossier via Bestand → Exporteren als PDF zodat opmaak en lettertypes bij externe bestuurders intact blijven."
      }
    ],
    "docenttips": "Wijs op de “Leesvolgorde” in de Toegankelijkheidscontrole: voor schermlezers bepaalt die volgorde in welke reeks vakken een dia wordt voorgelezen.",
    "bpvReflectie": [
      "Welke WCAG-eisen gelden voor een publieke presentatie van een onderwijs- of overheidsinstelling?",
      "Wanneer verspreid je een presentatie als PDF in plaats van een bewerkbaar .pptx-bestand?"
    ],
    "missions": [
      {
        "id": "n4-powerpoint-w4-m1",
        "title": "Opdracht 1: Volledige toegankelijkheidsaudit uitvoeren en oplossen",
        "engine": "powerpoint",
        "briefing": "De publieke jaarpresentatie moet voldoen aan WCAG-toegankelijkheidseisen. Schakel het thema \"Hoog Contrast (WCAG)\" in, vul een alt-tekst (≥12 tekens) in bij de afbeelding op dia 2 en rond de \"Toegankelijkheid controleren\" foutloos af.",
        "hint": "Ontwerpen → Hoog Contrast; Dia 2 → alt-tekst opslaan; Diavoorstelling → Toegankelijkheid controleren.",
        "checklist": [
          {
            "id": "c1",
            "label": "Thema Hoog Contrast (WCAG) geactiveerd"
          },
          {
            "id": "c3",
            "label": "Alt-tekst (≥12 tekens) ingevuld bij de afbeelding op dia 2"
          },
          {
            "id": "c2",
            "label": "Toegankelijkheidscontrole foutloos geslaagd"
          }
        ],
        "config": {
          "deckTitle": "PubliekJaarverslag_WCAG_Audit_N4.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Publiek Jaaroverzicht Dienstverlening 2026",
              "subtitle": "Toegankelijkheidsaudit voor externe publicatie",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Doel",
                  "content": "Contrast, leesvolgorde en alternatieve tekst toetsen aan WCAG-normen."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Regionale tevredenheidsscores per vestiging",
              "layout": "content",
              "section": "Cijfers",
              "objects": [
                {
                  "id": "o2",
                  "type": "image",
                  "label": "Dashboard vestigingsscores",
                  "content": "Staafdiagram klantwaardering per locatie (Westpoort 8,8 · Centrum 8,4 · Noord 8,6)",
                  "altText": ""
                }
              ]
            },
            {
              "id": "s3",
              "title": "Toegankelijkheidsverklaring en contact",
              "layout": "content",
              "section": "Publicatie",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Verklaring",
                  "content": "Gecontroleerd op contrast en schermlezerondersteuning vóór publicatie."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "highcontrast"
            },
            "c3": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 12
            },
            "c2": {
              "type": "presenterOrExport",
              "accessibilityChecked": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Volledige toegankelijkheidsaudit uitvoeren en oplossen): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      },
      {
        "id": "n4-powerpoint-w4-m2",
        "title": "Opdracht 2: Aangepaste diavoorstelling en vertrouwelijke dia verbergen",
        "engine": "powerpoint",
        "briefing": "Dia 2 bevat interne begrotingscijfers die niet voor externe gasten zijn. Verberg dia 2 via Diavoorstelling → Dia verbergen en voeg een externe slotdia toe.",
        "hint": "Selecteer dia 2 → Diavoorstelling → Dia verbergen; voeg daarna via Start → + Nieuwe dia een nieuwe slotdia toe.",
        "checklist": [
          {
            "id": "c1",
            "label": "Vertrouwelijke dia 2 verborgen"
          },
          {
            "id": "c2",
            "label": "Externe derde dia toegevoegd"
          }
        ],
        "config": {
          "deckTitle": "AmstelAdvies_ExterneVersie_N4.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Partnerpresentatie Amstel Advies 2026",
              "subtitle": "Samenwerking, kwaliteit en gezamenlijke innovatie",
              "layout": "title",
              "section": "Extern",
              "hidden": false,
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Welkom partners",
                  "content": "Overzicht van onze gezamenlijke opleidings- en serviceprojecten."
                }
              ]
            },
            {
              "id": "s2",
              "title": "VERTROUWELIJK — Interne begrotingscijfers Q3–Q4",
              "layout": "content",
              "section": "Intern",
              "hidden": false,
              "objects": [
                {
                  "id": "o2",
                  "type": "table",
                  "label": "Interne begroting & marges",
                  "content": "Post | Budget | Marge\nPersoneel | € 184.000 | Intern\nInkoop IT | € 62.500 | 31,5%"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideHidden",
              "slideIndex": 1,
              "value": true
            },
            "c2": {
              "type": "minSlides",
              "count": 3
            }
          },
          "completionSummary": "Goed uitgevoerd (Aangepaste diavoorstelling en vertrouwelijke dia verbergen): zo houd je achtergrondinformatie paraat zonder je hoofdpresentatie te vertragen."
        }
      },
      {
        "id": "n4-powerpoint-w4-m3",
        "title": "Opdracht 3: Beveiligde eindversie exporteren als PDF",
        "engine": "powerpoint",
        "briefing": "Het directiedossier is goedgekeurd voor externe verspreiding. Test de Presentatorweergave, zet een voettekst met \"Definitief\" in het Diamodel en exporteer het directiedossier als PDF.",
        "hint": "Ontwerpen → voettekst \"Definitief\"; Diavoorstelling → Presentatorweergave + PDF.",
        "checklist": [
          {
            "id": "c1",
            "label": "Voettekst \"Definitief\" ingesteld in het Diamodel"
          },
          {
            "id": "c2",
            "label": "Presentatorweergave getest en directiedossier geëxporteerd als PDF"
          }
        ],
        "config": {
          "deckTitle": "Directiedossier_Distributie_PDF_N4.pptx",
          "initialTab": "presenteren",
          "slides": [
            {
              "id": "s1",
              "title": "Directiedossier — Externe eindversie",
              "subtitle": "Vastgesteld beleidsplan 2026–2027 · Amstel Advies",
              "layout": "title",
              "section": "Start",
              "notes": "Open kort met de vastgestelde doelen; interne marges blijven buiten beeld.",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Status",
                  "content": "Gecontroleerd op AVG-metadata en gereed voor definitieve PDF-uitgave."
                }
              ]
            },
            {
              "id": "s2",
              "title": "Goedgekeurde projectplanning 2026",
              "layout": "content",
              "section": "Planning",
              "notes": "Licht de drie kwartaalmijlpalen toe en beantwoord vragen van externe partners.",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Mijlpalen",
                  "content": "Q3: Pilot afronden · Q4: Organisatiebrede uitrol en evaluatie."
                }
              ]
            },
            {
              "id": "s3",
              "title": "Contact en vaststelling",
              "layout": "content",
              "section": "Afsluiting",
              "notes": "Verwijs naar het officiële secretariaat voor de definitieve PDF-kopie.",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Distributie",
                  "content": "Directiesecretariaat Amstel Advies · Alleen verspreiden als beveiligde PDF."
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "masterConfig",
              "footerIncludes": "definitief"
            },
            "c2": {
              "type": "presenterOrExport",
              "presenterView": true,
              "exportedFormat": "pdf"
            }
          },
          "completionSummary": "Goed uitgevoerd (Beveiligde eindversie exporteren als PDF): zo staan logo, voettekst en dianummers automatisch identiek op elke dia zonder handmatig schuiven."
        }
      }
    ]
  },
  {
    "id": "n4-powerpoint-w5",
    "level": 4,
    "onderdeel": "powerpoint",
    "onderdeelLabel": "Microsoft PowerPoint",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef PowerPoint Niveau 4 (MO-310 Gevorderd): Interactief directiedossier",
    "subtitle": "Een volledig beveiligde, toegankelijke en niet-lineaire presentatie met maatwerk diamodel, Zoom-navigatie, animatiepad en audit opleveren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-310 1.1",
      "MO-310 1.5",
      "MO-310 3.2",
      "MO-310 5.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "2.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt zelfstandig een directie-Diamodel en Hand-outmodel met logo, voettekst, dianummers en consistente bestuurskoptekst.",
      "Bouwt een interactieve bestuursnavigatie met Overzichtszoom, vloeiende Morph-overgang op alle dia’s en getimed Bewegingspad.",
      "Rondt het directiedossier af met volledige alt-tekst, geslaagde WCAG-controle, Presentatorweergave en PDF-export (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef PowerPoint Niveau 4 (MO-310 Gevorderd): als regievoerder lever je een interactief, toegankelijk en beveiligd directiedossier op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de gevorderde MO-310-eisen van de Praktijkproef en bevestigt de slaagnorm van ≥ 80% voor het A4 PDF-oefencertificaat."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig door alle Praktijkproef-missies in de PowerPoint-simulator (maatwerk model, Zoom-navigatie, animatietijdlijn, Custom Show en audit)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop reflecteren studenten op hoe een professioneel vormgegeven en toegankelijk dossier de overtuigingskracht op directieniveau versterkt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-310 Gevorderd Praktijkproef",
        "tekst": "Combineer maatwerk Diamodel, Zoom-navigatie, Bewegingspad, alt-tekst, toegankelijkheidsaudit en PDF-export."
      },
      {
        "titel": "Diamodel, Zoom & Bewegingspad",
        "tekst": "Configureer thema, logo, voettekst en hand-out op Diamodel, activeer Overzichtszoom + Morph en koppel een Bewegingspad aan het hoofdobject."
      },
      {
        "titel": "WCAG-controle, Presentator & PDF",
        "tekst": "Vul volledige alt-tekst (≥12 tekens) op dia 2 in, rond Toegankelijkheid controleren af, test Presentatorweergave en exporteer als PDF."
      }
    ],
    "docenttips": "Laat studenten bij de eindaudit extra letten op interne sprekersnotities en alt-tekst op alle diagramobjecten voordat ze de export bevestigen.",
    "bpvReflectie": [
      "Hoe onderscheidt een interactief directiedossier op MBO Niveau 4 zich van een standaard lineaire presentatie?",
      "Welke rol speelt jouw eindcontrole op toegankelijkheid en privacy bij externe stakeholderpresentaties?"
    ],
    "missions": [
      {
        "id": "n4-powerpoint-w5-m1",
        "title": "Praktijkproef MO-310 Gevorderd (1): Maatwerk Diamodel & Hand-outmodel",
        "engine": "powerpoint",
        "briefing": "Bouw het directiedossier: activeer thema \"ROCvA Huisstijl\", Logo in Diamodel, voettekst \"Directiedossier\", dianummers en hand-out koptekst \"Bestuur\".",
        "hint": "Alle instellingen vind je op het tabblad Ontwerpen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Diamodel compleet met logo, voettekst en dianummers"
          },
          {
            "id": "c2",
            "label": "Hand-out koptekst \"Bestuur\" ingesteld"
          }
        ],
        "config": {
          "deckTitle": "Directiedossier_N4.pptx",
          "initialTab": "diamodel",
          "checks": {
            "c1": {
              "type": "masterConfig",
              "theme": "rocva",
              "logoAdded": true,
              "footerIncludes": "directiedossier",
              "showSlideNumbers": true
            },
            "c2": {
              "type": "masterConfig",
              "handoutHeaderIncludes": "bestuur"
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "Directiedossier Q3 — Strategische Digitalisering",
              "subtitle": "Bestuur & Management · Amstel Advies",
              "layout": "title",
              "section": "Bestuurssamenvatting",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Kernboodschap",
                  "content": "Organisatiebrede uitrol M365 Governance, AI-beleid en Servicedesk.",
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
              "title": "Investeringskader en ROI 2026–2027",
              "subtitle": "",
              "layout": "two-column",
              "section": "Financiën",
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Financieel overzicht",
                  "content": "Terugverdientijd 11 maanden door reductie licentie- en foutkosten.",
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
              "title": "Risicobeheersing en AVG-compliance",
              "subtitle": "",
              "layout": "content",
              "section": "Governance",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Compliance",
                  "content": "Kwartaalaudit op externe gasten, MFA-handhaving en dataminimalisatie.",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Bestuurskwaliteit! Maatwerk Diamodel en Hand-outmodel zorgen voor maximale herkenbaarheid en professionele vergaderstukken."
        }
      },
      {
        "id": "n4-powerpoint-w5-m2",
        "title": "Praktijkproef MO-310 Gevorderd (2): Zoom-navigatie & Bewegingspad",
        "engine": "powerpoint",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf bereid je een presentatie voor waarin “Praktijkproef MO-310 Gevorderd (2): Zoom-navigatie & Bewegingspad” helder en overtuigend moet overkomen op het publiek. Activeer via \"Zoom / Koppeling → Overzichtszoom / Dia-hyperlink\" op Invoegen de niet-lineaire navigatie, pas overgang \"Morph\" toe op alle dia’s en koppel \"Animatie toevoegen ▾ → Bewegingspad\" aan het hoofdobject.",
        "hint": "Invoegen → Zoom / Koppeling → Overzichtszoom / Dia-hyperlink; Overgangen → Morph → Overal toepassen; Animaties → Animatie toevoegen ▾ → Bewegingspad.",
        "checklist": [
          {
            "id": "c1",
            "label": "Overzichtszoom / Dia-hyperlink actief"
          },
          {
            "id": "c2",
            "label": "Overgang Morph toegepast op alle dia’s"
          },
          {
            "id": "c3",
            "label": "Animatie Bewegingspad toegepast"
          }
        ],
        "config": {
          "deckTitle": "Directiedossier_Zoom_N4.pptx",
          "initialTab": "invoegen",
          "checks": {
            "c1": {
              "type": "zoomOrHyperlink",
              "requireZoom": true
            },
            "c2": {
              "type": "transitionApplied",
              "allSlides": true,
              "transition": "morph"
            },
            "c3": {
              "type": "animationApplied",
              "animation": "motion-path"
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "Interactief Directiedossier — Hoofdmenu",
              "subtitle": "Spring direct naar Financiën, Risico’s of Uitrolplanning",
              "layout": "title",
              "section": "Navigatie",
              "transition": "none",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Hoofdknooppunt",
                  "content": "Kies een directie-onderdeel via Overzichtszoom tijdens de vergadering.",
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
              "title": "Procesroute van melding naar bestuursverslag",
              "subtitle": "",
              "layout": "content",
              "section": "Proces",
              "transition": "none",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o2",
                  "type": "text",
                  "label": "Processtappen",
                  "content": "1. Signaal → 2. Analyse → 3. Bestuursbesluit → 4. Borging",
                  "altText": "",
                  "aligned": false,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            },
            {
              "id": "s3",
              "title": "Mijlpalenkalender 2026",
              "subtitle": "",
              "layout": "content",
              "section": "Planning",
              "transition": "none",
              "hasZoom": false,
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Deadlines",
                  "content": "Q3: Governance live · Q4: Onafhankelijke externe audit.",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Interactief gepresenteerd! Met Overzichtszoom, Morph en bewegingspaden stuur je soepel door elk directiegesprek."
        }
      },
      {
        "id": "n4-powerpoint-w5-m3",
        "title": "Praktijkproef MO-310 Gevorderd (3): Alt-tekst, WCAG-audit & PDF",
        "engine": "powerpoint",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf bereid je een presentatie voor waarin “Praktijkproef MO-310 Gevorderd (3): Alt-tekst, WCAG-audit & PDF” helder en overtuigend moet overkomen op het publiek. Voorzie de afbeelding op dia 2 van volledige alt-tekst (≥12 tekens), rond \"Toegankelijkheid controleren\" foutloos af, test Presentatorweergave en exporteer als PDF.",
        "hint": "Vul eerst een volledige alt-tekst (≥12 tekens) op dia 2 in voordat je op Diavoorstelling de controle uitvoert.",
        "checklist": [
          {
            "id": "c3",
            "label": "Afbeelding op dia 2 voorzien van volledige alt-tekst (≥12 tekens)"
          },
          {
            "id": "c1",
            "label": "Toegankelijkheidscontrole en Presentatorweergave afgerond"
          },
          {
            "id": "c2",
            "label": "Directiedossier geëxporteerd als PDF"
          }
        ],
        "config": {
          "deckTitle": "Directiedossier_Eind_N4.pptx",
          "checks": {
            "c3": {
              "type": "objectAltText",
              "objectType": "image",
              "minLength": 12
            },
            "c1": {
              "type": "presenterOrExport",
              "accessibilityChecked": true,
              "presenterView": true
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "pdf"
            }
          },
          "slides": [
            {
              "id": "s1",
              "title": "Directiedossier — Eindcontrole & Distributie",
              "subtitle": "Amstel Advies · WCAG- en Presentatorcheck",
              "layout": "title",
              "section": "Start",
              "notes": "Open met de drie belangrijkste bestuursbesluiten voor Q3.",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Overzicht",
                  "content": "Controleer alt-tekst, leesvolgorde en presentatorweergave vóór PDF-distributie.",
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
              "title": "Visueel overzicht KPI-scores per vestiging",
              "subtitle": "",
              "layout": "content",
              "section": "KPI",
              "notes": "Licht vestiging Westpoort toe als best practice.",
              "objects": [
                {
                  "id": "o2",
                  "type": "image",
                  "label": "Vestigingsdashboard",
                  "content": "Overzichtsgrafiek met serviceniveau per regio (Westpoort 94%, Noord 89%)",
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
              "title": "Vaststelling en akkoord directie",
              "subtitle": "",
              "layout": "content",
              "section": "Besluit",
              "notes": "Vraag formeel akkoord op budget en auditplanning.",
              "objects": [
                {
                  "id": "o3",
                  "type": "text",
                  "label": "Besluitpunten",
                  "content": "Goedkeuring uitrolplan en mandatering informatiebeveiliging.",
                  "altText": "",
                  "aligned": true,
                  "grouped": false,
                  "animation": "none",
                  "zIndex": 1
                }
              ]
            }
          ],
          "completionSummary": "Volledig geaudit! Alt-tekst, WCAG-controle, Presentatorweergave en PDF-export borgen toegankelijkheid en foutloze distributie."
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
