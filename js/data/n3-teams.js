(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n3-teams-w1",
    "level": 3,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 1,
    "isExam": false,
    "title": "Kanalen structureren en aankondigingen met @vermeldingen inzetten",
    "subtitle": "Projectkanalen overzichtelijk opzetten en belangrijke roosterwijzigingen gericht communiceren met een aankondiging en @kanaal-vermelding",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.1 (Niveau B)",
      "2.4 (Niveau B)"
    ],
    "leerdoelen": [
      "Richt een logisch benoemd projectkanaal in Microsoft Teams in en opent dit met een opvallende Aankondiging en gerichte @vermelding.",
      "Houdt een lopende projectthread overzichtelijk door concreet te antwoorden en de verantwoordelijke collega gericht te @vermelden.",
      "Configureert rol- en gastmachtigingen in Teambeheer en legt heldere teamafspraken en nettiquette voor kanaalgebruik vast."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een belangrijke wijziging van de veiligheidstraining wordt door de helft van het team gemist omdat hij als kort berichtje zonder kop of vermelding tussen de chat verdween."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert kanaalstructurering, het opstellen van een Teams-aankondiging met onderwerp en het verschil tussen @persoon, @kanaal en @team."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten richten in de Teams-simulator twee nieuwe projectkanalen in en plaatsen een heldere rooster-aankondiging met gerichte @vermeldingen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wanneer een @team-vermelding terecht is (echte urgentie voor iedereen) en wanneer je daarmee collega’s onnodig stoort."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren kanaalnamen, aankondigingsopmaak en @vermeldingen en slaan Week 1 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Kanalen & Aankondigingen",
        "tekst": "Maak per projectonderdeel een eigen kanaal en gebruik Aankondigingen met @vermelding voor belangrijke mijlpalen."
      },
      {
        "titel": "Aankondiging met @vermelding",
        "tekst": "Kies bij Nieuw gesprek het berichttype Aankondiging voor belangrijke projectupdates en gebruik @naam of @kanaal zodat collega’s direct een melding zien."
      },
      {
        "titel": "Kanaalstructuur & Ctrl+E",
        "tekst": "Maak per klantcase of werkpakket een eigen kanaal via + Kanaal toevoegen en zoek met Ctrl+E razendsnel in eerdere gesprekken."
      }
    ],
    "docenttips": "Laat studenten het verschil ervaren tussen een plat bericht en een Aankondiging met duidelijke kop; op een drukke werkdag vergroot dat de leesbereidheid enorm.",
    "bpvReflectie": [
      "Wanneer gebruik je in Teams een Aankondiging met banner en wanneer een gewoon kanaalbericht?",
      "Hoe voorkom je meldingsmoeheid door @vermeldingen verstandig in te zetten?"
    ],
    "missions": [
      {
        "id": "n3-teams-w1-m1",
        "title": "Opdracht 1: Projectkanaal inrichten en aankondiging met @vermelding plaatsen",
        "engine": "teams",
        "briefing": "Tijdens je stage op het leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Projectkanaal inrichten en aankondiging met @vermelding plaatsen” in Microsoft Teams. Maak een nieuw kanaal \"Project_Klantbezoek\" aan en plaats daarin een \"Aankondiging (met banner)\" met een @vermelding (≥15 tekens).",
        "hint": "Maak linksonder het kanaal \"Project_Klantbezoek\" aan, selecteer dat nieuwe kanaal en kies onderaan Berichttype: Aankondiging + bericht met @Team.",
        "checklist": [
          {
            "id": "c1",
            "label": "Kanaal Project_Klantbezoek aangemaakt"
          },
          {
            "id": "c2",
            "label": "Aankondiging met @vermelding geplaatst in Project_Klantbezoek"
          }
        ],
        "config": {
          "teamName": "Projectteam Klantservice Havenkwartier",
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
              "id": "rooster",
              "name": "Roosterwijzigingen",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "Volgende week komt onze grote opdrachtgever op locatiebezoek. Maak een apart kanaal Project_Klantbezoek aan en zet daarin de kick-off aankondiging met @Team.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Klantbezoek_Checklist.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "channelCreated",
              "nameIncludes": "klantbezoek"
            },
            "c2": {
              "type": "postCreated",
              "channelNameIncludes": "klantbezoek",
              "postType": "announcement",
              "requireMention": true,
              "minLength": 15
            }
          },
          "completionSummary": "Goed uitgevoerd (Projectkanaal inrichten en aankondiging met @vermelding plaatsen): zo blijven berichten en bestanden per project of vertrouwelijk onderwerp netjes gescheiden."
        }
      },
      {
        "id": "n3-teams-w1-m2",
        "title": "Opdracht 2: Feedbackthread overzichtelijk houden met gerichte reactie",
        "engine": "teams",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Feedbackthread overzichtelijk houden met gerichte reactie” in Microsoft Teams. Reageer op de projectupdate in de bestaande thread met een concrete actie en @vermelding voor de verantwoordelijke collega.",
        "hint": "Typ je reactie met @naam direct in de bestaande thread en klik Beantwoorden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Actiegericht antwoord (≥12 tekens) geplaatst in de bestaande thread"
          },
          {
            "id": "c2",
            "label": "Verantwoordelijke collega gericht @vermeld"
          }
        ],
        "config": {
          "teamName": "Projectteam Klantservice Havenkwartier",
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
              "id": "kwaliteit",
              "name": "Feedback & Kwaliteit",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "De opdrachtgever heeft twee aanpassingen gevraagd op onze serviceafspraken. Wie pakt de herziening vandaag op en stemt dit af in deze thread?",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Serviceafspraken_Havenkwartier.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "threadReply",
              "threadId": "th1",
              "minLength": 12
            },
            "c2": {
              "type": "threadReply",
              "threadId": "th1",
              "requireMention": true,
              "minLength": 5
            }
          },
          "completionSummary": "Goed uitgevoerd (Feedbackthread overzichtelijk houden met gerichte reactie): zo blijft alle afstemming netjes gebundeld onder hetzelfde gesprek in plaats van losse dubbele berichten."
        }
      },
      {
        "id": "n3-teams-w1-m3",
        "title": "Opdracht 3: Teamafspraken vastleggen in Teambeheer",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Teamafspraken vastleggen in Teambeheer” in Microsoft Teams. Ga naar het tabblad \"Teambeheer\", stel de rol- en gastmachtigingen netjes in en leg daarna de teamafspraken & nettiquette voor kanaalgebruik vast.",
        "hint": "Klik op Teambeheer op beide knoppen: rolrechten configureren én teamafspraken vastleggen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Rol- en kanaalmachtigingen in Teambeheer ingesteld"
          },
          {
            "id": "c2",
            "label": "Teamafspraken en nettiquette vastgelegd"
          }
        ],
        "config": {
          "initialSection": "governance",
          "teamName": "Evenemententeam Spaarndam — Coördinatie",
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
              "id": "leveranciers",
              "name": "Leveranciers & Planning",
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
              "author": "Lisanne (Eventcoördinator)",
              "type": "post",
              "text": "Er zijn vijf nieuwe projectmedewerkers toegevoegd. Leg in Teambeheer de kanaalmachtigingen en nettiquette vast voordat de voorbereiding start.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Teamafspraken_Spaarndam.docx",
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
          "completionSummary": "Goed uitgevoerd (Teamafspraken vastleggen in Teambeheer): daarmee houd je gasttoegang, kanaalrechten en teambeheer veilig en overzichtelijk volgens bedrijfsbeleid."
        }
      }
    ]
  },
  {
    "id": "n3-teams-w2",
    "level": 3,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 2,
    "isExam": false,
    "title": "Samenwerken in gedeelde bestanden en kanaal-tabbladen toevoegen",
    "subtitle": "Belangrijke werkdocumenten vastpinnen als tabblad en via één centrale versie samenwerken in plaats van losse mailbijlagen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "1.3 (Niveau B)"
    ],
    "leerdoelen": [
      "Bewerkt een centraal projectdraaiboek gezamenlijk in Teams en pint het vast als kanaaltabblad voor snelle toegang.",
      "Integreert Microsoft Planner en OneNote als vaste kanaal-tabbladen zodat taken en vergadernotulen direct binnen Teams bereikbaar zijn.",
      "Koppelt Microsoft Forms als kanaaltabblad en informeert het projectteam direct via een duidelijke aankondiging op Berichten."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Elke maandag vragen vijf collega’s in de chat: “Waar stond die nieuwe planning ook alweer?”; vastpinnen als kanaaltabblad lost dit structureel op."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent toont hoe je een Excel- of Word-bestand uit het tabblad Bestanden als direct tabblad vastpint en hoe co-editing in Teams werkt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator ordenen studenten het tabblad Bestanden, pinnen zij de projectplanning vast als kanaaltabblad en plaatsen zij een opmerking bij het gezamenlijke draaiboek."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoeveel tabbladen per kanaal overzichtelijk blijven (maximaal 4–5) zodat een kanaal geen rommelige balk wordt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren vastgepinde tabbladen en centrale bestandsupdates en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Tabs & Co-creatie",
        "tekst": "Koppel Planner of OneNote als kanaaltabblad en pin sleuteldocumenten vast zodat het hele team één centrale plek heeft."
      },
      {
        "titel": "Bestand pinnen & app-tabs",
        "tekst": "Open tabblad Bestanden om samen te bewerken, pin het hoofddocument vast als tabblad en koppel Planner of OneNote via + Tabblad toevoegen."
      },
      {
        "titel": "Eén centrale waarheid",
        "tekst": "Door projectbestanden en taken direct als tabblad boven in het kanaal te pinnen bespaart het team dagelijks zoeken in losse mappen."
      }
    ],
    "docenttips": "Wijs erop dat het verwijderen van een kanaaltabblad alleen de snelkoppeling weghaalt en niet het onderliggende SharePoint-bestand wist.",
    "bpvReflectie": [
      "Hoe vermindert het koppelen van tabs (zoals Planner en belangrijke bestanden) het zoeken in losse vensters?",
      "Welke apps zou jouw projectteam standaard als tabblad koppelen?"
    ],
    "missions": [
      {
        "id": "n3-teams-w2-m1",
        "title": "Opdracht 1: Projectplanning samen bewerken en vastpinnen als tabblad",
        "engine": "teams",
        "briefing": "Tijdens je stage op het leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Projectplanning samen bewerken en vastpinnen als tabblad” in Microsoft Teams. Bewerk op \"Bestanden\" het centrale draaiboek \"Draaiboek_Klantproject_Q3.docx\" samen in Teams en pin het vast als tabblad in het kanaal zodat niemand meer hoeft te zoeken.",
        "hint": "Klik bij Draaiboek_Klantproject_Q3.docx op \"Samen bewerken\" en \"Vastpinnen als tabblad\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Draaiboek_Klantproject_Q3.docx samen bewerkt in Teams"
          },
          {
            "id": "c2",
            "label": "Draaiboek_Klantproject_Q3.docx vastgepind als kanaaltabblad"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Evenemententeam Spaarndam — Projecthub",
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
              "id": "productie",
              "name": "Productie & Draaiboek",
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
              "author": "Lisanne (Eventcoördinator)",
              "type": "post",
              "text": "Iedereen vraagt elke maandag waar het draaiboek staat. Werk Draaiboek_Klantproject_Q3.docx bij en pin het vast als kanaaltabblad.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Draaiboek_Klantproject_Q3.docx",
              "edited": false,
              "pinnedAsTab": false
            },
            {
              "id": "tf2",
              "channelId": "algemeen",
              "name": "Begroting_Spaarndam.xlsx",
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
          "completionSummary": "Goed uitgevoerd (Projectplanning samen bewerken en vastpinnen als tabblad): daarmee werkt het team samen in één centrale versie binnen het kanaal in plaats van losse bijlagen."
        }
      },
      {
        "id": "n3-teams-w2-m2",
        "title": "Opdracht 2: Planner en OneNote als kanaal-tabs integreren",
        "engine": "teams",
        "briefing": "Ons projectteam wil direct vanuit het Teams-kanaal taken en vergadernotulen bijhouden zonder losse vensters te openen. Koppel op \"Bestanden\" twee nieuwe app-tabbladen aan het kanaal: \"Planner\" en \"OneNote\".",
        "hint": "Typ eerst \"Planner\" → + Tabblad koppelen; daarna \"OneNote\" → + Tabblad koppelen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabblad Planner gekoppeld"
          },
          {
            "id": "c2",
            "label": "Tabblad OneNote gekoppeld"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Evenemententeam Spaarndam — Projecthub",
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
              "id": "sprint",
              "name": "Taken & Notulen",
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
              "author": "Lisanne (Eventcoördinator)",
              "type": "post",
              "text": "Koppel Planner en OneNote bovenaan dit kanaal zodat alle taken en overlegnotulen op één centrale plek staan.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Actielijst_Projectweek.xlsx",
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
            }
          },
          "completionSummary": "Goed uitgevoerd (Planner en OneNote als kanaal-tabs integreren): zo vindt elk teamlid het belangrijkste bestand of bord met één klik bovenaan het kanaal terug."
        }
      },
      {
        "id": "n3-teams-w2-m3",
        "title": "Opdracht 3: Team informeren via aankondiging over de nieuwe tabs",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding bij Bestanden rekent het projectteam op duidelijke digitale samenwerking rond “Team informeren via aankondiging over de nieuwe tabs” in Microsoft Teams. Koppel tabblad \"Forms\" bij Bestanden en plaats daarna op Berichten een aankondiging (≥12 tekens) zodat het team de nieuwe tab weet te vinden.",
        "hint": "Voeg eerst tabblad Forms toe en plaats daarna een Aankondiging.",
        "checklist": [
          {
            "id": "c1",
            "label": "Tabblad Forms gekoppeld"
          },
          {
            "id": "c2",
            "label": "Aankondiging geplaatst over nieuwe kanaalinrichting"
          }
        ],
        "config": {
          "initialSection": "files",
          "teamName": "Projectteam Klantservice Havenkwartier",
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
              "id": "evaluatie",
              "name": "Klantfeedback",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "We verzamelen voortaan klantreacties via Microsoft Forms. Koppel Forms als tabblad en informeer het team met een korte aankondiging.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Evaluatie_Opdrachtgever.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "tabPinned",
              "tabIncludes": "forms"
            },
            "c2": {
              "type": "postCreated",
              "postType": "announcement",
              "minLength": 12
            }
          },
          "completionSummary": "Goed uitgevoerd voor Bestanden (Team informeren via aankondiging over de nieuwe tabs): zo vindt elk teamlid het belangrijkste bestand of bord met één klik bovenaan het kanaal terug."
        }
      }
    ]
  },
  {
    "id": "n3-teams-w3",
    "level": 3,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 3,
    "isExam": false,
    "title": "Online vergaderingen organiseren met lobby en opnameregels",
    "subtitle": "Een klantoverleg plannen, de digitale lobby configureren en AVG-toestemming vragen voordat een opname start",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "4.2 (Niveau B)",
      "2.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Leidt een extern klantoverleg veilig in Microsoft Teams met een actieve Lobby en aantoonbare AVG-toestemming vóór het starten van de opname.",
      "Plant een externe klantvergadering gestructureerd in met een herkenbare titel en vooraf geconfigureerde Lobby-beveiliging.",
      "Bereidt een interactieve online groepssessie voor door de Lobby te activeren en Breakout rooms voor deelgroepen in te richten."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Tijdens een vertrouwelijk voorbesprek over een klantofferte stapt de klant vijf minuten te vroeg binnen omdat de lobby openstond; daarna start iemand zonder waarschuwing een opname."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert Vergaderopties in Teams (Wie kan de lobby omzeilen, Wie mag presenteren) en licht de wettelijke AVG-regels rond beeld- en geluidsopnames toe."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten configureren in de Teams-simulator de lobby- en presentatoropties voor een klantgesprek, laten de gast op het juiste moment toe en doorlopen het AVG-opnameprotocol."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wat je doet als één deelnemer bezwaar maakt tegen het opnemen van een online overleg (niet opnemen, wel korte notulen maken)."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken dat zowel lobbybeveiliging als opnametoestemming foutloos staan ingesteld en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Lobby & AVG-opnameregel",
        "tekst": "Zet de Lobby aan voor externe gasten en vraag ALTIJD eerst expliciet toestemming vóór je een vergaderopname start."
      },
      {
        "titel": "Klantoverleg vooraf beveiligen",
        "tekst": "Plan externe klantvergaderingen met een herkenbare titel en schakel vooraf de Lobby in zodat gasten pas na een kort voorbesprek binnenkomen."
      },
      {
        "titel": "Breakout rooms & sneltoetsen",
        "tekst": "Verdeel groepssessies via Ruimten (Breakout rooms) en houd regie met Ctrl+Shift+M (microfoon), Ctrl+Shift+O (camera) en Ctrl+Shift+K (hand opsteken)."
      }
    ],
    "docenttips": "Laat studenten onthouden: “Lobby = gesloten spreekkamerdeur”; bij externe klanten zet je “Alleen personen in mijn organisatie” om de lobby te omzeilen.",
    "bpvReflectie": [
      "Waarom is het zonder toestemming opnemen van een online klantgesprek in strijd met de AVG?",
      "Wanneer schakel je de vergaderlobby in bij online overleggen?"
    ],
    "missions": [
      {
        "id": "n3-teams-w3-m1",
        "title": "Opdracht 1: Lobby activeren en AVG-conforme opname starten",
        "engine": "teams",
        "briefing": "Je organiseert een klantoverleg op tabblad \"Vergadering\". Schakel de Lobby in, neem deel, vraag EERST toestemming voor de opname en start daarna pas de opname.",
        "hint": "Als je op \"Opname starten\" klikt zonder eerst toestemming te vragen krijg je een AVG-foutmelding!",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby ingeschakeld en deelgenomen aan vergadering"
          },
          {
            "id": "c2",
            "label": "Toestemming gevraagd én opname gestart volgens AVG"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Accountteam Havenkwartier — Klantoverleg",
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
              "id": "offertes",
              "name": "Offertes & Gesprekken",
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
              "author": "Nadia (Accountmanager)",
              "type": "post",
              "text": "Over vijf minuten begint het offertegesprek met de externe klant. Zet eerst de Lobby aan en vraag vooraf toestemming voordat de opname start.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Offertebespreking_Klant.pptx",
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
              "recordingWithConsent": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Lobby activeren en AVG-conforme opname starten): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n3-teams-w3-m2",
        "title": "Opdracht 2: Klantvergadering inplannen en voorbereiden",
        "engine": "teams",
        "briefing": "Volgende week bespreek je met een externe opdrachtgever de voortgang van het project. Plan op tabblad \"Vergadering\" een Teams-vergadering met \"Klantoverleg\" in de titel en zet de Lobby alvast klaar.",
        "hint": "Tabblad Vergadering → Lobby inschakelen + titel met \"Klantoverleg\" invullen en op Vergadering plannen klikken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby geactiveerd voor het klantoverleg"
          },
          {
            "id": "c2",
            "label": "Klantoverleg ingepland in Microsoft Teams"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Accountteam Havenkwartier — Klantoverleg",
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
              "name": "Agenda & Voorbereiding",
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
              "author": "Nadia (Accountmanager)",
              "type": "post",
              "text": "Zet alvast het voortgangsgesprek met de opdrachtgever in de Teams-agenda met beveiligde Lobby.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Agenda_Klantoverleg_Q3.docx",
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
              "scheduledIncludes": "klantoverleg"
            }
          },
          "completionSummary": "Goed uitgevoerd (Klantvergadering inplannen en voorbereiden): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n3-teams-w3-m3",
        "title": "Opdracht 3: Breakout rooms voorbereiden voor groepssessie",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Breakout rooms voorbereiden voor groepssessie” in Microsoft Teams. Neem deel aan de online workshop, activeer de Lobby en maak \"Breakout rooms\" aan voor de deelgroepen.",
        "hint": "Vergadering → Deelnemen + Lobby + Ruimten (Breakout rooms).",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelgenomen aan de online workshop met actieve Lobby"
          },
          {
            "id": "c2",
            "label": "Breakout rooms ingericht voor de deelgroepen"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Workshopteam Dienstverlening — Westpoort",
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
              "id": "workshops",
              "name": "Deelsessies & Training",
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
              "author": "Bram (Trainer)",
              "type": "post",
              "text": "De twaalf deelnemers splitsen straks op in drie werkgroepen. Activeer de Lobby, neem deel en maak alvast Breakout rooms aan.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Werkvormen_Groepssessie.pptx",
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
          "completionSummary": "Goed uitgevoerd (Breakout rooms voorbereiden voor groepssessie): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      }
    ]
  },
  {
    "id": "n3-teams-w4",
    "level": 3,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 4,
    "isExam": false,
    "title": "Meldingen, statusbeheer en veilig een venster delen",
    "subtitle": "Je beschikbaarheidsstatus en kanaalmeldingen slim afstemmen en alleen het juiste toepassingsvenster delen zonder privémeldingen te tonen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "5.2 (Niveau B)",
      "4.1 (Niveau B)",
      "2.6 (Niveau B)"
    ],
    "leerdoelen": [
      "Past schermdeel-hygiëne toe tijdens een klantdemo door de microfoon gepast te dempen en AVG-veilig uitsluitend één app-venster te delen.",
      "Borgt afspraken over beschikbaarheidsstatus, meldingen en schermdeel-hygiëne samen met duidelijke rolrechten in Teambeheer.",
      "Waarschuwt het hele team via een gerichte Aankondiging met @Team voor privacyrisico’s bij het delen van schermen tijdens klantgesprekken."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Tijdens een klantpresentatie deelt een medewerker zijn hele scherm en schuift er een chatpop-up met salarisgegevens en een interne opmerking over de klant in beeld."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert het cruciale verschil tussen “Volledig scherm delen” en “Venster delen”, statusbeheer (Niet storen) en het afstemmen van Teams-meldingen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Teams-simulator zetten studenten hun status op Niet storen, stellen kanaalmeldingen per prioriteit in en delen uitsluitend het juiste presentatievenster zonder datalek."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten maken een persoonlijke “3-puntencheck vóór scherm delen” die zij op elke online stage- of schoolpresentatie kunnen gebruiken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle schermdeel- en statuscontroles groen zijn en bereiden zich voor op Week 5."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Schermdeel-hygiëne",
        "tekst": "Deel nooit je hele bureaublad als er e-mails, klantdata of chats openstaan; kies altijd voor het specifieke app-venster."
      },
      {
        "titel": "Venster delen i.p.v. volledig scherm",
        "tekst": "Kies bij Scherm delen altijd het tabblad Venster zodat meldingen uit Outlook of Teams-chats met vertrouwelijke info nooit zichtbaar zijn."
      },
      {
        "titel": "Status & meldingen beheren",
        "tekst": "Zet je status tijdens klantgesprekken op Niet storen zodat pop-ups je presentatie of schermdeling niet verstoren."
      }
    ],
    "docenttips": "Laat de foutfeedback op “Heel scherm delen terwijl mailbox openstaat” bespreken; dit is in de praktijk één van de meest voorkomende privacy-incidenten.",
    "bpvReflectie": [
      "Welke voorbereidingen tref je vijf minuten voordat je jouw scherm deelt tijdens een klantdemo?",
      "Hoe voorkom je dat privé- of collega-pop-ups zichtbaar worden tijdens het presenteren?"
    ],
    "missions": [
      {
        "id": "n3-teams-w4-m1",
        "title": "Opdracht 1: Schermdeel-hygiëne toepassen tijdens klantdemo",
        "engine": "teams",
        "briefing": "Tijdens je stage op het leerbedrijf rekent het projectteam op duidelijke digitale samenwerking rond “Schermdeel-hygiëne toepassen tijdens klantdemo” in Microsoft Teams. Neem deel aan de demo-vergadering, demp je microfoon wanneer een collega spreekt en kies via \"Delen → Venster\" voor alleen het app-venster (AVG-veilig) in plaats van het volledige bureaublad.",
        "hint": "Volledig bureaublad delen geeft een privacy-waarschuwing; klik op \"Delen\" en kies \"Venster\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Deelgenomen aan de klantdemo met gedempte microfoon"
          },
          {
            "id": "c2",
            "label": "Alleen app-venster AVG-veilig gedeeld (geen bureaublad)"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "teamName": "Sales & Demo-team Havenkwartier",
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
              "id": "demos",
              "name": "Klantdemo’s",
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
              "author": "Nadia (Accountmanager)",
              "type": "post",
              "text": "Let op bij de demo van 14:00 uur: je mailbox met interne tarieven staat nog open, dus deel uitsluitend het presentatievenster.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Klantdemo_SlideDeck.pptx",
              "edited": false,
              "pinnedAsTab": false
            },
            {
              "id": "tf2",
              "channelId": "algemeen",
              "name": "Klanttarieven_Intern.xlsx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true,
              "micMuted": true
            },
            "c2": {
              "type": "meetingState",
              "shareMode": "window"
            }
          },
          "completionSummary": "Goed uitgevoerd (Schermdeel-hygiëne toepassen tijdens klantdemo): zo verloopt de online vergadering professioneel, veilig en zonder ongewenst schermdelen van privégegevens."
        }
      },
      {
        "id": "n3-teams-w4-m2",
        "title": "Opdracht 2: Status- en nettiquette-afspraken borgen in Teambeheer",
        "engine": "teams",
        "briefing": "In de vervolgstap van het praktijkdossier op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Status- en nettiquette-afspraken borgen in Teambeheer” in Microsoft Teams. Ga naar \"Teambeheer\", beperk de rol- en gastmachtigingen voor een overzichtelijk team en leg de teamafspraken voor bereikbaarheid, meldingen en schermdeel-hygiëne vast.",
        "hint": "Configureer eerst de rolrechten en sla daarna de teamafspraken op in Teambeheer.",
        "checklist": [
          {
            "id": "c1",
            "label": "Rol- en gastmachtigingen geconfigureerd"
          },
          {
            "id": "c2",
            "label": "Teamafspraken voor bereikbaarheid en schermdeel-hygiëne vastgelegd"
          }
        ],
        "config": {
          "initialSection": "governance",
          "teamName": "Klantservice Team N3 — Bereikbaarheid",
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
              "id": "afspraken",
              "name": "Teamafspraken & Status",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "Na de meldingsdrukte van vorige week leggen we onze status- en nettiquette-afspraken vast in Teambeheer.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Nettiquette_Teamprotocol.docx",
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
          "completionSummary": "Goed uitgevoerd (Status- en nettiquette-afspraken borgen in Teambeheer): daarmee houd je gasttoegang, kanaalrechten en teambeheer veilig en overzichtelijk volgens bedrijfsbeleid."
        }
      },
      {
        "id": "n3-teams-w4-m3",
        "title": "Opdracht 3: Collega’s waarschuwen via aankondiging over privacy bij demo’s",
        "engine": "teams",
        "briefing": "Voor de definitieve afronding op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Collega’s waarschuwen via aankondiging over privacy bij demo’s” in Microsoft Teams. Plaats op tabblad Berichten een Aankondiging (≥15 tekens) met @Team over veilig venster delen tijdens klantgesprekken.",
        "hint": "Berichttype: Aankondiging (met banner), tekst met @Team.",
        "checklist": [
          {
            "id": "c1",
            "label": "Aankondiging (≥15 tekens) over privacy bij demo’s geplaatst"
          },
          {
            "id": "c2",
            "label": "Hele team gericht @vermeld in de aankondiging"
          }
        ],
        "config": {
          "teamName": "Sales & Demo-team Havenkwartier",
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
              "id": "demos",
              "name": "Klantdemo’s",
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
              "author": "Nadia (Accountmanager)",
              "type": "post",
              "text": "Gisteren verscheen per ongeluk een interne chatpop-up tijdens een demo. Herinner het hele team via een Aankondiging met @Team aan veilig venster delen.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Checklist_Schermdelen.pdf",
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
          "completionSummary": "Goed uitgevoerd (Collega’s waarschuwen via aankondiging over privacy bij demo’s): daarmee ontvangt het team een helder, scanbaar bericht op de juiste plek zonder ruis in andere kanalen."
        }
      }
    ]
  },
  {
    "id": "n3-teams-w5",
    "level": 3,
    "onderdeel": "teams",
    "onderdeelLabel": "Microsoft Teams",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Teams Niveau 3: Projectkanaal en klantoverleg leiden",
    "subtitle": "Een nieuw projectkanaal inrichten, een duidelijke aankondiging plaatsen, een bestand vastpinnen en een veilig klantoverleg met lobby leiden",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Teams Education"
    ],
    "digCompRefs": [
      "2.4 (Niveau B)",
      "4.2 (Niveau B)"
    ],
    "leerdoelen": [
      "Richt zelfstandig een projectkanaal in Microsoft Teams in met een duidelijke aankondiging en gerichte @vermelding voor het team.",
      "Werkt een gedeeld klantdraaiboek live bij, pint het vast als kanaaltabblad en koppelt Microsoft Planner als centrale takenhub.",
      "Leidt een veilig klantoverleg met actieve lobby, AVG-opnametoestemming en uitsluitend venster-delen (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We starten de Praktijkproef Teams Niveau 3: als projectcoördinator richt jij het volledige kanaal in en leid je het online klantoverleg professioneel en AVG-veilig."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de beoordelingseisen van de Praktijkproef en wijst op de slaagnorm van ≥ 80% om het printbare A4 PDF-certificaat te ontgrendelen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig alle Praktijkproef-opdrachten af in de Teams-simulator (kanaal, aankondiging, tabblad, lobby, AVG-opname en veilig venster delen)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na afloop bespreken we hoe studenten deze professionele Teams-werkwijze inzetten bij projectweken en online overleggen met BPV-opdrachtgevers."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en leveren dit in via Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N3 Teams",
        "tekst": "Combineer projectkanaal, aankondiging met @vermelding, gekoppelde tabbladen, lobby, AVG-opname en veilig venster delen."
      },
      {
        "titel": "Kanaal, aankondiging & tabs",
        "tekst": "Maak het kanaal Klantcase_2026 aan, plaats een Aankondiging met @vermelding, bewerk en pin het projectbestand en koppel Planner als tabblad."
      },
      {
        "titel": "Klantoverleg met lobby & opname",
        "tekst": "Activeer Lobby, neem deel, vraag eerst opnametoestemming vóór het opnemen en deel uitsluitend het juiste app-venster."
      }
    ],
    "docenttips": "Controleer of studenten vóór het delen van het venster ook echt de status “Niet storen” hebben aangezet; dat bespaart onnodige foutpunten.",
    "bpvReflectie": [
      "Hoe leid je een online klantoverleg professioneel van uitnodiging tot AVG-veilige opname en follow-up?",
      "Welke drie instellingen controleer je altijd vóórdat je externe deelnemers uit de lobby toelaat?"
    ],
    "missions": [
      {
        "id": "n3-teams-w5-m1",
        "title": "Praktijkproef 1: Projectkanaal aanmaken met aankondiging & @vermelding",
        "engine": "teams",
        "briefing": "Voor de eindoplevering op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Praktijkproef 1: Projectkanaal aanmaken met aankondiging & @vermelding” in Microsoft Teams. Maak het projectkanaal \"Klantcase_2026\" aan en plaats daar een Aankondiging met @vermelding (≥12 tekens).",
        "hint": "Maak linksonder het kanaal \"Klantcase_2026\" aan, selecteer dat nieuwe kanaal en plaats daar een Aankondiging met @naam.",
        "checklist": [
          {
            "id": "c1",
            "label": "Projectkanaal Klantcase_2026 aangemaakt"
          },
          {
            "id": "c2",
            "label": "Aankondiging met @vermelding geplaatst in Klantcase_2026"
          }
        ],
        "config": {
          "checks": {
            "c1": {
              "type": "channelCreated",
              "nameIncludes": "klantcase"
            },
            "c2": {
              "type": "postCreated",
              "channelNameIncludes": "klantcase",
              "postType": "announcement",
              "requireMention": true,
              "minLength": 12
            }
          },
          "teamName": "Projectteam Klantservice Havenkwartier",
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
              "name": "Sprintplanning Q3",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "Welkom bij de kick-off! Maak het aparte kanaal Klantcase_2026 aan en plaats daar een duidelijke aankondiging met @vermelding.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Kickoff_Klantcase_2026.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Sterke projectstart! Een eigen kanaal met opvallende aankondiging en @vermelding zorgt dat niemand belangrijke afspraken mist."
        }
      },
      {
        "id": "n3-teams-w5-m2",
        "title": "Praktijkproef 2: Projectbestand pinnen en Planner-tab koppelen",
        "engine": "teams",
        "briefing": "Voor de eindoplevering op je stageplek rekent het projectteam op duidelijke digitale samenwerking rond “Praktijkproef 2: Projectbestand pinnen en Planner-tab koppelen” in Microsoft Teams. Bewerk het projectbestand \"Klantcase_Draaiboek_2026.docx\" samen in Teams, pin het vast als tabblad en koppel daarnaast de app \"Planner\" als tabblad.",
        "hint": "Bestanden → Samen bewerken + Vastpinnen + nieuw tabblad \"Planner\".",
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
          "teamName": "Projectteam Klantservice Havenkwartier",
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
              "id": "klantcase",
              "name": "Klantcase_2026",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "Het draaiboek voor Klantcase_2026 staat klaar onder Bestanden. Bewerk het samen, pin het vast en koppel Planner als tabblad.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Klantcase_Draaiboek_2026.docx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Slimme projecthub! Door het draaiboek en Planner als tabblad vast te pinnen werkt het hele team vanuit één overzicht."
        }
      },
      {
        "id": "n3-teams-w5-m3",
        "title": "Praktijkproef 3: Klantoverleg leiden met lobby, AVG-opname en venster delen",
        "engine": "teams",
        "briefing": "Voor de Praktijkproef leid je een online klantoverleg waarin externe deelnemers niet ongezien mogen binnenvallen en geen privéscherm zichtbaar mag worden. Open Vergadering, schakel Lobby in, neem deel, vraag toestemming en start de opname, en deel veilig alleen het app-venster.",
        "hint": "Zorg dat je eerst toestemming vraagt vóór \"Opname starten\" en kies \"Delen → Venster\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Lobby actief en opname gestart met AVG-toestemming"
          },
          {
            "id": "c2",
            "label": "Alleen app-venster AVG-veilig gedeeld"
          }
        ],
        "config": {
          "initialSection": "meeting",
          "checks": {
            "c1": {
              "type": "meetingState",
              "joined": true,
              "lobbyEnabled": true,
              "recordingWithConsent": true
            },
            "c2": {
              "type": "meetingState",
              "shareMode": "window"
            }
          },
          "teamName": "Projectteam Klantservice Havenkwartier",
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
              "id": "klantcase",
              "name": "Klantcase_2026",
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
              "author": "Projectleider Karim",
              "type": "post",
              "text": "Externe klant sluit zo aan voor het voortgangsoverleg. Zet de lobby aan, vraag toestemming voor opname en deel alleen het presentatievenster.",
              "replies": []
            }
          ],
          "files": [
            {
              "id": "tf1",
              "channelId": "algemeen",
              "name": "Klantpresentatie_Voortgang.pptx",
              "edited": false,
              "pinnedAsTab": false
            }
          ],
          "completionSummary": "Professioneel klantoverleg geleid! Lobby, AVG-opnametoestemming en vensterdeling tonen regie en privacybewustzijn."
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
