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
      "Ontwerpt een aangepaste dia-indeling binnen het Diamodel met specifieke plekmarkeringen (Afbeelding, Grafiek, Tekst).",
      "Configureert het Hand-outmodel en Notitiemodel met consistente kop- en voetteksten voor professioneel naslagwerk.",
      "Bewaart en past een herbruikbare organisatietemplate toe zodat het hele team moeiteloos binnen de huisstijl blijft."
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
        "titel": "Maatwerk Diamodel & Hand-outmodel",
        "tekst": "Configureer op Ontwerpen zowel het diamodel als de hand-out koptekst voor consistente distributie."
      },
      {
        "titel": "Diamodel & Hand-outmodel",
        "tekst": "Open Beeld → Diamodel voor thema, logo, voettekst en dianummers, en stel direct de Hand-out koptekst in voor geprinte of PDF-vergaderstukken."
      },
      {
        "titel": "Eigen indelingen hergebruiken",
        "tekst": "Gebruik vaste tijdelijke aanduidingen op het diamodel zodat elke nieuwe dia (Ctrl+M) automatisch exact dezelfde marges en typografie volgt."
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
          }
        }
      },
      {
        "id": "n4-powerpoint-w1-m2",
        "title": "Opdracht 2: Maatwerkindelingen en secties klaarzetten voor adviseurs",
        "engine": "powerpoint",
        "briefing": "Voeg een derde dia toe, stel dia 2 in op \"Vergelijking\" en benoem een sectie \"Strategie\".",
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
          "deckTitle": "Indelingen_N4.pptx",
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
          }
        }
      },
      {
        "id": "n4-powerpoint-w1-m3",
        "title": "Opdracht 3: Hand-outmodel exporteren voor klantbespreking",
        "engine": "powerpoint",
        "briefing": "Exporteer het maatwerksjabloon via \"Diavoorstelling\" als \"Hand-out (3 dia’s/pagina)\" en test de Presentatorweergave.",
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
          "deckTitle": "Distributie_N4.pptx",
          "initialTab": "presenteren",
          "checks": {
            "c1": {
              "type": "presenterOrExport",
              "presenterView": true
            },
            "c2": {
              "type": "presenterOrExport",
              "exportedFormat": "handout"
            }
          }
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
      "Bouwt een interactief menudashboard met Overzichtszoom of Sectiezoom zodat sprekers flexibel per klantvraag kunnen navigeren.",
      "Koppelt interne hyperlinks en actieknoppen (zoals “Terug naar overzicht”) met duidelijke beschrijvende labels.",
      "Test alle navigatiepaden volledig zodat er geen dode links of vastlopende secties in de presentatie voorkomen."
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
        "titel": "Overzichtszoom & Hyperlinks",
        "tekst": "Met Overzichtszoom (Invoegen) spring je niet-lineair naar precies de sectie die de klant wil zien."
      },
      {
        "titel": "Overzichtszoom & hyperlinks",
        "tekst": "Voeg via Invoegen → Zoom (Overzichtszoom) of Hyperlink (Ctrl+K) interactieve sprongen toe zodat je in een directiegesprek flexibel van volgorde kunt wisselen."
      },
      {
        "titel": "Structuur via secties",
        "tekst": "Verdeel je dossier eerst in duidelijke secties op tabblad Start; Overzichtszoom bouwt dan automatisch een overzichtelijke navigatiedia."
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
        "briefing": "Rust de klantpresentatie uit met niet-lineaire navigatie: maak een sectie \"Klantcases\" aan en activeer op \"Invoegen\" de \"Overzichtszoom / Hyperlink\".",
        "hint": "Start → sectie \"Klantcases\"; Invoegen → Overzichtszoom / Hyperlink.",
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
          "deckTitle": "ZoomNavigatie_N4.pptx",
          "initialTab": "invoegen",
          "checks": {
            "c1": {
              "type": "sectionExists",
              "name": "klantcases"
            },
            "c2": {
              "type": "zoomOrHyperlink",
              "requireZoom": true
            }
          }
        }
      },
      {
        "id": "n4-powerpoint-w2-m2",
        "title": "Opdracht 2: Verdiepingsdia verbergen maar via Zoom bereikbaar houden",
        "engine": "powerpoint",
        "briefing": "Voeg een derde dia toe voor technische details, verberg die derde dia via \"Dia verbergen\" en schakel Overzichtszoom in zodat de adviseur er alleen op verzoek naartoe springt.",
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
          "deckTitle": "NietLineair_N4.pptx",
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
          }
        }
      },
      {
        "id": "n4-powerpoint-w2-m3",
        "title": "Opdracht 3: Interactieve navigatie versterken met Morph-overgang",
        "engine": "powerpoint",
        "briefing": "Stel de vloeiende overgang \"Morph\" in op alle dia’s en plaats sprekersnotities (≥20 tekens) waarin je aangeeft welke Zoom-route je bij vragen kiest.",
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
          "deckTitle": "ZoomMorph_N4.pptx",
          "initialTab": "animaties",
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
          }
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
      "Past nauwkeurige bewegingspaden en overlappende timing (Met vorige / Na vorige + vertraging) toe in het Animatiedeelvenster.",
      "Configureert ingesloten audio- of videofragmenten met bijgesneden start-/eindtijd, volume en afspeeltrigger.",
      "Lost haperende animatieketens en conflicterende triggers systematisch op via de animatietijdlijn."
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
        "briefing": "Voeg op Invoegen een SmartArt-procesblok toe en koppel daar op tabblad \"Animaties\" het \"Animatie: Bewegingspad\" aan.",
        "hint": "Voeg via Invoegen → Illustraties & Media ▾ + SmartArt toe en klik op tabblad Animaties op \"Animatie: Bewegingspad\".",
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
          "deckTitle": "ProcesAnimatie_N4.pptx",
          "initialTab": "animaties",
          "checks": {
            "c1": {
              "type": "objectTypeExists",
              "objectType": "smartart"
            },
            "c2": {
              "type": "animationApplied",
              "animation": "motion-path"
            }
          }
        }
      },
      {
        "id": "n4-powerpoint-w3-m2",
        "title": "Opdracht 2: Samengesteld object uitlijnen, groeperen en animeren",
        "engine": "powerpoint",
        "briefing": "Voeg een Grafiek toe naast het bestaande blok op dia 1, lijn beide uit, groepeer ze en pas een animatie toe.",
        "hint": "Invoegen → Illustraties & Media ▾ → + Grafiek → Netjes uitlijnen → Objecten groeperen; daarna Animaties.",
        "checklist": [
          {
            "id": "c1",
            "label": "Grafiek en tekst uitgelijnd en gegroepeerd"
          },
          {
            "id": "c2",
            "label": "Animatie toegepast op het blok"
          }
        ],
        "config": {
          "deckTitle": "Samengesteld_N4.pptx",
          "initialTab": "invoegen",
          "checks": {
            "c1": {
              "type": "objectsGrouped",
              "minCount": 2
            },
            "c2": {
              "type": "animationApplied"
            }
          }
        }
      },
      {
        "id": "n4-powerpoint-w3-m3",
        "title": "Opdracht 3: Animatievolgorde controleren in Presentatorweergave",
        "engine": "powerpoint",
        "briefing": "Sla regie-aanwijzingen (≥20 tekens) op in de sprekersnotities en test de timing via \"Presentatorweergave\".",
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
          "deckTitle": "TimingCheck_N4.pptx",
          "initialTab": "presenteren",
          "checks": {
            "c1": {
              "type": "slideNotesMinLength",
              "minLength": 20
            },
            "c2": {
              "type": "presenterOrExport",
              "presenterView": true
            }
          }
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
      "Configureert een aangepaste diavoorstelling (Custom Show) voor verschillende doelgroepen vanuit één brondossier.",
      "Voert een volledige toegankelijkheids- en AVG-inspectie uit (leesvolgorde, alt-tekst, contrast, verborgen notities en metadata).",
      "Markeert een presentatie als definitief of exporteert een beveiligde distributieversie (PDF/hand-out) zonder interne sprekersnotities."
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
        "briefing": "Schakel het thema \"Hoog Contrast (WCAG)\" in, vul een alt-tekst (≥12 tekens) in bij de afbeelding op dia 2 en rond de \"Toegankelijkheid controleren\" foutloos af.",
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
          "deckTitle": "WCAG_Audit_N4.pptx",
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
          }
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
          "deckTitle": "ExterneVersie_N4.pptx",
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
          }
        }
      },
      {
        "id": "n4-powerpoint-w4-m3",
        "title": "Opdracht 3: Beveiligde eindversie exporteren als PDF",
        "engine": "powerpoint",
        "briefing": "Test de Presentatorweergave, zet een voettekst met \"Definitief\" in het Diamodel en exporteer het directiedossier als PDF.",
        "hint": "Ontwerpen → voettekst \"Definitief\"; Diavoorstelling → Presentatorweergave + PDF.",
        "checklist": [
          {
            "id": "c1",
            "label": "Voettekst \"Definitief\" en Presentatorweergave gecontroleerd"
          },
          {
            "id": "c2",
            "label": "Geëxporteerd als PDF"
          }
        ],
        "config": {
          "deckTitle": "Distributie_PDF_N4.pptx",
          "initialTab": "presenteren",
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
          }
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
      "Ontwerpt een interactief directiedossier met maatwerk diamodel-indeling, Zoom-menunavigatie en getimede procesanimatie.",
      "Maakt een aangepaste klantvoorstelling en levert een AVG- en toegankelijkheidsschoon eindbestand op zonder metadata-lekken.",
      "Behaalt minimaal 80% op de Praktijkproef PowerPoint Niveau 4 (MO-310 Gevorderd) en levert het A4 PDF-certificaat in via Canvas LMS."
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
        "beschrijving": "De docent herhaalt de gevorderde MO-310-eisen van de Praktijkproef en bevestigt de slaagnorm van ≥ 80% voor het officiële PDF-certificaat."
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
        "briefing": "Activeer Overzichtszoom / Hyperlink op Invoegen, pas overgang \"Morph\" toe op alle dia’s en koppel \"Animatie: Bewegingspad\" aan het hoofdobject.",
        "hint": "Invoegen → Overzichtszoom; Overgangen → Morph → Overal toepassen; Animaties → Bewegingspad.",
        "checklist": [
          {
            "id": "c1",
            "label": "Overzichtszoom / Hyperlink actief"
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
        "briefing": "Voorzie de afbeelding op dia 2 van volledige alt-tekst (≥12 tekens), rond \"Toegankelijkheid controleren\" foutloos af, test Presentatorweergave en exporteer als PDF.",
        "hint": "Vul eerst de alt-tekst op dia 2 in voordat je op Diavoorstelling de controle uitvoert.",
        "checklist": [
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
