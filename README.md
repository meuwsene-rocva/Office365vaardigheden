# Microsoft 365 (Office 365) Studentvaardigheden — MBO Niveaus 1–4

**ROC van Amsterdam | Flevoland · MBO College Westpoort**

Een volledige, praktijkgerichte digitale lessenserie voor alle vier de MBO-niveaus (**Niveau 1 t/m 4**) waarin studenten **Microsoft 365** (in Nederland en oudere schoolteksten ook bekend als **Office 365**) leren beheersen door **echt te handelen** in realistische, interactieve HTML-oefengames.

- **Live omgeving (GitHub Pages):** <https://meuwsene-rocva.github.io/Office365vaardigheden/>
- **Doelgroep:** Studenten en docenten van MBO Niveau 1 (Entree), Niveau 2 (Basisberoepsopleiding), Niveau 3 (Vakopleiding) en Niveau 4 (Middenkaderopleiding).
- **Zero-build & 100% offline-geschikt:** Pure Vanilla HTML5, CSS3, ES2022 JavaScript en inline SVG — zonder externe CDN's, zonder buildstap en rechtstreeks te openen via GitHub Pages, **Canvas LMS (`<iframe>`)** én lokaal via **`file://`**.

---

## Naamgeving: Microsoft 365 (Office 365)

Microsoft gebruikt tegenwoordig officieel de naam **Microsoft 365**, terwijl de naam **Office 365** nog veel voorkomt in het Nederlandse onderwijs en in de naam van deze repository (`Office365vaardigheden`). In het lesmateriaal en de gebruikersinterface slaan we bewust de brug tussen beide benamingen: **Microsoft 365 (Office 365)**.

---

## Opbouw van de Lessenserie (MBO Niveaus 1–4)

De lessenserie bestaat uit **4 MBO-niveaus, 25 modules en 125 wekelijkse lessen van elk 90 minuten** (187,5 contacturen), met **375 unieke praktische HTML-game opdrachten**, **25 Week-5 Praktijkproeven** met printbaar A4 PDF-oefencertificaat én een **Vrije Oefenwerkplaats (Sandbox)** voor alle 8 simulatoren.

| MBO-niveau | Opleidingstype | Structuur | Aantal lessen | MBO Raad / DigComp 3.0 | Richtlijn |
|---|---|---|---:|---|---|
| **Niveau 1** | Entree | 1× **Basiscursus** (5 weken) | **5 × 90 min** | Niveau A (instap) | Microsoft Digital Literacy & basisvaardigheden |
| **Niveau 2** | Basisberoepsopleiding | 8 onderdelen × 5 weken | **40 × 90 min** | Niveau A → B | MOS Associate (basis) & dagelijkse werkplek |
| **Niveau 3** | Vakopleiding | 8 onderdelen × 5 weken | **40 × 90 min** | Niveau B (referentie) | Volledig MOS Associate + kern MOS Expert & Copilot |
| **Niveau 4** | Middenkaderopleiding | 8 onderdelen × 5 weken | **40 × 90 min** | Niveau B → C | MOS Expert (`MO-111`, `MO-211`), governance & AI-audit |
| **Totaal** | **Alle 4 MBO-niveaus** | **25 modules** | **125 × 90 min** | **17 actieve competenties** | **100% praktische HTML-games** |

### MBO Niveau 1 — 5-weekse Basiscursus (`basis`)

| Week | Les-ID | Thema | Praktijksimulator(s) |
|---:|---|---|---|
| 1 | `n1-basis-w1` | Aan de slag in Microsoft 365 & OneDrive (mappen, hernoemen, opslaan) | OneDrive & SharePoint |
| 2 | `n1-basis-w2` | Zakelijk Mailen & Veilig Online in Outlook (mail, bijlage, phishing) | Outlook |
| 3 | `n1-basis-w3` | Eerste Documenten in Word (opmaak, koppen, opsomming, tabel, PDF) | Word |
| 4 | `n1-basis-w4` | Samenwerken in Teams & Agenda (kanaal, thread-reactie, vergadering) | Teams |
| 5 | `n1-basis-w5` | Slim Overzicht & **Praktijkproef Basiscursus** (`=SOM`/`=GEMIDDELDE`, dia + certificaat ≥ 80%) | Excel + PowerPoint |

### MBO Niveaus 2, 3 en 4 — De 8 Canonieke Onderdelen (elk 5 weken)

