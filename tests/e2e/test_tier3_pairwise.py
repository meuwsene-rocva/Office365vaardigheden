"""Tier 3 E2E Tests — Pairwise Combinatorial Interaction Suite.

Opaque-box 2-way combinatorial verification across 5 orthogonal dimensions
defined in ``TEST_INFRA.md`` §3 and ``PROJECT.md`` §§1-7:

- D1 — MBO Level (4 values): ``1``, ``2``, ``3``, ``4``
- D2 — Viewport (4 values): ``desktop``, ``canvas``, ``tablet``, ``mobile``
- D3 — Delivery Mode (6 values): ``hub``, ``les.html``, ``locked-html``,
  ``?embed=true`` (incl. ``?embed=1`` & ``&lock=1``), ``real-iframe``,
  ``file://``
- D4 — Storage (2 values): ``persistent``, ``blocked-SecurityError``
- D5 — Simulator Engine (8 values): ``word``, ``excel``, ``powerpoint``,
  ``outlook``, ``onedrive``, ``teams``, ``productivity``, ``security-ai``

All 210 feasible 2-way pairs (220 raw pairs minus 10 domain-infeasible pairs:
2 ``N1 x {productivity, security-ai}`` + 8 ``hub x 8 engines``) are covered
with 0 infeasible hits across 44 core atomic test methods plus 2 offline hub
``file://`` parity methods (46 distinct ``unittest`` methods total).
"""

from __future__ import annotations

import contextlib
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Any

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e.harness import (
    ALL_ENGINES,
    CANONICAL_ONDERDEEL_LABELS,
    CANONICAL_ONDERDELEN,
    EXAM_LESSON_IDS,
    EXCEL_ERROR_CODES,
    EXCEL_NL_TO_CANONICAL,
    LESSON_DURATION_MINUTES,
    LESSON_ID_TO_ENGINES,
    LESSON_ID_TO_LOCKED_PATH,
    PASS_THRESHOLD_PERCENT,
    PRINT_STUB_INIT_SCRIPT,
    ROC_COLORS,
    STORAGE_PREFIX,
    VIEWPORTS,
    E2ETestCase,
    expected_data_root,
    inspect_simulator_interactivity,
    parse_html,
    parse_lesson_id,
)

if TYPE_CHECKING:
    from playwright.sync_api import Frame, Page

    from tests.e2e.harness import PageProbe


@dataclass(frozen=True)
class PairwiseCase:
    """Immutable specification for one atomic Tier 3 pairwise test cell."""

    case_id: str
    method_name: str
    level: int
    viewport: str
    delivery: str
    storage: str
    engine: str | None
    target: str
    query_variant: str | None = None
    iframe_wrap_locked: bool = False
    file_use_les: bool = False


# Complete 46-row covering array: 44 core rows (210/210 feasible pairs) +
# 2 offline hub file:// parity rows (T3-45, T3-46).
PAIRWISE_MATRIX: tuple[PairwiseCase, ...] = (
    # --- Group 1: word (T3-01 .. T3-05) ---
    PairwiseCase("T3-01", "test_t3_01_n1_desktop_les_persistent_word", 1, "desktop", "les.html", "persistent", "word", "n1-basis-w3"),
    PairwiseCase("T3-02", "test_t3_02_n2_canvas_locked_blocked_word", 2, "canvas", "locked-html", "blocked-SecurityError", "word", "n2-word-w2"),
    PairwiseCase("T3-03", "test_t3_03_n3_tablet_embed_blocked_word", 3, "tablet", "?embed=true", "blocked-SecurityError", "word", "n3-word-w4", query_variant="embed=true"),
    PairwiseCase("T3-04", "test_t3_04_n4_mobile_iframe_persistent_word", 4, "mobile", "real-iframe", "persistent", "word", "n4-word-w5", iframe_wrap_locked=False),
    PairwiseCase("T3-05", "test_t3_05_n2_desktop_file_blocked_word", 2, "desktop", "file://", "blocked-SecurityError", "word", "n2-word-w1", file_use_les=False),
    # --- Group 2: excel (T3-06 .. T3-10) ---
    PairwiseCase("T3-06", "test_t3_06_n2_canvas_les_blocked_excel", 2, "canvas", "les.html", "blocked-SecurityError", "excel", "n2-excel-w2"),
    PairwiseCase("T3-07", "test_t3_07_n3_tablet_locked_blocked_excel", 3, "tablet", "locked-html", "blocked-SecurityError", "excel", "n3-excel-w3"),
    PairwiseCase("T3-08", "test_t3_08_n4_mobile_embed1_persistent_excel", 4, "mobile", "?embed=true", "persistent", "excel", "n4-excel-w5", query_variant="embed=1"),
    PairwiseCase("T3-09", "test_t3_09_n1_desktop_iframe_blocked_excel_ppt_exam", 1, "desktop", "real-iframe", "blocked-SecurityError", "excel", "n1-basis-w5", iframe_wrap_locked=True),
    PairwiseCase("T3-10", "test_t3_10_n3_canvas_file_persistent_excel", 3, "canvas", "file://", "persistent", "excel", "n3-excel-w5", file_use_les=False),
    # --- Group 3: powerpoint (T3-11 .. T3-15) ---
    PairwiseCase("T3-11", "test_t3_11_n3_tablet_les_blocked_powerpoint", 3, "tablet", "les.html", "blocked-SecurityError", "powerpoint", "n3-powerpoint-w2"),
    PairwiseCase("T3-12", "test_t3_12_n4_mobile_locked_persistent_powerpoint", 4, "mobile", "locked-html", "persistent", "powerpoint", "n4-powerpoint-w5"),
    PairwiseCase("T3-13", "test_t3_13_n1_desktop_embed_persistent_powerpoint_excel_exam", 1, "desktop", "?embed=true", "persistent", "powerpoint", "n1-basis-w5", query_variant="embed=true"),
    PairwiseCase("T3-14", "test_t3_14_n2_canvas_iframe_persistent_powerpoint", 2, "canvas", "real-iframe", "persistent", "powerpoint", "n2-powerpoint-w3", iframe_wrap_locked=False),
    PairwiseCase("T3-15", "test_t3_15_n4_canvas_file_les_blocked_powerpoint", 4, "canvas", "file://", "blocked-SecurityError", "powerpoint", "n4-powerpoint-w1", file_use_les=True),
    # --- Group 4: outlook (T3-16 .. T3-20) ---
    PairwiseCase("T3-16", "test_t3_16_n4_mobile_les_persistent_outlook", 4, "mobile", "les.html", "persistent", "outlook", "n4-outlook-w4"),
    PairwiseCase("T3-17", "test_t3_17_n1_desktop_locked_blocked_outlook", 1, "desktop", "locked-html", "blocked-SecurityError", "outlook", "n1-basis-w2"),
    PairwiseCase("T3-18", "test_t3_18_n2_canvas_lock1_persistent_outlook", 2, "canvas", "?embed=true", "persistent", "outlook", "n2-outlook-w5", query_variant="lock=1"),
    PairwiseCase("T3-19", "test_t3_19_n3_tablet_iframe_persistent_outlook", 3, "tablet", "real-iframe", "persistent", "outlook", "n3-outlook-w2", iframe_wrap_locked=True),
    PairwiseCase("T3-20", "test_t3_20_n1_mobile_file_blocked_outlook", 1, "mobile", "file://", "blocked-SecurityError", "outlook", "n1-basis-w2", file_use_les=False),
    # --- Group 5: onedrive (T3-21 .. T3-25) ---
    PairwiseCase("T3-21", "test_t3_21_n1_desktop_les_persistent_onedrive", 1, "desktop", "les.html", "persistent", "onedrive", "n1-basis-w1"),
    PairwiseCase("T3-22", "test_t3_22_n2_mobile_locked_blocked_onedrive", 2, "mobile", "locked-html", "blocked-SecurityError", "onedrive", "n2-onedrive-sharepoint-w4"),
    PairwiseCase("T3-23", "test_t3_23_n3_canvas_embed_blocked_onedrive", 3, "canvas", "?embed=true", "blocked-SecurityError", "onedrive", "n3-onedrive-sharepoint-w5", query_variant="embed=true"),
    PairwiseCase("T3-24", "test_t3_24_n4_tablet_iframe_blocked_onedrive", 4, "tablet", "real-iframe", "blocked-SecurityError", "onedrive", "n4-onedrive-sharepoint-w3", iframe_wrap_locked=False),
    PairwiseCase("T3-25", "test_t3_25_n1_tablet_file_persistent_onedrive", 1, "tablet", "file://", "persistent", "onedrive", "n1-basis-w1", file_use_les=False),
    # --- Group 6: teams (T3-26 .. T3-30) ---
    PairwiseCase("T3-26", "test_t3_26_n2_canvas_les_persistent_teams", 2, "canvas", "les.html", "persistent", "teams", "n2-teams-w1"),
    PairwiseCase("T3-27", "test_t3_27_n3_desktop_locked_persistent_teams", 3, "desktop", "locked-html", "persistent", "teams", "n3-teams-w4"),
    PairwiseCase("T3-28", "test_t3_28_n4_mobile_embed1_blocked_teams", 4, "mobile", "?embed=true", "blocked-SecurityError", "teams", "n4-teams-w5", query_variant="embed=1"),
    PairwiseCase("T3-29", "test_t3_29_n1_canvas_iframe_blocked_teams", 1, "canvas", "real-iframe", "blocked-SecurityError", "teams", "n1-basis-w4", iframe_wrap_locked=True),
    PairwiseCase("T3-30", "test_t3_30_n2_tablet_file_persistent_teams", 2, "tablet", "file://", "persistent", "teams", "n2-teams-w5", file_use_les=False),
    # --- Group 7: productivity (T3-31 .. T3-35) ---
    PairwiseCase("T3-31", "test_t3_31_n3_tablet_les_blocked_productivity", 3, "tablet", "les.html", "blocked-SecurityError", "productivity", "n3-onenote-forms-planner-w3"),
    PairwiseCase("T3-32", "test_t3_32_n4_canvas_locked_persistent_productivity", 4, "canvas", "locked-html", "persistent", "productivity", "n4-onenote-forms-planner-w5"),
    PairwiseCase("T3-33", "test_t3_33_n2_desktop_lock1_blocked_productivity", 2, "desktop", "?embed=true", "blocked-SecurityError", "productivity", "n2-onenote-forms-planner-w2", query_variant="lock=1"),
    PairwiseCase("T3-34", "test_t3_34_n3_mobile_iframe_persistent_productivity", 3, "mobile", "real-iframe", "persistent", "productivity", "n3-onenote-forms-planner-w4", iframe_wrap_locked=False),
    PairwiseCase("T3-35", "test_t3_35_n4_desktop_file_les_blocked_productivity", 4, "desktop", "file://", "blocked-SecurityError", "productivity", "n4-onenote-forms-planner-w2", file_use_les=True),
    # --- Group 8: security-ai (T3-36 .. T3-40) ---
    PairwiseCase("T3-36", "test_t3_36_n4_mobile_les_blocked_security_ai", 4, "mobile", "les.html", "blocked-SecurityError", "security-ai", "n4-veilig-ai-w3"),
    PairwiseCase("T3-37", "test_t3_37_n2_tablet_locked_persistent_security_ai", 2, "tablet", "locked-html", "persistent", "security-ai", "n2-veilig-ai-w5"),
    PairwiseCase("T3-38", "test_t3_38_n3_canvas_embed_persistent_security_ai", 3, "canvas", "?embed=true", "persistent", "security-ai", "n3-veilig-ai-w2", query_variant="embed=true"),
    PairwiseCase("T3-39", "test_t3_39_n4_desktop_iframe_blocked_security_ai", 4, "desktop", "real-iframe", "blocked-SecurityError", "security-ai", "n4-veilig-ai-w5", iframe_wrap_locked=True),
    PairwiseCase("T3-40", "test_t3_40_n3_mobile_file_persistent_security_ai", 3, "mobile", "file://", "persistent", "security-ai", "n3-veilig-ai-w1", file_use_les=False),
    # --- Group 9: hub HTTP & offline file:// hub parity (T3-41 .. T3-46) ---
    PairwiseCase("T3-41", "test_t3_41_hub_n1_desktop_persistent_portal_passport", 1, "desktop", "hub", "persistent", None, "index.html"),
    PairwiseCase("T3-42", "test_t3_42_hub_n2_canvas_blocked_docent_compliance", 2, "canvas", "hub", "blocked-SecurityError", None, "docent.html"),
    PairwiseCase("T3-43", "test_t3_43_hub_n3_tablet_persistent_embed_generator", 3, "tablet", "hub", "persistent", None, "embed.html"),
    PairwiseCase("T3-44", "test_t3_44_hub_n4_mobile_blocked_portal_passport", 4, "mobile", "hub", "blocked-SecurityError", None, "index.html"),
    PairwiseCase("T3-45", "test_t3_45_hub_n1_tablet_file_persistent_portal_offline", 1, "tablet", "file://", "persistent", None, "index.html"),
    PairwiseCase("T3-46", "test_t3_46_hub_n4_mobile_file_blocked_docent_offline", 4, "mobile", "file://", "blocked-SecurityError", None, "docent.html"),
)

