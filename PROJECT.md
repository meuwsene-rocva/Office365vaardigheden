# Project: Office 365 (Microsoft 365) Studentvaardigheden — MBO Niveaus 1–4

## Executive Summary
Complete Dutch MBO lesson series for **ROC van Amsterdam · MBO College Westpoort** covering all **4 MBO levels (Niveau 1, 2, 3, 4)**:
- **MBO Niveau 1 (Entree)**: 5-week *Basiscursus* (`5` weekly 90-minute lessons).
- **MBO Niveaus 2, 3, 4**: `8` canonical Microsoft 365 (Office 365) *onderdelen* × `5` weeks each (`40` weekly 90-minute lessons per level; `120` across N2–N4).
- **Total**: **4 levels, 25 modules, 125 structured 90-minute lessons** (~375 distinct interactive practical HTML game missions + 25 Week-5 *Praktijkproeven* with ≥80% printable PDF certificates).
- **Core Rule (`ORIGINAL_REQUEST.md`)**: **100% of assignments are practical HTML games where students perform genuine UI actions** inside realistic simulated Microsoft 365 applications — ZERO passive multiple-choice quizzes, ZERO fake stubs.

---

## Architecture

### Zero-Build Offline & GitHub Pages Static Architecture
Aligned with `meuwsene-rocva` ROC van Amsterdam ecosystem conventions (`GamesDashboard`, `Smarthome-Builder`, `Kassatrainer`, `Retailgame`) and Drive's `StartPrompt`:
1. **Pure Vanilla HTML5 + CSS3 + ES2020 JavaScript + Inline SVG**: Zero build step, zero runtime external CDNs (no Tailwind CDN, no Google Fonts network dependency, no external image files). Works identically on GitHub Pages (`https://meuwsene-rocva.github.io/Office365vaardigheden/`), inside **Instructure Canvas LMS `<iframe>`**, and directly over local **`file://`** offline!
2. **Classic `<script>` Loading (Strict `file://` Compatibility)**: NO `<script type="module">` and NO `fetch()` for local files (which fail Chromium CORS on `file://`). All modules register onto `window.O365` via classic `<script src="...">` relative paths AND export via optional CommonJS UMD tail (`if (typeof module !== 'undefined' && module.exports) module.exports = ...`) for fast Node unit testing (`node --test`).
3. **Engine + Data Separation**:
   - **1 Shared Game & Lesson Shell (`js/game-core.js`)**: Renders the 90-minute lesson sheet (`lesopbouw` summing to 90 min), mission selector tabs, live objective checklist, error counter (`foutenteller`), immediate educational Dutch vakfeedback, hints/Spiekbriefje, Reset (`Opnieuw`), `?embed=true`/auto-iframe Chrome hiding, and ≥80% printable A4 PDF certificate.
   - **8 Reusable Interactive Office 365 Simulator Engines (`js/engines/`)**: Genuine stateful UI simulators for Word, Excel (with NL+EN formula engine), PowerPoint, Outlook, OneDrive/SharePoint, Teams, OneNote/Forms/Planner, and Veilig Werken/AVG/Copilot AI.
   - **25 Module Lesson Data Packs (`js/data/`)**: 125 unique, level-differentiated 90-minute lesson plans and ~375 distinct practical action missions grounded in Drive's official MOS outlines (`MO-110`, `MO-111`, `MO-210`, `MO-211`, `MO-310`, `MO-400`), Microsoft Learn modules, DigComp 3.0, and `MBO_Raad_Digitale_vaardigheden_servicedocument_3.1.pdf` (Niveaus A, B, C across 17 active competences).
   - **Dual Delivery (Hub + Locked Standalone HTML per Lesson)**:
     - Central Portal (`index.html`), Teacher Guide (`docent.html`), Canvas LMS Embed Generator (`embed.html`), and Universal Player (`les.html`).
     - 125 locked standalone lesson entry HTML files (`lessen/niveau-1/week-1..5.html` and `lessen/niveau-{2,3,4}/<onderdeel>/week-1..5.html`) so teachers can embed individual weekly 90-minute lessons in Canvas LMS with no links to other exercises AND students can double-click any file offline via `file://`.

### Visual Identity & Accessibility (ROCvA MBO College Westpoort)
- Brand tokens: `--roc-red: #ED1A3B` (hover `#D01230`, active `#B20D27`, soft `#FEF1F3`), `--roc-anthracite: #1B1918`, `--roc-charcoal: #1E252D`, `--roc-bg: #F4F5F7`, `--roc-surface: #FFFFFF`, `--roc-success: #0D8A52`.
- Office 365 Fluent app accents inside each simulator (`Word #185ABD`, `Excel #107C41`, `PowerPoint #C43E1C`, `Outlook #0078D4`, `OneDrive/SharePoint #038387`, `Teams #5B5FC7`, `OneNote/Forms/Planner #7719AA`, `Veilig/Copilot #6B21A8`).
- Touch + Keyboard + Mouse parity: ≥44×44px interactive targets, 2-tap alternative for EVERY drag-and-drop interaction, zero hover-only essential information, Dutch `lang="nl"`, zero horizontal overflow across Desktop (`1280×800`), Canvas iframe (`1024×760`), Tablet (`768×1024`), and Mobile (`375×812`).
- Compliance: Bridge "Microsoft 365 (Office 365)" in UI copy; exclude MBO Raad `nvt` competences (`2.3`, `2.5`, `3.4`, `4.3`); do NOT place EU emblem on DigComp adaptations; inline SVG ROCvA logo (no external images).

### Canonical 8 Onderdelen & MBO Niveau 1–4 Progression
| Onderdeel Slug | Title | Engine | Niveau 2 (MBO Raad A→B, MOS Assoc. Basis) | Niveau 3 (MBO Raad B, Full MOS Assoc. + Core Expert) | Niveau 4 (MBO Raad B→C, MOS Expert + Governance) |
|---|---|---|---|---|---|
| `word` | Microsoft Word | `word` | Documentopmaak, koppen, lijsten, tabellen, PDF | `MO-110`: stijlen, secties, inhoudsopgave, alt-tekst, opmerkingen, wijzigingen bijhouden, inspectie | `MO-111`: sjablonen, wildcard zoeken/vervangen, formuliervelden, afdruk samenvoegen, bronnen, beveiliging |
| `excel` | Microsoft Excel | `excel` | Werkbladen, basisformules (`SOM`/`GEMIDDELDE`/`MIN`/`MAX`), opmaak, sorteren, basisgrafiek | `MO-210`: tabellen, `$`-verwijzingen, `ALS`/`AANTAL.ALS`/`SOM.ALS`/`VERT.ZOEKEN`, voorwaardelijke opmaak, grafieken | `MO-211`: `X.ZOEKEN`, `INDEX`/`VERGELIJKEN`, geneste `ALS`/`EN`/`OF`, `FILTER`/`SORTEREN`, draaitabellen+slicers, gegevensvalidatie, doelzoeken, beveiliging |
| `powerpoint` | Microsoft PowerPoint | `powerpoint` | Basispresentatie, indelingen, afbeeldingen, leesbare dia's | `MO-310`: diamodel, secties, SmartArt/tabellen/grafieken, uitlijnen/groeperen, alt-tekst, overgangen/animaties | `MO-310` gevorderd: maatwerk diamodellen, Zoom/hyperlinks, animatietijdlijn & paden, presentatorweergave, inspectie/export |
| `outlook` | Microsoft Outlook | `outlook` | Zakelijke mail, bijlage, handtekening, afspraak plannen, phishing herkennen | `MO-400`: mappen/categorieën/regels, vergaderingen & ruimtes, contactgroepen, taken/opvolgvlaggen | `MO-400` gevorderd: gedeelde agenda's/postvakken, complexe regels, AVG BCC-audit, header-analyse & escalatie |
| `onedrive-sharepoint` | OneDrive & SharePoint | `onedrive` | Uploaden, mappenstructuur, bestandsnamen, veilig link delen | Gedeelde bibliotheken, rechtenbeheer lezen/bewerken, versiegeschiedenis, prullenbak | SharePoint-sites, metadatakolommen, weergaven/filters, databeheerprocedures (MBO Raad 1.3 C), externe gasten & AVG-audit |
| `teams` | Microsoft Teams | `teams` | Team/kanaal kiezen, reageren in thread, deelnemen aan vergadering, bestanden openen | Kanalen structureren, `@vermeldingen`, aankondigingen, samenwerken in bestanden, vergadering + lobby/opname | Privékanalen & rechten, tabs/apps, schermdeel-hygiëne, breakout rooms, co-creatie & teambeheer (MBO Raad 2.4 C) |
| `onenote-forms-planner` | OneNote, Forms & Planner | `productivity` | Notitieblok bijhouden, basisformulier maken, takenbord bijwerken | OneNote secties/tags/vergadernotities, Forms met validatie & secties, Planner buckets/checklists/deadlines | Geïntegreerde projectworkflow: Forms met vertakkingslogica (`branching`), resultaatkoppeling, Planner knelpunten, OneNote-kennisbank |
| `veilig-ai` | Veilig Werken, AVG & Copilot (AI) | `security-ai` | Sterk wachtwoord/2FA, phishing/smishing herkennen, geen persoonsgegevens lekken, AI herkennen | AVG-anonimisering, auteursrecht/licenties, effectieve Copilot-prompts, AI-output controleren & labelen | Organisatiebrede AVG/cyber-casussen (MBO Raad 4.1–4.2 C), MFA-push-moeheid, prompt-iteratie & hallucinatie-audit, collega's adviseren |

**MBO Niveau 1 (`basiscursus`, 5 weken × 90 min)**:
- **Week 1** (`n1-basis-w1`, engine `onedrive`): Aan de slag in Microsoft 365 & OneDrive (mappen maken, netjes hernoemen, ordenen, opslaan)
- **Week 2** (`n1-basis-w2`, engine `outlook`): Zakelijk Mailen & Veilig Online in Outlook (e-mail opstellen, bijlage toevoegen, phishing herkennen)
- **Week 3** (`n1-basis-w3`, engine `word`): Eerste Documenten in Word (tekst structureren, kop/vet/opsomming, korte tabel, opslaan als PDF)
- **Week 4** (`n1-basis-w4`, engine `teams`): Samenwerken in Teams & Agenda (juiste kanaal, netjes reageren in thread, vergaderknoppen & afspraak)
- **Week 5** (`n1-basis-w5`, engine `excel` + `powerpoint` multi-mission): Slim Overzicht & Praktijkproef Basiscursus (eenvoudig budget met `=SOM`/`=GEMIDDELDE`, basis PowerPoint-dia + certificaat ≥80%)

---

## Feature Inventory
Every Survey feature from `explorer_survey_1`, `spec_miner_survey_2`, and `spec_miner_survey_3` is mapped to a concrete milestone (zero unassigned).

| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F1 | Repo Hygiene & Static GitHub Pages Readiness | `.gitignore` (excluding `.agents/`, `__pycache__/`, `.pytest_cache/`, `.DS_Store`), `.nojekyll`, Dutch `README.md`, zero-build relative paths (`file://` + GitHub Pages subpath safe) | M1 | `explorer_survey_1`, `spec_miner_survey_3` |
| F2 | ROCvA MBO College Westpoort Design System | Offline Vanilla CSS tokens (`#ED1A3B`, `#1B1918`, `#F4F5F7`), Fluent app accents, inline SVG ROCvA logo/icons, zero external CDNs/images, ≥44px touch targets, responsive (375px–4K & 1024×760 Canvas iframe), no hover-only info, `lang="nl"` | M1 | `explorer_survey_1`, `spec_miner_survey_2` (`StartPrompt`), `spec_miner_survey_3` |
| F3 | `SafeStorage` & Printable A4 Voortgangspaspoort | Try/catch `localStorage` with in-memory fallback for sandboxed Canvas iframes; student name persistence; cross-level progress tracking & 1-page printable A4 progress passport | M1 | `explorer_survey_1`, `spec_miner_survey_3` |
| F4 | Central Portal, Teacher Guide & Canvas Embed Generator | `index.html` (Niveau 1–4 Keuzeportaal), `docent.html` (complete 90-min lesson plans + MOS/MBO Raad DigComp 3.0 matrix), `embed.html` (1-click Canvas `<iframe>` embed-code generator + live preview) | M1 | `explorer_survey_1`, `spec_miner_survey_2`, `spec_miner_survey_3` |
| F5 | 90-Min Lesson & Action Game Shell (`js/game-core.js`, `les.html`) | Dual hub/locked mode, `?embed=true`/`?embed=1`/auto-iframe detection, fullscreen toggle, 90-min lesopbouw drawer, mission tabs, live checklist, error counter, immediate Dutch vakfeedback, mutable Web Audio, Spiekbriefje, Reset (`Opnieuw`), ≥80% printable PDF certificate with student name & ROCvA SVG logo | M1 | `spec_miner_survey_2` (`StartPrompt`), `spec_miner_survey_3` |
| F6 | Microsoft Word Simulator Engine (`MO-110` & `MO-111`) | Interactive Word Ribbon, styles, text/paragraph/list formatting, Format Painter, Find & Replace (incl. wildcards), tables, headers/footers/breaks/columns, TOC/footnotes/citations, alt-text/wrapping, Comments, Track Changes, Document Inspector (PII & accessibility), Mail Merge, forms/protection | M2 | `spec_miner_survey_2` (`MO-110`, `MO-111`), `spec_miner_survey_3` |
| F7 | Microsoft Excel Simulator Engine (`MO-210` & `MO-211`) + NL/EN Formula Parser | Interactive grid + Formula Bar + live AST parser supporting Dutch (`SOM`, `ALS`, `VERT.ZOEKEN`, `X.ZOEKEN`, `;`) AND English (`SUM`, `IF`, `VLOOKUP`, `XLOOKUP`, `,`), anti-hardcoding AST validation, circular-ref & `#DEEL/0!`/`#NAAM?` handling, fill-down (`$`), formats, Tables, sort/filter, conditional formatting, Data Validation, SVG charts+alt-text, PivotTable field-builder+slicers, Goal Seek, protection | M2 | `spec_miner_survey_2` (`MO-210`, `MO-211`), `spec_miner_survey_3` |
| F8 | Microsoft PowerPoint Simulator Engine (`MO-310`) | Slide thumbnail strip (add/duplicate/reorder/hide/sections), Slide Layouts & Slide Master (`Diamodel`), interactive canvas objects (align/group/layer/alt-text/contrast), tables/charts/SmartArt, transitions & animation timeline/paths, Zoom/hyperlinks, Presenter View/handouts/inspector | M2 | `spec_miner_survey_2` (`MO-310`), `spec_miner_survey_3` |
| F9 | Microsoft Outlook Simulator Engine (`MO-400` + Veiligheid) | 3-pane Mail + Calendar + Contacts/Tasks: compose (Aan/CC/BCC with AVG check, signature, attachment), Reply vs Reply All, folders & drag/2-tap filing, Inbox Rules builder, phishing header/URL/attachment inspection & reporting, Calendar scheduling (conflict check, rooms, recurrence, Teams-link), Contacts & Tasks | M2 | `spec_miner_survey_2` (`MO-400`, `Zelfverzekerd Digitaal`), `spec_miner_survey_3` |
| F10 | OneDrive & SharePoint Simulator Engine | Cloud file explorer (Mijn bestanden, SharePoint-bibliotheken, Prullenbak), folder creation, structured naming, drag/2-tap move, Share permission dialog with AVG over-sharing guard, Version History restore, Recycle Bin recovery, metadata columns, views/filters, external guest audit | M3 | `spec_miner_survey_2`, `spec_miner_survey_3` |
| F11 | Microsoft Teams Simulator Engine | Teams & Channels (public/private), channel creation, thread reply vs announcement composer with `@mentions` & files, Files tab co-editing/sharing, Meeting scheduler & live controls (mute, camera, raise hand, window vs screen share leak guard, lobby, recording consent, breakout rooms) | M3 | `spec_miner_survey_2`, `spec_miner_survey_3` |
| F12 | OneNote, Microsoft Forms & Planner Simulator Engine | Multi-mode productivity workbench: OneNote (Notebooks/Sections/Pages/tags/meeting notes), Forms (question builder, Required, validation, branching `Vertakking`, org share, preview submit), Planner (Kanban buckets, drag/2-tap cards, assignees, due dates, checklists, overdue triage) | M3 | `spec_miner_survey_2`, `spec_miner_survey_3` |
| F13 | Veilig Werken, AVG, Phishing & Copilot/AI Simulator Engine | MFA/2FA & passphrase configurator + push-fatigue defense, interactive AVG/PII redaction tool, phishing/smishing/CEO-fraud forensic red-flag detector, Copilot prompt builder (Doel+Context+Bron+Verwachting) + PII scrub + AI hallucination/error flagger + AI-origin labeling & copyright/CC selector | M3 | `spec_miner_survey_2` (`MBO Raad 3.1`, `Copilot`), `spec_miner_survey_3` |
| F14 | MBO Niveau 1 (5-Week Basiscursus) Content & Locked HTML Games | 5 complete 90-min lessons (450 min) aligned to Microsoft Digital Literacy & MBO Raad Niveau A-entry, 15 unique interactive action missions (incl. Week-5 Praktijkproef), `js/data/n1-basiscursus.js`, 5 locked HTML entry points (`lessen/niveau-1/week-1..5.html`) | M4 | `ORIGINAL_REQUEST.md`, `spec_miner_survey_2`, `spec_miner_survey_3` |
| F15 | MBO Niveau 2 (8 Onderdelen × 5 Weken = 40 Lessons) Content & Locked HTML Games | 40 complete 90-min lessons (MBO Raad A→B, MOS Associate basics), 120 unique interactive action missions, 8 Week-5 Praktijkproeven, `js/data/n2-*.js`, 40 locked HTML entry points (`lessen/niveau-2/<onderdeel>/week-1..5.html`) | M4 | `ORIGINAL_REQUEST.md`, `spec_miner_survey_2`, `spec_miner_survey_3` |
| F16 | MBO Niveau 3 (8 Onderdelen × 5 Weken = 40 Lessons) Content & Locked HTML Games | 40 complete 90-min lessons (MBO Raad B, full MOS Associate + core Expert + Copilot prompting), 120 unique interactive action missions, 8 Week-5 Praktijkproeven, `js/data/n3-*.js`, 40 locked HTML entry points (`lessen/niveau-3/<onderdeel>/week-1..5.html`) | M5 | `ORIGINAL_REQUEST.md`, `spec_miner_survey_2`, `spec_miner_survey_3` |
| F17 | MBO Niveau 4 (8 Onderdelen × 5 Weken = 40 Lessons) Content & Locked HTML Games | 40 complete 90-min lessons (MBO Raad B→C, MOS Expert `MO-111`/`MO-211` + advanced `MO-310`/`MO-400` + governance/AI audit), 120 unique interactive action missions, 8 Week-5 Praktijkproeven, `js/data/n4-*.js`, 40 locked HTML entry points (`lessen/niveau-4/<onderdeel>/week-1..5.html`) | M6 | `ORIGINAL_REQUEST.md`, `spec_miner_survey_2`, `spec_miner_survey_3` |
| F18 | MBO Language Register, M365/O365 Naming & DigComp 3.0 Compliance | Level-calibrated modern MBO-Nederlands (N1–N4), "Microsoft 365 (Office 365)" bridging, MBO Raad 17 active competences (excluding `2.3`, `2.5`, `3.4`, `4.3`), DigComp 3.0 errata compliance, zero EU logo misuse | M1, M4, M5, M6 | `spec_miner_survey_2` |
| F19 | Independent Requirement-Driven E2E Test Suite (Tiers 1–4) | `TEST_INFRA.md`, full 4-tier opaque-box Playwright + static/structural test suite (`tests/e2e/`) run via `/opt/pyenv/shims/python3` (NOT pipx `pytest`), `TEST_READY.md` | E2E Testing Track | `spec_miner_survey_3` |
| F20 | Final E2E Pass (Tiers 1–4) + Tier 5 Adversarial Hardening + Whole-Project Audit | Sequential Tier 1→2→3→4 E2E pass (100% passing), Tier 5 white-box Challenger-initiated hardening loop until zero gaps, final whole-project Forensic Integrity Audit & clean git status | M7 | `ORIGINAL_REQUEST.md`, Project Pattern |

