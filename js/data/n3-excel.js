(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-excel-w1",
    "level": 3,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 1,
    "isExam": false,
    "title": "Excel-tabellen, totaalrijen en blokkeren van titels",
    "subtitle": "Een verkoopexport omzetten in een officiële Excel-tabel met stijlopties, totaalrij, benoemd bereik en vastgezette koprij",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 1.4",
      "MO-210 2.3",
      "MO-210 3.1",
      "MO-210 3.2"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "3.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Zet een ruwe orderlijst om in een officiële Excel-tabel, blokkeert de bovenste koprij en berekent de totaalrij dynamisch met =SOM.",
      "Controleert de datakwaliteit van een werklijst met =AANTALARG (COUNTA) en =AANTAL.LEEG (COUNTBLANK) om ontbrekende invoer op te sporen.",
      "Filtert een Excel-tabel gericht op openstaande posten en geeft het werkblad een duidelijke functionele tabbladnaam."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen een lange verkoopexport met 80 rijen zonder kopfixatie en zien hoe snel medewerkers bedragen in de verkeerde kolom intypen tijdens het scrollen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de voordelen van officiële Excel-tabellen uit (MO-210 3.1: automatisch meegroeien, filterknoppen, Totaalrij) naast benoemde bereiken en Titels blokkeren."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten converteren in de Excel-simulator de export naar een officiële tabel, activeren de Totaalrij, definiëren een benoemd bereik en blokkeren de koprij."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom professionele bedrijven vrijwel altijd in Excel-tabellen werken in plaats van losse gekleurde celbereiken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren alle tabel-, naam- en weergavecontroles en bewaren Week 1 in hun paspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-210 Excel-tabellen",
        "tekst": "Gebruik \"Tabel ▾ → Tabelstijl Groen (Medium)\" en \"Bovenste rij blokkeren\" voor professionele gegevenslijsten."
      },
      {
        "titel": "Tabel & blokkeren van koprij",
        "tekst": "Selecteer je gegevens en druk op Ctrl+T (of Start → Tabel ▾ → Tabelstijl Groen (Medium)). Gebruik Beeld → Titels blokkeren → Bovenste rij blokkeren zodat koppen zichtbaar blijven."
      },
      {
        "titel": "Snel bewerken & navigeren",
        "tekst": "Druk op F2 om een celformule te wijzigen, Ctrl+Z voor ongedaan maken en Ctrl+Pijltoets om snel naar het einde van een kolom te springen."
      }
    ],
    "docenttips": "Laat zien dat een Excel-tabel automatisch nieuwe rijen opneemt in bestaande SOM-formules — dat overtuigt elke student direct.",
    "bpvReflectie": [
      "Welke voordelen biedt een officiële Excel-tabel bij grote bestellijsten ten opzichte van losse cellen?",
      "Waarom hernoem je werkbladen altijd met duidelijke namen zoals \"Orders_Q1\" in plaats van \"Blad1\"?"
    ],
    "missions": [
      {
        "id": "n3-excel-w1-m1",
        "title": "Opdracht 1: Gegevensbereik omzetten naar Excel-tabel met totaalrij (MO-210)",
        "engine": "excel",
        "briefing": "Tijdens je stage op het leerbedrijf moet het werkblad rond “Gegevensbereik omzetten naar Excel-tabel met totaalrij” betrouwbaar en direct herbruikbaar zijn voor collega’s. Zet de orderlijst op tabblad Start om met \"Tabel ▾ → Tabelstijl Groen (Medium)\", blokkeer de bovenste koprij via \"Beeld → Titels blokkeren\" en bereken in cel B6 het totaal van alle orderbedragen (B2:B5) met de functie SOM.",
        "hint": "Gebruik Start → Tabel ▾ → Tabelstijl Groen (Medium) (of Ctrl+T), Beeld → Titels blokkeren → Bovenste rij blokkeren, en tel daarna het bedragbereik in B6 op met =SOM(begin:eind).",
        "checklist": [
          {
            "id": "c1",
            "label": "Bereik opgemaakt als officiële Excel-tabel"
          },
          {
            "id": "c2",
            "label": "Bovenste koprij geblokkeerd"
          },
          {
            "id": "c3",
            "label": "Totaalrij in B6 berekend met een SOM-formule (uitkomst 1500)"
          }
        ],
        "config": {
          "sheetName": "Orders",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Ordernummer",
              "header": true
            },
            "B1": {
              "raw": "Bedrag",
              "header": true
            },
            "C1": {
              "raw": "Status",
              "header": true
            },
            "A2": {
              "raw": "ORD-101"
            },
            "B2": {
              "raw": 350,
              "format": "currency"
            },
            "C2": {
              "raw": "Betaald"
            },
            "A3": {
              "raw": "ORD-102"
            },
            "B3": {
              "raw": 450,
              "format": "currency"
            },
            "C3": {
              "raw": "Open"
            },
            "A4": {
              "raw": "ORD-103"
            },
            "B4": {
              "raw": 300,
              "format": "currency"
            },
            "C4": {
              "raw": "Betaald"
            },
            "A5": {
              "raw": "ORD-104"
            },
            "B5": {
              "raw": 400,
              "format": "currency"
            },
            "C5": {
              "raw": "Betaald"
            },
            "A6": {
              "raw": "Totaal",
              "header": true
            },
            "B6": {
              "raw": "",
              "format": "currency"
            }
          },
          "checks": {
            "c1": {
              "type": "tableFormatted"
            },
            "c2": {
              "type": "frozenTopRow"
            },
            "c3": {
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "SUM"
              ],
              "expectedValue": 1500
            }
          },
          "completionSummary": "Goed uitgevoerd (Gegevensbereik omzetten naar Excel-tabel met totaalrij): zo groeien totalen, filters en opmaak automatisch mee zodra een collega nieuwe rijen toevoegt."
        }
      },
      {
        "id": "n3-excel-w1-m2",
        "title": "Opdracht 2: AANTALARG en AANTAL.LEEG inzetten voor datakwaliteit",
        "engine": "excel",
        "briefing": "Controleer de volledigheid van de contactpersonenkolom (B2:B5): tel in cel B6 het aantal ingevulde cellen met AANTALARG en tel in cel C6 het aantal ontbrekende waarden met AANTAL.LEEG.",
        "hint": "Gebruik het patroon =AANTALARG(bereik) in B6 en =AANTAL.LEEG(bereik) in C6 (of Engels COUNTA / COUNTBLANK).",
        "checklist": [
          {
            "id": "c1",
            "label": "Gevulde cellen in B6 geteld met AANTALARG (uitkomst 3)"
          },
          {
            "id": "c2",
            "label": "Lege cellen in C6 geteld met AANTAL.LEEG (uitkomst 1)"
          }
        ],
        "config": {
          "sheetName": "Datakwaliteit",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Klant",
              "header": true
            },
            "B1": {
              "raw": "Contactpersoon",
              "header": true
            },
            "C1": {
              "raw": "Leeg",
              "header": true
            },
            "A2": {
              "raw": "Bakkerij IJ"
            },
            "B2": {
              "raw": "K. Smit"
            },
            "A3": {
              "raw": "Hotel West"
            },
            "B3": {
              "raw": ""
            },
            "A4": {
              "raw": "Zorg Noord"
            },
            "B4": {
              "raw": "S. de Boer"
            },
            "A5": {
              "raw": "Bouw Zuid"
            },
            "B5": {
              "raw": "R. Yilmaz"
            },
            "A6": {
              "raw": "Controle",
              "header": true
            },
            "B6": {
              "raw": ""
            },
            "C6": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "COUNTA"
              ],
              "expectedValue": 3
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C6",
              "requiredFunctions": [
                "COUNTBLANK"
              ],
              "expectedValue": 1
            }
          },
          "completionSummary": "Goed uitgevoerd (AANTALARG en AANTAL.LEEG inzetten voor datakwaliteit): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n3-excel-w1-m3",
        "title": "Opdracht 3: Tabel filteren op openstaande posten en tabblad hernoemen",
        "engine": "excel",
        "briefing": "Voor de definitieve afronding op je stageplek moet het werkblad rond “Tabel filteren op openstaande posten en tabblad hernoemen” betrouwbaar en direct herbruikbaar zijn voor collega’s. Filter de tabel op \"Open\" via Gegevens en hernoem het werkblad via het bladtabblad onderaan (of Controleren) naar \"Debiteuren_Q1\".",
        "hint": "Typ \"Open\" bij Filter toepassen en hernoem het blad naar Debiteuren_Q1.",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabel gefilterd op status \"Open\""
          },
          {
            "id": "c2",
            "label": "Werkblad hernoemd met \"Debiteuren\""
          }
        ],
        "config": {
          "sheetName": "Blad1",
          "initialTab": "gegevens",
          "rows": 5,
          "cols": 3,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Factuur",
              "header": true
            },
            "B1": {
              "raw": "Bedrag",
              "header": true
            },
            "C1": {
              "raw": "Status",
              "header": true
            },
            "A2": {
              "raw": "F-201"
            },
            "B2": {
              "raw": 720
            },
            "C2": {
              "raw": "Open"
            },
            "A3": {
              "raw": "F-202"
            },
            "B3": {
              "raw": 410
            },
            "C3": {
              "raw": "Betaald"
            },
            "A4": {
              "raw": "F-203"
            },
            "B4": {
              "raw": 295
            },
            "C4": {
              "raw": "Open"
            }
          },
          "checks": {
            "c1": {
              "type": "filtered",
              "value": "open"
            },
            "c2": {
              "type": "sheetRenamed",
              "includes": "debiteuren"
            }
          },
          "completionSummary": "Goed uitgevoerd (Tabel filteren op openstaande posten en tabblad hernoemen): daarmee focus je direct op de relevante posten zonder onderliggende gegevens te verwijderen."
        }
      }
    ]
  },
  {
    "id": "n3-excel-w2",
    "level": 3,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 2,
    "isExam": false,
    "title": "Absolute $-verwijzingen en voorwaardelijke functies met ALS",
    "subtitle": "BTW-berekeningen met $-vastzetting en automatische statuslabels met ALS en AANTAL bouwen voor Groothandel Vers & Co",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 4.1",
      "MO-210 4.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Past absolute celverwijzingen ($D$1) correct toe zodat BTW- en kortingspercentages bij doorvoeren vast blijven staan.",
      "Bouwt werkende =ALS- (of =IF-) formules met drempelwaarden en tekstuitkomsten in zowel NL- als EN-notatie.",
      "Bepaalt automatisch de voorraadstatus met =ALS en rondt kostprijzen nauwkeurig af op twee decimalen met =AFRONDEN (ROUND)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij Groothandel Vers & Co schuift het 21%-BTW-tarief naar lege cellen zodra een medewerker de formule naar beneden trekt; studenten ontdekken waarom de uitkomsten ineens € 0 zijn."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het dollarteken ($) voor absolute verwijzingen en bouwt stap voor stap een =ALS(voorwaarde; waar; onwaar)-formule met Nederlandse puntkomma’s."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Excel-simulator zetten studenten het BTW-percentage vast met $, voeren de kolom foutloos door en schrijven =ALS-formules voor automatische voorraad- en statuslabels."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We vergelijken een hardgecodeerd getal “*0,21” met “*$B$2” en bespreken waarom centrale parametercellen cruciaal zijn als een tarief ooit verandert."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken in de formulebalk dat alle $-tekens en ALS-logica correct werken en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Absolute $-verwijzing (MO-210)",
        "tekst": "Zet een cel vast met $ (bijv. $D$1 via sneltoets F4) zodat die niet meeschuift bij Doorvoeren!"
      },
      {
        "titel": "ALS-functie (NL & EN)",
        "tekst": "=ALS(voorwaarde; \"als_waar\"; \"als_onwaar\") met puntkomma (;) of =IF(test, \"true\", \"false\") met komma (,)."
      },
      {
        "titel": "Afronden met AFRONDEN",
        "tekst": "Gebruik =AFRONDEN(cel; 2) (of =ROUND(cel, 2)) om stukprijzen en btw-bedragen rekenkundig op 2 decimalen af te ronden."
      }
    ],
    "docenttips": "Herinner studenten aan de sneltoets F4 in Excel om snel dollartekens toe te voegen, en wijs op het gebruik van puntkomma `;` bij Nederlandse decimaalkomma’s.",
    "bpvReflectie": [
      "Wat gaat er mis als je een btw-tarief zonder $-tekens doorvoert naar tien onderliggende factuurregels?",
      "Waar kun je de ALS-functie inzetten in de administratie van jouw BPV-bedrijf?"
    ],
    "missions": [
      {
        "id": "n3-excel-w2-m1",
        "title": "Opdracht 1: BTW berekenen met absolute verwijzing $D$1 en Vulgreep",
        "engine": "excel",
        "briefing": "In cel D1 staat het vaste btw-tarief (21%). Bereken in cel C2 de btw over het bedrag in B2 door te vermenigvuldigen met cel D1 als absolute verwijzing ($-tekens), en voer de formule daarna door naar C3 en C4.",
        "hint": "Zonder $-tekens verschuift cel D1 bij het doorvoeren naar lege cellen. Gebruik F4 op de verwijzing naar D1 en klik op Start op \"Doorvoeren ▾\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Cel C2 gebruikt absolute $-verwijzing ($D$1) (uitkomst 21)"
          },
          {
            "id": "c2",
            "label": "Doorgevoerd naar C4 met behoud van $D$1 (uitkomst 42)"
          }
        ],
        "config": {
          "sheetName": "BTW_Berekening",
          "rows": 5,
          "cols": 4,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Dienst",
              "header": true
            },
            "B1": {
              "raw": "Excl. BTW",
              "header": true
            },
            "C1": {
              "raw": "BTW",
              "header": true
            },
            "D1": {
              "raw": 0.21,
              "format": "percent"
            },
            "A2": {
              "raw": "Consult"
            },
            "B2": {
              "raw": 100
            },
            "C2": {
              "raw": ""
            },
            "A3": {
              "raw": "Onderhoud"
            },
            "B3": {
              "raw": 150
            },
            "C3": {
              "raw": ""
            },
            "A4": {
              "raw": "Training"
            },
            "B4": {
              "raw": 200
            },
            "C4": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C2",
              "requireAbsoluteRef": true,
              "requiredRefs": [
                "B2",
                "D1"
              ],
              "expectedValue": 21
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C4",
              "requireAbsoluteRef": true,
              "requiredRefs": [
                "B4",
                "D1"
              ],
              "alsoRequireFormulaCells": [
                "C3"
              ],
              "expectedValue": 42
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (BTW berekenen met absolute verwijzing $D$1 en Vulgreep): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n3-excel-w2-m2",
        "title": "Opdracht 2: Automatische beoordeling met de functie ALS",
        "engine": "excel",
        "briefing": "Beoordeel de toetscijfers in kolom B automatisch met de functie ALS (of IF): zet in cel C2 een formule die \"Voldoende\" toont bij een cijfer van minimaal 5,5 en anders \"Onvoldoende\", en voer deze door naar C3 en C4.",
        "hint": "Gebruik de structuur =ALS(logische_test; \"als_waar\"; \"als_onwaar\"). Let op: bij puntkomma (;) schrijf je 5,5; bij komma (,) schrijf je 5.5.",
        "checklist": [
          {
            "id": "c1",
            "label": "ALS-formule in C2 geeft \"Voldoende\""
          },
          {
            "id": "c2",
            "label": "Doorgevoerd naar C3 (\"Onvoldoende\")"
          },
          {
            "id": "c3",
            "label": "Doorgevoerd naar C4 (\"Voldoende\")"
          }
        ],
        "config": {
          "sheetName": "Beoordeling",
          "rows": 5,
          "cols": 3,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Student",
              "header": true
            },
            "B1": {
              "raw": "Cijfer",
              "header": true
            },
            "C1": {
              "raw": "Uitslag",
              "header": true
            },
            "A2": {
              "raw": "Amira"
            },
            "B2": {
              "raw": 7.2
            },
            "C2": {
              "raw": ""
            },
            "A3": {
              "raw": "Lars"
            },
            "B3": {
              "raw": 5.2
            },
            "C3": {
              "raw": ""
            },
            "A4": {
              "raw": "Noa"
            },
            "B4": {
              "raw": 5.5
            },
            "C4": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C2",
              "requiredFunctions": [
                "IF"
              ],
              "expectedValue": "Voldoende"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C3",
              "requiredFunctions": [
                "IF"
              ],
              "expectedValue": "Onvoldoende"
            },
            "c3": {
              "type": "cellFormula",
              "cell": "C4",
              "requiredFunctions": [
                "IF"
              ],
              "expectedValue": "Voldoende"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Automatische beoordeling met de functie ALS): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n3-excel-w2-m3",
        "title": "Opdracht 3: Voorraadstatus bepalen met ALS en afronden met AFRONDEN",
        "engine": "excel",
        "briefing": "Bouw in cel C2 een voorraadcontrole met ALS: toon \"Bijbestellen\" zodra de voorraad in B2 lager is dan 10, en anders \"Op voorraad\". Rond daarnaast in cel D2 de stukprijs in E2 (14,678) met de functie AFRONDEN (of ROUND) af op 2 decimalen.",
        "hint": "Gebruik het patroon =ALS(cel<drempel; \"tekst_waar\"; \"tekst_onwaar\") in C2 en =AFRONDEN(E2; 2) (of =AFRONDEN(14,678; 2)) in D2.",
        "checklist": [
          {
            "id": "c1",
            "label": "Voorraadmelding in C2 via ALS (\"Bijbestellen\")"
          },
          {
            "id": "c2",
            "label": "Afronding in D2 via AFRONDEN (uitkomst 14,68)"
          }
        ],
        "config": {
          "sheetName": "Voorraad_ALS",
          "rows": 5,
          "cols": 5,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Artikel",
              "header": true
            },
            "B1": {
              "raw": "Voorraad",
              "header": true
            },
            "C1": {
              "raw": "Actie",
              "header": true
            },
            "D1": {
              "raw": "Afgerond",
              "header": true
            },
            "E1": {
              "raw": "Stukprijs",
              "header": true
            },
            "A2": {
              "raw": "Toner zwart"
            },
            "B2": {
              "raw": 4
            },
            "C2": {
              "raw": ""
            },
            "D2": {
              "raw": ""
            },
            "E2": {
              "raw": 14.678
            },
            "A3": {
              "raw": "Printpapier"
            },
            "B3": {
              "raw": 28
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
                "IF"
              ],
              "expectedValue": "Bijbestellen"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "ROUND"
              ],
              "expectedValue": 14.68
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Voorraadstatus bepalen met ALS en afronden met AFRONDEN): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n3-excel-w3",
    "level": 3,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 3,
    "isExam": false,
    "title": "Gegevens tellen, optellen en opzoeken met AANTAL.ALS, SOM.ALS en VERT.ZOEKEN",
    "subtitle": "Klantkortingen opzoeken uit een prijstabel met VERT.ZOEKEN en omzet per vestiging optellen met SOM.ALS en tekstfuncties",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 4.3",
      "MO-211 3.1",
      "MO-211 3.2"
    ],
    "digCompRefs": [
      "1.1 (Niveau B)",
      "5.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Telt en sommeert gegevens op basis van een criterium met =AANTAL.ALS (COUNTIF) en =SOM.ALS (SUMIF).",
      "Haalt gegevens foutloos op uit een referentietabel met =VERT.ZOEKEN (VLOOKUP) met exacte overeenkomst (ONWAAR/0).",
      "Schoont en combineert klantcodes met tekstfuncties zoals =LINKS, =RECHTS of =TEKST.SAMENV."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een verkoopmedewerker typt voor 120 orders handmatig het kortingspercentage over uit een aparte prijstabel; we berekenen hoeveel fouten en tijd dat kost."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent ontleedt de argumenten van SOM.ALS, AANTAL.ALS en VERT.ZOEKEN (zoekwaarde, tabelmatrix met $, kolomindex, ONWAAR) en toont kort een tekstfunctie."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten koppelen in de Excel-simulator automatisch klantkortingen met VERT.ZOEKEN, berekenen vestigingsomzetten met SOM.ALS/AANTAL.ALS en formatteren artikelcodes."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom het vierde argument ONWAAR (0) bij VERT.ZOEKEN essentieel is om verkeerde benaderingsmatches bij klantcodes te voorkomen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle opzoek- en criteriaformules op #N/B-fouten en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "AANTAL.ALS & SOM.ALS",
        "tekst": "=AANTAL.ALS(B2:B5;\"Noord\") telt rijen; =SOM.ALS(B2:B5;\"Noord\";C2:C5) telt de bedragen op."
      },
      {
        "titel": "VERT.ZOEKEN (MO-210)",
        "tekst": "=VERT.ZOEKEN(\"P02\";A2:C4;3;0) zoekt exact in de eerste kolom en geeft kolom 3 terug."
      },
      {
        "titel": "Tekstfuncties LINKS & TEKST.SAMENV",
        "tekst": "Haal een afdelingsprefix op met =LINKS(A2; 3) en bouw een vaste code op met =TEKST.SAMENV(C2; \"-\"; B2)."
      }
    ],
    "docenttips": "Laat studenten bij VERT.ZOEKEN altijd eerst de tabelmatrix vastzetten met `$` voordat ze doorvoeren — dat voorkomt 90% van alle #N/B-fouten.",
    "bpvReflectie": [
      "Waarom zet je bij VERT.ZOEKEN bijna altijd 0 of ONWAAR als vierde argument?",
      "Hoe vervangt SOM.ALS handmatig filteren en optellen per filiaal?"
    ],
    "missions": [
      {
        "id": "n3-excel-w3-m1",
        "title": "Opdracht 1: Regio-orders tellen en optellen met AANTAL.ALS en SOM.ALS",
        "engine": "excel",
        "briefing": "Analyseer de verkooporders voor regio \"Noord\": tel in cel C6 het aantal orders van regio \"Noord\" (kolom B) met AANTAL.ALS en bereken in cel C7 de totale omzet (kolom C) voor regio \"Noord\" met SOM.ALS.",
        "hint": "Gebruik het patroon =AANTAL.ALS(bereik; criterium) in C6 en =SOM.ALS(criteriabereik; criterium; optelbereik) in C7 (of Engels COUNTIF / SUMIF).",
        "checklist": [
          {
            "id": "c1",
            "label": "Aantal orders Noord in C6 via AANTAL.ALS (uitkomst 2)"
          },
          {
            "id": "c2",
            "label": "Totale omzet Noord in C7 via SOM.ALS (uitkomst 850)"
          }
        ],
        "config": {
          "sheetName": "RegioAnalyse",
          "rows": 7,
          "cols": 3,
          "selectedCell": "C6",
          "cells": {
            "A1": {
              "raw": "Order",
              "header": true
            },
            "B1": {
              "raw": "Regio",
              "header": true
            },
            "C1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "O-1"
            },
            "B2": {
              "raw": "Noord"
            },
            "C2": {
              "raw": 500
            },
            "A3": {
              "raw": "O-2"
            },
            "B3": {
              "raw": "West"
            },
            "C3": {
              "raw": 420
            },
            "A4": {
              "raw": "O-3"
            },
            "B4": {
              "raw": "Noord"
            },
            "C4": {
              "raw": 350
            },
            "A5": {
              "raw": "O-4"
            },
            "B5": {
              "raw": "Zuid"
            },
            "C5": {
              "raw": 290
            },
            "A6": {
              "raw": "Aantal Noord",
              "header": true
            },
            "C6": {
              "raw": ""
            },
            "A7": {
              "raw": "Omzet Noord",
              "header": true
            },
            "C7": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C6",
              "requiredFunctions": [
                "COUNTIF"
              ],
              "expectedValue": 2
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C7",
              "requiredFunctions": [
                "SUMIF"
              ],
              "expectedValue": 850
            }
          },
          "completionSummary": "Goed uitgevoerd (Regio-orders tellen en optellen met AANTAL.ALS en SOM.ALS): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n3-excel-w3-m2",
        "title": "Opdracht 2: Artikelprijs opzoeken met VERT.ZOEKEN (exacte match)",
        "engine": "excel",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek moet het werkblad rond “Artikelprijs opzoeken met VERT.ZOEKEN (exacte match)” betrouwbaar en direct herbruikbaar zijn voor collega’s. Zoek in cel E2 automatisch de prijs (3e kolom) op van artikelcode \"P02\" uit de prijstabel A2:C4 met de functie VERT.ZOEKEN (of VLOOKUP) en een exacte overeenkomst.",
        "hint": "Gebruik =VERT.ZOEKEN(zoekwaarde; tabelmatrix; kolomindex; 0) waarbij de prijs in kolom 3 staat en 0 (of ONWAAR) exact zoekt.",
        "checklist": [
          {
            "id": "c1",
            "label": "Dynamische opzoekformule met VERT.ZOEKEN / VLOOKUP ingevoerd in E2"
          },
          {
            "id": "c2",
            "label": "Juiste artikelprijs van P02 (320) berekend zonder foutcode"
          }
        ],
        "config": {
          "sheetName": "Prijslijst",
          "rows": 5,
          "cols": 5,
          "selectedCell": "E2",
          "cells": {
            "A1": {
              "raw": "Code",
              "header": true
            },
            "B1": {
              "raw": "Product",
              "header": true
            },
            "C1": {
              "raw": "Prijs",
              "header": true
            },
            "D1": {
              "raw": "Zoekcode",
              "header": true
            },
            "E1": {
              "raw": "Gevonden prijs",
              "header": true
            },
            "A2": {
              "raw": "P01"
            },
            "B2": {
              "raw": "Laptop"
            },
            "C2": {
              "raw": 650
            },
            "D2": {
              "raw": "P02"
            },
            "E2": {
              "raw": ""
            },
            "A3": {
              "raw": "P02"
            },
            "B3": {
              "raw": "Monitor"
            },
            "C3": {
              "raw": 320
            },
            "A4": {
              "raw": "P03"
            },
            "B4": {
              "raw": "Dock"
            },
            "C4": {
              "raw": 140
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "VLOOKUP"
              ]
            },
            "c2": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "VLOOKUP"
              ],
              "expectedValue": 320
            }
          },
          "completionSummary": "Goed uitgevoerd (Artikelprijs opzoeken met VERT.ZOEKEN (exacte match)): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n3-excel-w3-m3",
        "title": "Opdracht 3: Tekstfuncties LINKS en TEKST.SAMENV gebruiken voor klantcodes",
        "engine": "excel",
        "briefing": "Bouw een gestandaardiseerde afdelingscode: haal in cel C2 de eerste 3 tekens van de afdelingsnaam in A2 op met LINKS (of LEFT) en voeg in cel D2 de prefix (C2), een koppelteken \"-\" en het jaartal (B2) samen met TEKST.SAMENV (of CONCAT).",
        "hint": "Gebruik de structuur =LINKS(tekst; aantal_tekens) in C2 en =TEKST.SAMENV(deel1; \"-\"; deel2) in D2 zodat de code \"Log-2026\" ontstaat.",
        "checklist": [
          {
            "id": "c1",
            "label": "Eerste 3 tekens in C2 opgehaald via LINKS (\"Log\")"
          },
          {
            "id": "c2",
            "label": "Samengevoegde code in D2 via TEKST.SAMENV (\"Log-2026\")"
          }
        ],
        "config": {
          "sheetName": "Klantcodes",
          "rows": 4,
          "cols": 4,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Afdeling",
              "header": true
            },
            "B1": {
              "raw": "Jaar",
              "header": true
            },
            "C1": {
              "raw": "Prefix",
              "header": true
            },
            "D1": {
              "raw": "Code",
              "header": true
            },
            "A2": {
              "raw": "Logistiek"
            },
            "B2": {
              "raw": 2026
            },
            "C2": {
              "raw": ""
            },
            "D2": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C2",
              "requiredFunctions": [
                "LEFT"
              ],
              "expectedValue": "Log"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "CONCAT"
              ],
              "expectedValue": "Log-2026"
            }
          },
          "completionSummary": "Goed uitgevoerd (Tekstfuncties LINKS en TEKST.SAMENV gebruiken voor klantcodes): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n3-excel-w4",
    "level": 3,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 4,
    "isExam": false,
    "title": "Voorwaardelijke opmaak, sparklines en toegankelijke grafieken",
    "subtitle": "Voorraadtekorten automatisch rood markeren, sparklines plaatsen en een overzichtsgrafiek met alt-tekst en afdrukbereik inrichten",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 1.5",
      "MO-210 2.4",
      "MO-210 5.2",
      "MO-210 5.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "4.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Past voorwaardelijke opmaakregels toe op KPI-scores en berekent het afdelingsgemiddelde dynamisch met =GEMIDDELDE.",
      "Maakt een toegankelijke lijngrafiek met duidelijke kwartaaltitel en beschrijvende alt-tekst zodat trendgegevens voor iedereen begrijpelijk zijn.",
      "Berekent voorwaardelijke gemiddelden per afdeling met =GEMIDDELDE.ALS (AVERAGEIF) voor gerichte prestatieanalyse."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een rapportage van vier pagina’s waarbij één losse kolom op pagina 4 terechtkomt en niemand ziet welke drie producten bijna op zijn."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert Voorwaardelijke opmaak (Markeringsregels, Gegevensbalken), Sparklines, toegankelijke grafiektitels met alt-tekst en Passend op 1 pagina voor duurzaam printen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Excel-simulator markeren studenten kritieke voorraden automatisch, plaatsen sparklines, werken een grafiek met alt-tekst af en configureren het afdrukbereik."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe je met duidelijke kleur- én tekstsignalen ook voor kleurenblinde collega’s een helder overzicht maakt en papierverspilling voorkomt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten lopen alle opmaak-, grafiek- en afdrukcontroles door en bereiden zich voor op de MO-210-praktijkproef."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Voorwaardelijke opmaak",
        "tekst": "Markeer automatisch uitschieters en tekorten via Start → Voorwaardelijke opmaak."
      },
      {
        "titel": "Toegankelijke grafiek",
        "tekst": "Vul naast een duidelijke grafiektitel ook een alt-tekst in voor schermlezers (MO-210)."
      },
      {
        "titel": "Gemiddelde per afdeling (GEMIDDELDE.ALS)",
        "tekst": "Bereken het gemiddelde voor één specifieke afdeling met =GEMIDDELDE.ALS(B2:B5; \"Service\"; C2:C5) (of =AVERAGEIF)."
      }
    ],
    "docenttips": "Laat altijd zien dat voorwaardelijke opmaak dynamisch blijft: zodra een voorraad weer wordt aangevuld, verdwijnt de rode markering automatisch.",
    "bpvReflectie": [
      "Hoe helpt voorwaardelijke opmaak een manager om direct afwijkingen in een KPI-overzicht te zien?",
      "Waarom is een grafiek zonder duidelijke titel en alt-tekst niet compleet?"
    ],
    "missions": [
      {
        "id": "n3-excel-w4-m1",
        "title": "Opdracht 1: Voorwaardelijke opmaak toepassen op KPI-scores",
        "engine": "excel",
        "briefing": "Tijdens je stage op het leerbedrijf moet het werkblad rond “Voorwaardelijke opmaak toepassen op KPI-scores” betrouwbaar en direct herbruikbaar zijn voor collega’s. Activeer op tabblad Start via \"Opmaak ▾ → Markeringsregels\" de voorwaardelijke opmaak op het KPI-overzicht (groen bij ≥7,0) en bereken in cel B6 de gemiddelde score van alle vier afdelingen (B2:B5) met de functie GEMIDDELDE.",
        "hint": "Klik op Start op \"Opmaak ▾ → Markeringsregels\" en bereken in B6 het gemiddelde met =GEMIDDELDE(begin:eind).",
        "checklist": [
          {
            "id": "c1",
            "label": "Voorwaardelijke opmaak geactiveerd"
          },
          {
            "id": "c2",
            "label": "Gemiddelde KPI in B6 berekend via GEMIDDELDE (uitkomst 7,5)"
          }
        ],
        "config": {
          "sheetName": "KPI_Scores",
          "defaultCondThreshold": 7,
          "rows": 6,
          "cols": 2,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Afdeling",
              "header": true
            },
            "B1": {
              "raw": "Score",
              "header": true
            },
            "A2": {
              "raw": "Balie"
            },
            "B2": {
              "raw": 8.2
            },
            "A3": {
              "raw": "Logistiek"
            },
            "B3": {
              "raw": 6.4
            },
            "A4": {
              "raw": "Verkoop"
            },
            "B4": {
              "raw": 7.8
            },
            "A5": {
              "raw": "Service"
            },
            "B5": {
              "raw": 7.6
            },
            "A6": {
              "raw": "Gemiddelde",
              "header": true
            },
            "B6": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "conditionalFormat"
            },
            "c2": {
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "AVERAGE"
              ],
              "expectedValue": 7.5
            }
          },
          "completionSummary": "Goed uitgevoerd (Voorwaardelijke opmaak toepassen op KPI-scores): daarmee springen uitschieters en knelpunten direct in het oog tijdens het werkoverleg."
        }
      },
      {
        "id": "n3-excel-w4-m2",
        "title": "Opdracht 2: Toegankelijke lijngrafiek met titel en alt-tekst",
        "engine": "excel",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek moet het werkblad rond “Toegankelijke lijngrafiek met titel en alt-tekst” betrouwbaar en direct herbruikbaar zijn voor collega’s. Voeg op tabblad Invoegen een \"Lijngrafiek\" in voor de kwartaalontwikkeling, geef deze een titel met \"Kwartaal\" en vul een alt-tekst van minimaal 12 tekens in.",
        "hint": "Invoegen → Lijngrafiek; vul daarna beide invoervelden onder de grafiek in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Lijngrafiek ingevoegd met \"Kwartaal\" in de titel"
          },
          {
            "id": "c2",
            "label": "Beschrijvende alt-tekst (≥12 tekens) voor toegankelijkheid ingevuld"
          }
        ],
        "config": {
          "sheetName": "Kwartaaltrend",
          "initialTab": "invoegen",
          "rows": 5,
          "cols": 2,
          "selectedCell": "A1",
          "cells": {
            "A1": {
              "raw": "Kwartaal",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "Q1"
            },
            "B2": {
              "raw": 14000
            },
            "A3": {
              "raw": "Q2"
            },
            "B3": {
              "raw": 16500
            },
            "A4": {
              "raw": "Q3"
            },
            "B4": {
              "raw": 18200
            }
          },
          "checks": {
            "c1": {
              "type": "chart",
              "chartType": "line",
              "titleIncludes": "kwartaal"
            },
            "c2": {
              "type": "chart",
              "altTextMinLength": 12
            }
          },
          "completionSummary": "Goed uitgevoerd (Toegankelijke lijngrafiek met titel en alt-tekst): zo maakt één oogopslag op de grafiek de cijferontwikkeling direct begrijpelijk voor team en management."
        }
      },
      {
        "id": "n3-excel-w4-m3",
        "title": "Opdracht 3: GEMIDDELDE.ALS berekenen per afdeling",
        "engine": "excel",
        "briefing": "Voor de definitieve afronding op je stageplek moet het werkblad rond “GEMIDDELDE.ALS berekenen per afdeling” betrouwbaar en direct herbruikbaar zijn voor collega’s. Bereken in cel C6 de gemiddelde orderwaarde (kolom C) voor tickets van afdeling \"Service\" (kolom B) met de functie GEMIDDELDE.ALS (of AVERAGEIF).",
        "hint": "Gebruik de structuur =GEMIDDELDE.ALS(criteriabereik; criterium; gemiddelde_bereik) met kolom B als voorwaarde en kolom C als bedragen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Functie GEMIDDELDE.ALS / AVERAGEIF gebruikt in cel C6"
          },
          {
            "id": "c2",
            "label": "Gemiddelde orderwaarde van Service (250) dynamisch berekend"
          }
        ],
        "config": {
          "sheetName": "ServiceGemiddelde",
          "rows": 6,
          "cols": 3,
          "selectedCell": "C6",
          "cells": {
            "A1": {
              "raw": "Ticket",
              "header": true
            },
            "B1": {
              "raw": "Afdeling",
              "header": true
            },
            "C1": {
              "raw": "Bedrag",
              "header": true
            },
            "A2": {
              "raw": "T1"
            },
            "B2": {
              "raw": "Service"
            },
            "C2": {
              "raw": 200
            },
            "A3": {
              "raw": "T2"
            },
            "B3": {
              "raw": "Verkoop"
            },
            "C3": {
              "raw": 500
            },
            "A4": {
              "raw": "T3"
            },
            "B4": {
              "raw": "Service"
            },
            "C4": {
              "raw": 300
            },
            "A5": {
              "raw": "T4"
            },
            "B5": {
              "raw": "Verkoop"
            },
            "C5": {
              "raw": 400
            },
            "A6": {
              "raw": "Gem. Service",
              "header": true
            },
            "C6": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C6",
              "requiredFunctions": [
                "AVERAGEIF"
              ]
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C6",
              "requiredFunctions": [
                "AVERAGEIF"
              ],
              "expectedValue": 250
            }
          },
          "completionSummary": "Goed uitgevoerd (GEMIDDELDE.ALS berekenen per afdeling): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n3-excel-w5",
    "level": 3,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Excel Niveau 3 (MO-210): Kwartaalrapportage verkoop",
    "subtitle": "Een volledige kwartaalspreadsheet opbouwen met Excel-tabel, $-formules, ALS, SOM.ALS, VERT.ZOEKEN, voorwaardelijke opmaak en grafiek",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 3.1",
      "MO-210 4.1",
      "MO-210 4.2",
      "MO-210 5.3"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Berekent verkoopcommissies met een absolute $-verwijzing ($E$1) en beoordeelt targets automatisch over alle rijen met =ALS.",
      "Combineert =SOM.ALS voor regionale omzetanalyse met =VERT.ZOEKEN om klantgegevens foutloos uit een referentietabel op te halen.",
      "Rondt een kwartaalrapportage af als Excel-tabel met voorwaardelijke opmaak en toegankelijke kolomgrafiek (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef Excel Niveau 3 (MO-210): de verkoopmanager vraagt een betrouwbare kwartaalrapportage waarin alle kernfuncties van Excel Associate samenkomen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht het beoordelingsmodel van de Praktijkproef toe: elke cel wordt op echte formule-AST én uitkomst getoetst, met ≥ 80% als slaagnorm voor het PDF-certificaat."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-opdrachten in de Excel-simulator (tabel, $, ALS, SOM.ALS, VERT.ZOEKEN, voorwaardelijke opmaak en grafiek)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken we welke formule de meeste uitdaging gaf en hoe studenten met de formule-audit zelfstandig fouten opsporen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% op de MO-210 Excel-praktijkproef vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MO-210 Praktijkproef",
        "tekst": "Combineer tabelopmaak, $-verwijzing, ALS, SOM.ALS, VERT.ZOEKEN, voorwaardelijke opmaak en toegankelijke grafiek."
      },
      {
        "titel": "Absolute verwijzingen met F4",
        "tekst": "Zet vaste tarieven of percentages vast met $-tekens (bijv. $E$1) door op F4 te drukken, zodat doorvoeren naar beneden geen verschuivingsfouten geeft."
      },
      {
        "titel": "ALS, SOM.ALS & VERT.ZOEKEN",
        "tekst": "Combineer =ALS(...), =SOM.ALS(...) en =VERT.ZOEKEN(...) met ; als scheidingsteken en voeg alt-tekst toe aan je grafiek voor toegankelijke rapportage."
      }
    ],
    "docenttips": "Herinner studenten eraan dat zowel Nederlandse als Engelse functienamen worden goedgekeurd, zolang ze de bijbehorende scheidingstekens consequent gebruiken.",
    "bpvReflectie": [
      "Welke MO-210 functies geven je het meeste vertrouwen bij een echt Excel-examen of op de werkvloer?",
      "Hoe voorkom je formulefouten als een collega jouw kwartaalrapportage volgend kwartaal opnieuw gebruikt?"
    ],
    "missions": [
      {
        "id": "n3-excel-w5-m1",
        "title": "Praktijkproef MO-210 (1): Commissie met $E$1 en targetcheck met ALS",
        "engine": "excel",
        "briefing": "In cel E1 staat het vaste provisiepercentage (10%). Bereken in cel C2 de commissie (omzet in B2 maal het vaste percentage in E1 met $-tekens) en voer door t/m C4. Beoordeel daarnaast in cel D2 met ALS of de omzet in B2 minstens 1000 is (toon \"Target\", anders \"Onder\") en voer ook door t/m D4.",
        "hint": "Zet het tarief in E1 vast met $-tekens ($E$1) voor je doorvoert. Gebruik voor de status in kolom D het patroon =ALS(cel>=drempel; \"als_waar\"; \"als_onwaar\").",
        "checklist": [
          {
            "id": "c1",
            "label": "Commissie in C2 t/m C4 met absolute $-verwijzing (C4 = 80)"
          },
          {
            "id": "c2",
            "label": "Targetstatus in D2 via ALS (\"Target\")"
          },
          {
            "id": "c3",
            "label": "Targetstatus doorgevoerd naar D4 (\"Onder\")"
          }
        ],
        "config": {
          "sheetName": "Kwartaal_MO210",
          "rows": 5,
          "cols": 5,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Verkoper",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "C1": {
              "raw": "Commissie",
              "header": true
            },
            "D1": {
              "raw": "Status",
              "header": true
            },
            "E1": {
              "raw": 0.1,
              "format": "percent"
            },
            "A2": {
              "raw": "Sanne"
            },
            "B2": {
              "raw": 1200
            },
            "C2": {
              "raw": ""
            },
            "D2": {
              "raw": ""
            },
            "A3": {
              "raw": "Bilal"
            },
            "B3": {
              "raw": 1500
            },
            "C3": {
              "raw": ""
            },
            "D3": {
              "raw": ""
            },
            "A4": {
              "raw": "Eva"
            },
            "B4": {
              "raw": 800
            },
            "C4": {
              "raw": ""
            },
            "D4": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C4",
              "requireAbsoluteRef": true,
              "requiredRefs": [
                "B4",
                "E1"
              ],
              "alsoRequireFormulaCells": [
                "C2",
                "C3"
              ],
              "expectedValue": 80
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredFunctions": [
                "IF"
              ],
              "expectedValue": "Target"
            },
            "c3": {
              "type": "cellFormula",
              "cell": "D4",
              "requiredFunctions": [
                "IF"
              ],
              "expectedValue": "Onder"
            }
          },
          "completionSummary": "Sterke MO-210 formulebouw! Absolute verwijzingen ($E$1) en ALS-logica zorgen voor foutloze verkoopberekeningen op schaal."
        }
      },
      {
        "id": "n3-excel-w5-m2",
        "title": "Praktijkproef MO-210 (2): SOM.ALS en VERT.ZOEKEN combineren",
        "engine": "excel",
        "briefing": "Bereken in cel C6 de totale omzet (C2:C4) van regio \"West\" (kolom B) met SOM.ALS. Zoek daarnaast in cel E2 de bijbehorende omzet op voor klantcode \"K02\" uit de tabel A2:C4 met VERT.ZOEKEN en exacte overeenkomst.",
        "hint": "Gebruik =SOM.ALS(criteriabereik; criterium; optelbereik) in C6 en =VERT.ZOEKEN(zoekwaarde; tabelmatrix; kolomindex; 0) in E2.",
        "checklist": [
          {
            "id": "c1",
            "label": "Omzet regio West in C6 via SOM.ALS (uitkomst 1900)"
          },
          {
            "id": "c2",
            "label": "Omzet K02 in E2 via VERT.ZOEKEN (uitkomst 900)"
          }
        ],
        "config": {
          "sheetName": "RegioLookup_MO210",
          "rows": 6,
          "cols": 5,
          "selectedCell": "C6",
          "cells": {
            "A1": {
              "raw": "Code",
              "header": true
            },
            "B1": {
              "raw": "Regio",
              "header": true
            },
            "C1": {
              "raw": "Omzet",
              "header": true
            },
            "D1": {
              "raw": "Zoek",
              "header": true
            },
            "E1": {
              "raw": "Resultaat",
              "header": true
            },
            "A2": {
              "raw": "K01"
            },
            "B2": {
              "raw": "West"
            },
            "C2": {
              "raw": 1100
            },
            "D2": {
              "raw": "K02"
            },
            "E2": {
              "raw": ""
            },
            "A3": {
              "raw": "K02"
            },
            "B3": {
              "raw": "Noord"
            },
            "C3": {
              "raw": 900
            },
            "A4": {
              "raw": "K03"
            },
            "B4": {
              "raw": "West"
            },
            "C4": {
              "raw": 800
            },
            "A6": {
              "raw": "Totaal West",
              "header": true
            },
            "C6": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C6",
              "requiredFunctions": [
                "SUMIF"
              ],
              "expectedValue": 1900
            },
            "c2": {
              "type": "cellFormula",
              "cell": "E2",
              "requiredFunctions": [
                "VLOOKUP"
              ],
              "expectedValue": 900
            }
          },
          "completionSummary": "Krachtige data-analyse! Met SOM.ALS en VERT.ZOEKEN koppel en groepeer je verkoopgegevens automatisch zonder handmatig overtypen."
        }
      },
      {
        "id": "n3-excel-w5-m3",
        "title": "Praktijkproef MO-210 (3): Tabelopmaak, voorwaardelijke opmaak en toegankelijke grafiek",
        "engine": "excel",
        "briefing": "Rond de kwartaalrapportage af: maak het bereik op als Excel-tabel, activeer Voorwaardelijke opmaak en voeg een kolomgrafiek met titel \"Kwartaal\" én alt-tekst (≥10 tekens) toe.",
        "hint": "Start → Tabel ▾ → Tabelstijl Groen (Medium) + Opmaak ▾ → Markeringsregels; Invoegen → Kolomgrafiek + titel & alt-tekst.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gegevensbereik opgemaakt als Excel-tabel"
          },
          {
            "id": "c3",
            "label": "Voorwaardelijke opmaak geactiveerd"
          },
          {
            "id": "c2",
            "label": "Kolomgrafiek met titel \"Kwartaal\" en alt-tekst"
          }
        ],
        "config": {
          "sheetName": "Presentatie_MO210",
          "defaultCondThreshold": 1400,
          "rows": 5,
          "cols": 2,
          "selectedCell": "A1",
          "cells": {
            "A1": {
              "raw": "Regio",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "West"
            },
            "B2": {
              "raw": 1900
            },
            "A3": {
              "raw": "Noord"
            },
            "B3": {
              "raw": 1400
            },
            "A4": {
              "raw": "Zuid"
            },
            "B4": {
              "raw": 1100
            }
          },
          "checks": {
            "c1": {
              "type": "tableFormatted"
            },
            "c3": {
              "type": "conditionalFormat"
            },
            "c2": {
              "type": "chart",
              "chartType": "bar",
              "titleIncludes": "kwartaal",
              "altTextMinLength": 10
            }
          },
          "completionSummary": "Klaar voor het management! Excel-tabellen, voorwaardelijke opmaak en toegankelijke grafieken maken afwijkingen direct zichtbaar."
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
