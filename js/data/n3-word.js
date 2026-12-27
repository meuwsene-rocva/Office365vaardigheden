(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-word-w1",
    "level": 3,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 1,
    "isExam": false,
    "title": "Stijlsets, opmaak kopiëren en zoeken en vervangen in Word",
    "subtitle": "Een bestaand beleidsdocument van Wijkteam Gezond West snel uniformeren met Kopstijlen, Opmaak kopiëren en Zoeken/Vervangen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 1.2",
      "MO-110 2.1",
      "MO-110 2.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "3.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Uniformeert een lang document razendsnel met ingebouwde stijlsets en aangepaste Kop- en Standaardstijlen.",
      "Gebruikt Opmaak kopiëren (Format Painter) om consistente alinea- en tekenopmaak foutloos over te zetten.",
      "Corrigeert herhaalde naam- en opmaakfouten in één keer via geavanceerd Zoeken en vervangen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Wijkteam Gezond West heeft een twintig pagina’s tellend beleidsstuk samengevoegd uit bijdragen van vier collega’s met vier verschillende opmaakstijlen en een oude organisatienaam."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert MO-110 stijlsets, het aanpassen van een stijl zodat het hele document meebeweegt, Opmaak kopiëren en gericht Zoeken en vervangen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken in de Word-simulator het beleidsstuk om naar één strakke stijlset, kopiëren accentopmaak en vervangen oude termen en dubbele spaties automatisch."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoeveel uur handwerk je op een vakopleiding of kantoorstage bespaart door met stijlen in plaats van losse handopmaak te werken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken alle stijl- en vervangingsopdrachten op de live checklist en slaan Week 1 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-110 Stijlsets",
        "tekst": "Via Ontwerpen → Stijlset geef je een heel rapport in één klik een zakelijke huisstijl."
      },
      {
        "titel": "Opmaak kopiëren",
        "tekst": "Selecteer het voorbeeldblok, klik op \"Opmaak kopiëren\" en klik daarna op de doelalinea."
      },
      {
        "titel": "Batchgewijs Zoeken en vervangen (Ctrl+H)",
        "tekst": "Open op Start het paneel Zoeken (Ctrl+H) en gebruik \"Alles vervangen\" om oude afdelingsnamen foutloos door het hele document bij te werken."
      }
    ],
    "docenttips": "Laat het “aha-moment” van stijlen zien: wijzig één Kop 1-kleur en laat de klas zien dat alle hoofdstukken in één seconde mee veranderen.",
    "bpvReflectie": [
      "Hoe bespaart werken met stijlsets en Opmaak kopiëren tijd bij beleidsdocumenten van Wijkteam Gezond West?",
      "Waarom is het riskant om documentopmaak handmatig per alinea aan te passen in plaats van stijlen te gebruiken?"
    ],
    "missions": [
      {
        "id": "n3-word-w1-m1",
        "title": "Opdracht 1: Stijlset Zakelijk toepassen en koppen uniformeren (MO-110)",
        "engine": "word",
        "briefing": "Uniformeer het beleidsdocument van Wijkteam Gezond West: kies op tabblad Ontwerpen de stijlset \"Zakelijk\" en pas op alinea 1 en 2 de stijl \"Kop 1\" toe.",
        "hint": "Ontwerpen → Stijlset: Zakelijk; daarna op Start alinea 1 en 2 op Kop 1 zetten.",
        "checklist": [
          {
            "id": "c1",
            "label": "Stijlset Zakelijk geactiveerd"
          },
          {
            "id": "c2",
            "label": "Minimaal 2 alinea’s opgemaakt met stijl Kop 1"
          }
        ],
        "config": {
          "docTitle": "Beleid_GezondWest.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "1. Doelstelling Wijkteam Gezond West",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "2. Samenwerking met huisartsen en scholen",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Het team stemt wekelijks af over lopende ondersteuningsvragen.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "styleSet": "zakelijk"
            },
            "c2": {
              "type": "minHeadings",
              "count": 2,
              "style": "heading1"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Wijkteam Gezond West (Stijlset Zakelijk toepassen en koppen uniformeren): zo sluit de pagina-indeling netjes aan op print- en rapportage-eisen zonder afgeknipte tekst of tabellen."
        }
      },
      {
        "id": "n3-word-w1-m2",
        "title": "Opdracht 2: Opmaak kopiëren gebruiken op subkoppen",
        "engine": "word",
        "briefing": "Alinea 1 heeft al de gewenste opmaak (Kop 2 + cursief). Gebruik \"Opmaak kopiëren\" om exact diezelfde opmaak over te nemen op alinea 3.",
        "hint": "Selecteer alinea 1, klik op \"Opmaak kopiëren\" en klik vervolgens op alinea 3.",
        "checklist": [
          {
            "id": "c1",
            "label": "Opmaak kopiëren actief gebruikt"
          },
          {
            "id": "c2",
            "label": "Alinea 3 heeft nu stijl Kop 2 overgenomen"
          }
        ],
        "config": {
          "docTitle": "Werkafspraken_GezondWest.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "2.1 Intake en doorverwijzing",
              "style": "heading2",
              "italic": true
            },
            {
              "id": "b2",
              "text": "Elke aanmelding wordt binnen twee werkdagen opgepakt.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "2.2 Evaluatie met cliënt",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "formatPainterUsed"
            },
            "c2": {
              "type": "blockStyle",
              "blockId": "b3",
              "style": "heading2"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Wijkteam Gezond West (Opmaak kopiëren gebruiken op subkoppen): zo kopieer je opmaak consistent over alinea’s zonder handmatige stijlverschillen."
        }
      },
      {
        "id": "n3-word-w1-m3",
        "title": "Opdracht 3: Afdelingsnaam batchgewijs bijwerken via Zoeken en vervangen",
        "engine": "word",
        "briefing": "De oude teamnaam \"Team West-Oud\" komt op meerdere plekken voor. Vervang via Zoeken en vervangen elke vermelding in één keer door \"Wijkteam Gezond West\".",
        "hint": "Vul op Start bij Zoeken \"Team West-Oud\" in, bij Vervangen \"Wijkteam Gezond West\" en klik op Alles vervangen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Oude term \"Team West-Oud\" volledig vervangen"
          },
          {
            "id": "c2",
            "label": "Minimaal 2 vervangingen uitgevoerd via Zoeken en vervangen"
          }
        ],
        "config": {
          "docTitle": "Jaarplan_GezondWest.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Team West-Oud ondersteunt bewoners in drie buurten met wijkverpleging en dagbesteding.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Voor spoedvragen en huisbezoeken is Team West-Oud dagelijks bereikbaar via het centrale meldpunt.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "In het nieuwe jaarplan bundelen we afspraken met huisartsen, mantelzorgers en de gemeente Amsterdam.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Controleer na het vervangen of alle interne en externe namen uniform zijn bijgewerkt voordat je het document deelt.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockTextExcludes",
              "text": "Team West-Oud"
            },
            "c2": {
              "type": "findReplace",
              "minReplacements": 2,
              "docTextIncludes": "Wijkteam Gezond West"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Wijkteam Gezond West (Afdelingsnaam batchgewijs bijwerken via Zoeken en vervangen): daarmee zijn verouderde of onjuiste gegevens volledig uit het document verwijderd."
        }
      }
    ]
  },
  {
    "id": "n3-word-w2",
    "level": 3,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 2,
    "isExam": false,
    "title": "Sectie-einden, kolommen en wisselende kop- en voetteksten",
    "subtitle": "Een vakbladartikel en stageportfolio indelen met voorblad zonder paginanummer, tweecolomssectie en liggende bijlage",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 1.2",
      "MO-110 2.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Past sectie-einden (Volgende pagina) en een tweecolomsindeling toe om een vakbladartikel professioneel op te bouwen.",
      "Configureert een liggende bijlagesectie met smalle marges binnen hetzelfde Word-document via een eigen sectie-einde.",
      "Richt consistente kop- en voetteksten met dynamische paginanummering in voor een verzorgd advies- of portfoliodocument."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Studenten bekijken een stageportfolio waar het voorblad “Pagina 1” toont en een brede planningstabel van de pagina valt, en ontdekken waarom een simpel pagina-einde dit niet oplost."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt het verschil uit tussen een pagina-einde en een sectie-einde (MO-110 2.3) en laat het ontkoppelen van kop- en voetteksten stap voor stap zien."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Word-simulator bouwen studenten secties in het vakblad- en portfoliodocument: voorblad zonder nummer, doorlopende tweecolomssectie en een liggende bijlagepagina."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken bij welke beroepsproducten op Niveau 3 (zoals offertes, jaarverslagen en keuzedeelrapporten) secties onmisbaar zijn."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren sectie-einden, kolommen en paginanummering via de simulator en bewaren Week 2."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Sectie-einden & 2 kolommen (MO-110)",
        "tekst": "Voeg op tabblad Indeling eerst een Sectie-einde (Volgende pagina) in en kies daarna 2 Kolommen voor een vakbladartikel."
      },
      {
        "titel": "Liggende bijlage & smalle marges",
        "tekst": "Geef een brede bijlagesectie extra ruimte via Indeling → Liggend en \"Marges → Smal\" zonder de rest van het rapport te wijzigen."
      },
      {
        "titel": "Kop-, voettekst & paginanummers",
        "tekst": "Leg op tabblad Invoegen een consistente koptekst, voettekst en automatische paginanummering vast voor professionele dossiers."
      }
    ],
    "docenttips": "Leer studenten om bij sectiewerk altijd de knop “Alles weergeven (¶)” aan te zetten; onzichtbare sectie-einden zijn anders lastig te debuggen.",
    "bpvReflectie": [
      "Wanneer gebruik je in een beroepsrapport een sectie-einde in plaats van een gewoon pagina-einde?",
      "In welke situaties op je stage is een tweekolomsopmaak handiger dan één brede kolom?"
    ],
    "missions": [
      {
        "id": "n3-word-w2-m1",
        "title": "Opdracht 1: Vakbladartikel indelen in 2 kolommen met sectie-einde",
        "engine": "word",
        "briefing": "Richt het vakbladartikel in via tabblad Indeling: voeg een \"Sectie-einde (Volgende pagina)\" toe en zet het artikel op \"2 Kolommen\".",
        "hint": "Open tabblad Indeling en klik op \"Sectie-einde (Volgende pagina)\" en \"2 Kolommen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie-einde (Volgende pagina) ingevoegd"
          },
          {
            "id": "c2",
            "label": "Document in 2 kolommen ingedeeld"
          }
        ],
        "config": {
          "docTitle": "Vakblad_MBO_Westpoort.docx",
          "initialTab": "indeling",
          "blocks": [
            {
              "id": "b1",
              "text": "Innovatie op de werkvloer in Amsterdam Westpoort",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Studenten en bedrijven werken samen aan slimmere digitale werkprocessen in logistiek, handel en techniek.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Tijdens het praktijkproject testen mbo-studenten een digitale checklist waarmee orderverwerking en kwaliteitscontrole sneller verlopen.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Praktijkbegeleiders zien direct resultaat: minder losse papieren formulieren en een heldere overdracht tussen ochtend- en avonddienst.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "hasSectionBreak": true
            },
            "c2": {
              "type": "layout",
              "columns": 2
            }
          },
          "completionSummary": "Goed uitgevoerd (Vakbladartikel indelen in 2 kolommen met sectie-einde): zo sluit de pagina-indeling netjes aan op print- en rapportage-eisen zonder afgeknipte tekst of tabellen."
        }
      },
      {
        "id": "n3-word-w2-m2",
        "title": "Opdracht 2: Liggende bijlagesectie met smalle marges configureren",
        "engine": "word",
        "briefing": "De planningsbijlage van je stageportfolio heeft extra breedte nodig. Stel via Indeling zowel \"Liggend\", \"Marges → Smal\" als een \"Sectie-einde\" in.",
        "hint": "Alle drie de instellingen vind je op het lint-tabblad Indeling.",
        "checklist": [
          {
            "id": "c1",
            "label": "Afdrukstand op Liggend en marges op Smal"
          },
          {
            "id": "c2",
            "label": "Sectie-einde aangebracht voor de bijlage"
          }
        ],
        "config": {
          "docTitle": "Bijlage_Portfolio_N3.docx",
          "initialTab": "indeling",
          "blocks": [
            {
              "id": "b1",
              "text": "Bijlage A — Kwartaalplanning projectteam",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Deze bijlage hoort bij het stageportfolio voor MBO College Westpoort en toont de mijlpalen per sprintweek.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Door alleen deze bijlagesectie liggend en met smalle marges in te stellen blijft de rest van het rapport staand opgemaakt.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "orientation": "landscape",
              "margins": "narrow"
            },
            "c2": {
              "type": "layout",
              "hasSectionBreak": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Liggende bijlagesectie met smalle marges configureren): zo sluit de pagina-indeling netjes aan op print- en rapportage-eisen zonder afgeknipte tekst of tabellen."
        }
      },
      {
        "id": "n3-word-w2-m3",
        "title": "Opdracht 3: Dynamische kop- en voettekst met paginanummers toevoegen",
        "engine": "word",
        "briefing": "Voor de definitieve afronding op je stageplek ligt een conceptdocument klaar dat voor “Dynamische kop- en voettekst met paginanummers toevoegen” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Zet via Invoegen \"Portfolio 2026\" in de koptekst, \"MBO College Westpoort\" in de voettekst en activeer paginanummering.",
        "hint": "Tabblad Invoegen → Koptekst opslaan, Voettekst opslaan en Paginanummer aanzetten.",
        "checklist": [
          {
            "id": "c1",
            "label": "Koptekst met \"Portfolio\" opgeslagen"
          },
          {
            "id": "c2",
            "label": "Voettekst met \"Westpoort\" en paginanummering actief"
          }
        ],
        "config": {
          "docTitle": "Portfolio_N3_Compleet.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Hoofdstuk 1: Beroepsontwikkeling",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "In dit hoofdstuk beschrijf ik mijn werkzaamheden bij het projectteam, de gehanteerde kwaliteitseisen en de samenwerking met opdrachtgevers.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Een consistente koptekst, voettekst en paginanummering maken het portfolio direct herkenbaar bij beoordeling door de examencommissie.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "headerFooter",
              "headerIncludes": "portfolio"
            },
            "c2": {
              "type": "headerFooter",
              "footerIncludes": "westpoort",
              "pageNumbers": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Dynamische kop- en voettekst met paginanummers toevoegen): daarmee blijven paginanummers en documentgegevens ook bij losse geprinte pagina’s altijd herkenbaar."
        }
      }
    ]
  },
  {
    "id": "n3-word-w3",
    "level": 3,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 3,
    "isExam": false,
    "title": "Automatische inhoudsopgave, voetnoten en toegankelijke tabellen",
    "subtitle": "Een beroepsrapport voorzien van herhalende tabelkop, gesorteerde tabeldata, voetnoten en automatische inhoudsopgave",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 3.2",
      "MO-110 4.1",
      "MO-110 4.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "1.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Genereert en werkt een automatische inhoudsopgave bij op basis van correcte Kop 1- en Kop 2-stijlen.",
      "Voegt professionele voetnoten en APA-bronvermeldingen in voor transparante begrips- en cijferverantwoording.",
      "Breidt een toegankelijke datatabel uit met een duidelijke totaalrij en past Stijlset Modern consequent toe."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een met de hand getypte inhoudsopgave vol puntjes waarvan alle paginanummers na één aanpassing niet meer kloppen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont hoe echte Kopstijlen direct een automatische inhoudsopgave voeden, hoe je voetnoten invoegt en hoe “Veldnamenrij herhalen” lange tabellen leesbaar houdt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten vullen in de Word-simulator een beroepsrapport aan met een automatische inhoudsopgave, twee voetnoten en een gesorteerde tabel met herhalende koprij."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je na laatste wijzigingen nooit vergeet op “Inhoudsopgave bijwerken” te klikken vóór je een rapport naar een opdrachtgever stuurt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken inhoudsopgave, voetnoten en tabelinstellingen en leggen Week 3 vast."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Automatische inhoudsopgave",
        "tekst": "Pas eerst Kop 1 / Kop 2 toe en kies daarna Verwijzingen → Automatische inhoudsopgave."
      },
      {
        "titel": "Voetnoten & APA-bron",
        "tekst": "Plaats verduidelijkingen of cijferbronnen via Verwijzingen → Voetnoot invoegen en Citaat (APA)."
      },
      {
        "titel": "Datatabel & stijlset Modern",
        "tekst": "Breid een KPI-tabel uit via Invoegen → Tabel ▾ → + Rij toevoegen en geef het rapport bij Ontwerpen de stijlset Modern."
      }
    ],
    "docenttips": "Als een kop ontbreekt in de automatische inhoudsopgave, laat de student dan eerst controleren of die tekst echt de stijl Kop 1/Kop 2 heeft in plaats van los vetgedrukt.",
    "bpvReflectie": [
      "Waarom moet je een inhoudsopgave in een lang beroepsrapport nooit handmatig intypen?",
      "Hoe gebruik je voetnoten om vakjargon voor een lezer begrijpelijk toe te lichten?"
    ],
    "missions": [
      {
        "id": "n3-word-w3-m1",
        "title": "Opdracht 1: Kopstijlen instellen en automatische inhoudsopgave genereren",
        "engine": "word",
        "briefing": "Bereid het beroepsrapport voor op een automatische inhoudsopgave: zet alinea 1 en 2 eerst op \"Kop 1\" en voeg daarna via \"Verwijzingen\" een \"Automatische inhoudsopgave\" in.",
        "hint": "Zonder Kop 1 / Kop 2 geeft Word een melding. Pas eerst de koppen toe op Start en klik daarna bij Verwijzingen op Automatische inhoudsopgave.",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 hoofdstukkoppen als Kop 1 ingesteld"
          },
          {
            "id": "c2",
            "label": "Automatische inhoudsopgave gegenereerd"
          }
        ],
        "config": {
          "docTitle": "Beroepsrapport_N3.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "1. Marktanalyse regio Amsterdam",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "2. Advies en implementatieplan",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Op basis van klantgesprekken zijn drie verbeterpunten opgesteld.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "minHeadings",
              "count": 2,
              "style": "heading1"
            },
            "c2": {
              "type": "references",
              "hasToc": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Kopstijlen instellen en automatische inhoudsopgave genereren): daarmee krijgt het rapport een heldere koppenstructuur voor snelle navigatie en automatische inhoudsopgave."
        }
      },
      {
        "id": "n3-word-w3-m2",
        "title": "Opdracht 2: Voetnoten en bronvermelding toevoegen bij cijfers",
        "engine": "word",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek ligt een conceptdocument klaar dat voor “Voetnoten en bronvermelding toevoegen bij cijfers” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voeg op tabblad \"Verwijzingen\" een verklarende voetnoot toe bij de cijfers en voeg één APA-bronvermelding (bijv. \"CBS, 2026\") toe.",
        "hint": "Open Verwijzingen, typ een voetnoot en klik op \"Voetnoot invoegen\"; typ daarna een bron en klik op \"Citaat (APA)\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 1 voetnoot ingevoegd"
          },
          {
            "id": "c2",
            "label": "Minimaal 1 APA-bronvermelding toegevoegd"
          }
        ],
        "config": {
          "docTitle": "Onderzoek_Cijfers_N3.docx",
          "initialTab": "verwijzingen",
          "blocks": [
            {
              "id": "b1",
              "text": "2.1 Kerncijfers klanttevredenheid",
              "style": "heading2"
            },
            {
              "id": "b2",
              "text": "De klanttevredenheid steeg in 2026 met 12 procentpunten ten opzichte van het voorgaande meetjaar.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "In totaal namen 420 zakelijke opdrachtgevers deel aan het kwartaalonderzoek via Microsoft Forms, met een responspercentage van 68%.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "De grootste verbetering zit in de verkorte reactietijd op servicemeldingen; onderbouw dit kengetal met een voetnoot en een APA-bron.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "references",
              "minFootnotes": 1
            },
            "c2": {
              "type": "references",
              "minCitations": 1
            }
          },
          "completionSummary": "Goed uitgevoerd (Voetnoten en bronvermelding toevoegen bij cijfers): daarmee werken inhoudsopgave, voetnoten en bronvermelding automatisch mee bij elke documentwijziging."
        }
      },
      {
        "id": "n3-word-w3-m3",
        "title": "Opdracht 3: Toegankelijke datatabel uitbreiden met samenvatting",
        "engine": "word",
        "briefing": "Voor de definitieve afronding op je stageplek ligt een conceptdocument klaar dat voor “Toegankelijke datatabel uitbreiden met samenvatting” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voeg via Invoegen een nieuwe rij toe aan de KPI-tabel, vul daarin het trefwoord \"Totaal\" in en sla het rapport op in de stijlset \"Modern\".",
        "hint": "Klik bij Invoegen op \"Tabel ▾ → + Rij toevoegen\", typ \"Totaal\" in een cel en kies bij Ontwerpen de stijlset \"Modern\".",
        "checklist": [
          {
            "id": "c1",
            "label": "KPI-tabel uitgebreid met rij met \"Totaal\""
          },
          {
            "id": "c2",
            "label": "Stijlset Modern toegepast"
          }
        ],
        "config": {
          "docTitle": "KPI_Rapport_N3.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Overzicht kwartaalresultaten",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Onderstaande KPI-tabel vat de afhandeltijd, klanttevredenheid en omzet per kwartaal samen voor het managementoverleg.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Breid de tabel uit met een duidelijke totaalrij zodat de jaarcijfers in één oogopslag vergelijkbaar zijn.",
              "style": "normal"
            }
          ],
          "tables": [
            {
              "id": "t1",
              "headers": [
                "Kwartaal",
                "Tevredenheid",
                "Respons"
              ],
              "rows": [
                [
                  "Q1",
                  "8,1",
                  "140"
                ],
                [
                  "Q2",
                  "8,4",
                  "165"
                ]
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "tableExists",
              "minRows": 3,
              "minCols": 3,
              "cellIncludes": "totaal"
            },
            "c2": {
              "type": "layout",
              "styleSet": "modern"
            }
          },
          "completionSummary": "Goed uitgevoerd (Toegankelijke datatabel uitbreiden met samenvatting): daarmee blijven cijfers en werkafspraken strak uitgelijnd in een professionele tabel."
        }
      }
    ]
  },
  {
    "id": "n3-word-w4",
    "level": 3,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 4,
    "isExam": false,
    "title": "Opmerkingen, wijzigingen bijhouden en documentinspectie (AVG & alt-tekst)",
    "subtitle": "Een offerte met collega’s reviseren via Track Changes, opmerkingen afhandelen, alt-tekst toevoegen en verborgen metadata wissen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 1.4",
      "MO-110 5.4",
      "MO-110 6.1",
      "MO-110 6.2"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "4.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Schakelt Wijzigingen bijhouden (Track Changes) in en accepteert of weigert revisies van collega’s weloverwogen.",
      "Beantwoordt en lost opmerkingen op zonder interne discussienotities in een klantofferte achter te laten.",
      "Voegt beschrijvende alt-tekst toe aan afbeeldingen en verwijdert verborgen persoonsgegevens via de Documentcontrole."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een bedrijf verstuurt per ongeluk een Word-offerte naar een klant waarin een verborgen opmerking “We kunnen desnoods 15% zakken” nog zichtbaar is; we analyseren dit beroepsrisico."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het tabblad Controleren (Track Changes, Accepteren/Weigeren, Opmerkingen), toegankelijke alt-tekst en de Documentcontrole voor AVG-metadata."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Word-simulator verwerken studenten een gereviseerde offerte: gewenste aanpassingen accepteren, foutieve weigeren, opmerkingen oplossen, alt-tekst schrijven en metadata wissen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken waarom toegankelijkheid (alt-tekst voor schermlezers) en schone metadata vaste onderdelen zijn van vakbekwaam documentbeheer."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat de Documentcontrole nul waarschuwingen geeft en ronden Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Track Changes (MO-110)",
        "tekst": "Schakel op Controleren \"Wijzigingen bijhouden\" in en handel revisies van collega’s zorgvuldig af met Accepteren of Weigeren."
      },
      {
        "titel": "Opmerkingen plaatsen & oplossen",
        "tekst": "Gebruik Controleren → Nieuwe opmerking voor vragen aan collega’s en markeer afgehandelde opmerkingen direct met \"Oplossen\"."
      },
      {
        "titel": "Documentcontrole & alt-tekst (AVG)",
        "tekst": "Voorzie afbeeldingen van alt-tekst en verwijder verborgen persoonsgegevens en metadata in de Documentcontrole vóór je als PDF exporteert."
      }
    ],
    "docenttips": "Laat studenten ervaren dat een goede alt-tekst kort de functie van het beeld beschrijft (“Grafiek kwartaalomzet Q1–Q4”) in plaats van “afbeelding1.jpg”.",
    "bpvReflectie": [
      "Waarom kan het versturen van een Word-offerte mét verborgen opmerkingen of auteursmetadata gevaarlijk zijn?",
      "Hoe voorkom je misverstanden wanneer drie collega’s tegelijk aan dezelfde offerte reviseren?"
    ],
    "missions": [
      {
        "id": "n3-word-w4-m1",
        "title": "Opdracht 1: Track Changes inschakelen en collega-revisies afhandelen",
        "engine": "word",
        "briefing": "Schakel op tabblad Controleren \"Wijzigingen bijhouden\" in en handel daarna beide openstaande revisies af: accepteer de prijsactualisatie (1e revisie) en weiger de onjuiste kortingsbelofte (2e revisie).",
        "hint": "Klik bij Controleren op \"Wijzigingen bijhouden\" en gebruik onderaan Accepteren (1e revisie) en Weigeren (2e revisie).",
        "checklist": [
          {
            "id": "c1",
            "label": "Wijzigingen bijhouden (Track Changes) ingeschakeld"
          },
          {
            "id": "c2",
            "label": "Revisie 1 geaccepteerd en revisie 2 geweigerd"
          }
        ],
        "config": {
          "docTitle": "Offerte_Revisie_N3.docx",
          "initialTab": "controleren",
          "blocks": [
            {
              "id": "b1",
              "text": "Offerte onderhoudscontract 2026",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Betreft: Jaarlijks preventief onderhoud klimaatinstallaties — Klant: Bedrijvencentrum Havenkwartier.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "De commerciële binnendienst heeft twee tekstvoorstellen gedaan met Wijzigingen bijhouden; controleer welke aanpassing inhoudelijk akkoord is.",
              "style": "normal"
            }
          ],
          "revisions": [
            {
              "id": "rev1",
              "text": "Tarief bijgewerkt naar € 68,50 excl. btw (indexatie 2026)",
              "status": "pending"
            },
            {
              "id": "rev2",
              "text": "Gratis onbeperkte spoedservice zonder meerprijs",
              "status": "pending"
            }
          ],
          "checks": {
            "c1": {
              "type": "review",
              "trackChangesEnabled": true
            },
            "c2": {
              "type": "review",
              "allRevisionsHandled": true,
              "revisionStatuses": {
                "rev1": "accepted",
                "rev2": "rejected"
              }
            }
          },
          "completionSummary": "Goed uitgevoerd (Track Changes inschakelen en collega-revisies afhandelen): daarmee blijven revisies en feedback aantoonbaar vastgelegd zonder dat definitieve tekst ongezien verandert."
        }
      },
      {
        "id": "n3-word-w4-m2",
        "title": "Opdracht 2: Feedbackopmerking plaatsen en bestaande opmerking oplossen",
        "engine": "word",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek ligt een conceptdocument klaar dat voor “Feedbackopmerking plaatsen en bestaande opmerking oplossen” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Los de bestaande opmerking van je collega op en voeg een nieuwe opmerking toe bij alinea 1 via tabblad Controleren.",
        "hint": "Klik op \"Oplossen\" bij de bestaande opmerking, typ daarna een nieuwe opmerking op Controleren en klik op \"Nieuwe opmerking\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 opmerkingen aanwezig (bestaande + jouw nieuwe opmerking)"
          },
          {
            "id": "c2",
            "label": "Bestaande opmerking van je collega opgelost"
          }
        ],
        "config": {
          "docTitle": "Offerte_Feedback_N3.docx",
          "initialTab": "controleren",
          "blocks": [
            {
              "id": "b1",
              "text": "Leveringsvoorwaarden binnen 14 werkdagen.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Alle werkzaamheden worden uitgevoerd conform de geldende veiligheidsnormen en vooraf overeengekomen service-uren.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Facturatie vindt plaats binnen dertig dagen na oplevering en ondertekening van de werkbon door de opdrachtgever.",
              "style": "normal"
            }
          ],
          "comments": [
            {
              "id": "c1",
              "blockId": "b1",
              "author": "Collega Verkoop",
              "text": "Klopt de levertijd met magazijn?",
              "resolved": false
            }
          ],
          "checks": {
            "c1": {
              "type": "review",
              "minComments": 2
            },
            "c2": {
              "type": "review",
              "minResolvedComments": 1
            }
          },
          "completionSummary": "Goed uitgevoerd (Feedbackopmerking plaatsen en bestaande opmerking oplossen): daarmee blijven revisies en feedback aantoonbaar vastgelegd zonder dat definitieve tekst ongezien verandert."
        }
      },
      {
        "id": "n3-word-w4-m3",
        "title": "Opdracht 3: AVG-Documentcontrole & alt-tekst oplossen vóór PDF-export",
        "engine": "word",
        "briefing": "De offerte bevat nog verborgen persoonsgegevens (PII) en een afbeelding zonder alt-tekst. Verhelp eerst alle punten in de Documentcontrole, vul een alt-tekst (≥10 tekens) in en exporteer daarna als PDF.",
        "hint": "Als je direct als PDF exporteert blokkeert de AVG-controle. Verwijder eerst alle Documentcontrole-items, vul alt-tekst in en exporteer dan pas.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle AVG- en metadata-issues opgelost in Documentcontrole"
          },
          {
            "id": "c2",
            "label": "Afbeelding voorzien van duidelijke alt-tekst"
          },
          {
            "id": "c3",
            "label": "Opgeschoonde offerte geëxporteerd als PDF"
          }
        ],
        "config": {
          "docTitle": "Offerte_Klant_AVG.docx",
          "initialTab": "verzendlijsten",
          "blocks": [
            {
              "id": "b1",
              "text": "Definitieve offerte — Extern verzenden",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Opdrachtgever: Havenkwartier Vastgoed B.V. · Referentie: OFF-2026-041",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Voordat dit document naar een externe klant wordt gemaild, moeten verborgen persoonsgegevens worden verwijderd en afbeeldingen van alt-tekst worden voorzien.",
              "style": "normal"
            }
          ],
          "images": [
            {
              "id": "img1",
              "caption": "Figuur 1: Servicemodel",
              "altText": "",
              "wrap": "inline"
            }
          ],
          "inspectorIssues": [
            {
              "id": "i1",
              "type": "pii",
              "label": "Verborgen auteursnaam & privé-e-mail in eigenschappen",
              "fixed": false
            },
            {
              "id": "i2",
              "type": "metadata",
              "label": "Oude interne revisie-opmerking in document-XML",
              "fixed": false
            }
          ],
          "checks": {
            "c1": {
              "type": "inspector",
              "allFixed": true
            },
            "c2": {
              "type": "imageAltText",
              "minLength": 10
            },
            "c3": {
              "type": "formsProtection",
              "exportedPdf": true
            }
          },
          "completionSummary": "Goed uitgevoerd (AVG-Documentcontrole & alt-tekst oplossen vóór PDF-export): zo voorkom je dat verborgen auteurgegevens of oude opmerkingen onbedoeld extern worden meegestuurd."
        }
      }
    ]
  },
  {
    "id": "n3-word-w5",
    "level": 3,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Word Niveau 3 (MO-110): Professioneel adviesrapport afronden",
    "subtitle": "Een lang adviesrapport opmaken met stijlen, secties, inhoudsopgave, revisies verwerken en foutloos door de Documentcontrole halen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 1.4",
      "MO-110 2.3",
      "MO-110 4.2",
      "MO-110 6.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "4.2 (Niveau B)",
      "5.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Uniformeert een adviesrapport met Stijlset ROCvA Huisstijl, consistente Kop 1-hoofdstukken en een automatische inhoudsopgave.",
      "Combineert een sectie-einde met een overzichtelijke 2-kolomsindeling en onderbouwt kerncijfers met een verklarende voetnoot.",
      "Handelt revisies af, verwijdert AVG-metadata via de Documentcontrole, voegt alt-tekst toe en levert de eind-PDF op (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Word Niveau 3 (MO-110): een volledig adviesrapport met collega-revisies moet op vakniveau worden opgeleverd voor een externe opdrachtgever."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent bespreekt het MO-110 toetskader van de Praktijkproef en herinnert aan de ≥ 80% certificeringsnorm voor het officiële voortgangsbewijs."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle geïntegreerde MO-110-opdrachten in de Word-simulator tot opmaak, secties, inhoudsopgave, revisies en AVG-inspectie slagen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de Praktijkproef evalueren studenten op welk MO-110-onderdeel zij al examenklaar zijn en waar zij richting Niveau 4 (MO-111) op willen doorgroeien."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit bij de opdracht in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-110 Praktijkproef",
        "tekst": "Werk systematisch: eerst stijlset + koppen + secties, dan inhoudsopgave, daarna revisies + Documentcontrole + PDF."
      },
      {
        "titel": "Stijlset, koppen & inhoudsopgave",
        "tekst": "Stel op Ontwerpen de stijlset in, maak hoofdstukken op met Kop 1/Kop 2 op Start en genereer via Verwijzingen → Inhoudsopgave automatisch het overzicht."
      },
      {
        "titel": "Secties, revisies & AVG-controle",
        "tekst": "Voeg op Indeling een sectie-einde + 2 kolommen in, handel revisies af via Controleren, los AVG-punten op in de Documentcontrole en exporteer als PDF."
      }
    ],
    "docenttips": "Adviseer studenten een vaste werkvolgorde in de praktijkproef: eerst revisies verwerken, dan stijlen/secties, dan inhoudsopgave bijwerken, en als allerlaatste de Documentcontrole.",
    "bpvReflectie": [
      "Welke MO-110 vaardigheden maken het grootste verschil in de kwaliteit van jouw beroepsrapporten?",
      "Hoe controleer je systematisch of een eindrapport zowel professioneel als AVG-veilig is?"
    ],
    "missions": [
      {
        "id": "n3-word-w5-m1",
        "title": "Praktijkproef MO-110 (1): Adviesrapport met stijlset, koppen en inhoudsopgave",
        "engine": "word",
        "briefing": "Voor de eindoplevering op je stageplek ligt een conceptdocument klaar dat voor “Praktijkproef MO-110 (1): Adviesrapport met stijlset, koppen en inhoudsopgave” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Maak het directie-adviesrapport voor vestiging Westpoort verzendklaar in de stijlset \"ROCvA Huisstijl\", structureer beide hoofdstuktitels (alinea 1 en 2) als \"Kop 1\" en voeg een automatische inhoudsopgave toe zodat de directie direct per hoofdstuk kan navigeren.",
        "hint": "Ontwerpen → ROCvA Huisstijl, Start → Kop 1 op alinea 1 en 2, Verwijzingen → Automatische inhoudsopgave.",
        "checklist": [
          {
            "id": "c1",
            "label": "Stijlset ROCvA Huisstijl toegepast"
          },
          {
            "id": "c2",
            "label": "Minimaal 2 Kop 1-hoofdstukken ingesteld"
          },
          {
            "id": "c3",
            "label": "Automatische inhoudsopgave ingevoegd"
          }
        ],
        "config": {
          "docTitle": "Adviesrapport_MO110.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "1. Samenvatting voor directie",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "2. Aanbevelingen duurzaam kantoor",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Dit adviesrapport brengt in kaart hoe vestiging Westpoort het papier- en energieverbruik met 30% kan verlagen door digitaal werken in Microsoft 365.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Na het instellen van de juiste huisstijlset en kopstijlen op de hoofdstuktitels kan de directie via een automatische inhoudsopgave direct navigeren.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "styleSet": "rocva"
            },
            "c2": {
              "type": "minHeadings",
              "count": 2,
              "style": "heading1"
            },
            "c3": {
              "type": "references",
              "hasToc": true
            }
          },
          "completionSummary": "MO-110 waardig! Een consistente stijlset, koppenstructuur en automatische inhoudsopgave maken lange adviesrapporten direct professioneel."
        }
      },
      {
        "id": "n3-word-w5-m2",
        "title": "Praktijkproef MO-110 (2): Sectie-einde, 2 kolommen en voetnoot",
        "engine": "word",
        "briefing": "Voor de eindoplevering op je stageplek ligt een conceptdocument klaar dat voor “Praktijkproef MO-110 (2): Sectie-einde, 2 kolommen en voetnoot” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voeg op Indeling een sectie-einde toe, zet de tekst in 2 kolommen en plaats op Verwijzingen minimaal één onderbouwende voetnoot.",
        "hint": "Gebruik tabblad Indeling (Sectie-einde + 2 Kolommen) en tabblad Verwijzingen (Voetnoot invoegen).",
        "checklist": [
          {
            "id": "c1",
            "label": "Sectie-einde en 2-kolomsindeling actief"
          },
          {
            "id": "c2",
            "label": "Minimaal 1 verklarende voetnoot ingevoegd"
          }
        ],
        "config": {
          "docTitle": "Adviesrapport_MO110_S2.docx",
          "initialTab": "indeling",
          "blocks": [
            {
              "id": "b1",
              "text": "2.1 Energiebesparing door digitaal archiveren",
              "style": "heading2"
            },
            {
              "id": "b2",
              "text": "Door werkbonnen en klantrapporten digitaal in SharePoint te verwerken bespaart de vestiging naar schatting 45.000 vel papier per jaar.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Daarnaast verkort centraal digitaal zoeken de gemiddelde zoektijd per medewerker met ruim twintig minuten per werkweek.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Onderbouw dit cijfer met een bronverwijzing in een voetnoot en presenteer deze sectie overzichtelijk in twee kolommen.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "hasSectionBreak": true,
              "columns": 2
            },
            "c2": {
              "type": "references",
              "minFootnotes": 1
            }
          },
          "completionSummary": "Strakke opmaakcontrole! Met sectie-einden, kolommen en voetnoten presenteer je complexe informatie overzichtelijk en onderbouwd."
        }
      },
      {
        "id": "n3-word-w5-m3",
        "title": "Praktijkproef MO-110 (3): Revisies, AVG-controle en eind-PDF",
        "engine": "word",
        "briefing": "Rond het adviesrapport foutloos af: handel de openstaande revisie af, los het AVG-punt in de Documentcontrole op, voeg alt-tekst toe aan de grafiekfiguur en exporteer als PDF.",
        "hint": "Open tabblad Controleren om de openstaande revisie af te handelen, los het AVG-punt op in de Documentcontrole, vul de alt-tekst van de grafiekfiguur in en klik daarna op \"Exporteren als PDF\" via tabblad Bestand.",
        "checklist": [
          {
            "id": "c1",
            "label": "Openstaande revisie afgehandeld"
          },
          {
            "id": "c2",
            "label": "AVG-issue in Documentcontrole verwijderd"
          },
          {
            "id": "c3",
            "label": "Alt-tekst (≥10 tekens) ingevuld bij de grafiekfiguur"
          },
          {
            "id": "c4",
            "label": "Adviesrapport geëxporteerd als PDF"
          }
        ],
        "config": {
          "docTitle": "Adviesrapport_MO110_Eindversie.docx",
          "initialTab": "verzendlijsten",
          "blocks": [
            {
              "id": "b1",
              "text": "3. Conclusie en vervolgstappen",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Op basis van de proefperiode adviseert het projectteam om de digitale werkstroom vanaf kwartaal 3 organisatiebreed uit te rollen.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Rond de laatste review- en AVG-controles af voordat het definitieve adviesrapport als PDF wordt opgeleverd aan de directie.",
              "style": "normal"
            }
          ],
          "revisions": [
            {
              "id": "rev1",
              "text": "Besparing bijgesteld naar 18% per jaar",
              "status": "pending"
            }
          ],
          "images": [
            {
              "id": "img1",
              "caption": "Figuur 1: Besparingsgrafiek",
              "altText": "",
              "wrap": "square"
            }
          ],
          "inspectorIssues": [
            {
              "id": "i1",
              "type": "pii",
              "label": "Persoonlijk telefoonnummer in auteursmetadata",
              "fixed": false
            }
          ],
          "checks": {
            "c1": {
              "type": "review",
              "allRevisionsHandled": true
            },
            "c2": {
              "type": "inspector",
              "allFixed": true
            },
            "c3": {
              "type": "imageAltText",
              "imageId": "img1",
              "minLength": 10
            },
            "c4": {
              "type": "formsProtection",
              "exportedPdf": true
            }
          },
          "completionSummary": "Foutloos opgeleverd! Door revisies, AVG-documentcontrole en alt-tekst vóór PDF-export af te ronden voorkom je fouten naar de klant."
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