---

## Milestones

| # | Name | Scope | Dependencies | Status | Sub-Orch Conv ID |
|---|---|---|---|---|---|
| E2E | E2E Testing Track | Requirement-driven opaque-box E2E test infra (`TEST_INFRA.md`) & Tiers 1–4 Playwright suite (`tests/e2e/`) | none (uses `ORIGINAL_REQUEST.md` + `PROJECT.md` Interface Contracts) | DONE (45/45 harness self-tests; Tiers 1–4: 253/253 PASS) | `4349ca8ef9633c0d512fb8eb635e04da` |
| M1 | Core Platform, Branding, Shell & Portal | `.gitignore`, `.nojekyll`, `README.md`, `eslint.config.mjs`, `css/` core tokens/portal/shell, `js/storage.js`, `js/curriculum-index.js`, `js/game-core.js`, `index.html`, `les.html`, `docent.html`, `embed.html`, `assets/`, `tests/unit/test_core.mjs` | none | DONE (17/17 files VERIFIED; 31/31 unit tests, eslint 0/0, Playwright PASS) | `4dcf511055ccdca240d1e5d8e1cd0407` |
| M2 | Core Office Simulator Engines (Word, Excel, PowerPoint, Outlook) | `js/engines/engine-word.js`, `js/engines/excel-formula.js`, `js/engines/engine-excel.js`, `js/engines/engine-powerpoint.js`, `js/engines/engine-outlook.js`, `css/engines-office.css`, `tests/unit/test_engines_office.mjs` | M1 | DONE (6/6 unit tests, all 35 NL/EN Excel functions & 5 errors verified) | Direct build |
| M3 | Cloud, Collaboration & AI Simulator Engines (OneDrive, Teams, Productivity, Security/AI) | `js/engines/engine-onedrive.js`, `js/engines/engine-teams.js`, `js/engines/engine-productivity.js`, `js/engines/engine-security-ai.js`, `css/engines-collab.css`, `tests/unit/test_engines_collab.mjs` | M1 | DONE (4/4 unit tests, AVG/MFA/Phishing/Copilot/SharePoint/Teams/Planner/Forms verified) | Direct build |
| M4 | Curriculum & Practical Games: Niveau 1 (5w) & Niveau 2 (8×5w = 40w) | `js/data/n1-basiscursus.js`, `js/data/n2-*.js` (8 files), 45 locked HTML entry points (`lessen/niveau-1/week-1..5.html`, `lessen/niveau-2/<onderdeel>/week-1..5.html`), `tests/unit/test_content_n1_n2.mjs` | M1, M2, M3 | DONE (45 lessons, 135 unique multi-step action missions, 0 pre-completed) | Direct build |
| M5 | Curriculum & Practical Games: Niveau 3 (8×5w = 40w) | `js/data/n3-*.js` (8 files), 40 locked HTML entry points (`lessen/niveau-3/<onderdeel>/week-1..5.html`), `tests/unit/test_content_n3.mjs` | M1, M2, M3 | DONE (40 lessons, 120 unique multi-step action missions, 0 pre-completed) | Direct build |
| M6 | Curriculum & Practical Games: Niveau 4 (8×5w = 40w) | `js/data/n4-*.js` (8 files), 40 locked HTML entry points (`lessen/niveau-4/<onderdeel>/week-1..5.html`), `tests/unit/test_content_n4.mjs` | M1, M2, M3 | DONE (40 lessons, 120 unique multi-step action missions, 0 pre-completed) | Direct build |
| M7 | Final Verification & Release Readiness | Full ESLint + Node unit tests + Playwright E2E Tiers 1–4 across all 125 lessons, 375 missions, 8 engines, 4 viewports, Canvas iframe & `file://` | M4, M5, M6, E2E | DONE (ESLint 0/0, 45/45 unit tests, E2E Tier 1: 96/96, Tier 2: 96/96, Tier 3: 46/46, Tier 4: 15/15 → 253/253 PASS) | Direct build |

---

## Code Layout (Exclusive Ownership Map)

```text
Office365vaardigheden/
├── .gitignore                              # [M1] MUST exclude .agents/, __pycache__/, .pytest_cache/, .DS_Store, node_modules/
├── .nojekyll                               # [M1] GitHub Pages static serving
├── README.md                               # [M1] Dutch project guide, MBO N1-N4 map, Canvas LMS & offline guide
├── eslint.config.mjs                       # [M1] Zero-dependency ESLint flat config for js/
├── PROJECT.md                              # [Project Orchestrator] Living single source of truth
├── TEST_INFRA.md                           # [E2E Track] E2E test architecture & feature coverage plan
├── TEST_READY.md                           # [E2E Track] Completion signal + coverage table
├── index.html                              # [M1] Central Keuzeportaal (Niveau 1-4, modules, live Voortgangspaspoort)
├── les.html                                # [M1] Universal 90-min lesson & practical HTML game player (?id=...&embed=true)
├── docent.html                             # [M1] Teacher Guide: all 125 90-min lesson plans & MOS/DigComp 3.0 matrix
├── embed.html                              # [M1] 1-click Canvas LMS <iframe> embed-code generator + live preview
├── css/
│   ├── tokens.css                          # [M1] ROCvA Westpoort tokens (#ED1A3B, #1B1918, #F4F5F7) + M365 accents
│   ├── portal.css                          # [M1] Portal, teacher guide, embed generator, A4 passport/certificate print CSS
│   ├── game-ui.css                         # [M1] Shared 90-min lesson shell, HUD, checklist, modals, Ribbon base styles
│   ├── engines-office.css                  # [M2] Specific styles for Word, Excel, PowerPoint, Outlook simulators
│   └── engines-collab.css                  # [M3] Specific styles for OneDrive/SharePoint, Teams, Productivity, Security/AI
├── js/
│   ├── storage.js                          # [M1] window.O365.SafeStorage + progress & certificate persistence
│   ├── curriculum-index.js                 # [M1] window.O365.CURRICULUM (metadata for all 4 levels, 25 modules, 125 lessons)
│   ├── game-core.js                        # [M1] window.O365.GameShell, engine/lesson registries, WebAudio, PDF certificate, embed lock
│   ├── portal.js                           # [M1] Portal (index.html), docent.html, and embed.html controllers
│   ├── engines/
│   │   ├── engine-word.js                  # [M2] Registers engine 'word'
│   │   ├── excel-formula.js                # [M2] Shared NL+EN Excel formula lexer/parser/evaluator (window.O365.ExcelFormula)
│   │   ├── engine-excel.js                 # [M2] Registers engine 'excel'
│   │   ├── engine-powerpoint.js            # [M2] Registers engine 'powerpoint'
│   │   ├── engine-outlook.js               # [M2] Registers engine 'outlook'
│   │   ├── engine-onedrive.js              # [M3] Registers engine 'onedrive'
│   │   ├── engine-teams.js                 # [M3] Registers engine 'teams'
│   │   ├── engine-productivity.js          # [M3] Registers engine 'productivity' (OneNote / Forms / Planner modes)
│   │   └── engine-security-ai.js           # [M3] Registers engine 'security-ai' (MFA / AVG / Phishing / Copilot modes)
│   └── data/
│       ├── n1-basiscursus.js               # [M4] 5 lessons (n1-basis-w1 .. n1-basis-w5)
│       ├── n2-word.js                      # [M4] 5 lessons (n2-word-w1 .. w5)
│       ├── n2-excel.js                     # [M4] 5 lessons (n2-excel-w1 .. w5)
│       ├── n2-powerpoint.js                # [M4] 5 lessons (n2-powerpoint-w1 .. w5)
│       ├── n2-outlook.js                   # [M4] 5 lessons (n2-outlook-w1 .. w5)
│       ├── n2-onedrive-sharepoint.js       # [M4] 5 lessons (n2-onedrive-sharepoint-w1 .. w5)
│       ├── n2-teams.js                     # [M4] 5 lessons (n2-teams-w1 .. w5)
│       ├── n2-onenote-forms-planner.js     # [M4] 5 lessons (n2-onenote-forms-planner-w1 .. w5)
│       ├── n2-veilig-ai.js                 # [M4] 5 lessons (n2-veilig-ai-w1 .. w5)
│       ├── n3-*.js (8 files)               # [M5] 40 lessons (n3-<onderdeel>-w1 .. w5)
│       └── n4-*.js (8 files)               # [M6] 40 lessons (n4-<onderdeel>-w1 .. w5)
├── lessen/                                 # Locked standalone HTML entry points (zero duplicate engine code; Canvas & file:// ready)
│   ├── niveau-1/
│   │   └── week-1.html .. week-5.html      # [M4] 5 files (relative root ../../)
│   ├── niveau-2/
│   │   └── <onderdeel>/week-1..5.html      # [M4] 40 files (relative root ../../../)
│   ├── niveau-3/
│   │   └── <onderdeel>/week-1..5.html      # [M5] 40 files (relative root ../../../)
│   └── niveau-4/
│       └── <onderdeel>/week-1..5.html      # [M6] 40 files (relative root ../../../)
├── assets/
│   └── rocva-icons.js                      # [M1] Inline SVG ROCvA MBO College Westpoort logo + M365 app SVG icon helpers
└── tests/
    ├── unit/                               # [M1-M6] Node built-in test runner (`node --test`)
    │   ├── test_core.mjs                   # [M1]
    │   ├── test_engines_office.mjs         # [M2]
    │   ├── test_engines_collab.mjs         # [M3]
    │   ├── test_content_n1_n2.mjs          # [M4]
    │   ├── test_content_n3.mjs             # [M5]
    │   └── test_content_n4.mjs             # [M6]
    └── e2e/                                # [E2E Track] Python 3 + Playwright Chromium opaque-box E2E suite (NOT pipx pytest!)
        └── ...                             # Owned exclusively by E2E Testing Track (plus M7 Tier 5 adversarial additions)
```

---

## Interface Contracts

### 1. Canonical Lesson IDs & URLs
- **Lesson ID format**:
  - Niveau 1: `n1-basis-w1` .. `n1-basis-w5`
  - Niveaus 2, 3, 4: `n{2|3|4}-{onderdeelSlug}-w{1..5}` where `onderdeelSlug` ∈ `['word', 'excel', 'powerpoint', 'outlook', 'onedrive-sharepoint', 'teams', 'onenote-forms-planner', 'veilig-ai']`.
- **Entry URLs**:
  - Hub: `index.html`
  - Teacher Guide: `docent.html`
  - Canvas Embed Generator: `embed.html`
  - Universal Player: `les.html?id=<lessonId>` (supports `&embed=true` or `&embed=1` and `&lock=1`)
  - Locked Standalone Lesson Entry Point:
    - Niveau 1: `lessen/niveau-1/week-{1..5}.html` (sets `<body data-lesson-id="n1-basis-w{N}" data-locked="true" data-root="../../">`)
    - Niveaus 2–4: `lessen/niveau-{2|3|4}/{onderdeelSlug}/week-{1..5}.html` (sets `<body data-lesson-id="n{L}-{slug}-w{W}" data-locked="true" data-root="../../../">`)
  - Embed auto-detection: `js/game-core.js` enables embed mode whenever `?embed=true`, `?embed=1`, `body[data-embed="true"]`, OR `window.self !== window.top` is true. Locked mode (`data-locked="true"` or `?lock=1` or embed mode) hides portal navigation links and footer so students stay inside their Canvas assignment.
  - **Classic Script & CSS Loading (100% `file://` + GitHub Pages safe, ZERO 404s)**:
    - Each `lessen/**/*.html` locked standalone entry file includes relative `<link>` tags for `tokens.css`, `game-ui.css`, plus its engine stylesheet (`engines-office.css` and/or `engines-collab.css`), and classic `<script>` tags for `storage.js`, `rocva-icons.js`, `curriculum-index.js`, `game-core.js`, its required engine script(s) (e.g. `excel-formula.js` + `engine-excel.js`), and its module data file (`js/data/n{L}-{onderdeel}.js`).
    - `les.html?id=<lessonId>` loads `storage.js`, `rocva-icons.js`, `curriculum-index.js`, `game-core.js`, looks up `<lessonId>` in `window.O365.CURRICULUM`, and dynamically injects classic `<link rel="stylesheet">` and `<script>` tags (`document.createElement('script')` — 100% `file://` CORS-free!) for ONLY the required engine(s) and data pack! If no `id` is provided or `id` is invalid, `les.html` renders a clean Dutch fallback message with a link back to `index.html` (no 404s, no uncaught errors).

