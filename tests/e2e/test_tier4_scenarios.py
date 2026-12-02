"""Tier 4 E2E Tests — Real-World MBO Workloads & Full 125-Lesson Sweep.

End-to-end Dutch MBO student and teacher journeys plus complete static,
schema, offline ``file://``, and real-Chromium 125-lesson verification
aligned strictly with ``ORIGINAL_REQUEST.md``, ``PROJECT.md`` §§1-7,
and ``TEST_INFRA.md`` §§1-7.

Classes (15 distinct ``unittest`` methods):
1. ``TestTier4MBOStudentJourneys`` (5 methods: N1-N4 end-to-end journeys +
   all 25 Week-5 *Praktijkproeven* sweep)
2. ``TestTier4TeacherAndCanvasWorkflows`` (3 methods: Canvas embed ->
   sandboxed iframe certificate, Voortgangspaspoort, ``docent.html`` 125-lesson
   guide & DigComp 3.0 compliance)
3. ``TestTier4ResponsiveAndAccessibility`` (2 methods: Tablet/Mobile touch,
   overflow, keyboard Tab & 2-tap parity; ROCvA branding & M365/O365 bridge)
4. ``TestTier4Full125LessonSweep`` (5 methods: static hygiene across all 125
   locked HTMLs/CSS/JS, 125-lesson schema & uniqueness, fast 125-locked-HTML
   real Chromium sweep, offline ``file://`` sweep, universal ``les.html`` loader
   + invalid-ID fallback)
"""

from __future__ import annotations

import contextlib
import re
import sys
import urllib.parse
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
    EXAM_LESSON_IDS,
    EXAM_WEEK,
    EXCEL_ERROR_CODES,
    EXCEL_NL_TO_CANONICAL,
    HUB_PAGES,
    LESSON_DURATION_MINUTES,
    LESSON_ID_TO_ENGINES,
    LESSON_ID_TO_LOCKED_PATH,
    LOCKED_HTML_PATHS,
    MBO_LEVELS,
    MODULE_DATA_FILES,
    N1_LESSON_ENGINES,
    PASS_THRESHOLD_PERCENT,
    PRINT_STUB_INIT_SCRIPT,
    ROC_COLORS,
    STORAGE_PREFIX,
    E2ETestCase,
    expected_data_root,
    find_external_cdns_in_css,
    find_non_relative_asset_paths_in_css,
    hex_to_rgb,
    inspect_simulator_interactivity,
    parse_html,
    parse_lesson_id,
)

if TYPE_CHECKING:
    from playwright.sync_api import Frame, Page


# Transparent contract-only spy on window.O365.registerEngine (PROJECT.md §§2 & 4).
# Uses Object.assign({}, engineImpl, { mount: wrappedMount }) so own enumerable
# properties (name, displayName, accentColor) stay enumerable for any GameShell.
_REGISTER_ENGINE_SPY_INIT_SCRIPT = """
(() => {
  window.__o365E2EApis = [];
  const hookedNamespaces = new WeakSet();

  const wrapRegister = (origFn) => {
    if (typeof origFn !== 'function' || origFn.__e2eWrapped) return origFn;
    const wrapped = function (name, engineImpl) {
      let proxied = engineImpl;
      if (engineImpl && typeof engineImpl.mount === 'function') {
        const wrappedMount = function (containerEl, mission, api) {
          window.__o365E2EApis.push({
            engine: name,
            missionId: mission && mission.id ? String(mission.id) : '',
            checklistIds: Array.isArray(mission && mission.checklist)
              ? mission.checklist.map((c) => c.id)
              : [],
            api,
          });
          return engineImpl.mount.call(this, containerEl, mission, api);
        };
        proxied = Object.assign({}, engineImpl, { mount: wrappedMount });
      }
      return origFn.call(this, name, proxied);
    };
    wrapped.__e2eWrapped = true;
    return wrapped;
  };

  const hookNs = (obj) => {
    if (!obj || typeof obj !== 'object' || hookedNamespaces.has(obj)) return obj;
    hookedNamespaces.add(obj);
    let current = typeof obj.registerEngine === 'function'
      ? wrapRegister(obj.registerEngine)
      : obj.registerEngine;
    try {
      Object.defineProperty(obj, 'registerEngine', {
        configurable: true,
        enumerable: true,
        get() { return current; },
        set(val) { current = wrapRegister(val); },
      });
    } catch (_) {
      // Ignore if non-configurable.
    }
    return obj;
  };

  let ns = hookNs(window.O365 || {});
  Object.defineProperty(window, 'O365', {
    configurable: true,
    enumerable: true,
    get() { return ns; },
    set(val) { ns = hookNs(val); },
  });
})();
"""

_SPY_AND_PRINT_INIT_SCRIPT = PRINT_STUB_INIT_SCRIPT + "\n" + _REGISTER_ENGINE_SPY_INIT_SCRIPT

