"""Tier 2 Boundary Value Analysis (BVA) & Negative/Error-Path E2E Tests.

Opaque-box test suite verifying boundary values, off-by-one thresholds, malformed
inputs, error-handling paths, isolation guarantees, and compliance invariants
across all 16 canonical user-facing features (F01-F16) of Office 365
(Microsoft 365) Studentvaardigheden — MBO Niveaus 1-4.

Design invariants:
- Strictly opaque-box: relies ONLY on contracted URLs, LessonDefinition fields
  (PROJECT.md §3), window.O365 public symbols (PROJECT.md §2, §4, §5), and
  PROJECT.md §7 DOM hooks.
- Lazy Playwright import: Playwright is NEVER imported at module import time.
- Dynamic site root: ALL file reads and navigations resolve through
  ``self.site_root()`` so ``--root <dir>`` works on mock sites and final builds.
- Zero skips, zero expectedFailure bypasses, zero vacuous pass-throughs.
- 96 distinct ``unittest`` test methods (exact 6 per feature across F01-F16).
"""

from __future__ import annotations

import re
import sys
from pathlib import Path
from typing import TYPE_CHECKING, Any

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e.harness import (
    ACTIVE_DIGCOMP_CODES,
    ALL_ENGINES,
    ALL_LESSON_IDS,
    APP_ACCENT_COLORS,
    CANONICAL_ONDERDELEN,
    ENGINE_SCRIPTS,
    EXAM_WEEK,
    EXCEL_ERROR_CODES,
    EXCEL_NL_TO_CANONICAL,
    HUB_PAGES,
    LESSON_DURATION_MINUTES,
    LESSON_ID_TO_LOCKED_PATH,
    LOCKED_HTML_PATHS,
    MODULE_DATA_FILES,
    N1_LESSON_ENGINES,
    NVT_DIGCOMP_CODES,
    ONDERDEEL_TO_ENGINE,
    PASS_THRESHOLD_PERCENT,
    PRINT_STUB_INIT_SCRIPT,
    ROC_COLORS,
    ROC_PRIMARY_COLORS,
    STORAGE_PREFIX,
    VIEWPORTS,
    WEEKS,
    E2ETestCase,
    PageProbe,
    expected_data_root,
    find_external_cdns_in_css,
    find_non_relative_asset_paths_in_css,
    hex_to_rgb,
    inspect_simulator_interactivity,
    parse_html,
)

if TYPE_CHECKING:
    from playwright.sync_api import Frame, Page


# ---------------------------------------------------------------------------
# Contract-Pure Init Scripts & Constants
# ---------------------------------------------------------------------------

# Wraps ONLY contracted window.O365.registerEngine(name, engineObject)
# (PROJECT.md §2 & §4) without touching any uncontracted internal registry.
# Safe with `window.O365 = window.O365 || {}`, `registerEngine = registerEngine || fn`,
# getter identity checks, and `Object.freeze(engineImpl)`.
ENGINE_CAPTURE_INIT_SCRIPT = """
(() => {
  const captured = Object.create(null);
  const mounts = [];
  const mountsByMissionId = Object.create(null);
  window.__e2eCapturedEngines = captured;
  window.__e2eMounts = mounts;
  window.__e2eLastMount = null;
  window.__e2eMountsByMissionId = mountsByMissionId;

  let realRegister = null;
  let wrappedRegister = undefined;

  const wrapEngine = (name, engineObj) => {
    if (!engineObj || typeof engineObj !== 'object' || typeof engineObj.mount !== 'function') {
      return engineObj;
    }
    const origMount = engineObj.mount;
    const proxy = Object.create(Object.getPrototypeOf(engineObj));
    Object.assign(proxy, engineObj);
    Object.defineProperty(proxy, 'mount', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: function (containerEl, mission, api) {
        const ctrl = origMount.call(engineObj, containerEl, mission, api);
        const rec = { name, containerEl, mission, api, controller: ctrl };
        mounts.push(rec);
        window.__e2eLastMount = rec;
        if (mission && mission.id) {
          mountsByMissionId[mission.id] = rec;
        }
        return ctrl;
      },
    });
    return proxy;
  };

  const makeWrapper = (fn) => {
    const wrapper = function (name, engineObj) {
      captured[name] = engineObj;
      return fn.call(this, name, wrapEngine(name, engineObj));
    };
    wrapper.__e2eWrapped = true;
    return wrapper;
  };

  const attachInterceptor = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (typeof obj.registerEngine === 'function' && !obj.registerEngine.__e2eWrapped) {
      realRegister = obj.registerEngine;
      wrappedRegister = makeWrapper(realRegister);
    }
    Object.defineProperty(obj, 'registerEngine', {
      configurable: true,
      enumerable: true,
      get() {
        return wrappedRegister;
      },
      set(fn) {
        if (typeof fn === 'function') {
          if (fn.__e2eWrapped) {
            wrappedRegister = fn;
          } else {
            realRegister = fn;
            wrappedRegister = makeWrapper(fn);
          }
        } else {
          realRegister = null;
          wrappedRegister = fn;
        }
      },
    });
  };

  let o365Ref = window.O365 && typeof window.O365 === 'object' ? window.O365 : {};
  attachInterceptor(o365Ref);
  Object.defineProperty(window, 'O365', {
    configurable: true,
    enumerable: true,
    get() {
      return o365Ref;
    },
    set(val) {
      if (val && typeof val === 'object' && val !== o365Ref) {
        o365Ref = val;
        attachInterceptor(o365Ref);
      }
    },
  });
})();
"""

REJECT_FULLSCREEN_INIT_SCRIPT = """
(() => {
  const rejectFs = () => Promise.reject(new DOMException('Denied by E2E sandbox', 'NotAllowedError'));
  try {
    Object.defineProperty(Element.prototype, 'requestFullscreen', {
      configurable: true,
      writable: true,
      value: rejectFs,
    });
    Object.defineProperty(Element.prototype, 'webkitRequestFullscreen', {
      configurable: true,
      writable: true,
      value: rejectFs,
    });
  } catch (_err) {
    // Fallback if non-configurable
  }
})();
"""

CORRUPTED_STORAGE_INIT_SCRIPT = """
(() => {
  try {
    const keys = [
      'o365_mbo_v1_results',
      'o365_mbo_v1_progress',
      'o365_mbo_v1_student_name',
      'o365_mbo_v1_studentName',
      'o365_mbo_v1_state',
      'o365_mbo_v1_lessons',
    ];
    const payloads = ['{broken', '[[[', 'undefined', '12345', '{"bad":', 'null'];
    keys.forEach((k, idx) => {
      window.localStorage.setItem(k, payloads[idx % payloads.length]);
    });
  } catch (_err) {
    // Ignore if storage blocked
  }
})();
"""

_REQUIRED_CSS_FILES = (
    "css/tokens.css",
    "css/portal.css",
    "css/game-ui.css",
    "css/engines-office.css",
    "css/engines-collab.css",
)

_REQUIRED_CORE_JS_FILES = (
    "js/storage.js",
    "js/curriculum-index.js",
    "js/game-core.js",
    "js/portal.js",
    "assets/rocva-icons.js",
)

_ACTIVE_DIGCOMP_RE = re.compile(
    r"(?<!\d)(?:"
    + "|".join(re.escape(code) for code in sorted(ACTIVE_DIGCOMP_CODES))
    + r")(?!\d)"
)

_TEXT_INPUT_SELECTOR = (
    'input:not([type]), input[type="text"], input[type="email"], '
    'input[type="search"], input[type="password"], input[type="url"], '
    'textarea, [contenteditable="true"]'
)

_CURRICULUM_WALKER_JS = """
() => {
  const root = window.O365 && window.O365.CURRICULUM;
  if (!root || typeof root !== 'object') {
    return { exists: false };
  }
  const idPattern = /^n\\d+-[a-z0-9-]+-w\\d+$/i;
  const visited = new Set();
  const lessonIds = new Set();
  const lessonObjects = [];
  const seenLessonObjs = new Set();
  const duplicateIdGroups = [];
  const nonBasisSlugs = new Set();
  const digCompRefs = [];
  const allStrings = [];

  const walk = (node) => {
    if (node === null || node === undefined) return;
    if (typeof node === 'string') {
      const trimmed = node.trim();
      if (trimmed) {
        allStrings.push(trimmed);
        if (idPattern.test(trimmed)) {
          lessonIds.add(trimmed);
        }
      }
      return;
    }
    if (typeof node !== 'object') return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      const idsInArray = [];
      for (const item of node) {
        if (item && typeof item === 'object' && typeof item.id === 'string' && idPattern.test(item.id.trim())) {
          idsInArray.push(item.id.trim());
        }
        walk(item);
      }
      if (idsInArray.length > 0 && new Set(idsInArray).size !== idsInArray.length) {
        duplicateIdGroups.push(idsInArray);
      }
      return;
    }

    if (typeof node.id === 'string' && idPattern.test(node.id.trim()) && !seenLessonObjs.has(node)) {
      seenLessonObjs.add(node);
      lessonObjects.push({
        id: node.id.trim(),
        durationMinutes: node.durationMinutes,
        title: typeof node.title === 'string' ? node.title : null,
        level: node.level,
        onderdeel: typeof node.onderdeel === 'string' ? node.onderdeel : null,
        digCompRefs: Array.isArray(node.digCompRefs) ? node.digCompRefs.map(String) : null,
      });
    }

    const levelVal = Number(node.level);
    if (levelVal >= 2 && levelVal <= 4) {
      for (const field of ['onderdeel', 'slug']) {
        if (typeof node[field] === 'string' && node[field].trim()) {
          nonBasisSlugs.add(node[field].trim());
        }
      }
    }

    if (Array.isArray(node.digCompRefs)) {
      for (const ref of node.digCompRefs) {
        if (typeof ref === 'string') digCompRefs.push(ref);
      }
    }

    for (const [k, v] of Object.entries(node)) {
      if (idPattern.test(k)) {
        lessonIds.add(k);
      }
      walk(v);
    }
  };

  walk(root);
  return {
    exists: true,
    lessonIds: Array.from(lessonIds),
    lessonObjects,
    duplicateIdGroups,
    nonBasisSlugs: Array.from(nonBasisSlugs),
    digCompRefs,
    allStrings,
  };
}
"""

_VISIBLE_ESCAPE_LINKS_JS = """
(currentPath) => {
  const isVisible = (el) => {
    if (typeof el.checkVisibility === 'function') {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    } else {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') <= 0) {
        return false;
      }
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const escapePattern = /(?:^|\\/)(?:index|docent|embed|les)\\.html(?:[?#]|$)/i;
  const weekPattern = /(?:^|\\/)week-\\d+\\.html(?:[?#]|$)/i;
  const currentFile = (currentPath || '').split('/').pop() || '';
  const offenders = [];
  for (const a of document.querySelectorAll('a[href]')) {
    if (!isVisible(a)) continue;
    const rawHref = (a.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) continue;
    if (escapePattern.test(rawHref)) {
      offenders.push(rawHref);
      continue;
    }
    if (weekPattern.test(rawHref)) {
      const cleanTarget = rawHref.split(/[?#]/)[0].split('/').pop() || '';
      if (!currentFile || cleanTarget !== currentFile || rawHref.includes('..')) {
        offenders.push(rawHref);
      }
    }
  }
  return offenders;
}
"""

_IS_CERT_UNLOCKED_JS = """
() => {
  const isVisible = (el) => {
    if (!el) return false;
    if (typeof el.checkVisibility === 'function') {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    } else {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') <= 0) {
        return false;
      }
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };
  const panel = document.querySelector('[data-panel="certificate"]');
  if (!isVisible(panel)) return false;
  const btn = panel.querySelector('[data-action="print-certificate"]');
  if (!isVisible(btn)) return false;
  if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return false;
  return true;
}
"""


# ---------------------------------------------------------------------------
# Shared Tier 2 Base Class (ZERO test_* methods)
# ---------------------------------------------------------------------------


