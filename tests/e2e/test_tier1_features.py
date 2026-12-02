"""Tier 1 Category-Partition E2E Tests (Nominal Functional Contracts, F01-F16).

Verifies all 16 user-facing features across all 4 MBO levels (Niveau 1-4),
all 8 practical Microsoft 365 (Office 365) simulator engines, the 90-minute
lesson plan and game shell, Canvas LMS embedding/locking, SafeStorage mastery
persistence, >=80% printable PDF certificates, A4 Voortgangspaspoort, offline
``file://`` execution, Teacher Guide, and ROCvA branding/accessibility.

Strictly opaque-box: relies ONLY on contracted URLs, ``LessonDefinition`` fields,
``window.O365`` public symbols, and ``PROJECT.md`` Section 7 DOM/ARIA hooks.
Playwright types are imported exclusively under ``TYPE_CHECKING`` so ``--list``
never imports Playwright or launches Chromium.
"""

from __future__ import annotations

import re
import sys
from collections.abc import Iterable
from pathlib import Path
from typing import TYPE_CHECKING, Any

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e.harness import (
    ACTIVE_DIGCOMP_CODES,
    ALL_ENGINES,
    ALL_LESSON_IDS,
    CANONICAL_ONDERDELEN,
    ENGINE_SCRIPTS,
    EXCEL_NL_TO_CANONICAL,
    HUB_PAGES,
    LESSON_DURATION_MINUTES,
    LESSON_ID_TO_LOCKED_PATH,
    MBO_LEVELS,
    N1_LESSON_ENGINES,
    ONDERDEEL_TO_ENGINE,
    PASS_THRESHOLD_PERCENT,
    PRINT_STUB_INIT_SCRIPT,
    ROC_COLORS,
    ROC_PRIMARY_COLORS,
    STORAGE_PREFIX,
    WEEKS,
    E2ETestCase,
    PageProbe,
    find_external_cdns_in_css,
    find_non_relative_asset_paths_in_css,
    hex_to_rgb,
    inspect_simulator_interactivity,
    parse_html,
    parse_lesson_id,
)

if TYPE_CHECKING:
    from playwright.sync_api import Dialog, Frame, Page


# ---------------------------------------------------------------------------
# Shared Opaque-Box Init Scripts & Constants
# ---------------------------------------------------------------------------

_EXPECTED_MODULE_KEYS: frozenset[tuple[int, str]] = frozenset(
    {(1, "basis")}
    | {(level, slug) for level in (2, 3, 4) for slug in CANONICAL_ONDERDELEN}
)

_ACTIVE_DIGCOMP_RE = re.compile(
    r"(?<![0-9A-Za-z.])("
    + "|".join(re.escape(code) for code in sorted(ACTIVE_DIGCOMP_CODES))
    + r")(?![0-9A-Za-z]|\.\d)"
)

_NIVEAU_C_RE = re.compile(
    r"(?:\bniveau\s*c\b|\(\s*c\s*\)|\b\d+\.\d+\s+c\b|\bb\s*(?:->|→|-|–|/)\s*c\b)",
    re.IGNORECASE,
)

_SAMPLE_INPUT_BY_ENGINE: dict[str, str] = {
    "word": "Stageverslag MBO College Westpoort",
    "excel": "=SOM(A1:A3)",
    "powerpoint": "Presentatie MBO Westpoort",
    "outlook": "collega@rocva.nl",
    "onedrive": "Stageverslag_2026",
    "teams": "Goedemorgen team, het document staat klaar.",
    "productivity": "Actiepunt projectoverleg",
    "security-ai": "Vat de werkafspraken samen zonder persoonsgegevens.",
}

_FULLSCREEN_SPY_INIT_SCRIPT = r"""
(() => {
  window.__o365FsReqCount = 0;
  const spy = function () {
    window.__o365FsReqCount += 1;
    return Promise.resolve();
  };
  try {
    Element.prototype.requestFullscreen = spy;
  } catch (_e) {}
  try {
    Element.prototype.webkitRequestFullscreen = spy;
  } catch (_e) {}
})();
"""

_CLIPBOARD_SPY_INIT_SCRIPT = r"""
(() => {
  window.__o365CopiedText = null;
  window.__o365CopyCalls = 0;
  const record = (text) => {
    window.__o365CopyCalls += 1;
    if (typeof text === 'string' && text.length > 0) {
      window.__o365CopiedText = text;
    }
  };
  const fakeClipboard = {
    writeText(text) {
      record(String(text || ''));
      return Promise.resolve();
    },
  };
  try {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      get() { return fakeClipboard; },
    });
  } catch (_e) {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText = fakeClipboard.writeText;
      }
    } catch (_e2) {}
  }
  const origExec = Document.prototype.execCommand;
  Document.prototype.execCommand = function (cmd) {
    if (String(cmd || '').toLowerCase() === 'copy') {
      let grabbed = '';
      const active = document.activeElement;
      if (active && typeof active.value === 'string') {
        const start = typeof active.selectionStart === 'number' ? active.selectionStart : 0;
        const end = typeof active.selectionEnd === 'number' ? active.selectionEnd : active.value.length;
        grabbed = end > start ? active.value.slice(start, end) : active.value;
      }
      if (!grabbed && window.getSelection) {
        grabbed = String(window.getSelection() || '');
      }
      record(grabbed);
      return true;
    }
    return origExec ? origExec.apply(this, arguments) : false;
  };
  document.addEventListener('copy', (ev) => {
    if (ev && ev.clipboardData) {
      const origSet = ev.clipboardData.setData.bind(ev.clipboardData);
      ev.clipboardData.setData = function (type, data) {
        record(String(data || ''));
        return origSet(type, data);
      };
    }
  }, true);
})();
"""

_MOUNT_SPY_INIT_SCRIPT = r"""
(() => {
  window.O365 = window.O365 || {};
  window.__o365LastMount = null;
  window.__o365MountsByMission = Object.create(null);
  let _registerFn = null;
  Object.defineProperty(window.O365, 'registerEngine', {
    configurable: true,
    enumerable: true,
    get() { return _registerFn; },
    set(fn) {
      if (typeof fn !== 'function') {
        _registerFn = fn;
        return;
      }
      _registerFn = function (name, impl) {
        if (impl && typeof impl.mount === 'function' && !impl.__e2eSpied) {
          const origMount = impl.mount;
          impl.__e2eSpied = true;
          impl.mount = function (containerEl, mission, api) {
            const rec = { name, mission, api, completed: false };
            let wrappedApi = api;
            if (api && typeof api.completeMission === 'function') {
              const origComplete = api.completeMission;
              wrappedApi = Object.assign(Object.create(Object.getPrototypeOf(api) || Object.prototype), api, {
                completeMission(...args) {
                  rec.completed = true;
                  return origComplete.apply(api, args);
                },
              });
            }
            window.__o365LastMount = rec;
            if (mission && mission.id) {
              window.__o365MountsByMission[mission.id] = rec;
            }
            return origMount.call(this, containerEl, mission, wrappedApi);
          };
        }
        return fn.call(this, name, impl);
      };
    },
  });
})();
"""

_NORMALIZE_CURRICULUM_JS = r"""
(canonicalIds) => {
  if (!window.O365 || !window.O365.CURRICULUM || typeof window.O365.CURRICULUM !== 'object') {
    return { missing: true };
  }
  const canonicalSet = new Set(canonicalIds);
  const lessonIdRe = /^n(\d+)-([a-z0-9-]+)-w(\d+)$/i;
  const moduleIdRe = /^n([1-4])-([a-z-]+)$/i;
  const visited = new WeakSet();

  const canonicalLessons = Object.create(null);
  const extraInvalidIds = new Set();
  const explicitLevels = new Set();
  const explicitModules = new Set();

  const normalizeN1Slug = (lvl, slug) => {
    const s = String(slug || '').trim().toLowerCase();
    if (lvl === 1 && (s === 'basiscursus' || s === 'basis')) return 'basis';
    return s;
  };

  const recordLesson = (rawId, meta) => {
    const id = String(rawId || '').trim();
    if (!lessonIdRe.test(id)) return;
    if (!canonicalSet.has(id)) {
      extraInvalidIds.add(id);
      return;
    }
    const existing = canonicalLessons[id] || { id };
    if (meta && typeof meta === 'object') {
      if (meta.level !== undefined && existing.level === undefined) existing.level = Number(meta.level);
      if (meta.week !== undefined && existing.week === undefined) existing.week = Number(meta.week);
      if (meta.durationMinutes !== undefined && existing.durationMinutes === undefined) {
        existing.durationMinutes = Number(meta.durationMinutes);
      }
      if (meta.onderdeel !== undefined && existing.onderdeel === undefined) {
        existing.onderdeel = String(meta.onderdeel);
      }
    }
    canonicalLessons[id] = existing;
  };

  const recordModule = (lvl, rawSlug) => {
    if (!Number.isInteger(lvl) || lvl < 1) return;
    const slug = normalizeN1Slug(lvl, rawSlug);
    if (!slug) return;
    explicitModules.add(`${lvl}:${slug}`);
  };

  const tryExtractLevelNumber = (obj, fallbackKey) => {
    if (obj && typeof obj === 'object') {
      for (const k of ['level', 'niveau', 'nummer', 'number', 'id']) {
        const v = obj[k];
        if (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 9) return v;
        if (typeof v === 'string' && /^[1-9]$/.test(v.trim())) return Number(v.trim());
        if (typeof v === 'string' && /^n([1-9])$/i.test(v.trim())) return Number(v.trim().slice(1));
      }
    }
    if (typeof fallbackKey === 'string') {
      if (/^[1-9]$/.test(fallbackKey.trim())) return Number(fallbackKey.trim());
      if (/^n([1-9])$/i.test(fallbackKey.trim())) return Number(fallbackKey.trim().slice(1));
    }
    return null;
  };

  const tryExtractModuleSlug = (obj, ctxLevel, fallbackKey) => {
    if (!obj || typeof obj !== 'object') return null;
    for (const k of ['onderdeel', 'slug', 'code']) {
      if (typeof obj[k] === 'string' && obj[k].trim()) {
        const lvl = tryExtractLevelNumber(obj, null) ?? ctxLevel;
        return { level: lvl, slug: obj[k].trim() };
      }
    }
    if (typeof obj.id === 'string' && !lessonIdRe.test(obj.id.trim())) {
      const m = moduleIdRe.exec(obj.id.trim());
      if (m) {
        return { level: Number(m[1]), slug: m[2] };
      }
      const lvl = tryExtractLevelNumber(obj, null) ?? ctxLevel;
      if (lvl && /^[a-z][a-z0-9-]+$/i.test(obj.id.trim())) {
        return { level: lvl, slug: obj.id.trim() };
      }
    }
    if (typeof fallbackKey === 'string' && !lessonIdRe.test(fallbackKey.trim())) {
      const m = moduleIdRe.exec(fallbackKey.trim());
      if (m) return { level: Number(m[1]), slug: m[2] };
      if (ctxLevel && /^[a-z][a-z0-9-]+$/i.test(fallbackKey.trim())) {
        return { level: ctxLevel, slug: fallbackKey.trim() };
      }
    }
    return null;
  };

  const walk = (node, depth, ctxLevel, inLevelColl, inModuleColl, keyHint) => {
    if (depth > 8 || node === null || node === undefined) return;
    if (typeof node === 'string') {
      if (lessonIdRe.test(node.trim())) recordLesson(node.trim(), null);
      return;
    }
    if (typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (const item of node) {
        walk(item, depth + 1, ctxLevel, inLevelColl, inModuleColl, null);
      }
      return;
    }

    // Lesson object check
    const rawLessonId = typeof node.id === 'string' ? node.id : (typeof node.lessonId === 'string' ? node.lessonId : null);
    if (rawLessonId && lessonIdRe.test(rawLessonId.trim())) {
      recordLesson(rawLessonId.trim(), node);
      return;
    }

    let nextLevel = ctxLevel;
    if (inLevelColl) {
      const lvl = tryExtractLevelNumber(node, keyHint);
      if (lvl !== null) {
        explicitLevels.add(lvl);
        nextLevel = lvl;
      }
    } else if (depth === 0) {
      // Check if root itself is a map keyed by 1..4 / n1..n4
      const keys = Object.keys(node);
      const numericKeys = keys.filter((k) => /^(?:n?[1-9])$/i.test(k));
      if (numericKeys.length >= 2 && numericKeys.length === keys.length) {
        for (const k of numericKeys) {
          const lvl = tryExtractLevelNumber(node[k], k);
          if (lvl !== null) explicitLevels.add(lvl);
          walk(node[k], depth + 1, lvl, false, false, k);
        }
        return;
      }
    }

    if (inModuleColl) {
      const mod = tryExtractModuleSlug(node, nextLevel, keyHint);
      if (mod && mod.level !== null) {
        recordModule(mod.level, mod.slug);
        nextLevel = mod.level;
      }
    }

    const keys = Object.keys(node);
    for (const key of keys) {
      const val = node[key];
      const lower = key.toLowerCase();
      if (lessonIdRe.test(key.trim())) {
        recordLesson(key.trim(), val && typeof val === 'object' ? val : null);
        continue;
      }
      if (lower === 'levels' || lower === 'niveaus') {
        if (Array.isArray(val)) {
          for (const item of val) walk(item, depth + 1, nextLevel, true, false, null);
        } else if (val && typeof val === 'object') {
          for (const subKey of Object.keys(val)) {
            const lvl = tryExtractLevelNumber(val[subKey], subKey);
            if (lvl !== null) explicitLevels.add(lvl);
            walk(val[subKey], depth + 1, lvl ?? nextLevel, true, false, subKey);
          }
        }
        continue;
      }
      if (lower === 'modules' || lower === 'onderdelen') {
        if (Array.isArray(val)) {
          for (const item of val) walk(item, depth + 1, nextLevel, false, true, null);
        } else if (val && typeof val === 'object') {
          for (const subKey of Object.keys(val)) {
            walk(val[subKey], depth + 1, nextLevel, false, true, subKey);
          }
        }
        continue;
      }
      if (val && typeof val === 'object') {
        walk(val, depth + 1, nextLevel, false, false, key);
      } else if (typeof val === 'string' && lessonIdRe.test(val.trim())) {
        recordLesson(val.trim(), null);
      }
    }
  };

  const root = window.O365.CURRICULUM;
  if (Array.isArray(root)) {
    for (const item of root) {
      walk(item, 1, null, true, false, null);
    }
  } else {
    walk(root, 0, null, false, false, null);
  }

  return {
    missing: false,
    canonicalLessons,
    extraInvalidIds: Array.from(extraInvalidIds).sort(),
    explicitLevels: Array.from(explicitLevels).sort((a, b) => a - b),
    explicitModules: Array.from(explicitModules).sort(),
  };
}
"""

_SIMULATOR_SNAPSHOT_JS = r"""
(selector) => {
  const root = document.querySelector(selector);
  if (!root) return null;
  const inputValues = [];
  for (const el of root.querySelectorAll('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) {
    const tag = el.tagName.toLowerCase();
    if (tag === 'input' && (el.type === 'checkbox' || el.type === 'radio')) {
      inputValues.push([tag, el.type, Boolean(el.checked)]);
    } else if ('value' in el && tag !== 'div' && tag !== 'p' && tag !== 'span') {
      inputValues.push([tag, String(el.value || '')]);
    } else {
      inputValues.push([tag, (el.textContent || '').trim()]);
    }
  }
  const ariaStates = [];
  for (const el of root.querySelectorAll('button, [role="button"], [role="tab"], [role="gridcell"], [role="switch"], [aria-pressed], [aria-selected], [aria-expanded], [aria-checked]')) {
    ariaStates.push([
      el.tagName.toLowerCase(),
      el.getAttribute('aria-pressed') || '',
      el.getAttribute('aria-selected') || '',
      el.getAttribute('aria-expanded') || '',
      el.getAttribute('aria-checked') || '',
      typeof el.className === 'string' ? el.className : '',
    ]);
  }
  const checks = {};
  for (const el of document.querySelectorAll('[data-check-id]')) {
    checks[el.getAttribute('data-check-id') || ''] = el.getAttribute('data-done') || '';
  }
  const feedbackEl = document.querySelector('[data-role="feedback"]');
  const errEl = document.querySelector('[data-metric="errors"]');
  const scoreEl = document.querySelector('[data-metric="score"]');
  return {
    simHtml: root.innerHTML,
    inputValues,
    ariaStates,
    feedback: feedbackEl ? (feedbackEl.textContent || '').trim() : '',
    errors: errEl ? (errEl.textContent || '').trim() : '',
    score: scoreEl ? (scoreEl.textContent || '').trim() : '',
    checks,
  };
}
"""

_FIND_WORKSPACE_CLICKABLES_JS = r"""
(selector) => {
  const root = document.querySelector(selector);
  if (!root) return [];
  const submitRe = /^(?:(?:controleer|controleren)(?:\s+(?:(?:je|jouw|mijn|het|de)\s+)?(?:antwoord(?:en)?|keuze|stap))?|(?:(?:je|jouw|mijn|het|de)\s+)?antwoord(?:en)?\s+(?:controleren|indienen|bevestigen|verzenden)|(?:volgende|vorige)(?:\s+(?:vraag|stap|opdracht))?|(?:ga\s+)?verder|(?:opdracht\s+)?(?:afronden|inleveren|indienen)|verzend(?:en)?|bevestig(?:en)?|opnieuw(?:\s+proberen)?|(?:toon\s+)?hint(?:\s+tonen)?|check(?:\s+(?:your\s+)?answer)?|submit|finish|done|klaar)$/;
  const norm = (s) => (s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s/&]+/gu, ' ').replace(/\s+/g, ' ').trim();
  const isPassive = (txt) => {
    if (!txt) return false;
    if (submitRe.test(txt)) return true;
    const parts = txt.split(/(?:\s*[/&]\s*|\s+en\s+)/).map((p) => p.trim()).filter(Boolean);
    return parts.length >= 2 && parts.every((p) => submitRe.test(p));
  };
  const isUsable = (el) => {
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    if (typeof el.checkVisibility === 'function') {
      return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
    }
    const st = window.getComputedStyle(el);
    return st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity || '1') > 0;
  };
  const matches = Array.from(
    root.querySelectorAll('button, [role="button"], [role="tab"], [role="gridcell"], [role="menuitem"], [tabindex="0"]')
  );
  const indices = [];
  for (let i = 0; i < matches.length; i += 1) {
    const el = matches[i];
    if (el.tagName.toLowerCase() === 'summary') continue;
    if (!isUsable(el)) continue;
    const lbl = norm(el.textContent) || norm(el.getAttribute('aria-label'));
    if (isPassive(lbl)) continue;
    indices.push(i);
  }
  return indices;
}
"""


# ---------------------------------------------------------------------------
# Shared Opaque-Box Helper Functions
# ---------------------------------------------------------------------------


def _wait_for_lesson_mounted(
    testcase: E2ETestCase,
    target: Page | Frame,
    probe: PageProbe,
    lesson_id: str,
    *,
    expected_engine: str | None = None,
    timeout_ms: int = 8000,
) -> dict[str, Any]:
    """Wait deterministically for dynamic script loading and simulator mount."""
    if probe.has_errors():
        testcase.assert_no_runtime_errors(probe)

    target.wait_for_selector(
        f'#app[data-lesson-id="{lesson_id}"]',
        state="attached",
        timeout=timeout_ms,
    )
    target.wait_for_function(
        "(lid) => Boolean(window.O365 && window.O365.LESSONS && window.O365.LESSONS[lid])",
        arg=lesson_id,
        timeout=timeout_ms,
    )
    engine_selector = (
        f'[data-simulator-engine="{expected_engine}"]'
        if expected_engine
        else "[data-simulator-engine]"
    )
    target.wait_for_selector(engine_selector, state="visible", timeout=timeout_ms)
    testcase.assert_no_runtime_errors(probe)
    lesson = target.evaluate("(lid) => window.O365.LESSONS[lid]", lesson_id)
    testcase.assertIsInstance(
        lesson, dict, f"window.O365.LESSONS[{lesson_id!r}] must be an object"
    )
    return lesson


def _extract_normalized_curriculum(
    testcase: E2ETestCase, target: Page | Frame
) -> dict[str, Any]:
    """Normalize ``window.O365.CURRICULUM`` regardless of valid internal nesting shape."""
    raw = target.evaluate(_NORMALIZE_CURRICULUM_JS, list(ALL_LESSON_IDS))
    testcase.assertFalse(
        raw.get("missing", True),
        "window.O365.CURRICULUM must be defined as a non-null object on index.html",
    )
    canonical_lessons: dict[str, dict[str, Any]] = raw["canonicalLessons"]
    extra_invalid_ids: list[str] = raw["extraInvalidIds"]
    explicit_levels: set[int] = set(raw["explicitLevels"])
    explicit_modules: set[tuple[int, str]] = set()
    for token in raw["explicitModules"]:
        lvl_str, _, slug = token.partition(":")
        explicit_modules.add((int(lvl_str), slug))

    inferred_levels: set[int] = set()
    inferred_modules: set[tuple[int, str]] = set()
    for lid, meta in canonical_lessons.items():
        lvl, slug, week = parse_lesson_id(lid)
        inferred_levels.add(lvl)
        inferred_modules.add((lvl, slug))
        if "level" in meta:
            testcase.assertEqual(
                meta["level"], lvl, f"CURRICULUM level mismatch for {lid}"
            )
        if "week" in meta:
            testcase.assertEqual(
                meta["week"], week, f"CURRICULUM week mismatch for {lid}"
            )
        if "durationMinutes" in meta:
            testcase.assertEqual(
                meta["durationMinutes"],
                LESSON_DURATION_MINUTES,
                f"CURRICULUM durationMinutes must be 90 for {lid}",
            )

    return {
        "canonical_lessons": canonical_lessons,
        "extra_invalid_ids": extra_invalid_ids,
        "explicit_levels": explicit_levels,
        "inferred_levels": inferred_levels,
        "explicit_modules": explicit_modules,
        "inferred_modules": inferred_modules,
    }


