# E2E Test Infrastructure & Coverage Plan (`TEST_INFRA.md`)

**Project**: Office 365 (Microsoft 365) Studentvaardigheden — MBO Niveaus 1–4 (ROC van Amsterdam · MBO College Westpoort)  
**Scope Authority**: `.agents/teamwork/ORIGINAL_REQUEST.md`, `PROJECT.md` (§§1–7), `.agents/teamwork/sub_orch_e2e/SCOPE.md`  
**Package Root**: `tests/e2e/`

---

## 1. Purpose & Opaque-Box Testing Philosophy

This E2E test infrastructure verifies the entire Office 365 Studentvaardigheden static web application strictly as an **opaque box** from user-visible requirements (`ORIGINAL_REQUEST.md`) and public interface contracts (`PROJECT.md` §§1–7), with zero reliance on private implementation details:

1. **Core Pedagogical Invariant (`ORIGINAL_REQUEST.md`)**: Every single assignment across all 4 MBO levels — **Niveau 1** (5-week *Basiscursus*, 5 lessons × 90 min) and **Niveaus 2, 3, 4** (8 canonical *onderdelen* × 5 weeks = 40 lessons/level, 120 across N2–N4; **125 lessons total**, ~375 missions, 25 Week-5 *Praktijkproeven*) — MUST be a genuine interactive practical HTML game in which students execute real UI actions inside simulated Microsoft 365 applications. Passive multiple-choice quizzes and fake "Afronden" stubs are strictly rejected.
2. **Zero-Build, Dual-Delivery Verification**: Every test validates offline `file://`, local HTTP / GitHub Pages relative-path deployment, and Instructure Canvas LMS `<iframe>` embedding (both standard same-origin and sandboxed `SecurityError` storage isolation).
3. **Strict Zero-Tolerance Gates**:
   - Zero `console.error`, zero uncaught `pageerror`, zero HTTP `>=400`, zero failed requests, and zero non-loopback external network requests.
   - Zero skipped tests (`@unittest.skip`), zero `@unittest.expectedFailure` bypasses, zero 0-test passes.
   - Zero external runtime CDNs (no Tailwind CDN, no Google Fonts, no remote images), zero `<script type="module">`, zero local `fetch()`, and zero root-absolute `/...` asset paths.
   - Zero horizontal overflow across Desktop (`1280×800`), Canvas iframe (`1024×760`), Tablet (`768×1024`), and Mobile (`375×812`), and `>=44×44px` visible interactive touch targets.
   - Zero MBO Raad `nvt` DigComp codes (`2.3`, `2.5`, `3.4`, `4.3`), zero EU emblem misuse on DigComp adaptations, and zero placeholder/stub copy (`TODO`, `TBD`, `FIXME`, `Lorem ipsum`, etc.).

---

## 2. VM Toolchain & Mandatory Execution Commands

> **CRITICAL VM RULE — NEVER USE `/opt/pipx/bin/pytest`!**  
> `/opt/pipx/bin/pytest` runs inside `/opt/pipx/venvs/pytest/bin/python`, an isolated virtual environment that does **NOT** have Playwright installed and crashes with `ModuleNotFoundError: No module named 'playwright'`.  
> **ALWAYS** execute E2E tests via `/opt/pyenv/shims/python3` (`Python 3.12.16`, `playwright 1.65.2`, headless Chromium `/opt/ms-playwright/chromium-1255`, stdlib `unittest`) and lint via `ruff check --no-cache tests/e2e/` (passing `--no-cache` prevents creating untracked `.ruff_cache/` in the repository root).

| Purpose | Exact Command |
|---|---|
| List harness self-tests (no Chromium launch) | `/opt/pyenv/shims/python3 -W default tests/e2e/run_e2e.py --self-test --list` |
| Run harness self-tests (45 pos + neg tests) | `/opt/pyenv/shims/python3 -W default tests/e2e/run_e2e.py --self-test -v` |
| List all Tier 1–4 tests (no Chromium launch) | `/opt/pyenv/shims/python3 -W default tests/e2e/run_e2e.py --tier all --list` |
| Run single tier (`1`, `2`, `3`, or `4`) | `/opt/pyenv/shims/python3 -W default tests/e2e/run_e2e.py --tier 1 -v` |
| Run complete Tier 1–4 suite | `/opt/pyenv/shims/python3 -W default tests/e2e/run_e2e.py --tier all -v` |
| Run against alternate static site root | `/opt/pyenv/shims/python3 -W default tests/e2e/run_e2e.py --tier all --root /path/to/site` |
| Direct stdlib `unittest` discovery | `/opt/pyenv/shims/python3 -W default -m unittest discover -s tests/e2e -v` |
| Bytecode compilation check | `/opt/pyenv/shims/python3 -m py_compile tests/e2e/__init__.py tests/e2e/harness.py tests/e2e/run_e2e.py tests/e2e/test_self_test.py` |
| Ruff lint (clean working tree) | `ruff check --no-cache tests/e2e/` |

