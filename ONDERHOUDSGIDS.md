# Onderhoudsgids, Halfjaarlijkse Pariteitscyclus & ROC Fork-Handleiding

**Microsoft 365 (Office 365) Studentvaardigheden — MBO Niveaus 1–4**  
**ROC van Amsterdam | Flevoland · MBO College Westpoort**

Deze handleiding borgt de duurzame kwaliteit, actualiteit en open-source herbruikbaarheid van de volledige trainingsomgeving (**4 MBO-niveaus · 25 modules · 125 lessen van 90 minuten · 375 praktische HTML-opdrachten · 814 validatieregels · 25 parallelle Week-5 Variant-B herkansingen · Adaptieve 15-Minuten Instapscan · 8 Microsoft 365-simulatoren**).

---

## 1. Halfjaarlijkse Open-Source Pariteits- & Kwaliteitscyclus

Aan het begin van elk schoolsemester (**augustus** vóór Periode 1 en **januari** vóór Periode 3) voert het beheerteam een vaste pariteitscontrole uit in vier stappen.

### Stap 1A — Pariteit met Microsoft 365 Education (NL-interface)

Controleer de Nederlandstalige Microsoft 365 Education-omgeving (desktop én web) tegen de 8 simulatoren in `js/engines/` en de 25 lesdatapakketten in `js/data/`:

| Onderdeel | Simulatorbestand | Aandachtspunten bij halfjaarlijkse controle |
|---|---|---|
| **Microsoft Word** | `js/engines/engine-word.js` | Lintnamen (*Start*, *Invoegen*, *Indeling*, *Verwijzingen*, *Controleren*, *Beeld*), kopstijlen (`Kop 1`/`Kop 2`), alt-tekst, *Wijzigingen bijhouden* en *Document controleren*. |
| **Microsoft Excel** | `js/engines/engine-excel.js` & `js/engines/excel-formula.js` | Nederlandse én Engelse functienamen (`SOM`/`SUM`, `ALS`/`IF`, `VERT.ZOEKEN`/`VLOOKUP`, `X.ZOEKEN`/`XLOOKUP`, `FILTER`, `SORTEREN`), puntkomma/komma-notatie, draaitabellen met slicers, gegevensvalidatie en doelzoeken. |
| **Microsoft PowerPoint** | `js/engines/engine-powerpoint.js` | *Diamodel*, dia-indelingen, *SmartArt*, *Overzichtszoom*, animatietijdlijn & bewegingspaden, alt-tekst, presentatorweergave en `F5`-diavoorstelling. |
| **Microsoft Outlook** | `js/engines/engine-outlook.js` | Aansluiting op **Nieuwe Outlook voor Windows & Web**: `+ Nieuwe e-mail`, `Aan`/`CC`/`BCC`, `[Extern]`-waarschuwing, *Planningsassistent*, *Regels*, *Personen* (*Contactgroep maken*), *Taken* en header-analyse / phishing melden. |
| **OneDrive & SharePoint** | `js/engines/engine-onedrive.js` | Mappenstructuur, bestandsnaamhygiëne, deeldialoog (*Alleen binnen organisatie* vs. openbare link), *Versiegeschiedenis*, *Prullenbak*, SharePoint-metadatakolommen en gasttoegang. |
| **Microsoft Teams** | `js/engines/engine-teams.js` | Aansluiting op **Nieuwe Teams**: standaard- vs. privékanalen, thread-reacties, aankondigingen, `@vermeldingen`, tabblad *Bestanden*, vergaderlobby, opname-toestemming en venster vs. volledig scherm delen. |
| **OneNote, Forms & Planner** | `js/engines/engine-productivity.js` | OneNote-secties/tags/vergadernotities, Forms met *Vereist*, validatie, vertakkingslogica (*Vertakking*) en organisatiedeeloptie, en Planner-buckets/checklists/deadlines. |
| **Veilig Werken, AVG & Copilot (AI)** | `js/engines/engine-security-ai.js` | MFA/Microsoft Authenticator (incl. push-moeheid), AVG-persoonsgegevens anonimiseren, phishing-/smishing-signalen, **Microsoft 365 Copilot** promptopbouw (*Doel + Context + Bron + Verwachting*), factcheck op hallucinaties en AI-herkomstlabel. |