def _lesson_text_corpus(lessons: Iterable[dict[str, Any]]) -> str:
    """Concatenate all Dutch pedagogical & mission text fields for domain checks."""
    parts: list[str] = []
    for lesson in lessons:
        for key in ("title", "subtitle", "onderdeelLabel", "docenttips"):
            val = lesson.get(key)
            if isinstance(val, str):
                parts.append(val)
        for list_key in ("leerdoelen", "bpvReflectie", "mosRefs", "digCompRefs"):
            for item in lesson.get(list_key) or []:
                parts.append(str(item))
        for phase in lesson.get("lesopbouw") or []:
            if isinstance(phase, dict):
                parts.append(str(phase.get("fase", "")))
                parts.append(str(phase.get("beschrijving", "")))
        for tip in lesson.get("spiekbriefje") or []:
            if isinstance(tip, dict):
                parts.append(str(tip.get("titel", "")))
                parts.append(str(tip.get("tekst", "")))
        for mission in lesson.get("missions") or []:
            if isinstance(mission, dict):
                parts.append(str(mission.get("title", "")))
                parts.append(str(mission.get("briefing", "")))
                parts.append(str(mission.get("hint", "")))
                for chk in mission.get("checklist") or []:
                    if isinstance(chk, dict):
                        parts.append(str(chk.get("label", "")))
    return " ".join(parts)


def _assert_domain_stems(
    testcase: E2ETestCase,
    corpus_lower: str,
    stem_groups: list[tuple[str, tuple[str, ...]]],
    context_label: str,
) -> None:
    """Assert every required domain concept group matches at least one Dutch/EN stem."""
    for concept_name, stems in stem_groups:
        testcase.assertTrue(
            any(stem in corpus_lower for stem in stems),
            f"[{context_label}] Missing required domain coverage for {concept_name!r} "
            f"(expected one of {stems})",
        )


def _assert_lesson_definition_valid(
    testcase: E2ETestCase,
    lesson: dict[str, Any],
    *,
    expected_id: str,
    expected_level: int,
    expected_onderdeel: str,
    expected_week: int,
    expected_engines: tuple[str, ...] | None = None,
) -> None:
    """Validate a ``LessonDefinition`` strictly against ``PROJECT.md`` Section 3."""
    testcase.assertIsInstance(lesson, dict, f"Lesson {expected_id} must be a dict")
    testcase.assertEqual(lesson.get("id"), expected_id)
    testcase.assertEqual(lesson.get("level"), expected_level)
    testcase.assertEqual(lesson.get("onderdeel"), expected_onderdeel)
    testcase.assertEqual(lesson.get("week"), expected_week)
    testcase.assertIs(
        lesson.get("isExam"),
        expected_week == 5,
        f"{expected_id}: isExam must be {expected_week == 5}",
    )

    for field_name in ("onderdeelLabel", "title", "subtitle", "docenttips"):
        val = lesson.get(field_name)
        testcase.assertIsInstance(val, str, f"{expected_id}.{field_name} must be str")
        testcase.assertTrue(val.strip(), f"{expected_id}.{field_name} must be non-empty")

    testcase.assertEqual(
        lesson.get("durationMinutes"),
        LESSON_DURATION_MINUTES,
        f"{expected_id}.durationMinutes must equal {LESSON_DURATION_MINUTES}",
    )

    lesopbouw = lesson.get("lesopbouw")
    testcase.assertIsInstance(lesopbouw, list, f"{expected_id}.lesopbouw must be list")
    testcase.assertGreaterEqual(len(lesopbouw), 3, f"{expected_id}.lesopbouw too short")
    total_minutes = 0
    for idx, phase in enumerate(lesopbouw):
        testcase.assertIsInstance(phase, dict, f"{expected_id}.lesopbouw[{idx}] dict")
        testcase.assertTrue(str(phase.get("fase", "")).strip())
        testcase.assertTrue(str(phase.get("beschrijving", "")).strip())
        mins = phase.get("minuten")
        testcase.assertIsInstance(mins, int, f"{expected_id}.lesopbouw[{idx}].minuten int")
        testcase.assertGreater(mins, 0, f"{expected_id}.lesopbouw[{idx}].minuten > 0")
        total_minutes += mins
    testcase.assertEqual(
        total_minutes,
        LESSON_DURATION_MINUTES,
        f"{expected_id}: sum(lesopbouw.minuten)={total_minutes} != 90",
    )

    leerdoelen = lesson.get("leerdoelen")
    testcase.assertIsInstance(leerdoelen, list)
    testcase.assertGreaterEqual(len(leerdoelen), 3, f"{expected_id} needs >=3 leerdoelen")
    for obj in leerdoelen:
        testcase.assertTrue(isinstance(obj, str) and obj.strip())

    spiekbriefje = lesson.get("spiekbriefje")
    testcase.assertIsInstance(spiekbriefje, list)
    testcase.assertGreaterEqual(len(spiekbriefje), 1, f"{expected_id} needs >=1 spiekbriefje")
    for tip in spiekbriefje:
        testcase.assertIsInstance(tip, dict)
        testcase.assertTrue(str(tip.get("titel", "")).strip())
        testcase.assertTrue(str(tip.get("tekst", "")).strip())

    bpv = lesson.get("bpvReflectie")
    testcase.assertIsInstance(bpv, list)
    testcase.assertGreaterEqual(len(bpv), 2, f"{expected_id} needs >=2 bpvReflectie")
    for q in bpv:
        testcase.assertTrue(isinstance(q, str) and q.strip())

    mos_refs = lesson.get("mosRefs")
    testcase.assertIsInstance(mos_refs, list)
    testcase.assertGreaterEqual(len(mos_refs), 1, f"{expected_id} needs >=1 mosRefs")
    for ref in mos_refs:
        testcase.assertTrue(isinstance(ref, str) and ref.strip())

    digcomp_refs = lesson.get("digCompRefs")
    testcase.assertIsInstance(digcomp_refs, list)
    testcase.assertGreaterEqual(
        len(digcomp_refs), 1, f"{expected_id} needs >=1 digCompRefs"
    )
    testcase.assert_no_nvt_digcomp_codes(
        digcomp_refs, source_label=f"{expected_id}.digCompRefs"
    )
    joined_dc = " ".join(str(x) for x in digcomp_refs)
    testcase.assertIsNotNone(
        _ACTIVE_DIGCOMP_RE.search(joined_dc),
        f"{expected_id}.digCompRefs must cite >=1 active DigComp code: {digcomp_refs}",
    )

    missions = lesson.get("missions")
    testcase.assertIsInstance(missions, list)
    testcase.assertGreaterEqual(len(missions), 3, f"{expected_id} needs >=3 missions")
    seen_mids: set[str] = set()
    found_engines: set[str] = set()
    for mission in missions:
        testcase.assertIsInstance(mission, dict)
        mid = mission.get("id")
        testcase.assertTrue(isinstance(mid, str) and mid.strip())
        testcase.assertNotIn(mid, seen_mids, f"{expected_id}: duplicate mission id {mid}")
        seen_mids.add(mid)
        testcase.assertTrue(str(mission.get("title", "")).strip())
        eng = mission.get("engine")
        testcase.assertIn(eng, ALL_ENGINES, f"{expected_id}/{mid}: invalid engine {eng!r}")
        found_engines.add(eng)
        briefing = str(mission.get("briefing", "")).strip()
        testcase.assertGreaterEqual(
            len(briefing), 20, f"{expected_id}/{mid}: briefing too short"
        )
        testcase.assertTrue(str(mission.get("hint", "")).strip())
        checklist = mission.get("checklist")
        testcase.assertIsInstance(checklist, list)
        testcase.assertGreaterEqual(len(checklist), 1, f"{expected_id}/{mid} empty checklist")
        seen_cids: set[str] = set()
        for chk in checklist:
            testcase.assertIsInstance(chk, dict)
            cid = chk.get("id")
            testcase.assertTrue(isinstance(cid, str) and cid.strip())
            testcase.assertNotIn(cid, seen_cids, f"{expected_id}/{mid}: dup chk {cid}")
            seen_cids.add(cid)
            testcase.assertTrue(str(chk.get("label", "")).strip())
        testcase.assertIsInstance(
            mission.get("config"), dict, f"{expected_id}/{mid}.config must be dict"
        )

    if expected_engines is not None:
        testcase.assertTrue(
            set(expected_engines).issubset(found_engines),
            f"{expected_id}: expected engines {expected_engines}, got {found_engines}",
        )
        if len(expected_engines) == 1 and expected_level >= 2:
            testcase.assertEqual(
                found_engines,
                {expected_engines[0]},
                f"{expected_id}: all missions should use engine {expected_engines[0]!r}",
            )

    testcase.assert_no_placeholder_text(
        _lesson_text_corpus([lesson]),
        source_label=expected_id,
        is_html=False,
    )


def _collect_module_lessons(
    testcase: E2ETestCase, level: int, onderdeel: str
) -> dict[int, dict[str, Any]]:
    """Load all 5 lessons of a module pack via locked HTML (with fallback per week)."""
    collected: dict[int, dict[str, Any]] = {}
    first_id = "n1-basis-w1" if level == 1 else f"n{level}-{onderdeel}-w1"
    with testcase.open_page(LESSON_ID_TO_LOCKED_PATH[first_id], viewport="desktop") as probe:
        _wait_for_lesson_mounted(testcase, probe.page, probe, first_id)
        all_reg: dict[str, Any] = probe.page.evaluate(
            "() => (window.O365 && window.O365.LESSONS) ? window.O365.LESSONS : {}"
        )
        for week in WEEKS:
            lid = f"n1-basis-w{week}" if level == 1 else f"n{level}-{onderdeel}-w{week}"
            if lid in all_reg and isinstance(all_reg[lid], dict):
                collected[week] = all_reg[lid]

    for week in WEEKS:
        if week in collected:
            continue
        lid = f"n1-basis-w{week}" if level == 1 else f"n{level}-{onderdeel}-w{week}"
        with testcase.open_page(LESSON_ID_TO_LOCKED_PATH[lid], viewport="desktop") as probe:
            collected[week] = _wait_for_lesson_mounted(testcase, probe.page, probe, lid)

    testcase.assertEqual(
        set(collected.keys()),
        set(WEEKS),
        f"Missing weeks for level={level} onderdeel={onderdeel}",
    )
    return collected


def _exercise_simulator_interaction(
    testcase: E2ETestCase,
    target: Page | Frame,
    probe: PageProbe,
    engine_name: str,
    *,
    min_controls: int = 2,
) -> None:
    """Perform genuine selector-free HTML/ARIA interactions inside a simulator."""
    selector = f'[data-simulator-engine="{engine_name}"]'
    testcase.assert_no_passive_quiz_only(target, selector)
    metrics = inspect_simulator_interactivity(target, selector)
    testcase.assertTrue(metrics["visible"], f"{selector} must be visible")
    testcase.assertGreaterEqual(
        metrics["genuineWorkspaceControls"],
        min_controls,
        f"{selector} expected >={min_controls} genuine workspace controls: {metrics}",
    )
    box = target.locator(selector).first.bounding_box()
    testcase.assertIsNotNone(box, f"{selector} must have a non-null bounding box")
    assert box is not None
    testcase.assertGreaterEqual(box["width"], 200, f"{selector} width too small: {box}")
    testcase.assertGreaterEqual(box["height"], 120, f"{selector} height too small: {box}")

    before = target.evaluate(_SIMULATOR_SNAPSHOT_JS, selector)
    testcase.assertIsNotNone(before, f"Could not snapshot {selector}")

    sample_text = _SAMPLE_INPUT_BY_ENGINE.get(engine_name, "Stageopdracht Westpoort")
    actions_performed = 0
    mutated = False

    # 1. Text/formula entry if a visible editable field exists
    text_sel = (
        f"{selector} input:not([type='radio']):not([type='checkbox']):not([type='hidden'])"
        f":not([type='submit']):not([type='button']):not([type='reset']), "
        f"{selector} textarea, {selector} [contenteditable='true']"
    )
    text_loc = target.locator(text_sel)
    for idx in range(min(text_loc.count(), 4)):
        field = text_loc.nth(idx)
        if not field.is_visible() or not field.is_enabled():
            continue
        is_readonly = field.evaluate(
            "el => Boolean(el.readOnly || el.getAttribute('aria-readonly') === 'true')"
        )
        if is_readonly:
            continue
        tag = field.evaluate("el => el.tagName.toLowerCase()")
        input_type = field.evaluate("el => (el.type || '').toLowerCase()")
        if input_type in {"date", "time", "number", "range", "color"}:
            val_to_fill = (
                "2026-06-15"
                if input_type == "date"
                else "10:00"
                if input_type == "time"
                else "42"
                if input_type in {"number", "range"}
                else "#ED1A3B"
            )
            field.fill(val_to_fill)
        elif tag in {"input", "textarea"}:
            field.fill(sample_text)
            if tag == "input":
                field.press("Enter")
        else:
            field.click()
            field.evaluate(
                """(el, txt) => {
                  el.focus();
                  el.textContent = txt;
                  el.dispatchEvent(new Event('input', { bubbles: true }));
                  el.dispatchEvent(new Event('change', { bubbles: true }));
                }""",
                sample_text,
            )
        actions_performed += 1
        after_text = target.evaluate(_SIMULATOR_SNAPSHOT_JS, selector)
        if after_text != before:
            mutated = True
            break

    # 2. Select mutation if a visible <select> with >=2 options exists
    if not mutated:
        sel_loc = target.locator(f"{selector} select")
        for idx in range(min(sel_loc.count(), 3)):
            select_el = sel_loc.nth(idx)
            if not select_el.is_visible() or not select_el.is_enabled():
                continue
            target_val = select_el.evaluate(
                """el => {
                  const cur = el.value;
                  for (const opt of Array.from(el.options)) {
                    if (!opt.disabled && opt.value !== cur) return opt.value;
                  }
                  return null;
                }"""
            )
            if target_val is not None:
                select_el.select_option(target_val)
                actions_performed += 1
                after_sel = target.evaluate(_SIMULATOR_SNAPSHOT_JS, selector)
                if after_sel != before:
                    mutated = True
                    break

    # 3. Genuine workspace button / interactive control clicks
    if not mutated:
        clickable_sel = (
            f'{selector} button, {selector} [role="button"], {selector} [role="tab"], '
            f'{selector} [role="gridcell"], {selector} [role="menuitem"], {selector} [tabindex="0"]'
        )
        clickable_indices: list[int] = target.evaluate(
            _FIND_WORKSPACE_CLICKABLES_JS, selector
        )
        attempted_clicks = 0
        for raw_idx in clickable_indices:
            if attempted_clicks >= 4:
                break
            current_loc = target.locator(clickable_sel)
            if raw_idx >= current_loc.count():
                continue
            ctrl = current_loc.nth(raw_idx)
            if not ctrl.is_visible() or not ctrl.is_enabled():
                continue
            ctrl.click()
            attempted_clicks += 1
            actions_performed += 1
            after_click = target.evaluate(_SIMULATOR_SNAPSHOT_JS, selector)
            if after_click != before:
                mutated = True
                break

    testcase.assertGreaterEqual(
        actions_performed,
        1,
        f"{selector}: expected >=1 interactive workspace control to be exercised",
    )
    after = target.evaluate(_SIMULATOR_SNAPSHOT_JS, selector)
    testcase.assertTrue(
        mutated or after != before,
        f"{selector}: interacting with workspace control(s) caused zero observable "
        "DOM, input, ARIA, feedback, metric, or checklist state mutation",
    )
    testcase.assert_no_runtime_errors(probe)


def _reset_and_verify_clean(
    testcase: E2ETestCase, page: Page, probe: PageProbe, engine_name: str
) -> None:
    """Click ``[data-action="reset-mission"]`` (handling confirm dialogs) and verify reset."""
    def _accept_dialog(dialog: Dialog) -> None:
        dialog.accept()

    page.on("dialog", _accept_dialog)
    try:
        reset_btn = page.locator('[data-action="reset-mission"]').first
        testcase.assertTrue(
            reset_btn.is_visible(), '[data-action="reset-mission"] must be visible'
        )
        reset_btn.click()
    finally:
        page.remove_listener("dialog", _accept_dialog)

    selector = f'[data-simulator-engine="{engine_name}"]'
    page.wait_for_selector(selector, state="visible", timeout=8000)
    testcase.assert_no_passive_quiz_only(page, selector)
    check_states: list[tuple[str, str]] = page.evaluate(
        """() => Array.from(document.querySelectorAll('[data-check-id]')).map(
          el => [el.getAttribute('data-check-id') || '', el.getAttribute('data-done') || '']
        )"""
    )
    testcase.assertGreaterEqual(
        len(check_states), 1, "Checklist must remain populated after reset"
    )
    for chk_id, done_val in check_states:
        testcase.assertEqual(
            done_val,
            "false",
            f"Checklist item {chk_id!r} was not reset to data-done='false'",
        )
    testcase.assert_no_runtime_errors(probe)


def _assert_mission_tabs_sync(
    testcase: E2ETestCase,
    page: Page,
    probe: PageProbe,
    lesson: dict[str, Any],
    *,
    require_distinct_checklists: bool = True,
) -> set[str]:
    """Click every mission tab in ``lesson`` and verify checklists & non-passive mount."""
    missions: list[dict[str, Any]] = lesson["missions"]
    testcase.assertGreaterEqual(len(missions), 3, f"{lesson['id']} needs >=3 missions")
    mounted_engines: set[str] = set()
    checklist_label_sets: list[tuple[str, ...]] = []

    for mission in missions:
        mid = mission["id"]
        tab = page.locator(f'[data-mission-tab="{mid}"]').first
        testcase.assertTrue(
            tab.is_visible(), f"Mission tab [data-mission-tab={mid!r}] must be visible"
        )
        tab.click()
        eng = mission["engine"]
        eng_sel = f'[data-simulator-engine="{eng}"]'
        page.wait_for_selector(eng_sel, state="visible", timeout=8000)
        mounted_engines.add(eng)
        testcase.assert_no_passive_quiz_only(page, eng_sel)

        expected_ids = [c["id"] for c in mission["checklist"]]
        dom_checks: list[tuple[str, str]] = page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-check-id]')).map(
              el => [el.getAttribute('data-check-id') || '', el.getAttribute('data-done') || '']
            )"""
        )
        testcase.assertEqual(
            [cid for cid, _ in dom_checks],
            expected_ids,
            f"DOM [data-check-id] list mismatch on mission {mid}",
        )
        for cid, done_val in dom_checks:
            testcase.assertEqual(
                done_val,
                "false",
                f"Fresh mission {mid} check {cid!r} should start data-done='false'",
            )
        checklist_label_sets.append(
            tuple(str(c["label"]).strip().lower() for c in mission["checklist"])
        )

    if require_distinct_checklists:
        testcase.assertGreaterEqual(
            len(set(checklist_label_sets)),
            2,
            f"{lesson['id']}: mission checklists must not all be identical copy-paste",
        )
    testcase.assert_no_runtime_errors(probe)
    return mounted_engines


def _assert_certificate_initially_locked(testcase: E2ETestCase, target: Page | Frame) -> None:
    """Assert ``[data-panel="certificate"]`` is absent or hidden before >=80% completion."""
    cert = target.locator('[data-panel="certificate"]')
    testcase.assertTrue(
        cert.count() == 0 or not cert.first.is_visible(),
        '[data-panel="certificate"] must NOT be visible before missions are completed',
    )


def _assert_locked_or_embed_chrome_hidden(
    testcase: E2ETestCase,
    target: Page | Frame,
    *,
    expect_embed: bool,
) -> None:
    """Assert embed/locked body classes, ``#app`` attrs, hidden portal chrome & zero escape links."""
    state = target.evaluate(
        r"""() => {
          const body = document.body;
          const app = document.querySelector('#app');
          const isVis = (el) => {
            if (!el) return false;
            const rect = el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return false;
            if (typeof el.checkVisibility === 'function') {
              return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
            }
            const st = window.getComputedStyle(el);
            return st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity || '1') > 0;
          };
          const escapeRe = /(?:^|\/)(?:index|docent|embed)\.html(?:[?#]|$)/i;
          const visiblePortalChrome = [];
          for (const el of document.querySelectorAll('header, nav, footer')) {
            if (!isVis(el)) continue;
            const insideApp = app ? app.contains(el) : false;
            const hasPortalLink = Array.from(el.querySelectorAll('a[href]')).some(
              a => escapeRe.test((a.getAttribute('href') || '').trim())
            );
            if (!insideApp || hasPortalLink) {
              visiblePortalChrome.push({
                tag: el.tagName.toLowerCase(),
                text: (el.textContent || '').trim().slice(0, 50),
              });
            }
          }
          const visibleEscapeLinks = [];
          for (const a of document.querySelectorAll('a[href]')) {
            if (!isVis(a)) continue;
            const href = (a.getAttribute('href') || '').trim();
            if (escapeRe.test(href)) {
              visibleEscapeLinks.push(href);
            }
          }
          return {
            bodyIsEmbed: body ? body.classList.contains('is-embed') : false,
            bodyIsLocked: body ? body.classList.contains('is-locked') : false,
            appEmbed: app ? app.getAttribute('data-embed') : null,
            appLocked: app ? app.getAttribute('data-locked') : null,
            visiblePortalChrome,
            visibleEscapeLinks,
          };
        }"""
    )
    testcase.assertTrue(state["bodyIsLocked"], f"body.is-locked missing: {state}")
    testcase.assertEqual(state["appLocked"], "true", f"#app[data-locked] != 'true': {state}")
    if expect_embed:
        testcase.assertTrue(state["bodyIsEmbed"], f"body.is-embed missing: {state}")
        testcase.assertEqual(
            state["appEmbed"], "true", f"#app[data-embed] != 'true': {state}"
        )
    testcase.assertEqual(
        state["visiblePortalChrome"],
        [],
        f"Portal header/nav/footer must be hidden in locked/embed mode: {state['visiblePortalChrome']}",
    )
    testcase.assertEqual(
        state["visibleEscapeLinks"],
        [],
        f"Portal escape links must be hidden in locked/embed mode: {state['visibleEscapeLinks']}",
    )