class Tier2BoundaryBase(E2ETestCase):
    """Shared opaque-box helper base for Tier 2 boundary tests (defines ZERO tests)."""

    def _wait_lesson_mounted(
        self,
        target: Page | Frame,
        lesson_id: str,
        *,
        expected_engine: str | None = None,
        timeout_ms: int = 8000,
    ) -> None:
        """Wait for dynamic/static lesson mount, simulator container, and LESSONS entry."""
        target.locator(f'#app[data-lesson-id="{lesson_id}"]').wait_for(
            state="attached", timeout=timeout_ms
        )
        if expected_engine:
            target.locator(f'[data-simulator-engine="{expected_engine}"]').wait_for(
                state="visible", timeout=timeout_ms
            )
        else:
            target.locator("[data-simulator-engine]").first.wait_for(
                state="visible", timeout=timeout_ms
            )
        target.wait_for_function(
            "(lid) => Boolean(window.O365 && window.O365.LESSONS && window.O365.LESSONS[lid])",
            arg=lesson_id,
            timeout=timeout_ms,
        )

    def _open_lesson_and_wait(
        self,
        rel_path: str,
        *,
        lesson_id: str,
        expected_engine: str | None = None,
        query: str = "",
        viewport: str | dict[str, int] = "desktop",
        block_local_storage: bool = False,
        init_script: str | None = None,
    ) -> PageProbe:
        probe = self.open_page(
            rel_path,
            query=query,
            viewport=viewport,
            block_local_storage=block_local_storage,
            init_script=init_script,
        )
        self._wait_lesson_mounted(
            probe.page, lesson_id, expected_engine=expected_engine
        )
        return probe

    def _assert_invalid_lesson_fallback(
        self,
        query: str,
        *,
        engine_name: str | None = None,
        xss_flag: str | None = None,
    ) -> None:
        """Verify les.html handles missing/invalid ?id= cleanly without 404s or crashes."""
        probe = self.open_page("les.html", query=query, viewport="desktop")
        probe.page.wait_for_timeout(150)
        self.assertEqual(probe.response_status, 200, f"Expected HTTP 200 for les.html?{query}")
        self.assert_no_runtime_errors(probe)

        if xss_flag:
            xss_val = probe.page.evaluate(f"() => window.{xss_flag}")
            self.assertIsNone(xss_val, f"Reflected XSS executed via les.html?{query}")

        sim_count = probe.page.locator("[data-simulator-engine]").count()
        self.assertEqual(
            sim_count,
            0,
            f"Invalid query les.html?{query} unexpectedly mounted {sim_count} simulator(s)",
        )
        if engine_name:
            self.assertEqual(
                probe.page.locator(f'[data-simulator-engine="{engine_name}"]').count(),
                0,
            )

        visible_back_links = probe.page.evaluate(
            """() => Array.from(document.querySelectorAll('a[href*="index.html"]')).filter((el) => {
                const visible = typeof el.checkVisibility === 'function'
                    ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                    : window.getComputedStyle(el).display !== 'none';
                const r = el.getBoundingClientRect();
                return visible && r.width > 0 && r.height > 0;
            }).length"""
        )
        self.assertGreaterEqual(
            visible_back_links,
            1,
            f"Fallback page for les.html?{query} missing visible link back to index.html",
        )

        body_text = probe.page.evaluate("() => (document.body.innerText || '').trim()")
        self.assertTrue(
            len(body_text) >= 10,
            f"Fallback page for les.html?{query} rendered empty/insufficient text: {body_text!r}",
        )
        self.assert_no_placeholder_text(body_text, f"les.html?{query}", is_html=False)

    def _parse_int_metric(
        self, target: Page | Frame, selector: str, *, label: str = ""
    ) -> int:
        locator = target.locator(selector).first
        self.assertGreaterEqual(
            target.locator(selector).count(),
            1,
            f"Missing metric element {selector} ({label})",
        )
        raw_text = (locator.text_content() or "").strip()
        match = re.search(r"-?\d+", raw_text)
        if match is None:
            self.fail(
                f"Metric {selector} ({label}) did not contain an integer: {raw_text!r}"
            )
        return int(match.group(0))

    def _is_certificate_unlocked(self, target: Page | Frame) -> bool:
        return bool(target.evaluate(_IS_CERT_UNLOCKED_JS))

    def _find_visible_portal_escape_links(
        self, target: Page | Frame, *, current_rel_path: str = ""
    ) -> list[str]:
        return list(target.evaluate(_VISIBLE_ESCAPE_LINKS_JS, current_rel_path))

    def _walk_curriculum(self, target: Page | Frame) -> dict[str, Any]:
        return dict(target.evaluate(_CURRICULUM_WALKER_JS))

    def _get_lessons_map(self, target: Page | Frame) -> dict[str, dict[str, Any]]:
        lessons = target.evaluate(
            "() => (window.O365 && window.O365.LESSONS) ? window.O365.LESSONS : {}"
        )
        self.assertIsInstance(lessons, dict)
        return dict(lessons)

    def _collect_lesson_text_blobs(self, lesson: dict[str, Any]) -> list[str]:
        blobs: list[str] = []
        for key in ("title", "subtitle", "onderdeelLabel", "docenttips"):
            val = lesson.get(key)
            if isinstance(val, str):
                blobs.append(val)
        for key in ("leerdoelen", "bpvReflectie", "mosRefs", "digCompRefs"):
            val = lesson.get(key)
            if isinstance(val, list):
                blobs.extend(str(item) for item in val)
        for phase in lesson.get("lesopbouw", []):
            if isinstance(phase, dict):
                blobs.append(str(phase.get("fase", "")))
                blobs.append(str(phase.get("beschrijving", "")))
        for tip in lesson.get("spiekbriefje", []):
            if isinstance(tip, dict):
                blobs.append(str(tip.get("titel", "")))
                blobs.append(str(tip.get("tekst", "")))
        for mission in lesson.get("missions", []):
            if isinstance(mission, dict):
                blobs.append(str(mission.get("title", "")))
                blobs.append(str(mission.get("briefing", "")))
                blobs.append(str(mission.get("hint", "")))
                for chk in mission.get("checklist", []):
                    if isinstance(chk, dict):
                        blobs.append(str(chk.get("label", "")))
        return blobs

    def _assert_lesson_definition_schema(
        self,
        lesson: dict[str, Any],
        *,
        expected_id: str,
        expected_level: int,
        expected_onderdeel: str,
        expected_week: int,
        expected_engines: tuple[str, ...],
    ) -> None:
        self.assertEqual(lesson.get("id"), expected_id)
        self.assertEqual(lesson.get("level"), expected_level)
        self.assertEqual(lesson.get("onderdeel"), expected_onderdeel)
        self.assertIsInstance(lesson.get("onderdeelLabel"), str)
        self.assertTrue(lesson["onderdeelLabel"].strip(), f"{expected_id}: empty onderdeelLabel")
        self.assertEqual(lesson.get("week"), expected_week)
        self.assertIs(
            lesson.get("isExam"),
            expected_week == EXAM_WEEK,
            f"{expected_id}: isExam must be {expected_week == EXAM_WEEK}",
        )
        self.assertEqual(
            lesson.get("durationMinutes"),
            LESSON_DURATION_MINUTES,
            f"{expected_id}: durationMinutes must equal {LESSON_DURATION_MINUTES}",
        )
        for str_field in ("title", "subtitle", "docenttips"):
            val = lesson.get(str_field)
            self.assertIsInstance(val, str, f"{expected_id}: {str_field} must be string")
            self.assertTrue(val.strip(), f"{expected_id}: {str_field} must be non-empty")

        mos_refs = lesson.get("mosRefs")
        self.assertIsInstance(mos_refs, list, f"{expected_id}: mosRefs must be list")
        self.assertGreaterEqual(len(mos_refs), 1, f"{expected_id}: mosRefs empty")

        dig_refs = lesson.get("digCompRefs")
        self.assertIsInstance(dig_refs, list, f"{expected_id}: digCompRefs must be list")
        self.assertGreaterEqual(len(dig_refs), 1, f"{expected_id}: digCompRefs empty")
        self.assert_no_nvt_digcomp_codes(dig_refs, f"{expected_id}.digCompRefs")

        leerdoelen = lesson.get("leerdoelen")
        self.assertIsInstance(leerdoelen, list)
        self.assertGreaterEqual(len(leerdoelen), 3, f"{expected_id}: leerdoelen < 3")
        for obj in leerdoelen:
            self.assertIsInstance(obj, str)
            self.assertTrue(obj.strip())

        lesopbouw = lesson.get("lesopbouw")
        self.assertIsInstance(lesopbouw, list)
        self.assertGreaterEqual(len(lesopbouw), 1, f"{expected_id}: lesopbouw empty")
        total_min = 0
        for idx, phase in enumerate(lesopbouw):
            self.assertIsInstance(phase, dict)
            self.assertTrue(
                isinstance(phase.get("fase"), str) and phase["fase"].strip(),
                f"{expected_id}: lesopbouw[{idx}].fase empty",
            )
            self.assertTrue(
                isinstance(phase.get("beschrijving"), str)
                and phase["beschrijving"].strip(),
                f"{expected_id}: lesopbouw[{idx}].beschrijving empty",
            )
            minutes = phase.get("minuten")
            self.assertIsInstance(minutes, int, f"{expected_id}: lesopbouw[{idx}].minuten not int")
            self.assertNotIsInstance(minutes, bool)
            self.assertGreater(minutes, 0, f"{expected_id}: lesopbouw[{idx}].minuten <= 0")
            total_min += minutes
        self.assertEqual(
            total_min,
            LESSON_DURATION_MINUTES,
            f"{expected_id}: lesopbouw phases sum to {total_min}, expected 90",
        )

        spiekbriefje = lesson.get("spiekbriefje")
        self.assertIsInstance(spiekbriefje, list)
        self.assertGreaterEqual(len(spiekbriefje), 1, f"{expected_id}: spiekbriefje empty")
        for tip in spiekbriefje:
            self.assertIsInstance(tip, dict)
            self.assertTrue(str(tip.get("titel", "")).strip())
            self.assertTrue(str(tip.get("tekst", "")).strip())

        bpv = lesson.get("bpvReflectie")
        self.assertIsInstance(bpv, list)
        self.assertGreaterEqual(len(bpv), 2, f"{expected_id}: bpvReflectie < 2")
        for q in bpv:
            self.assertTrue(isinstance(q, str) and q.strip())

        missions = lesson.get("missions")
        self.assertIsInstance(missions, list)
        self.assertGreaterEqual(len(missions), 3, f"{expected_id}: missions < 3")
        for mission in missions:
            self.assertIsInstance(mission, dict)
            self.assertTrue(isinstance(mission.get("id"), str) and mission["id"].strip())
            self.assertTrue(isinstance(mission.get("title"), str) and mission["title"].strip())
            self.assertIn(
                mission.get("engine"),
                expected_engines,
                f"{expected_id}/{mission.get('id')}: unexpected engine {mission.get('engine')!r}",
            )
            self.assertTrue(isinstance(mission.get("briefing"), str) and mission["briefing"].strip())
            self.assertTrue(isinstance(mission.get("hint"), str) and mission["hint"].strip())
            self.assertIsInstance(
                mission.get("config"),
                dict,
                f"{expected_id}/{mission.get('id')}: config must be object",
            )
            checklist = mission.get("checklist")
            self.assertIsInstance(checklist, list)
            self.assertGreaterEqual(
                len(checklist),
                2,
                f"{expected_id}/{mission.get('id')}: checklist < 2 items",
            )
            chk_ids = [c.get("id") for c in checklist if isinstance(c, dict)]
            self.assertEqual(
                len(chk_ids),
                len(checklist),
                f"{expected_id}/{mission.get('id')}: malformed checklist item",
            )
            self.assertEqual(
                len(set(chk_ids)),
                len(chk_ids),
                f"{expected_id}/{mission.get('id')}: duplicate checklist IDs {chk_ids}",
            )
            for chk in checklist:
                self.assertTrue(isinstance(chk.get("id"), str) and chk["id"].strip())
                self.assertTrue(isinstance(chk.get("label"), str) and chk["label"].strip())

        joined_text = "\n".join(self._collect_lesson_text_blobs(lesson))
        self.assert_no_placeholder_text(joined_text, expected_id, is_html=False)

    def _verify_engine_registration_and_scratch_mount(
        self,
        rel_path: str,
        *,
        lesson_id: str,
        engine_name: str,
        display_substr: str | None = None,
        all_missions: bool = False,
    ) -> PageProbe:
        """Verify §4 registerEngine contract, accentColor, controller lifecycle, and anti-auto-pass."""
        probe = self._open_lesson_and_wait(
            rel_path,
            lesson_id=lesson_id,
            expected_engine=engine_name,
            init_script=ENGINE_CAPTURE_INIT_SCRIPT,
        )
        self.assert_no_runtime_errors(probe)

        audit = probe.page.evaluate(
            """([engName, lid, testAll]) => {
              const impl = window.__e2eCapturedEngines && window.__e2eCapturedEngines[engName];
              if (!impl) return { captured: false };
              const lesson = window.O365 && window.O365.LESSONS && window.O365.LESSONS[lid];
              const missions = lesson && Array.isArray(lesson.missions)
                ? lesson.missions.filter((m) => m.engine === engName)
                : [];
              const targetMissions = testAll ? missions : missions.slice(0, 1);
              const results = [];

              for (const mission of targetMissions) {
                const scratch = document.createElement('div');
                scratch.setAttribute('data-simulator-engine', engName);
                scratch.style.cssText = 'position:fixed;left:0;top:0;width:800px;height:600px;z-index:-1;';
                document.body.appendChild(scratch);

                const checkIds = (mission.checklist || []).map((c) => c.id);
                let latestStatus = {};
                let completeCalls = 0;
                const mockApi = {
                  updateChecklist(statusMap) {
                    if (statusMap && typeof statusMap === 'object') {
                      latestStatus = Object.assign({}, latestStatus, statusMap);
                    }
                  },
                  showFeedback() {},
                  recordError() {},
                  completeMission() {
                    completeCalls += 1;
                  },
                };

                try {
                  const ctrl = impl.mount(scratch, mission, mockApi);
                  const hasReset = Boolean(ctrl && typeof ctrl.reset === 'function');
                  const hasDestroy = Boolean(ctrl && typeof ctrl.destroy === 'function');
                  const hasGetState = Boolean(ctrl && typeof ctrl.getState === 'function');
                  const hasEvaluate = Boolean(ctrl && typeof ctrl.evaluate === 'function');

                  const completeAfterMount = completeCalls;
                  const allTrueAfterMount = checkIds.length > 0 && checkIds.every((id) => latestStatus[id] === true);

                  if (hasEvaluate) ctrl.evaluate();
                  const completeAfterEval = completeCalls;
                  const allTrueAfterEval = checkIds.length > 0 && checkIds.every((id) => latestStatus[id] === true);

                  const stateInitial = hasGetState ? ctrl.getState() : null;
                  let stateSerializable = false;
                  try {
                    JSON.stringify(stateInitial);
                    stateSerializable = stateInitial !== null && stateInitial !== undefined;
                  } catch (_e) {
                    stateSerializable = false;
                  }

                  latestStatus = {};
                  if (hasReset) ctrl.reset();
                  if (hasEvaluate) ctrl.evaluate();
                  const completeAfterReset = completeCalls;
                  const allTrueAfterReset = checkIds.length > 0 && checkIds.every((id) => latestStatus[id] === true);
                  const stateAfterReset = hasGetState ? ctrl.getState() : null;

                  let doubleDestroyError = null;
                  if (hasDestroy) {
                    try {
                      ctrl.destroy();
                      ctrl.destroy();
                    } catch (err) {
                      doubleDestroyError = String(err);
                    }
                  }

                  results.push({
                    missionId: mission.id,
                    hasReset,
                    hasDestroy,
                    hasGetState,
                    hasEvaluate,
                    completeAfterMount,
                    allTrueAfterMount,
                    completeAfterEval,
                    allTrueAfterEval,
                    stateSerializable,
                    completeAfterReset,
                    allTrueAfterReset,
                    stateAfterResetNotNull: stateAfterReset !== null && stateAfterReset !== undefined,
                    doubleDestroyError,
                  });
                } finally {
                  scratch.remove();
                }
              }

              return {
                captured: true,
                name: impl.name,
                displayName: impl.displayName,
                accentColor: impl.accentColor,
                hasMount: typeof impl.mount === 'function',
                missionCount: targetMissions.length,
                results,
              };
            }""",
            [engine_name, lesson_id, all_missions],
        )

        self.assertTrue(
            audit.get("captured"),
            f"Engine {engine_name!r} was not registered via window.O365.registerEngine on {rel_path}",
        )
        self.assertEqual(audit["name"], engine_name)
        self.assertIsInstance(audit["displayName"], str)
        self.assertTrue(audit["displayName"].strip())
        if display_substr:
            self.assertIn(display_substr.lower(), audit["displayName"].lower())
        self.assertEqual(
            str(audit.get("accentColor", "")).strip().upper(),
            APP_ACCENT_COLORS[engine_name].upper(),
            f"Engine {engine_name!r} accentColor mismatch",
        )
        self.assertTrue(audit["hasMount"], f"Engine {engine_name!r} missing mount()")
        self.assertGreaterEqual(audit["missionCount"], 1)

        for rec in audit["results"]:
            mid = rec["missionId"]
            self.assertTrue(rec["hasReset"], f"{engine_name}/{mid}: controller missing reset()")
            self.assertTrue(rec["hasDestroy"], f"{engine_name}/{mid}: controller missing destroy()")
            self.assertTrue(rec["hasGetState"], f"{engine_name}/{mid}: controller missing getState()")
            self.assertTrue(rec["hasEvaluate"], f"{engine_name}/{mid}: controller missing evaluate()")
            self.assertEqual(
                rec["completeAfterMount"],
                0,
                f"{engine_name}/{mid}: initial mount() auto-called completeMission()",
            )
            self.assertFalse(
                rec["allTrueAfterMount"],
                f"{engine_name}/{mid}: initial mount() auto-marked all checklist items true",
            )
            self.assertEqual(
                rec["completeAfterEval"],
                0,
                f"{engine_name}/{mid}: immediate evaluate() auto-called completeMission()",
            )
            self.assertFalse(
                rec["allTrueAfterEval"],
                f"{engine_name}/{mid}: immediate evaluate() auto-marked all checklist items true",
            )
            self.assertTrue(
                rec["stateSerializable"],
                f"{engine_name}/{mid}: getState() returned null/non-serializable state",
            )
            self.assertEqual(
                rec["completeAfterReset"],
                0,
                f"{engine_name}/{mid}: reset() triggered completeMission()",
            )
            self.assertFalse(
                rec["allTrueAfterReset"],
                f"{engine_name}/{mid}: reset() left all checklist items true",
            )
            self.assertTrue(
                rec["stateAfterResetNotNull"],
                f"{engine_name}/{mid}: getState() null after reset()",
            )
            self.assertIsNone(
                rec["doubleDestroyError"],
                f"{engine_name}/{mid}: double destroy() threw {rec['doubleDestroyError']}",
            )

        # Verify live page starts unsolved, 0 errors, certificate locked
        done_false_count = probe.page.locator('[data-check-id][data-done="false"]').count()
        self.assertGreaterEqual(
            done_false_count,
            1,
            f"Live {rel_path} should start with >= 1 unsolved [data-check-id][data-done='false']",
        )
        self.assertEqual(
            self._parse_int_metric(probe.page, '[data-metric="errors"]', label=rel_path),
            0,
        )
        self.assertFalse(
            self._is_certificate_unlocked(probe.page),
            f"Certificate must remain locked on initial load of {rel_path}",
        )
        self.assert_no_runtime_errors(probe)
        return probe

    def _assert_mission_tab_switching(
        self,
        page: Page,
        lesson_id: str,
        *,
        sequence: list[int] | None = None,
    ) -> list[dict[str, Any]]:
        lessons = self._get_lessons_map(page)
        self.assertIn(lesson_id, lessons)
        missions = lessons[lesson_id]["missions"]
        self.assertGreaterEqual(len(missions), 3)
        self.assertEqual(
            page.locator("[data-mission-tab]").count(),
            len(missions),
            f"{lesson_id}: [data-mission-tab] count != len(missions)",
        )
        indices = sequence if sequence is not None else [*range(len(missions)), 0]
        for idx in indices:
            mission = missions[idx]
            mid = mission["id"]
            expected_engine = mission["engine"]
            page.locator(f'[data-mission-tab="{mid}"]').click()
            page.locator(f'[data-simulator-engine="{expected_engine}"]').wait_for(
                state="visible", timeout=5000
            )
            self.assertEqual(
                page.locator("[data-simulator-engine]").count(),
                1,
                f"{lesson_id}/{mid}: expected exact 1 [data-simulator-engine] mount",
            )
            rendered_ids = set(
                page.evaluate(
                    "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-check-id'))"
                )
            )
            expected_ids = {c["id"] for c in mission["checklist"]}
            self.assertEqual(
                rendered_ids,
                expected_ids,
                f"{lesson_id}/{mid}: checklist IDs {rendered_ids} != {expected_ids}",
            )
        return missions

    def _exercise_negative_simulator_inputs(
        self,
        page: Page,
        engine_name: str,
        *,
        payloads: tuple[str, ...],
        xss_flag: str | None = None,
        click_buttons: bool = True,
        min_controls: int = 3,
    ) -> None:
        """Interact with genuine controls inside a simulator using negative boundary payloads."""
        engine_sel = f'[data-simulator-engine="{engine_name}"]'
        metrics = inspect_simulator_interactivity(page, engine_sel)
        self.assertGreaterEqual(
            metrics["genuineWorkspaceControls"],
            min_controls,
            f"{engine_name}: expected >= {min_controls} genuine workspace controls, got {metrics}",
        )

        interacted = 0
        # Find visible enabled text inputs inside engine container
        input_count = page.evaluate(
            """([engSel, inpSel]) => {
              const root = document.querySelector(engSel);
              if (!root) return 0;
              return Array.from(root.querySelectorAll(inpSel)).filter((el) => {
                if (el.disabled || el.readOnly) return false;
                const vis = typeof el.checkVisibility === 'function'
                  ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                  : window.getComputedStyle(el).display !== 'none';
                const r = el.getBoundingClientRect();
                return vis && r.width > 0 && r.height > 0;
              }).length;
            }""",
            [engine_sel, _TEXT_INPUT_SELECTOR],
        )

        if input_count > 0:
            for payload in payloads:
                updated = page.evaluate(
                    """([engSel, inpSel, val]) => {
                      const root = document.querySelector(engSel);
                      if (!root) return false;
                      const candidates = Array.from(root.querySelectorAll(inpSel)).filter((el) => {
                        if (el.disabled || el.readOnly) return false;
                        const vis = typeof el.checkVisibility === 'function'
                          ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                          : window.getComputedStyle(el).display !== 'none';
                        const r = el.getBoundingClientRect();
                        return vis && r.width > 0 && r.height > 0;
                      });
                      if (candidates.length === 0) return false;
                      const el = candidates[0];
                      el.focus();
                      if (el.isContentEditable) {
                        el.textContent = val;
                      } else {
                        el.value = val;
                      }
                      el.dispatchEvent(new Event('input', { bubbles: true }));
                      el.dispatchEvent(new Event('change', { bubbles: true }));
                      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
                      return true;
                    }""",
                    [engine_sel, _TEXT_INPUT_SELECTOR, payload],
                )
                if updated:
                    interacted += 1

        if click_buttons:
            clicked = page.evaluate(
                """(engSel) => {
                  const root = document.querySelector(engSel);
                  if (!root) return 0;
                  const btns = Array.from(root.querySelectorAll('button:not([disabled])')).filter((el) => {
                    if (el.getAttribute('data-action') === 'reset-mission') return false;
                    const vis = typeof el.checkVisibility === 'function'
                      ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                      : window.getComputedStyle(el).display !== 'none';
                    const r = el.getBoundingClientRect();
                    return vis && r.width > 0 && r.height > 0;
                  });
                  let count = 0;
                  for (const btn of btns.slice(0, 2)) {
                    btn.click();
                    count += 1;
                  }
                  return count;
                }""",
                engine_sel,
            )
            interacted += int(clicked)

        self.assertGreaterEqual(
            interacted,
            1,
            f"Vacuous negative interaction check: zero controls interacted inside {engine_sel}",
        )

        if xss_flag:
            self.assertIsNone(
                page.evaluate(f"() => window.{xss_flag}"),
                f"XSS payload executed inside {engine_sel} ({xss_flag})",
            )

        self.assertFalse(
            self._is_certificate_unlocked(page),
            f"Negative/boundary inputs unlocked certificate inside {engine_sel}",
        )

        page.locator('[data-action="reset-mission"]').click()
        all_done_states = page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
        )
        self.assertGreaterEqual(len(all_done_states), 2)
        self.assertTrue(
            all(state == "false" for state in all_done_states),
            f"reset-mission did not restore all checks to data-done='false': {all_done_states}",
        )

    def _assert_2tap_drag_parity(
        self, target: Page | Frame, engine_name: str, *, min_alternatives: int = 1
    ) -> None:
        counts = target.evaluate(
            """(engSel) => {
              const root = document.querySelector(engSel);
              if (!root) return { draggables: 0, alternatives: 0 };
              const isVis = (el) => {
                const v = typeof el.checkVisibility === 'function'
                  ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                  : window.getComputedStyle(el).display !== 'none';
                const r = el.getBoundingClientRect();
                return v && r.width > 0 && r.height > 0;
              };
              const draggables = Array.from(root.querySelectorAll('[draggable="true"]')).filter(isVis).length;
              const alternatives = Array.from(
                root.querySelectorAll('button:not([disabled]), [role="button"]:not([aria-disabled="true"]), select:not([disabled])')
              ).filter(isVis).length;
              return { draggables, alternatives };
            }""",
            f'[data-simulator-engine="{engine_name}"]',
        )
        if counts["draggables"] > 0:
            self.assertGreaterEqual(
                counts["alternatives"],
                min_alternatives,
                f"{engine_name}: found {counts['draggables']} draggable items without >= {min_alternatives} 2-tap/keyboard alternative controls",
            )


# ---------------------------------------------------------------------------
# Feature F01: 4 MBO Levels Portal & Curriculum Structure (6 Tests)
# ---------------------------------------------------------------------------