### Stap 1B — Pariteit met MOS, Microsoft Learn, DigComp 3.0 & MBO Raad 3.1

1. **Microsoft Office Specialist (MOS):** Controleer de actuele examendoelen van `MO-110`, `MO-111`, `MO-210`, `MO-211`, `MO-310` en `MO-400` en de bijbehorende Microsoft Learn-modules (*Microsoft Digital Literacy*, *Microsoft 365 Productivity*, *Teams for Education*, *Microsoft 365 Copilot*).
2. **DigComp 3.0 & MBO Raad Servicedocument 3.1:**
   - Controleer of de Europese Commissie / JRC nieuwe errata op *DigComp 3.0 (5e editie, 2025)* heeft gepubliceerd of dat de MBO Raad / btg ICT & CI een update van *Servicedocument Digitale vaardigheden in alle mbo-beroepen (versie 3.1, mei 2026)* heeft uitgebracht.
   - Verifieer dat exact de **17 actieve MBO-competenties** (`1.1`, `1.2`, `1.3`, `2.1`, `2.2`, `2.4`, `2.6`, `3.1`, `3.2`, `3.3`, `4.1`, `4.2`, `4.4`, `5.1`, `5.2`, `5.3`, `5.4`) dekkend blijven in `docent.html` en `js/data/*.js`.
   - Verifieer dat de vier door de MBO Raad voor het algemene mbo-beroepsprofiel als `nvt` aangemerkte competenties (*Actief burgerschap*, *Digitaal gedrag*, *Computational thinking & programmeren* en *Bevorderen van welzijn*) niet als lesdoel worden toegevoegd, en dat nergens een officieel EU-embleem wordt geplaatst.
3. **MBO-Keuzedelen & Instapscan (`js/instapscan.js`):** Controleer of de adviesdrempels voor *Keuzedeel Digitale Vaardigheden Basis* en *Keuzedeel Digitale Vaardigheden Gevorderd* nog aansluiten bij het actuele kwalificatiedossier en de keuzedeelcode van de eigen opleiding.

### Stap 1C — Parallelle Praktijkproeven Variant A & Variant B (`js/exam-variants.js`)

- Alle `25` Week-5 Praktijkproeven beschikken naast de standaard **Variant A** over een gelijkwaardige **Variant B** (`?variant=B`) met nieuwe datasets, bedrijven, afzenders, getallen en casussen bij **exact identieke** MOS- en MBO Raad 3.1-validatieregels.
- Wanneer een Week-5 praktijkproef in `js/data/*.js` wordt bijgewerkt, controleer dan direct de corresponderende invoer in `js/exam-variants.js` zodat de check-ID's, regeltypes en Excel-uitkomsten synchroon blijven.
- Voer na iedere wijziging direct `node scripts/parity-check.mjs` en `node --test tests/unit/*.mjs` uit om de wiskundige oplosbaarheid van alle Variant-B Excel-toetsen en de 0%-startscore van alle `75` Variant-B opdrachten te bevestigen.

### Stap 1D — Verplichte Geautomatiseerde Kwaliteitsstraat vóór Publicatie

Voer voor elke semesterrelease of pull request onderstaande vier commando's uit vanuit de hoofdmap van de repository. Alle vier moeten foutloos slagen (`exit 0`):

```bash
# 1. Halfjaarlijkse pariteits- & integriteitscontrole (zero-dependency Node CLI)
node scripts/parity-check.mjs

# 2. Statische JavaScript-kwaliteitscontrole (0 fouten, 0 waarschuwingen)
npx eslint js/ assets/ tests/unit/

# 3. Volledige Node unit- en curriculumtestbank
node --test tests/unit/*.mjs

# 4. End-to-end browsertests met Playwright Chromium (Python 3 — nooit pipx pytest!)
/opt/pyenv/shims/python3 tests/e2e/run_e2e.py
```

