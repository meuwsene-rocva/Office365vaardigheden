(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-word-w1",
    "level": 4,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 1,
    "isExam": false,
    "title": "Huisstijlsjablonen (.dotx), eigen stijlen en bouwstenen (Snelonderdelen)",
    "subtitle": "Een herbruikbaar organisatiesjabloon met eigen kleurenpalet, aangepaste alinea- en tabelstijlen en Snelonderdelen ontwerpen voor Amstel Advies",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-111 1.1",
      "MO-111 2.3",
      "MO-111 3.1",
      "MO-111 3.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "5.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt een herbruikbaar Word-huisstijlsjabloon (.dotx) met vaste stijlset en zakelijke koptekst voor de organisatie.",
      "Richt een sjabloonstructuur in met vaste Kop 1-secties en herbruikbare formuliervelden (inhoudsbesturingselementen).",
      "Beveiligt een organisatiesjabloon met Bewerken beperken tegen ongewenste opmaakwijzigingen en bewaart het als .dotx-bestand."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Amstel Advies merkt dat adviseurs elk een eigen versie van het briefpapier gebruiken met afwijkende marges en oude disclaimers; één centraal .dotx-sjabloon lost dit definitief op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent behandelt MO-111 sjabloonontwerp (.dotx vs .docx), aangepaste stijlen, alinea-uitloopregels (Regels bij elkaar houden) en bouwstenen/Snelonderdelen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Word-simulator het officiële Amstel Advies-sjabloon met aangepaste Kop- en tabelstijl, kleurenthema en herbruikbare disclaimer-bouwsteen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe een middenkaderfunctionaris een nieuw huisstijlsjabloon uitrolt zodat collega’s het ook echt moeiteloos gebruiken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren sjablooninstellingen, eigen stijlen en Snelonderdelen op de controlelijst en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-111 Sjablonen (.dotx)",
        "tekst": "Een sjabloon (.dotx) zorgt dat collega’s altijd een nieuw document starten zonder het origineel te overschrijven."
      },
      {
        "titel": "Huisstijlsjabloon (.dotx) opslaan",
        "tekst": "Stel stijlset (Ontwerpen), koptekst (Invoegen) en marges (Indeling) in, en kies daarna Bestand → Opslaan als sjabloon (.dotx) zodat collega’s steeds met een schoon startdocument werken."
      },
      {
        "titel": "Opmaak beveiligen",
        "tekst": "Activeer op tabblad Controleren \"Bewerken beperken\" zodat vaste huisstijlelementen en stijlen niet per ongeluk worden overschreven."
      }
    ],
    "docenttips": "Benadruk het kernverschil tussen .docx en .dotx: dubbelklikken op een .dotx opent automatisch een nieuw naamloos document zodat het bronsjabloon nooit per ongeluk overschreven wordt.",
    "bpvReflectie": [
      "Waarom kiest Amstel Advies voor een centraal .dotx-sjabloon in plaats van telkens een oud Word-document te kopiëren?",
      "Hoe borg je huisstijlconsistentie wanneer twintig adviseurs rapporten opleveren?"
    ],
    "missions": [
      {
        "id": "n4-word-w1-m1",
        "title": "Opdracht 1: Huisstijlsjabloon Amstel Advies opbouwen (.dotx)",
        "engine": "word",
        "briefing": "Ontwerp het huisstijlsjabloon voor Amstel Advies: stel op Ontwerpen de stijlset \"ROCvA Huisstijl\" in, voorzie het sjabloon van koptekst \"Amstel Advies\" en sla het op als \".dotx\" via Bestand.",
        "hint": "Ontwerpen → ROCvA Huisstijl, Invoegen → Koptekst, Bestand → Opslaan als sjabloon (.dotx).",
        "checklist": [
          {
            "id": "c1",
            "label": "Stijlset \"ROCvA Huisstijl\" toegepast op het sjabloon"
          },
          {
            "id": "c3",
            "label": "Koptekst \"Amstel Advies\" ingesteld"
          },
          {
            "id": "c2",
            "label": "Opgeslagen als herbruikbaar Word-sjabloon (.dotx)"
          }
        ],
        "config": {
          "docTitle": "Sjabloon_AmstelAdvies.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Adviesrapport Amstel Advies",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Standaardsjabloon voor externe adviesrapportages, kwartaalevaluaties en beleidsnotities.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Door dit document als .dotx-sjabloon op te slaan starten alle adviseurs automatisch met dezelfde huisstijl, koptekst en marges.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "styleSet": "rocva"
            },
            "c3": {
              "type": "headerFooter",
              "headerIncludes": "amstel"
            },
            "c2": {
              "type": "formsProtection",
              "savedAsTemplate": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Huisstijlsjabloon Amstel Advies opbouwen (.dotx)): zo sluit de pagina-indeling netjes aan op print- en rapportage-eisen zonder afgeknipte tekst of tabellen."
        }
      },
      {
        "id": "n4-word-w1-m2",
        "title": "Opdracht 2: Standaard koppenstructuur en formuliervelden in sjabloon",
        "engine": "word",
        "briefing": "In de vervolgstap van het praktijkdossier bij Amstel Advies ligt een conceptdocument klaar dat voor “Standaard koppenstructuur en formuliervelden in sjabloon” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voeg via Invoegen minimaal 2 formuliervelden (inhoudsbesturingselementen) toe aan het sjabloon en stel 2 standaard Kop 1-secties in zodat rapporten direct uniform starten.",
        "hint": "Klik twee keer op \"Formulierveld\" (Invoegen) en zet alinea 1 en 2 op Kop 1 (Start).",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 inhoudsbesturingselementen (formuliervelden) geplaatst"
          },
          {
            "id": "c2",
            "label": "2 standaard Kop 1-secties aangemaakt"
          }
        ],
        "config": {
          "docTitle": "Sjabloon_Intake_N4.dotx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "1. Opdrachtomschrijving",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "2. Risicoanalyse en advies",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Adviseurs van Amstel Advies leggen in dit intake-sjabloon vooraf de scope, gewenste opleverdatum en contactpersoon van de opdrachtgever vast.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Gestructureerde formuliervelden en vaste Kop 1-secties voorkomen dat verplichte intakegegevens worden overgeslagen.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "formsProtection",
              "minFormFields": 2
            },
            "c2": {
              "type": "minHeadings",
              "count": 2,
              "style": "heading1"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Standaard koppenstructuur en formuliervelden in sjabloon): daarmee lever je een professioneel, onwijzigbaar eindbestand of veilig invulformulier op voor het leerbedrijf."
        }
      },
      {
        "id": "n4-word-w1-m3",
        "title": "Opdracht 3: Sjabloon beveiligen tegen ongewenste opmaakwijzigingen",
        "engine": "word",
        "briefing": "Voor de definitieve afronding bij Amstel Advies ligt een conceptdocument klaar dat voor “Sjabloon beveiligen tegen ongewenste opmaakwijzigingen” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Activeer op Controleren \"Bewerken beperken\" en sla de eindversie op met \"Sjabloon\" in de bestandsnaam als .dotx.",
        "hint": "Controleren → Bewerken beperken, daarna Bestand → Opslaan als sjabloon (.dotx).",
        "checklist": [
          {
            "id": "c1",
            "label": "Bewerken beperken ingeschakeld"
          },
          {
            "id": "c2",
            "label": "Opgeslagen als .dotx-sjabloon"
          }
        ],
        "config": {
          "docTitle": "Amstel_Sjabloon_2026.docx",
          "initialTab": "controleren",
          "blocks": [
            {
              "id": "b1",
              "text": "Standaard contractvoorblad Amstel Advies",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Projectnummer: [invullen] · Opdrachtgever: [invullen] · Verantwoordelijk adviseur: [invullen]",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Dit voorblad mag niet vrij worden hergeformatteerd; beveilig het sjabloon tegen ongewenste opmaakwijzigingen voordat het op SharePoint komt.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "formsProtection",
              "restrictEditing": true
            },
            "c2": {
              "type": "formsProtection",
              "savedAsTemplate": true,
              "fileNameIncludes": "sjabloon"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Sjabloon beveiligen tegen ongewenste opmaakwijzigingen): daarmee lever je een professioneel, onwijzigbaar eindbestand of veilig invulformulier op voor het leerbedrijf."
        }
      }
    ]
  },
  {
    "id": "n4-word-w2",
    "level": 4,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 2,
    "isExam": false,
    "title": "Gevorderd zoeken en vervangen met jokertekens (wildcards) en opmaak",
    "subtitle": "Honderden inconsistente datum- en referentiecodes automatisch opschonen met wildcards en opmaakvervanging zonder handwerk",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-111 2.1",
      "MO-111 2.2"
    ],
    "digCompRefs": [
      "3.2 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Stelt gerichte jokertekenpatronen (wildcards zoals [0-9]{4}, ?, *) op om variabele codes en data betrouwbaar te matchen.",
      "Gebruikt de wildcard * in Zoeken en vervangen om variabele jaartal- en concept-tags in één bewerking uit een dossier te verwijderen.",
      "Uniformeert een opgeschoond dossier met Opmaak kopiëren voor koppen en brengt een heldere documentstructuur aan met een sectie-einde."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een geëxporteerd contractenbestand van 60 pagina’s bevat dubbele alinea-einden, handmatig gekleurde kopjes en 140 inconsistente dossiercodes zoals REF-2026-0412."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de MO-111 wildcard-syntaxis uit ([0-9], [A-Z], {n}, groepen () met \\1) en demonstreert zoeken op opmaak en speciale tekens (^p^p → ^p)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Word-simulator schonen studenten het dossierbestand geautomatiseerd op met wildcardpatronen, speciale tekens en stijlvervanging zonder één foutieve match."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wanneer je beter eerst op “Volgende zoeken” klikt om een wildcard te testen voordat je “Alles vervangen” op een belangrijk bedrijfsdocument loslaat."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren het opgeschoonde resultaat en eventuele gemiste patronen en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-111 Jokertekens (Wildcards)",
        "tekst": "Vink \"Jokertekens\" aan en gebruik * (willekeurige reeks) of ? (één teken) om patronen zoals REF-202? in één keer op te schonen."
      },
      {
        "titel": "Wildcards via Ctrl+H",
        "tekst": "Open Zoeken en vervangen met Ctrl+H, schakel \"Jokertekens gebruiken\" in en gebruik ? voor één willekeurig teken of * voor meerdere tekens (bijv. TMP-??)."
      },
      {
        "titel": "Veilig testen vóór Alles vervangen",
        "tekst": "Controleer eerst op één treffer of je wildcard-patroon exact de juiste codes pakt en gebruik Ctrl+Z als een vervanging te breed uitpakte."
      }
    ],
    "docenttips": "Laat studenten eerst een eenvoudig cijferpatroon `[0-9]{4}` testen voordat ze hergroepering met `\\1` toepassen; zo groeit het vertrouwen in wildcards snel.",
    "bpvReflectie": [
      "Hoeveel foutgevoelig handwerk bespaar je met jokertekens in een dossier van 80 pagina’s?",
      "Waarom controleer je na een wildcard-vervanging altijd een steekproef in het document?"
    ],
    "missions": [
      {
        "id": "n4-word-w2-m1",
        "title": "Opdracht 1: Inconsistente referentiecodes opschonen met jokertekens",
        "engine": "word",
        "briefing": "In het contractdossier staan oude codes \"OLD-101\", \"OLD-204\" en \"OLD-309\". Schakel \"Jokertekens\" in op tabblad Start en vervang het patroon \"OLD-???\" in één keer door \"AMSTEL-2026\".",
        "hint": "Typ \"OLD-???\" bij Zoeken, \"AMSTEL-2026\" bij Vervangen, vink \"Jokertekens\" aan en klik op \"Alles vervangen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle 3 de OLD-codes vervangen met jokertekens (wildcards)"
          },
          {
            "id": "c2",
            "label": "Geen oude \"OLD-\" vermeldingen meer in het document"
          }
        ],
        "config": {
          "docTitle": "Dossier_Wildcards_N4.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Projectdossier OLD-101 heeft betrekking op locatie West.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Aanvulling OLD-204 en bijlage OLD-309 zijn goedgekeurd door de contractbeheerder.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Alle leveranciersovereenkomsten van Amstel Advies worden in het nieuwe boekjaar omgezet naar een uniforme referentiecode.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Controleer na het uitvoeren van de jokerteken-vervanging of het archief volledig vrij is van verouderde dossiernummers.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "findReplace",
              "minReplacements": 3,
              "wildcardUsed": true,
              "docTextIncludes": "AMSTEL-2026"
            },
            "c2": {
              "type": "blockTextExcludes",
              "text": "OLD-"
            }
          },
          "completionSummary": "Goed uitgevoerd (Inconsistente referentiecodes opschonen met jokertekens): zo voorkom je dat oude bedrijfsnamen of spelfouten per ongeluk in een verzonden klantdocument achterblijven."
        }
      },
      {
        "id": "n4-word-w2-m2",
        "title": "Opdracht 2: Jaartalpatronen opschonen met wildcard *",
        "engine": "word",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “Jaartalpatronen opschonen met wildcard *” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Vervang alle concept-tags (\"[CONCEPT-A]\", \"[CONCEPT-FINAL]\") via jokertekens met zoekpatroon \"[CONCEPT-*]\" door \"[DEFINITIEF]\".",
        "hint": "Vink Jokertekens aan, zoek op \"[CONCEPT-*]\" en vervang door \"[DEFINITIEF]\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Wildcard-vervanging met * uitgevoerd op alle concept-tags"
          },
          {
            "id": "c2",
            "label": "Woord \"CONCEPT-\" volledig verwijderd"
          }
        ],
        "config": {
          "docTitle": "Contract_Status_N4.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Artikel 1 [CONCEPT-A]: Leveringsplicht en responstijden voor zakelijke opdrachtgevers.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Artikel 2 [CONCEPT-FINAL]: Geheimhouding en verwerking van persoonsgegevens conform AVG.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Beide artikelen zijn juridisch akkoord bevonden door de kwaliteitscommissie van Amstel Advies.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Vervang de variabele conceptlabels met één wildcard-patroon voordat de definitieve contracttekst wordt gepubliceerd.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "findReplace",
              "minReplacements": 2,
              "wildcardUsed": true,
              "docTextIncludes": "[DEFINITIEF]"
            },
            "c2": {
              "type": "blockTextExcludes",
              "text": "CONCEPT-"
            }
          },
          "completionSummary": "Goed uitgevoerd (Jaartalpatronen opschonen met wildcard *): zo voorkom je dat oude bedrijfsnamen of spelfouten per ongeluk in een verzonden klantdocument achterblijven."
        }
      },
      {
        "id": "n4-word-w2-m3",
        "title": "Opdracht 3: Opgeschoond dossier uniformeren met Opmaak kopiëren",
        "engine": "word",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “Opgeschoond dossier uniformeren met Opmaak kopiëren” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Neem de opmaak van artikelkop 1 (alinea 1) met \"Opmaak kopiëren\" over op artikelkop 2 (alinea 3) en sla de sectie-indeling op met een sectie-einde.",
        "hint": "Selecteer alinea 1 → Opmaak kopiëren → klik alinea 3. Voeg daarna op Indeling een Sectie-einde in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Opmaak kopiëren gebruikt vanaf alinea 1"
          },
          {
            "id": "c3",
            "label": "Alinea 3 opgemaakt als Kop 1"
          },
          {
            "id": "c2",
            "label": "Sectie-einde ingevoegd"
          }
        ],
        "config": {
          "docTitle": "Contract_Uniform_N4.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Artikel 1 — Definities",
              "style": "heading1",
              "bold": true
            },
            {
              "id": "b2",
              "text": "In deze overeenkomst gelden de volgende begrippen.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Artikel 2 — Verplichtingen",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "formatPainterUsed"
            },
            "c3": {
              "type": "blockStyle",
              "blockId": "b3",
              "style": "heading1"
            },
            "c2": {
              "type": "layout",
              "hasSectionBreak": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Opgeschoond dossier uniformeren met Opmaak kopiëren): zo kopieer je opmaak consistent over alinea’s zonder handmatige stijlverschillen."
        }
      }
    ]
  },
  {
    "id": "n4-word-w3",
    "level": 4,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 3,
    "isExam": false,
    "title": "Bijschriften, lijst van afbeeldingen, index en bronvermelding",
    "subtitle": "Een onderzoeks- en kwaliteitsrapport uitrusten met genummerde figuurbijschriften, afbeeldingsoverzicht, register en APA-literatuurlijst",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-111 3.3",
      "MO-111 3.4",
      "MO-111 3.5"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "3.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Koppelt een automatisch genummerd figuurbijschrift met toegankelijke alt-tekst en een verklarende voetnoot aan onderzoeksfiguren.",
      "Beheert bronnen in APA-stijl met citaten en genereert een bijgewerkte automatische literatuurlijst conform auteursrechtelijke normen.",
      "Bouwt een volledige navigatiestructuur op met Kop 1- en Kop 2-stijlen, een automatische inhoudsopgave en consistente paginanummering."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In een afstudeer- en kwaliteitsrapport staat in de tekst “zie Figuur 4”, maar na het invoegen van een extra grafiek is dat inmiddels Figuur 5 geworden."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert MO-111 referentietools: genummerde figuurbijschriften (\"Figuur 1\") met toegankelijke alt-tekst en voetnoten, APA-bronvermeldingen met automatische literatuurlijst (Bibliografie) en een gelaagde Kop 1/Kop 2-structuur met automatische inhoudsopgave en paginanummers."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten voorzien het onderzoeks- en kwaliteitsrapport in de Word-simulator van een genummerd \"Figuur 1\"-bijschrift met alt-tekst en voetnoot, registreren APA-bronvermeldingen met een automatische literatuurlijst en bouwen de navigatiestructuur op met Kop 1, Kop 2, inhoudsopgave en paginanummering."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom geautomatiseerde kruisverwijzingen en bronnenbeheer essentieel zijn voor Niveau 4-rapportages, onderzoeken en hbo-doorstroom."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren dat alle velden zijn bijgewerkt zonder foutmeldingen en bewaren Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Figuurbijschriften, alt-tekst & voetnoot",
        "tekst": "Geef elke onderzoeksfiguur een genummerd bijschrift (\"Figuur 1: ...\"), een toegankelijke alt-tekst en waar nodig een toelichtende voetnoot via Verwijzingen."
      },
      {
        "titel": "MO-111 Bronnen & Bibliografie",
        "tekst": "Voeg eerst APA-bronnen toe via Verwijzingen → Citaat (APA) en genereer daarna automatisch de Bibliografie."
      },
      {
        "titel": "Koppen, inhoudsopgave & paginanummers",
        "tekst": "Structureer hoofd- en subparagrafen met Kop 1 en Kop 2 voordat je de Automatische inhoudsopgave en paginanummering activeert."
      }
    ],
    "docenttips": "Herinner studenten eraan dat Ctrl+A gevolgd door F9 in Word in één keer alle velden (inhoudsopgave, bijschriften, kruisverwijzingen en index) ververst.",
    "bpvReflectie": [
      "Waarom is correcte APA-bronvermelding cruciaal in een MBO Niveau 4 onderzoeks- of kwaliteitsrapport?",
      "Hoe vergemakkelijken figuurbijschriften en inhoudsopgaven de beoordeling door een examencommissie?"
    ],
    "missions": [
      {
        "id": "n4-word-w3-m1",
        "title": "Opdracht 1: Genummerd figuurbijschrift en alt-tekst bij onderzoeksfiguur",
        "engine": "word",
        "briefing": "Binnen jouw afdeling op het leerbedrijf ligt een conceptdocument klaar dat voor “Genummerd figuurbijschrift en alt-tekst bij onderzoeksfiguur” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voorzie de onderzoeksafbeelding van een genummerd bijschrift met \"Figuur 1\" en een volledige alt-tekst (≥12 tekens), en voeg op Verwijzingen een verklarende voetnoot toe.",
        "hint": "Bewerk bijschrift en alt-tekst bij de afbeelding en voeg daarna via Verwijzingen een voetnoot toe.",
        "checklist": [
          {
            "id": "c1",
            "label": "Afbeelding heeft bijschrift met \"Figuur 1\" en alt-tekst (≥12 tekens)"
          },
          {
            "id": "c2",
            "label": "Minimaal 1 voetnoot toegevoegd"
          }
        ],
        "config": {
          "docTitle": "Kwaliteitsrapport_N4.docx",
          "initialTab": "verwijzingen",
          "blocks": [
            {
              "id": "b1",
              "text": "3. Resultaten klantonderzoek",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Aan het jaarlijkse klanttevredenheidsonderzoek van Amstel Advies namen 142 zakelijke opdrachtgevers deel (responspercentage 68%).",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "De gemiddelde beoordeling voor bereikbaarheid steeg van een 7,4 naar een 8,3 na de invoering van het nieuwe servicedesk-protocol.",
              "style": "normal"
            }
          ],
          "images": [
            {
              "id": "img1",
              "caption": "Afbeelding zonder nummer",
              "altText": "",
              "wrap": "inline"
            }
          ],
          "checks": {
            "c1": {
              "type": "imageAltText",
              "minLength": 12,
              "captionIncludes": "figuur 1"
            },
            "c2": {
              "type": "references",
              "minFootnotes": 1
            }
          },
          "completionSummary": "Goed uitgevoerd (Genummerd figuurbijschrift en alt-tekst bij onderzoeksfiguur): zo voldoet het document aan digitale toegankelijkheid (WCAG) voor collega’s en klanten met een schermlezer."
        }
      },
      {
        "id": "n4-word-w3-m2",
        "title": "Opdracht 2: APA-citaten invoegen en literatuurlijst genereren",
        "engine": "word",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “APA-citaten invoegen en literatuurlijst genereren” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voeg op tabblad Verwijzingen minimaal 2 APA-bronnen in (bijv. \"MBO Raad, 2026\" en \"CBS, 2025\") en genereer daarna de automatische Bibliografie.",
        "hint": "Voeg twee keer een bron in met \"Citaat (APA)\" en klik daarna op \"Bibliografie\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 APA-bronnen geregistreerd"
          },
          {
            "id": "c2",
            "label": "Automatische bibliografie ingevoegd"
          }
        ],
        "config": {
          "docTitle": "Bronnenonderzoek_N4.docx",
          "initialTab": "verwijzingen",
          "blocks": [
            {
              "id": "b1",
              "text": "2. Theoretisch kader digitale vaardigheden",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Professionele digitale geletterdheid in het mbo sluit aan bij het Europese DigComp 3.0-raamwerk en het servicedocument van de MBO Raad.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Onderbouw deze paragraaf met verifieerbare APA-bronnen en genereer onderaan een automatische literatuurlijst.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "references",
              "minCitations": 2
            },
            "c2": {
              "type": "references",
              "hasBibliography": true
            }
          },
          "completionSummary": "Goed uitgevoerd (APA-citaten invoegen en literatuurlijst genereren): daarmee werken inhoudsopgave, voetnoten en bronvermelding automatisch mee bij elke documentwijziging."
        }
      },
      {
        "id": "n4-word-w3-m3",
        "title": "Opdracht 3: Volledige navigatiestructuur met inhoudsopgave",
        "engine": "word",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “Volledige navigatiestructuur met inhoudsopgave” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Maak alinea 1 en 2 koppen (Kop 1 en Kop 2), voeg de automatische inhoudsopgave in en voorzie het rapport van paginanummering via Invoegen.",
        "hint": "Zet alinea 1 op Kop 1, alinea 2 op Kop 2, voeg bij Verwijzingen de Inhoudsopgave in en zet bij Invoegen Paginanummer aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Hoofdstukkop opgemaakt met stijl Kop 1"
          },
          {
            "id": "c2",
            "label": "Subkop opgemaakt met stijl Kop 2"
          },
          {
            "id": "c3",
            "label": "Automatische inhoudsopgave gegenereerd"
          },
          {
            "id": "c4",
            "label": "Paginanummering geactiveerd"
          }
        ],
        "config": {
          "docTitle": "Eindrapport_Navigatie_N4.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "1. Inleiding kwaliteitsonderzoek",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "1.1 Onderzoeksvraag en afbakening",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Dit kwaliteitsonderzoek evalueert de doorlooptijd van adviesdossiers binnen Amstel Advies over het afgelopen boekjaar.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Een gelaagde koppenstructuur (Kop 1 en Kop 2) zorgt ervoor dat de automatische inhoudsopgave alle hoofd- en deelparagrafen foutloos overneemt.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "minHeadings",
              "count": 1,
              "style": "heading1"
            },
            "c2": {
              "type": "minHeadings",
              "count": 1,
              "style": "heading2"
            },
            "c3": {
              "type": "references",
              "hasToc": true
            },
            "c4": {
              "type": "headerFooter",
              "pageNumbers": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Volledige navigatiestructuur met inhoudsopgave): daarmee krijgt het rapport een heldere koppenstructuur voor snelle navigatie en automatische inhoudsopgave."
        }
      }
    ]
  },
  {
    "id": "n4-word-w4",
    "level": 4,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 4,
    "isExam": false,
    "title": "Formulierbesturingselementen, afdruk samenvoegen en bewerkingsbeveiliging",
    "subtitle": "Een vergrendeld intakeformulier met inhoudsbesturing bouwen en gepersonaliseerde brieven genereren via Afdruk samenvoegen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-111 1.2",
      "MO-111 4.1",
      "MO-111 4.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Bouwt een foutvrij intakeformulier met inhoudsbesturingselementen en vergrendelt de vaste contracttekst via Bewerken beperken.",
      "Koppelt een ontvangerslijst aan een hoofddocument via Afdruk samenvoegen (Mail Merge) met dynamische samenvoegvelden.",
      "Voert een AVG-audit uit via de Documentcontrole op samengevoegde brieven en exporteert een schone, definitieve PDF."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een HR-afdeling moet 85 gepersonaliseerde stageovereenkomsten versturen en voorkomt graag dat ontvangers per ongeluk de contractvoorwaarden in het intakeformulier overschrijven."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het tabblad Ontwikkelaars (inhoudsbesturing + bewerking beperken) en de volledige Mail Merge-workflow met gegevensbron, samenvoegvelden en voorbeeldweergave."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Word-simulator bouwen studenten een vergrendeld intakeformulier met drie besturingselementen en voeren zij een gepersonaliseerde Afdruk samenvoegen-run foutloos uit."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken het AVG-risico van een verkeerde recordkoppeling bij Mail Merge en waarom je altijd de eerste drie samengevoegde brieven controleert vóór verzending."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren formulierbeveiliging en foutloze Mail Merge-uitvoer en ronden Week 4 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Formulierbeveiliging",
        "tekst": "Plaats formuliervelden via Invoegen en vergrendel de rest via Controleren → Bewerken beperken. In echte Word schakel je hiervoor eerst het tabblad Ontwikkelaars in via Bestand → Opties → Lint aanpassen."
      },
      {
        "titel": "MO-111 Afdruk samenvoegen",
        "tekst": "Voeg eerst de gewenste samenvoegvelden («Voornaam», «Bedrijf») in voordat je op \"Voltooien en samenvoegen\" klikt."
      },
      {
        "titel": "AVG-controle vóór PDF-export",
        "tekst": "Voer op samengevoegde contracten en brieven altijd de Documentcontrole uit om verborgen metadata te wissen voordat je als PDF exporteert."
      }
    ],
    "docenttips": "Laat studenten het verschil testen tussen “bewerken onbeperkt” en “alleen formuliervelden invullen” zodat ze direct merken waarom beveiliging een formulier pas echt bruikbaar maakt.",
    "bpvReflectie": [
      "In welke werkprocessen bespaart Afdruk samenvoegen (Mail Merge) uren aan repetitief werk?",
      "Waarom vergrendel je een intakeformulier met Bewerken beperken voordat je het naar klanten stuurt?"
    ],
    "missions": [
      {
        "id": "n4-word-w4-m1",
        "title": "Opdracht 1: Vergrendeld intakeformulier met formuliervelden bouwen",
        "engine": "word",
        "briefing": "Bouw het intakeformulier voor nieuwe opdrachtgevers: voeg via Invoegen minimaal 2 formuliervelden in en schakel via Controleren \"Bewerken beperken\" in.",
        "hint": "Invoegen → 2× Formulierveld, daarna Controleren → Bewerken beperken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 formuliervelden toegevoegd"
          },
          {
            "id": "c2",
            "label": "Document vergrendeld met Bewerken beperken"
          }
        ],
        "config": {
          "docTitle": "Intakeformulier_N4.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Digitaal Intakeformulier Klantacceptatie",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Vul onderstaande gegevens volledig in voor het opstarten van een nieuw adviestraject bij Amstel Advies.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Na het toevoegen van gestructureerde formuliervelden wordt het document vergrendeld zodat opdrachtgevers alleen de invulvelden kunnen bewerken.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "formsProtection",
              "minFormFields": 2
            },
            "c2": {
              "type": "formsProtection",
              "restrictEditing": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Vergrendeld intakeformulier met formuliervelden bouwen): daarmee lever je een professioneel, onwijzigbaar eindbestand of veilig invulformulier op voor het leerbedrijf."
        }
      },
      {
        "id": "n4-word-w4-m2",
        "title": "Opdracht 2: Gepersonaliseerde brieven genereren met Afdruk samenvoegen",
        "engine": "word",
        "briefing": "Open tabblad \"Verzendlijsten\". Voeg de samenvoegvelden «Voornaam», «Bedrijf» en «Startdatum» in de standaardbrief in en klik daarna op \"Voltooien en samenvoegen\".",
        "hint": "Voeg eerst alle drie de velden in en druk dan op \"Voltooien en samenvoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 3 samenvoegvelden («Voornaam», «Bedrijf», «Startdatum») ingevoegd"
          },
          {
            "id": "c2",
            "label": "Afdruk samenvoegen foutloos voltooid voor alle ontvangers"
          }
        ],
        "config": {
          "docTitle": "Welkomstbrief_MailMerge_N4.docx",
          "initialTab": "verzendlijsten",
          "blocks": [
            {
              "id": "b1",
              "text": "Geachte klant, welkom bij ons nieuwe servicecontract.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Met deze brief bevestigen wij de ingangsdatum van uw onderhouds- en adviesovereenkomst en stellen wij uw vaste contactpersoon voor.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Gebruik Afdruk samenvoegen om de brief automatisch te personaliseren voor alle ontvangers uit het relatiebestand.",
              "style": "normal"
            }
          ],
          "mailMerge": {
            "recipients": [
              "M. van Dijk — Havenkwartier Vastgoed B.V. — 1 oktober 2026",
              "R. El Amrani — Installatiebedrijf Noordzee — 15 oktober 2026",
              "L. Vermeulen — Praktijk Zorgpunt West — 1 november 2026"
            ]
          },
          "checks": {
            "c1": {
              "type": "mailMerge",
              "minFields": 3,
              "field": "Startdatum"
            },
            "c2": {
              "type": "mailMerge",
              "merged": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Gepersonaliseerde brieven genereren met Afdruk samenvoegen): zo voorkom je handmatig knip- en plakwerk en het risico op verwisselde klantnamen bij groepsbrieven."
        }
      },
      {
        "id": "n4-word-w4-m3",
        "title": "Opdracht 3: AVG-audit uitvoeren op de verzendlijstbrief en exporteren als PDF",
        "engine": "word",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “AVG-audit uitvoeren op de verzendlijstbrief en exporteren als PDF” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Controleer de brief op verborgen persoonsgegevens in de Documentcontrole, verwijder de gevonden PII en exporteer het definitieve exemplaar als PDF.",
        "hint": "Verwijder eerst het AVG-punt in de Documentcontrole onderaan en klik daarna op \"Exporteren als PDF\".",
        "checklist": [
          {
            "id": "c1",
            "label": "AVG-issue in Documentcontrole verholpen"
          },
          {
            "id": "c2",
            "label": "Definitieve uitvoer geëxporteerd als PDF"
          }
        ],
        "config": {
          "docTitle": "MailMerge_Uitvoer_N4.docx",
          "initialTab": "verzendlijsten",
          "blocks": [
            {
              "id": "b1",
              "text": "Bevestiging overeenkomst — Amstel Advies",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Deze samengevoegde contractbrief wordt extern verzonden naar nieuwe opdrachtgevers en bevat strikte vertrouwelijkheidsafspraken.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Voer een laatste AVG-documentcontrole uit op verborgen metadata en persoonsgegevens voordat je de definitieve PDF exporteert.",
              "style": "normal"
            }
          ],
          "inspectorIssues": [
            {
              "id": "i1",
              "type": "pii",
              "label": "Verborgen BSN-testgegeven in documenteigenschappen",
              "fixed": false
            }
          ],
          "checks": {
            "c1": {
              "type": "inspector",
              "allFixed": true
            },
            "c2": {
              "type": "formsProtection",
              "exportedPdf": true
            }
          },
          "completionSummary": "Goed uitgevoerd (AVG-audit uitvoeren op de verzendlijstbrief en exporteren als PDF): zo voorkom je dat verborgen auteurgegevens of oude opmerkingen onbedoeld extern worden meegestuurd."
        }
      }
    ]
  },
  {
    "id": "n4-word-w5",
    "level": 4,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Word Niveau 4 (MO-111 Expert): Geautomatiseerd contractpakket",
    "subtitle": "Een beveiligd huisstijlsjabloon opleveren met wildcard-opschoning, bronvermelding, formuliervelden en foutloze mailmerge-uitvoer",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-111 1.2",
      "MO-111 2.1",
      "MO-111 3.5",
      "MO-111 4.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Schoont tijdelijke sjablooncodes foutloos op met jokertekens (wildcards) en verantwoordt bronnen met een APA-citaat en bibliografie.",
      "Richt een vergrendeld MO-111 Expert-contractsjabloon (.dotx) in met formuliervelden en actieve bewerkingsbeveiliging.",
      "Voltooit Afdruk samenvoegen, verhelpt AVG-risico’s in de Documentcontrole en levert de definitieve PDF op (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Word Niveau 4 (MO-111 Expert): als senior ondersteuner lever je een volledig geautomatiseerd en beveiligd contractpakket op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht het MO-111 Expert-beoordelingskader toe en bevestigt dat het afronden met ≥ 80% het printbare A4 PDF-certificaat voor Canvas LMS vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Expert-opdrachten in de Word-simulator (sjabloon/stijlen, wildcard-cleanup, bijschrift/APA, formulierbeveiliging en Mail Merge)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de Praktijkproef bespreken studenten welke automatisering op MO-111-niveau in hun toekomstige functie het grootste kwaliteitsverschil maakt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en leveren dit direct in via Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-111 Expert Praktijkproef",
        "tekst": "Combineer sjabloon (.dotx), wildcards, APA-bronnen, formuliervelden, beveiliging en Afdruk samenvoegen."
      },
      {
        "titel": "Wildcards, APA & sjabloonbeveiliging",
        "tekst": "Gebruik Ctrl+H met jokertekens voor snelle opschoning, voeg APA-bronnen + bibliografie toe op Verwijzingen en vergrendel formuliervelden in een .dotx-sjabloon."
      },
      {
        "titel": "Mail Merge & AVG-eindcontrole",
        "tekst": "Voeg samenvoegvelden in op Verzendlijsten, rond Afdruk samenvoegen af, los alle punten in de Documentcontrole op en exporteer als PDF."
      }
    ],
    "docenttips": "Herinner studenten eraan de documentbeveiliging als laatste stap in te schakelen nadat alle wildcards en samenvoegvelden zijn gecontroleerd.",
    "bpvReflectie": [
      "Hoe licht je als middenkaderfunctionaris het verschil toe tussen een standaard Word-document en een geautomatiseerd .dotx-contractpakket?",
      "Welke beveiligings- en AVG-stappen horen standaard in een organisatiebreed documentprotocol?"
    ],
    "missions": [
      {
        "id": "n4-word-w5-m1",
        "title": "Praktijkproef MO-111 (1): Wildcard-opschoning en APA-bronvermelding",
        "engine": "word",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “Praktijkproef MO-111 (1): Wildcard-opschoning en APA-bronvermelding” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Schoon in het contractpakket de oude sjablooncodes \"TMP-??\" via jokertekens op naar \"DEFINITIEF\", voeg op Verwijzingen een APA-bron toe en genereer de Bibliografie.",
        "hint": "Start → Jokertekens aan → zoek \"TMP-??\" vervang door \"DEFINITIEF\"; daarna Verwijzingen → APA-citaat + Bibliografie.",
        "checklist": [
          {
            "id": "c1",
            "label": "Wildcard-vervanging uitgevoerd op minimaal 2 sjablooncodes"
          },
          {
            "id": "c3",
            "label": "Alle voorlopige \"TMP-\"-codes volledig verwijderd uit het contractpakket"
          },
          {
            "id": "c2",
            "label": "APA-bron en bibliografie ingevoegd"
          }
        ],
        "config": {
          "docTitle": "Contractpakket_MO111.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Raamovereenkomst TMP-01 en bijlage TMP-02.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Deze raamovereenkomst regelt de jaarlijkse dienstverlening, rapportageverplichtingen en kwaliteitsnormen tussen opdrachtgever en Amstel Advies.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Verwijder alle voorlopige sjablooncodes met jokertekens en voeg een officiële APA-bronvermelding met bibliografie toe.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "findReplace",
              "minReplacements": 2,
              "wildcardUsed": true,
              "docTextIncludes": "DEFINITIEF"
            },
            "c3": {
              "type": "blockTextExcludes",
              "text": "TMP-"
            },
            "c2": {
              "type": "references",
              "minCitations": 1,
              "hasBibliography": true
            }
          },
          "completionSummary": "MO-111 Expert niveau! Met jokertekens schoon je documentpakketten razendsnel op en onderbouw je advies met APA-bronnen."
        }
      },
      {
        "id": "n4-word-w5-m2",
        "title": "Praktijkproef MO-111 (2): Formuliervelden, beveiliging en .dotx-sjabloon",
        "engine": "word",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “Praktijkproef MO-111 (2): Formuliervelden, beveiliging en .dotx-sjabloon” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Plaats 2 formuliervelden via Invoegen, activeer \"Bewerken beperken\" via Controleren en sla het pakket via Bestand op als .dotx-sjabloon.",
        "hint": "Invoegen → 2× Formulierveld, Controleren → Bewerken beperken, Bestand → Opslaan als sjabloon (.dotx).",
        "checklist": [
          {
            "id": "c1",
            "label": "2 formuliervelden en bewerkingsbeveiliging actief"
          },
          {
            "id": "c2",
            "label": "Opgeslagen als .dotx-sjabloon"
          }
        ],
        "config": {
          "docTitle": "Contract_Sjabloon_MO111.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Huisstijlsjabloon Contractpakket",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Dit pakket vormt de organisatiebrede standaard voor alle nieuwe klantovereenkomsten in 2026.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Voorzie het contract van gestructureerde formuliervelden, activeer bewerkingsbeveiliging en sla het op als herbruikbaar .dotx-sjabloon.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "formsProtection",
              "minFormFields": 2,
              "restrictEditing": true
            },
            "c2": {
              "type": "formsProtection",
              "savedAsTemplate": true
            }
          },
          "completionSummary": "Organisatiebreed inzetbaar! Vergrendelde formuliervelden in een .dotx-sjabloon garanderen foutloze contractinvoer door collega’s."
        }
      },
      {
        "id": "n4-word-w5-m3",
        "title": "Praktijkproef MO-111 (3): Mail Merge voltooien en AVG-schone PDF leveren",
        "engine": "word",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf ligt een conceptdocument klaar dat voor “Praktijkproef MO-111 (3): Mail Merge voltooien en AVG-schone PDF leveren” aan zakelijke opmaak- en kwaliteitseisen moet voldoen. Voeg «Voornaam» en «Bedrijf» in, voer Afdruk samenvoegen uit, verwijder het verborgen AVG-issue in de Documentcontrole en exporteer als PDF.",
        "hint": "Ga naar tabblad Verzendlijsten om «Voornaam» en «Bedrijf» in te voegen en Afdruk samenvoegen uit te voeren. Los daarna het AVG-punt op in de Documentcontrole onderaan en exporteer als PDF via tabblad Bestand.",
        "checklist": [
          {
            "id": "c1",
            "label": "Samenvoegvelden ingevoegd en Afdruk samenvoegen voltooid"
          },
          {
            "id": "c2",
            "label": "AVG-issue verholpen in de Documentcontrole"
          },
          {
            "id": "c3",
            "label": "Einddocument geëxporteerd als PDF"
          }
        ],
        "config": {
          "docTitle": "Contractpakket_Uitvoer_MO111.docx",
          "initialTab": "verzendlijsten",
          "blocks": [
            {
              "id": "b1",
              "text": "Begeleidende contractbrief",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Bijgaand ontvangt u de definitieve raamovereenkomst inclusief planning voor de kick-off met uw vaste projectleider.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Rond de personalisatie via Afdruk samenvoegen af, los het verborgen AVG-punt op en lever het einddocument als PDF op.",
              "style": "normal"
            }
          ],
          "mailMerge": {
            "recipients": [
              "D. Koster — Westpoort Terminal Logistics — 1 november 2026",
              "S. Bennis — Amstel Zorgpartners — 15 november 2026",
              "J. de Groot — Techniekcollectief IJmond — 1 december 2026"
            ]
          },
          "inspectorIssues": [
            {
              "id": "i1",
              "type": "pii",
              "label": "Privéadres in oude revisiegegevens",
              "fixed": false
            }
          ],
          "checks": {
            "c1": {
              "type": "mailMerge",
              "minFields": 2,
              "merged": true
            },
            "c2": {
              "type": "inspector",
              "allFixed": true
            },
            "c3": {
              "type": "formsProtection",
              "exportedPdf": true
            }
          },
          "completionSummary": "Geautomatiseerd en AVG-schoon! Mail Merge bespaart uren handwerk terwijl de Documentcontrole datalekken vóór verzending voorkomt."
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