class TestF01Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F01 (Portal & 4-level curriculum structure)."""

    def test_f01_01_level_tab_cardinality_and_mutual_exclusivity(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        tabs = probe.page.locator('[role="tab"][data-level]')
        self.assertEqual(tabs.count(), 4, "Portal must expose exact 4 MBO level tabs (1..4)")
        levels = {
            tabs.nth(i).get_attribute("data-level") for i in range(tabs.count())
        }
        self.assertEqual(levels, {"1", "2", "3", "4"})
        self.assertEqual(probe.page.locator('[data-level="0"]').count(), 0)
        self.assertEqual(probe.page.locator('[data-level="5"]').count(), 0)

        for target_level in ("1", "2", "3", "4", "4", "1"):
            probe.page.locator(f'[role="tab"][data-level="{target_level}"]').click()
            states = probe.page.evaluate(
                """() => Array.from(document.querySelectorAll('[role="tab"][data-level]')).map((el) => ({
                    level: el.getAttribute('data-level'),
                    selected: el.getAttribute('aria-selected'),
                }))"""
            )
            selected_levels = [s["level"] for s in states if s["selected"] == "true"]
            unselected_levels = [s["level"] for s in states if s["selected"] == "false"]
            self.assertEqual(
                selected_levels,
                [target_level],
                f"Expected only level {target_level} aria-selected='true', got {states}",
            )
            self.assertEqual(
                len(unselected_levels),
                3,
                f"Expected exact 3 unselected tabs after clicking level {target_level}: {states}",
            )
        self.assert_no_runtime_errors(probe)

    def test_f01_02_portal_malformed_query_hash_and_xss_params_safe(self) -> None:
        queries = (
            "level=0",
            "level=5",
            "level=-1",
            "level=abc",
            "level=2&onderdeel=onbekend",
            "level=%3Cscript%3Ewindow.__portalQueryXss%3D1%3C%2Fscript%3E",
        )
        for query in queries:
            with self.subTest(query=query):
                probe = self.open_page("index.html", query=query, viewport="desktop")
                self.assert_no_runtime_errors(probe)
                self.assertIsNone(probe.page.evaluate("() => window.__portalQueryXss"))
                selected = probe.page.evaluate(
                    """() => Array.from(document.querySelectorAll('[role="tab"][data-level]'))
                        .filter((el) => el.getAttribute('aria-selected') === 'true')
                        .map((el) => el.getAttribute('data-level'))"""
                )
                self.assertEqual(len(selected), 1, f"Invalid selection for ?{query}: {selected}")
                self.assertIn(selected[0], {"1", "2", "3", "4"})
                visible_links = probe.page.evaluate(
                    """() => Array.from(document.querySelectorAll('[data-lesson-link]')).filter((el) => {
                        const v = typeof el.checkVisibility === 'function'
                            ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                            : window.getComputedStyle(el).display !== 'none';
                        const r = el.getBoundingClientRect();
                        return v && r.width > 0 && r.height > 0;
                    }).length"""
                )
                self.assertGreaterEqual(
                    visible_links, 5, f"Expected >= 5 visible lesson links on ?{query}"
                )

        # Hash boundary (#niveau-99)
        probe = self.open_page("index.html", viewport="desktop")
        probe.page.goto(f"{self.get_server().url_for('index.html')}#niveau-99", wait_until="load")
        self.assert_no_runtime_errors(probe)
        selected_hash = probe.page.evaluate(
            """() => Array.from(document.querySelectorAll('[role="tab"][data-level]'))
                .filter((el) => el.getAttribute('aria-selected') === 'true')
                .map((el) => el.getAttribute('data-level'))"""
        )
        self.assertEqual(len(selected_hash), 1)
        self.assertIn(selected_hash[0], {"1", "2", "3", "4"})

    def test_f01_03_onderdeel_max_8_ceiling_and_exact_level_link_partition(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        collected_ids: set[str] = set()

        def inspect_visible_cards() -> dict[str, Any]:
            return dict(
                probe.page.evaluate(
                    """() => {
                      const isVis = (el) => {
                        const v = typeof el.checkVisibility === 'function'
                          ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                          : window.getComputedStyle(el).display !== 'none';
                        const r = el.getBoundingClientRect();
                        return v && r.width > 0 && r.height > 0;
                      };
                      const cards = Array.from(document.querySelectorAll('[data-level][data-onderdeel]'))
                        .filter(isVis)
                        .map((card) => ({
                          level: card.getAttribute('data-level'),
                          onderdeel: card.getAttribute('data-onderdeel'),
                          links: Array.from(card.querySelectorAll('[data-lesson-link]'))
                            .map((a) => a.getAttribute('data-lesson-link')),
                        }));
                      const visibleLinks = Array.from(document.querySelectorAll('[data-lesson-link]'))
                        .filter(isVis)
                        .map((a) => a.getAttribute('data-lesson-link'));
                      return { cards, visibleLinks };
                    }"""
                )
            )

        # Niveau 1: 1 Basiscursus card, 5 weekly links
        probe.page.locator('[role="tab"][data-level="1"]').click()
        n1_data = inspect_visible_cards()
        self.assertEqual(len(n1_data["cards"]), 1, f"Niveau 1 must render 1 card: {n1_data}")
        self.assertEqual(n1_data["cards"][0]["level"], "1")
        self.assertIn(n1_data["cards"][0]["onderdeel"], {"basis", "basiscursus"})
        expected_n1 = {f"n1-basis-w{w}" for w in WEEKS}
        self.assertEqual(set(n1_data["visibleLinks"]), expected_n1)
        collected_ids.update(n1_data["visibleLinks"])

        # Niveaus 2, 3, 4: exact 8 onderdelen (enforcing <= 8 ceiling), 40 links each
        for level in (2, 3, 4):
            probe.page.locator(f'[role="tab"][data-level="{level}"]').click()
            data = inspect_visible_cards()
            cards = data["cards"]
            self.assertLessEqual(
                len(cards), 8, f"Niveau {level} exceeded max 8 onderdelen ceiling: {len(cards)}"
            )
            self.assertEqual(len(cards), 8, f"Niveau {level} must render exact 8 onderdelen")
            slugs = [c["onderdeel"] for c in cards]
            self.assertEqual(len(set(slugs)), 8, f"Duplicate onderdeel cards on Niveau {level}")
            self.assertEqual(set(slugs), set(CANONICAL_ONDERDELEN))
            for card in cards:
                self.assertEqual(card["level"], str(level))
                slug = card["onderdeel"]
                expected_card_links = {f"n{level}-{slug}-w{w}" for w in WEEKS}
                self.assertEqual(
                    set(card["links"]),
                    expected_card_links,
                    f"Card {level}/{slug} links mismatch: {card['links']}",
                )
            expected_level_links = {
                f"n{level}-{slug}-w{w}" for slug in CANONICAL_ONDERDELEN for w in WEEKS
            }
            self.assertEqual(set(data["visibleLinks"]), expected_level_links)
            collected_ids.update(data["visibleLinks"])

        self.assertEqual(collected_ids, set(ALL_LESSON_IDS))
        self.assertEqual(len(collected_ids), 125)
        self.assert_no_runtime_errors(probe)

    def test_f01_04_curriculum_index_exact_125_unique_ids_no_invalid_entries(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        walked = self._walk_curriculum(probe.page)
        self.assertTrue(walked.get("exists"), "window.O365.CURRICULUM is missing on index.html")
        found_ids = set(walked["lessonIds"])
        self.assertEqual(
            found_ids,
            set(ALL_LESSON_IDS),
            f"CURRICULUM lesson ID mismatch: extra={found_ids - set(ALL_LESSON_IDS)}, "
            f"missing={set(ALL_LESSON_IDS) - found_ids}",
        )
        self.assertEqual(
            walked["duplicateIdGroups"],
            [],
            f"Duplicate lesson IDs inside CURRICULUM arrays: {walked['duplicateIdGroups']}",
        )
        non_basis_slugs = set(walked["nonBasisSlugs"])
        if non_basis_slugs:
            self.assertLessEqual(
                len(non_basis_slugs),
                8,
                f"CURRICULUM defines >8 onderdelen for N2-N4: {non_basis_slugs}",
            )
            self.assertTrue(
                non_basis_slugs.issubset(set(CANONICAL_ONDERDELEN)),
                f"Non-canonical onderdelen in CURRICULUM: {non_basis_slugs - set(CANONICAL_ONDERDELEN)}",
            )

        titles_by_id: dict[str, str] = {}
        for obj in walked["lessonObjects"]:
            lid = obj["id"]
            if obj["durationMinutes"] is not None:
                self.assertEqual(
                    obj["durationMinutes"],
                    LESSON_DURATION_MINUTES,
                    f"CURRICULUM {lid}: durationMinutes != 90",
                )
            if obj["title"] is not None:
                self.assertTrue(obj["title"].strip(), f"CURRICULUM {lid}: blank title")
                self.assert_no_placeholder_text(obj["title"], f"CURRICULUM[{lid}]", is_html=False)
                titles_by_id[lid] = obj["title"].strip().casefold()

        if len(titles_by_id) == len(ALL_LESSON_IDS):
            self.assertEqual(
                len(set(titles_by_id.values())),
                len(ALL_LESSON_IDS),
                "CURRICULUM contains duplicate lesson titles across the 125 lessons",
            )

    def test_f01_05_portal_corrupted_and_blocked_storage_resilience(self) -> None:
        # 1. Corrupted localStorage JSON under contracted prefix o365_mbo_v1_
        corrupt_probe = self.open_page(
            "index.html",
            viewport="desktop",
            init_script=CORRUPTED_STORAGE_INIT_SCRIPT,
        )
        self.assert_no_runtime_errors(corrupt_probe)
        for level in ("1", "2", "3", "4"):
            corrupt_probe.page.locator(f'[role="tab"][data-level="{level}"]').click()
            self.assertEqual(
                corrupt_probe.page.locator(f'[role="tab"][data-level="{level}"]').get_attribute(
                    "aria-selected"
                ),
                "true",
            )
        name_input = corrupt_probe.page.locator("#student-name-input")
        self.assertTrue(name_input.is_visible())
        name_input.fill("Daan")
        self.assertEqual(name_input.input_value(), "Daan")
        self.assert_no_runtime_errors(corrupt_probe)

        # 2. Blocked localStorage (SecurityError)
        blocked_probe = self.open_page(
            "index.html", viewport="desktop", block_local_storage=True
        )
        self.assert_no_runtime_errors(blocked_probe)
        is_persistent = blocked_probe.page.evaluate(
            "() => window.O365.SafeStorage.isPersistent()"
        )
        self.assertFalse(is_persistent)
        saved_name = blocked_probe.page.evaluate(
            "() => { window.O365.SafeStorage.setStudentName('Amina'); return window.O365.SafeStorage.getStudentName(); }"
        )
        self.assertEqual(saved_name, "Amina")
        for level in ("2", "4", "1"):
            blocked_probe.page.locator(f'[role="tab"][data-level="{level}"]').click()
        self.assertTrue(blocked_probe.page.locator("#student-name-input").is_visible())
        self.assert_no_runtime_errors(blocked_probe)

    def test_f01_06_student_name_input_boundaries_xss_and_passport_print(self) -> None:
        probe = self.open_page(
            "index.html",
            viewport="mobile",
            init_script=PRINT_STUB_INIT_SCRIPT,
        )
        self.assert_no_runtime_errors(probe)
        name_input = probe.page.locator("#student-name-input")
        passport_btn = probe.page.locator('[data-action="print-passport"]')
        self.assertTrue(name_input.is_visible())
        self.assertTrue(passport_btn.is_visible())

        long_name = "Zoë-Marie " * 20
        xss_name = '<img src=x onerror="window.__nameXss=1"><b>Test</b>'
        for value in ("", "   ", xss_name, long_name, "Zoë van 't Hof-de Vries"):
            name_input.fill(value)
            name_input.dispatch_event("input")
            name_input.dispatch_event("change")
            name_input.blur()
            if value in {"", long_name}:
                passport_btn.click()
                self.assert_no_horizontal_overflow(probe.page)

        self.assert_no_runtime_errors(probe)
        self.assertIsNone(probe.page.evaluate("() => window.__nameXss"))
        self.assertEqual(probe.page.locator('img[src="x"]').count(), 0)
        stored = probe.page.evaluate("() => window.O365.SafeStorage.getStudentName()")
        self.assertEqual(stored, "Zoë van 't Hof-de Vries")
        self.assert_no_horizontal_overflow(probe.page)


# ---------------------------------------------------------------------------
# Feature F02: Niveau 1 (Entree) 5-Week Basiscursus (6 Tests)
# ---------------------------------------------------------------------------


class TestF02Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F02 (Niveau 1 5-week Basiscursus)."""

    def test_f02_01_n1_week0_week6_and_wrong_slug_rejected(self) -> None:
        n1_dir = self.site_root() / "lessen" / "niveau-1"
        self.assertTrue(n1_dir.is_dir(), f"Missing directory: {n1_dir}")
        html_files = sorted(p.name for p in n1_dir.glob("*.html"))
        self.assertEqual(
            html_files,
            [f"week-{w}.html" for w in WEEKS],
            f"Niveau 1 must contain exact week-1..5.html, found {html_files}",
        )

        for bad_id in ("n1-basis-w0", "n1-basis-w6", "n1-word-w1", "n1-excel-w5"):
            with self.subTest(bad_id=bad_id):
                self._assert_invalid_lesson_fallback(f"id={bad_id}")

    def test_f02_02_n1_isexam_transition_and_90min_phase_boundaries(self) -> None:
        probe = self._open_lesson_and_wait(
            "lessen/niveau-1/week-1.html",
            lesson_id="n1-basis-w1",
            expected_engine="onedrive",
        )
        self.assert_no_runtime_errors(probe)
        lessons = self._get_lessons_map(probe.page)

        for w in WEEKS:
            lid = f"n1-basis-w{w}"
            self.assertIn(lid, lessons, f"Missing {lid} in window.O365.LESSONS")
            lesson = lessons[lid]
            self.assertEqual(lesson.get("level"), 1)
            self.assertEqual(lesson.get("onderdeel"), "basis")
            self.assertEqual(lesson.get("week"), w)
            self.assertIs(lesson.get("isExam"), w == EXAM_WEEK)
            self.assertEqual(lesson.get("durationMinutes"), LESSON_DURATION_MINUTES)
            phases = lesson.get("lesopbouw")
            self.assertIsInstance(phases, list)
            self.assertGreaterEqual(len(phases), 1)
            for phase in phases:
                self.assertGreater(phase["minuten"], 0)
                self.assertTrue(str(phase["fase"]).strip())
                self.assertTrue(str(phase["beschrijving"]).strip())
            self.assertEqual(sum(p["minuten"] for p in phases), LESSON_DURATION_MINUTES)

        # Also verify week-5.html mounts n1-basis-w5 cleanly
        w5_probe = self._open_lesson_and_wait(
            "lessen/niveau-1/week-5.html", lesson_id="n1-basis-w5"
        )
        self.assert_no_runtime_errors(w5_probe)

    def test_f02_03_n1_week5_multi_engine_excel_and_powerpoint_switching(self) -> None:
        for rel_path, query in (
            ("lessen/niveau-1/week-5.html", ""),
            ("les.html", "id=n1-basis-w5"),
        ):
            with self.subTest(entry=f"{rel_path}?{query}"):
                probe = self._open_lesson_and_wait(
                    rel_path, lesson_id="n1-basis-w5", query=query
                )
                self.assert_no_runtime_errors(probe)
                lessons = self._get_lessons_map(probe.page)
                missions = lessons["n1-basis-w5"]["missions"]
                self.assertGreaterEqual(len(missions), 3)
                mission_engines = {m["engine"] for m in missions}
                self.assertTrue(
                    {"excel", "powerpoint"}.issubset(mission_engines),
                    f"n1-basis-w5 must include both excel and powerpoint engines: {mission_engines}",
                )
                self.assertTrue(mission_engines.issubset(set(ALL_ENGINES)))

                # Click every mission tab and cycle back to first tab
                for idx in [*range(len(missions)), 0]:
                    m = missions[idx]
                    probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                    eng_sel = f'[data-simulator-engine="{m["engine"]}"]'
                    probe.page.locator(eng_sel).wait_for(state="visible", timeout=5000)
                    self.assertEqual(probe.page.locator("[data-simulator-engine]").count(), 1)
                    self.assert_no_passive_quiz_only(probe.page, eng_sel)

                self.assert_no_runtime_errors(probe)

    def test_f02_04_n1_week5_79_vs_80_pass_threshold_boundary(self) -> None:
        probe = self._open_lesson_and_wait(
            "lessen/niveau-1/week-5.html", lesson_id="n1-basis-w5"
        )
        self.assert_no_runtime_errors(probe)
        self.assertFalse(self._is_certificate_unlocked(probe.page))
        self.assertLess(
            self._parse_int_metric(probe.page, '[data-metric="score"]', label="n1-basis-w5"),
            PASS_THRESHOLD_PERCENT,
        )

        outcome = probe.page.evaluate(
            """() => {
              const S = window.O365.SafeStorage;
              S.resetAll();
              for (let w = 1; w <= 4; w++) {
                S.saveLessonResult(`n1-basis-w${w}`, {
                  score: 85, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              S.saveLessonResult('n1-basis-w5', {
                score: 79, passed: false, errors: 3, completedMissions: 2, totalMissions: 3, timestamp: Date.now(),
              });
              const r79 = S.getLessonResult('n1-basis-w5');
              const stats4of5 = S.getModuleStats(1, 'basis');

              for (let w = 1; w <= 5; w++) {
                S.saveLessonResult(`n1-basis-w${w}`, {
                  score: 79, passed: false, errors: 3, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const statsAll79 = S.getModuleStats(1, 'basis');

              for (let w = 1; w <= 5; w++) {
                S.saveLessonResult(`n1-basis-w${w}`, {
                  score: 80, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const r80 = S.getLessonResult('n1-basis-w5');
              const statsAll80 = S.getModuleStats(1, 'basis');
              const levelStats80 = S.getLevelStats(1);
              return { r79, stats4of5, statsAll79, r80, statsAll80, levelStats80 };
            }"""
        )

        self.assertEqual(outcome["r79"]["score"], 79)
        self.assertFalse(outcome["r79"]["passed"])
        self.assertEqual(outcome["stats4of5"]["passed"], 4)
        self.assertEqual(outcome["stats4of5"]["total"], 5)
        self.assertFalse(outcome["stats4of5"]["certificateReady"])

        self.assertEqual(outcome["statsAll79"]["passed"], 0)
        self.assertFalse(outcome["statsAll79"]["certificateReady"])

        self.assertEqual(outcome["r80"]["score"], 80)
        self.assertTrue(outcome["r80"]["passed"])
        self.assertEqual(outcome["statsAll80"]["completed"], 5)
        self.assertEqual(outcome["statsAll80"]["passed"], 5)
        self.assertEqual(outcome["statsAll80"]["total"], 5)
        self.assertEqual(outcome["statsAll80"]["avgScore"], 80)
        self.assertTrue(outcome["statsAll80"]["certificateReady"])
        self.assertEqual(outcome["levelStats80"]["completed"], 5)
        self.assertEqual(outcome["levelStats80"]["passed"], 5)
        self.assertEqual(outcome["levelStats80"]["total"], 5)
        self.assert_no_runtime_errors(probe)

    def test_f02_05_n1_locked_html_depth_and_zero_portal_escape_links(self) -> None:
        for w in WEEKS:
            lid = f"n1-basis-w{w}"
            rel = f"lessen/niveau-1/week-{w}.html"
            with self.subTest(lesson=lid):
                html_text = self.read_site_file(rel)
                parsed = parse_html(html_text)
                self.assertEqual(parsed.body_attrs.get("data-lesson-id"), lid)
                self.assertEqual(parsed.body_attrs.get("data-locked"), "true")
                self.assertEqual(parsed.body_attrs.get("data-root"), "../../")
                self.assert_no_external_cdns(html_text, rel)
                self.assert_relative_asset_paths(html_text, rel)
                self.assert_no_module_or_local_fetch(html_text, rel, is_html=True)
                self.assert_no_eu_emblem(html_text, rel)

                probe = self._open_lesson_and_wait(rel, lesson_id=lid)
                self.assert_no_runtime_errors(probe)
                app = probe.page.locator("#app")
                self.assertEqual(app.get_attribute("data-lesson-id"), lid)
                self.assertEqual(app.get_attribute("data-level"), "1")
                self.assertEqual(app.get_attribute("data-onderdeel"), "basis")
                self.assertEqual(app.get_attribute("data-week"), str(w))
                self.assertEqual(app.get_attribute("data-locked"), "true")
                self.assertTrue(
                    probe.page.evaluate(
                        "() => document.body.classList.contains('is-locked')"
                    )
                )
                escapes = self._find_visible_portal_escape_links(
                    probe.page, current_rel_path=rel
                )
                self.assertEqual(
                    escapes, [], f"Locked {rel} exposes visible escape links: {escapes}"
                )

    def test_f02_06_n1_all_five_weeks_engines_schema_and_compliance(self) -> None:
        lesson_titles: list[str] = []
        mission_ids: list[str] = []
        mission_titles: list[str] = []

        for w in WEEKS:
            lid = f"n1-basis-w{w}"
            rel = f"lessen/niveau-1/week-{w}.html"
            expected_engines = N1_LESSON_ENGINES[lid]
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(rel, lesson_id=lid)
                self.assert_no_runtime_errors(probe)
                mounted_eng = probe.page.locator("[data-simulator-engine]").first.get_attribute(
                    "data-simulator-engine"
                )
                self.assertIn(mounted_eng, expected_engines)
                self.assert_no_passive_quiz_only(
                    probe.page, f'[data-simulator-engine="{mounted_eng}"]'
                )
                lessons = self._get_lessons_map(probe.page)
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=1,
                    expected_onderdeel="basis",
                    expected_week=w,
                    expected_engines=expected_engines,
                )
                lesson_titles.append(lesson["title"].strip().casefold())
                for m in lesson["missions"]:
                    mission_ids.append(m["id"])
                    mission_titles.append(m["title"].strip().casefold())

        self.assertEqual(len(set(lesson_titles)), 5, "Duplicate titles in Niveau 1")
        self.assertGreaterEqual(len(mission_ids), 15)
        self.assertEqual(len(set(mission_ids)), len(mission_ids), "Duplicate mission IDs in N1")
        self.assertEqual(
            len(set(mission_titles)), len(mission_titles), "Duplicate mission titles in N1"
        )


# ---------------------------------------------------------------------------
# Feature F03: Niveaus 2, 3, 4 Modular Track (6 Tests)
# ---------------------------------------------------------------------------


