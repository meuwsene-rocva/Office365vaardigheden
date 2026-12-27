(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-onedrive-sharepoint-w1",
    "level": 4,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 1,
    "isExam": false,
    "title": "SharePoint-teamsites en informatiearchitectuur opzetten",
    "subtitle": "Een complete afdelingssite met gescheiden bibliotheken voor openbare, interne en vertrouwelijke documenten ontwerpen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration",
      "MBO Raad 1.3"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "2.4 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt een heldere SharePoint-informatiearchitectuur met gescheiden bibliotheken per vertrouwelijkheidsniveau.",
      "Classificeert een gevoelig personeelsdossier als Vertrouwelijk en schermt de toegang af met Specifieke personen, leesrechten en vervaldatum.",
      "Voert een nulmeting op verlopen externe gastaccounts uit en legt een organisatiebreed databeheerprotocol met bewaarregels vast."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een groeiende organisatie heeft twaalf losse mappen waarin openbare brochures, interne werkafspraken en vertrouwelijke HR-contracten door elkaar staan."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent behandelt SharePoint-teamsites, het scheiden van bibliotheken op vertrouwelijkheidsniveau (Openbaar, Intern, Vertrouwelijk) en beheerrollen (Eigenaren, Leden, Bezoekers)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten ontwerpen in de OneDrive/SharePoint-simulator een afdelingssite met drie gescheiden bibliotheken, wijzen rolrechten toe en migreren documenten naar de juiste veiligheidszone."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom scheiding op bibliotheekniveau veel veiliger en beheerbaarder is dan honderden losse uitzonderingen op afzonderlijke bestanden."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren de volledige site-architectuur en rolverdeling en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Informatiearchitectuur (MBO Raad 1.3 C)",
        "tekst": "Scheid openbare, interne en vertrouwelijke documenten in heldere SharePoint-bibliotheken met passende rechten."
      },
      {
        "titel": "Teamsite-architectuur opzetten",
        "tekst": "Structureer SharePoint op afdeling en proces in plaats van diepe mappenbomen (max. 2–3 niveaus) zodat collega’s en audits bestanden direct vinden."
      },
      {
        "titel": "Sneltoetsen voor bestandsbeheer",
        "tekst": "Gebruik Ctrl+Shift+N voor nieuwe bibliotheekmappen en F2 voor eenduidige naamconventies zonder speciale tekens."
      }
    ],
    "docenttips": "Laat Niveau 4-studenten het principe “rechten op bibliotheek- of kanaalniveau, niet op elk los bestand” uitleggen aan een medestudent — dat borgt echt beheerniveau C.",
    "bpvReflectie": [
      "Waarom ontwerp je op MBO Niveau 4 een informatiearchitectuur vóórdat het hele team bestanden gaat uploaden?",
      "Hoe verdeel je vertrouwelijke HR-documenten en algemene sjablonen over bibliotheken?"
    ],
    "missions": [
      {
        "id": "n4-onedrive-sharepoint-w1-m1",
        "title": "Opdracht 1: Gescheiden SharePoint-bibliotheken voor Intern & Vertrouwelijk opzetten",
        "engine": "onedrive",
        "briefing": "Ontwerp de afdelingssite op tabblad SharePoint-bibliotheek: maak de gescheiden mappen/bibliotheken \"Intern_Team\" en \"Vertrouwelijk_HR\" aan.",
        "hint": "Open SharePoint-bibliotheek en maak beide mappen aan via Rechtermuisknop → Nieuw ▸ Map of \"+ Nieuw ▾ → Map\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Bibliotheek Intern_Team aangemaakt"
          },
          {
            "id": "c2",
            "label": "Bibliotheek Vertrouwelijk_HR aangemaakt"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Amstel Advies Afdelingssite",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Sjabloon_Adviesrapport_2026.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Goedgekeurd sjabloon)"
              ],
              "metadata": {
                "afdeling": "Advies",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Werkafspraken_Afdeling.pdf",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Vastgesteld)"
              ],
              "metadata": {
                "afdeling": "Staf",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "folderExists",
              "nameIncludes": "intern",
              "area": "sharepoint"
            },
            "c2": {
              "type": "folderExists",
              "nameIncludes": "vertrouwelijk",
              "area": "sharepoint"
            }
          },
          "completionSummary": "Goed uitgevoerd (Gescheiden SharePoint-bibliotheken voor Intern & Vertrouwelijk opzetten): zo bouwen jij en je collega’s op een vaste mappenstructuur waarin elk bestand direct vindbaar is."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w1-m2",
        "title": "Opdracht 2: Vertrouwelijk dossier classificeren en afschermen",
        "engine": "onedrive",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Vertrouwelijk dossier classificeren en afschermen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Zet de status van het personeelsdossier op \"Vertrouwelijk\" en beperk de deelrechten tot \"Specifieke personen\" met alleen leesrechten en vervaldatum.",
        "hint": "Selecteer het klantbestand → klik op \"Metadata\" (Status: Vertrouwelijk) en daarna op \"Delen\" (Specifieke personen, Alleen weergeven + vervaldatum).",
        "checklist": [
          {
            "id": "c1",
            "label": "Classificatie Vertrouwelijk opgeslagen"
          },
          {
            "id": "c2",
            "label": "Toegang beperkt tot Specifieke personen (Lezen + vervaldatum)"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f2",
              "name": "HR_Beoordeling_2026.xlsx",
              "folderId": "sp-team",
              "deleted": false,
              "containsPii": true,
              "metadata": {
                "afdeling": "HR",
                "status": "Concept"
              },
              "share": {
                "scope": "anyone",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileMetadata",
              "fileId": "f2",
              "field": "status",
              "valueIncludes": "vertrouwelijk"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f2",
              "scope": "specific",
              "forbidAnyone": true,
              "role": "view",
              "requireExpiry": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Vertrouwelijk dossier classificeren en afschermen): zo filtert het hele team op actuele documentstatus zonder per ongeluk een oud concept te versturen."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w1-m3",
        "title": "Opdracht 3: Organisatiebreed databeheerprotocol vastleggen",
        "engine": "onedrive",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Organisatiebreed databeheerprotocol vastleggen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Controleer op \"Externe gasten & Beleid\" de oude gasttoegang (trek de twee verlopen gastaccounts in) en leg daarna de centrale databeheerprocedure vast zodat alle teamleden dezelfde structuur en bewaarregels volgen.",
        "hint": "Klik eerst bij beide verlopen gastaccounts op \"Gasttoegang intrekken\" en druk daarna op \"Databeheerprocedure vastleggen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Verlopen gasttoegang ingetrokken tijdens nulmeting"
          },
          {
            "id": "c2",
            "label": "Centrale databeheerprocedure vastgelegd"
          }
        ],
        "config": {
          "initialArea": "guests",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Amstel Advies Afdelingssite",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Databeheerprotocol_AmstelAdvies.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Concept governance-audit)"
              ],
              "metadata": {
                "afdeling": "Governance",
                "status": "In review"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "externalGuests": [
            {
              "id": "g1",
              "name": "oud-auditor@extern-compliance.invalid",
              "access": "Bewerken (nulmeting 2025 afgerond)",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "ex-interim@adviespartner.invalid",
              "access": "Lezen (contract beëindigd)",
              "revoked": false
            }
          ],
          "checks": {
            "c1": {
              "type": "guestsRevoked"
            },
            "c2": {
              "type": "policySaved"
            }
          },
          "completionSummary": "Goed uitgevoerd (Organisatiebreed databeheerprotocol vastleggen): daarmee sluit je overbodige externe gasttoegang en blijft bedrijfsinformatie onder controle."
        }
      }
    ]
  },
  {
    "id": "n4-onedrive-sharepoint-w2",
    "level": 4,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 2,
    "isExam": false,
    "title": "Metadatakolommen, aangepaste weergaven en filters in SharePoint",
    "subtitle": "Mappenjungle vervangen door metadatakolommen (Klant, Status, Bewaartermijn) en gefilterde teamweergaven voor razendsnel terugvinden",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration",
      "MBO Raad 1.1 & 1.3"
    ],
    "digCompRefs": [
      "1.1 (Niveau C)",
      "1.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Voegt gestructureerde metadatakolommen (Keuze, Datum, Eigenaar) zoals Klant, Status en Bewaartermijn toe aan een SharePoint-bibliotheek.",
      "Tagt een beleidsplan met status Definitief en bouwt daarop een gefilterde SharePoint-teamweergave voor directe vindbaarheid.",
      "Breidt een bibliotheek uit met de metadatakolom Project en standaardiseert verouderde documentnamen volgens datumconventie zonder spaties."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In een zeven lagen diepe mappenboom weet niemand of een offerte onder `2026/Klanten/Amstel` of onder `Ter goedkeuring/Q2` staat; metadatakolommen lossen dat dilemma op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt uit hoe SharePoint-metadatakolommen werken als slimme eigenschappenlabels en hoe je opgeslagen weergaven met filters en groeperingen maakt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de simulator voegen studenten de kolommen Klant, Documentstatus en Bewaartermijn toe, labelen zes bestanden en slaan een teamweergave “Openstaande concepten” op."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten vergelijken wanneer een paar hoofdmappen volstaan en wanneer metadatakolommen en weergaven het team structureel sneller laten werken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen hun nieuwe teamweergave met filters en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Metadatakolommen toevoegen",
        "tekst": "Voeg op tabblad SharePoint-bibliotheek via \"+ Kolom toevoegen\" vaste eigenschappen toe (zoals Klant en Bewaartermijn) in plaats van diepe submappen."
      },
      {
        "titel": "Status bijwerken & weergave filteren",
        "tekst": "Werk documenteigenschappen bij via \"Metadata\" (bijv. Status: Definitief) en filter de weergave zodat reviewers direct de juiste dossiers zien."
      },
      {
        "titel": "Naamconventie zonder kopieën (F2)",
        "tekst": "Combineer projectmetadata met een eenduidige bestandsnaam via \"Naam wijzigen (F2)\" zodat je nooit hetzelfde bestand in drie mappen hoeft te kopiëren."
      }
    ],
    "docenttips": "Gebruik de keuzekolom (dropdown) in plaats van vrije tekst voor “Status”; anders ontstaan er varianten zoals “Klaar”, “Definitief” en “Afgerond” die filters breken.",
    "bpvReflectie": [
      "Waarom werken metadatakolommen en gefilterde weergaven beter dan zeven lagen submappen?",
      "Welke metadatakolommen zou jij invoeren voor een afdeling met 2.000 klantcontracten?"
    ],
    "missions": [
      {
        "id": "n4-onedrive-sharepoint-w2-m1",
        "title": "Opdracht 1: Metadatakolommen Klant en Bewaartermijn toevoegen",
        "engine": "onedrive",
        "briefing": "Vervang de mappenjungle op tabblad SharePoint-bibliotheek door twee nieuwe metadatakolommen toe te voegen: \"Klant\" en \"Bewaartermijn\".",
        "hint": "Vul op SharePoint-bibliotheek bij \"+ Kolom toevoegen\" eerst \"Klant\" en daarna \"Bewaartermijn\" in.",
        "checklist": [
          {
            "id": "c1",
            "label": "Metadatakolom Klant toegevoegd"
          },
          {
            "id": "c2",
            "label": "Metadatakolom Bewaartermijn toegevoegd"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Contractbeheer Amstel Advies",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Raamovereenkomst_Havenlog.pdf",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Ondertekend contract)"
              ],
              "metadata": {
                "afdeling": "Juridisch",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Servicecontract_Zorgpunt.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Concept)"
              ],
              "metadata": {
                "afdeling": "Advies",
                "status": "Concept"
              },
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "metadataColumnAdded",
              "nameIncludes": "klant"
            },
            "c2": {
              "type": "metadataColumnAdded",
              "nameIncludes": "bewaar"
            }
          },
          "completionSummary": "Goed uitgevoerd (Metadatakolommen Klant en Bewaartermijn toevoegen): daarmee voeg je gestructureerde eigenschappen toe waarmee grote SharePoint-bibliotheken direct doorzoekbaar worden."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w2-m2",
        "title": "Opdracht 2: Aangepaste weergave filteren op Definitieve documenten",
        "engine": "onedrive",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Aangepaste weergave filteren op Definitieve documenten” overzichtelijk, actueel en veilig beheerd blijven voor het team. Zet de status van het beleidsplan op \"Definitief\" en bouw een gefilterde teamweergave op \"Definitief\".",
        "hint": "Selecteer het document → klik op \"Metadata\" in de werkbalk → Status: Definitief → Metadata opslaan; filter daarna bovenaan op \"Definitief\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Status van het bestand bijgewerkt naar Definitief"
          },
          {
            "id": "c2",
            "label": "Weergavefilter actief op Definitief"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Beleidsplan_2026.docx",
              "folderId": "sp-team",
              "deleted": false,
              "metadata": {
                "afdeling": "Staf",
                "status": "Concept"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileMetadata",
              "fileId": "f1",
              "field": "status",
              "valueIncludes": "definitief"
            },
            "c2": {
              "type": "viewFiltered",
              "valueIncludes": "definitief"
            }
          },
          "completionSummary": "Goed uitgevoerd (Aangepaste weergave filteren op Definitieve documenten): zo filtert het hele team op actuele documentstatus zonder per ongeluk een oud concept te versturen."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w2-m3",
        "title": "Opdracht 3: Metadatakolom Project toevoegen en documentnaam standaardiseren",
        "engine": "onedrive",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Metadatakolom Project toevoegen en documentnaam standaardiseren” overzichtelijk, actueel en veilig beheerd blijven voor het team. Voeg metadatakolom \"Project\" toe en wijzig de naam van \"losse_notitie_oud.docx\" naar een naam zonder spaties met \"2026\" en zonder \"oud\".",
        "hint": "Voeg kolom \"Project\" toe en gebruik \"Naam wijzigen (F2)\" om het bestand bijv. \"Projectnotitie_2026.docx\" te noemen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Metadatakolom Project toegevoegd"
          },
          {
            "id": "c2",
            "label": "Het bestand gestandaardiseerd met \"2026\" zonder \"oud\""
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "losse_notitie_oud.docx",
              "folderId": "sp-team",
              "deleted": false,
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "metadataColumnAdded",
              "nameIncludes": "project"
            },
            "c2": {
              "type": "fileRenamed",
              "fileId": "f1",
              "includes": "2026",
              "excludes": "oud",
              "noSpaces": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Metadatakolom Project toevoegen en documentnaam standaardiseren): daarmee voeg je gestructureerde eigenschappen toe waarmee grote SharePoint-bibliotheken direct doorzoekbaar worden."
        }
      }
    ]
  },
  {
    "id": "n4-onedrive-sharepoint-w3",
    "level": 4,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 3,
    "isExam": false,
    "title": "Externe gasttoegang auditen en oversharing herstellen",
    "subtitle": "Een kwartaalaudit uitvoeren op gedeelde links, verlopen externe gastaccounts intrekken en het least-privilege-principe toepassen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration",
      "MBO Raad 4.1 & 4.2"
    ],
    "digCompRefs": [
      "4.1 (Niveau C)",
      "4.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Voert een gestructureerde kwartaalaudit uit op verlopen externe gastaccounts in SharePoint en legt het auditprotocol vast.",
      "Herstelt anonieme oversharing op een gevoelig klantcontract volgens het least-privilege-principe (Specifieke personen, Alleen weergeven en vervaldatum).",
      "Schoont resterende verlopen gastrechten volledig op en borgt een organisatiebreed anti-oversharing beleid tegen anonieme links."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij een interne AVG-controle blijkt een voormalig freelance ontwerper nog steeds toegang te hebben tot de nieuwe aanbestedingsstukken; het is tijd voor een kwartaalaudit."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent bespreekt de risico’s van oversharing (ook in combinatie met AI-zoekfuncties zoals Copilot die leesbare bestanden indexeren!) en doorloopt de gast-auditchecklist."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten auditen in de SharePoint-simulator acht gedeelde documenten, trekken verlopen gastaccounts en anonieme links in en schalen te ruime bewerkrechten terug naar Alleen lezen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken de cruciale koppeling tussen SharePoint-rechten en Microsoft Copilot: slecht ingestelde rechten zorgen ervoor dat AI gevoelige bestanden zichtbaar maakt voor onbevoegden."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of het auditrapport nul oversharing-waarschuwingen telt en bewaren Week 3."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Least-Privilege & Kwartaalaudit",
        "tekst": "Geef gebruikers nooit meer rechten dan nodig en trek verlopen externe gastaccounts direct in."
      },
      {
        "titel": "Externe gasten auditen",
        "tekst": "Open Externe gasten & Beleid, controleer welke accounts verouderde bewerkrechten hebben en trek risicovolle gasttoegang direct in."
      },
      {
        "titel": "Oversharing herstellen",
        "tekst": "Verander openbare \"Iedereen met de link\"-rechten direct naar \"Specifieke personen\" + \"Alleen weergeven\" mét vervaldatum."
      }
    ],
    "docenttips": "De relatie “Oversharing in SharePoint = direct datalek bij Copilot-zoekopdrachten” is een actueel en zeer sprekend inzicht voor Niveau 4-studenten.",
    "bpvReflectie": [
      "Waarom is een kwartaalaudit op externe gastaccounts essentieel voor AVG-compliance?",
      "Hoe pas je het least-privilege-principe toe bij een tijdelijk project met een extern adviesbureau?"
    ],
    "missions": [
      {
        "id": "n4-onedrive-sharepoint-w3-m1",
        "title": "Opdracht 1: Kwartaalaudit uitvoeren op meerdere externe gastaccounts",
        "engine": "onedrive",
        "briefing": "Op tabblad \"Externe gasten & Beleid\" staan twee verlopen externe accounts met nog actieve bewerkrechten. Trek beide gastaccounts direct in en leg het audit-protocol vast.",
        "hint": "Trek beide externe accounts in en klik op \"Databeheerprocedure vastleggen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle verlopen externe gastaccounts ingetrokken"
          },
          {
            "id": "c2",
            "label": "Kwartaalaudit-protocol vastgelegd"
          }
        ],
        "config": {
          "initialArea": "guests",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Aanbestedingen Amstel Advies",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Aanbestedingsdossier_2026.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Vertrouwelijk aanbestedingsstuk)"
              ],
              "metadata": {
                "afdeling": "Aanbesteding",
                "status": "Vertrouwelijk"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "externalGuests": [
            {
              "id": "g1",
              "name": "ex-consultant@extern-advies.invalid",
              "access": "Bewerken (project beëindigd 2025)",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "oud-stagiair@prive-mail.invalid",
              "access": "Bewerken (stage afgerond)",
              "revoked": false
            }
          ],
          "checks": {
            "c1": {
              "type": "guestsRevoked"
            },
            "c2": {
              "type": "policySaved"
            }
          },
          "completionSummary": "Goed uitgevoerd (Kwartaalaudit uitvoeren op meerdere externe gastaccounts): daarmee sluit je overbodige externe gasttoegang en blijft bedrijfsinformatie onder controle."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w3-m2",
        "title": "Opdracht 2: Anonieme link op gevoelig contract direct omzetten naar Least Privilege",
        "engine": "onedrive",
        "briefing": "Het klantcontract \"Klantcontract_Noordhaven_AVG.docx\" staat open voor \"Iedereen met de link\". Pas Least Privilege toe: \"Specifieke personen\", \"Alleen weergeven\" en stel een vervaldatum in.",
        "hint": "Selecteer \"Klantcontract_Noordhaven_AVG.docx\" → klik op \"Delen\" → kies Specifieke personen + Alleen weergeven + vervaldatum → Deelrechten opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Anonieme link op het klantbestand omgezet naar Specifieke personen + Alleen weergeven"
          },
          {
            "id": "c2",
            "label": "Vervaldatum toegevoegd conform Least Privilege"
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
              "id": "fl-jur",
              "name": "01_Klantcontracten",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Aanbestedingen Amstel Advies",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Offerterichtlijn_2026.pdf",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Vastgesteld)"
              ],
              "metadata": {
                "afdeling": "Verkoop",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Klantcontract_Noordhaven_AVG.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": true,
              "version": "2.0",
              "versions": [
                "1.0 (Concept juridisch)",
                "2.0 (Ondertekende versie met klantdata)"
              ],
              "metadata": {
                "afdeling": "Juridisch",
                "status": "Vertrouwelijk"
              },
              "share": {
                "scope": "anyone",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileShared",
              "fileId": "f2",
              "scope": "specific",
              "forbidAnyone": true,
              "role": "view"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f2",
              "requireExpiry": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Anonieme link op gevoelig contract direct omzetten naar Least Privilege): daarmee voorkom je een AVG-datalek door bestanden alleen met de juiste doelgroep en rechten te delen."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w3-m3",
        "title": "Opdracht 3: Organisatiebreed anti-oversharing beleid vastleggen",
        "engine": "onedrive",
        "briefing": "Borg op \"Externe gasten & Beleid\" het anti-oversharing beleid: trek de twee resterende verlopen gastaccounts in en leg de centrale databeheerprocedure vast zodat anonieme links geblokkeerd blijven.",
        "hint": "Klik bij beide verlopen gasten op \"Gasttoegang intrekken\" en sla het beleid op via \"Databeheerprocedure vastleggen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Externe gastrechten geschoond (nul actieve verlopen gasten)"
          },
          {
            "id": "c2",
            "label": "Organisatiebreed anti-oversharing beleid vastgelegd"
          }
        ],
        "config": {
          "initialArea": "guests",
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Compliance & AVG",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Anti_Oversharing_Beleid_2026.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Concept compliance)"
              ],
              "metadata": {
                "afdeling": "Compliance",
                "status": "In review"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "externalGuests": [
            {
              "id": "g1",
              "name": "freelance-ontwerper@studio-buiten.invalid",
              "access": "Bewerken (aanbesteding gesloten)",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "gast-review@extern-kantoor.invalid",
              "access": "Bewerken (verlopen reviewronde)",
              "revoked": false
            }
          ],
          "checks": {
            "c1": {
              "type": "guestsRevoked"
            },
            "c2": {
              "type": "policySaved"
            }
          },
          "completionSummary": "Goed uitgevoerd (Organisatiebreed anti-oversharing beleid vastleggen): daarmee sluit je overbodige externe gasttoegang en blijft bedrijfsinformatie onder controle."
        }
      }
    ]
  },
  {
    "id": "n4-onedrive-sharepoint-w4",
    "level": 4,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 4,
    "isExam": false,
    "title": "Databeheerprocedures, bewaartermijnen en duurzaam opslagbeleid",
    "subtitle": "Procedures vaststellen voor archivering, herstelpunten en het periodiek opschonen van overbodige versies ter vermindering van cloud-uitstoot",
    "durationMinutes": 90,
    "mosRefs": [
      "MBO Raad 1.3 & 4.4"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "4.4 (Niveau C)"
    ],
    "leerdoelen": [
      "Richt levenscyclusbeheer in SharePoint in met een Bewaartermijn-kolom, status Gearchiveerd en een gefilterde archiefweergave.",
      "Voert een gecontroleerd calamiteitenherstel uit door een gewist dossier uit de Prullenbak terug te halen en de gevalideerde versie 1.0 te herstellen.",
      "Lost een synchronisatieconflict op een bewaartermijnenregister op en legt een duurzaam cloud-databeheerbeleid vast voor AVG-naleving en lagere CO2-belasting."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een organisatie bewaart al negen jaar alle sollicitatiebrieven (AVG-overtreding!) en duizenden verouderde videoversies (onnodige cloud-CO2); we stellen een helder beleid op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht AVG-bewaartermijnen (bijv. sollicitatiegegevens 4 weken, financiële administratie 7 jaar), herstelprocedures en duurzaam databeheer (MBO Raad 1.3 C & 4.4 C) toe."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de simulator labelen studenten bestanden met de juiste bewaartermijn, archiveren afgeronde dossiers, verwijderen verlopen persoonsdata en schonen overbodige megabestanden op."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten berekenen wat het verschil is tussen “alles maar bewaren” en een halfjaarlijkse opschoon- en archiveringsronde voor AVG-compliance én duurzaamheid."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun bewaartermijnen en duurzaamheidswinst voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Archivering & Duurzaam opslagbeleid (MBO Raad 4.4)",
        "tekst": "Archiveer verouderde bestanden, herstel foutieve overschrijvingen en voorkom nodeloze cloudopslag van dubbele versies."
      },
      {
        "titel": "Bewaartermijnen & beleid borgen",
        "tekst": "Leg de databeheerprocedure vast met duidelijke bewaartermijnen, versiebeheer en periodieke opschoonmomenten om AVG-risico’s en opslagkosten te verlagen."
      },
      {
        "titel": "Versieherstel bij fouten",
        "tekst": "Herstel ongeautoriseerde overschrijvingen via Versiegeschiedenis → versie 1.0 herstellen zonder het hele document opnieuw op te bouwen."
      }
    ],
    "docenttips": "Benoem twee concrete wettelijke voorbeelden die direct herkenbaar zijn op stage: sollicitatiebrieven maximaal 4 weken (of 1 jaar met toestemming) vs. facturen 7 jaar bewaren.",
    "bpvReflectie": [
      "Wat is de relatie tussen goed informatiebeheer (bewaartermijnen) en duurzaamheid (CO2-uitstoot van datacenters)?",
      "Hoe stel je een helder herstelplan op als een teammap per ongeluk wordt gewist?"
    ],
    "missions": [
      {
        "id": "n4-onedrive-sharepoint-w4-m1",
        "title": "Opdracht 1: Bewaartermijn-kolom toevoegen en oud dossier archiveren",
        "engine": "onedrive",
        "briefing": "Binnen jouw afdeling op het leerbedrijf moet de cloudopslag rond “Bewaartermijn-kolom toevoegen en oud dossier archiveren” overzichtelijk, actueel en veilig beheerd blijven voor het team. Voeg op SharePoint-bibliotheek de kolom \"Bewaartermijn\" toe, zet de status van het 2024-rapport op \"Gearchiveerd\" en filter de weergave op \"Gearchiveerd\".",
        "hint": "Voeg kolom \"Bewaartermijn\" toe → klik op \"Metadata\" (Status: Gearchiveerd opslaan) → typ \"Gearchiveerd\" bij Weergavefilter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Metadatakolom Bewaartermijn toegevoegd"
          },
          {
            "id": "c2",
            "label": "Status van het 2024-rapport op \"Gearchiveerd\" gezet"
          },
          {
            "id": "c3",
            "label": "Weergave gefilterd op \"Gearchiveerd\""
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Jaarrapport_2024.pdf",
              "folderId": "sp-team",
              "deleted": false,
              "metadata": {
                "afdeling": "Finance",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "metadataColumnAdded",
              "nameIncludes": "bewaar"
            },
            "c2": {
              "type": "fileMetadata",
              "fileId": "f1",
              "field": "status",
              "valueIncludes": "gearchiveerd"
            },
            "c3": {
              "type": "viewFiltered",
              "valueIncludes": "gearchiveerd"
            }
          },
          "completionSummary": "Goed uitgevoerd (Bewaartermijn-kolom toevoegen en oud dossier archiveren): daarmee voeg je gestructureerde eigenschappen toe waarmee grote SharePoint-bibliotheken direct doorzoekbaar worden."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w4-m2",
        "title": "Opdracht 2: Herstelpunt uitvoeren via Prullenbak en Versiegeschiedenis",
        "engine": "onedrive",
        "briefing": "Simuleer een calamiteitenherstel: haal het verwijderde dossier terug uit de Prullenbak en herstel daarna versie 1.0.",
        "hint": "Open Prullenbak → Herstellen; selecteer daarna het bestand in SharePoint → klik op \"Versies\" in de werkbalk → Versie 1.0 herstellen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand uit Prullenbak hersteld"
          },
          {
            "id": "c2",
            "label": "Gevalideerde versie 1.0 teruggezet"
          }
        ],
        "config": {
          "initialArea": "recycle",
          "files": [
            {
              "id": "f1",
              "name": "Continuiteitsplan_ICT.docx",
              "folderId": "sp-team",
              "deleted": true,
              "version": "2.0",
              "versions": [
                "1.0 (Gevalideerd ICT-continuïteitsplan)",
                "2.0 (Corrupte noodbewerking)"
              ],
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileRestored",
              "fileId": "f1"
            },
            "c2": {
              "type": "versionRestored",
              "fileId": "f1",
              "version": "1.0"
            }
          },
          "completionSummary": "Goed uitgevoerd (Herstelpunt uitvoeren via Prullenbak en Versiegeschiedenis): daarmee red je per ongeluk verwijderde werkdocumenten op tijd uit de Prullenbak."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w4-m3",
        "title": "Opdracht 3: Sync-conflict verhelpen en duurzaam databeleid vaststellen",
        "engine": "onedrive",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Sync-conflict verhelpen en duurzaam databeleid vaststellen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Los het synchronisatieconflict op \"Bewaartermijnen_Register_2026.xlsx\" op en leg op \"Externe gasten & Beleid\" de duurzame databeheerprocedure vast.",
        "hint": "Los het conflict op in de gele balk bovenaan, ga daarna naar \"Externe gasten & Beleid\" en klik op \"Databeheerprocedure vastleggen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Synchronisatieconflict opgelost"
          },
          {
            "id": "c2",
            "label": "Databeheerprocedure vastgelegd"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "hasSyncConflict": true,
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Duurzaam Databeheer",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Bewaartermijnen_Register_2026.xlsx",
              "folderId": "root",
              "deleted": false,
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurd AVG-register)",
                "2.0 (Offline conflictversie werkstation-09)"
              ],
              "metadata": {
                "afdeling": "Compliance",
                "status": "In review"
              },
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Opschoonplan_Cloudopslag.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Definitief)"
              ],
              "metadata": {
                "afdeling": "ICT",
                "status": "Definitief"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "externalGuests": [
            {
              "id": "g1",
              "name": "archief-leverancier@externe-dienst.invalid",
              "access": "Lezen (migratie afgerond)",
              "revoked": false
            }
          ],
          "checks": {
            "c1": {
              "type": "syncResolved"
            },
            "c2": {
              "type": "policySaved"
            }
          },
          "completionSummary": "Goed uitgevoerd (Sync-conflict verhelpen en duurzaam databeleid vaststellen): daarmee los je synchronisatieconflicten veilig op zonder dat werk van jou of een collega verloren gaat."
        }
      }
    ]
  },
  {
    "id": "n4-onedrive-sharepoint-w5",
    "level": 4,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef OneDrive & SharePoint Niveau 4: Governance- en AVG-audit",
    "subtitle": "Een SharePoint-bibliotheek met metadata en weergave inrichten, risicovolle gastrechten intrekken en een databeheerprocedure valideren",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration",
      "MBO Raad 1.3 & 4.2"
    ],
    "digCompRefs": [
      "1.3 (Niveau C)",
      "4.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Bouwt zelfstandig een SharePoint-auditweergave met een eigen Classificatie-metadatakolom en een actief filter op Vertrouwelijk.",
      "Dicht een openbaar AVG-datalek op een klantbestand met specifieke leesrechten en vervaldatum en herstelt de gevalideerde versie 1.0.",
      "Rondt een SharePoint-governance-audit af door alle risicovolle externe gastaccounts in te trekken en het databeheerbeleid definitief te borgen (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef OneDrive & SharePoint Niveau 4: als informatiebeheerder lever je een veilige, metadata-gedreven en AVG-geaudite SharePoint-omgeving op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de vier governance-onderdelen van de Praktijkproef en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig door alle Praktijkproef-opdrachten in de OneDrive/SharePoint-simulator tot architectuur, metadata, gastaudit en bewaartermijnen slagen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken studenten welke governance-afspraak zij als eerste zouden invoeren bij een klein MKB-bedrijf met rommelige cloudopslag."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en leveren dit direct in bij Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N4 Governance & AVG-audit",
        "tekst": "Inrichten van metadata + weergave, AVG-rechten zonder anonieme links, intrekken externe gasten en vastleggen databeleid."
      },
      {
        "titel": "Metadata, AVG-lek & versieherstel",
        "tekst": "Configureer metadatakolommen en auditweergave, zet het PII-klantbestand op Specifieke personen + Alleen weergeven + vervaldatum en herstel versie 1.0."
      },
      {
        "titel": "Gast-audit & databeheerprocedure",
        "tekst": "Trek op Externe gasten & Beleid alle verlopen externe accounts in en sla de definitieve databeheerprocedure op."
      }
    ],
    "docenttips": "Laat studenten bij de gastaudit in de praktijkproef ook het effect op externe links mét vervaldatum controleren — niet elke externe partner hoeft weg, zolang rechten strikt kloppen.",
    "bpvReflectie": [
      "Hoe adviseer je het management op basis van deze audit over de risico’s van onbeheerde SharePoint-sites?",
      "Welke KPI’s zou je gebruiken om maandelijks de AVG-veiligheid van de cloudomgeving te meten?"
    ],
    "missions": [
      {
        "id": "n4-onedrive-sharepoint-w5-m1",
        "title": "Praktijkproef 1: SharePoint-metadata en gefilterde auditweergave bouwen",
        "engine": "onedrive",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Praktijkproef 1: SharePoint-metadata en gefilterde auditweergave bouwen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Voeg op SharePoint-bibliotheek de metadatakolom \"Classificatie\" toe, zet de status van het document op \"Vertrouwelijk\" en filter de weergave op \"Vertrouwelijk\".",
        "hint": "Kolom \"Classificatie\" toevoegen, het bestand op Vertrouwelijk zetten en filteren op Vertrouwelijk.",
        "checklist": [
          {
            "id": "c1",
            "label": "Metadatakolom Classificatie toegevoegd"
          },
          {
            "id": "c2",
            "label": "Status van het auditdossier op \"Vertrouwelijk\" gezet"
          },
          {
            "id": "c3",
            "label": "Weergave gefilterd op \"Vertrouwelijk\""
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Auditdossier_2026.xlsx",
              "folderId": "sp-team",
              "deleted": false,
              "metadata": {
                "afdeling": "Directie",
                "status": "Concept"
              },
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "metadataColumnAdded",
              "nameIncludes": "classificatie"
            },
            "c2": {
              "type": "fileMetadata",
              "fileId": "f1",
              "field": "status",
              "valueIncludes": "vertrouwelijk"
            },
            "c3": {
              "type": "viewFiltered",
              "valueIncludes": "vertrouwelijk"
            }
          },
          "completionSummary": "Sterke informatiearchitectuur! Metadatakolommen en gefilterde auditweergaven maken grote SharePoint-bibliotheken direct beheersbaar."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w5-m2",
        "title": "Praktijkproef 2: AVG-lek op klantbestand dichten en versie herstellen",
        "engine": "onedrive",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf moet de cloudopslag rond “Praktijkproef 2: AVG-lek op klantbestand dichten en versie herstellen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Zet de deelrechten van het PII-klantbestand van openbaar naar \"Specifieke personen\" + \"Alleen weergeven\" + vervaldatum, en herstel versie 1.0 van het document.",
        "hint": "Pas eerst de deelrechten van het klantbestand aan en herstel daarna versie 1.0 op het document.",
        "checklist": [
          {
            "id": "c1",
            "label": "Het klantbestand AVG-veilig beperkt met vervaldatum"
          },
          {
            "id": "c2",
            "label": "Versie 1.0 van het document hersteld"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "checks": {
            "c1": {
              "type": "fileShared",
              "fileId": "f2",
              "scope": "specific",
              "forbidAnyone": true,
              "role": "view",
              "requireExpiry": true
            },
            "c2": {
              "type": "versionRestored",
              "fileId": "f1",
              "version": "1.0"
            }
          },
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive",
              "parentId": null
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Governance Amstel Advies",
              "area": "sharepoint",
              "parentId": null
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Governance_Handboek_AmstelAdvies.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              },
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurd bestuur)",
                "2.0 (Foutief overschreven tijdens import)"
              ],
              "metadata": {
                "afdeling": "Governance",
                "status": "Herstel nodig"
              }
            },
            {
              "id": "f2",
              "name": "Klantaudit_Persoonsgegevens_2026.xlsx",
              "folderId": "root",
              "deleted": false,
              "containsPii": true,
              "share": {
                "scope": "anyone",
                "role": "edit",
                "expiry": ""
              },
              "version": "1.0",
              "versions": [
                "1.0 (Auditbestand)"
              ],
              "metadata": {
                "afdeling": "Compliance",
                "status": "Zeer vertrouwelijk"
              }
            }
          ],
          "completionSummary": "Datalek gedicht! Specifieke leesrechten met vervaldatum én versieherstel herstellen integriteit en vertrouwelijkheid direct."
        }
      },
      {
        "id": "n4-onedrive-sharepoint-w5-m3",
        "title": "Praktijkproef 3: Alle externe gasten intrekken en databeheerprocedure borgen",
        "engine": "onedrive",
        "briefing": "Rond de governance-audit af op \"Externe gasten & Beleid\": trek alle risicovolle gastaccounts in en leg de databeheerprocedure definitief vast.",
        "hint": "Externe gasten & Beleid → alle gasten intrekken + Databeheerprocedure vastleggen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle externe gastaccounts ingetrokken"
          },
          {
            "id": "c2",
            "label": "Databeheerprocedure vastgelegd"
          }
        ],
        "config": {
          "initialArea": "guests",
          "externalGuests": [
            {
              "id": "g1",
              "name": "leverancier-oud@extern.nl",
              "access": "Bewerken",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "stagiair2025@gmail.com",
              "access": "Bewerken",
              "revoked": false
            }
          ],
          "checks": {
            "c1": {
              "type": "guestsRevoked"
            },
            "c2": {
              "type": "policySaved"
            }
          },
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive",
              "parentId": null
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Governance Amstel Advies",
              "area": "sharepoint",
              "parentId": null
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Databeheerprocedure_Bewaartermijnen_2026.docx",
              "folderId": "sp-team",
              "deleted": false,
              "containsPii": false,
              "share": {
                "scope": "org",
                "role": "view",
                "expiry": ""
              },
              "version": "1.0",
              "versions": [
                "1.0 (Definitief voorstel)"
              ],
              "metadata": {
                "afdeling": "Compliance",
                "status": "Te borgen"
              }
            }
          ],
          "completionSummary": "Governance geborgd! Door verlopen gastaccounts in te trekken en de databeheerprocedure vast te leggen voldoe je aan auditnormen."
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