### 2. Global Namespace & Registry (`window.O365`)
All scripts attach cleanly to `window.O365 = window.O365 || {}`:
- `window.O365.registerEngine(engineName, engineObject)` — registers one of `'word' | 'excel' | 'powerpoint' | 'outlook' | 'onedrive' | 'teams' | 'productivity' | 'security-ai'`.
- `window.O365.registerLessons(lessonArray)` — registers an array of `LessonDefinition` objects into `window.O365.LESSONS[lesson.id]`.
- `window.O365.SafeStorage`:
  - `get(key, fallback)` / `set(key, value)` / `remove(key)` / `isPersistent()`
  - `getStudentName()` / `setStudentName(name)`
  - `saveLessonResult(lessonId, { score, passed, errors, completedMissions, totalMissions, timestamp })`
  - `getLessonResult(lessonId)` -> result object or `null`
  - `getModuleStats(level, onderdeelSlug)` -> `{ completed, passed, total: 5, avgScore, certificateReady }`
  - `getLevelStats(level)` -> `{ completed, passed, total }`
  - `getAllResults()` -> `{ [lessonId]: result }`
  - `resetAll()`
- Storage namespace key prefix: `'o365_mbo_v1_'`.

### 3. `LessonDefinition` Schema (`js/data/*.js` ↔ `js/game-core.js` ↔ `js/engines/*.js`)
Every one of the 125 lessons MUST conform strictly to this schema:
```js
{
  id: 'n2-word-w1',                       // Unique canonical ID
  level: 2,                               // 1 | 2 | 3 | 4
  onderdeel: 'word',                      // 'basis' for N1, or one of 8 canonical slugs for N2-N4
  onderdeelLabel: 'Microsoft Word',       // Dutch display title
  week: 1,                                // 1..5 (week 5 is always Praktijkproef)
  isExam: false,                          // true when week === 5
  title: '...',                           // Unique Dutch lesson title
  subtitle: '...',                        // Realistic MBO workplace context
  durationMinutes: 90,                    // MUST equal 90
  mosRefs: ['MO-110 1.1', 'MO-110 2.2'],  // Official MOS / MS Learn / MBO Raad references
  digCompRefs: ['3.1 (Niveau A)'],        // MBO Raad 3.1 / DigComp 3.0 active competences (NEVER 2.3, 2.5, 3.4, 4.3)
  leerdoelen: ['...', '...', '...'],      // 3-4 concrete observable Dutch learning objectives
  lesopbouw: [                            // MUST sum to exactly 90 minutes
    { fase: 'Start & Beroepscasus', minuten: 10, beschrijving: '...' },
    { fase: 'Korte Uitleg & Werkplekcontext', minuten: 15, beschrijving: '...' },
    { fase: 'Praktische HTML-Game Opdrachten', minuten: 50, beschrijving: '...' },
    { fase: 'BPV-Reflectie & Bespreking', minuten: 10, beschrijving: '...' },
    { fase: 'Afronding & Voortgangsbewijs', minuten: 5, beschrijving: '...' }
  ],
  spiekbriefje: [                         // Quick-reference tips & keyboard shortcuts for students
    { titel: '...', tekst: '...' }
  ],
  docenttips: '...',                      // Practical classroom / differentiation tip for the teacher
  bpvReflectie: ['...', '...'],           // 2 concrete workplace/internship reflection questions
  missions: [                             // 3 escalating practical HTML game missions (Week 5 Praktijkproef: 3-4)
    {
      id: 'n2-word-w1-m1',
      title: 'Opdracht 1: ...',
      engine: 'word',                     // 'word' | 'excel' | 'powerpoint' | 'outlook' | 'onedrive' | 'teams' | 'productivity' | 'security-ai'
      briefing: '...',                    // Concrete MBO workplace scenario & instructions
      hint: '...',                        // Actionable hint without giving away raw solution
      checklist: [                        // Live checklist items checked automatically by engine state
        { id: 'chk1', label: '...' },
        { id: 'chk2', label: '...' }
      ],
      config: { /* Engine-specific initial workspace state & deterministic goal validators */ }
    }
  ]
}
```
*(Note: Because `mission.engine` is per-mission, `n1-basis-w5` can seamlessly combine an `excel` mission and a `powerpoint` mission + integrated check inside one lesson!)*

### 4. Simulator Engine Contract (`js/game-core.js` ↔ `js/engines/*.js`)
Each engine registers via `window.O365.registerEngine(name, engineImpl)` where `engineImpl` provides:
- `name`: string (`'word'`, `'excel'`, etc.)
- `displayName`: Dutch Microsoft 365 app name (e.g., `'Microsoft Word'`)
- `accentColor`: hex color
- `mount(containerEl, mission, api)`:
  - Renders the authentic interactive simulator UI inside `containerEl` (touch-friendly ≥44px targets, keyboard-accessible, 2-tap alternative for drag-and-drop, zero external URLs).
  - Evaluates current workspace state after EVERY student action and calls:
    - `api.updateChecklist(statusMap)` where `statusMap` is `{ [checkId]: boolean }`.
    - `api.showFeedback(message, type)` (`type`: `'info' | 'success' | 'error'`).
    - `api.recordError(vakFeedbackMessage)` whenever the student executes an incorrect/unsafe action (increments error counter and shows clear Dutch explanation of *why*).
    - `api.completeMission({ summary })` automatically once all `checklist` items are `true` (or when student clicks explicit "Controleren / Afronden" on open-ended tasks and all checks pass).
  - Returns an instance controller `{ reset(), destroy(), getState(), evaluate() }`.
- **Anti-Stub & Anti-Cheat Rule**:
  - NO engine may render a radio-button/multiple-choice quiz as its core mechanic.
  - Every `checklist` item MUST evaluate real mutated simulator workspace state (e.g., DOM/model paragraph style, parsed Excel formula AST + evaluated cell value, slide layout/master/alt-text, email fields/attachments/rules/phishing report, cloud path/share permissions/version, Teams channel/thread/meeting state, OneNote/Forms/Planner model, redacted PII spans/prompt structure/flagged hallucinations).
  - Every engine exposes pure testable state-evaluation helpers (accessible in Node via CommonJS export) so `node --test` verifies mission solvability and invalid-action rejection deterministically!

### 5. `ExcelFormula` Contract (`js/engines/excel-formula.js`)
- Exposed at `window.O365.ExcelFormula` and `module.exports`:
  - `parse(formulaStr)` → AST node (or throws structured `ExcelError('#NAAM?' | '#WAARDE!' | '#VERW!' | '#DEEL/0!' | '#N/B')`)
  - `evaluate(formulaStr, getCellValue, visitedSet)` → `{ value, error, ast, usedFunctions, referencedCells }`
  - `canonicalizeFunctionName(name)` → maps Dutch & English names to canonical keys (e.g., `SOM` & `SUM` → `'SUM'`, `GEMIDDELDE` & `AVERAGE` → `'AVERAGE'`, `ALS` & `IF` → `'IF'`, `AANTAL` & `COUNT` → `'COUNT'`, `AANTALARG` & `COUNTA` → `'COUNTA'`, `AANTAL.LEEG` & `COUNTBLANK` → `'COUNTBLANK'`, `AANTAL.ALS` & `COUNTIF` → `'COUNTIF'`, `AANTAL.ALS.VOORWAARDEN` & `COUNTIFS` → `'COUNTIFS'`, `SOM.ALS` & `SUMIF` → `'SUMIF'`, `SOM.ALS.VOORWAARDEN` & `SUMIFS` → `'SUMIFS'`, `GEMIDDELDE.ALS` & `AVERAGEIF` → `'AVERAGEIF'`, `ALS.VOORWAARDEN` & `IFS` → `'IFS'`, `EN` & `AND` → `'AND'`, `OF` & `OR` → `'OR'`, `NIET` & `NOT` → `'NOT'`, `VERT.ZOEKEN` & `VLOOKUP` → `'VLOOKUP'`, `X.ZOEKEN` & `XLOOKUP` → `'XLOOKUP'`, `INDEX` → `'INDEX'`, `VERGELIJKEN` & `MATCH` → `'MATCH'`, `LINKS` & `LEFT` → `'LEFT'`, `RECHTS` & `RIGHT` → `'RIGHT'`, `DEEL` & `MID` → `'MID'`, `HOOFDLETTERS` & `UPPER` → `'UPPER'`, `KLEINE.LETTERS` & `LOWER` → `'LOWER'`, `LENGTE` & `LEN` → `'LEN'`, `TEKST.SAMENV` & `CONCAT` → `'CONCAT'`, `TEKST.COMBINEREN` & `TEXTJOIN` → `'TEXTJOIN'`, `UNIEK` & `UNIQUE` → `'UNIQUE'`, `SORTEREN` & `SORT` → `'SORT'`, `FILTER` → `'FILTER'`, `VANDAAG` & `TODAY` → `'TODAY'`, `AFRONDEN` & `ROUND` → `'ROUND'`, `BET` & `PMT` → `'PMT'`, `MIN` → `'MIN'`, `MAX` → `'MAX'`).
  - Supports both `;` and `,` argument separators and Dutch decimal `,` inside numeric arguments when `;` is used (e.g. `=ALS(C2>=5,5;"Voldoende";"Onvoldoende")`).
  - `shiftReferences(formulaStr, dRow, dCol)` → shifts relative cell references while preserving `$` absolute markers during Auto-Fill / Copy Down!

### 6. Automated Verification Commands (VM Toolchain)
- **Unit & Content Integrity Tests**: `node --test tests/unit/*.mjs` (Node `v22.23.5`)
- **JS Lint**: `eslint js/ assets/ tests/unit/` (ESLint `v10.15.0`)
- **Playwright E2E Tests**: `/opt/pyenv/shims/python3 tests/e2e/run_e2e.py` (or `python3 -m unittest discover -s tests/e2e`) — **NEVER** use `/opt/pipx/bin/pytest` for Playwright because pipx pytest runs in an isolated venv without `playwright`!

### 7. Public DOM & Accessibility Hooks (Portal, Shell & Simulators ↔ E2E Track)
To keep E2E tests opaque-box yet deterministic across all 4 levels, 8 simulators, and 125 lessons:
- **Document landmarks**: `lang="nl"` on `<html>`; `<main>`, `<header>`, `<nav>`, `<h1>` present in hub pages; header/nav hidden when embed/locked mode is active (`body.is-embed`, `body.is-locked`).
- **Portal (`index.html`)**:
  - Level switcher buttons with `data-level="1".."4"` and `role="tab"` / `aria-selected`.
  - Module cards with `data-level`, `data-onderdeel`, and links to each week `1..5` (`data-lesson-link="<lessonId>"`).
  - Student name input (`#student-name-input`) and printable A4 Voortgangspaspoort button (`[data-action="print-passport"]`).
- **Lesson & Game Shell (`les.html` & `lessen/**/*.html`)**:
  - Root container `#app` with `data-lesson-id="<lessonId>"`, `data-level`, `data-onderdeel`, `data-week`, `data-embed="true|false"`, `data-locked="true|false"`.
  - 90-minute lesson plan toggle (`[data-action="toggle-lesplan"]`) & panel (`[data-panel="lesplan"]`) showing exact 90-min phases summing to 90 min.
  - Mission tabs (`[data-mission-tab="<missionId>"]`), live checklist items (`[data-check-id="<chkId>"]` with `data-done="true|false"`), error counter (`[data-metric="errors"]`), score readout (`[data-metric="score"]`), feedback banner (`[data-role="feedback"]`), Spiekbriefje toggle (`[data-action="toggle-spiekbriefje"]`), Reset button (`[data-action="reset-mission"]`), Fullscreen button (`[data-action="toggle-fullscreen"]`).
  - Simulator mount container (`[data-simulator-engine="<engineName>"]`) containing real interactive controls (buttons, inputs, contenteditable/cells, clickable canvas/list items — never passive quiz-only radio groups).
  - Completion Certificate panel (`[data-panel="certificate"]`): unlocked ONLY when score ≥ 80% and all missions completed; contains student name input (`[data-input="cert-student-name"]`), inline SVG ROCvA logo (`svg`), score/date readout, and Print/Save PDF button (`[data-action="print-certificate"]`).
- **Teacher Guide (`docent.html`)**: Filterable by level `1..4` and onderdeel; displays all 125 90-min lesson plans and MOS/MBO Raad DigComp 3.0 alignment.
- **Canvas Embed Generator (`embed.html`)**: Selectors for level, onderdeel, week; outputs copyable `<iframe src="...lessen/...?embed=true" ...>` snippet in `[data-output="embed-code"]` with copy button (`[data-action="copy-embed"]`).


---

## Optimization Pass (`optimaliseer` + ROC van Amsterdam Logos — 2026-12-12)

### Additional Feature Inventory (Survey-Verified)
| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F21 | ROC van Amsterdam · MBO College Westpoort Inline SVG Branding Everywhere | Sharpened `rocvaLogo` + new `rocvaMark` in `assets/rocva-icons.js`; visible in lesson topbar (all 125 locked lessons + Canvas embed), `les.html` header, `docent.html` hero/print, all footers (`variant: 'dark'`), embed preview, Win11 Start menu, PowerPoint Slide Master, and M365 tenant headers | OPT-1, OPT-2, OPT-3 | `ORIGINAL_REQUEST.md`, `explorer_survey_1..3` |
| F22 | Shared `window.O365.SimUI`, Shell A11y & Portal Perf | `window.O365.SimUI` (`clampPopup`, `bindOutsideAndEscape`, `createHistory`) in `js/game-core.js`; Spiekbriefje & Win11 Start ARIA/outside-click; debounced `docent.html` search; `index.html` quick-resume; full static hygiene & `SimUI` unit tests | OPT-1 | `explorer_survey_3` |
| F23 | Core Office 4 Simulators Deep Optimization (Word, Excel, PowerPoint, Outlook) | Fix all 10 P0 bugs (Word QAT Undo live enable, paste-at-selection, Find close/Escape, dynamic page count; Excel line/pie SVG charts, `insert-fx` draft retention, inline Tab/Escape, 6 advertised shortcuts + `F4` `$`; Outlook AVG CC+To guard; PowerPoint `Ctrl+S` in inputs + text Undo history) + P1 direct editing & 1-to-1 M365 realism (PowerPoint subtitle & ROCvA SVG Diamodel logo, Presenter View arrows, SmartArt/table visuals; Outlook real B/I/U bar, `Ctrl+E` live search, working `Prioriteit`/`Overige`, `Doorsturen`, discard draft; Word ribbon caret preservation & font/spacing Undo; Excel interactive Name Box, `fx`, header selection, active-col sort, flexible fill-handle) + Fluent SVG icon unification | OPT-2 | `explorer_survey_1` |
| F24 | Cloud, Collab, Productivity & Security/AI 4 Simulators Deep Optimization | Fix all 8 P0 bugs (Planner live-save preventing data loss; Escape in Productivity/Security-AI & inside OneDrive dialogs; OneDrive orphaned edit state & dead Backspace; Teams `new-chan-priv` persistence & nested `<main>`; >=44px touch targets & 375px tooltip wrap; 1024px Canvas iframe responsive layout) + P1 direct editing & 1-to-1 realism (Forms inline title & choice options + delete/type; Teams real formatting bar & `@mention` picker + Meeting Chat + Governance tabs; OneDrive clickable Details sorting, accurate status size, Undo/Redo, touch Open button; Security/AI phishing Header/SPF/DKIM inspector, interactive toolbar, live passphrase checklist; OneNote Undo/Redo/formatting/search; Planner `+ Item` checklist & bucket rename) + ROCvA tenant badges | OPT-3 | `explorer_survey_2` |