class TestF03Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F03 (Niveaus 2, 3, 4 modular track)."""

    def test_f03_01_non_canonical_slugs_and_out_of_range_ids_rejected(self) -> None:
        invalid_ids = (
            "n2-access-w1",
            "n3-publisher-w2",
            "n4-copilot-w1",
            "n2-onedrive-w1",
            "n3-teams-chat-w1",
            "n2-basis-w1",
            "n3-basis-w5",
            "n4-basis-w1",
            "n0-word-w1",
            "n5-word-w1",
            "n2-word-w0",
            "n4-excel-w6",
        )
        for bad_id in invalid_ids:
            with self.subTest(bad_id=bad_id):
                self._assert_invalid_lesson_fallback(f"id={bad_id}")

    def test_f03_02_filesystem_exact_8_onderdelen_x_5_weeks_and_static_hygiene(self) -> None:
        root = self.site_root()
        for level in (2, 3, 4):
            level_dir = root / "lessen" / f"niveau-{level}"
            self.assertTrue(level_dir.is_dir(), f"Missing {level_dir}")
            subdirs = sorted(p.name for p in level_dir.iterdir() if p.is_dir())
            self.assertLessEqual(len(subdirs), 8, f"Niveau {level} exceeds 8 onderdelen")
            self.assertEqual(
                set(subdirs),
                set(CANONICAL_ONDERDELEN),
                f"Niveau {level} onderdelen mismatch: {subdirs}",
            )
            for slug in CANONICAL_ONDERDELEN:
                self.assert_file_exists(f"js/data/n{level}-{slug}.js")
                slug_dir = level_dir / slug
                html_files = sorted(p.name for p in slug_dir.glob("*.html"))
                self.assertEqual(
                    html_files,
                    [f"week-{w}.html" for w in WEEKS],
                    f"Niveau {level}/{slug} must have exact week-1..5.html",
                )
                for w in WEEKS:
                    lid = f"n{level}-{slug}-w{w}"
                    rel = f"lessen/niveau-{level}/{slug}/week-{w}.html"
                    html_text = self.read_site_file(rel)
                    parsed = parse_html(html_text)
                    self.assertEqual(parsed.body_attrs.get("data-lesson-id"), lid)
                    self.assertEqual(parsed.body_attrs.get("data-locked"), "true")
                    self.assertEqual(parsed.body_attrs.get("data-root"), "../../../")
                    self.assert_no_external_cdns(html_text, rel)
                    self.assert_relative_asset_paths(html_text, rel)
                    self.assert_no_module_or_local_fetch(html_text, rel, is_html=True)
                    self.assert_no_eu_emblem(html_text, rel)

    def test_f03_03_week1_week4_week5_isexam_and_90min_boundaries_n2_n3_n4(self) -> None:
        sample_packs = (
            (2, "word"),
            (2, "excel"),
            (2, "onedrive-sharepoint"),
            (3, "powerpoint"),
            (3, "outlook"),
            (3, "teams"),
            (4, "onenote-forms-planner"),
            (4, "veilig-ai"),
        )
        for level, slug in sample_packs:
            w5_id = f"n{level}-{slug}-w5"
            rel = f"lessen/niveau-{level}/{slug}/week-5.html"
            expected_eng = ONDERDEEL_TO_ENGINE[slug]
            with self.subTest(pack=f"n{level}-{slug}"):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=w5_id, expected_engine=expected_eng
                )
                self.assert_no_runtime_errors(probe)
                lessons = self._get_lessons_map(probe.page)
                for w in WEEKS:
                    lid = f"n{level}-{slug}-w{w}"
                    self.assertIn(lid, lessons, f"Missing {lid} in pack n{level}-{slug}")
                    self._assert_lesson_definition_schema(
                        lessons[lid],
                        expected_id=lid,
                        expected_level=level,
                        expected_onderdeel=slug,
                        expected_week=w,
                        expected_engines=(expected_eng,),
                    )

    def test_f03_04_vertical_differentiation_zero_clones_across_120_n2_n3_n4_lessons(
        self,
    ) -> None:
        collected_ids: set[str] = set()
        lesson_titles: list[str] = []
        mission_ids: list[str] = []
        per_slug_titles: dict[str, dict[int, set[str]]] = {
            slug: {2: set(), 3: set(), 4: set()} for slug in CANONICAL_ONDERDELEN
        }
        per_slug_briefings: dict[str, dict[int, set[str]]] = {
            slug: {2: set(), 3: set(), 4: set()} for slug in CANONICAL_ONDERDELEN
        }
        mos_corpus: dict[tuple[int, str], str] = {}

        for level in (2, 3, 4):
            for slug in CANONICAL_ONDERDELEN:
                w1_id = f"n{level}-{slug}-w1"
                rel = f"lessen/niveau-{level}/{slug}/week-1.html"
                expected_eng = ONDERDEEL_TO_ENGINE[slug]
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=w1_id, expected_engine=expected_eng
                )
                self.assert_no_runtime_errors(probe)
                lessons = self._get_lessons_map(probe.page)
                mos_parts: list[str] = []
                for w in WEEKS:
                    lid = f"n{level}-{slug}-w{w}"
                    self.assertIn(lid, lessons, f"Missing {lid} after loading {rel}")
                    lesson = lessons[lid]
                    collected_ids.add(lid)
                    lesson_titles.append(lesson["title"].strip().casefold())
                    self.assert_no_nvt_digcomp_codes(
                        lesson.get("digCompRefs", []), f"{lid}.digCompRefs"
                    )
                    self.assert_no_placeholder_text(
                        "\n".join(self._collect_lesson_text_blobs(lesson)),
                        lid,
                        is_html=False,
                    )
                    mos_parts.extend(str(r) for r in lesson.get("mosRefs", []))
                    for m in lesson.get("missions", []):
                        mission_ids.append(m["id"])
                        per_slug_titles[slug][level].add(m["title"].strip().casefold())
                        per_slug_briefings[slug][level].add(m["briefing"].strip().casefold())
                mos_corpus[(level, slug)] = " ".join(mos_parts).upper()
                probe.close()

        expected_n2_n4 = {lid for lid in ALL_LESSON_IDS if not lid.startswith("n1-")}
        self.assertEqual(collected_ids, expected_n2_n4)
        self.assertEqual(len(collected_ids), 120)
        self.assertEqual(
            len(set(lesson_titles)),
            120,
            "Duplicate lesson titles found across N2-N4 lessons",
        )
        self.assertGreaterEqual(len(mission_ids), 360)
        self.assertEqual(
            len(set(mission_ids)),
            len(mission_ids),
            "Duplicate mission IDs found across N2-N4",
        )

        for slug in CANONICAL_ONDERDELEN:
            for a, b in ((2, 3), (3, 4), (2, 4)):
                title_overlap = per_slug_titles[slug][a] & per_slug_titles[slug][b]
                self.assertEqual(
                    title_overlap,
                    set(),
                    f"Cloned mission titles between N{a} and N{b} in {slug}: {title_overlap}",
                )
                brief_overlap = per_slug_briefings[slug][a] & per_slug_briefings[slug][b]
                self.assertEqual(
                    brief_overlap,
                    set(),
                    f"Cloned mission briefings between N{a} and N{b} in {slug}: {brief_overlap}",
                )

        # Vertical MOS differentiation markers (PROJECT.md Architecture L35-36)
        self.assertIn("MO-110", mos_corpus[(3, "word")])
        self.assertIn("MO-111", mos_corpus[(4, "word")])
        self.assertIn("MO-210", mos_corpus[(3, "excel")])
        self.assertIn("MO-211", mos_corpus[(4, "excel")])

    def test_f03_05_module_and_level_stats_isolation_n2_n3_n4(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        res = probe.page.evaluate(
            """() => {
              const S = window.O365.SafeStorage;
              S.resetAll();
              const initialLevels = [2, 3, 4].map((lvl) => ({ lvl, stats: S.getLevelStats(lvl) }));
              const initialMods = [2, 3, 4].map((lvl) => ({ lvl, stats: S.getModuleStats(lvl, 'word') }));

              for (let w = 1; w <= 4; w++) {
                S.saveLessonResult(`n2-word-w${w}`, {
                  score: 90, passed: true, errors: 0, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              S.saveLessonResult('n2-word-w5', {
                score: 79, passed: false, errors: 4, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
              });
              const partialN2Word = S.getModuleStats(2, 'word');

              S.saveLessonResult('n2-word-w5', {
                score: 80, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
              });
              const passedN2Word = S.getModuleStats(2, 'word');
              const n2LevelAfter = S.getLevelStats(2);
              const n3WordAfter = S.getModuleStats(3, 'word');
              const n4WordAfter = S.getModuleStats(4, 'word');
              const n2ExcelAfter = S.getModuleStats(2, 'excel');
              const n3LevelAfter = S.getLevelStats(3);
              const n4LevelAfter = S.getLevelStats(4);
              return {
                initialLevels,
                initialMods,
                partialN2Word,
                passedN2Word,
                n2LevelAfter,
                n3WordAfter,
                n4WordAfter,
                n2ExcelAfter,
                n3LevelAfter,
                n4LevelAfter,
              };
            }"""
        )

        for item in res["initialLevels"]:
            self.assertEqual(item["stats"]["completed"], 0)
            self.assertEqual(item["stats"]["passed"], 0)
            self.assertEqual(item["stats"]["total"], 40)
        for item in res["initialMods"]:
            self.assertEqual(item["stats"]["completed"], 0)
            self.assertEqual(item["stats"]["passed"], 0)
            self.assertEqual(item["stats"]["total"], 5)
            self.assertFalse(item["stats"]["certificateReady"])

        self.assertEqual(res["partialN2Word"]["passed"], 4)
        self.assertEqual(res["partialN2Word"]["total"], 5)
        self.assertFalse(res["partialN2Word"]["certificateReady"])

        self.assertEqual(res["passedN2Word"]["completed"], 5)
        self.assertEqual(res["passedN2Word"]["passed"], 5)
        self.assertEqual(res["passedN2Word"]["total"], 5)
        self.assertTrue(res["passedN2Word"]["certificateReady"])
        self.assertEqual(res["n2LevelAfter"]["passed"], 5)
        self.assertEqual(res["n2LevelAfter"]["total"], 40)

        # Cross-level and cross-onderdeel isolation
        self.assertEqual(res["n3WordAfter"]["passed"], 0)
        self.assertEqual(res["n4WordAfter"]["passed"], 0)
        self.assertEqual(res["n2ExcelAfter"]["passed"], 0)
        self.assertEqual(res["n3LevelAfter"]["passed"], 0)
        self.assertEqual(res["n4LevelAfter"]["passed"], 0)
        self.assert_no_runtime_errors(probe)

    def test_f03_06_n2_n3_n4_locked_html_isolation_and_canvas_viewport(self) -> None:
        samples = (
            ("lessen/niveau-2/word/week-1.html", "n2-word-w1", 2, "word", 1, "word"),
            ("lessen/niveau-3/excel/week-5.html", "n3-excel-w5", 3, "excel", 5, "excel"),
            ("lessen/niveau-4/powerpoint/week-1.html", "n4-powerpoint-w1", 4, "powerpoint", 1, "powerpoint"),
            ("lessen/niveau-4/outlook/week-5.html", "n4-outlook-w5", 4, "outlook", 5, "outlook"),
            ("lessen/niveau-3/teams/week-1.html", "n3-teams-w1", 3, "teams", 1, "teams"),
        )
        for rel, lid, level, slug, week, engine in samples:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine=engine, viewport="canvas"
                )
                self.assert_no_runtime_errors(probe)
                app = probe.page.locator("#app")
                self.assertEqual(app.get_attribute("data-lesson-id"), lid)
                self.assertEqual(app.get_attribute("data-level"), str(level))
                self.assertEqual(app.get_attribute("data-onderdeel"), slug)
                self.assertEqual(app.get_attribute("data-week"), str(week))
                self.assertEqual(app.get_attribute("data-locked"), "true")
                self.assertTrue(
                    probe.page.evaluate(
                        "() => document.body.classList.contains('is-locked')"
                    )
                )
                escapes = self._find_visible_portal_escape_links(
                    probe.page, current_rel_path=rel
                )
                self.assertEqual(escapes, [], f"{rel} leaked visible links: {escapes}")
                self.assert_no_passive_quiz_only(
                    probe.page, f'[data-simulator-engine="{engine}"]'
                )
                self.assert_no_horizontal_overflow(probe.page)


# ---------------------------------------------------------------------------
# Feature F04: 90-Minute Structured Lesson Plan & Game Shell (6 Tests)
# ---------------------------------------------------------------------------


class TestF04Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F04 (90-minute lesson plan & GameShell)."""

    def test_f04_01_missing_empty_traversal_and_xss_lesson_id_fallback(self) -> None:
        cases = (
            ("", None),
            ("id=", None),
            ("id=%20%20", None),
            ("id=../../index", None),
            (
                "id=%3Cimg%20src%3Dx%20onerror%3D%22window.__lesIdXss%3D1%22%3E",
                "__lesIdXss",
            ),
        )
        for query, xss_flag in cases:
            with self.subTest(query=query):
                self._assert_invalid_lesson_fallback(query, xss_flag=xss_flag)

    def test_f04_02_lesplan_drawer_toggle_cycle_and_exact_90min_rendering(self) -> None:
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-word-w1",
            expected_engine="word",
            query="id=n2-word-w1",
        )
        self.assert_no_runtime_errors(probe)

        toggle = probe.page.locator('[data-action="toggle-lesplan"]')
        panel = probe.page.locator('[data-panel="lesplan"]')
        self.assertEqual(toggle.count(), 1)
        self.assertEqual(panel.count(), 1)

        initial_vis = panel.is_visible()
        toggle.click()
        after_first = panel.is_visible()
        self.assertNotEqual(
            after_first,
            initial_vis,
            "[data-action='toggle-lesplan'] failed to toggle [data-panel='lesplan'] visibility",
        )
        toggle.click()
        after_second = panel.is_visible()
        self.assertEqual(
            after_second,
            initial_vis,
            "Second click on [data-action='toggle-lesplan'] failed to restore panel state",
        )

        # Ensure panel is open to inspect rendered 90-minute phases
        if not panel.is_visible():
            toggle.click()
        self.assertTrue(panel.is_visible())

        lesson = self._get_lessons_map(probe.page)["n2-word-w1"]
        self.assertEqual(lesson["durationMinutes"], LESSON_DURATION_MINUTES)
        phases = lesson["lesopbouw"]
        self.assertEqual(sum(p["minuten"] for p in phases), LESSON_DURATION_MINUTES)

        panel_text = (panel.inner_text() or "").strip()
        self.assertIn("90", panel_text, "[data-panel='lesplan'] must display 90-minute total")
        for phase in phases:
            fase_name = str(phase["fase"]).strip()
            min_str = str(phase["minuten"])
            self.assertTrue(
                fase_name.casefold() in panel_text.casefold() or min_str in panel_text,
                f"Lesplan panel missing phase {fase_name!r} / {min_str} min: {panel_text!r}",
            )
        self.assert_no_runtime_errors(probe)

    def test_f04_03_spiekbriefje_toggle_and_rejected_fullscreen_resilience(self) -> None:
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-excel-w1",
            expected_engine="excel",
            query="id=n2-excel-w1",
            init_script=REJECT_FULLSCREEN_INIT_SCRIPT,
        )
        self.assert_no_runtime_errors(probe)

        lesson = self._get_lessons_map(probe.page)["n2-excel-w1"]
        tips = lesson.get("spiekbriefje", [])
        self.assertGreaterEqual(len(tips), 1)
        first_titel = str(tips[0]["titel"]).strip()
        first_tekst = str(tips[0]["tekst"]).strip()[:20]

        spiek_btn = probe.page.locator('[data-action="toggle-spiekbriefje"]')
        self.assertTrue(spiek_btn.is_visible())
        spiek_btn.click()
        visible_text = probe.page.evaluate("() => (document.body.innerText || '')")
        if first_titel.casefold() not in visible_text.casefold() and (
            first_tekst.casefold() not in visible_text.casefold()
        ):
            # In case it started open and first click closed it, click once more
            spiek_btn.click()
            visible_text = probe.page.evaluate("() => (document.body.innerText || '')")

        self.assertTrue(
            first_titel.casefold() in visible_text.casefold()
            or first_tekst.casefold() in visible_text.casefold(),
            f"Spiekbriefje content ({first_titel!r}) never became visible on toggle",
        )
        spiek_btn.click()

        fs_btn = probe.page.locator('[data-action="toggle-fullscreen"]')
        self.assertTrue(fs_btn.is_visible())
        fs_btn.click()
        probe.page.wait_for_timeout(150)
        self.assert_no_runtime_errors(probe)

    def test_f04_04_initial_boundary_state_zero_score_zero_errors_cert_locked(self) -> None:
        for lid in ("n2-word-w1", "n2-word-w5"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="word",
                    query=f"id={lid}",
                )
                self.assert_no_runtime_errors(probe)
                self.assertEqual(
                    self._parse_int_metric(probe.page, '[data-metric="errors"]', label=lid),
                    0,
                )
                self.assertEqual(
                    self._parse_int_metric(probe.page, '[data-metric="score"]', label=lid),
                    0,
                )
                checks = probe.page.evaluate(
                    "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
                )
                self.assertGreaterEqual(len(checks), 2)
                self.assertTrue(
                    all(c == "false" for c in checks),
                    f"{lid}: expected all initial checks data-done='false', got {checks}",
                )
                self.assertFalse(
                    self._is_certificate_unlocked(probe.page),
                    f"{lid}: certificate unlocked on initial 0% state",
                )

    def test_f04_05_rapid_mission_tab_switching_and_checklist_isolation(self) -> None:
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-word-w1",
            expected_engine="word",
            query="id=n2-word-w1",
        )
        self.assert_no_runtime_errors(probe)
        self._assert_mission_tab_switching(
            probe.page, "n2-word-w1", sequence=[0, 1, 2, 0, 2, 1, 1]
        )
        self.assert_no_runtime_errors(probe)

    def test_f04_06_shell_api_record_error_checklist_and_reset_mission_contract(
        self,
    ) -> None:
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-word-w1",
            expected_engine="word",
            query="id=n2-word-w1",
            init_script=ENGINE_CAPTURE_INIT_SCRIPT,
        )
        self.assert_no_runtime_errors(probe)

        api_check = probe.page.evaluate(
            """() => {
              const mount = window.__e2eLastMount;
              if (!mount || !mount.api) return { ok: false };
              const a = mount.api;
              return {
                ok: true,
                hasUpdateChecklist: typeof a.updateChecklist === 'function',
                hasShowFeedback: typeof a.showFeedback === 'function',
                hasRecordError: typeof a.recordError === 'function',
                hasCompleteMission: typeof a.completeMission === 'function',
                firstCheckId: mount.mission && mount.mission.checklist && mount.mission.checklist[0]
                  ? mount.mission.checklist[0].id
                  : null,
              };
            }"""
        )
        self.assertTrue(api_check["ok"], "No live GameShell mount captured")
        self.assertTrue(api_check["hasUpdateChecklist"])
        self.assertTrue(api_check["hasShowFeedback"])
        self.assertTrue(api_check["hasRecordError"])
        self.assertTrue(api_check["hasCompleteMission"])
        first_chk = api_check["firstCheckId"]
        self.assertIsNotNone(first_chk)

        # 1. api.recordError increments [data-metric="errors"] and shows feedback
        probe.page.evaluate(
            "() => window.__e2eLastMount.api.recordError('Fout: verkeerde opmaak gekozen.')"
        )
        self.assertEqual(
            self._parse_int_metric(probe.page, '[data-metric="errors"]', label="after-recordError"),
            1,
        )
        fb = probe.page.locator('[data-role="feedback"]')
        self.assertTrue(fb.is_visible())
        self.assertIn("verkeerde opmaak", (fb.inner_text() or "").casefold())

        # 2. Partial api.updateChecklist marks single check done without unlocking cert
        probe.page.evaluate(
            "(chkId) => window.__e2eLastMount.api.updateChecklist({ [chkId]: true })",
            first_chk,
        )
        self.assertEqual(
            probe.page.locator(f'[data-check-id="{first_chk}"]').get_attribute("data-done"),
            "true",
        )
        self.assertFalse(self._is_certificate_unlocked(probe.page))

        # 3. Real UI [data-action="reset-mission"] resets checklist cleanly (twice)
        reset_btn = probe.page.locator('[data-action="reset-mission"]')
        reset_btn.click()
        states = probe.page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
        )
        self.assertGreaterEqual(len(states), 2)
        self.assertTrue(all(s == "false" for s in states), f"Reset left checks done: {states}")
        err_after_reset = self._parse_int_metric(
            probe.page, '[data-metric="errors"]', label="after-reset"
        )
        self.assertGreaterEqual(err_after_reset, 0)

        # Idempotent second reset on already-clean mission
        reset_btn.click()
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F05: Microsoft Word Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF05Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F05 (Microsoft Word simulator)."""

    def test_f05_01_word_anti_passive_quiz_boundary_all_levels(self) -> None:
        entries = (
            ("lessen/niveau-1/week-3.html", "n1-basis-w3", ""),
            ("les.html", "n2-word-w1", "id=n2-word-w1"),
            ("lessen/niveau-3/word/week-3.html", "n3-word-w3", ""),
            ("lessen/niveau-4/word/week-5.html", "n4-word-w5", ""),
        )
        for rel, lid, query in entries:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="word", query=query
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="word"]'
                )
                metrics = inspect_simulator_interactivity(
                    probe.page, '[data-simulator-engine="word"]'
                )
                self.assertGreaterEqual(metrics["genuineWorkspaceControls"], 3)
                if lid == "n2-word-w1":
                    missions = self._get_lessons_map(probe.page)[lid]["missions"]
                    for m in missions:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="word"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f05_02_word_engine_contract_and_anti_autocomplete_initial_state(self) -> None:
        for rel, lid in (
            ("lessen/niveau-2/word/week-1.html", "n2-word-w1"),
            ("lessen/niveau-4/word/week-5.html", "n4-word-w5"),
        ):
            with self.subTest(lesson=lid):
                self._verify_engine_registration_and_scratch_mount(
                    rel,
                    lesson_id=lid,
                    engine_name="word",
                    display_substr="word",
                    all_missions=True,
                )

    def test_f05_03_word_negative_inputs_regex_metachars_and_xss_safety(self) -> None:
        payloads = (
            "",
            "   ",
            ".*+?^${}()|[]\\",
            '<img src=x onerror="window.__wordXss=1">',
        )
        for lid in ("n2-word-w1", "n3-word-w1"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="word",
                    query=f"id={lid}",
                )
                self.assert_no_runtime_errors(probe)
                self._exercise_negative_simulator_inputs(
                    probe.page,
                    "word",
                    payloads=payloads,
                    xss_flag="__wordXss",
                )
                self.assert_no_runtime_errors(probe)

    def test_f05_04_word_curriculum_integrity_and_mo110_mo111_progression(self) -> None:
        lesson_titles: list[str] = []
        mission_ids: list[str] = []
        mission_titles: list[str] = []
        n3_mos: list[str] = []
        n4_mos: list[str] = []

        # Niveau 1 Week 3 (word)
        p1 = self._open_lesson_and_wait(
            "lessen/niveau-1/week-3.html", lesson_id="n1-basis-w3", expected_engine="word"
        )
        self.assert_no_runtime_errors(p1)
        l1 = self._get_lessons_map(p1.page)["n1-basis-w3"]
        self._assert_lesson_definition_schema(
            l1,
            expected_id="n1-basis-w3",
            expected_level=1,
            expected_onderdeel="basis",
            expected_week=3,
            expected_engines=("word",),
        )
        lesson_titles.append(l1["title"].strip().casefold())
        for m in l1["missions"]:
            mission_ids.append(m["id"])
            mission_titles.append(m["title"].strip().casefold())

        # Niveaus 2, 3, 4 Word (15 lessons)
        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/word/week-1.html"
            probe = self._open_lesson_and_wait(
                rel, lesson_id=f"n{level}-word-w1", expected_engine="word"
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-word-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="word",
                    expected_week=w,
                    expected_engines=("word",),
                )
                lesson_titles.append(lesson["title"].strip().casefold())
                for m in lesson["missions"]:
                    mission_ids.append(m["id"])
                    mission_titles.append(m["title"].strip().casefold())
                if level == 3:
                    n3_mos.extend(str(r) for r in lesson["mosRefs"])
                elif level == 4:
                    n4_mos.extend(str(r) for r in lesson["mosRefs"])

        self.assertEqual(len(set(lesson_titles)), 16)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        self.assertEqual(len(set(mission_titles)), len(mission_titles))
        self.assertIn("MO-110", " ".join(n3_mos).upper())
        self.assertIn("MO-111", " ".join(n4_mos).upper())

    def test_f05_05_word_mission_switch_and_reset_state_isolation(self) -> None:
        for lid in ("n3-word-w1", "n4-word-w1"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="word",
                    query=f"id={lid}",
                    init_script=ENGINE_CAPTURE_INIT_SCRIPT,
                )
                self.assert_no_runtime_errors(probe)
                missions = self._get_lessons_map(probe.page)[lid]["missions"]
                self.assertGreaterEqual(len(missions), 2)

                # Interact on Mission 1
                self._exercise_negative_simulator_inputs(
                    probe.page,
                    "word",
                    payloads=("test-m1",),
                    click_buttons=True,
                )

                # Switch to Mission 2 and verify clean isolation
                m2 = missions[1]
                probe.page.locator(f'[data-mission-tab="{m2["id"]}"]').click()
                m2_checks = probe.page.evaluate(
                    "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => [el.getAttribute('data-check-id'), el.getAttribute('data-done')])"
                )
                self.assertEqual(
                    {cid for cid, _ in m2_checks}, {c["id"] for c in m2["checklist"]}
                )
                self.assertTrue(all(done == "false" for _, done in m2_checks))
                state_ok = probe.page.evaluate(
                    "() => { const s = window.__e2eLastMount && window.__e2eLastMount.controller.getState(); JSON.stringify(s); return s !== null && s !== undefined; }"
                )
                self.assertTrue(state_ok)

                # Switch back to Mission 1 and reset
                m1 = missions[0]
                probe.page.locator(f'[data-mission-tab="{m1["id"]}"]').click()
                probe.page.locator('[data-action="reset-mission"]').click()
                m1_done = probe.page.evaluate(
                    "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
                )
                self.assertTrue(all(d == "false" for d in m1_done))
                self.assert_no_runtime_errors(probe)

    def test_f05_06_word_mobile_and_canvas_overflow_and_touch_targets(self) -> None:
        for rel, lid in (
            ("lessen/niveau-2/word/week-1.html", "n2-word-w1"),
            ("lessen/niveau-4/word/week-5.html", "n4-word-w5"),
        ):
            for vp in ("mobile", "canvas"):
                with self.subTest(lesson=lid, viewport=vp):
                    probe = self._open_lesson_and_wait(
                        rel, lesson_id=lid, expected_engine="word", viewport=vp
                    )
                    self.assert_no_runtime_errors(probe)
                    self.assert_no_horizontal_overflow(probe.page)
                    self.assert_touch_targets_min_size(
                        probe.page,
                        '[data-simulator-engine="word"] button',
                        min_px=44,
                        min_count=2,
                    )


# ---------------------------------------------------------------------------
# Feature F06: Microsoft Excel Practical Simulator & NL+EN Formula Engine (6 Tests)
# ---------------------------------------------------------------------------


class TestF06Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F06 (Excel simulator & ExcelFormula engine)."""

    def test_f06_01_excel_formula_all_five_structured_error_codes(self) -> None:
        probe = self._open_lesson_and_wait(
            "lessen/niveau-3/excel/week-1.html",
            lesson_id="n3-excel-w1",
            expected_engine="excel",
        )
        self.assert_no_runtime_errors(probe)

        report = probe.page.evaluate(
            """() => {
              const EF = window.O365 && window.O365.ExcelFormula;
              if (!EF) return { exists: false };
              const table = {
                A1: 'Appel', B1: 1,
                A2: 'Peer',  B2: 2,
                A3: 'Banaan', B3: 3,
                C1: 100, D1: 0,
                E1: '#VERW!',
                F1: 'appel', G1: 10,
              };
              const getCell = (ref) => {
                const k = String(ref).replace(/\\$/g, '').toUpperCase();
                return Object.prototype.hasOwnProperty.call(table, k) ? table[k] : '';
              };
              let parseThrew = false;
              try {
                EF.parse('=SOM(A1:A3');
              } catch (_err) {
                parseThrew = true;
              }
              return {
                exists: true,
                div0Literal: EF.evaluate('=10/0', getCell).error,
                div0Cell: EF.evaluate('=C1/D1', getCell).error,
                div0Expr: EF.evaluate('=10/(5-5)', getCell).error,
                naam1: EF.evaluate('=NIETBESTAAND(1;2)', getCell).error,
                naam2: EF.evaluate('=ONBEKENDE.FUNC(A1)', getCell).error,
                waarde1: EF.evaluate('="tekst"*5', getCell).error,
                waarde2: EF.evaluate('=F1+G1', getCell).error,
                nbNl: EF.evaluate('=VERT.ZOEKEN("ONBEKEND";A1:B3;2;ONWAAR)', getCell).error,
                nbEn: EF.evaluate('=VLOOKUP("MISSING",A1:B3,2,FALSE)', getCell).error,
                nbMatch: EF.evaluate('=VERGELIJKEN("MISSING";A1:A3;0)', getCell).error,
                lookupControl: EF.evaluate('=VERT.ZOEKEN("Peer";A1:B3;2;ONWAAR)', getCell),
                verwOob: EF.evaluate('=VERT.ZOEKEN("Peer";A1:B3;5;ONWAAR)', getCell).error,
                verwProp: EF.evaluate('=E1+1', getCell).error,
                parseThrew,
                malformedEvalErr: EF.evaluate('=SOM(A1:A3', getCell).error,
              };
            }"""
        )
        self.assertTrue(report.get("exists"), "window.O365.ExcelFormula missing")
        self.assertEqual(
            EXCEL_ERROR_CODES,
            frozenset({"#NAAM?", "#WAARDE!", "#VERW!", "#DEEL/0!", "#N/B"}),
        )

        for key in ("div0Literal", "div0Cell", "div0Expr"):
            self.assertIn("#DEEL/0!", str(report[key] or ""), f"{key}: {report[key]!r}")
        for key in ("naam1", "naam2"):
            self.assertIn("#NAAM?", str(report[key] or ""), f"{key}: {report[key]!r}")
        for key in ("waarde1", "waarde2"):
            self.assertIn("#WAARDE!", str(report[key] or ""), f"{key}: {report[key]!r}")
        for key in ("nbNl", "nbEn", "nbMatch"):
            self.assertIn("#N/B", str(report[key] or ""), f"{key}: {report[key]!r}")

        # Positive lookup control (anti-vacuous check)
        self.assertFalse(report["lookupControl"].get("error"))
        self.assertEqual(report["lookupControl"].get("value"), 2)

        # #VERW! both out-of-bounds col index and propagation
        self.assertIn("#VERW!", str(report["verwOob"] or ""))
        self.assertIn("#VERW!", str(report["verwProp"] or ""))

        # Malformed syntax boundary
        self.assertTrue(report["parseThrew"], "parse('=SOM(A1:A3') must throw")
        self.assertTrue(bool(report["malformedEvalErr"]))
        self.assert_no_runtime_errors(probe)

    def test_f06_02_excel_formula_circular_refs_and_diamond_dag_boundary(self) -> None:
        probe = self._open_lesson_and_wait(
            "lessen/niveau-3/excel/week-1.html",
            lesson_id="n3-excel-w1",
            expected_engine="excel",
        )
        self.assert_no_runtime_errors(probe)

        report = probe.page.evaluate(
            """() => {
              const EF = window.O365.ExcelFormula;
              const directSelf = EF.evaluate('=A1+1', () => 10, new Set(['A1']));
              const directRange = EF.evaluate('=SOM(A1:A3)', () => 10, new Set(['A1']));

              const makeRunner = (sheet) => {
                let depth = 0;
                const runCell = (ref, visited) => {
                  depth += 1;
                  if (depth > 30) {
                    depth -= 1;
                    return { value: null, error: 'TEST_DEPTH_EXCEEDED' };
                  }
                  const upper = String(ref).replace(/\\$/g, '').toUpperCase();
                  const raw = sheet[upper];
                  if (typeof raw === 'string' && raw.startsWith('=')) {
                    const nextVisited = new Set(visited || []);
                    nextVisited.add(upper);
                    const res = EF.evaluate(
                      raw,
                      (r, v) => {
                        const child = runCell(r, v || nextVisited);
                        return child.error ? child.error : child.value;
                      },
                      nextVisited
                    );
                    depth -= 1;
                    return res;
                  }
                  depth -= 1;
                  return { value: raw, error: null };
                };
                return runCell;
              };

              const cycle2 = makeRunner({ A1: '=B1+1', B1: '=A1+1' })('A1', new Set());
              const cycle3 = makeRunner({ A1: '=B1+1', B1: '=C1+1', C1: '=A1+1' })('A1', new Set());
              const sameCellTwice = EF.evaluate('=D1+D1', (r) => (r.toUpperCase() === 'D1' ? 10 : 0), new Set(['A1']));
              const diamond = makeRunner({
                A1: '=B1+C1',
                B1: '=D1*2',
                C1: '=D1+3',
                D1: 10,
              })('A1', new Set());

              return { directSelf, directRange, cycle2, cycle3, sameCellTwice, diamond };
            }"""
        )

        self.assertTrue(bool(report["directSelf"].get("error")))
        self.assertTrue(bool(report["directRange"].get("error")))
        for key in ("cycle2", "cycle3"):
            err = report[key].get("error")
            self.assertTrue(bool(err), f"{key} must produce circular-ref error")
            self.assertNotEqual(err, "TEST_DEPTH_EXCEEDED", f"{key} looped infinitely")

        self.assertFalse(report["sameCellTwice"].get("error"))
        self.assertEqual(report["sameCellTwice"].get("value"), 20)
        self.assertFalse(
            report["diamond"].get("error"),
            f"Non-cyclic diamond DAG falsely errored: {report['diamond']}",
        )
        self.assertEqual(report["diamond"].get("value"), 33)
        self.assert_no_runtime_errors(probe)

    def test_f06_03_excel_formula_dutch_decimal_comma_semicolon_and_35_aliases(
        self,
    ) -> None:
        probe = self._open_lesson_and_wait(
            "lessen/niveau-3/excel/week-1.html",
            lesson_id="n3-excel-w1",
            expected_engine="excel",
        )
        self.assert_no_runtime_errors(probe)

        report = probe.page.evaluate(
            """(aliases) => {
              const EF = window.O365.ExcelFormula;
              const evalGrade = (formula, c2Val) =>
                EF.evaluate(formula, (ref) => (ref.toUpperCase() === 'C2' ? c2Val : 0));

              const nlFormula = '=ALS(C2>=5,5;"Voldoende";"Onvoldoende")';
              const enFormula = '=IF(C2>=5.5,"Voldoende","Onvoldoende")';

              const nlGrades = [5.49, 5.5, 5.51].map((v) => evalGrade(nlFormula, v));
              const enGrades = [5.49, 5.5, 5.51].map((v) => evalGrade(enFormula, v));
              const roundRes = EF.evaluate('=AFRONDEN(2,345;2)', () => 0);
              const sumRes = EF.evaluate('=SOM(1,5;2,5;3,0)', () => 0);
              const nestedFail = EF.evaluate(
                '=ALS(EN(A1>=5,5;B1>=5,5);"Geslaagd";"Herkansing")',
                (r) => ({ A1: 5.5, B1: 5.49 }[r.toUpperCase()] ?? 0)
              );
              const nestedPass = EF.evaluate(
                '=ALS(EN(A1>=5,5;B1>=5,5);"Geslaagd";"Herkansing")',
                (r) => ({ A1: 5.5, B1: 5.5 }[r.toUpperCase()] ?? 0)
              );

              const aliasMismatches = [];
              for (const [nlName, canonical] of Object.entries(aliases)) {
                const gotUpper = EF.canonicalizeFunctionName(nlName);
                const gotLower = EF.canonicalizeFunctionName(nlName.toLowerCase());
                const gotCanon = EF.canonicalizeFunctionName(canonical);
                if (gotUpper !== canonical || gotLower !== canonical || gotCanon !== canonical) {
                  aliasMismatches.push({ nlName, canonical, gotUpper, gotLower, gotCanon });
                }
              }

              return {
                nlGrades,
                enGrades,
                roundRes,
                sumRes,
                nestedFail,
                nestedPass,
                aliasMismatches,
              };
            }""",
            EXCEL_NL_TO_CANONICAL,
        )

        expected_grades = ["Onvoldoende", "Voldoende", "Voldoende"]
        for label, series in (("NL", report["nlGrades"]), ("EN", report["enGrades"])):
            for idx, exp in enumerate(expected_grades):
                self.assertFalse(series[idx].get("error"), f"{label}[{idx}] errored: {series[idx]}")
                self.assertEqual(series[idx].get("value"), exp)

        self.assertFalse(report["roundRes"].get("error"))
        self.assertAlmostEqual(float(report["roundRes"]["value"]), 2.35, places=6)
        self.assertFalse(report["sumRes"].get("error"))
        self.assertAlmostEqual(float(report["sumRes"]["value"]), 7.0, places=6)
        self.assertFalse(report["nestedFail"].get("error"))
        self.assertEqual(report["nestedFail"]["value"], "Herkansing")
        self.assertFalse(report["nestedPass"].get("error"))
        self.assertEqual(report["nestedPass"]["value"], "Geslaagd")
        self.assertEqual(
            report["aliasMismatches"],
            [],
            f"canonicalizeFunctionName mismatches: {report['aliasMismatches']}",
        )
        self.assert_no_runtime_errors(probe)

    def test_f06_04_excel_formula_anti_hardcoding_ast_and_shift_references(self) -> None:
        probe = self._open_lesson_and_wait(
            "lessen/niveau-3/excel/week-1.html",
            lesson_id="n3-excel-w1",
            expected_engine="excel",
        )
        self.assert_no_runtime_errors(probe)

        report = probe.page.evaluate(
            """() => {
              const EF = window.O365.ExcelFormula;
              const cells = { A1: 50, A2: 50, A3: 50 };
              const getCell = (ref) => cells[String(ref).replace(/\\$/g, '').toUpperCase()] ?? 0;
              const norm = (res) => ({
                value: res.value,
                error: res.error,
                usedFunctions: Array.from(res.usedFunctions || []).map((f) => String(f).toUpperCase()),
                referencedCells: Array.from(res.referencedCells || []).map((c) => String(c).toUpperCase()),
              });

              return {
                literal: norm(EF.evaluate('150', getCell)),
                arithHardcode: norm(EF.evaluate('=50+50+50', getCell)),
                nlSum: norm(EF.evaluate('=SOM(A1:A3)', getCell)),
                enSum: norm(EF.evaluate('=SUM(A1:A3)', getCell)),
                shiftMixed: EF.shiftReferences('=$A$1+$B2+C$3+D4', 2, 1),
                shiftRange: EF.shiftReferences('=SOM(A2:A5)/$B$1', 3, 0),
                shiftZero: EF.shiftReferences('=A1', 0, 0),
                shiftNegValid: EF.shiftReferences('=D5', -2, -2),
                shiftUnderRow: EF.shiftReferences('=A1', -1, 0),
                shiftUnderCol: EF.shiftReferences('=A1', 0, -1),
              };
            }"""
        )

        # Anti-hardcoding AST metadata
        self.assertEqual(report["literal"]["usedFunctions"], [])
        self.assertEqual(report["literal"]["referencedCells"], [])
        self.assertEqual(report["arithHardcode"]["usedFunctions"], [])
        self.assertEqual(report["arithHardcode"]["referencedCells"], [])

        for key in ("nlSum", "enSum"):
            self.assertFalse(report[key]["error"])
            self.assertEqual(report[key]["value"], 150)
            self.assertIn("SUM", report[key]["usedFunctions"])
            self.assertGreaterEqual(len(report[key]["referencedCells"]), 1)
            refs_joined = " ".join(report[key]["referencedCells"])
            self.assertIn("A1", refs_joined)
            self.assertIn("A3", refs_joined)

        # shiftReferences boundaries (whitespace-insensitive uppercase comparison)
        def _clean_formula(val: object) -> str:
            return re.sub(r"\s+", "", str(val)).upper()

        self.assertEqual(_clean_formula(report["shiftMixed"]), "=$A$1+$B4+D$3+E6")
        shifted_range = _clean_formula(report["shiftRange"])
        self.assertIn("A5:A8", shifted_range)
        self.assertIn("/$B$1", shifted_range)
        self.assertEqual(_clean_formula(report["shiftZero"]), "=A1")
        self.assertEqual(_clean_formula(report["shiftNegValid"]), "=B3")

        # Underflow boundary: accept #VERW! or clamped A1; strictly reject A0 / A-1
        for key in ("shiftUnderRow", "shiftUnderCol"):
            val = _clean_formula(report[key])
            self.assertNotIn("A0", val, f"{key} produced invalid A0: {val}")
            self.assertNotIn("A-1", val, f"{key} produced invalid A-1: {val}")
            self.assertTrue(
                "#VERW!" in val or "=A1" in val,
                f"{key} expected #VERW! or clamped =A1, got {val!r}",
            )
        self.assert_no_runtime_errors(probe)

    def test_f06_05_excel_simulator_anti_passive_quiz_and_lifecycle_all_levels(
        self,
    ) -> None:
        # N1 w5 Excel mission (find dynamically)
        p1 = self._open_lesson_and_wait("lessen/niveau-1/week-5.html", lesson_id="n1-basis-w5")
        self.assert_no_runtime_errors(p1)
        n1_excel_missions = [
            m
            for m in self._get_lessons_map(p1.page)["n1-basis-w5"]["missions"]
            if m["engine"] == "excel"
        ]
        self.assertGreaterEqual(len(n1_excel_missions), 1)
        p1.page.locator(f'[data-mission-tab="{n1_excel_missions[0]["id"]}"]').click()
        p1.page.locator('[data-simulator-engine="excel"]').wait_for(state="visible", timeout=5000)
        self.assert_no_passive_quiz_only(p1.page, '[data-simulator-engine="excel"]')
        self.assertGreaterEqual(
            inspect_simulator_interactivity(p1.page, '[data-simulator-engine="excel"]')[
                "genuineWorkspaceControls"
            ],
            3,
        )

        # N2, N3, N4 Excel lessons + full §4 lifecycle check on N2 w1 and N4 w5
        for rel, lid, run_lifecycle in (
            ("lessen/niveau-2/excel/week-1.html", "n2-excel-w1", True),
            ("lessen/niveau-3/excel/week-3.html", "n3-excel-w3", False),
            ("lessen/niveau-4/excel/week-5.html", "n4-excel-w5", True),
        ):
            with self.subTest(lesson=lid):
                if run_lifecycle:
                    probe = self._verify_engine_registration_and_scratch_mount(
                        rel,
                        lesson_id=lid,
                        engine_name="excel",
                        display_substr="excel",
                        all_missions=True,
                    )
                else:
                    probe = self._open_lesson_and_wait(
                        rel, lesson_id=lid, expected_engine="excel"
                    )
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="excel"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="excel"]'
                    )["genuineWorkspaceControls"],
                    3,
                )
                self.assert_no_runtime_errors(probe)

    def test_f06_06_excel_ui_malformed_formula_resilience_overflow_and_mo210_mo211(
        self,
    ) -> None:
        # 1. Overflow on mobile and canvas + malformed formula UI input resilience
        for vp in ("mobile", "canvas"):
            with self.subTest(viewport=vp):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id="n2-excel-w1",
                    expected_engine="excel",
                    query="id=n2-excel-w1",
                    viewport=vp,
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_horizontal_overflow(probe.page)
                if vp == "canvas":
                    self._exercise_negative_simulator_inputs(
                        probe.page,
                        "excel",
                        payloads=("=SOM(", "=10/0", "=ONBEKEND(A1)", ""),
                        click_buttons=True,
                    )
                    self.assert_no_runtime_errors(probe)

        # 2. All 15 N2-N4 Excel lessons schema & MO-210 / MO-211 differentiation
        titles: list[str] = []
        mission_ids: list[str] = []
        n3_mos: list[str] = []
        n4_mos: list[str] = []
        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/excel/week-1.html"
            probe = self._open_lesson_and_wait(
                rel, lesson_id=f"n{level}-excel-w1", expected_engine="excel"
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-excel-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="excel",
                    expected_week=w,
                    expected_engines=("excel",),
                )
                titles.append(lesson["title"].strip().casefold())
                mission_ids.extend(m["id"] for m in lesson["missions"])
                if level == 3:
                    n3_mos.extend(str(r) for r in lesson["mosRefs"])
                elif level == 4:
                    n4_mos.extend(str(r) for r in lesson["mosRefs"])

        self.assertEqual(len(set(titles)), 15)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        self.assertIn("MO-210", " ".join(n3_mos).upper())
        self.assertIn("MO-211", " ".join(n4_mos).upper())