def _trigger_passport_print(testcase: E2ETestCase, page: Page, probe: PageProbe) -> None:
    """Click ``[data-action="print-passport"]`` (handling direct print OR preview modal)."""
    btn = page.locator('[data-action="print-passport"]').first
    testcase.assertTrue(btn.is_visible(), '[data-action="print-passport"] must be visible')
    btn.click()

    calls = page.evaluate("() => window.__o365PrintCalls || 0")
    if calls < 1:
        # Handle preview modal with an inner print button
        inner_clicked = page.evaluate(
            """() => {
              const isVis = (el) => {
                const r = el.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) return false;
                return typeof el.checkVisibility === 'function'
                  ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                  : window.getComputedStyle(el).display !== 'none';
              };
              const orig = document.querySelector('[data-action="print-passport"]');
              const candidates = Array.from(document.querySelectorAll('button, [role="button"]'));
              for (const el of candidates) {
                if (el === orig || !isVis(el) || el.disabled) continue;
                const txt = ((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '')).toLowerCase();
                if (/(print|afdruk|pdf)/.test(txt)) {
                  el.click();
                  return true;
                }
              }
              return false;
            }"""
        )
        if inner_clicked:
            calls = page.evaluate("() => window.__o365PrintCalls || 0")

    testcase.assertGreaterEqual(
        calls,
        1,
        "Clicking [data-action='print-passport'] must invoke window.print() (directly or via modal print button)",
    )
    testcase.assert_no_runtime_errors(probe)


def _complete_all_missions_via_mount_spy(
    testcase: E2ETestCase, page: Page, probe: PageProbe, lesson: dict[str, Any]
) -> None:
    """Complete every mission through the contracted ``registerEngine`` mount ``api``."""
    missions: list[dict[str, Any]] = lesson["missions"]
    testcase.assertGreaterEqual(len(missions), 1)
    for mission in missions:
        mid = mission["id"]
        active_mid = page.evaluate(
            "() => (window.__o365LastMount && window.__o365LastMount.mission) ? window.__o365LastMount.mission.id : null"
        )
        if active_mid != mid:
            tab = page.locator(f'[data-mission-tab="{mid}"]').first
            testcase.assertTrue(
                tab.is_visible(), f"Mission tab {mid!r} must be visible for completion"
            )
            tab.click()
            page.wait_for_function(
                "(targetMid) => Boolean(window.__o365MountsByMission && window.__o365MountsByMission[targetMid])",
                arg=mid,
                timeout=8000,
            )

        all_true = {chk["id"]: True for chk in mission["checklist"]}
        page.evaluate(
            """({ mid, statusMap }) => {
              const rec = (window.__o365MountsByMission && window.__o365MountsByMission[mid])
                || window.__o365LastMount;
              if (!rec || !rec.api) {
                throw new Error('Mount spy did not capture contracted api for mission ' + mid);
              }
              if (typeof rec.api.updateChecklist === 'function') {
                rec.api.updateChecklist(statusMap);
              }
              const cert = document.querySelector('[data-panel="certificate"]');
              const certVisible = Boolean(
                cert && cert.getBoundingClientRect().width > 0 && cert.getBoundingClientRect().height > 0
                && (typeof cert.checkVisibility !== 'function' || cert.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }))
              );
              const currentMid = window.__o365LastMount && window.__o365LastMount.mission
                ? window.__o365LastMount.mission.id
                : mid;
              if (!rec.completed && !certVisible && currentMid === mid && typeof rec.api.completeMission === 'function') {
                rec.api.completeMission({ summary: 'Alle controlepunten voltooid.' });
              }
            }""",
            {"mid": mid, "statusMap": all_true},
        )
        testcase.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F01 — 4 MBO Levels Portal & Curriculum Structure (Niveau 1-4)
# ---------------------------------------------------------------------------


class TestF01PortalAndCurriculum(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F01 (Portal & Curriculum)."""

    def test_f01_portal_landmarks_branding_and_m365_o365_bridge(self) -> None:
        html = self.read_site_file("index.html")
        self.assert_no_placeholder_text(html, source_label="index.html")
        self.assert_no_eu_emblem(html, source_label="index.html")

        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        lang = page.evaluate("() => (document.documentElement.lang || '').trim().toLowerCase()")
        self.assertEqual(lang, "nl", "index.html must declare lang='nl'")
        for selector in ("header", "nav", "main", "h1"):
            loc = page.locator(selector).first
            self.assertTrue(
                loc.is_visible(), f"index.html missing visible <{selector}> landmark"
            )
        h1_text = page.locator("h1").first.inner_text().strip()
        self.assertTrue(h1_text, "index.html <h1> must be non-empty")

        logo_box = page.locator("header svg").first.bounding_box()
        self.assertIsNotNone(logo_box, "index.html <header> must render inline ROCvA <svg>")
        assert logo_box is not None
        self.assertGreater(logo_box["width"], 0)
        self.assertGreater(logo_box["height"], 0)

        body_text = page.locator("body").inner_text().lower()
        self.assertIn("microsoft 365", body_text, "Portal must bridge 'Microsoft 365'")
        self.assertIn("office 365", body_text, "Portal must bridge 'Office 365'")

    def test_f01_portal_four_level_tabs_switch_aria_selected(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        initial_selected = 0
        for lvl in MBO_LEVELS:
            tab = page.locator(f'[data-level="{lvl}"][role="tab"]').first
            self.assertTrue(tab.is_visible(), f"Level {lvl} tab must be visible")
            self.assertTrue(tab.is_enabled(), f"Level {lvl} tab must be enabled")
            if tab.get_attribute("aria-selected") == "true":
                initial_selected += 1
        self.assertEqual(
            initial_selected, 1, "Exactly one level tab should be aria-selected='true' initially"
        )

        for lvl in MBO_LEVELS:
            page.locator(f'[data-level="{lvl}"][role="tab"]').first.click()
            for check_lvl in MBO_LEVELS:
                expected = "true" if check_lvl == lvl else "false"
                actual = (
                    page.locator(f'[data-level="{check_lvl}"][role="tab"]')
                    .first.get_attribute("aria-selected")
                )
                self.assertEqual(
                    actual,
                    expected,
                    f"After clicking level {lvl}, tab {check_lvl} aria-selected should be {expected}",
                )
            visible_cards = page.evaluate(
                """(lvl) => Array.from(document.querySelectorAll(`[data-level="${lvl}"][data-onderdeel]`))
                  .filter(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0).length""",
                lvl,
            )
            self.assertGreaterEqual(
                visible_cards, 1, f"Level {lvl} tab must display >=1 visible module card"
            )
        self.assert_no_runtime_errors(probe)

    def test_f01_curriculum_registry_has_4_levels_25_modules_125_lessons(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        curr = _extract_normalized_curriculum(self, probe.page)

        self.assertEqual(
            curr["extra_invalid_ids"],
            [],
            f"CURRICULUM contains non-canonical lesson IDs: {curr['extra_invalid_ids']}",
        )
        self.assertEqual(
            curr["inferred_levels"],
            set(MBO_LEVELS),
            "CURRICULUM must cover exact levels {1, 2, 3, 4}",
        )
        if curr["explicit_levels"]:
            self.assertEqual(
                curr["explicit_levels"],
                set(MBO_LEVELS),
                "Explicit level containers in CURRICULUM must equal {1, 2, 3, 4}",
            )
        self.assertEqual(
            curr["inferred_modules"],
            set(_EXPECTED_MODULE_KEYS),
            "CURRICULUM lessons must span exact 25 modules",
        )
        if curr["explicit_modules"]:
            self.assertEqual(
                curr["explicit_modules"],
                set(_EXPECTED_MODULE_KEYS),
                "Explicit module containers in CURRICULUM must equal exact 25 modules",
            )
        self.assertEqual(
            set(curr["canonical_lessons"].keys()),
            set(ALL_LESSON_IDS),
            "CURRICULUM must contain all 125 canonical lesson IDs",
        )

    def test_f01_portal_module_cards_and_lesson_links_per_level(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        # Niveau 1: 1 Basiscursus card + 5 weekly links
        page.locator('[data-level="1"][role="tab"]').first.click()
        n1_cards = page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-level="1"][data-onderdeel]'))
              .filter(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0)
              .map(el => el.getAttribute('data-onderdeel'))"""
        )
        self.assertEqual(len(n1_cards), 1, f"Niveau 1 should render 1 module card, got {n1_cards}")
        self.assertIn(n1_cards[0], ("basis", "basiscursus"))
        for week in WEEKS:
            lid = f"n1-basis-w{week}"
            self.assertTrue(
                page.locator(f'[data-lesson-link="{lid}"]').first.is_visible(),
                f"Portal missing visible link [data-lesson-link={lid!r}]",
            )

        # Niveaus 2, 3, 4: exact 8 canonical onderdelen x 5 weekly links = 40/level
        for lvl in (2, 3, 4):
            page.locator(f'[data-level="{lvl}"][role="tab"]').first.click()
            visible_slugs: list[str] = page.evaluate(
                """(level) => Array.from(document.querySelectorAll(`[data-level="${level}"][data-onderdeel]`))
                  .filter(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0)
                  .map(el => el.getAttribute('data-onderdeel'))""",
                lvl,
            )
            self.assertEqual(
                set(visible_slugs),
                set(CANONICAL_ONDERDELEN),
                f"Niveau {lvl} must display all 8 canonical onderdelen",
            )
            self.assertEqual(len(visible_slugs), 8, f"Niveau {lvl} must show exactly 8 cards")
            for slug in CANONICAL_ONDERDELEN:
                for week in WEEKS:
                    lid = f"n{lvl}-{slug}-w{week}"
                    self.assertTrue(
                        page.locator(f'[data-lesson-link="{lid}"]').first.is_visible(),
                        f"Portal missing visible link [data-lesson-link={lid!r}]",
                    )
        self.assert_no_runtime_errors(probe)

    def test_f01_portal_navigation_to_lesson_player_and_hub_pages(self) -> None:
        with self.open_page("index.html", viewport="desktop") as probe:
            page = probe.page
            page.locator('[data-level="2"][role="tab"]').first.click()
            page.locator('[data-lesson-link="n2-word-w1"]').first.click()
            page.wait_for_load_state("load", timeout=8000)
            _wait_for_lesson_mounted(
                self, page, probe, "n2-word-w1", expected_engine="word"
            )
            app = page.locator("#app").first
            self.assertEqual(app.get_attribute("data-level"), "2")
            self.assertEqual(app.get_attribute("data-onderdeel"), "word")
            self.assertEqual(app.get_attribute("data-week"), "1")

        for hub_target in ("docent.html", "embed.html"):
            with self.subTest(hub_target=hub_target), self.open_page(
                "index.html", viewport="desktop"
            ) as probe:
                link = probe.page.locator(f'a[href*="{hub_target}"]').first
                self.assertTrue(
                    link.is_visible(), f"index.html must contain visible link to {hub_target}"
                )
                link.click()
                probe.page.wait_for_load_state("load", timeout=8000)
                self.assertIn(hub_target, probe.page.url)
                self.assertEqual(
                    probe.page.evaluate("() => (document.documentElement.lang || '').toLowerCase()"),
                    "nl",
                )
                self.assert_no_runtime_errors(probe)

    def test_f01_portal_student_name_and_voortgangspaspoort_controls(self) -> None:
        probe = self.open_page(
            "index.html", viewport="desktop", init_script=PRINT_STUB_INIT_SCRIPT
        )
        self.assert_no_runtime_errors(probe)
        page = probe.page

        name_input = page.locator("#student-name-input").first
        self.assertTrue(name_input.is_visible(), "#student-name-input must be visible")
        name_input.fill("Samira El-Amrani")
        name_input.dispatch_event("change")
        name_input.blur()

        page.reload(wait_until="load")
        self.assertEqual(
            page.locator("#student-name-input").first.input_value(),
            "Samira El-Amrani",
            "Student name must persist in #student-name-input across reload",
        )
        self.assertEqual(
            page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
            "Samira El-Amrani",
        )
        _trigger_passport_print(self, page, probe)


# ---------------------------------------------------------------------------
# Feature F02 — Niveau 1 (Entree) 5-Week Basiscursus
# ---------------------------------------------------------------------------


