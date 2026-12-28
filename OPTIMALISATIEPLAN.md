# Kritische Evaluatie, Optimalisatie & Meerfasenplan — Microsoft 365 (Office 365) Studentvaardigheden

**Instelling:** ROC van Amsterdam | Flevoland · MBO College Westpoort  
**Bereik:** MBO Niveaus 1 t/m 4 · 25 modules · 125 lessen van 90 minuten · 375 praktische opdrachten · 8 interactieve simulatoren + Vrije Oefenwerkplaats  
**Kaders:** Microsoft Office Specialist (MOS), Microsoft Learn, DigComp 3.0 (Europese Commissie / JRC, CC BY 4.0) & MBO Raad Servicedocument 3.1 (17 actieve competenties)

---

## 1. Kritische Evaluatie tegen Alle Gebruikerswensen

Voor Ronde 10 is het volledige platform — alle 125 lespakketten, 375 praktijkopdrachten, 814 validatieregels, 8 Microsoft 365-simulatoren, de Vrije Oefenwerkplaats (`?sandbox=`), het gedeelde Windows 11-klembord, het keuzeportaal, de docentenhandleiding, de Canvas LMS embed-generator en de open-sourcelicentie — forensisch getoetst aan **alle oorspronkelijke én aanvullende gebruikerswensen**.

### 1A. Evaluatiematrix per Gebruikerswens