_CHECK_CHROME_HIDDEN_JS = """
(checkOtherWeeks) => {
  const isVisible = (el) => {
    if (!el || el.hidden) return false;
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

_GENERIC_WORKSPACE_INTERACT_JS = """
() => {
  const root = document.querySelector('[data-simulator-engine]');
  if (!root) return { ok: false, reason: 'missing [data-simulator-engine]' };

  const isVisible = (el) => {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0.5 && rect.height > 0.5;
  };

  const inputs = root.querySelectorAll(
    'input:not([disabled]):not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), textarea:not([disabled])'
  );
  for (const inp of inputs) {
    if (!isVisible(inp)) continue;
    inp.focus();
    const prev = inp.value;
    inp.value = prev || 'Testinvoer';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, kind: 'input' };
  }

  const editables = root.querySelectorAll('[contenteditable="true"]');
  for (const ed of editables) {
    if (!isVisible(ed)) continue;
    ed.focus();
    ed.dispatchEvent(new Event('input', { bubbles: true }));
    return { ok: true, kind: 'contenteditable' };
  }

  const passiveRe = /^(controleren|afronden|volgende|vorige|submit|check|next|finish|hint)$/i;
  const buttons = root.querySelectorAll('button:not([disabled])');
  for (const btn of buttons) {
    if (!isVisible(btn)) continue;
    const txt = (btn.innerText || btn.textContent || '').trim();
    if (passiveRe.test(txt)) continue;
    btn.focus();
    btn.click();
    return { ok: true, kind: 'button', label: txt };
  }

  const selects = root.querySelectorAll('select:not([disabled])');
  for (const sel of selects) {
    if (!isVisible(sel)) continue;
    sel.focus();
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, kind: 'select' };
  }

  return { ok: false, reason: 'no visible interactive workspace control found' };
}
"""

_SWEEP_INSPECT_JS = """
(lessonId) => {
  const app = document.querySelector('#app');
  const body = document.body;
  const o365 = window.O365 || {};
  const lesson = (o365.LESSONS && o365.LESSONS[lessonId]) || null;
  const lesopbouwSum = lesson && Array.isArray(lesson.lesopbouw)
    ? lesson.lesopbouw.reduce((acc, p) => acc + Number(p && p.minuten ? p.minuten : 0), 0)
    : -1;
  const engineEl = document.querySelector('[data-simulator-engine]');
  const missionTabs = Array.from(document.querySelectorAll('[data-mission-tab]')).map(
    (el) => el.getAttribute('data-mission-tab')
  );
  const checklistCount = document.querySelectorAll('[data-check-id]').length;
  const cert = document.querySelector('[data-panel="certificate"]');
  const certHidden = !cert || cert.hidden || window.getComputedStyle(cert).display === 'none';

  return {
    lang: (document.documentElement.getAttribute('lang') || '').toLowerCase(),
    bodyLessonId: body ? body.getAttribute('data-lesson-id') : null,
    bodyLocked: body ? body.getAttribute('data-locked') : null,
    bodyRoot: body ? body.getAttribute('data-root') : null,
    bodyIsLocked: body ? body.classList.contains('is-locked') : false,
    appExists: Boolean(app),
    appLessonId: app ? app.getAttribute('data-lesson-id') : null,
    appLevel: app ? app.getAttribute('data-level') : null,
    appOnderdeel: app ? app.getAttribute('data-onderdeel') : null,
    appWeek: app ? app.getAttribute('data-week') : null,
    appLocked: app ? app.getAttribute('data-locked') : null,
    hasLesplanToggle: Boolean(document.querySelector('[data-action="toggle-lesplan"]')),
    hasLesplanPanel: Boolean(document.querySelector('[data-panel="lesplan"]')),
    hasLessonDef: Boolean(lesson),
    isExam: lesson ? lesson.isExam : null,
    lessonWeek: lesson ? lesson.week : null,
    lesopbouwSum,
    missionTabs,
    checklistCount,
    mountedEngine: engineEl ? engineEl.getAttribute('data-simulator-engine') : null,
    certHidden,
  };
}
"""

_STORAGE_79_80_JS = """
({ level, onderdeel }) => {
  const s = window.O365 && window.O365.SafeStorage;
  if (!s) return { error: 'SafeStorage missing' };
  const makeId = (w) => level === 1 ? `n1-basis-w${w}` : `n${level}-${onderdeel}-w${w}`;

  s.resetAll();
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

  s.saveLessonResult(makeId(5), {
    score: 80,
    passed: true,
    errors: 2,
    completedMissions: 3,
    totalMissions: 3,
    timestamp: Date.now(),
  });
  const stats80 = s.getModuleStats(level, onderdeel);
  s.resetAll();
  return { stats79, stats80 };
}
"""

_SELECT_EMBED_TARGET_JS = """
({ level, onderdeel, week }) => {
  const selects = Array.from(document.querySelectorAll('select'));
  const fire = (el) => {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  // Level control (select or button/tab)
  let levelSet = false;
  for (const sel of selects) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const looksLikeLevels = ['1', '2', '3', '4'].every((l) =>
      opts.some((o) => o.value === l || o.value === `niveau-${l}` || o.text.includes(`niveau ${l}`))
    );
    if (looksLikeLevels) {
      const target = opts.find(
        (o) => o.value === String(level) || o.value === `niveau-${level}` || o.text.includes(`niveau ${level}`)
      );
      if (target) {
        sel.value = target.value;
        fire(sel);
        levelSet = true;
        break;
      }
    }
  }
  if (!levelSet) {
    const btn = document.querySelector(`[data-level="${level}"][role="tab"], button[data-level="${level}"]`);
    if (btn) {
      btn.click();
      levelSet = true;
    }
  }

  // Onderdeel control
  let onderdeelSet = false;
  for (const sel of selects) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const target = opts.find(
      (o) => o.value.toLowerCase() === onderdeel.toLowerCase() || o.text.includes(onderdeel.toLowerCase())
    );
    if (target) {
      sel.value = target.value;
      fire(sel);
      onderdeelSet = true;
      break;
    }
  }
  if (!onderdeelSet) {
    const btn = document.querySelector(`button[data-onderdeel="${onderdeel}"]`);
    if (btn) {
      btn.click();
      onderdeelSet = true;
    }
  }

  // Week control
  let weekSet = false;
  for (const sel of selects) {
    const opts = Array.from(sel.options).map((o) => ({
      value: String(o.value || '').trim(),
      text: String(o.textContent || '').trim().toLowerCase(),
    }));
    const looksLikeWeeks = ['1', '2', '3', '4', '5'].every((w) =>
      opts.some((o) => o.value === w || o.value === `w${w}` || o.text.includes(`week ${w}`))
    );
    if (looksLikeWeeks) {
      const target = opts.find(
        (o) => o.value === String(week) || o.value === `w${week}` || o.text.includes(`week ${week}`)
      );
      if (target) {
        sel.value = target.value;
        fire(sel);
        weekSet = true;
        break;
      }
    }
  }

  const outEl = document.querySelector('[data-output="embed-code"]');
  const code = outEl
    ? ((typeof outEl.value === 'string' && outEl.value !== '') ? outEl.value : (outEl.textContent || ''))
    : '';
  return { levelSet, onderdeelSet, weekSet, code };
}
"""

_DOCENT_INSPECT_AND_FILTER_JS = r"""
({ action, level, onderdeel }) => {
  const isVisible = (el) => {
    if (!el || el.hidden) return false;
    if (typeof el.checkVisibility === 'function') {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
        return false;
      }
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0.5 && rect.height > 0.5;
  };

  const fire = (el) => {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  if (action === 'filter') {
    const selects = Array.from(document.querySelectorAll('select'));
    if (level !== null && level !== undefined) {
      const lvlStr = String(level);
      let applied = false;
      for (const sel of selects) {
        const opts = Array.from(sel.options).map((o) => ({
          value: String(o.value || '').trim(),
          text: String(o.textContent || '').trim().toLowerCase(),
        }));
        const looksLikeLevels = ['1', '2', '3', '4'].every((l) =>
          opts.some((o) => o.value === l || o.value === `niveau-${l}` || o.text.includes(`niveau ${l}`))
        );
        if (looksLikeLevels) {
          const match = opts.find(
            (o) => o.value === lvlStr || o.value === `niveau-${lvlStr}` || o.text.includes(`niveau ${lvlStr}`)
          );
          if (match) {
            sel.value = match.value;
            fire(sel);
            applied = true;
            break;
          }
        }
      }
      if (!applied) {
        const btn = document.querySelector(`[data-level="${lvlStr}"][role="tab"], button[data-level="${lvlStr}"]`);
        if (btn) btn.click();
      }
    }

    if (onderdeel !== null && onderdeel !== undefined) {
      let applied = false;
      for (const sel of selects) {
        const opts = Array.from(sel.options).map((o) => ({
          value: String(o.value || '').trim(),
          text: String(o.textContent || '').trim().toLowerCase(),
        }));
        const match = opts.find(
          (o) => o.value.toLowerCase() === onderdeel.toLowerCase() || o.text.includes(onderdeel.toLowerCase())
        );
        if (match) {
          sel.value = match.value;
          fire(sel);
          applied = true;
          break;
        }
      }
      if (!applied) {
        const btn = document.querySelector(`button[data-onderdeel="${onderdeel}"], [data-onderdeel="${onderdeel}"][role="tab"]`);
        if (btn) btn.click();
      }
    }
  }

  // Extract visible lesson IDs from DOM attributes/links and visible text
  const lessonIdPattern = /n(?:1-basis|[234]-(?:word|excel|powerpoint|outlook|onedrive-sharepoint|teams|onenote-forms-planner|veilig-ai))-w[1-5]/gi;
  const pathPattern = /lessen\/niveau-([1-4])\/(?:([a-z-]+)\/)?week-([1-5])\.html/i;

  const visibleIds = new Set();
  const allDomIds = new Set();

  const recordFromEl = (el) => {
    const found = [];
    for (const attr of ['data-lesson-id', 'data-lesson-link', 'href']) {
      const val = el.getAttribute(attr);
      if (!val) continue;
      const direct = val.match(lessonIdPattern);
      if (direct) {
        for (const m of direct) found.push(m.toLowerCase());
      }
      const pMatch = val.match(pathPattern);
      if (pMatch) {
        const lvl = pMatch[1];
        const slug = pMatch[2] || 'basis';
        const wk = pMatch[3];
        found.push(`n${lvl}-${slug}-w${wk}`.toLowerCase());
      }
    }
    if (found.length > 0) {
      const vis = isVisible(el);
      for (const id of found) {
        allDomIds.add(id);
        if (vis) visibleIds.add(id);
      }
    }
  };

  for (const el of document.querySelectorAll('[data-lesson-id], [data-lesson-link], a[href*="week-"], a[href*="les.html?id="]')) {
    recordFromEl(el);
  }

  const visibleRows = Array.from(document.querySelectorAll('tbody tr, [data-lesson-row]')).filter(isVisible);
  return {
    allDomLessonIds: Array.from(allDomIds),
    visibleLessonIds: Array.from(visibleIds),
    visibleRowCount: visibleRows.length,
    bodyText: document.body ? document.body.innerText : '',
  };
}
"""


def _parse_first_int(text: str) -> int | None:
    """Extract the first integer from a metric text string (e.g. 'Score: 85%')."""
    match = re.search(r"-?\d+", text or "")
    return int(match.group(0)) if match else None


def _parse_embed_iframe_target(snippet: str) -> tuple[str, str]:
    """Parse an embed.html <iframe> snippet into (relative_path, query_string)."""
    parsed = parse_html(snippet)
    if len(parsed.iframes) != 1:
        msg = f"Expected exactly 1 <iframe> in embed snippet, found {len(parsed.iframes)}: {snippet!r}"
        raise AssertionError(msg)
    src = parsed.iframes[0].attrs.get("src", "").strip()
    if not src:
        msg = f"Embed <iframe> missing src attribute: {snippet!r}"
        raise AssertionError(msg)
    split = urllib.parse.urlsplit(src)
    path_part = split.path.lstrip("/")
    idx = path_part.find("lessen/")
    if idx >= 0:
        rel_path = path_part[idx:]
    else:
        les_idx = path_part.find("les.html")
        if les_idx < 0:
            msg = f"Embed iframe src does not target lessen/... or les.html: {src!r}"
            raise AssertionError(msg)
        rel_path = path_part[les_idx:]
    query = split.query
    if "embed=true" not in query and "embed=1" not in query:
        msg = f"Embed iframe src must contain embed=true or embed=1 in query: {src!r}"
        raise AssertionError(msg)
    return rel_path, query


class _Tier4Mixin(E2ETestCase):
    """Shared opaque-box workflow helpers for Tier 4 test classes."""

    def _wait_lesson_ready(
        self,
        target: Page | Frame,
        lesson_id: str,
        expected_engine: str | None = None,
    ) -> None:
        """Wait for #app and simulator mount (guards dynamic les.html script loading)."""
        target.locator(f'#app[data-lesson-id="{lesson_id}"]').wait_for(
            state="visible",
            timeout=10000,
        )
        sel = (
            f'[data-simulator-engine="{expected_engine}"]'
            if expected_engine and lesson_id != "n1-basis-w5"
            else "[data-simulator-engine]"
        )
        target.locator(sel).wait_for(state="visible", timeout=10000)

    def _assert_portal_chrome_hidden(
        self,
        target: Page | Frame,
        *,
        check_other_weeks: bool,
        label: str,
    ) -> None:
        """Verify portal chrome outside #app is hidden and zero escape links are visible."""
        res = target.evaluate(_CHECK_CHROME_HIDDEN_JS, check_other_weeks)
        self.assertEqual(
            res["visiblePortalChrome"],
            [],
            f"{label}: portal chrome outside #app must be hidden, found {res['visiblePortalChrome']}",
        )
        self.assertEqual(
            res["visibleEscapeLinks"],
            [],
            f"{label}: visible escape links found: {res['visibleEscapeLinks']}",
        )

    def _assert_lesplan_90_minutes(self, target: Page | Frame, lesson_id: str) -> None:
        """Open lesplan drawer, verify exact 90-minute sum and rendered phase details."""
        lesplan_btn = target.locator('[data-action="toggle-lesplan"]')
        lesplan_panel = target.locator('[data-panel="lesplan"]')
        lesplan_btn.click()
        lesplan_panel.wait_for(state="visible", timeout=5000)

        meta = target.evaluate(
            "(lid) => { const l = window.O365 && window.O365.LESSONS && window.O365.LESSONS[lid]; "
            "return l ? { duration: l.durationMinutes, lesopbouw: l.lesopbouw || [] } : null; }",
            lesson_id,
        )
        self.assertIsNotNone(meta, f"LESSONS[{lesson_id!r}] missing")
        self.assertEqual(meta["duration"], LESSON_DURATION_MINUTES)
        phases = meta["lesopbouw"]
        self.assertEqual(sum(int(p["minuten"]) for p in phases), LESSON_DURATION_MINUTES)

        panel_text = lesplan_panel.inner_text()
        for phase in phases:
            self.assertIn(phase["fase"], panel_text)
            self.assertIn(str(phase["minuten"]), panel_text)

        # Close drawer cleanly so subsequent interactions are unobscured
        with contextlib.suppress(Exception):
            lesplan_btn.click(timeout=1500)
        if lesplan_panel.is_visible():
            with contextlib.suppress(Exception):
                target.locator("body").press("Escape")

    def _exercise_generic_workspace_interaction(self, target: Page | Frame, label: str) -> None:
        """Perform a genuine opaque-box interaction inside [data-simulator-engine]."""
        res = target.evaluate(_GENERIC_WORKSPACE_INTERACT_JS)
        self.assertTrue(
            res.get("ok"),
            f"{label}: generic workspace interaction failed: {res}",
        )

    def _complete_all_missions_via_shell_api(
        self,
        target: Page | Frame,
        *,
        inject_errors_per_mission: int = 0,
        ensure_below_pass: bool = False,
    ) -> dict[str, int]:
        """Drive the real GameShell through all missions via contracted mount api."""
        tabs = target.locator("[data-mission-tab]")
        tab_count = tabs.count()
        self.assertGreaterEqual(tab_count, 3, "Lesson must expose >= 3 mission tabs")
        mission_ids: list[str] = []
        for idx in range(tab_count):
            mid = tabs.nth(idx).get_attribute("data-mission-tab")
            self.assertTrue(mid, f"Mission tab {idx} missing data-mission-tab attribute")
            mission_ids.append(str(mid))

        for m_idx, mission_id in enumerate(mission_ids):
            latest_id = target.evaluate(
                "() => { const a = window.__o365E2EApis || []; "
                "return a.length ? a[a.length - 1].missionId : ''; }"
            )
            if latest_id != mission_id:
                target.locator(f'[data-mission-tab="{mission_id}"]').click()
                target.wait_for_function(
                    "(mid) => { const a = window.__o365E2EApis || []; "
                    "return a.length > 0 && a[a.length - 1].missionId === mid; }",
                    arg=mission_id,
                    timeout=5000,
                )

            self.assert_no_passive_quiz_only(target)

            if inject_errors_per_mission > 0:
                before_err = _parse_first_int(target.locator('[data-metric="errors"]').inner_text()) or 0
                target.evaluate(
                    "({ count }) => { "
                    "const arr = window.__o365E2EApis || []; "
                    "const entry = arr[arr.length - 1]; "
                    "for (let i = 0; i < count; i++) { "
                    "  entry.api.recordError('Ongeldige werkplekactie in praktijkproef #' + (i + 1)); "
                    "} }",
                    {"count": inject_errors_per_mission},
                )
                after_err = _parse_first_int(target.locator('[data-metric="errors"]').inner_text()) or 0
                self.assertGreater(
                    after_err,
                    before_err,
                    f"recordError must increment [data-metric='errors'] (before={before_err}, after={after_err})",
                )
                feedback_text = (target.locator('[data-role="feedback"]').inner_text() or "").strip()
                self.assertTrue(feedback_text, "recordError must populate [data-role='feedback']")

            # On the final mission of an intentional fail run, record additional errors
            # in a bounded loop (up to 25 extra) if [data-metric='score'] still parses >= 80.
            if ensure_below_pass and m_idx == len(mission_ids) - 1:
                for extra_idx in range(25):
                    cur_score = _parse_first_int(target.locator('[data-metric="score"]').inner_text())
                    if cur_score is not None and cur_score < PASS_THRESHOLD_PERCENT:
                        break
                    target.evaluate(
                        "(n) => { const arr = window.__o365E2EApis || []; "
                        "arr[arr.length - 1].api.recordError('Extra foutcontrole #' + n); }",
                        extra_idx + 1,
                    )

            checklist_ids: list[str] = target.evaluate(
                "() => { const arr = window.__o365E2EApis || []; "
                "const entry = arr[arr.length - 1]; "
                "const status = {}; "
                "for (const id of entry.checklistIds) status[id] = true; "
                "entry.api.updateChecklist(status); "
                "return entry.checklistIds; }"
            )
            self.assertTrue(checklist_ids, f"Mission {mission_id} must have >= 1 checklist item")
            for chk_id in checklist_ids:
                chk_el = target.locator(f'[data-check-id="{chk_id}"]')
                if chk_el.count() > 0:
                    self.assertEqual(
                        chk_el.first.get_attribute("data-done"),
                        "true",
                        f"Checklist item {chk_id!r} should flip to data-done='true'",
                    )

            target.evaluate(
                "() => { const arr = window.__o365E2EApis || []; "
                "arr[arr.length - 1].api.completeMission({ summary: 'Alle controlepunten behaald.' }); }"
            )

        final_score = _parse_first_int(target.locator('[data-metric="score"]').inner_text())
        final_errors = _parse_first_int(target.locator('[data-metric="errors"]').inner_text())
        self.assertIsNotNone(final_score, "Could not parse integer score from [data-metric='score']")
        self.assertIsNotNone(final_errors, "Could not parse integer errors from [data-metric='errors']")
        return {
            "score": int(final_score),
            "errors": int(final_errors),
            "missionCount": len(mission_ids),
        }

    def _assert_certificate_state(
        self,
        target: Page | Frame,
        *,
        expect_unlocked: bool,
        student_name: str = "",
        check_print: bool = True,
    ) -> None:
        """Verify [data-panel='certificate'] locked/unlocked state, SVG logo & print."""
        cert = target.locator('[data-panel="certificate"]')
        if not expect_unlocked:
            self.assertTrue(
                cert.count() == 0 or cert.is_hidden(),
                "Certificate panel MUST remain locked/hidden when score < 80% or incomplete",
            )
            return

        cert.wait_for(state="visible", timeout=5000)
        name_input = cert.locator('[data-input="cert-student-name"]')
        self.assertTrue(name_input.is_visible(), "Certificate student name input must be visible")
        if student_name:
            name_input.fill(student_name)
            self.assertEqual(name_input.input_value(), student_name)

        svg_box = cert.locator("svg").first.bounding_box()
        self.assertIsNotNone(svg_box, "Certificate must contain a visible inline SVG ROCvA logo")
        assert svg_box is not None
        self.assertGreater(svg_box["width"], 0)
        self.assertGreater(svg_box["height"], 0)

        cert_text = cert.inner_text()
        self.assertTrue(
            "%" in cert_text or re.search(r"\b(?:8\d|9\d|100)\b", cert_text),
            f"Certificate must display passing score readout, got: {cert_text!r}",
        )
        self.assertTrue(
            re.search(r"\b20\d{2}\b|\d{1,2}[-/.]\d{1,2}", cert_text),
            f"Certificate must display date/year readout, got: {cert_text!r}",
        )

        print_btn = cert.locator('[data-action="print-certificate"]')
        self.assertTrue(print_btn.is_visible() and print_btn.is_enabled())
        if check_print:
            before_calls = int(target.evaluate("() => window.__o365PrintCalls || 0"))
            print_btn.click()
            after_calls = int(target.evaluate("() => window.__o365PrintCalls || 0"))
            self.assertGreater(
                after_calls,
                before_calls,
                "Clicking [data-action='print-certificate'] must invoke window.print()",
            )


class TestTier4MBOStudentJourneys(_Tier4Mixin):
    """End-to-end MBO Niveau 1-4 student journeys and all 25 Week-5 exams."""

    def test_t4_01_n1_entree_full_5_week_basiscursus_and_exam_certificate(self) -> None:
        """T4-01: Complete Niveau 1 Entree 5-week Basiscursus -> Week-5 exam PDF certificate."""
        server = self.get_server()

        # Phase 1: Portal entry + Weeks 1-4 Basiscursus walkthrough
        with self.open_page("index.html", viewport="desktop") as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            n1_tab = page.locator('[data-level="1"][role="tab"]')
            n1_tab.click()
            self.assertEqual(n1_tab.get_attribute("aria-selected"), "true")

            name_input = page.locator("#student-name-input")
            name_input.fill("Amina El-Idrissi")
            name_input.dispatch_event("change")
            self.assertEqual(
                page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
                "Amina El-Idrissi",
            )

            for week in range(1, 6):
                lid = f"n1-basis-w{week}"
                self.assertGreaterEqual(
                    page.locator(f'[data-lesson-link="{lid}"]').count(),
                    1,
                    f"Portal missing Niveau 1 link for {lid}",
                )

            for week in range(1, 5):
                lid = f"n1-basis-w{week}"
                expected_engine = N1_LESSON_ENGINES[lid][0]
                url = server.url_for("les.html", f"id={lid}")
                probe.clear_errors()
                probe.url = url
                resp = page.goto(url, wait_until="load", timeout=10000)
                probe.response_status = int(resp.status) if resp is not None else None
                self.assertEqual(probe.response_status, 200)
                self._wait_lesson_ready(page, lid, expected_engine)
                self.assert_no_runtime_errors(probe)

                app = page.locator("#app")
                self.assertEqual(app.get_attribute("data-lesson-id"), lid)
                self.assertEqual(app.get_attribute("data-level"), "1")
                self.assertEqual(app.get_attribute("data-onderdeel"), "basis")
                self.assertEqual(app.get_attribute("data-week"), str(week))
                self.assertFalse(page.evaluate("(id) => window.O365.LESSONS[id].isExam", lid))

                if week == 1:
                    self._assert_lesplan_90_minutes(page, lid)
                else:
                    self.assertGreaterEqual(page.locator('[data-panel="lesplan"]').count(), 1)

                tabs = page.locator("[data-mission-tab]")
                self.assertGreaterEqual(tabs.count(), 3)
                for tab_idx in range(tabs.count()):
                    tabs.nth(tab_idx).click()
                    self.assert_no_passive_quiz_only(page)
                self._exercise_generic_workspace_interaction(page, lid)

                page.evaluate(
                    "(id) => window.O365.SafeStorage.saveLessonResult(id, {"
                    " score: 90, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now() })",
                    lid,
                )
                self.assert_no_runtime_errors(probe)

        # Phase 2: Week-5 Praktijkproef (dual-engine excel + powerpoint) -> >=80% certificate
        with self.open_page(
            "lessen/niveau-1/week-5.html",
            viewport="desktop",
            init_script=_SPY_AND_PRINT_INIT_SCRIPT,
        ) as exam_probe:
            page = exam_probe.page
            self._wait_lesson_ready(page, "n1-basis-w5")
            self.assert_no_runtime_errors(exam_probe)

            # Seed student name + Weeks 1-4 results in this fresh context
            page.evaluate(
                "() => { "
                "const s = window.O365.SafeStorage; "
                "s.setStudentName('Amina El-Idrissi'); "
                "for (let w = 1; w <= 4; w++) { "
                "  s.saveLessonResult('n1-basis-w' + w, { "
                "    score: 90, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now() "
                "  }); "
                "} }"
            )

            self.assertTrue(page.evaluate("() => window.O365.LESSONS['n1-basis-w5'].isExam === true"))

            # Verify BOTH excel and powerpoint mount across n1-basis-w5 mission tabs
            mounted_engines: set[str] = set()
            tabs = page.locator("[data-mission-tab]")
            for idx in range(tabs.count()):
                tabs.nth(idx).click()
                page.locator("[data-simulator-engine]").wait_for(state="visible", timeout=10000)
                eng = page.locator("[data-simulator-engine]").get_attribute("data-simulator-engine")
                if eng:
                    mounted_engines.add(eng)
                self.assert_no_passive_quiz_only(page)
            self.assertTrue(
                {"excel", "powerpoint"}.issubset(mounted_engines),
                f"n1-basis-w5 must mount both excel and powerpoint, observed {mounted_engines}",
            )

            # Certificate MUST stay locked before completion
            self._assert_certificate_state(page, expect_unlocked=False)

            outcome = self._complete_all_missions_via_shell_api(page, inject_errors_per_mission=0)
            self.assertGreaterEqual(outcome["score"], PASS_THRESHOLD_PERCENT)

            stats = page.evaluate(
                "() => ({ "
                "w5: window.O365.SafeStorage.getLessonResult('n1-basis-w5'), "
                "mod: window.O365.SafeStorage.getModuleStats(1, 'basis'), "
                "lvl: window.O365.SafeStorage.getLevelStats(1) })"
            )
            self.assertIsNotNone(stats["w5"], "Completing n1-basis-w5 must persist result via SafeStorage")
            self.assertEqual(stats["mod"]["completed"], 5)
            self.assertEqual(stats["mod"]["passed"], 5)
            self.assertEqual(stats["mod"]["total"], 5)
            self.assertGreaterEqual(stats["mod"]["avgScore"], PASS_THRESHOLD_PERCENT)
            self.assertTrue(stats["mod"]["certificateReady"])
            self.assertEqual(stats["lvl"]["completed"], 5)
            self.assertEqual(stats["lvl"]["passed"], 5)
            self.assertEqual(stats["lvl"]["total"], 5)

            self._assert_certificate_state(page, expect_unlocked=True, student_name="Amina El-Idrissi")
            self.assert_no_runtime_errors(exam_probe)

    def test_t4_02_n2_core_office_module_workflows_and_reset_persistence(self) -> None:
        """T4-02: MBO Niveau 2 portal, core Office simulators, NL/EN Excel basis, Reset & persistence."""
        server = self.get_server()

        with self.open_page("index.html", viewport="desktop") as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            n2_tab = page.locator('[data-level="2"][role="tab"]')
            n2_tab.click()
            self.assertEqual(n2_tab.get_attribute("aria-selected"), "true")

            for slug in CANONICAL_ONDERDELEN:
                self.assertGreaterEqual(
                    page.locator(f'[data-level="2"][data-onderdeel="{slug}"]').count(),
                    1,
                    f"Portal missing N2 module card for {slug}",
                )
                for week in range(1, 6):
                    lid = f"n2-{slug}-w{week}"
                    self.assertGreaterEqual(
                        page.locator(f'[data-lesson-link="{lid}"]').count(),
                        1,
                        f"Portal missing N2 lesson link {lid}",
                    )

            samples = (
                ("n2-word-w1", "word"),
                ("n2-excel-w2", "excel"),
                ("n2-powerpoint-w1", "powerpoint"),
                ("n2-outlook-w1", "outlook"),
            )
            for lid, expected_engine in samples:
                url = server.url_for("les.html", f"id={lid}")
                probe.clear_errors()
                probe.url = url
                resp = page.goto(url, wait_until="load", timeout=10000)
                probe.response_status = int(resp.status) if resp is not None else None
                self.assertEqual(probe.response_status, 200)
                self._wait_lesson_ready(page, lid, expected_engine)
                self.assert_no_runtime_errors(probe)

                self.assertGreaterEqual(page.locator("[data-mission-tab]").count(), 3)
                self.assert_no_passive_quiz_only(page, engine_selector=f'[data-simulator-engine="{expected_engine}"]')
                self._exercise_generic_workspace_interaction(page, lid)

                if lid == "n2-word-w1":
                    page.locator('[data-action="reset-mission"]').click()
                    err_val = _parse_first_int(page.locator('[data-metric="errors"]').inner_text())
                    self.assertEqual(err_val, 0)
                    checks = page.locator("[data-check-id]")
                    for c_idx in range(checks.count()):
                        self.assertEqual(checks.nth(c_idx).get_attribute("data-done"), "false")

                    spiek_title = page.evaluate(
                        "() => { const l = window.O365.LESSONS['n2-word-w1']; "
                        "return (l && l.spiekbriefje && l.spiekbriefje[0] && l.spiekbriefje[0].titel) || ''; }"
                    )
                    self.assertTrue(spiek_title)
                    page.locator('[data-action="toggle-spiekbriefje"]').click()
                    self.assertIn(spiek_title, page.evaluate("() => document.body.innerText"))
                    with contextlib.suppress(Exception):
                        page.locator("body").press("Escape")

                if lid == "n2-excel-w2":
                    fx = page.evaluate(
                        "() => { "
                        "const ef = window.O365.ExcelFormula; "
                        "const g = { A1: 10, A2: 20, A3: 30, A4: 40 }; "
                        "const get = (c) => g[String(c).replace(/\\$/g, '').toUpperCase()] ?? 0; "
                        "return { "
                        "  nlSum: ef.evaluate('=SOM(A1:A4)', get, new Set()), "
                        "  enSum: ef.evaluate('=SUM(A1:A4)', get, new Set()), "
                        "  nlAvg: ef.evaluate('=GEMIDDELDE(A1:A4)', get, new Set()), "
                        "  enAvg: ef.evaluate('=AVERAGE(A1:A4)', get, new Set()), "
                        "  minVal: ef.evaluate('=MIN(A1:A4)', get, new Set()), "
                        "  maxVal: ef.evaluate('=MAX(A1:A4)', get, new Set()), "
                        "}; }"
                    )
                    self.assertEqual(fx["nlSum"]["value"], 100)
                    self.assertIn("SUM", fx["nlSum"].get("usedFunctions", []))
                    self.assertEqual(fx["enSum"]["value"], 100)
                    self.assertEqual(fx["nlAvg"]["value"], 25)
                    self.assertEqual(fx["enAvg"]["value"], 25)
                    self.assertEqual(fx["minVal"]["value"], 10)
                    self.assertEqual(fx["maxVal"]["value"], 40)

                self.assert_no_runtime_errors(probe)

            # Persist N2 excel module results & verify reload survival
            page.evaluate(
                "() => { "
                "const s = window.O365.SafeStorage; "
                "s.resetAll(); "
                "for (let w = 1; w <= 5; w++) { "
                "  s.saveLessonResult('n2-excel-w' + w, { "
                "    score: 88, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now() "
                "  }); "
                "} }"
            )
            page.reload(wait_until="load")
            self._wait_lesson_ready(page, "n2-outlook-w1", "outlook")
            persisted = page.evaluate(
                "() => ({ "
                "w2: window.O365.SafeStorage.getLessonResult('n2-excel-w2'), "
                "mod: window.O365.SafeStorage.getModuleStats(2, 'excel'), "
                "lvl: window.O365.SafeStorage.getLevelStats(2) })"
            )
            self.assertIsNotNone(persisted["w2"])
            self.assertEqual(persisted["w2"]["score"], 88)
            self.assertEqual(persisted["mod"]["completed"], 5)
            self.assertEqual(persisted["mod"]["passed"], 5)
            self.assertEqual(persisted["mod"]["total"], 5)
            self.assertTrue(persisted["mod"]["certificateReady"])
            self.assertEqual(persisted["lvl"]["total"], 40)
            self.assertGreaterEqual(persisted["lvl"]["passed"], 5)
            page.evaluate("() => window.O365.SafeStorage.resetAll()")
            self.assert_no_runtime_errors(probe)

    def test_t4_03_n3_mos_associate_and_collab_vertical_progression(self) -> None:
        """T4-03: MBO Niveau 3 MOS Associate (MO-110/210/310/400), Collab & vertical differentiation."""
        server = self.get_server()

        with self.open_page("index.html", viewport="desktop") as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            n3_tab = page.locator('[data-level="3"][role="tab"]')
            n3_tab.click()
            self.assertEqual(n3_tab.get_attribute("aria-selected"), "true")
            for slug in CANONICAL_ONDERDELEN:
                self.assertGreaterEqual(
                    page.locator(f'[data-level="3"][data-onderdeel="{slug}"]').count(),
                    1,
                )
                for week in range(1, 6):
                    self.assertGreaterEqual(
                        page.locator(f'[data-lesson-link="n3-{slug}-w{week}"]').count(),
                        1,
                    )

            n3_samples = (
                ("n3-word-w3", "word", "MO-110"),
                ("n3-excel-w3", "excel", "MO-210"),
                ("n3-powerpoint-w2", "powerpoint", "MO-310"),
                ("n3-outlook-w2", "outlook", "MO-400"),
                ("n3-onedrive-sharepoint-w2", "onedrive", None),
                ("n3-teams-w3", "teams", None),
            )
            n3_meta_collected: dict[str, dict[str, Any]] = {}

            for lid, expected_engine, expected_mos in n3_samples:
                url = server.url_for("les.html", f"id={lid}")
                probe.clear_errors()
                probe.url = url
                resp = page.goto(url, wait_until="load", timeout=10000)
                probe.response_status = int(resp.status) if resp is not None else None
                self.assertEqual(probe.response_status, 200)
                self._wait_lesson_ready(page, lid, expected_engine)
                self.assert_no_runtime_errors(probe)

                self.assertGreaterEqual(page.locator("[data-mission-tab]").count(), 3)
                self.assert_no_passive_quiz_only(page, engine_selector=f'[data-simulator-engine="{expected_engine}"]')
                self._exercise_generic_workspace_interaction(page, lid)

                _, slug, _ = parse_lesson_id(lid)
                mod_info = page.evaluate(
                    "({ lid, slug }) => { "
                    "const all = window.O365.LESSONS || {}; "
                    "const cur = all[lid]; "
                    "const modLessons = [1,2,3,4,5].map((w) => all[`n3-${slug}-w${w}`]).filter(Boolean); "
                    "const mos = modLessons.flatMap((l) => l.mosRefs || []); "
                    "const titles = modLessons.map((l) => l.title || ''); "
                    "const missionIds = modLessons.flatMap((l) => (l.missions || []).map((m) => m.id)); "
                    "const missionTitles = modLessons.flatMap((l) => (l.missions || []).map((m) => m.title)); "
                    "const sum = cur && Array.isArray(cur.lesopbouw) ? cur.lesopbouw.reduce((a, p) => a + Number(p.minuten || 0), 0) : -1; "
                    "return { sum, mos, titles, missionIds, missionTitles }; }",
                    {"lid": lid, "slug": slug},
                )
                self.assertEqual(mod_info["sum"], LESSON_DURATION_MINUTES)
                if expected_mos is not None:
                    self.assertTrue(
                        any(expected_mos in str(ref).upper() for ref in mod_info["mos"]),
                        f"n3-{slug} module mosRefs must include {expected_mos}, got {mod_info['mos']}",
                    )
                if slug in ("word", "excel"):
                    n3_meta_collected[slug] = mod_info

                if lid == "n3-excel-w3":
                    mo210 = page.evaluate(
                        "() => { "
                        "const ef = window.O365.ExcelFormula; "
                        "const g = { A1: 5, A2: 15, A3: 25, A4: 8, B1: 'Alpha', B2: 'Beta', B3: 'Gamma', C2: 5.5, C3: 5.4, D1: 'P01', D2: 'P02', D3: 'P03', E1: 100, E2: 200, E3: 300 }; "
                        "const get = (c) => g[String(c).replace(/\\$/g, '').toUpperCase()] ?? 0; "
                        "return { "
                        "  nlPass: ef.evaluate('=ALS(C2>=5,5;\"Voldoende\";\"Onvoldoende\")', get, new Set()), "
                        "  nlFail: ef.evaluate('=ALS(C3>=5,5;\"Voldoende\";\"Onvoldoende\")', get, new Set()), "
                        "  enPass: ef.evaluate('=IF(C2>=5.5,\"Voldoende\",\"Onvoldoende\")', get, new Set()), "
                        "  nlSumIf: ef.evaluate('=SOM.ALS(A1:A4;\">10\")', get, new Set()), "
                        "  enSumIf: ef.evaluate('=SUMIF(A1:A4,\">10\")', get, new Set()), "
                        "  nlCountIf: ef.evaluate('=AANTAL.ALS(A1:A4;\">10\")', get, new Set()), "
                        "  enCountIf: ef.evaluate('=COUNTIF(A1:A4,\">10\")', get, new Set()), "
                        "  nlVlookup: ef.evaluate('=VERT.ZOEKEN(\"P02\";D1:E3;2;0)', get, new Set()), "
                        "  enVlookup: ef.evaluate('=VLOOKUP(\"P02\",D1:E3,2,FALSE)', get, new Set()), "
                        "  shifted: ef.shiftReferences('=$A$1+B2+$C3+D$4', 2, 1), "
                        "  canon: { "
                        "    SOM: ef.canonicalizeFunctionName('SOM'), "
                        "    ALS: ef.canonicalizeFunctionName('ALS'), "
                        "    AANTAL_ALS: ef.canonicalizeFunctionName('AANTAL.ALS'), "
                        "    SOM_ALS: ef.canonicalizeFunctionName('SOM.ALS'), "
                        "    VERT_ZOEKEN: ef.canonicalizeFunctionName('VERT.ZOEKEN'), "
                        "  } "
                        "}; }"
                    )
                    self.assertEqual(mo210["nlPass"]["value"], "Voldoende")
                    self.assertEqual(mo210["nlFail"]["value"], "Onvoldoende")
                    self.assertEqual(mo210["enPass"]["value"], "Voldoende")
                    self.assertEqual(mo210["nlSumIf"]["value"], 40)
                    self.assertEqual(mo210["enSumIf"]["value"], 40)
                    self.assertEqual(mo210["nlCountIf"]["value"], 2)
                    self.assertEqual(mo210["enCountIf"]["value"], 2)
                    self.assertEqual(mo210["nlVlookup"]["value"], 200)
                    self.assertEqual(mo210["enVlookup"]["value"], 200)
                    shifted = str(mo210["shifted"]).upper()
                    for expected_ref in ("$A$1", "C4", "$C5", "E$4"):
                        self.assertIn(expected_ref, shifted, f"shiftReferences mismatch: {shifted!r}")
                    self.assertEqual(mo210["canon"]["SOM"], EXCEL_NL_TO_CANONICAL["SOM"])
                    self.assertEqual(mo210["canon"]["ALS"], EXCEL_NL_TO_CANONICAL["ALS"])
                    self.assertEqual(mo210["canon"]["AANTAL_ALS"], EXCEL_NL_TO_CANONICAL["AANTAL.ALS"])
                    self.assertEqual(mo210["canon"]["SOM_ALS"], EXCEL_NL_TO_CANONICAL["SOM.ALS"])
                    self.assertEqual(mo210["canon"]["VERT_ZOEKEN"], EXCEL_NL_TO_CANONICAL["VERT.ZOEKEN"])

                self.assert_no_runtime_errors(probe)

            # Vertical differentiation check: N2 vs N3 word & excel must share 0 titles / 0 missions
            for slug in ("word", "excel"):
                url = server.url_for("les.html", f"id=n2-{slug}-w1")
                probe.clear_errors()
                probe.url = url
                page.goto(url, wait_until="load", timeout=10000)
                self._wait_lesson_ready(page, f"n2-{slug}-w1", slug)
                n2_info = page.evaluate(
                    "(s) => { "
                    "const all = window.O365.LESSONS || {}; "
                    "const mods = [1,2,3,4,5].map((w) => all[`n2-${s}-w${w}`]).filter(Boolean); "
                    "return { "
                    "  titles: mods.map((l) => (l.title || '').trim().toLowerCase()), "
                    "  missionIds: mods.flatMap((l) => (l.missions || []).map((m) => m.id)), "
                    "  missionTitles: mods.flatMap((l) => (l.missions || []).map((m) => (m.title || '').trim().toLowerCase())), "
                    "}; }",
                    slug,
                )
                n3_titles = {t.strip().lower() for t in n3_meta_collected[slug]["titles"]}
                n3_mids = set(n3_meta_collected[slug]["missionIds"])
                n3_mtitles = {t.strip().lower() for t in n3_meta_collected[slug]["missionTitles"]}
                self.assertEqual(n3_titles & set(n2_info["titles"]), set())
                self.assertEqual(n3_mids & set(n2_info["missionIds"]), set())
                self.assertEqual(n3_mtitles & set(n2_info["missionTitles"]), set())
                self.assert_no_runtime_errors(probe)

    def test_t4_04_n4_mos_expert_governance_ai_audit_and_exam_gating(self) -> None:
        """T4-04: MBO Niveau 4 Expert (MO-111/211), Governance/Productivity/AI & 79% vs 80% gating."""
        server = self.get_server()

        # Phase 1: N4 portal + Expert simulators + MO-211 formula suite + SafeStorage 79 vs 80 boundary
        with self.open_page("index.html", viewport="desktop") as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            n4_tab = page.locator('[data-level="4"][role="tab"]')
            n4_tab.click()
            self.assertEqual(n4_tab.get_attribute("aria-selected"), "true")
            for slug in CANONICAL_ONDERDELEN:
                self.assertGreaterEqual(
                    page.locator(f'[data-level="4"][data-onderdeel="{slug}"]').count(),
                    1,
                )
                for week in range(1, 6):
                    self.assertGreaterEqual(
                        page.locator(f'[data-lesson-link="n4-{slug}-w{week}"]').count(),
                        1,
                    )

            n4_samples = (
                ("n4-word-w4", "word", "MO-111"),
                ("n4-excel-w5", "excel", "MO-211"),
                ("n4-onedrive-sharepoint-w4", "onedrive", None),
                ("n4-onenote-forms-planner-w4", "productivity", None),
                ("n4-veilig-ai-w5", "security-ai", None),
            )
            for lid, expected_engine, expected_mos in n4_samples:
                url = server.url_for("les.html", f"id={lid}")
                probe.clear_errors()
                probe.url = url
                resp = page.goto(url, wait_until="load", timeout=10000)
                probe.response_status = int(resp.status) if resp is not None else None
                self.assertEqual(probe.response_status, 200)
                self._wait_lesson_ready(page, lid, expected_engine)
                self.assert_no_runtime_errors(probe)

                self.assertGreaterEqual(page.locator("[data-mission-tab]").count(), 3)
                self.assert_no_passive_quiz_only(page, engine_selector=f'[data-simulator-engine="{expected_engine}"]')
                self._exercise_generic_workspace_interaction(page, lid)

                _, slug, _ = parse_lesson_id(lid)
                mod_check = page.evaluate(
                    "({ lid, slug }) => { "
                    "const all = window.O365.LESSONS || {}; "
                    "const cur = all[lid]; "
                    "const mods = [1,2,3,4,5].map((w) => all[`n4-${slug}-w${w}`]).filter(Boolean); "
                    "return { "
                    "  sum: cur && cur.lesopbouw ? cur.lesopbouw.reduce((a, p) => a + Number(p.minuten || 0), 0) : -1, "
                    "  mos: mods.flatMap((l) => l.mosRefs || []), "
                    "}; }",
                    {"lid": lid, "slug": slug},
                )
                self.assertEqual(mod_check["sum"], LESSON_DURATION_MINUTES)
                if expected_mos is not None:
                    self.assertTrue(
                        any(expected_mos in str(r).upper() for r in mod_check["mos"]),
                        f"n4-{slug} mosRefs must reference {expected_mos}, got {mod_check['mos']}",
                    )

                if lid == "n4-excel-w5":
                    mo211 = page.evaluate(
                        "() => { "
                        "const ef = window.O365.ExcelFormula; "
                        "const g = { A1: 'K01', A2: 'K02', A3: 'K03', B1: 120, B2: 250, B3: 380, C1: 6.5, D1: 7.0, C2: 5.0, D2: 7.0 }; "
                        "const get = (c) => g[String(c).replace(/\\$/g, '').toUpperCase()] ?? 0; "
                        "const safeEval = (f, vis) => { "
                        "  try { const r = ef.evaluate(f, get, vis || new Set()); return { value: r.value, error: r.error || null }; } "
                        "  catch (e) { return { error: String(e && (e.code || e.message || e)) }; } "
                        "}; "
                        "return { "
                        "  nlXlookup: safeEval('=X.ZOEKEN(\"K02\";A1:A3;B1:B3;\"Niet gevonden\")'), "
                        "  enXlookup: safeEval('=XLOOKUP(\"K02\",A1:A3,B1:B3,\"Niet gevonden\")'), "
                        "  nlIdxMatch: safeEval('=INDEX(B1:B3;VERGELIJKEN(\"K02\";A1:A3;0))'), "
                        "  enIdxMatch: safeEval('=INDEX(B1:B3,MATCH(\"K02\",A1:A3,0))'), "
                        "  nlNestedOk: safeEval('=ALS(EN(C1>=5,5;D1>=5,5);\"Geslaagd\";\"Herkansing\")'), "
                        "  nlNestedFail: safeEval('=ALS(EN(C2>=5,5;D2>=5,5);\"Geslaagd\";\"Herkansing\")'), "
                        "  enNestedOk: safeEval('=IF(AND(C1>=5.5,D1>=5.5),\"Geslaagd\",\"Herkansing\")'), "
                        "  canon: { "
                        "    FILTER: ef.canonicalizeFunctionName('FILTER'), "
                        "    SORTEREN: ef.canonicalizeFunctionName('SORTEREN'), "
                        "    UNIEK: ef.canonicalizeFunctionName('UNIEK'), "
                        "    X_ZOEKEN: ef.canonicalizeFunctionName('X.ZOEKEN'), "
                        "    VERGELIJKEN: ef.canonicalizeFunctionName('VERGELIJKEN'), "
                        "  }, "
                        "  errDiv0: safeEval('=10/0'), "
                        "  errName: safeEval('=ONBEKENDEFUNCTIE(1)'), "
                        "  errValue: safeEval('=1+\"tekst\"'), "
                        "  errNa: safeEval('=VERT.ZOEKEN(\"BESTAAT_NIET\";A1:B2;2;0)'), "
                        "  errCirc: safeEval('=A1+1', new Set(['A1'])), "
                        "  errIdxOob: safeEval('=INDEX(A1:A2;5)'), "
                        "  errVlookOob: safeEval('=VERT.ZOEKEN(\"K01\";A1:B2;5;0)'), "
                        "}; }"
                    )
                    self.assertEqual(mo211["nlXlookup"]["value"], 250)
                    self.assertEqual(mo211["enXlookup"]["value"], 250)
                    self.assertEqual(mo211["nlIdxMatch"]["value"], 250)
                    self.assertEqual(mo211["enIdxMatch"]["value"], 250)
                    self.assertEqual(mo211["nlNestedOk"]["value"], "Geslaagd")
                    self.assertEqual(mo211["nlNestedFail"]["value"], "Herkansing")
                    self.assertEqual(mo211["enNestedOk"]["value"], "Geslaagd")
                    self.assertEqual(mo211["canon"]["FILTER"], "FILTER")
                    self.assertEqual(mo211["canon"]["SORTEREN"], EXCEL_NL_TO_CANONICAL["SORTEREN"])
                    self.assertEqual(mo211["canon"]["UNIEK"], EXCEL_NL_TO_CANONICAL["UNIEK"])
                    self.assertEqual(mo211["canon"]["X_ZOEKEN"], EXCEL_NL_TO_CANONICAL["X.ZOEKEN"])
                    self.assertEqual(mo211["canon"]["VERGELIJKEN"], EXCEL_NL_TO_CANONICAL["VERGELIJKEN"])

                    self.assertIn("#DEEL/0!", str(mo211["errDiv0"].get("error")))
                    self.assertIn("#NAAM?", str(mo211["errName"].get("error")))
                    self.assertIn("#WAARDE!", str(mo211["errValue"].get("error")))
                    self.assertIn("#N/B", str(mo211["errNa"].get("error")))
                    ref_errors = [
                        str(mo211["errCirc"].get("error") or ""),
                        str(mo211["errIdxOob"].get("error") or ""),
                        str(mo211["errVlookOob"].get("error") or ""),
                    ]
                    self.assertTrue(
                        any(code in err for err in ref_errors for code in EXCEL_ERROR_CODES),
                        f"Circular/out-of-bounds reference must yield structured Excel error, got {ref_errors}",
                    )
                    self.assertTrue(
                        any("#VERW!" in err for err in ref_errors),
                        f"Expected #VERW! for circular or out-of-bounds ref, got {ref_errors}",
                    )

                self.assert_no_runtime_errors(probe)

            # Part A: SafeStorage exact integer 79% vs 80% certificateReady boundary
            boundary = page.evaluate(_STORAGE_79_80_JS, {"level": 4, "onderdeel": "veilig-ai"})
            self.assertNotIn("error", boundary)
            self.assertFalse(
                boundary["stats79"]["certificateReady"],
                "79% Week-5 result (avg 79.8, passed 4/5) MUST keep certificateReady=False",
            )
            self.assertEqual(boundary["stats79"]["passed"], 4)
            self.assertTrue(
                boundary["stats80"]["certificateReady"],
                "80% Week-5 result (avg 80.0, passed 5/5) MUST unlock certificateReady=True",
            )
            self.assertEqual(boundary["stats80"]["passed"], 5)
            self.assert_no_runtime_errors(probe)

        # Part B1: Live GameShell fail run (<80%) on n4-veilig-ai-w5 MUST keep certificate locked
        with self.open_page(
            "lessen/niveau-4/veilig-ai/week-5.html",
            viewport="desktop",
            init_script=_SPY_AND_PRINT_INIT_SCRIPT,
        ) as fail_probe:
            page = fail_probe.page
            self._wait_lesson_ready(page, "n4-veilig-ai-w5", "security-ai")
            fail_outcome = self._complete_all_missions_via_shell_api(
                page,
                inject_errors_per_mission=8,
                ensure_below_pass=True,
            )
            self.assertLess(
                fail_outcome["score"],
                PASS_THRESHOLD_PERCENT,
                f"Expected failing score < 80 after heavy errors, got {fail_outcome}",
            )
            self._assert_certificate_state(page, expect_unlocked=False)
            self.assert_no_runtime_errors(fail_probe)

        # Part B2: Live GameShell pass run (>=80%) on n4-veilig-ai-w5 MUST unlock & print certificate
        with self.open_page(
            "lessen/niveau-4/veilig-ai/week-5.html",
            viewport="desktop",
            init_script=_SPY_AND_PRINT_INIT_SCRIPT,
        ) as pass_probe:
            page = pass_probe.page
            self._wait_lesson_ready(page, "n4-veilig-ai-w5", "security-ai")
            pass_outcome = self._complete_all_missions_via_shell_api(page, inject_errors_per_mission=0)
            self.assertGreaterEqual(pass_outcome["score"], PASS_THRESHOLD_PERCENT)
            self._assert_certificate_state(page, expect_unlocked=True, student_name="Nadia Vermeer")
            self.assert_no_runtime_errors(pass_probe)

    def test_t4_15_all_25_week5_praktijkproeven_exam_readiness_and_certificate_contract(self) -> None:
        """T4-15: Exhaustive sweep across ALL 25 Week-5 Praktijkproeven + 79%/80% gate."""
        self.assertEqual(len(EXAM_LESSON_IDS), 25)
        server = self.get_server()
        failures: list[str] = []

        first_path = LESSON_ID_TO_LOCKED_PATH[EXAM_LESSON_IDS[0]]
        with self.open_page(first_path, viewport="canvas") as probe:
            for idx, lesson_id in enumerate(EXAM_LESSON_IDS):
                rel_path = LESSON_ID_TO_LOCKED_PATH[lesson_id]
                url = server.url_for(rel_path)
                if idx > 0:
                    probe.clear_errors()
                    probe.url = url
                    resp = probe.page.goto(url, wait_until="load", timeout=10000)
                    probe.response_status = int(resp.status) if resp is not None else None

                if probe.response_status != 200:
                    failures.append(f"{lesson_id}: HTTP {probe.response_status}")
                    continue
                if probe.has_errors():
                    failures.append(
                        f"{lesson_id}: runtime errors console={probe.console_errors} "
                        f"page={probe.page_errors} http={probe.http_errors} "
                        f"failed={probe.failed_requests} ext={probe.external_requests}"
                    )

                snap = probe.page.evaluate(_SWEEP_INSPECT_JS, lesson_id)
                if snap["appLessonId"] != lesson_id or snap["appWeek"] != str(EXAM_WEEK):
                    failures.append(f"{lesson_id}: #app attrs mismatch {snap['appLessonId']}/{snap['appWeek']}")
                if snap["appLocked"] != "true":
                    failures.append(f"{lesson_id}: #app[data-locked] != 'true'")
                if snap["isExam"] is not True or snap["lessonWeek"] != EXAM_WEEK:
                    failures.append(f"{lesson_id}: LESSONS[{lesson_id}].isExam must be True (week 5)")
                if len(snap["missionTabs"]) < 3:
                    failures.append(f"{lesson_id}: expected >= 3 mission tabs, got {len(snap['missionTabs'])}")
                if not snap["certHidden"]:
                    failures.append(f"{lesson_id}: certificate panel must start locked/hidden")

                try:
                    self.assert_no_passive_quiz_only(probe.page)
                    self.assert_no_horizontal_overflow(probe.page)
                except AssertionError as exc:
                    failures.append(f"{lesson_id}: {exc}")

            # Check 79% vs 80% certificateReady boundary on 1 representative exam per MBO level
            rep_exams = ("n1-basis-w5", "n2-word-w5", "n3-excel-w5", "n4-outlook-w5")
            for rep_id in rep_exams:
                lvl, slug, _ = parse_lesson_id(rep_id)
                b = probe.page.evaluate(_STORAGE_79_80_JS, {"level": lvl, "onderdeel": slug})
                if b.get("error"):
                    failures.append(f"{rep_id}: {b['error']}")
                else:
                    if b["stats79"]["certificateReady"] is not False:
                        failures.append(f"{rep_id}: 79% wrongly unlocked certificateReady")
                    if b["stats80"]["certificateReady"] is not True:
                        failures.append(f"{rep_id}: 80% failed to unlock certificateReady")

        if failures:
            self.fail(
                f"{len(failures)} failure(s) across 25 Week-5 Praktijkproeven:\n"
                + "\n".join(failures[:25])
            )


class TestTier4TeacherAndCanvasWorkflows(_Tier4Mixin):
    """Teacher Canvas embed workflow, Voortgangspaspoort, and 125-lesson docent.html guide."""

    def test_t4_05_teacher_canvas_lms_embed_to_sandboxed_iframe_certificate(self) -> None:
        """T4-05: Teacher generates embed code -> student completes lesson in sandboxed iframe -> PDF cert."""
        with self.open_page("embed.html", viewport="desktop") as embed_probe:
            page = embed_probe.page
            self.assert_no_runtime_errors(embed_probe)
            self.assert_no_horizontal_overflow(page)

            sel_res = page.evaluate(
                _SELECT_EMBED_TARGET_JS,
                {"level": 2, "onderdeel": "excel", "week": 5},
            )
            snippet = str(sel_res.get("code") or "").strip()
            self.assertTrue(snippet, "embed.html [data-output='embed-code'] must not be empty")
            rel_path, query = _parse_embed_iframe_target(snippet)
            self.assertTrue(
                rel_path == "lessen/niveau-2/excel/week-5.html" or rel_path == "les.html",
                f"Expected embed snippet targeting N2 excel week 5, got {rel_path}?{query}",
            )

            with contextlib.suppress(Exception):
                embed_probe.context.grant_permissions(["clipboard-read", "clipboard-write"])
            page.locator('[data-action="copy-embed"]').click()
            self.assert_no_runtime_errors(embed_probe)

        # Open the exact generated target inside a real sandboxed Canvas <iframe> (SecurityError storage!)
        iframe_probe, frame = self.open_in_iframe(
            rel_path,
            query=query,
            viewport="canvas",
            sandbox_storage=True,
            init_script=_SPY_AND_PRINT_INIT_SCRIPT,
        )
        with iframe_probe:
            self.assert_no_runtime_errors(iframe_probe)
            self._wait_lesson_ready(frame, "n2-excel-w5", "excel")

            iframe_state = frame.evaluate(
                "() => ({ "
                "inIframe: window.self !== window.top, "
                "isEmbed: document.body.classList.contains('is-embed'), "
                "isLocked: document.body.classList.contains('is-locked'), "
                "appEmbed: document.querySelector('#app')?.getAttribute('data-embed'), "
                "appLocked: document.querySelector('#app')?.getAttribute('data-locked'), "
                "isPersistent: window.O365.SafeStorage.isPersistent(), "
                "})"
            )
            self.assertTrue(iframe_state["inIframe"])
            self.assertTrue(iframe_state["isEmbed"])
            self.assertTrue(iframe_state["isLocked"])
            self.assertEqual(iframe_state["appEmbed"], "true")
            self.assertEqual(iframe_state["appLocked"], "true")
            self.assertFalse(iframe_state["isPersistent"])

            self._assert_portal_chrome_hidden(
                frame,
                check_other_weeks=rel_path.startswith("lessen/"),
                label="T4-05 sandboxed iframe",
            )

            # In-memory SafeStorage fallback must work inside sandboxed iframe with zero errors
            in_mem_name = frame.evaluate(
                "() => { window.O365.SafeStorage.setStudentName('Youssef Bakker'); "
                "return window.O365.SafeStorage.getStudentName(); }"
            )
            self.assertEqual(in_mem_name, "Youssef Bakker")

            self.assert_no_horizontal_overflow(frame)
            self.assert_no_passive_quiz_only(frame)
            self._assert_certificate_state(frame, expect_unlocked=False)

            outcome = self._complete_all_missions_via_shell_api(frame, inject_errors_per_mission=0)
            self.assertGreaterEqual(outcome["score"], PASS_THRESHOLD_PERCENT)

            # Read window.__o365PrintCalls on `frame` (NOT iframe_probe.page!)
            self._assert_certificate_state(frame, expect_unlocked=True, student_name="Youssef Bakker")
            self.assert_no_runtime_errors(iframe_probe)

    def test_t4_06_student_portal_voortgangspaspoort_and_cross_level_progress(self) -> None:
        """T4-06: Student tracks multi-level progress across N1-N4 and prints A4 Voortgangspaspoort."""
        with self.open_page(
            "index.html",
            viewport="desktop",
            init_script=PRINT_STUB_INIT_SCRIPT,
        ) as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            name_input = page.locator("#student-name-input")
            name_input.fill("Daan de Vries")
            name_input.dispatch_event("change")
            self.assertEqual(
                page.evaluate("() => window.O365.SafeStorage.getStudentName()"),
                "Daan de Vries",
            )

            # Seed cross-level mastery (5 N1 + 5 N2 + 3 N3 + 1 N4 = 14 lessons)
            prefixed_keys = page.evaluate(
                "(prefix) => { "
                "const s = window.O365.SafeStorage; "
                "const save = (id, score) => s.saveLessonResult(id, { "
                "  score, passed: true, errors: 1, completedMissions: 3, totalMissions: 3, timestamp: Date.now() "
                "}); "
                "for (let w = 1; w <= 5; w++) save('n1-basis-w' + w, 90); "
                "for (let w = 1; w <= 5; w++) save('n2-word-w' + w, 85); "
                "for (let w = 1; w <= 3; w++) save('n3-excel-w' + w, 88); "
                "save('n4-veilig-ai-w1', 95); "
                "const keys = []; "
                "for (let i = 0; i < window.localStorage.length; i++) { "
                "  const k = window.localStorage.key(i); "
                "  if (k && k.startsWith(prefix)) keys.push(k); "
                "} "
                "return keys; }",
                STORAGE_PREFIX,
            )
            self.assertTrue(prefixed_keys, f"Expected localStorage keys starting with {STORAGE_PREFIX!r}")

            page.reload(wait_until="load")
            self.assert_no_runtime_errors(probe)
            self.assertEqual(page.locator("#student-name-input").input_value(), "Daan de Vries")

            summary = page.evaluate(
                "() => ({ "
                "all: Object.keys(window.O365.SafeStorage.getAllResults() || {}), "
                "l1: window.O365.SafeStorage.getLevelStats(1), "
                "l2: window.O365.SafeStorage.getLevelStats(2), "
                "l3: window.O365.SafeStorage.getLevelStats(3), "
                "l4: window.O365.SafeStorage.getLevelStats(4), "
                "})"
            )
            self.assertEqual(len(summary["all"]), 14)
            self.assertEqual(summary["l1"]["total"], 5)
            self.assertEqual(summary["l1"]["passed"], 5)
            self.assertEqual(summary["l1"]["completed"], 5)
            self.assertEqual(summary["l2"]["total"], 40)
            self.assertEqual(summary["l2"]["passed"], 5)
            self.assertEqual(summary["l3"]["total"], 40)
            self.assertEqual(summary["l3"]["passed"], 3)
            self.assertEqual(summary["l4"]["total"], 40)
            self.assertEqual(summary["l4"]["passed"], 1)

            page.locator('[data-action="print-passport"]').click()
            self.assertGreaterEqual(page.evaluate("() => window.__o365PrintCalls || 0"), 1)

            after_reset = page.evaluate(
                "() => { window.O365.SafeStorage.resetAll(); "
                "return { all: window.O365.SafeStorage.getAllResults(), l1: window.O365.SafeStorage.getLevelStats(1) }; }"
            )
            self.assertEqual(after_reset["all"], {})
            self.assertEqual(after_reset["l1"]["passed"], 0)
            self.assert_no_runtime_errors(probe)

    def test_t4_07_teacher_docent_guide_125_lessons_filters_and_digcomp_compliance(self) -> None:
        """T4-07: Teacher reviews all 125 lessons, filters N1 & N3-Excel, and checks DigComp 3.0 compliance."""
        raw_docent = self.read_site_file("docent.html")
        self.assert_no_external_cdns(raw_docent, source_label="docent.html")
        self.assert_relative_asset_paths(raw_docent, source_label="docent.html")
        self.assert_no_module_or_local_fetch(raw_docent, source_label="docent.html", is_html=True)
        self.assert_no_placeholder_text(raw_docent, source_label="docent.html", is_html=True)
        self.assert_no_nvt_digcomp_codes(raw_docent, source_label="docent.html", is_html=True)
        self.assert_no_eu_emblem(raw_docent, source_label="docent.html")

        with self.open_page("docent.html", viewport="desktop") as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)
            self.assert_no_horizontal_overflow(page)

            landmarks = page.evaluate(
                "() => ({ "
                "lang: (document.documentElement.getAttribute('lang') || '').toLowerCase(), "
                "header: Boolean(document.querySelector('header')), "
                "nav: Boolean(document.querySelector('nav')), "
                "main: Boolean(document.querySelector('main')), "
                "h1: Boolean(document.querySelector('h1')), "
                "})"
            )
            self.assertEqual(landmarks["lang"], "nl")
            self.assertTrue(landmarks["header"] and landmarks["nav"] and landmarks["main"] and landmarks["h1"])

            # Inspect unfiltered 125-lesson view BEFORE applying filters
            unfiltered = page.evaluate(_DOCENT_INSPECT_AND_FILTER_JS, {"action": "inspect", "level": None, "onderdeel": None})
            full_text = unfiltered["bodyText"]
            full_lower = full_text.lower()
            self.assertIn("microsoft 365", full_lower)
            self.assertIn("office 365", full_lower)

            self.assertGreaterEqual(
                max(len(unfiltered["allDomLessonIds"]), unfiltered["visibleRowCount"]),
                125,
                f"docent.html must represent all 125 lessons in unfiltered view "
                f"(domIds={len(unfiltered['allDomLessonIds'])}, rows={unfiltered['visibleRowCount']})",
            )

            for mos_code in ("MO-110", "MO-111", "MO-210", "MO-211", "MO-310", "MO-400"):
                self.assertIn(mos_code, full_text, f"docent.html missing MOS reference {mos_code}")

            self.assertTrue(
                any(code in full_text for code in ACTIVE_DIGCOMP_CODES),
                "docent.html must display active MBO Raad / DigComp 3.0 codes",
            )
            self.assert_no_nvt_digcomp_codes(full_text, source_label="docent.html (rendered)", is_html=False)
            self.assert_no_placeholder_text(full_text, source_label="docent.html (rendered)", is_html=False)
            self.assert_no_eu_emblem(page.content(), source_label="docent.html (rendered)")

            # Filter to Level 1 -> narrows cleanly to 5 N1 lessons
            lvl1 = page.evaluate(_DOCENT_INSPECT_AND_FILTER_JS, {"action": "filter", "level": 1, "onderdeel": None})
            n1_ids = {f"n1-basis-w{w}" for w in range(1, 6)}
            if lvl1["visibleLessonIds"]:
                self.assertEqual(
                    set(lvl1["visibleLessonIds"]),
                    n1_ids,
                    f"Level 1 filter should show exactly 5 N1 lessons, got {lvl1['visibleLessonIds']}",
                )
            else:
                self.assertEqual(
                    lvl1["visibleRowCount"],
                    5,
                    f"Level 1 filter should narrow visible rows to 5, got {lvl1['visibleRowCount']}",
                )

            # Filter to Level 3 + excel -> narrows cleanly to 5 n3-excel lessons (with MO-210)
            lvl3_excel = page.evaluate(
                _DOCENT_INSPECT_AND_FILTER_JS,
                {"action": "filter", "level": 3, "onderdeel": "excel"},
            )
            n3_excel_ids = {f"n3-excel-w{w}" for w in range(1, 6)}
            if lvl3_excel["visibleLessonIds"]:
                self.assertEqual(
                    set(lvl3_excel["visibleLessonIds"]),
                    n3_excel_ids,
                    f"Level 3 + excel filter should show exactly 5 n3-excel lessons, got {lvl3_excel['visibleLessonIds']}",
                )
            else:
                self.assertEqual(
                    lvl3_excel["visibleRowCount"],
                    5,
                    f"Level 3 + excel filter should narrow visible rows to 5, got {lvl3_excel['visibleRowCount']}",
                )
            self.assertIn("MO-210", lvl3_excel["bodyText"])
            self.assert_no_runtime_errors(probe)