class TestF02Niveau1Basiscursus(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F02 (Niveau 1 Basiscursus)."""

    def test_f02_n1_all_five_weeks_canonical_schema_and_engines(self) -> None:
        for week in WEEKS:
            lid = f"n1-basis-w{week}"
            with self.subTest(lesson_id=lid), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                lesson = _wait_for_lesson_mounted(self, probe.page, probe, lid)
                _assert_lesson_definition_valid(
                    self,
                    lesson,
                    expected_id=lid,
                    expected_level=1,
                    expected_onderdeel="basis",
                    expected_week=week,
                    expected_engines=N1_LESSON_ENGINES[lid],
                )

    def test_f02_n1_weeks_1_to_4_render_distinct_practical_simulators(self) -> None:
        cases = (
            ("n1-basis-w1", "onedrive"),
            ("n1-basis-w2", "outlook"),
            ("n1-basis-w3", "word"),
            ("n1-basis-w4", "teams"),
        )
        for lid, engine in cases:
            with self.subTest(lesson_id=lid, engine=engine), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                page = probe.page
                _wait_for_lesson_mounted(self, page, probe, lid, expected_engine=engine)
                app = page.locator("#app").first
                self.assertEqual(app.get_attribute("data-level"), "1")
                self.assertEqual(app.get_attribute("data-onderdeel"), "basis")
                eng_sel = f'[data-simulator-engine="{engine}"]'
                self.assert_no_passive_quiz_only(page, eng_sel)
                metrics = inspect_simulator_interactivity(page, eng_sel)
                self.assertGreaterEqual(metrics["genuineWorkspaceControls"], 2)
                checks = page.locator('[data-check-id][data-done="false"]')
                self.assertGreaterEqual(checks.count(), 1)

    def test_f02_n1_week5_praktijkproef_multi_engine_excel_and_powerpoint(self) -> None:
        probe = self.open_page("les.html", query="id=n1-basis-w5", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(self, page, probe, "n1-basis-w5")
        self.assertIs(lesson["isExam"], True)
        mounted_engines = _assert_mission_tabs_sync(self, page, probe, lesson)
        self.assertTrue(
            {"excel", "powerpoint"}.issubset(mounted_engines),
            f"n1-basis-w5 must mount both excel and powerpoint engines, got {mounted_engines}",
        )

        formula_res = page.evaluate(
            """() => {
              const ef = window.O365 && window.O365.ExcelFormula;
              if (!ef || typeof ef.evaluate !== 'function') return null;
              const grid = { A1: 10, A2: 20, A3: 30 };
              const getter = (ref) => {
                const key = String(ref || '').toUpperCase().replace(/\\$/g, '');
                return Object.prototype.hasOwnProperty.call(grid, key) ? grid[key] : '';
              };
              return {
                sum: ef.evaluate('=SOM(A1:A3)', getter),
                avg: ef.evaluate('=GEMIDDELDE(A1:A3)', getter),
              };
            }"""
        )
        self.assertIsNotNone(formula_res, "ExcelFormula must be available on n1-basis-w5")
        self.assertEqual(formula_res["sum"]["value"], 60)
        self.assertFalse(formula_res["sum"].get("error"))
        self.assertEqual(formula_res["avg"]["value"], 20)
        self.assertFalse(formula_res["avg"].get("error"))
        self.assert_no_runtime_errors(probe)

    def test_f02_n1_five_locked_standalone_html_files_and_data_root(self) -> None:
        for week in WEEKS:
            rel_path = f"lessen/niveau-1/week-{week}.html"
            lid = f"n1-basis-w{week}"
            with self.subTest(rel_path=rel_path):
                html = self.read_site_file(rel_path)
                parsed = parse_html(html)
                self.assertEqual((parsed.lang or "").lower(), "nl")
                self.assertEqual(parsed.body_attrs.get("data-lesson-id"), lid)
                self.assertEqual(parsed.body_attrs.get("data-locked"), "true")
                self.assertEqual(parsed.body_attrs.get("data-root"), "../../")
                self.assert_no_external_cdns(html, source_label=rel_path)
                self.assert_relative_asset_paths(html, source_label=rel_path)
                self.assert_no_module_or_local_fetch(
                    html, source_label=rel_path, is_html=True
                )

                with self.open_page(rel_path, viewport="desktop") as probe:
                    _wait_for_lesson_mounted(self, probe.page, probe, lid)
                    self.assertEqual(
                        probe.page.locator("#app").first.get_attribute("data-locked"),
                        "true",
                    )
                    self.assert_no_passive_quiz_only(probe.page)

    def test_f02_n1_locked_html_works_over_offline_file_protocol(self) -> None:
        with self.open_file_url("lessen/niveau-1/week-1.html", viewport="desktop") as probe:
            self.assertTrue(probe.url.startswith("file://"))
            _wait_for_lesson_mounted(
                self, probe.page, probe, "n1-basis-w1", expected_engine="onedrive"
            )
            self.assert_no_passive_quiz_only(
                probe.page, '[data-simulator-engine="onedrive"]'
            )

        with self.open_file_url("lessen/niveau-1/week-5.html", viewport="desktop") as probe:
            self.assertTrue(probe.url.startswith("file://"))
            lesson = _wait_for_lesson_mounted(self, probe.page, probe, "n1-basis-w5")
            mounted = _assert_mission_tabs_sync(self, probe.page, probe, lesson)
            self.assertTrue({"excel", "powerpoint"}.issubset(mounted))

    def test_f02_n1_unique_titles_and_entree_content_integrity(self) -> None:
        lessons = _collect_module_lessons(self, 1, "basis")
        lesson_list = [lessons[w] for w in WEEKS]
        titles = [item["title"].strip() for item in lesson_list]
        self.assertEqual(len(set(titles)), 5, "All 5 N1 lessons must have unique titles")

        all_missions = [m for item in lesson_list for m in item["missions"]]
        self.assertGreaterEqual(len(all_missions), 15, "N1 must contain >=15 missions total")
        self.assertEqual(len({m["id"] for m in all_missions}), len(all_missions))
        self.assertEqual(
            len({m["title"].strip().lower() for m in all_missions}), len(all_missions)
        )
        self.assertEqual(
            len({m["briefing"].strip().lower() for m in all_missions}), len(all_missions)
        )
        for item in lesson_list:
            self.assert_no_nvt_digcomp_codes(
                item["digCompRefs"], source_label=item["id"]
            )
        self.assert_no_placeholder_text(
            _lesson_text_corpus(lesson_list), source_label="n1-basiscursus", is_html=False
        )


# ---------------------------------------------------------------------------
# Feature F03 — Niveaus 2, 3, 4 Modular Track (<=8 Onderdelen x 5 Weken)
# ---------------------------------------------------------------------------


class TestF03ModularTrackN2ToN4(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F03 (N2-N4 Modular Track)."""

    def test_f03_all_three_levels_have_exact_8_canonical_onderdelen_x_5_weeks(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        curr = _extract_normalized_curriculum(self, probe.page)
        lesson_ids = set(curr["canonical_lessons"].keys())

        for level in (2, 3, 4):
            level_modules = {
                slug for lvl, slug in curr["inferred_modules"] if lvl == level
            }
            self.assertEqual(
                level_modules,
                set(CANONICAL_ONDERDELEN),
                f"Niveau {level} must have exact 8 canonical onderdelen",
            )
            expected_ids = {
                f"n{level}-{slug}-w{week}"
                for slug in CANONICAL_ONDERDELEN
                for week in WEEKS
            }
            self.assertTrue(
                expected_ids.issubset(lesson_ids),
                f"Niveau {level} missing lessons: {sorted(expected_ids - lesson_ids)}",
            )
            for slug in CANONICAL_ONDERDELEN:
                self.assert_file_exists(f"js/data/n{level}-{slug}.js")

    def test_f03_all_120_n2_n3_n4_locked_html_files_exist_with_triple_parent_root(
        self,
    ) -> None:
        checked = 0
        for lid, rel_path in LESSON_ID_TO_LOCKED_PATH.items():
            level, _, _ = parse_lesson_id(lid)
            if level == 1:
                continue
            checked += 1
            html = self.read_site_file(rel_path)
            parsed = parse_html(html)
            self.assertEqual((parsed.lang or "").lower(), "nl", f"{rel_path} lang!=nl")
            self.assertEqual(parsed.body_attrs.get("data-lesson-id"), lid, rel_path)
            self.assertEqual(parsed.body_attrs.get("data-locked"), "true", rel_path)
            self.assertEqual(parsed.body_attrs.get("data-root"), "../../../", rel_path)
            self.assert_no_external_cdns(html, source_label=rel_path)
            self.assert_relative_asset_paths(html, source_label=rel_path)
            self.assert_no_module_or_local_fetch(
                html, source_label=rel_path, is_html=True
            )
        self.assertEqual(checked, 120)

    def test_f03_week5_praktijkproef_flag_and_90_min_schema_across_levels(self) -> None:
        samples = ((2, "word"), (3, "excel"), (4, "outlook"))
        for level, slug in samples:
            lessons = _collect_module_lessons(self, level, slug)
            for week in WEEKS:
                lid = f"n{level}-{slug}-w{week}"
                _assert_lesson_definition_valid(
                    self,
                    lessons[week],
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel=slug,
                    expected_week=week,
                    expected_engines=(ONDERDEEL_TO_ENGINE[slug],),
                )

    def test_f03_vertical_differentiation_n2_to_n3_to_n4_core_office(self) -> None:
        mos_expectations = {
            "word": (3, "MO-110", 4, "MO-111"),
            "excel": (3, "MO-210", 4, "MO-211"),
        }
        for slug, (n3_lvl, n3_mos, n4_lvl, n4_mos) in mos_expectations.items():
            packs = {lvl: _collect_module_lessons(self, lvl, slug) for lvl in (2, 3, 4)}
            titles_by_lvl = {
                lvl: {packs[lvl][w]["title"].strip().lower() for w in WEEKS}
                for lvl in (2, 3, 4)
            }
            briefings_by_lvl = {
                lvl: {
                    m["briefing"].strip().lower()
                    for w in WEEKS
                    for m in packs[lvl][w]["missions"]
                }
                for lvl in (2, 3, 4)
            }
            for a, b in ((2, 3), (2, 4), (3, 4)):
                self.assertEqual(
                    titles_by_lvl[a] & titles_by_lvl[b],
                    set(),
                    f"{slug}: N{a} and N{b} must not share duplicate lesson titles",
                )
                self.assertEqual(
                    briefings_by_lvl[a] & briefings_by_lvl[b],
                    set(),
                    f"{slug}: N{a} and N{b} must not duplicate mission briefings",
                )
            n3_mos_text = " ".join(
                ref for w in WEEKS for ref in packs[n3_lvl][w]["mosRefs"]
            )
            n4_mos_text = " ".join(
                ref for w in WEEKS for ref in packs[n4_lvl][w]["mosRefs"]
            )
            self.assertIn(n3_mos, n3_mos_text, f"N3 {slug} must cite {n3_mos}")
            self.assertIn(n4_mos, n4_mos_text, f"N4 {slug} must cite {n4_mos}")
            for lvl in (2, 3, 4):
                for w in WEEKS:
                    self.assert_no_nvt_digcomp_codes(
                        packs[lvl][w]["digCompRefs"],
                        source_label=f"n{lvl}-{slug}-w{w}",
                    )

    def test_f03_vertical_differentiation_n2_to_n3_to_n4_cloud_and_ai(self) -> None:
        n4_refs_combined: list[str] = []
        for slug in ("onedrive-sharepoint", "veilig-ai"):
            packs = {lvl: _collect_module_lessons(self, lvl, slug) for lvl in (2, 3, 4)}
            for lvl in (2, 3, 4):
                for week in WEEKS:
                    _assert_lesson_definition_valid(
                        self,
                        packs[lvl][week],
                        expected_id=f"n{lvl}-{slug}-w{week}",
                        expected_level=lvl,
                        expected_onderdeel=slug,
                        expected_week=week,
                        expected_engines=(ONDERDEEL_TO_ENGINE[slug],),
                    )
            titles_by_lvl = {
                lvl: {packs[lvl][w]["title"].strip().lower() for w in WEEKS}
                for lvl in (2, 3, 4)
            }
            briefings_by_lvl = {
                lvl: {
                    m["briefing"].strip().lower()
                    for w in WEEKS
                    for m in packs[lvl][w]["missions"]
                }
                for lvl in (2, 3, 4)
            }
            for a, b in ((2, 3), (2, 4), (3, 4)):
                self.assertEqual(titles_by_lvl[a] & titles_by_lvl[b], set())
                self.assertEqual(briefings_by_lvl[a] & briefings_by_lvl[b], set())
            for week in WEEKS:
                n4_refs_combined.extend(str(x) for x in packs[4][week]["digCompRefs"])
                n4_refs_combined.extend(str(x) for x in packs[4][week]["mosRefs"])

        self.assertIsNotNone(
            _NIVEAU_C_RE.search(" ".join(n4_refs_combined)),
            f"N4 Cloud/AI must reach MBO Raad Niveau C in digCompRefs/mosRefs: {n4_refs_combined}",
        )

    def test_f03_live_boot_all_8_engines_across_n2_n3_n4_locked_html(self) -> None:
        samples = (
            ("n2-word-w2", "word"),
            ("n2-powerpoint-w3", "powerpoint"),
            ("n2-onedrive-sharepoint-w4", "onedrive"),
            ("n3-excel-w2", "excel"),
            ("n3-outlook-w3", "outlook"),
            ("n3-teams-w4", "teams"),
            ("n4-onenote-forms-planner-w3", "productivity"),
            ("n4-veilig-ai-w5", "security-ai"),
        )
        for lid, engine in samples:
            with self.subTest(lesson_id=lid, engine=engine), self.open_page(
                LESSON_ID_TO_LOCKED_PATH[lid], viewport="desktop"
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, lid, expected_engine=engine
                )
                self.assertEqual(
                    probe.page.locator("#app").first.get_attribute("data-locked"),
                    "true",
                )
                self.assert_no_passive_quiz_only(
                    probe.page, f'[data-simulator-engine="{engine}"]'
                )


# ---------------------------------------------------------------------------
# Feature F04 — 90-Minute Structured Lesson Plan & Game Shell
# ---------------------------------------------------------------------------


class TestF04LessonPlanAndGameShell(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F04 (90-Min Lesson Shell)."""

    def test_f04_shell_app_root_attributes_and_hud_metrics_contract(self) -> None:
        probe = self.open_page("les.html", query="id=n2-word-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-word-w1", expected_engine="word")

        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-lesson-id"), "n2-word-w1")
        self.assertEqual(app.get_attribute("data-level"), "2")
        self.assertEqual(app.get_attribute("data-onderdeel"), "word")
        self.assertEqual(app.get_attribute("data-week"), "1")
        self.assertEqual(app.get_attribute("data-embed"), "false")
        self.assertEqual(app.get_attribute("data-locked"), "false")

        body_classes = page.evaluate("() => Array.from(document.body.classList)")
        self.assertNotIn("is-embed", body_classes)
        self.assertNotIn("is-locked", body_classes)

        err_metric = page.locator('[data-metric="errors"]').first
        score_metric = page.locator('[data-metric="score"]').first
        self.assertTrue(err_metric.is_visible(), '[data-metric="errors"] must be visible')
        self.assertTrue(score_metric.is_visible(), '[data-metric="score"] must be visible')
        self.assertRegex(err_metric.inner_text(), r"\b0\b")
        self.assertRegex(score_metric.inner_text(), r"\d+")
        self.assertGreaterEqual(page.locator('[data-role="feedback"]').count(), 1)
        self.assert_no_runtime_errors(probe)

    def test_f04_lesplan_toggle_reveals_90_minute_phases(self) -> None:
        probe = self.open_page("les.html", query="id=n2-excel-w1", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n2-excel-w1", expected_engine="excel"
        )
        self.assertEqual(lesson["durationMinutes"], LESSON_DURATION_MINUTES)
        self.assertEqual(
            sum(p["minuten"] for p in lesson["lesopbouw"]), LESSON_DURATION_MINUTES
        )

        toggle = page.locator('[data-action="toggle-lesplan"]').first
        panel = page.locator('[data-panel="lesplan"]').first
        self.assertTrue(toggle.is_visible(), '[data-action="toggle-lesplan"] must be visible')
        self.assertGreaterEqual(
            page.locator('[data-panel="lesplan"]').count(),
            1,
            '[data-panel="lesplan"] must exist in DOM',
        )

        v0 = panel.is_visible()
        toggle.click()
        v1 = panel.is_visible()
        self.assertNotEqual(v1, v0, "Clicking toggle-lesplan must change panel visibility")
        if not v1:
            toggle.click()
            self.assertTrue(panel.is_visible(), "Lesplan panel must open on click")

        panel_text = panel.inner_text()
        for phase in lesson["lesopbouw"]:
            self.assertIn(phase["fase"], panel_text)
            self.assertIn(str(phase["minuten"]), panel_text)
        self.assertIn("90", panel_text)

        toggle.click()
        self.assertFalse(panel.is_visible(), "Lesplan panel must hide when toggled again")
        self.assert_no_runtime_errors(probe)

    def test_f04_mission_tabs_switch_live_checklist_and_workspace(self) -> None:
        probe = self.open_page("les.html", query="id=n3-word-w1", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n3-word-w1", expected_engine="word"
        )
        _assert_mission_tabs_sync(self, page, probe, lesson)
        # Switch back to mission 0 cleanly
        first_mid = lesson["missions"][0]["id"]
        page.locator(f'[data-mission-tab="{first_mid}"]').first.click()
        page.wait_for_selector('[data-simulator-engine="word"]', state="visible", timeout=8000)
        self.assert_no_runtime_errors(probe)

    def test_f04_spiekbriefje_toggle_displays_lesson_reference_tips(self) -> None:
        probe = self.open_page("les.html", query="id=n2-outlook-w1", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n2-outlook-w1", expected_engine="outlook"
        )
        tips = lesson["spiekbriefje"]
        self.assertGreaterEqual(len(tips), 1)
        tip0_title = " ".join(str(tips[0]["titel"]).split())
        tip0_text = " ".join(str(tips[0]["tekst"]).split())
        self.assertTrue(tip0_title and tip0_text)

        toggle = page.locator('[data-action="toggle-spiekbriefje"]').first
        self.assertTrue(toggle.is_visible() and toggle.is_enabled())

        def _norm_visible_text() -> str:
            return " ".join(page.locator("body").inner_text().split())

        initially_visible = tip0_title in _norm_visible_text() and tip0_text in _norm_visible_text()
        toggle.click()
        after_first = tip0_title in _norm_visible_text() and tip0_text in _norm_visible_text()
        self.assertNotEqual(
            after_first,
            initially_visible,
            "Clicking [data-action='toggle-spiekbriefje'] must toggle visibility of spiekbriefje tips",
        )
        if not after_first:
            toggle.click()
            after_second = tip0_title in _norm_visible_text() and tip0_text in _norm_visible_text()
            self.assertTrue(
                after_second,
                f"Spiekbriefje tip {tip0_title!r} / {tip0_text!r} must be visibly rendered",
            )
        self.assert_no_runtime_errors(probe)

    def test_f04_reset_mission_button_restores_clean_mission_state(self) -> None:
        probe = self.open_page("les.html", query="id=n2-excel-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-excel-w1", expected_engine="excel")
        _exercise_simulator_interaction(self, page, probe, "excel")
        _reset_and_verify_clean(self, page, probe, "excel")

    def test_f04_fullscreen_toggle_control_is_wired_and_error_free(self) -> None:
        probe = self.open_page(
            "les.html",
            query="id=n2-powerpoint-w1",
            viewport="desktop",
            init_script=_FULLSCREEN_SPY_INIT_SCRIPT,
        )
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-powerpoint-w1", expected_engine="powerpoint"
        )
        btn = page.locator('[data-action="toggle-fullscreen"]').first
        self.assertTrue(btn.is_visible() and btn.is_enabled())
        label = (btn.inner_text() or "").strip() or (btn.get_attribute("aria-label") or "").strip()
        self.assertTrue(label, "Fullscreen button must have text or aria-label")

        def _fs_dom_state() -> dict[str, Any]:
            return page.evaluate(
                """() => {
                  const b = document.querySelector('[data-action="toggle-fullscreen"]');
                  const app = document.querySelector('#app');
                  return {
                    htmlCls: document.documentElement.className,
                    bodyCls: document.body.className,
                    appCls: app ? app.className : '',
                    appFs: app ? app.getAttribute('data-fullscreen') : null,
                    btnPressed: b ? b.getAttribute('aria-pressed') : null,
                    btnCls: b ? b.className : '',
                  };
                }"""
            )

        before_state = _fs_dom_state()
        btn.click()
        page.wait_for_timeout(150)
        fs_calls = page.evaluate("() => window.__o365FsReqCount || 0")
        after_state = _fs_dom_state()
        self.assertTrue(
            fs_calls >= 1 or after_state != before_state,
            "Fullscreen toggle must call requestFullscreen or toggle fullscreen DOM state",
        )
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F05 — Microsoft Word Practical Simulator (word, MO-110/MO-111)
# ---------------------------------------------------------------------------


class TestF05WordSimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F05 (Word Simulator)."""

    def test_f05_word_n2_mounts_interactive_workspace_not_passive_quiz(self) -> None:
        probe = self.open_page("les.html", query="id=n2-word-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-word-w1", expected_engine="word")
        eng_sel = '[data-simulator-engine="word"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        metrics = inspect_simulator_interactivity(page, eng_sel)
        self.assertTrue(metrics["visible"])
        self.assertGreaterEqual(metrics["genuineWorkspaceControls"], 3)
        box = page.locator(eng_sel).first.bounding_box()
        self.assertIsNotNone(box)
        assert box is not None
        self.assertGreaterEqual(box["width"], 240)
        self.assertGreaterEqual(box["height"], 160)
        self.assertGreaterEqual(page.locator("[data-check-id]").count(), 1)

    def test_f05_word_interactive_editing_and_toolbar_actions_mutate_workspace(self) -> None:
        probe = self.open_page("les.html", query="id=n2-word-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-word-w1", expected_engine="word")
        _exercise_simulator_interaction(self, page, probe, "word", min_controls=3)
        _reset_and_verify_clean(self, page, probe, "word")

    def test_f05_word_n3_mo110_curriculum_and_live_mission_switching(self) -> None:
        lessons = _collect_module_lessons(self, 3, "word")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                lessons[week],
                expected_id=f"n3-word-w{week}",
                expected_level=3,
                expected_onderdeel="word",
                expected_week=week,
                expected_engines=("word",),
            )
        combined_mos = " ".join(ref for w in WEEKS for ref in lessons[w]["mosRefs"])
        self.assertIn("MO-110", combined_mos)

        probe = self.open_page("lessen/niveau-3/word/week-1.html", viewport="desktop")
        live_lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n3-word-w1", expected_engine="word"
        )
        _assert_mission_tabs_sync(self, probe.page, probe, live_lesson)

    def test_f05_word_n4_mo111_expert_curriculum_and_live_simulator(self) -> None:
        lessons = _collect_module_lessons(self, 4, "word")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                lessons[week],
                expected_id=f"n4-word-w{week}",
                expected_level=4,
                expected_onderdeel="word",
                expected_week=week,
                expected_engines=("word",),
            )
        self.assertIs(lessons[5]["isExam"], True)
        combined_mos = " ".join(ref for w in WEEKS for ref in lessons[w]["mosRefs"])
        self.assertIn("MO-111", combined_mos)

        probe = self.open_page("lessen/niveau-4/word/week-5.html", viewport="desktop")
        _wait_for_lesson_mounted(
            self, probe.page, probe, "n4-word-w5", expected_engine="word"
        )
        eng_sel = '[data-simulator-engine="word"]'
        self.assert_no_passive_quiz_only(probe.page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(probe.page, eng_sel)["genuineWorkspaceControls"],
            3,
        )

    def test_f05_word_n1_basiscursus_week3_entry_level_simulator(self) -> None:
        probe = self.open_page("lessen/niveau-1/week-3.html", viewport="desktop")
        lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n1-basis-w3", expected_engine="word"
        )
        mounted = _assert_mission_tabs_sync(self, probe.page, probe, lesson)
        self.assertEqual(mounted, {"word"})

    def test_f05_word_keyboard_accessibility_and_canvas_layout(self) -> None:
        probe = self.open_page("les.html", query="id=n3-word-w2", viewport="canvas")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n3-word-w2", expected_engine="word")
        self.assert_no_horizontal_overflow(page)

        focusable_sel = (
            '[data-simulator-engine="word"] button, '
            '[data-simulator-engine="word"] input, '
            '[data-simulator-engine="word"] select, '
            '[data-simulator-engine="word"] textarea, '
            '[data-simulator-engine="word"] [contenteditable="true"], '
            '[data-simulator-engine="word"] [tabindex="0"]'
        )
        focused = page.evaluate(
            """(sel) => {
              const root = document.querySelector('[data-simulator-engine="word"]');
              for (const el of document.querySelectorAll(sel)) {
                if (el.disabled) continue;
                const r = el.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) continue;
                el.focus();
                if (document.activeElement && root && root.contains(document.activeElement)) {
                  return true;
                }
              }
              return false;
            }""",
            focusable_sel,
        )
        self.assertTrue(focused, "Word simulator must contain a keyboard-focusable control")
        page.keyboard.press("Tab")
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F06 — Microsoft Excel Simulator & NL+EN Formula Engine (MO-210/211)
# ---------------------------------------------------------------------------