Elk onderdeel doorloopt een vaste 5-weekse opbouw: **Week 1** (basis en oriëntatie) → **Week 2 t/m 4** (toepassen in realistische beroepscasussen) → **Week 5** (**Praktijkproef** met eindbeoordeling en PDF-certificaat bij ≥ 80%).

| # | Onderdeel (`slug`) | Simulator | Niveau 2 (A → B) | Niveau 3 (B — MOS Associate + kern Expert) | Niveau 4 (B → C — MOS Expert & Governance) |
|---:|---|---|---|---|---|
| 1 | **Microsoft Word** (`word`) | `word` | Documentopmaak, koppen, lijsten, tabellen, PDF | `MO-110`: stijlen, secties, inhoudsopgave, alt-tekst, opmerkingen, wijzigingen bijhouden, inspectie | `MO-111`: sjablonen, wildcard zoeken/vervangen, formuliervelden, afdruk samenvoegen, bronnen, beveiliging |
| 2 | **Microsoft Excel** (`excel`) | `excel` | Werkbladen, `SOM`/`GEMIDDELDE`/`MIN`/`MAX`, opmaak, sorteren, grafiek | `MO-210`: tabellen, `$`-verwijzingen, `ALS`/`AANTAL.ALS`/`SOM.ALS`/`VERT.ZOEKEN`, voorwaardelijke opmaak, grafieken | `MO-211`: `X.ZOEKEN`, `INDEX`/`VERGELIJKEN`, geneste `ALS`/`EN`/`OF`, `FILTER`/`SORTEREN`, draaitabellen + slicers, validatie, doelzoeken, beveiliging |
| 3 | **Microsoft PowerPoint** (`powerpoint`) | `powerpoint` | Basispresentatie, dia-indelingen, afbeeldingen, leesbare dia's | `MO-310`: diamodel, secties, SmartArt/tabellen/grafieken, uitlijnen/groeperen, alt-tekst, overgangen/animaties | `MO-310` gevorderd: maatwerk diamodellen, Zoom/hyperlinks, animatietijdlijn & paden, presentatorweergave, inspectie/export |
| 4 | **Microsoft Outlook** (`outlook`) | `outlook` | Zakelijke mail, bijlage, handtekening, afspraak plannen, phishing herkennen | `MO-400`: mappen/categorieën/regels, vergaderingen & ruimtes, contactgroepen, taken/opvolgvlaggen | `MO-400` gevorderd: gedeelde agenda's/postvakken, complexe regels, AVG BCC-audit, header-analyse & escalatie |
| 5 | **OneDrive & SharePoint** (`onedrive-sharepoint`) | `onedrive` | Uploaden, mappenstructuur, bestandsnamen, veilig link delen | Gedeelde bibliotheken, rechtenbeheer lezen/bewerken, versiegeschiedenis, prullenbak | SharePoint-sites, metadatakolommen, weergaven/filters, databeheerprocedures (1.3 C), externe gasten & AVG-audit |
| 6 | **Microsoft Teams** (`teams`) | `teams` | Team/kanaal kiezen, reageren in thread, deelnemen aan vergadering, bestanden openen | Kanalen structureren, `@vermeldingen`, aankondigingen, samenwerken in bestanden, vergadering + lobby/opname | Privékanalen & rechten, tabbladen/apps, schermdeel-hygiëne, breakout rooms, co-creatie & teambeheer (2.4 C) |
| 7 | **OneNote, Forms & Planner** (`onenote-forms-planner`) | `productivity` | Notitieblok bijhouden, basisformulier maken, takenbord bijwerken | OneNote secties/tags/vergadernotities, Forms met validatie & secties, Planner buckets/checklists/deadlines | Geïntegreerde projectworkflow: Forms met vertakkingslogica (`branching`), resultaatkoppeling, Planner-knelpunten, OneNote-kennisbank |
| 8 | **Veilig Werken, AVG & Copilot (AI)** (`veilig-ai`) | `security-ai` | Sterk wachtwoord/2FA, phishing/smishing herkennen, geen persoonsgegevens lekken, AI herkennen | AVG-anonimisering, auteursrecht/licenties, effectieve Copilot-prompts, AI-output controleren & labelen | Organisatiebrede AVG/cyber-casussen (4.1–4.2 C), MFA-push-moeheid, prompt-iteratie & hallucinatie-audit, collega's adviseren |

