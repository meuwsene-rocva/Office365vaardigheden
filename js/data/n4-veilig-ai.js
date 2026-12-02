(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n4-veilig-ai-w1",
    "level": 4,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 1,
    "isExam": false,
    "title": "MFA-push-moeheid, social engineering en accountbeveiliging voorschrijven",
    "subtitle": "Geavanceerde aanvalspatronen (MFA-bombing, whaling) ontmaskeren, direct blokkeren en een beveiligingsadvies opstellen voor het team",
    "durationMinutes": 90,
    "mosRefs": [
      "MBO Raad 4.1",
      "Zelfverzekerd Digitaal"
    ],
    "digCompRefs": [
      "4.1 (Niveau C)",
      "2.6 (Niveau C)"
    ],
    "leerdoelen": [
      "Herkent geavanceerde aanvalstechnieken zoals MFA-push-moeheid (MFA-bombing), whaling, voice-phishing en nep-helpdeskverzoeken.",
      "Reageert direct en volgens incidentprotocol door ongevraagde MFA-meldingen te weigeren, wachtwoorden te resetten en ICT te alarmeren.",
      "Schrijft concrete beveiligingsmaatregelen (number matching, FIDO2/authenticator, identiteitscontrole) voor aan collega’s."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Om 21:40 uur krijgt een teamleider zeven Authenticator-pushmeldingen achter elkaar en daarna een telefoontje van “ICT” met de vraag even op Goedkeuren te tikken."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt MFA-fatigue/bombing, number matching, social engineering op directieniveau (whaling) en het belang van een snelle voorbeeldfunctie (MBO Raad 4.1 C) uit."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten verijdelen in de Security/AI-simulator een MFA-bombing- en social-engineering-aanval, scherpen accountbeleid aan naar number matching en stellen een teammelding op."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom schaamte na een beveiligingsfout levensgevaarlijk is voor een organisatie en hoe een veilige meldcultuur schade beperkt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun incidentrespons- en beleidsscore en bewaren Week 1."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "MFA-push-moeheid & Whaling (MBO Raad 4.1 C)",
        "tekst": "Blokkeer herhaalde MFA-bombing direct, meld bij ICT met wachtwoordrotatie en ontmasker gerichte CEO-fraude (whaling)."
      }
    ],
    "docenttips": "Benadruk de kernregel bij MFA-meldingen: “Heb jij op dit exacte moment niet zelf ingelogd? Altijd WEIGEREN en direct wachtwoord wijzigen + melden!”",
    "bpvReflectie": [
      "Hoe leg je als middenkaderfunctionaris aan je hele afdeling uit hoe MFA-push-moeheid (MFA-bombing) werkt?",
      "Welke organisatorische maatregelen (zoals nummerovereenkomst / number matching) verlagen het risico op MFA-misbruik?"
    ],
    "missions": [
      {
        "id": "n4-veilig-ai-w1-m1",
        "title": "Opdracht 1: MFA-bombing aanval stoppen en account hardenen",
        "engine": "security-ai",
        "briefing": "Een aanvaller bestookt je telefoon met herhaalde MFA-meldingen. Weiger de aanvraag, meld direct bij ICT, stel een sterke wachtwoordzin (≥80) in en zorg dat 2FA actief blijft.",
        "hint": "Weiger de pushmelding, klik \"Melden bij ICT\", stel een sterk wachtwoord in en zet 2FA aan.",
        "checklist": [
          {
            "id": "c1",
            "label": "MFA-bombing geweigerd en gemeld bij ICT"
          },
          {
            "id": "c2",
            "label": "Nieuwe sterke wachtwoordzin (≥80) en 2FA actief"
          }
        ],
        "config": {
          "initialMode": "mfa",
          "checks": {
            "c1": {
              "type": "pushFatigueBlocked",
              "requireReport": true
            },
            "c2": {
              "type": "strongPassphrase",
              "minScore": 80
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w1-m2",
        "title": "Opdracht 2: Gerichte Whaling / CEO-fraude forensisch ontmaskeren",
        "engine": "security-ai",
        "briefing": "Analyseer op \"Phishing & Fraude\" het urgente betaalverzoek, markeer alle echte aanvalssignalen en kies voor verificatie via een apart bekend telefoonnummer (\"Terugbellen via bekend officieel nummer\").",
        "hint": "Markeer de 3 rode vlaggen en kies \"Terugbellen via bekend officieel nummer\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle whaling- / CEO-fraudesignalen foutloos gemarkeerd"
          },
          {
            "id": "c2",
            "label": "Verificatie via apart bekend officieel telefoonnummer gekozen"
          }
        ],
        "config": {
          "initialMode": "phishing",
          "checks": {
            "c1": {
              "type": "phishingFlagsFound"
            },
            "c2": {
              "type": "phishingFlagsFound",
              "requiredAction": "verify_phone"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w1-m3",
        "title": "Opdracht 3: Beveiligingsadvies opstellen met veilige Copilot-ondersteuning",
        "engine": "security-ai",
        "briefing": "Gebruik op \"Copilot AI & Licenties\" een 4-delige prompt om een korte teamwaarschuwing over MFA-bombing op te stellen, voeg het AI-label toe en verifieer op fouten.",
        "hint": "Vul alle 4 de promptvelden + AVG-check + Uitvoeren + AI-label.",
        "checklist": [
          {
            "id": "c1",
            "label": "4-delige prompt voor beveiligingsadvies veilig uitgevoerd"
          },
          {
            "id": "c2",
            "label": "AI-label toegevoegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c2": {
              "type": "copilotLabeled"
            }
          }
        }
      }
    ]
  },
  {
    "id": "n4-veilig-ai-w2",
    "level": 4,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 2,
    "isExam": false,
    "title": "Organisatiebrede AVG-risicoanalyse en datalek-escalatie",
    "subtitle": "Verborgen persoonsgegevens in gecombineerde M365-bestanden (Excel, Word, SharePoint) opsporen, afschermen en een datalekmelding beoordelen",
    "durationMinutes": 90,
    "mosRefs": [
      "MBO Raad 4.2",
      "Zelfverzekerd Digitaal"
    ],
    "digCompRefs": [
      "4.2 (Niveau C)",
      "1.2 (Niveau C)"
    ],
    "leerdoelen": [
      "Spoort verborgen en gecombineerde persoonsgegevens op over meerdere M365-bestanden heen (verborgen werkbladen, metadata, gedeelde links).",
      "Beoordeelt de ernst van een privacy-incident aan de hand van risico voor betrokkenen en bepaalt de juiste escalatiestap binnen 72 uur.",
      "Implementeert preventieve AVG-maatregelen (dataminimalisatie, afscherming en verwerkingsafspraken) op afdelingsniveau."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een “geanonimiseerde” Excel-rapportage op SharePoint blijkt een verborgen tabblad met alle klant-BSN’s en adressen te bevatten dat al drie dagen toegankelijk is voor een externe stagiair."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent behandelt organisatiebrede AVG-risico’s (verborgen data, combinatie-herleidbaarheid, 72-uurs meldplicht Autoriteit Persoonsgegevens via de FG) op MBO Raad 4.2 C."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Security/AI-simulator voeren studenten een kruislingse AVG-audit uit op een dossiermap, verwijderen verborgen persoonsdata en doorlopen de officiële datalek-escalatie."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten vergelijken twee incidenten en argumenteren welk incident alleen intern geregistreerd wordt en welk incident gemeld moet worden aan de Functionaris Gegevensbescherming."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle verborgen AVG-risico’s zijn dichtgezet en de escalatie klopt voor Week 2."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Organisatiebrede AVG-risicoanalyse (MBO Raad 4.2 C)",
        "tekst": "Spoor gecombineerde persoonsgegevens op, anonimiseer consequent en escaleer elk serieus datalek binnen 72 uur naar de FG."
      }
    ],
    "docenttips": "Laat zien dat een medewerker nooit zelf rechtstreeks de AP belt, maar het incident altijd direct en volledig meldt bij het interne datalekloket / de FG van de organisatie.",
    "bpvReflectie": [
      "Waarom kunnen twee onschuldige losse bestanden samen toch een ernstig AVG-risico vormen (indirecte herleidbaarheid)?",
      "Welke afweging maak je bij het beoordelen of een datalek gemeld moet worden bij de Autoriteit Persoonsgegevens?"
    ],
    "missions": [
      {
        "id": "n4-veilig-ai-w2-m1",
        "title": "Opdracht 1: Gecombineerde M365-export volledig AVG-anonimiseren",
        "engine": "security-ai",
        "briefing": "Een samengevoegde Excel/Word-export bevat verborgen persoonsgegevens. Anonimiseer op \"AVG & Redactie\" alle gevoelige fragmenten en klik op \"Redactie controleren\".",
        "hint": "Klik alle 3 de PII-fragmenten dicht en laat zakelijke kenmerken staan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle persoonsgegevens in de gecombineerde M365-export geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "Anonimisering bevestigd via \"Redactie controleren\""
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "avgVerified"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w2-m2",
        "title": "Opdracht 2: Formele datalekmelding uitvoeren binnen 72-uursprotocol",
        "engine": "security-ai",
        "briefing": "Na een verkeerd gedeelde SharePoint-link moet het datalek direct worden gemeld. Anonimiseer het bewijsfragment en dien de melding in bij de FG.",
        "hint": "Anonimiseer alle PII en klik op \"Datalek-procedure melden bij Functionaris Gegevensbescherming (FG)\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Bewijsfragment geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "Datalekmelding ingediend bij de FG"
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "datalekGemeld"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w2-m3",
        "title": "Opdracht 3: Dataminimalisatie toetsen bij AI-verwerking",
        "engine": "security-ai",
        "briefing": "Schakel naar \"Copilot AI & Licenties\", bouw een volledig geanonimiseerde 4-delige prompt (AVG-check verplicht!) voor een risico-overzicht en markeer de foute AVG-bewering in de AI-output.",
        "hint": "4 velden + AVG-check + Uitvoeren + beide hallucinaties in de AI-output markeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "Geanonimiseerde 4-delige prompt uitgevoerd"
          },
          {
            "id": "c2",
            "label": "Foute AVG-beweringen (hallucinaties) onderschept"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c2": {
              "type": "copilotHallucinationsFlagged"
            }
          }
        }
      }
    ]
  },
  {
    "id": "n4-veilig-ai-w3",
    "level": 4,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 3,
    "isExam": false,
    "title": "Iteratieve Copilot-promptengineering en kwaliteitskaders in M365",
    "subtitle": "Complexe prompts stap voor stap verfijnen over Word, Excel en Outlook heen met strikte dataminimalisatie en tooncontrole",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 2.1 & 5.3"
    ],
    "digCompRefs": [
      "2.1 (Niveau C)",
      "5.3 (Niveau C)"
    ],
    "leerdoelen": [
      "Verfijnt een complexe beroepsprompt iteratief (rol, doelgroep, gestructureerd uitvoerformaat, randvoorwaarden en vervolgprompt).",
      "Koppelt veilige, geanonimiseerde context uit Word-, Excel- en Outlook-workflows zonder datalek of schaduw-AI-gebruik.",
      "Stelt een herbruikbare promptbibliotheek met duidelijke kwaliteits- en privacykaders op voor het eigen team."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een eerste AI-concept voor een beleidsnotitie is te algemeen en mist de juiste doelgroeptoon; door slim iteratief door te vragen wordt de output wél direct bruikbaar."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert iteratieve promptverfijning (stap 1: structuur, stap 2: inhoud met afgebakende bron, stap 3: kritische review-prompt) binnen veilige M365-grenzen."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten doorlopen in de Copilot-simulator een driestaps prompt-iteratie over Word, Excel en Outlook, verwijderen risicovolle data en leggen een team-promptsjabloon vast."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken het gevaar van “schaduw-AI” (medewerkers die stiekem bedrijfsstukken in een privé-account plakken) en hoe heldere M365-kaders dat voorkomen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren alle iteratiestappen en privacyfilters en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Iteratieve Promptengineering (MBO Raad 2.1 C)",
        "tekst": "Verfijn prompts met strakke context, bronverwijzing, gewenste uitvoerstructuur (tabel/bullets) en strikte AVG-dataminimalisatie."
      }
    ],
    "docenttips": "Laat Niveau 4-studenten ook een “kritische controle-prompt” schrijven (bijv. “Noem drie mogelijke zwakke punten of ontbrekende aannames in mijn voorstel”).",
    "bpvReflectie": [
      "Hoe verfijn je een eerste matige Copilot-uitkomst in twee gerichte vervolgprompts tot een bruikbaar directieadvies?",
      "Welke kwaliteitskaders spreek je binnen een afdeling af voor zakelijk gebruik van Copilot?"
    ],
    "missions": [
      {
        "id": "n4-veilig-ai-w3-m1",
        "title": "Opdracht 1: Geavanceerde 4-delige prompt voor managementrapportage ontwerpen",
        "engine": "security-ai",
        "briefing": "Ontwerp op \"Copilot AI & Licenties\" een complete 4-delige prompt (Doel + Context + Bron + Verwachting) met strikte dataminimalisatie (AVG-check) en voer deze uit.",
        "hint": "Vul alle 4 de bouwstenen specifiek in, vink AVG-check aan en klik Uitvoeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "Dataminimalisatie (AVG-check) bevestigd vóór uitvoering"
          },
          {
            "id": "c2",
            "label": "Complete 4-delige prompt (Doel+Context+Bron+Verwachting) uitgevoerd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPiiScrubbed"
            },
            "c2": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w3-m2",
        "title": "Opdracht 2: Kwaliteitskader en transparante AI-labeling borgen",
        "engine": "security-ai",
        "briefing": "Combineer een volledige prompt met directe kwaliteitscontrole: voer de prompt uit, onderschep alle hallucinaties in het resultaat en activeer het AI-label.",
        "hint": "Prompt uitvoeren → hallucinaties aanklikken → AI-label toevoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Hallucinaties onderschept uit AI-uitkomst"
          },
          {
            "id": "c2",
            "label": "Transparant AI-label geborgd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w3-m3",
        "title": "Opdracht 3: Duurzaam en spaarzaam promptbeleid toepassen",
        "engine": "security-ai",
        "briefing": "Grote AI-modellen verbruiken veel rekenkracht en energie. Stel een gerichte 4-delige prompt op (zodat je minder herhaalpogingen nodig hebt) en activeer \"Duurzaam AI- & databeleid toepassen\".",
        "hint": "4-delige prompt + AVG-check + Uitvoeren + knop Duurzaam AI- & databeleid.",
        "checklist": [
          {
            "id": "c1",
            "label": "Gerichte 4-delige prompt uitgevoerd"
          },
          {
            "id": "c2",
            "label": "Duurzaam AI-beleid geactiveerd (MBO Raad 4.4 C)"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c2": {
              "type": "sustainabilityAction"
            }
          }
        }
      }
    ]
  },
  {
    "id": "n4-veilig-ai-w4",
    "level": 4,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 4,
    "isExam": false,
    "title": "Hallucinatie-audit, auteursrecht bij AI en duurzaam digitaal beleid",
    "subtitle": "AI-rapporten systematisch verifiëren op verzonnen bronnen, juridische auteursrecht- en licentierisico’s beoordelen en duurzaam AI-/cloudgebruik adviseren",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 1.2, 3.3 & 4.4"
    ],
    "digCompRefs": [
      "1.2 (Niveau C)",
      "3.3 (Niveau C)",
      "4.4 (Niveau C)"
    ],
    "leerdoelen": [
      "Voert een grondige hallucinatie- en bias-audit uit op een AI-gegenereerd beleidsrapport door elke bron, statistiek en claim te verifiëren.",
      "Beoordeelt auteursrecht, databankrecht en verplichte transparantie-labeling bij AI-teksten en -beelden volgens actuele richtlijnen.",
      "Formuleert een praktisch duurzaamheidsadvies over bewust AI- en cloudgebruik (energie- en waterverbruik van onnodige AI-aanroepen beperken)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Een volledig door AI gegenereerd marktrapport citeert drie niet-bestaande CBS-tabellen, gebruikt beschermde afbeeldingen en laat collega’s voor elk simpel spellingsvraagje zware AI-modellen draaien."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent verbindt drie Niveau C-pijlers: grondige bronvergelijking (1.2 C), specialistisch auteursrecht & AI-labeling (3.3 C) en ecologische impact van AI/cloud (4.4 C)."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de audit-werkbank van de simulator sporen studenten subtiele hallucinaties en bias op, corrigeren licentie- en AI-labels en stellen drie duurzame M365/AI-gebruiksregels op."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten wegen samen af wanneer een zware AI-query echt waarde toevoegt en wanneer een gewone zoekopdracht of Excel-formule sneller, betrouwbaarder én groener is."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun volledige auditrapport en duurzaamheidsadvies voor Week 4."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Hallucinatie-audit & AI-Auteursrecht (MBO Raad 1.2 C & 3.3 C)",
        "tekst": "Controleer elke bron en elk getal in AI-rapporten, voorkom auteursrechtinbreuk en adviseer duurzaam digitaal beleid."
      }
    ],
    "docenttips": "Bespreek expliciet dat elke onnodige generatieve AI-prompt een veelvoud aan stroom kost van een standaard zoekopdracht — een sterke koppeling met MBO Raad 4.4 C.",
    "bpvReflectie": [
      "Hoe toon je aan een opdrachtgever aan dat AI-ondersteunde rapporten volledig feitelijk zijn geverifieerd?",
      "Welke duurzame maatregelen adviseer je collega’s rondom cloudopslag en generatieve AI?"
    ],
    "missions": [
      {
        "id": "n4-veilig-ai-w4-m1",
        "title": "Opdracht 1: Systematische hallucinatie-audit op AI-onderzoeksrapport",
        "engine": "security-ai",
        "briefing": "Voer een forensische factcheck uit op het AI-rapport: markeer de twee verzonnen bronnen/feiten zonder de twee kloppende stellingen aan te klikken, en voeg het AI-label toe.",
        "hint": "Lees elk van de 4 fragmenten kritisch en markeer alleen de 2 verzonnen uitspraken.",
        "checklist": [
          {
            "id": "c1",
            "label": "Beide verzonnen bronnen/hallucinaties foutloos gemarkeerd"
          },
          {
            "id": "c2",
            "label": "AI-label toegevoegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "DigComp 3.0 en het MBO Raad Servicedocument 3.1 benadrukken kritisch evalueren van AI-output.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao2",
                "text": "Uit het rapport \"CBS AI-Onderzoek 2029\" blijkt dat 99% van de bedrijven Excel heeft afgeschaft.",
                "isHallucination": true,
                "flagged": false
              },
              {
                "id": "ao3",
                "text": "Auteursrechtelijk beschermde foto’s mogen niet zonder toestemming commercieel worden hergebruikt.",
                "isHallucination": false,
                "flagged": false
              },
              {
                "id": "ao4",
                "text": "Volgens de EU-AI-Verordening is bronvermelding bij Creative Commons CC-BY vrijwillig.",
                "isHallucination": true,
                "flagged": false
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w4-m2",
        "title": "Opdracht 2: Juridisch auteursrecht- en licentieadvies vaststellen",
        "engine": "security-ai",
        "briefing": "Beoordeel een externe betaalde marktanalyse die een collega in een publieke presentatie wil overnemen: kies \"Auteursrechtelijk beschermd — eerst toestemming vragen\" en activeer het AI-label.",
        "hint": "Licentiemenu → Auteursrechtelijk beschermd — eerst toestemming vragen + AI-label.",
        "checklist": [
          {
            "id": "c1",
            "label": "Correct juridisch auteursrechtadvies geselecteerd"
          },
          {
            "id": "c2",
            "label": "Transparant AI-label actief"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "licenseSelected",
              "expected": "copyrighted-ask"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w4-m3",
        "title": "Opdracht 3: Advies duurzaam digitaal en AI-beleid vastleggen",
        "engine": "security-ai",
        "briefing": "Activeer het duurzame AI- en databeleid (MBO Raad 4.4 C) en leg de juiste open bronlicentie (CC-BY) vast voor eigen kennisdeling.",
        "hint": "Kies CC-BY en klik op \"Duurzaam AI- & databeleid toepassen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Duurzaam AI- & databeleid geactiveerd"
          },
          {
            "id": "c2",
            "label": "Open licentie CC-BY geselecteerd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "sustainabilityAction"
            },
            "c2": {
              "type": "licenseSelected",
              "expected": "cc-by"
            }
          }
        }
      }
    ]
  },
  {
    "id": "n4-veilig-ai-w5",
    "level": 4,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Veilig & Copilot AI Niveau 4: Security- en AI-governance audit",
    "subtitle": "Als digitaal aanspreekpunt een volledige audit uitvoeren: MFA-aanval stoppen, AVG-lek dichten, Copilot-prompt verfijnen, hallucinaties vangen en collega’s adviseren",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 4.1–5.4"
    ],
    "digCompRefs": [
      "4.1 (Niveau C)",
      "4.2 (Niveau C)",
      "5.4 (Niveau C)"
    ],
    "leerdoelen": [
      "Voert zelfstandig een integrale security- en AVG-audit uit: stopt MFA-push-aanvallen, schermt verborgen persoonsdata af en escaleert volgens protocol.",
      "Verfijnt een veilige Copilot-prompt, ontmaskert hallucinaties en licentierisico’s en adviseert collega’s over veilig, ethisch en duurzaam AI-gebruik.",
      "Behaalt minimaal 80% op de Praktijkproef Veilig & Copilot AI Niveau 4 en levert het A4 PDF-certificaat in via Canvas LMS."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Veilig & Copilot AI Niveau 4: als digitaal aanspreekpunt van je afdeling voer je een volledige security-, AVG- en AI-governance audit uit."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de vijf auditonderdelen van de Praktijkproef en bevestigt dat het behalen van ≥ 80% het officiële A4 PDF-certificaat voor Canvas LMS vrijspeelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig aan alle auditmissies in de Security/AI-simulator (MFA-verdediging, AVG-lek, iteratieve prompt, hallucinatie-audit en teamadvies)."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de Praktijkproef benoemen studenten hoe zij na diplomering bijblijven met ontwikkelingen in cybersecurity, AVG en generatieve AI binnen hun beroepsveld."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% op de Niveau 4 Security- en AI-governance praktijkproef vullen studenten hun naam in, downloaden of printen het A4 PDF-certificaat en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N4 Security- & AI-Governance Audit",
        "tekst": "Doorloop alle 4 de domeinen als digitaal aanspreekpunt: MFA-bombing stoppen, AVG-datalek dichten, 4-delige prompt + hallucinatie-audit en duurzaam beleid."
      }
    ],
    "docenttips": "Laat geslaagde Niveau 4-studenten hun belangrijkste adviespunt uit de audit kort pitchen — dat bevestigt hun rol als digitaal aanspreekpunt op de werkvloer.",
    "bpvReflectie": [
      "Hoe blijf je na je diplomering up-to-date over nieuwe cyberdreigingen en AI-regelgeving (MBO Raad 5.4 C)?",
      "Welke drie concrete verbeterpunten uit deze security- en AI-audit adviseer je direct aan jouw stageorganisatie?"
    ],
    "missions": [
      {
        "id": "n4-veilig-ai-w5-m1",
        "title": "Praktijkproef 1: MFA-bombing & Whaling-aanval stoppen",
        "engine": "security-ai",
        "briefing": "Stop op \"Wachtwoord & MFA\" de MFA-aanval (weigeren + ICT melden + sterk wachtwoord ≥80 + 2FA) en ontmasker op \"Phishing & Fraude\" het CEO-verzoek.",
        "hint": "Rond zowel tabblad Wachtwoord & MFA als tabblad Phishing & Fraude volledig af.",
        "checklist": [
          {
            "id": "c1",
            "label": "MFA-bombing gestopt en account gehardend"
          },
          {
            "id": "c2",
            "label": "CEO-fraude gemarkeerd en veilig afgehandeld"
          }
        ],
        "config": {
          "initialMode": "mfa",
          "checks": {
            "c1": {
              "type": "pushFatigueBlocked",
              "requireReport": true
            },
            "c2": {
              "type": "phishingFlagsFound",
              "anySafeAction": true
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w5-m2",
        "title": "Praktijkproef 2: AVG-datalek dichten en melden bij de FG",
        "engine": "security-ai",
        "briefing": "Anonimiseer alle persoonsgegevens op \"AVG & Redactie\" en meld het datalek direct volgens protocol bij de Functionaris Gegevensbescherming.",
        "hint": "Klik alle PII-fragmenten dicht en klik op \"Datalek-procedure melden bij FG\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle PII geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "Datalek gemeld bij de FG"
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "datalekGemeld"
            }
          }
        }
      },
      {
        "id": "n4-veilig-ai-w5-m3",
        "title": "Praktijkproef 3: Copilot-audit, hallucinaties, licentie & duurzaam beleid",
        "engine": "security-ai",
        "briefing": "Voer op \"Copilot AI & Licenties\" een 4-delige AVG-veilige prompt uit, vang alle hallucinaties, zet het AI-label aan, kies CC-BY en activeer duurzaam AI-beleid.",
        "hint": "Doorloop alle controles op tabblad Copilot AI & Licenties.",
        "checklist": [
          {
            "id": "c1",
            "label": "4-delige AVG-veilige Copilot-prompt uitgevoerd"
          },
          {
            "id": "c2",
            "label": "Hallucinaties gevangen en AI-label toegevoegd"
          },
          {
            "id": "c3",
            "label": "Licentie CC-BY en duurzaam AI-beleid vastgelegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c2": {
              "type": "copilotHallucinationsFlagged"
            },
            "c3": {
              "type": "sustainabilityAction"
            }
          }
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