class TestF06ExcelSimulatorAndFormulaEngine(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F06 (Excel & ExcelFormula)."""

    def test_f06_excel_formula_canonicalize_all_35_nl_and_en_functions(self) -> None:
        probe = self.open_page("lessen/niveau-3/excel/week-1.html", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n3-excel-w1", expected_engine="excel")

        api_check = page.evaluate(
            """() => {
              const ef = window.O365 && window.O365.ExcelFormula;
              if (!ef) return null;
              return {
                parse: typeof ef.parse === 'function',
                evaluate: typeof ef.evaluate === 'function',
                canonicalizeFunctionName: typeof ef.canonicalizeFunctionName === 'function',
                shiftReferences: typeof ef.shiftReferences === 'function',
              };
            }"""
        )
        self.assertIsNotNone(api_check, "window.O365.ExcelFormula must be exposed")
        self.assertTrue(all(api_check.values()), f"Missing ExcelFormula method(s): {api_check}")

        results: list[dict[str, str]] = page.evaluate(
            """(pairs) => {
              const fn = window.O365.ExcelFormula.canonicalizeFunctionName;
              return pairs.map(([nl, en]) => ({
                nl,
                en,
                nlUpper: fn(nl),
                nlLower: fn(nl.toLowerCase()),
                enUpper: fn(en),
                enLower: fn(en.toLowerCase()),
              }));
            }""",
            list(EXCEL_NL_TO_CANONICAL.items()),
        )
        self.assertEqual(len(results), 35)
        for row in results:
            self.assertEqual(row["nlUpper"], row["en"], f"NL upper failed for {row}")
            self.assertEqual(row["nlLower"], row["en"], f"NL lower failed for {row}")
            self.assertEqual(row["enUpper"], row["en"], f"EN upper failed for {row}")
            self.assertEqual(row["enLower"], row["en"], f"EN lower failed for {row}")
        self.assert_no_runtime_errors(probe)

    def test_f06_excel_formula_parse_and_evaluate_nl_en_core_aggregation(self) -> None:
        probe = self.open_page("lessen/niveau-2/excel/week-1.html", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-excel-w1", expected_engine="excel")

        res = page.evaluate(
            """() => {
              const ef = window.O365.ExcelFormula;
              const grid = { A1: 10, A2: 20, A3: 30, A4: 40, A5: 'Stage' };
              const getter = (ref) => {
                const key = String(ref || '').toUpperCase().replace(/\\$/g, '');
                return Object.prototype.hasOwnProperty.call(grid, key) ? grid[key] : '';
              };
              const toArr = (x) => Array.isArray(x) ? x : (x instanceof Set ? Array.from(x) : []);
              const run = (f) => {
                const out = ef.evaluate(f, getter);
                return {
                  value: out ? out.value : null,
                  error: out ? out.error : 'MISSING',
                  hasAst: Boolean(out && out.ast && typeof out.ast === 'object'),
                  usedFunctions: toArr(out && out.usedFunctions).map(s => String(s).toUpperCase()),
                  referencedCells: toArr(out && out.referencedCells).map(s => String(s).toUpperCase().replace(/\\$/g, '')),
                };
              };
              const ast = ef.parse('=SOM(A1:A4)');
              return {
                parsedOk: Boolean(ast && typeof ast === 'object'),
                som: run('=SOM(A1:A4)'),
                sum: run('=SUM(A1:A4)'),
                gem: run('=GEMIDDELDE(A1:A4)'),
                avg: run('=AVERAGE(A1:A4)'),
                min: run('=MIN(A1:A4)'),
                max: run('=MAX(A1:A4)'),
                aantal: run('=AANTAL(A1:A5)'),
                count: run('=COUNT(A1:A5)'),
                aantalarg: run('=AANTALARG(A1:A5)'),
                counta: run('=COUNTA(A1:A5)'),
              };
            }"""
        )
        self.assertTrue(res["parsedOk"], "ExcelFormula.parse('=SOM(A1:A4)') must return AST")
        for key in ("som", "sum"):
            self.assertEqual(res[key]["value"], 100, key)
            self.assertFalse(res[key]["error"], key)
            self.assertTrue(res[key]["hasAst"], key)
            self.assertIn("SUM", res[key]["usedFunctions"], key)
            self.assertTrue(
                {"A1", "A2", "A3", "A4"}.issubset(set(res[key]["referencedCells"])),
                f"{key} referencedCells={res[key]['referencedCells']}",
            )
        for key in ("gem", "avg"):
            self.assertEqual(res[key]["value"], 25, key)
            self.assertFalse(res[key]["error"], key)
            self.assertIn("AVERAGE", res[key]["usedFunctions"], key)
        self.assertEqual(res["min"]["value"], 10)
        self.assertEqual(res["max"]["value"], 40)
        self.assertEqual(res["aantal"]["value"], 4)
        self.assertEqual(res["count"]["value"], 4)
        self.assertEqual(res["aantalarg"]["value"], 5)
        self.assertEqual(res["counta"]["value"], 5)
        self.assert_no_runtime_errors(probe)

    def test_f06_excel_formula_nl_semicolon_decimal_conditionals_and_lookups(self) -> None:
        probe = self.open_page("lessen/niveau-4/excel/week-1.html", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n4-excel-w1", expected_engine="excel")

        res = page.evaluate(
            """() => {
              const ef = window.O365.ExcelFormula;
              const makeGetter = (grid) => (ref) => {
                const key = String(ref || '').toUpperCase().replace(/\\$/g, '');
                return Object.prototype.hasOwnProperty.call(grid, key) ? grid[key] : '';
              };
              const baseGrid = {
                A1: 'P01', B1: 'Laptop', C1: 650,
                A2: 'P02', B2: 'Monitor', C2: 320,
                A3: 'P03', B3: 'Dock', C3: 140,
                D1: 'Noord', E1: 50,
                D2: 'Zuid',  E2: 20,
                D3: 'Noord', E3: 30,
                D4: 'West',  E4: 10,
              };
              const gPass = makeGetter({ ...baseGrid, G2: 6.0 });
              const gFail = makeGetter({ ...baseGrid, G2: 5.4 });
              const gBase = makeGetter(baseGrid);
              const ev = (f, g) => ef.evaluate(f, g);
              return {
                alsPass: ev('=ALS(G2>=5,5;"Voldoende";"Onvoldoende")', gPass),
                ifPass: ev('=IF(G2>=5.5,"Voldoende","Onvoldoende")', gPass),
                alsFail: ev('=ALS(G2>=5,5;"Voldoende";"Onvoldoende")', gFail),
                ifFail: ev('=IF(G2>=5.5,"Voldoende","Onvoldoende")', gFail),
                roundNl: ev('=AFRONDEN(3,14159;2)', gBase),
                roundEn: ev('=ROUND(3.14159,2)', gBase),
                countifNl: ev('=AANTAL.ALS(E1:E4;">=20")', gBase),
                countifEn: ev('=COUNTIF(E1:E4,">=20")', gBase),
                sumifNl: ev('=SOM.ALS(D1:D4;"Noord";E1:E4)', gBase),
                sumifEn: ev('=SUMIF(D1:D4,"Noord",E1:E4)', gBase),
                vlookupNl: ev('=VERT.ZOEKEN("P02";A1:C3;3;0)', gBase),
                vlookupEn: ev('=VLOOKUP("P02",A1:C3,3,FALSE)', gBase),
                xlookupNl: ev('=X.ZOEKEN("P02";A1:A3;C1:C3)', gBase),
                xlookupEn: ev('=XLOOKUP("P02",A1:A3,C1:C3)', gBase),
                idxMatchNl: ev('=INDEX(C1:C3;VERGELIJKEN("P02";A1:A3;0))', gBase),
                idxMatchEn: ev('=INDEX(C1:C3,MATCH("P02",A1:A3,0))', gBase),
                andNl: ev('=ALS(EN(E1>=10;E2>=20);"OK";"Nee")', gBase),
                andEn: ev('=IF(AND(E1>=10,E2>=20),"OK","Nee")', gBase),
              };
            }"""
        )
        for key in res:
            self.assertFalse(res[key].get("error"), f"{key} returned error: {res[key]}")
        self.assertEqual(res["alsPass"]["value"], "Voldoende")
        self.assertEqual(res["ifPass"]["value"], "Voldoende")
        self.assertEqual(res["alsFail"]["value"], "Onvoldoende")
        self.assertEqual(res["ifFail"]["value"], "Onvoldoende")
        self.assertAlmostEqual(float(res["roundNl"]["value"]), 3.14, places=2)
        self.assertAlmostEqual(float(res["roundEn"]["value"]), 3.14, places=2)
        self.assertEqual(res["countifNl"]["value"], 3)
        self.assertEqual(res["countifEn"]["value"], 3)
        self.assertEqual(res["sumifNl"]["value"], 80)
        self.assertEqual(res["sumifEn"]["value"], 80)
        self.assertEqual(res["vlookupNl"]["value"], 320)
        self.assertEqual(res["vlookupEn"]["value"], 320)
        self.assertEqual(res["xlookupNl"]["value"], 320)
        self.assertEqual(res["xlookupEn"]["value"], 320)
        self.assertEqual(res["idxMatchNl"]["value"], 320)
        self.assertEqual(res["idxMatchEn"]["value"], 320)
        self.assertEqual(res["andNl"]["value"], "OK")
        self.assertEqual(res["andEn"]["value"], "OK")
        self.assert_no_runtime_errors(probe)

    def test_f06_excel_formula_shift_references_relative_and_absolute_autofill(self) -> None:
        probe = self.open_page("lessen/niveau-3/excel/week-2.html", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n3-excel-w2", expected_engine="excel")

        cases = [
            ("=B2*C2", 1, 0, {"=B3*C3"}),
            ("=B2+C2", 0, 1, {"=C2+D2"}),
            ("=B2*$E$1", 3, 0, {"=B5*$E$1"}),
            ("=$A2*B$1", 2, 1, {"=$A4*C$1"}),
            ("=SOM($A$1:A2)", 2, 0, {"=SOM($A$1:A4)", "=SUM($A$1:A4)"}),
        ]
        outputs: list[str] = page.evaluate(
            """(items) => items.map(([f, dr, dc]) => window.O365.ExcelFormula.shiftReferences(f, dr, dc))""",
            [[f, dr, dc] for f, dr, dc, _ in cases],
        )
        for (formula, dr, dc, allowed), raw_out in zip(cases, outputs, strict=True):
            normalized = re.sub(r"\s+", "", str(raw_out)).upper()
            self.assertIn(
                normalized,
                allowed,
                f"shiftReferences({formula!r}, {dr}, {dc}) returned {raw_out!r}, expected {allowed}",
            )
        self.assert_no_runtime_errors(probe)

    def test_f06_excel_live_grid_simulator_interactivity_and_formula_entry(self) -> None:
        probe = self.open_page("les.html", query="id=n2-excel-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-excel-w1", expected_engine="excel")
        _exercise_simulator_interaction(self, page, probe, "excel", min_controls=3)
        _reset_and_verify_clean(self, page, probe, "excel")

    def test_f06_excel_n3_mo210_n4_mo211_curriculum_and_exam_mission_tabs(self) -> None:
        n3 = _collect_module_lessons(self, 3, "excel")
        n4 = _collect_module_lessons(self, 4, "excel")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                n3[week],
                expected_id=f"n3-excel-w{week}",
                expected_level=3,
                expected_onderdeel="excel",
                expected_week=week,
                expected_engines=("excel",),
            )
            _assert_lesson_definition_valid(
                self,
                n4[week],
                expected_id=f"n4-excel-w{week}",
                expected_level=4,
                expected_onderdeel="excel",
                expected_week=week,
                expected_engines=("excel",),
            )
        self.assertIn("MO-210", " ".join(r for w in WEEKS for r in n3[w]["mosRefs"]))
        self.assertIn("MO-211", " ".join(r for w in WEEKS for r in n4[w]["mosRefs"]))
        self.assertIs(n3[5]["isExam"], True)
        self.assertIs(n4[5]["isExam"], True)

        probe = self.open_page("lessen/niveau-4/excel/week-5.html", viewport="desktop")
        live_exam = _wait_for_lesson_mounted(
            self, probe.page, probe, "n4-excel-w5", expected_engine="excel"
        )
        _assert_mission_tabs_sync(self, probe.page, probe, live_exam)


# ---------------------------------------------------------------------------
# Feature F07 — Microsoft PowerPoint Practical Simulator (powerpoint, MO-310)
# ---------------------------------------------------------------------------


class TestF07PowerPointSimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F07 (PowerPoint Simulator)."""

    def test_f07_powerpoint_n2_mounts_interactive_workspace_not_passive_quiz(self) -> None:
        probe = self.open_page("les.html", query="id=n2-powerpoint-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-powerpoint-w1", expected_engine="powerpoint"
        )
        eng_sel = '[data-simulator-engine="powerpoint"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        metrics = inspect_simulator_interactivity(page, eng_sel)
        self.assertTrue(metrics["visible"])
        self.assertGreaterEqual(metrics["genuineWorkspaceControls"], 3)
        box = page.locator(eng_sel).first.bounding_box()
        self.assertIsNotNone(box)
        assert box is not None
        self.assertGreaterEqual(box["width"], 240)
        self.assertGreaterEqual(box["height"], 160)
        self.assertGreaterEqual(page.locator("[data-check-id]").count(), 1)

    def test_f07_powerpoint_interactive_slide_and_object_controls_mutate_state(self) -> None:
        probe = self.open_page("les.html", query="id=n2-powerpoint-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-powerpoint-w1", expected_engine="powerpoint"
        )
        _exercise_simulator_interaction(self, page, probe, "powerpoint", min_controls=3)
        _reset_and_verify_clean(self, page, probe, "powerpoint")

    def test_f07_powerpoint_n3_mo310_curriculum_and_mission_tab_switching(self) -> None:
        lessons = _collect_module_lessons(self, 3, "powerpoint")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                lessons[week],
                expected_id=f"n3-powerpoint-w{week}",
                expected_level=3,
                expected_onderdeel="powerpoint",
                expected_week=week,
                expected_engines=("powerpoint",),
            )
        self.assertIn("MO-310", " ".join(r for w in WEEKS for r in lessons[w]["mosRefs"]))

        probe = self.open_page("lessen/niveau-3/powerpoint/week-1.html", viewport="desktop")
        live_lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n3-powerpoint-w1", expected_engine="powerpoint"
        )
        _assert_mission_tabs_sync(self, probe.page, probe, live_lesson)

    def test_f07_powerpoint_n4_mo310_advanced_praktijkproef_and_differentiation(self) -> None:
        n3 = _collect_module_lessons(self, 3, "powerpoint")
        n4 = _collect_module_lessons(self, 4, "powerpoint")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                n4[week],
                expected_id=f"n4-powerpoint-w{week}",
                expected_level=4,
                expected_onderdeel="powerpoint",
                expected_week=week,
                expected_engines=("powerpoint",),
            )
        self.assertIs(n4[5]["isExam"], True)
        self.assertIn("MO-310", " ".join(r for w in WEEKS for r in n4[w]["mosRefs"]))
        self.assertEqual(
            {n3[w]["title"].strip().lower() for w in WEEKS}
            & {n4[w]["title"].strip().lower() for w in WEEKS},
            set(),
        )
        self.assertEqual(
            {m["briefing"].strip().lower() for w in WEEKS for m in n3[w]["missions"]}
            & {m["briefing"].strip().lower() for w in WEEKS for m in n4[w]["missions"]},
            set(),
        )

        probe = self.open_page("lessen/niveau-4/powerpoint/week-5.html", viewport="desktop")
        _wait_for_lesson_mounted(
            self, probe.page, probe, "n4-powerpoint-w5", expected_engine="powerpoint"
        )
        eng_sel = '[data-simulator-engine="powerpoint"]'
        self.assert_no_passive_quiz_only(probe.page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(probe.page, eng_sel)["genuineWorkspaceControls"],
            3,
        )

    def test_f07_powerpoint_n1_week5_integrated_slide_mission(self) -> None:
        probe = self.open_page("lessen/niveau-1/week-5.html", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(self, page, probe, "n1-basis-w5")
        ppt_missions = [m for m in lesson["missions"] if m["engine"] == "powerpoint"]
        self.assertGreaterEqual(
            len(ppt_missions), 1, "n1-basis-w5 must include a PowerPoint mission"
        )
        ppt_mission = ppt_missions[0]
        page.locator(f'[data-mission-tab="{ppt_mission["id"]}"]').first.click()
        eng_sel = '[data-simulator-engine="powerpoint"]'
        page.wait_for_selector(eng_sel, state="visible", timeout=8000)
        self.assert_no_passive_quiz_only(page, eng_sel)
        dom_ids = page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map(e => e.getAttribute('data-check-id'))"
        )
        self.assertEqual(dom_ids, [c["id"] for c in ppt_mission["checklist"]])
        self.assert_no_runtime_errors(probe)

    def test_f07_powerpoint_canvas_and_tablet_layout_without_overflow(self) -> None:
        for vp in ("canvas", "tablet"):
            with self.subTest(viewport=vp), self.open_page(
                "les.html", query="id=n3-powerpoint-w2", viewport=vp
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, "n3-powerpoint-w2", expected_engine="powerpoint"
                )
                self.assert_no_horizontal_overflow(probe.page)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="powerpoint"]'
                )


# ---------------------------------------------------------------------------
# Feature F08 — Microsoft Outlook Practical Simulator (outlook, MO-400)
# ---------------------------------------------------------------------------