# ---------------------------------------------------------------------------
# Feature F07: Microsoft PowerPoint Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF07Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F07 (Microsoft PowerPoint simulator)."""

    def test_f07_01_powerpoint_anti_passive_quiz_boundary_all_levels(self) -> None:
        # N1 w5 PowerPoint mission (discovered dynamically)
        p1 = self._open_lesson_and_wait("lessen/niveau-1/week-5.html", lesson_id="n1-basis-w5")
        self.assert_no_runtime_errors(p1)
        ppt_missions = [
            m
            for m in self._get_lessons_map(p1.page)["n1-basis-w5"]["missions"]
            if m["engine"] == "powerpoint"
        ]
        self.assertGreaterEqual(len(ppt_missions), 1)
        p1.page.locator(f'[data-mission-tab="{ppt_missions[0]["id"]}"]').click()
        p1.page.locator('[data-simulator-engine="powerpoint"]').wait_for(
            state="visible", timeout=5000
        )
        self.assert_no_passive_quiz_only(p1.page, '[data-simulator-engine="powerpoint"]')
        self.assertGreaterEqual(
            inspect_simulator_interactivity(
                p1.page, '[data-simulator-engine="powerpoint"]'
            )["genuineWorkspaceControls"],
            3,
        )

        for rel, lid, query in (
            ("les.html", "n2-powerpoint-w1", "id=n2-powerpoint-w1"),
            ("lessen/niveau-3/powerpoint/week-3.html", "n3-powerpoint-w3", ""),
            ("lessen/niveau-4/powerpoint/week-5.html", "n4-powerpoint-w5", ""),
        ):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="powerpoint", query=query
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="powerpoint"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="powerpoint"]'
                    )["genuineWorkspaceControls"],
                    3,
                )
                if lid == "n2-powerpoint-w1":
                    for m in self._get_lessons_map(probe.page)[lid]["missions"]:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="powerpoint"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f07_02_powerpoint_engine_contract_and_anti_autocomplete(self) -> None:
        for rel, lid in (
            ("lessen/niveau-2/powerpoint/week-1.html", "n2-powerpoint-w1"),
            ("lessen/niveau-4/powerpoint/week-5.html", "n4-powerpoint-w5"),
        ):
            with self.subTest(lesson=lid):
                self._verify_engine_registration_and_scratch_mount(
                    rel,
                    lesson_id=lid,
                    engine_name="powerpoint",
                    display_substr="powerpoint",
                    all_missions=True,
                )

    def test_f07_03_powerpoint_empty_long_and_xss_inputs_safe_and_no_false_pass(
        self,
    ) -> None:
        payloads = (
            "",
            "   ",
            "Slide titel " * 15,
            '<img src=x onerror="window.__pptXss=1">',
        )
        for lid in ("n2-powerpoint-w1", "n3-powerpoint-w2"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="powerpoint",
                    query=f"id={lid}",
                )
                self.assert_no_runtime_errors(probe)
                self._exercise_negative_simulator_inputs(
                    probe.page,
                    "powerpoint",
                    payloads=payloads,
                    xss_flag="__pptXss",
                )
                self.assert_no_runtime_errors(probe)

    def test_f07_04_powerpoint_curriculum_mo310_integrity_and_differentiation(
        self,
    ) -> None:
        titles: list[str] = []
        mission_ids: list[str] = []
        mission_titles: list[str] = []
        n3_mos: list[str] = []
        n4_mos: list[str] = []

        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/powerpoint/week-1.html"
            probe = self._open_lesson_and_wait(
                rel, lesson_id=f"n{level}-powerpoint-w1", expected_engine="powerpoint"
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-powerpoint-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="powerpoint",
                    expected_week=w,
                    expected_engines=("powerpoint",),
                )
                titles.append(lesson["title"].strip().casefold())
                for m in lesson["missions"]:
                    mission_ids.append(m["id"])
                    mission_titles.append(m["title"].strip().casefold())
                if level == 3:
                    n3_mos.extend(str(r) for r in lesson["mosRefs"])
                elif level == 4:
                    n4_mos.extend(str(r) for r in lesson["mosRefs"])

        self.assertEqual(len(set(titles)), 15)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        self.assertEqual(len(set(mission_titles)), len(mission_titles))
        self.assertIn("MO-310", " ".join(n3_mos).upper())
        self.assertIn("MO-310", " ".join(n4_mos).upper())

    def test_f07_05_powerpoint_2tap_keyboard_and_tablet_touch_parity(self) -> None:
        for rel, lid in (
            ("lessen/niveau-2/powerpoint/week-1.html", "n2-powerpoint-w1"),
            ("lessen/niveau-3/powerpoint/week-1.html", "n3-powerpoint-w1"),
        ):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel,
                    lesson_id=lid,
                    expected_engine="powerpoint",
                    viewport="tablet",
                )
                self.assert_no_runtime_errors(probe)
                self._assert_2tap_drag_parity(
                    probe.page, "powerpoint", min_alternatives=2
                )
                for _ in range(6):
                    probe.page.keyboard.press("Tab")
                self.assert_touch_targets_min_size(
                    probe.page,
                    '[data-simulator-engine="powerpoint"] button',
                    min_px=44,
                    min_count=2,
                )
                self.assert_no_runtime_errors(probe)

    def test_f07_06_powerpoint_mobile_canvas_overflow_and_mission_isolation(self) -> None:
        for vp in ("mobile", "canvas"):
            with self.subTest(viewport=vp):
                probe = self._open_lesson_and_wait(
                    "lessen/niveau-3/powerpoint/week-5.html",
                    lesson_id="n3-powerpoint-w5",
                    expected_engine="powerpoint",
                    viewport=vp,
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_horizontal_overflow(probe.page)

        p4 = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n4-powerpoint-w1",
            expected_engine="powerpoint",
            query="id=n4-powerpoint-w1",
        )
        self.assert_no_runtime_errors(p4)
        self._assert_mission_tab_switching(p4.page, "n4-powerpoint-w1")
        p4.page.locator('[data-action="reset-mission"]').click()
        states = p4.page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
        )
        self.assertTrue(all(s == "false" for s in states))
        self.assert_no_runtime_errors(p4)


# ---------------------------------------------------------------------------
# Feature F08: Microsoft Outlook Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF08Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F08 (Microsoft Outlook simulator)."""

    def test_f08_01_outlook_anti_passive_quiz_boundary_all_levels(self) -> None:
        entries = (
            ("lessen/niveau-1/week-2.html", "n1-basis-w2", ""),
            ("les.html", "n2-outlook-w1", "id=n2-outlook-w1"),
            ("lessen/niveau-3/outlook/week-3.html", "n3-outlook-w3", ""),
            ("lessen/niveau-4/outlook/week-5.html", "n4-outlook-w5", ""),
        )
        for rel, lid, query in entries:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="outlook", query=query
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="outlook"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="outlook"]'
                    )["genuineWorkspaceControls"],
                    3,
                )
                if lid == "n2-outlook-w1":
                    for m in self._get_lessons_map(probe.page)[lid]["missions"]:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="outlook"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f08_02_outlook_engine_contract_and_anti_autocomplete(self) -> None:
        for rel, lid in (
            ("lessen/niveau-1/week-2.html", "n1-basis-w2"),
            ("lessen/niveau-4/outlook/week-5.html", "n4-outlook-w5"),
        ):
            with self.subTest(lesson=lid):
                self._verify_engine_registration_and_scratch_mount(
                    rel,
                    lesson_id=lid,
                    engine_name="outlook",
                    display_substr="outlook",
                    all_missions=True,
                )

    def test_f08_03_outlook_malformed_email_and_xss_inputs_rejected_safely(self) -> None:
        payloads = (
            "",
            "   ",
            "geen-apenstaartje",
            "a@b@c..nl",
            '<img src=x onerror="window.__outlookXss=1">',
        )
        for lid in ("n2-outlook-w1", "n4-outlook-w1"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="outlook",
                    query=f"id={lid}",
                )
                self.assert_no_runtime_errors(probe)
                self._exercise_negative_simulator_inputs(
                    probe.page,
                    "outlook",
                    payloads=payloads,
                    xss_flag="__outlookXss",
                )
                self.assert_no_runtime_errors(probe)

    def test_f08_04_outlook_curriculum_mo400_integrity_and_differentiation(self) -> None:
        titles: list[str] = []
        mission_ids: list[str] = []
        mission_titles: list[str] = []
        n3_mos: list[str] = []
        n4_mos: list[str] = []

        p1 = self._open_lesson_and_wait(
            "lessen/niveau-1/week-2.html", lesson_id="n1-basis-w2", expected_engine="outlook"
        )
        self.assert_no_runtime_errors(p1)
        l1 = self._get_lessons_map(p1.page)["n1-basis-w2"]
        self._assert_lesson_definition_schema(
            l1,
            expected_id="n1-basis-w2",
            expected_level=1,
            expected_onderdeel="basis",
            expected_week=2,
            expected_engines=("outlook",),
        )
        titles.append(l1["title"].strip().casefold())
        for m in l1["missions"]:
            mission_ids.append(m["id"])
            mission_titles.append(m["title"].strip().casefold())

        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/outlook/week-1.html"
            probe = self._open_lesson_and_wait(
                rel, lesson_id=f"n{level}-outlook-w1", expected_engine="outlook"
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-outlook-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="outlook",
                    expected_week=w,
                    expected_engines=("outlook",),
                )
                titles.append(lesson["title"].strip().casefold())
                for m in lesson["missions"]:
                    mission_ids.append(m["id"])
                    mission_titles.append(m["title"].strip().casefold())
                if level == 3:
                    n3_mos.extend(str(r) for r in lesson["mosRefs"])
                elif level == 4:
                    n4_mos.extend(str(r) for r in lesson["mosRefs"])

        self.assertEqual(len(set(titles)), 16)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        self.assertEqual(len(set(mission_titles)), len(mission_titles))
        self.assertIn("MO-400", " ".join(n3_mos).upper())
        self.assertIn("MO-400", " ".join(n4_mos).upper())

    def test_f08_05_outlook_2tap_filing_keyboard_and_mission_isolation(self) -> None:
        for lid in ("n3-outlook-w1", "n4-outlook-w5"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="outlook",
                    query=f"id={lid}",
                )
                self.assert_no_runtime_errors(probe)
                self._assert_2tap_drag_parity(probe.page, "outlook", min_alternatives=2)
                for _ in range(6):
                    probe.page.keyboard.press("Tab")
                self._assert_mission_tab_switching(probe.page, lid)
                self.assert_no_runtime_errors(probe)

    def test_f08_06_outlook_3pane_mobile_canvas_overflow_and_touch_targets(self) -> None:
        for rel, lid in (
            ("lessen/niveau-2/outlook/week-1.html", "n2-outlook-w1"),
            ("lessen/niveau-4/outlook/week-5.html", "n4-outlook-w5"),
        ):
            for vp in ("mobile", "canvas"):
                with self.subTest(lesson=lid, viewport=vp):
                    probe = self._open_lesson_and_wait(
                        rel, lesson_id=lid, expected_engine="outlook", viewport=vp
                    )
                    self.assert_no_runtime_errors(probe)
                    self.assert_no_horizontal_overflow(probe.page)
                    self.assert_touch_targets_min_size(
                        probe.page,
                        '[data-simulator-engine="outlook"] button',
                        min_px=44,
                        min_count=2,
                    )