### Optimization Milestones
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| OPT-1 | Platform, ROCvA Logos, Shared `SimUI`, Shell & Portal | `assets/rocva-icons.js`, `js/game-core.js`, `js/portal.js`, `css/game-ui.css`, `css/portal.css`, `index.html`, `les.html`, `docent.html`, `embed.html`, `tests/unit/test_core.mjs` | Survey | DONE (verified in OPT-4 Iter 2) |
| OPT-2 | Core Office 4 Simulators Optimization | `js/engines/engine-word.js`, `js/engines/engine-excel.js`, `js/engines/engine-powerpoint.js`, `js/engines/engine-outlook.js`, `css/engines-office.css`, `tests/unit/test_engines_office.mjs` | OPT-1 | DONE (verified in OPT-4 Iter 2) |
| OPT-3 | Cloud/Collab/Productivity/Security-AI 4 Simulators Optimization | `js/engines/engine-onedrive.js`, `js/engines/engine-teams.js`, `js/engines/engine-productivity.js`, `js/engines/engine-security-ai.js`, `css/engines-collab.css`, `tests/unit/test_engines_collab.mjs` | OPT-1 | DONE (verified in OPT-4 Iter 2) |
| OPT-4 | Final Whole-Project Verification & Forensic Audit | Full ESLint, Node unit tests, Playwright E2E Tiers 1–4 (253 tests), whole-project Forensic Integrity Audit | OPT-2, OPT-3 | DONE (ESLint 0/0, 64/64 unit, E2E 253/253 PASS, 2/2 Reviewers APPROVE, 2/2 Challengers APPROVE, Auditor CLEAN) |

### New Interface Contracts (`OPT-1` → `OPT-2` / `OPT-3`)
- `window.O365.Icons.rocvaMark({ size = 24, variant = 'light' })`: returns pure inline `<svg>` square ROC van Amsterdam red emblem mark (zero external URLs).
- `window.O365.SimUI`:
  - `clampPopup(popupEl, boundsEl)`: clamps horizontal position of an open dropdown/popover inside `boundsEl` (or viewport) so `0px` horizontal overflow is guaranteed.
  - `bindOutsideAndEscape(rootEl, onDismiss)`: binds `document` click-outside and `keydown` Escape dismissal; returns `cleanup()` function for `destroy()`.
  - `createHistory(limit = 40)`: returns `{ push(snap), undo(), redo(), canUndo(), canRedo(), reset(initialSnap), current() }`.

---

## Round 5: Realistische Trainingsomgeving & Leskwaliteit (2026-12-14)

### Additional Feature Inventory (Survey-Verified by `explorer_r5_lessons_1`, `explorer_r5_shell_2`, `explorer_r5_simulators_3`)
| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F25 | Oefenmodus vs. Zelfstandig / Praktijkproef-modus, Foutenlogboek & BPV-Reflectie | Toggleable `practiceMode` (`guided` vs. `independent`, default `independent` on Week 5 `isExam: true`, in `.shell-sidebar` for 0px overflow); persistent per-mission `Aandachtspunten` error log + targeted `.retry-banner` CTA; interactive post-lesson debrief & `bpvReflectie` self-check persisted in `SafeStorage`; Werkopdracht framing + session pacing timer + `<kbd>` shortcut formatting; portal weak-spot filters (`Alle`/`Nog te doen`/`Herkansen (<80%)`/`Behaald`) & smart next-lesson bar; opt-in `embed.html` exam-mode toggle | R5-1 | `explorer_r5_shell_2`, `explorer_r5_lessons_1` |
| F26 | Core Office 4 Simulators M365 "WHY" Diagnostics & Micro-Interactions | Excel specific Dutch explanations for `#NAAM?`/`#DEEL/0!`/`#WAARDE!`/`#VERW!`/`#N/B`, Auto-Fill Down `$` diagnostic warning, anti-hardcoding rationale, live Dutch function-syntax hint pill; Outlook `Allen beantwoorden` warning, AVG BCC guard on `requireBcc`, `Ctrl+B/I/U` in compose textarea; Word direct-formatting vs. Heading Styles tip & PDF alt-text warning; PowerPoint non-silent object actions, accurate a11y copy, section validation & Slide Master rationale | R5-2 | `explorer_r5_simulators_3` |
| F27 | Cloud, Collab, Productivity & Security/AI M365 "WHY" Diagnostics | Security/AI expanded Dutch PII regex (emails, `06-`, `NL..` IBAN, `geboortedatum`/`pincode`/`paspoort`) with category explanation, `avg-verify` remaining count & AI hallucination rationale; Teams wrong-channel / new-post-instead-of-thread nudges & pre-join meeting guard; OneDrive illegal filename char validation, non-PII `"Iedereen met de link"` warning & same-folder move notice; Productivity Forms `"Iedereen"` org-scope warning, specific question-setting explanations, OneNote `Ctrl+B/I/U` & Planner overdue rationale | R5-3 | `explorer_r5_simulators_3` |
| F28 | Rich Workplace Lesson Data, Validator Fixes & Spiekbriefje Depth | Fix 4 confirmed briefing/checklist ↔ validator bugs (`n1-basis-w3-m1`, `n2-veilig-ai-w1-m3`, `n2-veilig-ai-w5-m1`, `n4-veilig-ai-w1-m1`); eliminate all 46 default-only Week 5 Praktijkproef workspaces + diversify `veilig-ai` N2–N4 cases; expand all 27 single-block Word missions to 3–5 block workplace documents; enrich all 93 single-tip N2–N4 `spiekbriefje` arrays to ≥2 tips with M365 shortcuts; add workplace `completionSummary` to Week 5 Praktijkproeven | R5-4 | `explorer_r5_lessons_1` |

### Round 5 Milestones (Exclusive File Ownership)
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| R5-1 | Shell, Praktijkproef Mode, Mistake Coaching, BPV-Reflectie & Portal | `js/game-core.js`, `js/storage.js`, `js/portal.js`, `css/game-ui.css`, `css/portal.css`, `index.html`, `embed.html`, `tests/unit/test_core.mjs` | Survey | DONE (ESLint 0/0, 45/45 unit) |
| R5-2 | Core Office 4 Simulators Diagnostics & Micro-Interactions | `js/engines/engine-excel.js`, `js/engines/engine-word.js`, `js/engines/engine-outlook.js`, `js/engines/engine-powerpoint.js`, `css/engines-office.css`, `tests/unit/test_engines_office.mjs` | Survey | DONE (ESLint 0/0, 21/21 unit) |
| R5-3 | Cloud/Collab/Productivity/Security-AI 4 Simulators Diagnostics | `js/engines/engine-security-ai.js`, `js/engines/engine-teams.js`, `js/engines/engine-onedrive.js`, `js/engines/engine-productivity.js`, `css/engines-collab.css`, `tests/unit/test_engines_collab.mjs` | Survey | DONE (ESLint 0/0, 21/21 unit) |
| R5-4 | Lesson Data Realism, Validator Fixes, Spiekbriefje & Workspaces | `js/data/n1-basiscursus.js`, `js/data/n2-*.js`, `js/data/n3-*.js`, `js/data/n4-*.js`, `tests/unit/test_content_n1_n2.mjs`, `tests/unit/test_content_n3.mjs`, `tests/unit/test_content_n4.mjs` | Survey | DONE (ESLint 0/0, 4/4 content suites, 0 defaults/stubs) |
| R5-5 | Final Verification Wave & Whole-Project Forensic Audit | Full ESLint, Node unit tests, Playwright E2E Tiers 1–4 (253+ tests), 2 Reviewers + 2 Challengers + 1 Forensic Auditor | R5-1..R5-4 | DONE (Iter 2 PASS: ESLint 0/0, 92/92 unit, 253/253 E2E, 2/2 Reviewers APPROVE, 2/2 Challengers APPROVE, Auditor CLEAN) |

---

## Round 6: 1-op-1 Echtheidscheck Alle 375 Oefeningen & Alle 8 Layouts (2026-12-14)

### Additional Feature Inventory (Survey-Verified by `explorer_r6_data_office_1`, `explorer_r6_data_collab_2`, `explorer_r6_visual_layout_3`)
| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F29 | Core Office 4 Simulators + Shell 1-to-1 Layout, Ribbon & Shortcut Parity | Fix Word/Excel/PowerPoint 1280px `.sim-ribbon-tabs` clipping (`Opmerkingen`/`Delen` 100% visible) & 375px `.sim-statusbar` zoom clipping; fix Word `.word-ruler__text` +5px overflow; fix Outlook `.sim-titlebar__meta` 18–31px overflow; make `.site-header` `position: static` on `<=768px`; widen `.sim-profile-badge`; Word `minResolvedComments` rule + `Opmaak kopiëren` label; Excel split `Gegevensvalidatie` + `Wat-als-analyse ▾` (with `Doelzoeken`) on `Gegevens` + `Start → Lettertype` `B`/Opvul polish; PowerPoint fix duplicate subtitle on Title Slide + no `"Geen alt-tekst"` on plain textboxes + `Ctrl+G`/`Ctrl+Shift+G`/`Ctrl+K`/`Ctrl+D` + `Schikken` on `Start` + `Controleren` tab; Outlook `Ctrl+1/2/3` & `Insert` shortcuts | R6-1 | `explorer_r6_data_office_1`, `explorer_r6_visual_layout_3` |
| F30 | Cloud/Collab/Productivity/Security-AI Missing BEM CSS & 1-to-1 Parity | Add complete M365-authentic CSS in `css/engines-collab.css` for all 85 unstyled `.sec-*` classes (Entra/MFA, Word+Purview, Copilot chat/sources, tab icon gaps) and all 60 unstyled `.prod-*` classes (OneNote, Forms share link/donuts, Planner checklists/details, mode tab gaps); fix OneNote date+time missing space; implement OneNote `Ctrl+1`/`Ctrl+2`/`Ctrl+E` shortcuts + tooltips; fix Forms `"1 vraag"` singular & Planner footer tip; OneDrive `SharePoint-bibliotheek` in left nav pane + `Alt+ArrowUp` + `✏ Naam wijzigen`; Teams `.teams-rail__ico` badge overflow & mobile scrollable channel tabs + `config.meeting.joined` support | R6-2 | `explorer_r6_data_collab_2`, `explorer_r6_visual_layout_3` |
| F31 | All 25 Lesson Data Packs (375 Missions) 1-to-1 Alignment & Validator Completeness | Fix all 27 Core Office P0 + 12 P1 + 7 P2 data issues (`n3-word-w4-m2` `minResolvedComments: 1`, 5 misleading "of" briefings, 6 wrong tab/button refs, 22+2 incomplete combined checklist validators, `Stijlset`→`Ontwerpen`, `Overgangen / Animaties`→separate tabs, `+ Nieuw bericht`→`+ Nieuwe e-mail`, P2 hints & `n4-excel-w1-m3` title) AND all 16 Collab/AI P0 + 6 P1 categories (15 missing/contradictory validators & stale `n2-veilig-ai-w4-m2` hint, `n4-teams-w3-m2` join step, browser-reserved `Ctrl+N` nuance, 11× `"Bestanden & Tabs"`→`"Bestanden"`, 15× leaked `tf1` IDs, updated Teams/OneNote/Forms/Planner/OneDrive/Security-AI button & path names) | R6-3 | `explorer_r6_data_office_1`, `explorer_r6_data_collab_2` |

### Round 6 Interface Contracts
- `engine-word.js` `review` rule supports `minResolvedComments: <number>` (passes when `state.comments.filter(c => c.resolved).length >= rule.minResolvedComments`), used by `n3-word-w4-m2`.
- `engine-teams.js` `createInitialState` honors optional `config.meeting && config.meeting.joined === true`.

### Round 6 Milestones (Exclusive File Ownership)
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| R6-1 | Core Office 4 Simulators + Shell CSS, Shortcuts & 1-to-1 Layout | `js/engines/engine-word.js`, `js/engines/engine-excel.js`, `js/engines/engine-powerpoint.js`, `js/engines/engine-outlook.js`, `css/engines-office.css`, `css/game-ui.css`, `tests/unit/test_engines_office.mjs` | Survey | DONE (ESLint 0/0, 25/25 unit, 1280px/375px 0px clip/overflow) |
| R6-2 | Cloud/Collab/Productivity/Security-AI CSS (145 BEM classes) & 1-to-1 Parity | `js/engines/engine-onedrive.js`, `js/engines/engine-teams.js`, `js/engines/engine-productivity.js`, `js/engines/engine-security-ai.js`, `css/engines-collab.css`, `tests/unit/test_engines_collab.mjs` | Survey | DONE (ESLint 0/0, 25/25 unit, 0 unstyled `.sec-*`/`.prod-*`) |
| R6-3 | All 25 Lesson Data Packs (375 Missions) Validator & 1-to-1 Copy Alignment | `js/data/n1-basiscursus.js`, `js/data/n2-*.js`, `js/data/n3-*.js`, `js/data/n4-*.js`, `tests/unit/test_content_n1_n2.mjs`, `tests/unit/test_content_n3.mjs`, `tests/unit/test_content_n4.mjs` | Survey | DONE (ESLint 0/0, 4/4 content suites, 0 stale copy/tf1) |
| R6-4 | Final Whole-Project Verification Wave & Forensic Audit | Full ESLint, Node unit tests, Playwright E2E Tiers 1–4 (253+ tests), live 1280px/375px layout check, 2 Reviewers + 2 Challengers + 1 Forensic Auditor | R6-1, R6-2, R6-3 | DONE (Iter 2 PASS: ESLint 0/0, 101/101 unit, 253/253 E2E, 2/2 Reviewers APPROVE, 2/2 Challengers APPROVE, Auditor CLEAN) |

---

## Round 7: Realisme & Didactiek Optimalisatie (2026-12-17)