### Canonical Import Idiom for Every `tests/e2e/test_*.py`
`tests/` intentionally has **no** `tests/__init__.py` (PEP 420 implicit namespace package). Every test file MUST insert the repo root into `sys.path` after sorted stdlib imports and import canonically from `tests.e2e.harness` (NEVER `from .harness` and NEVER bare `import harness`, which splits the shared `BrowserManager` and `_SERVERS_BY_ROOT` singletons):

```python
from __future__ import annotations

import sys
from pathlib import Path

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e.harness import E2ETestCase
```

---

## 3. 4-Tier Systematic Test Design & Per-Tier Targets

| Tier | Module File | Methodology | Min Target | Scope & Coverage Goal |
|---|---|---|---:|---|
| **Self-Test** | `tests/e2e/test_self_test.py` | Positive + Negative Mock-Fixture Self-Audit | **>= 20** *(45 built)* | Proves every `harness.py` helper passes compliant mock sites AND rejects deliberately broken fixtures; verifies `run_e2e.py` CLI flags, `--root`, `--list`, missing-tier failure, strict exit codes, and zero `/tmp`/env leaks. |
| **Tier 1** | `tests/e2e/test_tier1_features.py` | **Category-Partition** (Nominal Functional Contracts) | **>= 80** *(>=5/feature)* | Exercises nominal student and teacher workflows across all 16 features `F01`–`F16`, all 4 MBO levels, all 8 simulator engines, portal, teacher guide, embed generator, and certificates. |
| **Tier 2** | `tests/e2e/test_tier2_boundaries.py` | **Boundary Value Analysis (BVA) & Negative/Error Paths** | **>= 80** *(>=5/feature)* | Probes off-by-one, malformed, and adversarial boundaries per feature `F01`–`F16`: invalid `?id=`, 79% vs 80% certificate threshold, Excel anti-hardcoding/circular refs/`#DEEL/0!`/`#NAAM?`/NL `,` decimals with `;`, AVG/PII leaks, sandboxed `SecurityError`, viewport edges, DigComp `nvt` bans. |
| **Tier 3** | `tests/e2e/test_tier3_pairwise.py` | **Pairwise Combinatorial Interaction Testing** | **>= 20** *(plan: >=24)* | Covers pairwise interactions across 5 orthogonal dimensions: MBO Level (`1,2,3,4`) × Viewport (`desktop, canvas, tablet, mobile`) × Delivery Mode (`hub, les.html, locked-html, ?embed=true, real-iframe, file://`) × Storage (`persistent, blocked-SecurityError`) × Engine (`8 simulators`). |
| **Tier 4** | `tests/e2e/test_tier4_scenarios.py` | **Real-World MBO Workloads + Full 125-Lesson Sweep** | **>= 10** *(plan: >=12)* | End-to-end Dutch MBO student & teacher scenarios from entry to printable PDF proof, PLUS full automated sweep over all 125 lessons and 125 locked HTML files confirming 0 runtime/404 errors, 90-min sums, uniqueness, zero stubs, and `file://` readiness. |
| **TOTAL (Tiers 1–4)** | `tests/e2e/test_tier*.py` | 4-Tier Systematic E2E Suite | **>= 190** | Full requirement-driven opaque-box verification of `ORIGINAL_REQUEST.md` + `PROJECT.md`. |

---

## 4. 16-Feature Coverage Matrix (`F01`–`F16` × Tiers 1–4)