class TestTier4ResponsiveAndAccessibility(_Tier4Mixin):
    """Multi-page Tablet/Mobile responsive, touch, keyboard Tab, 2-tap & ROCvA branding tests."""

    def test_t4_08_tablet_and_mobile_touch_overflow_and_keyboard_walkthrough(self) -> None:
        """T4-08: Tablet (768x1024) & Mobile (375x812) touch targets, overflow, Tab & 2-tap parity."""
        server = self.get_server()
        hub_targets = ("index.html", "docent.html", "embed.html")
        lesson_targets = (
            "lessen/niveau-1/week-1.html",
            "lessen/niveau-1/week-2.html",
            "lessen/niveau-2/word/week-1.html",
            "lessen/niveau-2/excel/week-1.html",
            "lessen/niveau-2/powerpoint/week-1.html",
            "lessen/niveau-3/teams/week-1.html",
            "lessen/niveau-3/onenote-forms-planner/week-1.html",
            "lessen/niveau-4/veilig-ai/week-1.html",
        )
        tab_check_targets = (
            "index.html",
            "lessen/niveau-1/week-1.html",
            "lessen/niveau-2/word/week-1.html",
            "lessen/niveau-2/excel/week-1.html",
        )
        all_targets = hub_targets + lesson_targets

        for vp_name in ("tablet", "mobile"):
            with self.open_page(all_targets[0], viewport=vp_name) as probe:
                for idx, rel_path in enumerate(all_targets):
                    if idx > 0:
                        url = server.url_for(rel_path)
                        probe.clear_errors()
                        probe.url = url
                        resp = probe.page.goto(url, wait_until="load", timeout=10000)
                        probe.response_status = int(resp.status) if resp is not None else None

                    self.assertEqual(probe.response_status, 200, f"{vp_name} {rel_path}: HTTP {probe.response_status}")
                    self.assert_no_runtime_errors(probe)
                    self.assert_no_horizontal_overflow(probe.page)

                    if rel_path == "index.html":
                        self.assert_touch_targets_min_size(
                            probe.page,
                            '[data-level][role="tab"], [data-action="print-passport"], [data-lesson-link]',
                            min_px=44,
                            min_count=5,
                        )
                    elif rel_path in ("docent.html", "embed.html"):
                        self.assert_touch_targets_min_size(
                            probe.page,
                            "button, select",
                            min_px=44,
                            min_count=1,
                        )
                    else:
                        self.assert_touch_targets_min_size(
                            probe.page,
                            '[data-action="toggle-lesplan"], [data-action="toggle-spiekbriefje"], '
                            '[data-action="reset-mission"], [data-mission-tab], [data-simulator-engine] button',
                            min_px=44,
                            min_count=2,
                        )
                        self.assert_no_passive_quiz_only(probe.page)

                        # 2-tap drag-and-drop parity check: if draggable items exist, clickable workspace buttons MUST exist too
                        draggable_count = probe.page.locator('[data-simulator-engine] [draggable="true"]').count()
                        if draggable_count > 0:
                            stats = inspect_simulator_interactivity(probe.page)
                            self.assertGreaterEqual(
                                stats["genuineWorkspaceControls"],
                                1,
                                f"{vp_name} {rel_path}: draggable UI must provide clickable 2-tap alternatives",
                            )
                            self.assertGreaterEqual(
                                probe.page.locator("[data-simulator-engine] button").count(),
                                1,
                            )

                    if rel_path in tab_check_targets:
                        visited_focus: list[str] = []
                        for _ in range(5):
                            probe.page.keyboard.press("Tab")
                            tag_sig = probe.page.evaluate(
                                "() => { const a = document.activeElement; "
                                "return a ? (a.tagName.toLowerCase() + ':' + (a.id || a.getAttribute('data-action') || a.getAttribute('data-level') || a.getAttribute('data-mission-tab') || (a.textContent || '').trim().slice(0, 20))) : 'none'; }"
                            )
                            if not tag_sig.startswith("body:"):
                                visited_focus.append(tag_sig)
                        self.assertGreaterEqual(
                            len(set(visited_focus)),
                            2,
                            f"{vp_name} {rel_path}: keyboard Tab must traverse distinct focusable controls, got {visited_focus}",
                        )

    def test_t4_09_rocva_westpoort_branding_accessibility_and_m365_bridge(self) -> None:
        """T4-09: ROCvA MBO College Westpoort tokens, inline SVG logo, landmarks & M365/O365 bridge."""
        server = self.get_server()

        with self.open_page("index.html", viewport="desktop") as probe:
            for idx, hub_path in enumerate(("index.html", "docent.html", "embed.html")):
                if idx > 0:
                    url = server.url_for(hub_path)
                    probe.clear_errors()
                    probe.url = url
                    resp = probe.page.goto(url, wait_until="load", timeout=10000)
                    probe.response_status = int(resp.status) if resp is not None else None

                self.assertEqual(probe.response_status, 200)
                self.assert_no_runtime_errors(probe)
                self.assert_no_eu_emblem(probe.page.content(), source_label=hub_path)

                brand = probe.page.evaluate(
                    "() => { "
                    "const rs = window.getComputedStyle(document.documentElement); "
                    "const externalImgs = Array.from(document.querySelectorAll('img[src]')) "
                    "  .map((i) => i.getAttribute('src') || '') "
                    "  .filter((s) => /^https?:\\/\\//i.test(s)); "
                    "return { "
                    "  lang: (document.documentElement.getAttribute('lang') || '').toLowerCase(), "
                    "  header: Boolean(document.querySelector('header')), "
                    "  nav: Boolean(document.querySelector('nav')), "
                    "  main: Boolean(document.querySelector('main')), "
                    "  h1: Boolean(document.querySelector('h1')), "
                    "  rocRed: (rs.getPropertyValue('--roc-red') || '').trim().toUpperCase(), "
                    "  rocAnthracite: (rs.getPropertyValue('--roc-anthracite') || '').trim().toUpperCase(), "
                    "  rocBg: (rs.getPropertyValue('--roc-bg') || '').trim().toUpperCase(), "
                    "  svgCount: document.querySelectorAll('svg').length, "
                    "  externalImgs, "
                    "  bodyText: document.body ? document.body.innerText : '', "
                    "}; }"
                )
                self.assertEqual(brand["lang"], "nl")
                self.assertTrue(brand["header"] and brand["nav"] and brand["main"] and brand["h1"])
                self.assertEqual(brand["rocRed"], ROC_COLORS["red"].upper())
                self.assertEqual(brand["rocAnthracite"], ROC_COLORS["anthracite"].upper())
                self.assertEqual(brand["rocBg"], ROC_COLORS["bg"].upper())
                self.assertEqual(hex_to_rgb(brand["rocRed"]), hex_to_rgb("#ED1A3B"))
                self.assertEqual(brand["externalImgs"], [])

                if hub_path == "index.html":
                    self.assertGreaterEqual(brand["svgCount"], 1, "index.html must include inline SVG ROCvA logo")
                    lower_text = brand["bodyText"].lower()
                    self.assertIn("microsoft 365", lower_text)
                    self.assertIn("office 365", lower_text)

            # Verify ROCvA --roc-red & lang="nl" across all 8 simulator engines
            rep_lessons = (
                "lessen/niveau-2/word/week-1.html",
                "lessen/niveau-2/excel/week-1.html",
                "lessen/niveau-2/powerpoint/week-1.html",
                "lessen/niveau-2/outlook/week-1.html",
                "lessen/niveau-1/week-1.html",
                "lessen/niveau-2/teams/week-1.html",
                "lessen/niveau-2/onenote-forms-planner/week-1.html",
                "lessen/niveau-2/veilig-ai/week-1.html",
            )
            for rel_path in rep_lessons:
                url = server.url_for(rel_path)
                probe.clear_errors()
                probe.url = url
                resp = probe.page.goto(url, wait_until="load", timeout=10000)
                probe.response_status = int(resp.status) if resp is not None else None
                self.assertEqual(probe.response_status, 200)
                self.assert_no_runtime_errors(probe)
                check = probe.page.evaluate(
                    "() => ({ "
                    "lang: (document.documentElement.getAttribute('lang') || '').toLowerCase(), "
                    "rocRed: (window.getComputedStyle(document.documentElement).getPropertyValue('--roc-red') || '').trim().toUpperCase(), "
                    "engine: document.querySelector('[data-simulator-engine]')?.getAttribute('data-simulator-engine') || '', "
                    "})"
                )
                self.assertEqual(check["lang"], "nl")
                self.assertEqual(check["rocRed"], ROC_COLORS["red"].upper())
                self.assertIn(check["engine"], ALL_ENGINES)