class TestF08OutlookSimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F08 (Outlook Simulator)."""

    def test_f08_outlook_n2_mounts_interactive_workspace_not_passive_quiz(self) -> None:
        probe = self.open_page("les.html", query="id=n2-outlook-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-outlook-w1", expected_engine="outlook"
        )
        eng_sel = '[data-simulator-engine="outlook"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        metrics = inspect_simulator_interactivity(page, eng_sel)
        self.assertTrue(metrics["visible"])
        self.assertGreaterEqual(metrics["genuineWorkspaceControls"], 3)
        box = page.locator(eng_sel).first.bounding_box()
        self.assertIsNotNone(box)
        assert box is not None
        self.assertGreaterEqual(box["width"], 240)
        self.assertGreaterEqual(box["height"], 160)
        self.assertGreaterEqual(page.locator("[data-check-id]").count(), 1)

    def test_f08_outlook_interactive_mail_or_calendar_actions_mutate_workspace(self) -> None:
        probe = self.open_page("les.html", query="id=n2-outlook-w1", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-outlook-w1", expected_engine="outlook"
        )
        _exercise_simulator_interaction(self, page, probe, "outlook", min_controls=3)
        _reset_and_verify_clean(self, page, probe, "outlook")

    def test_f08_outlook_n3_mo400_curriculum_and_mission_tab_switching(self) -> None:
        lessons = _collect_module_lessons(self, 3, "outlook")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                lessons[week],
                expected_id=f"n3-outlook-w{week}",
                expected_level=3,
                expected_onderdeel="outlook",
                expected_week=week,
                expected_engines=("outlook",),
            )
        self.assertIn("MO-400", " ".join(r for w in WEEKS for r in lessons[w]["mosRefs"]))

        probe = self.open_page("lessen/niveau-3/outlook/week-1.html", viewport="desktop")
        live_lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n3-outlook-w1", expected_engine="outlook"
        )
        _assert_mission_tabs_sync(self, probe.page, probe, live_lesson)

    def test_f08_outlook_n4_mo400_advanced_praktijkproef_and_differentiation(self) -> None:
        n3 = _collect_module_lessons(self, 3, "outlook")
        n4 = _collect_module_lessons(self, 4, "outlook")
        for week in WEEKS:
            _assert_lesson_definition_valid(
                self,
                n4[week],
                expected_id=f"n4-outlook-w{week}",
                expected_level=4,
                expected_onderdeel="outlook",
                expected_week=week,
                expected_engines=("outlook",),
            )
        self.assertIs(n4[5]["isExam"], True)
        self.assertIn("MO-400", " ".join(r for w in WEEKS for r in n4[w]["mosRefs"]))
        self.assertEqual(
            {n3[w]["title"].strip().lower() for w in WEEKS}
            & {n4[w]["title"].strip().lower() for w in WEEKS},
            set(),
        )
        self.assertEqual(
            {m["briefing"].strip().lower() for w in WEEKS for m in n3[w]["missions"]}
            & {m["briefing"].strip().lower() for w in WEEKS for m in n4[w]["missions"]},
            set(),
        )

        probe = self.open_page("lessen/niveau-4/outlook/week-5.html", viewport="desktop")
        _wait_for_lesson_mounted(
            self, probe.page, probe, "n4-outlook-w5", expected_engine="outlook"
        )
        eng_sel = '[data-simulator-engine="outlook"]'
        self.assert_no_passive_quiz_only(probe.page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(probe.page, eng_sel)["genuineWorkspaceControls"],
            3,
        )

    def test_f08_outlook_n1_basiscursus_week2_mail_and_phishing_entry(self) -> None:
        probe = self.open_page("lessen/niveau-1/week-2.html", viewport="desktop")
        lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n1-basis-w2", expected_engine="outlook"
        )
        mounted = _assert_mission_tabs_sync(self, probe.page, probe, lesson)
        self.assertEqual(mounted, {"outlook"})

    def test_f08_outlook_canvas_and_mobile_layout_without_overflow(self) -> None:
        for vp in ("canvas", "mobile"):
            with self.subTest(viewport=vp), self.open_page(
                "les.html", query="id=n3-outlook-w2", viewport=vp
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, "n3-outlook-w2", expected_engine="outlook"
                )
                self.assert_no_horizontal_overflow(probe.page)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="outlook"]'
                )


# ---------------------------------------------------------------------------
# Feature F09 — OneDrive & SharePoint Practical Simulator (onedrive)
# ---------------------------------------------------------------------------


class TestF09OneDriveSimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F09 (OneDrive/SharePoint)."""

    def test_f09_n1_basis_w1_onedrive_mount_and_interactive_controls(self) -> None:
        probe = self.open_page("les.html", query="id=n1-basis-w1", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n1-basis-w1", expected_engine="onedrive"
        )
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "1")
        self.assertEqual(app.get_attribute("data-onderdeel"), "basis")
        self.assertEqual(app.get_attribute("data-week"), "1")

        _assert_lesson_definition_valid(
            self,
            lesson,
            expected_id="n1-basis-w1",
            expected_level=1,
            expected_onderdeel="basis",
            expected_week=1,
            expected_engines=("onedrive",),
        )
        eng_sel = '[data-simulator-engine="onedrive"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(page, eng_sel)["genuineWorkspaceControls"], 2
        )
        dom_checks = page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-check-id]')).map(
              el => [el.getAttribute('data-check-id'), el.getAttribute('data-done')]
            )"""
        )
        expected_ids = [c["id"] for c in lesson["missions"][0]["checklist"]]
        self.assertEqual([cid for cid, _ in dom_checks], expected_ids)
        self.assertTrue(all(done == "false" for _, done in dom_checks))

    def test_f09_mission_tabs_switch_workspace_and_checklist(self) -> None:
        probe = self.open_page(
            "les.html", query="id=n2-onedrive-sharepoint-w1", viewport="desktop"
        )
        lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n2-onedrive-sharepoint-w1", expected_engine="onedrive"
        )
        mounted = _assert_mission_tabs_sync(self, probe.page, probe, lesson)
        self.assertEqual(mounted, {"onedrive"})

    def test_f09_interactive_workspace_action_and_reset_cycle(self) -> None:
        probe = self.open_page(
            "les.html", query="id=n2-onedrive-sharepoint-w2", viewport="desktop"
        )
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-onedrive-sharepoint-w2", expected_engine="onedrive"
        )
        _exercise_simulator_interaction(self, page, probe, "onedrive")
        _reset_and_verify_clean(self, page, probe, "onedrive")

    def test_f09_n2_n3_n4_sharepoint_progression_and_domain_coverage(self) -> None:
        live_samples = (
            "n2-onedrive-sharepoint-w1",
            "n3-onedrive-sharepoint-w3",
            "n4-onedrive-sharepoint-w4",
        )
        for lid in live_samples:
            with self.subTest(live_lesson=lid), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, lid, expected_engine="onedrive"
                )
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="onedrive"]'
                )

        packs = {
            lvl: _collect_module_lessons(self, lvl, "onedrive-sharepoint")
            for lvl in (2, 3, 4)
        }
        all_15 = [packs[lvl][w] for lvl in (2, 3, 4) for w in WEEKS]
        self.assertEqual(len({item["title"].strip().lower() for item in all_15}), 15)
        for item in all_15:
            self.assertEqual(item["durationMinutes"], LESSON_DURATION_MINUTES)
            self.assertTrue(all(m["engine"] == "onedrive" for m in item["missions"]))

        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[2].values()).lower(),
            [
                ("folders", ("map", "mappen")),
                ("files", ("bestand", "upload")),
                ("sharing", ("deel", "delen", "link")),
            ],
            "F09 N2 onedrive-sharepoint",
        )
        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[3].values()).lower(),
            [
                ("permissions", ("recht", "machtiging", "bewerken", "lezen", "toegang")),
                ("versioning", ("versie",)),
                ("recycle bin", ("prullenbak", "herstel")),
            ],
            "F09 N3 onedrive-sharepoint",
        )
        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[4].values()).lower(),
            [
                ("SharePoint", ("sharepoint",)),
                ("metadata/columns", ("metadata", "kolom")),
                ("views/filters", ("weergav", "filter")),
                ("external guests/AVG", ("gast", "extern", "avg")),
            ],
            "F09 N4 onedrive-sharepoint",
        )

    def test_f09_week5_praktijkproef_locked_standalone_html(self) -> None:
        lid = "n4-onedrive-sharepoint-w5"
        probe = self.open_page(LESSON_ID_TO_LOCKED_PATH[lid], viewport="canvas")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, lid, expected_engine="onedrive"
        )
        body = page.locator("body").first
        self.assertEqual(body.get_attribute("data-lesson-id"), lid)
        self.assertEqual(body.get_attribute("data-locked"), "true")
        self.assertEqual(body.get_attribute("data-root"), "../../../")
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "4")
        self.assertEqual(app.get_attribute("data-onderdeel"), "onedrive-sharepoint")
        self.assertEqual(app.get_attribute("data-week"), "5")
        self.assertEqual(app.get_attribute("data-locked"), "true")
        self.assertIs(lesson["isExam"], True)
        self.assertGreaterEqual(len(lesson["missions"]), 3)
        self.assertLessEqual(len(lesson["missions"]), 4)
        self.assert_no_passive_quiz_only(page, '[data-simulator-engine="onedrive"]')
        _assert_certificate_initially_locked(self, page)
        self.assert_no_horizontal_overflow(page)

    def test_f09_touch_targets_two_tap_parity_and_compliance(self) -> None:
        probe = self.open_page(
            "les.html", query="id=n3-onedrive-sharepoint-w1", viewport="desktop"
        )
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n3-onedrive-sharepoint-w1", expected_engine="onedrive"
        )
        eng_sel = '[data-simulator-engine="onedrive"]'
        self.assert_touch_targets_min_size(
            page,
            f'{eng_sel} button, {eng_sel} [role="button"]',
            min_px=44,
            min_count=1,
        )
        metrics = inspect_simulator_interactivity(page, eng_sel)
        if metrics["draggables"] > 0:
            self.assertGreaterEqual(
                metrics["workspaceButtons"]
                + metrics["selects"]
                + metrics["clickableItems"],
                2,
                "Draggable OneDrive items must offer 2-tap non-drag clickable/select controls",
            )
        self.assert_no_horizontal_overflow(page)
        content = page.content()
        self.assert_no_placeholder_text(content, source_label="n3-onedrive-sharepoint-w1")
        self.assert_no_nvt_digcomp_codes(
            lesson["digCompRefs"], source_label="n3-onedrive-sharepoint-w1.digCompRefs"
        )
        self.assert_no_nvt_digcomp_codes(content, source_label="n3-onedrive-sharepoint-w1")
        self.assert_no_eu_emblem(content, source_label="n3-onedrive-sharepoint-w1")


# ---------------------------------------------------------------------------
# Feature F10 — Microsoft Teams Practical Simulator (teams)
# ---------------------------------------------------------------------------


class TestF10TeamsSimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F10 (Microsoft Teams)."""

    def test_f10_n1_basis_w4_teams_mount_and_interactive_controls(self) -> None:
        probe = self.open_page("les.html", query="id=n1-basis-w4", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n1-basis-w4", expected_engine="teams"
        )
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "1")
        self.assertEqual(app.get_attribute("data-onderdeel"), "basis")
        self.assertEqual(app.get_attribute("data-week"), "4")
        _assert_lesson_definition_valid(
            self,
            lesson,
            expected_id="n1-basis-w4",
            expected_level=1,
            expected_onderdeel="basis",
            expected_week=4,
            expected_engines=("teams",),
        )
        eng_sel = '[data-simulator-engine="teams"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(page, eng_sel)["genuineWorkspaceControls"], 2
        )
        dom_checks = page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-check-id]')).map(
              el => [el.getAttribute('data-check-id'), el.getAttribute('data-done')]
            )"""
        )
        self.assertEqual(
            [cid for cid, _ in dom_checks],
            [c["id"] for c in lesson["missions"][0]["checklist"]],
        )
        self.assertTrue(all(done == "false" for _, done in dom_checks))

    def test_f10_mission_tabs_switch_channels_and_meeting_missions(self) -> None:
        probe = self.open_page("les.html", query="id=n2-teams-w1", viewport="desktop")
        lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, "n2-teams-w1", expected_engine="teams"
        )
        mounted = _assert_mission_tabs_sync(self, probe.page, probe, lesson)
        self.assertEqual(mounted, {"teams"})

    def test_f10_interactive_workspace_action_and_reset_cycle(self) -> None:
        probe = self.open_page("les.html", query="id=n2-teams-w2", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-teams-w2", expected_engine="teams")
        _exercise_simulator_interaction(self, page, probe, "teams")
        _reset_and_verify_clean(self, page, probe, "teams")

    def test_f10_n2_n3_n4_teams_progression_and_domain_coverage(self) -> None:
        for lid in ("n2-teams-w1", "n3-teams-w3", "n4-teams-w4"):
            with self.subTest(live_lesson=lid), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, lid, expected_engine="teams"
                )
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="teams"]'
                )

        packs = {lvl: _collect_module_lessons(self, lvl, "teams") for lvl in (2, 3, 4)}
        all_15 = [packs[lvl][w] for lvl in (2, 3, 4) for w in WEEKS]
        self.assertEqual(len({item["title"].strip().lower() for item in all_15}), 15)
        for item in all_15:
            self.assertEqual(item["durationMinutes"], LESSON_DURATION_MINUTES)
            self.assertTrue(all(m["engine"] == "teams" for m in item["missions"]))

        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[2].values()).lower(),
            [
                ("channels", ("kanaal", "kanalen")),
                ("threads/replies", ("thread", "reageer", "reageren", "gesprek")),
                ("meetings", ("vergader", "meeting")),
                ("files", ("bestand", "bestanden")),
            ],
            "F10 N2 teams",
        )
        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[3].values()).lower(),
            [
                ("mentions/announcements", ("@", "vermeld", "aankondig")),
                ("lobby/recording/collab", ("lobby", "opname", "samenwerk")),
            ],
            "F10 N3 teams",
        )
        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[4].values()).lower(),
            [
                ("private channels", ("privé", "prive")),
                ("screen sharing", ("scherm",)),
                ("breakout/tabs/governance", ("breakout", "tab", "beheer", "app")),
            ],
            "F10 N4 teams",
        )

    def test_f10_week5_praktijkproef_locked_standalone_html(self) -> None:
        lid = "n3-teams-w5"
        probe = self.open_page(LESSON_ID_TO_LOCKED_PATH[lid], viewport="canvas")
        page = probe.page
        lesson = _wait_for_lesson_mounted(self, page, probe, lid, expected_engine="teams")
        body = page.locator("body").first
        self.assertEqual(body.get_attribute("data-lesson-id"), lid)
        self.assertEqual(body.get_attribute("data-locked"), "true")
        self.assertEqual(body.get_attribute("data-root"), "../../../")
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "3")
        self.assertEqual(app.get_attribute("data-onderdeel"), "teams")
        self.assertEqual(app.get_attribute("data-week"), "5")
        self.assertEqual(app.get_attribute("data-locked"), "true")
        self.assertIs(lesson["isExam"], True)
        self.assertGreaterEqual(len(lesson["missions"]), 3)
        self.assertLessEqual(len(lesson["missions"]), 4)
        self.assert_no_passive_quiz_only(page, '[data-simulator-engine="teams"]')
        _assert_certificate_initially_locked(self, page)
        self.assert_no_horizontal_overflow(page)

    def test_f10_touch_targets_keyboard_focus_and_compliance(self) -> None:
        probe = self.open_page("les.html", query="id=n4-teams-w1", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n4-teams-w1", expected_engine="teams"
        )
        eng_sel = '[data-simulator-engine="teams"]'
        self.assert_touch_targets_min_size(
            page, f'{eng_sel} button, {eng_sel} [role="button"]', min_px=44, min_count=1
        )
        self.assert_no_horizontal_overflow(page)

        focused = page.evaluate(
            """() => {
              const root = document.querySelector('[data-simulator-engine="teams"]');
              if (!root) return false;
              for (const el of root.querySelectorAll('button, input, select, textarea, [contenteditable="true"], [tabindex="0"]')) {
                if (el.disabled) continue;
                const r = el.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) continue;
                el.focus();
                if (document.activeElement && root.contains(document.activeElement)) return true;
              }
              return false;
            }"""
        )
        self.assertTrue(focused, "Teams simulator must have keyboard-focusable controls")
        page.keyboard.press("Tab")
        content = page.content()
        self.assert_no_placeholder_text(content, source_label="n4-teams-w1")
        self.assert_no_nvt_digcomp_codes(
            lesson["digCompRefs"], source_label="n4-teams-w1.digCompRefs"
        )
        self.assert_no_nvt_digcomp_codes(content, source_label="n4-teams-w1")
        self.assert_no_eu_emblem(content, source_label="n4-teams-w1")
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F11 — OneNote, Forms & Planner Practical Simulator (productivity)
# ---------------------------------------------------------------------------


class TestF11ProductivitySimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F11 (OneNote/Forms/Planner)."""

    def test_f11_n2_productivity_mount_and_interactive_controls(self) -> None:
        lid = "n2-onenote-forms-planner-w1"
        probe = self.open_page("les.html", query=f"id={lid}", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, lid, expected_engine="productivity"
        )
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "2")
        self.assertEqual(app.get_attribute("data-onderdeel"), "onenote-forms-planner")
        self.assertEqual(app.get_attribute("data-week"), "1")
        _assert_lesson_definition_valid(
            self,
            lesson,
            expected_id=lid,
            expected_level=2,
            expected_onderdeel="onenote-forms-planner",
            expected_week=1,
            expected_engines=("productivity",),
        )
        eng_sel = '[data-simulator-engine="productivity"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(page, eng_sel)["genuineWorkspaceControls"], 2
        )
        dom_checks = page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-check-id]')).map(
              el => [el.getAttribute('data-check-id'), el.getAttribute('data-done')]
            )"""
        )
        self.assertEqual(
            [cid for cid, _ in dom_checks],
            [c["id"] for c in lesson["missions"][0]["checklist"]],
        )
        self.assertTrue(all(done == "false" for _, done in dom_checks))

    def test_f11_all_three_tools_onenote_forms_planner_live_interactive(self) -> None:
        packs = _collect_module_lessons(self, 3, "onenote-forms-planner")
        tool_patterns = {
            "onenote": ("onenote", "notitieblok", "notitie"),
            "forms": ("forms", "formulier"),
            "planner": ("planner", "takenbord", "bucket", "kanban"),
        }
        selected: dict[str, tuple[str, str]] = {}
        for tool_name, stems in tool_patterns.items():
            for week in WEEKS:
                lesson = packs[week]
                lid = lesson["id"]
                lesson_hdr = f"{lesson['title']} {lesson['subtitle']}".lower()
                for mission in lesson["missions"]:
                    m_text = (
                        f"{mission['title']} {mission['briefing']} {lesson_hdr}"
                    ).lower()
                    if any(stem in m_text for stem in stems):
                        selected[tool_name] = (lid, mission["id"])
                        break
                if tool_name in selected:
                    break

        self.assertEqual(
            set(selected.keys()),
            {"onenote", "forms", "planner"},
            f"All three tools (OneNote, Forms, Planner) must exist in N3 module, found: {selected}",
        )

        for tool_name, (lid, mid) in selected.items():
            with self.subTest(tool=tool_name, lesson_id=lid, mission_id=mid), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                page = probe.page
                _wait_for_lesson_mounted(
                    self, page, probe, lid, expected_engine="productivity"
                )
                tab = page.locator(f'[data-mission-tab="{mid}"]').first
                self.assertTrue(tab.is_visible())
                tab.click()
                eng_sel = '[data-simulator-engine="productivity"]'
                page.wait_for_selector(eng_sel, state="visible", timeout=8000)
                self.assert_no_passive_quiz_only(page, eng_sel)
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(page, eng_sel)["genuineWorkspaceControls"],
                    2,
                )
                self.assert_no_runtime_errors(probe)

    def test_f11_mission_tabs_switch_across_productivity_missions(self) -> None:
        lid = "n3-onenote-forms-planner-w2"
        probe = self.open_page("les.html", query=f"id={lid}", viewport="desktop")
        lesson = _wait_for_lesson_mounted(
            self, probe.page, probe, lid, expected_engine="productivity"
        )
        mounted = _assert_mission_tabs_sync(self, probe.page, probe, lesson)
        self.assertEqual(mounted, {"productivity"})

    def test_f11_interactive_workspace_action_and_reset_cycle(self) -> None:
        lid = "n2-onenote-forms-planner-w3"
        probe = self.open_page("les.html", query=f"id={lid}", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, lid, expected_engine="productivity")
        _exercise_simulator_interaction(self, page, probe, "productivity")
        _reset_and_verify_clean(self, page, probe, "productivity")

    def test_f11_n2_n3_n4_progression_including_branching_and_workflow(self) -> None:
        for lid in (
            "n2-onenote-forms-planner-w1",
            "n3-onenote-forms-planner-w1",
            "n4-onenote-forms-planner-w1",
        ):
            with self.subTest(live_lesson=lid), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, lid, expected_engine="productivity"
                )
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="productivity"]'
                )

        packs = {
            lvl: _collect_module_lessons(self, lvl, "onenote-forms-planner")
            for lvl in (2, 3, 4)
        }
        all_15 = [packs[lvl][w] for lvl in (2, 3, 4) for w in WEEKS]
        self.assertEqual(len({item["title"].strip().lower() for item in all_15}), 15)
        for item in all_15:
            self.assertEqual(item["durationMinutes"], LESSON_DURATION_MINUTES)
            self.assertTrue(all(m["engine"] == "productivity" for m in item["missions"]))
            self.assert_no_nvt_digcomp_codes(item["digCompRefs"], source_label=item["id"])

        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[2].values()).lower(),
            [
                ("OneNote", ("onenote", "notitie")),
                ("Forms", ("forms", "formulier")),
                ("Planner", ("planner", "taken")),
            ],
            "F11 N2 productivity",
        )
        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[3].values()).lower(),
            [
                ("OneNote sections/tags", ("sectie", "tag", "vergadernotit")),
                ("Forms validation", ("validat", "verplicht")),
                ("Planner buckets/checklists", ("bucket", "checklist", "deadline")),
            ],
            "F11 N3 productivity",
        )
        _assert_domain_stems(
            self,
            _lesson_text_corpus(packs[4].values()).lower(),
            [
                ("Forms branching", ("vertak", "branching")),
                ("integrated workflow", ("project", "knelpunt", "kennisbank", "workflow")),
            ],
            "F11 N4 productivity",
        )

    def test_f11_week5_praktijkproef_locked_html_touch_and_two_tap(self) -> None:
        lid = "n4-onenote-forms-planner-w5"
        probe = self.open_page(LESSON_ID_TO_LOCKED_PATH[lid], viewport="canvas")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, lid, expected_engine="productivity"
        )
        body = page.locator("body").first
        self.assertEqual(body.get_attribute("data-lesson-id"), lid)
        self.assertEqual(body.get_attribute("data-locked"), "true")
        self.assertEqual(body.get_attribute("data-root"), "../../../")
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "4")
        self.assertEqual(app.get_attribute("data-onderdeel"), "onenote-forms-planner")
        self.assertEqual(app.get_attribute("data-week"), "5")
        self.assertEqual(app.get_attribute("data-locked"), "true")
        self.assertIs(lesson["isExam"], True)
        self.assertGreaterEqual(len(lesson["missions"]), 3)
        self.assertLessEqual(len(lesson["missions"]), 4)

        eng_sel = '[data-simulator-engine="productivity"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        self.assert_touch_targets_min_size(
            page, f'{eng_sel} button, {eng_sel} [role="button"]', min_px=44, min_count=1
        )
        metrics = inspect_simulator_interactivity(page, eng_sel)
        if metrics["draggables"] > 0:
            self.assertGreaterEqual(
                metrics["workspaceButtons"]
                + metrics["selects"]
                + metrics["clickableItems"],
                2,
                "Kanban/draggable productivity cards must provide 2-tap parity",
            )
        _assert_certificate_initially_locked(self, page)
        self.assert_no_horizontal_overflow(page)


# ---------------------------------------------------------------------------
# Feature F12 — Veilig Werken, AVG & Copilot/AI Simulator (security-ai)
# ---------------------------------------------------------------------------


class TestF12SecurityAiSimulator(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F12 (Security/AVG/Copilot AI)."""

    def test_f12_n2_security_ai_mount_and_anti_passive_quiz(self) -> None:
        lid = "n2-veilig-ai-w1"
        probe = self.open_page("les.html", query=f"id={lid}", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, lid, expected_engine="security-ai"
        )
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "2")
        self.assertEqual(app.get_attribute("data-onderdeel"), "veilig-ai")
        self.assertEqual(app.get_attribute("data-week"), "1")
        _assert_lesson_definition_valid(
            self,
            lesson,
            expected_id=lid,
            expected_level=2,
            expected_onderdeel="veilig-ai",
            expected_week=1,
            expected_engines=("security-ai",),
        )
        eng_sel = '[data-simulator-engine="security-ai"]'
        self.assert_no_passive_quiz_only(page, eng_sel)
        self.assertGreaterEqual(
            inspect_simulator_interactivity(page, eng_sel)["genuineWorkspaceControls"], 2
        )
        dom_checks = page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-check-id]')).map(
              el => [el.getAttribute('data-check-id'), el.getAttribute('data-done')]
            )"""
        )
        self.assertEqual(
            [cid for cid, _ in dom_checks],
            [c["id"] for c in lesson["missions"][0]["checklist"]],
        )
        self.assertTrue(all(done == "false" for _, done in dom_checks))

    def test_f12_all_mission_tabs_non_passive_across_lesson(self) -> None:
        lid = "n3-veilig-ai-w3"
        probe = self.open_page("les.html", query=f"id={lid}", viewport="desktop")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, lid, expected_engine="security-ai"
        )
        mounted = _assert_mission_tabs_sync(self, page, probe, lesson)
        self.assertEqual(mounted, {"security-ai"})
        for mission in lesson["missions"]:
            page.locator(f'[data-mission-tab="{mission["id"]}"]').first.click()
            eng_sel = '[data-simulator-engine="security-ai"]'
            page.wait_for_selector(eng_sel, state="visible", timeout=8000)
            self.assertGreaterEqual(
                inspect_simulator_interactivity(page, eng_sel)["genuineWorkspaceControls"],
                2,
                f"Mission {mission['id']} must expose >=2 genuine workspace controls",
            )
        self.assert_no_runtime_errors(probe)

    def test_f12_interactive_workspace_action_and_reset_cycle(self) -> None:
        lid = "n3-veilig-ai-w4"
        probe = self.open_page("les.html", query=f"id={lid}", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, lid, expected_engine="security-ai")
        _exercise_simulator_interaction(self, page, probe, "security-ai")
        _reset_and_verify_clean(self, page, probe, "security-ai")

    def test_f12_n2_n3_n4_domain_pillars_mfa_avg_phishing_copilot(self) -> None:
        for lid in ("n2-veilig-ai-w1", "n3-veilig-ai-w1", "n4-veilig-ai-w1"):
            with self.subTest(live_lesson=lid), self.open_page(
                "les.html", query=f"id={lid}", viewport="desktop"
            ) as probe:
                _wait_for_lesson_mounted(
                    self, probe.page, probe, lid, expected_engine="security-ai"
                )
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="security-ai"]'
                )

        packs = {lvl: _collect_module_lessons(self, lvl, "veilig-ai") for lvl in (2, 3, 4)}
        all_15 = [packs[lvl][w] for lvl in (2, 3, 4) for w in WEEKS]
        self.assertEqual(len({item["title"].strip().lower() for item in all_15}), 15)
        for item in all_15:
            self.assertEqual(item["durationMinutes"], LESSON_DURATION_MINUTES)
            self.assertTrue(all(m["engine"] == "security-ai" for m in item["missions"]))

        _assert_domain_stems(
            self,
            _lesson_text_corpus(all_15).lower(),
            [
                ("Auth/MFA", ("wachtwoord", "2fa", "mfa", "wachtzin")),
                ("Phishing/Fraud", ("phishing", "smishing", "fraude")),
                ("AVG/Privacy", ("avg", "persoonsgegeven", "anonimis", "privacy")),
                ("Copilot/Prompting", ("copilot", "prompt", "ai")),
                ("AI verification/labeling", ("hallucinat", "control", "label")),
                ("Copyright/Licensing", ("auteursrecht", "licentie", "copyright")),
            ],
            "F12 N2-N4 veilig-ai",
        )

    def test_f12_week5_praktijkproef_locked_standalone_html(self) -> None:
        lid = "n4-veilig-ai-w5"
        probe = self.open_page(LESSON_ID_TO_LOCKED_PATH[lid], viewport="canvas")
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, lid, expected_engine="security-ai"
        )
        body = page.locator("body").first
        self.assertEqual(body.get_attribute("data-lesson-id"), lid)
        self.assertEqual(body.get_attribute("data-locked"), "true")
        self.assertEqual(body.get_attribute("data-root"), "../../../")
        app = page.locator("#app").first
        self.assertEqual(app.get_attribute("data-level"), "4")
        self.assertEqual(app.get_attribute("data-onderdeel"), "veilig-ai")
        self.assertEqual(app.get_attribute("data-week"), "5")
        self.assertEqual(app.get_attribute("data-locked"), "true")
        self.assertIs(lesson["isExam"], True)
        self.assertGreaterEqual(len(lesson["missions"]), 3)
        self.assertLessEqual(len(lesson["missions"]), 4)
        _assert_mission_tabs_sync(self, page, probe, lesson)
        _assert_certificate_initially_locked(self, page)
        self.assert_no_horizontal_overflow(page)

    def test_f12_digcomp_compliance_no_eu_emblem_and_touch_targets(self) -> None:
        n4_lessons = _collect_module_lessons(self, 4, "veilig-ai")
        for week in WEEKS:
            self.assert_no_nvt_digcomp_codes(
                n4_lessons[week]["digCompRefs"], source_label=f"n4-veilig-ai-w{week}"
            )

        probe = self.open_page("les.html", query="id=n4-veilig-ai-w2", viewport="desktop")
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n4-veilig-ai-w2", expected_engine="security-ai"
        )
        content = page.content()
        self.assert_no_nvt_digcomp_codes(content, source_label="n4-veilig-ai-w2")
        self.assert_no_eu_emblem(content, source_label="n4-veilig-ai-w2")
        self.assert_no_placeholder_text(content, source_label="n4-veilig-ai-w2")
        eng_sel = '[data-simulator-engine="security-ai"]'
        self.assert_touch_targets_min_size(
            page, f'{eng_sel} button, {eng_sel} [role="button"]', min_px=44, min_count=1
        )
        self.assert_no_horizontal_overflow(page)


# ---------------------------------------------------------------------------
# Feature F13 — Canvas LMS Embedding, Locking & Auto-Iframe Detection
# ---------------------------------------------------------------------------


class TestF13CanvasEmbedAndLocking(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F13 (Canvas LMS Embed & Lock)."""

    def test_f13_embed_true_query_activates_embed_and_lock_mode(self) -> None:
        probe = self.open_page(
            "les.html", query="id=n2-word-w1&embed=true", viewport="canvas"
        )
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n2-word-w1", expected_engine="word")
        _assert_locked_or_embed_chrome_hidden(self, page, expect_embed=True)
        self.assert_no_passive_quiz_only(page, '[data-simulator-engine="word"]')
        self.assert_no_horizontal_overflow(page)

    def test_f13_embed_1_shorthand_activates_embed_mode(self) -> None:
        probe = self.open_page(
            "les.html", query="id=n3-excel-w1&embed=1", viewport="canvas"
        )
        page = probe.page
        _wait_for_lesson_mounted(self, page, probe, "n3-excel-w1", expected_engine="excel")
        _assert_locked_or_embed_chrome_hidden(self, page, expect_embed=True)
        self.assert_no_passive_quiz_only(page, '[data-simulator-engine="excel"]')
        self.assert_no_horizontal_overflow(page)

    def test_f13_lock_1_query_locks_navigation_while_shell_works(self) -> None:
        probe = self.open_page(
            "les.html", query="id=n2-outlook-w1&lock=1", viewport="desktop"
        )
        page = probe.page
        _wait_for_lesson_mounted(
            self, page, probe, "n2-outlook-w1", expected_engine="outlook"
        )
        _assert_locked_or_embed_chrome_hidden(self, page, expect_embed=False)
        self.assert_no_passive_quiz_only(page, '[data-simulator-engine="outlook"]')
        for sel in (
            '[data-action="toggle-lesplan"]',
            "[data-mission-tab]",
            '[data-action="reset-mission"]',
        ):
            self.assertTrue(
                page.locator(sel).first.is_visible(),
                f"Core shell control {sel!r} must stay visible under ?lock=1",
            )

    def test_f13_real_iframe_auto_detects_embed_without_query_param(self) -> None:
        probe, frame = self.open_in_iframe(
            "les.html",
            query="id=n2-powerpoint-w1",
            viewport="canvas",
            sandbox_storage=False,
        )
        self.assertTrue(
            frame.evaluate("() => window.self !== window.top"),
            "Child frame must observe window.self !== window.top",
        )
        _wait_for_lesson_mounted(
            self, frame, probe, "n2-powerpoint-w1", expected_engine="powerpoint"
        )
        _assert_locked_or_embed_chrome_hidden(self, frame, expect_embed=True)
        self.assert_no_passive_quiz_only(frame, '[data-simulator-engine="powerpoint"]')
        self.assert_no_horizontal_overflow(frame)

    def test_f13_locked_standalone_html_enforces_lock_direct_and_in_iframe(self) -> None:
        with self.open_page("lessen/niveau-1/week-1.html", viewport="canvas") as probe:
            page = probe.page
            _wait_for_lesson_mounted(
                self, page, probe, "n1-basis-w1", expected_engine="onedrive"
            )
            self.assertEqual(page.locator("body").first.get_attribute("data-root"), "../../")
            _assert_locked_or_embed_chrome_hidden(self, page, expect_embed=False)
            self.assert_no_passive_quiz_only(page, '[data-simulator-engine="onedrive"]')
            self.assert_no_horizontal_overflow(page)

        probe, frame = self.open_in_iframe(
            "lessen/niveau-2/word/week-1.html", viewport="canvas", sandbox_storage=False
        )
        _wait_for_lesson_mounted(self, frame, probe, "n2-word-w1", expected_engine="word")
        self.assertEqual(frame.locator("body").first.get_attribute("data-root"), "../../../")
        _assert_locked_or_embed_chrome_hidden(self, frame, expect_embed=True)
        self.assert_no_passive_quiz_only(frame, '[data-simulator-engine="word"]')
        self.assert_no_horizontal_overflow(frame)

    def test_f13_embed_generator_outputs_valid_iframe_snippet_and_copies(self) -> None:
        probe = self.open_page(
            "embed.html", viewport="desktop", init_script=_CLIPBOARD_SPY_INIT_SCRIPT
        )
        self.assert_no_runtime_errors(probe)
        page = probe.page

        out_loc = page.locator('[data-output="embed-code"]').first
        copy_btn = page.locator('[data-action="copy-embed"]').first
        self.assertTrue(out_loc.is_visible(), '[data-output="embed-code"] must be visible')
        self.assertTrue(copy_btn.is_visible(), '[data-action="copy-embed"] must be visible')

        def _read_snippet() -> str:
            return out_loc.evaluate(
                "el => ((typeof el.value === 'string' && el.value.length > 0) ? el.value : (el.textContent || '')).trim()"
            )

        def _assert_valid_iframe_snippet(snippet: str) -> str:
            parsed = parse_html(snippet)
            self.assertGreaterEqual(
                len(parsed.iframes),
                1,
                f"Embed output must contain a valid <iframe> tag, got: {snippet!r}",
            )
            src = (parsed.iframes[0].attrs.get("src") or "").strip()
            self.assertIn("lessen/", src, f"Iframe src must point to lessen/: {src!r}")
            self.assertTrue(
                "embed=true" in src or "embed=1" in src,
                f"Iframe src must include embed=true or embed=1: {src!r}",
            )
            return src

        initial_snippet = _read_snippet()
        initial_src = _assert_valid_iframe_snippet(initial_snippet)

        # Detect selectors (<select> OR visible selector buttons/tabs inside <main>)
        selects = page.locator("main select")
        btn_selectors = page.locator(
            'main [data-level], main [data-onderdeel], main [data-week], main [role="tab"]'
        )
        total_selector_controls = selects.count() + btn_selectors.count()
        self.assertGreaterEqual(
            total_selector_controls,
            2,
            "embed.html must expose interactive level/onderdeel/week selector controls",
        )

        updated_snippet = initial_snippet
        for idx in range(selects.count()):
            sel = selects.nth(idx)
            if not sel.is_visible() or not sel.is_enabled():
                continue
            alt_val = sel.evaluate(
                """el => {
                  const cur = el.value;
                  for (const opt of Array.from(el.options)) {
                    if (!opt.disabled && opt.value && opt.value !== cur) return opt.value;
                  }
                  return null;
                }"""
            )
            if alt_val is not None:
                sel.select_option(alt_val)
                candidate = _read_snippet()
                if candidate != initial_snippet:
                    updated_snippet = candidate
                    break

        if updated_snippet == initial_snippet:
            for idx in range(btn_selectors.count()):
                ctrl = btn_selectors.nth(idx)
                if not ctrl.is_visible() or not ctrl.is_enabled():
                    continue
                if ctrl.get_attribute("aria-selected") == "true":
                    continue
                ctrl.click()
                candidate = _read_snippet()
                if candidate != initial_snippet:
                    updated_snippet = candidate
                    break

        self.assertNotEqual(
            updated_snippet,
            initial_snippet,
            "Changing a selector on embed.html must dynamically update [data-output='embed-code']",
        )
        updated_src = _assert_valid_iframe_snippet(updated_snippet)
        self.assertNotEqual(updated_src, initial_src)

        copy_btn.click()
        copied = page.evaluate(
            "() => ({ calls: window.__o365CopyCalls || 0, text: window.__o365CopiedText })"
        )
        self.assertGreaterEqual(
            copied["calls"], 1, "[data-action='copy-embed'] must invoke clipboard/copy"
        )
        self.assertEqual(
            (copied["text"] or "").strip(),
            updated_snippet,
            "Copied embed text must match the updated [data-output='embed-code'] snippet",
        )
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F14 — SafeStorage Persistence, >=80% PDF Certificate & Passport
# ---------------------------------------------------------------------------


