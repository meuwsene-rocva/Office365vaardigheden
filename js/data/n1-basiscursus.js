(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n1-basis-w1",
    "level": 1,
    "onderdeel": "basis",
    "onderdeelLabel": "Basiscursus Microsoft 365 (Office 365)",
    "week": 1,
    "isExam": false,
    "title": "Starten in Microsoft 365 en ordenen in OneDrive",
    "subtitle": "Werkmappen aanmaken en stagebestanden netjes hernoemen bij Distributiecentrum Westpoort",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Digital Literacy 1 & 6",
      "OneDrive Basis"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "5.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Maakt logische werkmappen aan in OneDrive voor school- en stagebestanden.",
      "Hernoemt onduidelijke losse bestanden naar heldere, herkenbare bestandsnamen met datum.",
      "Verplaatst binnengekomen documenten naar de juiste map zodat collega’s ze direct terugvinden."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een rommelige digitale werkmap van een eerstejaars stagiair bij Distributiecentrum Westpoort en bespreken waarom verloren werkbonnen op de werkvloer direct vertraging geven."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont het verschil tussen lokaal opslaan en OneDrive in Microsoft 365 (Office 365) en laat stap voor stap zien hoe je een map maakt, hernoemt en weergavevoorkeuren aanpast."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten bouwen in de OneDrive-simulator een mappenstructuur voor Stage en School, hernoemen vijf onduidelijke bestanden en slepen of tikken elk bestand naar de juiste werkmap."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Klassikaal vergelijken we hoe verschillende studenten hun stagebestanden ordenen en benoemen we één vaste regel voor bestandsnamen die direct bruikbaar is op BPV."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle opdrachten op groen staan, slaan hun score op in het Voortgangspaspoort en noteren één aandachtspunt voor hun eigen OneDrive."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Map maken in Windows 11 Verkenner",
        "tekst": "Klik met de rechtermuisknop op het lege witte vlak → Nieuw ▸ Map (of gebruik \"+ Nieuw ▾ → Map\" of Ctrl+Shift+N). Typ de mapnaam en druk op Enter."
      },
      {
        "titel": "Naam wijzigen met F2 of rechtermuisknop",
        "tekst": "Selecteer het bestand en druk op F2, klik op \"Naam wijzigen (F2)\" of kies Rechtermuisknop → Naam wijzigen. Vermijd spaties (bijv. \"Werkbon_2026.docx\")."
      },
      {
        "titel": "Bestand verplaatsen naar een map",
        "tekst": "Sleep het bestand direct op de gele map, gebruik de werkbalkknop \"Verplaatsen\", óf kies Knippen (Ctrl+X) → dubbelklik map → Plakken (Ctrl+V)."
      }
    ],
    "docenttips": "Laat Entree-studenten eerst op een groot scherm zien dat dubbelklikken op een map opent en één tik selecteert; wijs bij iPad-gebruikers direct op de werkbalkknop \"Verplaatsen\".",
    "bpvReflectie": [
      "Welke mappen gebruikt jouw stagebedrijf om werkbonnen, roosters en formulieren overzichtelijk te bewaren?",
      "Waarom kost een bestand met de naam \"Nieuw document (3)\" op de werkvloer extra tijd voor jou en je collega’s?"
    ],
    "missions": [
      {
        "id": "n1-basis-w1-m1",
        "title": "Opdracht 1: Werkmap Stage aanmaken in OneDrive",
        "engine": "onedrive",
        "briefing": "Bij Distributiecentrum Westpoort staan al je bestanden nog los in Mijn bestanden. Maak in de Windows 11 Verkenner twee nieuwe mappen aan: één met \"Stage\" in de naam (bijv. \"Stage_Westpoort\") en een tweede map \"Werkbonnen\".",
        "hint": "Klik met je rechtermuisknop op het lege vlak in Verkenner → Nieuw ▸ Map (of klik linksboven op \"+ Nieuw ▾ → Map\"), typ de naam en druk op Enter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Map met \"Stage\" in de naam aangemaakt in OneDrive"
          },
          {
            "id": "c2",
            "label": "Map met \"Werkbonnen\" in de naam aangemaakt in OneDrive"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "losse_aantekening.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "folderExists",
              "nameIncludes": "stage",
              "area": "onedrive"
            },
            "c2": {
              "type": "folderExists",
              "nameIncludes": "werkbonnen",
              "area": "onedrive"
            }
          },
          "completionSummary": "Goed begin! Je hebt nu twee duidelijke mappen aangemaakt in Windows Verkenner & OneDrive."
        }
      },
      {
        "id": "n1-basis-w1-m2",
        "title": "Opdracht 2: Onduidelijk stagebestand netjes hernoemen",
        "engine": "onedrive",
        "briefing": "In Mijn bestanden staat het bestand \"doc1_oud_versie.docx\". Wijzig de naam van dit bestand in Windows Verkenner zodat het jaartal \"2026\" en het woord \"Werkbon\" in de naam staan en er geen spaties in zitten (bijv. \"Werkbon_2026.docx\").",
        "hint": "Klik met de rechtermuisknop op het bestand → Naam wijzigen (of selecteer het bestand en gebruik \"Naam wijzigen (F2)\"), typ de nieuwe naam en druk op Enter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand bevat \"Werkbon\" en \"2026\" zonder spaties"
          },
          {
            "id": "c2",
            "label": "Oude tekst \"oud\" is verwijderd uit de bestandsnaam"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "doc1_oud_versie.docx",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "werkbon",
              "noSpaces": true
            },
            "c2": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "2026",
              "excludes": "oud"
            }
          },
          "completionSummary": "Keurig hernoemd! Collega’s herkennen het bestand nu direct."
        }
      },
      {
        "id": "n1-basis-w1-m3",
        "title": "Opdracht 3: Bestanden opruimen in de juiste werkmap",
        "engine": "onedrive",
        "briefing": "Verplaats de binnengekomen pakbon (\"Pakbon_104.pdf\") vanuit Mijn bestanden naar de gele map \"Werkbonnen\" en verplaats \"Stagecontract_2026.pdf\" naar de map \"Stage\".",
        "hint": "Sleep elk bestand direct op de juiste gele map in Verkenner, klik op de werkbalkknop \"Verplaatsen\", of gebruik Knippen (Ctrl+X) → map openen → Plakken (Ctrl+V).",
        "checklist": [
          {
            "id": "c1",
            "label": "Pakbon_104.pdf verplaatst naar map Werkbonnen"
          },
          {
            "id": "c2",
            "label": "Stagecontract_2026.pdf verplaatst naar map Stage"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "fl-wb",
              "name": "Werkbonnen",
              "area": "onedrive"
            },
            {
              "id": "fl-st",
              "name": "Stage",
              "area": "onedrive"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Pakbon_104.pdf",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Stagecontract_2026.pdf",
              "folderId": "root",
              "deleted": false,
              "share": {
                "scope": "private",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "fl-wb"
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f2",
              "folderId": "fl-st"
            }
          },
          "completionSummary": "Alle bestanden staan netjes op de juiste plek in Windows Verkenner & OneDrive!"
        }
      }
    ]
  },
  {
    "id": "n1-basis-w2",
    "level": 1,
    "onderdeel": "basis",
    "onderdeelLabel": "Basiscursus Microsoft 365 (Office 365)",
    "week": 2,
    "isExam": false,
    "title": "Zakelijk e-mailen en nepberichten herkennen in Outlook",
    "subtitle": "Een nette ziekmelding met bijlage sturen en een phishingmail melden in je eerste stageweek",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Digital Literacy 3 & 4",
      "Outlook Basis"
    ],
    "digCompRefs": [
      "2.1 (Niveau A)",
      "4.1 (Niveau A)",
      "4.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Stelt een korte, beleefde zakelijke e-mail op met duidelijk onderwerp, aanhef en afsluiting.",
      "Voegt de gevraagde bijlage toe en controleert het adresveld vóór het verzenden.",
      "Herkent opvallende signalen van een phishingmail en meldt deze zonder op een link te klikken."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Studenten lezen twee echte voorbeelden: een app-achtige mail zonder onderwerp en een nepbericht over een geblokkeerd stageaccount, en benoemen wat meteen misgaat."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent loopt de vaste onderdelen van een zakelijke Outlook-mail langs en laat drie eenvoudige controles zien waarmee je een valse afzender of verdachte link direct herkent."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator schrijven studenten een nette ziekmelding met het juiste verzuimformulier als bijlage en filteren en rapporteren zij verdachte phishingberichten uit de inbox."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken met de groep wanneer je op stage beter kunt bellen of mailen en wat je doet als je per ongeluk twijfelt over een link van een onbekende afzender."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken hun foutenteller in Outlook, bespreken één leermoment over veilig mailen en bevestigen dat Week 2 is vastgelegd in hun voortgangsoverzicht."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Zakelijke e-mail",
        "tekst": "Vul altijd een duidelijk onderwerp, nette aanhef, korte boodschap en je naam in."
      },
      {
        "titel": "Bijlage niet vergeten",
        "tekst": "Klik eerst op \"Bijlage toevoegen\" voordat je op Verzenden drukt."
      },
      {
        "titel": "Nepbericht (phishing)",
        "tekst": "Let op rare domeinnamen, haast (\"binnen 1 uur\") en vreemde links. Klik NOOIT op een verdachte bijlage."
      }
    ],
    "docenttips": "Gebruik voor Niveau 1 een korte voorbeeldstructuur op het bord (Onderwerp – Beste … – Korte reden – Met vriendelijke groet) zodat studenten met faalangst vlot durven beginnen.",
    "bpvReflectie": [
      "Waarom is een duidelijk onderwerp belangrijk als je een ziekmelding of urenbriefje naar je begeleider stuurt?",
      "Wat doe je op je stageplek als je een verdachte e-mail krijgt waarin om je wachtwoord wordt gevraagd?"
    ],
    "missions": [
      {
        "id": "n1-basis-w2-m1",
        "title": "Opdracht 1: Ziekmelding of afspraak mailen aan je stagebegeleider",
        "engine": "outlook",
        "briefing": "Stuur via \"+ Nieuwe e-mail\" een nette zakelijke e-mail naar \"begeleider@bakkernoord.nl\". Zet \"Stage\" in het onderwerp (bijv. \"Stage rooster\") en schrijf een beleefd bericht van minimaal 25 tekens.",
        "hint": "Klik op de knop \"+ Nieuwe e-mail\" (het opstelvenster staat al klaar), vul Aan, Onderwerp (met \"Stage\") en Bericht in en klik op Verzenden.",
        "checklist": [
          {
            "id": "c1",
            "label": "E-mail verzonden naar begeleider@bakkernoord.nl"
          },
          {
            "id": "c2",
            "label": "Duidelijk onderwerp en volledig bericht ingevuld"
          }
        ],
        "config": {
          "initialView": "compose",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "begeleider@bakkernoord.nl",
              "subject": "Welkom bij Bakkerij Noord — rooster week 2",
              "body": "Hoi, welkom bij Bakkerij Noord! Mail mij even op begeleider@bakkernoord.nl als je vragen hebt over je stagerooster of als je je ziek moet melden.",
              "attachment": "",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "slb-entree@rocva.nl",
              "subject": "Herinnering: zakelijk mailen tijdens BPV",
              "body": "Vergeet niet altijd een duidelijk onderwerp, beleefde aanhef en je eigen naam onderaan je e-mail te zetten.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Startdienst Bakkerij Noord",
              "date": "2026-09-14",
              "time": "08:00",
              "room": "Winkel Westpoort",
              "teamsLink": false,
              "recurring": false,
              "attendees": "begeleider@bakkernoord.nl"
            },
            {
              "id": "ev2",
              "title": "SLB-inloopuur Entree",
              "date": "2026-09-14",
              "time": "14:00",
              "room": "Lokaal A1.12",
              "teamsLink": false,
              "recurring": false,
              "attendees": "slb-entree@rocva.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "bakkernoord.nl"
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "bakkernoord.nl",
              "subjectIncludes": "stage",
              "bodyMinLength": 25
            }
          },
          "completionSummary": "Nette zakelijke e-mail verstuurd naar Bakkerij Noord!"
        }
      },
      {
        "id": "n1-basis-w2-m2",
        "title": "Opdracht 2: Urenformulier als bijlage versturen",
        "engine": "outlook",
        "briefing": "Je stagebegeleider vraagt om je ingevulde urenformulier. Stel een e-mail op aan \"administratie@bakkernoord.nl\" met onderwerp \"Urenformulier week 2\", voeg de bijlage toe en verzend het bericht.",
        "hint": "Vergeet niet op \"Bijlage toevoegen (Urenformulier_week2.pdf)\" te klikken voordat je verzendt.",
        "checklist": [
          {
            "id": "c1",
            "label": "E-mail met onderwerp \"Urenformulier\" verstuurd aan administratie"
          },
          {
            "id": "c2",
            "label": "PDF-bijlage daadwerkelijk meegestuurd in dezelfde e-mail"
          }
        ],
        "config": {
          "initialView": "compose",
          "defaultAttachment": "Urenformulier_week2.pdf",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "administratie@bakkernoord.nl",
              "subject": "Verzoek: urenformulier week 2 inleveren",
              "body": "Hallo stagiair, stuur uiterlijk vrijdag je getekende Urenformulier_week2.pdf naar administratie@bakkernoord.nl zodat wij je stage-uren kunnen verwerken.",
              "attachment": "",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "begeleider@bakkernoord.nl",
              "subject": "Tip voor je urenregistratie",
              "body": "Controleer of de pauzetijden netjes zijn ingevuld voordat je de PDF als bijlage meestuurt.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Deadline urenformulier week 2",
              "date": "2026-09-18",
              "time": "16:00",
              "room": "Administratie",
              "teamsLink": false,
              "recurring": false,
              "attendees": "administratie@bakkernoord.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "administratie",
              "subjectIncludes": "urenformulier"
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "administratie",
              "subjectIncludes": "urenformulier",
              "requireAttachment": true
            }
          },
          "completionSummary": "Top! Je hebt het urenformulier netjes met bijlage verzonden."
        }
      },
      {
        "id": "n1-basis-w2-m3",
        "title": "Opdracht 3: Nepmail (phishing) herkennen en melden",
        "engine": "outlook",
        "briefing": "In je Postvak IN staat een verdacht bericht met een neplink en een gevaarlijk programmabestand (.exe) als bijlage. Klik NIET op de bijlage, maar open de afzendergegevens (headers) om het adres te controleren en meld het nepbericht met \"Phishing melden\".",
        "hint": "Selecteer het verdachte bericht in Postvak IN, klik op \"Headers inspecteren\" om de afzendergegevens (headers) te bekijken en klik daarna op \"Phishing melden\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Afzendergegevens (headers) van het verdachte bericht gecontroleerd"
          },
          {
            "id": "c2",
            "label": "Nepbericht gemeld als phishing (verplaatst naar Ongewenst)"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "begeleider@bakkernoord.nl",
              "subject": "Werkrooster maandag",
              "body": "Hoi, maandag begin je om 08:30 uur in de winkel.",
              "attachment": "",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "pakket@post-snelle-actie.ru",
              "returnPath": "scam@fake-drop.ru",
              "subject": "WIN DIRECT EEN TELEFOON — Klik nu!",
              "body": "Klik binnen 10 minuten en vul je ROCvA wachtwoord in!",
              "attachment": "Pakketbon.exe",
              "isPhishing": true
            }
          ],
          "checks": {
            "c1": {
              "type": "headersInspected",
              "emailId": "m2"
            },
            "c2": {
              "type": "phishingReported",
              "emailId": "m2"
            }
          },
          "completionSummary": "Goed opgelet! Je hebt de phishingmail herkend en veilig gemeld."
        }
      }
    ]
  },
  {
    "id": "n1-basis-w3",
    "level": 1,
    "onderdeel": "basis",
    "onderdeelLabel": "Basiscursus Microsoft 365 (Office 365)",
    "week": 3,
    "isExam": false,
    "title": "Je eerste werkdocument opmaken en opslaan in Word",
    "subtitle": "Een overzichtelijke inwerkkaart typen met koppen, opsomming, tabel en PDF-export bij Brasserie Het Dok",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Digital Literacy 5",
      "Word Basis"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "4.4 (Niveau A)"
    ],
    "leerdoelen": [
      "Structureert een korte werkinstructie in Word met duidelijke koppen, vetgedrukte kernwoorden en opsommingstekens.",
      "Maakt een eenvoudige tweecoloms-tabel met werktijden en contactgegevens overzichtelijk op.",
      "Exporteert het einddocument digitaal als PDF om onnodig papierverbruik op de werkplek te voorkomen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een muur van onopgemaakte tekst voor nieuwe keukenhulpen bij Brasserie Het Dok en ervaren samen waarom een gestructureerde inwerkkaart fouten tijdens spitsuren voorkomt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert de belangrijkste knoppen op het tabblad Start en Invoegen in Word (Kop, Vet, Opsomming, Tabel) en legt uit waarom digitaal delen als PDF papier bespaart."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten knappen in de Word-simulator stap voor stap de inwerkkaart op, voegen een korte diensttabel in met nette opmaak en exporteren het resultaat als digitale PDF."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "In tweetallen vergelijken studenten hun opgemaakte kaart met het oorspronkelijke rommelige document en benoemen welke opmaakkeuze het document het snelst leesbaar maakt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten lopen de live controlelijst van alle Word-missies na, bekijken hun eindscore en sluiten Week 3 af in hun digitale voortgangspaspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Koppen gebruiken",
        "tekst": "Selecteer een regel en klik op \"Titel\" of \"Kop 1\" om structuur in je tekst aan te brengen."
      },
      {
        "titel": "Opsomming maken",
        "tekst": "Klik op \"Opsomming\" voor duidelijke aandachtspunten onder elkaar."
      },
      {
        "titel": "Exporteren als PDF",
        "tekst": "Ga naar het tabblad \"Bestand\" en klik op \"Exporteren als PDF\"."
      }
    ],
    "docenttips": "Laat snelle leerlingen extra aandacht besteden aan rustige regelafstand en spelling; herinner langzamere typers eraan dat ze eerst de bestaande tekst kunnen selecteren en opmaken.",
    "bpvReflectie": [
      "Waarom leest een voorstelbrief met een duidelijke titel en opsomming prettiger dan één groot tekstblok?",
      "Wanneer stuur je op je stage liever een PDF-bestand dan een gewoon Word-bestand?"
    ],
    "missions": [
      {
        "id": "n1-basis-w3-m1",
        "title": "Opdracht 1: Korte voorsteltekst netjes opmaken in Word",
        "engine": "word",
        "briefing": "Maak je voorstelbrief voor Kringloopcentrum De Brug goed leesbaar: zet regel 1 op stijl \"Titel\", maak regel 2 een \"Kop 1\" en maak van regel 3 een duidelijke opsomming.",
        "hint": "Klik op elke regel in het witte document en kies daarna de juiste knop op het tabblad Start.",
        "checklist": [
          {
            "id": "c1",
            "label": "Regel 1 opgemaakt met stijl Titel"
          },
          {
            "id": "c2",
            "label": "Regel 2 opgemaakt met stijl Kop 1"
          },
          {
            "id": "c3",
            "label": "Regel 3 opgemaakt als opsomming"
          }
        ],
        "config": {
          "docTitle": "Voorstellen_DeBrug.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Even voorstellen — Nieuwe stagiair De Brug",
              "style": "normal"
            },
            {
              "id": "b2",
              "text": "Mijn sterke punten op de werkvloer",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Klantvriendelijk helpen aan de kassa en netjes sorteren",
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
          "completionSummary": "Mooi overzichtelijk opgemaakt in Microsoft Word!"
        }
      },
      {
        "id": "n1-basis-w3-m2",
        "title": "Opdracht 2: Korte weekplanning als tabel invoegen",
        "engine": "word",
        "briefing": "Voeg op het tabblad \"Invoegen\" een overzichtelijke tabel toe voor je stagedagen en voeg een koptekst toe met het woord \"Westpoort\".",
        "hint": "Open het lint-tabblad \"Invoegen\", klik op \"Tabel ▾ → 3×3\" en sla de koptekst op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabel ingevoegd in het Word-document"
          },
          {
            "id": "c2",
            "label": "Koptekst met \"Westpoort\" opgeslagen"
          }
        ],
        "config": {
          "docTitle": "Stageplanning_Week3.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Mijn weekplanning bij De Brug",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Stagiair: Entree MBO College Westpoort — Afdeling Winkel & Magazijn",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Hieronder staat mijn overzicht met werktijden, pauzes en taken voor deze stageweek.",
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
              "type": "headerFooter",
              "headerIncludes": "westpoort"
            }
          },
          "completionSummary": "Duidelijke tabel en koptekst toegevoegd!"
        }
      },
      {
        "id": "n1-basis-w3-m3",
        "title": "Opdracht 3: Document controleren en exporteren als PDF",
        "engine": "word",
        "briefing": "Voeg paginanummering toe via \"Invoegen\" en exporteer het document daarna via \"Bestand\" als PDF met \"Voorstellen\" in de bestandsnaam.",
        "hint": "Schakel eerst \"Paginanummer\" in bij Invoegen en klik bij Bestand op \"Exporteren als PDF\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Paginanummering ingeschakeld"
          },
          {
            "id": "c2",
            "label": "Document geëxporteerd als PDF met duidelijke bestandsnaam"
          }
        ],
        "config": {
          "docTitle": "Voorstellen_Stagiair.docx",
          "blocks": [
            {
              "id": "b1",
              "text": "Voorstelbrief BPV — Kringloopcentrum De Brug",
              "style": "title"
            },
            {
              "id": "b2",
              "text": "Ik kijk ernaar uit om op maandag en dinsdag mee te werken in de winkel en het magazijn.",
              "style": "normal"
            },
            {
              "id": "b3",
              "text": "Wat ik graag wil leren tijdens mijn stage",
              "style": "heading1"
            },
            {
              "id": "b4",
              "text": "Tijdens mijn Entree-opleiding bij MBO College Westpoort oefen ik met klantvriendelijk helpen, spullen netjes sorteren en op tijd overleggen met mijn praktijkbegeleider.",
              "style": "normal"
            }
          ],
          "checks": {
            "c1": {
              "type": "headerFooter",
              "pageNumbers": true
            },
            "c2": {
              "type": "formsProtection",
              "exportedPdf": true,
              "fileNameIncludes": "voorstellen"
            }
          },
          "completionSummary": "Je eerste Word-document staat helemaal verzendklaar als PDF!"
        }
      }
    ]
  },
  {
    "id": "n1-basis-w4",
    "level": 1,
    "onderdeel": "basis",
    "onderdeelLabel": "Basiscursus Microsoft 365 (Office 365)",
    "week": 4,
    "isExam": false,
    "title": "Netjes reageren in Teams en deelnemen aan een online les",
    "subtitle": "Het juiste kanaal kiezen, op een bericht reageren en microfoon en camera beheren bij Werkplaats Westpoort",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Digital Literacy 6",
      "Teams Education Basis"
    ],
    "digCompRefs": [
      "2.1 (Niveau A)",
      "2.4 (Niveau A)",
      "2.6 (Niveau A)"
    ],
    "leerdoelen": [
      "Reageert beleefd binnen de lopende gespreksthread in Microsoft Teams en gebruikt een gerichte @vermelding.",
      "Neemt ordelijk deel aan een online les in Teams en bedient microfoon (dempen) en hand-opsteken correct.",
      "Opent en bewerkt een gezamenlijk groepsbestand op het tabblad Bestanden en plant een korte SLB-vergadering in Teams."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Studenten zien een drukke Teams-omgeving waar iedereen door elkaar heen post in Algemeen en bespreken hoe je op een werkplek professioneel en herkenbaar online communiceert."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt uit hoe Teams, kanalen en gespreksthreads werken, hoe je digitale profiel overkomt op collega’s en welke knoppen je gebruikt bij het binnengaan van een online overleg."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator beantwoorden studenten hun docent netjes in de bestaande gesprekslijn (thread) met @vermelding, oefenen zij microfoon dempen en hand opsteken in een online les, en bewerken zij samen een groepsbestand op tabblad Bestanden inclusief het plannen van een korte SLB-afspraak."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken twee herkenbare BPV-situaties: wat zeg je als je geluid hapert in een online meeting en waarom schrijf je in een teamkanaal anders dan in een vrienden-appgroep?"
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun voltooide Teams-opdrachten, controleren hun score zonder onnodige foutmeldingen en bewaren hun voortgang voor de praktijkproef van volgende week."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Antwoorden in gesprekslijn (thread)",
        "tekst": "Gebruik \"Beantwoorden\" onder een bericht (en @naam voor een gerichte melding) in plaats van een los nieuw gesprek te starten."
      },
      {
        "titel": "Vergaderetiquette",
        "tekst": "Demp je microfoon als je niet spreekt en steek je hand op als je een vraag hebt."
      },
      {
        "titel": "Samenwerken in Bestanden",
        "tekst": "Open op het tabblad \"Bestanden\" een klasdocument via \"Samen bewerken\" en plan een kort overleg in via \"Vergadering\"."
      }
    ],
    "docenttips": "Oefen het begrip “Beantwoorden in een thread” één keer live met de hele klas; dit is de meest voorkomende beginnersfout op zowel school als stage.",
    "bpvReflectie": [
      "Waarom is het belangrijk om je microfoon te dempen tijdens een online les of teamoverleg?",
      "Hoe zorg je ervoor dat berichten in Teams netjes en begrijpelijk blijven voor je klas en docent?"
    ],
    "missions": [
      {
        "id": "n1-basis-w4-m1",
        "title": "Opdracht 1: Netjes antwoorden in de juiste Teams-thread",
        "engine": "teams",
        "briefing": "Je SLB-docent vraagt in kanaal #Algemeen of iedereen klaar is voor de praktijkdag. Reageer direct in dezelfde gesprekslijn (thread) onder het bericht — niet als los bericht — met een beleefd antwoord (≥10 tekens) én vermeld je docent met @ (bijv. \"@Docent\").",
        "hint": "Klik onder het bericht in #Algemeen op het reactieveld, typ bijv. \"@Docent Ja, ik ben helemaal klaar!\" en klik op Beantwoorden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Antwoord (≥10 tekens) geplaatst in dezelfde gesprekslijn (thread) van de docent"
          },
          {
            "id": "c2",
            "label": "Gerichte @vermelding (bijv. @Docent) gebruikt in je reactie"
          }
        ],
        "config": {
          "teamName": "Klas Entree 1A — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "vragen",
              "name": "Vragen & Huiswerk",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "SLB-docent",
              "type": "post",
              "text": "Goedemorgen klas! Laat hieronder even weten of je donderdag op tijd bent voor het praktijkbezoek.",
              "replies": []
            }
          ],
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 10
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "requireMention": true,
              "minLength": 5
            }
          },
          "completionSummary": "Netjes gereageerd binnen de juiste thread!"
        }
      },
      {
        "id": "n1-basis-w4-m2",
        "title": "Opdracht 2: Deelnemen aan online les, dempen en hand opsteken",
        "engine": "teams",
        "briefing": "Open het tabblad \"Vergadering\". Neem deel aan de online les, demp direct je microfoon zodat er geen achtergrondgeluid is, en steek je hand op om een vraag te stellen.",
        "hint": "Klik op \"Vergadering\" bovenaan en gebruik de knoppen Deelnemen, Microfoon dempen en Hand opsteken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelgenomen aan de Teams-vergadering"
          },
          {
            "id": "c2",
            "label": "Microfoon gedempt en hand opgestoken"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Klas Entree 1A — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "online-les",
              "name": "Online lessen & SLB",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "online-les",
              "author": "SLB-docent",
              "type": "post",
              "text": "De online startles voor Werkplaats Westpoort staat open. Klik bovenaan op Vergadering om deel te nemen en vergeet je microfoon niet te dempen!",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "online-les",
              "name": "Lesrooster_Online_Week4.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true
            },
            "c2": {
              "type": "meetingState",
              "micMuted": true,
              "handRaised": true
            }
          },
          "completionSummary": "Prima vergaderetiquette in Microsoft Teams!"
        }
      },
      {
        "id": "n1-basis-w4-m3",
        "title": "Opdracht 3: Klasbestand openen en samen bewerken in Teams",
        "engine": "teams",
        "briefing": "Ga naar het tabblad \"Bestanden\" in Teams. Open het groepsbestand \"Taakverdeling_Klas1A.docx\" via \"Samen bewerken\" en plan een korte afspraak in bij Vergadering met \"SLB\" in de titel.",
        "hint": "Klik op \"Samen bewerken\" bij het bestand en vul daarna bij \"Vergadering\" een titel met \"SLB\" in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Groepsbestand in Teams samen bewerkt"
          },
          {
            "id": "c2",
            "label": "Korte SLB-vergadering ingepland in Teams"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Klas Entree 1A — Westpoort",
          "channels": [
            {
              "id": "algemeen",
              "name": "Algemeen",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            },
            {
              "id": "vragen",
              "name": "Vragen & Huiswerk",
              "isPrivate": false,
              "tabs": [
                "Berichten",
                "Bestanden"
              ]
            }
          ],
          "threads": [
            {
              "id": "th1",
              "channelId": "algemeen",
              "author": "SLB-docent",
              "type": "post",
              "text": "In het tabblad Bestanden staat de taakverdeling voor de praktijkdag. Vul samen jullie namen in en plan een kort SLB-gesprek in.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Taakverdeling_Klas1A.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "fileAction",
              "fileId": "tf1",
              "edited": true
            },
            "c2": {
              "type": "meetingState",
              "scheduledIncludes": "slb"
            }
          },
          "completionSummary": "Je kunt nu bestanden vinden én online overleggen in Teams!"
        }
      }
    ]
  },
  {
    "id": "n1-basis-w5",
    "level": 1,
    "onderdeel": "basis",
    "onderdeelLabel": "Basiscursus Microsoft 365 (Office 365)",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Basiscursus: Budgetoverzicht en voorsteldia",
    "subtitle": "Een simpel weekbudget optellen in Excel, een voorsteldia maken in PowerPoint en je Entree-certificaat behalen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Digital Literacy 1–6",
      "M365 Basis Praktijkproef"
    ],
    "digCompRefs": [
      "3.1 (Niveau A)",
      "5.1 (Niveau A)",
      "5.4 (Niveau A)"
    ],
    "leerdoelen": [
      "Berekent het totaalbedrag van een eenvoudig klasbudget in Excel met =SOM en past de juiste € Valuta-opmaak toe.",
      "Berekent het gemiddelde van de uitgaven in Excel met =GEMIDDELDE en maakt het overzicht visueel met een kolomgrafiek.",
      "Bouwt zelfstandig een korte voorstelpresentatie van minimaal twee dia’s in PowerPoint met ROCvA Huisstijl (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Basiscursus met de eindcasus: de teamleider vraagt een kort lunchbudget en één duidelijke kennismakingsdia, waarbij studenten alle basisvaardigheden combineren."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht de spelregels van de Praktijkproef toe: geen hardgecodeerde uitkomsten in Excel, duidelijke leesbare dia in PowerPoint, en de slaagnorm van ≥ 80% voor het A4 PDF-oefencertificaat."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan de Praktijkproef over zowel de Excel-simulator (=SOM/=GEMIDDELDE) als de PowerPoint-simulator (voorsteldia) tot alle controlepunten op groen staan."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de Praktijkproef kijken studenten terug op welke Microsoft 365-app hun nu het beste afgaat en welk onderdeel zij op Niveau 2 of tijdens hun BPV als eerste willen versterken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun volledige naam in, downloaden of printen het A4 PDF-certificaat in ROCvA-huisstijl en leveren dit direct in bij de opdracht in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Optellen in Excel",
        "tekst": "Begin altijd met =. Gebruik =SOM(B2:B4) of =SUM(B2:B4) om een kolom automatisch op te tellen."
      },
      {
        "titel": "Gemiddelde berekenen",
        "tekst": "Gebruik =GEMIDDELDE(B2:B4) of =AVERAGE(B2:B4) voor het gemiddelde bedrag."
      },
      {
        "titel": "Overzichtelijke dia",
        "tekst": "Zet een duidelijke titel op je dia en houd je tekst kort en leesbaar."
      }
    ],
    "docenttips": "Laat studenten die net onder de 80% eindigen direct hun foutenlog bekijken en één gerichte herkansing doen met behulp van het Spiekbriefje voordat ze het PDF-certificaat uitdraaien.",
    "bpvReflectie": [
      "Welk onderdeel uit de basiscursus (OneDrive, Outlook, Word, Teams, Excel of PowerPoint) gebruik je het meest tijdens je opleiding?",
      "Waar ben je het meest trots op nu je de 5-weekse basiscursus met de praktijkproef hebt afgerond?"
    ],
    "missions": [
      {
        "id": "n1-basis-w5-m1",
        "title": "Praktijkproef 1 (Excel): Klasbudget automatisch optellen",
        "engine": "excel",
        "briefing": "Voor de klassenlunch reken je de kosten uit. Zet in cel B5 een echte formule (=SOM(B2:B4)) voor het totaalbedrag en stel voor B5 de valutanotatie (€ Valuta) in.",
        "hint": "Klik op cel B5, typ =SOM(B2:B4) in de formulebalk, druk op Enter, klik opnieuw op B5 (of gebruik Ctrl+Enter) en klik dan op \"€ Valuta\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Totaal in B5 berekend met formule =SOM(B2:B4) (uitkomst 60)"
          },
          {
            "id": "c2",
            "label": "Cel B5 opgemaakt als € Valuta"
          }
        ],
        "config": {
          "sheetName": "Klassenlunch",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B5",
          "cells": {
            "A1": {
              "raw": "Boodschap",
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
              "raw": 24,
              "format": "currency"
            },
            "A3": {
              "raw": "Drinken"
            },
            "B3": {
              "raw": 18,
              "format": "currency"
            },
            "A4": {
              "raw": "Fruit"
            },
            "B4": {
              "raw": 18,
              "format": "currency"
            },
            "A5": {
              "raw": "Totaal",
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
                "SUM"
              ],
              "expectedValue": 60
            },
            "c2": {
              "type": "cellFormat",
              "cell": "B5",
              "format": "currency"
            }
          },
          "completionSummary": "Budgettotaal klopt precies met een echte Excel-formule!"
        }
      },
      {
        "id": "n1-basis-w5-m2",
        "title": "Praktijkproef 2 (Excel): Gemiddelde kosten & grafiek maken",
        "engine": "excel",
        "briefing": "Bereken in cel B6 het gemiddelde bedrag met =GEMIDDELDE(B2:B4) en voeg via het tabblad \"Invoegen\" een kolomgrafiek toe om de uitgaven zichtbaar te maken.",
        "hint": "Klik op B6, typ =GEMIDDELDE(B2:B4) en kies daarna Invoegen → Kolomgrafiek.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gemiddelde in B6 berekend met =GEMIDDELDE(B2:B4) (uitkomst 20)"
          },
          {
            "id": "c2",
            "label": "Kolomgrafiek toegevoegd aan het werkblad"
          }
        ],
        "config": {
          "sheetName": "Klassenlunch",
          "rows": 6,
          "cols": 3,
          "selectedCell": "B6",
          "cells": {
            "A1": {
              "raw": "Boodschap",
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
              "raw": 24,
              "format": "currency"
            },
            "A3": {
              "raw": "Drinken"
            },
            "B3": {
              "raw": 18,
              "format": "currency"
            },
            "A4": {
              "raw": "Fruit"
            },
            "B4": {
              "raw": 18,
              "format": "currency"
            },
            "A5": {
              "raw": "Totaal",
              "header": true
            },
            "B5": {
              "raw": "=SOM(B2:B4)",
              "format": "currency"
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
              "type": "cellFormula",
              "cell": "B6",
              "requiredFunctions": [
                "AVERAGE"
              ],
              "expectedValue": 20
            },
            "c2": {
              "type": "chart",
              "chartType": "bar"
            }
          },
          "completionSummary": "Gemiddelde en grafiek staan er netjes in!"
        }
      },
      {
        "id": "n1-basis-w5-m3",
        "title": "Praktijkproef 3 (PowerPoint): Korte voorsteldia bouwen",
        "engine": "powerpoint",
        "briefing": "Maak je korte presentatie af: geef dia 1 een titel met het woord \"Stage\" of \"Lunch\", voeg een extra dia toe (minimaal 2 dia’s) en kies het thema \"ROCvA Huisstijl\" bij Ontwerpen.",
        "hint": "Pas de diatitel aan, klik op \"+ Nieuwe dia\" en selecteer bij \"Ontwerpen\" het ROCvA-thema.",
        "checklist": [
          {
            "id": "c1",
            "label": "Diatitel op dia 1 aangepast met \"Stage\" of \"Lunch\""
          },
          {
            "id": "c2",
            "label": "Presentatie uitgebreid naar minimaal 2 dia’s"
          },
          {
            "id": "c3",
            "label": "Thema ROCvA Huisstijl ingesteld"
          }
        ],
        "config": {
          "deckTitle": "Voorstellen_Basiscursus.pptx",
          "slides": [
            {
              "id": "s1",
              "title": "Nieuwe presentatie",
              "layout": "title",
              "section": "Start",
              "objects": [
                {
                  "id": "o1",
                  "type": "text",
                  "label": "Naam",
                  "content": "Student Entree — Westpoort"
                }
              ]
            }
          ],
          "checks": {
            "c1": {
              "type": "slideTitleIncludes",
              "slideIndex": 0,
              "textAnyOf": [
                "stage",
                "lunch"
              ]
            },
            "c2": {
              "type": "minSlides",
              "count": 2
            },
            "c3": {
              "type": "masterConfig",
              "theme": "rocva"
            }
          },
          "completionSummary": "Gefeliciteerd! Je hebt de volledige Niveau 1 Basiscursus Praktijkproef behaald!"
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