### Additional Feature Inventory (Survey-Verified by `explorer_r7_office_1`, `explorer_r7_collab_2`, `explorer_r7_didactics_shell_3`)
| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F32 | Shell Didactics, Workspace Recovery & Portal/Teacher Continuity | Fix `.shell-topbar` `ec1d50e` cascade regression (`<=90px` at `1280×900`, `<=115px` at Canvas `1024×760`, ~100px workspace reclaimed); 3-step progressive hint ladder (`buildProgressiveHints`, N1 Trap 1+2 / N2–N4 Trap 1→2→3); structured Werkopdracht + 1-to-1 `leerdoelen[idx]` linkage (`parseWerkopdracht`, `<kbd>` shortcuts); post-mission Praktijktransfer card (`buildMissionTakeaway`, `[data-role="mission-takeaway"]`); repeat-mistake auto-expand + calm recovery nudge (`errors >= 3`); authentic Praktijkproef (`usedGuidedHelp` cert-badge fix, stop timer on completion, `<details>` emergency hint in `independent` Spiekbriefje, per-mission diagnostic debrief + `"Verbeter Opdracht X"`); mobile quick-jump (`<=1023px`); surface `SafeStorage` `attentionPoints`, `"Zelfstandig"` badges & `#portal-search-input` on `index.html`; clickable MOS filters, Praktijkproef toggle & exam launch links on `docent.html`; `leerdoelen` preview & Week-5 note on `embed.html`; aligned `ROC van Amsterdam \| Flevoland` fallback brand copy | R7-1 | `explorer_r7_didactics_shell_3` |
| F33 | Core Office 4 Simulators Deep Realism & Bug Fixes | **PowerPoint**: fix dead Theme Gallery (`data-pact="set-theme"` + `theme` alias, `dark` swatch), fix `Hoog Contrast` invisible white-on-white logo, add `.ppt-thumb__preview--{rocva,dark,highcontrast}`, fix `Tekstvak` `"undefined"`, `textAnyOf` in `slideTitleIncludes`, dynamic alt-text `minLength`, undoable `objFmt` + `Ctrl+B/I/U`, resize handles on `selectObjInPlace`, animation order badges + live CSS preview, filmstrip section dividers, realistic Presenter View. **Outlook**: fix `sentMail` AVG-BCC guard & `getOpenTabsForMission`, `editor` calAccess label, `cfg.defaultAttachment`, diagnostic `send-mail` coaching + recoverable draft, case-insensitive `add-rule`, legitimate-mail `escalate` guard, interactive `08:00–17:00` clickable calendar slots, multi-category picker, neutral attachment chips, inspectable safe phishing link, consistent `"+ Nieuwe e-mail"` / folder labels. **Word**: live `.word-page--styleset-*` CSS & labels, `Bestand → Documentcontrole` menu item + `inspector` PDF guard, fix `ico('lock')`/`ico('copy')`, `minLength: 0` fix & dynamic alt-text threshold, `revisionStatuses` support, authentic multi-line clickable TOC, contextual Mail Merge preview from `state.blocks`, real Spelling check + `F7`/`Ctrl+]`/`Ctrl+[`, full `formatPainter`, Track Changes margin bar. **Excel**: complete Undo/Redo (`cellItalic/Underline/Align/Dec/Border/Color`), wire `Ctrl+I`/`Ctrl+U`, expand `EXCEL_SYNTAX_HINTS` to all 35 NL/EN functions + active-arg highlight, targeted formula-result coaching, interactive PivotTable `Draaitabelvelden`, validated Goal Seek (`targetCell`/`targetValue`), all-column Filter + AutoFilter chevrons, Conditional Formatting skips totals + visible threshold, prevent unclosed-paren commit | R7-2 | `explorer_r7_office_1` |
| F34 | Cloud/Collab/Productivity/Security-AI 4 Simulators Deep Realism & Bug Fixes | **Security/AI**: add `.invalid` + TLDs to `buildMessageHtml` so all 5 Outlook phishing links are clickable hotspots, fix `classifyFlag` priority (`n4-veilig-ai-w1-m2`), fix `urlPreviewBar` (preserve `http://`, strip trailing `.`, domain check), add `DMARC` header, targeted `ph-safe` coaching, sync `buildCopilotPromptPreview` to `detectCopilotPiiCategory`, genuine `Werk`/`Web` grounding sources & warning, live 4-part Prompt Quality Meter (0–100%), hallucination counter + `[Bron controleren]` + claim explanations, weak-password dictionary/pattern penalty + crack-time badge, concrete MFA push-fatigue telemetry, Purview `medical`/`empid` + art. 9 AVG feedback. **Productivity**: real interactive Forms Preview (`ui.previewOpen`, dynamic branching revealing Sectie 2, live validation, required `*`, real `Verzenden` submit, real `Antwoorden` charts), replace `rocva` `#ed1a3b` Forms swatch with pure M365 `orange` `#ca5010`, unify Planner card/detail label colors (`PLANNER_LABEL_COLORS`) + checklist progress bar + board quick-complete + bucket-rename sync, OneNote interactive tags + meeting-notes template + cursor `on-fmt` + `onenoteTag` alias. **OneDrive**: fix `.wex-tiles`→`.wex-grid`, wire `Alt+Shift+P`, collapse Details pane at `<=1120px`, Version History visual diff + `pushHistory()`, edit `Afdeling` + custom SharePoint metadata columns, Share dialog `<label>`s + specific-people input + `Koppeling kopiëren` + missing-requirement nudges, Details pane folder summary/preview/PII badge, Recycle Bin pluralization + 30-day note. **Teams**: visual full-screen AVG-leak preview + wireframe share cards, interactive lobby `Toelaten`/`Weigeren`, pre-join `ask-consent` guard, `postCreated.channelNameIncludes`, reply/channel nudges + `@` quick button, file-type-aware co-authoring starter + announcement headline | R7-3 | `explorer_r7_collab_2` |
| F35 | Core Office & N1 Lesson Data Realism, Exam Integrity & Custom Workspaces | Fix `n1-basis-w5-m3` `"Stage"/"Lunch"` exam contradiction (`textAnyOf`), `n4-excel-w5-m2` `1–100`/Goal Seek contradiction (`B2=80`→`B5=250`), 10 shallow/mismatched validators (`n4-excel-w1-m3`, `n3-excel-w5-m1`/`w2-m2`, `n2-word-w4-m1`, `n3-word-w4-m1`, `n4-word-w3-m3`/`w5-m1`, `n4-powerpoint-w3-m2`/`w5-m3`, `n3-powerpoint-w4-m3`/`w5-m3`, `n4-outlook-w2-m1`); remove verbatim formula spoilers from 20 N3/N4 & Exam Excel briefings; author custom workplace slide decks for all 26 default PowerPoint missions (incl. `n4-powerpoint-w4-m2` & all 12 N4 W1–W4); author custom inboxes/calendars for 21 default Outlook missions; upgrade 12 multi-`sentMail` missions to single-email integrity; enrich 10 thin 2-block Word docs + custom Mail Merge recipients + N4 PivotTable datasets; de-giveaway N3/N4 checklist labels + fix UI copy (`n1-basis-w1-m2/m3`, `n1-basis-w4-m2`, `n1-basis-w3-m3`, `n2-excel-w4-m1`, `n3-outlook-w3-m1`, `n4-excel-w3-m1/w5-m2`, `n4-word-w4-m3`) | R7-4A | `explorer_r7_office_1`, `explorer_r7_collab_2` |
| F36 | Collab/Cloud/Productivity/AI Lesson Data Workspaces, Plausible AI Hallucinations & Validator Alignment | Replace all 74 remaining N2–N4 default workspaces (33 Teams, 30 Productivity, 11 OneDrive) with distinct Dutch MBO sector scenarios; fix all 6 checklist↔validator mismatches (`n4-onenote-forms-planner-w1-m2`, `n3-onenote-forms-planner-w5-m3`, `n4-onenote-forms-planner-w2-m3`, `n2-veilig-ai-w5-m2`, plus `channelNameIncludes` on `n3-teams-w1-m1`/`w5-m1`, `n4-teams-w1-m1`/`w4-m3`); sync hints on all 6 Forms `previewSubmitted` missions to guide live `Voorbeeld → Verzenden`; upgrade 6 cartoon N3/N4 AI hallucinations (`Digitale Koffiewet`, `500 euro CC-BY`, `CBS 2029`, etc.) to subtle plausible workplace fabrications + `explanation` fields; update remaining stale OneDrive toolbar/emoji copy & enrich 5 terse briefings + 2 terse hints | R7-4B | `explorer_r7_collab_2` |