class TestF14PersistenceCertificatePassport(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F14 (Storage, Certificate, Passport)."""

    def test_f14_safestorage_crud_prefix_and_reload_persistence(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        res = page.evaluate(
            """(prefix) => {
              const ss = window.O365 && window.O365.SafeStorage;
              if (!ss) return null;
              ss.remove('e2e_probe');
              const missingVal = ss.get('e2e_missing', 'fallback');
              ss.set('e2e_probe', { score: 95, ok: true });
              const readBack = ss.get('e2e_probe', null);
              const keys = [];
              for (let i = 0; i < window.localStorage.length; i += 1) {
                keys.push(window.localStorage.key(i));
              }
              return {
                persistent: ss.isPersistent(),
                missingVal,
                readBack,
                hasPrefixedKey: keys.some(k => k && k.startsWith(prefix) && k.includes('e2e_probe')),
                hasUnprefixedKey: keys.includes('e2e_probe'),
              };
            }""",
            STORAGE_PREFIX,
        )
        self.assertIsNotNone(res, "window.O365.SafeStorage must exist")
        self.assertIs(res["persistent"], True)
        self.assertEqual(res["missingVal"], "fallback")
        self.assertEqual(res["readBack"], {"score": 95, "ok": True})
        self.assertTrue(
            res["hasPrefixedKey"], f"SafeStorage must store under prefix {STORAGE_PREFIX!r}"
        )
        self.assertFalse(res["hasUnprefixedKey"], "SafeStorage must not write unprefixed keys")

        page.reload(wait_until="load")
        after_reload = page.evaluate(
            """() => {
              const ss = window.O365.SafeStorage;
              const persisted = ss.get('e2e_probe', null);
              ss.remove('e2e_probe');
              const removed = ss.get('e2e_probe', 'gone');
              return { persisted, removed };
            }"""
        )
        self.assertEqual(after_reload["persisted"], {"score": 95, "ok": True})
        self.assertEqual(after_reload["removed"], "gone")
        self.assert_no_runtime_errors(probe)

    def test_f14_safestorage_lesson_module_level_stats_and_reset(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        stats = page.evaluate(
            """() => {
              const ss = window.O365.SafeStorage;
              ss.resetAll();
              const scores = [80, 85, 90, 95, 100];
              scores.forEach((sc, idx) => {
                ss.saveLessonResult(`n2-word-w${idx + 1}`, {
                  score: sc,
                  passed: true,
                  errors: 0,
                  completedMissions: 3,
                  totalMissions: 3,
                  timestamp: Date.now(),
                });
              });
              for (let w = 1; w <= 5; w += 1) {
                ss.saveLessonResult(`n1-basis-w${w}`, {
                  score: 90,
                  passed: true,
                  errors: 0,
                  completedMissions: 3,
                  totalMissions: 3,
                  timestamp: Date.now(),
                });
              }
              return {
                w5: ss.getLessonResult('n2-word-w5'),
                modWord: ss.getModuleStats(2, 'word'),
                lvl2: ss.getLevelStats(2),
                modN1: ss.getModuleStats(1, 'basis'),
                lvl1: ss.getLevelStats(1),
                allKeys: Object.keys(ss.getAllResults()),
              };
            }"""
        )
        self.assertEqual(stats["w5"]["score"], 100)
        self.assertIs(stats["w5"]["passed"], True)
        self.assertEqual(stats["modWord"]["total"], 5)
        self.assertEqual(stats["modWord"]["completed"], 5)
        self.assertEqual(stats["modWord"]["passed"], 5)
        self.assertAlmostEqual(float(stats["modWord"]["avgScore"]), 90.0, delta=0.5)
        self.assertIs(stats["modWord"]["certificateReady"], True)
        self.assertEqual(stats["lvl2"]["total"], 40)
        self.assertEqual(stats["lvl2"]["completed"], 5)
        self.assertEqual(stats["lvl2"]["passed"], 5)
        self.assertEqual(stats["lvl1"]["total"], 5)
        self.assertEqual(stats["lvl1"]["completed"], 5)
        self.assertEqual(stats["lvl1"]["passed"], 5)
        self.assertIs(stats["modN1"]["certificateReady"], True)
        for w in WEEKS:
            self.assertIn(f"n2-word-w{w}", stats["allKeys"])

        page.reload(wait_until="load")
        post = page.evaluate(
            """() => {
              const ss = window.O365.SafeStorage;
              const beforeReset = ss.getModuleStats(2, 'word').completed;
              ss.resetAll();
              return {
                beforeReset,
                afterAll: ss.getAllResults(),
                afterW5: ss.getLessonResult('n2-word-w5'),
              };
            }"""
        )
        self.assertEqual(post["beforeReset"], 5)
        self.assertEqual(post["afterAll"], {})
        self.assertIsNone(post["afterW5"])
        self.assert_no_runtime_errors(probe)

    def test_f14_student_name_persists_across_portal_and_lesson(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        inp = page.locator("#student-name-input").first
        self.assertTrue(inp.is_visible())
        inp.fill("Fatima El-Amrani")
        inp.dispatch_event("change")
        inp.blur()
        self.assertEqual(
            page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
            "Fatima El-Amrani",
        )

        page.reload(wait_until="load")
        self.assertEqual(page.locator("#student-name-input").first.input_value(), "Fatima El-Amrani")
        self.assertEqual(
            page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
            "Fatima El-Amrani",
        )

        page.goto(self.get_server().url_for("les.html", query="id=n1-basis-w1"), wait_until="load")
        _wait_for_lesson_mounted(self, page, probe, "n1-basis-w1", expected_engine="onedrive")
        self.assertEqual(
            page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
            "Fatima El-Amrani",
        )
        self.assert_no_runtime_errors(probe)

    def test_f14_certificate_unlocks_at_ge_80_with_rocva_svg_logo(self) -> None:
        combined_init = _MOUNT_SPY_INIT_SCRIPT + "\n" + PRINT_STUB_INIT_SCRIPT
        probe = self.open_page(
            "les.html", query="id=n1-basis-w1", viewport="desktop", init_script=combined_init
        )
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n1-basis-w1", expected_engine="onedrive"
        )
        _assert_certificate_initially_locked(self, page)

        _complete_all_missions_via_mount_spy(self, page, probe, lesson)

        cert = page.locator('[data-panel="certificate"]').first
        cert.wait_for(state="visible", timeout=8000)
        self.assertTrue(cert.is_visible())

        svg_box = page.locator('[data-panel="certificate"] svg').first.bounding_box()
        self.assertIsNotNone(svg_box, "Certificate must display inline ROCvA <svg> logo")
        assert svg_box is not None
        self.assertGreater(svg_box["width"], 0)
        self.assertGreater(svg_box["height"], 0)

        self.assertTrue(
            page.locator('[data-input="cert-student-name"]').first.is_visible(),
            "[data-input='cert-student-name'] must be visible on certificate",
        )
        self.assertTrue(
            page.locator('[data-action="print-certificate"]').first.is_visible(),
            "[data-action='print-certificate'] must be visible on certificate",
        )
        cert_text = cert.inner_text()
        self.assertRegex(cert_text, r"(?:%|8\d|9\d|100)")
        self.assertRegex(cert_text, r"\b20\d{2}\b|\d{1,2}[-/.]\d{1,2}")

        saved = page.evaluate(
            "() => window.O365.SafeStorage.getLessonResult('n1-basis-w1')"
        )
        self.assertIsNotNone(saved, "Completed lesson result must be saved in SafeStorage")
        self.assertIs(saved["passed"], True)
        self.assertGreaterEqual(saved["score"], PASS_THRESHOLD_PERCENT)
        self.assert_no_runtime_errors(probe)

    def test_f14_print_certificate_invokes_window_print_stub(self) -> None:
        combined_init = _MOUNT_SPY_INIT_SCRIPT + "\n" + PRINT_STUB_INIT_SCRIPT
        probe = self.open_page(
            "les.html", query="id=n2-word-w5", viewport="desktop", init_script=combined_init
        )
        page = probe.page
        lesson = _wait_for_lesson_mounted(
            self, page, probe, "n2-word-w5", expected_engine="word"
        )
        _complete_all_missions_via_mount_spy(self, page, probe, lesson)

        cert = page.locator('[data-panel="certificate"]').first
        cert.wait_for(state="visible", timeout=8000)
        name_inp = page.locator('[data-input="cert-student-name"]').first
        name_inp.fill("Jayden van Dijk")
        name_inp.dispatch_event("change")
        name_inp.blur()
        self.assertEqual(name_inp.input_value(), "Jayden van Dijk")

        self.assertEqual(page.evaluate("() => window.__o365PrintCalls"), 0)
        page.locator('[data-action="print-certificate"]').first.click()
        self.assertGreaterEqual(
            page.evaluate("() => window.__o365PrintCalls"),
            1,
            "[data-action='print-certificate'] must invoke window.print()",
        )
        self.assert_no_runtime_errors(probe)

    def test_f14_print_passport_on_portal_invokes_window_print(self) -> None:
        probe = self.open_page(
            "index.html", viewport="desktop", init_script=PRINT_STUB_INIT_SCRIPT
        )
        self.assert_no_runtime_errors(probe)
        page = probe.page

        inp = page.locator("#student-name-input").first
        inp.fill("Sanne Bakker")
        inp.dispatch_event("change")
        page.evaluate(
            """() => window.O365.SafeStorage.saveLessonResult('n1-basis-w1', {
              score: 100,
              passed: true,
              errors: 0,
              completedMissions: 3,
              totalMissions: 3,
              timestamp: Date.now(),
            })"""
        )
        self.assertEqual(page.evaluate("() => window.__o365PrintCalls"), 0)
        _trigger_passport_print(self, page, probe)

        css_dir = self.site_root() / "css"
        self.assertTrue(css_dir.is_dir(), "css/ directory must exist")
        css_files = sorted(css_dir.glob("*.css"))
        self.assertGreaterEqual(len(css_files), 1)
        has_media_print = any(
            "@media print" in path.read_text(encoding="utf-8").lower()
            for path in css_files
        )
        self.assertTrue(
            has_media_print, "At least one css/*.css stylesheet must define @media print"
        )


# ---------------------------------------------------------------------------
# Feature F15 — Offline file:// Compatibility, Zero-CDN & Teacher Guide
# ---------------------------------------------------------------------------


class TestF15OfflineZeroCdnTeacherGuide(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F15 (Offline, Zero-CDN, Docent)."""

    def test_f15_repo_hygiene_nojekyll_gitignore_and_dutch_readme(self) -> None:
        self.assert_file_exists(".nojekyll")
        gitignore = self.read_site_file(".gitignore")
        gi_lines = {
            line.strip()
            for line in gitignore.splitlines()
            if line.strip() and not line.strip().startswith("#")
        }
        self.assertTrue(
            any(line in {".agents", ".agents/", "/.agents", "/.agents/"} for line in gi_lines),
            f".gitignore must exclude .agents/: {sorted(gi_lines)}",
        )
        self.assertTrue(
            any("__pycache__" in line for line in gi_lines),
            ".gitignore must exclude __pycache__/",
        )
        self.assertTrue(
            any(".pytest_cache" in line for line in gi_lines),
            ".gitignore must exclude .pytest_cache/",
        )

        readme = self.read_site_file("README.md")
        self.assertGreaterEqual(len(readme.strip()), 200, "README.md is too short")
        readme_lower = readme.lower()
        self.assertIn("mbo", readme_lower)
        self.assertTrue(
            "microsoft 365" in readme_lower or "office 365" in readme_lower,
            "README.md must mention Microsoft 365 / Office 365",
        )
        self.assert_no_placeholder_text(readme, source_label="README.md", is_html=False)

    def test_f15_zero_external_cdns_and_relative_paths_across_site(self) -> None:
        html_targets = (
            *HUB_PAGES,
            "lessen/niveau-1/week-1.html",
            "lessen/niveau-2/word/week-1.html",
            "lessen/niveau-3/excel/week-3.html",
            "lessen/niveau-4/veilig-ai/week-5.html",
        )
        for rel in html_targets:
            html = self.read_site_file(rel)
            self.assert_no_external_cdns(html, source_label=rel)
            self.assert_relative_asset_paths(html, source_label=rel)

        css_dir = self.site_root() / "css"
        self.assertTrue(css_dir.is_dir(), "css/ directory must exist")
        css_files = sorted(css_dir.glob("*.css"))
        self.assertGreaterEqual(len(css_files), 3, "Expected >=3 CSS files under css/")
        for css_path in css_files:
            rel_css = css_path.relative_to(self.site_root()).as_posix()
            css_text = css_path.read_text(encoding="utf-8")
            self.assertEqual(
                find_external_cdns_in_css(css_text),
                [],
                f"{rel_css} must not reference external CDN URLs",
            )
            self.assertEqual(
                find_non_relative_asset_paths_in_css(css_text),
                [],
                f"{rel_css} must use strictly relative asset paths",
            )

    def test_f15_classic_scripts_no_es_modules_or_local_fetch(self) -> None:
        html_targets = (
            *HUB_PAGES,
            "lessen/niveau-1/week-1.html",
            "lessen/niveau-2/excel/week-1.html",
            "lessen/niveau-4/teams/week-5.html",
        )
        for rel in html_targets:
            html = self.read_site_file(rel)
            self.assertFalse(
                parse_html(html).has_module_script,
                f"{rel} must not use <script type='module'>",
            )
            self.assert_no_module_or_local_fetch(html, source_label=rel, is_html=True)

        core_js = (
            "js/storage.js",
            "js/curriculum-index.js",
            "js/game-core.js",
            "js/portal.js",
            "assets/rocva-icons.js",
        )
        engine_js = sorted(
            {script for scripts in ENGINE_SCRIPTS.values() for script in scripts}
        )
        self.assertGreaterEqual(len(engine_js), 8)
        for rel_js in (*core_js, *engine_js):
            js_text = self.read_site_file(rel_js)
            self.assert_no_module_or_local_fetch(
                js_text, source_label=rel_js, is_html=False
            )

    def test_f15_offline_file_protocol_opens_hub_and_locked_lessons(self) -> None:
        with self.open_file_url("index.html", viewport="desktop") as probe:
            self.assertTrue(probe.url.startswith("file://"))
            self.assert_no_runtime_errors(probe)
            for lvl in MBO_LEVELS:
                self.assertTrue(
                    probe.page.locator(f'[data-level="{lvl}"][role="tab"]').first.is_visible()
                )

        for hub in ("docent.html", "embed.html"):
            with self.subTest(hub=hub), self.open_file_url(hub, viewport="desktop") as probe:
                self.assertTrue(probe.url.startswith("file://"))
                self.assert_no_runtime_errors(probe)

        with self.open_file_url("les.html", query="id=n1-basis-w1", viewport="desktop") as probe:
            self.assertTrue(probe.url.startswith("file://"))
            _wait_for_lesson_mounted(
                self, probe.page, probe, "n1-basis-w1", expected_engine="onedrive"
            )
            self.assert_no_passive_quiz_only(
                probe.page, '[data-simulator-engine="onedrive"]'
            )

        for rel_locked, lid, eng in (
            ("lessen/niveau-1/week-1.html", "n1-basis-w1", "onedrive"),
            ("lessen/niveau-2/word/week-1.html", "n2-word-w1", "word"),
        ):
            with self.subTest(locked=rel_locked), self.open_file_url(
                rel_locked, viewport="desktop"
            ) as probe:
                self.assertTrue(probe.url.startswith("file://"))
                _wait_for_lesson_mounted(
                    self, probe.page, probe, lid, expected_engine=eng
                )
                self.assert_no_passive_quiz_only(
                    probe.page, f'[data-simulator-engine="{eng}"]'
                )

    def test_f15_teacher_guide_covers_125_lessons_mos_and_digcomp(self) -> None:
        probe = self.open_page("docent.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        def _extract_visible_lesson_ids_and_rows() -> dict[str, Any]:
            return page.evaluate(
                r"""(allIds) => {
                  const validSet = new Set(allIds);
                  const foundIds = new Set();
                  const isVis = (el) => {
                    const r = el.getBoundingClientRect();
                    if (r.width <= 0 || r.height <= 0) return false;
                    return typeof el.checkVisibility === 'function'
                      ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                      : window.getComputedStyle(el).display !== 'none';
                  };
                  const addIfValid = (id) => {
                    if (id && validSet.has(id)) foundIds.add(id);
                  };
                  const n1PathRe = /lessen\/niveau-1\/week-([1-5])\.html/i;
                  const n24PathRe = /lessen\/niveau-([2-4])\/([a-z-]+)\/week-([1-5])\.html/i;
                  const idParamRe = /[?&]id=(n[1-4]-[a-z-]+-w[1-5])\b/i;
                  const idTextRe = /\b(n[1-4]-[a-z-]+-w[1-5])\b/gi;

                  for (const el of document.querySelectorAll('[data-lesson-id], [data-lesson-link], a[href]')) {
                    if (!isVis(el)) continue;
                    addIfValid((el.getAttribute('data-lesson-id') || '').trim());
                    addIfValid((el.getAttribute('data-lesson-link') || '').trim());
                    const href = (el.getAttribute('href') || '').trim();
                    const pm = idParamRe.exec(href);
                    if (pm) addIfValid(pm[1]);
                    const m1 = n1PathRe.exec(href);
                    if (m1) addIfValid(`n1-basis-w${m1[1]}`);
                    const m24 = n24PathRe.exec(href);
                    if (m24) addIfValid(`n${m24[1]}-${m24[2]}-w${m24[3]}`);
                  }
                  const main = document.querySelector('main') || document.body;
                  const text = main.innerText || '';
                  for (const m of text.matchAll(idTextRe)) {
                    addIfValid(m[1]);
                  }
                  const rowKeys = new Set();
                  for (const row of main.querySelectorAll('tbody tr, [data-lesson-id], article')) {
                    if (!isVis(row)) continue;
                    const t = (row.innerText || '').trim();
                    if (t.length >= 10) rowKeys.add(t);
                  }
                  return {
                    ids: Array.from(foundIds),
                    rowKeys: Array.from(rowKeys),
                    text,
                  };
                }""",
                list(ALL_LESSON_IDS),
            )

        collected_ids: set[str] = set()
        collected_rows: set[str] = set()
        text_chunks: list[str] = []

        snap = _extract_visible_lesson_ids_and_rows()
        collected_ids.update(snap["ids"])
        collected_rows.update(snap["rowKeys"])
        text_chunks.append(snap["text"])

        # If docent.html renders per-level by default, walk levels 1..4
        if len(collected_ids) < 125 and len(collected_rows) < 125:
            lvl_select = page.evaluate(
                """() => {
                  const sels = Array.from(document.querySelectorAll('select'));
                  for (let i = 0; i < sels.length; i += 1) {
                    const opts = Array.from(sels[i].options).map(o => `${o.value} ${o.textContent}`.toLowerCase());
                    if (['1','2','3','4'].every(n => opts.some(t => t.includes(n)))) return i;
                  }
                  return -1;
                }"""
            )
            if lvl_select >= 0:
                sel_loc = page.locator("select").nth(lvl_select)
                for lvl in MBO_LEVELS:
                    opt_val = sel_loc.evaluate(
                        """(el, n) => {
                          for (const o of Array.from(el.options)) {
                            const v = (o.value || '').trim();
                            const t = (o.textContent || '').toLowerCase();
                            if (v === String(n) || t.includes('niveau ' + n)) return o.value;
                          }
                          return null;
                        }""",
                        lvl,
                    )
                    if opt_val is not None:
                        sel_loc.select_option(opt_val)
                        s = _extract_visible_lesson_ids_and_rows()
                        collected_ids.update(s["ids"])
                        collected_rows.update(s["rowKeys"])
                        text_chunks.append(s["text"])
            else:
                for lvl in MBO_LEVELS:
                    btn = page.locator(f'[data-level="{lvl}"]').first
                    if btn.count() > 0 and btn.is_visible():
                        btn.click()
                        s = _extract_visible_lesson_ids_and_rows()
                        collected_ids.update(s["ids"])
                        collected_rows.update(s["rowKeys"])
                        text_chunks.append(s["text"])

        distinct_count = max(len(collected_ids), len(collected_rows))
        self.assertGreaterEqual(
            distinct_count,
            125,
            f"docent.html must present all 125 lessons (found ids={len(collected_ids)}, rows={len(collected_rows)})",
        )

        combined_text = "\n".join(text_chunks)
        self.assertIn("90", combined_text, "docent.html must show 90-minute lesson duration")
        for mos_code in ("MO-110", "MO-210", "MO-310", "MO-400"):
            self.assertIn(mos_code, combined_text, f"docent.html must cite {mos_code}")
        self.assertTrue(
            "digcomp" in combined_text.lower() or "mbo raad" in combined_text.lower(),
            "docent.html must reference DigComp / MBO Raad alignment",
        )

        html = page.content()
        self.assert_no_nvt_digcomp_codes(html, source_label="docent.html")
        self.assert_no_eu_emblem(html, source_label="docent.html")
        self.assert_no_placeholder_text(html, source_label="docent.html")
        self.assert_no_runtime_errors(probe)

    def test_f15_teacher_guide_filters_by_level_and_onderdeel(self) -> None:
        probe = self.open_page("docent.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        filters = page.evaluate(
            """() => {
              const isVis = (el) => {
                const r = el.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) return false;
                return typeof el.checkVisibility === 'function'
                  ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                  : window.getComputedStyle(el).display !== 'none';
              };
              const selects = Array.from(document.querySelectorAll('select'));
              let levelSelectIdx = -1;
              let onderdeelSelectIdx = -1;
              selects.forEach((sel, idx) => {
                if (!isVis(sel)) return;
                const opts = Array.from(sel.options).map(o => `${o.value} ${o.textContent}`.toLowerCase());
                if (levelSelectIdx < 0 && ['1', '2', '3', '4'].every(n => opts.some(t => t.includes(n)))) {
                  levelSelectIdx = idx;
                } else if (onderdeelSelectIdx < 0 && ['word', 'excel', 'teams'].every(s => opts.some(t => t.includes(s)))) {
                  onderdeelSelectIdx = idx;
                }
              });
              const levelBtns = Array.from(document.querySelectorAll('[data-level]')).filter(isVis).length;
              const onderdeelBtns = Array.from(document.querySelectorAll('[data-onderdeel]')).filter(
                el => isVis(el) && (el.tagName === 'BUTTON' || el.getAttribute('role') === 'tab' || el.getAttribute('role') === 'button')
              ).length;
              return { levelSelectIdx, onderdeelSelectIdx, levelBtns, onderdeelBtns };
            }"""
        )
        has_level_filter = filters["levelSelectIdx"] >= 0 or filters["levelBtns"] >= 4
        has_onderdeel_filter = (
            filters["onderdeelSelectIdx"] >= 0 or filters["onderdeelBtns"] >= 4
        )
        self.assertTrue(
            has_level_filter, f"docent.html must expose a visible level filter: {filters}"
        )
        self.assertTrue(
            has_onderdeel_filter,
            f"docent.html must expose a visible onderdeel filter: {filters}",
        )

        def _count_visible_lessons() -> tuple[int, str]:
            info = page.evaluate(
                """() => {
                  const isVis = (el) => {
                    const r = el.getBoundingClientRect();
                    if (r.width <= 0 || r.height <= 0) return false;
                    return typeof el.checkVisibility === 'function'
                      ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                      : window.getComputedStyle(el).display !== 'none';
                  };
                  const main = document.querySelector('main') || document.body;
                  const candidates = [
                    Array.from(main.querySelectorAll('[data-lesson-id]')).filter(isVis),
                    Array.from(main.querySelectorAll('tbody tr')).filter(isVis),
                    Array.from(main.querySelectorAll('article')).filter(isVis),
                  ];
                  const items = candidates.find(arr => arr.length > 0) || [];
                  return {
                    count: items.length,
                    text: items.map(el => (el.innerText || '').trim()).join('\\n'),
                  };
                }"""
            )
            return int(info["count"]), str(info["text"])

        def _select_level(lvl: int) -> None:
            if filters["levelSelectIdx"] >= 0:
                sel = page.locator("select").nth(filters["levelSelectIdx"])
                val = sel.evaluate(
                    """(el, n) => {
                      for (const o of Array.from(el.options)) {
                        if ((o.value || '').trim() === String(n) || (o.textContent || '').toLowerCase().includes('niveau ' + n)) {
                          return o.value;
                        }
                      }
                      return null;
                    }""",
                    lvl,
                )
                self.assertIsNotNone(val, f"Level {lvl} option not found in level filter")
                sel.select_option(val)
            else:
                page.locator(f'[data-level="{lvl}"]').first.click()

        def _select_onderdeel(slug: str, label: str) -> None:
            if filters["onderdeelSelectIdx"] >= 0:
                sel = page.locator("select").nth(filters["onderdeelSelectIdx"])
                val = sel.evaluate(
                    """(el, args) => {
                      for (const o of Array.from(el.options)) {
                        const v = (o.value || '').trim().toLowerCase();
                        const t = (o.textContent || '').toLowerCase();
                        if (v === args.slug || t.includes(args.label.toLowerCase())) return o.value;
                      }
                      return null;
                    }""",
                    {"slug": slug, "label": label},
                )
                self.assertIsNotNone(val, f"Onderdeel {slug!r} option not found in filter")
                sel.select_option(val)
            else:
                page.locator(f'button[data-onderdeel="{slug}"], [role="tab"][data-onderdeel="{slug}"]').first.click()

        _select_level(1)
        n1_count, n1_text = _count_visible_lessons()
        self.assertEqual(n1_count, 5, f"Niveau 1 filter should show 5 lessons, got {n1_count}")
        self.assertTrue(
            "basis" in n1_text.lower() or "niveau 1" in n1_text.lower() or "n1-basis" in n1_text.lower()
        )

        _select_level(2)
        n2_count, _ = _count_visible_lessons()
        self.assertGreaterEqual(n2_count, 40, f"Niveau 2 filter should show 40 lessons, got {n2_count}")

        _select_onderdeel("word", "Microsoft Word")
        word_count, word_text = _count_visible_lessons()
        self.assertEqual(
            word_count, 5, f"Niveau 2 + Word filter should show 5 lessons, got {word_count}"
        )
        self.assertIn("word", word_text.lower())
        self.assertNotIn("n2-teams-w1", word_text.lower())
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F16 — Responsive Layout, Touch/Keyboard Accessibility & ROCvA Branding
# ---------------------------------------------------------------------------


class TestF16ResponsiveAccessibilityBranding(E2ETestCase):
    """Tier 1 nominal contract tests for Feature F16 (Responsive, A11y, Branding)."""

    def test_f16_dutch_lang_and_semantic_landmarks_on_hub_pages(self) -> None:
        targets = (
            ("index.html", ""),
            ("docent.html", ""),
            ("embed.html", ""),
            ("les.html", "id=n1-basis-w1"),
        )
        for rel, query in targets:
            with self.subTest(page=rel, query=query), self.open_page(
                rel, query=query, viewport="desktop"
            ) as probe:
                page = probe.page
                if rel == "les.html":
                    _wait_for_lesson_mounted(
                        self, page, probe, "n1-basis-w1", expected_engine="onedrive"
                    )
                else:
                    self.assert_no_runtime_errors(probe)

                lang = page.evaluate(
                    "() => (document.documentElement.lang || '').trim().toLowerCase()"
                )
                self.assertEqual(lang, "nl", f"{rel} must set lang='nl'")
                for landmark in ("header", "nav", "main", "h1"):
                    self.assertTrue(
                        page.locator(landmark).first.is_visible(),
                        f"{rel} must display visible <{landmark}>",
                    )
                self.assertTrue(page.locator("h1").first.inner_text().strip())

                dup_ids: list[str] = page.evaluate(
                    """() => {
                      const seen = new Set();
                      const dups = new Set();
                      for (const el of document.querySelectorAll('[id]')) {
                        const id = el.id;
                        if (!id) continue;
                        if (seen.has(id)) dups.add(id);
                        seen.add(id);
                      }
                      return Array.from(dups);
                    }"""
                )
                self.assertEqual(dup_ids, [], f"{rel} has duplicate DOM IDs: {dup_ids}")

    def test_f16_rocva_palette_tokens_and_computed_styles(self) -> None:
        tokens_css = self.read_site_file("css/tokens.css")
        for token_name, color_key in (
            ("--roc-red", "red"),
            ("--roc-anthracite", "anthracite"),
            ("--roc-bg", "bg"),
        ):
            expected_hex = ROC_COLORS[color_key]
            pattern = re.compile(
                rf"{re.escape(token_name)}\s*:\s*{re.escape(expected_hex)}\b",
                re.IGNORECASE,
            )
            self.assertIsNotNone(
                pattern.search(tokens_css),
                f"css/tokens.css must define {token_name}: {expected_hex}",
            )

        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        page = probe.page

        computed_vars: dict[str, str] = page.evaluate(
            """() => {
              const st = window.getComputedStyle(document.documentElement);
              return {
                red: st.getPropertyValue('--roc-red').trim().toUpperCase(),
                anthracite: st.getPropertyValue('--roc-anthracite').trim().toUpperCase(),
                bg: st.getPropertyValue('--roc-bg').trim().toUpperCase(),
              };
            }"""
        )
        self.assertEqual(computed_vars["red"], ROC_COLORS["red"])
        self.assertEqual(computed_vars["anthracite"], ROC_COLORS["anthracite"])
        self.assertEqual(computed_vars["bg"], ROC_COLORS["bg"])

        expected_rgbs = {hex_to_rgb(c).lower(): c for c in ROC_PRIMARY_COLORS}
        painted_colors: list[str] = page.evaluate(
            """() => {
              const found = new Set();
              const norm = (v) => (v || '').trim().toLowerCase();
              for (const el of document.querySelectorAll('body, body *')) {
                const r = el.getBoundingClientRect();
                if (r.width <= 0 || r.height <= 0) continue;
                const st = window.getComputedStyle(el);
                for (const prop of [
                  'backgroundColor', 'color',
                  'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor',
                  'outlineColor', 'fill', 'stroke',
                ]) {
                  if (st[prop]) found.add(norm(st[prop]));
                }
                for (const attr of ['fill', 'stroke']) {
                  const av = el.getAttribute(attr);
                  if (av) found.add(norm(av));
                }
              }
              return Array.from(found);
            }"""
        )
        painted_set = set(painted_colors)
        for rgb_str, hex_code in expected_rgbs.items():
            self.assertTrue(
                rgb_str in painted_set or hex_code.lower() in painted_set,
                f"index.html computed styles must actively apply ROCvA color {hex_code} ({rgb_str})",
            )

    def test_f16_inline_svg_rocva_logo_bridge_copy_and_no_eu_emblem(self) -> None:
        for rel in ("index.html", "docent.html", "embed.html"):
            with self.subTest(page=rel), self.open_page(rel, viewport="desktop") as probe:
                self.assert_no_runtime_errors(probe)
                page = probe.page
                svg_box = page.locator("header svg").first.bounding_box()
                self.assertIsNotNone(
                    svg_box, f"{rel} must render a visible inline <svg> logo in <header>"
                )
                assert svg_box is not None
                self.assertGreater(svg_box["width"], 0)
                self.assertGreater(svg_box["height"], 0)

                ext_imgs = page.evaluate(
                    """() => Array.from(document.querySelectorAll('img[src]'))
                      .map(i => i.getAttribute('src') || '')
                      .filter(s => /^(?:https?:)?\\/\\//i.test(s.trim()))"""
                )
                self.assertEqual(ext_imgs, [], f"{rel} must not use external <img> logos")
                self.assert_no_eu_emblem(page.content(), source_label=rel)

                if rel == "index.html":
                    body_text = page.locator("body").inner_text().lower()
                    self.assertIn("microsoft 365", body_text)
                    self.assertIn("office 365", body_text)

    def test_f16_zero_horizontal_overflow_desktop_and_canvas_viewports(self) -> None:
        pages = (
            ("index.html", "", None),
            ("docent.html", "", None),
            ("embed.html", "", None),
            ("les.html", "id=n2-excel-w1", ("n2-excel-w1", "excel")),
            ("lessen/niveau-1/week-1.html", "", ("n1-basis-w1", "onedrive")),
        )
        for vp in ("desktop", "canvas"):
            for rel, query, wait_spec in pages:
                with self.subTest(viewport=vp, page=rel), self.open_page(
                    rel, query=query, viewport=vp
                ) as probe:
                    if wait_spec is not None:
                        _wait_for_lesson_mounted(
                            self,
                            probe.page,
                            probe,
                            wait_spec[0],
                            expected_engine=wait_spec[1],
                        )
                    else:
                        self.assert_no_runtime_errors(probe)
                    self.assert_no_horizontal_overflow(probe.page, tolerance_px=1)

    def test_f16_touch_targets_min_44px_across_portal_embed_and_shell(self) -> None:
        for vp in ("desktop", "canvas"):
            with self.subTest(page="index.html", viewport=vp), self.open_page(
                "index.html", viewport=vp
            ) as probe:
                self.assert_no_runtime_errors(probe)
                self.assert_touch_targets_min_size(
                    probe.page,
                    '[data-level][role="tab"], [data-action="print-passport"], [data-lesson-link]',
                    min_px=44,
                    min_count=6,
                )

        with self.open_page("embed.html", viewport="desktop") as probe:
            self.assert_no_runtime_errors(probe)
            self.assert_touch_targets_min_size(
                probe.page,
                '[data-action="copy-embed"], select, button',
                min_px=44,
                min_count=1,
            )

        with self.open_page("les.html", query="id=n2-word-w1", viewport="canvas") as probe:
            _wait_for_lesson_mounted(
                self, probe.page, probe, "n2-word-w1", expected_engine="word"
            )
            self.assert_touch_targets_min_size(
                probe.page,
                (
                    '[data-action="toggle-lesplan"], [data-action="toggle-spiekbriefje"], '
                    '[data-action="reset-mission"], [data-action="toggle-fullscreen"], '
                    "[data-mission-tab]"
                ),
                min_px=44,
                min_count=5,
            )

    def test_f16_keyboard_tab_navigation_and_enter_activation(self) -> None:
        with self.open_page("index.html", viewport="desktop") as probe:
            self.assert_no_runtime_errors(probe)
            page = probe.page
            focused_signatures: set[str] = set()
            for _ in range(8):
                page.keyboard.press("Tab")
                sig = page.evaluate(
                    """() => {
                      const el = document.activeElement;
                      if (!el || el === document.body || el === document.documentElement) return '';
                      return `${el.tagName}:${el.id}:${el.getAttribute('data-level') || ''}:${(el.textContent || '').trim().slice(0, 20)}`;
                    }"""
                )
                if sig:
                    focused_signatures.add(sig)
            self.assertGreaterEqual(
                len(focused_signatures),
                4,
                f"Tab navigation on index.html should reach >=4 controls, got {focused_signatures}",
            )

            tab2 = page.locator('[data-level="2"][role="tab"]').first
            tab2.focus()
            page.keyboard.press("Enter")
            self.assertEqual(tab2.get_attribute("aria-selected"), "true")
            n2_cards = page.evaluate(
                """() => Array.from(document.querySelectorAll('[data-level="2"][data-onderdeel]'))
                  .filter(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0).length"""
            )
            self.assertEqual(n2_cards, 8)
            self.assert_no_runtime_errors(probe)

        with self.open_page("les.html", query="id=n1-basis-w1", viewport="desktop") as probe:
            page = probe.page
            _wait_for_lesson_mounted(
                self, page, probe, "n1-basis-w1", expected_engine="onedrive"
            )
            toggle = page.locator('[data-action="toggle-lesplan"]').first
            panel = page.locator('[data-panel="lesplan"]').first
            v0 = panel.is_visible()
            toggle.focus()
            page.keyboard.press("Enter")
            v1 = panel.is_visible()
            self.assertNotEqual(
                v1, v0, "Pressing Enter on toggle-lesplan must toggle lesplan visibility"
            )
            if not v1:
                page.keyboard.press("Enter")
                self.assertTrue(panel.is_visible())
            self.assertIn("90", panel.inner_text())
            self.assert_no_runtime_errors(probe)