_CASES_BY_ID: dict[str, PairwiseCase] = {case.case_id: case for case in PAIRWISE_MATRIX}

_LESSON_TOUCH_SELECTOR = (
    '[data-action="toggle-lesplan"], '
    '[data-action="toggle-spiekbriefje"], '
    '[data-action="reset-mission"], '
    "[data-mission-tab], "
    "[data-simulator-engine] button"
)
_PORTAL_TOUCH_SELECTOR = (
    '[data-level][role="tab"], '
    '[data-action="print-passport"], '
    "[data-lesson-link]"
)
_HUB_FILTER_TOUCH_SELECTOR = "button, select"

_CHECK_CHROME_HIDDEN_JS = """
(checkOtherWeeks) => {
  const isVisible = (el) => {
    if (!el) return false;
    if (el.hidden) return false;
    if (typeof el.checkVisibility === 'function') {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
        return false;
      }
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0.5 && rect.height > 0.5;
  };

  const visiblePortalChrome = [];
  for (const el of document.querySelectorAll('header, nav, footer')) {
    if (el.closest('#app')) continue;
    if (isVisible(el)) {
      visiblePortalChrome.push(el.tagName.toLowerCase());
    }
  }

  const visibleEscapeLinks = [];
  for (const a of document.querySelectorAll('a[href]')) {
    if (!isVisible(a)) continue;
    const href = (a.getAttribute('href') || '').trim();
    if (!href || href.startsWith('#')) continue;
    const lower = href.toLowerCase();
    if (
      lower.includes('index.html') ||
      lower.includes('docent.html') ||
      lower.includes('embed.html') ||
      lower.includes('les.html') ||
      (checkOtherWeeks && /week-\\d+\\.html/i.test(lower))
    ) {
      visibleEscapeLinks.push(href);
    }
  }

  return { visiblePortalChrome, visibleEscapeLinks };
}
"""

_SHELL_SNAPSHOT_JS = """
(lessonId) => {
  const app = document.querySelector('#app');
  const body = document.body;
  const rootStyle = window.getComputedStyle(document.documentElement);
  const o365 = window.O365 || {};
  const lesson = (o365.LESSONS && o365.LESSONS[lessonId]) || null;
  const missions = lesson && Array.isArray(lesson.missions)
    ? lesson.missions.map((m) => ({
        id: m.id,
        title: m.title,
        engine: m.engine,
        checklistIds: Array.isArray(m.checklist) ? m.checklist.map((c) => c.id) : [],
      }))
    : [];
  const lesopbouw = lesson && Array.isArray(lesson.lesopbouw)
    ? lesson.lesopbouw.map((p) => ({ fase: p.fase, minuten: p.minuten }))
    : [];
  const spiekbriefjeTitles = lesson && Array.isArray(lesson.spiekbriefje)
    ? lesson.spiekbriefje.map((s) => s.titel || '')
    : [];
  const engineEl = document.querySelector('[data-simulator-engine]');
  return {
    lang: (document.documentElement.getAttribute('lang') || '').toLowerCase(),
    protocol: window.location.protocol,
    inIframe: window.self !== window.top,
    rocRed: (rootStyle.getPropertyValue('--roc-red') || '').trim().toUpperCase(),
    bodyLessonId: body ? body.getAttribute('data-lesson-id') : null,
    bodyLocked: body ? body.getAttribute('data-locked') : null,
    bodyRoot: body ? body.getAttribute('data-root') : null,
    bodyIsEmbed: body ? body.classList.contains('is-embed') : false,
    bodyIsLocked: body ? body.classList.contains('is-locked') : false,
    appExists: Boolean(app),
    appLessonId: app ? app.getAttribute('data-lesson-id') : null,
    appLevel: app ? app.getAttribute('data-level') : null,
    appOnderdeel: app ? app.getAttribute('data-onderdeel') : null,
    appWeek: app ? app.getAttribute('data-week') : null,
    appEmbed: app ? app.getAttribute('data-embed') : null,
    appLocked: app ? app.getAttribute('data-locked') : null,
    hasGameShell: Boolean(o365.GameShell),
    hasSafeStorage: Boolean(o365.SafeStorage && typeof o365.SafeStorage.get === 'function'),
    hasLessonDef: Boolean(lesson),
    lessonDuration: lesson ? lesson.durationMinutes : null,
    lessonIsExam: lesson ? lesson.isExam : null,
    digCompRefs: lesson && Array.isArray(lesson.digCompRefs) ? lesson.digCompRefs : [],
    lesopbouw,
    spiekbriefjeTitles,
    missions,
    mountedEngine: engineEl ? engineEl.getAttribute('data-simulator-engine') : null,
    hasFullscreenBtn: Boolean(document.querySelector('[data-action="toggle-fullscreen"]')),
    hasFeedbackRole: Boolean(document.querySelector('[data-role="feedback"]')),
  };
}
"""

