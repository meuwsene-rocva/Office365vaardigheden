(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-onedrive-sharepoint-w1",
    "level": 3,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 1,
    "isExam": false,
    "title": "Documentbibliotheken inrichten in SharePoint voor teamprojecten",
    "subtitle": "Persoonlijke werkbestanden scheiden van gedeelde SharePoint-bibliotheken en vaste naamconventies afdwingen bij Evenementenbureau Spaarndam",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "2.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Richt een gestructureerde SharePoint-documentbibliotheek in voor een projectteam met duidelijke werk- en projectmappen.",
      "Werkt de metadata-status van een SharePoint-beleidsdocument bij naar Definitief en filtert de bibliotheekweergave gericht op status.",
      "Migreert gedeelde teamroosters vanuit persoonlijke OneDrive-opslag naar SharePoint en past een spatieloze datumconventie toe."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij Evenementenbureau Spaarndam raakt de draaiboekplanning onvindbaar zodra de projectmedewerker ziek uitvalt omdat de bestanden op zijn privé-OneDrive stonden."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt uit hoe SharePoint-documentbibliotheken continuïteit borgen voor teams, hoe ze aansluiten op Microsoft Teams en welke naamgevingsregels versiechaos voorkomen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten verplaatsen in de OneDrive/SharePoint-simulator losse projectbestanden naar de centrale teambibliotheek, bouwen de projectstructuur op en uniformeren alle bestandsnamen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken met de klas hoe een heldere teambibliotheek voorkomt dat een project stilvalt bij vakantie, ziekte of het einde van een stageperiode."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun SharePoint-structuur op de live controlelijst en leggen Week 1 vast."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "SharePoint-bibliotheken",
        "tekst": "Schakel naar het tabblad SharePoint-bibliotheek om teammappen en status-metadata voor de hele afdeling in te richten."
      },
      {
        "titel": "OneDrive vs. SharePoint",
        "tekst": "Bewaar persoonlijke concepten in Mijn bestanden (OneDrive) en verplaats gezamenlijke projectdocumenten naar een SharePoint-documentbibliotheek."
      },
      {
        "titel": "Snel mappen maken & hernoemen",
        "tekst": "Gebruik + Nieuw → Map (Ctrl+Shift+N) voor duidelijke projectmappen en F2 om bestanden volgens teamafspraak te hernoemen."
      }
    ],
    "docenttips": "Laat Niveau 3-studenten benoemen welke bestanden wél in OneDrive horen (concepten, eigen stageverslag) en welke direct in SharePoint thuishoren (alle teambestanden).",
    "bpvReflectie": [
      "Hoe voorkomt een vaste SharePoint-documentbibliotheek dat documenten kwijtraken wanneer een medewerker uit dienst gaat?",
      "Welke metadata-statussen (Concept, Definitief, Gearchiveerd) helpen jullie team het meest?"
    ],
    "missions": [
      {
        "id": "n3-onedrive-sharepoint-w1-m1",
        "title": "Opdracht 1: SharePoint-projectmappen inrichten voor het team",
        "engine": "onedrive",
        "briefing": "Open het tabblad \"SharePoint-bibliotheek\" en maak twee gestructureerde teammappen aan: \"01_Offertes\" en \"02_Projectdossiers\".",
        "hint": "Open eerst het tabblad SharePoint-bibliotheek en maak de map aan via Rechtermuisknop → Nieuw ▸ Map of \"+ Nieuw ▾ → Map\".",
        "checklist": [
          {
            "id": "c1",
            "label": "SharePoint-map Offertes aangemaakt"
          },
          {
            "id": "c2",
            "label": "SharePoint-map Projectdossiers aangemaakt"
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
              "name": "SharePoint — Evenementenbureau Spaarndam",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Draaiboek_Zomerfestival_Concept.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Startconcept)"
              ],
              "metadata": {
                "afdeling": "Evenementen",
                "status": "Concept"
              },
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Checklist_Locatiebezoek.pdf",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Goedgekeurd)"
              ],
              "metadata": {
                "afdeling": "Productie",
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
              "nameIncludes": "offertes",
              "area": "sharepoint"
            },
            "c2": {
              "type": "folderExists",
              "nameIncludes": "project",
              "area": "sharepoint"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Evenementenbureau Spaarndam (SharePoint-projectmappen inrichten voor het team): zo bouwen jij en je collega’s op een vaste mappenstructuur waarin elk bestand direct vindbaar is."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w1-m2",
        "title": "Opdracht 2: Status-metadata bijwerken en weergave filteren",
        "engine": "onedrive",
        "briefing": "In de vervolgstap van het praktijkdossier bij Evenementenbureau Spaarndam moet de cloudopslag rond “Status-metadata bijwerken en weergave filteren” overzichtelijk, actueel en veilig beheerd blijven voor het team. Zet op tabblad SharePoint-bibliotheek de metadata-status van het beleidsstuk op \"Definitief\" en filter daarna de bibliotheekweergave op \"Definitief\".",
        "hint": "Selecteer het document, klik op \"Metadata\" in de werkbalk → Status: Definitief → Metadata opslaan; typ daarna \"Definitief\" bij Weergavefilter.",
        "checklist": [
          {
            "id": "c1",
            "label": "Metadata-status van het document ingesteld op Definitief"
          },
          {
            "id": "c2",
            "label": "SharePoint-weergave gefilterd op Definitief"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Kwaliteitshandboek_Team.docx",
              "folderId": "sp-team",
              "deleted": false,
              "metadata": {
                "afdeling": "Team",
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
          "completionSummary": "Goed uitgevoerd voor Evenementenbureau Spaarndam (Status-metadata bijwerken en weergave filteren): zo filtert het hele team op actuele documentstatus zonder per ongeluk een oud concept te versturen."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w1-m3",
        "title": "Opdracht 3: Losse documenten overzetten naar team-SharePoint",
        "engine": "onedrive",
        "briefing": "Voor de definitieve afronding bij Evenementenbureau Spaarndam moet de cloudopslag rond “Losse documenten overzetten naar team-SharePoint” overzichtelijk, actueel en veilig beheerd blijven voor het team. Verplaats het teamrooster vanuit persoonlijke OneDrive naar SharePoint — Teamdocumenten en werk de bestandsnaam bij zodat \"2026\" zonder spaties erin staat.",
        "hint": "Selecteer het bestand, kies \"Naam wijzigen (F2)\" voor een naam met \"2026\" zonder spaties en klik daarna op \"Verplaatsen\" naar SharePoint — Teamdocumenten.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestandsnaam bevat \"2026\" zonder spaties"
          },
          {
            "id": "c2",
            "label": "Verplaatst naar SharePoint — Teamdocumenten"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "team rooster nieuw.xlsx",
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
              "includes": "2026",
              "noSpaces": true
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderId": "sp-team"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Evenementenbureau Spaarndam (Losse documenten overzetten naar team-SharePoint): daarmee verdwijnen onduidelijke namen zoals “Document1” en herkent iedereen direct versie en onderwerp."
        }
      }
    ]
  },
  {
    "id": "n3-onedrive-sharepoint-w2",
    "level": 3,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 2,
    "isExam": false,
    "title": "Rechtenbeheer: lezen, bewerken, vervaldatum en toegang intrekken",
    "subtitle": "Gedeelde links nauwkeurig instellen per doelgroep, vervaldatums toevoegen en overbodige bewerkrechten direct dichtzetten",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "2.2 (Niveau B)",
      "4.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Dicht openbare oversharing op een vertrouwelijke klantenlijst door Specifieke personen, alleen leesrechten en een vervaldatum in te stellen.",
      "Inspecteert externe gasttoegang in SharePoint, trekt verlopen accounts van oud-leveranciers en ex-stagiairs in en legt de databeheerprocedure vast.",
      "Stelt voor een intern projectvoorstel gecontroleerde bewerkrechten binnen de organisatie met vervaldatum in."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een oud-leverancier blijkt zes maanden na het evenement nog steeds bewerkrechten te hebben op de financiële begroting; we bekijken hoe dit via “Toegang beheren” opgelost wordt."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont het volledige deel- en machtigingenscherm in OneDrive/SharePoint, inclusief vervaldatums, downloaden blokkeren en direct intrekken van bestaande links."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de simulator verlenen studenten exact passende rollen aan interne en tijdelijke externe partners, stellen een vervaldatum in en verwijderen twee gevaarlijke oude links."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken waarom het principe “minst nodige rechten” (least privilege) zowel foutieve overschrijvingen als AVG-datalekken voorkomt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken de rechtenaudit in de simulator en bewaren Week 2 in het voortgangspaspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Verfijnd rechtenbeheer",
        "tekst": "Beperk openbare links, stel altijd een vervaldatum in voor tijdelijke toegang en trek verlopen gastaccounts direct in."
      },
      {
        "titel": "Least-privilege rechtenbeheer",
        "tekst": "Geef collega’s en externen via Delen alleen de minimaal nodige rechten (\"Alleen weergeven\" i.p.v. Bewerken) en stel een vervaldatum in."
      },
      {
        "titel": "Direct intrekken bij wijziging",
        "tekst": "Is een stagiair of leverancier klaar met het project? Trek de toegang direct in via Toegang beheren of Externe gasten."
      }
    ],
    "docenttips": "Benadruk dat het verwijderen van een link in “Toegang beheren” direct de toegang stopt zonder het bestand zelf te hoeven verplaatsen of verwijderen.",
    "bpvReflectie": [
      "Waarom is het instellen van een vervaldatum op een externe deellink zo belangrijk volgens de AVG?",
      "Wie moet er in een organisatie regelmatig controleren of oud-stagiairs nog toegang hebben?"
    ],
    "missions": [
      {
        "id": "n3-onedrive-sharepoint-w2-m1",
        "title": "Opdracht 1: Oversharing op klantlijst dichten met vervaldatum",
        "engine": "onedrive",
        "briefing": "Het klantbestand \"Klantenlijst_Spaarndam_VIP.xlsx\" staat openbaar deelbaar. Zet de deelrechten om naar \"Specifieke personen\", alleen \"Alleen weergeven (Lezen)\" én stel een vervaldatum in.",
        "hint": "Selecteer het klantbestand, klik op \"Delen\", kies Specifieke personen + Alleen weergeven + vervaldatum en sla op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Oversharing gedicht naar Specifieke personen met Alleen weergeven"
          },
          {
            "id": "c2",
            "label": "Vervaldatum toegevoegd aan de deellink van het klantbestand"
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
              "id": "fl-ev",
              "name": "01_Evenementen_2026",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Evenementenbureau Spaarndam",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Begroting_Spaarndam_Q3.xlsx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Goedgekeurd)"
              ],
              "metadata": {
                "afdeling": "Financiën",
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
              "name": "Klantenlijst_Spaarndam_VIP.xlsx",
              "folderId": "root",
              "deleted": false,
              "containsPii": true,
              "version": "1.0",
              "versions": [
                "1.0 (Export relatiebeheer)"
              ],
              "metadata": {
                "afdeling": "Relatiebeheer",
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
          "completionSummary": "Goed uitgevoerd (Oversharing op klantlijst dichten met vervaldatum): daarmee voorkom je een AVG-datalek door bestanden alleen met de juiste doelgroep en rechten te delen."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w2-m2",
        "title": "Opdracht 2: Verlopen externe gasttoegang intrekken",
        "engine": "onedrive",
        "briefing": "Open het tabblad \"Externe gasten & Beleid\". Een oud-leverancier en ex-stagiair hebben na het vorige evenement nog steeds bewerkrechten op de teammap. Trek beide gastaccounts direct in en leg daarna de databeheerprocedure vast.",
        "hint": "Klik bij beide verlopen gasten op \"Gasttoegang intrekken\" en druk daarna op \"Databeheerprocedure vastleggen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Verlopen externe gasttoegang ingetrokken"
          },
          {
            "id": "c2",
            "label": "Databeheerprocedure voor gasttoegang vastgelegd"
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
              "name": "SharePoint — Evenementenbureau Spaarndam",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Leveranciersoverzicht_2026.xlsx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Definitief)"
              ],
              "metadata": {
                "afdeling": "Inkoop",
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
              "name": "oud-leverancier@geluidstechniek-noord.invalid",
              "access": "Bewerken (evenement afgerond feb 2026)",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "ex-stagiair.events@privepost.invalid",
              "access": "Bewerken (stage beëindigd)",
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
          "completionSummary": "Goed uitgevoerd (Verlopen externe gasttoegang intrekken): daarmee sluit je overbodige externe gasttoegang en blijft bedrijfsinformatie onder controle."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w2-m3",
        "title": "Opdracht 3: Intern werkdocument met bewerkrechten delen binnen organisatie",
        "engine": "onedrive",
        "briefing": "Voor de definitieve afronding op je stageplek moet de cloudopslag rond “Intern werkdocument met bewerkrechten delen binnen organisatie” overzichtelijk, actueel en veilig beheerd blijven voor het team. Stel op het projectvoorstel het deelbereik in op \"Alleen personen binnen organisatie\" met \"Kan bewerken\" en een vervaldatum.",
        "hint": "Selecteer het document → klik op \"Delen\" → kies Alleen organisatie + Kan bewerken + vervaldatum → Deelrechten opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Het projectvoorstel gedeeld binnen organisatie met Kan bewerken"
          },
          {
            "id": "c2",
            "label": "Vervaldatum ingesteld op de deellink van het document"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "Projectvoorstel_Q3.docx",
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
              "type": "fileShared",
              "fileId": "f1",
              "scope": "org",
              "role": "edit"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f1",
              "requireExpiry": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Intern werkdocument met bewerkrechten delen binnen organisatie): daarmee voorkom je een AVG-datalek door bestanden alleen met de juiste doelgroep en rechten te delen."
        }
      }
    ]
  },
  {
    "id": "n3-onedrive-sharepoint-w3",
    "level": 3,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 3,
    "isExam": false,
    "title": "Versiegeschiedenis herstellen en gelijktijdig samenwerken",
    "subtitle": "Een overschreven offerte terugzetten naar een eerdere versie zonder dataverlies en wijzigingen van collega’s controleren",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "5.1 (Niveau B)"
    ],
    "leerdoelen": [
      "Herstelt een per ongeluk overschreven offerte veilig naar versie 1.0 via SharePoint-versiegeschiedenis en markeert deze als Definitief.",
      "Bereidt een gezamenlijk draaiboek voor op gelijktijdig co-editing door het naar SharePoint te verplaatsen met interne bewerkrechten.",
      "Combineert Prullenbak-herstel en Versiegeschiedenis om een zowel gewiste als overschreven bestuursbijlage zonder dataverlies terug te zetten."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een stagiair heeft per ongeluk drie tabellen uit de definitieve klantofferte gewist en opgeslagen; zonder versiegeschiedenis zou een hele dag werk verloren zijn."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert automatische Versiegeschiedenis in OneDrive en SharePoint en legt uit waarom je voortaan geen “_v1, _v2, _v3_definitief”-bestanden meer hoeft aan te maken."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten analyseren in de OneDrive/SharePoint-simulator het versielogboek van een beschadigde offerte, kiezen de laatste correcte revisie en zetten deze foutloos terug."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wanneer je een eerdere versie herstelt versus downloadt als vergelijkingskopie tijdens gelijktijdige teamredactie."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of de juiste offerteversie actief is en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Versiegeschiedenis & Status",
        "tekst": "Selecteer een overschreven document, klik op \"Versies\" om versie 1.0 te herstellen en werk bij \"Metadata\" direct de status bij naar Definitief."
      },
      {
        "titel": "Co-creatie in SharePoint",
        "tekst": "Verplaats gezamenlijke draaiboeken naar SharePoint en deel binnen de organisatie met \"Kan bewerken\" in plaats van kopieën als \"v3_def.docx\" rond te mailen."
      },
      {
        "titel": "Prullenbak & versieherstel combineren",
        "tekst": "Is een teamdocument per ongeluk gewist? Haal het eerst terug uit de Prullenbak en herstel daarna in SharePoint de juiste goedgekeurde versie."
      }
    ],
    "docenttips": "Laat zien dat het herstellen van een eerdere versie geen geschiedenis wist — de overschreven versie blijft als voorlaatste nummer zichtbaar.",
    "bpvReflectie": [
      "Hoe voorkomt gelijktijdig samenwerken in één cloudbestand dat collega’s langs elkaar heen werken in losse e-mailbijlagen?",
      "Wanneer herstel je een eerdere versie via Versiegeschiedenis in plaats van alles opnieuw te typen?"
    ],
    "missions": [
      {
        "id": "n3-onedrive-sharepoint-w3-m1",
        "title": "Opdracht 1: Overschreven offerte herstellen via Versiegeschiedenis",
        "engine": "onedrive",
        "briefing": "Een collega heeft per ongeluk een verkeerde prijstabel over de goedgekeurde offerte heen gezet (v2.0). Herstel versie 1.0 en zet de status-metadata op \"Definitief\".",
        "hint": "Selecteer het document → klik op \"Versies\" in de werkbalk → Versie 1.0 herstellen; klik daarna op \"Metadata\" → Status: Definitief → Metadata opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Versie 1.0 van het document hersteld"
          },
          {
            "id": "c2",
            "label": "Metadata-status op Definitief gezet"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Offerte_Raamcontract.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurde prijstabel door accountmanager)",
                "2.0 (Foutieve prijstabel overschreven)"
              ],
              "metadata": {
                "afdeling": "Verkoop",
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
              "type": "versionRestored",
              "fileId": "f1",
              "version": "1.0"
            },
            "c2": {
              "type": "fileMetadata",
              "fileId": "f1",
              "field": "status",
              "valueIncludes": "definitief"
            }
          },
          "completionSummary": "Goed uitgevoerd (Overschreven offerte herstellen via Versiegeschiedenis): zo herstel je foutieve wijzigingen binnen enkele seconden zonder verloren werk opnieuw te maken."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w3-m2",
        "title": "Opdracht 2: Bestand klaarmaken voor gelijktijdig co-editing in SharePoint",
        "engine": "onedrive",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek moet de cloudopslag rond “Bestand klaarmaken voor gelijktijdig co-editing in SharePoint” overzichtelijk, actueel en veilig beheerd blijven voor het team. Verplaats het draaiboek naar \"SharePoint — Teamdocumenten\" en deel het met \"Alleen personen binnen organisatie\" met \"Kan bewerken\".",
        "hint": "Verplaats het bestand via \"Verplaatsen\" naar SharePoint en klik daarna op \"Delen\" voor organisatie + Kan bewerken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Draaiboek staat in SharePoint — Teamdocumenten"
          },
          {
            "id": "c2",
            "label": "Organisatie-bewerkrechten voor co-editing actief"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "files": [
            {
              "id": "f1",
              "name": "Draaiboek_OpenDag.docx",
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
              "folderId": "sp-team"
            },
            "c2": {
              "type": "fileShared",
              "fileId": "f1",
              "scope": "org",
              "role": "edit"
            }
          },
          "completionSummary": "Goed uitgevoerd (Bestand klaarmaken voor gelijktijdig co-editing in SharePoint): zo staan werkbestanden op de afgesproken team- of archieflocatie in plaats van verspreid in losse mappen."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w3-m3",
        "title": "Opdracht 3: Per ongeluk verwijderde bijlage terughalen uit de Prullenbak",
        "engine": "onedrive",
        "briefing": "Voor de bestuursvergadering van vanmiddag blijkt de presentatie \"Jaarverslag_Bijlage.pptx\" per ongeluk gewist én eerder overschreven. Herstel het bestand eerst uit de Prullenbak en zet daarna in SharePoint versie 1.0 terug.",
        "hint": "Open Prullenbak → Herstellen; ga daarna naar SharePoint-bibliotheek, selecteer het bestand → klik op \"Versies\" → Versie 1.0 herstellen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Verwijderd bestand hersteld uit Prullenbak"
          },
          {
            "id": "c2",
            "label": "Versie 1.0 hersteld"
          }
        ],
        "config": {
          "initialArea": "recycle",
          "files": [
            {
              "id": "f1",
              "name": "Jaarverslag_Bijlage.pptx",
              "folderId": "sp-team",
              "deleted": true,
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurde jaarcijfers directie)",
                "2.0 (Onvolledige conceptbewerking)"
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
          "completionSummary": "Goed uitgevoerd (Per ongeluk verwijderde bijlage terughalen uit de Prullenbak): daarmee red je per ongeluk verwijderde werkdocumenten op tijd uit de Prullenbak."
        }
      }
    ]
  },
  {
    "id": "n3-onedrive-sharepoint-w4",
    "level": 3,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 4,
    "isExam": false,
    "title": "Synchronisatieproblemen oplossen en cloudopslag opschonen",
    "subtitle": "Dubbele kopieën, synchronisatieconflicten en onnodig grote bestanden opsporen en duurzaam archiveren bij Bouwadvies Noord",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "5.1 (Niveau B)",
      "4.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Herkent en lost een OneDrive-synchronisatieconflict veilig op en herstelt de goedgekeurde documentversie zonder gegevensverlies.",
      "Archiveert verouderde jaaroverzichten gestructureerd met status Gearchiveerd in een aparte archiefmap om opslagvervuiling te voorkomen.",
      "Ruimt overbodige externe gastaccounts op en legt een duurzame cloud-databeheerprocedure vast voor overzicht en lagere opslagbelasting."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij Bouwadvies Noord staan acht kopieën van dezelfde bouwtekeningen met synchronisatie-waarschuwingen en een overvolle opslag; we bespreken zowel het werk- als milieueffect."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht de cloudstatus-icoontjes, conflictoplossing en duurzaam digitaal opslagbeheer toe (bewust opschonen bespaart energie in datacenters)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de simulator lossen studenten twee synchronisatieconflicten op, schonen grote dubbele video’s en kladbestanden op en verplaatsen afgeronde projecten naar het Archief."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten rekenen globaal door hoeveel overbodige kopieën er op een gemiddelde afdeling rondzwerven en benoemen één maandelijkse opschoonroutine."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren dat alle synchronisatieconflicten en dubbele kopieën opgelost zijn voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Synchronisatieconflict oplossen",
        "tekst": "Los een sync-conflict eerst op via \"Versies samenvoegen & oplossen\" en controleer daarna bij \"Versies\" of de goedgekeurde versie actief staat."
      },
      {
        "titel": "Duurzaam archiveren",
        "tekst": "Zet afgeronde jaarbestanden bij \"Metadata\" op Gearchiveerd en verplaats ze naar een aparte archiefmap zodat actieve werkmappen schoon blijven."
      },
      {
        "titel": "Gastrechten & opslagbeleid",
        "tekst": "Trek onder \"Externe gasten & Beleid\" verlopen gastaccounts in en leg een vaste databeheerprocedure vast tegen opslagvervuiling."
      }
    ],
    "docenttips": "Koppel het thema “opslag opschonen” expliciet aan MBO Raad 4.4 (milieu): onnodige dubbele gigabytes in de cloud verbruiken continu stroom en koeling.",
    "bpvReflectie": [
      "Waardoor ontstaat een synchronisatieconflict tussen je laptop en OneDrive?",
      "Hoe draagt het opschonen van dubbele bestanden en oude versies bij aan een lager energieverbruik in datacenters (MBO Raad 4.4)?"
    ],
    "missions": [
      {
        "id": "n3-onedrive-sharepoint-w4-m1",
        "title": "Opdracht 1: OneDrive-synchronisatieconflict veilig oplossen",
        "engine": "onedrive",
        "briefing": "Bij Bouwadvies Noord is een synchronisatieconflict ontstaan op \"Bouwplanning_Noord_2026.docx\" tussen een offline laptopbestand en de cloudversie. Los eerst het synchronisatieconflict op via de balk bovenaan en herstel daarna de goedgekeurde versie 1.0 om gegevensverlies te voorkomen.",
        "hint": "Klik op \"Versies samenvoegen & oplossen\", selecteer daarna \"Bouwplanning_Noord_2026.docx\" → klik op \"Versies\" in de werkbalk → \"Versie 1.0 herstellen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Synchronisatieconflict veilig opgelost"
          },
          {
            "id": "c2",
            "label": "Goedgekeurde versie 1.0 van het document gecontroleerd/hersteld"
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
              "id": "fl-bouw",
              "name": "01_Bouwadvies_Noord",
              "area": "onedrive"
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Bouwadvies Noord",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Bouwplanning_Noord_2026.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurde planning projectleider)",
                "2.0 (Offline conflictversie laptop-04)"
              ],
              "metadata": {
                "afdeling": "Projectleiding",
                "status": "Herstel nodig"
              },
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            },
            {
              "id": "f2",
              "name": "Bestektekening_Kavel12.pdf",
              "folderId": "fl-bouw",
              "deleted": false,
              "containsPii": false,
              "version": "1.0",
              "versions": [
                "1.0 (Definitief)"
              ],
              "metadata": {
                "afdeling": "Techniek",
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
              "type": "syncResolved"
            },
            "c2": {
              "type": "versionRestored",
              "fileId": "f1",
              "version": "1.0"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bouwadvies Noord (OneDrive-synchronisatieconflict veilig oplossen): daarmee los je synchronisatieconflicten veilig op zonder dat werk van jou of een collega verloren gaat."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w4-m2",
        "title": "Opdracht 2: Oude dubbele kopieën archiveren en opschonen",
        "engine": "onedrive",
        "briefing": "In de vervolgstap van het praktijkdossier bij Bouwadvies Noord moet de cloudopslag rond “Oude dubbele kopieën archiveren en opschonen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Zet de status van het oude jaaroverzicht op \"Gearchiveerd\" en maak een archiefmap \"Archief_2025\" aan waarin je het bestand plaatst.",
        "hint": "Klik op \"Metadata\" → Status: Gearchiveerd opslaan, maak de map \"Archief_2025\" aan en gebruik \"Verplaatsen\" om het bestand erin te zetten.",
        "checklist": [
          {
            "id": "c1",
            "label": "Status ingesteld op Gearchiveerd"
          },
          {
            "id": "c2",
            "label": "Bestand netjes in Archief_2025 geplaatst"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Overzicht_2025_kopie.xlsx",
              "folderId": "sp-team",
              "deleted": false,
              "metadata": {
                "afdeling": "Admin",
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
              "valueIncludes": "gearchiveerd"
            },
            "c2": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderNameIncludes": "archief"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bouwadvies Noord (Oude dubbele kopieën archiveren en opschonen): zo filtert het hele team op actuele documentstatus zonder per ongeluk een oud concept te versturen."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w4-m3",
        "title": "Opdracht 3: Duurzaam cloudopslagbeleid vastleggen",
        "engine": "onedrive",
        "briefing": "Voor de definitieve afronding bij Bouwadvies Noord moet de cloudopslag rond “Duurzaam cloudopslagbeleid vastleggen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Open \"Externe gasten & Beleid\" van Bouwadvies Noord, trek de twee overbodige externe gastaccounts in en leg de duurzame databeheerprocedure vast.",
        "hint": "Klik op tabblad Externe gasten & Beleid bij beide oude accounts op \"Gasttoegang intrekken\" en druk daarna op \"Databeheerprocedure vastleggen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Externe gasttoegang ingetrokken"
          },
          {
            "id": "c2",
            "label": "Databeheerprocedure vastgelegd"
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
              "name": "SharePoint — Bouwadvies Noord",
              "area": "sharepoint"
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Opslagbeleid_Bouwadvies_2026.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "1.0",
              "versions": [
                "1.0 (Concept opschoonplan)"
              ],
              "metadata": {
                "afdeling": "ICT & Beheer",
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
              "name": "extern-architect@atelier-oud.invalid",
              "access": "Bewerken (kavel opgeleverd 2025)",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "tijdelijk-fotograaf@media-archief.invalid",
              "access": "Lezen (verlopen media-upload)",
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
          "completionSummary": "Goed uitgevoerd voor Bouwadvies Noord (Duurzaam cloudopslagbeleid vastleggen): daarmee sluit je overbodige externe gasttoegang en blijft bedrijfsinformatie onder controle."
        }
      }
    ]
  },
  {
    "id": "n3-onedrive-sharepoint-w5",
    "level": 3,
    "onderdeel": "onedrive-sharepoint",
    "onderdeelLabel": "OneDrive & SharePoint",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef OneDrive & SharePoint Niveau 3: Teamomgeving beheren",
    "subtitle": "Een projectbibliotheek opzetten, rechten per rol toekennen, een eerdere documentversie herstellen en een datalek via publieke link voorkomen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn M365 Collaboration"
    ],
    "digCompRefs": [
      "1.3 (Niveau B)",
      "2.2 (Niveau B)",
      "4.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Richt zelfstandig een SharePoint-projectmap in, plaatst het teamdocument op de juiste plek en herstelt de juiste versie (v1.0).",
      "Lost een OneDrive-synchronisatieconflict zonder dataverlies op en schermt een klantbestand af met specifieke leesrechten en vervaldatum.",
      "Trekt alle verlopen externe gastrechten in een teamomgeving in en borgt het centrale deelbeleid (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef OneDrive & SharePoint Niveau 3: jij bent beheerder van de projectbibliotheek en lost tegelijk een rechtenlek, versiecrash en conflict op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de vier toetspunten van de Praktijkproef en wijst op de slaagnorm van ≥ 80% waarmee het A4 PDF-oefencertificaat beschikbaar wordt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle Praktijkproef-missies in de OneDrive/SharePoint-simulator tot elk rechten- en herstelcriterium op groen staat."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken studenten welke SharePoint-handeling hen het zekerst maakt in het beheren van gezamenlijke bedrijfsdocumenten."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, printen of bewaren het A4 PDF-certificaat en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N3 OneDrive & SharePoint",
        "tekst": "Combineer SharePoint-structuur, rechten met vervaldatum, versieherstel, sync-oplossing en gast-intrekking."
      },
      {
        "titel": "SharePoint, versies & sync-fix",
        "tekst": "Zet projectmappen op in SharePoint, herstel foutieve overschrijvingen via Versiegeschiedenis en los openstaande sync-conflicten direct op."
      },
      {
        "titel": "Rechten, vervaldatum & gast-audit",
        "tekst": "Zet klantbestanden op \"Specifieke personen\" + \"Alleen weergeven\" + vervaldatum en trek verlopen externe gasten in via Externe gasten & Beleid."
      }
    ],
    "docenttips": "Herinner studenten eraan om na het aanpassen van een publieke link nog één keer de lijst “Toegang beheren” te openen ter verificatie.",
    "bpvReflectie": [
      "Welke beheertaken in SharePoint vind je het belangrijkst voor een professioneel team?",
      "Hoe herken en voorkom je datalekken bij het samenwerken met externe partijen?"
    ],
    "missions": [
      {
        "id": "n3-onedrive-sharepoint-w5-m1",
        "title": "Praktijkproef 1: SharePoint-projectmap opzetten en versie 1.0 herstellen",
        "engine": "onedrive",
        "briefing": "Voor de eindoplevering op je stageplek moet de cloudopslag rond “Praktijkproef 1: SharePoint-projectmap opzetten en versie 1.0 herstellen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Maak in SharePoint-bibliotheek een map \"Teamproject_N3\" aan, verplaats het bestand naar die map en herstel versie 1.0.",
        "hint": "Open SharePoint-bibliotheek → \"+ Nieuw ▾ → Map\" → sleep het bestand naar de map (of klik \"Verplaatsen\") → klik op \"Versies\" in de werkbalk → Versie 1.0 herstellen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Map Teamproject_N3 aangemaakt en het bestand verplaatst"
          },
          {
            "id": "c2",
            "label": "Versie 1.0 van het document hersteld"
          }
        ],
        "config": {
          "initialArea": "sharepoint",
          "initialFolderId": "sp-team",
          "files": [
            {
              "id": "f1",
              "name": "Projectplan_Team.docx",
              "folderId": "sp-team",
              "deleted": false,
              "version": "2.0",
              "versions": [
                "1.0 (Goedgekeurd projectplan)",
                "2.0 (Per ongeluk overschreven tijdens review)"
              ],
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              }
            }
          ],
          "checks": {
            "c1": {
              "type": "fileInFolder",
              "fileId": "f1",
              "folderNameIncludes": "teamproject"
            },
            "c2": {
              "type": "versionRestored",
              "fileId": "f1",
              "version": "1.0"
            }
          },
          "completionSummary": "Sterk documentbeheer! Via SharePoint-mappen en versiegeschiedenis herstel je fouten zonder teamwerk te verliezen."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w5-m2",
        "title": "Praktijkproef 2: Rechten aanscherpen en sync-conflict oplossen",
        "engine": "onedrive",
        "briefing": "Voor de eindoplevering op je stageplek moet de cloudopslag rond “Praktijkproef 2: Rechten aanscherpen en sync-conflict oplossen” overzichtelijk, actueel en veilig beheerd blijven voor het team. Los het synchronisatieconflict op en zet de deelrechten van het klantbestand op \"Specifieke personen\", \"Alleen weergeven\" mét vervaldatum.",
        "hint": "Klik eerst op de gele conflictbalk en pas daarna de deelrechten van het klantbestand aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Synchronisatieconflict opgelost"
          },
          {
            "id": "c2",
            "label": "Het klantbestand AVG-veilig gedeeld met vervaldatum"
          }
        ],
        "config": {
          "initialArea": "onedrive",
          "hasSyncConflict": true,
          "checks": {
            "c1": {
              "type": "syncResolved"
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
          "folders": [
            {
              "id": "root",
              "name": "Mijn bestanden",
              "area": "onedrive",
              "parentId": null
            },
            {
              "id": "sp-team",
              "name": "SharePoint — Projectteam Havenkwartier",
              "area": "sharepoint",
              "parentId": null
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Projectplanning_Q3_Havenkwartier.docx",
              "folderId": "root",
              "deleted": false,
              "containsPii": false,
              "share": {
                "scope": "org",
                "role": "edit",
                "expiry": ""
              },
              "version": "2.0",
              "versions": [
                "1.0 (Start)",
                "2.0 (Bijgewerkt)"
              ],
              "metadata": {
                "afdeling": "Projectteam",
                "status": "Concept"
              }
            },
            {
              "id": "f2",
              "name": "Klantdossiers_Onderhoud_PII.xlsx",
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
                "1.0 (Export)"
              ],
              "metadata": {
                "afdeling": "Binnendienst",
                "status": "Vertrouwelijk"
              }
            }
          ],
          "completionSummary": "Risico verholpen! Door sync-conflicten op te lossen en rechten tot specifieke personen met vervaldatum te beperken blijft klantdata veilig."
        }
      },
      {
        "id": "n3-onedrive-sharepoint-w5-m3",
        "title": "Praktijkproef 3: Verlopen gastrechten intrekken en beleid opslaan",
        "engine": "onedrive",
        "briefing": "Rond de teamomgeving af via \"Externe gasten & Beleid\": trek alle verlopen externe gasten in en leg het deelbeleid vast.",
        "hint": "Externe gasten & Beleid → Gasttoegang intrekken + Databeheerprocedure vastleggen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle verlopen externe gastrechten ingetrokken"
          },
          {
            "id": "c2",
            "label": "Deel- en databeheerbeleid vastgelegd"
          }
        ],
        "config": {
          "initialArea": "guests",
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
              "name": "SharePoint — Projectteam Havenkwartier",
              "area": "sharepoint",
              "parentId": null
            }
          ],
          "files": [
            {
              "id": "f1",
              "name": "Deelbeleid_Teamomgeving_2026.docx",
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
                "1.0 (Concept)"
              ],
              "metadata": {
                "afdeling": "Projectteam",
                "status": "In review"
              }
            }
          ],
          "externalGuests": [
            {
              "id": "g1",
              "name": "extern-ontwerper@bureau-oud.invalid",
              "access": "Bewerken (verlopen project)",
              "revoked": false
            },
            {
              "id": "g2",
              "name": "oud-stagiair2025@privepost.example",
              "access": "Lezen (stage afgerond)",
              "revoked": false
            }
          ],
          "completionSummary": "Schone teamomgeving! Verlopen gastaccounts intrekken en deelbeleid vastleggen voorkomt sluimerende datalekken."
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