---

## Vaste Lesopbouw van 90 Minuten

Elke wekelijkse les volgt een heldere, tijdgebonden MBO-didactiek van exact **90 minuten** (`10 + 15 + 50 + 10 + 5 = 90 min`):

| Fase | Duur | Inhoud & werkvorm |
|---|---:|---|
| 1. **Start & Beroepscasus** | 10 min | Praktijksituatie uit de beroepspraktijk of BPV en activatie van voorkennis |
| 2. **Korte Uitleg & Werkplekcontext** | 15 min | Korte demo door de docent, vakbegrippen en koppeling met de Microsoft 365-werkplek |
| 3. **Praktische HTML-Game Opdrachten** | 50 min | Zelfstandig uitvoeren van 3 oplopende praktijkopdrachten (Week 5 Praktijkproef: 3–4 opdrachten) in de interactieve simulator |
| 4. **BPV-Reflectie & Bespreking** | 10 min | Nabespreking van veelgemaakte fouten en 2 concrete BPV-reflectievragen |
| 5. **Afronding & Voortgangsbewijs** | 5 min | Voortgang controleren, paspoort bijwerken en (bij ≥ 80% in de praktijkproef) PDF-certificaat opslaan voor Canvas |
| **Totaal** | **90 min** | **Volledige wekelijkse MBO-les** |

---

## 100% Praktische HTML-Games (Geen Passieve Meerkeuzequizzen)

Alle opdrachten in deze lessenserie zijn **echte handelingsgerichte HTML-games** — **geen** passieve meerkeuzequizzen of losse theoriepagina's:

