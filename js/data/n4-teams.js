(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-teams-w1",
    "level": 4,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 1,
    "isExam": false,
    "title": "Privékanalen, rolrechten en teamgovernance inrichten",
    "subtitle": "Een multidisciplinair team structureren met standaard- en privékanalen voor vertrouwelijke HR- of klantcases zonder rechtenlek",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education",
      "MBO Raad 2.4 & 4.2"
    ],
    "digCompRefs": [
      "2.4 (Niveau C)",
      "4.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Richt een afgeschermd Privékanaal (slotje) in voor vertrouwelijke HR-dossiers en opent dit met een heldere geheimhoudingsmelding.",
      "Beperkt eigenaar-, lid- en gastmachtigingen in Teambeheer en legt het governance-beleid voor kanaalbeheer officieel vast.",
      "Communiceert de vernieuwde kanaalstructuur en geheimhoudingsregels teambreed via een Aankondiging met gerichte @Team-vermelding."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "In een groot projectteam met 25 medewerkers en twee externe adviseurs wordt per ongeluk een vertrouwelijke offerte-calculatie in een standaardkanaal geplaatst."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt de rechtenarchitectuur van Teams uit: Standaardkanaal (alle teamleden), Privékanaal (geselecteerde subset met eigen SharePoint-site) en Teambeheerinstellingen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten richten in de Teams-simulator een multidisciplinair team in met standaardkanalen plus een beveiligd privékanaal “Directie & Financiën” en corrigeren foutieve lidrechten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom te veel privékanalen de samenwerking versnipperen, maar één goed gekozen privékanaal cruciaal is voor vertrouwelijke casussen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren kanaaltypes, slotjes en toegangsrechten op de checklist en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Privékanalen & Governance (MBO Raad 2.4 C)",
        "tekst": "Vink \"Privékanaal\" aan voor vertrouwelijke HR- of klantcases en beperk gast-/kanaalmachtigingen in Teambeheer."
      },
      {
        "titel": "Privékanaal & rolrechten",
        "tekst": "Maak voor vertrouwelijke bestuurs- of HR-zaken een Privékanaal (slotje) aan en stel op Teambeheer strikte lid- en gastrechten plus een teamcharter in."
      },
      {
        "titel": "Duidelijke kanaalafspraken",
        "tekst": "Leg in het teamcharter vast waar formele besluiten, bestanden en escalaties thuishoren zodat informatie niet versnippert over losse chats."
      }
    ],
    "docenttips": "Benadruk dat leden van een Privékanaal altijd eerst lid van het bovenliggende Team moeten zijn — een subtiel maar belangrijk detail in Teams-beheer.",
    "bpvReflectie": [
      "Wanneer richt je binnen een team een Privékanaal in en wanneer maak je liever een geheel apart team aan?",
      "Hoe voorkomt strikte teamgovernance dat er wilde kanaalgroei of rechtenlekken ontstaan?"
    ],
    "missions": [
      {
        "id": "n4-teams-w1-m1",
        "title": "Opdracht 1: Privékanaal voor vertrouwelijke HR-cases inrichten",
        "engine": "teams",
        "briefing": "Binnen jouw afdeling op het leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Privékanaal voor vertrouwelijke HR-cases inrichten” in Microsoft Teams. Maak links een Privékanaal aan (vink \"Privékanaal (beperkte toegang)\" aan!) met \"HR\" in de naam en plaats daarna direct in dat nieuwe HR-kanaal een korte welkomstpost (≥10 tekens) over de geheimhouding.",
        "hint": "Vink eerst Privékanaal aan, maak een kanaal met \"HR\" aan, open dat nieuwe HR-kanaal en plaats daarin een eerste bericht.",
        "checklist": [
          {
            "id": "c1",
            "label": "Privékanaal met \"HR\" voor vertrouwelijke cases aangemaakt"
          },
          {
            "id": "c2",
            "label": "Welkomstbericht over geheimhouding (≥10 tekens) geplaatst in het HR-privékanaal"
          }
        ],
        "config": {
          "teamName": "Middenkader Projecthub — Amstel Advies",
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
              "id": "advies",
              "name": "Adviesprojecten",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Vertrouwelijke personeelsdossiers mogen niet zichtbaar zijn voor alle 25 teamleden. Maak een Privékanaal met HR in de naam en plaats daarin de geheimhoudingsafspraak.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Geheimhoudingsprotocol_HR.pdf",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "channelCreated",
              "nameIncludes": "hr",
              "isPrivate": true
            },
            "c2": {
              "type": "postCreated",
              "channelNameIncludes": "hr",
              "minLength": 10
            }
          },
          "completionSummary": "Goed uitgevoerd (Privékanaal voor vertrouwelijke HR-cases inrichten): zo blijven berichten en bestanden per project of vertrouwelijk onderwerp netjes gescheiden."
        }
      },
      {
        "id": "n4-teams-w1-m2",
        "title": "Opdracht 2: Rolrechten en gastmachtigingen beperken in Teambeheer",
        "engine": "teams",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Rolrechten en gastmachtigingen beperken in Teambeheer” in Microsoft Teams. Open \"Teambeheer\", beperk de rol- en gastmachtigingen zodat alleen teameigenaren kanalen aanmaken en leg het governance-beleid vast.",
        "hint": "Open tabblad Teambeheer en klik op beide governance-knoppen: eerst rol- en gastmachtigingen beperken en daarna het teamcharter opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Rol- en gastmachtigingen beperkt in Teambeheer"
          },
          {
            "id": "c2",
            "label": "Governance-afspraken voor het team vastgelegd"
          }
        ],
        "config": {
          "initialSection": "governance",
          "teamName": "Middenkader Projecthub — Amstel Advies",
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
              "id": "governance",
              "name": "Governance & Compliance",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Voorkom wildgroei aan kanalen en ongecontroleerde gastuitnodigingen door de rolrechten en het teamcharter in Teambeheer vast te zetten.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Governance_Beleid_2026.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "governance",
              "memberRoles": true
            },
            "c2": {
              "type": "governance",
              "policySaved": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Rolrechten en gastmachtigingen beperken in Teambeheer): daarmee houd je gasttoegang, kanaalrechten en teambeheer veilig en overzichtelijk volgens bedrijfsbeleid."
        }
      },
      {
        "id": "n4-teams-w1-m3",
        "title": "Opdracht 3: Governance-aankondiging met @vermelding plaatsen",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Governance-aankondiging met @vermelding plaatsen” in Microsoft Teams. Plaats een Aankondiging (≥15 tekens) met @Team waarin je de nieuwe kanaalstructuur en geheimhouding toelicht.",
        "hint": "Berichttype: Aankondiging (met banner), tekst met @Team.",
        "checklist": [
          {
            "id": "c1",
            "label": "Governance-aankondiging (≥15 tekens) met banner geplaatst"
          },
          {
            "id": "c2",
            "label": "Gerichte @vermelding opgenomen in de aankondiging"
          }
        ],
        "config": {
          "teamName": "Middenkader Projecthub — Amstel Advies",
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
              "id": "advies",
              "name": "Adviesprojecten",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "De nieuwe kanaalstructuur met standaard- en privékanalen is live. Informeer het hele team via een duidelijke Aankondiging met @Team.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Kanaalarchitectuur_Amstel.pptx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "postCreated",
              "postType": "announcement",
              "minLength": 15
            },
            "c2": {
              "type": "postCreated",
              "postType": "announcement",
              "requireMention": true,
              "minLength": 8
            }
          },
          "completionSummary": "Goed uitgevoerd (Governance-aankondiging met @vermelding plaatsen): daarmee ontvangt het team een helder, scanbaar bericht op de juiste plek zonder ruis in andere kanalen."
        }
      }
    ]
  },
  {
    "id": "n4-teams-w2",
    "level": 4,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 2,
    "isExam": false,
    "title": "Kanaal-tabs, geïntegreerde apps en co-creatieprocessen ontwerpen",
    "subtitle": "SharePoint, Planner, Forms en OneNote slim koppelen in Teams-tabbladen zodat het hele projectteam vanuit één hub samenwerkt",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education",
      "MBO Raad 2.4 & 5.3"
    ],
    "digCompRefs": [
      "2.4 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Ontwerpt een geïntegreerde projecthub in Teams door SharePoint-weergaven, Planner-borden, Forms en OneNote als kanaaltabs te koppelen.",
      "Richt een co-creatieproces in waarbij teamleden zonder schakelen tussen losse vensters notulen, taken en documenten bijwerken.",
      "Stemt de taakverdeling voor een vastgepind kernbestand direct af in de bijbehorende gespreksthread met een gerichte @vermelding."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een projectteam klaagt dat informatie verspreid zit over losse mails, aparte SharePoint-links en vergeten Planner-borden; we bouwen één centrale Teams-hub."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe Teams fungeert als centrale werkplekschil over SharePoint, Planner, Forms en OneNote heen en demonstreert het netjes benoemen van kanaaltabs."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator koppelen studenten een Planner-takenbord, een OneNote-projecthandboek en een gefilterde SharePoint-bibliotheek als overzichtelijke tabbladen in het projectkanaal."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten ontwerpen samen een ideale 4-tabbladen-standaard voor een MBO-projectteam en motiveren elke keuze vanuit gebruiksgemak."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten testen de gekoppelde tabs en co-creatieflow en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Geïntegreerde Projecthub",
        "tekst": "Verbind SharePoint, Planner, Forms en OneNote in één kanaal zodat co-creatie zonder schakelen verloopt."
      },
      {
        "titel": "Projecthub met geïntegreerde tabs",
        "tekst": "Koppel op Bestanden apps zoals Planner en OneNote als vast tabblad en pin het kerndocument vast zodat het hele projectteam één startpunt heeft."
      },
      {
        "titel": "Snel schakelen met Ctrl+E",
        "tekst": "Gebruik Ctrl+E om dwars door alle kanalen, tabs en vastgepinde documenten naar besluiten of actiehouders te zoeken."
      }
    ],
    "docenttips": "Laat studenten herkenbare, korte tabnamen kiezen (“Takenbord”, “Notulen”, “Contracten”) in plaats van lange standaardnamen met systeemcodes.",
    "bpvReflectie": [
      "Hoe versnelt een geïntegreerde Teams-hub met Planner, Forms en OneNote de samenwerking in een multidisciplinair project?",
      "Welke afspraken maak je over eigenaarschap van gedeelde documenten in een projecthub?"
    ],
    "missions": [
      {
        "id": "n4-teams-w2-m1",
        "title": "Opdracht 1: Planner, Forms en OneNote koppelen als projecttabs",
        "engine": "teams",
        "briefing": "Richt op \"Bestanden\" de complete projecthub in door drie tabbladen te koppelen: \"Planner\", \"Forms\" en \"OneNote\".",
        "hint": "Voeg alle drie de app-namen toe via \"+ Tabblad koppelen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabblad Planner gekoppeld"
          },
          {
            "id": "c2",
            "label": "Tabblad OneNote gekoppeld"
          },
          {
            "id": "c3",
            "label": "Tabblad Forms gekoppeld"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Projecthub Transformatie — Amstel Advies",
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
              "id": "werkgroep",
              "name": "Werkgroep Digitaal",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Koppel Planner, Forms en OneNote aan dit kanaal zodat taken, feedbackformulieren en notulen direct vanuit één werkplek bereikbaar zijn.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Projectcharter_Hub.docx",
              "edited": false,
              "pinnedAsTab": false
            },
            {
              "id": "tf2",
              "channelId": "algemeen",
              "name": "KPI_Dashboard_Q3.xlsx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "tabPinned",
              "tabIncludes": "planner"
            },
            "c2": {
              "type": "tabPinned",
              "tabIncludes": "onenote"
            },
            "c3": {
              "type": "tabPinned",
              "tabIncludes": "forms"
            }
          },
          "completionSummary": "Goed uitgevoerd (Planner, Forms en OneNote koppelen als projecttabs): zo vindt elk teamlid het belangrijkste bestand of bord met één klik bovenaan het kanaal terug."
        }
      },
      {
        "id": "n4-teams-w2-m2",
        "title": "Opdracht 2: Kernbestand voor co-creatie vastpinnen en bewerken",
        "engine": "teams",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Kernbestand voor co-creatie vastpinnen en bewerken” in Microsoft Teams. Open het centrale projectdocument \"Programmaplan_AmstelAdvies_Q3.docx\" via \"Samen bewerken\" en pin het vast als tabblad zodat niemand ooit in een lokale kopie werkt.",
        "hint": "Klik bij Programmaplan_AmstelAdvies_Q3.docx op \"Samen bewerken\" en \"Vastpinnen als tabblad\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Programmaplan_AmstelAdvies_Q3.docx samen bewerkt in Teams"
          },
          {
            "id": "c2",
            "label": "Programmaplan_AmstelAdvies_Q3.docx vastgepind als kanaaltabblad"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Projecthub Transformatie — Amstel Advies",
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
              "id": "werkgroep",
              "name": "Werkgroep Digitaal",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Werk het centrale programmaplan bij onder Bestanden en pin het vast als tabblad zodat alle disciplines in één versie schrijven.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Programmaplan_AmstelAdvies_Q3.docx",
              "edited": false,
              "pinnedAsTab": false
            },
            {
              "id": "tf2",
              "channelId": "algemeen",
              "name": "Risicologboek_Q3.xlsx",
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
              "type": "fileAction",
              "fileId": "tf1",
              "pinnedAsTab": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Kernbestand voor co-creatie vastpinnen en bewerken): daarmee werkt het team samen in één centrale versie binnen het kanaal in plaats van losse bijlagen."
        }
      },
      {
        "id": "n4-teams-w2-m3",
        "title": "Opdracht 3: Co-creatie-afstemming in thread met @vermelding",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Co-creatie-afstemming in thread met @vermelding” in Microsoft Teams. Stem de taakverdeling voor het vastgepinde document af in de bestaande thread met een gerichte @vermelding (≥15 tekens).",
        "hint": "Beantwoord direct in de bestaande thread op tabblad Berichten.",
        "checklist": [
          {
            "id": "c1",
            "label": "Taakverdeling (≥15 tekens) afgestemd in de bestaande thread"
          },
          {
            "id": "c2",
            "label": "Gerichte @vermelding opgenomen in het threadantwoord"
          }
        ],
        "config": {
          "teamName": "Projecthub Transformatie — Amstel Advies",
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
              "id": "werkgroep",
              "name": "Werkgroep Digitaal",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Het programmaplan is vastgepind als tabblad. Wie coördineert de input van Juridisch en Financiën vóór vrijdag 14:00 uur?",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Taakverdeling_CoCreatie.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 15
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "requireMention": true,
              "minLength": 5
            }
          },
          "completionSummary": "Goed uitgevoerd (Co-creatie-afstemming in thread met @vermelding): zo blijft alle afstemming netjes gebundeld onder hetzelfde gesprek in plaats van losse dubbele berichten."
        }
      }
    ]
  },
  {
    "id": "n4-teams-w3",
    "level": 4,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 3,
    "isExam": false,
    "title": "Breakout rooms, vergaderrollen en schermdeel-hygiëne leiden",
    "subtitle": "Een grote online workshop faciliteren met presentatorrollen, breakout rooms en strikte preventie van vertrouwelijke pop-ups",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education",
      "MBO Raad 2.1 & 4.1"
    ],
    "digCompRefs": [
      "2.1 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Faciliteert een grootschalige online workshop in Teams door de Lobby te activeren en Breakout rooms voor werkgroepen in te richten.",
      "Handhaaft strikte schermdeel-hygiëne tijdens een plenaire presentatie met uitsluitend venster-delen en AVG-conforme opnameregie ná toestemming.",
      "Plant een beveiligde vervolgworkshop voor externe deelnemers in Teams in met vooraf ingeschakelde Lobby-ontvangst."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een online klantworkshop met 30 deelnemers loopt uit de hand: deelnemers dempen elkaar, de subgroepen komen niet terug in het hoofdoverleg en de host lekt een mailpop-up."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert vergaderrollen, breakout-room-regie (aanmaken, toewijzen, aankondiging sturen, sluiten) en het professionele host-draaiboek voor schermdeel-hygiëne."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten regisseren in de Teams-simulator een online workshop: rollen beperken, drie breakout rooms indelen en aansturen met timerbericht, en veilig presenteren zonder datalek."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom een co-host (mede-organisator) bij groepen boven de 15 deelnemers het verschil maakt tussen stress en een soepele sessie."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle rollen-, breakout- en schermdeelcontroles en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Online conferentie & Breakout rooms",
        "tekst": "Combineer Lobby, Breakout rooms, schermdeel-hygiëne (alleen app-venster) en opnametoestemming voor grote workshops."
      },
      {
        "titel": "Lobby, Breakout rooms & AVG-opname",
        "tekst": "Activeer Lobby voor externe deelnemers, maak Breakout rooms aan voor deelsessies en start een opname pas ná aantoonbare toestemming."
      },
      {
        "titel": "Regie-sneltoetsen",
        "tekst": "Houd controle tijdens grote sessies met Ctrl+Shift+M (dempen), Ctrl+Shift+K (hand) en deel uitsluitend één geselecteerd app-venster."
      }
    ],
    "docenttips": "Herinner studenten aan het nut van een 2-minutenwaarschuwing via “Aankondiging maken” voordat je breakout rooms sluit — dat voorkomt abrupt afgekapte gesprekken.",
    "bpvReflectie": [
      "Hoe bereid je breakout rooms en presentatorrollen voor als je een online workshop voor 30 deelnemers leidt?",
      "Welke privacyrisico’s voorkom je door strikte schermdeel-hygiëne tijdens een grote conferentie?"
    ],
    "missions": [
      {
        "id": "n4-teams-w3-m1",
        "title": "Opdracht 1: Workshop openen met Lobby en Breakout rooms",
        "engine": "teams",
        "briefing": "Open het tabblad Vergadering: activeer de Lobby, neem deel aan de conferentie en maak \"Breakout rooms\" aan voor de werkgroepen.",
        "hint": "Vergadering → Lobby inschakelen → Deelnemen → Ruimten (Breakout rooms).",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby geactiveerd en deelgenomen aan de online workshop"
          },
          {
            "id": "c2",
            "label": "Breakout rooms ingericht voor de werkgroepen"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Conferentieteam Amstel Advies — Workshops",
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
              "id": "regie",
              "name": "Regie & Breakout Rooms",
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
              "author": "Co-host Martijn",
              "type": "post",
              "text": "De 30 workshopdeelnemers melden zich over enkele minuten. Zet de Lobby aan, neem deel en maak de Breakout rooms klaar.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Draaiboek_Klantworkshop_30p.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true,
              "lobbyEnabled": true
            },
            "c2": {
              "type": "meetingState",
              "breakoutRoomsCreated": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Workshop openen met Lobby en Breakout rooms): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n4-teams-w3-m2",
        "title": "Opdracht 2: Strikte schermdeel-hygiëne en AVG-opnameregie",
        "engine": "teams",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Strikte schermdeel-hygiëne en AVG-opnameregie” in Microsoft Teams. Neem deel aan de plenaire presentatie, deel daarna via \"Delen → Venster\" uitsluitend het app-venster (nooit volledig bureaublad), vraag expliciet toestemming voor opname en start daarna de opname.",
        "hint": "Klik op \"Deelnemen aan vergadering\" → Delen → Venster → Toestemming opname vragen → Opname starten.",
        "checklist": [
          {
            "id": "c3",
            "label": "Deelgenomen aan de vergadering"
          },
          {
            "id": "c1",
            "label": "App-venster veilig gedeeld via Delen → Venster"
          },
          {
            "id": "c2",
            "label": "AVG-conforme opname gestart met toestemming"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Conferentieteam Amstel Advies — Plenaire Sessie",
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
              "id": "plenair",
              "name": "Plenaire Presentatie",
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
              "author": "Co-host Martijn",
              "type": "post",
              "text": "We starten zo plenair met externe relaties. Deel uitsluitend het presentatievenster en vraag aantoonbaar toestemming voor de opname.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Plenaire_Presentatie_2026.pptx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c3": {
              "type": "meetingState",
              "joined": true
            },
            "c1": {
              "type": "meetingState",
              "shareMode": "window"
            },
            "c2": {
              "type": "meetingState",
              "recordingWithConsent": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Strikte schermdeel-hygiëne en AVG-opnameregie): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n4-teams-w3-m3",
        "title": "Opdracht 3: Conferentiesessie inplannen voor vervolgworkshop",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Conferentiesessie inplannen voor vervolgworkshop” in Microsoft Teams. Activeer op tabblad Vergadering eerst de Lobby voor een veilige ontvangst van externe deelnemers en plan onderaan de vervolgsessie met \"Workshop\" in de titel in.",
        "hint": "Zet de Lobby aan en vul daarna een vergadertitel met \"Workshop\" in → Vergadering plannen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby ingeschakeld voor de vervolgworkshop"
          },
          {
            "id": "c2",
            "label": "Vervolgworkshop met \"Workshop\" in de titel ingepland"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Conferentieteam Amstel Advies — Vervolgsessies",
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
              "id": "planning",
              "name": "Sessies & Uitnodigingen",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Plan direct na afloop de vervolgworkshop in via tabblad Vergadering en zet de Lobby standaard aan.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Uitnodiging_Vervolgworkshop.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "lobbyEnabled": true
            },
            "c2": {
              "type": "meetingState",
              "scheduledIncludes": "workshop"
            }
          },
          "completionSummary": "Goed uitgevoerd (Conferentiesessie inplannen voor vervolgworkshop): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      }
    ]
  },
  {
    "id": "n4-teams-w4",
    "level": 4,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 4,
    "isExam": false,
    "title": "Digitale identiteit, teamafspraken en collega’s coachen in Teams",
    "subtitle": "Een teamcharter voor reactietijden, naamgeving, opname-ethiek en professioneel profielbeheer opstellen en nieuwe stagiairs begeleiden",
    "durationMinutes": 90,
    "mosRefs": [
      "MBO Raad 2.6 & 2.4"
    ],
    "digCompRefs": [
      "2.6 (Niveau C)",
      "5.4 (Niveau C)"
    ],
    "leerdoelen": [
      "Stelt in Teambeheer strakke rol- en gastrechten in en legt een concreet Teams-samenwerkingscharter vast voor reactietijden, naamgeving en opname-ethiek.",
      "Coacht een nieuwe stagiair constructief binnen een feedbackthread met gerichte @vermelding op professioneel Teams-gebruik en digitale etiquette.",
      "Richt een speciaal onboarding-kanaal voor nieuwe teamleden in en verwelkomt hen met een gestructureerde welkomst-aankondiging."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Nieuwe medewerkers sturen om 22:30 uur @team-berichten, gebruiken vage statusmeldingen en weten niet wanneer je chat, belt of mailt; duidelijke teamafspraken brengen rust."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent behandelt teamcharters (communicatiematrix Chat vs Kanaal vs Mail vs Bellen), professioneel profielbeheer (MBO Raad 2.6 C) en collegiaal coachen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator stellen studenten een gedragen teamcharter samen, optimaliseren zij profiel- en afwezigheidsinstellingen en geven zij gerichte coachingfeedback op drie stagiaircasussen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bespreken hoe duidelijke afspraken over bereikbaarheid en digitale reputatie werkdruk verlagen en samenwerking verbeteren."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun teamcharter, profielinstellingen en coachingadviezen voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Digitale identiteit & Coaching (MBO Raad 2.6 C)",
        "tekst": "Stel een helder teamcharter op voor reactietijden, naamgeving, profielbeheer en opname-ethiek en coach nieuwe stagiairs."
      },
      {
        "titel": "Collega’s coachen op werkafspraken",
        "tekst": "Geef constructieve feedback in threads met @vermelding, stimuleer gebruik van kanalen boven losse groepschats en bewaak schermdeel-hygiëne."
      },
      {
        "titel": "Professionele digitale identiteit",
        "tekst": "Houd je status actueel, communiceer helder en respectvol en voorkom vermenging van privémeldingen met zakelijke vergaderingen."
      }
    ],
    "docenttips": "Laat Niveau 4-studenten merken dat “regie voeren” niet betekent streng commanderen, maar heldere afspraken maken waar iedereen beter van wordt.",
    "bpvReflectie": [
      "Hoe begeleid je als middenkaderfunctionaris een nieuwe stagiair in professioneel online gedrag en digitale reputatie?",
      "Welke afspraken over bereikbaarheid buiten werktijd horen in een gezond teamcharter?"
    ],
    "missions": [
      {
        "id": "n4-teams-w4-m1",
        "title": "Opdracht 1: Teamcharter en rolrechten voor digitale identiteit vastleggen",
        "engine": "teams",
        "briefing": "Binnen jouw afdeling op het leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Teamcharter en rolrechten voor digitale identiteit vastleggen” in Microsoft Teams. Open \"Teambeheer\", stel de rol- en gastmachtigingen strak in en leg het teamcharter voor reactietijden, naamgeving en opname-ethiek vast.",
        "hint": "Klik op beide governance-knoppen op tabblad Teambeheer.",
        "checklist": [
          {
            "id": "c1",
            "label": "Rol- en gastmachtigingen strak ingesteld in Teambeheer"
          },
          {
            "id": "c2",
            "label": "Teamcharter voor reactietijden en opname-ethiek vastgelegd"
          }
        ],
        "config": {
          "initialSection": "governance",
          "teamName": "Middenkader & Coaching — Amstel Advies",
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
              "id": "charter",
              "name": "Teamcharter & Etiquette",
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
              "author": "HR-adviseur Lotte",
              "type": "post",
              "text": "Om avondmeldingen en onduidelijk kanaalgebruik te voorkomen leggen we vandaag het nieuwe teamcharter en de rolrechten vast in Teambeheer.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Teamcharter_Bereikbaarheid.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "governance",
              "memberRoles": true
            },
            "c2": {
              "type": "governance",
              "policySaved": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Teamcharter en rolrechten voor digitale identiteit vastleggen): daarmee houd je gasttoegang, kanaalrechten en teambeheer veilig en overzichtelijk volgens bedrijfsbeleid."
        }
      },
      {
        "id": "n4-teams-w4-m2",
        "title": "Opdracht 2: Stagiair coachen in een feedbackthread met @vermelding",
        "engine": "teams",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Stagiair coachen in een feedbackthread met @vermelding” in Microsoft Teams. Geef de nieuwe stagiair in de bestaande thread opbouwende feedback over professioneel reageren in Teams met een @vermelding (≥20 tekens).",
        "hint": "Reageer positief en concreet in de bestaande thread op tabblad Berichten.",
        "checklist": [
          {
            "id": "c1",
            "label": "Opbouwende coachende feedback (≥20 tekens) geplaatst in de bestaande thread"
          },
          {
            "id": "c2",
            "label": "Stagiair persoonlijk @vermeld in het feedbackantwoord"
          }
        ],
        "config": {
          "teamName": "Middenkader & Coaching — Amstel Advies",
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
              "id": "begeleiding",
              "name": "Stagebegeleiding",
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
              "author": "Nieuwe Stagiair",
              "type": "post",
              "text": "Hoi, mag ik de klantpresentatie gewoon opnemen zonder iets te zeggen?",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Inwerkkaart_Teams_AVG.pdf",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 20
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "requireMention": true,
              "minLength": 5
            }
          },
          "completionSummary": "Goed uitgevoerd (Stagiair coachen in een feedbackthread met @vermelding): zo blijft alle afstemming netjes gebundeld onder hetzelfde gesprek in plaats van losse dubbele berichten."
        }
      },
      {
        "id": "n4-teams-w4-m3",
        "title": "Opdracht 3: Onboarding-kanaal aanmaken voor nieuwe teamleden",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Onboarding-kanaal aanmaken voor nieuwe teamleden” in Microsoft Teams. Maak een nieuw kanaal \"Onboarding_Team\" aan en plaats daarin een welkomst-aankondiging (≥15 tekens).",
        "hint": "Maak linksonder het kanaal \"Onboarding_Team\" aan, open dat nieuwe kanaal en plaats daarin een Aankondiging (met banner).",
        "checklist": [
          {
            "id": "c1",
            "label": "Kanaal Onboarding_Team aangemaakt"
          },
          {
            "id": "c2",
            "label": "Welkomst-aankondiging geplaatst in Onboarding_Team"
          }
        ],
        "config": {
          "teamName": "Middenkader & Onboarding — Amstel Advies",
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
              "id": "hrinfo",
              "name": "Werkafspraken",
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
              "author": "HR-adviseur Lotte",
              "type": "post",
              "text": "Maandag starten drie nieuwe collega’s en twee stagiairs. Richt een apart kanaal Onboarding_Team in en zet daarin de welkomst-aankondiging.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Welkomstgids_Nieuwe_Collegas.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "channelCreated",
              "nameIncludes": "onboarding"
            },
            "c2": {
              "type": "postCreated",
              "channelNameIncludes": "onboarding",
              "postType": "announcement",
              "minLength": 15
            }
          },
          "completionSummary": "Goed uitgevoerd (Onboarding-kanaal aanmaken voor nieuwe teamleden): zo blijven berichten en bestanden per project of vertrouwelijk onderwerp netjes gescheiden."
        }
      }
    ]
  },
  {
    "id": "n4-teams-w5",
    "level": 4,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Teams Niveau 4: Projecthub en online conferentie regisseren",
    "subtitle": "Een veilige Teams-projectomgeving opleveren met privékanaal, gekoppelde apps, schermdeel-audit en breakout-room-regie",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education",
      "MBO Raad 2.4 & 4.1"
    ],
    "digCompRefs": [
      "2.4 (Niveau C)",
      "4.1 (Niveau C)"
    ],
    "leerdoelen": [
      "Configureert zelfstandig een vertrouwelijk Privékanaal en legt strikte rolrechten en teamgovernance vast in Teambeheer.",
      "Bouwt een geïntegreerde Teams-projecthub door het centrale programmaplan samen te bewerken, vast te pinnen en aan Microsoft Planner te koppelen.",
      "Regisseert een online conferentie met actieve Lobby, Breakout rooms, veilig venster-delen en AVG-conforme opname ná toestemming (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Teams Niveau 4: jij bent digitaal regisseur van zowel de beveiligde projecthub als de online klantconferentie."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent overloopt de vier regie-opdrachten van de Praktijkproef en licht toe dat een eindscore van ≥ 80% het printbare A4 PDF-certificaat ontgrendelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig door alle Praktijkproef-missies in de Teams-simulator (privékanaal/rechten, geïntegreerde tabs, breakout rooms en schermdeel-audit)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop reflecteren studenten op welke vaardigheid hen het best voorbereidt om op de werkvloer een team digitaal op sleeptouw te nemen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en leveren dit direct in bij Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N4 Teams Regie & Governance",
        "tekst": "Combineer privékanaal, rolrechten, gekoppelde apps, schermdeel-hygiëne, AVG-opname en breakout rooms."
      },
      {
        "titel": "Privékanaal, governance & projecthub",
        "tekst": "Maak Privékanaal Directie_Vertrouwelijk aan, borg rolrechten + teamcharter op Teambeheer en koppel Planner + het bewerkte kerndocument als tabblad."
      },
      {
        "titel": "Conferentieregie op niveau 4",
        "tekst": "Combineer op Vergadering Lobby, Breakout rooms, vensterdeling en opname met voorafgaande toestemming voor een AVG-veilige conferentie."
      }
    ],
    "docenttips": "Check dat studenten vóór de breakout-room-start alle rollen en de lobby goed hebben gezet; achteraf corrigeren tijdens een live sessie levert strafpunten op.",
    "bpvReflectie": [
      "Hoe evalueer je na een grote online conferentie of zowel de techniek als de privacyregels goed zijn nageleefd?",
      "Welke governance-maatregelen neem je standaard op in de checklist voor nieuwe Teams-projecthubs?"
    ],
    "missions": [
      {
        "id": "n4-teams-w5-m1",
        "title": "Praktijkproef 1: Privékanaal en governance-rechten configureren",
        "engine": "teams",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Praktijkproef 1: Privékanaal en governance-rechten configureren” in Microsoft Teams. Maak een Privékanaal \"Directie_Vertrouwelijk\" aan en stel op \"Teambeheer\" zowel de rolrechten als het teamcharter in.",
        "hint": "Vink Privékanaal aan bij \"+ Kanaal toevoegen\" en voltooi beide knoppen op Teambeheer.",
        "checklist": [
          {
            "id": "c1",
            "label": "Privékanaal Directie_Vertrouwelijk aangemaakt"
          },
          {
            "id": "c2",
            "label": "Rolrechten en teamcharter vastgelegd"
          }
        ],
        "config": {
          "checks": {
            "c1": {
              "type": "channelCreated",
              "nameIncludes": "directie",
              "isPrivate": true
            },
            "c2": {
              "type": "governance",
              "memberRoles": true,
              "policySaved": true
            }
          },
          "teamName": "Programma Governance & Directie — Amstel Advies",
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
              "id": "projecthub",
              "name": "Projecthub Q3",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Richt voor het bestuur een Privékanaal Directie_Vertrouwelijk in en leg direct de rolrechten en het teamcharter vast.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Bestuursagenda_Vertrouwelijk.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Stevige teamgovernance! Een vertrouwelijk privékanaal, rolrechten en teamcharter beschermen gevoelige bestuursinformatie."
        }
      },
      {
        "id": "n4-teams-w5-m2",
        "title": "Praktijkproef 2: Projecthub-tabs koppelen en bestand pinnen",
        "engine": "teams",
        "briefing": "Richt het kanaal in als centrale projecthub voor Q3: werk het kerndocument \"Programmaplan_Governance_Q3.docx\" gezamenlijk bij en maak zowel dit bestand als het taakbord van \"Planner\" direct bovenaan het kanaal toegankelijk voor het projectteam.",
        "hint": "Bestanden → Samen bewerken + Vastpinnen + Tabblad \"Planner\" koppelen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Bestand samen bewerkt en vastgepind"
          },
          {
            "id": "c2",
            "label": "Planner-tabblad gekoppeld"
          }
        ],
        "config": {
          "initialSection": "files",
          "checks": {
            "c1": {
              "type": "fileAction",
              "fileId": "tf1",
              "edited": true,
              "pinnedAsTab": true
            },
            "c2": {
              "type": "tabPinned",
              "tabIncludes": "planner"
            }
          },
          "teamName": "Programma Governance & Directie — Amstel Advies",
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
              "id": "projecthub",
              "name": "Projecthub Q3",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Maak de projecthub compleet door Programmaplan_Governance_Q3.docx te bewerken, vast te pinnen en Planner als tabblad te koppelen.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Programmaplan_Governance_Q3.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Geïntegreerde projecthub! Gekoppelde Planner-tabs en vastgepinde kerndocumenten versnellen besluitvorming en co-creatie."
        }
      },
      {
        "id": "n4-teams-w5-m3",
        "title": "Praktijkproef 3: Online conferentie met Breakout rooms, Lobby & AVG-opname",
        "engine": "teams",
        "briefing": "Voer de regie over de online bestuursconferentie: laat externe deelnemers gecontroleerd binnen via de wachtruimte (Lobby), sluit aan bij het overleg, richt aparte subgroepen (Breakout rooms) in, presenteer één specifiek app-venster zonder privacylekken en leg het overleg AVG-conform vast.",
        "hint": "Op tabblad Vergadering: schakel Lobby in, klik op Deelnemen, maak Breakout rooms aan, kies Venster delen en vraag eerst toestemming vóór je de opname start!",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby en Breakout rooms actief tijdens vergadering"
          },
          {
            "id": "c2",
            "label": "Veilig venster gedeeld en AVG-conforme opname gestart"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true,
              "lobbyEnabled": true,
              "breakoutRoomsCreated": true
            },
            "c2": {
              "type": "meetingState",
              "shareMode": "window",
              "recordingWithConsent": true
            }
          },
          "teamName": "Programma Governance & Directie — Amstel Advies",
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
              "id": "projecthub",
              "name": "Projecthub Q3",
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
              "author": "Programmamanager Sofie",
              "type": "post",
              "text": "Vandaag leiden we de online conferentie met 40 deelnemers. Bereid lobby, breakout rooms, vensterdeling en AVG-opnametoestemming voor.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Conferentie_Draaiboek_2026.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Conferentie professioneel geregisseerd! Lobby, breakout rooms, vensterdeling en AVG-opname geven volledige controle over grote sessies."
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
