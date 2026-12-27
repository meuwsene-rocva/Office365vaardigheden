(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-word-w1",
    "level": 2,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 1,
    "isExam": false,
    "title": "Basisopmaak en alinea-indeling voor zakelijke teksten",
    "subtitle": "Een nette afdelingsmededeling opmaken met lettertype, uitlijning en regelafstand bij Sportwinkel IJ-Plein",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 2.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "5.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Past een leesbaar zakelijk lettertype, passende tekengrootte en subtiele accenten consistent toe in een mededeling.",
      "Stelt alinea-uitlijning, regelafstand en witruimte na alinea’s in zonder losse lege Enter-regels te gebruiken.",
      "Herstelt herhaalde naam- en typfouten snel en foutloos over het hele document met Zoeken en vervangen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een uitgeprinte mededeling uit de kantine van Sportwinkel IJ-Plein met vijf lettertypes en rommelige witregels en benoemen wat een klant of collega meteen afschrikt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat het verschil zien tussen losse Enter-regels en alinea-afstand in Word en demonstreert hoe links uitlijnen en rustige regelafstand de leesbaarheid direct verhogen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Word-simulator de winkelmededeling om door lettertype, tekengrootte, nadruk en alinea-instellingen stapsgewijs op zakelijk niveau te brengen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke zakelijke berichten studenten op hun BPV tegenkomen (zoals werkroosters of baliebriefjes) en welke vaste opmaakafspraken daar gelden."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun score voor Week 1, bekijken eventuele opmaakfouten in de terugkoppeling en leggen hun voortgang vast in het overzicht."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Alinea-opmaak",
        "tekst": "Selecteer een alinea door erop te klikken en kies daarna stijl, vet/cursief of uitlijning."
      },
      {
        "titel": "Uitlijnen",
        "tekst": "Gebruik \"Centreren\" voor titels en \"Uitvullen\" of \"Links\" voor lopende zakelijke tekst."
      },
      {
        "titel": "Zoeken en vervangen (Ctrl+H)",
        "tekst": "Gebruik Start → Zoeken (of Ctrl+H) om een terugkerende naams- of typfout met \"Alles vervangen\" in één keer overal te herstellen."
      }
    ],
    "docenttips": "Laat studenten het verschil ervaren tussen tekst vet maken en tekst schreeuwerig in hoofdletters zetten; dat sluit direct aan bij zakelijke klantcommunicatie.",
    "bpvReflectie": [
      "Waarom maakt nette uitlijning een mededeling bij Sportwinkel IJ-Plein betrouwbaarder voor klanten en collega’s?",
      "Wanneer gebruik je vetgedrukte tekst wel en wanneer juist niet?"
    ],
    "missions": [
      {
        "id": "n2-word-w1-m1",
        "title": "Opdracht 1: Afdelingsmededeling IJ-Plein opmaken met Titel en Vet",
        "engine": "word",
        "briefing": "Bij Sportwinkel IJ-Plein hangt een onopgemaakte mededeling. Zet alinea 1 op stijl \"Titel\", centreer deze titel en maak het belangrijke tijdstip in alinea 2 vetgedrukt.",
        "hint": "Klik eerst op alinea 1 → Titel + Centreren; klik daarna op alinea 2 → B (Vet).",
        "checklist": [
          {
            "id": "c1",
            "label": "Alinea 1 opgemaakt als Titel"
          },
          {
            "id": "c2",
            "label": "Alinea 1 gecentreerd"
          },
          {
            "id": "c3",
            "label": "Alinea 2 vetgedrukt gemaakt"
          }
        ],
        "config": {
          "docTitle": "Mededeling_IJPlein.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Aangepaste openingstijden Sportwinkel IJ-Plein",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Let op: vrijdag openen wij om 08:30 uur voor de voorraadtelling.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Zorg dat je uiterlijk tien minuten van tevoren aanwezig bent.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockStyle",
              "blockId": "b1",
              "style": "title"
            },
            "c2": {
              "type": "blockProp",
              "blockId": "b1",
              "prop": "align",
              "value": "center"
            },
            "c3": {
              "type": "blockProp",
              "blockId": "b2",
              "prop": "bold",
              "value": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Sportwinkel IJ-Plein (Afdelingsmededeling IJ-Plein opmaken met Titel en Vet): zo herkennen collega’s en schermlezers direct de opbouw van het document en blijft de huisstijl consistent."
        }
      },
      {
        "id": "n2-word-w1-m2",
        "title": "Opdracht 2: Lopende tekst uitvullen en sluittekst corrigeren",
        "engine": "word",
        "briefing": "Vul alinea 2 netjes uit (\"Uitvullen\") en verbeter in alinea 3 de tekst zodat het woord \"Teamleider\" erin staat.",
        "hint": "Klik in alinea 2 op het blad en kies \"Uitvullen\". Klik daarna direct in alinea 3 op het documentblad en typ het woord \"Teamleider\" erbij.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alinea 2 uitgevuld voor strakke rechtermarge"
          },
          {
            "id": "c2",
            "label": "Alinea 3 aangevuld met afzender \"Teamleider\""
          }
        ],
        "config": {
          "docTitle": "Mededeling_IJPlein_v2.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Afdelingsbericht Sportwinkel IJ-Plein",
              "style": "title",
              "align": "center"
            },
            {
              "id": "b2",
              "text": "Alle nieuwe sportschoenen worden vandaag uitgepakt en voorzien van de juiste prijskaartjes op het magazijnrek.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Met vriendelijke groet, Filiaal IJ-Plein",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockProp",
              "blockId": "b2",
              "prop": "align",
              "value": "justify"
            },
            "c2": {
              "type": "blockTextIncludes",
              "blockId": "b3",
              "text": "teamleider"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Sportwinkel IJ-Plein (Lopende tekst uitvullen en sluittekst corrigeren): daarmee valt kerninformatie direct op zonder schreeuwerige opmaak of rommelige uitlijning."
        }
      },
      {
        "id": "n2-word-w1-m3",
        "title": "Opdracht 3: Typfouten vervangen met Zoeken en vervangen",
        "engine": "word",
        "briefing": "In de klantbrief staat twee keer \"IJPlein\" fout geschreven als \"IJ-Plein2024\". Gebruik \"Zoeken en vervangen\" op tabblad Start om dit in één keer te vervangen door \"IJ-Plein\".",
        "hint": "Klik op Start (rechts in groep Bewerken) op Zoeken (of druk op Ctrl+H), vul bij Zoeken \"IJ-Plein2024\" in, bij Vervangen \"IJ-Plein\" en klik op \"Alles vervangen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Oude naam \"IJ-Plein2024\" volledig verwijderd"
          },
          {
            "id": "c2",
            "label": "Zoeken en vervangen minimaal 2 keer uitgevoerd"
          }
        ],
        "config": {
          "docTitle": "Klantbrief_IJPlein.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Welkom bij Sportwinkel IJ-Plein2024 in Amsterdam Westpoort.",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Ons team van IJ-Plein2024 helpt je graag bij je aankoop van hardloopschoenen, sportkleding en accessoires.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Openingstijden: maandag t/m zaterdag van 09:00 tot 18:00 uur, koopavond op donderdag tot 21:00 uur.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Neem bij vragen over ruilen of garantie altijd je kassabon mee naar de klantenservicebalie.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockTextExcludes",
              "text": "IJ-Plein2024"
            },
            "c2": {
              "type": "findReplace",
              "minReplacements": 2,
              "docTextIncludes": "IJ-Plein"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Sportwinkel IJ-Plein (Typfouten vervangen met Zoeken en vervangen): daarmee zijn verouderde of onjuiste gegevens volledig uit het document verwijderd."
        }
      }
    ]
  },
  {
    "id": "n2-word-w2",
    "level": 2,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 2,
    "isExam": false,
    "title": "Koppen, opsommingen en genummerde werkinstructies",
    "subtitle": "Een heldere openings- en sluitingslijst structureren met kopstijlen en lijsten voor Hotel Westpoort",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 2.2",
      "MO-110 3.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "1.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Gebruikt ingebouwde Kop 1- en Kop 2-stijlen om een werkinstructie hiërarchisch en snel scanbaar in te delen.",
      "Kiest doelgericht tussen opsommingstekens voor losse punten en nummering voor vaste stapvolgordes.",
      "Combineert opsommingstekens met smalle paginamarges zodat een controlelijst overzichtelijk op één pagina past."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten met een verwarrende sluitingsprocedure van Hotel Westpoort waarbij het alarm al werd aangezet vóór de nooduitgangcontrole, puur doordat nummering en koppen ontbraken."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt uit waarom je in Word echte Kop-stijlen gebruikt in plaats van alleen een grotere letter en wanneer je kiest voor een genummerde lijst versus bolletjes."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Word-simulator structureren studenten de openings- en sluitingslijst van de receptie met Kop 1/Kop 2, een genummerde stapvolgorde en een opsomming voor controlepunten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten vergelijken twee werkinstructies uit de horeca of retail en bespreken hoe duidelijke koppen stress bij inwerken op de werkvloer verminderen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken alle groene vinkjes op de controlelijst, noteren de sneltoets voor een lijst in hun geheugen en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Kopstijlen",
        "tekst": "Gebruik Kop 1 voor hoofdonderdelen en Kop 2 voor subonderdelen."
      },
      {
        "titel": "Opsomming vs Nummering",
        "tekst": "Gebruik nummering als de volgorde van stappen vaststaat, en opsomming als volgorde niet uitmaakt."
      },
      {
        "titel": "Paginamarges instellen",
        "tekst": "Past een controlelijst net niet op één A4? Kies op tabblad Indeling voor \"Marges → Smal\" (1,27 cm rondom)."
      }
    ],
    "docenttips": "Benadruk het ezelsbruggetje “Volgorde belangrijk = nummers; volgorde vrij = bolletjes” — studenten passen dit daarna vrijwel foutloos toe.",
    "bpvReflectie": [
      "Waarom is een genummerde lijst beter voor een sluitingsprocedure bij Hotel Westpoort dan gewone bullets?",
      "Hoe helpen koppen nieuwe collega’s om sneller informatie terug te vinden?"
    ],
    "missions": [
      {
        "id": "n2-word-w2-m1",
        "title": "Opdracht 1: Openings- en sluitingskoppen aanbrengen voor Hotel Westpoort",
        "engine": "word",
        "briefing": "Structureer de werkinstructie van Hotel Westpoort: zet alinea 1 op \"Kop 1\" en alinea 3 op \"Kop 2\" zodat hoofd- en subonderdelen duidelijk zichtbaar zijn.",
        "hint": "Klik op alinea 1 en kies Kop 1; klik daarna op alinea 3 en kies Kop 2.",
        "checklist": [
          {
            "id": "c1",
            "label": "Hoofdkop (alinea 1) ingesteld op Kop 1"
          },
          {
            "id": "c2",
            "label": "Subkop (alinea 3) ingesteld op Kop 2"
          }
        ],
        "config": {
          "docTitle": "Werkinstructie_HotelWestpoort.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "1. Openingsprocedure receptie",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Controleer eerst het sleutelbord en start het reserveringssysteem op.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "1.1 Controle kassa en pinautomaat",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockStyle",
              "blockId": "b1",
              "style": "heading1"
            },
            "c2": {
              "type": "blockStyle",
              "blockId": "b3",
              "style": "heading2"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Hotel Westpoort (Openings- en sluitingskoppen aanbrengen voor Hotel Westpoort): zo herkennen collega’s en schermlezers direct de opbouw van het document en blijft de huisstijl consistent."
        }
      },
      {
        "id": "n2-word-w2-m2",
        "title": "Opdracht 2: Stappenplan omzetten naar genummerde lijst",
        "engine": "word",
        "briefing": "De drie sluitingsstappen van de receptie moeten in vaste volgorde gebeuren. Zet alinea 2, 3 en 4 om naar een genummerde lijst via \"Lijsten ▾ → Nummering\".",
        "hint": "Selecteer één voor één alinea 2, 3 en 4 en klik op Start op \"Lijsten ▾ → Nummering\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Eerste sluitingsstap (alinea 2) ingesteld als genummerde lijst"
          },
          {
            "id": "c2",
            "label": "Alle drie de sluitingsstappen (alinea 2, 3 en 4) genummerd"
          }
        ],
        "config": {
          "docTitle": "Sluiting_HotelWestpoort.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Sluitingsstappen receptie",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Sluit de dagomzet af in het kassasysteem.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Vergrendel de zijdeur en controleer de verlichting.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Schakel het alarm in bij het verlaten van het pand.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockProp",
              "blockId": "b2",
              "prop": "list",
              "value": "numbered"
            },
            "c2": {
              "type": "minListItems",
              "count": 3,
              "listType": "numbered"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Hotel Westpoort (Stappenplan omzetten naar genummerde lijst): daarmee valt kerninformatie direct op zonder schreeuwerige opmaak of rommelige uitlijning."
        }
      },
      {
        "id": "n2-word-w2-m3",
        "title": "Opdracht 3: Controledocument voorzien van opsomming en smalle marges",
        "engine": "word",
        "briefing": "Zet de twee aandachtspunten (alinea 2 en 3) in een opsomming (\"Lijsten ▾ → Opsomming\") en pas via het tabblad \"Indeling\" de marges aan via \"Marges → Smal\" zodat alles op één A4 past.",
        "hint": "Gebruik \"Lijsten ▾ → Opsomming\" op Start en kies daarna bij \"Indeling\" voor \"Marges → Smal\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Minimaal 2 opsommingspunten ingesteld"
          },
          {
            "id": "c2",
            "label": "Paginamarges ingesteld op smal"
          }
        ],
        "config": {
          "docTitle": "Checklist_Kamercontrole.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Aandachtspunten kamercontrole",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Schone handdoeken en aangevulde zeepdispensers",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Werkende kaartlezer en opgeruimd bureau",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "minListItems",
              "count": 2,
              "listType": "bullet"
            },
            "c2": {
              "type": "layout",
              "margins": "narrow"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Hotel Westpoort (Controledocument voorzien van opsomming en smalle marges): zo worden actiepunten en opsommingen direct scanbaar voor drukbezette collega’s."
        }
      }
    ]
  },
  {
    "id": "n2-word-w3",
    "level": 2,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 3,
    "isExam": false,
    "title": "Tabellen invoegen en ordenen voor werkoverzichten",
    "subtitle": "Een weekrooster met diensten en contactpersonen in een Word-tabel bouwen bij Kinderopvang De Kade",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 3.1",
      "MO-110 3.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "3.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Voegt een tabel met het juiste aantal rijen en kolommen in en past bestaande roostergegevens overzichtelijk in cellen.",
      "Vult rooster- en contactgegevens gestructureerd in tabelcellen in en breidt een bestaande tabel netjes uit met extra rijen.",
      "Stelt liggende afdrukstand en een herkenbare voettekst in zodat brede dienstroosters overzichtelijk leesbaar blijven."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een met spaties uitgelijnd dienstrooster van Kinderopvang De Kade dat volledig verspringt bij elke aanpassing en stellen vast waarom tabellen onmisbaar zijn."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je een Word-tabel invoegt, rijen toevoegt of verwijdert, een koprij opmaakt en kolommen netjes op breedte brengt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten zetten het losse dienstrooster in de Word-simulator om in een strakke tabel, voegen de vrijdagdienst toe, markeren de koprij en ordenen de contactlijst netjes."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken met de klas wanneer een tabel in Word volstaat en wanneer je voor rekensommen beter direct naar Excel overstapt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun tabelopmaak aan de hand van de checklist, bekijken eventuele foutmeldingen en bewaren hun resultaat voor Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Tabellen invoegen",
        "tekst": "Via Invoegen → Tabel maak je direct kolommen en rijen voor roosters of contactlijsten."
      },
      {
        "titel": "Extra rijen",
        "tekst": "Klik op Invoegen → Tabel ▾ → + Rij toevoegen als een extra dienst of medewerker moet worden opgenomen."
      },
      {
        "titel": "Liggend papier & voettekst",
        "tekst": "Zet brede dienstroosters via Indeling op Liggend en voeg bij Invoegen een voettekst toe zodat afdeling en versie op elke pagina staan."
      }
    ],
    "docenttips": "Waarschuw studenten expliciet tegen het uitlijnen van kolommen met tientallen spaties; laat ze direct het verschil zien zodra één naam langer wordt.",
    "bpvReflectie": [
      "Waarom werkt een tabel bij Kinderopvang De Kade veel beter voor een dienstrooster dan losse spaties?",
      "Welke gegevens zet je bovenaan in de koprij van een werkoverzicht?"
    ],
    "missions": [
      {
        "id": "n2-word-w3-m1",
        "title": "Opdracht 1: Dienstrooster-tabel invoegen voor Kinderopvang De Kade",
        "engine": "word",
        "briefing": "Voeg op tabblad Invoegen een tabel in voor het weekrooster bij Kinderopvang De Kade en voeg één extra rij toe zodat er minimaal 3 gegevensrijen staan.",
        "hint": "Ga naar Invoegen → Tabel ▾ → 3×3 en klik daarna op \"Tabel ▾ → + Rij toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Roostertabel met 3 kolommen ingevoegd via Invoegen"
          },
          {
            "id": "c2",
            "label": "Extra rij toegevoegd zodat de tabel minimaal 3 gegevensrijen heeft"
          }
        ],
        "config": {
          "docTitle": "Rooster_DeKade.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Weekrooster Kinderopvang De Kade",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Locatie: Amsterdam-Westpoort · Periode: Week 24 (juni 2026)",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Dit rooster geeft per dag aan welke pedagogisch medewerker en stagiair op de groepen staan.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Ruilen van diensten gebeurt altijd in overleg met teamleider Miriam voor donderdag 12:00 uur.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "tableExists",
              "minRows": 2,
              "minCols": 3
            },
            "c2": {
              "type": "tableExists",
              "minRows": 3,
              "minCols": 3
            }
          },
          "completionSummary": "Goed uitgevoerd voor Kinderopvang De Kade (Dienstrooster-tabel invoegen voor Kinderopvang De Kade): daarmee blijven cijfers en werkafspraken strak uitgelijnd in een professionele tabel."
        }
      },
      {
        "id": "n2-word-w3-m2",
        "title": "Opdracht 2: Contactgegevens invullen in de roostertabel",
        "engine": "word",
        "briefing": "Vul in de bestaande tabel bij één van de cellen de groep \"Zeesterren\" in en voeg via Invoegen → Tabel ▾ → + Rij toevoegen een extra rij toe voor de vrijdagdienst.",
        "hint": "Typ \"Zeesterren\" in een tabelcel (druk op Enter of klik erbuiten) en klik bij Invoegen op \"Tabel ▾ → + Rij toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Groepsnaam \"Zeesterren\" ingevuld in de tabel"
          },
          {
            "id": "c2",
            "label": "Tabel uitgebreid naar minimaal 3 rijen"
          }
        ],
        "config": {
          "docTitle": "Contactlijst_DeKade.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Groepsindeling en bereikbaarheid",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Bij afwezigheid of ziekte bel je voor 07:30 uur de dienstdoende coördinator op de vestiging.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Controleer hieronder of alle groepsnamen en bezettingen voor de vrijdagdienst volledig zijn ingevuld.",
              "style": "normal"
            }
          ],
          "tables": [
            {
              "id": "t1",
              "headers": [
                "Dag",
                "Groep",
                "Medewerker"
              ],
              "rows": [
                [
                  "Maandag",
                  "Dolfijnen",
                  "Amina"
                ],
                [
                  "Dinsdag",
                  "Krabbetjes",
                  "Bram"
                ]
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "tableExists",
              "minRows": 2,
              "minCols": 3,
              "cellIncludes": "zeesterren"
            },
            "c2": {
              "type": "tableExists",
              "minRows": 3,
              "minCols": 3
            }
          },
          "completionSummary": "Goed uitgevoerd voor Kinderopvang De Kade (Contactgegevens invullen in de roostertabel): daarmee blijven cijfers en werkafspraken strak uitgelijnd in een professionele tabel."
        }
      },
      {
        "id": "n2-word-w3-m3",
        "title": "Opdracht 3: Overzicht op liggend papier zetten met voettekst",
        "engine": "word",
        "briefing": "Een breed dienstrooster past beter op een liggende pagina. Zet via \"Indeling\" de afdrukstand op \"Liggend\" en plaats via \"Invoegen\" een voettekst met \"De Kade\".",
        "hint": "Indeling → Liggend, daarna Invoegen → voettekst invullen en opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Afdrukstand op Liggend ingesteld"
          },
          {
            "id": "c2",
            "label": "Voettekst bevat \"De Kade\""
          }
        ],
        "config": {
          "docTitle": "BreedRooster_DeKade.docx",
          "initialTab": "indeling",
          "blocks": [
            {
              "id": "b1",
              "text": "Totaaloverzicht week 24 — Kinderopvang De Kade",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "In dit weekoverzicht staan de openingstijden, groepsbezetting en achterwacht per locatie naast elkaar.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Omdat het overzicht vijf werkdagen en vier groepen bevat, is liggende afdrukstand nodig voor de kantineprint.",
              "style": "normal"
            }
          ],
          "tables": [
            {
              "id": "t1",
              "headers": [
                "Groep",
                "Ma",
                "Di"
              ],
              "rows": [
                [
                  "Zeesterren",
                  "08:00",
                  "08:30"
                ]
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "orientation": "landscape"
            },
            "c2": {
              "type": "headerFooter",
              "footerIncludes": "de kade"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Kinderopvang De Kade (Overzicht op liggend papier zetten met voettekst): zo sluit de pagina-indeling netjes aan op print- en rapportage-eisen zonder afgeknipte tekst of tabellen."
        }
      }
    ]
  },
  {
    "id": "n2-word-w4",
    "level": 2,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 4,
    "isExam": false,
    "title": "Afbeeldingen plaatsen, bijsnijden en opslaan als PDF",
    "subtitle": "Een veiligheidsinstructie met foto, tekstterugloop, koptekst en papierloze PDF-export maken bij Bouwbedrijf Noordzee",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 1.2",
      "MO-110 1.3",
      "MO-110 5.1"
    ],
    "digCompRefs": [
      "3.2 (Niveau A)",
      "4.4 (Niveau A)"
    ],
    "leerdoelen": [
      "Plaatst een relevante werkplekfoto in Word met beschrijvende alt-tekst en passende tekstterugloop (Vierkant).",
      "Voegt een zakelijke kop- en voettekst met paginanummering toe aan een veiligheidsdocument.",
      "Voegt een handmatig pagina-einde in en exporteert het definitieve document als lay-outvaste PDF om dubbel printen te vermijden."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een veiligheidsbrief van Bouwbedrijf Noordzee waarin een verschoven foto de tekst half bedekt en bespreken waarom digitale PDF-distributie zowel fouten als papier bespaart."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert tekstterugloop (Vierkant/Boven en onder), bijsnijden, kop- en voetteksten en het verschil tussen een bewerkbaar .docx-bestand en een definitieve PDF."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Word-simulator plaatsen en positioneren studenten de PBM-veiligheidsfoto met juiste tekstterugloop, richten koptekst en paginanummers in en exporteren het eindbestand naar PDF."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken waarom je een handleiding voor collega’s of klanten als PDF verstuurt en hoe digitaal aanleveren op stage het papierverbruik terugdringt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle vier onderdelen in de simulator, slaan hun score op en bereiden zich voor op de Word-praktijkproef van Week 5."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Alt-tekst",
        "tekst": "Beschrijf kort wat er op een foto staat zodat mensen met een schermlezer het ook begrijpen."
      },
      {
        "titel": "Tekstterugloop",
        "tekst": "Kies \"Vierkant\" of \"Dicht op tekst\" zodat tekst netjes langs de afbeelding loopt."
      },
      {
        "titel": "Papierloos als PDF",
        "tekst": "Exporteren als PDF voorkomt printen en behoudt exact jouw opmaak."
      }
    ],
    "docenttips": "Laat zien dat “In tekstregel” de afbeelding als grote letter behandelt terwijl “Vierkant” tekst eromheen laat lopen; dit verklaart voor studenten waarom afbeeldingen vaak “springen”.",
    "bpvReflectie": [
      "Waarom is het toevoegen van alt-tekst belangrijk voor toegankelijke veiligheidsinstructies bij Bouwbedrijf Noordzee?",
      "Welke milieuvriendelijke winst levert digitaal delen als PDF op ten opzichte van uitprinten?"
    ],
    "missions": [
      {
        "id": "n2-word-w4-m1",
        "title": "Opdracht 1: Veiligheidsfoto invoegen met tekstterugloop Vierkant",
        "engine": "word",
        "briefing": "Voeg op tabblad Invoegen een afbeelding in voor de helmplicht bij Bouwbedrijf Noordzee, zet de tekstterugloop op \"Vierkant\" en vul een duidelijke alt-tekst (≥10 tekens) in.",
        "hint": "Invoegen → Afbeelding invoegen, vul daarna onderaan de alt-tekst in en kies \"Vierkant\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Afbeelding voorzien van duidelijke alt-tekst (≥10 tekens)"
          },
          {
            "id": "c2",
            "label": "Tekstterugloop ingesteld op Vierkant"
          }
        ],
        "config": {
          "docTitle": "Veiligheid_Noordzee.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Veiligheidsinstructie bouwplaats Noordzee",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Op het volledige bouwterrein van Bouwbedrijf Noordzee geldt een verplichte helm- en veiligheidsschoenenzone.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Bezoekers en nieuwe stagiairs melden zich altijd eerst bij de uitvoerder in de bouwkeet voor instructie en PBM-uitgifte.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Plaats hieronder de veiligheidsfoto met duidelijke alt-tekst zodat ook collega’s met een schermlezer de instructie begrijpen.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "imageAltText",
              "minLength": 10
            },
            "c2": {
              "type": "imageAltText",
              "minLength": 0,
              "wrap": "square"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bouwbedrijf Noordzee (Veiligheidsfoto invoegen met tekstterugloop Vierkant): zo voldoet het document aan digitale toegankelijkheid (WCAG) voor collega’s en klanten met een schermlezer."
        }
      },
      {
        "id": "n2-word-w4-m2",
        "title": "Opdracht 2: Koptekst, voettekst en paginanummers instellen",
        "engine": "word",
        "briefing": "Voorzie de bouwplaatsinstructie via tabblad Invoegen van een koptekst met \"Noordzee\", een voettekst met \"Veiligheid\" en schakel paginanummering in.",
        "hint": "Vul op tabblad Invoegen zowel koptekst als voettekst in en klik op \"Paginanummer\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Koptekst met \"Noordzee\" ingesteld"
          },
          {
            "id": "c2",
            "label": "Voettekst met \"Veiligheid\" en paginanummers actief"
          }
        ],
        "config": {
          "docTitle": "Instructie_Noordzee.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Persoonlijke beschermingsmiddelen (PBM)",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Elke medewerker controleert voor aanvang van de dienst of veiligheidshelm, gehoorbescherming en veiligheidsbril onbeschadigd zijn.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Versleten of beschadigde materialen worden direct kosteloos omgeruild bij het magazijn van vestiging Noordzee.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "headerFooter",
              "headerIncludes": "noordzee"
            },
            "c2": {
              "type": "headerFooter",
              "footerIncludes": "veiligheid",
              "pageNumbers": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bouwbedrijf Noordzee (Koptekst, voettekst en paginanummers instellen): daarmee blijven paginanummers en documentgegevens ook bij losse geprinte pagina’s altijd herkenbaar."
        }
      },
      {
        "id": "n2-word-w4-m3",
        "title": "Opdracht 3: Pagina-einde toevoegen en digitaal als PDF exporteren",
        "engine": "word",
        "briefing": "Voeg op tabblad Invoegen via \"Einden ▾ → Pagina-einde\" een pagina-einde in voor de bijlage en exporteer het document daarna via \"Bestand\" als PDF.",
        "hint": "Klik eerst bij Invoegen op \"Einden ▾ → Pagina-einde\" en ga daarna naar \"Bestand\" → \"Exporteren als PDF\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Handmatig pagina-einde ingevoegd"
          },
          {
            "id": "c2",
            "label": "Document digitaal opgeslagen als PDF"
          }
        ],
        "config": {
          "docTitle": "PBM_Noordzee_2026.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "Veiligheidsregels en controlelijst",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "1. Houd vluchtwegen en nooduitgangen rond de werkplaats altijd volledig vrij van pallets en gereedschap.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "2. Meld onveilige situaties of bijna-ongevallen dezelfde werkdag via het veiligheidsformulier bij de uitvoerder.",
              "style": "normal"
            },
            {
              "id": "b4",
              "text": "Op de volgende pagina begint de aftekenlijst voor nieuwe medewerkers en BPV-stagiairs.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "layout",
              "hasPageBreak": true
            },
            "c2": {
              "type": "formsProtection",
              "exportedPdf": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bouwbedrijf Noordzee (Pagina-einde toevoegen en digitaal als PDF exporteren): zo sluit de pagina-indeling netjes aan op print- en rapportage-eisen zonder afgeknipte tekst of tabellen."
        }
      }
    ]
  },
  {
    "id": "n2-word-w5",
    "level": 2,
    "onderdeel": "word",
    "onderdeelLabel": "Microsoft Word",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Word Niveau 2: Stageverslag verzendklaar maken",
    "subtitle": "Een compleet stageverslag met koppen, tabel, afbeelding, paginanummers en PDF-export afronden voor BPV-inlevering",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-110 1.3",
      "MO-110 2.2",
      "MO-110 3.1"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.4 (Niveau A)"
    ],
    "leerdoelen": [
      "Structureert een stageverslag zelfstandig met gecentreerde Titel, Kop 1-stijl en een duidelijke opsomming van werkzaamheden.",
      "Voegt een overzichtelijke BPV-urentabel in en voorziet de werkplekfoto van toegankelijke alt-tekst.",
      "Rondt het stageverslag verzendklaar af met zakelijke koptekst, paginanummering en lay-outvaste PDF-export (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "De docent introduceert de Praktijkproef Word Niveau 2: een ruw BPV-stageverslag moet binnen de lestijd volledig verzendklaar worden gemaakt volgens de eisen van de stagebegeleider."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "We herhalen kort de beoordelingscriteria van de Praktijkproef: alle opmaakstappen worden live gecontroleerd en voor het certificaat geldt de slaagnorm van ≥ 80%."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten geconcentreerd en zelfstandig door de opdrachten van de Praktijkproef in de Word-simulator: koppen, lijsten, urentabel, foto met terugloop, koptekst en PDF-export."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afronding benoemen studenten welke Word-vaardigheid hen het meeste tijd gaat besparen bij schoolverslagen en welk punt ze in Niveau 3 verder willen ontwikkelen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten met een score van ≥ 80% vullen hun naam in op het certificaatscherm, printen of bewaren het A4 PDF-certificaat en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 Word",
        "tekst": "Combineer alle vaardigheden uit week 1–4: koppen, opsomming, tabel, afbeelding met alt-tekst, paginanummers en PDF."
      },
      {
        "titel": "Lint-pad stijlen & opsomming",
        "tekst": "Selecteer een regel en kies Start → Stijlen (Titel of Kop 1) of Start → Lijsten ▾ → Opsomming. Gebruik Ctrl+B voor vet en Ctrl+Z als je een stap wilt terugdraaien."
      },
      {
        "titel": "Invoegen & PDF-export",
        "tekst": "Voeg tabellen, afbeeldingen en paginanummers in via tabblad Invoegen. Exporteer je eindverslag via Bestand → Exporteren als PDF zodat de opmaak vaststaat."
      }
    ],
    "docenttips": "Plan de laatste 10 minuten strak zodat ook studenten die één extra poging nodig hebben voor de 80%-grens hun PDF-certificaat rustig kunnen opslaan en inleveren.",
    "bpvReflectie": [
      "Welke controlepunten loop je altijd nog even na voordat je een stageverslag inlevert in Canvas?",
      "Welke Word-functie bespaart jou op je stage de meeste tijd?"
    ],
    "missions": [
      {
        "id": "n2-word-w5-m1",
        "title": "Praktijkproef 1: Stageverslag structureren met Titel, Kop 1 en opsomming",
        "engine": "word",
        "briefing": "Geef je BPV-stageverslag een professionele opbouw: maak alinea 1 \"Titel\" (gecentreerd), alinea 2 \"Kop 1\" en zet je stagewerkzaamheden in alinea 3 als opsomming.",
        "hint": "Gebruik op tabblad Start de stijlen (Titel, Kop 1), Centreren (alinea 1) en Lijsten ▾ → Opsomming (alinea 3).",
        "checklist": [
          {
            "id": "c1",
            "label": "Alinea 1 opgemaakt als Titel"
          },
          {
            "id": "c4",
            "label": "Alinea 1 gecentreerd"
          },
          {
            "id": "c2",
            "label": "Hoofdstukkop ingesteld als Kop 1 (alinea 2)"
          },
          {
            "id": "c3",
            "label": "Werkzaamheden als opsomming opgemaakt (alinea 3)"
          }
        ],
        "config": {
          "docTitle": "Stageverslag_N2_Definitief.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "BPV-Stageverslag MBO Niveau 2",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "1. Overzicht van mijn taken",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Klanten ontvangen, bestellingen verwerken en magazijn bijhouden",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "blockStyle",
              "blockId": "b1",
              "style": "title"
            },
            "c4": {
              "type": "blockProp",
              "blockId": "b1",
              "prop": "align",
              "value": "center"
            },
            "c2": {
              "type": "blockStyle",
              "blockId": "b2",
              "style": "heading1"
            },
            "c3": {
              "type": "blockProp",
              "blockId": "b3",
              "prop": "list",
              "value": "bullet"
            }
          },
          "completionSummary": "Sterke basis! Met echte Word-stijlen en een opsomming is je stageverslag direct overzichtelijk voor je praktijkopleider."
        }
      },
      {
        "id": "n2-word-w5-m2",
        "title": "Praktijkproef 2: Urentabel en toegankelijke werkplekfoto toevoegen",
        "engine": "word",
        "briefing": "Voeg op tabblad Invoegen een tabel in voor je BPV-uren en voeg een afbeelding toe met een duidelijke alt-tekst van minimaal 10 tekens.",
        "hint": "Invoegen → Tabel ▾ → 3×3 + Afbeelding invoegen, vul daarna de alt-tekst in.",
        "checklist": [
          {
            "id": "c1",
            "label": "BPV-tabel ingevoegd"
          },
          {
            "id": "c2",
            "label": "Werkplekfoto voorzien van alt-tekst (≥10 tekens)"
          }
        ],
        "config": {
          "docTitle": "Stageverslag_N2_Definitief.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "2. Stage-uren en werkplek",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "Tijdens mijn BPV-periode bij het leerbedrijf houd ik wekelijks mijn gewerkte uren, taken en begeleidingsmomenten bij.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Een overzichtelijke urentabel en een toegankelijke werkplekfoto helpen mijn praktijkopleider en SLB-docent om mijn voortgang snel te beoordelen.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "tableExists",
              "minRows": 2,
              "minCols": 3
            },
            "c2": {
              "type": "imageAltText",
              "minLength": 10
            }
          },
          "completionSummary": "Mooi gedaan! Een duidelijke urentabel en toegankelijke alt-tekst maken je BPV-document professioneel en inclusief."
        }
      },
      {
        "id": "n2-word-w5-m3",
        "title": "Praktijkproef 3: Paginanummers en verzendklare PDF-export",
        "engine": "word",
        "briefing": "Zet koptekst \"BPV Westpoort\" en paginanummers aan via Invoegen en exporteer je definitieve stageverslag via Bestand als PDF.",
        "hint": "Invoegen → koptekst + paginanummer, daarna Bestand → Exporteren als PDF.",
        "checklist": [
          {
            "id": "c1",
            "label": "Koptekst \"BPV Westpoort\" en paginanummers ingeschakeld"
          },
          {
            "id": "c2",
            "label": "Stageverslag opgeslagen als PDF"
          }
        ],
        "config": {
          "docTitle": "Stageverslag_BPV_N2.docx",
          "initialTab": "invoegen",
          "blocks": [
            {
              "id": "b1",
              "text": "3. Evaluatie en handtekening praktijkopleider",
              "style": "heading1"
            },
            {
              "id": "b2",
              "text": "In deze eindparagraaf vat ik samen welke Microsoft 365-vaardigheden ik op de werkvloer heb toegepast en welke ontwikkelpunten ik meeneem.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Na akkoord van de praktijkopleider lever ik het definitieve stageverslag als onbewerkbaar PDF-bestand in via Canvas.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "headerFooter",
              "headerIncludes": "bpv",
              "pageNumbers": true
            },
            "c2": {
              "type": "formsProtection",
              "exportedPdf": true
            }
          },
          "completionSummary": "Verzendklaar! Met koptekst, paginanummers en een PDF-export blijft je opmaak op elk apparaat exact gelijk."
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