# ---------------------------------------------------------------------------
# Feature F09: OneDrive & SharePoint Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF09Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F09 (OneDrive & SharePoint simulator)."""

    def test_f09_01_engine_registration_contract_and_initial_unsolved_boundary(
        self,
    ) -> None:
        probe = self._verify_engine_registration_and_scratch_mount(
            "lessen/niveau-2/onedrive-sharepoint/week-1.html",
            lesson_id="n2-onedrive-sharepoint-w1",
            engine_name="onedrive",
            all_missions=False,
        )
        display_name = probe.page.evaluate(
            "() => (window.__e2eCapturedEngines.onedrive.displayName || '').toLowerCase()"
        )
        self.assertTrue(
            "onedrive" in display_name or "sharepoint" in display_name,
            f"Unexpected OneDrive displayName: {display_name!r}",
        )

    def test_f09_02_anti_passive_quiz_and_genuine_workspace_across_n1_to_n4_boundaries(
        self,
    ) -> None:
        entries = (
            ("lessen/niveau-1/week-1.html", "n1-basis-w1"),
            ("lessen/niveau-2/onedrive-sharepoint/week-1.html", "n2-onedrive-sharepoint-w1"),
            ("lessen/niveau-3/onedrive-sharepoint/week-3.html", "n3-onedrive-sharepoint-w3"),
            ("lessen/niveau-4/onedrive-sharepoint/week-5.html", "n4-onedrive-sharepoint-w5"),
        )
        for rel, lid in entries:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="onedrive"
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="onedrive"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="onedrive"]'
                    )["genuineWorkspaceControls"],
                    2,
                )
                if lid == "n4-onedrive-sharepoint-w5":
                    for m in self._get_lessons_map(probe.page)[lid]["missions"]:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="onedrive"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f09_03_reset_mission_boundary_preserves_unsolved_state_and_feedback_hygiene(
        self,
    ) -> None:
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n3-onedrive-sharepoint-w1",
            expected_engine="onedrive",
            query="id=n3-onedrive-sharepoint-w1",
        )
        self.assert_no_runtime_errors(probe)
        initial_checks = probe.page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
        )
        self.assertGreaterEqual(len(initial_checks), 2)
        self.assertIn("false", initial_checks)

        reset_btn = probe.page.locator('[data-action="reset-mission"]')
        reset_btn.click()
        reset_btn.click()
        self.assert_no_runtime_errors(probe)
        self.assert_no_passive_quiz_only(probe.page, '[data-simulator-engine="onedrive"]')
        after_checks = probe.page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
        )
        self.assertGreaterEqual(len(after_checks), 2)
        self.assertTrue(all(s == "false" for s in after_checks))
        fb = probe.page.locator('[data-role="feedback"]')
        self.assertGreaterEqual(fb.count(), 1)
        self.assert_no_placeholder_text(
            fb.first.text_content() or "", "onedrive-feedback", is_html=False
        )

    def test_f09_04_invalid_and_out_of_bounds_onedrive_lesson_ids_fallback(self) -> None:
        for bad_id in (
            "n2-onedrive-sharepoint-w0",
            "n2-onedrive-sharepoint-w6",
            "n2-onedrive-w1",
            "n1-onedrive-sharepoint-w1",
        ):
            with self.subTest(bad_id=bad_id):
                self._assert_invalid_lesson_fallback(f"id={bad_id}", engine_name="onedrive")

    def test_f09_05_all_onedrive_lessons_schema_uniqueness_and_governance_coverage(
        self,
    ) -> None:
        titles: list[str] = []
        mission_ids: list[str] = []
        n2_n4_corpus: list[str] = []
        n4_corpus: list[str] = []

        p1 = self._open_lesson_and_wait(
            "lessen/niveau-1/week-1.html",
            lesson_id="n1-basis-w1",
            expected_engine="onedrive",
        )
        self.assert_no_runtime_errors(p1)
        l1 = self._get_lessons_map(p1.page)["n1-basis-w1"]
        self._assert_lesson_definition_schema(
            l1,
            expected_id="n1-basis-w1",
            expected_level=1,
            expected_onderdeel="basis",
            expected_week=1,
            expected_engines=("onedrive",),
        )
        titles.append(l1["title"].strip().casefold())
        mission_ids.extend(m["id"] for m in l1["missions"])

        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/onedrive-sharepoint/week-1.html"
            probe = self._open_lesson_and_wait(
                rel,
                lesson_id=f"n{level}-onedrive-sharepoint-w1",
                expected_engine="onedrive",
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-onedrive-sharepoint-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="onedrive-sharepoint",
                    expected_week=w,
                    expected_engines=("onedrive",),
                )
                titles.append(lesson["title"].strip().casefold())
                mission_ids.extend(m["id"] for m in lesson["missions"])
                blobs = self._collect_lesson_text_blobs(lesson)
                n2_n4_corpus.extend(blobs)
                if level == 4:
                    n4_corpus.extend(blobs)

        self.assertEqual(len(set(titles)), 16)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        corpus_lc = " ".join(n2_n4_corpus).casefold()
        n4_lc = " ".join(n4_corpus).casefold()
        self.assertTrue(
            any(k in corpus_lc for k in ("delen", "rechten", "link", "avg", "privacy")),
            "OneDrive corpus missing sharing/permissions/AVG coverage",
        )
        self.assertTrue(
            any(k in corpus_lc for k in ("versie", "prullenbak", "herstel")),
            "OneDrive corpus missing version/recycle-bin recovery coverage",
        )
        self.assertTrue(
            any(k in n4_lc for k in ("sharepoint", "metadata", "filter", "weergave", "gast")),
            "N4 OneDrive corpus missing SharePoint governance coverage",
        )

    def test_f09_06_mobile_tablet_canvas_overflow_touch_and_2tap_parity_boundaries(
        self,
    ) -> None:
        cases = (
            ("lessen/niveau-1/week-1.html", "n1-basis-w1", "mobile"),
            ("lessen/niveau-4/onedrive-sharepoint/week-5.html", "n4-onedrive-sharepoint-w5", "canvas"),
            ("lessen/niveau-4/onedrive-sharepoint/week-5.html", "n4-onedrive-sharepoint-w5", "tablet"),
        )
        for rel, lid, vp in cases:
            with self.subTest(lesson=lid, viewport=vp):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="onedrive", viewport=vp
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_horizontal_overflow(probe.page)
                self.assert_touch_targets_min_size(
                    probe.page,
                    '[data-simulator-engine="onedrive"] button, [data-mission-tab], [data-action="reset-mission"]',
                    min_px=44,
                    min_count=2,
                )
                self._assert_2tap_drag_parity(probe.page, "onedrive", min_alternatives=1)


# ---------------------------------------------------------------------------
# Feature F10: Microsoft Teams Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF10Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F10 (Microsoft Teams simulator)."""

    def test_f10_01_engine_registration_contract_and_initial_unsolved_boundary(
        self,
    ) -> None:
        self._verify_engine_registration_and_scratch_mount(
            "lessen/niveau-2/teams/week-1.html",
            lesson_id="n2-teams-w1",
            engine_name="teams",
            display_substr="teams",
            all_missions=False,
        )

    def test_f10_02_anti_passive_quiz_across_n1_to_n4_and_exam_mission_tabs(
        self,
    ) -> None:
        entries = (
            ("lessen/niveau-1/week-4.html", "n1-basis-w4"),
            ("lessen/niveau-2/teams/week-1.html", "n2-teams-w1"),
            ("lessen/niveau-3/teams/week-3.html", "n3-teams-w3"),
            ("lessen/niveau-4/teams/week-5.html", "n4-teams-w5"),
        )
        for rel, lid in entries:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="teams"
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="teams"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="teams"]'
                    )["genuineWorkspaceControls"],
                    2,
                )
                if lid == "n4-teams-w5":
                    for m in self._get_lessons_map(probe.page)[lid]["missions"]:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="teams"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f10_03_rapid_mission_tab_switching_and_reset_boundary(self) -> None:
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n3-teams-w2",
            expected_engine="teams",
            query="id=n3-teams-w2",
        )
        self.assert_no_runtime_errors(probe)
        self._assert_mission_tab_switching(probe.page, "n3-teams-w2", sequence=[0, 1, 2, 0])
        probe.page.locator('[data-action="reset-mission"]').click()
        states = probe.page.evaluate(
            "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
        )
        self.assertGreaterEqual(len(states), 2)
        self.assertTrue(all(s == "false" for s in states))
        self.assertGreaterEqual(
            self._parse_int_metric(probe.page, '[data-metric="errors"]', label="teams-reset"),
            0,
        )
        self.assert_no_runtime_errors(probe)

    def test_f10_04_invalid_teams_lesson_ids_and_slug_boundaries_fallback(self) -> None:
        for bad_id in ("n2-teams-w0", "n2-teams-w6", "n1-teams-w4", "n4-ms-teams-w1"):
            with self.subTest(bad_id=bad_id):
                self._assert_invalid_lesson_fallback(f"id={bad_id}", engine_name="teams")

    def test_f10_05_all_teams_lessons_schema_uniqueness_and_collaboration_safety_coverage(
        self,
    ) -> None:
        titles: list[str] = []
        mission_ids: list[str] = []
        n2_n4_corpus: list[str] = []

        p1 = self._open_lesson_and_wait(
            "lessen/niveau-1/week-4.html", lesson_id="n1-basis-w4", expected_engine="teams"
        )
        self.assert_no_runtime_errors(p1)
        l1 = self._get_lessons_map(p1.page)["n1-basis-w4"]
        self._assert_lesson_definition_schema(
            l1,
            expected_id="n1-basis-w4",
            expected_level=1,
            expected_onderdeel="basis",
            expected_week=4,
            expected_engines=("teams",),
        )
        titles.append(l1["title"].strip().casefold())
        mission_ids.extend(m["id"] for m in l1["missions"])

        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/teams/week-1.html"
            probe = self._open_lesson_and_wait(
                rel, lesson_id=f"n{level}-teams-w1", expected_engine="teams"
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-teams-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="teams",
                    expected_week=w,
                    expected_engines=("teams",),
                )
                titles.append(lesson["title"].strip().casefold())
                mission_ids.extend(m["id"] for m in lesson["missions"])
                n2_n4_corpus.extend(self._collect_lesson_text_blobs(lesson))

        self.assertEqual(len(set(titles)), 16)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        corpus_lc = " ".join(n2_n4_corpus).casefold()
        self.assertTrue(
            any(k in corpus_lc for k in ("kanaal", "thread", "reageer", "aankondiging")),
            "Teams corpus missing channel/thread coverage",
        )
        self.assertTrue(
            any(k in corpus_lc for k in ("vergadering", "lobby", "opname", "scherm", "breakout", "privé")),
            "Teams corpus missing meeting/privacy coverage",
        )
        self.assertTrue(
            any(k in corpus_lc for k in ("bestand", "@", "vermeld", "samenwerk")),
            "Teams corpus missing files/mentions coverage",
        )

    def test_f10_06_mobile_and_canvas_iframe_overflow_touch_and_lock_boundaries(
        self,
    ) -> None:
        # Mobile N1 Teams
        p_mob = self._open_lesson_and_wait(
            "lessen/niveau-1/week-4.html",
            lesson_id="n1-basis-w4",
            expected_engine="teams",
            viewport="mobile",
        )
        self.assert_no_runtime_errors(p_mob)
        self.assert_no_horizontal_overflow(p_mob.page)
        self.assert_touch_targets_min_size(
            p_mob.page,
            '[data-simulator-engine="teams"] button, [data-mission-tab], [data-action="reset-mission"]',
            min_px=44,
            min_count=2,
        )

        # Real Canvas iframe N4 Teams exam
        probe, frame = self.open_in_iframe(
            "lessen/niveau-4/teams/week-5.html", viewport="canvas"
        )
        self._wait_lesson_mounted(frame, "n4-teams-w5", expected_engine="teams")
        self.assert_no_runtime_errors(probe)
        self.assert_no_horizontal_overflow(frame)
        self.assert_no_passive_quiz_only(frame, '[data-simulator-engine="teams"]')
        self.assertEqual(frame.locator("#app").get_attribute("data-locked"), "true")
        body_classes = frame.evaluate("() => Array.from(document.body.classList)")
        self.assertTrue(
            "is-embed" in body_classes or "is-locked" in body_classes,
            f"Expected is-embed/is-locked on iframe body: {body_classes}",
        )


# ---------------------------------------------------------------------------
# Feature F11: OneNote, Forms & Planner Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF11Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F11 (OneNote, Forms & Planner simulator)."""

    def test_f11_01_engine_registration_contract_and_initial_unsolved_boundary(
        self,
    ) -> None:
        self._verify_engine_registration_and_scratch_mount(
            "lessen/niveau-2/onenote-forms-planner/week-1.html",
            lesson_id="n2-onenote-forms-planner-w1",
            engine_name="productivity",
            all_missions=False,
        )

    def test_f11_02_anti_passive_quiz_across_onenote_forms_planner_modes_and_exam(
        self,
    ) -> None:
        entries = (
            ("lessen/niveau-2/onenote-forms-planner/week-1.html", "n2-onenote-forms-planner-w1"),
            ("lessen/niveau-3/onenote-forms-planner/week-2.html", "n3-onenote-forms-planner-w2"),
            ("lessen/niveau-3/onenote-forms-planner/week-4.html", "n3-onenote-forms-planner-w4"),
            ("lessen/niveau-4/onenote-forms-planner/week-5.html", "n4-onenote-forms-planner-w5"),
        )
        for rel, lid in entries:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="productivity"
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="productivity"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="productivity"]'
                    )["genuineWorkspaceControls"],
                    2,
                )
                if lid == "n4-onenote-forms-planner-w5":
                    for m in self._get_lessons_map(probe.page)[lid]["missions"]:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="productivity"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f11_03_2tap_kanban_parity_and_reset_boundary(self) -> None:
        for lid in ("n4-onenote-forms-planner-w3", "n4-onenote-forms-planner-w5"):
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id=lid,
                    expected_engine="productivity",
                    query=f"id={lid}",
                )
                self.assert_no_runtime_errors(probe)
                missions = self._get_lessons_map(probe.page)[lid]["missions"]
                for m in missions:
                    probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                    self._assert_2tap_drag_parity(
                        probe.page, "productivity", min_alternatives=1
                    )
                probe.page.locator('[data-action="reset-mission"]').click()
                states = probe.page.evaluate(
                    "() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => el.getAttribute('data-done'))"
                )
                self.assertGreaterEqual(len(states), 2)
                self.assertTrue(all(s == "false" for s in states))
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="productivity"]'
                )
                self.assert_no_runtime_errors(probe)

    def test_f11_04_invalid_productivity_lesson_ids_and_n1_exclusion_boundary(
        self,
    ) -> None:
        for bad_id in (
            "n1-onenote-forms-planner-w1",
            "n2-productivity-w1",
            "n3-onenote-forms-planner-w0",
            "n4-onenote-forms-planner-w6",
        ):
            with self.subTest(bad_id=bad_id):
                self._assert_invalid_lesson_fallback(
                    f"id={bad_id}", engine_name="productivity"
                )

    def test_f11_05_all_15_productivity_lessons_schema_tri_app_and_branching_coverage(
        self,
    ) -> None:
        titles: list[str] = []
        mission_ids: list[str] = []
        all_corpus: list[str] = []
        n4_corpus: list[str] = []

        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/onenote-forms-planner/week-1.html"
            probe = self._open_lesson_and_wait(
                rel,
                lesson_id=f"n{level}-onenote-forms-planner-w1",
                expected_engine="productivity",
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-onenote-forms-planner-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="onenote-forms-planner",
                    expected_week=w,
                    expected_engines=("productivity",),
                )
                titles.append(lesson["title"].strip().casefold())
                mission_ids.extend(m["id"] for m in lesson["missions"])
                blobs = self._collect_lesson_text_blobs(lesson)
                all_corpus.extend(blobs)
                if level == 4:
                    n4_corpus.extend(blobs)

        self.assertEqual(len(set(titles)), 15)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        corpus_lc = " ".join(all_corpus).casefold()
        n4_lc = " ".join(n4_corpus).casefold()
        self.assertIn("onenote", corpus_lc)
        self.assertTrue(
            any(k in corpus_lc for k in ("forms", "formulier")),
            "Productivity corpus missing Microsoft Forms coverage",
        )
        self.assertTrue(
            any(k in corpus_lc for k in ("planner", "bucket", "takenbord")),
            "Productivity corpus missing Planner coverage",
        )
        self.assertTrue(
            any(k in n4_lc for k in ("vertakking", "branching")),
            "N4 productivity corpus missing Forms branching (vertakking) coverage",
        )

    def test_f11_06_mobile_tablet_canvas_overflow_and_touch_boundaries(self) -> None:
        cases = (
            ("lessen/niveau-2/onenote-forms-planner/week-2.html", "n2-onenote-forms-planner-w2", "mobile"),
            ("lessen/niveau-4/onenote-forms-planner/week-5.html", "n4-onenote-forms-planner-w5", "tablet"),
            ("lessen/niveau-4/onenote-forms-planner/week-5.html", "n4-onenote-forms-planner-w5", "canvas"),
        )
        for rel, lid, vp in cases:
            with self.subTest(lesson=lid, viewport=vp):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="productivity", viewport=vp
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_horizontal_overflow(probe.page)
                self.assert_touch_targets_min_size(
                    probe.page,
                    '[data-simulator-engine="productivity"] button, [data-mission-tab], [data-action="reset-mission"]',
                    min_px=44,
                    min_count=2,
                )


# ---------------------------------------------------------------------------
# Feature F12: Veilig Werken, AVG & Copilot/AI Practical Simulator (6 Tests)
# ---------------------------------------------------------------------------