_STORAGE_AND_MASTERY_JS = """
({ lessonId, level, onderdeel, storagePrefix }) => {
  const s = window.O365 && window.O365.SafeStorage;
  if (!s) return { error: 'Missing window.O365.SafeStorage' };

  let nativeStorageThrows = false;
  try {
    const k = '__e2e_probe_key__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
  } catch (err) {
    nativeStorageThrows = true;
  }

  const isPersistent = s.isPersistent();
  s.resetAll();

  s.set('t3_probe_key', { ok: true, id: lessonId });
  const gotObj = s.get('t3_probe_key', null);
  s.remove('t3_probe_key');
  const afterRemove = s.get('t3_probe_key', 'FALLBACK_SENTINEL');

  s.setStudentName('Amina Pairwise');
  const savedName = s.getStudentName();

  // Seed Weeks 1-4 at 80% (passed: true) and Week 5 at 79% (passed: false):
  // avgScore = 79.8 < 80 AND passed = 4 < 5 -> certificateReady MUST be false.
  const makeId = (w) => level === 1 ? `n1-basis-w${w}` : `n${level}-${onderdeel}-w${w}`;
  for (let w = 1; w <= 4; w++) {
    s.saveLessonResult(makeId(w), {
      score: 80,
      passed: true,
      errors: 2,
      completedMissions: 3,
      totalMissions: 3,
      timestamp: Date.now(),
    });
  }
  s.saveLessonResult(makeId(5), {
    score: 79,
    passed: false,
    errors: 4,
    completedMissions: 3,
    totalMissions: 3,
    timestamp: Date.now(),
  });
  const stats79 = s.getModuleStats(level, onderdeel);

  // Update Week 5 to 80% (passed: true):
  // avgScore = 80.0 >= 80 AND passed = 5 === 5 -> certificateReady MUST be true.
  s.saveLessonResult(makeId(5), {
    score: 80,
    passed: true,
    errors: 2,
    completedMissions: 3,
    totalMissions: 3,
    timestamp: Date.now(),
  });
  const stats80 = s.getModuleStats(level, onderdeel);

  const savedCurrent = s.getLessonResult(lessonId);
  const levelStats = s.getLevelStats(level);
  const allResultsCount = Object.keys(s.getAllResults() || {}).length;

  let prefixedKeys = [];
  if (isPersistent) {
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(storagePrefix)) {
          prefixedKeys.push(key);
        }
      }
    } catch (_) {
      prefixedKeys = [];
    }
  }

  return {
    nativeStorageThrows,
    isPersistent,
    gotObj,
    afterRemove,
    savedName,
    stats79,
    stats80,
    savedCurrent,
    levelStats,
    allResultsCount,
    prefixedKeys,
  };
}
"""

_EXCEL_FORMULA_CROSS_JS = """
(level) => {
  const ef = window.O365 && window.O365.ExcelFormula;
  if (!ef) return { missing: true };

  const grid = {
    A1: 10,
    A2: 20,
    A3: 30,
    B1: 'Product A',
    B2: 'Product B',
    B3: 'Product C',
    C1: 'K01',
    C2: 'K02',
    C3: 'K03',
  };
  const getCell = (ref) => {
    const key = String(ref || '').replace(/\\$/g, '').toUpperCase();
    return Object.prototype.hasOwnProperty.call(grid, key) ? grid[key] : 0;
  };

  const safeEval = (formula) => {
    try {
      const res = ef.evaluate(formula, getCell, new Set());
      return { ok: true, value: res.value, error: res.error || null, usedFunctions: res.usedFunctions || [] };
    } catch (err) {
      return { ok: false, threw: String(err && (err.code || err.message || err)) };
    }
  };

  const canon = {
    SOM: ef.canonicalizeFunctionName('SOM'),
    SUM: ef.canonicalizeFunctionName('SUM'),
    GEMIDDELDE: ef.canonicalizeFunctionName('GEMIDDELDE'),
    ALS: ef.canonicalizeFunctionName('ALS'),
    VERT_ZOEKEN: ef.canonicalizeFunctionName('VERT.ZOEKEN'),
    X_ZOEKEN: ef.canonicalizeFunctionName('X.ZOEKEN'),
  };

  const nlSum = safeEval('=SOM(A1:A3)');
  const enSum = safeEval('=SUM(A1:A3)');
  const nlDecimalIf = safeEval('=ALS(5,5>=5,5;"Voldoende";"Onvoldoende")');
  const enIf = safeEval('=IF(5.5>=5.5,"Voldoende","Onvoldoende")');
  const divZero = safeEval('=10/0');
  const unknownFn = safeEval('=ONBEKENDE_FUNC(1)');

  const shifted = typeof ef.shiftReferences === 'function'
    ? ef.shiftReferences('=$A$1+B2', 1, 0)
    : null;

  const extra = {};
  if (level >= 3) {
    extra.nlVlookup = safeEval('=VERT.ZOEKEN(20;A1:B3;2;0)');
  }
  if (level >= 4) {
    extra.nlXlookup = safeEval('=X.ZOEKEN("K02";C1:C3;B1:B3;"Niet gevonden")');
  }

  return {
    missing: false,
    canon,
    nlSum,
    enSum,
    nlDecimalIf,
    enIf,
    divZero,
    unknownFn,
    shifted,
    extra,
  };
}
"""

_FOCUS_SIMULATOR_CONTROL_JS = """
(engineSelector) => {
  const root = document.querySelector(engineSelector);
  if (!root) return { found: false, focused: false };
  const candidates = root.querySelectorAll(
    'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
  );
  for (const el of candidates) {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    el.focus();
    const active = document.activeElement;
    return {
      found: true,
      focused: active === el || root.contains(active),
      tag: active ? active.tagName.toLowerCase() : '',
    };
  }
  return { found: false, focused: false };
}
"""

_HUB_LANDMARKS_JS = """
() => {
  const rootStyle = window.getComputedStyle(document.documentElement);
  return {
    lang: (document.documentElement.getAttribute('lang') || '').toLowerCase(),
    protocol: window.location.protocol,
    rocRed: (rootStyle.getPropertyValue('--roc-red') || '').trim().toUpperCase(),
    hasHeader: Boolean(document.querySelector('header')),
    hasNav: Boolean(document.querySelector('nav')),
    hasMain: Boolean(document.querySelector('main')),
    hasH1: Boolean(document.querySelector('h1')),
    bodyText: document.body ? document.body.innerText : '',
    hasSafeStorage: Boolean(window.O365 && window.O365.SafeStorage),
  };
}
"""

_INTERACT_EMBED_SELECTS_JS = """
({ targetLevel, targetOnderdeel, targetWeek }) => {
  const selects = Array.from(document.querySelectorAll('select'));
  const changed = [];
  const fire = (el) => {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  for (const sel of selects) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const hasLevels = ['1', '2', '3', '4'].every((lvl) =>
      opts.some((o) => o.value === lvl || o.value === `niveau-${lvl}` || o.text.includes(`niveau ${lvl}`))
    );
    if (hasLevels) {
      const match = opts.find(
        (o) => o.value === String(targetLevel) || o.value === `niveau-${targetLevel}` || o.text.includes(`niveau ${targetLevel}`)
      );
      if (match) {
        sel.value = match.value;
        fire(sel);
        changed.push('level');
      }
    }
  }

  for (const sel of selects) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const matchOnderdeel = opts.find(
      (o) => o.value.toLowerCase() === targetOnderdeel.toLowerCase() || o.text.includes(targetOnderdeel.toLowerCase())
    );
    if (matchOnderdeel && !changed.includes('onderdeel')) {
      sel.value = matchOnderdeel.value;
      fire(sel);
      changed.push('onderdeel');
    }
  }

  for (const sel of selects) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const hasWeeks = ['1', '2', '3', '4', '5'].every((w) =>
      opts.some((o) => o.value === w || o.value === `w${w}` || o.text.includes(`week ${w}`))
    );
    if (hasWeeks && !changed.includes('week')) {
      const match = opts.find(
        (o) => o.value === String(targetWeek) || o.value === `w${targetWeek}` || o.text.includes(`week ${targetWeek}`)
      );
      if (match) {
        sel.value = match.value;
        fire(sel);
        changed.push('week');
      }
    }
  }

  const outEl = document.querySelector('[data-output="embed-code"]');
  const code = outEl
    ? ((typeof outEl.value === 'string' && outEl.value !== '') ? outEl.value : (outEl.textContent || ''))
    : '';
  return { selectCount: selects.length, changed, code };
}
"""

_FILTER_DOCENT_LEVEL_JS = """
(targetLevel) => {
  const lvlStr = String(targetLevel);
  const fire = (el) => {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  for (const sel of document.querySelectorAll('select')) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const hasLevels = ['1', '2', '3', '4'].every((l) =>
      opts.some((o) => o.value === l || o.value === `niveau-${l}` || o.text.includes(`niveau ${l}`))
    );
    if (hasLevels) {
      const match = opts.find(
        (o) => o.value === lvlStr || o.value === `niveau-${lvlStr}` || o.text.includes(`niveau ${lvlStr}`)
      );
      if (match) {
        sel.value = match.value;
        fire(sel);
        return { interacted: true, mechanism: 'select' };
      }
    }
  }

  const btn = document.querySelector(`[data-level="${lvlStr}"][role="tab"], button[data-level="${lvlStr}"]`);
  if (btn) {
    btn.click();
    return { interacted: true, mechanism: 'button' };
  }
  return { interacted: false, mechanism: 'none' };
}
"""