| ID | Feature (`SCOPE.md`) | `PROJECT.md` Ref | Tier 1 (Category-Partition, >=5/feat) | Tier 2 (BVA & Error Paths, >=5/feat) | Tier 3 (Pairwise) | Tier 4 (MBO Workloads) |
|---|---|---|---|---|---|---|
| `F01` | 4 MBO Levels Portal & Curriculum Structure (`Niveau 1–4`) | F4, F14–F18, §1–§2, §7 | Portal tabs `data-level="1".."4"`, `role="tab"`, `aria-selected`, 4 levels / 25 modules / 125 lessons in `CURRICULUM`, M365/O365 bridge copy | Invalid level/query/hash handling, cap <=8 onderdelen/level, unique IDs & titles, empty state resilience | Level × Viewport × Storage | N1–N4 portal navigation & progression walkthrough |
| `F02` | Niveau 1 (Entree) 5-Week Basiscursus | F14, §1, §3 | All 5 `n1-basis-w1..w5` lessons, Week-5 multi-engine (`excel` + `powerpoint`) Praktijkproef (`isExam: true`), 5 locked HTMLs (`data-root="../../"`) | Week 0 / Week 6 invalid IDs, `n1-basis-w5` 79% vs 80% pass boundary, 90-min sum check, Dutch N1 register | N1 × `file://` / `canvas` / `mobile` | Full N1 Entree 5-week basiscursus + Week-5 exam |
| `F03` | Niveaus 2, 3, 4 Modular Track (<=8 Onderdelen × 5 Weken) | F15–F17, §1, §3 | Exact 8 canonical slugs × 5 weeks = 40/level (120 N2–N4), Week-5 `isExam: true`, vertical differentiation N2->N3->N4 (A->B->C), `data-root="../../../"` | Non-canonical slug rejection, zero duplicate missions across levels, max-8 ceiling, Week 1..5 boundary | N2/N3/N4 × 8 engines × locked HTML | N2/N3/N4 module progression + full 125-lesson sweep |
| `F04` | 90-Minute Structured Lesson Plan & Game Shell | F5, §3, §4, §7 | `#app` data attrs, `[data-action="toggle-lesplan"]`, `[data-panel="lesplan"]` summing to 90 min, mission tabs, live checklist, Spiekbriefje, Reset, Fullscreen | Missing/invalid `?id=` Dutch fallback to `index.html` (0 errors/404s), Reset clears checklist/errors, error counter increment, rapid tab switching | Shell × embed/locked × viewports | Full 90-min lesson lifecycle (lesplan -> missions -> reset -> finish) |
| `F05` | Microsoft Word Practical Simulator (`word`, MO-110/MO-111) | F6, §4, §7 | Ribbon styles, text/paragraph/lists, tables, Find/Replace, TOC/alt-text, Comments/Track Changes, Document Inspector, Mail Merge mutating checklist | Wrong style/format triggers Dutch vakfeedback + error count, anti-passive-quiz check, wildcard/empty replace edge cases | Word × N2/N3/N4 × tablet/canvas | N3 MO-110 & N4 MO-111 practical document workflow |
| `F06` | Microsoft Excel Practical Simulator & NL+EN Formula Engine (`excel`, MO-210/MO-211) | F7, §4, §5, §7 | Live grid + formula bar, NL (`=SOM`, `=ALS`, `=VERT.ZOEKEN`, `=X.ZOEKEN`, `;`) & EN (`=SUM`, `=IF`, `=VLOOKUP`, `=XLOOKUP`, `,`), charts/Pivot/tables | Hardcoded number rejected where formula required, `#NAAM?`/`#WAARDE!`/`#VERW!`/`#DEEL/0!`/`#N/B`, circular ref, NL `,` decimal with `;`, `$` `shiftReferences` | Excel × N1/N2/N3/N4 × desktop/canvas | N2 budget + N3 MO-210 + N4 MO-211 formula/Pivot exam |
| `F07` | Microsoft PowerPoint Practical Simulator (`powerpoint`, MO-310) | F8, §4, §7 | Slide strip add/reorder, Layouts & Slide Master (`Diamodel`), canvas align/group/alt-text, tables/charts/SmartArt, transitions & animations | Missing alt-text / contrast / wrong master feedback, empty slide boundary, 2-tap reorder parity, anti-passive-quiz check | PowerPoint × N2/N3/N4 × tablet/mobile | N3/N4 MO-310 presentation creation & accessibility audit |
| `F08` | Microsoft Outlook Practical Simulator (`outlook`, MO-400 + Veiligheid) | F9, §4, §7 | 3-pane Mail/Calendar/Contacts/Tasks, compose (Aan/CC/BCC, attachment, signature), folder filing, Inbox Rules, phishing report, calendar invite | Reply-All / missing-BCC AVG leak caught, phishing click triggers vakfeedback, calendar double-booking conflict, missing attachment check | Outlook × N1/N2/N3/N4 × canvas/mobile | N2–N4 inbox triage, phishing defense & meeting scheduling |
| `F09` | OneDrive & SharePoint Practical Simulator (`onedrive`) | F10, §4, §7 | Folder hierarchy, naming, drag/2-tap move, Share permission dialog, Version History restore, Recycle Bin recovery, metadata views | "Iedereen met de link kan bewerken" AVG over-sharing caught, messy filename rejected, restore boundary, 2-tap move | OneDrive × N1/N2/N3/N4 × tablet/canvas | N1 file hygiene + N4 SharePoint governance & guest audit |
| `F10` | Microsoft Teams Practical Simulator (`teams`) | F11, §4, §7 | Public/private channels, thread reply vs announcement + `@mentions`, Files tab, Meeting controls (mute/cam/hand/screen share/lobby/breakout) | Sensitive data in public channel caught, new thread instead of reply caught, full-screen share privacy leak caught, recording consent guard | Teams × N1/N2/N3/N4 × canvas/mobile | N1–N4 team collaboration & live meeting hygiene scenario |
| `F11` | OneNote, Forms & Planner Practical Simulator (`productivity`) | F12, §4, §7 | OneNote notebooks/sections/pages/tags, Forms question builder/Required/branching (`Vertakking`), Planner Kanban buckets/cards/assignees/checklists | Broken Forms branching loop caught, missing Required validation, unassigned overdue Planner card, 2-tap bucket move | Productivity × N2/N3/N4 × tablet/desktop | N4 integrated Forms branching -> Planner -> OneNote scenario |
| `F12` | Veilig Werken, AVG & Copilot/AI Practical Simulator (`security-ai`) | F13, §4, §7 | MFA/2FA & passphrase setup, AVG/PII redaction, phishing/smishing/CEO-fraud flags, Copilot prompt builder + AI labeling & copyright | Weak password / MFA push-fatigue caught, PII in AI prompt caught, unflagged hallucination caught, wrong copyright/CC selection | Security-AI × N2/N3/N4 × canvas/mobile | N3/N4 AVG redaction, phishing triage & Copilot hallucination audit |
| `F13` | Canvas LMS Embedding, Locking & Auto-Iframe Detection | F4, F5, §1, §7 | `?embed=true`, `?embed=1`, `?lock=1`, `body[data-locked="true"]`, real `<iframe>` (`window.self !== window.top`), `embed.html` generator + copy | Locked standalone page has zero portal escape links, malformed query params handled safely, valid embed snippet output | Embed/Locked/Iframe × 1024×760 × Storage | Teacher generates Canvas embed code -> student completes lesson in real `<iframe>` |
| `F14` | Mastery Persistence (`SafeStorage`), >=80% PDF Certificate & A4 Voortgangspaspoort | F3, F5, §2, §7 | `SafeStorage` CRUD (`o365_mbo_v1_`), student name persistence, `[data-panel="certificate"]` unlock at >=80%, inline SVG ROCvA logo, `[data-action="print-passport"]` | 79% keeps certificate locked; 80% unlocks; empty student name check; `block_local_storage=True` (`SecurityError`) falls back cleanly; `resetAll()` | Persistent vs Blocked Storage × Certificate × Level | Student completes module -> unlocks >=80% certificate -> prints Voortgangspaspoort |
| `F15` | Offline `file://` Compatibility, Zero-CDN, Teacher Guide & Static Hygiene | F1, F4, F18, §1, §3, §7 | `.nojekyll`, `.gitignore` (`.agents/`), zero external CDNs/fonts/images, classic `<script>`, relative paths, `docent.html` 125-lesson table + filters, `file://` open | Zero `type="module"`, zero local `fetch()`, zero DigComp `nvt` (`2.3`/`2.5`/`3.4`/`4.3`), zero EU emblem, zero placeholders, 100% unique 125 lessons & 375+ missions | `file://` × N1/N2/N3/N4 locked HTMLs | Teacher offline workflow (`docent.html` + `file://` opening + 125-HTML audit) |
| `F16` | Responsive Layout, Touch/Keyboard Accessibility & ROCvA Branding | F2, §7 | `lang="nl"`, semantic landmarks (`<main>`, `<header>`, `<nav>`, `<h1>`), ROCvA palette (`#ED1A3B`, `#1B1918`, `#F4F5F7`), keyboard navigation, 2-tap parity | Zero horizontal overflow at `1280×800`, `1024×760`, `768×1024`, `375×812`; >=44×44px touch targets; no hover-only critical info; zero passive-quiz stubs | All 4 viewports × Portal/Shell/8 Engines | Tablet (`768×1024`) & Mobile (`375×812`) touch & keyboard walkthrough |

