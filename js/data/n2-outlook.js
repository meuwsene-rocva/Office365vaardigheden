(function (global) {
  'use strict';

  const LESSONS = [
  {
    "id": "n2-outlook-w1",
    "level": 2,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 1,
    "isExam": false,
    "title": "Professioneel e-mailen met duidelijke onderwerpregel en handtekening",
    "subtitle": "Een zakelijke e-mail met vaste handtekening en correcte aanhef versturen namens de receptie van Amstel Advies",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 2.1",
      "MO-400 1.2"
    ],
    "digCompRefs": [
      "2.1 (Niveau A)",
      "2.6 (Niveau A)"
    ],
    "leerdoelen": [
      "Stelt een vaste zakelijke e-mailhandtekening in met naam, functie en bedrijfsgegevens.",
      "Formuleert een concrete onderwerpregel en beleefde afspraakbevestiging waarmee de klant direct weet waar de mail over gaat.",
      "Beantwoordt een inkomende klantvraag enkelvoudig en netjes via Beantwoorden en archiveert het afgehandelde bericht in de map Archief."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken drie echte inkomende mails bij de receptie van Amstel Advies zonder onderwerp of afzendergegevens en bespreken welke indruk dat maakt op klanten."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je in Outlook een professionele handtekening instelt en geeft voorbeelden van sterke versus vage onderwerpregels."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten richten in de Outlook-simulator hun receptiehandtekening in en stellen twee zakelijke klantmails op met een scherp onderwerp en beleefde toon."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken hoe je e-mailhandtekening en schrijfstijl onderdeel zijn van je professionele digitale identiteit tijdens je stage."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren hun verstuurde mails op de controlelijst en leggen hun voortgang voor Week 1 vast."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Zakelijke handtekening",
        "tekst": "Stel een vaste handtekening in (naam, functie/stagiair, organisatie) en voeg deze in bij uitgaande mail."
      },
      {
        "titel": "Nieuwe mail & handtekening",
        "tekst": "Klik op + Nieuwe e-mail (in desktop-Outlook ook Ctrl+N; in een browser opent Ctrl+N een nieuw venster) voor een zakelijke e-mail. Stel je vaste afsluiting eenmalig in via Handtekening."
      },
      {
        "titel": "Verzenden & opmaaktoetsen",
        "tekst": "Gebruik Ctrl+B voor vet, Ctrl+Z voor ongedaan maken en controleer altijd Aan, Onderwerp en bijlage voordat je op Verzenden klikt."
      }
    ],
    "docenttips": "Laat studenten het verschil horen tussen “vraagje” en “Bevestiging afspraak donderdag 14:00 uur” als onderwerp; dat blijft direct hangen.",
    "bpvReflectie": [
      "Welke gegevens horen wel en niet in een zakelijke e-mailhandtekening op je stageplek?",
      "Waarom leest een klant een e-mail met een helder onderwerp sneller dan een mail met onderwerp \"Vraagje\"?"
    ],
    "missions": [
      {
        "id": "n2-outlook-w1-m1",
        "title": "Opdracht 1: Zakelijke e-mailhandtekening aanmaken en meesturen",
        "engine": "outlook",
        "briefing": "Stel bij \"+ Nieuwe e-mail\" een zakelijke handtekening (≥12 tekens) in, klik op \"Handtekening invoegen\" en stuur een kennismakingsmail met onderwerp \"Kennismaking\" naar \"team@westpoortzorg.nl\".",
        "hint": "Vul het veld Handtekening in, klik \"Handtekening invoegen\" en verzend je mail.",
        "checklist": [
          {
            "id": "c1",
            "label": "Zakelijke handtekening (≥12 tekens) geconfigureerd"
          },
          {
            "id": "c2",
            "label": "Mail met onderwerp \"Kennismaking\" én handtekening verzonden"
          }
        ],
        "config": {
          "initialView": "compose",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "teamleider@westpoortzorg.nl",
              "returnPath": "teamleider@westpoortzorg.nl",
              "subject": "Welkom op je eerste stageweek bij Westpoort Zorg",
              "body": "Welkom in ons team! Stel vandaag je zakelijke handtekening in en stuur een korte kennismakingsmail naar team@westpoortzorg.nl.",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "receptie@amsteladvies.nl",
              "returnPath": "receptie@amsteladvies.nl",
              "subject": "Richtlijn zakelijke handtekening",
              "body": "Vermeld in elke handtekening minimaal je naam, functie (Stagiair) en de naam van de organisatie.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Kennismaking receptieteam",
              "date": "2026-06-15",
              "time": "09:00",
              "room": "Balie West",
              "teamsLink": false,
              "recurring": false,
              "attendees": "team@westpoortzorg.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "signatureConfigured",
              "minLength": 12
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "westpoortzorg.nl",
              "subjectIncludes": "kennismaking",
              "requireSignature": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Zakelijke e-mailhandtekening aanmaken en meesturen): zo straalt elke uitgaande e-mail automatisch professionaliteit uit met vaste contactgegevens."
        }
      },
      {
        "id": "n2-outlook-w1-m2",
        "title": "Opdracht 2: Beleefde afspraakbevestiging schrijven naar klant",
        "engine": "outlook",
        "briefing": "Mevrouw Jansen belde zojuist met de receptie van Amstel Advies om haar afspraak van donderdag 14:00 uur bevestigd te krijgen. Stuur een korte zakelijke bevestiging naar \"klant@voorbeeld.nl\" met \"Afspraak\" in het onderwerp en een heldere boodschap van minimaal 30 tekens.",
        "hint": "Gebruik \"+ Nieuwe e-mail\" en vergeet het onderwerp en een volledige zakelijke zin niet.",
        "checklist": [
          {
            "id": "c1",
            "label": "E-mail geadresseerd aan klant@ met \"Afspraak\" in het onderwerp"
          },
          {
            "id": "c2",
            "label": "Volledige beleefde boodschap (≥30 tekens) in dezelfde e-mail verzonden"
          }
        ],
        "config": {
          "initialView": "compose",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "receptie-collega@amsteladvies.nl",
              "returnPath": "receptie-collega@amsteladvies.nl",
              "subject": "Terugbelnotitie: bevestiging donderdag 14:00 uur",
              "body": "Wil je klant@voorbeeld.nl nog even per e-mail bevestigen dat de afspraak donderdag om 14:00 uur in kamer B1 staat?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Klantgesprek mw. Jansen",
              "date": "2026-06-18",
              "time": "14:00",
              "room": "Spreekkamer B1",
              "teamsLink": false,
              "recurring": false,
              "attendees": "klant@voorbeeld.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "klant@",
              "subjectIncludes": "afspraak"
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "klant@",
              "subjectIncludes": "afspraak",
              "bodyMinLength": 30
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Beleefde afspraakbevestiging schrijven naar klant): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      },
      {
        "id": "n2-outlook-w1-m3",
        "title": "Opdracht 3: Inkomende klantvraag direct beantwoorden",
        "engine": "outlook",
        "briefing": "Open Postvak IN, selecteer het bericht van mevrouw De Groot, kies \"Beantwoorden\" (alleen aan de afzender) en verplaats het afgehandelde bericht daarna naar de map \"Archief\".",
        "hint": "Klik eerst op \"Beantwoorden\" bij het bericht en verplaats het bericht daarna via het mapmenu naar Archief.",
        "checklist": [
          {
            "id": "c1",
            "label": "Klantbericht enkelvoudig beantwoord (Beantwoorden)"
          },
          {
            "id": "c2",
            "label": "Afgehandeld bericht gearchiveerd in map Archief"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "m.degroot@klant.nl",
              "subject": "Vraag over openingstijden balie",
              "body": "Goedemiddag, tot hoe laat kan ik vrijdag mijn pasje ophalen?",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "facilitair@amsteladvies.nl",
              "subject": "Openingstijden receptie vrijdag",
              "body": "Ter herinnering: op vrijdag is de receptie geopend tot 16:30 uur.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "emailReplied",
              "emailId": "m1",
              "mode": "reply"
            },
            "c2": {
              "type": "emailInFolder",
              "emailId": "m1",
              "folder": "Archief"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Amstel Advies (Inkomende klantvraag direct beantwoorden): daarmee ontvangen precies de juiste betrokkenen snel een zakelijk en volledig antwoord."
        }
      }
    ]
  },
  {
    "id": "n2-outlook-w2",
    "level": 2,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 2,
    "isExam": false,
    "title": "Bijlagen controleren en veilig omgaan met Aan, CC en BCC",
    "subtitle": "Een klantenbericht versturen met BCC zonder e-mailadressen te lekken en de juiste PDF-bijlage toevoegen bij Autoservice West",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 2.1",
      "MO-400 2.2"
    ],
    "digCompRefs": [
      "2.2 (Niveau A)",
      "4.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Past Aan, CC en BCC correct toe zodat externe klantadressen niet zichtbaar zijn voor elkaar (AVG).",
      "Voegt de juiste bestandsbijlage toe en controleert bestandsnaam en zakelijke handtekening vóór verzending.",
      "Inspecteert e-mailheaders en herkent en meldt gevaarlijke .exe-bijlagen als phishing zonder het bestand te openen."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Bij Autoservice West zijn per ongeluk 45 klantmailadressen in het Aan-veld gezet voor een winterbandenactie; we bespreken waarom dat direct een AVG-datalek is."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt helder het verschil uit tussen Aan (actie), CC (meelezen intern) en BCC (privacy bij externe groepen) en demonstreert een veilige bijlagecontrole."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator sturen studenten een actiemail aan meerdere klanten via BCC, zetten een collega in CC en koppelen de juiste wintercheck-PDF in plaats van een intern kladbestand."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Studenten bedenken twee situaties uit hun eigen opleiding of BPV waarin BCC verplicht is en hoe ze voorkomen dat ze de verkeerde bijlage meesturen."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten controleren of alle privacy- en bijlagecontroles op groen staan en slaan Week 2 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "AVG & BCC",
        "tekst": "Zet externe klanten of ouders ALTIJD in BCC zodat ze elkaars e-mailadres niet zien!"
      },
      {
        "titel": "Bijlage & handtekening checken",
        "tekst": "Controleer de PDF-bestandsnaam en je zakelijke handtekening voordat je op Verzenden klikt."
      },
      {
        "titel": "Gevaarlijke bijlage herkennen",
        "tekst": "Open nooit een .exe-bestand; klik eerst op \"Headers inspecteren\" en meld het bericht direct via \"Phishing melden\"."
      }
    ],
    "docenttips": "Het ezelsbruggetje “BCC = Blind / Beschermt Contacten” werkt bij MBO Niveau 2 uitstekend om de AVG-regel direct paraat te houden.",
    "bpvReflectie": [
      "Wat is het privacyrisico als je 30 klanten in het veld Aan of CC zet in plaats van BCC?",
      "Hoe voorkom je dat je per ongeluk de verkeerde bijlage naar een klant stuurt?"
    ],
    "missions": [
      {
        "id": "n2-outlook-w2-m1",
        "title": "Opdracht 1: AVG-veilige groepsmail versturen via BCC",
        "engine": "outlook",
        "briefing": "Voor de wintercheckdag van Autoservice West stuur je een uitnodiging naar drie externe bezoekers. Zet de ontvangers NIET allemaal openlijk in Aan, maar vul het veld \"BCC\" in, zet \"Uitnodiging\" in het onderwerp en verzend.",
        "hint": "Zet je eigen balie-adres in Aan en de externe adressen in BCC!",
        "checklist": [
          {
            "id": "c1",
            "label": "Externe ontvangers AVG-veilig geplaatst in het BCC-veld"
          },
          {
            "id": "c2",
            "label": "Bericht met onderwerp \"Uitnodiging\" én BCC in één e-mail verzonden"
          }
        ],
        "config": {
          "initialView": "compose",
          "enforceBccForExternal": true,
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "planning@autoservicewest.nl",
              "returnPath": "planning@autoservicewest.nl",
              "subject": "Adressenlijst wintercheckdag (gebruik BCC!)",
              "body": "Wil je vandaag de uitnodiging versturen aan klant1@voorbeeld.nl; klant2@voorbeeld.nl; klant3@voorbeeld.nl? Zet externe adressen altijd in BCC.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Wintercheckdag Autoservice West",
              "date": "2026-06-20",
              "time": "09:00",
              "room": "Werkplaats Westpoort",
              "teamsLink": false,
              "recurring": false,
              "attendees": "balie@autoservicewest.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "requireBcc": true
            },
            "c2": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "uitnodiging"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Autoservice West (AVG-veilige groepsmail versturen via BCC): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      },
      {
        "id": "n2-outlook-w2-m2",
        "title": "Opdracht 2: Offerte-PDF als bijlage meesturen met handtekening",
        "engine": "outlook",
        "briefing": "Stel een e-mail op aan \"inkoop@bouwhuis.nl\" met onderwerp \"Offerte\", klik op \"Bijlage toevoegen\" (\"Offerte_Bouwhuis_2026.pdf\") en \"Handtekening invoegen\", en verzend het bericht.",
        "hint": "Controleer dat zowel de bijlage \"Offerte_Bouwhuis_2026.pdf\" als de handtekening aanstaan vóór je op Verzenden klikt.",
        "checklist": [
          {
            "id": "c1",
            "label": "Offerte-e-mail aan inkoop@bouwhuis.nl verzonden met bijlage"
          },
          {
            "id": "c2",
            "label": "Zakelijke handtekening meegestuurd in dezelfde offerte-e-mail"
          }
        ],
        "config": {
          "initialView": "compose",
          "defaultAttachment": "Offerte_Bouwhuis_2026.pdf",
          "signature": "Met vriendelijke groet, Stagiair Verkoop — Westpoort",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "inkoop@bouwhuis.nl",
              "returnPath": "inkoop@bouwhuis.nl",
              "subject": "Aanvraag definitieve offerte onderhoudspakket",
              "body": "Goedendag, kunt u ons vandaag de definitieve offerte als PDF toesturen?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Verkoopoverleg offertes",
              "date": "2026-06-16",
              "time": "10:00",
              "room": "Spreekkamer A2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "verkoop@autoservicewest.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "sentMail",
              "toIncludes": "bouwhuis.nl",
              "subjectIncludes": "offerte",
              "requireAttachment": true
            },
            "c2": {
              "type": "sentMail",
              "toIncludes": "bouwhuis.nl",
              "subjectIncludes": "offerte",
              "requireAttachment": true,
              "requireSignature": true
            }
          },
          "completionSummary": "Goed uitgevoerd voor Autoservice West (Offerte-PDF als bijlage meesturen met handtekening): zo komt je e-mail professioneel, foutloos en AVG-veilig (met juiste CC/BCC) bij de ontvangers aan."
        }
      },
      {
        "id": "n2-outlook-w2-m3",
        "title": "Opdracht 3: Gevaarlijke .exe-bijlage herkennen en melden",
        "engine": "outlook",
        "briefing": "In Postvak IN staat een nep-factuur met een verdachte .exe-bijlage. Klik NIET op de bijlage! Controleer eerst de e-mailheaders en meld het bericht direct via \"Phishing melden\".",
        "hint": "Klik op \"Headers inspecteren\" bij het bericht en druk daarna op \"Phishing melden\".",
        "checklist": [
          {
            "id": "c1",
            "label": "E-mailheaders van de nep-factuur geïnspecteerd"
          },
          {
            "id": "c2",
            "label": "Nep-factuur met .exe-bijlage gemeld als phishing"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "incasso@nepfactuur-snel.invalid",
              "returnPath": "bounce@spoofed-incasso.invalid",
              "subject": "LAATSTE AANMANING #9941 — Direct betalen",
              "body": "Open direct de bijlage of betaal binnen 1 uur via incasso-direct-check.invalid/9941 anders volgt beslaglegging.",
              "attachment": "Aanmaning_9941.exe",
              "phishingLink": "incasso-direct-check.invalid/9941",
              "isPhishing": true
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "administratie@autoservicewest.nl",
              "returnPath": "administratie@autoservicewest.nl",
              "subject": "Goedgekeurde maandfactuur onderdelen juni",
              "body": "De reguliere leveranciersfactuur is gecontroleerd en goedgekeurd via het boekhoudportaal.",
              "attachment": "Factuur_Onderdelen_Juni.pdf",
              "isPhishing": false
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "werkplaats@autoservicewest.nl",
              "returnPath": "werkplaats@autoservicewest.nl",
              "subject": "Levering winterbanden magazijn",
              "body": "De levering van 40 sets winterbanden wordt morgenochtend om 08:30 verwacht bij laadperron 2.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "headersInspected",
              "emailId": "m1"
            },
            "c2": {
              "type": "phishingReported",
              "emailId": "m1"
            }
          },
          "completionSummary": "Goed uitgevoerd voor Autoservice West (Gevaarlijke .exe-bijlage herkennen en melden): zo verifieer je het echte afzenderdomein achter een vermomde weergavenaam voordat je actie onderneemt."
        }
      }
    ]
  },
  {
    "id": "n2-outlook-w3",
    "level": 2,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 3,
    "isExam": false,
    "title": "Postvak ordenen met mappen en antwoorden zonder fouten",
    "subtitle": "Inkomende werkmail sorteren in projectmappen en het verschil tussen Beantwoorden en Allen beantwoorden correct toepassen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 2.3"
    ],
    "digCompRefs": [
      "1.3 (Niveau A)",
      "2.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Maakt overzichtelijke submappen aan in Outlook en verplaatst afgehandelde e-mails direct naar de juiste map.",
      "Markeert belangrijke inkomende berichten met een opvolgvlag en kleurcategorie zodat dringende acties nooit ondersneeuwen.",
      "Kiest bewust voor Allen beantwoorden om een projectteam gelijktijdig te informeren en houdt het overzicht met een categorie."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We bekijken een beruchte “Allen beantwoorden”-mailstorm op kantoor en een inbox met 400 ongesorteerde berichten om te zien hoeveel tijd rommelig mailbeheer kost."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent laat zien hoe je mappen maakt, berichten verplaatst (met slepen of 2-tiks verplaatsen) en wanneer Allen beantwoorden wel of juist absoluut niet gepast is."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten ordenen in de Outlook-simulator een volle ochtendinbox in mappen voor Facturen, Roosters en Klanten en beantwoorden drie berichten met exact de juiste antwoordknop."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Klassikaal bespreken we het risico van een geïrriteerde opmerking doorsturen of op “Allen beantwoorden” klikken en hoe je een rustige inbox-routine opbouwt."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten verifiëren dat alle mappen en antwoorden goed zijn verwerkt en slaan hun resultaat voor Week 3 op."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Mappen & 2-tap ordenen",
        "tekst": "Maak links een nieuwe map aan, selecteer het bericht, kies de doelmap en klik op \"Verplaatsen naar map\"."
      },
      {
        "titel": "Mappen & snel zoeken",
        "tekst": "Sleep berichten (of gebruik Verplaatsen naar) naar je map Stage of Archief. Met Ctrl+E spring je direct naar de zoekbalk van Outlook."
      },
      {
        "titel": "Beantwoorden vs. Allen beantwoorden",
        "tekst": "Kies Beantwoorden (Ctrl+R) als alleen de afzender je reactie nodig heeft; gebruik Allen beantwoorden (Ctrl+Shift+R) alleen als het hele team moet meelezen."
      }
    ],
    "docenttips": "Herinner iPad- en touch-gebruikers eraan dat elk sleepdoel in de Outlook-simulator ook via selecteren en de knop “Verplaats naar map” werkt.",
    "bpvReflectie": [
      "Waarom helpt een opgeruimd Postvak IN met duidelijke mappen om geen belangrijke klantvragen te missen?",
      "Wanneer kies je voor \"Beantwoorden\" en wanneer voor \"Allen beantwoorden\"?"
    ],
    "missions": [
      {
        "id": "n2-outlook-w3-m1",
        "title": "Opdracht 1: Nieuwe map Klanten aanmaken en e-mail verplaatsen",
        "engine": "outlook",
        "briefing": "Maak links onder de mappenlijst een nieuwe map \"Klanten\" aan en verplaats het eerste bericht vanuit Postvak IN naar deze map met \"Verplaatsen naar map\" (of sleep het bericht naar de map).",
        "hint": "Typ \"Klanten\" linksonder → \"+ Map maken\"; kies daarna onder het bericht de map Klanten → \"Verplaatsen naar map\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Map \"Klanten\" aangemaakt"
          },
          {
            "id": "c2",
            "label": "Het bericht verplaatst naar map Klanten"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "info@klantbakkerij.nl",
              "subject": "Bestelling broodjes vrijdag",
              "body": "Graag 40 broodjes bezorgen om 11:30 uur.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "folderCreated",
              "nameIncludes": "klanten"
            },
            "c2": {
              "type": "emailInFolder",
              "emailId": "m1",
              "folder": "Klanten"
            }
          },
          "completionSummary": "Goed uitgevoerd (Nieuwe map Klanten aanmaken en e-mail verplaatsen): zo archiveer je e-mails gestructureerd per project of afdeling voor snelle opvolging."
        }
      },
      {
        "id": "n2-outlook-w3-m2",
        "title": "Opdracht 2: Opvolgvlag en kleurcategorie plaatsen op belangrijk bericht",
        "engine": "outlook",
        "briefing": "Markeer het spoedbericht van je praktijkopleider zodat je het vandaag niet vergeet: zet een \"Opvolgvlag\" aan en geef het de categorie \"Belangrijk\".",
        "hint": "Selecteer het bericht in Postvak IN en klik op \"Opvolgvlag\" en \"Categorie: Belangrijk\".",
        "checklist": [
          {
            "id": "c1",
            "label": "Opvolgvlag geplaatst op het bericht"
          },
          {
            "id": "c2",
            "label": "Categorie Belangrijk toegekend aan het bericht"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "opleider@bedrijf.nl",
              "subject": "Evaluatiegesprek donderdag",
              "body": "Neem je stageboekje mee naar ons voortgangsgesprek.",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "emailFlagged",
              "emailId": "m1"
            },
            "c2": {
              "type": "emailCategorized",
              "emailId": "m1",
              "category": "Belangrijk"
            }
          },
          "completionSummary": "Goed uitgevoerd (Opvolgvlag en kleurcategorie plaatsen op belangrijk bericht): zo vergeet je belangrijke vervolgacties niet en blijft je opvolglijst actueel."
        }
      },
      {
        "id": "n2-outlook-w3-m3",
        "title": "Opdracht 3: Projectteam tegelijk op de hoogte houden met Allen beantwoorden",
        "engine": "outlook",
        "briefing": "Het hele projectteam wacht op jouw bevestiging van de opleverdatum. Gebruik bij het bericht bewust \"Allen beantwoorden\" en zet er een categorie (bijv. \"Project\") op voor je eigen overzicht.",
        "hint": "Klik bij het bericht op \"Allen beantwoorden\" en ken daarna een categorie toe.",
        "checklist": [
          {
            "id": "c1",
            "label": "Teambericht beantwoord met Allen beantwoorden"
          },
          {
            "id": "c2",
            "label": "Categorie toegekend aan het bericht voor overzicht"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "projectleider@westpoort.nl",
              "subject": "Afstemming oplevering vrijdag (Team)",
              "body": "Willen jullie allemaal even bevestigen of jullie deel klaar staat?",
              "isPhishing": false
            }
          ],
          "checks": {
            "c1": {
              "type": "emailReplied",
              "emailId": "m1",
              "mode": "reply-all"
            },
            "c2": {
              "type": "emailCategorized",
              "emailId": "m1"
            }
          },
          "completionSummary": "Goed uitgevoerd (Projectteam tegelijk op de hoogte houden met Allen beantwoorden): daarmee ontvangen precies de juiste betrokkenen snel een zakelijk en volledig antwoord."
        }
      }
    ]
  },
  {
    "id": "n2-outlook-w4",
    "level": 2,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 4,
    "isExam": false,
    "title": "Afspraken plannen in de agenda en phishingmails herkennen",
    "subtitle": "Een stagegesprek met herinnering inplannen zonder dubbele boeking en verdachte factuurmails veilig rapporteren",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 3.1",
      "Zelfverzekerd Digitaal"
    ],
    "digCompRefs": [
      "4.1 (Niveau A)",
      "1.2 (Niveau A)"
    ],
    "leerdoelen": [
      "Plant een afspraak op een conflictvrij tijdstip in de Outlook-agenda en voegt direct een Microsoft Teams-vergaderlink toe.",
      "Reserveert bij het inplannen van een fysiek werkoverleg een geschikte vergaderruimte op een vrij tijdslot.",
      "Inspecteert e-mailheaders om phishingmails betrouwbaar te ontmaskeren en rapporteert verdachte berichten via de meldknop."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "Studenten onderzoeken een valse “spoedfactuur” naast een echte uitnodiging voor een stagegesprek en noemen drie signalen waarmee je direct het verschil ziet."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent demonstreert hoe je in de Outlook-agenda vrije tijdblokken leest, een herinnering instelt en hoe je veilig een phishingmail controleert zonder te klikken."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "In de Outlook-simulator plannen studenten twee afspraken in open tijdsloten met locatie en herinnering en ontmaskeren en rapporteren zij verdachte phishingberichten."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "We bespreken wat je op je BPV doet als je denkt dat een collega toch op een phishinglink heeft geklikt (direct melden, niet verzwijgen)."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten checken hun foutenteller bij de phishingcontrole en sluiten Week 4 af als opstap naar de praktijkproef."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Agenda zonder conflict",
        "tekst": "Kijk eerst welke afspraken al op een datum staan (09:00 is bezet!) en kies een vrij tijdslot."
      },
      {
        "titel": "Afspraak met ruimte & Teams-link",
        "tekst": "Open tabblad Agenda, kies een vrij tijdslot, vul een vergaderruimte in en vink Teams-vergadering aan zodat hybride collega’s kunnen aansluiten."
      },
      {
        "titel": "Phishing direct herkennen",
        "tekst": "Controleer altijd het echte afzenderdomein, let op extreme tijdsdruk en klik nooit op verdachte bijlagen; gebruik de knop Phishing melden."
      }
    ],
    "docenttips": "Laat studenten altijd eerst het echte domein achter de @-apenstaart voorlezen; een valse naam met een vreemd domein valt dan meteen door de mand.",
    "bpvReflectie": [
      "Hoe voorkom je dubbele afspraken als je voor je team of begeleider een overleg inplant?",
      "Aan welke drie kenmerken herken je een phishingmail binnen 5 seconden?"
    ],
    "missions": [
      {
        "id": "n2-outlook-w4-m1",
        "title": "Opdracht 1: Stagegesprek zonder conflict inplannen in Agenda",
        "engine": "outlook",
        "briefing": "Open het tabblad \"Agenda\". Let op: om 09:00 staat al de Weekstart! Plan een nieuwe afspraak met \"Stagegesprek\" in de titel op een vrij tijdstip (bijv. 10:30) mét Microsoft Teams-link.",
        "hint": "Tabblad Agenda → Titel \"Stagegesprek\", tijd 10:30, vink Microsoft Teams-vergadering aan en klik Afspraak opslaan.",
        "checklist": [
          {
            "id": "c1",
            "label": "Stagegesprek conflict-vrij ingepland (niet op bezet tijdstip 09:00)"
          },
          {
            "id": "c2",
            "label": "Microsoft Teams-vergaderlink toegevoegd aan het Stagegesprek"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "stagebegeleider@westpoortlogistiek.nl",
              "returnPath": "stagebegeleider@westpoortlogistiek.nl",
              "subject": "Tussentijds stagegesprek plannen",
              "body": "Hoi, plan je ons Stagegesprek met Microsoft Teams-link op een vrij tijdstip in de agenda? Om 09:00 uur staat de Weekstart al gepland.",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Weekstart balie",
              "date": "2026-06-15",
              "time": "09:00",
              "room": "Balie West",
              "teamsLink": false,
              "recurring": true,
              "attendees": "balie@westpoortlogistiek.nl"
            },
            {
              "id": "ev2",
              "title": "Voorraadoverleg magazijn",
              "date": "2026-06-15",
              "time": "11:00",
              "room": "Spreekkamer A2",
              "teamsLink": false,
              "recurring": false,
              "attendees": "magazijn@westpoortlogistiek.nl"
            },
            {
              "id": "ev3",
              "title": "Klantbelronde leveringen",
              "date": "2026-06-15",
              "time": "14:00",
              "room": "Werkplek B1",
              "teamsLink": false,
              "recurring": false,
              "attendees": "planning@westpoortlogistiek.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "stagegesprek",
              "notTime": "09:00"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "stagegesprek",
              "notTime": "09:00",
              "requireTeamsLink": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Stagegesprek zonder conflict inplannen in Agenda): zo staat het overleg conflictloos met de juiste tijd, locatie of Teams-link in de agenda."
        }
      },
      {
        "id": "n2-outlook-w4-m2",
        "title": "Opdracht 2: Vergaderruimte reserveren in de agenda",
        "engine": "outlook",
        "briefing": "Plan op tabblad Agenda een fysiek \"Werkoverleg\" in voor het balieteam en reserveer daarbij een vergaderruimte (zoals Vergaderruimte IJ) op een vrij tijdslot.",
        "hint": "Kies bij het dropdown-menu Vergaderruimte een ruimte voordat je op Afspraak opslaan klikt.",
        "checklist": [
          {
            "id": "c1",
            "label": "Nieuwe afspraak met \"Werkoverleg\" in de agenda gepland"
          },
          {
            "id": "c2",
            "label": "Fysieke vergaderruimte gereserveerd bij de afspraak"
          }
        ],
        "config": {
          "initialView": "calendar",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "teamleider@westpoortlogistiek.nl",
              "returnPath": "teamleider@westpoortlogistiek.nl",
              "subject": "Ruimte boeken voor fysiek Werkoverleg",
              "body": "Wil je voor morgen een fysiek Werkoverleg in de agenda zetten en direct een vrije vergaderruimte reserveren?",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Ochtendstart receptie",
              "date": "2026-06-16",
              "time": "09:00",
              "room": "Balie West",
              "teamsLink": false,
              "recurring": true,
              "attendees": "receptie@westpoortlogistiek.nl"
            },
            {
              "id": "ev2",
              "title": "Leveranciersbezoek verpakkingen",
              "date": "2026-06-16",
              "time": "11:00",
              "room": "Spreekkamer A1",
              "teamsLink": false,
              "recurring": false,
              "attendees": "inkoop@westpoortlogistiek.nl"
            },
            {
              "id": "ev3",
              "title": "Roosterplanning juli",
              "date": "2026-06-16",
              "time": "15:00",
              "room": "Lokaal B2.04",
              "teamsLink": false,
              "recurring": false,
              "attendees": "planning@westpoortlogistiek.nl"
            }
          ],
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "werkoverleg"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "werkoverleg",
              "notTime": "09:00",
              "requireRoom": true
            }
          },
          "completionSummary": "Goed uitgevoerd (Vergaderruimte reserveren in de agenda): zo staat het overleg conflictloos met de juiste tijd, locatie of Teams-link in de agenda."
        }
      },
      {
        "id": "n2-outlook-w4-m3",
        "title": "Opdracht 3: Phishingmail ontmaskeren via Headers en rapporteren",
        "engine": "outlook",
        "briefing": "In je stage-inbox staat naast twee gewone collega-berichten een urgent bericht dat dreigt je account binnen één uur te blokkeren. Inspecteer de headers van het verdachte bericht en rapporteer het als phishing.",
        "hint": "Selecteer de phishingmail → Headers inspecteren → Phishing melden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Headers van de verdachte mail geïnspecteerd"
          },
          {
            "id": "c2",
            "label": "Phishing gemeld"
          }
        ],
        "config": {
          "initialView": "mail",
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "planning@westpoortlogistiek.nl",
              "returnPath": "planning@westpoortlogistiek.nl",
              "subject": "Werkrooster week 25 bevestigd",
              "body": "Goedemorgen, je werktijden voor volgende week staan definitief in het systeem: ma–do 08:30–16:30.",
              "attachment": "Rooster_Week25.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "beveiliging@micr0soft-accountcheck.invalid",
              "returnPath": "bounce@evil-login-reset.invalid",
              "subject": "URGENT: Je Microsoft 365-account wordt over 1 uur geblokkeerd!",
              "body": "Bevestig direct je wachtwoord via rocva-login-herstel.invalid/wachtwoord of open het herstelbestand om verlies van je e-mail te voorkomen.",
              "attachment": "Account_Herstel.exe",
              "phishingLink": "rocva-login-herstel.invalid/wachtwoord",
              "isPhishing": true
            },
            {
              "id": "m3",
              "folder": "inbox",
              "from": "servicedesk@rocva.nl",
              "returnPath": "servicedesk@rocva.nl",
              "subject": "Herinnering: veilig werken met MFA",
              "body": "Let op: de ICT-servicedesk vraagt nooit per e-mail om je wachtwoord in te vullen op een externe website.",
              "isPhishing": false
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
          "completionSummary": "Goed uitgevoerd (Phishingmail ontmaskeren via Headers en rapporteren): zo verifieer je het echte afzenderdomein achter een vermomde weergavenaam voordat je actie onderneemt."
        }
      }
    ]
  },
  {
    "id": "n2-outlook-w5",
    "level": 2,
    "onderdeel": "outlook",
    "onderdeelLabel": "Microsoft Outlook",
    "week": 5,
    "isExam": true,
    "title": "Praktijkproef Outlook Niveau 2: Ochtenddienst aan de balie",
    "subtitle": "Een volle werkinbox afhandelen: phishing melden, mail ordenen, BCC-bericht sturen en twee afspraken foutloos inplannen",
    "durationMinutes": 90,
    "mosRefs": [
      "MO-400 2.1",
      "MO-400 2.3",
      "MO-400 3.1"
    ],
    "digCompRefs": [
      "2.1 (Niveau B)",
      "4.1 (Niveau A)"
    ],
    "leerdoelen": [
      "Schoont een balie-inbox veilig op door phishing direct te rapporteren en stageberichten te vlaggen en in de juiste map te archiveren.",
      "Verstuurt een AVG-veilige klantennieuwsbrief via BCC compleet met gecontroleerde bijlage en zakelijke handtekening.",
      "Plant een hybride balieoverleg op een conflictvrij tijdslot met vergaderruimte en Microsoft Teams-link (≥80% Praktijkproef-norm)."
    ],
    "lesopbouw": [
      {
        "fase": "Start & Beroepscasus",
        "minuten": 10,
        "beschrijving": "We openen de Praktijkproef Outlook Niveau 2 met de baliecasus: om 08:30 uur wacht een volle inbox met echte klantvragen, agendaverzoeken en een sluwe phishingmail."
      },
      {
        "fase": "Korte Uitleg & Werkplekcontext",
        "minuten": 15,
        "beschrijving": "De docent legt het verloop van de Praktijkproef uit en benadrukt dat veilig werken (geen BCC-lek, geen klik op phishing) zwaar meeweegt voor de slaagnorm van ≥ 80%."
      },
      {
        "fase": "Praktische HTML-Game Opdrachten",
        "minuten": 50,
        "beschrijving": "Studenten werken 50 minuten zelfstandig door alle balie-opdrachten in de Outlook-simulator tot inbox, uitgaande mail, phishingmeldingen en agenda volledig op orde zijn."
      },
      {
        "fase": "BPV-Reflectie & Bespreking",
        "minuten": 10,
        "beschrijving": "Na de Praktijkproef reflecteren studenten op hoe zij onder tijdsdruk rustig blijven controleren op afzenders, bijlagen en dubbele afspraken."
      },
      {
        "fase": "Afronding & Voortgangsbewijs",
        "minuten": 5,
        "beschrijving": "Studenten met een score van ≥ 80% vullen hun naam in, bewaren of printen het A4 PDF-certificaat en leveren het direct in bij de Canvas LMS-opdracht."
      }
    ],
    "spiekbriefje": [
      {
        "titel": "Praktijkproef N2 Outlook",
        "tekst": "Handel de ochtenddienst aan de balie af: phishing melden, mail ordenen, BCC-mail met bijlage verzenden en overleg plannen."
      },
      {
        "titel": "Postvak, BCC & phishingcheck",
        "tekst": "Meld verdachte mails direct via Phishing melden, orden stageberichten in map Stage en gebruik altijd BCC bij mailings naar meerdere externe klanten."
      },
      {
        "titel": "Agenda & sneltoetsen",
        "tekst": "Gebruik Ctrl+E om snel berichten te zoeken en controleer in de Agenda eerst bestaande blokken voordat je een overleg met ruimte en Teams-link plant."
      }
    ],
    "docenttips": "Wijs studenten erop dat rustig lezen sneller is dan snel klikken: één verkeerde klik op een phishingbijlage kost direct strafpunten op de foutenteller.",
    "bpvReflectie": [
      "Welke vaste ochtendroutine houd je aan als je op je stage je Outlook-postvak opent?",
      "Waarom combineer je e-mail en agenda steeds vaker met een Teams-link?"
    ],
    "missions": [
      {
        "id": "n2-outlook-w5-m1",
        "title": "Praktijkproef 1: Postvak opschonen en phishing direct melden",
        "engine": "outlook",
        "briefing": "Start je baliedienst: meld de phishingmail direct als phishing en verplaats het geldige stagebericht naar map \"Stage\" met een opvolgvlag.",
        "hint": "Meld de phishingmail als phishing; klik op het bericht, zet Opvolgvlag aan en verplaats naar map Stage.",
        "checklist": [
          {
            "id": "c1",
            "label": "De phishingmail gerapporteerd"
          },
          {
            "id": "c2",
            "label": "Het stagebericht voorzien van een opvolgvlag"
          },
          {
            "id": "c3",
            "label": "Het stagebericht verplaatst naar map Stage"
          }
        ],
        "config": {
          "initialView": "mail",
          "checks": {
            "c1": {
              "type": "phishingReported",
              "emailId": "m2"
            },
            "c2": {
              "type": "emailFlagged",
              "emailId": "m1"
            },
            "c3": {
              "type": "emailInFolder",
              "emailId": "m1",
              "folder": "Stage"
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "miriam.balie@westpoortzorg.nl",
              "returnPath": "miriam.balie@westpoortzorg.nl",
              "subject": "Rooster ochtenddienst & BPV-evaluatie vrijdag",
              "body": "Goedemorgen! Wil je dit bericht in je map Stage bewaren en een opvolgvlag zetten zodat we vrijdag om 11:00 uur jouw voortgang bespreken?",
              "attachment": "Rooster_Week25.pdf",
              "isPhishing": false
            },
            {
              "id": "m2",
              "folder": "inbox",
              "from": "veiligheid@m365-balie-herstel.invalid",
              "returnPath": "bounce@evil-reset-box.invalid",
              "subject": "SPOED: Je balie-mailbox wordt over 30 minuten gewist!",
              "body": "Log onmiddellijk in via balie-herstel-check.invalid/wachtwoord en open de bijlage om je account actief te houden.",
              "attachment": "Bevestiging_Account.exe",
              "phishingLink": "balie-herstel-check.invalid/wachtwoord",
              "isPhishing": true
            }
          ],
          "completionSummary": "Alert gewerkt aan de balie! Door phishing direct te melden en stageberichten te ordenen houd je het postvak veilig en overzichtelijk."
        }
      },
      {
        "id": "n2-outlook-w5-m2",
        "title": "Praktijkproef 2: AVG-veilige klantenmail met bijlage en handtekening",
        "engine": "outlook",
        "briefing": "Stuur via \"+ Nieuwe e-mail\" een nieuwsbrief met onderwerp \"Balie-update\" via BCC, voeg de bijlage \"Balie_Update_Juni_2026.pdf\" toe en stuur een zakelijke handtekening mee.",
        "hint": "Vul BCC en Onderwerp in, klik op Bijlage toevoegen (\"Balie_Update_Juni_2026.pdf\") + Handtekening invoegen en klik op Verzenden.",
        "checklist": [
          {
            "id": "c1",
            "label": "Nieuwsbrief \"Balie-update\" AVG-veilig via BCC verzonden"
          },
          {
            "id": "c2",
            "label": "Bijlage én zakelijke handtekening meegestuurd in dezelfde e-mail"
          }
        ],
        "config": {
          "initialView": "compose",
          "enforceBccForExternal": true,
          "defaultAttachment": "Balie_Update_Juni_2026.pdf",
          "signature": "Met vriendelijke groet, Balie Westpoort",
          "checks": {
            "c1": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "balie"
            },
            "c2": {
              "type": "sentMail",
              "requireBcc": true,
              "subjectIncludes": "balie",
              "requireAttachment": true,
              "requireSignature": true
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "teamleider@westpoortzorg.nl",
              "returnPath": "teamleider@westpoortzorg.nl",
              "subject": "Verzoek: Balie-update sturen naar externe cliënten",
              "body": "Hoi, wil je vandaag de nieuwsbrief \"Balie-update\" sturen naar de externe cliënten? Let op de AVG: gebruik BCC zodat niemand elkaars e-mailadres ziet, voeg de bijlage toe en sluit af met je handtekening.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "completionSummary": "AVG-proof gemaild! Dankzij BCC, bijlage en een zakelijke handtekening lekken er geen klantadressen en kom je professioneel over."
        }
      },
      {
        "id": "n2-outlook-w5-m3",
        "title": "Praktijkproef 3: Klantgesprek met ruimte en Teams-link inplannen",
        "engine": "outlook",
        "briefing": "Plan op tabblad Agenda een \"Balieoverleg\" op een vrij tijdstip (niet 09:00) met een vergaderruimte én Teams-link.",
        "hint": "Agenda → titel \"Balieoverleg\", tijd 11:00, kies vergaderruimte, vink Teams-vergadering aan en sla op.",
        "checklist": [
          {
            "id": "c1",
            "label": "Balieoverleg conflict-vrij (niet 09:00) met vergaderruimte gepland"
          },
          {
            "id": "c2",
            "label": "Microsoft Teams-link toegevoegd voor hybride deelname"
          }
        ],
        "config": {
          "initialView": "calendar",
          "checks": {
            "c1": {
              "type": "eventScheduled",
              "titleIncludes": "balieoverleg",
              "requireRoom": true,
              "notTime": "09:00"
            },
            "c2": {
              "type": "eventScheduled",
              "titleIncludes": "balieoverleg",
              "requireRoom": true,
              "notTime": "09:00",
              "requireTeamsLink": true
            }
          },
          "emails": [
            {
              "id": "m1",
              "folder": "inbox",
              "from": "receptie@westpoortzorg.nl",
              "returnPath": "receptie@westpoortzorg.nl",
              "subject": "Inplannen Balieoverleg met klant",
              "body": "Kun je vandaag een Balieoverleg inplannen met een vergaderruimte én Teams-link? Let op: om 09:00 uur is de ochtendbriefing al bezet.",
              "attachment": "",
              "isPhishing": false
            }
          ],
          "events": [
            {
              "id": "ev1",
              "title": "Ochtendbriefing balie",
              "date": "2026-06-18",
              "time": "09:00",
              "room": "Spreekkamer A1",
              "teamsLink": false,
              "recurring": false,
              "attendees": "balie@westpoortzorg.nl"
            }
          ],
          "completionSummary": "Slim gepland! Door vrije tijd, ruimte en Teams-link direct te combineren voorkom je dubbele boekingen op de werkvloer."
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
