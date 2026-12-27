(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-excel-w1",
    "level": 4,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 1,
    "isExam": false,
    "title": "Geneste logica met ALS, EN, OF, SOM.ALS.VOORWAARDEN en AANTAL.ALS.VOORWAARDEN",
    "subtitle": "Complexe bonus- en kortingsregels met meerdere voorwaarden opbouwen en dynamisch toetsen voor Groothandel Vers & Co",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-211 3.1"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "5.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Bouwt geneste =ALS-formules gecombineerd met =EN voor meerlagige bonusregels en voert deze foutloos door.",
      "Analyseert verkoopdata op meerdere criteria tegelijk met =SOM.ALS.VOORWAARDEN (SUMIFS) en =AANTAL.ALS.VOORWAARDEN (COUNTIFS).",
      "Combineert geneste =ALS en =OF voor flexibele kortingsregels en controleert grenswaarden over alle klantrijen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Groothandel Vers & Co hanteert een staffelbonus die afhangt van zowel regio, omzetdrempel als klanttevredenheid; losse ALS-formules schieten tekort."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent ontleedt de syntaxis van ALS+EN/OF, ALS.VOORWAARDEN (IFS) en de argumentvolgorde van SOM.ALS.VOORWAARDEN (optelbereik staat vooraan!)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Excel-simulator de volledige bonus- en regioberekening met geneste ALS/EN/OF en meervoudige criteria-optellingen in NL- of EN-formules."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We testen bewust randgevallen (precies € 10.000 omzet: `>=` vs `>`) en bespreken waarom grenswaarde-audits essentieel zijn in financiële modellen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle logische formules op grenswaarden en foutcodes en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-211 Geneste logica (EN)",
        "tekst": "=ALS(EN(B2>=1000;C2>=8);\"Bonus\";\"Geen\") toetst of aan beide voorwaarden tegelijk wordt voldaan."
      },
      {
        "titel": "Meerdere criteria",
        "tekst": "=SOM.ALS.VOORWAARDEN(C2:C5;A2:A5;\"Noord\";B2:B5;\">=10\") en =AANTAL.ALS.VOORWAARDEN(...)."
      },
      {
        "titel": "Flexibele keuze met ALS + OF",
        "tekst": "Met =ALS(OF(A2=\"VIP\";B2>=500);\"Korting\";\"Standaard\") geldt de regeling zodra minimaal één voorwaarde waar is."
      }
    ],
    "docenttips": "Wijs op de meest voorkomende MO-211-vergissing: bij SOM.ALS staat het optelbereik achteraan, maar bij SOM.ALS.VOORWAARDEN staat het optelbereik helemaal vooraan!",
    "bpvReflectie": [
      "Wanneer kies je bij Groothandel Vers & Co voor SOM.ALS.VOORWAARDEN in plaats van geneste ALS-formules?",
      "Hoe voorkom je dat geneste formules onleesbaar worden voor collega’s die jouw model overnemen?"
    ],
    "missions": [
      {
        "id": "n4-excel-w1-m1",
        "title": "Opdracht 1: Bonusregeling bouwen met geneste ALS en EN (MO-211)",
        "engine": "excel",
        "briefing": "Bij Groothandel Vers & Co krijgt een verkoper alleen een bonus als de omzet (kolom B) minstens 1000 is ÉN de klantscore (kolom C) minstens 8 bedraagt. Bouw in cel D2 een geneste ALS- en EN-formule die \"Bonus\" toont als aan beide eisen wordt voldaan en anders \"Geen\", en voer deze door naar D3.",
        "hint": "Combineer =ALS(EN(eis1; eis2); \"als_waar\"; \"als_onwaar\") (of Engels IF + AND) en voer daarna door naar D3.",
        "checklist": [
          {
            "id": "c1",
            "label": "Cel D2 combineert ALS + EN (\"Bonus\")"
          },
          {
            "id": "c2",
            "label": "Doorgevoerd naar D3 (\"Geen\")"
          }
        ],
        "config": {
          "sheetName": "Bonusmodel",
          "rows": 5,
          "cols": 4,
          "selectedCell": "D2",
          "cells": {
            "A1": {
              "raw": "Accountmanager",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "C1": {
              "raw": "Klantscore",
              "header": true
            },
            "D1": {
              "raw": "Bonus",
              "header": true
            },
            "A2": {
              "raw": "Nadia"
            },
            "B2": {
              "raw": 1450
            },
            "C2": {
              "raw": 8.5
            },
            "D2": {
              "raw": ""
            },
            "A3": {
              "raw": "Koen"
            },
            "B3": {
              "raw": 1200
            },
            "C3": {
              "raw": 7.4
            },
            "D3": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "IF",
                "AND"
              ],
              "expectedValue": "Bonus"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D3",
              "requiredFunctions": [
                "IF",
                "AND"
              ],
              "expectedValue": "Geen"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Bonusregeling bouwen met geneste ALS en EN): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n4-excel-w1-m2",
        "title": "Opdracht 2: Multi-criteria analyse met SOM.ALS.VOORWAARDEN & AANTAL.ALS.VOORWAARDEN",
        "engine": "excel",
        "briefing": "Analyseer de omzet voor regio \"Noord\" (kolom A) binnen categorie \"Vers\" (kolom B): bereken in cel D6 de totale omzet (kolom C) met SOM.ALS.VOORWAARDEN en tel in cel D7 het aantal orders dat aan beide criteria voldoet met AANTAL.ALS.VOORWAARDEN.",
        "hint": "Let op de volgorde: bij =SOM.ALS.VOORWAARDEN(optelbereik; bereik1; criterium1; bereik2; criterium2) staat het optelbereik vooraan; bij AANTAL.ALS.VOORWAARDEN begin je direct met bereik1.",
        "checklist": [
          {
            "id": "c1",
            "label": "Omzet Noord + Vers in D6 via SOM.ALS.VOORWAARDEN (uitkomst 950)"
          },
          {
            "id": "c2",
            "label": "Aantal Noord + Vers in D7 via AANTAL.ALS.VOORWAARDEN (uitkomst 2)"
          }
        ],
        "config": {
          "sheetName": "MultiCriteria",
          "rows": 7,
          "cols": 4,
          "selectedCell": "D6",
          "cells": {
            "A1": {
              "raw": "Regio",
              "header": true
            },
            "B1": {
              "raw": "Categorie",
              "header": true
            },
            "C1": {
              "raw": "Omzet",
              "header": true
            },
            "D1": {
              "raw": "Uitkomst",
              "header": true
            },
            "A2": {
              "raw": "Noord"
            },
            "B2": {
              "raw": "Vers"
            },
            "C2": {
              "raw": 550
            },
            "A3": {
              "raw": "Noord"
            },
            "B3": {
              "raw": "Droog"
            },
            "C3": {
              "raw": 300
            },
            "A4": {
              "raw": "Noord"
            },
            "B4": {
              "raw": "Vers"
            },
            "C4": {
              "raw": 400
            },
            "A5": {
              "raw": "West"
            },
            "B5": {
              "raw": "Vers"
            },
            "C5": {
              "raw": 700
            },
            "A6": {
              "raw": "SOM Noord+Vers",
              "header": true
            },
            "D6": {
              "raw": ""
            },
            "A7": {
              "raw": "AANTAL Noord+Vers",
              "header": true
            },
            "D7": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D6",
              "requiredFunctions": [
                "SUMIFS"
              ],
              "expectedValue": 950
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D7",
              "requiredFunctions": [
                "COUNTIFS"
              ],
              "expectedValue": 2
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Multi-criteria analyse met SOM.ALS.VOORWAARDEN & AANTAL.ALS.VOORWAARDEN): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n4-excel-w1-m3",
        "title": "Opdracht 3: Kortingstoets met geneste ALS en OF",
        "engine": "excel",
        "briefing": "Stel in cel C2 de kortingsregeling op met ALS en OF: klanten krijgen \"Korting\" zodra het klanttype (kolom A) gelijk is aan \"VIP\" ÓF het orderbedrag (kolom B) minstens 500 is, en anders \"Standaard\", en voer de formule door naar C3.",
        "hint": "Gebruik het patroon =ALS(OF(voorwaarde1; voorwaarde2); \"als_waar\"; \"als_onwaar\") (of Engels IF + OR) in C2 en voer daarna door naar C3.",
        "checklist": [
          {
            "id": "c1",
            "label": "Cel C2 gebruikt ALS + OF (\"Korting\")"
          },
          {
            "id": "c2",
            "label": "Doorgevoerd naar C3 (\"Standaard\")"
          }
        ],
        "config": {
          "sheetName": "Staffel",
          "rows": 4,
          "cols": 3,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Klanttype",
              "header": true
            },
            "B1": {
              "raw": "Orderbedrag",
              "header": true
            },
            "C1": {
              "raw": "Regeling",
              "header": true
            },
            "A2": {
              "raw": "VIP"
            },
            "B2": {
              "raw": 250
            },
            "C2": {
              "raw": ""
            },
            "A3": {
              "raw": "Regulier"
            },
            "B3": {
              "raw": 180
            },
            "C3": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C2",
              "requiredFunctions": [
                "IF",
                "OR"
              ],
              "expectedValue": "Korting"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C3",
              "requiredFunctions": [
                "IF",
                "OR"
              ],
              "expectedValue": "Standaard"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Kortingstoets met geneste ALS en OF): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n4-excel-w2",
    "level": 4,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 2,
    "isExam": false,
    "title": "Moderne opzoek- en matrixfuncties: X.ZOEKEN, INDEX/VERGELIJKEN en FILTER",
    "subtitle": "Koppelingen tussen order- en klanttabellen bouwen met X.ZOEKEN, INDEX/VERGELIJKEN en dynamische FILTER/SORTEREN-overzichten",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-211 3.2",
      "MO-211 3.4"
    ],
    "digCompRefs": [
      "1.1 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Vervangt kwetsbare VERT.ZOEKEN-formules door flexibele =X.ZOEKEN (XLOOKUP) met nette afhandeling voor niet-gevonden codes.",
      "Bouwt tweezijdige opzoekformules met =INDEX en =VERGELIJKEN (INDEX/MATCH) die ook naar links kunnen zoeken.",
      "Creëert dynamische overzichten met =FILTER, =SORTEREN en =UNIEK die direct meeveranderen met brondata."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Na het invoegen van één nieuwe kolom in de klantentabel gaan alle oude VERT.ZOEKEN-formules kapot; we zien waarom X.ZOEKEN en INDEX/VERGELIJKEN robuuster zijn."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt X.ZOEKEN (incl. foutwaarde-argument), de klassieke INDEX/VERGELIJKEN-combinatie en moderne dynamische matrixfuncties (FILTER, SORTEREN, UNIEK) uit."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Excel-simulator koppelen studenten order- en klanttabellen met X.ZOEKEN en INDEX/VERGELIJKEN en bouwen zij een live gefilterd topklanten-overzicht met FILTER/SORTEREN."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten vergelijken X.ZOEKEN met INDEX/VERGELIJKEN en benoemen wanneer je welke inzet (moderne M365 versus oudere Excel-versies bij externe partners)."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle opzoek- en matrixuitkomsten op foutloze dynamische werking en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "X.ZOEKEN (MO-211)",
        "tekst": "=X.ZOEKEN(zoekwaarde; zoekmatrix; resultaatmatrix; \"Niet gevonden\") zoekt flexibel links én rechts en heeft ingebouwde foutafhandeling."
      },
      {
        "titel": "INDEX / VERGELIJKEN",
        "tekst": "=INDEX(resultaatbereik; VERGELIJKEN(zoekwaarde; zoekbereik; 0)) werkt op elke kolomvolgorde."
      },
      {
        "titel": "Dynamische matrices (FILTER & UNIEK)",
        "tekst": "Met =FILTER(A2:A5; B2:B5>=400) en =UNIEK(C2:C5) bouw je overzichten die automatisch meebewegen met nieuwe brondata."
      }
    ],
    "docenttips": "Laat zien hoe het vierde argument van X.ZOEKEN (`\"Niet gevonden\"`) lelijke `#N/B`-fouten voorkomt zonder een extra ALS.FOUT-schil.",
    "bpvReflectie": [
      "Waarom heeft X.ZOEKEN in moderne Microsoft 365-werkbladen de voorkeur boven het oudere VERT.ZOEKEN?",
      "Wanneer zet je dynamische functies zoals FILTER en UNIEK in voor managementrapportages?"
    ],
    "missions": [
      {
        "id": "n4-excel-w2-m1",
        "title": "Opdracht 1: Klantprijs opzoeken met X.ZOEKEN (incl. fouttekst)",
        "engine": "excel",
        "briefing": "Zoek in cel E2 met X.ZOEKEN (of XLOOKUP) de prijs (C2:C4) op voor de artikelcode in D2 (\"A-20\") in het codebereik A2:A4, met \"Onbekend\" als terugvaltekst. Gebruik dezelfde opbouw in cel E3 voor code \"A-99\" (D3) zodat \"Onbekend\" verschijnt in plaats van #N/B.",
        "hint": "Gebruik =X.ZOEKEN(zoekwaarde; zoekmatrix; resultaatmatrix; \"indien_niet_gevonden\"). Het 4e argument voorkomt #N/B bij onbekende artikelcodes.",
        "checklist": [
          {
            "id": "c1",
            "label": "X.ZOEKEN in E2 vindt 480"
          },
          {
            "id": "c2",
            "label": "X.ZOEKEN in E3 vangt onbekende code netjes af met \"Onbekend\""
          }
        ],
        "config": {
          "sheetName": "XZoeken",
          "rows": 5,
          "cols": 5,
          "selectedCell": "E2",
          "cells": {
            "A1": {
              "raw": "Artikel",
              "header": true
            },
            "B1": {
              "raw": "Naam",
              "header": true
            },
            "C1": {
              "raw": "Prijs",
              "header": true
            },
            "D1": {
              "raw": "Zoek",
              "header": true
            },
            "E1": {
              "raw": "Uitkomst",
              "header": true
            },
            "A2": {
              "raw": "A-10"
            },
            "B2": {
              "raw": "Scanner"
            },
            "C2": {
              "raw": 210
            },
            "D2": {
              "raw": "A-20"
            },
            "E2": {
              "raw": ""
            },
            "A3": {
              "raw": "A-20"
            },
            "B3": {
              "raw": "Labelprinter"
            },
            "C3": {
              "raw": 480
            },
            "D3": {
              "raw": "A-99"
            },
            "E3": {
              "raw": ""
            },
            "A4": {
              "raw": "A-30"
            },
            "B4": {
              "raw": "Terminal"
            },
            "C4": {
              "raw": 690
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "XLOOKUP"
              ],
              "expectedValue": 480
            },
            "c2": {
              "type": "cellFormula",
              "cell": "E3",
              "requiredFunctions": [
                "XLOOKUP"
              ],
              "expectedValue": "Onbekend"
            }
          },
          "completionSummary": "Goed uitgevoerd (Klantprijs opzoeken met X.ZOEKEN (incl. fouttekst)): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n4-excel-w2-m2",
        "title": "Opdracht 2: Klassieke tweezijdige opzoekformule met INDEX en VERGELIJKEN",
        "engine": "excel",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf moet het werkblad rond “Klassieke tweezijdige opzoekformule met INDEX en VERGELIJKEN” betrouwbaar en direct herbruikbaar zijn voor collega’s. Zoek in cel E2 de afdelingsnaam uit kolom A (A2:A4) op die hoort bij kostencode \"K-30\" in kolom C (C2:C4) door de functies INDEX en VERGELIJKEN (of MATCH) te nesten met exacte overeenkomst (0).",
        "hint": "VERT.ZOEKEN kan niet naar links zoeken, maar =INDEX(resultaatbereik; VERGELIJKEN(zoekwaarde; zoekbereik; 0)) wel!",
        "checklist": [
          {
            "id": "c1",
            "label": "Geneste functies INDEX en VERGELIJKEN (MATCH) gebruikt in E2"
          },
          {
            "id": "c2",
            "label": "Juiste afdelingsnaam \"Inkoop\" dynamisch opgezocht (links zoeken)"
          }
        ],
        "config": {
          "sheetName": "IndexMatch",
          "rows": 5,
          "cols": 5,
          "selectedCell": "E2",
          "cells": {
            "A1": {
              "raw": "Afdeling",
              "header": true
            },
            "B1": {
              "raw": "Budget",
              "header": true
            },
            "C1": {
              "raw": "Code",
              "header": true
            },
            "D1": {
              "raw": "Zoek",
              "header": true
            },
            "E1": {
              "raw": "Afdeling",
              "header": true
            },
            "A2": {
              "raw": "Verkoop"
            },
            "B2": {
              "raw": 12000
            },
            "C2": {
              "raw": "K-10"
            },
            "D2": {
              "raw": "K-30"
            },
            "E2": {
              "raw": ""
            },
            "A3": {
              "raw": "Logistiek"
            },
            "B3": {
              "raw": 18000
            },
            "C3": {
              "raw": "K-20"
            },
            "A4": {
              "raw": "Inkoop"
            },
            "B4": {
              "raw": 9500
            },
            "C4": {
              "raw": "K-30"
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "INDEX",
                "MATCH"
              ]
            },
            "c2": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "INDEX",
                "MATCH"
              ],
              "expectedValue": "Inkoop"
            }
          },
          "completionSummary": "Goed uitgevoerd (Klassieke tweezijdige opzoekformule met INDEX en VERGELIJKEN): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n4-excel-w2-m3",
        "title": "Opdracht 3: Dynamisch overzicht met FILTER en UNIEK",
        "engine": "excel",
        "briefing": "Bouw een dynamisch overzicht met matrixfuncties: haal in cel D2 met FILTER alle ordernummers (A2:A5) op waarvan het bedrag (B2:B5) minstens 400 is, en verzamel in cel E2 alle unieke regio’s uit C2:C5 met UNIEK (of UNIQUE).",
        "hint": "Gebruik =FILTER(matrix; voorwaarde) in D2 en =UNIEK(bereik) in E2 zodat de uitkomsten automatisch meeveranderen.",
        "checklist": [
          {
            "id": "c1",
            "label": "FILTER-formule in D2 selecteert hoge orders (ORD-2, ORD-3)"
          },
          {
            "id": "c2",
            "label": "UNIEK-formule in E2 haalt unieke regio’s op (Noord, West)"
          }
        ],
        "config": {
          "sheetName": "Dynamisch",
          "rows": 6,
          "cols": 5,
          "selectedCell": "D2",
          "cells": {
            "A1": {
              "raw": "Order",
              "header": true
            },
            "B1": {
              "raw": "Bedrag",
              "header": true
            },
            "C1": {
              "raw": "Regio",
              "header": true
            },
            "D1": {
              "raw": "Toporders",
              "header": true
            },
            "E1": {
              "raw": "Regio’s",
              "header": true
            },
            "A2": {
              "raw": "ORD-2"
            },
            "B2": {
              "raw": 620
            },
            "C2": {
              "raw": "Noord"
            },
            "D2": {
              "raw": ""
            },
            "E2": {
              "raw": ""
            },
            "A3": {
              "raw": "ORD-1"
            },
            "B3": {
              "raw": 350
            },
            "C3": {
              "raw": "Noord"
            },
            "A4": {
              "raw": "ORD-3"
            },
            "B4": {
              "raw": 480
            },
            "C4": {
              "raw": "West"
            },
            "A5": {
              "raw": "ORD-4"
            },
            "B5": {
              "raw": 190
            },
            "C5": {
              "raw": "West"
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "FILTER"
              ],
              "requiredRefs": [
                "A2",
                "A5",
                "B2",
                "B5"
              ],
              "expectedValue": "ORD-2, ORD-3"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "UNIQUE"
              ],
              "requiredRefs": [
                "C2",
                "C5"
              ],
              "expectedValue": "Noord, West"
            }
          },
          "completionSummary": "Goed uitgevoerd (Dynamisch overzicht met FILTER en UNIEK): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n4-excel-w3",
    "level": 4,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 3,
    "isExam": false,
    "title": "Gegevensvalidatie, formule-gestuurde opmaak en doelzoeken (What-If)",
    "subtitle": "Invoerfouten voorkomen met keuzelijsten en validatieregels, afwijkingen met formule-opmaak markeren en het break-evenpunt berekenen via Doelzoeken",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-211 2.2",
      "MO-211 2.3",
      "MO-211 3.4"
    ],
    "digCompRefs": [
      "4.1 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Configureert gegevensvalidatie (getalbereiken en duidelijke foutmeldingen) om vervuilde invoer direct bij de bron te stoppen.",
      "Berekent doelscenario’s zoals het break-evenpunt nauwkeurig met Doelzoeken (Goal Seek) via Wat-als-analyse.",
      "Berekent periodieke financierings- en maandlasten foutloos met de financiële Excel-functie =BET (PMT)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In een afdelingsmodel staan vier verschillende spellingen van “Amsterdam” (“A’dam”, “amsterdam ”) waardoor alle SOM.ALS-totalen mislopen; gegevensvalidatie voorkomt dit."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert Gegevensvalidatie met keuzelijst en invoerbericht, formule-gestuurde rijmarkering met gemengde $-verwijzing (`=$E2=\"Te laat\"`) en Doelzoeken (What-If)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten beveiligen invoervelden in de Excel-simulator met validatieregels, markeren vertraagde rijen via formule-opmaak en bepalen het break-evenvolume met Doelzoeken."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je een Excel-model “hufterproof” ontwerpt voor collega’s die dagelijks data invoeren maar de onderliggende formules niet kennen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen zowel geldige als geblokkeerde invoer en controleren de Doelzoeken-uitkomst voor Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Gegevensvalidatie (MO-211)",
        "tekst": "Voorkom typefouten door op Gegevens → Gegevensvalidatie in te schakelen."
      },
      {
        "titel": "Doelzoeken (What-If)",
        "tekst": "Laat Excel via Gegevens → Wat-als-analyse ▾ → Doelzoeken automatisch de benodigde invoerwaarde voor jouw doelomzet berekenen."
      },
      {
        "titel": "Financiële termijnberekening (BET / PMT)",
        "tekst": "Bereken vaste maandlasten met =BET(rente; aantal_termijnen; huidige_waarde) (of Engels =PMT); een uitgaande betaling verschijnt negatief."
      }
    ],
    "docenttips": "Bij formule-gestuurde opmaak over een hele rij is het dollarteken alléén voor de kolom (`=$E2`) het sleutelconcept; oefen dit kort klassikaal.",
    "bpvReflectie": [
      "Hoe voorkomt gegevensvalidatie vervuilde dashboards wanneer tien collega’s hetzelfde invulblad gebruiken?",
      "Voor welke bedrijfsvraagstukken (zoals break-even of marge) zet je Doelzoeken in?"
    ],
    "missions": [
      {
        "id": "n4-excel-w3-m1",
        "title": "Opdracht 1: Gegevensvalidatie instellen op een invoerformulier",
        "engine": "excel",
        "briefing": "Binnen jouw afdeling op het leerbedrijf moet het werkblad rond “Gegevensvalidatie instellen op een invoerformulier” betrouwbaar en direct herbruikbaar zijn voor collega’s. Activeer op tabblad Gegevens \"Gegevensvalidatie\" zodat ongeldige uren (buiten het bereik 1–100) worden geblokkeerd, en voer daarna een geldig aantal (36) in cel B2 in.",
        "hint": "Zet eerst \"Gegevensvalidatie\" aan op tabblad Gegevens en typ daarna 36 in cel B2.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gegevensvalidatie geactiveerd op het werkblad"
          },
          {
            "id": "c2",
            "label": "Geldige waarde 36 ingevoerd in B2"
          }
        ],
        "config": {
          "sheetName": "Invoervalidatie",
          "initialTab": "gegevens",
          "validationMin": 1,
          "validationMax": 100,
          "rows": 5,
          "cols": 3,
          "selectedCell": "B2",
          "cells": {
            "A1": {
              "raw": "Medewerker",
              "header": true
            },
            "B1": {
              "raw": "Uren/week",
              "header": true
            },
            "A2": {
              "raw": "J. Vermeer"
            },
            "B2": {
              "raw": ""
            },
            "A3": {
              "raw": "L. Bakker"
            },
            "B3": {
              "raw": 32
            }
          },
          "checks": {
            "c1": {
              "type": "dataValidation",
              "validationType": "number"
            },
            "c2": {
              "type": "cellValue",
              "cell": "B2",
              "expectedValue": 36
            }
          },
          "completionSummary": "Goed uitgevoerd (Gegevensvalidatie instellen op een invoerformulier): zo blokkeer je foutieve of onmogelijke invoer aan de poort voordat een overzicht vervuild raakt."
        }
      },
      {
        "id": "n4-excel-w3-m2",
        "title": "Opdracht 2: Break-evenpunt oplossen met Doelzoeken (What-If)",
        "engine": "excel",
        "briefing": "In cel B5 staat de totaalformule over B2:B4 (nu 140). De directie wil exact 200 bereiken door omzetpost B2 aan te passen. Voer via \"Wat-als-analyse ▾ → Doelzoeken\" de berekening uit voor doelwaarde 200.",
        "hint": "Open tabblad Gegevens, klik op \"Wat-als-analyse ▾ → Doelzoeken\", vul doelwaarde 200 in voor cel B5 door cel B2 aan te passen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Doelzoeken (What-If) uitgevoerd op de omzetprognose"
          },
          {
            "id": "c2",
            "label": "Doelwaarde 200 daadwerkelijk bereikt in totaalcel B5"
          }
        ],
        "config": {
          "sheetName": "BreakEven",
          "initialTab": "gegevens",
          "goalSeekConfig": {
            "targetCell": "B5",
            "targetValue": 200,
            "changingCell": "B2"
          },
          "rows": 6,
          "cols": 2,
          "selectedCell": "B5",
          "cells": {
            "A1": {
              "raw": "Omzetbron",
              "header": true
            },
            "B1": {
              "raw": "Bedrag",
              "header": true
            },
            "A2": {
              "raw": "Abonnementen"
            },
            "B2": {
              "raw": 50
            },
            "A3": {
              "raw": "Losse verkoop"
            },
            "B3": {
              "raw": 60
            },
            "A4": {
              "raw": "Service"
            },
            "B4": {
              "raw": 30
            },
            "A5": {
              "raw": "Totaal",
              "header": true
            },
            "B5": {
              "raw": "=SOM(B2:B4)"
            }
          },
          "checks": {
            "c1": {
              "type": "goalSeek",
              "targetCell": "B5",
              "targetValue": 200
            },
            "c2": {
              "type": "cellValue",
              "cell": "B5",
              "expectedValue": 200
            }
          },
          "completionSummary": "Goed uitgevoerd (Break-evenpunt oplossen met Doelzoeken (What-If)): daarmee bereken je exact het benodigde streefgetal zonder tijdrovend handmatig gokken."
        }
      },
      {
        "id": "n4-excel-w3-m3",
        "title": "Opdracht 3: Maandlast berekenen met financiële functie BET (PMT)",
        "engine": "excel",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf moet het werkblad rond “Maandlast berekenen met financiële functie BET (PMT)” betrouwbaar en direct herbruikbaar zijn voor collega’s. Bereken in cel B5 de afgeronde maandelijkse betaling (2 decimalen) voor de bedrijfsinvestering op basis van maandrente (B2), aantal termijnen (B3) en leenbedrag (B4) met de financiële functie BET (of PMT), eventueel genest in AFRONDEN.",
        "hint": "Gebruik =BET(rente; aantal_termijnen; huidige_waarde) (of =AFRONDEN(BET(...); 2) / Engels PMT). Excel geeft een uitgaande betaling negatief terug (rond -531,85).",
        "checklist": [
          {
            "id": "c1",
            "label": "Financiële functie BET / PMT ingevoerd in cel B5"
          },
          {
            "id": "c2",
            "label": "Maandlast correct berekend op ongeveer -531,85"
          }
        ],
        "config": {
          "sheetName": "Investering",
          "rows": 6,
          "cols": 2,
          "selectedCell": "B5",
          "cells": {
            "A1": {
              "raw": "Parameter",
              "header": true
            },
            "B1": {
              "raw": "Waarde",
              "header": true
            },
            "A2": {
              "raw": "Maandrente"
            },
            "B2": {
              "raw": 0.005,
              "format": "percent"
            },
            "A3": {
              "raw": "Termijnen (mnd)"
            },
            "B3": {
              "raw": 24
            },
            "A4": {
              "raw": "Leenbedrag"
            },
            "B4": {
              "raw": 12000,
              "format": "currency"
            },
            "A5": {
              "raw": "Maandlast",
              "header": true
            },
            "B5": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B5",
              "requiredFunctions": [
                "PMT"
              ]
            },
            "c2": {
              "type": "cellFormula",
              "cell": "B5",
              "requiredFunctions": [
                "PMT"
              ],
              "expectedValue": -531.85,
              "tolerance": 0.5
            }
          },
          "completionSummary": "Goed uitgevoerd (Maandlast berekenen met financiële functie BET (PMT)): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n4-excel-w4",
    "level": 4,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 4,
    "isExam": false,
    "title": "Draaitabellen, slicers, formulecontrole en werkbladbeveiliging",
    "subtitle": "Een interactief managementdashboard bouwen met Draaitabel, gegroepeerde periodes, slicers, formule-audit en beveiligde formulecellen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-211 1.2",
      "MO-211 3.5",
      "MO-211 4.2",
      "MO-211 4.3"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Bouwt een overzichtelijke Draaitabel met SOM-aggregatie en koppelt een interactieve slicer om snel op regio te filteren.",
      "Spoort formulefouten op via formulecontrole, herstelt de totaalformule en vergrendelt formulecellen met werkbladbeveiliging.",
      "Combineert meerdere tekstcellen overzichtelijk met een vast scheidingsteken via =TEKST.COMBINEREN (TEXTJOIN)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "De vestigingsmanager wil met één klik kunnen schakelen tussen regio’s en kwartalen zonder per ongeluk een complexe totaalformule te overschrijven."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat de veldenlijst van Draaitabellen, groeperen, slicers, Formulecontrole (Voorgangers/Afhankelijken) en selectieve werkbladbeveiliging (Geblokkeerd uit op invoercellen) zien."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Excel-simulator bouwen studenten een Draaitabel met kwartaalgroepering en regioslicer, auditen zij een rekenfout en beveiligen zij alle formulecellen van het werkblad."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom je na nieuwe brondata altijd op “Alles vernieuwen” klikt bij een Draaitabel en hoe bladbeveiliging modellen duurzaam betrouwbaar houdt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen hun slicers en proberen een vergrendelde formulecel aan te passen ter controle en slaan Week 4 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Draaitabellen + Slicers (MO-211)",
        "tekst": "Klik op Invoegen → Draaitabel ▾ → Draaitabel — SOM en filter interactief met de Slicer-knoppen."
      },
      {
        "titel": "Werkbladbeveiliging",
        "tekst": "Bescherm kritieke formulecellen via het bladtabblad onderaan (of Controleren) → Blad beveiligen."
      },
      {
        "titel": "Tekstreeksen bundelen (TEKST.COMBINEREN)",
        "tekst": "Met =TEKST.COMBINEREN(\", \"; WAAR; bereik) voeg je tekstcellen samen met een vast scheidingsteken terwijl lege cellen worden overgeslagen."
      }
    ],
    "docenttips": "Benadruk de tweestaps-logica van Excel-beveiliging: eerst de invoercellen ONTGRENDELEN (Geblokkeerd uit), en daarna pas Blad beveiligen aanzetten!",
    "bpvReflectie": [
      "Waarom werkt een Draaitabel met Slicers beter in een directie-overleg dan een statische tabel?",
      "Welke cellen ontgrendel je wél en welke beveilig je juist als je een Excel-dashboard deelt?"
    ],
    "missions": [
      {
        "id": "n4-excel-w4-m1",
        "title": "Opdracht 1: Draaitabel bouwen en interactief filteren met Slicer",
        "engine": "excel",
        "briefing": "Binnen jouw afdeling op het leerbedrijf moet het werkblad rond “Draaitabel bouwen en interactief filteren met Slicer” betrouwbaar en direct herbruikbaar zijn voor collega’s. Bouw op tabblad Invoegen via \"Draaitabel ▾ → Draaitabel — SOM\" een draaitabel over de regionale afdelingscijfers (Regio, Afdeling, Omzet, Aantal) en klik daarna op de Slicer-knop \"West\" om direct in te zoomen op regio West.",
        "hint": "Invoegen → Draaitabel ▾ → Draaitabel — SOM, bekijk eventueel de Draaitabelvelden en klik op Slicer \"West\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Draaitabel met SOM-aggregatie aangemaakt"
          },
          {
            "id": "c2",
            "label": "Slicer gefilterd op regio \"West\""
          }
        ],
        "config": {
          "sheetName": "DashboardData",
          "initialTab": "invoegen",
          "rows": 8,
          "cols": 4,
          "selectedCell": "A1",
          "cells": {
            "A1": {
              "raw": "Regio",
              "header": true
            },
            "B1": {
              "raw": "Afdeling",
              "header": true
            },
            "C1": {
              "raw": "Omzet",
              "header": true
            },
            "D1": {
              "raw": "Aantal",
              "header": true
            },
            "A2": {
              "raw": "West"
            },
            "B2": {
              "raw": "Groothandel"
            },
            "C2": {
              "raw": 4200,
              "format": "currency"
            },
            "D2": {
              "raw": 18
            },
            "A3": {
              "raw": "Noord"
            },
            "B3": {
              "raw": "Retail"
            },
            "C3": {
              "raw": 3100,
              "format": "currency"
            },
            "D3": {
              "raw": 24
            },
            "A4": {
              "raw": "West"
            },
            "B4": {
              "raw": "Zakelijk"
            },
            "C4": {
              "raw": 2800,
              "format": "currency"
            },
            "D4": {
              "raw": 12
            },
            "A5": {
              "raw": "Zuid"
            },
            "B5": {
              "raw": "Service"
            },
            "C5": {
              "raw": 1950,
              "format": "currency"
            },
            "D5": {
              "raw": 15
            },
            "A6": {
              "raw": "Noord"
            },
            "B6": {
              "raw": "Groothandel"
            },
            "C6": {
              "raw": 3650,
              "format": "currency"
            },
            "D6": {
              "raw": 19
            },
            "A7": {
              "raw": "West"
            },
            "B7": {
              "raw": "Service"
            },
            "C7": {
              "raw": 2450,
              "format": "currency"
            },
            "D7": {
              "raw": 14
            }
          },
          "checks": {
            "c1": {
              "type": "pivot",
              "agg": "SUM"
            },
            "c2": {
              "type": "pivot",
              "slicerValue": "west"
            }
          },
          "completionSummary": "Goed uitgevoerd (Draaitabel bouwen en interactief filteren met Slicer): daarmee vat je grote datasets foutloos samen zonder handmatig overtypen of dubbeltellingen."
        }
      },
      {
        "id": "n4-excel-w4-m2",
        "title": "Opdracht 2: Formule-audit en werkbladbeveiliging inschakelen",
        "engine": "excel",
        "briefing": "In cel B5 staat een foutieve deling door nul (#DEEL/0!). Herstel cel B5 naar een SOM-formule die de drie kostenposten (B2:B4) optelt en schakel daarna op tabblad \"Controleren\" de knop \"Blad beveiligen\" in.",
        "hint": "Herstel B5 eerst met =SOM(begin:eind) voordat je het blad beveiligt, want beveiligde cellen kun je daarna niet meer overschrijven!",
        "checklist": [
          {
            "id": "c1",
            "label": "Fout in B5 hersteld naar een SOM-formule (uitkomst 900)"
          },
          {
            "id": "c2",
            "label": "Werkbladbeveiliging geactiveerd"
          }
        ],
        "config": {
          "sheetName": "BeveiligdBlad",
          "rows": 6,
          "cols": 2,
          "selectedCell": "B5",
          "cells": {
            "A1": {
              "raw": "Post",
              "header": true,
              "locked": true
            },
            "B1": {
              "raw": "Bedrag",
              "header": true,
              "locked": true
            },
            "A2": {
              "raw": "IT"
            },
            "B2": {
              "raw": 300
            },
            "A3": {
              "raw": "Huisvesting"
            },
            "B3": {
              "raw": 400
            },
            "A4": {
              "raw": "Opleiding"
            },
            "B4": {
              "raw": 200
            },
            "A5": {
              "raw": "Totaal",
              "header": true,
              "locked": true
            },
            "B5": {
              "raw": "=B2/0",
              "locked": true
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B5",
              "requiredFunctions": [
                "SUM"
              ],
              "expectedValue": 900
            },
            "c2": {
              "type": "sheetProtected"
            }
          },
          "completionSummary": "Goed uitgevoerd (Formule-audit en werkbladbeveiliging inschakelen): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n4-excel-w4-m3",
        "title": "Opdracht 3: Tekst samenvoegen met scheidingsteken via TEKST.COMBINEREN",
        "engine": "excel",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf moet het werkblad rond “Tekst samenvoegen met scheidingsteken via TEKST.COMBINEREN” betrouwbaar en direct herbruikbaar zijn voor collega’s. Combineer in cel D2 de drie afdelingsnamen uit A2:A4 tot één leesbare reeks gescheiden door een komma-spatie (\", \") met de functie TEKST.COMBINEREN (of TEXTJOIN), waarbij lege cellen worden overgeslagen.",
        "hint": "Gebruik het patroon =TEKST.COMBINEREN(scheidingsteken; leeg_negeren; bereik) met \", \" en WAAR (of Engels TEXTJOIN met TRUE).",
        "checklist": [
          {
            "id": "c1",
            "label": "Functie TEKST.COMBINEREN / TEXTJOIN gebruikt in cel D2"
          },
          {
            "id": "c2",
            "label": "Uitkomst in D2 vormt exact \"Inkoop, Verkoop, HR\""
          }
        ],
        "config": {
          "sheetName": "Labels",
          "rows": 5,
          "cols": 4,
          "selectedCell": "D2",
          "cells": {
            "A1": {
              "raw": "Afdeling",
              "header": true
            },
            "D1": {
              "raw": "Samengevat",
              "header": true
            },
            "A2": {
              "raw": "Inkoop"
            },
            "D2": {
              "raw": ""
            },
            "A3": {
              "raw": "Verkoop"
            },
            "A4": {
              "raw": "HR"
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "TEXTJOIN"
              ]
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "TEXTJOIN"
              ],
              "expectedValue": "Inkoop, Verkoop, HR"
            }
          },
          "completionSummary": "Goed uitgevoerd (Tekst samenvoegen met scheidingsteken via TEKST.COMBINEREN): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n4-excel-w5",
    "level": 4,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Excel Niveau 4 (MO-211 Expert): Interactief managementdashboard",
    "subtitle": "Een beslissingsmodel afronden met X.ZOEKEN, geneste voorwaarden, gegevensvalidatie, Doelzoeken, Draaitabel met slicer en bladbeveiliging",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-211 1.2",
      "MO-211 2.2",
      "MO-211 3.2",
      "MO-211 4.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Combineert =X.ZOEKEN met een geneste =ALS/=EN-beslisregel om productmarges automatisch in een managementmodel te beoordelen.",
      "Waarborgt invoerkwaliteit met gegevensvalidatie en berekent het vereiste break-evenvolume zelfstandig met Doelzoeken.",
      "Rondt een managementdashboard af met Draaitabel, interactieve Slicer en werkbladbeveiliging tegen overschrijven (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Excel Niveau 4 (MO-211 Expert): als financieel of operationeel analist lever je een foutloos, beveiligd managementdashboard op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt het MO-211 Expert-toetskader: echte formule-AST-validatie, dynamische Draaitabel+slicer, beveiligde formules en de slaagnorm van ≥ 80% voor het PDF-certificaat."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan het geïntegreerde managementdashboard in de Excel-simulator tot alle Expert-checks op groen staan."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken studenten welke Expert-functie hun analytische mogelijkheden het meest vergroot richting hbo of een middenkaderfunctie."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% op de MO-211 Excel Expert-praktijkproef vullen studenten hun naam in, bewaren of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-211 Expert Praktijkproef",
        "tekst": "Combineer X.ZOEKEN, geneste ALS/EN, gegevensvalidatie, Doelzoeken, Draaitabel + Slicer en werkbladbeveiliging."
      },
      {
        "titel": "X.ZOEKEN & geneste ALS/EN",
        "tekst": "Gebruik =X.ZOEKEN(...) voor flexibele opzoekacties en combineer =ALS(EN(...);...;...) met F4 ($-tekens) voor foutloze beslisregels."
      },
      {
        "titel": "Validatie, Doelzoeken & Draaitabel",
        "tekst": "Stel op Gegevens zowel Gegevensvalidatie als Wat-als-analyse → Doelzoeken in, bouw een Draaitabel met Slicer en sluit af met werkbladbeveiliging."
      }
    ],
    "docenttips": "Tip voor de praktijkproef: schakel de werkbladbeveiliging pas als allerlaatste stap in, nadat X.ZOEKEN, Doelzoeken en de Draaitabel volledig geverifieerd zijn.",
    "bpvReflectie": [
      "Hoe presenteer je een interactief Excel-managementdashboard overtuigend aan een directieteam?",
      "Welke controles bouw je altijd in om stille rekenfouten in een beslissingsmodel uit te sluiten?"
    ],
    "missions": [
      {
        "id": "n4-excel-w5-m1",
        "title": "Praktijkproef MO-211 (1): X.ZOEKEN en geneste ALS/EN beslisregel",
        "engine": "excel",
        "briefing": "Zoek in cel D2 met X.ZOEKEN de marge (%) uit B2:B4 op voor productcode \"P-02\" (in A2:A4). Bouw daarnaast in cel E2 een geneste ALS- en EN-formule voor product P-02 (rij 3): toon \"Promoten\" als de marge (B3) minstens 30 is ÉN de voorraad (C3) minstens 10, en anders \"Behouden\".",
        "hint": "Gebruik =X.ZOEKEN(zoekwaarde; zoekmatrix; resultaatmatrix) in D2 en =ALS(EN(eis1; eis2); \"als_waar\"; \"als_onwaar\") in E2.",
        "checklist": [
          {
            "id": "c1",
            "label": "X.ZOEKEN in D2 vindt 35"
          },
          {
            "id": "c2",
            "label": "ALS + EN in E2 geeft \"Promoten\""
          }
        ],
        "config": {
          "sheetName": "Beslismodel_MO211",
          "rows": 5,
          "cols": 5,
          "selectedCell": "D2",
          "cells": {
            "A1": {
              "raw": "Product",
              "header": true
            },
            "B1": {
              "raw": "Marge%",
              "header": true
            },
            "C1": {
              "raw": "Voorraad",
              "header": true
            },
            "D1": {
              "raw": "Marge P-02",
              "header": true
            },
            "E1": {
              "raw": "Advies P-02",
              "header": true
            },
            "A2": {
              "raw": "P-01"
            },
            "B2": {
              "raw": 22
            },
            "C2": {
              "raw": 15
            },
            "D2": {
              "raw": ""
            },
            "E2": {
              "raw": ""
            },
            "A3": {
              "raw": "P-02"
            },
            "B3": {
              "raw": 35
            },
            "C3": {
              "raw": 18
            },
            "A4": {
              "raw": "P-03"
            },
            "B4": {
              "raw": 18
            },
            "C4": {
              "raw": 5
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "XLOOKUP"
              ],
              "expectedValue": 35
            },
            "c2": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "IF",
                "AND"
              ],
              "expectedValue": "Promoten"
            }
          },
          "completionSummary": "MO-211 Expert analyse! Met X.ZOEKEN en geneste ALS/EN-regels automatiseer je complexe managementbeslissingen zonder foutgevoelig handwerk."
        }
      },
      {
        "id": "n4-excel-w5-m2",
        "title": "Praktijkproef MO-211 (2): Gegevensvalidatie en Doelzoeken uitvoeren",
        "engine": "excel",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf moet het werkblad rond “Praktijkproef MO-211 (2): Gegevensvalidatie en Doelzoeken uitvoeren” betrouwbaar en direct herbruikbaar zijn voor collega’s. Beveilig het prognosemodel tegen ongeldige getalinvoer (geldig bereik 1–100) met gegevensvalidatie en reken vervolgens automatisch terug welke online omzet in cel B2 nodig is om in totaalcel B5 exact de doelomzet van 250 te behalen.",
        "hint": "Beide functies staan op tabblad Gegevens: zet Gegevensvalidatie aan en voer Wat-als-analyse ▾ → Doelzoeken uit zodat cel B5 naar 250 rekent via cel B2.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gegevensvalidatie actief"
          },
          {
            "id": "c2",
            "label": "Doelzoeken geslaagd naar doelwaarde 250 in cel B5"
          }
        ],
        "config": {
          "sheetName": "WhatIf_MO211",
          "initialTab": "gegevens",
          "goalSeekConfig": {
            "targetCell": "B5",
            "targetValue": 250,
            "changingCell": "B2"
          },
          "rows": 6,
          "cols": 2,
          "selectedCell": "B5",
          "cells": {
            "A1": {
              "raw": "Kanaal",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "Online"
            },
            "B2": {
              "raw": 60
            },
            "A3": {
              "raw": "Winkel"
            },
            "B3": {
              "raw": 110
            },
            "A4": {
              "raw": "B2B"
            },
            "B4": {
              "raw": 60
            },
            "A5": {
              "raw": "Totaal",
              "header": true
            },
            "B5": {
              "raw": "=SOM(B2:B4)"
            }
          },
          "checks": {
            "c1": {
              "type": "dataValidation",
              "validationType": "number"
            },
            "c2": {
              "type": "goalSeek",
              "targetCell": "B5",
              "targetValue": 250
            }
          },
          "completionSummary": "Betrouwbare stuurinformatie! Gegevensvalidatie voorkomt invoerfouten en met Doelzoeken reken je direct scenario’s voor de directie door."
        }
      },
      {
        "id": "n4-excel-w5-m3",
        "title": "Praktijkproef MO-211 (3): Draaitabel met Slicer en werkbladbeveiliging",
        "engine": "excel",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf moet het werkblad rond “Praktijkproef MO-211 (3): Draaitabel met Slicer en werkbladbeveiliging” betrouwbaar en direct herbruikbaar zijn voor collega’s. Vat de regionale winst- en ordercijfers voor het directieoverleg samen in een draaitabel met SOM-aggregatie, filter het overzicht met een Slicer op regio \"Noord\" en beveilig het werkblad daarna tegen onbedoelde wijzigingen.",
        "hint": "Invoegen → Draaitabel ▾ → Draaitabel — SOM → Slicer \"Noord\"; daarna Controleren → Blad beveiligen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Draaitabel met Slicer op \"Noord\" geconfigureerd"
          },
          {
            "id": "c2",
            "label": "Dashboard beveiligd tegen onbedoeld overschrijven"
          }
        ],
        "config": {
          "sheetName": "Management_MO211",
          "initialTab": "invoegen",
          "rows": 8,
          "cols": 4,
          "selectedCell": "A1",
          "cells": {
            "A1": {
              "raw": "Regio",
              "header": true,
              "locked": true
            },
            "B1": {
              "raw": "Afdeling",
              "header": true,
              "locked": true
            },
            "C1": {
              "raw": "Winst",
              "header": true,
              "locked": true
            },
            "D1": {
              "raw": "Orders",
              "header": true,
              "locked": true
            },
            "A2": {
              "raw": "Noord"
            },
            "B2": {
              "raw": "Logistiek"
            },
            "C2": {
              "raw": 5400,
              "format": "currency",
              "locked": true
            },
            "D2": {
              "raw": 32
            },
            "A3": {
              "raw": "West"
            },
            "B3": {
              "raw": "Zakelijk"
            },
            "C3": {
              "raw": 6100,
              "format": "currency",
              "locked": true
            },
            "D3": {
              "raw": 28
            },
            "A4": {
              "raw": "Noord"
            },
            "B4": {
              "raw": "Service"
            },
            "C4": {
              "raw": 2600,
              "format": "currency",
              "locked": true
            },
            "D4": {
              "raw": 19
            },
            "A5": {
              "raw": "Zuid"
            },
            "B5": {
              "raw": "Retail"
            },
            "C5": {
              "raw": 3900,
              "format": "currency",
              "locked": true
            },
            "D5": {
              "raw": 24
            },
            "A6": {
              "raw": "West"
            },
            "B6": {
              "raw": "Logistiek"
            },
            "C6": {
              "raw": 4750,
              "format": "currency",
              "locked": true
            },
            "D6": {
              "raw": 26
            },
            "A7": {
              "raw": "Noord"
            },
            "B7": {
              "raw": "Zakelijk"
            },
            "C7": {
              "raw": 4150,
              "format": "currency",
              "locked": true
            },
            "D7": {
              "raw": 21
            }
          },
          "checks": {
            "c1": {
              "type": "pivot",
              "agg": "SUM",
              "slicerValue": "noord"
            },
            "c2": {
              "type": "sheetProtected"
            }
          },
          "completionSummary": "Directieklaar dashboard! Een Draaitabel met Slicer en werkbladbeveiliging geeft managers interactief inzicht zonder risico op kapotte formules."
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