---

## 5. `tests/e2e/__init__.py` & `tests/e2e/harness.py` Public API Reference

### Package Constants (`tests/e2e/__init__.py`)
- `__version__: str` (`"1.0.0"`), `PACKAGE_PREFIX = "tests.e2e"`, `ENV_SITE_ROOT = "O365_E2E_ROOT"`, `E2E_DIR: Path`, `DEFAULT_REPO_ROOT: Path`
- `TIER_ORDER = ("1", "2", "3", "4")`, `SELF_TEST_KEY = "self"`, `SELF_TEST_MODULE = "test_self_test"`
- `TIER_MODULES`, `TIER_LABELS`, `TIER_MIN_TARGETS` (`{"1": 80, "2": 80, "3": 20, "4": 10, "self": 20}`)

### Curriculum, Branding & Validation Constants (`tests/e2e/harness.py`)
- `MBO_LEVELS = (1, 2, 3, 4)`, `WEEKS = (1, 2, 3, 4, 5)`, `EXAM_WEEK = 5`, `LESSON_DURATION_MINUTES = 90`, `PASS_THRESHOLD_PERCENT = 80`, `STORAGE_PREFIX = "o365_mbo_v1_"`
- `CANONICAL_ONDERDELEN` (exact 8 slugs in `PROJECT.md` order), `CANONICAL_ONDERDEEL_LABELS`
- `ALL_ENGINES` (exact 8 names), `ONDERDEEL_TO_ENGINE`, `N1_LESSON_ENGINES` (`n1-basis-w5: ("excel", "powerpoint")`), `LESSON_ID_TO_ENGINES` (125 entries)
- `ENGINE_SCRIPTS`, `ENGINE_CSS`, `HUB_PAGES = ("index.html", "les.html", "docent.html", "embed.html")`
- `ALL_LESSON_IDS` (125 unique), `LOCKED_HTML_PATHS` (125 unique), `LESSON_ID_TO_LOCKED_PATH` (125), `LOCKED_PATH_TO_LESSON_ID` (125), `EXAM_LESSON_IDS` (25), `MODULE_DATA_FILES` (25)
- `parse_lesson_id(lesson_id: str) -> tuple[int, str, int]`, `expected_data_root(lesson_id: str) -> str`
- `NVT_DIGCOMP_CODES = frozenset({"2.3", "2.5", "3.4", "4.3"})`, `ACTIVE_DIGCOMP_CODES` (17 codes)
- `ROC_COLORS`, `ROC_PRIMARY_COLORS = ("#ED1A3B", "#1B1918", "#F4F5F7")`, `APP_ACCENT_COLORS`, `hex_to_rgb(hex_str: str) -> str`
- `VIEWPORTS = {"desktop": 1280×800, "canvas": 1024×760, "tablet": 768×1024, "mobile": 375×812}`
- `PLACEHOLDER_PATTERNS`, `EXCEL_ERROR_CODES`, `EXCEL_NL_TO_CANONICAL` (35 NL->EN aliases), `PRINT_STUB_INIT_SCRIPT`