class TestTier4Full125LessonSweep(_Tier4Mixin):
    """Complete static hygiene, 125-lesson schema/uniqueness, 125-HTML Chromium & file:// sweeps."""

    def test_t4_10_static_hygiene_repo_structure_and_all_125_locked_htmls(self) -> None:
        """T4-10: Static repo hygiene & compliance sweep across all 125 locked HTMLs, 4 hubs, CSS & JS."""
        violations: list[str] = []
        root = self.site_root()

        # 1. Repo files (.nojekyll & .gitignore excluding .agents/)
        self.assert_file_exists(".nojekyll")
        gitignore_text = self.read_site_file(".gitignore")
        gitignore_lines = {line.strip().rstrip("/") for line in gitignore_text.splitlines() if line.strip() and not line.strip().startswith("#")}
        if ".agents" not in gitignore_lines:
            violations.append(".gitignore must exclude .agents/")

        # 2. Required core structural files
        required_files: list[str] = [
            *HUB_PAGES,
            *MODULE_DATA_FILES,
            "css/tokens.css",
            "css/portal.css",
            "css/game-ui.css",
            "css/engines-office.css",
            "css/engines-collab.css",
            "js/storage.js",
            "js/curriculum-index.js",
            "js/game-core.js",
            "js/portal.js",
            "assets/rocva-icons.js",
            *{script for scripts in ENGINE_SCRIPTS.values() for script in scripts},
            *LOCKED_HTML_PATHS,
        ]
        missing_files = [rel for rel in required_files if not (root / rel).is_file()]
        for rel in missing_files:
            violations.append(f"MISSING FILE: {rel}")

        # 3. Sweep all 125 locked standalone HTML files
        for lesson_id in ALL_LESSON_IDS:
            rel_path = LESSON_ID_TO_LOCKED_PATH[lesson_id]
            if not (root / rel_path).is_file():
                continue
            html_text = self.read_site_file(rel_path)
            parsed = parse_html(html_text)
            if parsed.lang != "nl":
                violations.append(f"{rel_path}: html[lang] != 'nl' (got {parsed.lang!r})")
            if parsed.body_attrs.get("data-lesson-id") != lesson_id:
                violations.append(
                    f"{rel_path}: body[data-lesson-id]={parsed.body_attrs.get('data-lesson-id')!r} != {lesson_id!r}"
                )
            if parsed.body_attrs.get("data-locked") != "true":
                violations.append(f"{rel_path}: body[data-locked] != 'true'")
            exp_root = expected_data_root(lesson_id)
            if parsed.body_attrs.get("data-root") != exp_root:
                violations.append(
                    f"{rel_path}: body[data-root]={parsed.body_attrs.get('data-root')!r} != {exp_root!r}"
                )
            if parsed.has_module_script:
                violations.append(f"{rel_path}: forbidden <script type='module'>")

            for anchor in parsed.anchors:
                href = (anchor.attrs.get("href") or "").strip().lower()
                if not href or href.startswith("#"):
                    continue
                if (
                    "index.html" in href
                    or "docent.html" in href
                    or "embed.html" in href
                    or "les.html" in href
                    or re.search(r"week-\d+\.html", href)
                ):
                    violations.append(f"{rel_path}: static escape link href={href!r}")

            for check_fn, kwargs in (
                (self.assert_no_external_cdns, {"source_label": rel_path}),
                (self.assert_relative_asset_paths, {"source_label": rel_path}),
                (self.assert_no_module_or_local_fetch, {"source_label": rel_path, "is_html": True}),
                (self.assert_no_placeholder_text, {"source_label": rel_path, "is_html": True}),
                (self.assert_no_nvt_digcomp_codes, {"source_label": rel_path, "is_html": True}),
                (self.assert_no_eu_emblem, {"source_label": rel_path}),
            ):
                try:
                    check_fn(html_text, **kwargs)
                except AssertionError as exc:
                    violations.append(str(exc))

        # 4. Sweep all 4 Hub HTML pages
        for hub_path in HUB_PAGES:
            if not (root / hub_path).is_file():
                continue
            html_text = self.read_site_file(hub_path)
            parsed = parse_html(html_text)
            if parsed.lang != "nl":
                violations.append(f"{hub_path}: html[lang] != 'nl'")
            if hub_path in ("index.html", "docent.html", "embed.html"):
                for landmark in ("header", "nav", "main"):
                    if landmark not in parsed.landmarks:
                        violations.append(f"{hub_path}: missing <{landmark}> landmark")
                if not any(tag == "h1" for tag, _ in parsed.headings):
                    violations.append(f"{hub_path}: missing <h1> heading")
            for check_fn, kwargs in (
                (self.assert_no_external_cdns, {"source_label": hub_path}),
                (self.assert_relative_asset_paths, {"source_label": hub_path}),
                (self.assert_no_module_or_local_fetch, {"source_label": hub_path, "is_html": True}),
                (self.assert_no_placeholder_text, {"source_label": hub_path, "is_html": True}),
                (self.assert_no_nvt_digcomp_codes, {"source_label": hub_path, "is_html": True}),
                (self.assert_no_eu_emblem, {"source_label": hub_path}),
            ):
                try:
                    check_fn(html_text, **kwargs)
                except AssertionError as exc:
                    violations.append(str(exc))

        # 5. Sweep all CSS files under css/
        css_dir = root / "css"
        if css_dir.is_dir():
            for css_file in sorted(css_dir.rglob("*.css")):
                rel_css = css_file.relative_to(root).as_posix()
                css_text = css_file.read_text(encoding="utf-8")
                ext_hits = find_external_cdns_in_css(css_text)
                if ext_hits:
                    violations.append(f"{rel_css}: external CDN urls {ext_hits}")
                abs_hits = find_non_relative_asset_paths_in_css(css_text)
                if abs_hits:
                    violations.append(f"{rel_css}: non-relative asset paths {abs_hits}")

        # 6. Sweep all JS files under js/ and assets/
        for js_sub in ("js", "assets"):
            sub_dir = root / js_sub
            if not sub_dir.is_dir():
                continue
            for js_file in sorted(sub_dir.rglob("*.js")):
                rel_js = js_file.relative_to(root).as_posix()
                js_text = js_file.read_text(encoding="utf-8")
                try:
                    self.assert_no_module_or_local_fetch(js_text, source_label=rel_js, is_html=False)
                except AssertionError as exc:
                    violations.append(str(exc))

        if violations:
            self.fail(
                f"{len(violations)} static hygiene violation(s) found:\n"
                + "\n".join(violations[:30])
            )

    def test_t4_11_all_125_lesson_definitions_schema_90min_and_uniqueness_sweep(self) -> None:
        """T4-11: Load all 25 data packs in Chromium; validate 125 LessonDefinitions & >=375 unique missions."""
        server = self.get_server()

        with self.open_page("les.html", viewport="desktop") as probe:
            page = probe.page
            self.assert_no_runtime_errors(probe)

            loaded_srcs: set[str] = set(
                page.evaluate(
                    "() => Array.from(document.querySelectorAll('script[src]')).map((s) => s.getAttribute('src') || '')"
                )
            )
            for data_file in MODULE_DATA_FILES:
                if any(data_file in src for src in loaded_srcs):
                    continue
                page.add_script_tag(url=server.url_for(data_file))

            self.assert_no_runtime_errors(probe)

            bundle = page.evaluate(
                "() => ({ "
                "hasCurriculum: Boolean(window.O365 && window.O365.CURRICULUM), "
                "hasRegisterLessons: typeof (window.O365 && window.O365.registerLessons) === 'function', "
                "lessons: (window.O365 && window.O365.LESSONS) || {}, "
                "})"
            )
            self.assertTrue(bundle["hasCurriculum"], "window.O365.CURRICULUM must be populated")
            self.assertTrue(bundle["hasRegisterLessons"], "window.O365.registerLessons must be a function")

            lessons: dict[str, Any] = bundle["lessons"]
            missing_ids = [lid for lid in ALL_LESSON_IDS if lid not in lessons]
            self.assertEqual(missing_ids, [], f"Missing LessonDefinitions: {missing_ids[:10]}")
            self.assertEqual(len(lessons), 125, f"Expected exactly 125 lessons, found {len(lessons)}")

            violations: list[str] = []
            seen_lesson_titles: dict[str, str] = {}
            seen_mission_ids: dict[str, str] = {}
            seen_mission_titles: dict[str, str] = {}
            total_missions = 0

            for lesson_id in ALL_LESSON_IDS:
                lesson = lessons[lesson_id]
                exp_level, exp_onderdeel, exp_week = parse_lesson_id(lesson_id)

                if lesson.get("id") != lesson_id:
                    violations.append(f"{lesson_id}: id field mismatch ({lesson.get('id')!r})")
                if (lesson.get("level"), lesson.get("onderdeel"), lesson.get("week")) != (
                    exp_level,
                    exp_onderdeel,
                    exp_week,
                ):
                    violations.append(f"{lesson_id}: level/onderdeel/week mismatch")
                if lesson.get("isExam") is not (exp_week == EXAM_WEEK):
                    violations.append(f"{lesson_id}: isExam must be {exp_week == EXAM_WEEK}")
                if lesson.get("durationMinutes") != LESSON_DURATION_MINUTES:
                    violations.append(f"{lesson_id}: durationMinutes != 90")

                lesopbouw = lesson.get("lesopbouw")
                if not isinstance(lesopbouw, list) or not lesopbouw:
                    violations.append(f"{lesson_id}: lesopbouw missing/empty")
                else:
                    phase_sum = 0
                    for phase in lesopbouw:
                        mins = phase.get("minuten")
                        if not isinstance(mins, int) or mins <= 0:
                            violations.append(f"{lesson_id}: invalid phase minuten {mins!r}")
                        else:
                            phase_sum += mins
                        if not str(phase.get("fase", "")).strip() or not str(phase.get("beschrijving", "")).strip():
                            violations.append(f"{lesson_id}: empty phase fase/beschrijving")
                    if phase_sum != LESSON_DURATION_MINUTES:
                        violations.append(f"{lesson_id}: lesopbouw sum={phase_sum} != 90")

                for req_str in ("title", "subtitle", "onderdeelLabel", "docenttips"):
                    if not str(lesson.get(req_str, "")).strip():
                        violations.append(f"{lesson_id}: missing/empty {req_str}")

                norm_title = re.sub(r"\s+", " ", str(lesson.get("title", "")).strip().lower())
                if norm_title in seen_lesson_titles:
                    violations.append(
                        f"{lesson_id}: duplicate lesson title {lesson.get('title')!r} "
                        f"(already used by {seen_lesson_titles[norm_title]})"
                    )
                else:
                    seen_lesson_titles[norm_title] = lesson_id

                if not isinstance(lesson.get("leerdoelen"), list) or len(lesson["leerdoelen"]) < 3:
                    violations.append(f"{lesson_id}: expected >= 3 leerdoelen")
                spiek = lesson.get("spiekbriefje")
                if not isinstance(spiek, list) or not spiek or not all(
                    str(s.get("titel", "")).strip() and str(s.get("tekst", "")).strip() for s in spiek
                ):
                    violations.append(f"{lesson_id}: invalid spiekbriefje")
                if not isinstance(lesson.get("bpvReflectie"), list) or len(lesson["bpvReflectie"]) < 2:
                    violations.append(f"{lesson_id}: expected >= 2 bpvReflectie items")
                if not isinstance(lesson.get("mosRefs"), list) or not lesson["mosRefs"]:
                    violations.append(f"{lesson_id}: mosRefs missing/empty")

                dig_refs = lesson.get("digCompRefs")
                if not isinstance(dig_refs, list) or not dig_refs:
                    violations.append(f"{lesson_id}: digCompRefs missing/empty")
                else:
                    try:
                        self.assert_no_nvt_digcomp_codes(dig_refs, source_label=lesson_id)
                    except AssertionError as exc:
                        violations.append(str(exc))
                    joined_dig = " ".join(str(r) for r in dig_refs)
                    if not any(code in joined_dig for code in ACTIVE_DIGCOMP_CODES):
                        violations.append(f"{lesson_id}: digCompRefs lacks an active DigComp 3.0 code: {dig_refs}")

                missions = lesson.get("missions")
                if not isinstance(missions, list) or len(missions) < 3:
                    violations.append(f"{lesson_id}: expected >= 3 missions")
                    continue

                allowed_engines = LESSON_ID_TO_ENGINES[lesson_id]
                lesson_engines: set[str] = set()
                text_parts: list[str] = [
                    str(lesson.get("title", "")),
                    str(lesson.get("subtitle", "")),
                    str(lesson.get("docenttips", "")),
                    *[str(x) for x in lesson.get("leerdoelen", [])],
                    *[str(x) for x in lesson.get("bpvReflectie", [])],
                ]

                for mission in missions:
                    total_missions += 1
                    mid = str(mission.get("id", "")).strip()
                    mtitle = str(mission.get("title", "")).strip()
                    eng = mission.get("engine")
                    if not mid or not mtitle:
                        violations.append(f"{lesson_id}: mission missing id/title")
                    if mid in seen_mission_ids:
                        violations.append(f"{lesson_id}: duplicate mission id {mid!r} (also in {seen_mission_ids[mid]})")
                    else:
                        seen_mission_ids[mid] = lesson_id

                    norm_mtitle = re.sub(r"\s+", " ", mtitle.lower())
                    if norm_mtitle in seen_mission_titles:
                        violations.append(
                            f"{lesson_id}: duplicate mission title {mtitle!r} "
                            f"(also in {seen_mission_titles[norm_mtitle]})"
                        )
                    else:
                        seen_mission_titles[norm_mtitle] = f"{lesson_id}/{mid}"

                    if eng not in ALL_ENGINES or eng not in allowed_engines:
                        violations.append(f"{lesson_id}/{mid}: engine {eng!r} not in {allowed_engines}")
                    else:
                        lesson_engines.add(eng)

                    if not str(mission.get("briefing", "")).strip() or not str(mission.get("hint", "")).strip():
                        violations.append(f"{lesson_id}/{mid}: missing briefing/hint")
                    if not isinstance(mission.get("config"), dict):
                        violations.append(f"{lesson_id}/{mid}: config must be an object")

                    checklist = mission.get("checklist")
                    if not isinstance(checklist, list) or not checklist:
                        violations.append(f"{lesson_id}/{mid}: checklist empty")
                    else:
                        chk_ids = [str(c.get("id", "")).strip() for c in checklist]
                        if any(not cid for cid in chk_ids) or len(set(chk_ids)) != len(chk_ids):
                            violations.append(f"{lesson_id}/{mid}: invalid or duplicate checklist IDs {chk_ids}")
                        if any(not str(c.get("label", "")).strip() for c in checklist):
                            violations.append(f"{lesson_id}/{mid}: empty checklist label")

                    text_parts.extend([mtitle, str(mission.get("briefing", "")), str(mission.get("hint", ""))])

                if lesson_id == "n1-basis-w5" and not {"excel", "powerpoint"}.issubset(lesson_engines):
                    violations.append(
                        f"n1-basis-w5: missions must include both excel & powerpoint, found {lesson_engines}"
                    )

                try:
                    self.assert_no_placeholder_text("\n".join(text_parts), source_label=lesson_id, is_html=False)
                except AssertionError as exc:
                    violations.append(str(exc))

            if len(seen_lesson_titles) != 125:
                violations.append(f"Expected 125 unique lesson titles, found {len(seen_lesson_titles)}")
            if total_missions < 375:
                violations.append(f"Expected >= 375 total missions, found {total_missions}")

            if violations:
                self.fail(
                    f"{len(violations)} LessonDefinition schema/uniqueness violation(s):\n"
                    + "\n".join(violations[:30])
                )

    def test_t4_12_fast_full_125_locked_html_real_chromium_sweep(self) -> None:
        """T4-12: Real Chromium sweep of ALL 125 locked HTMLs (1 PageProbe per MBO level = 4 contexts)."""
        server = self.get_server()
        failures: list[str] = []
        visited_count = 0

        for level in MBO_LEVELS:
            level_ids = [lid for lid in ALL_LESSON_IDS if parse_lesson_id(lid)[0] == level]
            first_rel = LESSON_ID_TO_LOCKED_PATH[level_ids[0]]

            with self.open_page(first_rel, viewport="canvas", expect_ok=False) as probe:
                for idx, lesson_id in enumerate(level_ids):
                    visited_count += 1
                    rel_path = LESSON_ID_TO_LOCKED_PATH[lesson_id]
                    url = server.url_for(rel_path)

                    if idx > 0:
                        probe.clear_errors()
                        probe.url = url
                        resp = probe.page.goto(url, wait_until="load", timeout=10000)
                        probe.response_status = int(resp.status) if resp is not None else None

                    if probe.response_status != 200:
                        failures.append(f"{lesson_id}: HTTP {probe.response_status} ({rel_path})")
                        continue
                    if probe.has_errors():
                        failures.append(
                            f"{lesson_id}: runtime errors console={probe.console_errors} "
                            f"page={probe.page_errors} http={probe.http_errors} "
                            f"failed={probe.failed_requests} ext={probe.external_requests}"
                        )

                    exp_level, exp_onderdeel, exp_week = parse_lesson_id(lesson_id)
                    exp_root = expected_data_root(lesson_id)
                    snap = probe.page.evaluate(_SWEEP_INSPECT_JS, lesson_id)

                    if snap["lang"] != "nl":
                        failures.append(f"{lesson_id}: html[lang]={snap['lang']!r} != 'nl'")
                    if snap["bodyLessonId"] != lesson_id or snap["bodyLocked"] != "true" or snap["bodyRoot"] != exp_root:
                        failures.append(
                            f"{lesson_id}: body attrs mismatch id={snap['bodyLessonId']!r} "
                            f"locked={snap['bodyLocked']!r} root={snap['bodyRoot']!r} (expected {exp_root!r})"
                        )
                    if not snap["bodyIsLocked"]:
                        failures.append(f"{lesson_id}: missing body.is-locked")
                    if (
                        not snap["appExists"]
                        or snap["appLessonId"] != lesson_id
                        or snap["appLevel"] != str(exp_level)
                        or snap["appOnderdeel"] != exp_onderdeel
                        or snap["appWeek"] != str(exp_week)
                        or snap["appLocked"] != "true"
                    ):
                        failures.append(f"{lesson_id}: #app data attributes mismatch: {snap}")
                    if not snap["hasLesplanToggle"] or not snap["hasLesplanPanel"]:
                        failures.append(f"{lesson_id}: missing lesplan toggle/panel")
                    if snap["lesopbouwSum"] != LESSON_DURATION_MINUTES:
                        failures.append(f"{lesson_id}: lesopbouw sum={snap['lesopbouwSum']} != 90")
                    if len(snap["missionTabs"]) < 3 or snap["checklistCount"] < 1:
                        failures.append(
                            f"{lesson_id}: tabs={len(snap['missionTabs'])}, checklist={snap['checklistCount']}"
                        )

                    allowed_engines = LESSON_ID_TO_ENGINES[lesson_id]
                    if snap["mountedEngine"] not in allowed_engines:
                        failures.append(
                            f"{lesson_id}: mounted engine {snap['mountedEngine']!r} not in {allowed_engines}"
                        )

                    chrome = probe.page.evaluate(_CHECK_CHROME_HIDDEN_JS, True)
                    if chrome["visiblePortalChrome"]:
                        failures.append(f"{lesson_id}: visible portal chrome outside #app: {chrome['visiblePortalChrome']}")
                    if chrome["visibleEscapeLinks"]:
                        failures.append(f"{lesson_id}: visible escape links: {chrome['visibleEscapeLinks']}")

                    try:
                        self.assert_no_passive_quiz_only(probe.page)
                        self.assert_no_horizontal_overflow(probe.page)
                    except AssertionError as exc:
                        failures.append(f"{lesson_id}: {exc}")

                    # Dual-engine switch check on n1-basis-w5 (excel + powerpoint)
                    if len(allowed_engines) > 1:
                        seen_engines: set[str] = set()
                        for mid in snap["missionTabs"]:
                            probe.page.locator(f'[data-mission-tab="{mid}"]').click()
                            probe.page.locator("[data-simulator-engine]").wait_for(state="visible", timeout=5000)
                            eng = probe.page.locator("[data-simulator-engine]").get_attribute("data-simulator-engine")
                            if eng:
                                seen_engines.add(eng)
                            try:
                                self.assert_no_passive_quiz_only(probe.page)
                                self.assert_no_horizontal_overflow(probe.page)
                            except AssertionError as exc:
                                failures.append(f"{lesson_id}/{mid}: {exc}")
                        if not set(allowed_engines).issubset(seen_engines):
                            failures.append(
                                f"{lesson_id}: expected multi-engines {allowed_engines}, mounted {seen_engines}"
                            )

        self.assertEqual(visited_count, 125, f"Expected to sweep 125 locked HTMLs, visited {visited_count}")
        if failures:
            self.fail(
                f"{len(failures)} failure(s) in 125-locked-HTML real Chromium sweep:\n"
                + "\n".join(failures[:25])
            )

    def test_t4_13_file_url_offline_multi_level_and_hub_sweep(self) -> None:
        """T4-13: Offline file:// zero-server verification across hubs, all 4 levels & all 8 engines."""
        hub_targets: tuple[tuple[str, str, str | None], ...] = (
            ("index.html", "", None),
            ("docent.html", "", None),
            ("embed.html", "", None),
            ("les.html", "id=n1-basis-w1", "n1-basis-w1"),
        )
        locked_targets: tuple[tuple[str, str, str], ...] = (
            ("lessen/niveau-1/week-1.html", "", "n1-basis-w1"),
            ("lessen/niveau-1/week-5.html", "", "n1-basis-w5"),
            ("lessen/niveau-2/word/week-1.html", "", "n2-word-w1"),
            ("lessen/niveau-2/excel/week-2.html", "", "n2-excel-w2"),
            ("lessen/niveau-2/powerpoint/week-1.html", "", "n2-powerpoint-w1"),
            ("lessen/niveau-2/outlook/week-1.html", "", "n2-outlook-w1"),
            ("lessen/niveau-3/onedrive-sharepoint/week-2.html", "", "n3-onedrive-sharepoint-w2"),
            ("lessen/niveau-3/teams/week-2.html", "", "n3-teams-w2"),
            ("lessen/niveau-4/onenote-forms-planner/week-3.html", "", "n4-onenote-forms-planner-w3"),
            ("lessen/niveau-4/veilig-ai/week-5.html", "", "n4-veilig-ai-w5"),
        )

        for rel_path, query, expected_lesson_id in hub_targets + locked_targets:
            with self.open_file_url(rel_path, query=query, viewport="desktop") as probe:
                page = probe.page
                if expected_lesson_id is not None:
                    self._wait_lesson_ready(page, expected_lesson_id)
                self.assert_no_runtime_errors(probe)

                state = page.evaluate(
                    "() => ({ "
                    "protocol: window.location.protocol, "
                    "rocRed: (window.getComputedStyle(document.documentElement).getPropertyValue('--roc-red') || '').trim().toUpperCase(), "
                    "hasSafeStorage: typeof (window.O365 && window.O365.SafeStorage && window.O365.SafeStorage.get) === 'function', "
                    "appLessonId: document.querySelector('#app')?.getAttribute('data-lesson-id') || null, "
                    "engine: document.querySelector('[data-simulator-engine]')?.getAttribute('data-simulator-engine') || null, "
                    "})"
                )
                self.assertEqual(state["protocol"], "file:", f"{rel_path}: must run on file://")
                self.assertEqual(
                    state["rocRed"],
                    ROC_COLORS["red"].upper(),
                    f"{rel_path}: CSS --roc-red failed to load over file://",
                )
                self.assertTrue(state["hasSafeStorage"], f"{rel_path}: SafeStorage missing over file://")

                if expected_lesson_id is not None:
                    self.assertEqual(state["appLessonId"], expected_lesson_id)
                    self.assertIn(state["engine"], LESSON_ID_TO_ENGINES[expected_lesson_id])
                    self.assert_no_passive_quiz_only(page)
                    self.assert_no_horizontal_overflow(page)

    def test_t4_14_universal_player_les_html_dynamic_loader_all_8_engines_and_invalid_id_fallback(
        self,
    ) -> None:
        """T4-14: les.html dynamic classic-script loader across all 8 engines + graceful invalid-ID fallback."""
        server = self.get_server()
        valid_queries: tuple[tuple[str, str, bool], ...] = (
            ("n1-basis-w1", "id=n1-basis-w1", False),
            ("n1-basis-w5", "id=n1-basis-w5", False),
            ("n2-word-w1", "id=n2-word-w1", False),
            ("n2-outlook-w1", "id=n2-outlook-w1", False),
            ("n3-excel-w2", "id=n3-excel-w2", False),
            ("n3-powerpoint-w2", "id=n3-powerpoint-w2", False),
            ("n3-teams-w2", "id=n3-teams-w2", False),
            ("n4-onenote-forms-planner-w2", "id=n4-onenote-forms-planner-w2", False),
            ("n4-veilig-ai-w2", "id=n4-veilig-ai-w2", False),
            ("n2-word-w1", "id=n2-word-w1&embed=true&lock=1", True),
        )

        with self.open_page("les.html", query=valid_queries[0][1], viewport="desktop") as probe:
            for idx, (lesson_id, query, expect_embed_lock) in enumerate(valid_queries):
                if idx > 0:
                    url = server.url_for("les.html", query)
                    probe.clear_errors()
                    probe.url = url
                    resp = probe.page.goto(url, wait_until="load", timeout=10000)
                    probe.response_status = int(resp.status) if resp is not None else None

                self.assertEqual(probe.response_status, 200)
                expected_eng = LESSON_ID_TO_ENGINES[lesson_id][0]
                self._wait_lesson_ready(probe.page, lesson_id, expected_eng)
                self.assert_no_runtime_errors(probe)

                mounted = probe.page.locator("[data-simulator-engine]").get_attribute("data-simulator-engine")
                self.assertIn(mounted, LESSON_ID_TO_ENGINES[lesson_id])
                self.assert_no_passive_quiz_only(probe.page)

                if expect_embed_lock:
                    flags = probe.page.evaluate(
                        "() => ({ "
                        "isEmbed: document.body.classList.contains('is-embed'), "
                        "isLocked: document.body.classList.contains('is-locked'), "
                        "appEmbed: document.querySelector('#app')?.getAttribute('data-embed'), "
                        "appLocked: document.querySelector('#app')?.getAttribute('data-locked'), "
                        "})"
                    )
                    self.assertTrue(flags["isEmbed"] and flags["isLocked"])
                    self.assertEqual(flags["appEmbed"], "true")
                    self.assertEqual(flags["appLocked"], "true")
                    self._assert_portal_chrome_hidden(
                        probe.page,
                        check_other_weeks=False,
                        label="T4-14 embed+lock",
                    )

            # Invalid / missing ?id= must return HTTP 200, 0 404s, 0 errors, Dutch fallback + link to index.html
            invalid_queries = ("", "id=does-not-exist", "id=n1-word-w1", "id=n2-excel-w6")
            for bad_query in invalid_queries:
                url = server.url_for("les.html", bad_query)
                probe.clear_errors()
                probe.url = url
                resp = probe.page.goto(url, wait_until="load", timeout=10000)
                probe.response_status = int(resp.status) if resp is not None else None
                self.assertEqual(probe.response_status, 200, f"les.html?{bad_query}: expected HTTP 200")
                self.assert_no_runtime_errors(probe)

                body_text = (probe.page.evaluate("() => document.body ? document.body.innerText : ''") or "").strip()
                self.assertGreaterEqual(
                    len(body_text),
                    15,
                    f"les.html?{bad_query}: expected clear Dutch fallback message, got {body_text!r}",
                )
                back_link = probe.page.locator('a[href*="index.html"]')
                self.assertGreaterEqual(
                    back_link.count(),
                    1,
                    f"les.html?{bad_query}: fallback must include a link back to index.html",
                )
                self.assertTrue(
                    any(back_link.nth(i).is_visible() for i in range(back_link.count())),
                    f"les.html?{bad_query}: link back to index.html must be visible",
                )