Controleer daarnaast bij UI- of printwijzigingen de vaste A4-printpaginabudgetten in Chromium Print-to-PDF:
- **Voortgangspaspoort (`index.html`):** exact **1 A4-pagina**
- **Instapscan SLB- & Keuzedeeladvies (`index.html` → Print advies):** exact **1 A4-pagina**
- **Oefencertificaat / Voortgangsbewijs (`les.html` Variant A & Variant B):** exact **1 A4-pagina**
- **BPV-Transferkaart (`les.html?sandbox=<app>&preset=bpv` → Print BPV-kaart):** exact **1 A4-pagina**
- **Docentenhandleiding gefilterd (`docent.html`):** compact zonder weeskoppen (**≤ 9 A4-pagina's**)
- **Canvas LMS Embed-generator (`embed.html`):** compact printoverzicht incl. QR-code (**≤ 3 A4-pagina's**)

---

## 2. ROC Fork- & Adoptiehandleiding (Voor Andere MBO-Instellingen)

Deze trainingsomgeving is doelbewust gebouwd als een **100% statisch, zero-build en offline-geschikt open-sourcepakket** zodat elk ROC, mbo-college of onderwijsteam de lessenserie direct kan forken, aanpassen aan de eigen huisstijl en publiceren op een eigen GitHub Pages-domein, schoolserver of Canvas LMS.

### Stap 2A — Forken en GitHub Pages activeren

1. Klik op GitHub op **Fork** om een eigen kopie onder de GitHub-organisatie van jouw onderwijsinstelling aan te maken.
2. Activeer in je eigen fork **Settings → Pages → Build and deployment**:
   - **Source:** *Deploy from a branch*
   - **Branch:** `main`, map `/ (root)`
3. Behoud het lege bestand `.nojekyll` in de hoofdmap zodat statische bestanden rechtstreeks zonder Jekyll-verwerking worden geserveerd.
4. De training werkt direct op `https://<jouw-organisatie>.github.io/<jouw-repo>/`, in **Canvas LMS (`embed.html`)** én volledig offline door de map lokaal te openen via `file://`.

### Stap 2B — Verplichte Licentie-, Bronvermeldings- & Merknaleving (`LICENSE`)

De repository hanteert een gecombineerde open-sourcelicentie met strikte merk- en huisstijlafspraken (zie [`LICENSE`](LICENSE)):

1. **Programmacode (`MIT License`):** Behoud het bestand `LICENSE` en de MIT-copyrightvermelding bij hergebruik of aanpassing van HTML, CSS, JavaScript en testscripts.
2. **Lesmateriaal & documentatie (`CC BY 4.0`):** Vermeld zichtbaar de oorspronkelijke bron, voeg een link toe naar <https://creativecommons.org/licenses/by/4.0/> en geef kort aan welke aanpassingen jouw instelling heeft doorgevoerd (bijvoorbeeld in de footer en `README.md`).
3. **Verplichte vervanging van naam, logo's en huisstijl van ROC van Amsterdam | Flevoland:**
   De naam **ROC van Amsterdam | Flevoland**, **MBO College Westpoort** en de bijbehorende logo's en zegels vallen **uitdrukkelijk buiten** de MIT- en CC BY 4.0-licentie. Vervang deze vóór externe publicatie door je eigen instellingsgegevens op onderstaande vijf plekken:

| Bestand(en) | Wat aanpassen voor jouw eigen ROC / school |
|---|---|
| `css/tokens.css` | Pas de merkkleuren aan (zoals `--roc-red`, `--roc-red-hover`, `--roc-anthracite`, `--roc-bg`). Bewaak altijd WCAG 2.1 AA kleurcontrast (`≥ 4.5:1` voor normale tekst). |
| `assets/rocva-icons.js` | Vervang de inline SVG-functies `rocvaLogo`, `rocvaMark`, `rocvaSeal` en `rocvaHeroGraphic` door het eigen inline SVG-beeldmerk (gebruik nooit externe afbeeldings-URL's of `url(#)`-verwijzingen die offline kunnen breken). |
| `index.html`, `docent.html`, `embed.html`, `les.html` | Werk de instellingsnaam bij in `<title>`, hero-teksten, het Voortgangspaspoort en de paginavoet, met behoud van de CC BY 4.0-bronvermelding. |
| `js/portal.js` & `js/game-core.js` | Werk de instellingsnaam bij in het A4-oefencertificaat, de A4-instapscankaart en de BPV-transferkaart. |
| `js/sector-profiles.js` | *(Optioneel)* Pas de voorbeeld-leerbedrijven en sectorprofielen aan op de opleidingen en regio van jouw eigen mbo-college, met behoud van `algemeen` als standaardprofiel. |

4. **Verplichte juridische en privacy-waarborgen die behouden moeten blijven:**
   - **Microsoft-onafhankelijkheidsdisclaimer:** Vermeld altijd dat de training een onafhankelijk onderwijsinitiatief is en niet verbonden aan, gesponsord door of onderschreven door Microsoft Corporation.
   - **Geen officieel MOS-certificaat:** Behoud op elk printbaar certificaat, paspoort en adviesoverzicht de vermelding dat het een schoolintern oefen- en voortgangsbewijs is en geen officieel *Microsoft Office Specialist (MOS)*-certificaat.
   - **DigComp 3.0 zonder EU-embleem:** Plaats conform de JRC CC BY 4.0-voorwaarden geen officieel EU-embleem op aangepast onderwijsmateriaal.
   - **100% lokale privacy (AVG):** Voeg geen externe trackers, cookies, CDN-scripts of analytics toe; als een instelling eigen serverkoppelingen bouwt, valt dat onder een eigen AVG-verwerking en DPIA.

### Stap 2C — Eigen Sectordomeinen of Herkansingsvarianten Uitbreiden

- **Nieuw sectordomein toevoegen:** Voeg een object toe aan `SECTOR_PROFILES` in `js/sector-profiles.js` met een korte `id`, `label`, `accent` (WCAG AA-contrast), `badge`, `context` (per app-engine) en `bpvQuestion`. De bestaande `814` validatieregels en alle `125` vergrendelde bestanden in `lessen/` blijven volledig intact.
- **Extra herkansingsset beheren:** Breid `VARIANT_B_LESSONS` in `js/exam-variants.js` uit of actualiseer bestaande Week-5 datasets met behoud van exact dezelfde `checklist`-ID's en `config.checks`-regeltypes.
- **Verificatie na aanpassing:** Draai altijd `node scripts/parity-check.mjs`, `npx eslint js/ assets/ tests/unit/` en `node --test tests/unit/*.mjs` voordat je naar je eigen `main`-branch pusht.

---

## 3. Halfjaarlijks Pariteits- & Release-Logboek

Gebruik onderstaande tabel om elke uitgevoerde halfjaarlijkse pariteitscontrole vast te leggen:

| Semester | Datum | M365 Education UI | MOS / DigComp 3.0 / MBO Raad 3.1 | `parity-check.mjs` | ESLint / Unit / E2E | Beheerder / Team |
|---|---|---|---|---|---|---|
| 2026–2027 (S1 · Fase 3) | 2026-12-28 | Alle 8 simulatoren geverifieerd tegen M365 Education NL (incl. Nieuwe Outlook, Nieuwe Teams, Copilot) | `MO-110/111/210/211/310/400`, DigComp 3.0 (2025 + errata jan 2026), MBO Raad 3.1 (17 actieve competenties) | PASS (100%) | ESLint 0/0 · Unit 100% · E2E 253/253 PASS | ROCvA MBO College Westpoort |