### Runtime Server & Shared Playwright Lifecycle (`tests/e2e/harness.py`)
- `get_site_root() -> Path` (alias `site_root`), `override_site_root(root_dir, *, stop_server_on_exit=True)`
- `StaticSiteServer(root_dir)`: `ThreadingHTTPServer(("127.0.0.1", 0), ...)` with `allow_reuse_address=True`, `daemon_threads=True`, `HTTP/1.0`, `Cache-Control: no-store`, silent logs, graceful broken-pipe suppression, virtual Canvas wrapper route `/__e2e_iframe_host__?src=...&sandbox_storage=0|1` (writes zero files to `root_dir`), `.start()`, `.stop()`, `.url_for(rel_path, query="")`, `.base_url`, `.port`, `.is_running`, context manager support.
- Root-keyed server cache: `get_shared_server(root_dir=None)`, `stop_server_for_root(root_dir)`, `stop_all_servers()`.
- `BrowserManager` (alias `BrowserSession`) & `get_browser_manager()`: lazily-started single headless Chromium instance shared across tests (automatically closes stale handles before relaunching if disconnected); per-call isolated `BrowserContext` + `Page`; automatically intercepts & aborts non-loopback `http://`/`https://` requests while recording them in `probe.external_requests`.
- `PageProbe` dataclass: `page`, `context`, `url`, `response_status` (alias `.status`), `console_errors`, `page_errors`, `failed_requests` (alias `.request_failures`), `http_errors`, `external_requests`, `.has_errors()`, `.clear_errors()`, idempotent `.close()`.
- `shutdown_shared_resources()`: idempotent teardown of Chromium + all root servers, registered via `atexit` AND called in `run_e2e.py`'s `finally:` block.