- **8 authentieke Microsoft 365-simulatoren & Windows 11-bureaublad:** Studenten voeren daadwerkelijk acties uit op een nagebouwde lint-interface (*Ribbon*), rechtermuisknopmenu's, formulebalk met **Formule-IntelliSense & `fx`-assistent**, meervoudige werkbladen en bereik-slepen, Word **zwevende Mini-werkbalk**, spellingskronkels, liniaal en zichtbare A4-paginaverdeling, PowerPoint **Smart Guides**, dia-slepen en live `F5`-diavoorstelling met laserpointer, Outlook **adresboek-autocomplete**, `[Extern]`-mailtips, Planningsassistent en bijlage-voorvertoning, OneDrive/Verkenner bestandsvoorvertoning en cloudsync-status, Teams-kanalen, OneNote/Forms (met live vertakkingsvoorbeeld)/Planner-werkbank, en een **gesimuleerde Smartphone (Microsoft Authenticator)** + Copilot-brondocumentcontrole.
- **Levendige Windows 11-werkplek & Vrije Oefenwerkplaats (Sandbox + BPV-Stageproducten):** Inclusief **Windows 11 Snap-indelingen**, systeemvak, niet-blokkerende toast-meldingen, een **gedeeld Windows-klembord (`Alt+V`)** tussen apps, en een **Vrije Oefenwerkplaats (`les.html?sandbox=<app>`)** met speciale **`BPV-Stageproduct`**-sjablonen (`&preset=bpv`) en een **printbare 1-pagina A4 BPV-transferkaart** voor het stagegesprek.
- **Modulaire MBO-Sectordomeinen (Westpoort-profielen — `js/sector-profiles.js`):** Studenten en docenten kunnen optioneel kiezen tussen *Algemeen MBO (Standaard)*, *Techniek & Logistiek*, *Zorg & Welzijn*, *Economie, Retail & Administratie* en *ICT & Creatieve Industrie* voor herkenbare stagecontext, BPV-reflectievragen en Sandbox-sjablonen met behoud van exact dezelfde `814` validatieregels.
- **Nederlandse én Engelse Excel-formules:** De Excel-simulator accepteert zowel Nederlandse (`=SOM(...)`, `=ALS(C2>=5,5;"Voldoende";"Onvoldoende")`, `=VERT.ZOEKEN(...)`, `=X.ZOEKEN(...)`, `=FILTER(...)`) als Engelse functies (`=SUM(...)`, `=IF(...)`, `=VLOOKUP(...)`, `=XLOOKUP(...)`) en controleert op formule-AST-niveau zodat hardgecodeerde eindgetallen worden herkend en afgekeurd.
- **Directe onderwijskundige vakfeedback, Werkplekterugkoppeling (`375/375`) & Werkpleknorm-vergelijking:** Elke foutieve of onveilige actie verhoogt de foutenteller en legt direct in helder MBO-Nederlands uit *waarom* een handeling onjuist of onveilig is. Alle `375` opdrachten (Week 1 t/m 5) sluiten af met een beroepsspecifieke samenvatting van het voorkomen werkplekrisico, en het terugblikpaneel vergelijkt de eigen uitvoering met de **zakelijke werkpleknorm (BPV)**.
- **Inclusiviteit, leesondersteuning & toegankelijkheid (WCAG 2.1 AA):** Lokale `nl-NL` **Voorleesknop** (*Web Speech API*, 0 externe diensten), **Leescomfort-menu** (*Grotere tekst* & *Dyslexievriendelijk lezen* zonder de Office-simulatoren of A4-PDF's te verstoren), inklapbare zijbalk (*Meer schermruimte*), **Visuele Spotlight** (*Wijs aan in het lint* in Oefenmodus), interactieve **Sneltoetsenkaart (`?`)**, tussentijds opslaan binnen een les + offline JSON-voortgangsback-up, uitschakelbare Web Audio-feedback en volledige toetsenbord- én iPad/touch-ondersteuning (klikdoelen ≥ 44×44 px).

---

## Kaders & Kwaliteitsverantwoording (MOS, MS Learn, DigComp 3.0 & MBO Raad 3.1)

De inhoud is opgebouwd vanuit officiële internationale en Nederlandse MBO-standaarden:

- **Microsoft Office Specialist (MOS):** `MO-110` (Word Associate), `MO-111` (Word Expert), `MO-210` (Excel Associate), `MO-211` (Excel Expert), `MO-310` (PowerPoint Associate) en `MO-400` (Outlook).
- **Microsoft Learn:** *Productivity & Collaboration Solutions in Microsoft 365*, *Get started with Microsoft Teams for Education*, *Work smarter with Copilot across your Microsoft 365 apps* en *Microsoft Digital Literacy* (instapbasis voor Niveau 1).
- **DigComp 3.0 (JRC, 5e editie 2025, incl. errata 27 januari 2026) & MBO Raad Servicedocument Digitale vaardigheden 3.1 (mei 2026):**
  - Verankert de MBO-niveaus **A** (Niveau 1–2), **B** (referentieniveau Niveau 3–4) en **C** (verdieping en regie op Niveau 4).
  - Dekt alle **17 actieve MBO-competenties** over de 5 competentiegebieden:
    1. *Informatie- en datageletterdheid:* `1.1`, `1.2`, `1.3`
    2. *Communicatie en samenwerking:* `2.1`, `2.2`, `2.4`, `2.6`
    3. *Digitale contentcreatie:* `3.1`, `3.2`, `3.3`
    4. *Veiligheid:* `4.1`, `4.2`, `4.4`
    5. *Digitale wendbaarheid:* `5.1`, `5.2`, `5.3`, `5.4`
  - **Let op (`nvt`-competenties):** Conform *MBO Raad Servicedocument 3.1* (p. 11) zijn vier DigComp-competenties — *Actief burgerschap*, *Digitaal gedrag* (waarbij nettiquette wel is verweven in `2.2` en `2.4`), *Computational thinking & programmeren* en *Bevorderen van welzijn* — expliciet aangemerkt als **`nvt`** voor het algemene MBO-beroepsprofiel en daarom niet als lesdoel opgenomen.
  - **CC BY 4.0-richtlijn DigComp 3.0:** Op dit aangepaste onderwijsmateriaal wordt conform de JRC-gebruiksvoorwaarden geen EU-embleem geplaatst.

---

## Gebruik: GitHub Pages, Canvas LMS & Offline (`file://`)

### 1. Online via GitHub Pages
Open het centrale keuzeportaal op:
<https://meuwsene-rocva.github.io/Office365vaardigheden/>

| Pagina | Functie |
|---|---|
| `index.html` | Centraal keuzeportaal voor MBO Niveau 1–4, **Adaptieve 15-Minuten Instapscan & MBO-Keuzedeelkoppeling** (incl. 1-pagina A4 SLB-advieskaart), **Westpoort-sectordomein**, applicatie- & statusfilters, conceptopslag (*Concept · Hervat*), Vrije Oefenwerkplaats + **BPV-Stageproducten**, JSON-back-up en printbaar 1-pagina A4 **Voortgangspaspoort** |
| `docent.html` | **Docentenhandleiding** met alle 125 lesplannen van 90 min, directe **`Variant B (Herkansing)`**-startknoppen op alle 25 Week-5 kaarten, **90-min Digibord-lesklok** (met 1-klik leskoppeling), Vrije Oefenwerkplaats + BPV-Stageproducten & sectordomein, MOS/DigComp 3.0-matrix, **Offline Klasoverzicht + Knelpuntendiagnose + Excel-CSV-export** en **Didactisch Implementatieplan & Pariteitscyclus** |
| `embed.html` | **Canvas LMS Embed-generator**: 1-klik kopieerbare `<iframe>`-code (met optioneel sectordomein & Week-5 **Variant A/B** herkansingskeuze), kant-en-klare **Canvas-opdrachttekst (HTML)**, **5-Weken Modulepakket**, live voorbeeld én **directe deellink + 100% lokaal gegenereerde inline SVG QR-code** |
| `les.html?id=<lessonId>` | Universele les- en gamespeler (ondersteunt `&embed=true`, `&embed=1`, `&lock=1`, `&mode=independent`, `&sector=<slug>`, `&variant=B` voor alle 25 Week-5 herkansingen én `les.html?sandbox=<app>&preset=bpv`) |
| `lessen/niveau-1/week-{1..5}.html` & `lessen/niveau-{2,3,4}/<onderdeel>/week-{1..5}.html` | **125 vergrendelde zelfstandige lesbestanden** zonder navigatielinks naar andere opdrachten |
| [`OPTIMALISATIEPLAN.md`](OPTIMALISATIEPLAN.md) | **Kritische Evaluatie, Didactisch Implementatieplan & Meerfasen-Roadmap** (toetsing aan alle gebruikerswensen, afgeronde Fase 1, Fase 2 & Fase 3 en MBO N1–N4 periode-uitrol) |
| [`ONDERHOUDSGIDS.md`](ONDERHOUDSGIDS.md) | **Halfjaarlijkse Open-Source Pariteitscyclus & ROC Fork-Handleiding** (M365 Education/MOS/DigComp 3.0-checklist en adoptiegids voor andere mbo-instellingen conform `LICENSE`) |

### 2. Insluiten in Canvas LMS (`<iframe>`) & PDF-oefencertificaat (≥ 80%)
1. Open `embed.html`, selecteer het gewenste niveau, onderdeel en de week, en kopieer de gegenereerde `<iframe>`-code (of klik op *Kopieer met Canvas-opdrachttekst (HTML)*; standaard verwijst Variant A naar `lessen/.../week-N.html?embed=true`, en voor een Week-5 herkansing schakel je desgewenst naar **Variant B** via `les.html?...&variant=B`).
2. Plak de code in de HTML-weergave van een Canvas-pagina of -opdracht.
3. De lespagina herkent automatisch zowel `?embed=true` / `?embed=1` als `window.self !== window.top`, verbergt de portaalnavigatie en vergrendelt de student binnen die ene weekopdracht.
4. `SafeStorage` (`js/storage.js`) vangt `SecurityError` in streng gesandboxte Canvas-iframes automatisch op met een veilige in-memory fallback.
5. Zodra een student alle opdrachten afrondt met een score van **≥ 80%**, wordt het **Oefencertificaat / Voortgangsbewijs** (met naamveld, optioneel sectordomein/Variant B en ROC van Amsterdam-huisstijl; intern onderwijsbewijs, geen officieel MOS-certificaat) vrijgegeven om via **Printen / Opslaan als PDF** in Canvas in te leveren.

### 3. Direct offline gebruiken (`file://`)
1. Download deze repository als ZIP (of kloon met `git clone`) en pak het archief uit.
2. Dubbelklik rechtstreeks op `index.html`, `docent.html`, `embed.html` of een willekeurig lesbestand in `lessen/`.
3. Doordat alle scripts klassieke relatieve `<script src="...">`-paden gebruiken zonder ES-module-imports of `fetch()`-aanroepen, werkt het volledige pakket zonder webserver en zonder internetverbinding.

---

## Projectstructuur & Huisstijl

- **Huisstijl ROC van Amsterdam | Flevoland · MBO College Westpoort:** Primair rood `#ED1A3B`, antraciet `#1B1918`, achtergrond `#F4F5F7`, gecombineerd met herkenbare Microsoft 365 Fluent-accentkleuren per app (inline SVG, geen externe afbeeldingen).
- **Evaluatie, Implementatiegids & Onderhoud:** Zie [`OPTIMALISATIEPLAN.md`](OPTIMALISATIEPLAN.md) voor het MBO N1–N4 implementatieplan en [`ONDERHOUDSGIDS.md`](ONDERHOUDSGIDS.md) voor de halfjaarlijkse pariteitscyclus en ROC fork-handleiding.

```text
Office365vaardigheden/
├── LICENSE                       # Gecombineerde open-sourcelicentie (MIT + CC BY 4.0 + uitsluitingen)
├── OPTIMALISATIEPLAN.md          # Kritische evaluatie, MBO-implementatieplan & Fase 1–3 roadmap
├── ONDERHOUDSGIDS.md             # Halfjaarlijkse pariteitscyclus & ROC Fork-/adoptiehandleiding
├── index.html                    # Centraal Keuzeportaal (Niveau 1–4, Instapscan, Sandbox, Back-up + A4 Paspoort)
├── les.html                      # Universele 90-min les- en gamespeler (+ Variant B & Vrije Oefenwerkplaats)
├── docent.html                   # Docentenhandleiding (125 lesplannen, Digibord-klok, Matrix & Klasoverzicht)
├── embed.html                    # 1-klik Canvas LMS <iframe>-generator + Canvas-HTML, Variant A/B & SVG QR-code
├── css/                          # ROCvA design tokens, portaal, gameschil en simulatorstijlen
├── assets/                       # Inline SVG ROCvA-logo en Microsoft 365 app-iconen
├── js/
│   ├── storage.js                # SafeStorage (localStorage, leescomfort, conceptopslag, back-up + fallback)
│   ├── qr-svg.js                 # Pure vanilla JS ISO/IEC 18004 inline SVG QR-codegenerator (100% offline)
│   ├── curriculum-index.js       # Metadata voor alle 4 niveaus, 25 modules en 125 lessen
│   ├── sector-profiles.js        # 5 Westpoort MBO-sectordomeinen (Fase 2, 100% offline)
│   ├── instapscan.js             # Adaptieve 15-minuten Instapscan & MBO-keuzedeelkoppeling (Fase 3)
│   ├── exam-variants.js          # Parallelle Variant-B datasets voor alle 25 Week-5 Praktijkproeven (Fase 3)
│   ├── game-core.js              # Gedeelde 90-min lesschil, Windows 11-werkplek, Sandbox, spraak & PDF-bewijs
│   ├── portal.js                 # Controllers voor index.html, docent.html en embed.html
│   ├── engines/                  # 8 interactieve Microsoft 365-simulatoren + NL/EN Excel-formule-engine
│   └── data/                     # 25 lesdatapakketten (125 lessen, 375 praktijkopdrachten, 814 regels)
├── lessen/                       # 125 vergrendelde standalone HTML-lesbestanden (Canvas & file://)
├── scripts/
│   └── parity-check.mjs          # Zero-dependency halfjaarlijkse pariteits- & integriteitscontrole (Node CLI)
└── tests/
    ├── unit/                     # Node unit- en inhoudsintegriteitstests (node --test)
    └── e2e/                      # Playwright Chromium end-to-end tests (Python 3)
```

---

## Juridische status, Licentie, Merken & Privacy

### Onafhankelijk onderwijsproject & merkdisclaimer
Dit project is een **onafhankelijk, niet-commercieel onderwijsinitiatief** voor het mbo. Het is **niet** verbonden aan, gesponsord door, geautoriseerd door of onderschreven door Microsoft Corporation. *Microsoft*, *Microsoft 365*, *Office 365*, *Windows*, *Word*, *Excel*, *PowerPoint*, *Outlook*, *OneDrive*, *SharePoint*, *Microsoft Teams*, *OneNote*, *Microsoft Forms*, *Microsoft Planner*, *Microsoft Copilot* en *Microsoft Office Specialist (MOS)* zijn (geregistreerde) handelsmerken van Microsoft Corporation. Alle simulatoren zijn volledig eigen educatieve HTML/CSS/JS-nabootsingen en bevatten geen Microsoft-broncode.

### Oefencertificaat / Voortgangsbewijs (geen officieel MOS-certificaat)
De printbare PDF-bewijzen in deze omgeving (*Voortgangspaspoort*, *Instapscan-advieskaart*, *BPV-transferkaart*, *Oefencertificaat Praktijkproef* en *Voortgangsbewijs*) zijn uitsluitend **interne oefen- en voortgangsbewijzen** voor gebruik binnen het onderwijs (zoals Canvas LMS en het BPV-dossier). Zij vormen **geen** officieel *Microsoft Office Specialist (MOS)*-certificaat en geen erkend examenbewijs.

### Bronvermelding DigComp 3.0 & MBO Raad 3.1
- **DigComp 3.0:** Gebaseerd op *DigComp 3.0: The Digital Competence Framework for Citizens* (Europese Commissie, Joint Research Centre (JRC), 5e editie, 2025, incl. errata 27 januari 2026), gelicentieerd onder [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Conform de JRC-richtlijnen wordt op dit aangepaste lesmateriaal geen EU-embleem geplaatst.
- **MBO Raad 3.1:** Aangepast voor het Nederlandse mbo volgens *MBO Raad / btg ICT & CI — Servicedocument Digitale vaardigheden in alle mbo-beroepen* (versie 3.1, mei 2026).

### Privacy, AVG & gesimuleerde AI
- **100% lokaal op het apparaat van de student:** Deze trainingsomgeving is volledig statisch, gebruikt geen cookies, trackers, analytics of externe servers, en verzendt geen persoonsgegevens over het netwerk.
- **Lokale opslag (`localStorage`):** De door de student ingevulde naam, instapscan-resultaten en behaalde lesvoortgang worden uitsluitend lokaal in de browser opgeslagen (of tijdelijk in het werkgeheugen binnen streng gesandboxte Canvas-iframes) en zijn op elk moment te wissen via **Voortgang wissen**.
- **Fictieve casusdata & deterministische AI-simulatie:** Alle namen, e-mailadressen en documenten in de opdrachten zijn volledig fictief. De Copilot-opdrachten zijn vooraf gescripte educatieve simulaties zonder verbinding met een echt AI-model.

### Open-sourcelicentie (`LICENSE`)
- **Broncode:** gelicentieerd onder de **MIT-licentie** (zie [`LICENSE`](LICENSE)).
- **Lesmateriaal, opdrachten & documentatie:** gelicentieerd onder **Creative Commons Naamsvermelding 4.0 Internationaal (CC BY 4.0)** (zie [`LICENSE`](LICENSE)).
- **Uitsluitingen:** Handelsmerken en productnamen van Microsoft Corporation én de naam, logo's en huisstijl van **ROC van Amsterdam | Flevoland · MBO College Westpoort** vallen buiten de open licentie. Andere scholen die deze repository forken of hergebruiken, volgen de stappen in [`ONDERHOUDSGIDS.md`](ONDERHOUDSGIDS.md) om de ROCvA-logo's en -vermeldingen te vervangen door hun eigen instellingsgegevens (met behoud van bronvermelding).

---

## Verificatie & Testcommando's (Ontwikkelomgeving)

Voer de verificatie uit vanuit de hoofdmap van de repository:

```bash
# 1. Halfjaarlijkse pariteits- & integriteitscontrole (Node v22+, zero-dependency)
node scripts/parity-check.mjs

# 2. Unit- en curriculumintegriteitstests (Node v22+)
node --test tests/unit/*.mjs

# 3. JavaScript lintcontrole (ESLint v10 zero-dependency flat config)
npx eslint js/ assets/ tests/unit/

# 4. End-to-end browsertests met Playwright Chromium (Python 3)
/opt/pyenv/shims/python3 -m unittest discover -s tests/e2e
# of, indien aanwezig:
/opt/pyenv/shims/python3 tests/e2e/run_e2e.py
```

> **Belangrijke waarschuwing voor Playwright E2E-tests:**
> Gebruik **NOOIT** `/opt/pipx/bin/pytest` voor de Playwright-tests! De pipx-installatie draait in een geïsoleerde virtual environment (`/opt/pipx/venvs/pytest/bin/python`) zonder `playwright` en faalt met `ModuleNotFoundError: No module named 'playwright'`. Gebruik altijd `/opt/pyenv/shims/python3` (Python 3.12 met vooraf geïnstalleerde `playwright` en Chromium).