class TestF12Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F12 (Veilig Werken, AVG & Copilot/AI)."""

    def test_f12_01_engine_registration_contract_and_initial_unsolved_boundary(
        self,
    ) -> None:
        self._verify_engine_registration_and_scratch_mount(
            "lessen/niveau-2/veilig-ai/week-1.html",
            lesson_id="n2-veilig-ai-w1",
            engine_name="security-ai",
            all_missions=False,
        )

    def test_f12_02_anti_passive_quiz_across_mfa_avg_phishing_and_copilot_modes(
        self,
    ) -> None:
        entries = (
            ("lessen/niveau-2/veilig-ai/week-1.html", "n2-veilig-ai-w1"),
            ("lessen/niveau-3/veilig-ai/week-2.html", "n3-veilig-ai-w2"),
            ("lessen/niveau-3/veilig-ai/week-4.html", "n3-veilig-ai-w4"),
            ("lessen/niveau-4/veilig-ai/week-5.html", "n4-veilig-ai-w5"),
        )
        for rel, lid in entries:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(
                    rel, lesson_id=lid, expected_engine="security-ai"
                )
                self.assert_no_runtime_errors(probe)
                self.assert_no_passive_quiz_only(
                    probe.page, '[data-simulator-engine="security-ai"]'
                )
                self.assertGreaterEqual(
                    inspect_simulator_interactivity(
                        probe.page, '[data-simulator-engine="security-ai"]'
                    )["genuineWorkspaceControls"],
                    2,
                )
                if lid in {"n3-veilig-ai-w4", "n4-veilig-ai-w5"}:
                    for m in self._get_lessons_map(probe.page)[lid]["missions"]:
                        probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="security-ai"]'
                        )
                    self.assert_no_runtime_errors(probe)

    def test_f12_03_xss_empty_and_long_input_resilience_in_security_ai_workspace(
        self,
    ) -> None:
        payloads = (
            "",
            "   ",
            '<img src=x onerror="window.__xssPwned=1"><script>window.__xssPwned=1</script>',
            "A" * 500,
        )
        found_input = False
        for lid in ("n2-veilig-ai-w1", "n3-veilig-ai-w3", "n3-veilig-ai-w4", "n4-veilig-ai-w3"):
            probe = self._open_lesson_and_wait(
                "les.html",
                lesson_id=lid,
                expected_engine="security-ai",
                query=f"id={lid}",
            )
            self.assert_no_runtime_errors(probe)
            missions = self._get_lessons_map(probe.page)[lid]["missions"]
            for m in missions:
                probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
                has_input = probe.page.evaluate(
                    """([engSel, inpSel]) => {
                      const root = document.querySelector(engSel);
                      if (!root) return false;
                      return Array.from(root.querySelectorAll(inpSel)).some((el) => {
                        if (el.disabled || el.readOnly) return false;
                        const vis = typeof el.checkVisibility === 'function'
                          ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                          : window.getComputedStyle(el).display !== 'none';
                        const r = el.getBoundingClientRect();
                        return vis && r.width > 0 && r.height > 0;
                      });
                    }""",
                    ['[data-simulator-engine="security-ai"]', _TEXT_INPUT_SELECTOR],
                )
                if has_input:
                    found_input = True
                    self._exercise_negative_simulator_inputs(
                        probe.page,
                        "security-ai",
                        payloads=payloads,
                        xss_flag="__xssPwned",
                        click_buttons=True,
                        min_controls=2,
                    )
                    self.assert_no_runtime_errors(probe)
                    break
            probe.close()
            if found_input:
                break

        self.assertTrue(
            found_input,
            "No visible enabled text input found across security-ai lessons (n2-w1/n3-w3/n3-w4/n4-w3)",
        )

    def test_f12_04_invalid_security_ai_lesson_ids_and_slug_mismatch_fallback(
        self,
    ) -> None:
        for bad_id in (
            "n2-security-ai-w1",
            "n1-veilig-ai-w1",
            "n3-veilig-ai-w0",
            "n4-veilig-ai-w6",
        ):
            with self.subTest(bad_id=bad_id):
                self._assert_invalid_lesson_fallback(
                    f"id={bad_id}", engine_name="security-ai"
                )

    def test_f12_05_all_15_security_ai_lessons_schema_digcomp_4x_and_domain_coverage(
        self,
    ) -> None:
        titles: list[str] = []
        mission_ids: list[str] = []
        corpus: list[str] = []

        for level in (2, 3, 4):
            rel = f"lessen/niveau-{level}/veilig-ai/week-1.html"
            probe = self._open_lesson_and_wait(
                rel,
                lesson_id=f"n{level}-veilig-ai-w1",
                expected_engine="security-ai",
            )
            self.assert_no_runtime_errors(probe)
            lessons = self._get_lessons_map(probe.page)
            for w in WEEKS:
                lid = f"n{level}-veilig-ai-w{w}"
                self.assertIn(lid, lessons)
                lesson = lessons[lid]
                self._assert_lesson_definition_schema(
                    lesson,
                    expected_id=lid,
                    expected_level=level,
                    expected_onderdeel="veilig-ai",
                    expected_week=w,
                    expected_engines=("security-ai",),
                )
                titles.append(lesson["title"].strip().casefold())
                mission_ids.extend(m["id"] for m in lesson["missions"])
                corpus.extend(self._collect_lesson_text_blobs(lesson))

        self.assertEqual(len(set(titles)), 15)
        self.assertEqual(len(set(mission_ids)), len(mission_ids))
        corpus_lc = " ".join(corpus).casefold()
        self.assertTrue(
            any(k in corpus_lc for k in ("wachtwoord", "mfa", "2fa")),
            "Security-AI corpus missing MFA/passphrase coverage",
        )
        self.assertTrue(
            any(k in corpus_lc for k in ("avg", "persoonsgegevens", "anonim", "privacy")),
            "Security-AI corpus missing AVG/PII coverage",
        )
        self.assertTrue(
            any(k in corpus_lc for k in ("phishing", "smishing", "fraude")),
            "Security-AI corpus missing phishing/fraud coverage",
        )
        self.assertTrue(
            any(
                k in corpus_lc
                for k in ("copilot", "prompt", "hallucinat", "auteursrecht", "licentie")
            ),
            "Security-AI corpus missing Copilot/AI & copyright coverage",
        )

    def test_f12_06_mobile_and_sandboxed_canvas_iframe_boundaries(self) -> None:
        p_mob = self._open_lesson_and_wait(
            "lessen/niveau-2/veilig-ai/week-1.html",
            lesson_id="n2-veilig-ai-w1",
            expected_engine="security-ai",
            viewport="mobile",
        )
        self.assert_no_runtime_errors(p_mob)
        self.assert_no_horizontal_overflow(p_mob.page)
        self.assert_touch_targets_min_size(
            p_mob.page,
            '[data-simulator-engine="security-ai"] button, [data-mission-tab], [data-action="reset-mission"]',
            min_px=44,
            min_count=2,
        )

        probe, frame = self.open_in_iframe(
            "lessen/niveau-4/veilig-ai/week-5.html",
            viewport="canvas",
            sandbox_storage=True,
        )
        self._wait_lesson_mounted(frame, "n4-veilig-ai-w5", expected_engine="security-ai")
        self.assert_no_runtime_errors(probe)
        self.assert_no_horizontal_overflow(frame)
        self.assert_no_passive_quiz_only(frame, '[data-simulator-engine="security-ai"]')
        self.assertFalse(frame.evaluate("() => window.O365.SafeStorage.isPersistent()"))


# ---------------------------------------------------------------------------
# Feature F13: Canvas LMS Embedding, Locking & Auto-Iframe Detection (6 Tests)
# ---------------------------------------------------------------------------


class TestF13Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F13 (Canvas embed, lock & auto-iframe)."""

    def test_f13_01_locked_standalone_zero_visible_portal_escape_links(self) -> None:
        samples = (
            ("lessen/niveau-1/week-1.html", "n1-basis-w1", "onedrive"),
            ("lessen/niveau-2/word/week-1.html", "n2-word-w1", "word"),
            ("lessen/niveau-3/excel/week-3.html", "n3-excel-w3", "excel"),
            ("lessen/niveau-4/veilig-ai/week-5.html", "n4-veilig-ai-w5", "security-ai"),
        )
        for rel, lid, eng in samples:
            with self.subTest(lesson=lid):
                probe = self._open_lesson_and_wait(rel, lesson_id=lid, expected_engine=eng)
                self.assert_no_runtime_errors(probe)
                self.assertEqual(probe.page.locator("#app").get_attribute("data-locked"), "true")
                locked_body = probe.page.evaluate(
                    "() => document.body.classList.contains('is-locked') || document.body.getAttribute('data-locked') === 'true'"
                )
                self.assertTrue(locked_body)
                escapes = self._find_visible_portal_escape_links(
                    probe.page, current_rel_path=rel
                )
                self.assertEqual(escapes, [], f"{rel} has visible escape links: {escapes}")

                visible_chrome = probe.page.evaluate(
                    """() => Array.from(document.querySelectorAll('body > header, body > nav, body > footer'))
                        .filter((el) => {
                          if (el.closest('#app')) return false;
                          const vis = typeof el.checkVisibility === 'function'
                            ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                            : window.getComputedStyle(el).display !== 'none';
                          const r = el.getBoundingClientRect();
                          return vis && r.width > 0 && r.height > 0;
                        }).length"""
                )
                self.assertEqual(
                    visible_chrome,
                    0,
                    f"Locked {rel} still shows top-level portal chrome (header/nav/footer)",
                )

    def test_f13_02_malformed_embed_and_lock_query_params_rejected_cleanly(self) -> None:
        falsy_queries = (
            "id=n2-word-w1&embed=false",
            "id=n2-word-w1&embed=0",
            "id=n2-word-w1&embed=maybe",
            "id=n2-word-w1&lock=0",
            "id=n2-word-w1&lock=invalid",
            "id=n2-word-w1&embed=&lock=",
        )
        for q in falsy_queries:
            with self.subTest(query=q):
                probe = self._open_lesson_and_wait(
                    "les.html", lesson_id="n2-word-w1", expected_engine="word", query=q
                )
                self.assert_no_runtime_errors(probe)
                app = probe.page.locator("#app")
                self.assertEqual(app.get_attribute("data-embed"), "false")
                self.assertEqual(app.get_attribute("data-locked"), "false")
                self.assertFalse(
                    probe.page.evaluate(
                        "() => document.body.classList.contains('is-embed') || document.body.classList.contains('is-locked')"
                    )
                )

        # Positive contrast: embed=1 and lock=1
        p_embed = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-word-w1",
            expected_engine="word",
            query="id=n2-word-w1&embed=1",
        )
        self.assert_no_runtime_errors(p_embed)
        self.assertEqual(p_embed.page.locator("#app").get_attribute("data-embed"), "true")
        self.assertEqual(p_embed.page.locator("#app").get_attribute("data-locked"), "true")
        self.assertTrue(
            p_embed.page.evaluate("() => document.body.classList.contains('is-embed')")
        )

        p_lock = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-word-w1",
            expected_engine="word",
            query="id=n2-word-w1&lock=1",
        )
        self.assert_no_runtime_errors(p_lock)
        self.assertEqual(p_lock.page.locator("#app").get_attribute("data-locked"), "true")
        self.assertEqual(self._find_visible_portal_escape_links(p_lock.page), [])

    def test_f13_03_real_iframe_auto_detection_without_query_param(self) -> None:
        probe, frame = self.open_in_iframe(
            "les.html", query="id=n2-excel-w1", viewport="canvas"
        )
        self._wait_lesson_mounted(frame, "n2-excel-w1", expected_engine="excel")
        self.assert_no_runtime_errors(probe)
        self.assertTrue(frame.evaluate("() => window.self !== window.top"))
        self.assertTrue(
            frame.evaluate(
                "() => document.body.classList.contains('is-embed') && document.body.classList.contains('is-locked')"
            )
        )
        self.assertEqual(frame.locator("#app").get_attribute("data-embed"), "true")
        self.assertEqual(frame.locator("#app").get_attribute("data-locked"), "true")
        self.assertEqual(self._find_visible_portal_escape_links(frame), [])
        self.assert_no_horizontal_overflow(frame)

    def test_f13_04_sandboxed_iframe_auto_embed_and_storage_isolation(self) -> None:
        probe, frame = self.open_in_iframe(
            "lessen/niveau-3/teams/week-2.html",
            viewport="canvas",
            sandbox_storage=True,
        )
        self._wait_lesson_mounted(frame, "n3-teams-w2", expected_engine="teams")
        self.assert_no_runtime_errors(probe)
        self.assertTrue(
            frame.evaluate(
                "() => document.body.classList.contains('is-embed') && document.body.classList.contains('is-locked')"
            )
        )
        self.assertEqual(frame.locator("#app").get_attribute("data-embed"), "true")
        self.assertEqual(frame.locator("#app").get_attribute("data-locked"), "true")
        self.assertFalse(frame.evaluate("() => window.O365.SafeStorage.isPersistent()"))
        self.assertEqual(
            self._find_visible_portal_escape_links(
                frame, current_rel_path="lessen/niveau-3/teams/week-2.html"
            ),
            [],
        )

    def test_f13_05_all_125_locked_htmls_data_root_depth_and_relative_assets(self) -> None:
        root = self.site_root().resolve()
        self.assertEqual(len(LOCKED_HTML_PATHS), 125)
        for lid, rel_path in LESSON_ID_TO_LOCKED_PATH.items():
            html_file = self.assert_file_exists(rel_path)
            parsed = parse_html(self.read_site_file(rel_path))
            exp_root = expected_data_root(lid)
            self.assertEqual(
                parsed.body_attrs.get("data-lesson-id"),
                lid,
                f"{rel_path}: data-lesson-id mismatch",
            )
            self.assertEqual(
                parsed.body_attrs.get("data-locked"),
                "true",
                f"{rel_path}: data-locked must be 'true'",
            )
            self.assertEqual(
                parsed.body_attrs.get("data-root"),
                exp_root,
                f"{rel_path}: expected data-root={exp_root!r}",
            )

            stylesheets = [
                tag.attrs.get("href", "")
                for tag in parsed.stylesheets
                if tag.attrs.get("href")
            ]
            scripts = [
                tag.attrs.get("src", "")
                for tag in parsed.scripts
                if tag.attrs.get("src")
            ]
            self.assertGreaterEqual(len(stylesheets), 2, f"{rel_path}: missing stylesheets")
            self.assertGreaterEqual(len(scripts), 4, f"{rel_path}: missing scripts")
            for asset_ref in [*stylesheets, *scripts]:
                self.assertTrue(
                    asset_ref.startswith(exp_root),
                    f"{rel_path}: asset {asset_ref!r} does not start with data-root {exp_root!r}",
                )
                clean_ref = asset_ref.split("?", 1)[0].split("#", 1)[0]
                resolved = (html_file.parent / clean_ref).resolve()
                try:
                    resolved.relative_to(root)
                except ValueError:
                    self.fail(f"{rel_path}: asset {asset_ref!r} escapes site_root")
                self.assertTrue(
                    resolved.is_file(),
                    f"{rel_path}: broken relative asset {asset_ref!r} -> {resolved}",
                )

    def test_f13_06_embed_generator_valid_snippet_and_n1_vs_n4_boundary_switching(
        self,
    ) -> None:
        probe = self.open_page("embed.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        def read_snippet() -> str:
            return str(
                probe.page.evaluate(
                    """() => {
                      const el = document.querySelector('[data-output="embed-code"]');
                      if (!el) return '';
                      return (typeof el.value === 'string' && el.value) ? el.value : (el.textContent || '');
                    }"""
                )
            ).strip()

        def assert_valid_snippet(snippet: str) -> str:
            self.assertTrue(snippet, "Empty embed code output")
            self.assert_no_placeholder_text(snippet, "embed-code", is_html=False)
            self.assert_no_external_cdns(snippet, "embed-code")
            for forbidden in ("undefined", "null", "NaN"):
                self.assertNotIn(forbidden, snippet, f"Snippet leaked {forbidden!r}: {snippet}")
            parsed = parse_html(snippet)
            self.assertEqual(len(parsed.iframes), 1, f"Expected exact 1 <iframe>: {snippet}")
            src = parsed.iframes[0].attrs.get("src", "")
            self.assertIn("lessen/", src, f"iframe src missing lessen/: {src}")
            self.assertTrue(
                "embed=true" in src or "embed=1" in src,
                f"iframe src missing embed=true|1: {src}",
            )
            match = re.search(r"(lessen/[^\s\"'<>?#]+\.html)", src)
            self.assertIsNotNone(match, f"Could not extract lessen/*.html path from {src!r}")
            rel_lesson = match.group(1) if match else ""
            self.assert_file_exists(rel_lesson)
            return rel_lesson

        # Initial snippet check
        assert_valid_snippet(read_snippet())

        # Discover <select> elements dynamically by their option values
        select_info = probe.page.evaluate(
            """(canonSlugs) => {
              const canonSet = new Set(canonSlugs);
              return Array.from(document.querySelectorAll('select')).map((sel, idx) => ({
                idx,
                values: Array.from(sel.options).map((o) => o.value),
                hasCanonSlug: Array.from(sel.options).some((o) => canonSet.has(o.value)),
              }));
            }""",
            list(CANONICAL_ONDERDELEN),
        )

        level_idx: int | None = None
        week_idx: int | None = None
        onderdeel_idx: int | None = None
        for info in select_info:
            vals = set(info["values"])
            if info["hasCanonSlug"] and onderdeel_idx is None:
                onderdeel_idx = info["idx"]
            elif {"1", "2", "3", "4", "5"}.issubset(vals) and week_idx is None:
                week_idx = info["idx"]
            elif {"1", "2", "3", "4"}.issubset(vals) and level_idx is None:
                level_idx = info["idx"]

        self.assertIsNotNone(level_idx, f"embed.html missing level <select>: {select_info}")
        self.assertIsNotNone(week_idx, f"embed.html missing week <select>: {select_info}")

        # Boundary 1: Level 1 (no onderdeel subdir!)
        probe.page.locator("select").nth(level_idx).select_option("1")
        n1_path = assert_valid_snippet(read_snippet())
        self.assertRegex(n1_path, r"^lessen/niveau-1/week-[1-5]\.html$")

        # Boundary 2: Level 4 + Week 5 exam
        probe.page.locator("select").nth(level_idx).select_option("4")
        if onderdeel_idx is not None and not probe.page.locator("select").nth(onderdeel_idx).is_disabled():
            probe.page.locator("select").nth(onderdeel_idx).select_option("excel")
        probe.page.locator("select").nth(week_idx).select_option("5")
        n4_path = assert_valid_snippet(read_snippet())
        self.assertRegex(n4_path, r"^lessen/niveau-4/[a-z-]+/week-5\.html$")

        # Copy button click must not throw
        probe.page.locator('[data-action="copy-embed"]').click()
        probe.page.wait_for_timeout(100)
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F14: SafeStorage, >=80% Certificate & Voortgangspaspoort (6 Tests)
# ---------------------------------------------------------------------------


class TestF14Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F14 (SafeStorage, >=80% certificate, passport)."""

    def test_f14_01_certificate_threshold_bva_0_79_80_100_and_partial_module(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        res = probe.page.evaluate(
            """() => {
              const S = window.O365.SafeStorage;
              S.resetAll();

              for (let w = 1; w <= 5; w++) {
                S.saveLessonResult(`n1-basis-w${w}`, {
                  score: 0, passed: false, errors: 10, completedMissions: 0, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const s0 = S.getModuleStats(1, 'basis');

              for (let w = 1; w <= 5; w++) {
                S.saveLessonResult(`n1-basis-w${w}`, {
                  score: 79, passed: false, errors: 4, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const r79 = S.getLessonResult('n1-basis-w5');
              const s79 = S.getModuleStats(1, 'basis');

              for (let w = 1; w <= 5; w++) {
                S.saveLessonResult(`n1-basis-w${w}`, {
                  score: 80, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const s80 = S.getModuleStats(1, 'basis');

              for (let w = 1; w <= 5; w++) {
                S.saveLessonResult(`n2-word-w${w}`, {
                  score: 100, passed: true, errors: 0, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const s100 = S.getModuleStats(2, 'word');

              S.resetAll();
              for (let w = 1; w <= 4; w++) {
                S.saveLessonResult(`n2-excel-w${w}`, {
                  score: 100, passed: true, errors: 0, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
                });
              }
              const sPartial = S.getModuleStats(2, 'excel');
              const missingRes = S.getLessonResult('n9-invalid-w9');

              return { s0, r79, s79, s80, s100, sPartial, missingRes };
            }"""
        )

        # 0% floor
        self.assertEqual(res["s0"]["total"], 5)
        self.assertEqual(res["s0"]["avgScore"], 0)
        self.assertEqual(res["s0"]["passed"], 0)
        self.assertFalse(res["s0"]["certificateReady"])

        # 79% just-below-pass off-by-one
        self.assertEqual(res["r79"]["score"], 79)
        self.assertEqual(res["s79"]["avgScore"], 79)
        self.assertFalse(res["s79"]["certificateReady"])

        # 80% exact pass threshold
        self.assertEqual(res["s80"]["completed"], 5)
        self.assertEqual(res["s80"]["passed"], 5)
        self.assertEqual(res["s80"]["total"], 5)
        self.assertEqual(res["s80"]["avgScore"], 80)
        self.assertTrue(res["s80"]["certificateReady"])

        # 100% ceiling
        self.assertEqual(res["s100"]["avgScore"], 100)
        self.assertTrue(res["s100"]["certificateReady"])

        # 4/5 partial module (missing Week 5 exam)
        self.assertEqual(res["sPartial"]["completed"], 4)
        self.assertEqual(res["sPartial"]["total"], 5)
        self.assertFalse(res["sPartial"]["certificateReady"])

        # Nonexistent ID
        self.assertIsNone(res["missingRes"])
        self.assert_no_runtime_errors(probe)

    def test_f14_02_ui_certificate_locked_at_0_and_79_unlocked_at_clean_pass(self) -> None:
        combined_init = PRINT_STUB_INIT_SCRIPT + "\n" + ENGINE_CAPTURE_INIT_SCRIPT
        probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n1-basis-w5",
            query="id=n1-basis-w5",
            init_script=combined_init,
        )
        self.assert_no_runtime_errors(probe)

        # (a) 0% initial state -> locked
        self.assertFalse(self._is_certificate_unlocked(probe.page))

        # (b) Seeded 79% failed result + reload -> still locked
        probe.page.evaluate(
            """() => window.O365.SafeStorage.saveLessonResult('n1-basis-w5', {
              score: 79, passed: false, errors: 5, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
            })"""
        )
        probe.page.reload(wait_until="load")
        self._wait_lesson_mounted(probe.page, "n1-basis-w5")
        self.assert_no_runtime_errors(probe)
        self.assertFalse(self._is_certificate_unlocked(probe.page))

        # (c) Live clean pass (fresh 0-error state -> 100% >= 80%) -> unlocks certificate + prints
        probe.page.evaluate("() => window.O365.SafeStorage.resetAll()")
        probe.page.reload(wait_until="load")
        self._wait_lesson_mounted(probe.page, "n1-basis-w5")
        self.assert_no_runtime_errors(probe)
        missions = self._get_lessons_map(probe.page)["n1-basis-w5"]["missions"]
        self.assertGreaterEqual(len(missions), 3)
        for m in missions:
            probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
            probe.page.wait_for_function(
                "(mid) => Boolean(window.__e2eMountsByMissionId && window.__e2eMountsByMissionId[mid])",
                arg=m["id"],
                timeout=5000,
            )
            probe.page.evaluate(
                """(mid) => {
                  const rec = window.__e2eMountsByMissionId[mid];
                  const allTrue = {};
                  for (const c of (rec.mission.checklist || [])) {
                    allTrue[c.id] = true;
                  }
                  rec.api.updateChecklist(allTrue);
                  rec.api.completeMission({ summary: 'Voltooid' });
                }""",
                m["id"],
            )

        self.assertTrue(
            self._is_certificate_unlocked(probe.page),
            "Certificate failed to unlock after completing all missions with 0 errors",
        )
        cert_panel = probe.page.locator('[data-panel="certificate"]')
        self.assertTrue(
            cert_panel.locator('[data-input="cert-student-name"]').is_visible(),
            "Missing visible [data-input='cert-student-name'] inside unlocked certificate",
        )
        self.assertGreaterEqual(
            cert_panel.locator("svg").count(),
            1,
            "Missing inline SVG ROCvA logo inside unlocked certificate",
        )
        cert_panel.locator('[data-action="print-certificate"]').click()
        print_calls = probe.page.evaluate("() => window.__o365PrintCalls || 0")
        self.assertGreaterEqual(print_calls, 1, "Clicking print-certificate did not invoke window.print()")
        self.assert_no_runtime_errors(probe)

        # (d) Live failed attempt in fresh context (20 errors/mission -> 60+ errors -> <80%)
        fail_probe = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n1-basis-w5",
            query="id=n1-basis-w5",
            init_script=ENGINE_CAPTURE_INIT_SCRIPT,
        )
        self.assert_no_runtime_errors(fail_probe)
        fail_missions = self._get_lessons_map(fail_probe.page)["n1-basis-w5"]["missions"]
        for m in fail_missions:
            fail_probe.page.locator(f'[data-mission-tab="{m["id"]}"]').click()
            fail_probe.page.wait_for_function(
                "(mid) => Boolean(window.__e2eMountsByMissionId && window.__e2eMountsByMissionId[mid])",
                arg=m["id"],
                timeout=5000,
            )
            fail_probe.page.evaluate(
                """(mid) => {
                  const rec = window.__e2eMountsByMissionId[mid];
                  for (let i = 1; i <= 20; i++) {
                    rec.api.recordError(`Fout ${mid} #${i}`);
                  }
                  const allTrue = {};
                  for (const c of (rec.mission.checklist || [])) {
                    allTrue[c.id] = true;
                  }
                  rec.api.updateChecklist(allTrue);
                  rec.api.completeMission({ summary: 'Afgerond met te veel fouten' });
                }""",
                m["id"],
            )

        err_count = self._parse_int_metric(
            fail_probe.page, '[data-metric="errors"]', label="failed-attempt-errors"
        )
        score_val = self._parse_int_metric(
            fail_probe.page, '[data-metric="score"]', label="failed-attempt-score"
        )
        self.assertGreater(err_count, 0)
        self.assertLess(
            score_val,
            PASS_THRESHOLD_PERCENT,
            f"Expected score < 80 after 60+ errors, got {score_val}",
        )
        self.assertFalse(
            self._is_certificate_unlocked(fail_probe.page),
            f"Certificate unlocked despite failing score {score_val}% (<80%)",
        )
        self.assert_no_runtime_errors(fail_probe)

    def test_f14_03_student_name_empty_whitespace_xss_and_long_input_resilience(
        self,
    ) -> None:
        probe = self.open_page(
            "index.html", viewport="desktop", init_script=PRINT_STUB_INIT_SCRIPT
        )
        self.assert_no_runtime_errors(probe)

        # (a) Empty & whitespace names + passport print
        for empty_val in ("", "   \t "):
            got = probe.page.evaluate(
                "(v) => { window.O365.SafeStorage.setStudentName(v); return window.O365.SafeStorage.getStudentName(); }",
                empty_val,
            )
            self.assertIsInstance(got, str)
        probe.page.locator('[data-action="print-passport"]').click()
        self.assert_no_runtime_errors(probe)

        # (b) XSS payload persisted + reload
        xss = '<img src=x onerror="window.__xssName=1"><script>window.__xssName=1</script>'
        inp = probe.page.locator("#student-name-input")
        inp.fill(xss)
        inp.dispatch_event("input")
        inp.dispatch_event("change")
        probe.page.reload(wait_until="load")
        self.assert_no_runtime_errors(probe)
        self.assertIsNone(probe.page.evaluate("() => window.__xssName"))

        # (c) 120-char diacritic Dutch name + reload + no overflow
        long_dutch = (
            "Élodie van der Zee-Brouwer-van 't Hof (ROC van Amsterdam MBO College Westpoort — "
            "Administratief Medewerker Niveau 4)"
        )[:120]
        inp = probe.page.locator("#student-name-input")
        inp.fill(long_dutch)
        inp.dispatch_event("input")
        inp.dispatch_event("change")
        accepted_name = inp.input_value()
        self.assertTrue(
            accepted_name.startswith("Élodie van der Zee-Brouwer"),
            f"Diacritic Dutch name corrupted by #student-name-input: {accepted_name!r}",
        )
        probe.page.reload(wait_until="load")
        self.assert_no_runtime_errors(probe)
        self.assertEqual(
            probe.page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
            accepted_name,
        )
        self.assert_no_horizontal_overflow(probe.page)

    def test_f14_04_blocked_local_storage_security_error_in_memory_fallback(self) -> None:
        probe = self.open_page(
            "index.html", viewport="desktop", block_local_storage=True
        )
        self.assert_no_runtime_errors(probe)

        res = probe.page.evaluate(
            """() => {
              const S = window.O365.SafeStorage;
              const persistent = S.isPersistent();
              S.set('demo_key', { ok: true, n: 7 });
              const gotObj = S.get('demo_key', null);
              S.remove('demo_key');
              const afterRemove = S.get('demo_key', 'REMOVED_FALLBACK');
              S.setStudentName('Sanne');
              const studentName = S.getStudentName();
              S.saveLessonResult('n1-basis-w1', {
                score: 92, passed: true, errors: 0, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
              });
              const lessonRes = S.getLessonResult('n1-basis-w1');
              const lvl1 = S.getLevelStats(1);
              const allBefore = S.getAllResults();
              S.resetAll();
              const allAfter = S.getAllResults();
              return { persistent, gotObj, afterRemove, studentName, lessonRes, lvl1, allBefore, allAfter };
            }"""
        )

        self.assertFalse(res["persistent"])
        self.assertEqual(res["gotObj"], {"ok": True, "n": 7})
        self.assertEqual(res["afterRemove"], "REMOVED_FALLBACK")
        self.assertEqual(res["studentName"], "Sanne")
        self.assertEqual(res["lessonRes"]["score"], 92)
        self.assertEqual(res["lvl1"]["completed"], 1)
        self.assertIn("n1-basis-w1", res["allBefore"])
        self.assertEqual(res["allAfter"], {})
        self.assert_no_runtime_errors(probe)

    def test_f14_05_storage_prefix_isolation_and_reset_all_preserves_third_party_keys(
        self,
    ) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        res = probe.page.evaluate(
            """() => {
              window.localStorage.clear();
              window.localStorage.setItem('third_party_canvas_key', 'keep_me');
              const S = window.O365.SafeStorage;
              S.set('probe', 42);
              S.setStudentName('Bilal');
              S.saveLessonResult('n2-word-w1', {
                score: 85, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
              });
              const keysAfterWrite = Object.keys(window.localStorage);
              S.resetAll();
              return {
                keysAfterWrite,
                allAfterReset: S.getAllResults(),
                w1AfterReset: S.getLessonResult('n2-word-w1'),
                lvl2AfterReset: S.getLevelStats(2),
                thirdPartyAfterReset: window.localStorage.getItem('third_party_canvas_key'),
              };
            }"""
        )

        app_keys = [k for k in res["keysAfterWrite"] if k != "third_party_canvas_key"]
        self.assertGreaterEqual(len(app_keys), 1)
        for key in app_keys:
            self.assertTrue(
                key.startswith(STORAGE_PREFIX),
                f"SafeStorage wrote unprefixed key {key!r} (must start with {STORAGE_PREFIX!r})",
            )
        self.assertEqual(res["allAfterReset"], {})
        self.assertIsNone(res["w1AfterReset"])
        self.assertEqual(res["lvl2AfterReset"]["completed"], 0)
        self.assertEqual(
            res["thirdPartyAfterReset"],
            "keep_me",
            "SafeStorage.resetAll() wiped unrelated third-party localStorage keys",
        )
        self.assert_no_runtime_errors(probe)

    def test_f14_06_corrupted_json_in_prefixed_storage_handled_without_crash(self) -> None:
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)

        # Save valid data, discover actual o365_mbo_v1_* keys opaquely, then corrupt them
        corrupted_keys = probe.page.evaluate(
            """(prefix) => {
              const S = window.O365.SafeStorage;
              S.saveLessonResult('n1-basis-w1', {
                score: 88, passed: true, errors: 0, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
              });
              S.setStudentName('Klaas');
              const discovered = Object.keys(window.localStorage).filter((k) => k.startsWith(prefix));
              for (const k of discovered) {
                window.localStorage.setItem(k, '{corrupted_json!!');
              }
              window.localStorage.setItem(prefix + 'corrupt_probe', '{broken');
              return discovered;
            }""",
            STORAGE_PREFIX,
        )
        self.assertGreaterEqual(len(corrupted_keys), 1)

        probe.page.reload(wait_until="load")
        self.assert_no_runtime_errors(probe)

        recovery = probe.page.evaluate(
            """() => {
              const S = window.O365.SafeStorage;
              const fallbackVal = S.get('corrupt_probe', 'FALLBACK_OK');
              const allResults = S.getAllResults();
              const lvl1 = S.getLevelStats(1);
              S.saveLessonResult('n1-basis-w2', {
                score: 90, passed: true, errors: 0, completedMissions: 3, totalMissions: 3, timestamp: Date.now(),
              });
              const savedAfter = S.getLessonResult('n1-basis-w2');
              return { fallbackVal, allResults, lvl1, savedAfter };
            }"""
        )

        self.assertEqual(recovery["fallbackVal"], "FALLBACK_OK")
        self.assertIsInstance(recovery["allResults"], dict)
        self.assertIsInstance(recovery["lvl1"], dict)
        self.assertEqual(recovery["savedAfter"]["score"], 90)
        self.assert_no_runtime_errors(probe)


# ---------------------------------------------------------------------------
# Feature F15: Offline file://, Zero-CDN, Teacher Guide & Static Hygiene (6 Tests)
# ---------------------------------------------------------------------------


class TestF15Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F15 (Offline file://, zero-CDN, hygiene)."""

    def _collect_css_files(self) -> list[str]:
        root = self.site_root()
        for req in _REQUIRED_CSS_FILES:
            self.assert_file_exists(req)
        css_dir = root / "css"
        found = {p.relative_to(root).as_posix() for p in css_dir.glob("*.css") if p.is_file()}
        found.update(_REQUIRED_CSS_FILES)
        return sorted(found)

    def _collect_js_files(self) -> list[str]:
        root = self.site_root()
        required: set[str] = set(_REQUIRED_CORE_JS_FILES)
        for scripts in ENGINE_SCRIPTS.values():
            required.update(scripts)
        required.update(MODULE_DATA_FILES)
        for req in sorted(required):
            self.assert_file_exists(req)
        js_dir = root / "js"
        found = {p.relative_to(root).as_posix() for p in js_dir.rglob("*.js") if p.is_file()}
        found.update(required)
        return sorted(found)

    def test_f15_01_zero_external_cdns_across_all_html_and_css_files(self) -> None:
        for rel in [*HUB_PAGES, *LOCKED_HTML_PATHS]:
            self.assert_no_external_cdns(self.read_site_file(rel), rel)
        for css_rel in self._collect_css_files():
            cdns = find_external_cdns_in_css(self.read_site_file(css_rel))
            self.assertEqual(cdns, [], f"External CDN found in {css_rel}: {cdns}")

    def test_f15_02_zero_es_modules_and_zero_local_fetch_across_all_html_and_js(
        self,
    ) -> None:
        for rel in [*HUB_PAGES, *LOCKED_HTML_PATHS]:
            self.assert_no_module_or_local_fetch(
                self.read_site_file(rel), rel, is_html=True
            )
        for js_rel in self._collect_js_files():
            self.assert_no_module_or_local_fetch(
                self.read_site_file(js_rel), js_rel, is_html=False
            )

    def test_f15_03_zero_root_absolute_or_backslash_paths_across_all_html_and_css(
        self,
    ) -> None:
        for rel in [*HUB_PAGES, *LOCKED_HTML_PATHS]:
            self.assert_relative_asset_paths(self.read_site_file(rel), rel)
        for css_rel in self._collect_css_files():
            bad = find_non_relative_asset_paths_in_css(self.read_site_file(css_rel))
            self.assertEqual(bad, [], f"Non-relative asset path in {css_rel}: {bad}")

    def test_f15_04_zero_nvt_digcomp_codes_and_zero_eu_emblem_in_pages_and_curriculum(
        self,
    ) -> None:
        self.assertEqual(NVT_DIGCOMP_CODES, frozenset({"2.3", "2.5", "3.4", "4.3"}))
        sampled_locked = (
            "lessen/niveau-1/week-1.html",
            "lessen/niveau-1/week-5.html",
            "lessen/niveau-2/word/week-1.html",
            "lessen/niveau-2/excel/week-5.html",
            "lessen/niveau-3/outlook/week-1.html",
            "lessen/niveau-3/teams/week-5.html",
            "lessen/niveau-4/onenote-forms-planner/week-1.html",
            "lessen/niveau-4/veilig-ai/week-5.html",
        )
        for rel in [*HUB_PAGES, *sampled_locked]:
            html_text = self.read_site_file(rel)
            self.assert_no_nvt_digcomp_codes(html_text, rel, is_html=True)
            self.assert_no_eu_emblem(html_text, rel)

        # Live docent.html check + anti-vacuous active DigComp presence check
        doc_probe = self.open_page("docent.html", viewport="desktop")
        self.assert_no_runtime_errors(doc_probe)
        rendered_html = doc_probe.page.content()
        rendered_text = doc_probe.page.evaluate("() => document.body.innerText || ''")
        self.assert_no_eu_emblem(rendered_html, "docent.html (live)")
        self.assert_no_nvt_digcomp_codes(rendered_text, "docent.html (live)", is_html=False)
        self.assertIsNotNone(
            _ACTIVE_DIGCOMP_RE.search(rendered_text),
            "docent.html rendered text contains zero active MBO Raad / DigComp 3.0 codes",
        )

        # Check CURRICULUM digCompRefs (if present) and sampled LESSONS
        walked = self._walk_curriculum(doc_probe.page)
        if walked.get("exists") and walked.get("digCompRefs"):
            self.assert_no_nvt_digcomp_codes(
                walked["digCompRefs"], "CURRICULUM.digCompRefs"
            )

        for rel, lid in (
            ("lessen/niveau-1/week-1.html", "n1-basis-w1"),
            ("lessen/niveau-2/word/week-1.html", "n2-word-w1"),
            ("lessen/niveau-3/teams/week-1.html", "n3-teams-w1"),
            ("lessen/niveau-4/veilig-ai/week-1.html", "n4-veilig-ai-w1"),
        ):
            p = self._open_lesson_and_wait(rel, lesson_id=lid)
            self.assert_no_runtime_errors(p)
            for l_key, lesson in self._get_lessons_map(p.page).items():
                self.assert_no_nvt_digcomp_codes(
                    lesson.get("digCompRefs", []), f"LESSONS[{l_key}].digCompRefs"
                )
            p.close()

    def test_f15_05_zero_placeholder_copy_and_repo_hygiene_files(self) -> None:
        self.assert_file_exists(".nojekyll")
        gitignore = self.read_site_file(".gitignore")
        gi_lines = [line.strip() for line in gitignore.splitlines() if line.strip()]
        self.assertTrue(
            any(line in {".agents", ".agents/", "/.agents", "/.agents/"} for line in gi_lines),
            f".gitignore must exclude .agents/: {gi_lines}",
        )
        self.assertTrue(
            any("__pycache__" in line for line in gi_lines),
            f".gitignore must exclude __pycache__: {gi_lines}",
        )

        sampled_locked = (
            "lessen/niveau-1/week-1.html",
            "lessen/niveau-1/week-5.html",
            "lessen/niveau-2/word/week-1.html",
            "lessen/niveau-2/excel/week-1.html",
            "lessen/niveau-2/powerpoint/week-1.html",
            "lessen/niveau-2/outlook/week-1.html",
            "lessen/niveau-3/onedrive-sharepoint/week-1.html",
            "lessen/niveau-3/teams/week-1.html",
            "lessen/niveau-3/onenote-forms-planner/week-1.html",
            "lessen/niveau-3/veilig-ai/week-1.html",
            "lessen/niveau-4/word/week-5.html",
            "lessen/niveau-4/excel/week-5.html",
            "lessen/niveau-4/powerpoint/week-5.html",
            "lessen/niveau-4/outlook/week-5.html",
            "lessen/niveau-4/teams/week-5.html",
            "lessen/niveau-4/veilig-ai/week-5.html",
        )
        for rel in [*HUB_PAGES, *sampled_locked]:
            self.assert_no_placeholder_text(self.read_site_file(rel), rel, is_html=True)

        for hub in ("index.html", "docent.html", "embed.html"):
            probe = self.open_page(hub, viewport="desktop")
            self.assert_no_runtime_errors(probe)
            body_text = probe.page.evaluate("() => document.body.innerText || ''")
            self.assertTrue(body_text.strip(), f"{hub} rendered empty innerText")
            self.assert_no_placeholder_text(body_text, f"{hub} (live)", is_html=False)
            if hub == "index.html":
                walked = self._walk_curriculum(probe.page)
                self.assertTrue(walked.get("exists"))
                all_strings = walked["allStrings"]
                self.assertGreaterEqual(
                    len(all_strings),
                    125,
                    f"Expected >= 125 curriculum strings, got {len(all_strings)}",
                )
                self.assert_no_placeholder_text(
                    "\n".join(all_strings), "window.O365.CURRICULUM", is_html=False
                )
            probe.close()

    def test_f15_06_offline_file_protocol_opens_hub_docent_and_locked_lessons_zero_cors(
        self,
    ) -> None:
        # (a) index.html over file://
        p_idx = self.open_file_url("index.html", viewport="desktop")
        self.assert_no_runtime_errors(p_idx)
        self.assertTrue(p_idx.page.locator('[data-level="1"]').first.is_visible())
        self.assertTrue(
            p_idx.page.evaluate("() => Boolean(window.O365 && window.O365.CURRICULUM)")
        )

        # (b) docent.html over file://
        p_doc = self.open_file_url("docent.html", viewport="desktop")
        self.assert_no_runtime_errors(p_doc)
        self.assertTrue(p_doc.page.locator("h1").first.is_visible())
        self.assertGreater(
            len(p_doc.page.evaluate("() => (document.body.innerText || '').trim()")), 40
        )

        # (c)-(e) locked HTMLs at both ../../ and ../../../ depths over file://
        for rel, lid, eng in (
            ("lessen/niveau-1/week-1.html", "n1-basis-w1", "onedrive"),
            ("lessen/niveau-2/excel/week-1.html", "n2-excel-w1", "excel"),
            ("lessen/niveau-4/veilig-ai/week-5.html", "n4-veilig-ai-w5", "security-ai"),
        ):
            with self.subTest(file_url=rel):
                p = self.open_file_url(rel, viewport="desktop")
                self._wait_lesson_mounted(p.page, lid, expected_engine=eng)
                self.assert_no_runtime_errors(p)

        # (f) les.html?id=n3-word-w1 dynamic script injection over file://
        p_les = self.open_file_url("les.html", query="id=n3-word-w1", viewport="desktop")
        self._wait_lesson_mounted(p_les.page, "n3-word-w1", expected_engine="word")
        self.assert_no_runtime_errors(p_les)


# ---------------------------------------------------------------------------
# Feature F16: Responsive Layout, Accessibility & ROCvA Branding (6 Tests)
# ---------------------------------------------------------------------------


class TestF16Boundaries(Tier2BoundaryBase):
    """Tier 2 BVA & negative tests for F16 (Responsive, touch/keyboard, ROCvA branding)."""

    def test_f16_01_zero_horizontal_overflow_across_all_4_viewports_portal_shell_docent(
        self,
    ) -> None:
        pages = (
            ("index.html", "", None, None),
            ("les.html", "id=n2-excel-w1", "n2-excel-w1", "excel"),
            ("docent.html", "", None, None),
        )
        for vp in VIEWPORTS:
            for rel, query, lid, eng in pages:
                with self.subTest(page=f"{rel}?{query}", viewport=vp):
                    probe = self.open_page(rel, query=query, viewport=vp)
                    if lid:
                        self._wait_lesson_mounted(probe.page, lid, expected_engine=eng)
                    self.assert_no_runtime_errors(probe)
                    self.assert_no_horizontal_overflow(probe.page, tolerance_px=1)
                    probe.close()

    def test_f16_02_touch_targets_min_44px_on_mobile_and_tablet_portal_and_lesson(
        self,
    ) -> None:
        for vp in ("mobile", "tablet"):
            with self.subTest(page="index.html", viewport=vp):
                p_idx = self.open_page("index.html", viewport=vp)
                self.assert_no_runtime_errors(p_idx)
                self.assert_touch_targets_min_size(
                    p_idx.page,
                    '[data-level][role="tab"], [data-action="print-passport"], [data-lesson-link], button',
                    min_px=44,
                    min_count=5,
                )

            with self.subTest(page="les.html?id=n2-word-w1", viewport=vp):
                p_les = self._open_lesson_and_wait(
                    "les.html",
                    lesson_id="n2-word-w1",
                    expected_engine="word",
                    query="id=n2-word-w1",
                    viewport=vp,
                )
                self.assert_no_runtime_errors(p_les)
                self.assert_touch_targets_min_size(
                    p_les.page,
                    '[data-action="toggle-lesplan"], [data-action="toggle-spiekbriefje"], '
                    '[data-action="reset-mission"], [data-mission-tab], [data-simulator-engine] button',
                    min_px=44,
                    min_count=4,
                )

    def test_f16_03_nl_lang_semantic_landmarks_non_empty_headings_and_unique_ids(
        self,
    ) -> None:
        # Static lang="nl" and unique IDs across all 4 hub HTMLs
        for hub in HUB_PAGES:
            parsed = parse_html(self.read_site_file(hub))
            self.assertEqual(
                (parsed.lang or "").strip().lower(),
                "nl",
                f"{hub}: <html lang='nl'> required, got {parsed.lang!r}",
            )
            self.assertEqual(
                len(parsed.ids),
                len(set(parsed.ids)),
                f"{hub}: duplicate DOM id attributes found: {parsed.ids}",
            )

        # Live landmark + non-empty heading verification
        for rel, query, is_hub_chrome in (
            ("index.html", "", True),
            ("docent.html", "", True),
            ("embed.html", "", True),
            ("les.html", "id=n1-basis-w1", False),
        ):
            with self.subTest(page=f"{rel}?{query}"):
                probe = self.open_page(rel, query=query, viewport="desktop")
                if not is_hub_chrome:
                    self._wait_lesson_mounted(
                        probe.page, "n1-basis-w1", expected_engine="onedrive"
                    )
                self.assert_no_runtime_errors(probe)
                audit = probe.page.evaluate(
                    """() => {
                      const isVis = (el) => {
                        if (!el) return false;
                        const v = typeof el.checkVisibility === 'function'
                          ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                          : window.getComputedStyle(el).display !== 'none';
                        const r = el.getBoundingClientRect();
                        return v && r.width > 0 && r.height > 0;
                      };
                      const lang = (document.documentElement.getAttribute('lang') || '').trim().toLowerCase();
                      const hasMain = Array.from(document.querySelectorAll('main, [role="main"]')).some(isVis);
                      const hasHeader = Array.from(document.querySelectorAll('header')).some(isVis);
                      const hasNav = Array.from(document.querySelectorAll('nav')).some(isVis);
                      const visibleHeadings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
                        .filter(isVis)
                        .map((h) => ({ tag: h.tagName.toLowerCase(), text: (h.innerText || h.textContent || '').trim() }));
                      const hasH1 = visibleHeadings.some((h) => h.tag === 'h1' && h.text.length > 0);
                      const emptyHeadings = visibleHeadings.filter((h) => h.text.length === 0);
                      return { lang, hasMain, hasHeader, hasNav, hasH1, visibleHeadings, emptyHeadings };
                    }"""
                )
                self.assertEqual(audit["lang"], "nl")
                self.assertTrue(audit["hasMain"], f"{rel}: missing visible <main>")
                self.assertGreaterEqual(len(audit["visibleHeadings"]), 1)
                self.assertEqual(
                    audit["emptyHeadings"],
                    [],
                    f"{rel}: empty visible headings found: {audit['emptyHeadings']}",
                )
                if is_hub_chrome:
                    self.assertTrue(audit["hasHeader"], f"{rel}: missing visible <header>")
                    self.assertTrue(audit["hasNav"], f"{rel}: missing visible <nav>")
                    self.assertTrue(audit["hasH1"], f"{rel}: missing visible non-empty <h1>")

    def test_f16_04_keyboard_tab_navigation_no_trap_and_aria_selected_exclusivity(
        self,
    ) -> None:
        # 1. Portal Tab sweep & Enter-key activation of level tabs 1..4
        probe = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(probe)
        visited: set[str] = set()
        for _ in range(12):
            probe.page.keyboard.press("Tab")
            sig = probe.page.evaluate(
                """() => {
                  const el = document.activeElement;
                  if (!el || el === document.body) return '';
                  return [
                    el.tagName,
                    el.id || '',
                    el.getAttribute('data-level') || '',
                    el.getAttribute('data-action') || '',
                    el.getAttribute('data-lesson-link') || '',
                    (el.textContent || '').trim().slice(0, 24),
                  ].join('|');
                }"""
            )
            if sig:
                visited.add(sig)
        self.assertGreaterEqual(
            len(visited), 3, f"Keyboard Tab focus appears trapped on index.html: {visited}"
        )

        for lvl in ("1", "2", "3", "4"):
            tab = probe.page.locator(f'[data-level="{lvl}"][role="tab"]')
            tab.focus()
            probe.page.keyboard.press("Enter")
            states = probe.page.evaluate(
                """() => Array.from(document.querySelectorAll('[data-level][role="tab"]')).map((el) => ({
                    level: el.getAttribute('data-level'),
                    selected: el.getAttribute('aria-selected'),
                }))"""
            )
            selected = [s["level"] for s in states if s["selected"] == "true"]
            unselected = [s["level"] for s in states if s["selected"] == "false"]
            self.assertEqual(selected, [lvl], f"Keyboard Enter on tab {lvl} failed: {states}")
            self.assertEqual(len(unselected), 3)
        self.assert_no_runtime_errors(probe)

        # 2. Lesson shell Tab sweep
        p_les = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n1-basis-w1",
            expected_engine="onedrive",
            query="id=n1-basis-w1",
        )
        les_visited: set[str] = set()
        for _ in range(10):
            p_les.page.keyboard.press("Tab")
            sig = p_les.page.evaluate(
                """() => {
                  const el = document.activeElement;
                  if (!el || el === document.body) return '';
                  return [
                    el.tagName,
                    el.getAttribute('data-action') || '',
                    el.getAttribute('data-mission-tab') || '',
                    (el.textContent || '').trim().slice(0, 24),
                  ].join('|');
                }"""
            )
            if sig:
                les_visited.add(sig)
        self.assertGreaterEqual(
            len(les_visited), 3, f"Keyboard Tab trapped on les.html: {les_visited}"
        )
        self.assert_no_runtime_errors(p_les)

    def test_f16_05_no_hover_only_critical_info_and_accessible_button_names(self) -> None:
        # 1. Lesson shell: visible checklist without hover, lesplan reveals without hover, accessible button names
        p_les = self._open_lesson_and_wait(
            "les.html",
            lesson_id="n2-word-w1",
            expected_engine="word",
            query="id=n2-word-w1",
        )
        self.assert_no_runtime_errors(p_les)

        chk_audit = p_les.page.evaluate(
            """() => Array.from(document.querySelectorAll('[data-check-id]')).map((el) => {
              const style = window.getComputedStyle(el);
              const vis = typeof el.checkVisibility === 'function'
                ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
                : (style.display !== 'none' && style.visibility !== 'hidden');
              return {
                id: el.getAttribute('data-check-id'),
                visible: vis && parseFloat(style.opacity || '1') > 0,
                text: (el.innerText || el.textContent || '').trim(),
              };
            })"""
        )
        self.assertGreaterEqual(len(chk_audit), 2)
        for item in chk_audit:
            self.assertTrue(item["visible"], f"Checklist item hidden without hover: {item}")
            self.assertTrue(item["text"], f"Checklist item has empty text without hover: {item}")

        panel = p_les.page.locator('[data-panel="lesplan"]')
        if not panel.is_visible():
            p_les.page.locator('[data-action="toggle-lesplan"]').click()
        self.assertTrue(panel.is_visible())
        self.assertIn("90", panel.inner_text() or "")

        # Accessible button names on both les.html and index.html
        btn_audit_js = """() => {
          const isVis = (el) => {
            const v = typeof el.checkVisibility === 'function'
              ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
              : window.getComputedStyle(el).display !== 'none';
            const r = el.getBoundingClientRect();
            return v && r.width > 0 && r.height > 0;
          };
          const bad = [];
          for (const btn of document.querySelectorAll('button')) {
            if (!isVis(btn)) continue;
            const textName = (btn.textContent || '').trim();
            const ariaLabel = (btn.getAttribute('aria-label') || '').trim();
            const labelledBy = (btn.getAttribute('aria-labelledby') || '').trim();
            let labelledByText = '';
            if (labelledBy) {
              labelledByText = labelledBy
                .split(/\\s+/)
                .map((id) => {
                  const t = document.getElementById(id);
                  return t ? (t.textContent || '').trim() : '';
                })
                .join(' ')
                .trim();
            }
            const svg = btn.querySelector('svg');
            const svgName = svg
              ? ((svg.getAttribute('aria-label') || '').trim() ||
                 (svg.querySelector('title') ? (svg.querySelector('title').textContent || '').trim() : ''))
              : '';
            if (!textName && !ariaLabel && !labelledByText && !svgName) {
              bad.push(btn.outerHTML.slice(0, 120));
            }
          }
          return bad;
        }"""

        self.assertEqual(
            p_les.page.evaluate(btn_audit_js),
            [],
            "les.html contains unlabeled visible <button> elements",
        )

        p_idx = self.open_page("index.html", viewport="desktop")
        self.assert_no_runtime_errors(p_idx)
        self.assertEqual(
            p_idx.page.evaluate(btn_audit_js),
            [],
            "index.html contains unlabeled visible <button> elements",
        )

    def test_f16_06_rocva_brand_tokens_inline_svg_logo_m365_bridge_and_zero_external_imgs(
        self,
    ) -> None:
        tokens_css = self.read_site_file("css/tokens.css")
        for token in ("--roc-red", "--roc-anthracite", "--roc-bg"):
            self.assertIn(token, tokens_css, f"css/tokens.css missing token {token}")
        for hex_color in ROC_PRIMARY_COLORS:
            self.assertIn(
                hex_color.lower(),
                tokens_css.lower(),
                f"css/tokens.css missing ROCvA primary color {hex_color}",
            )

        expected_red_hex = ROC_COLORS["red"].lower()
        expected_red_rgb = hex_to_rgb(ROC_COLORS["red"]).lower()

        for page_rel in ("index.html", "docent.html"):
            with self.subTest(page=page_rel):
                probe = self.open_page(page_rel, viewport="desktop")
                self.assert_no_runtime_errors(probe)
                audit = probe.page.evaluate(
                    """() => {
                      const rawRed = window.getComputedStyle(document.documentElement)
                        .getPropertyValue('--roc-red')
                        .trim();
                      const probeEl = document.createElement('span');
                      probeEl.style.color = 'var(--roc-red)';
                      document.body.appendChild(probeEl);
                      const resolvedRed = window.getComputedStyle(probeEl).color.trim();
                      probeEl.remove();

                      const visibleSvgs = Array.from(document.querySelectorAll('svg')).filter((svg) => {
                        const r = svg.getBoundingClientRect();
                        return r.width > 0 && r.height > 0;
                      }).length;

                      const externalImgs = Array.from(document.querySelectorAll('img'))
                        .map((img) => img.getAttribute('src') || '')
                        .filter((src) => /^(?:https?:)?\\/\\//i.test(src.trim()));

                      const brokenImgs = Array.from(document.querySelectorAll('img'))
                        .filter((img) => img.complete && img.naturalWidth === 0)
                        .map((img) => img.getAttribute('src') || '');

                      const text = (document.body.innerText || '');
                      return { rawRed, resolvedRed, visibleSvgs, externalImgs, brokenImgs, text };
                    }"""
                )

                raw_lc = audit["rawRed"].lower()
                resolved_lc = audit["resolvedRed"].lower()
                self.assertTrue(
                    raw_lc in {expected_red_hex, expected_red_rgb}
                    or resolved_lc in {expected_red_hex, expected_red_rgb},
                    f"{page_rel}: --roc-red expected {expected_red_hex}/{expected_red_rgb}, "
                    f"got raw={audit['rawRed']!r}, resolved={audit['resolvedRed']!r}",
                )
                self.assertGreaterEqual(
                    audit["visibleSvgs"],
                    1,
                    f"{page_rel}: missing visible inline <svg> ROCvA logo",
                )
                self.assertEqual(audit["externalImgs"], [], f"{page_rel}: external <img> found")
                self.assertEqual(audit["brokenImgs"], [], f"{page_rel}: broken <img> found")

                if page_rel == "index.html":
                    text_lc = audit["text"].casefold()
                    self.assertIn(
                        "microsoft 365",
                        text_lc,
                        "index.html must include 'Microsoft 365' naming bridge",
                    )
                    self.assertIn(
                        "office 365",
                        text_lc,
                        "index.html must include 'Office 365' naming bridge",
                    )