### `E2ETestCase(unittest.TestCase)` Methods & Standalone Assertion Pairs
Every assertion helper is exposed BOTH as a module-level function AND as an `E2ETestCase` method:
- Navigation & file helpers: `site_root()`, `get_server()`, `base_url()`, `override_site_root(root_dir)`, `assert_file_exists(rel_path)`, `read_site_file(rel_path)`, `open_page(rel_path, query="", viewport="desktop", ...)`, `open_file_url(rel_path, query="", viewport="desktop", ...)` (always pass `viewport=` by keyword), `open_in_iframe(...)` (returns `(PageProbe, Frame)`). `assert_file_exists`, `read_site_file`, and `open_file_url` enforce strict `site_root()` containment (rejecting absolute paths and `..` traversal via `AssertionError`). All page helpers auto-register `self.addCleanup(probe.close)`.
- Browser assertions (work on both `Page` and `Frame`):
  - `assert_no_runtime_errors(probe)`
  - `assert_no_horizontal_overflow(target, tolerance_px=1)`
  - `assert_touch_targets_min_size(target, selector, min_px=44, min_count=1)` (uses `checkVisibility` + `.sr-only` guard; catches visible `position: fixed` small targets while ignoring hidden drawers & `.sr-only` skip links)
  - `inspect_simulator_interactivity(target, engine_selector="[data-simulator-engine]")` & `assert_no_passive_quiz_only(target, engine_selector="[data-simulator-engine]")` (strips Unicode emoji/symbols & decorative punctuation, rejects Dutch/English single, multi-word, possessive-prefixed (`je`/`jouw`/`mijn`/`het`/`de`), `(ga) verder`, and `/`/`&`/Dutch-`en` combined passive phrases (`Controleren / Afronden`, `Controleren & Afronden`, `Controleren en Afronden`) when >=2 segments all match passive submit/nav/hint patterns, falls back to `aria-label` only when the visible normalized label is empty while preserving genuine combined/icon workspace controls (`Vet & Cursief`, `Knippen en plakken`, `<button aria-label="Vet"><svg/></button>`, `<button>+</button>`), and excludes `<details><summary>` disclosures)
