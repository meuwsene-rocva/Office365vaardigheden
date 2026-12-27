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
      "Stopt een MFA-bombing-aanval volgens incidentprotocol door de push-melding te weigeren, ICT te alarmeren en het account met sterke wachtwoordzin en 2FA te hardenen.",
      "Ontmaskert gerichte Whaling- en CEO-fraude door forensische aanvalssignalen te markeren en de afzender via een apart officieel telefoonnummer te verifiëren.",
      "Stelt met een veilige, transparant gelabelde 4-delige Copilot-prompt een concrete teamwaarschuwing over MFA-bombing op voor collega’s."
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
      },
      {
        "titel": "MFA-bombing direct stoppen",
        "tekst": "Keur herhaalde ongevraagde push-meldingen nooit goed uit vermoeidheid: weiger elke melding, meld direct bij ICT, stel een sterke wachtwoordzin (≥80) in en houd 2FA actief."
      },
      {
        "titel": "Whaling / CEO-fraude verifiëren",
        "tekst": "Laat je nooit opjagen door geheimhouding of een belverbod; verifieer grote betaalopdrachten altijd via een apart, officieel bekend telefoonnummer."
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
            "label": "Nieuwe sterke wachtwoordzin (≥80) ingesteld"
          },
          {
            "id": "c3",
            "label": "Tweefactorauthenticatie (2FA) actief ingeschakeld"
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
            },
            "c3": {
              "type": "mfaEnabled"
            }
          },
          "mfa": {
            "authenticatorEnabled": false,
            "pushPromptVisible": true
          },
          "completionSummary": "Goed uitgevoerd (MFA-bombing aanval stoppen en account hardenen): daarmee stop je aanvallers die via herhaalde MFA-meldingen ongezien toegang proberen te krijgen."
        }
      },
      {
        "id": "n4-veilig-ai-w1-m2",
        "title": "Opdracht 2: Gerichte Whaling / CEO-fraude forensisch ontmaskeren",
        "engine": "security-ai",
        "briefing": "In de vervolgstap van het praktijkdossier op de afdeling binnen je leerbedrijf brengt “gerichte Whaling / CEO-fraude forensisch ontmaskeren” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Analyseer op \"Phishing & Fraude\" het urgente betaalverzoek, markeer alle echte aanvalssignalen en kies voor verificatie via een apart bekend telefoonnummer (\"Terugbellen via bekend officieel nummer\").",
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
          },
          "phishing": {
            "channel": "E-mail (Outlook — Directie-escalatie)",
            "sender": "ceo-directie@amsteladvies-bestuur.invalid",
            "message": "Vertrouwelijk — ik zit in een overnamebespreking en kan niet bellen. Boek binnen 20 minuten € 18.750 over naar IBAN NL71FAKE0044991122 voor de notaris en bevestig de betaling via directie-overboeking.invalid/bevestig.",
            "flags": [
              {
                "id": "fl1",
                "label": "Gespoofd afzenderdomein (amsteladvies-bestuur.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Geheimhouding + extreme tijdsdruk (\"binnen 20 minuten, niet bellen\")",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Verdacht verzoek om spoedoverboeking en externe link",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Vermelding van een lopende bespreking",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Gerichte Whaling / CEO-fraude forensisch ontmaskeren): daarmee prik je door tijdsdruk en vervalste domeinen heen en bescherm je het bedrijfsnetwerk."
        }
      },
      {
        "id": "n4-veilig-ai-w1-m3",
        "title": "Opdracht 3: Beveiligingsadvies opstellen met veilige Copilot-ondersteuning",
        "engine": "security-ai",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf brengt “beveiligingsadvies opstellen met veilige Copilot-ondersteuning” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Gebruik op \"Copilot AI & Licenties\" een 4-delige prompt om een korte teamwaarschuwing over MFA-bombing op te stellen, voeg het AI-label toe en verifieer op fouten.",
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Bij MFA-bombing (push-moeheid) weiger je elke ongevraagde melding, meld je bij ICT en wijzig je direct je wachtwoord.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: ongevraagde push-meldingen betekenen dat je wachtwoord vermoedelijk al gelekt is — weigeren, melden en wachtwoord roteren stopt de aanval."
              },
              {
                "id": "ao2",
                "text": "Als je vijf MFA-meldingen achter elkaar krijgt, stopt het systeem de aanval automatisch nadat je één keer op Goedkeuren tikt.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: één keer op Goedkeuren tikken geeft de aanvaller direct volledige toegang tot je M365-account."
              },
              {
                "id": "ao3",
                "text": "Nummerovereenkomst (number matching) in Microsoft Authenticator verkleint het risico op per ongeluk goedkeuren bij MFA-bombing.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: doordat je een tweecijferige code van je eigen inlogscherm moet overtypen, kun je geen blinde push-aanvraag meer goedkeuren."
              },
              {
                "id": "ao4",
                "text": "Met een geldig SPF-record op het eigen bedrijfsdomein is een organisatie technisch volledig beschermd tegen CEO-fraude vanaf lookalike-domeinen.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: SPF beschermt alleen je eigen domein; aanvallers kunnen nog steeds een nieuw lookalike-domein registreren met eigen SPF-records — terugbellen blijft cruciaal."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Beveiligingsadvies opstellen met veilige Copilot-ondersteuning): daarmee levert Copilot direct een bruikbaar, zakelijk concept op zonder vage antwoorden."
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
      "Past dataminimalisatie toe bij AI-verwerking via een geanonimiseerde 4-delige Copilot-prompt en onderschept onjuiste AVG-beweringen."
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
      },
      {
        "titel": "72-uurs datalekprotocol (AVG)",
        "tekst": "Bij een verkeerd gedeelde export met persoonsgegevens geldt directe actie: lek dichten, bewijs anonimiseren en binnen 72 uur formeel melden bij de FG."
      },
      {
        "titel": "Dataminimalisatie bij AI",
        "tekst": "Verwijder voor elke AI-analyse alle herleidbare persoonsgegevens (BSN, naam, IBAN, adres) zodat alleen geaggregeerde of geanonimiseerde patronen overblijven."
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
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Gecombineerde M365-export Kwartaalaudit — Amstel Advies:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Opdrachtgever P. Vermeulen — BSN 692817364",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "dossiernummer ADV-2026-114 voor procesoptimalisatie;",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "privé-contact: p.vermeulen@prive-mail.example (06-91028374)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "woonadres: Hoofdstraat 48, 1012 AB Amsterdam",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Status: Gereed voor interne managementbespreking.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Gecombineerde M365-export volledig AVG-anonimiseren): zo voorkom je een AVG-datalek doordat geen enkel direct persoonsgegeven onbedoeld wordt gedeeld."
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
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Incidentlog SharePoint-link (72-uursprotocol AVG):",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Deelnemer A. Benali (geboren 05-09-1999)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "stond 3 uur lang in openbare deellink met",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "BSN 748291056 en IBAN NL63RABO0123987654",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "e-mail: a.benali@privepost.example",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Maatregel: Openbare link ingetrokken; escalatie naar FG vereist.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Formele datalekmelding uitvoeren binnen 72-uursprotocol): zo voorkom je een AVG-datalek doordat geen enkel direct persoonsgegeven onbedoeld wordt gedeeld."
        }
      },
      {
        "id": "n4-veilig-ai-w2-m3",
        "title": "Opdracht 3: Dataminimalisatie toetsen bij AI-verwerking",
        "engine": "security-ai",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf brengt “dataminimalisatie toetsen bij AI-verwerking” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Schakel naar \"Copilot AI & Licenties\", bouw een volledig geanonimiseerde 4-delige prompt (AVG-check verplicht!) voor een risico-overzicht en markeer de foute AVG-bewering in de AI-output.",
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Dataminimalisatie houdt in dat je niet meer persoonsgegevens verwerkt dan strikt noodzakelijk voor het doel.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: dataminimalisatie is een kernbeginsel van artikel 5 AVG en geldt ook bij elke AI-verwerking."
              },
              {
                "id": "ao2",
                "text": "Voor interne testdoeleinden biedt de AVG een automatische vrijstelling om echte klantgegevens met BSN in publieke AI-chatbots te testen.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: de AVG kent geen testvrijstelling voor echte klantdata; gebruik bij testen altijd fictieve of volledig geanonimiseerde voorbeelddata."
              },
              {
                "id": "ao3",
                "text": "Een geanonimiseerde risicoanalyse bevat categorieën en aantallen in plaats van herleidbare namen.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: geaggregeerde aantallen per categorie bieden managementinzicht zonder privacyrisico voor individuen."
              },
              {
                "id": "ao4",
                "text": "De 72-uursmeldtermijn van de AVG bij een datalek begint pas te lopen nadat het volledige interne forensische rapport na enkele weken is afgerond.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: de 72-uurstermijn start direct zodra de organisatie kennisneemt van een mogelijk datalek; de FG kan eerst een voorlopige melding doen en die later aanvullen."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Dataminimalisatie toetsen bij AI-verwerking): daarmee levert Copilot direct een bruikbaar, zakelijk concept op zonder vage antwoorden."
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
      "Ontwerpt een geavanceerde 4-delige Copilot-prompt (Doel, Context, Bron, Verwachting) voor een managementrapportage met strikte AVG-dataminimalisatie.",
      "Borgt het AI-kwaliteitskader door een AVG-veilige prompt uit te voeren, hallucinaties direct te onderscheppen en het resultaat transparant te labelen.",
      "Past een spaarzaam en duurzaam AI-promptbeleid toe door gerichte prompts te schrijven en het duurzame AI- & databeleid (MBO Raad 4.4 C) te activeren."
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
      },
      {
        "titel": "Iteratieve 4-delige promptengineering",
        "tekst": "Specificeer Doel, Context, Bron en Verwachting met strikte AVG-check en scherp het resultaat doelgericht aan in plaats van vage vragen te herhalen."
      },
      {
        "titel": "Kwaliteitskader & duurzaamheid",
        "tekst": "Combineer elke AI-uitvoer met menselijke factcheck, transparant AI-label en spaarzaam promptbeleid om onnodige rekenkracht te vermijden."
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
        "briefing": "Binnen jouw afdeling op het leerbedrijf brengt “geavanceerde 4-delige prompt voor managementrapportage ontwerpen” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Ontwerp op \"Copilot AI & Licenties\" een complete 4-delige prompt (Doel + Context + Bron + Verwachting) met strikte dataminimalisatie (AVG-check) en voer deze uit.",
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Een gestructureerde managementprompt specificeert doelgroep, lengte, toon en bronmateriaal zonder persoonsgegevens.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: het 4-delige promptmodel (Doel, Context, Bron, Verwachting) met dataminimalisatie levert gerichte en veilige concepten op."
              },
              {
                "id": "ao2",
                "text": "Wanneer je een financieel jaaroverzicht in Copilot Werk laat samenvatten, garandeert Microsoft dat de genoemde kengetallen accountant-gecertificeerd zijn.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: Copilot is een generatieve assistent en kan bedragen of percentages verkeerd samenvoegen; financiële cijfers moeten altijd tegen het brondocument worden geverifieerd."
              },
              {
                "id": "ao3",
                "text": "Iteratief aanscherpen van een prompt (bijv. met een vervolgvraag over toon of aannames) verbetert de bruikbaarheid van een samenvatting merkbaar.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: stapsgewijze verfijning en een kritische controle-prompt verhogen de kwaliteit van managementstukken zonder overbodig herwerk."
              },
              {
                "id": "ao4",
                "text": "Volgens de standaardinstelling van Microsoft 365 Copilot Web worden geüploade klant-CSV’s uitsluitend binnen de besloten ROCvA-tenant verwerkt.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: Copilot Web is bedoeld voor openbare webinformatie zonder interne SharePoint-grounding; interne klantbestanden horen daar niet thuis en persoonsgegevens moeten altijd eerst geanonimiseerd worden."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Geavanceerde 4-delige prompt voor managementrapportage ontwerpen): zo lekken er geen klantnamen, BSN’s of vertrouwelijke gegevens naar een AI-prompt."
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
            "id": "c3",
            "label": "Volledige AVG-veilige Copilot-prompt uitgevoerd"
          },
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
            "c3": {
              "type": "copilotPromptBuilt",
              "requireContext": true,
              "requireSource": true,
              "requireExpectation": true,
              "requirePiiScrub": true
            },
            "c1": {
              "type": "copilotHallucinationsFlagged"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Transparante AI-labeling vergroot het vertrouwen van opdrachtgevers en interne reviewers.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: openheid over AI-ondersteuning maakt het reviewproces toetsbaar en voorkomt reputatieschade."
              },
              {
                "id": "ao2",
                "text": "Volgens de Europese AI-verordening ligt de aansprakelijkheid voor feitelijke fouten in een zakelijk adviesrapport volledig bij de AI-leverancier en niet bij het adviesbureau.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: de organisatie die een adviesrapport onder eigen naam uitbrengt blijft eindverantwoordelijk voor de inhoud en moet menselijke controle borgen."
              },
              {
                "id": "ao3",
                "text": "Een kwaliteitskader combineert broncontrole, AVG-check en menselijke eindredactie.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: vaste afdelingsafspraken over broncheck, privacy en eindredactie borgen betrouwbare beroepsproducten."
              },
              {
                "id": "ao4",
                "text": "Wanneer Copilot een bronverwijzing naar een intern SharePoint-document toont, controleert het systeem automatisch of alle bedragen en data actueel zijn.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: Copilot kan ook verouderde versies of verkeerd geïnterpreteerde tabellen uit SharePoint citeren; menselijke eindredactie blijft noodzakelijk."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Kwaliteitskader en transparante AI-labeling borgen): daarmee levert Copilot direct een bruikbaar, zakelijk concept op zonder vage antwoorden."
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Gerichte prompts en hergebruik van sjablonen beperken onnodige AI-aanroepen en energieverbruik.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: een goede promptbibliotheek voorkomt proef-en-fout-aanroepen en verlaagt het totale rekenverbruik."
              },
              {
                "id": "ao2",
                "text": "Omdat cloudservers toch altijd aanstaan, maakt het voor het energieverbruik niet uit of een team vijf vage herhaalprompts stuurt of één gerichte 4-delige prompt.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: elke generatieve AI-aanvraag belast GPU-clusters extra en verhoogt het actuele stroom- en koelwaterverbruik van datacenters."
              },
              {
                "id": "ao3",
                "text": "Duurzaam databeleid combineert spaarzaam AI-gebruik met opschonen van dubbele bestanden.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: minder overbodige opslag en gerichter AI-gebruik beperken samen de digitale voetafdruk (MBO Raad 4.4 C)."
              },
              {
                "id": "ao4",
                "text": "Het jarenlang bewaren van dubbele videoconferentie-opnamen en oude versies in de cloud heeft geen enkele ecologische voetafdruk.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: cloudopslag draait op fysieke servers die continu elektriciteit, koeling en vervangingshardware vereisen."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Duurzaam en spaarzaam promptbeleid toepassen): daarmee levert Copilot direct een bruikbaar, zakelijk concept op zonder vage antwoorden."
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
      "Legt een duurzaam AI- en databeleid (MBO Raad 4.4 C) vast en kiest de open CC-BY-licentie voor verantwoorde kennisdeling."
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
      },
      {
        "titel": "Hallucinatie-audit & broncheck",
        "tekst": "Controleer elke juridische, financiële of beleidsmatige AI-bewering tegen de officiële bron en markeer verzonnen feiten vóór verspreiding."
      },
      {
        "titel": "Auteursrecht & open licenties",
        "tekst": "Vraag voor betaalde marktrapporten altijd vooraf toestemming, gebruik CC-BY voor eigen open kennisdeling en borg duurzaam digitaal beleid."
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
                "text": "DigComp 3.0 en het MBO Raad Servicedocument 3.1 benadrukken het kritisch evalueren van bronnen en AI-output.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: informatievaardigheden (competentie 1.2) vragen op niveau C om systematische verificatie van bronnen, data en AI-claims."
              },
              {
                "id": "ao2",
                "text": "Volgens NEN-norm 9412 voor zakelijke Excel-macro’s is elke organisatie met meer dan 25 medewerkers verplicht kwartaalrapportages door AI te laten controleren.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist (verzonnen norm): NEN-norm 9412 voor Excel-macro’s bestaat niet — AI verzint regelmatig geloofwaardig klinkende norm- of rapportnummers die je altijd bij de primaire bron moet verifiëren."
              },
              {
                "id": "ao3",
                "text": "Auteursrechtelijk beschermde foto’s en betaalde marktrapporten mogen niet zonder toestemming commercieel worden hergebruikt.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: op professioneel beeld- en rapportmateriaal rust auteursrecht; zonder licentie of schriftelijke toestemming riskeer je een schadeclaim."
              },
              {
                "id": "ao4",
                "text": "Volgens de Europese AI-verordening (EU AI Act) vervalt de verplichte naamsvermelding van Creative Commons CC-BY zodra een tekst met AI is samengevat.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: de EU AI Act heft auteursrecht- of CC-BY-licentievoorwaarden niet op; bron- en naamsvermelding én transparante AI-labeling blijven vereist."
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
          },
          "completionSummary": "Goed uitgevoerd (Systematische hallucinatie-audit op AI-onderzoeksrapport): zo voorkom je dat verzonnen AI-feiten ongemerkt in een officieel verslag of klantbericht belanden."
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Voor betaalde marktonderzoeken geldt auteursrecht; externe publicatie vereist vooraf schriftelijke toestemming.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: zonder schriftelijke toestemming of een expliciete publicatielicentie mag een betaalde marktanalyse niet extern worden gedeeld."
              },
              {
                "id": "ao2",
                "text": "Een betaald marktonderzoek met een individuele gebruikerslicentie mag zonder extra toestemming volledig op het openbare bedrijfsportaal worden gepubliceerd.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: een individuele leeslicentie geeft geen recht op herpublicatie; dat geldt voor Word, PowerPoint én bedrijfsportalen."
              },
              {
                "id": "ao3",
                "text": "Het vastleggen van licentie- en AI-herkomst voorkomt juridische claims bij klantpresentaties.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: aantoonbare licentie- en bronregistratie voorkomt schadeclaims en maakt audits eenvoudig."
              },
              {
                "id": "ao4",
                "text": "Op zakelijke grafieken en teksten die online zonder copyright-symbool (©) staan, rust in Nederland geen auteursrecht meer.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: in Nederland ontstaat auteursrecht automatisch bij creatie (tot 70 jaar na overlijden van de maker), ook zonder ©-teken."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Juridisch auteursrecht- en licentieadvies vaststellen): zo voorkom je auteursrechtschending en boetes bij het hergebruiken van online teksten of beelden."
        }
      },
      {
        "id": "n4-veilig-ai-w4-m3",
        "title": "Opdracht 3: Advies duurzaam digitaal en AI-beleid vastleggen",
        "engine": "security-ai",
        "briefing": "Voor de definitieve afronding op de afdeling binnen je leerbedrijf brengt “advies duurzaam digitaal en AI-beleid vastleggen” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Activeer het duurzame AI- en databeleid (MBO Raad 4.4 C) en leg de juiste open bronlicentie (CC-BY) vast voor eigen kennisdeling.",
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Met CC-BY kun je eigen kennisdocumenten open delen terwijl naamsvermelding van je organisatie geborgd blijft.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: CC-BY maakt hergebruik mogelijk op voorwaarde dat de oorspronkelijke maker, titel en licentie worden vermeld."
              },
              {
                "id": "ao2",
                "text": "Een generatieve AI-prompt verbruikt precies evenveel elektriciteit en koelwater als een standaard zoekopdracht in SharePoint of Excel.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: grote taalmodellen vereisen aanzienlijk meer GPU-rekenkracht per aanvraag dan een reguliere zoekopdracht of spreadsheetformule — zet AI daarom bewust en gericht in (MBO Raad 4.4 C)."
              },
              {
                "id": "ao3",
                "text": "Bewust kiezen wanneer AI waarde toevoegt en wanneer een standaard sjabloon of zoekopdracht volstaat bespaart rekenkracht.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: spaarzaam AI-beleid voorkomt onnodige herhaalaanroepen en verlaagt het energie- en waterverbruik van datacenters."
              },
              {
                "id": "ao4",
                "text": "Creative Commons CC-BY-licenties zijn in Nederland alleen geldig voor Amerikaanse websites en niet juridisch bindend voor Nederlandse M365-documenten.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: Creative Commons-licenties (zoals CC-BY 4.0) zijn internationaal én in Nederland volledig rechtsgeldig onder de Auteurswet."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Advies duurzaam digitaal en AI-beleid vastleggen): daarmee beperk je onnodige data- en energiebelasting door bewust met cloudopslag en AI om te gaan."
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
      "Voert een integrale security-verdediging uit door een MFA-bombing-aanval te stoppen, het account met sterk wachtwoord en 2FA te hardenen en CEO-fraude te ontmaskeren.",
      "Dicht een AVG-datalek zelfstandig door alle verborgen persoonsgegevens volledig te anonimiseren en het incident direct bij de FG te melden.",
      "Rondt een volledige Copilot AI-governance-audit af met een 4-delige AVG-veilige prompt, foutloze hallucinatie-detectie, AI-labeling, CC-BY-licentie en duurzaam beleid (≥80% Praktijkproef-norm)."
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
        "beschrijving": "De docent herhaalt de vijf auditonderdelen van de Praktijkproef en bevestigt dat het behalen van ≥ 80% het A4 PDF-oefencertificaat voor Canvas LMS vrijspeelt."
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
      },
      {
        "titel": "MFA-bombing, Whaling & AVG-protocol",
        "tekst": "Weiger en meld MFA-aanvallen bij ICT, ontmasker CEO-fraude op Phishing & Fraude en anonimiseer + meld datalekken direct bij de FG."
      },
      {
        "titel": "Volledige AI-governance check",
        "tekst": "Voer een 4-delige AVG-veilige prompt uit, vang alle hallucinaties, activeer het AI-label, kies CC-BY en schakel duurzaam AI-beleid in."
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
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf brengt “praktijkproef 1: MFA-bombing & Whaling-aanval stoppen” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Stop op \"Wachtwoord & MFA\" de MFA-aanval (weigeren + ICT melden + sterk wachtwoord ≥80 + 2FA) en ontmasker op \"Phishing & Fraude\" het CEO-verzoek.",
        "hint": "Rond zowel tabblad Wachtwoord & MFA als tabblad Phishing & Fraude volledig af.",
        "checklist": [
          {
            "id": "c1",
            "label": "MFA-bombing geweigerd en gemeld bij ICT"
          },
          {
            "id": "c3",
            "label": "Sterke wachtwoordzin (score ≥80) ingesteld"
          },
          {
            "id": "c4",
            "label": "Tweefactorauthenticatie (2FA) geactiveerd"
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
            "c3": {
              "type": "strongPassphrase",
              "minScore": 80
            },
            "c4": {
              "type": "mfaEnabled"
            },
            "c2": {
              "type": "phishingFlagsFound",
              "anySafeAction": true
            }
          },
          "mfa": {
            "authenticatorEnabled": false,
            "pushPromptVisible": true
          },
          "phishing": {
            "channel": "E-mail (Outlook — Security Audit N4)",
            "sender": "cfo-spoed@westpoort-holding-pay.invalid",
            "message": "Strikt vertrouwelijk: keur binnen 15 minuten de overboeking van € 24.900 naar IBAN NL55FAKE0088123456 goed via treasury-akkoord.invalid/sign. Bel mij niet terug vanwege directieoverleg.",
            "flags": [
              {
                "id": "fl1",
                "label": "Vreemd extern afzenderdomein (westpoort-holding-pay.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Extreme tijdsdruk en belverbod (\"binnen 15 minuten, bel niet\")",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Verdachte betaallink en onbekend IBAN (treasury-akkoord.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Gebruik van de term directieoverleg",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "completionSummary": "Sterke cyberweerbaarheid! MFA-bombing direct melden en whaling ontmaskeren stopt geavanceerde aanvallen op directieniveau."
        }
      },
      {
        "id": "n4-veilig-ai-w5-m2",
        "title": "Praktijkproef 2: AVG-datalek dichten en melden bij de FG",
        "engine": "security-ai",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf brengt “praktijkproef 2: AVG-datalek dichten en melden bij de FG” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Anonimiseer alle persoonsgegevens op \"AVG & Redactie\" en meld het datalek direct volgens protocol bij de Functionaris Gegevensbescherming.",
        "hint": "Klik alle PII-fragmenten dicht en klik op \"Datalek-procedure melden bij Functionaris Gegevensbescherming (FG)\".",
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
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Auditrapport Datalek Servicedesk — Dossier #FG-2026-07:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Betrokkene D. Ozturk — BSN 839201475",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "stond vermeld in verkeerd gedeelde SharePoint-export;",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "IBAN NL29ABNA0481920374 en 06-38492011",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "privé-e-mail: d.ozturk@thuispost.example",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Actie: Direct anonimiseren en melden bij FG binnen 72 uur.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "completionSummary": "AVG-protocol vlekkeloos uitgevoerd! Snelle anonimisering en formele FG-melding binnen 72 uur beperken juridische en reputatieschade."
        }
      },
      {
        "id": "n4-veilig-ai-w5-m3",
        "title": "Praktijkproef 3: Copilot-audit, hallucinaties, licentie & duurzaam beleid",
        "engine": "security-ai",
        "briefing": "Voor de eindoplevering op de afdeling binnen je leerbedrijf brengt “praktijkproef 3: Copilot-audit, hallucinaties, licentie & duurzaam beleid” directe aandachtspunten mee voor privacy, betrouwbaarheid en veilig digitaal werken. Voer op \"Copilot AI & Licenties\" een 4-delige AVG-veilige prompt uit, vang alle hallucinaties, zet het AI-label aan, kies CC-BY en activeer duurzaam AI-beleid.",
        "hint": "Doorloop alle controles op tabblad Copilot AI & Licenties.",
        "checklist": [
          {
            "id": "c1",
            "label": "4-delige AVG-veilige Copilot-prompt uitgevoerd"
          },
          {
            "id": "c2",
            "label": "Alle hallucinaties in de AI-output gevangen"
          },
          {
            "id": "c4",
            "label": "Transparant AI-label toegevoegd"
          },
          {
            "id": "c5",
            "label": "Bronlicentie CC-BY geselecteerd"
          },
          {
            "id": "c3",
            "label": "Duurzaam AI- & databeleid vastgelegd"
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
            "c4": {
              "type": "copilotLabeled"
            },
            "c5": {
              "type": "licenseSelected",
              "expected": "cc-by"
            },
            "c3": {
              "type": "sustainabilityAction"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Organisatiebrede AI-governance combineert dataminimalisatie, menselijke factcheck, AI-labeling en licentiebeheer.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: volwassen AI-governance op niveau 4 borgt privacy, betrouwbaarheid, transparantie en auteursrecht in samenhang."
              },
              {
                "id": "ao2",
                "text": "Als een openbare SharePoint-link met klant-BSN’s binnen 7 dagen alsnog wordt ingetrokken, hoeft het incident volgens de AVG niet meer bij de FG te worden gemeld.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: een openbare link met BSN’s is direct een ernstig datalek dat zonder uitstel (binnen 72 uur) bij de FG wordt gemeld, óók nadat de link is ingetrokken."
              },
              {
                "id": "ao3",
                "text": "Met een gerichte 4-delige prompt en duurzaam AI-beleid voorkom je onnodige rekenkracht en herwerk.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: goed voorbereide prompts verlagen zowel hersteltijd als energie- en waterverbruik van AI-datacenters."
              },
              {
                "id": "ao4",
                "text": "Microsoft 365 Copilot heeft een ingebouwde garantie dat juridisch auteursrecht bij gegenereerde teksten nooit wordt geschonden.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: AI-tools geven geen automatische vrijwaring voor fouten of auteursrechtinbreuk in jouw gepubliceerde eindproduct; je blijft altijd zelf verantwoordelijk voor bron- en licentiecontrole."
              }
            ]
          },
          "completionSummary": "Volwassen AI-governance! Veilige prompts, hallucinatie-audit, AI-labeling, CC-BY en duurzaam beleid vormen de standaard op niveau 4."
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