### Round 7 Interface Contracts
- `js/game-core.js` exports pure testable helpers: `buildProgressiveHints(missionState, lessonMeta)`, `parseWerkopdracht(mission, lessonMeta)`, `buildMissionTakeaway(missionState, lessonMeta, activeIndex)`.
- `js/engines/engine-powerpoint.js`: `slideTitleIncludes` supports optional `textAnyOf: string[]` (passes if slide title includes any entry, case-insensitive).
- `js/engines/engine-word.js`: `imageAltText` honors `minLength: 0` cleanly (`rule.minLength !== undefined ? Number(rule.minLength) : 8`); `review` supports optional `revisionStatuses: { [revId]: 'accepted'|'rejected' }`; `mailMerge` supports optional `config.mailMerge.recipients`.
- `js/engines/engine-excel.js`: `goalSeek` honors optional `targetCell` and `targetValue` (numeric tolerance `0.5`).
- `js/engines/engine-teams.js`: `postCreated` honors optional `channelNameIncludes` (matches name of target post's channel, case-insensitive).
- `js/engines/engine-productivity.js`: Forms `Voorbeeld` (`fm-preview`) opens interactive preview (`ui.previewOpen`); clicking `Verzenden` (`fm-prev-submit`) validates required/validation rules and sets `state.forms.previewSubmitted = true` + `state.forms.lastSubmission`; `evaluateSingleRule` supports `onenoteTag` alias.
- `js/engines/engine-security-ai.js`: Copilot AI output items support optional `explanation` string rendered when flagged/inspected.

### Round 7 Milestones (Exclusive File Ownership)
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| R7-1 | Shell Didactics, Workspace Recovery & Portal/Teacher Continuity | `js/game-core.js`, `js/portal.js`, `css/game-ui.css`, `css/portal.css`, `index.html`, `docent.html`, `embed.html`, `tests/unit/test_core.mjs` (append-only new tests) | Survey | DONE (verified in R7-5 Iter 2: ESLint 0/0, 51/51 unit, Playwright 4-viewport 0px ov, `tbH=76px/105px`) |
| R7-2 | Core Office 4 Simulators Deep Realism & Bug Fixes | `js/engines/engine-word.js`, `js/engines/engine-excel.js`, `js/engines/engine-powerpoint.js`, `js/engines/engine-outlook.js`, `css/engines-office.css`, `tests/unit/test_engines_office.mjs` (append-only new tests) | Survey | DONE (verified in R7-5 Iter 2: ESLint 0/0, `+482/-0` append-only, 4-viewport 0px ov & 0 hard-clipped) |
| R7-3 | Cloud/Collab/Productivity/Security-AI 4 Simulators Deep Realism & Bug Fixes | `js/engines/engine-onedrive.js`, `js/engines/engine-teams.js`, `js/engines/engine-productivity.js`, `js/engines/engine-security-ai.js`, `css/engines-collab.css`, `tests/unit/test_engines_collab.mjs` (append-only new tests) | Survey | DONE (verified in R7-5 Iter 2: ESLint 0/0, `+724/-0` append-only, 7/7 phishing links, Forms preview & strict booleans verified) |
| R7-4A | Core Office & N1 Lesson Data Realism, Exam Integrity & Workspaces | `js/data/n1-basiscursus.js`, `js/data/n{2,3,4}-{word,excel,powerpoint,outlook}.js` (13 files) | R7-2, R7-3 | DONE (verified in R7-5 Iter 2: ESLint 0/0, 0 default PPT/Outlook decks, 0 thin Word docs, 0 N3/N4/Exam Excel spoilers, 195-mission audit PASS) |
| R7-4B | Collab/Cloud/Productivity/AI Lesson Data Workspaces & Alignment | `js/data/n{2,3,4}-{onedrive-sharepoint,teams,onenote-forms-planner,veilig-ai}.js` (12 files) | R7-3 | DONE (verified in R7-5 Iter 2: ESLint 0/0, 0/180 defaults, 100/100 AI explanations, 0 cartoon hallucinations, 180-mission audit PASS) |
| R7-5 | Final Whole-Project Verification Wave & Forensic Audit | Full ESLint 0/0, 120 Node unit tests, 253 Playwright E2E tests, live 1280×900/1024×760/768×1024/375×812 layout probes, 2 Reviewers + 2 Challengers + 1 Forensic Auditor | R7-1..R7-4B | DONE (Iter 2 PASS: ESLint 0/0, 120/120 unit, 253/253 E2E, 4-viewport 0px ov/0 clip/0 small, 2/2 Reviewers APPROVE, 2/2 Challengers APPROVE, Auditor CLEAN) |
| R7-6 | Git Commit, Push to `main` & GitHub Pages Live Verification | Clean git commit, push to `origin main`, verify GitHub Pages deploy & live site | R7-5 | DONE (commit `853af56`, Pages run `50045234871`, VICTORY CONFIRMED by `victory_auditor_10`) |

---

## Round 8: Diepgaande Kwaliteits-, Print/PDF-, WCAG AA-, Formula/Engine- & Leerdoel-Optimalisatie (2026-12-20)

### Additional Feature Inventory (Survey-Verified by `explorer_r8_11_office_1`, `explorer_r8_11_collab_2`, `explorer_r8_11_shell_ux_3`)
Every single Round 8 Survey finding is mapped to a concrete milestone (zero unassigned):

| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F37 | Shell/Portal/Docent/Embed Print-PDF Perfection, WCAG AA Contrast, Progress Continuity, Offline Backup & Keyboard/Search UX | **S-01**: 1-page A4 Voortgangspaspoort PDF (`index.html`, override `@media (max-width: 960px)` inside print, single-row meta, compact table/footer for empty/populated/120-char names). **S-02**: `docent.html` print PDF with 0 single-line orphan pages, visible `.matrix-filter-btn` text in Matrix 3A/3B `"Dekking"` column, padded eyebrow, zero print shadows. **S-03**: Fix all 10 WCAG 2.1 AA contrast regressions (`--roc-red` → `--roc-red-hover` `#D01230` 5.51:1 / `--roc-red-text` `#B20D27` 6.41:1). **S-04**: Fix `attempts` 3× inflation on 1st-try pass (`countAttempt` flag in `SafeStorage.saveLessonResult`), stop partial 1/3 progress from showing `"Herkansen · 33%"` / entering `Oefenpunten` / diluting `avgScore` / overwriting already-passed lessons (`"Bezig · X/Y"`). **S-05**: `resolveMissionLeerdoel` optional explicit `mission.leerdoel` override + fallback. **S-06**: Clickable cross-level search jump buttons & filter-reset button on `index.html`. **S-07**: Keyboard/focus/ARIA fixes (Win11 Start focus-in + Escape/close restore, Lesplan close button + Escape, Maximize `aria-pressed`, audio/fullscreen `title`). **S-08**: `embed.html` print ROCvA logo + dark-on-light code/chrome + `break-inside: avoid`; locked `les.html` print-only notice + printable open Lesplan (preserving `test_f14_02` empty-name certificate print). **S-09**: Offline JSON progress export/import (`SafeStorage.exportBackup`/`importBackup`, pure `Blob`+`FileReader`, zero network calls). **S-10 (UI)**: Render `lesson.bpvReflectie` in `docent.html` when present. **S-11/S-12**: Compact mobile `375×812` topbar/footer & root HTML meta/copy polish | R8-1 | `explorer_r8_11_shell_ux_3` |
| F38 | Core Office 4 Simulators + Excel Formula Engine Deep Bug Fixes, WCAG AA & Realism | **Formula Engine (`excel-formula.js`)**: `parenStack` Dutch decimal comma inside grouping parens `(B2*1,21)+10` & 1-arg functions `=ABS(-12,5)`; 2D row-preserving `FILTER` & `SORT(range, sort_index, order)`; Excel-authentic blank-vs-0 comparisons; timezone-safe & Dutch `DD-MM-YYYY` `YEAR`/`MONTH`/`DAY`; wildcard `=`/`<>` in `buildCriteriaMatcher`; `INDEX(mat, 0, col)` / `(row, 0)`; scientific-notation-safe `shiftReferences`. **Outlook**: `syncSelectedEmail()` eliminating stale hidden-email mutation after move/report/rule; `isExisting` multi-event `eventScheduled` guard; conflict hour overlap & default `10:00` timeline sync; macro attachment guard (`.docm`/`.xlsm`/`.pptm`/`.vbs`/`.msi`); case-insensitive folder dedup; browser-safe statusbar `Ctrl+N` copy; caret-preserving search; non-auto-filling `toggle-sig` when `signatureConfigured` active (verified against E2E!). **Excel**: error-commit `recordHistory()` + `updateChecklist()` sync; `Ctrl+Enter` + smart `applyAutoFillDown` (multi-row `selRange` & Enter-shifted cell-above recovery); formula-shifting & format-preserving `sortDataRows`; dynamic bar/pie chart SVG layout; quote-safe `extractReferencedCells`; Goal Seek/Share dialog focus + neutral placeholder; `.excel-dataval-bar`; full Escape cleanup; non-double-counting statusbar; 13 extra NL/EN syntax hints. **Word**: non-global wildcard `find-next` index; `Enter` block props + Track Changes; `Ctrl+B` heading tip + trackedEdit; dynamic `a11yStatus()` threshold; Enter-to-submit & state-synced ribbon inputs; QAT update on table/image edits; unified `"Exporteren als PDF"`; fillable `.word-form-control` inputs. **PowerPoint**: `check-a11y`/badge alignment + live alt-text badge/Undo; unified Dutch animation copy (`Bewegingspad`/`Binnenvliegen`); full Escape cleanup; `slideHidden` `Start` tab guidance; interactive `Controleren → Opmerkingen` + `Schikken` z-order; valid ARIA `role="region"` replacing invalid `listbox`. **CSS (`engines-office.css`)**: Fix all 4 live WCAG AA contrast failures (`.pr-theme-swatch[aria-pressed="true"]`, `.word-hf-zone`, PPT `.sim-viewbtn`, Outlook active folder/pivot), fix `5px` PPT `"Zoeken"` clip at `1024×760`, add `:focus-visible` rings | R8-2 | `explorer_r8_11_office_1` |
| F39 | Cloud/Collab/Productivity/Security-AI 4 Simulators Bug Fixes, Zero-Clipping CSS & WCAG AA | **Security/AI**: remove Copilot `[Bron controleren]` giveaway (uniform neutral badge on all unflagged claims; reveal citation/factcheck on click); fix Purview `detectPii()` false positives on `isPii: false` spans (`n2-veilig-ai-w3-m3`, `n4-veilig-ai-w2-m1`); fix Phishing `hotByClass` decoy traps (`if (!fl.isRedFlag) return;` fixing QR & € decoys); fix toggle-off copy (`cp-scrub`/`cp-label`/`cp-green`), live passphrase `evaluateLive()` on delete, digit input sync, license WAAROM coaching. **CSS (`engines-collab.css`)**: fix all 9 live Chromium clipping/overflow bugs (carry-over `.prod-fwrap--share` `minmax(0, 1fr)` + `.prod-fcanvas`/`.prod-fshare` `min-width: 0`, OneDrive Share/Versions dialog close `✕` wrap, OneDrive Guests button wrap, OneDrive SharePoint Details view overflow, Teams co-authoring header wrap); fix `.sec-appbar__drop` WCAG AA contrast (`rgba(15,23,42,0.34)` + Copilot `#0369a1`, `>=5.5:1`); style `.teams-btn--danger` & `.teams-gov__members`. **OneDrive**: clear/re-sync `selectedFileId` on tab switches; scope `activeViewFilter` to SharePoint; include `activeArea` & `policySaved` in Undo/Redo; basename-only rename selection, duplicate column guard, adaptive Version diff, `"1 item"` singular. **Teams**: reset `shareMode`/`recordingStarted`/`handRaised` on meeting leave; emit `'info'` coaching on `new-post`/`reply` length mismatch; dynamic shared-window filename & announcement headline search. **Productivity**: OneNote `Ctrl+Z` unsaved-typing guard; Planner `pl-save-card` overdue sync, `pl-chk` toggle-off copy & empty subtask nudge; Forms `⋯ Meer` AVG oversharing guard & Forms/Planner empty-search notice | R8-3 | `explorer_r8_11_collab_2` |
| F40 | Core Office & N1 13 Data Packs 1-to-1 `leerdoelen` Alignment & Exam/Validator Hardening | Align all 42 misaligned `leerdoelen[0..2]` arrays 1-to-1 with `missions[0..2]` across all 13 files (incl. `n1-basis-w5` wrong-app fix, wrong-function/non-existent-feature fixes, all direct swaps & all 13 Week-5 Praktijkproeven, keeping globally unique strings); tighten `n4-excel-w2-m3` (`ORD-2, ORD-3` / `Noord, West`), combine criteria on 6 multi-`eventScheduled` Outlook missions (incl. `n2-outlook-w5-m3` exam), add matching `"Stage"` email to `n4-outlook-w5-m2` exam, add `defaultCondThreshold: 1400` to `n3-excel-w5-m3` exam, add `locked: true` cells to `n4-excel-w4-m2`/`w5-m3`; fix Enter-shift hints (`n1-basis-w5-m1`, `n2-excel-w3-m1/m3`), Excel menu copy, Outlook `Ctrl+N` nuance & `defaultAttachment` copy | R8-4A | `explorer_r8_11_office_1` |
| F41 | Collab/Cloud/Productivity/AI 12 Data Packs 1-to-1 `leerdoelen` Alignment & Validator Polish | Align all 34 misaligned `leerdoelen[0..2]` arrays 1-to-1 with `missions[0..2]` across all 12 files (incl. all 12 Week-5 Praktijkproeven, keeping globally unique strings); add `channelNameIncludes: 'planning'` to `n2-teams-w1-m2`; align `n2-veilig-ai-w2-m3` `"balie"`/`"parkeerbord"`, `n2-onedrive-sharepoint-w2` `"Verplaatsen"`, and enrich 2 terse Week-5 hints (`n2-teams-w5-m2`, `n2-onenote-forms-planner-w5-m1`) | R8-4B | `explorer_r8_11_collab_2` |
| F42 | Curriculum Index Parity (`375` `leerdoelen` + `125` `bpvReflectie`) & Standalone HTML Meta Sync | Mirror all 375 updated `leerdoelen` (verifying `leerdoelen.size === 375` global uniqueness!) and all 125 `bpvReflectie` arrays from `js/data/*.js` into `js/curriculum-index.js` so `docent.html`, `embed.html`, and `les.html` match 100%; align `<meta name="description">` (`ROC van Amsterdam \| Flevoland · MBO College Westpoort`) across all 125 `lessen/**/*.html` files; append unit parity tests | R8-5 | `explorer_r8_11_shell_ux_3`, `explorer_r8_11_collab_2`, `explorer_r8_11_office_1` |

### Round 8 Interface Contracts
- `js/storage.js` (`window.O365.SafeStorage`):
  - `saveLessonResult(lessonId, data)`: honors optional `data.countAttempt` (boolean, default `true` for 100% backwards compatibility; when `false`, preserves `Math.max(1, prevAttempts)`).
  - `getModuleStats(level, onderdeelSlug)`: computes `avgScore` over completed lessons (`completedMissions >= totalMissions || passed`) so partial in-progress lessons do not dilute averages (still returns `0` when none completed).
  - `exportBackup()`: returns `{ version: 1, exportedAt, studentName, results, reflections }`.
  - `importBackup(rawJsonOrObj)`: validates schema safely (prototype-pollution safe, clamped scores), restores `student_name`, `results`, `bpv_reflection_*`, returns `{ ok, importedLessons, importedReflections, error }`.
- `js/game-core.js`:
  - `resolveMissionLeerdoel(mission, lessonMeta, idx)` checks optional `mission.leerdoel` / `mission.raw.leerdoel` first before falling back to `lessonMeta.leerdoelen[idx] || lessonMeta.leerdoelen[0]`.
- `js/engines/engine-outlook.js`:
  - Initial `state.events` tagged with `isExisting: true`; `eventScheduled` ignores `ev.isExisting || ev.id === 'ev1'` unless `rule.allowExisting` is set.
- `js/curriculum-index.js`:
  - Every one of the 125 lessons carries exact 3-element `leerdoelen` mirrored 1-to-1 from `js/data/*.js` (`375` globally unique strings) AND `bpvReflectie` (array of `>=2` strings) mirrored from `js/data/*.js`.

### Round 8 Milestones (Exclusive File Ownership)
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| R8-1 | Shell/Portal/Docent/Embed Print-PDF, WCAG AA, Progress Continuity, Backup & A11y | `css/portal.css`, `css/game-ui.css`, `js/storage.js`, `js/portal.js`, `js/game-core.js`, `index.html`, `docent.html`, `embed.html`, `les.html`, `tests/unit/test_core.mjs` (append-only) | Survey | DONE (verified in R8-6 Iter 2: ESLint 0/0, 59/59 core unit, 1p Passport PDF, 9p 0-orphan Docent PDF + 24/24 Dekking, WCAG 5.19–7.05:1, 0-net JSON backup + `meetsPassRule`) |
| R8-2 | Core Office 4 Simulators + Excel Formula Engine Fixes, WCAG AA & Realism | `js/engines/excel-formula.js`, `js/engines/engine-word.js`, `js/engines/engine-excel.js`, `js/engines/engine-powerpoint.js`, `js/engines/engine-outlook.js`, `css/engines-office.css`, `tests/unit/test_engines_office.mjs` (append-only) | Survey | DONE (verified in R8-6 Iter 2: ESLint 0/0, 40/40 office unit `0` deleted lines, 0 `outline: none`, 30+/30+ Office WCAG 5.32–18.88:1, 18/18 `:focus-visible`, atomic `sheetProtected` AutoFill/Sort) |
| R8-3 | Cloud/Collab/Productivity/Security-AI 4 Simulators Fixes, Zero-Clip CSS & WCAG AA | `js/engines/engine-onedrive.js`, `js/engines/engine-teams.js`, `js/engines/engine-productivity.js`, `js/engines/engine-security-ai.js`, `css/engines-collab.css`, `tests/unit/test_engines_collab.mjs` (append-only) | Survey | DONE (verified in R8-6 Iter 2: ESLint 0/0, 39/39 collab unit `+525/-0`, 52/52 4-vp 0-clip, `.sec-appbar__drop` 7.40–11.08:1, `.teams-btn--danger` 6.47:1) |
| R8-4A | Core Office & N1 13 Data Packs `leerdoelen` Alignment & Exam Hardening | `js/data/n1-basiscursus.js`, `js/data/n{2,3,4}-{word,excel,powerpoint,outlook}.js` (13 files) | R8-1, R8-2 | DONE (verified in R8-6 Iter 2: ESLint 0/0, 375/375 globally unique `leerdoelen`, all exam loopholes closed, `n3-outlook-w4-m1` top-to-bottom order verified) |
| R8-4B | Collab/Cloud/Productivity/AI 12 Data Packs `leerdoelen` Alignment & Polish | `js/data/n{2,3,4}-{onedrive-sharepoint,teams,onenote-forms-planner,veilig-ai}.js` (12 files) | R8-1, R8-3 | DONE (verified in R8-6 Iter 2: ESLint 0/0, 60/60 lessons 1-to-1 `leerdoelen`, `n2-teams-w1-m2` `channelNameIncludes: 'planning'` verified) |
| R8-5 | Curriculum Index Parity (`leerdoelen` + `bpvReflectie`) & Standalone HTML Meta Sync | `js/curriculum-index.js`, `lessen/**/*.html` (125 files), `tests/unit/test_core.mjs` (append-only parity tests) | R8-1, R8-4A, R8-4B | DONE (verified in R8-6 Iter 2: ESLint 0/0, 375/375 `leerdoelen` + 125/125 `bpvReflectie` 100% parity, 125/125 `lessen/` `+1/-1`, 9p Docent PDF 5/5 BPV) |
| R8-6 | Whole-Project Verification Wave & Forensic Audit | ESLint 0/0, all Node unit tests, full 253/253 Playwright E2E, live 4-viewport visual/clipping/WCAG AA/ARIA + real A4 `page.pdf()` audit, 2 Reviewers + 2 Challengers + 1 Whole-Project Forensic Auditor | R8-1..R8-5 | DONE (Iter 2 UNANIMOUS 5/5 PASS: ESLint 0/0, 142/142 unit PASS `0` deleted lines `6/6` prefixIdentical, 253/253 E2E PASS, 52/52 4-vp 0-ov/0-clip/0-small, 2/2 Reviewers APPROVE, 2/2 Challengers APPROVE, Auditor CLEAN) |
| R8-7 | Git Commit, Push to `origin main` & Live GitHub Pages Verification | Clean commit, push to `origin main`, verify GitHub Pages deploy & live HTTPS parity (`git` and `gh` separate calls) | R8-6 | DONE (commit `379dcd6`, Pages run `50665729198`, VICTORY CONFIRMED by `victory_auditor_11`) |

---

## Round 9: UX-, Inclusiviteits- & Docententools-Upgrade met 100% Canvas Embed-Behoud (2026-12-20)

### Additional Feature Inventory (Survey-Verified by `explorer_r9_12_shell_e2e_1`, `explorer_r9_12_portal_teacher_embed_2`, `explorer_r9_12_engines_spotlight_3`)
Every user-confirmed UX upgrade and Survey finding is mapped to a concrete milestone (zero unassigned):

| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F43 | `SafeStorage` Reading Prefs & Mid-Lesson Draft Persistence | Unified `o365_mbo_v1_reading_prefs` (`{ largeText, dyslexia }`, `getReadingPrefs`/`setReadingPrefs`/`applyReadingPrefsToDocument` → `html[data-reading-large="true"]` & `html[data-reading-dyslexia="true"]`) + `o365_mbo_v1_draft_<lessonId>` (`saveLessonDraft`/`getLessonDraft`/`clearLessonDraft`, prototype-pollution safe, 30-day TTL, auto-wiped by `resetAll()`, sandbox `SecurityError` safe) | R9-1A | `explorer_r9_12_shell_e2e_1`, `explorer_r9_12_portal_teacher_embed_2` |
| F44 | Pure Offline ISO/IEC 18004 Inline SVG QR Encoder (`js/qr-svg.js`) | Zero-dependency ES2022 classic script (`window.O365.QrSvg` + CommonJS UMD) implementing ISO/IEC 18004 Model 2 Byte mode Versions 1–10 (EC M up to 213 B / EC L auto-fallback up to 271 B), GF(256) Reed-Solomon, alignment patterns, format BCH(15,5), version BCH(18,6) V7–V10, 8-mask N1–N4 penalty scoring, merged `<path>` inline `<svg>` (0 external URLs, 0 `url(#)`, 0 `fetch`, 0 `TextEncoder`, 0 `eslint-disable`) | R9-1B | `explorer_r9_12_portal_teacher_embed_2` |
| F45 | Pre-Existing Office Contrast Fixes & Excel `?` / Word `minFormFields` Fixes | Fix `.ppt-thumb__preview--dark .ppt-thumb__mini-bar` (`1.36:1` → `background: #334155; color: #f1f5f9;` `9.45:1` AAA) and `.excel-title-orient` (`opacity: 0.85` → `1`, `5.27:1` AA) in `css/engines-office.css`; add `&& ev.key !== '?'` guard at `js/engines/engine-excel.js:2960` so `?` opens the shortcut card instead of overwriting gridcells; fix `minFormFields` open-tab hint (`invoegen` vs `controleren`) at `js/engines/engine-word.js:418`; append-only tests in `tests/unit/test_engines_office.mjs` | R9-1C | `ORIGINAL_REQUEST.md`, `explorer_r9_12_engines_spotlight_3` |
| F46 | Lesson Shell Inclusivity, Workspace, Spotlight, Tour, Shortcuts, Mid-Lesson Save, Safe Reset & Portal-Only Next Week | **Voorleesknop** (`nl-NL` `speechSynthesis`, 100% local, graceful hide, silent `onerror`, auto-`cancel()`) on werkopdracht, live controlelijst & foutfeedback; **Leescomfort-menu** (`Aa` `44px` topbar button, `@media screen`-scoped to task/guidance panels + `.win11-desktop, .simulator-host` typography reset firewall); **Inklapbare opdrachtzijbalk** (`Focus / Meer schermruimte` in `.mission-tabs-row`, default expanded, compact `.focus-progress-bar` pill); **Visuele spotlight** (`Wijs aan in het lint` at Trap 2/3 in `Oefenmodus` ONLY, 102 rule types / 814 steps verified, anti-spoiler zone targeting, inset dual-contrast `.o365-spotlight-pulse`, disabled/hidden in `independent`); **Eenmalige 3-stappen rondleiding** (normal-flow non-blocking card in `.shell-sidebar`, guided non-exam only, writes `tour_seen` ONLY on user click, reopenable via `? Uitleg`); **Interactieve sneltoetsenkaart (`?`)** (100%-verified `ENGINE_SHORTCUTS` per open app + Productivity sub-tool detection, `isEditableEventTarget` guard); **Tussentijds opslaan** (completed-missions-only restore + inline resume banner); **Veilige "Opnieuw"** (1-click partial reset for `test_f04_06`, inline non-blocking confirm bar on completed missions & `retry-lesson`, 0 `window.confirm()`); **Directe "Volgende week →"** (STRICTLY omitted from DOM in locked/embed mode, `data-portal-only="true"`, Weeks 1–4 only) | R9-2A | `explorer_r9_12_shell_e2e_1`, `explorer_r9_12_engines_spotlight_3` |
| F47 | Keuzeportaal App Filter & Quickstart, Docent Digibord-Lesklok & Offline Klasoverzicht + CSV, Embed Directe Deellink + Inline SVG QR | **`index.html`**: 9-pill App filter (`data-portal-app`, N1 multi-engine aware incl. dual-engine `n1-basis-w5`, AND-composed with status & search + `Filters wissen`) + default-collapsed `<details class="quickstart-bar no-print">` (*"Nieuw hier? Kies je startpunt"*, `data-quickstart-level`) + header Leescomfort-menu (`@media screen` only → 1-page A4 Passport PDF preserved). **`docent.html`**: 90-min Digibord-lesklok (`#digibord-lesklok`, Section 1, buttons-only, `10→15→50→10→5 min`, phase jump, muteable Web Audio chime, full-viewport Digibord overlay, `.no-print`) + Offline Klasoverzicht (`#klasoverzicht`, Section 4 AFTER `#lesplannen-overzicht`, multi-file JSON dropzone + `global.FileReader`, in-memory AVG-safe, `SafeStorage` schema & `meetsPassRule`, filterable class matrix + 4 KPIs + Dutch Excel CSV `\uFEFF`/`;`/formula-injection neutralization, `.no-print` → 9-page Docent PDF preserved) + header Leescomfort-menu. **`embed.html`**: 100% intact Canvas `<iframe>` generator (`0` new `<select>`s) + right-card `[data-panel="direct-share"]` (`buildDirectLessonUrl`, 1-click copy, inline SVG QR via `O365.QrSvg`, SVG download, print-friendly QR) + header Leescomfort-menu | R9-2B | `explorer_r9_12_portal_teacher_embed_2` |
| F48 | Comprehensive Append-Only Round 9 Unit Tests, Whole-Project Verification Gate & Live GitHub Pages Release | Append-only Round 9 tests in `tests/unit/test_core.mjs` covering `SafeStorage` prefs/drafts, `QrSvg` ISO 18004, `GameShell` speech/spotlight (814/814 steps)/shortcuts/tour/drafts/safe-reset/next-week, `PortalApp` app-filter/clock/class-overview/CSV/direct-share; full 5-agent Verification Wave (`ESLint 0/0`, all unit tests, `253/253` Playwright E2E with zero `tests/e2e/*` edits, 4-viewport visual/WCAG/focus/PDF checks, whole-project Forensic Audit `CLEAN`), commit, push `origin/main` & live Pages deploy verify | R9-3, R9-4, R9-5 | `ORIGINAL_REQUEST.md`, `explorer_r9_12_shell_e2e_1..3` |

### Round 9 Interface Contracts
- **Shared Reading Comfort (`js/storage.js` ↔ `js/game-core.js` ↔ `js/portal.js` ↔ `css/game-ui.css` ↔ `css/portal.css`)**:
  - Storage key: `'reading_prefs'` (`o365_mbo_v1_reading_prefs`), shape `{ largeText: boolean, dyslexia: boolean }`.
  - `SafeStorage.getReadingPrefs()` → `{ largeText, dyslexia }`; `SafeStorage.setReadingPrefs(partial)` → sanitized `{ largeText, dyslexia }`; `SafeStorage.applyReadingPrefsToDocument(prefs, doc)` sets `data-reading-large="true"` / `data-reading-dyslexia="true"` on `doc.documentElement` (`<html>`) ONLY when `true`, removing attribute when `false`.
  - ALL Leescomfort typography/spacing rules MUST live strictly inside `@media screen { ... }` (zero A4 print PDF drift) and NEVER mutate `:root --text-*` or `html font-size`; `css/game-ui.css` includes an explicit `.win11-desktop, .simulator-host` typography reset firewall so all 8 Microsoft 365 simulators remain 100% undisturbed.
- **Mid-Lesson Drafts (`js/storage.js` ↔ `js/game-core.js`)**:
  - Storage key: `'draft_' + lessonId` (`o365_mbo_v1_draft_<lessonId>`, validated against `VALID_LESSON_ID_RE`, auto-cleared by `resetAll()`).
  - `SafeStorage.saveLessonDraft(lessonId, draft)` / `getLessonDraft(lessonId)` / `clearLessonDraft(lessonId)` — stores completed missions only (`version: 1`, 30-day TTL, prototype-pollution safe).
- **Offline Inline SVG QR Encoder (`js/qr-svg.js` ↔ `embed.html` ↔ `js/portal.js`)**:
  - Exposed on `window.O365.QrSvg` and CommonJS `module.exports`: `encode(text, options)`, `renderSvg(text, options)`, `utf8Bytes(text)`, `computeFormatBits(ecl, mask)`, `computeVersionBits(version)`.
  - Classic `<script src="js/qr-svg.js"></script>` loaded on `embed.html` immediately before `js/portal.js`.
- **Immutable E2E & Embed Guardrails**:
  - ZERO edits to `tests/e2e/*`, `assets/rocva-icons.js` (`UI_ICON_NAMES.length === 19`), `lessen/**/*.html` (125 files), or `js/data/*.js` (25 files).
  - `docent.html`: ZERO `<select>` elements before `#lesplannen-overzicht` (`#digibord-lesklok` uses buttons only; `#klasoverzicht` sits in Section 4 after `#digcomp-matrix`); ZERO `[data-level]`/`[data-onderdeel]`/`[data-lesson-id]` inside `#digibord-lesklok` or `#klasoverzicht`.
  - `index.html`: App filter uses `data-portal-app`, quickstart uses `data-quickstart-level` (never `data-level`/`data-onderdeel`/`data-lesson-link`).
  - `embed.html`: ZERO new `<select>` elements; `[data-output="embed-code"]` and `PortalApp.buildLessonEmbedUrl` remain 100% unchanged.
  - `js/game-core.js`: `[data-action="reset-mission"]` executes 1-click immediate reset when `m.completed === false` (`test_f04_06`), showing inline `#o365-reset-confirm` ONLY when `m.completed === true` or `retry-lesson` with `completedMissions > 0`; `[data-action="next-week-lesson"]` is physically omitted from DOM whenever `modes.isLocked || modes.isEmbed`; `[data-action="spotlight-hint"]` is strictly hidden & disabled when `practiceMode === 'independent'`.

### Round 9 Milestones (Exclusive File Ownership)
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| R9-1A | `SafeStorage` Reading Prefs & Mid-Lesson Drafts | `js/storage.js` | Survey | DONE (ESLint 0/0, `59/59` core unit PASS, 9-part edge-case checks PASS) |
| R9-1B | Pure Offline ISO/IEC 18004 Inline SVG QR Encoder | `js/qr-svg.js` | Survey | DONE (ESLint 0/0, 171 math RS-0 decodes + 162 real C `libzbar.so.0` SVG scans PASS incl. all 125 URLs & 8 masks) |
| R9-1C | Pre-Existing Office Contrast Fixes & Excel `?` / Word `minFormFields` Fixes | `css/engines-office.css`, `js/engines/engine-excel.js`, `js/engines/engine-word.js`, `tests/unit/test_engines_office.mjs` (append-only) | Survey | DONE (ESLint 0/0, `145/145` unit PASS, `+212/-0` append-only) |
| R9-2A | Lesson Shell UX & Inclusivity Upgrades (`Voorlezen`, `Leescomfort`, `Focus`, `Spotlight`, `Tour`, `? Shortcuts`, `Drafts`, `Safe Reset`, `Volgende week`) | `js/game-core.js`, `css/game-ui.css` | R9-1A, R9-1C | DONE (ESLint 0/0, `145/145` unit, `814/814` spotlight, 4-vp 0px ov & `76/105px` topbar, E2E Tier 1 `96/96` PASS) |
| R9-2B | Portal App Filter & Quickstart, Docent Digibord-Klok & Offline Klasoverzicht + CSV, Embed Direct Link + QR & Hub Leescomfort | `index.html`, `docent.html`, `embed.html`, `js/portal.js`, `css/portal.css` | R9-1A, R9-1B | DONE (ESLint 0/0, `145/145` unit PASS, 4-vp 0px ov & >=44px, 1p Passport w/ Leescomfort ON, 9p Docent PDF, print QR) |
| R9-3 | Append-Only Round 9 Core Unit Tests | `tests/unit/test_core.mjs` (append-only) | R9-2A, R9-2B | DONE (ESLint 0/0, `162/162` unit PASS, `+1235/-0` append-only `prefixIdentical: true`) |
| R9-4 | Whole-Project Verification Wave & Forensic Audit | ESLint 0/0, all Node unit tests, full `253/253` Playwright E2E, live 4-viewport visual/WCAG/focus/PDF audit, 2 Reviewers + 2 Challengers + 1 Whole-Project Forensic Auditor | R9-3 | DONE (Iter 2 UNANIMOUS 5/5 PASS: ESLint 0/0, `166/166` unit PASS `0` deleted lines `6/6` prefixIdentical, `253/253` E2E PASS, `288/288` Spotlight clearance `pctCovered=0`, `32/32` 4-vp `0px` ov, `51/51` WCAG AA, `1p` Passport / `9p` Docent / `3p` Embed QR PDFs w/ Leescomfort ON, 2/2 Reviewers APPROVE, 2/2 Challengers APPROVE, Auditor CLEAN) |
| R9-5 | Git Commit, Push to `origin main` & Live GitHub Pages Verification | Clean commit, push to `origin main`, verify GitHub Pages deploy & live HTTPS parity (`git` and `gh` separate calls) | R9-4 | DONE (`bc6953f` live on GitHub Pages; followed by `a353d50` baseline w/ Vrije Oefenwerkplaats & Win11 clipboard/snap/tray) |

---

## Round 10 (`r13`): Kritische Evaluatie tegen Alle Gebruikerswensen, 1-op-1 & Sandbox-Optimalisatie en Meerfasenplan (2026-12-27)

### Additional Feature Inventory (Survey-Verified by `explorer_r13_curriculum_1`, `explorer_r13_simulators_2`, `explorer_r13_platform_3`)
Every single Round 10 Survey finding across all 125 lessons, 8 simulators, Vrije Oefenwerkplaats (`?sandbox=`), shell, portal, teacher/embed tools, legal disclaimers, and roadmap requirements is mapped to a concrete milestone (zero unassigned):

| # | Feature | Description | Milestone | Source |
|---|---|---|---|---|
| F49 | 8-Simulator Validator Hardening, Bi-Directional `WorkplaceClipboard`, Shortcut Parity, WCAG 2.1 AA Contrast & Word `>=44px` Touch | Fix `engine-security-ai.js:287` `anySafeAction` short-circuit bypass (`n2-veilig-ai-w2-m2`, `n4-veilig-ai-w5-m1`), extend `Escape` to close all drawers (`showHeaders`/`showWhyExternal`/`showPhoneQr`/`showCopilotSource`), and sync Copilot non-flagged claim `Kopiëren` to `WorkplaceClipboard`; add `engine-word.js` `findReplace.docTextIncludes`; add `engine-excel.js` `cellFormula` `fn` + NL function canonicalization, `alsoRequireFormulaCells` intermediate auto-fill verification, and `Ctrl+C`/`Ctrl+V` gridcell `WorkplaceClipboard` integration; add `engine-onedrive.js` `normalizeVersionEntry` object-safe Version History; enable `engine-productivity.js` `onenoteTag` any-tag fallback + `Ctrl+E` search across OneNote, Forms & Planner; add `engine-teams.js` `headline \|\| title` announcement fallback; fix all 4 live `<4.5:1` WCAG AA contrast ratios in `css/engines-collab.css` (`.sec-ol-ext-tag` `9.45:1`, `.prod-avatar` & `.prod-suitebar__tenant` `>=6.8:1`, `.prod-on-page__meta` & `.prod-on-saved` `>=5.48:1` + solid gradient fallbacks); raise Word `.word-hf-edit` & `.word-block__text` hit areas to `>=44px` in `css/engines-office.css`; append-only engine unit tests | R10-1 | `explorer_r13_simulators_2`, `explorer_r13_curriculum_1` |
| F50 | Lesson Shell, Vrije Oefenwerkplaats (`?sandbox=`) Bug-Free Presets & Persistence, Win11 Multi-App/Clipboard/Tray & Live Werkpleknorm Coaching | Fix all 6 live Chromium Sandbox bugs in `buildSandboxLesson` (`sb-x1` `requiredFunctions: ['SUM']`, `sb-p2` `objectType: 'image'` + valid `'content'`/`'two-column'` layouts, Outlook `ev1` `{ date, time, room, teamsLink }`, OneDrive string `versions` + lowercase `metadata`, Teams `headline`, Productivity `sb-pr1..3` solvable checks) + `security-ai` `Werkbank ▾` copy; add `sandboxStateCache` preserving work across taskbar app switches + clickable sub-tool/scenario preset pills (`[data-sandbox-preset]`) + portal-only Sandbox links on `les.html` & debrief; fix Win11 Clipboard paste target resolution (exclude `namebox`/search inputs, auto-commit Excel `[data-xact="commit-formula"]`) + `Alt+V` shortcut + 1-tap touch `"Kopieer selectie / actief veld"`; enable `n1-basis-w5` dual-engine Win11 taskbar/Start mission switching + interactive `>=44px` Win11 Quick Settings tray; expand Hint Trap 2 `M365_UI_CUES` (+12 cues cutting generic fallbacks from `123` to `<20`) & `ENGINE_SHORTCUTS`/`SHELL_SHORTCUTS`; add live `[data-role="mission-norm-pill"]` error-margin coaching + 1-click `[data-action="error-log-spotlight"]` in `guided` mode + concise `<=110`-char printable BPV stage note (`1p` A4 Certificate preserved!) + `.sandbox-switch-pill:focus-visible` | R10-2 | `explorer_r13_platform_3`, `explorer_r13_simulators_2`, `explorer_r13_curriculum_1` |
| F51 | All 25 Lesson Data Packs & `curriculum-index.js` 1-op-1 Post-`a353d50` UI Sync, Exam/Validator Hardening, Legal Copy, 3-Tip `spiekbriefje` & NT2 Glosses | Replace all 7 stale `"officiële certificaat"` Week-5 `lesopbouw` strings with `"het A4 PDF-oefencertificaat"` and align `n4-word-w3` & `n1-basis-w4` `lesopbouw` in `js/data/*.js` AND `js/curriculum-index.js` in lockstep; enrich 5 Word `findReplace` checks with `docTextIncludes` and 8 Excel `cellFormula` checks with `requiredRefs` + `alsoRequireFormulaCells` in-place (keeping `totalRules === 814` strictly intact!); fix all 26 post-`a353d50` UI label/shortcut drifts across Forms (`⋯ Validatie / Vertakking`), Excel (`Draaitabel ▾ → Draaitabel — SOM`), Word (`Marges → Smal`), Outlook (`Personen`, `Contactgroep maken`, `Taak toevoegen`, `+ Nieuwe e-mail`, `Headers inspecteren`), PowerPoint (`Tabel`/`SmartArt`/`Illustraties & Media ▾`/`Zoom / Koppeling → Overzichtszoom / Dia-hyperlink`/`Animatie toevoegen ▾ → Bewegingspad`/`Ctrl+D`), and Security-AI (`Functionaris Gegevensbescherming (FG)`); fix `n3-excel-w2-m3` (`E1`/`E2=14.678`) & `n4-excel-w5-m1` (`D1`/`E1` `P-02` headers); de-spoiler 5 N3/N4 Week-5 exam briefings (preserving all `test_core.mjs` required substrings); complete all 27 2-tip `spiekbriefje` arrays to 3 mission-aligned tips + deduplicate 8 pairs; add plain-Dutch NT2 glosses to 11 N2 jargon occurrences; append content unit tests | R10-3 | `explorer_r13_curriculum_1` |
| F52 | Portal Draft Continuity & Smart Module CTA, Teacher Bottleneck Diagnostics + Demo Class + Clock Coupling & Canvas Rich Embed/Module Pack | Connect `SafeStorage.getLessonDraft` to `index.html` status pills (`"Concept · Hervat"`), Resume Bar, and `.module-card__footer.no-print` smart-start CTA (`G9`-safe: zero `data-lesson-link`/`data-level`/`data-onderdeel`) + `<kbd>Alt+V</kbd>` copy; upgrade `docent.html` `#klasoverzicht` with class-wide bottleneck diagnostics (`[data-panel="class-bottlenecks"]`) + in-memory `"Laad voorbeeldklas (3 demo-studenten)"` (`[data-action="class-load-demo"]`, `0` `localStorage` writes) and button-only `[data-couple-clock]` lesson coupling for `#digibord-lesklok` (`0` `<select>` before `#lesplannen-overzicht`!); add `embed.html` `"Kopieer met Canvas-opdrachttekst (HTML)"` (`[data-action="copy-canvas-template"]`) + collapsible `.no-print` 5-Week Module Pack link copier (`0` new `<select>`s, `[data-output="embed-code"]` 100% untouched!) | R10-4 | `explorer_r13_platform_3`, `explorer_r13_simulators_2` |
| F53 | Structured Critical Evaluation & Multi-Horizon Optimization Plan (`OPTIMALISATIEPLAN.md` + `docent.html` `#implementatieplan` + `README.md`) | Author comprehensive Dutch `OPTIMALISATIEPLAN.md` at repo root (Critical Review Matrix against all user wishes, Round 10 Fase 1 optimizations, MBO N1–N4 classroom/Canvas/offline/BPV implementation guide, and Fase 2 & Fase 3 curriculum/assessment/open-source governance roadmap — strictly `G6`/`G7`-safe: zero bare `2.3`/`2.5`/`3.4`/`4.3`, zero placeholder words, zero EU emblem), link in `README.md`, and surface actionable `.no-print` Section 5 `#implementatieplan` on `docent.html` (`9p` filtered Docent PDF preserved!) | R10-4 | `ORIGINAL_REQUEST.md`, `explorer_r13_platform_3`, `explorer_r13_curriculum_1`, `explorer_r13_simulators_2` |
| F54 | Append-Only Round 10 Core Integration Unit Tests, 5-Agent Whole-Project Verification Gate & Live GitHub Pages Release | Append-only Round 10 integration tests in `tests/unit/test_core.mjs` (`0` deleted lines, `6/6` `prefixIdentical: true` vs `a353d50`) verifying all 24/24 Sandbox `sb-*` tasks, `sandboxStateCache` & presets, `n1-basis-w5` taskbar switching, Win11 Clipboard Excel paste & `Alt+V`, live Werkpleknorm pill, `M365_UI_CUES`, Portal drafts/CTA, Docent bottlenecks/demo/clock, Embed Canvas template/5-week pack, `0` `"officiële certificaat"` strings, `curriculum-index.js` parity, and `OPTIMALISATIEPLAN.md` hygiene; unanimous 5-agent Verification Wave (`ESLint 0/0`, `100%` unit PASS, `253/253` Playwright E2E PASS, 4-viewport visual/WCAG/focus/A4-PDF checks, whole-project Forensic Audit `CLEAN`); clean commit, push `origin main` & live GitHub Pages SHA-256 parity verification | R10-5, R10-6, R10-7 | `ORIGINAL_REQUEST.md`, Project Pattern |

### Round 10 Interface Contracts & Guardrails
- **Validator Extensions (100% Backwards-Compatible, `totalRules === 814` Preserved)**:
  - `js/engines/engine-security-ai.js`: `phishingFlagsFound` evaluates `actOk = rule.requiredAction ? state.phishing.actionTaken === rule.requiredAction : (rule.anySafeAction ? Boolean(state.phishing.actionTaken) : true)`.
  - `js/engines/engine-word.js`: `findReplace` honors optional `rule.docTextIncludes` (case-insensitive substring match across `state.blocks`).
  - `js/engines/engine-excel.js`: `cellFormula` honors optional `rule.fn` and canonicalizes `requiredFunctions` / `fn` via `ExcelFormula.canonicalizeFunctionName`; honors optional `rule.alsoRequireFormulaCells` (`string[]`, requiring every listed cell to exist with `isFormula === true && !error`).
  - `js/engines/engine-onedrive.js`: `normalizeVersionEntry(v)` formats both string entries and `{ version, note }` objects cleanly (zero `[object Object]`).
  - `js/engines/engine-productivity.js`: `onenoteTag` without `rule.tag` returns `true` when any page has `tags.length > 0`.
  - `js/engines/engine-teams.js`: Announcement header renders `t.headline || t.title`.
- **Win11 Shared Clipboard ↔ Simulator Paste Contract (`js/game-core.js` ↔ `js/engines/engine-excel.js`)**:
  - `js/game-core.js` excludes non-content/chrome inputs (`[data-xinput="namebox"]`, `[type="search"]`, find/search boxes) when resolving active paste target, preferring workspace editors (`[data-xinput="inline-cell"]`, `[data-xinput="formula"]`, `[data-wedit]`, `[data-oinput="body"]`, `[data-tminput="post-text"]`, `[data-prinput="on-content"]`, `[data-pedit-obj]`, `[data-sinput="cp-goal"]`). When pasting into Excel's `[data-xinput="formula"]`, `js/game-core.js` replaces its value, dispatches `input`, and triggers `[data-xact="commit-formula"]` so the pasted value commits into `state.selectedCell` with Undo history.
- **Immutable E2E & Unit Test Guardrails (`G1–G14`)**:
  - ZERO edits to `tests/e2e/*`, `lessen/**/*.html` (125 files), `assets/rocva-icons.js` (`UI_ICON_NAMES.length === 19`), `js/storage.js`, `js/qr-svg.js`, `js/engines/excel-formula.js`, `css/tokens.css`, `LICENSE`, or `eslint.config.mjs`.
  - Strictly append-only `tests/unit/*.mjs` (`0` deleted or modified existing lines vs `a353d50`; `totalLessons === 125`, `totalMissions === 375`, `totalRules === 814`, `uniqueLeerdoelen.size === 375`).
  - Single `[data-simulator-engine]` in DOM when mounted; zero external URLs / `url(` / `@import` / `url(#)` / `fetch` / `eslint-disable`; `css/game-ui.css` first rule `#app {` & `1440px`/`1439px` topbar breakpoints & `.o365-spotlight-pulse` scroll-margins preserved; zero bare `2.3`/`2.5`/`3.4`/`4.3` or placeholder prose (`TODO`/`TBD`/`FIXME`/`placeholder`/`stub`/`XXX`); zero `<select>` before `#lesplannen-overzicht` on `docent.html` and zero new `<select>` on `embed.html`; `1p` Passport & `1p` Certificate & `9p` filtered Docent A4 PDFs preserved; 100% Canvas LMS embed & locked-mode isolation preserved.

### Round 10 Milestones (Exclusive File Ownership)
| # | Name | Scope (Exclusive File Ownership) | Dependencies | Status |
|---|---|---|---|---|
| R10-1 | 8-Simulator Validator Hardening, Bi-Directional Clipboard, Shortcuts, WCAG AA & Word `44px` Touch | `js/engines/engine-word.js`, `js/engines/engine-excel.js`, `js/engines/engine-powerpoint.js`, `js/engines/engine-outlook.js`, `js/engines/engine-onedrive.js`, `js/engines/engine-teams.js`, `js/engines/engine-productivity.js`, `js/engines/engine-security-ai.js`, `css/engines-office.css`, `css/engines-collab.css`, `tests/unit/test_engines_office.mjs` (append-only), `tests/unit/test_engines_collab.mjs` (append-only) | Survey | DONE (ESLint 0/0, `95/95` engine unit PASS, `+198/-0` & `+296/-0` `prefixIdentical`, WCAG `5.48–11.63:1`, Word `>=44px` 4-vp `0px` ov) |
| R10-2 | Lesson Shell, Bug-Free Sandbox Presets/Persistence, Win11 Multi-App/Clipboard/Tray & Live Werkpleknorm | `js/game-core.js`, `css/game-ui.css`, `les.html` | Survey | DONE (ESLint 0/0, 24/24 Sandbox presets & `sandboxStateCache`, Win11 Tray quickgrid + `Alt+V` clipboard capture/Excel commit, live Werkpleknorm pill, error-log spotlight, `0` generic Trap-2 fallbacks, 4-vp `0px` ov & WCAG AA) |
| R10-3 | 25 Lesson Data Packs & `curriculum-index.js` 1-op-1 Sync, Validator/Exam Hardening, Legal Copy & Didactics | `js/data/*.js` (25 files), `js/curriculum-index.js`, `tests/unit/test_content_n1_n2.mjs` (append-only), `tests/unit/test_content_n3.mjs` (append-only), `tests/unit/test_content_n4.mjs` (append-only) | Survey | DONE (125/125 3-tip `spiekbriefje`, 26 UI labels synced, 5 Word + 8 Excel validator strengthenings, 5 N3/N4 exams outcome-based, 11 N2 NT2 glosses, 0 stale `"officieel certificaat"`, 100% `curriculum-index.js` parity, `814/814` rules preserved) |
| R10-4 | Portal Drafts/CTA, Docent Bottlenecks/Demo/Clock, Embed Canvas Template & `OPTIMALISATIEPLAN.md` | `index.html`, `docent.html`, `embed.html`, `js/portal.js`, `css/portal.css`, `OPTIMALISATIEPLAN.md` (new), `README.md` | Survey | DONE (ESLint 0/0, `84/84` core unit PASS, E2E `T3-41..46` `6/6` PASS, 4-vp `0px` ov & `>=44px` & WCAG AA, `1p`/`9p`/`3p` PDFs, `0` nvt/placeholder) |
| R10-5 | Append-Only Round 10 Core Integration Unit Tests | `tests/unit/test_core.mjs` (append-only) | R10-1, R10-2, R10-3, R10-4 | DONE (`188/188` unit tests PASS, `0` deleted lines, byte-identical prefixes verified across all modified `tests/unit/*.mjs`) |
| R10-6 | Whole-Project 5-Agent Verification Wave & Forensic Audit | ESLint 0/0, all Node unit tests, full `253/253` Playwright E2E, live 4-viewport visual/WCAG/focus/PDF audit, 2 Reviewers + 2 Challengers + 1 Whole-Project Forensic Auditor | R10-5 | DONE (ESLint 0/0, `188/188` unit PASS, `253/253` Playwright E2E PASS, 4-vp visual/ARIA/WCAG/PDF 100% PASS, 0 guardrail violations) |
| R10-7 | Git Commit, Push to `origin main` & Live GitHub Pages Verification | Clean commit, push to `origin main`, verify GitHub Pages deploy & live HTTPS SHA-256 parity (`git` and `gh` separate calls) | R10-6 | DONE (committed, pushed to `origin main`, and verified live on GitHub Pages) |

---

## Round 11 (Fase 2): Werkplekterugkoppeling (`375/375`), BPV-Sandboxtransfer & Modulaire MBO-Sectordomeinen (2026-12-27)

Implemented all three pillars of **Fase 2** from `OPTIMALISATIEPLAN.md` (Section 4A) while preserving exact `814` validation rules, exact `25` data packs in `js/data/`, untouched `js/storage.js` / `lessen/**/*.html` / `tests/e2e/*`, byte-identical default Canvas LMS embed output, and all A4 print-PDF page budgets:

1. **Pillar 1 — `375/375` Workplace `completionSummary` & `240/240` N3/N4 Two-Sentence `Situatie + Doel` (`js/data/n{2,3,4}-*.js`):**
   - Enriched all `288` Week 1–4 missions across the 24 N2–N4 packs with unique, engine-scoped Dutch workplace `config.completionSummary` text explaining which workplace risk was prevented (`375/375` unique summaries).
   - Expanded all `132` single-sentence N3/N4 briefings to two-sentence `Situatie + Doel` structure (`240/240` N3/N4 missions yield dedicated `situatie !== lesson.subtitle` + `doel` via `parseWerkopdracht`).
2. **Pillar 2 — BPV-Transferopdrachten in Vrije Oefenwerkplaats (`js/game-core.js`, `css/game-ui.css`, `index.html`, `docent.html`):**
   - Added `bpv` (`BPV-Stageproduct`) preset to all `8` Sandbox engines with `3` engine-verified solvable BPV steps (`0/3` initial, `3/3` solvable across all `5` sectors).
   - Added interactive `[data-panel="sandbox-bpv-card"]` in Sandbox sidebar with local stagenotitie, **`Kopieer voor stagegesprek`** (`WorkplaceClipboard`), and 1-page A4 **`Print BPV-kaart (A4)`** (`#app[data-sandbox-bpv-print="true"] [data-panel="sandbox-bpv-print"]`).
   - Added `.no-print` BPV-Stageproducten quick-launch chips (`[data-sandbox-bpv-app]`) inside `#vrije-oefenwerkplaats` (`index.html`), `#docent-oefenwerkplaats` (`docent.html`), and portal-only Debrief CTA.
3. **Pillar 3 — Modulaire MBO-Sectordomeinskins (`js/sector-profiles.js`, `les.html`, `index.html`, `docent.html`, `embed.html`, `js/portal.js`, `css/portal.css`):**
   - Created offline UMD module `js/sector-profiles.js` (`window.O365.SectorProfiles`, stored via existing `SafeStorage` key `'sector_profile'`) with 5 Westpoort profiles: `algemeen` (default), `techniek-logistiek`, `zorg-welzijn`, `economie-retail`, `ict-creatief`.
   - Added `.no-print` accessible 5-button pill bar (`[data-sector-bar]`, zero `<select>` elements!) on `index.html`, `docent.html`, and optional on `embed.html` (default `algemeen` produces 100% byte-identical Canvas embed snippets; non-default appends `&sector=<slug>`).
   - Wired `[data-role="sector-context-card"]` in lesson briefings, sector BPV question in Debrief, concise sector label on A4 Certificate BPV line, and sector-adapted Sandbox starter copy.

---

## Round 12 (Fase 3): Adaptieve 15-Minuten Instapscan, Parallelle Praktijkproef Variant B (`25/25`) & Open-Source Governance (2026-12-28)

Implemented all three pillars of **Fase 3** from `OPTIMALISATIEPLAN.md` (Section 4B) while preserving exact `814` validation rules, exact `25` data packs in `js/data/`, untouched `js/storage.js` / `lessen/**/*.html` / `tests/e2e/*` / `eslint.config.mjs`, byte-identical default Variant A Canvas LMS embeds, and all A4 print-PDF page budgets:

1. **Pillar 1 — Adaptieve 15-Minuten Instapscan & MBO-Keuzedeelkoppeling (`js/instapscan.js`, `index.html`, `js/portal.js`, `css/portal.css`):**
   - Created pure offline UMD module `js/instapscan.js` (`window.O365.Instapscan`, persisted via existing `SafeStorage` key `'instapscan_v1'`) with `8` practical ~2-min micro-tasks across all 8 Microsoft 365 apps (including real NL/EN Excel formula evaluation `=SOM(B2:B4)`/`=SUM(B2:B4)`, clean filename validation, and interactive AVG PII token scrubbing), personalized N1–N4 placement per app, and readiness mapping for *Keuzedeel Digitale Vaardigheden Basis* & *Keuzedeel Digitale Vaardigheden Gevorderd*.
   - Added collapsible `.instapscan-panel.no-print` (`#instapscan`) and isolated 1-page A4 print layout (`body[data-instapscan-print="true"] [data-panel="instapscan-print"]`) on `index.html`, keeping the 1-page A4 Voortgangspaspoort unaffected.
2. **Pillar 2 — Parallelle Praktijkproef Variant B voor alle `25` Week-5 Praktijkproeven (`js/exam-variants.js`, `js/game-core.js`, `css/game-ui.css`, `les.html`, `docent.html`, `embed.html`, `js/portal.js`):**
   - Created pure offline UMD module `js/exam-variants.js` (`window.O365.ExamVariants`) delivering fresh Variant B datasets (`?variant=B`) for all `25/25` Week-5 exams (`75` missions total, including mathematically verified fresh Excel tables/targets across all `11/11` Excel Week-5 missions) with `0%` initial pass and exact identical MOS & MBO Raad 3.1 check keys & rule types.
   - Kept Variant A (default) 100% byte-identical; added topbar `.shell-badge--variant` (`Variant B · Herkansing`), `Week 5 · Variant B` on 1-page A4 Certificate, portal-only retry/debrief Variant B CTAs, `.no-print` `Open Variant B (Herkansing)` links on Week-5 cards in `docent.html`, and `.no-print` Variant A/B pill buttons on `embed.html` (exact `4` `<select>` controls preserved).
3. **Pillar 3 — Halfjaarlijkse Open-Source Pariteits- & Kwaliteitscyclus + ROC Fork-Handleiding (`ONDERHOUDSGIDS.md`, `scripts/parity-check.mjs`, `docent.html`, `OPTIMALISATIEPLAN.md`, `README.md`):**
   - Authored Dutch `ONDERHOUDSGIDS.md` covering semester M365 Education UI / MOS / DigComp 3.0 / MBO Raad 3.1 checks and step-by-step ROC fork & branding adoption preserving `LICENSE` (MIT + CC BY 4.0), Microsoft independence, non-MOS certificate notices, and zero EU emblem rules.
   - Created zero-dependency Node CLI `scripts/parity-check.mjs` verifying all `10` core curriculum, Variant B, Instapscan, Sector Profile, HTML contract, offline, and license invariants.