class TestTier3Pairwise(E2ETestCase):
    """Tier 3 pairwise combinatorial interaction tests across 5 dimensions."""

    # ------------------------------------------------------------------
    # Shared opaque-box pairwise execution helpers
    # ------------------------------------------------------------------

    def _open_lesson_case(
        self,
        case: PairwiseCase,
        *,
        init_script: str | None = None,
    ) -> tuple[PageProbe, Page | Frame]:
        """Open a lesson pairwise cell using strictly contracted delivery paths."""
        lesson_id = case.target
        blocked = case.storage == "blocked-SecurityError"
        assert case.viewport in VIEWPORTS, f"Unknown viewport: {case.viewport}"

        if case.delivery == "les.html":
            probe = self.open_page(
                "les.html",
                query=f"id={lesson_id}",
                viewport=case.viewport,
                block_local_storage=blocked,
                init_script=init_script,
            )
            return probe, probe.page

        if case.delivery == "locked-html":
            rel_path = LESSON_ID_TO_LOCKED_PATH[lesson_id]
            probe = self.open_page(
                rel_path,
                viewport=case.viewport,
                block_local_storage=blocked,
                init_script=init_script,
            )
            return probe, probe.page

        if case.delivery == "?embed=true":
            flag = case.query_variant or "embed=true"
            probe = self.open_page(
                "les.html",
                query=f"id={lesson_id}&{flag}",
                viewport=case.viewport,
                block_local_storage=blocked,
                init_script=init_script,
            )
            return probe, probe.page

        if case.delivery == "real-iframe":
            if case.iframe_wrap_locked:
                rel_path = LESSON_ID_TO_LOCKED_PATH[lesson_id]
                query = ""
            else:
                rel_path = "les.html"
                query = f"id={lesson_id}"
            probe, frame = self.open_in_iframe(
                rel_path,
                query=query,
                viewport=case.viewport,
                sandbox_storage=blocked,
                init_script=init_script,
            )
            # Mandatory: open_in_iframe verifies host HTTP 200, not child src.
            self.assert_no_runtime_errors(probe)
            return probe, frame

        if case.delivery == "file://":
            if case.file_use_les:
                rel_path = "les.html"
                query = f"id={lesson_id}"
            else:
                rel_path = LESSON_ID_TO_LOCKED_PATH[lesson_id]
                query = ""
            probe = self.open_file_url(
                rel_path,
                query=query,
                viewport=case.viewport,
                block_local_storage=blocked,
                init_script=init_script,
            )
            return probe, probe.page

        self.fail(f"Unsupported lesson delivery mode: {case.delivery!r}")

    def _wait_for_lesson_ready(
        self,
        target: Page | Frame,
        lesson_id: str,
        expected_engine: str,
    ) -> None:
        """Guard against dynamic <script> loading races on les.html?id=..."""
        target.locator(f'#app[data-lesson-id="{lesson_id}"]').wait_for(
            state="visible",
            timeout=10000,
        )
        if lesson_id == "n1-basis-w5":
            target.locator("[data-simulator-engine]").wait_for(
                state="visible",
                timeout=10000,
            )
        else:
            target.locator(f'[data-simulator-engine="{expected_engine}"]').wait_for(
                state="visible",
                timeout=10000,
            )

    def _assert_portal_chrome_hidden(
        self,
        target: Page | Frame,
        *,
        check_other_weeks: bool,
        context_label: str,
    ) -> None:
        """Verify portal chrome outside #app is hidden and no escape links are visible."""
        result = target.evaluate(_CHECK_CHROME_HIDDEN_JS, check_other_weeks)
        self.assertEqual(
            result["visiblePortalChrome"],
            [],
            f"{context_label}: top-level portal chrome outside #app must be hidden, "
            f"found visible: {result['visiblePortalChrome']}",
        )
        self.assertEqual(
            result["visibleEscapeLinks"],
            [],
            f"{context_label}: visible portal/exercise escape links found: "
            f"{result['visibleEscapeLinks']}",
        )

    def _assert_offline_static_hygiene(self, rel_path: str) -> None:
        """Assert offline zero-CDN, relative-path, classic-script, and DigComp hygiene."""
        html_text = self.read_site_file(rel_path)
        self.assert_no_external_cdns(html_text, source_label=rel_path)
        self.assert_relative_asset_paths(html_text, source_label=rel_path)
        self.assert_no_module_or_local_fetch(html_text, source_label=rel_path, is_html=True)
        self.assert_no_eu_emblem(html_text, source_label=rel_path)
        self.assert_no_placeholder_text(html_text, source_label=rel_path, is_html=True)
        self.assert_no_nvt_digcomp_codes(html_text, source_label=rel_path, is_html=True)

    def _assert_shell_and_delivery_contract(
        self,
        target: Page | Frame,
        case: PairwiseCase,
    ) -> dict[str, Any]:
        """Verify #app contract, LessonDefinition schema, and delivery-mode invariants."""
        lesson_id = case.target
        level, onderdeel, week = parse_lesson_id(lesson_id)
        self.assertEqual(level, case.level, f"{case.case_id}: case level mismatch")

        snap = target.evaluate(_SHELL_SNAPSHOT_JS, lesson_id)
        self.assertEqual(snap["lang"], "nl", f"{case.case_id}: html[lang] must be 'nl'")
        self.assertEqual(
            snap["rocRed"],
            ROC_COLORS["red"].upper(),
            f"{case.case_id}: --roc-red token did not resolve to {ROC_COLORS['red']}",
        )
        self.assertTrue(snap["appExists"], f"{case.case_id}: #app missing")
        self.assertEqual(snap["appLessonId"], lesson_id)
        self.assertEqual(snap["appLevel"], str(level))
        self.assertEqual(snap["appOnderdeel"], onderdeel)
        self.assertEqual(snap["appWeek"], str(week))
        self.assertTrue(snap["hasGameShell"], f"{case.case_id}: window.O365.GameShell missing")
        self.assertTrue(snap["hasSafeStorage"], f"{case.case_id}: window.O365.SafeStorage missing")
        self.assertTrue(snap["hasFeedbackRole"], f"{case.case_id}: [data-role='feedback'] missing")
        self.assertTrue(snap["hasFullscreenBtn"], f"{case.case_id}: [data-action='toggle-fullscreen'] missing")

        # LessonDefinition schema contract (PROJECT.md §3)
        self.assertTrue(snap["hasLessonDef"], f"{case.case_id}: LESSONS[{lesson_id!r}] missing")
        self.assertEqual(snap["lessonDuration"], LESSON_DURATION_MINUTES)
        self.assertIs(snap["lessonIsExam"], lesson_id in EXAM_LESSON_IDS)
        lesopbouw = snap["lesopbouw"]
        self.assertTrue(lesopbouw, f"{case.case_id}: lesopbouw must be non-empty")
        self.assertEqual(
            sum(int(p["minuten"]) for p in lesopbouw),
            LESSON_DURATION_MINUTES,
            f"{case.case_id}: lesopbouw must sum to 90 min, got {lesopbouw}",
        )
        self.assertGreaterEqual(len(snap["missions"]), 3, f"{case.case_id}: expected >= 3 missions")
        self.assert_no_nvt_digcomp_codes(snap["digCompRefs"], source_label=f"{case.case_id}:{lesson_id}")

        # Engine verification
        allowed_engines = LESSON_ID_TO_ENGINES[lesson_id]
        self.assertIn(
            snap["mountedEngine"],
            allowed_engines,
            f"{case.case_id}: mounted engine {snap['mountedEngine']!r} not in {allowed_engines}",
        )
        if case.engine is not None:
            self.assertIn(case.engine, allowed_engines)

        # Delivery-specific invariants
        is_locked_file = (
            case.delivery == "locked-html"
            or (case.delivery == "file://" and not case.file_use_les)
            or (case.delivery == "real-iframe" and case.iframe_wrap_locked)
        )
        if is_locked_file:
            self.assertEqual(snap["bodyLessonId"], lesson_id)
            self.assertEqual(snap["bodyLocked"], "true")
            self.assertEqual(snap["bodyRoot"], expected_data_root(lesson_id))

        if case.delivery == "file://":
            self.assertEqual(snap["protocol"], "file:")

        if case.delivery == "real-iframe":
            self.assertTrue(snap["inIframe"], f"{case.case_id}: window.self !== window.top must be true")
            self.assertTrue(snap["bodyIsEmbed"], f"{case.case_id}: body.is-embed required in iframe")
            self.assertTrue(snap["bodyIsLocked"], f"{case.case_id}: body.is-locked required in iframe")
            self.assertEqual(snap["appEmbed"], "true")
            self.assertEqual(snap["appLocked"], "true")
            self._assert_portal_chrome_hidden(
                target,
                check_other_weeks=is_locked_file,
                context_label=case.case_id,
            )
        elif case.delivery == "?embed=true":
            if case.query_variant == "lock=1":
                self.assertTrue(snap["bodyIsLocked"], f"{case.case_id}: body.is-locked required for &lock=1")
                self.assertEqual(snap["appLocked"], "true")
            else:
                self.assertTrue(snap["bodyIsEmbed"], f"{case.case_id}: body.is-embed required for ?embed")
                self.assertTrue(snap["bodyIsLocked"], f"{case.case_id}: body.is-locked required for ?embed")
                self.assertEqual(snap["appEmbed"], "true")
                self.assertEqual(snap["appLocked"], "true")
            self._assert_portal_chrome_hidden(
                target,
                check_other_weeks=False,
                context_label=case.case_id,
            )
        elif is_locked_file:
            self.assertTrue(snap["bodyIsLocked"], f"{case.case_id}: body.is-locked required on locked HTML")
            self.assertEqual(snap["appLocked"], "true")
            self._assert_portal_chrome_hidden(
                target,
                check_other_weeks=True,
                context_label=case.case_id,
            )
        else:
            # Unlocked les.html (HTTP or file://?id=...)
            self.assertFalse(snap["bodyIsEmbed"], f"{case.case_id}: unlocked les.html must not set body.is-embed")
            self.assertFalse(snap["bodyIsLocked"], f"{case.case_id}: unlocked les.html must not set body.is-locked")
            self.assertEqual(snap["appEmbed"], "false")
            self.assertEqual(snap["appLocked"], "false")

        return snap

    def _assert_storage_and_mastery_contract(
        self,
        target: Page | Frame,
        case: PairwiseCase,
    ) -> None:
        """Verify SafeStorage persistence/fallback and 79% vs 80% certificate gating."""
        lesson_id = case.target
        level, onderdeel, _ = parse_lesson_id(lesson_id)
        blocked = case.storage == "blocked-SecurityError"

        # Fresh 0% lesson must keep [data-panel="certificate"] locked/hidden.
        cert = target.locator('[data-panel="certificate"]')
        self.assertTrue(
            cert.count() == 0 or cert.is_hidden(),
            f"{case.case_id}: certificate panel must be locked on a fresh 0% lesson",
        )

        res = target.evaluate(
            _STORAGE_AND_MASTERY_JS,
            {
                "lessonId": lesson_id,
                "level": level,
                "onderdeel": onderdeel,
                "storagePrefix": STORAGE_PREFIX,
            },
        )
        self.assertNotIn("error", res, f"{case.case_id}: {res.get('error')}")

        if blocked:
            self.assertTrue(
                res["nativeStorageThrows"],
                f"{case.case_id}: expected native/injected SecurityError on localStorage",
            )
            self.assertFalse(
                res["isPersistent"],
                f"{case.case_id}: SafeStorage.isPersistent() must be False when storage is blocked",
            )
        elif case.delivery == "file://":
            self.assertIsInstance(res["isPersistent"], bool)
        else:
            self.assertTrue(
                res["isPersistent"],
                f"{case.case_id}: SafeStorage.isPersistent() must be True in persistent HTTP context",
            )

        # In-memory or persistent CRUD round-trip must ALWAYS succeed with zero errors.
        self.assertEqual(res["gotObj"], {"ok": True, "id": lesson_id})
        self.assertEqual(res["afterRemove"], "FALLBACK_SENTINEL")
        self.assertEqual(res["savedName"], "Amina Pairwise")
        self.assertIsNotNone(res["savedCurrent"])
        self.assertEqual(res["allResultsCount"], 5)

        # 79% vs 80% certificateReady boundary on SafeStorage.getModuleStats
        self.assertFalse(
            res["stats79"]["certificateReady"],
            f"{case.case_id}: 79% Week-5 result (avg 79.8, passed 4/5) must NOT unlock certificateReady",
        )
        self.assertEqual(res["stats79"]["passed"], 4)
        self.assertEqual(res["stats79"]["total"], 5)

        self.assertTrue(
            res["stats80"]["certificateReady"],
            f"{case.case_id}: 80% Week-5 result (avg 80.0, passed 5/5) MUST unlock certificateReady",
        )
        self.assertEqual(res["stats80"]["passed"], 5)
        self.assertEqual(res["stats80"]["total"], 5)
        self.assertGreaterEqual(res["stats80"]["avgScore"], PASS_THRESHOLD_PERCENT)

        expected_level_total = 5 if level == 1 else 40
        self.assertEqual(res["levelStats"]["total"], expected_level_total)
        self.assertGreaterEqual(res["levelStats"]["passed"], 5)

        # Prefix & reload persistence check (never call .reload() on a Frame!)
        if res["isPersistent"]:
            self.assertTrue(
                res["prefixedKeys"],
                f"{case.case_id}: expected localStorage keys with prefix {STORAGE_PREFIX!r}",
            )
            if case.delivery != "real-iframe":
                target.reload(wait_until="load")  # type: ignore[union-attr]
                self._wait_for_lesson_ready(target, lesson_id, case.engine or LESSON_ID_TO_ENGINES[lesson_id][0])
                after_reload = target.evaluate(
                    "(lid) => ({ name: window.O365.SafeStorage.getStudentName(), "
                    "res: window.O365.SafeStorage.getLessonResult(lid) })",
                    lesson_id,
                )
                self.assertEqual(after_reload["name"], "Amina Pairwise")
                self.assertIsNotNone(after_reload["res"])

        # Clean up storage state so subsequent UI assertions start cleanly
        target.evaluate("() => window.O365.SafeStorage.resetAll()")

    def _assert_responsive_interactive_shell(
        self,
        target: Page | Frame,
        case: PairwiseCase,
        snap: dict[str, Any],
    ) -> None:
        """Verify responsiveness, genuine interactivity, tabs, reset, lesplan & spiekbriefje."""
        active_engine = target.locator("[data-simulator-engine]").get_attribute("data-simulator-engine")
        self.assertIn(
            active_engine,
            LESSON_ID_TO_ENGINES[case.target],
            f"{case.case_id}: mounted engine {active_engine!r} not in {LESSON_ID_TO_ENGINES[case.target]}",
        )
        engine_selector = f'[data-simulator-engine="{active_engine}"]'

        # 1. Baseline responsive, non-passive simulator, touch targets, keyboard reachability
        self.assert_no_horizontal_overflow(target)
        self.assert_no_passive_quiz_only(target, engine_selector=engine_selector)
        stats = inspect_simulator_interactivity(target, engine_selector=engine_selector)
        self.assertGreaterEqual(
            stats["genuineWorkspaceControls"],
            1,
            f"{case.case_id}: expected >= 1 genuine workspace control inside {engine_selector}",
        )
        self.assert_touch_targets_min_size(
            target,
            _LESSON_TOUCH_SELECTOR,
            min_px=44,
            min_count=4,
        )
        focus_info = target.evaluate(_FOCUS_SIMULATOR_CONTROL_JS, engine_selector)
        self.assertTrue(
            focus_info["found"] and focus_info["focused"],
            f"{case.case_id}: keyboard focus failed inside {engine_selector}: {focus_info}",
        )

        # 2. Mission tab switch (Mission 2) & Reset interaction
        missions = snap["missions"]
        self.assertGreaterEqual(len(missions), 2)
        mission2 = missions[1]
        m2_tab = target.locator(f'[data-mission-tab="{mission2["id"]}"]')
        self.assertTrue(m2_tab.is_visible(), f"{case.case_id}: Mission 2 tab not visible")
        m2_tab.click()
        target.locator(f'[data-simulator-engine="{mission2["engine"]}"]').wait_for(
            state="visible",
            timeout=10000,
        )
        self.assert_no_horizontal_overflow(target)
        self.assert_no_passive_quiz_only(
            target,
            engine_selector=f'[data-simulator-engine="{mission2["engine"]}"]',
        )
        for chk_id in mission2["checklistIds"]:
            chk_el = target.locator(f'[data-check-id="{chk_id}"]')
            self.assertEqual(
                chk_el.get_attribute("data-done"),
                "false",
                f"{case.case_id}: fresh Mission 2 checklist item {chk_id!r} should be data-done='false'",
            )

        reset_btn = target.locator('[data-action="reset-mission"]')
        reset_btn.click()
        errors_text = (target.locator('[data-metric="errors"]').inner_text() or "").strip()
        self.assertIn("0", errors_text, f"{case.case_id}: error metric after reset expected 0, got {errors_text!r}")
        for chk_id in mission2["checklistIds"]:
            self.assertEqual(
                target.locator(f'[data-check-id="{chk_id}"]').get_attribute("data-done"),
                "false",
            )

        # 3. 90-minute Lesplan drawer toggle + zero overflow while open
        lesplan_btn = target.locator('[data-action="toggle-lesplan"]')
        lesplan_panel = target.locator('[data-panel="lesplan"]')
        lesplan_btn.click()
        lesplan_panel.wait_for(state="visible", timeout=5000)
        panel_text = lesplan_panel.inner_text()
        for phase in snap["lesopbouw"]:
            self.assertIn(
                str(phase["minuten"]),
                panel_text,
                f"{case.case_id}: lesplan drawer missing phase minutes {phase['minuten']}",
            )
        self.assert_no_horizontal_overflow(target)
        # Close lesplan drawer cleanly before Spiekbriefje
        with contextlib.suppress(Exception):
            lesplan_btn.click(timeout=1500)
        if lesplan_panel.is_visible():
            with contextlib.suppress(Exception):
                target.locator("body").press("Escape")

        # 4. Fullscreen button sanity check on non-iframe unlocked pages
        if case.delivery == "les.html":
            fs_btn = target.locator('[data-action="toggle-fullscreen"]')
            if fs_btn.is_visible():
                self.assert_touch_targets_min_size(
                    target,
                    '[data-action="toggle-fullscreen"]',
                    min_px=44,
                    min_count=1,
                )

        # 5. Spiekbriefje verification LAST so any modal backdrop never intercepts prior clicks
        spiek_titles = [t for t in snap["spiekbriefjeTitles"] if t.strip()]
        self.assertTrue(spiek_titles, f"{case.case_id}: spiekbriefje must contain at least one tip")
        target.locator('[data-action="toggle-spiekbriefje"]').click()
        visible_body = target.evaluate("() => document.body ? document.body.innerText : ''")
        self.assertIn(
            spiek_titles[0],
            visible_body,
            f"{case.case_id}: expected spiekbriefje title {spiek_titles[0]!r} visible after toggle",
        )
        self.assert_no_horizontal_overflow(target)
        with contextlib.suppress(Exception):
            target.locator("body").press("Escape")

    def _assert_dual_engine_n1_w5(
        self,
        target: Page | Frame,
        case: PairwiseCase,
        snap: dict[str, Any],
    ) -> None:
        """Verify n1-basis-w5 switches cleanly between excel and powerpoint missions."""
        missions = snap["missions"]
        excel_missions = [m for m in missions if m["engine"] == "excel"]
        ppt_missions = [m for m in missions if m["engine"] == "powerpoint"]
        self.assertTrue(excel_missions, f"{case.case_id}: n1-basis-w5 must include an excel mission")
        self.assertTrue(ppt_missions, f"{case.case_id}: n1-basis-w5 must include a powerpoint mission")

        for eng_name, mission in (("excel", excel_missions[0]), ("powerpoint", ppt_missions[0])):
            target.locator(f'[data-mission-tab="{mission["id"]}"]').click()
            eng_sel = f'[data-simulator-engine="{eng_name}"]'
            target.locator(eng_sel).wait_for(state="visible", timeout=10000)
            self.assert_no_passive_quiz_only(target, engine_selector=eng_sel)
            self.assert_no_horizontal_overflow(target)
            self.assert_touch_targets_min_size(target, f"{eng_sel} button", min_px=44, min_count=1)

    def _assert_excel_formula_cross_contract(
        self,
        target: Page | Frame,
        case: PairwiseCase,
    ) -> None:
        """Verify window.O365.ExcelFormula works inside this exact delivery/storage cell."""
        res = target.evaluate(_EXCEL_FORMULA_CROSS_JS, case.level)
        self.assertFalse(res.get("missing"), f"{case.case_id}: window.O365.ExcelFormula missing")

        self.assertEqual(res["canon"]["SOM"], EXCEL_NL_TO_CANONICAL["SOM"])
        self.assertEqual(res["canon"]["SUM"], "SUM")
        self.assertEqual(res["canon"]["GEMIDDELDE"], EXCEL_NL_TO_CANONICAL["GEMIDDELDE"])
        self.assertEqual(res["canon"]["ALS"], EXCEL_NL_TO_CANONICAL["ALS"])
        self.assertEqual(res["canon"]["VERT_ZOEKEN"], EXCEL_NL_TO_CANONICAL["VERT.ZOEKEN"])
        self.assertEqual(res["canon"]["X_ZOEKEN"], EXCEL_NL_TO_CANONICAL["X.ZOEKEN"])

        self.assertEqual(res["nlSum"].get("value"), 60)
        self.assertIsNone(res["nlSum"].get("error"))
        self.assertEqual(res["enSum"].get("value"), 60)
        self.assertIsNone(res["enSum"].get("error"))

        self.assertEqual(res["nlDecimalIf"].get("value"), "Voldoende")
        self.assertIsNone(res["nlDecimalIf"].get("error"))
        self.assertEqual(res["enIf"].get("value"), "Voldoende")
        self.assertIsNone(res["enIf"].get("error"))

        div_err = res["divZero"].get("error") or res["divZero"].get("threw", "")
        self.assertIn("#DEEL/0!", str(div_err))
        self.assertIn("#DEEL/0!", EXCEL_ERROR_CODES)

        unk_err = res["unknownFn"].get("error") or res["unknownFn"].get("threw", "")
        self.assertIn("#NAAM?", str(unk_err))
        self.assertIn("#NAAM?", EXCEL_ERROR_CODES)

        if case.level >= 3:
            shifted = str(res["shifted"] or "").upper()
            self.assertIn("$A$1", shifted, f"{case.case_id}: shiftReferences must preserve $A$1, got {shifted!r}")
            self.assertIn("B3", shifted, f"{case.case_id}: shiftReferences must shift B2->B3, got {shifted!r}")
            self.assertEqual(res["extra"]["nlVlookup"].get("value"), "Product B")

        if case.level >= 4:
            self.assertEqual(res["extra"]["nlXlookup"].get("value"), "Product B")

    def _run_lesson_pairwise_case(self, case_id: str) -> None:
        """Execute a complete atomic lesson pairwise cell (T3-01 .. T3-40)."""
        case = _CASES_BY_ID[case_id]
        assert case.engine in ALL_ENGINES

        if case.delivery == "file://":
            static_path = "les.html" if case.file_use_les else LESSON_ID_TO_LOCKED_PATH[case.target]
            self._assert_offline_static_hygiene(static_path)

        probe, target = self._open_lesson_case(case)
        with probe:
            self._wait_for_lesson_ready(target, case.target, case.engine)
            self.assert_no_runtime_errors(probe)

            snap = self._assert_shell_and_delivery_contract(target, case)
            self._assert_storage_and_mastery_contract(target, case)

            if case.target == "n1-basis-w5":
                self._assert_dual_engine_n1_w5(target, case, snap)
                self._assert_excel_formula_cross_contract(target, case)
            elif case.engine == "excel":
                self._assert_excel_formula_cross_contract(target, case)

            self._assert_responsive_interactive_shell(target, case, snap)

            if case.engine == "security-ai":
                rendered_text = target.evaluate("() => document.body ? document.body.innerText : ''")
                self.assert_no_nvt_digcomp_codes(
                    rendered_text,
                    source_label=f"{case.case_id}:rendered",
                    is_html=False,
                )

            self.assert_no_runtime_errors(probe)

    def _run_portal_hub_case(self, case_id: str) -> None:
        """Execute a portal hub pairwise cell (T3-41, T3-44, T3-45)."""
        case = _CASES_BY_ID[case_id]
        blocked = case.storage == "blocked-SecurityError"

        if case.delivery == "file://":
            self._assert_offline_static_hygiene("index.html")
            probe = self.open_file_url(
                "index.html",
                viewport=case.viewport,
                block_local_storage=blocked,
                init_script=PRINT_STUB_INIT_SCRIPT,
            )
        else:
            probe = self.open_page(
                "index.html",
                viewport=case.viewport,
                block_local_storage=blocked,
                init_script=PRINT_STUB_INIT_SCRIPT,
            )

        with probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            info = page.evaluate(_HUB_LANDMARKS_JS)
            self.assertEqual(info["lang"], "nl")
            self.assertEqual(info["rocRed"], ROC_COLORS["red"].upper())
            self.assertTrue(info["hasHeader"] and info["hasNav"] and info["hasMain"] and info["hasH1"])
            self.assertTrue(info["hasSafeStorage"])
            if case.delivery == "file://":
                self.assertEqual(info["protocol"], "file:")

            body_lower = info["bodyText"].lower()
            self.assertIn("microsoft 365", body_lower)
            self.assertIn("office 365", body_lower)

            # Switch to the cell's target MBO level tab (and walk 1->4 on offline parity)
            levels_to_visit = (1, 2, 3, 4, case.level) if case.delivery == "file://" else (case.level,)
            for lvl in levels_to_visit:
                tab = page.locator(f'[data-level="{lvl}"][role="tab"]')
                tab.click()
                self.assertEqual(tab.get_attribute("aria-selected"), "true")

            if case.level == 1:
                for week in range(1, 6):
                    link = page.locator(f'[data-lesson-link="n1-basis-w{week}"]')
                    self.assertTrue(link.is_visible(), f"{case.case_id}: n1-basis-w{week} link missing")
            else:
                for slug in CANONICAL_ONDERDELEN:
                    card = page.locator(f'[data-level="{case.level}"][data-onderdeel="{slug}"]')
                    self.assertGreaterEqual(
                        card.count(),
                        1,
                        f"{case.case_id}: missing module card for N{case.level} {slug}",
                    )
                    self.assertTrue(card.first.is_visible())

            self.assert_no_horizontal_overflow(page)
            self.assert_touch_targets_min_size(page, _PORTAL_TOUCH_SELECTOR, min_px=44, min_count=5)

            # Student name persistence + printable A4 Voortgangspaspoort
            is_persistent = page.evaluate("() => window.O365.SafeStorage.isPersistent()")
            if blocked:
                self.assertFalse(is_persistent)
            elif case.delivery != "file://":
                self.assertTrue(is_persistent)

            name_input = page.locator("#student-name-input")
            name_input.fill("Samira Westpoort")
            name_input.dispatch_event("change")
            self.assertEqual(
                page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
                "Samira Westpoort",
            )

            page.locator('[data-action="print-passport"]').click()
            self.assertGreaterEqual(
                page.evaluate("() => window.__o365PrintCalls || 0"),
                1,
                f"{case.case_id}: print-passport must invoke window.print()",
            )

            if is_persistent and case.delivery != "file://":
                page.reload(wait_until="load")
                self.assertEqual(
                    page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
                    "Samira Westpoort",
                )
                page.evaluate("() => window.O365.SafeStorage.resetAll()")

            self.assert_no_runtime_errors(probe)

    def _run_docent_hub_case(self, case_id: str) -> None:
        """Execute a docent.html pairwise cell (T3-42, T3-46)."""
        case = _CASES_BY_ID[case_id]
        blocked = case.storage == "blocked-SecurityError"
        self._assert_offline_static_hygiene("docent.html")

        if case.delivery == "file://":
            probe = self.open_file_url(
                "docent.html",
                viewport=case.viewport,
                block_local_storage=blocked,
            )
        else:
            probe = self.open_page(
                "docent.html",
                viewport=case.viewport,
                block_local_storage=blocked,
            )

        with probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            info = page.evaluate(_HUB_LANDMARKS_JS)
            self.assertEqual(info["lang"], "nl")
            self.assertEqual(info["rocRed"], ROC_COLORS["red"].upper())
            self.assertTrue(info["hasHeader"] and info["hasNav"] and info["hasMain"] and info["hasH1"])
            if case.delivery == "file://":
                self.assertEqual(info["protocol"], "file:")
            if info["hasSafeStorage"] and blocked:
                self.assertFalse(page.evaluate("() => window.O365.SafeStorage.isPersistent()"))

            self.assert_no_horizontal_overflow(page)
            self.assert_touch_targets_min_size(page, _HUB_FILTER_TOUCH_SELECTOR, min_px=44, min_count=1)

            # Exercise level filter semantically without hardcoded IDs
            filter_res = page.evaluate(_FILTER_DOCENT_LEVEL_JS, case.level)
            self.assertTrue(
                filter_res["interacted"],
                f"{case.case_id}: docent.html must expose a level filter control for level {case.level}",
            )
            self.assert_no_horizontal_overflow(page)

            rendered_text = page.evaluate("() => document.body ? document.body.innerText : ''")
            rendered_html = page.content()
            self.assert_no_nvt_digcomp_codes(rendered_text, source_label=f"{case.case_id}:docent", is_html=False)
            self.assert_no_placeholder_text(rendered_text, source_label=f"{case.case_id}:docent", is_html=False)
            self.assert_no_eu_emblem(rendered_html, source_label=f"{case.case_id}:docent")
            self.assert_no_runtime_errors(probe)

    def _run_embed_hub_case(self, case_id: str) -> None:
        """Execute the embed.html pairwise cell (T3-43)."""
        case = _CASES_BY_ID[case_id]
        blocked = case.storage == "blocked-SecurityError"

        with self.open_page(
            "embed.html",
            viewport=case.viewport,
            block_local_storage=blocked,
        ) as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            info = page.evaluate(_HUB_LANDMARKS_JS)
            self.assertEqual(info["lang"], "nl")
            self.assertEqual(info["rocRed"], ROC_COLORS["red"].upper())
            self.assertTrue(info["hasHeader"] and info["hasNav"] and info["hasMain"] and info["hasH1"])

            self.assert_no_horizontal_overflow(page)
            self.assert_touch_targets_min_size(page, _HUB_FILTER_TOUCH_SELECTOR, min_px=44, min_count=1)

            embed_res = page.evaluate(
                _INTERACT_EMBED_SELECTS_JS,
                {
                    "targetLevel": case.level,
                    "targetOnderdeel": "excel",
                    "targetWeek": 3,
                },
            )
            self.assertGreaterEqual(embed_res["selectCount"], 1, f"{case.case_id}: embed.html needs selectors")
            snippet = str(embed_res["code"] or "").strip()
            self.assertTrue(snippet, f"{case.case_id}: [data-output='embed-code'] must not be empty")

            parsed = parse_html(snippet)
            self.assertEqual(len(parsed.iframes), 1, f"{case.case_id}: embed snippet must contain 1 <iframe>")
            src = parsed.iframes[0].attrs.get("src", "")
            self.assertTrue(
                "embed=true" in src or "embed=1" in src,
                f"{case.case_id}: embed iframe src must include embed=true|1, got {src!r}",
            )
            self.assertTrue(
                re.search(r"lessen/niveau-3/excel/week-3\.html|les\.html", src),
                f"{case.case_id}: embed iframe src did not reflect N3 excel week 3: {src!r}",
            )
            self.assertIn("excel", CANONICAL_ONDERDEEL_LABELS)

            with contextlib.suppress(Exception):
                probe.context.grant_permissions(["clipboard-read", "clipboard-write"])
            page.locator('[data-action="copy-embed"]').click()
            self.assert_no_horizontal_overflow(page)
            self.assert_no_runtime_errors(probe)

    # ------------------------------------------------------------------
    # Group 1: word (T3-01 .. T3-05)
    # ------------------------------------------------------------------

    def test_t3_01_n1_desktop_les_persistent_word(self) -> None:
        """T3-01: N1 x desktop x les.html x persistent x word (n1-basis-w3)."""
        self._run_lesson_pairwise_case("T3-01")

    def test_t3_02_n2_canvas_locked_blocked_word(self) -> None:
        """T3-02: N2 x canvas x locked-html x blocked-SecurityError x word (n2-word-w2)."""
        self._run_lesson_pairwise_case("T3-02")

    def test_t3_03_n3_tablet_embed_blocked_word(self) -> None:
        """T3-03: N3 x tablet x ?embed=true x blocked-SecurityError x word (n3-word-w4)."""
        self._run_lesson_pairwise_case("T3-03")

    def test_t3_04_n4_mobile_iframe_persistent_word(self) -> None:
        """T3-04: N4 x mobile x real-iframe x persistent x word (n4-word-w5 exam)."""
        self._run_lesson_pairwise_case("T3-04")

    def test_t3_05_n2_desktop_file_blocked_word(self) -> None:
        """T3-05: N2 x desktop x file:// x blocked-SecurityError x word (n2-word-w1)."""
        self._run_lesson_pairwise_case("T3-05")

    # ------------------------------------------------------------------
    # Group 2: excel (T3-06 .. T3-10)
    # ------------------------------------------------------------------

    def test_t3_06_n2_canvas_les_blocked_excel(self) -> None:
        """T3-06: N2 x canvas x les.html x blocked-SecurityError x excel (n2-excel-w2)."""
        self._run_lesson_pairwise_case("T3-06")

    def test_t3_07_n3_tablet_locked_blocked_excel(self) -> None:
        """T3-07: N3 x tablet x locked-html x blocked-SecurityError x excel (n3-excel-w3)."""
        self._run_lesson_pairwise_case("T3-07")

    def test_t3_08_n4_mobile_embed1_persistent_excel(self) -> None:
        """T3-08: N4 x mobile x ?embed=1 x persistent x excel (n4-excel-w5 exam)."""
        self._run_lesson_pairwise_case("T3-08")

    def test_t3_09_n1_desktop_iframe_blocked_excel_ppt_exam(self) -> None:
        """T3-09: N1 x desktop x real-iframe x blocked-SecurityError x excel+ppt (n1-basis-w5)."""
        self._run_lesson_pairwise_case("T3-09")

    def test_t3_10_n3_canvas_file_persistent_excel(self) -> None:
        """T3-10: N3 x canvas x file:// x persistent x excel (n3-excel-w5 exam)."""
        self._run_lesson_pairwise_case("T3-10")

    # ------------------------------------------------------------------
    # Group 3: powerpoint (T3-11 .. T3-15)
    # ------------------------------------------------------------------

    def test_t3_11_n3_tablet_les_blocked_powerpoint(self) -> None:
        """T3-11: N3 x tablet x les.html x blocked-SecurityError x powerpoint (n3-powerpoint-w2)."""
        self._run_lesson_pairwise_case("T3-11")

    def test_t3_12_n4_mobile_locked_persistent_powerpoint(self) -> None:
        """T3-12: N4 x mobile x locked-html x persistent x powerpoint (n4-powerpoint-w5 exam)."""
        self._run_lesson_pairwise_case("T3-12")

    def test_t3_13_n1_desktop_embed_persistent_powerpoint_excel_exam(self) -> None:
        """T3-13: N1 x desktop x ?embed=true x persistent x powerpoint+excel (n1-basis-w5)."""
        self._run_lesson_pairwise_case("T3-13")

    def test_t3_14_n2_canvas_iframe_persistent_powerpoint(self) -> None:
        """T3-14: N2 x canvas x real-iframe x persistent x powerpoint (n2-powerpoint-w3)."""
        self._run_lesson_pairwise_case("T3-14")

    def test_t3_15_n4_canvas_file_les_blocked_powerpoint(self) -> None:
        """T3-15: N4 x canvas x file:// les.html x blocked-SecurityError x powerpoint (n4-powerpoint-w1)."""
        self._run_lesson_pairwise_case("T3-15")

    # ------------------------------------------------------------------
    # Group 4: outlook (T3-16 .. T3-20)
    # ------------------------------------------------------------------

    def test_t3_16_n4_mobile_les_persistent_outlook(self) -> None:
        """T3-16: N4 x mobile x les.html x persistent x outlook (n4-outlook-w4)."""
        self._run_lesson_pairwise_case("T3-16")

    def test_t3_17_n1_desktop_locked_blocked_outlook(self) -> None:
        """T3-17: N1 x desktop x locked-html x blocked-SecurityError x outlook (n1-basis-w2)."""
        self._run_lesson_pairwise_case("T3-17")

    def test_t3_18_n2_canvas_lock1_persistent_outlook(self) -> None:
        """T3-18: N2 x canvas x &lock=1 x persistent x outlook (n2-outlook-w5 exam)."""
        self._run_lesson_pairwise_case("T3-18")

    def test_t3_19_n3_tablet_iframe_persistent_outlook(self) -> None:
        """T3-19: N3 x tablet x real-iframe x persistent x outlook (n3-outlook-w2)."""
        self._run_lesson_pairwise_case("T3-19")

    def test_t3_20_n1_mobile_file_blocked_outlook(self) -> None:
        """T3-20: N1 x mobile x file:// x blocked-SecurityError x outlook (n1-basis-w2)."""
        self._run_lesson_pairwise_case("T3-20")

    # ------------------------------------------------------------------
    # Group 5: onedrive (T3-21 .. T3-25)
    # ------------------------------------------------------------------

    def test_t3_21_n1_desktop_les_persistent_onedrive(self) -> None:
        """T3-21: N1 x desktop x les.html x persistent x onedrive (n1-basis-w1)."""
        self._run_lesson_pairwise_case("T3-21")

    def test_t3_22_n2_mobile_locked_blocked_onedrive(self) -> None:
        """T3-22: N2 x mobile x locked-html x blocked-SecurityError x onedrive (n2-onedrive-sharepoint-w4)."""
        self._run_lesson_pairwise_case("T3-22")

    def test_t3_23_n3_canvas_embed_blocked_onedrive(self) -> None:
        """T3-23: N3 x canvas x ?embed=true x blocked-SecurityError x onedrive (n3-onedrive-sharepoint-w5)."""
        self._run_lesson_pairwise_case("T3-23")

    def test_t3_24_n4_tablet_iframe_blocked_onedrive(self) -> None:
        """T3-24: N4 x tablet x real-iframe x blocked-SecurityError x onedrive (n4-onedrive-sharepoint-w3)."""
        self._run_lesson_pairwise_case("T3-24")

    def test_t3_25_n1_tablet_file_persistent_onedrive(self) -> None:
        """T3-25: N1 x tablet x file:// x persistent x onedrive (n1-basis-w1)."""
        self._run_lesson_pairwise_case("T3-25")

    # ------------------------------------------------------------------
    # Group 6: teams (T3-26 .. T3-30)
    # ------------------------------------------------------------------

    def test_t3_26_n2_canvas_les_persistent_teams(self) -> None:
        """T3-26: N2 x canvas x les.html x persistent x teams (n2-teams-w1)."""
        self._run_lesson_pairwise_case("T3-26")

    def test_t3_27_n3_desktop_locked_persistent_teams(self) -> None:
        """T3-27: N3 x desktop x locked-html x persistent x teams (n3-teams-w4)."""
        self._run_lesson_pairwise_case("T3-27")

    def test_t3_28_n4_mobile_embed1_blocked_teams(self) -> None:
        """T3-28: N4 x mobile x ?embed=1 x blocked-SecurityError x teams (n4-teams-w5 exam)."""
        self._run_lesson_pairwise_case("T3-28")

    def test_t3_29_n1_canvas_iframe_blocked_teams(self) -> None:
        """T3-29: N1 x canvas x real-iframe x blocked-SecurityError x teams (n1-basis-w4)."""
        self._run_lesson_pairwise_case("T3-29")

    def test_t3_30_n2_tablet_file_persistent_teams(self) -> None:
        """T3-30: N2 x tablet x file:// x persistent x teams (n2-teams-w5 exam)."""
        self._run_lesson_pairwise_case("T3-30")

    # ------------------------------------------------------------------
    # Group 7: productivity (T3-31 .. T3-35)
    # ------------------------------------------------------------------

    def test_t3_31_n3_tablet_les_blocked_productivity(self) -> None:
        """T3-31: N3 x tablet x les.html x blocked-SecurityError x productivity (n3-onenote-forms-planner-w3)."""
        self._run_lesson_pairwise_case("T3-31")

    def test_t3_32_n4_canvas_locked_persistent_productivity(self) -> None:
        """T3-32: N4 x canvas x locked-html x persistent x productivity (n4-onenote-forms-planner-w5)."""
        self._run_lesson_pairwise_case("T3-32")

    def test_t3_33_n2_desktop_lock1_blocked_productivity(self) -> None:
        """T3-33: N2 x desktop x &lock=1 x blocked-SecurityError x productivity (n2-onenote-forms-planner-w2)."""
        self._run_lesson_pairwise_case("T3-33")

    def test_t3_34_n3_mobile_iframe_persistent_productivity(self) -> None:
        """T3-34: N3 x mobile x real-iframe x persistent x productivity (n3-onenote-forms-planner-w4)."""
        self._run_lesson_pairwise_case("T3-34")

    def test_t3_35_n4_desktop_file_les_blocked_productivity(self) -> None:
        """T3-35: N4 x desktop x file:// les.html x blocked-SecurityError x productivity (n4-onenote-forms-planner-w2)."""
        self._run_lesson_pairwise_case("T3-35")

    # ------------------------------------------------------------------
    # Group 8: security-ai (T3-36 .. T3-40)
    # ------------------------------------------------------------------

    def test_t3_36_n4_mobile_les_blocked_security_ai(self) -> None:
        """T3-36: N4 x mobile x les.html x blocked-SecurityError x security-ai (n4-veilig-ai-w3)."""
        self._run_lesson_pairwise_case("T3-36")

    def test_t3_37_n2_tablet_locked_persistent_security_ai(self) -> None:
        """T3-37: N2 x tablet x locked-html x persistent x security-ai (n2-veilig-ai-w5 exam)."""
        self._run_lesson_pairwise_case("T3-37")

    def test_t3_38_n3_canvas_embed_persistent_security_ai(self) -> None:
        """T3-38: N3 x canvas x ?embed=true x persistent x security-ai (n3-veilig-ai-w2)."""
        self._run_lesson_pairwise_case("T3-38")

    def test_t3_39_n4_desktop_iframe_blocked_security_ai(self) -> None:
        """T3-39: N4 x desktop x real-iframe x blocked-SecurityError x security-ai (n4-veilig-ai-w5)."""
        self._run_lesson_pairwise_case("T3-39")

    def test_t3_40_n3_mobile_file_persistent_security_ai(self) -> None:
        """T3-40: N3 x mobile x file:// x persistent x security-ai (n3-veilig-ai-w1)."""
        self._run_lesson_pairwise_case("T3-40")

    # ------------------------------------------------------------------
    # Group 9: Hub HTTP & Offline file:// Hub Parity (T3-41 .. T3-46)
    # ------------------------------------------------------------------

    def test_t3_41_hub_n1_desktop_persistent_portal_passport(self) -> None:
        """T3-41: N1 x desktop x hub x persistent (index.html + Voortgangspaspoort)."""
        self._run_portal_hub_case("T3-41")

    def test_t3_42_hub_n2_canvas_blocked_docent_compliance(self) -> None:
        """T3-42: N2 x canvas x hub x blocked-SecurityError (docent.html compliance)."""
        self._run_docent_hub_case("T3-42")

    def test_t3_43_hub_n3_tablet_persistent_embed_generator(self) -> None:
        """T3-43: N3 x tablet x hub x persistent (embed.html generator)."""
        self._run_embed_hub_case("T3-43")

    def test_t3_44_hub_n4_mobile_blocked_portal_passport(self) -> None:
        """T3-44: N4 x mobile x hub x blocked-SecurityError (index.html mobile)."""
        self._run_portal_hub_case("T3-44")

    def test_t3_45_hub_n1_tablet_file_persistent_portal_offline(self) -> None:
        """T3-45: N1 x tablet x file:// x persistent (index.html offline parity)."""
        self._run_portal_hub_case("T3-45")

    def test_t3_46_hub_n4_mobile_file_blocked_docent_offline(self) -> None:
        """T3-46: N4 x mobile x file:// x blocked-SecurityError (docent.html offline)."""
        self._run_docent_hub_case("T3-46")