- Static scanners & assertions:
  - `parse_html(html_text) -> ParsedHTML` (stdlib `html.parser` with structural/block/cell/badge word separation in `visible_text` & `headings`, phrasing-tag concatenation, `<textarea>` RCDATA suppression with `ParsedHTML.textarea_texts: list[str]`, and nested `<svg><style>` capture in `SvgInfo.color_values`)
  - `find_external_cdns(html_text)`, `find_external_cdns_in_css(css_text)`, `assert_no_external_cdns(html_text, source_label="")` (checks `<script>`, `<link href|imagesrcset>`, `<img src|srcset>` incl. `data:` URI tails, `<input type="image">`, recursive `<iframe srcdoc>`, media tags, and CSS `@import`/`url()` with CSS string literal masking)
  - `strip_js_comments_and_strings(js_text, *, keep_strings=False)`, `find_module_or_local_fetch(text, *, is_html=None)`, `assert_no_module_or_local_fetch(text, source_label="", *, is_html=None)` (alias `assert_classic_script_offline_safe`; strict leading-HTML detection + `.js`/`.mjs`/`.cjs` & `.html`/`.htm` label inference; handles optional chaining `?.`, parenthesized globals with call-paren tracking + `debugger`/`break`/`continue` ASI grouping so chained calls like `arr[0](window).fetch()` never false-positive, backtick dynamic modules, property-access division vs regex guards, regexes after `if`/`while`/`for`/`with`, context-sensitive `:` brace scoping for `switch`/labels vs object literals & ternaries, comment/context-aware `class` body tracking immune to `{ class: '...' }` / `{ class }` / `class()` methods, and `<iframe srcdoc>`)
  - `find_non_relative_asset_paths(html_text)`, `find_non_relative_asset_paths_in_css(css_text)`, `assert_relative_asset_paths(html_text, source_label="")` (checks all local HTML/CSS asset & link surfaces including `imagesrcset`, `<input type="image">`, `data:` URI `srcset` tails, and recursive `<iframe srcdoc>`)
  - `scan_placeholder_text(text, *, is_html=None)`, `assert_no_placeholder_text(text, source_label="", *, is_html=None)` (strict leading-HTML detection; scans HTML `title`, `visible_text`, and `textarea_texts`)
  - `find_nvt_digcomp_codes(codes_or_text, *, is_html=None)`, `assert_no_nvt_digcomp_codes(codes_or_text, source_label="", *, is_html=None)` (extracts HTML `title` + `visible_text` so inline SVG coordinates do not false-fail; scrubs `MO-/MS-` refs with optional `:`/`-` and genuine `=...` Excel formulas via a balanced-parenthesis, string-aware scrubber supporting leading unary `+`/`-`, leading numeric formulas chained to cell/function refs, escaped-apostrophe quoted sheet names (`'Jan''s Blad'!A1`), arbitrary nesting & chained operators while rejecting `=(2.3)`, `=(-2.3)`, `=(2.3, 2.5)`, `=(2.3; 3.4)`, bare `=-2.3`/`=2.3/2.5`, and prose-swallowing unbalanced parens)
  - `find_eu_emblem(html_text)`, `assert_no_eu_emblem(html_text, source_label="")` (checks strict emblem/flag/logo names on all tags' `id`/`class`/`aria-label`/`title`, broader `european-union`/`ec.europa.eu` patterns strictly on graphic/media surfaces (`<img>` `src`/`srcset`, `<source>` `src`/`srcset`, `<input type="image">`, `<video poster>`, `<object>`, `<embed>`, `<image>`, `<use href|xlink:href>`, icon `<link rel="icon|shortcut|apple-touch-icon|mask-icon">` `href`, `<link as="image">` `href`/`imagesrcset` while preserving `<link rel="canonical"|"license">` attribution links, `<svg>`, CSS `<style>` & inline `style` `url(...)` with comment/string masking), recursive `<iframe srcdoc>`, and 12-star `<svg>` palettes including nested `<style>`)
- Fixture builder: `MockSiteBuilder` context manager under `/tmp/o365_e2e_mock_*` (`write_file`, `build_valid_site`, `build_broken_fixtures`, `cleanup` stopping cached server BEFORE deleting the temp directory).

---

## 6. `tests/e2e/run_e2e.py` CLI Reference

| Flag | Values / Behavior |
|---|---|
| `--tier` | `1`, `2`, `3`, `4`, or `all` (default `all` when neither `--tier` nor `--self-test` is given). Mutually exclusive with `--self-test`. |
| `--self-test` | Runs ONLY `tests/e2e/test_self_test.py`. Mutually exclusive with `--tier`. |
| `--root <dir>` | Overrides site root directory (validated upfront before loading tests; propagated via `O365_E2E_ROOT`). Empty/whitespace or invalid/missing path exits `2`. |
| `--list` | Discovers and prints all test IDs and counts per selected tier WITHOUT launching Chromium. Exits `0` only if every selected tier loads cleanly with `>0` tests, else `1`. |
| `-v` / `--verbose` | Sets unittest verbosity to `2` (default `1`). |

### Exit Code Truth Table & Summary Table Schema
- **ASCII Table Columns**: `Tier | Tests | Passed | Failed | Errors | Skipped | Duration (s)` + `TOTAL` row.
- **Exit `0`**: Strictly when `total_tests_run > 0`, every selected tier loaded cleanly (`load_error is None`), and `failures == 0`, `errors == 0`, `skipped == 0`, `expected_failures == 0`, `unexpected_successes == 0`.
- **Exit `1`**: Any test failure, subtest failure, error, `setUpClass` crash, skipped test, `@unittest.expectedFailure` (pass or fail), missing tier file, syntax/import/custom module-import exception, or 0-test module.
- **Exit `2`**: Invalid CLI flags (e.g., `--self-test --tier 1`) or empty/missing/non-directory `--root` / `O365_E2E_ROOT`.

---

## 7. Opaque-Box Public DOM & `window.O365` Contract Reference (`PROJECT.md` §§1–7)

### Canonical Entry URLs & Locked Lesson Attributes
- Hub pages: `index.html`, `docent.html`, `embed.html`, `les.html?id=<lessonId>[&embed=true|1][&lock=1]`.
- Locked standalone HTMLs:
  - Niveau 1: `lessen/niveau-1/week-{1..5}.html` with `<body data-lesson-id="n1-basis-w{N}" data-locked="true" data-root="../../">`.
  - Niveaus 2–4: `lessen/niveau-{2|3|4}/{onderdeelSlug}/week-{1..5}.html` with `<body data-lesson-id="n{L}-{slug}-w{W}" data-locked="true" data-root="../../../">`.
- Auto-embed & lock: enabled whenever `?embed=true`, `?embed=1`, `body[data-embed="true"]`, `body[data-locked="true"]`, `?lock=1`, or `window.self !== window.top`.

### Contracted `window.O365` Global Namespace (`PROJECT.md` §2 & §5)
Only rely on these contracted public symbols (do **NOT** assume uncontracted internal properties):
- `window.O365.CURRICULUM` — metadata for all 4 levels, 25 modules, and 125 lessons.
- `window.O365.LESSONS` — lessons registered by currently loaded module data pack(s).
- `window.O365.registerEngine(engineName, engineObject)` & `window.O365.registerLessons(lessonArray)`.
- `window.O365.GameShell` — shared 90-minute lesson shell controller.
- `window.O365.SafeStorage` (storage prefix `o365_mbo_v1_`): `get`, `set`, `remove`, `isPersistent`, `getStudentName`, `setStudentName`, `saveLessonResult`, `getLessonResult`, `getModuleStats`, `getLevelStats`, `getAllResults`, `resetAll`.
- `window.O365.ExcelFormula`: `parse`, `evaluate`, `canonicalizeFunctionName`, `shiftReferences`, NL+EN function names, `;`/`,` argument handling with Dutch `,` decimals, and structured errors (`#NAAM?`, `#WAARDE!`, `#VERW!`, `#DEEL/0!`, `#N/B`).

### Contracted Public DOM & Accessibility Hooks (`PROJECT.md` §7)
- **Document**: `html[lang="nl"]`; `<main>`, `<header>`, `<nav>`, `<h1>` on hub pages; `body.is-embed` / `body.is-locked` hide portal header/nav/footer.
- **Portal (`index.html`)**: `[data-level="1".."4"][role="tab"][aria-selected]`, module cards `[data-level][data-onderdeel]`, lesson links `[data-lesson-link="<lessonId>"]`, `#student-name-input`, `[data-action="print-passport"]`.
- **Lesson & Game Shell (`les.html` & `lessen/**/*.html`)**: `#app[data-lesson-id][data-level][data-onderdeel][data-week][data-embed][data-locked]`, `[data-action="toggle-lesplan"]`, `[data-panel="lesplan"]` (phases summing to `90` min), `[data-mission-tab="<missionId>"]`, `[data-check-id="<chkId>"][data-done="true|false"]`, `[data-metric="errors"]`, `[data-metric="score"]`, `[data-role="feedback"]`, `[data-action="toggle-spiekbriefje"]`, `[data-action="reset-mission"]`, `[data-action="toggle-fullscreen"]`, `[data-simulator-engine="<engineName>"]`, `[data-panel="certificate"]` (unlocked only at score `>=80%` + all missions done; contains `[data-input="cert-student-name"]`, inline `svg` ROCvA logo, `[data-action="print-certificate"]`).
- **Teacher Guide (`docent.html`)**: Filterable by level `1..4` and onderdeel; displays all 125 90-minute lesson plans and MOS / MBO Raad DigComp 3.0 alignment (strictly excluding `2.3`, `2.5`, `3.4`, `4.3` and EU emblem).
- **Canvas Embed Generator (`embed.html`)**: Level/onderdeel/week selectors, `[data-output="embed-code"]` (readable via `.value || .textContent`), and `[data-action="copy-embed"]`.
