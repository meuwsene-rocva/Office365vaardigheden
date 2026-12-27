(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-veilig-ai-w1",
    "level": 2,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 1,
    "isExam": false,
    "title": "Sterke wachtwoordzinnen en tweestapsverificatie (2FA) instellen",
    "subtitle": "Je ROCvA- en stage-account beveiligen met een wachtwoordzin en de Authenticator-app activeren",
    "durationMinutes": 90,
    "mosRefs": [
      "Zelfverzekerd Digitaal",
      "MBO Raad 4.1"
    ],
    "digCompRefs": [
      "4.1 (Niveau A)",
      "2.6 (Niveau A)"
    ],
    "leerdoelen": [
      "Stelt een lange, unieke wachtwoordzin (score ≥80) samen zonder persoonsgegevens en activeert tweestapsverificatie (2FA) via een authenticator-app.",
      "Herkent een ongevraagde nachtelijke MFA-inlogmelding, weigert deze direct en meldt de aanvalspoging bij ICT-beveiliging.",
      "Herstelt de accountbeveiliging volledig na een incident door wachtwoordzin, 2FA en het weigeren van verdachte push-verzoeken te combineren."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken hoe snel zwakke wachtwoorden zoals “Welkom2026!” of een geboortedatum worden gekraakt en wat de schade is als iemand op jouw naam inlogt op stage."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt het principe van een wachtwoordzin (vier losse woorden + teken) uit en laat zien hoe tweestapsverificatie met Microsoft Authenticator werkt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten configureren in de Security/AI-simulator een sterke unieke wachtwoordzin, schakelen 2FA in en verhelpen zwakke werkplekinstellingen zoals automatisch ingelogd blijven."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je met een wachtwoordmanager unieke wachtwoorden onthoudt en waarom je nooit je school- of stagewachtwoord met een collega deelt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren hun beveiligingsscore in de simulator en bewaren Week 1 in het voortgangspaspoort."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Wachtwoordzin (Passphrase)",
        "tekst": "Gebruik minimaal 12 tekens met een combinatie van woorden, hoofdletters, cijfers en een teken (bijv. Fiets-Westpoort-2026!)."
      },
      {
        "titel": "Onverwachte 2FA / MFA weigeren",
        "tekst": "Zet de Authenticator-app aan, klik bij een ongevraagde melding op \"Nee, ik ben het niet\" en meld de poging direct bij ICT."
      },
      {
        "titel": "Werkplek vergrendelen (Win + L)",
        "tekst": "Loop je even weg van je balie of laptop? Vergrendel direct je scherm met Win + L en deel nooit je wachtwoord met collega’s."
      }
    ],
    "docenttips": "Laat de Windows-sneltoets Win + L (vergrendelen) direct een keer oefenen; dit is op iedere MBO-werkplek de snelste veiligheidsgewoonte.",
    "bpvReflectie": [
      "Waarom is een lange wachtwoordzin veel veiliger én makkelijker te onthouden dan \"Welkom123\"?",
      "Wat doe je direct als je ’s avonds onverwacht een MFA-inlogmelding op je telefoon krijgt?"
    ],
    "missions": [
      {
        "id": "n2-veilig-ai-w1-m1",
        "title": "Opdracht 1: Sterke wachtwoordzin maken en 2FA inschakelen",
        "engine": "security-ai",
        "briefing": "Stel een sterke wachtwoordzin in (score ≥80: ≥12 tekens, hoofdletter, kleine letter, cijfer en symbool) en activeer \"2FA Authenticator inschakelen\".",
        "hint": "Typ bijv. \"Koffie-Westpoort-2026!\", klik \"Wachtwoord opslaan\" en klik op \"2FA Authenticator inschakelen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Sterke wachtwoordzin (score ≥80) opgeslagen"
          },
          {
            "id": "c2",
            "label": "Tweestapsverificatie (2FA Authenticator) actief"
          }
        ],
        "config": {
          "initialMode": "mfa",
          "mfa": {
            "pushPromptVisible": false
          },
          "checks": {
            "c1": {
              "type": "strongPassphrase",
              "minScore": 80
            },
            "c2": {
              "type": "mfaEnabled"
            }
          },
          "completionSummary": "Goed uitgevoerd (Sterke wachtwoordzin maken en 2FA inschakelen): daarmee bescherm je je school- en stageaccount tegen wachtwoordkraken en hergebruik van gelekte wachtwoorden."
        }
      },
      {
        "id": "n2-veilig-ai-w1-m2",
        "title": "Opdracht 2: Onverwachte MFA-melding om 23:14 veilig weigeren",
        "engine": "security-ai",
        "briefing": "Je krijgt midden in de nacht een inlogverzoek terwijl je slaapt. Klik NIET op Goedkeuren, maar weiger de aanvraag en meld dit bij ICT!",
        "hint": "Klik op \"Nee, ik ben het niet\" en daarna op \"Melden bij ICT & wachtwoord wijzigen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Onverwachte MFA-pushmelding direct geweigerd"
          },
          {
            "id": "c2",
            "label": "Verdachte inlogpoging gemeld bij ICT-beveiliging"
          }
        ],
        "config": {
          "initialMode": "mfa",
          "mfa": {
            "pushPromptVisible": true
          },
          "checks": {
            "c1": {
              "type": "pushFatigueBlocked"
            },
            "c2": {
              "type": "pushFatigueBlocked",
              "requireReport": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Onverwachte MFA-melding om 23:14 veilig weigeren): daarmee stop je aanvallers die via herhaalde MFA-meldingen ongezien toegang proberen te krijgen."
        }
      },
      {
        "id": "n2-veilig-ai-w1-m3",
        "title": "Opdracht 3: Account volledig beveiligen (wachtwoord + 2FA + melding)",
        "engine": "security-ai",
        "briefing": "Herstel je beveiliging compleet: stel een nieuwe sterke wachtwoordzin in, zet 2FA aan en weiger de verdachte push-aanvraag.",
        "hint": "Doorloop beide blokken op het tabblad Wachtwoord & MFA.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sterke wachtwoordzin (≥80) ingesteld"
          },
          {
            "id": "c2",
            "label": "Verdachte inlogpoging geweigerd"
          },
          {
            "id": "c3",
            "label": "Tweefactorauthenticatie (2FA) ingeschakeld"
          }
        ],
        "config": {
          "initialMode": "mfa",
          "checks": {
            "c1": {
              "type": "strongPassphrase",
              "minScore": 80
            },
            "c2": {
              "type": "pushFatigueBlocked"
            },
            "c3": {
              "type": "mfaEnabled"
            }
          },
          "mfa": {
            "authenticatorEnabled": false,
            "pushPromptVisible": true
          },
          "completionSummary": "Goed uitgevoerd (Account volledig beveiligen (wachtwoord + 2FA + melding)): daarmee bescherm je je school- en stageaccount tegen wachtwoordkraken en hergebruik van gelekte wachtwoorden."
        }
      }
    ]
  },
  {
    "id": "n2-veilig-ai-w2",
    "level": 2,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 2,
    "isExam": false,
    "title": "Phishing, smishing en valse QR-codes herkennen op de werkvloer",
    "subtitle": "Verdachte e-mails, sms-berichten en betaallinks ontmaskeren door afzender, URL en urgentiedruk te controleren",
    "durationMinutes": 90,
    "mosRefs": [
      "Zelfverzekerd Digitaal",
      "MS Digital Literacy 4"
    ],
    "digCompRefs": [
      "4.1 (Niveau A)",
      "1.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Signaleert typische rode vlaggen in een zakelijke phishing-mail (afzenderdomein, tijdsdruk, verdachte link) en meldt deze bij ICT.",
      "Ontmaskert smishing (nep-SMS over pakketkosten) door het onbekende nummer en de valse betaallink te herkennen en veilig af te handelen.",
      "Herkent quishing (overgeplakte valse QR-code bij de balie) aan de verdachte inlog-URL en escaleert direct naar ICT-beveiliging."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Studenten zien drie actuele voorbeelden: een nep-pakket-sms, een overgeplakte parkeer-QR-code en een dringend mailtje van de “ICT-helpdesk”."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent licht vier rode vlaggen toe (tijdsdruk, afwijkend domein, onverwacht verzoek om gegevens, vage aanhef) en toont hoe je links veilig inspecteert."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de phishing-inspectietool van de simulator markeren studenten verdachte elementen in berichten en sms’jes en kiezen zij de veilige vervolgactie."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken waarom criminelen vaak op vrijdagmiddag of tijdens drukte toeslaan en hoe een 10-secondencheck schade voorkomt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten bekijken hun detectiescore en eventuele gemiste rode vlaggen en ronden Week 2 af."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Phishing, Smishing & QR-fraude",
        "tekst": "Let op vreemde domeinen, extreme tijdsdruk (\"binnen 30 min\") en rare links. Bel bij twijfel altijd via een eigen bekend nummer."
      },
      {
        "titel": "3-seconden phishingcheck",
        "tekst": "Controleer altijd: (1) klopt het echte afzenderdomein, (2) wordt er extreme haast gezet en (3) wijst de link naar een onbekend adres?"
      },
      {
        "titel": "Twijfel? Verifieer via ander kanaal",
        "tekst": "Klik nooit op een verdachte link of QR-code; meld het bericht bij ICT-beveiliging of bel de afzender via een officieel bekend telefoonnummer."
      }
    ],
    "docenttips": "Maak het verschil tussen een echte domeinnaam (`mijn.rocva.nl`) en een lookalike (`rocva-login.veilig-check.com`) visueel duidelijk met kleurmarkering.",
    "bpvReflectie": [
      "Welke vorm van digitale oplichting (phishingmail, nep-SMS of valse QR-code) kom je zelf het vaakst tegen?",
      "Waarom is het gevaarlijk om het telefoonnummer uit een verdachte SMS zelf terug te bellen?"
    ],
    "missions": [
      {
        "id": "n2-veilig-ai-w2-m1",
        "title": "Opdracht 1: Rode vlaggen herkennen in een nepmail op de werkvloer",
        "engine": "security-ai",
        "briefing": "Inspecteer het verdachte bericht op tabblad \"Phishing & Fraude\": markeer alle echte rode vlaggen (niet de veilige regel!) en meld bij ICT-beveiliging.",
        "hint": "Klik de 3 echte phishingkenmerken aan en klik daarna op \"Blokkeren & melden bij ICT-beveiliging\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle phishingkenmerken (rode vlaggen) foutloos gemarkeerd"
          },
          {
            "id": "c2",
            "label": "Nepbericht gemeld bij ICT-beveiliging"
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
              "requiredAction": "report_ict"
            }
          },
          "phishing": {
            "channel": "E-mail (Outlook — Stagebalie)",
            "sender": "it-beheer@rocva-account-herstel.invalid",
            "message": "Let op! Je school- en stageaccount verloopt over 45 minuten. Bevestig direct je wachtwoord via portaal-rocva-check.invalid/herstel om blokkade te voorkomen.",
            "flags": [
              {
                "id": "fl1",
                "label": "Vreemd afzenderdomein (rocva-account-herstel.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Extreme tijdsdruk (\"verloopt over 45 minuten\")",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Vraag om wachtwoord via onbekende link",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Vermelding van een school- of stageaccount",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd voor ICT-beveiliging (Rode vlaggen herkennen in een nepmail op de werkvloer): daarmee prik je door tijdsdruk en vervalste domeinen heen en bescherm je het bedrijfsnetwerk."
        }
      },
      {
        "id": "n2-veilig-ai-w2-m2",
        "title": "Opdracht 2: Smishing (nep-SMS van \"pakketdienst\") ontmaskeren",
        "engine": "security-ai",
        "briefing": "Je krijgt een nep-sms (smishing) over een geblokkeerd pakket met een vage link. Markeer alle echte rode vlaggen en kies een veilige vervolgactie.",
        "hint": "Klik bij deze nep-sms (smishing) op de 3 rode vlaggen en blokkeer/meld of verifieer veilig.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle signalen in de nep-sms (smishing) correct gemarkeerd"
          },
          {
            "id": "c2",
            "label": "Veilige vervolgactie uitgevoerd (niet op link geklikt)"
          }
        ],
        "config": {
          "initialMode": "phishing",
          "phishing": {
            "channel": "SMS-bericht (Smishing)",
            "sender": "+31-6-99887766 (Onbekend)",
            "message": "Uw pakket staat vast! Betaal direct € 2,49 douanekosten via post-snel-betalen.xyz anders wordt het vandaag vernietigd.",
            "flags": [
              {
                "id": "fl1",
                "label": "Onbekend mobiel nummer als afzender",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Vage .xyz betaallink",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Dreiging dat pakket vandaag wordt vernietigd",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Nederlandse valuta (€)",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "phishingFlagsFound"
            },
            "c2": {
              "type": "phishingFlagsFound",
              "anySafeAction": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Smishing (nep-SMS van \"pakketdienst\") ontmaskeren): daarmee prik je door tijdsdruk en vervalste domeinen heen en bescherm je het bedrijfsnetwerk."
        }
      },
      {
        "id": "n2-veilig-ai-w2-m3",
        "title": "Opdracht 3: Valse QR-code (Quishing) bij de receptie controleren",
        "engine": "security-ai",
        "briefing": "Op de balie bij de receptie is een sticker met een valse QR-code (quishing) over het originele bordje geplakt die naar een vreemde inlogpagina leidt. Markeer de rode vlaggen en meld bij ICT-beveiliging.",
        "hint": "Markeer de echte kenmerken van deze valse QR-code (quishing) en klik op \"Blokkeren & melden bij ICT-beveiliging\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle kenmerken van de valse QR-code (quishing) gemarkeerd"
          },
          {
            "id": "c2",
            "label": "Valse QR-code gemeld bij ICT-beveiliging"
          }
        ],
        "config": {
          "initialMode": "phishing",
          "phishing": {
            "channel": "QR-code inspectie (Quishing)",
            "sender": "Overgeplakte QR-sticker op balie",
            "message": "URL achter QR-code: rocva-m365-login.fake-auth.top/wachtwoord — vraagt direct om je schoolwachtwoord.",
            "flags": [
              {
                "id": "fl1",
                "label": "Overgeplakte sticker over originele code",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Vreemd domein (.fake-auth.top)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Vraagt ongevraagd om M365-wachtwoord",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Aanwezigheid van een QR-code op een balie",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "phishingFlagsFound"
            },
            "c2": {
              "type": "phishingFlagsFound",
              "requiredAction": "report_ict"
            }
          },
          "completionSummary": "Goed uitgevoerd voor ICT-beveiliging (Valse QR-code (Quishing) bij de receptie controleren): daarmee prik je door tijdsdruk en vervalste domeinen heen en bescherm je het bedrijfsnetwerk."
        }
      }
    ]
  },
  {
    "id": "n2-veilig-ai-w3",
    "level": 2,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 3,
    "isExam": false,
    "title": "Persoonsgegevens beschermen volgens de AVG-basisregels",
    "subtitle": "BSN, telefoonnummers en adressen van klanten herkennen en weghalen voordat je een bestand deelt of print",
    "durationMinutes": 90,
    "mosRefs": [
      "Zelfverzekerd Digitaal",
      "MBO Raad 4.2"
    ],
    "digCompRefs": [
      "4.2 (Niveau A)",
      "4.4 (Niveau A)"
    ],
    "leerdoelen": [
      "Herkent en anonimiseert directe persoonsgegevens (BSN, naam, telefoon en privé-e-mail) in een klantrapportage volgens de AVG-basisregels.",
      "Schermt gelekte klantgegevens direct af en meldt een mogelijk datalek volgens bedrijfsprotocol bij de Functionaris Gegevensbescherming (FG).",
      "Verwijdert bijzondere medische en herleidbare adresgegevens uit een stage- of zorgverslag voordat het op school wordt ingeleverd."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij de afdelingsprinter blijft een uitgeprinte klantenlijst met BSN en adres liggen; we bespreken wat de AVG betekent voor elke MBO-medewerker."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt in heldere taal uit wat persoonsgegevens zijn, wat dataminimalisatie inhoudt en waarom digitaal beveiligd werken ook onnodig printen voorkomt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten gebruiken de interactieve AVG-anonimiseringstool in de simulator om gevoelige klantvelden uit een overdrachtsbestand te schrappen vóór verzending."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken welke klant-, patiënt- of leerlinggegevens studenten op hun eigen BPV zien en welke privacy-afspraken daar gelden."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of geen enkel BSN of klanttelefoonnummer is achtergebleven en slaan Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "AVG-basisregels",
        "tekst": "Persoonsgegevens (BSN, naam + telefoon, privé-e-mail) deel je nooit onnodig en haal je weg voordat je een voorbeeld deelt."
      },
      {
        "titel": "Persoonsgegevens herkennen (PII)",
        "tekst": "BSN, naam + telefoonnummer, privé-e-mail, geboortedatum en IBAN zijn persoonsgegevens die je altijd anonimiseert voordat je een fragment deelt."
      },
      {
        "titel": "Datalek? Direct melden bij de FG",
        "tekst": "Zie je dat klantgegevens per ongeluk openbaar staan of verkeerd zijn gemaild? Meld dit direct via de datalekprocedure bij de Functionaris Gegevensbescherming."
      }
    ],
    "docenttips": "Gebruik de simpele toetsvraag: “Heeft de ontvanger dit gegeven echt nodig om zijn werk te doen?” Zo niet, dan gaat het eruit.",
    "bpvReflectie": [
      "Welke gegevens van klanten of cliënten op jouw stage zijn persoonsgegevens volgens de AVG?",
      "Wat doe je als je per ongeluk een lijst met klantgegevens naar een verkeerd adres hebt gestuurd?"
    ],
    "missions": [
      {
        "id": "n2-veilig-ai-w3-m1",
        "title": "Opdracht 1: Persoonsgegevens anonimiseren in een klantrapportage",
        "engine": "security-ai",
        "briefing": "Open \"AVG & Redactie\". Klik uitsluitend op de tekstblokken met echte persoonsgegevens (BSN, naam+telefoon, privé-e-mail) om ze te anonimiseren, en klik op \"Redactie controleren\".",
        "hint": "Laat algemene tekst (zoals \"Bezorgbon Magazijn Westpoort — Order #4082:\" en de bezorgroute) zichtbaar en klik alle 3 de blokken met persoonsgegevens (PII) dicht.",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle persoonsgegevens (BSN, naam/06, privé-e-mail) geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "Anonimisering gecontroleerd via \"Redactie controleren\""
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
                "text": "Bezorgbon Magazijn Westpoort — Order #4082:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "BSN 248910357",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "geplaatst door klant",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "Sanne de Vries (06-44182930)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "privé-e-mail: sanne.vries92@thuispost.example",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Aflevering gepland op dinsdagochtend via route West.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Persoonsgegevens anonimiseren in een klantrapportage): zo voorkom je een AVG-datalek doordat geen enkel direct persoonsgegeven onbedoeld wordt gedeeld."
        }
      },
      {
        "id": "n2-veilig-ai-w3-m2",
        "title": "Opdracht 2: Mogelijk datalek direct melden volgens protocol",
        "engine": "security-ai",
        "briefing": "Een stagiair liet een klantenlijst openstaan. Anonimiseer eerst alle persoonsgegevens in het fragment en klik daarna op \"Datalek-procedure melden bij Functionaris Gegevensbescherming (FG)\".",
        "hint": "Anonimiseer alle fragmenten met persoonsgegevens (PII) en klik op de meldknop voor de FG.",
        "checklist": [
          {
            "id": "c1",
            "label": "Persoonsgegevens (PII) geanonimiseerd"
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
                "text": "Inschrijflijst open dag Sportcentrum IJ-Plein:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Karel Bakker — geboren 14-03-2004",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "aangemeld voor proefles fitness via",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "karel.bakker@prive-mail.example (06-81234901)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "IBAN NL42BANK0198273645",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Groep: Woensdagavond 19:00 uur.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd voor Functionaris Gegevensbescherming (Mogelijk datalek direct melden volgens protocol): zo voorkom je een AVG-datalek doordat geen enkel direct persoonsgegeven onbedoeld wordt gedeeld."
        }
      },
      {
        "id": "n2-veilig-ai-w3-m3",
        "title": "Opdracht 3: Medische en adresgegevens uit stageverslag verwijderen",
        "engine": "security-ai",
        "briefing": "Voor je schoolverslag mag je geen herleidbare cliëntgegevens opnemen. Klik alle drie de gevoelige fragmenten in dit zorgverslag dicht en klik op \"Redactie controleren\".",
        "hint": "Klik op elke regel met cliëntgegevens (laat algemene afdelingsinfo staan) en druk daarna op \"Redactie controleren\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle herleidbare cliëntgegevens geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "AVG-controle bevestigd met \"Redactie controleren\""
          }
        ],
        "config": {
          "initialMode": "avg",
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Tijdens mijn stage op de zorgafdeling hielp ik",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "mevrouw P. van Dijk (geb. 14-03-1948)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "wonend op",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "Kerkstraat 12, 1017 GD Amsterdam",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "met haar medicatie voor",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "diabetes type 2 (patiëntnr 88421)",
                "isPii": true,
                "redacted": false
              }
            ]
          },
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "avgVerified"
            }
          },
          "completionSummary": "Goed uitgevoerd (Medische en adresgegevens uit stageverslag verwijderen): zo voorkom je een AVG-datalek doordat geen enkel direct persoonsgegeven onbedoeld wordt gedeeld."
        }
      }
    ]
  },
  {
    "id": "n2-veilig-ai-w4",
    "level": 2,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 4,
    "isExam": false,
    "title": "AI-hulpmiddelen herkennen en een eerste Copilot-vraag stellen",
    "subtitle": "Het verschil zien tussen menselijke en AI-tekst en een duidelijke, privacyveilige basisprompt voor Copilot opstellen",
    "durationMinutes": 90,
    "mosRefs": [
      "MS Learn Copilot M365",
      "MBO Raad 2.1"
    ],
    "digCompRefs": [
      "2.1 (Niveau A)",
      "3.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Stelt een duidelijke, privacyveilige basisprompt in Microsoft Copilot op met actieve AVG-check zonder klantnamen of persoonsgegevens.",
      "Herkent onjuiste AI-beweringen (hallucinaties) in een Copilot-antwoord en voegt een eerlijk, transparant AI-label toe.",
      "Kiest de juiste Creative Commons-licentie (CC-BY met bronvermelding) voor extern beeldmateriaal en labelt AI-ondersteuning transparant."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Studenten vergelijken twee klantmails — één door een medewerker en één door AI met een verzonnen openingstijd — en ontdekken waarom blind kopiëren misgaat."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe Copilot werkt in Microsoft 365, wat je nooit in een prompt zet (AVG-data!) en waarom je AI-output altijd nakijkt en eerlijk labelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Copilot-werkbank van de simulator bouwen studenten een veilige basisprompt, verwijderen privacydata uit een voorbeeldvraag en verbeteren een AI-concepttekst."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Klassikaal bespreken we wanneer AI een slimme schrijfhulp is op stage en waarom jij altijd eindverantwoordelijk blijft voor wat je verstuurt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken alle prompt- en labelcontroles en slaan Week 4 op als voorbereiding op de praktijkproef."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Eerste veilige Copilot-prompt",
        "tekst": "Zet nooit BSN’s of privégegevens in een AI-prompt, controleer altijd het antwoord op fouten en zet erbij dat AI heeft geholpen."
      },
      {
        "titel": "Veilig prompten zonder klantdata",
        "tekst": "Beschrijf je doel concreet in Copilot, vink de AVG-check aan en plak nooit BSN’s, wachtwoorden of echte klantnamen in een AI-prompt."
      },
      {
        "titel": "Factcheck & transparant label",
        "tekst": "Controleer AI-antwoorden altijd op verzonnen feiten (hallucinaties) en voeg het AI-label toe zodat collega’s weten hoe de tekst tot stand kwam."
      }
    ],
    "docenttips": "Benadruk dat Copilot een “snelle stagiair zonder werkervaring” is: handig voor een eerste opzet, maar jij controleert elk feit voordat het de deur uitgaat.",
    "bpvReflectie": [
      "Waarom mag je het antwoord van Copilot of ChatGPT nooit blindelings overnemen in je werk?",
      "Hoe geef je eerlijk aan dat je AI hebt gebruikt bij een tekst of presentatie?"
    ],
    "missions": [
      {
        "id": "n2-veilig-ai-w4-m1",
        "title": "Opdracht 1: Eerste AVG-veilige Copilot-prompt schrijven",
        "engine": "security-ai",
        "briefing": "Open \"Copilot AI & Licenties\". Vul bij Doel een duidelijke vraag in (≥8 tekens, zonder persoonsgegevens!), vink de \"AVG-check\" aan en voer de prompt uit.",
        "hint": "Typ bijv. \"Schrijf een korte welkomstmail voor nieuwe stagiairs\", klik AVG-check en klik \"Prompt uitvoeren in Copilot\".",
        "checklist": [
          {
            "id": "c1",
            "label": "AVG-check bevestigd (geen persoonsgegevens in de prompt)"
          },
          {
            "id": "c2",
            "label": "Duidelijke Copilot-prompt (Doel ≥8 tekens) uitgevoerd"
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
              "requirePiiScrub": true
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Een duidelijke Copilot-prompt benoemt het doel en vermijdt persoonsgegevens van klanten.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: een helder doel zonder klantnamen, BSN of 06-nummers levert direct een veilige en bruikbare tekst op."
              },
              {
                "id": "ao2",
                "text": "Copilot mag altijd zonder toestemming het BSN van collega’s in een openbare nieuwsbrief plaatsen.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: een BSN is een strikt beschermd persoonsgegeven dat je nooit in een AI-prompt of openbare nieuwsbrief mag zetten (AVG)."
              },
              {
                "id": "ao3",
                "text": "In Microsoft 365 kun je conceptteksten eerst nakijken voordat je ze verzendt.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: Copilot maakt alleen een concept; jij controleert altijd eerst de feiten en toon voordat je iets verstuurt."
              },
              {
                "id": "ao4",
                "text": "Elke stagiair is wettelijk verplicht alle werkdocumenten op USB-sticks mee naar huis te nemen.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: werkbestanden bewaar je veilig in OneDrive of SharePoint met 2FA; losse USB-sticks vergroten juist de kans op verlies en datalekken."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd voor Doel (Eerste AVG-veilige Copilot-prompt schrijven): zo lekken er geen klantnamen, BSN’s of vertrouwelijke gegevens naar een AI-prompt."
        }
      },
      {
        "id": "n2-veilig-ai-w4-m2",
        "title": "Opdracht 2: Foute AI-beweringen (hallucinaties) herkennen",
        "engine": "security-ai",
        "briefing": "AI klinkt vaak overtuigend maar verzint soms feiten. Klik in het Copilot-antwoord op alle onjuiste beweringen (hallucinaties) en klik daarna op \"AI-label toevoegen\".",
        "hint": "Klik de 2 foute beveiligingsbeweringen aan (over een 4-cijferig wachtwoord op een briefje en dat phishingmails alleen op vrijdag in het Engels voorkomen), en klik op \"AI-label toevoegen\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle hallucinaties in de AI-output gemarkeerd"
          },
          {
            "id": "c2",
            "label": "Transparant AI-label toegevoegd"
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
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Met tweefactorauthenticatie (2FA) heb je naast je wachtwoord een extra bevestiging nodig.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: 2FA via een Authenticator-app blokkeert inlogpogingen zelfs als iemand je wachtwoord heeft geraden."
              },
              {
                "id": "ao2",
                "text": "Volgens Microsoft mag je een wachtwoord van vier cijfers gebruiken zolang je het op een briefje schrijft.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: een wachtwoord van 4 cijfers is binnen seconden gekraakt en een briefje op je werkplek is onveilig; gebruik een wachtwoordzin van ≥12 tekens."
              },
              {
                "id": "ao3",
                "text": "OneDrive bewaart eerdere versies van bestanden zodat je fouten kunt terugdraaien.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: via Versiegeschiedenis in OneDrive en SharePoint herstel je eenvoudig een eerdere werkversie."
              },
              {
                "id": "ao4",
                "text": "Phishingmails komen alleen op vrijdagmiddag binnen en zijn altijd geschreven in het Engels.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: phishing komt op elk moment van de dag binnen en wordt tegenwoordig vaak in foutloos Nederlands geschreven."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Foute AI-beweringen (hallucinaties) herkennen): zo voorkom je dat verzonnen AI-feiten ongemerkt in een officieel verslag of klantbericht belanden."
        }
      },
      {
        "id": "n2-veilig-ai-w4-m3",
        "title": "Opdracht 3: Juiste licentiekeuze maken bij afbeeldingen van internet",
        "engine": "security-ai",
        "briefing": "Je wilt een foto met Creative Commons CC-BY gebruiken in je stageverslag. Kies in het keuzemenu de juiste licentie (\"Creative Commons (CC-BY met bronvermelding)\") en zet het AI-label aan.",
        "hint": "Kies onderaan in het licentiemenu voor Creative Commons (CC-BY) en klik AI-label toevoegen.",
        "checklist": [
          {
            "id": "c1",
            "label": "Creative Commons CC-BY geselecteerd"
          },
          {
            "id": "c2",
            "label": "AI-label geactiveerd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "licenseSelected",
              "expected": "cc-by"
            },
            "c2": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "Bij een Creative Commons CC-BY-licentie vermeld je altijd de naam van de maker en de bron.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: BY staat voor naamsvermelding — je noemt altijd de maker, titel en licentie."
              },
              {
                "id": "ao2",
                "text": "Elke foto die je via een zoekmachine vindt is automatisch rechtenvrij voor zakelijke folders.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: op vrijwel alle foto’s op internet rust auteursrecht; zonder vrije licentie (CC0/CC-BY) of toestemming riskeer je een schadeclaim."
              },
              {
                "id": "ao3",
                "text": "Een transparant AI-label laat lezers weten dat een tekst met behulp van AI is opgesteld en gecontroleerd.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: transparantie over AI-hulp voorkomt misleiding op school en op de werkvloer."
              },
              {
                "id": "ao4",
                "text": "Auteursrecht geldt in Nederland alleen voor gedrukte boeken en nooit voor digitale afbeeldingen.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: de Auteurswet beschermt ook digitale foto’s, teksten, video’s en infographics op internet."
              }
            ]
          },
          "completionSummary": "Goed uitgevoerd (Juiste licentiekeuze maken bij afbeeldingen van internet): zo voorkom je auteursrechtschending en boetes bij het hergebruiken van online teksten of beelden."
        }
      }
    ]
  },
  {
    "id": "n2-veilig-ai-w5",
    "level": 2,
    "onderdeel": "veilig-ai",
    "onderdeelLabel": "Veilig Werken, AVG & Copilot (AI)",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Veilig & AI Niveau 2: Veilig aan het werk in M365",
    "subtitle": "Een werkplekcheck uitvoeren: 2FA aanzetten, phishing blokkeren, klantgegevens anonimiseren en een veilige AI-prompt controleren",
    "durationMinutes": 90,
    "mosRefs": [
      "Zelfverzekerd Digitaal",
      "MS Learn Copilot M365"
    ],
    "digCompRefs": [
      "4.1 (Niveau B)",
      "4.2 (Niveau B)",
      "3.3 (Niveau A)"
    ],
    "leerdoelen": [
      "Beveiligt een werkaccount zelfstandig met een sterke wachtwoordzin (≥80), actieve 2FA en het weigeren van een verdachte MFA-melding.",
      "Anonimiseert klantgegevens foutloos volgens de AVG en onderschept en meldt een phishing-poging direct bij ICT-beveiliging.",
      "Voert een AVG-gecheckte Copilot-prompt uit, ontmaskert AI-hallucinaties en voorziet het resultaat van een transparant AI-label (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Veilig & AI Niveau 2: de werkplek-veiligheidscheck voor nieuwe medewerkers waarin beveiliging, privacy en AI-gebruik samenkomen."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent herhaalt de vier onderdelen van de Praktijkproef en licht toe dat een foutloze aanpak met ≥ 80% score het A4 PDF-oefencertificaat ontgrendelt."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten voltooien 50 minuten zelfstandig de Praktijkproef in de Security/AI-simulator: 2FA activeren, phishing vangen, PII weghalen en veilige prompt + AI-label toepassen."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten benoemen welke veiligheidsregel zij het vaakst bij vrienden of op hun stagebedrijf mis zien gaan en hoe zij zelf het goede voorbeeld geven."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Bij een score van ≥ 80% vullen studenten hun naam in, exporteren het A4 PDF-certificaat in ROCvA-huisstijl en uploaden dit direct in Canvas LMS."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 Veilig & AI",
        "tekst": "Doorloop alle vier de werkbanken: Wachtwoord & MFA, Phishing, AVG-redactie en veilig Copilot-gebruik."
      },
      {
        "titel": "Sterke wachtwoordzin + 2FA",
        "tekst": "Combineer minstens 12 tekens met hoofdletters, cijfers en symbolen, schakel 2FA (Authenticator) in en weiger elke ongevraagde push-melding."
      },
      {
        "titel": "AVG, Phishing & Copilot-check",
        "tekst": "Anonimiseer alle PII-blokken, meld echte phishing-rode-vlaggen bij ICT en controleer Copilot-output altijd op hallucinaties met een transparant AI-label."
      }
    ],
    "docenttips": "Bespreek na afloop vooral de AVG-anonimisering: één vergeten e-mailadres of BSN in een AI-prompt is een leerzaam gespreksmoment voor de hele groep.",
    "bpvReflectie": [
      "Welke veiligheidsregel uit deze module pas je vanaf vandaag direct op je eigen telefoon en schoolaccount toe?",
      "Hoe leg je aan een klasgenoot uit wat een AI-hallucinatie is?"
    ],
    "missions": [
      {
        "id": "n2-veilig-ai-w5-m1",
        "title": "Praktijkproef 1: Sterk wachtwoord, 2FA en MFA-melding beoordelen",
        "engine": "security-ai",
        "briefing": "Stel een sterke wachtwoordzin (≥80) en 2FA in op tabblad Wachtwoord & MFA, en weiger de onverwachte MFA-melding.",
        "hint": "Wachtwoord opslaan + 2FA aanzetten + Push-melding weigeren.",
        "checklist": [
          {
            "id": "c1",
            "label": "Sterke wachtwoordzin (≥80) ingesteld"
          },
          {
            "id": "c2",
            "label": "Onverwachte MFA-melding geweigerd"
          },
          {
            "id": "c3",
            "label": "Tweefactorauthenticatie (2FA) ingeschakeld"
          }
        ],
        "config": {
          "initialMode": "mfa",
          "checks": {
            "c1": {
              "type": "strongPassphrase",
              "minScore": 80
            },
            "c2": {
              "type": "pushFatigueBlocked"
            },
            "c3": {
              "type": "mfaEnabled"
            }
          },
          "mfa": {
            "authenticatorEnabled": false,
            "pushPromptVisible": true
          },
          "completionSummary": "Account veilig vergrendeld! Een sterke wachtwoordzin, 2FA en het weigeren van vreemde push-meldingen stoppen accountovername."
        }
      },
      {
        "id": "n2-veilig-ai-w5-m2",
        "title": "Praktijkproef 2: Klantgegevens AVG-anonimiseren & phishing melden",
        "engine": "security-ai",
        "briefing": "Anonimiseer alle persoonsgegevens op tabblad \"AVG & Redactie\" en markeer op tabblad \"Phishing & Fraude\" alle rode vlaggen + meld bij ICT.",
        "hint": "Anonimiseer op \"AVG & Redactie\" alle persoonsgegevens; schakel daarna naar \"Phishing & Fraude\", markeer de 3 rode vlaggen en klik op \"Blokkeren & melden bij ICT-beveiliging\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Alle persoonsgegevens geanonimiseerd"
          },
          {
            "id": "c2",
            "label": "Phishingkenmerken gemarkeerd en gemeld bij ICT"
          }
        ],
        "config": {
          "initialMode": "avg",
          "checks": {
            "c1": {
              "type": "avgAllRedacted"
            },
            "c2": {
              "type": "phishingFlagsFound",
              "requiredAction": "report_ict"
            }
          },
          "avg": {
            "spans": [
              {
                "id": "sp1",
                "text": "Klachtenformulier Balie Westpoort — Melding #2026-19:",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp2",
                "text": "Mevrouw L. El Amrani (06-55901234)",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp3",
                "text": "meldt vertraging bij levering; dossier bevat",
                "isPii": false,
                "redacted": false
              },
              {
                "id": "sp4",
                "text": "BSN 391827465",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp5",
                "text": "e-mail: l.elamrani@privepost.example",
                "isPii": true,
                "redacted": false
              },
              {
                "id": "sp6",
                "text": "Status: In behandeling bij klantenservice.",
                "isPii": false,
                "redacted": false
              }
            ]
          },
          "phishing": {
            "channel": "E-mail (Outlook — Praktijkproef)",
            "sender": "administratie@pakketdienst-nederland-pay.invalid",
            "message": "Uw zakelijke zending staat vast in het depot. Betaal vandaag binnen 2 uur € 3,95 douanekosten via pakket-vrijgave.invalid/betalen anders wordt het pakket vernietigd.",
            "flags": [
              {
                "id": "fl1",
                "label": "Verdacht afzenderdomein (pakketdienst-nederland-pay.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl2",
                "label": "Tijdsdruk en dreiging (\"binnen 2 uur vernietigd\")",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl3",
                "label": "Betaallink op onbekend domein (pakket-vrijgave.invalid)",
                "isRedFlag": true,
                "marked": false
              },
              {
                "id": "fl4",
                "label": "Vermelding van een zakelijke pakketzending",
                "isRedFlag": false,
                "marked": false
              }
            ]
          },
          "completionSummary": "AVG- en phishingproof! Je schermt persoonsgegevens zorgvuldig af en meldt verdachte mails voordat schade ontstaat."
        }
      },
      {
        "id": "n2-veilig-ai-w5-m3",
        "title": "Praktijkproef 3: Veilige Copilot-prompt, factcheck en AI-label",
        "engine": "security-ai",
        "briefing": "Voer een AVG-gecheckte Copilot-prompt uit, markeer de hallucinaties in de AI-output en voeg het transparante AI-label toe.",
        "hint": "Tabblad Copilot AI & Licenties → Doel + AVG-check + Uitvoeren + hallucinaties aanklikken + AI-label.",
        "checklist": [
          {
            "id": "c1",
            "label": "AVG-veilige Copilot-prompt uitgevoerd"
          },
          {
            "id": "c2",
            "label": "Hallucinaties in het Copilot-antwoord gemarkeerd"
          },
          {
            "id": "c3",
            "label": "Transparant AI-label toegevoegd"
          }
        ],
        "config": {
          "initialMode": "copilot",
          "checks": {
            "c1": {
              "type": "copilotPromptBuilt",
              "requirePiiScrub": true
            },
            "c2": {
              "type": "copilotHallucinationsFlagged"
            },
            "c3": {
              "type": "copilotLabeled"
            }
          },
          "copilot": {
            "aiOutputs": [
              {
                "id": "ao1",
                "text": "In Outlook gebruik je BCC wanneer je een aankondiging naar veel externe relaties tegelijk verstuurt.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: BCC verbergt de e-mailadressen van externe ontvangers voor elkaar en voorkomt een AVG-datalek."
              },
              {
                "id": "ao2",
                "text": "De AVG staat toe dat stagiairs klantadressen in een openbare AI-chat plakken voor een nieuwsbrief.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: klantadressen zijn persoonsgegevens die je nooit zonder wettelijke grondslag in een openbare AI-tool mag invoeren."
              },
              {
                "id": "ao3",
                "text": "Sterke wachtwoordzinnen combineren lengte (12+ tekens) met hoofdletters, cijfers en symbolen.",
                "isHallucination": false,
                "flagged": false,
                "explanation": "Klopt: een lange unieke wachtwoordzin is veel moeilijker te kraken dan een kort standaardwachtwoord."
              },
              {
                "id": "ao4",
                "text": "Zodra Copilot een antwoord geeft, hoef je cijfers en bronnen nooit meer zelf te controleren.",
                "isHallucination": true,
                "flagged": false,
                "explanation": "Onjuist: AI kan geloofwaardige maar foute feiten verzinnen (hallucinaties); controleer cijfers en bronnen altijd zelf."
              }
            ]
          },
          "completionSummary": "Verantwoord met AI gewerkt! Door AVG-check, factcheck en transparante labeling benut je Copilot veilig op de werkvloer."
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
