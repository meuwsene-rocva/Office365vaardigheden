(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-excel-w1",
    "level": 2,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 1,
    "isExam": false,
    "title": "Werkbladen inrichten, gegevens invoeren en celopmaak",
    "subtitle": "Een voorraadlijst met valuta-opmaak, kolombreedtes en koprij opzetten voor Groothandel Vers & Co",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 1.3",
      "MO-210 2.2"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "3.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Richt een werkblad overzichtelijk in met duidelijke kolomkoppen, passende kolombreedte en logische gegevensinvoer.",
      "Past getalnotaties zoals Valuta (€) en Procent (%) toe zonder valuta- of procenttekens handmatig in cellen te typen.",
      "Blokkeert de bovenste koprij en maakt een gegevensbereik op als overzichtelijke Excel-tabel voor collega’s in het magazijn."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een voorraadbestand van Groothandel Vers & Co vol ####-hekjes en handmatig getypte eurotekens waardoor Excel niet meer kan rekenen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt het verschil uit tussen celwaarde en getalnotatie, laat zien hoe kolombreedte #### oplost en toont een rustige koprij-opmaak."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten ordenen in de Excel-simulator de voorraadlijst, stellen valuta- en aantalnotaties in, verbreden smalle kolommen en geven de koprij een heldere stijl."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Klassikaal bespreken we waarom het handmatig typen van “€ 12,50” als tekst in een bedrijfsbestand later voor rekenfouten zorgt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle opdrachten van Week 1, bekijken hun score en slaan hun voortgang op in het paspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Tabblad hernoemen",
        "tekst": "Dubbelklik onderaan op het bladtabblad (of open tabblad Controleren) om je werkblad een herkenbare naam te geven (bijv. \"Voorraad\")."
      },
      {
        "titel": "Valuta & Procent",
        "tekst": "Selecteer een cel met een bedrag en klik op \"€ Valuta\" voor nette euro-notatie of \"% Procent\" voor percentages."
      },
      {
        "titel": "Koprij blokkeren & tabel (Ctrl+T)",
        "tekst": "Zet rij 1 vast via Beeld → Titels blokkeren en maak een lijst overzichtelijk op via Start → Tabel ▾ (of Ctrl+T)."
      }
    ],
    "docenttips": "Laat de fout “€ zelf typen vs. valuta-opmaak” visueel zien; zodra studenten merken dat tekst links en getallen rechts uitlijnen, spotten ze dit voortaan zelf.",
    "bpvReflectie": [
      "Waarom is het belangrijk om bedragen consequent als valuta op te maken in een kas- of voorraadlijst?",
      "Hoe voorkom je dat getallen en tekst door elkaar raken in één Excel-kolom?"
    ],
    "missions": [
      {
        "id": "n2-excel-w1-m1",
        "title": "Opdracht 1: Werkblad Voorraad inrichten en bedragen invoeren",
        "engine": "excel",
        "briefing": "Bij Kantine Westpoort ontbreekt het dagbedrag van de koffiebonen in cel B4. Vul het getal 42 in cel B4 in en hernoem het werkblad door onderaan op het bladtabblad te dubbelklikken (of via \"Controleren\") naar \"Voorraad\".",
        "hint": "Klik op cel B4, typ 42 in de formulebalk en druk op Enter. Hernoem daarna het tabblad door onderaan op het bladtabblad te dubbelklikken (of via Controleren).",
        "checklist": [
          {
            "id": "c1",
            "label": "Bedrag 42 ingevoerd in cel B4"
          },
          {
            "id": "c2",
            "label": "Werkblad hernoemd met \"Voorraad\""
          }
        ],
        "config": {
          "sheetName": "Blad1",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B4",
          "cells": {
            "A1": {
              "raw": "Product",
              "header": true
            },
            "B1": {
              "raw": "Kosten",
              "header": true
            },
            "A2": {
              "raw": "Broodjes"
            },
            "B2": {
              "raw": 65
            },
            "A3": {
              "raw": "Melk & sap"
            },
            "B3": {
              "raw": 38
            },
            "A4": {
              "raw": "Koffiebonen"
            },
            "B4": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellValue",
              "cell": "B4",
              "expectedValue": 42
            },
            "c2": {
              "type": "sheetRenamed",
              "includes": "voorraad"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Kantine Westpoort (Werkblad Voorraad inrichten en bedragen invoeren): zo staan de invoergegevens direct op de juiste plek als betrouwbare basis voor vervolgberekeningen."
        }
      },
      {
        "id": "n2-excel-w1-m2",
        "title": "Opdracht 2: Valuta- en procentnotatie toepassen op kasstaat",
        "engine": "excel",
        "briefing": "Maak de bedragen in B2 en B3 netjes op als \"€ Valuta\" en zet het btw-tarief in C2 op \"% Procent\".",
        "hint": "Klik één voor één op B2, B3 (€ Valuta) en C2 (% Procent).",
        "checklist": [
          {
            "id": "c1",
            "label": "Cellen B2 en B3 opgemaakt als € Valuta"
          },
          {
            "id": "c2",
            "label": "Cel C2 opgemaakt als % Procent"
          }
        ],
        "config": {
          "sheetName": "Kasstaat",
          "rows": 5,
          "cols": 4,
          "selectedCell": "B2",
          "cells": {
            "A1": {
              "raw": "Artikel",
              "header": true
            },
            "B1": {
              "raw": "Prijs",
              "header": true
            },
            "C1": {
              "raw": "BTW",
              "header": true
            },
            "A2": {
              "raw": "Lunchpakket"
            },
            "B2": {
              "raw": 12.5
            },
            "C2": {
              "raw": 0.09
            },
            "A3": {
              "raw": "Thermoskan"
            },
            "B3": {
              "raw": 24.95
            },
            "C3": {
              "raw": 0.21
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormat",
              "cells": [
                "B2",
                "B3"
              ],
              "format": "currency"
            },
            "c2": {
              "type": "cellFormat",
              "cell": "C2",
              "format": "percent"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Valuta- en procentnotatie toepassen op kasstaat): daarmee zijn bedragen en percentages direct eenduidig leesbaar zonder verwarring tussen aantallen en euro’s."
        }
      },
      {
        "id": "n2-excel-w1-m3",
        "title": "Opdracht 3: Koprij blokkeren en opmaken als tabel",
        "engine": "excel",
        "briefing": "Zorg dat de kolomkoppen altijd zichtbaar blijven: kies op tabblad Beeld voor \"Titels blokkeren → Bovenste rij blokkeren\" en maak het bereik op tabblad Start op via \"Tabel ▾ → Tabelstijl Groen (Medium)\".",
        "hint": "Ga naar Beeld → Titels blokkeren voor de koprij en Start → Tabel ▾ → Tabelstijl Groen (Medium) (of Ctrl+T).",
        "checklist": [
          {
            "id": "c1",
            "label": "Bovenste rij geblokkeerd"
          },
          {
            "id": "c2",
            "label": "Bereik opgemaakt als overzichtelijke tabel"
          }
        ],
        "config": {
          "sheetName": "Kantine_Lijst",
          "rows": 6,
          "cols": 3,
          "selectedCell": "A1",
          "cells": {
            "A1": {
              "raw": "Product",
              "header": true
            },
            "B1": {
              "raw": "Aantal",
              "header": true
            },
            "C1": {
              "raw": "Prijs",
              "header": true
            },
            "A2": {
              "raw": "Appelsap"
            },
            "B2": {
              "raw": 30
            },
            "C2": {
              "raw": 1.5,
              "format": "currency"
            },
            "A3": {
              "raw": "Tosti"
            },
            "B3": {
              "raw": 45
            },
            "C3": {
              "raw": 2.5,
              "format": "currency"
            }
          },
          "checks": {
            "c1": {
              "type": "frozenTopRow"
            },
            "c2": {
              "type": "tableFormatted"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Groothandel Vers & Co (Koprij blokkeren en opmaken als tabel): zo blijven kolomkoppen altijd zichtbaar tijdens het scrollen door lange lijsten."
        }
      }
    ]
  },
  {
    "id": "n2-excel-w2",
    "level": 2,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 2,
    "isExam": false,
    "title": "Basisformules bouwen met SOM, GEMIDDELDE, MIN en MAX",
    "subtitle": "Weekomzet, laagste dagscore en gemiddelde kassabon berekenen zonder handmatig rekenen bij Webshop FietsPunt",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 4.2"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "5.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Berekent weektotaal en gemiddelde met echte dynamische celformules (=SOM/SUM en =GEMIDDELDE/AVERAGE) zonder eindbedragen hard in te typen.",
      "Bepaalt automatisch de laagste en hoogste dagomzet in een verkoopoverzicht met de functies =MIN en =MAX.",
      "Telt het aantal ingevulde diensten met =AANTAL (COUNT) en sommeert gewerkte uren met =SOM zodat wijzigingen direct meerekenen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij Webshop FietsPunt blijkt een stagiair de weekomzet met een rekenmachine te hebben uitgerekend en ingetypt; na één retourzending klopt het hele weekverslag niet meer."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert de opbouw van een Excel-formule (begint altijd met =, functienaam, celbereik tussen haakjes) en laat zien dat zowel NL- als EN-functies werken."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de Excel-simulator formules voor totale weekomzet, gemiddelde kassabon en laagste en hoogste verkoopdag, waarbij hardgecodeerde getallen direct worden afgekeurd."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We testen samen wat er gebeurt als de dinsdagomzet met € 200 stijgt en bespreken waar studenten op hun BPV automatische optellingen kunnen inzetten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken in de formulebalk of elke uitkomstcel echt een formule bevat en ronden Week 2 af in het Voortgangspaspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Optellen & gemiddelde (NL & EN)",
        "tekst": "Gebruik =SOM(B2:B5) (of =SUM) voor het totaal en =GEMIDDELDE(B2:B5) (of =AVERAGE) voor het gemiddelde — typ nooit zelf het eindgetal in."
      },
      {
        "titel": "Laagste en hoogste waarde",
        "tekst": "Met =MIN(B2:B5) en =MAX(B2:B5) vind je automatisch de rustigste en drukste verkoopdag."
      },
      {
        "titel": "Getallen tellen met AANTAL",
        "tekst": "=AANTAL(B2:B6) (of =COUNT) telt alleen cellen waarin een getal is ingevuld en slaat lege cellen of tekst netjes over."
      }
    ],
    "docenttips": "Wijs studenten erop dat ze zowel Nederlandse (=SOM) als Engelse (=SUM) functies mogen gebruiken, passend bij de taalinstelling op hun stage-laptop.",
    "bpvReflectie": [
      "Waarom geeft Excel je meteen een foutmelding als je het totaal zelf uitrekent en intypt in plaats van =SOM te gebruiken?",
      "Welke basisformules komen in jouw toekomstige beroep het vaakst van pas?"
    ],
    "missions": [
      {
        "id": "n2-excel-w2-m1",
        "title": "Opdracht 1: Weekomzet optellen met =SOM en gemiddelde berekenen",
        "engine": "excel",
        "briefing": "Bereken in cel B6 de totale weekomzet met =SOM(B2:B5) en in cel B7 de gemiddelde dagomzet met =GEMIDDELDE(B2:B5).",
        "hint": "Klik op B6 → typ =SOM(B2:B5) → Enter. Klik op B7 → typ =GEMIDDELDE(B2:B5) → Enter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Totaal in B6 via =SOM(B2:B5) (uitkomst 1000)"
          },
          {
            "id": "c2",
            "label": "Gemiddelde in B7 via =GEMIDDELDE(B2:B5) (uitkomst 250)"
          }
        ],
        "config": {
          "sheetName": "Weekomzet",
          "rows": 7,
          "cols": 3,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Dag",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "Maandag"
            },
            "B2": {
              "raw": 200,
              "format": "currency"
            },
            "A3": {
              "raw": "Dinsdag"
            },
            "B3": {
              "raw": 240,
              "format": "currency"
            },
            "A4": {
              "raw": "Woensdag"
            },
            "B4": {
              "raw": 260,
              "format": "currency"
            },
            "A5": {
              "raw": "Donderdag"
            },
            "B5": {
              "raw": 300,
              "format": "currency"
            },
            "A6": {
              "raw": "Totaal",
              "header": true
            },
            "B6": {
              "raw": "",
              "format": "currency"
            },
            "A7": {
              "raw": "Gemiddelde",
              "header": true
            },
            "B7": {
              "raw": "",
              "format": "currency"
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "SUM"
              ],
              "expectedValue": 1000
            },
            "c2": {
              "type": "cellFormula",
              "cell": "B7",
              "requiredFunctions": [
                "AVERAGE"
              ],
              "expectedValue": 250
            }
          },
          "completionSummary": "Goed uitgevoerd voor Webshop FietsPunt (Weekomzet optellen met =SOM en gemiddelde berekenen): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n2-excel-w2-m2",
        "title": "Opdracht 2: Laagste en hoogste verkoopdag bepalen met MIN en MAX",
        "engine": "excel",
        "briefing": "Bepaal voor de filiaalmanager in cel B6 de laagste dagomzet met =MIN(B2:B5) en in cel B7 de hoogste dagomzet met =MAX(B2:B5).",
        "hint": "Gebruik =MIN(B2:B5) in B6 en =MAX(B2:B5) in B7.",
        "checklist": [
          {
            "id": "c1",
            "label": "Laagste omzet in B6 via =MIN(B2:B5) (uitkomst 180)"
          },
          {
            "id": "c2",
            "label": "Hoogste omzet in B7 via =MAX(B2:B5) (uitkomst 420)"
          }
        ],
        "config": {
          "sheetName": "Verkoopdagen",
          "rows": 7,
          "cols": 3,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Dag",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "Maandag"
            },
            "B2": {
              "raw": 180
            },
            "A3": {
              "raw": "Dinsdag"
            },
            "B3": {
              "raw": 310
            },
            "A4": {
              "raw": "Woensdag"
            },
            "B4": {
              "raw": 420
            },
            "A5": {
              "raw": "Donderdag"
            },
            "B5": {
              "raw": 290
            },
            "A6": {
              "raw": "Laagste (MIN)",
              "header": true
            },
            "B6": {
              "raw": ""
            },
            "A7": {
              "raw": "Hoogste (MAX)",
              "header": true
            },
            "B7": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "MIN"
              ],
              "expectedValue": 180
            },
            "c2": {
              "type": "cellFormula",
              "cell": "B7",
              "requiredFunctions": [
                "MAX"
              ],
              "expectedValue": 420
            }
          },
          "completionSummary": "Goed uitgevoerd voor Webshop FietsPunt (Laagste en hoogste verkoopdag bepalen met MIN en MAX): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n2-excel-w2-m3",
        "title": "Opdracht 3: Aantal ingevulde diensten tellen met AANTAL",
        "engine": "excel",
        "briefing": "Tel in cel B6 hoeveel medewerkers al gewerkte uren hebben ingevuld met =AANTAL(B2:B5) (of =COUNT(B2:B5)) en tel in C6 het totale aantal uren met =SOM(B2:B5).",
        "hint": "AANTAL telt alleen cellen met getallen (negeert tekst of lege cellen).",
        "checklist": [
          {
            "id": "c1",
            "label": "Aantal gevulde uren in B6 via =AANTAL(B2:B5) (uitkomst 3)"
          },
          {
            "id": "c2",
            "label": "Totaal uren in C6 via =SOM(B2:B5) (uitkomst 24)"
          }
        ],
        "config": {
          "sheetName": "Urenregistratie",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Stagiair",
              "header": true
            },
            "B1": {
              "raw": "Uren",
              "header": true
            },
            "C1": {
              "raw": "Controle",
              "header": true
            },
            "A2": {
              "raw": "Nora"
            },
            "B2": {
              "raw": 8
            },
            "A3": {
              "raw": "Youssef"
            },
            "B3": {
              "raw": 8
            },
            "A4": {
              "raw": "Milan"
            },
            "B4": {
              "raw": "Ziek"
            },
            "A5": {
              "raw": "Daan"
            },
            "B5": {
              "raw": 8
            },
            "A6": {
              "raw": "Aantal / Totaal",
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
                "COUNT"
              ],
              "expectedValue": 3
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C6",
              "requiredFunctions": [
                "SUM"
              ],
              "expectedValue": 24
            }
          },
          "completionSummary": "Goed uitgevoerd voor Webshop FietsPunt (Aantal ingevulde diensten tellen met AANTAL): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n2-excel-w3",
    "level": 2,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 3,
    "isExam": false,
    "title": "Doorvoeren met de vulgreep en rekenfouten opsporen",
    "subtitle": "Urenstaten snel doortrekken met de vulgreep en veelvoorkomende #NAAM?- en #DEEL/0!-fouten oplossen bij Techniekservice IJ",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 2.1",
      "MO-210 4.1"
    ],
    "digCompRefs": [
      "5.1 (Niveau A)",
      "3.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Gebruikt de vulgreep (AutoFill) om reeksen en relatieve vermenigvuldigingsformules foutloos door te voeren.",
      "Herleidt en herstelt veelvoorkomende Excel-foutcodes (#NAAM?, #DEEL/0!, #WAARDE!) zonder handmatige data te verliezen.",
      "Berekent nettoprijzen na een vaste korting met een vermenigvuldigingsformule en voert deze foutloos door over alle productrijen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een monteursurenstaat van Techniekservice IJ staat vol #NAAM?- en #DEEL/0!-meldingen vlak voor de salarisronde; studenten speuren samen naar wat er mis is gegaan."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe de vulgreep relatieve celverwijzingen slim meeschuift en legt de drie meest voorkomende Excel-foutmeldingen helder uit met een kort spiekoverzicht."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Excel-simulator voeren studenten uren-maal-tariefformules door met de vulgreep en repareren zij drie defecte werkbladcellen met echte foutcodes."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken een vast drie-stappenplan voor als een formule op de werkvloer een foutcode geeft: klik op de cel, lees de formulebalk en controleer de verwezen cellen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle foutmeldingen uit het werkblad zijn verdwenen en slaan hun resultaat voor Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Vulgreep (Doorvoeren)",
        "tekst": "Zet een formule in rij 2 (bijv. =B2*C2) en klik op Start op \"Doorvoeren ▾\" om alle rijen eronder automatisch in te vullen."
      },
      {
        "titel": "Foutcodes herkennen",
        "tekst": "#NAAM? = spelfout in functienaam; #DEEL/0! = delen door 0."
      },
      {
        "titel": "Korting berekenen met factor",
        "tekst": "Bereken 10% korting met =B2*0,9 (of =B2*0.9) en voer de formule met \"Doorvoeren ▾\" door over alle artikelrijen."
      }
    ],
    "docenttips": "Moedig studenten aan om foutcodes als handige hints te zien in plaats van “kapot”; #NAAM? betekent vrijwel altijd een tikfout in de functienaam.",
    "bpvReflectie": [
      "Hoe voorkomt de vulgreep typfouten bij een factuur met 40 artikelregels?",
      "Wat controleer je direct als je #NAAM? of #DEEL/0! in een spreadsheet ziet staan?"
    ],
    "missions": [
      {
        "id": "n2-excel-w3-m1",
        "title": "Opdracht 1: Regelbedragen uitrekenen en doorvoeren met de vulgreep",
        "engine": "excel",
        "briefing": "Reken in cel D2 het regelbedrag uit met =B2*C2 en gebruik daarna op tabblad Start de knop \"Doorvoeren ▾\" om D3 en D4 automatisch te laten berekenen.",
        "hint": "Typ =B2*C2 in D2, bevestig met Ctrl+Enter (of klik na Enter opnieuw op cel D2) en klik daarna op \"Doorvoeren ▾\" op tabblad Start (of sleep de groene vulgreep naar D4).",
        "checklist": [
          {
            "id": "c1",
            "label": "Formule =B2*C2 in D2 (uitkomst 50)"
          },
          {
            "id": "c2",
            "label": "Doorgevoerd naar D3 (uitkomst 45) en D4 (uitkomst 60)"
          }
        ],
        "config": {
          "sheetName": "Bestellijst",
          "rows": 6,
          "cols": 4,
          "selectedCell": "D2",
          "cells": {
            "A1": {
              "raw": "Artikel",
              "header": true
            },
            "B1": {
              "raw": "Aantal",
              "header": true
            },
            "C1": {
              "raw": "Stukprijs",
              "header": true
            },
            "D1": {
              "raw": "Subtotaal",
              "header": true
            },
            "A2": {
              "raw": "Map A4"
            },
            "B2": {
              "raw": 10
            },
            "C2": {
              "raw": 5,
              "format": "currency"
            },
            "D2": {
              "raw": "",
              "format": "currency"
            },
            "A3": {
              "raw": "Notitieblok"
            },
            "B3": {
              "raw": 15
            },
            "C3": {
              "raw": 3,
              "format": "currency"
            },
            "D3": {
              "raw": "",
              "format": "currency"
            },
            "A4": {
              "raw": "Markeerstift"
            },
            "B4": {
              "raw": 30
            },
            "C4": {
              "raw": 2,
              "format": "currency"
            },
            "D4": {
              "raw": "",
              "format": "currency"
            },
            "A5": {
              "raw": "Totaal",
              "header": true
            },
            "D5": {
              "raw": "=SOM(D2:D4)",
              "format": "currency"
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D2",
              "requiredRefs": [
                "B2",
                "C2"
              ],
              "expectedValue": 50
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D4",
              "requiredRefs": [
                "B4",
                "C4"
              ],
              "alsoRequireFormulaCells": [
                "D3"
              ],
              "expectedValue": 60
            }
          },
          "completionSummary": "Goed uitgevoerd voor Techniekservice IJ (Regelbedragen uitrekenen en doorvoeren met de vulgreep): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n2-excel-w3-m2",
        "title": "Opdracht 2: Foutmeldingen #NAAM? en #DEEL/0! opsporen en herstellen",
        "engine": "excel",
        "briefing": "Een collega maakte twee rekenfouten: cel B5 geeft #NAAM? door een spelfout (\"=SOOM\") en cel C2 geeft #DEEL/0! door delen door nul. Herstel B5 naar =SOM(B2:B4) en vervang 0 in D2 of herstel C2 naar =B2/2.",
        "hint": "Verbeter B5 naar =SOM(B2:B4) en zet in C2 een geldige deling zonder nul, bijvoorbeeld =B2/2.",
        "checklist": [
          {
            "id": "c1",
            "label": "#NAAM? in B5 hersteld naar =SOM(B2:B4) (uitkomst 90)"
          },
          {
            "id": "c2",
            "label": "#DEEL/0! in C2 opgelost (geen foutmelding meer)"
          }
        ],
        "config": {
          "sheetName": "Foutcontrole",
          "rows": 6,
          "cols": 4,
          "selectedCell": "B5",
          "cells": {
            "A1": {
              "raw": "Post",
              "header": true
            },
            "B1": {
              "raw": "Kosten",
              "header": true
            },
            "C1": {
              "raw": "Per persoon",
              "header": true
            },
            "D1": {
              "raw": "Deler",
              "header": true
            },
            "A2": {
              "raw": "Reis"
            },
            "B2": {
              "raw": 40
            },
            "C2": {
              "raw": "=B2/D2"
            },
            "D2": {
              "raw": 0
            },
            "A3": {
              "raw": "Materiaal"
            },
            "B3": {
              "raw": 30
            },
            "A4": {
              "raw": "Lunch"
            },
            "B4": {
              "raw": 20
            },
            "A5": {
              "raw": "Totaal",
              "header": true
            },
            "B5": {
              "raw": "=SOOM(B2:B4)"
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B5",
              "requiredFunctions": [
                "SUM"
              ],
              "expectedValue": 90
            },
            "c2": {
              "type": "cellNoError",
              "cell": "C2"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Techniekservice IJ (Foutmeldingen #NAAM? en #DEEL/0! opsporen en herstellen): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      },
      {
        "id": "n2-excel-w3-m3",
        "title": "Opdracht 3: Nettoprijs met vaste korting berekenen over alle rijen",
        "engine": "excel",
        "briefing": "Bereken in cel C2 de prijs na 10% korting (=B2*0,9 of =B2*0.9) en voer de formule door naar C3 en C4 met de vulgreep.",
        "hint": "Typ =B2*0,9 (of =B2*0.9) in C2, bevestig met Ctrl+Enter (of klik na Enter opnieuw op cel C2) en klik op Start op \"Doorvoeren ▾\" (of sleep de vulgreep naar C4).",
        "checklist": [
          {
            "id": "c1",
            "label": "Kortingsformule in C2 (uitkomst 90)"
          },
          {
            "id": "c2",
            "label": "Doorgevoerd naar C4 (uitkomst 45)"
          }
        ],
        "config": {
          "sheetName": "Kortingen",
          "rows": 5,
          "cols": 3,
          "selectedCell": "C2",
          "cells": {
            "A1": {
              "raw": "Artikel",
              "header": true
            },
            "B1": {
              "raw": "Adviesprijs",
              "header": true
            },
            "C1": {
              "raw": "Actieprijs",
              "header": true
            },
            "A2": {
              "raw": "Jas"
            },
            "B2": {
              "raw": 100
            },
            "C2": {
              "raw": ""
            },
            "A3": {
              "raw": "Broek"
            },
            "B3": {
              "raw": 80
            },
            "C3": {
              "raw": ""
            },
            "A4": {
              "raw": "Trui"
            },
            "B4": {
              "raw": 50
            },
            "C4": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "C2",
              "requiredRefs": [
                "B2"
              ],
              "expectedValue": 90
            },
            "c2": {
              "type": "cellFormula",
              "cell": "C4",
              "requiredRefs": [
                "B4"
              ],
              "alsoRequireFormulaCells": [
                "C3"
              ],
              "expectedValue": 45
            }
          },
          "completionSummary": "Goed uitgevoerd voor Techniekservice IJ (Nettoprijs met vaste korting berekenen over alle rijen): daarmee rekent het werkblad automatisch mee bij prijs- of aantalswijzigingen en voorkom je kostbare rekenfouten."
        }
      }
    ]
  },
  {
    "id": "n2-excel-w4",
    "level": 2,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 4,
    "isExam": false,
    "title": "Gegevens sorteren, filteren en een eerste grafiek maken",
    "subtitle": "Bestellingen filteren op filiaal en een duidelijke kolomgrafiek met titel plaatsen voor Magazijn Havenwest",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 3.3",
      "MO-210 5.1"
    ],
    "digCompRefs": [
      "1.1 (Niveau A)",
      "3.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Blokkeert de koprij en sorteert een verkooplijst van hoog naar laag zonder dat rijen uit elkaar getrokken worden.",
      "Maakt een verkoopoverzicht op als Excel-tabel en past een filter toe om alleen de bestellingen van één specifieke categorie te tonen.",
      "Maakt een overzichtelijke kolomgrafiek met duidelijke grafiektitel op basis van het juiste gegevensbereik."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "De magazijnchef van Havenwest wil binnen twee minuten zien welke drie orders van filiaal West het grootst zijn en hoe de weekverkopen zich visueel verhouden."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert veilig sorteren, gericht filteren op categorie en het selecteren van exact de juiste cellen (zonder de totaalrij!) voor een kolomgrafiek."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten sorteren en filteren de bestellijst in de Excel-simulator en genereren een heldere kolomgrafiek met een beschrijvende Nederlandse titel."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We kijken samen waarom het per ongeluk meeselecteren van de totaalrij een grafiek direct onleesbaar maakt en wanneer een staaf- of kolomgrafiek het sterkst werkt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken of filter, sortering en grafiektitel op groen staan en bewaren hun voortgang als voorbereiding op Week 5."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Titels blokkeren & Sorteren",
        "tekst": "Blokkeer de koprij via Beeld → Titels blokkeren en sorteer bedragen van hoog naar laag via Gegevens → Sorteren."
      },
      {
        "titel": "Tabel & Filteren op categorie",
        "tekst": "Maak de lijst op als tabel (Start → Tabel ▾ of Ctrl+T) en filter op tabblad Gegevens op één specifieke categorie."
      },
      {
        "titel": "Grafiek met titel",
        "tekst": "Kies Invoegen → Kolomgrafiek en vul direct een duidelijke grafiektitel in."
      }
    ],
    "docenttips": "Let erop dat studenten het verschil zien tussen filteren (rijen tijdelijk verbergen) en verwijderen; dat voorkomt paniek op de werkvloer.",
    "bpvReflectie": [
      "Wanneer kies je voor een kolomgrafiek en wanneer liever voor een lijngrafiek?",
      "Hoe helpt filteren om in een lijst van 500 bestellingen snel één klant of regio te vinden?"
    ],
    "missions": [
      {
        "id": "n2-excel-w4-m1",
        "title": "Opdracht 1: Verkooplijst sorteren van hoog naar laag",
        "engine": "excel",
        "briefing": "Zet eerst op tabblad \"Beeld\" de koprij vast via \"Titels blokkeren → Bovenste rij blokkeren\" zodat de kolomnamen in beeld blijven, en sorteer daarna op tabblad \"Gegevens\" kolom B van hoog naar laag (\"Aflopend sorteren (Z → A / 9 → 0)\").",
        "hint": "Gebruik Beeld → Titels blokkeren voor het vastzetten van rij 1 en Gegevens → Sorteren voor \"Aflopend sorteren (Z → A / 9 → 0)\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Bovenste koprij geblokkeerd voor beter overzicht"
          },
          {
            "id": "c2",
            "label": "Gegevens gesorteerd op kolom B (hoog naar laag)"
          }
        ],
        "config": {
          "sheetName": "Afdelingen",
          "initialTab": "gegevens",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B2",
          "cells": {
            "A1": {
              "raw": "Afdeling",
              "header": true
            },
            "B1": {
              "raw": "Verkoop",
              "header": true
            },
            "C1": {
              "raw": "Regio",
              "header": true
            },
            "A2": {
              "raw": "Groente"
            },
            "B2": {
              "raw": 420
            },
            "C2": {
              "raw": "Noord"
            },
            "A3": {
              "raw": "Bakkerij"
            },
            "B3": {
              "raw": 890
            },
            "C3": {
              "raw": "West"
            },
            "A4": {
              "raw": "Zuivel"
            },
            "B4": {
              "raw": 610
            },
            "C4": {
              "raw": "Noord"
            },
            "A5": {
              "raw": "Dranken"
            },
            "B5": {
              "raw": 310
            },
            "C5": {
              "raw": "Zuid"
            }
          },
          "checks": {
            "c1": {
              "type": "frozenTopRow"
            },
            "c2": {
              "type": "sorted",
              "col": "B",
              "dir": "desc"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Magazijn Havenwest (Verkooplijst sorteren van hoog naar laag): zo blijven kolomkoppen altijd zichtbaar tijdens het scrollen door lange lijsten."
        }
      },
      {
        "id": "n2-excel-w4-m2",
        "title": "Opdracht 2: Filteren op specifieke categorie in verkoopoverzicht",
        "engine": "excel",
        "briefing": "Maak van het verkoopoverzicht op tabblad \"Start\" eerst een overzichtelijke Excel-tabel (\"Tabel ▾ → Tabelstijl Groen (Medium)\", of Ctrl+T) en filter daarna op tabblad \"Gegevens\" op \"Bakkerij\" zodat alleen de relevante regel in beeld blijft.",
        "hint": "Klik op tabblad Start op \"Tabel ▾ → Tabelstijl Groen (Medium)\" (of druk op Ctrl+T) en filter daarna op tabblad Gegevens op \"Bakkerij\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Verkoopoverzicht opgemaakt als Excel-tabel"
          },
          {
            "id": "c2",
            "label": "Filter op \"Bakkerij\" actief"
          }
        ],
        "config": {
          "sheetName": "Filteroefening",
          "initialTab": "gegevens",
          "rows": 5,
          "cols": 3,
          "selectedCell": "A2",
          "cells": {
            "A1": {
              "raw": "Afdeling",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "Bakkerij"
            },
            "B2": {
              "raw": 890
            },
            "A3": {
              "raw": "Zuivel"
            },
            "B3": {
              "raw": 610
            },
            "A4": {
              "raw": "Groente"
            },
            "B4": {
              "raw": 420
            }
          },
          "checks": {
            "c1": {
              "type": "tableFormatted"
            },
            "c2": {
              "type": "filtered",
              "value": "bakkerij"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Magazijn Havenwest (Filteren op specifieke categorie in verkoopoverzicht): zo groeien totalen, filters en opmaak automatisch mee zodra een collega nieuwe rijen toevoegt."
        }
      },
      {
        "id": "n2-excel-w4-m3",
        "title": "Opdracht 3: Eerste kolomgrafiek bouwen met duidelijke titel",
        "engine": "excel",
        "briefing": "Voeg op tabblad Invoegen een \"Kolomgrafiek\" toe en geef de grafiek een titel waarin het woord \"Omzet\" voorkomt.",
        "hint": "Invoegen → Kolomgrafiek; pas daarna de grafiektitel onder de grafiek aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Kolomgrafiek ingevoegd vanuit de verkoopcijfers"
          },
          {
            "id": "c2",
            "label": "Grafiektitel ingevuld met het woord \"Omzet\""
          }
        ],
        "config": {
          "sheetName": "Verkoopgrafiek",
          "initialTab": "invoegen",
          "rows": 5,
          "cols": 2,
          "selectedCell": "A1",
          "cells": {
            "A1": {
              "raw": "Maand",
              "header": true
            },
            "B1": {
              "raw": "Omzet",
              "header": true
            },
            "A2": {
              "raw": "Januari"
            },
            "B2": {
              "raw": 1200
            },
            "A3": {
              "raw": "Februari"
            },
            "B3": {
              "raw": 1450
            },
            "A4": {
              "raw": "Maart"
            },
            "B4": {
              "raw": 1680
            }
          },
          "checks": {
            "c1": {
              "type": "chart",
              "chartType": "bar"
            },
            "c2": {
              "type": "chart",
              "chartType": "bar",
              "titleIncludes": "omzet"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Magazijn Havenwest (Eerste kolomgrafiek bouwen met duidelijke titel): zo maakt één oogopslag op de grafiek de cijferontwikkeling direct begrijpelijk voor team en management."
        }
      }
    ]
  },
  {
    "id": "n2-excel-w5",
    "level": 2,
    "onderdeel": "excel",
    "onderdeelLabel": "Microsoft Excel",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Excel Niveau 2: Weekbudget en verkoopgrafiek",
    "subtitle": "Een compleet afdelingsbudget opmaken, doorrekenen met basisformules, sorteren en visualiseren voor het teamoverleg",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-210 2.2",
      "MO-210 4.2",
      "MO-210 5.1"
    ],
    "digCompRefs": [
      "3.1 (Niveau B)",
      "5.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Berekent regelbedragen en weektotaal van een afdelingsbudget met doorgevoerde formules en =SOM, inclusief juiste € Valuta-notatie.",
      "Analyseert weekverkopen zelfstandig met de dynamische functies =GEMIDDELDE en =MAX zonder handmatige uitkomsten in te typen.",
      "Sorteert verkoopcijfers van hoog naar laag, maakt een leesbare verkoopgrafiek en hernoemt het werkblad netjes (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef Excel Niveau 2 met de opdracht van de teamleider: één foutloos weekbudget met grafiek dat direct op het scherm tijdens het teamoverleg gebruikt kan worden."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent benoemt de toetseisen van de Praktijkproef: uitsluitend echte formules (geen ingetypte eindgetallen), nul foutcodes en minimaal 80% score voor het PDF-certificaat."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de Excel-simulator: celopmaak, formules met vulgreep, foutopsporing, sorteren en grafiek."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken we welke Excel-handeling het meest uitdagend was en hoe studenten de formulecontrole op stage kunnen toepassen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat met ROCvA-huisstijl en leveren dit in bij de Canvas LMS-opdracht."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 Excel",
        "tekst": "Combineer =SOM, =GEMIDDELDE, vulgreep, valutanotatie, sorteren en een kolomgrafiek."
      },
      {
        "titel": "Formules & celverwijzingen",
        "tekst": "Begin elke berekening met = (bijv. =SOM(B2:B5) of =GEMIDDELDE(B2:B5)). Druk op F2 om een cel te bewerken en Enter om te bevestigen."
      },
      {
        "titel": "Valuta, sorteren & grafiek",
        "tekst": "Stel euro’s in via Start → Getalnotatie (€ Valuta), sorteer via Gegevens → Sorteren en voeg een grafiek toe via Invoegen → Grafiek."
      }
    ],
    "docenttips": "Moedig studenten aan om na het invullen van elke formule even één invoergetal mentaal te checken: beweegt de formule mee, dan zit de logica goed.",
    "bpvReflectie": [
      "Hoe controleer je of alle formules in je weekbudget nog kloppen nadat één prijs verandert?",
      "Wat maakt een verkoopgrafiek in één oogopslag duidelijk voor je teamleider?"
    ],
    "missions": [
      {
        "id": "n2-excel-w5-m1",
        "title": "Praktijkproef 1: Weekbudget optellen en valuta opmaken",
        "engine": "excel",
        "briefing": "Bereken in cel D2 het regelbedrag (aantal in B2 vermenigvuldigd met prijs in C2) en voer de formule door t/m D4. Tel daarna in cel D5 het weektotaal van D2:D4 op met de functie SOM en maak D5 op als € Valuta.",
        "hint": "Begin elke formule met = (bijv. =cel1*cel2 voor het regelbedrag en =SOM(begin:eind) voor het totaal), gebruik \"Doorvoeren ▾\" en kies daarna € Valuta.",
        "checklist": [
          {
            "id": "c1",
            "label": "Regelbedragen D2 t/m D4 met formule berekend"
          },
          {
            "id": "c2",
            "label": "Totaal in D5 berekend met een SOM-formule (uitkomst 220)"
          },
          {
            "id": "c3",
            "label": "Cel D5 opgemaakt als € Valuta"
          }
        ],
        "config": {
          "sheetName": "Weekbudget_N2",
          "rows": 6,
          "cols": 4,
          "selectedCell": "D2",
          "cells": {
            "A1": {
              "raw": "Product",
              "header": true
            },
            "B1": {
              "raw": "Aantal",
              "header": true
            },
            "C1": {
              "raw": "Prijs",
              "header": true
            },
            "D1": {
              "raw": "Totaal",
              "header": true
            },
            "A2": {
              "raw": "Koffie"
            },
            "B2": {
              "raw": 20
            },
            "C2": {
              "raw": 4
            },
            "D2": {
              "raw": ""
            },
            "A3": {
              "raw": "Thee"
            },
            "B3": {
              "raw": 20
            },
            "C3": {
              "raw": 3
            },
            "D3": {
              "raw": ""
            },
            "A4": {
              "raw": "Broodjes"
            },
            "B4": {
              "raw": 16
            },
            "C4": {
              "raw": 5
            },
            "D4": {
              "raw": ""
            },
            "A5": {
              "raw": "Totaal",
              "header": true
            },
            "D5": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "D4",
              "requiredRefs": [
                "B4",
                "C4"
              ],
              "alsoRequireFormulaCells": [
                "D2",
                "D3"
              ],
              "expectedValue": 80
            },
            "c2": {
              "type": "cellFormula",
              "cell": "D5",
              "requiredFunctions": [
                "SUM"
              ],
              "expectedValue": 220
            },
            "c3": {
              "type": "cellFormat",
              "cell": "D5",
              "format": "currency"
            }
          },
          "completionSummary": "Rekenzeker! Door een echte SOM-formule en valuta-opmaak past het weekbudget zich automatisch aan bij wijzigingen."
        }
      },
      {
        "id": "n2-excel-w5-m2",
        "title": "Praktijkproef 2: Gemiddelde en hoogste verkoop berekenen",
        "engine": "excel",
        "briefing": "Bereken in cel B6 de gemiddelde dagomzet over het bereik B2:B5 (functie GEMIDDELDE) en bepaal in cel B7 de hoogste dagomzet over hetzelfde bereik (functie MAX).",
        "hint": "Gebruik de structuur =GEMIDDELDE(bereik) in B6 en =MAX(bereik) in B7 (of Engels AVERAGE / MAX).",
        "checklist": [
          {
            "id": "c1",
            "label": "Gemiddelde in B6 (uitkomst 350)"
          },
          {
            "id": "c2",
            "label": "Maximum in B7 (uitkomst 500)"
          }
        ],
        "config": {
          "sheetName": "Analyse_N2",
          "rows": 7,
          "cols": 2,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Dag",
              "header": true
            },
            "B1": {
              "raw": "Verkoop",
              "header": true
            },
            "A2": {
              "raw": "Ma"
            },
            "B2": {
              "raw": 250
            },
            "A3": {
              "raw": "Di"
            },
            "B3": {
              "raw": 350
            },
            "A4": {
              "raw": "Wo"
            },
            "B4": {
              "raw": 300
            },
            "A5": {
              "raw": "Do"
            },
            "B5": {
              "raw": 500
            },
            "A6": {
              "raw": "Gemiddelde",
              "header": true
            },
            "B6": {
              "raw": ""
            },
            "A7": {
              "raw": "Hoogste",
              "header": true
            },
            "B7": {
              "raw": ""
            }
          },
          "checks": {
            "c1": {
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "AVERAGE"
              ],
              "expectedValue": 350
            },
            "c2": {
              "type": "cellFormula",
              "cell": "B7",
              "requiredFunctions": [
                "MAX"
              ],
              "expectedValue": 500
            }
          },
          "completionSummary": "Goed geanalyseerd! Met GEMIDDELDE en MAX zie je op de werkvloer in één oogopslag wat de piekverkopen zijn."
        }
      },
      {
        "id": "n2-excel-w5-m3",
        "title": "Praktijkproef 3: Sorteren en verkoopgrafiek opleveren",
        "engine": "excel",
        "briefing": "Sorteer op Gegevens kolom B van hoog naar laag, voeg op Invoegen een Kolomgrafiek toe met \"Verkoop\" in de titel en hernoem het werkblad naar \"Eindoverzicht\".",
        "hint": "Doorloop Gegevens (Sorteren), Invoegen (Kolomgrafiek + titel) en bladtabblad onderaan / Controleren (Hernoemen).",
        "checklist": [
          {
            "id": "c1",
            "label": "Verkoopcijfers gesorteerd (hoog → laag)"
          },
          {
            "id": "c2",
            "label": "Kolomgrafiek met \"Verkoop\" in de titel ingevoegd"
          },
          {
            "id": "c3",
            "label": "Werkblad hernoemd naar Eindoverzicht"
          }
        ],
        "config": {
          "sheetName": "Blad1",
          "initialTab": "gegevens",
          "rows": 5,
          "cols": 2,
          "selectedCell": "B2",
          "cells": {
            "A1": {
              "raw": "Productgroep",
              "header": true
            },
            "B1": {
              "raw": "Verkoop",
              "header": true
            },
            "A2": {
              "raw": "Dranken"
            },
            "B2": {
              "raw": 320
            },
            "A3": {
              "raw": "Lunch"
            },
            "B3": {
              "raw": 680
            },
            "A4": {
              "raw": "Snacks"
            },
            "B4": {
              "raw": 450
            }
          },
          "checks": {
            "c1": {
              "type": "sorted",
              "col": "B",
              "dir": "desc"
            },
            "c2": {
              "type": "chart",
              "chartType": "bar",
              "titleIncludes": "verkoop"
            },
            "c3": {
              "type": "sheetRenamed",
              "includes": "eindoverzicht"
            }
          },
          "completionSummary": "Overzichtelijk opgeleverd! Gesorteerde cijfers met een heldere grafiek overtuigen collega’s veel sneller dan losse getallen."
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