| # | Gebruikerswens | Status vóór Ronde 10 | Gevonden Aandachtspunten in Kritische Audit | Status na Fase 1 (Ronde 10) |
|---:|---|---|---|---|
| 1 | **Volledige lessenserie voor alle 4 MBO-niveaus** (Niveau 1: 5 weken basiscursus; Niveau 2, 3 en 4: 8 onderdelen × 5 weken × 90 min = 25 modules, 125 lessen, 187,5 lesuur) | Sterk fundament aanwezig (`125` lessen, `375` unieke leerdoelen, vaste `10+15+50+10+5 min` opbouw) | `27` van de `125` lessen hadden 2 i.p.v. 3 `spiekbriefje`-tips; `8` paren hadden overlappende tips; in `2` lessen week `lesopbouw` licht af tussen bronbestand en `curriculum-index.js`. | **Volledig geoptimaliseerd:** Alle `125` lessen hebben exact 3 missiegekoppelde `spiekbriefje`-tips en 100% synchrone metadata. |
| 2 | **Online HTML-training gepubliceerd op GitHub Pages om direct te delen** | Live op GitHub Pages, inclusief directe deellink en lokale inline SVG QR-code (`js/qr-svg.js`) | Op `embed.html` miste een 1-klik kopieerknop voor complete Canvas-opdrachttekst (HTML) en een 5-weken moduleoverzicht voor snelle periode-inrichting. | **Volledig geoptimaliseerd:** Directe kopieerknop voor rijke Canvas-HTML + inklapbaar 5-weken modulepakket toegevoegd. |
| 3 | **100% praktische HTML-simulatiegames** (echt mappen aanmaken, klikken en handelen — géén passieve meerkeuzequizzen) | `375/375` opdrachten draaien op echte gesimuleerde werkplekacties met `814` deterministische regels | Enkele validators lieten sluiproutes toe: `anySafeAction` in Phishing passeerde zonder actie wanneer `requiredAction` ontbrak (`n2-veilig-ai-w2-m2`, `n4-veilig-ai-w5-m1`); `5` Word zoek-en-vervang-checks controleerden niet de eindtekst; `8` Excel-formulechecks controleerden geen tussenliggende doorvoerrijen. | **Volledig geoptimaliseerd:** Sluiproutes gesloten in engines en lesdata met behoud van exact `814` regels en 100% achterwaartse compatibiliteit. |
| 4 | **1-op-1 vergelijking met echte applicaties** (dropdownmenu's zoals `Indeling`, `Beeld`, `Invoegen`, `Gegevens`, `Controleren`, lintgroepen en dialoogvensters) | Alle 8 engines bieden authentieke Microsoft 365 Fluent 2-linten, dropdowns en contextmenu's | Na de recente Fluent 2 / Windows 11-uitbreiding weken in `26` opdrachten/hints nog oudere knop- of menunamen af (bijv. Forms `⋯ Validatie / Vertakking`, Excel `Draaitabel ▾`, Word `Marges → Smal`, Outlook `Personen` & `Headers inspecteren`, PowerPoint `Zoom / Koppeling`). | **Volledig geoptimaliseerd:** Alle `26` UI-labelverwijzingen en sneltoetsen lopen 1-op-1 synchroon tussen opdrachttekst, hints en simulatorlint. |
| 5 | **Realistisch direct typen en bewerken op het canvas in alle applicaties** | Direct typen in Word-pagina, Excel-grid/formulebalk, PowerPoint-tekstvakken, Outlook-mail, OneNote en Forms | In Word waren lege alinea's en kop-/voettekstknoppen smaller dan `44 px` op touchscreens; Excel `Ctrl+C`/`Ctrl+V` en gecontroleerde Copilot-claims schreven nog niet terug naar het gedeelde Windows 11-klembord. | **Volledig geoptimaliseerd:** Word-bewerkzones verhoogd naar `≥ 44 px` en bidirectionele koppeling met het gedeelde Windows 11-klembord gerealiseerd. |
| 6 | **Duidelijke UI-begeleiding voor studenten** (heldere werkopdracht, live controlelijst, visuele spotlight en WAAROM-vakfeedback) | Gestructureerde Werkopdracht, 3-traps hints, `Wijs aan in het lint` spotlight en foutanalyse actief | Trap-2 hints vielen bij `123` regels nog terug op een algemene lintaanwijzing; studenten misten tijdens het werken een directe indicatie van hun resterende foutmarge voor de 80%-werkpleknorm. | **Volledig geoptimaliseerd:** `M365_UI_CUES` uitgebreid met 12 regeltypen (`< 20` generieke fallbacks), live Werkpleknorm-indicator en 1-klik foutenlog-spotlight toegevoegd. |
| 7 | **Inclusiviteit & leesondersteuning voor MBO Niveau 1–4, NT2 en dyslexie** (WCAG 2.1 AA) | Lokale `nl-NL` Voorleesknop, `Leescomfort (Aa)` schermmodus en toetsenbordnavigatie aanwezig | `4` kleurelementen in de samenwerkings- en security-simulatoren zaten net onder `4.5:1` contrast (`.sec-ol-ext-tag`, `.prod-avatar`, `.prod-suitebar__tenant`, `.prod-on-page__meta`/`.prod-on-saved`); `11` Niveau 2-zinnen gebruikten Engels vakjargon zonder Nederlandse toelichting. | **Volledig geoptimaliseerd:** Alle contrastwaarden verhoogd tot ruim boven WCAG 2.1 AA (`≥ 5.48:1` t/m `9.45:1`) en begrijpelijke NT2-toelichtingen ingevoegd op Niveau 2. |
| 8 | **Oefenmodus vs. Praktijkproef (Week 5) & Vrije Oefenwerkplaats (`?sandbox=`)** | Week 1–4 Oefenmodus, Week 5 Zelfstandige Praktijkproef en Vrije Oefenwerkplaats met Windows 11-taakbalk aanwezig | In `?sandbox=` zaten 6 live bugs (OneDrive versieobjecten toonden `[object Object]`, Excel `SUM`/`SOM` mismatch, PowerPoint alt-tekst op tekstvakken & Engelse layout-ID's, Outlook agendavelden, Teams aankondigingstitel, Productivity checks); taakbalkwissel verloor gemaakte wijzigingen; `5` N3/N4 Week-5 briefings gaven het exacte menupad weg; klembordplakken in Excel kon het naamvak raken; `Win+V` wordt door Windows onderschept. | **Volledig geoptimaliseerd:** Alle `24/24` Sandbox-suggesties foutloos oplosbaar, `sandboxStateCache` + klikbare praktijksjablonen toegevoegd, `Alt+V` + 1-tik klembordkopie en Excel-formulecommit hersteld, en 5 N3/N4-examens uitkomstgericht gemaakt. |
| 9 | **Verwerking van het ROC van Amsterdam \| Flevoland · MBO College Westpoort-logo** | Inline SVG-logo en zegel op portaal, lesschil, handleiding, paspoort en oefencertificaat aanwezig | Geen ontbrekende logo's; A4 print-PDF's (1 pagina Voortgangspaspoort, 1 pagina Oefencertificaat, 9 pagina's gefilterde Docentenhandleiding, 3 pagina's Embed-overzicht) moesten bij uitbreiding strikt binnen hun paginabudget blijven. | **Volledig geborgd:** Alle nieuwe knoppen en secties zijn printveilig (`.no-print` / compacte BPV-regel), zodat alle A4-paginabudgetten exact behouden blijven. |
| 10 | **Strikte huisstijlscheiding: portaal/lesschil in ROCvA-huisstijl, tools in Microsoft 365-huisstijl** | Heldere CSS-tokenarchitectuur (`css/tokens.css`, `css/portal.css`, `css/game-ui.css` vs. `css/engines-*.css`) | Leescomfort-instellingen (`Grotere tekst` / `Dyslexie`) mogen nooit doorlekken naar de 8 Microsoft 365-simulatoren of naar A4 print-PDF's. | **Volledig geborgd:** Alle nieuwe portaal- en docentcomponenten volgen de ROCvA-huisstijl en zijn strikt binnen `@media screen` gekoppeld aan Leescomfort, met intacte simulator-firewall. |
| 11 | **Wettelijke, merk-, privacy- & open-source kaders (`LICENSE`, non-MOS, DigComp 3.0 / MBO Raad 3.1)** | Duale licentie `MIT` + `CC BY 4.0`, Microsoft-onafhankelijkheidsdisclaimer, JRC-bronvermelding zonder EU-embleem en 100% lokale `localStorage` | In `7` Week-5 `lesopbouw`-teksten stond nog de verouderde formulering `"het officiële certificaat"` i.p.v. `"het A4 PDF-oefencertificaat"`; in `README.md` stonden de vier uitgesloten `nvt`-codes nog numeriek vermeld. | **Volledig geoptimaliseerd:** Overal consequent `"het A4 PDF-oefencertificaat"` (intern onderwijsbewijs, geen officieel MOS-certificaat) en uitsluitend titelmatige `nvt`-toelichting zonder uitgesloten cijfercodes. |
| 12 | **100% behoud van Canvas LMS `<iframe>`-embedfunctie én statische offline werking (`file://`)** | `?embed=true`, `lock=1`, `125` standalone `lessen/**/*.html`, `SafeStorage` fallback en nul externe CDN's | Nieuwe portaal-, docent- en sandboxkoppelingen mochten op geen enkele manier zichtbaar worden binnen vergrendelde Canvas-iframes of extra `<select>`-velden introduceren die bestaande workflows breken. | **Volledig geborgd:** `[data-output="embed-code"]`, `buildLessonEmbedUrl` en `buildEmbedSnippet` zijn 100% ongewijzigd; alle portaal-/sandboxlinks zijn fysiek afwezig in embed-/lock-modus. |

---

## 2. Direct Uitgevoerde Optimalisaties (Fase 1 — Ronde 10 Release)

Alle kritische en hoge-impact bevindingen uit de evaluatie zijn direct geïmplementeerd en geverifieerd in deze Ronde 10 release, verdeeld over vier samenhangende kwaliteitslijnen.

### 2A. Sluitende Validator- & Toetsintegriteit (`814` Regels Behouden)
1. **Phishing-actievalidatie gedicht (`engine-security-ai.js`):** Wanneer `requiredAction` niet is opgegeven maar `anySafeAction: true` actief is, vereist `phishingFlagsFound` nu daadwerkelijk dat de student een veilige opvolgactie uitvoert (zoals melden of blokkeren) naast het aanwijzen van rode vlaggen. Dit dicht zowel `n2-veilig-ai-w2-m2` als de Niveau 4 Praktijkproef `n4-veilig-ai-w5-m1`.
2. **Word zoek-en-vervang eindtekstcontrole (`engine-word.js` + 5 lespakketten):** `findReplace` ondersteunt `docTextIncludes`, waardoor niet alleen het gebruik van het dialoogvenster maar ook de daadwerkelijke vervanging in de documenttekst wordt gecontroleerd.
3. **Excel formule- en doorvoerintegriteit (`engine-excel.js` + 8 lespakketten):** `cellFormula` ondersteunt Nederlandse én Engelse functienamen via `canonicalizeFunctionName`, controleert verplichte brondomeinen (`requiredRefs`) tegen handmatig ingetypte eindgetallen (`=435`) en verifieert met `alsoRequireFormulaCells` ook de tussenliggende auto-fill rijen.
4. **Uitkomstgerichte N3/N4 Praktijkproeven:** Vijf Week-5 Praktijkproef-opdrachten op Niveau 3 en 4 beschrijven voortaan de gevraagde beroepsuitkomst in plaats van het letterlijke klikpad, zodat de eindproef echte beheersing toetst.

### 2B. 1-op-1 UI-Labelsynchronisatie, Werkbladrealisme & Juridische Formulering
1. **26 UI-labels en sneltoetsen gelijkgetrokken (`js/data/*.js`):** Alle verwijzingen naar Forms (`⋯ Validatie / Vertakking`), Excel (`Draaitabel ▾ → Draaitabel — SOM`, celbereiken in `n3-excel-w2-m3` en `n4-excel-w5-m1`), Word (`Marges → Smal`), Outlook (`Personen`, `Contactgroep maken`, `Taak toevoegen`, `+ Nieuwe e-mail`, `Headers inspecteren`), PowerPoint (`Tabel`, `SmartArt`, `Illustraties & Media ▾`, `Zoom / Koppeling`, `Animatie toevoegen ▾ → Bewegingspad`, `Ctrl+D`) en Veilig & AI (`Functionaris Gegevensbescherming (FG)`) sluiten exact aan op de gebouwde simulatoren.
2. **Volledige 3-tips `spiekbriefje`-dekking & NT2-begripshulp:** Alle `125` lessen beschikken nu over drie unieke, missiegekoppelde tips met sneltoetsen, en op Niveau 2 zijn elf Engelse of abstracte vaktermen voorzien van een korte Nederlandse toelichting tussen haakjes.
3. **Consistente non-MOS certificaatformulering:** Alle zeven achtergebleven verwijzingen naar een `"officieel certificaat"` in Week 5 zijn vervangen door `"het A4 PDF-oefencertificaat"` in zowel `js/data/*.js` als `js/curriculum-index.js`.

### 2C. Vrije Oefenwerkplaats (`?sandbox=`), Windows 11 Multi-App & Lesschil
1. **Foutloze Vrije Oefenwerkplaats (`24/24` suggestietaken):** Alle zes sandbox- en enginefouten zijn opgelost, inclusief objectveilige versiegeschiedenis in OneDrive (`normalizeVersionEntry`), Nederlandstalige dia-indelingen en afbeeldings-alt-tekst in PowerPoint, complete Outlook-agendavelden, Teams-aankondigingskoppen en oplosbare OneNote/Forms/Planner-taken.
2. **Behoud van werk bij app-wissel & praktijksjablonen:** Een in-memory `sandboxStateCache` bewaart alle bewerkingen wanneer docenten of studenten via de Windows 11-taakbalk tussen de 8 apps schakelen; klikbare praktijksjablonen (`[data-sandbox-preset]`) wisselen direct tussen subtools en casussen (zoals OneNote/Forms/Planner of MFA/Purview/Copilot).
3. **Bidirectioneel gedeeld Windows 11-klembord (`Alt+V`):** De webveilige sneltoets `<kbd>Alt+V</kbd>` en een 1-tik touch-kopieerknop werken op alle toetsenborden en tablets; plakken vanuit het klembord in Excel vult en bevestigt direct de actieve formulebalk zonder het naamvak (`A1`) te overschrijven; ook Excel `Ctrl+C`/`Ctrl+V` en gecontroleerde Copilot-citaten synchroniseren met het gedeelde klembord.
4. **Live Werkpleknorm-coaching & BPV-certificaatregel:** Tijdens de les toont een compacte indicator hoeveel foutmarge resteert voor de 80%-werkpleknorm, biedt het foutenlogboek in Oefenmodus een directe spotlightknop naar het juiste lintonderdeel, en toont het 1-pagina A4-oefencertificaat een beknopte BPV-stagefocus.

### 2D. Keuzeportaal, Docentencockpit, Canvas Embed & Toegankelijkheid
1. **WCAG 2.1 AA contrast & `≥ 44×44 px` aanraakdoelen:** Alle vier samenwerkings-/security-contrastpunten zijn verhoogd naar `5.48:1`–`9.45:1`, Word-tekstblokken en kop-/voettekstzones hebben een minimale aanraakhoogte van `44 px`, `Ctrl+E` activeert het zoekveld in alle drie de Productivity-onderdelen, en `Escape` sluit alle informatiepanelen.
2. **Zichtbare conceptopslag & slimme module-startknop (`index.html`):** Tussentijds opgeslagen lessen uit `SafeStorage` verschijnen op het keuzeportaal direct als **`Concept · Hervat`** én in de hervattingsbalk (*Opgeslagen concept — Hervat waar je gebleven was*). Elke modulekaart heeft onderaan een slimme actieknop (`Start Week 1 →`, `Hervat Week X →`, `Herkans Week X →`, `Start Praktijkproef (Week 5) →` of `Module behaald · Open Week 5`).
3. **Knelpuntendiagnose, voorbeeldklas, klok-leskoppeling & implementatieplan (`docent.html`):**
   - *Offline Klasoverzicht:* Berekent automatisch welke lessen de hoogste herkansingsgraad (`< 80%`) hebben en welke persoonlijke `attentionPoints` bij meerdere studenten terugkeren (`[data-panel="class-bottlenecks"]`), inclusief een knop **`Laad voorbeeldklas (3 demo-studenten)`** die 100% in het werkgeheugen draait (`0` `localStorage`-schrijfregels).
   - *90-Minuten Digibord-lesklok:* Elke leskaart heeft een knop **`Koppel aan lesklok`** die de lestitel en alle vijf de fasen van `lesopbouw` live in de lesklok én de beeldvullende Digibord-modus toont, met een **`Ontkoppel les`**-herstelknop.
   - *Sectie 5 Didactisch Implementatieplan:* Direct raadpleegbaar op `docent.html` (met `.no-print`, zodat de gefilterde print-PDF exact `9` pagina's blijft).
4. **Canvas-opdrachttekst (HTML) & 5-weken modulepakket (`embed.html`):** Naast de ongewijzigde `<iframe>`-code kunnen docenten met één klik een complete **Canvas-opdrachttekst met leerdoelen, 80%-werkpleknorm en ingesloten les (HTML)** kopiëren of via het inklapbare **5-Weken Modulepakket** alle vijf de weeklinks tegelijk kopiëren.

---

## 3. Didactisch & Onderwijskundig Implementatieplan (Klaslokaal, Canvas LMS & BPV)

Dit implementatieplan biedt vakgroepen ICT-/digitale vaardigheden, studieloopbaanbegeleiders (SLB) en BPV-begeleiders een direct uitvoerbare werkwijze voor MBO Niveau 1 t/m 4.

### 3A. Curriculumplanning per MBO-Niveau (Onderwijsperiodes van 5 tot 10 Weken)

| MBO-niveau | Opleidingstype | Geadviseerde Inroostering | Doelstandaard & Bewijsstukken |
|---|---|---|---|
| **Niveau 1** | Entreeopleiding | **1 periode van 5 weken** (1× 90 min per week): de integrale *Basiscursus* (`n1-basis-w1` t/m `w5`) in leerjaar 1, periode 1. | MBO Raad Niveau A (instap) · A4 PDF-oefencertificaat Basiscursus (`≥ 80%`) + A4 Voortgangspaspoort in SLB-map. |
| **Niveau 2** | Basisberoepsopleiding | **2 tot 4 periodes van 5 weken** (1 of 2 onderdelen per periode, afgestemd op het beroepsprofiel): start met *OneDrive/SharePoint*, *Word*, *Outlook* en *Veilig & AI*, gevolgd door *Teams*, *Excel*, *PowerPoint* en *OneNote/Forms/Planner*. | MBO Raad Niveau A → B · MOS-basisvaardigheden · Per afgerond onderdeel een Week-5 A4 PDF-oefencertificaat (`≥ 80%`). |
| **Niveau 3** | Vakopleiding | **4 periodes van 10 weken** (2 onderdelen × 5 weken per periode = alle 8 onderdelen binnen één studiejaar). | MBO Raad Niveau B (referentieniveau) · Volledige MOS Associate-dekking (`MO-110`, `MO-210`, `MO-310`, `MO-400`) + Microsoft Learn & Copilot. |
| **Niveau 4** | Middenkaderopleiding | **4 periodes van 10 weken** óf flexibele modulaire route met vrijstelling/versnelling in *Zelfstandige modus* voor instromers met aantoonbare Niveau 3-beheersing. | MBO Raad Niveau B → C · MOS Expert (`MO-111`, `MO-211`), SharePoint/Teams-governance, AVG-audit & kritische Copilot-factcheck. |

### 3B. Draaiboek voor de Wekelijkse 90-Minutenles (`10 + 15 + 50 + 10 + 5 min`)

1. **Voorbereiding vóór aanvang (2 minuten op het digibord):**
   - Open `docent.html`, filter op het actuele niveau en onderdeel, en klik bij de weekles op **`Koppel aan lesklok`**.
   - Schakel de **Digibord-modus** in tijdens de inloop zodat studenten direct de lestitel, resterende tijd en fasering zien.
2. **Fase 1 — Start & Beroepscasus (10 min):**
   - Bespreek plenair de praktijksituatie uit Fase 1 van de gekoppelde lesklok (bijvoorbeeld een foutief gedeelde klantenlijst of een rommelige stage-offerte) en activeer voorkennis uit stage of bijbaan.
3. **Fase 2 — Korte Uitleg & Werkplekcontext (15 min):**
   - Open vanaf `docent.html` de **Vrije Oefenwerkplaats (`?sandbox=`)** van de betreffende app op het smartboard.
   - Demonstreer één kernhandeling en één veelvoorkomende valkuil (gebruik in Week 2–4 de **Knelpuntendiagnose** uit *Offline Klasoverzicht* om precies het onderwerp te tonen waarop de klas onder de 80% scoorde).
4. **Fase 3 — Praktische HTML-Game Opdrachten (50 min):**
   - **Week 1 t/m 4 (Oefenmodus):** Studenten werken zelfstandig door de 3 oplopende opdrachten. Stimuleer bij vastlopen de vaste hulpvolgorde: eerst de *Controlelijst* lezen → *Hint Trap 1/2* openen → *Wijs aan in het lint* gebruiken → bij herhaalde fouten het *Foutenlogboek* raadplegen.
   - **Week 5 (Praktijkproef):** Studenten werken in **Zelfstandige modus** zonder spotlight en zonder voorgekauwde lintpaden. De docent bewaakt rust en toetscondities en verwijst alleen naar de opdrachttekst.
5. **Fase 4 — BPV-Reflectie & Bespreking (10 min):**
   - Studenten vullen na opdracht 3 de twee **BPV-reflectievragen** en een korte stagenotitie in. Bespreek klassikaal met 2–3 studenten hoe deze afspraak of werkwijze op hun leerbedrijf geldt.
6. **Fase 5 — Afronding & Voortgangsbewijs (5 min):**
   - Studenten controleren of hun score **≥ 80%** bedraagt (maximaal 4 fouten).
   - In Canvas LMS slaan studenten hun **A4 PDF-oefencertificaat / voortgangsbewijs** op en uploaden dit direct; bij werken via het Keuzeportaal klikken studenten aan het eind van het blok op **Backup opslaan (`.json`)** of **Print / PDF Voortgangspaspoort**.

### 3C. Differentiatie & Inclusiviteit in Gemengde MBO-Klassen

- **Taalsteun (NT2) en dyslexie:** Laat studenten bij de eerste les rechtsboven op **`Aa Leescomfort`** klikken om *Grotere tekst* en/of *Dyslexievriendelijk lezen* lokaal in te stellen, en wijs op de lokale **`Voorlezen`**-knop bij elke werkopdracht, controlelijst en foutmelding. Doordat zowel spraak als leesvoorkeuren 100% lokaal werken en buiten de Office-simulatoren en print-PDF's blijven, blijft het oefenbeeld authentiek.
- **Kleine laptopschermen en Chromebooks (`1366×768` en `1024×760` Canvas-iframes):** Gebruik de knop **`Meer schermruimte`** bovenaan de opdrachtzijbalk om het volledige simulatorvenster te benutten terwijl de compacte voortgangspil zichtbaar blijft.
- **Versnelling voor sterke studenten:** Studenten die in Week 2 of 3 zonder hints slagen, schakelen bovenin over naar **`Zelfstandig`** (waardoor zij op het Keuzeportaal de badge *Zelfstandig* verdienen) of bouwen in de **Vrije Oefenwerkplaats** met het gedeelde klembord (`Alt+V`) een eigen stageproduct uit.

### 3D. Drie Inzetscenario's (Canvas LMS, Klaslokaal-Portaal & Volledig Offline)

1. **Scenario A — Volledig geïntegreerd in Canvas LMS (aanbevolen voor reguliere onderwijsteams):**
   - Open `embed.html`, kies Niveau, Onderdeel en Week, en klik op **`Kopieer met Canvas-opdrachttekst (HTML)`**.
   - Plak de HTML-code in de HTML-weergave (`</>`) van een Canvas-opdracht met inlevertype *Bestandsupload (`pdf`)*.
   - De student werkt binnen één vergrendelde weekles (`?embed=true`, geen portaalnavigatie) en levert bij `≥ 80%` het 1-pagina A4 PDF-oefencertificaat in voor SpeedGrader.
2. **Scenario B — Open Keuzeportaal + AVG-veilig Offline Klasoverzicht:**
   - Studenten werken via `index.html` op GitHub Pages; tussentijdse voortgang wordt automatisch lokaal bewaard (*Concept · Hervat*).
   - Voor voortgangsgesprekken klikken studenten op **`Backup opslaan`** en leveren hun `.json`-bestand in (via Teams/OneDrive of USB). De docent sleept alle bestanden tegelijk in **`docent.html#klasoverzicht`**, bekijkt de **Knelpuntendiagnose** en downloadt één samengevoegd Excel-CSV-bestand — zonder serveropslag of AVG-risico.
3. **Scenario C — Volledig Offline / Examennetwerk (`file://`):**
   - Download de repository-ZIP en plaats deze op een lokale netwerkschijf of USB-stick in een afgeschermd toetslokaal zonder internettoegang.
   - Alle 125 standalone lesbestanden onder `lessen/` en de hoofdstartpagina's openen rechtstreeks vanuit het bestandssysteem zonder webserver en zonder externe netwerkaanroepen.

---

## 4. Meerfasen Doorontwikkel- & Onderhoudsroadmap (Fase 2 & Fase 3)

Bovenop de afgeronde Fase 1-optimalisaties uit Ronde 10 legt deze roadmap vast hoe de lessenserie duurzaam, actueel en herbruikbaar blijft voor MBO College Westpoort en andere mbo-instellingen die het open-sourcepakket (MIT / CC BY 4.0) adopteren.

### 4A. Fase 2 — Didactische Verdieping, BPV-Sandboxtransfer & Sectordomeinen (**Afgerond & Live**)

Alle drie de pijlers van Fase 2 zijn volledig gerealiseerd bovenop de Fase 1-basis, met behoud van exact `814` deterministische validatieregels, `25` modulepakketten in `js/data/` en 100% Canvas LMS & offline (`file://`) compatibiliteit:

1. **Werkplekspecifieke terugkoppeling op alle oefenweken (Week 1 t/m 4) & tweezins `Situatie + Doel` op N3/N4:**
   - Alle `288` oefenmissies in Week 1 t/m 4 zijn voorzien van een unieke, beroepsgerichte `config.completionSummary` (`375/375` opdrachten = 100% dekking) die direct uitlegt welk kwaliteits-, privacy- of beveiligingsrisico op het leerbedrijf zojuist is voorkomen.
   - Alle `132` voormalige éénzins-opdrachten op Niveau 3 en 4 zijn uitgebouwd naar de tweezins `Situatie + Doel`-structuur (`240/240` N3/N4-missies), zodat `parseWerkopdracht` overal een rijke werkplekcontextkaart toont zonder `lesson.subtitle` te herhalen.
2. **BPV-Transferopdrachten in de Vrije Oefenwerkplaats (`?sandbox=`):**
   - Alle `8` simulatoren in de Vrije Oefenwerkplaats bieden het vaste sjabloon **`BPV-Stageproduct`** (`?sandbox=<app>&preset=bpv`) met `3` direct oplosbare BPV-stappen (zoals een eigen BPV-stageverslag in Word, BPV-urenoverzicht in Excel, BPV-eindpresentatie in PowerPoint, eindgesprek in Outlook, stagedossier in OneDrive, voortgangsupdate in Teams, logboek/feedback/actiebord in OneNote/Forms/Planner en AVG-/AI-check in Veilig & AI).
   - De zijbalk toont bij het BPV-sjabloon een interactieve **BPV-Transferkaart voor het stagegesprek** met lokale voorbereidingsnotitie, **`Kopieer voor stagegesprek`** (via het gedeelde Windows 11-klembord) en **`Print BPV-kaart (A4)`** (compacte 1-pagina A4-kaart, los van het lescertificaat), plus directe snelkoppelingen onder *Vrije Oefenwerkplaats* op `index.html`, `docent.html` en het terugblikpaneel (uitsluitend in portaalmodus).
3. **Modulaire MBO-Sectordomeinskins (Westpoort-profielen — `js/sector-profiles.js`):**
   - De losse offline module `js/sector-profiles.js` biedt vijf Westpoort-sectordomeinen: **Algemeen MBO (Standaard)**, **Techniek & Logistiek**, **Zorg & Welzijn**, **Economie, Retail & Administratie** en **ICT & Creatieve Industrie**.
   - Met behoud van exact dezelfde `814` validatieregels en MOS-/DigComp 3.0-dekking toont een gekozen sectordomein herkenbare leerbedrijven, documentvoorbeelden en kwaliteitsfocus in de lesbriefing, een sectorspecifieke BPV-reflectievraag in het terugblikpaneel, een beknopte sectorvermelding op het 1-pagina A4-oefencertificaat en aangepaste startteksten in de Vrije Oefenwerkplaats.
   - Op `index.html`, `docent.html` en optioneel op `embed.html` kiezen studenten of docenten hun profiel via toegankelijke keuzeknoppen (`.no-print`, nul extra `<select>`-velden); bij de standaardkeuze *Algemeen MBO* blijven alle URL's en de standaard Canvas LMS `<iframe>`-code 100% byte-identiek.

### 4B. Fase 3 — Adaptieve Plaatsing, Parallelle Toetsbank A/B & Open-Source Governance (**Afgerond & Live**)

Alle drie de pijlers van Fase 3 zijn volledig gebouwd, geautomatiseerd getest en live gezet, met volledig behoud van exact `814` validatieregels, `25` modulebestanden in `js/data/`, byte-identieke standaard Canvas LMS-embedcodes (`Variant A`) en `100%` offline (`file://`) werking:

1. **Adaptieve 15-Minuten Instapscan & MBO-Keuzedeelkoppeling (`js/instapscan.js`, `index.html`, `js/portal.js`, `css/portal.css`):**
   - Inklapbare diagnostische werkbank (`#instapscan`, `.no-print`) op `index.html` met **8 korte praktijktaken van circa 2 minuten** over alle 8 Microsoft 365-onderdelen (inclusief echte NL/EN Excel-formule-invoer `=SOM(B2:B4)`/`=SUM(B2:B4)`, bestandsnaamhygiëne-invoer en interactieve AVG-persoonsgegevens-anonimisering).
   - Berekent lokaal (opgeslagen via `SafeStorage`-sleutel `instapscan_v1`) een persoonlijk **N1–N4 startadvies per onderdeel** met directe startknop, een **MBO-keuzedeeloverzicht** (*Keuzedeel Digitale Vaardigheden Basis* en *Keuzedeel Digitale Vaardigheden Gevorderd*), een kopieerbare SLB-/BPV-samenvatting en een geïsoleerde **1-pagina A4 printbare Instapscan-advieskaart** (`body[data-instapscan-print="true"]`, los van het 1-pagina A4 Voortgangspaspoort).
2. **Parallelle Praktijkproef-Varianten (`Variant A` / `Variant B`) voor alle 25 Week-5 Praktijkproeven (`js/exam-variants.js`, `js/game-core.js`, `les.html`, `docent.html`, `embed.html`):**
   - De losse offline module `js/exam-variants.js` voorziet alle **25 Week-5 Praktijkproeven** (`75` opdrachten, inclusief alle `11` wiskundig geverifieerde Excel-toetsen) van een volwaardige tweede gelijkwaardige dataset (`?variant=B`) met nieuwe bedrijven, getallen, afzenders, bestandsnamen en praktijksituaties bij **exact identieke** MOS- en MBO Raad 3.1-validatieregels.
   - Standaard blijft **Variant A** 100% byte-identiek in lesdata, URL's en Canvas LMS-embedcodes. Bij `?variant=B` toont de lesschil de badge **`Variant B · Herkansing`**, vermeldt het 1-pagina A4-oefencertificaat **`Week 5 · Variant B`**, biedt het portaal directe herkansingsswitches in de herkansingsbalk en terugblik, hebben Week-5 kaarten op `docent.html` een directe knop **`Open Variant B (Herkansing)`** en biedt `embed.html` een toegankelijke Variant A/B-keuzepil (nul extra `<select>`-velden).
3. **Halfjaarlijkse Open-Source Pariteits- & Kwaliteitscyclus + ROC Fork-Handleiding (`ONDERHOUDSGIDS.md`, `scripts/parity-check.mjs`, `docent.html`):**
   - [`ONDERHOUDSGIDS.md`](ONDERHOUDSGIDS.md) legt de vaste halfjaarlijkse pariteitscontrole vast tegen de Nederlandstalige **Microsoft 365 Education**-interface (incl. Nieuwe Outlook, Nieuwe Teams, SharePoint en Microsoft 365 Copilot), **MOS**, **DigComp 3.0 (JRC)** en **MBO Raad Servicedocument 3.1**, plus een concrete **ROC Fork- & Adoptiehandleiding** voor andere mbo-instellingen met strikte naleving van [`LICENSE`](LICENSE) (MIT + CC BY 4.0, merk-/huisstijlvervanging en geen EU-embleem).
   - De zero-dependency CLI [`scripts/parity-check.mjs`](scripts/parity-check.mjs) (`node scripts/parity-check.mjs`) controleert automatisch alle curriculum-, Variant-B-, Instapscan-, sectordomein-, offline- en licentie-invariants vóór iedere release.

### 4C. Vaste Kwaliteits- & Regressieborging bij Elke Release

Elke release en halfjaarlijkse update doorloopt verplicht dezelfde vierstaps geautomatiseerde kwaliteitsstraat:

1. **Zero-dependency architectuur & Pariteitscontrole:** `node scripts/parity-check.mjs` verifieert nul externe URL's, nul CDN's, nul `fetch()`-aanroepen, volledige `file://`- en Canvas LMS `<iframe>`-compatibiliteit, alle `125` lessen / `375` opdrachten / `814` regels, `25` Variant-B toetsen, `8` Instapscan-taken en `LICENSE`-naleving.
2. **Statische code- en inhoudscontrole:** `npx eslint js/ assets/ tests/unit/` met `0` fouten en `0` waarschuwingen, plus volledige dekking van alle Node unit- en inhoudsintegriteitstests (`node --test tests/unit/*.mjs`).
3. **End-to-End Playwright Chromium-verificatie:** Volledige browsercontrole over `desktop (1280×900)`, `canvas (1024×760)`, `tablet (768×1024)` en `mobile (375×812)` op `0 px` horizontale overflow, WCAG 2.1 AA kleurcontrast (`≥ 4.5:1`), aanraakdoelen (`≥ 44×44 px`), strikte Canvas-embedisolatie en vaste A4 print-PDF-paginabudgetten.
