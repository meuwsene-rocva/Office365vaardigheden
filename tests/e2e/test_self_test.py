"""Positive and negative self-tests for the E2E harness and tiered CLI runner.

Validates every assertion helper in ``tests/e2e/harness.py`` against both
compliant AND deliberately defective temporary mock sites (anti-tautology proof)
and validates every CLI/exit-code path in ``tests/e2e/run_e2e.py`` without
requiring implementation files to exist yet.
"""

from __future__ import annotations

import io
import os
import subprocess
import sys
import tempfile
import threading
import urllib.error
import urllib.request
from pathlib import Path
from typing import ClassVar

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e import E2E_DIR, ENV_SITE_ROOT, run_e2e
from tests.e2e.harness import (
    _SERVERS_BY_ROOT,
    ACTIVE_DIGCOMP_CODES,
    ALL_ENGINES,
    ALL_LESSON_IDS,
    APP_ACCENT_COLORS,
    CANONICAL_ONDERDELEN,
    ENGINE_CSS,
    ENGINE_SCRIPTS,
    EXAM_LESSON_IDS,
    EXCEL_ERROR_CODES,
    EXCEL_NL_TO_CANONICAL,
    HUB_PAGES,
    LESSON_DURATION_MINUTES,
    LESSON_ID_TO_ENGINES,
    LESSON_ID_TO_LOCKED_PATH,
    LOCKED_HTML_PATHS,
    LOCKED_PATH_TO_LESSON_ID,
    MBO_LEVELS,
    MODULE_DATA_FILES,
    N1_LESSON_ENGINES,
    NVT_DIGCOMP_CODES,
    ONDERDEEL_TO_ENGINE,
    PASS_THRESHOLD_PERCENT,
    ROC_COLORS,
    ROC_PRIMARY_COLORS,
    STORAGE_PREFIX,
    VIEWPORTS,
    BrowserManager,
    E2ETestCase,
    MockSiteBuilder,
    StaticSiteServer,
    assert_classic_script_offline_safe,
    assert_no_eu_emblem,
    assert_no_external_cdns,
    assert_no_module_or_local_fetch,
    assert_no_nvt_digcomp_codes,
    assert_no_placeholder_text,
    assert_relative_asset_paths,
    expected_data_root,
    find_eu_emblem,
    find_external_cdns_in_css,
    find_module_or_local_fetch,
    find_non_relative_asset_paths_in_css,
    find_nvt_digcomp_codes,
    get_site_root,
    hex_to_rgb,
    override_site_root,
    parse_html,
    parse_lesson_id,
    scan_placeholder_text,
)

RUN_E2E_SCRIPT = E2E_DIR / "run_e2e.py"


class TestHarnessAndRunnerSelfTest(E2ETestCase):
    """Comprehensive positive + negative self-audit of harness.py and run_e2e.py."""

    _mock_builder: ClassVar[MockSiteBuilder | None] = None
    _broken_fixtures: ClassVar[dict[str, str]] = {}

    @classmethod
    def setUpClass(cls) -> None:
        super().setUpClass()
        builder = cls.enterClassContext(MockSiteBuilder())
        builder.build_valid_site(site_marker="PRIMARY_SELF_TEST_SITE")
        cls._broken_fixtures = builder.build_broken_fixtures()
        cls._mock_builder = builder
        cls.enterClassContext(override_site_root(builder.root))

    @classmethod
    def tearDownClass(cls) -> None:
        cls._mock_builder = None
        cls._broken_fixtures = {}
        super().tearDownClass()

    def test_01_canonical_constants_and_lesson_inventory(self) -> None:
        self.assertEqual(MBO_LEVELS, (1, 2, 3, 4))
        self.assertEqual(LESSON_DURATION_MINUTES, 90)
        self.assertEqual(PASS_THRESHOLD_PERCENT, 80)
        self.assertEqual(STORAGE_PREFIX, "o365_mbo_v1_")
        self.assertEqual(len(CANONICAL_ONDERDELEN), 8)
        self.assertEqual(len(ALL_ENGINES), 8)
        self.assertEqual(set(ONDERDEEL_TO_ENGINE.values()), set(ALL_ENGINES))
        self.assertEqual(N1_LESSON_ENGINES["n1-basis-w5"], ("excel", "powerpoint"))
        self.assertEqual(len(ALL_LESSON_IDS), 125)
        self.assertEqual(len(set(ALL_LESSON_IDS)), 125)
        self.assertEqual(len(LOCKED_HTML_PATHS), 125)
        self.assertEqual(len(set(LOCKED_HTML_PATHS)), 125)
        self.assertEqual(len(LESSON_ID_TO_LOCKED_PATH), 125)
        self.assertEqual(len(LOCKED_PATH_TO_LESSON_ID), 125)
        self.assertEqual(len(LESSON_ID_TO_ENGINES), 125)
        self.assertEqual(len(EXAM_LESSON_IDS), 25)
        self.assertEqual(len(MODULE_DATA_FILES), 25)
        self.assertEqual(HUB_PAGES, ("index.html", "les.html", "docent.html", "embed.html"))
        self.assertEqual(
            ENGINE_SCRIPTS["excel"],
            ("js/engines/excel-formula.js", "js/engines/engine-excel.js"),
        )
        self.assertEqual(ENGINE_CSS["word"], "css/engines-office.css")
        self.assertEqual(ENGINE_CSS["teams"], "css/engines-collab.css")

        self.assertEqual(parse_lesson_id("n1-basis-w3"), (1, "basis", 3))
        self.assertEqual(
            parse_lesson_id("n4-onenote-forms-planner-w5"),
            (4, "onenote-forms-planner", 5),
        )
        self.assertEqual(expected_data_root("n1-basis-w1"), "../../")
        self.assertEqual(expected_data_root("n2-word-w1"), "../../../")
        with self.assertRaises(ValueError):
            parse_lesson_id("n1-word-w1")
        with self.assertRaises(ValueError):
            parse_lesson_id("n2-unknown-w1")
        with self.assertRaises(ValueError):
            parse_lesson_id("n2-word-w6")

        self.assertEqual(NVT_DIGCOMP_CODES, frozenset({"2.3", "2.5", "3.4", "4.3"}))
        self.assertEqual(len(ACTIVE_DIGCOMP_CODES), 17)
        self.assertFalse(NVT_DIGCOMP_CODES & ACTIVE_DIGCOMP_CODES)
        self.assertEqual(ROC_COLORS["red"], "#ED1A3B")
        self.assertEqual(ROC_PRIMARY_COLORS, ("#ED1A3B", "#1B1918", "#F4F5F7"))
        self.assertEqual(len(APP_ACCENT_COLORS), 8)
        self.assertEqual(hex_to_rgb("#ED1A3B"), "rgb(237, 26, 59)")
        self.assertEqual(hex_to_rgb("#fff"), "rgb(255, 255, 255)")
        with self.assertRaises(ValueError):
            hex_to_rgb("not-a-color")

        self.assertEqual(set(VIEWPORTS.keys()), {"desktop", "canvas", "tablet", "mobile"})
        self.assertEqual(VIEWPORTS["canvas"], {"width": 1024, "height": 760})
        self.assertEqual(
            EXCEL_ERROR_CODES,
            frozenset({"#NAAM?", "#WAARDE!", "#VERW!", "#DEEL/0!", "#N/B"}),
        )
        self.assertEqual(EXCEL_NL_TO_CANONICAL["SOM"], "SUM")
        self.assertEqual(EXCEL_NL_TO_CANONICAL["VERT.ZOEKEN"], "VLOOKUP")
        self.assertEqual(EXCEL_NL_TO_CANONICAL["X.ZOEKEN"], "XLOOKUP")

    def test_02_static_site_server_ephemeral_port_mime_and_404(self) -> None:
        with StaticSiteServer(self.site_root()) as server:
            self.assertTrue(server.is_running)
            self.assertGreater(server.port, 0)
            self.assertTrue(server.base_url.startswith("http://127.0.0.1:"))

            expected_mimes = {
                "index.html": "text/html",
                "css/tokens.css": "text/css",
                "js/storage.js": "javascript",
            }
            for rel_path, expected_mime in expected_mimes.items():
                url = server.url_for(rel_path)
                with urllib.request.urlopen(url, timeout=5) as resp:
                    self.assertEqual(resp.status, 200)
                    content_type = resp.headers.get("Content-Type", "")
                    self.assertIn(expected_mime, content_type.lower())
                    self.assertEqual(resp.headers.get("Cache-Control"), "no-store")
                    self.assertGreater(len(resp.read()), 0)

            missing_url = server.url_for("does_not_exist_12345.js")
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(missing_url, timeout=5)
            self.assertEqual(ctx.exception.code, 404)

        self.assertFalse(server.is_running)

    def test_03_root_override_and_server_cache_isolation(self) -> None:
        original_env = os.environ.get(ENV_SITE_ROOT)
        with MockSiteBuilder() as site_a, MockSiteBuilder() as site_b:
            site_a.build_valid_site(site_marker="SITE_ALPHA_MARKER")
            site_b.build_valid_site(site_marker="SITE_BETA_MARKER")

            with self.override_site_root(site_a.root):
                self.assertEqual(get_site_root(), site_a.root)
                probe_a = self.open_page("index.html")
                self.assert_no_runtime_errors(probe_a)
                marker_a = probe_a.page.locator("[data-site-marker]").get_attribute(
                    "data-site-marker"
                )
                self.assertEqual(marker_a, "SITE_ALPHA_MARKER")

            with self.override_site_root(site_b.root):
                self.assertEqual(get_site_root(), site_b.root)
                probe_b = self.open_page("index.html")
                self.assert_no_runtime_errors(probe_b)
                marker_b = probe_b.page.locator("[data-site-marker]").get_attribute(
                    "data-site-marker"
                )
                self.assertEqual(marker_b, "SITE_BETA_MARKER")

        self.assertEqual(os.environ.get(ENV_SITE_ROOT), original_env)

    def test_04_valid_site_passes_no_runtime_errors(self) -> None:
        for rel, query in (
            ("index.html", ""),
            ("les.html", "id=n1-basis-w1"),
            ("embed.html", ""),
        ):
            probe = self.open_page(rel, query=query)
            self.assertEqual(probe.response_status, 200)
            self.assert_no_runtime_errors(probe)

    def test_05_negative_detects_console_error(self) -> None:
        probe = self.open_page(self._broken_fixtures["console_error"])
        with self.assertRaises(AssertionError) as ctx:
            self.assert_no_runtime_errors(probe)
        self.assertIn("console.error", str(ctx.exception))

    def test_06_negative_detects_uncaught_pageerror(self) -> None:
        probe = self.open_page(self._broken_fixtures["pageerror"])
        with self.assertRaises(AssertionError) as ctx:
            self.assert_no_runtime_errors(probe)
        self.assertIn("pageerror", str(ctx.exception))

    def test_07_negative_detects_http_404_and_external_request(self) -> None:
        probe_404 = self.open_page(self._broken_fixtures["http_404"])
        with self.assertRaises(AssertionError) as ctx_404:
            self.assert_no_runtime_errors(probe_404)
        self.assertIn("404", str(ctx_404.exception))

        probe_ext = self.open_page(self._broken_fixtures["cdn"])
        self.assertGreater(len(probe_ext.external_requests), 0)
        with self.assertRaises(AssertionError) as ctx_ext:
            self.assert_no_runtime_errors(probe_ext)
        self.assertIn("external requests", str(ctx_ext.exception))

    def test_08_positive_no_horizontal_overflow_all_viewports(self) -> None:
        for viewport_name in ("desktop", "canvas", "tablet", "mobile"):
            probe = self.open_page("index.html", viewport=viewport_name)
            self.assert_no_runtime_errors(probe)
            self.assert_no_horizontal_overflow(probe.page)

    def test_09_negative_detects_horizontal_overflow(self) -> None:
        probe = self.open_page(self._broken_fixtures["overflow"], viewport="mobile")
        with self.assertRaises(AssertionError) as ctx:
            self.assert_no_horizontal_overflow(probe.page)
        msg = str(ctx.exception)
        self.assertIn("scrollWidth", msg)
        self.assertIn("clientWidth", msg)

    def test_10_positive_touch_targets_min_44px_and_hidden_sr_only_safe(self) -> None:
        probe = self.open_page("index.html", viewport="mobile")
        # index.html contains a tiny hidden button inside .is-hidden AND an .sr-only skip link;
        # neither may false-fail while all visible buttons and links are >=44x44px.
        self.assert_touch_targets_min_size(probe.page, "button, a", min_px=44, min_count=5)

    def test_11_negative_detects_undersized_static_and_fixed_touch_targets(self) -> None:
        probe = self.open_page(self._broken_fixtures["small_touch"], viewport="mobile")
        self.assert_touch_targets_min_size(probe.page, "button.ok-btn", min_px=44)

        with self.assertRaises(AssertionError) as ctx_static:
            self.assert_touch_targets_min_size(probe.page, "button.tiny-btn", min_px=44)
        self.assertIn("Undersized touch target", str(ctx_static.exception))

        # position: fixed tiny button MUST be caught (never skipped by offsetParent === null!)
        with self.assertRaises(AssertionError) as ctx_fixed:
            self.assert_touch_targets_min_size(probe.page, "button.tiny-fixed", min_px=44)
        self.assertIn("fixed", str(ctx_fixed.exception))

        # Zero matched visible elements MUST fail (prevents vacuous passes)
        with self.assertRaises(AssertionError):
            self.assert_touch_targets_min_size(probe.page, "button.nonexistent-selector")

    def test_12_external_cdn_check_positive_and_negative(self) -> None:
        # Valid index.html has <a href="https://learn.microsoft.com"> and inline SVG xmlns
        self.assert_no_external_cdns(self.read_site_file("index.html"), "index.html")
        # Valid embed.html has <textarea><iframe src="https://..."></iframe></textarea>
        self.assert_no_external_cdns(self.read_site_file("embed.html"), "embed.html")
        # data: URI is allowed
        assert_no_external_cdns(
            '<img src="data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\'></svg>">'
        )

        # Broken CDN page catches Tailwind, Google Fonts, // protocol-relative, srcset, CSS @import & url()
        broken_cdn_html = self.read_site_file(self._broken_fixtures["cdn"])
        with self.assertRaises(AssertionError) as ctx:
            self.assert_no_external_cdns(broken_cdn_html, "broken_cdn.html")
        msg = str(ctx.exception)
        self.assertIn("fonts.googleapis.com", msg)
        self.assertIn("cdn.tailwindcss.com", msg)
        self.assertIn("//cdn.example.invalid/lib.js", msg)
        self.assertIn("pic-2x.png", msg)
        self.assertIn("theme.css", msg)
        self.assertIn("bg.png", msg)

        # Standalone CSS helper ignores commented-out @import and catches active external url()
        clean_css = "/* @import url('https://blocked.example/x.css'); */ .a { color: red; }"
        self.assertEqual(find_external_cdns_in_css(clean_css), [])
        bad_css = "@import 'https://fonts.googleapis.com/css2?family=Inter';"
        self.assertEqual(len(find_external_cdns_in_css(bad_css)), 1)

    def test_13_relative_asset_paths_positive_and_negative(self) -> None:
        self.assert_relative_asset_paths(self.read_site_file("index.html"), "index.html")
        self.assert_relative_asset_paths(
            self.read_site_file("lessen/niveau-1/week-1.html"), "week-1.html"
        )
        self.assert_relative_asset_paths(self.read_site_file("embed.html"), "embed.html")
        # Protocol-relative // is owned by CDN check, NOT root-absolute path check
        assert_relative_asset_paths('<script src="//cdn.example/lib.js"></script>')
        assert_relative_asset_paths('<a href="#top">Top</a><a href="https://rocva.nl">ROC</a>')

        broken_abs = self.read_site_file(self._broken_fixtures["absolute_path"])
        with self.assertRaises(AssertionError) as ctx:
            self.assert_relative_asset_paths(broken_abs, "broken_absolute_path.html")
        msg = str(ctx.exception)
        self.assertIn("/css/tokens.css", msg)
        self.assertIn("/js/storage.js", msg)
        self.assertIn("/assets/bg.svg", msg)
        self.assertIn("win.css", msg)
        self.assertEqual(
            len(find_non_relative_asset_paths_in_css("body { background: url(/img/x.svg); }")),
            1,
        )

    def test_14_classic_script_no_esmodule_or_local_fetch_pos_and_neg(self) -> None:
        self.assert_no_module_or_local_fetch(self.read_site_file("les.html"), "les.html")
        safe_js = """
            // fetch('commented.json')
            /* window.fetch('block.json') */
            const msg = "do not call fetch('x')";
            const tpl = `safe ${"fetch('x')"} text`;
            const re1 = /fetch\\(/g;
            const re2 = /["']/g;
            const ratio = 10 / 2 / 5;
            function prefetch(u) { return u; }
            function fetch(localDef) { return localDef; }
            const cache = { fetch(key) { return key; }, refetch(k) { return k; } };
            prefetch('ok');
            cache.refetch('ok');
            cache.fetch('ok');
            getClient().fetch('ok');
        """
        assert_no_module_or_local_fetch(safe_js, "safe.js")
        assert_classic_script_offline_safe(safe_js, "safe_alias.js")

        broken_html = self.read_site_file(self._broken_fixtures["esmodule_fetch"])
        with self.assertRaises(AssertionError) as ctx:
            self.assert_no_module_or_local_fetch(broken_html, "broken_esmodule_fetch.html")
        msg = str(ctx.exception)
        self.assertIn('type="module"', msg)
        self.assertIn("fetch(", msg)

        for bad_snippet in (
            "<SCRIPT TYPE=MODULE>console.log(1)</SCRIPT>",
            "window.fetch('data.json');",
            "globalThis.fetch('data.json');",
            "self.fetch('data.json');",
            "const out = `${fetch('data.json')}`;",
            "if (fetch(url)) { console.log(1); }",
            "const s = document.createElement('script'); s.type = 'module';",
        ):
            with self.subTest(snippet=bad_snippet), self.assertRaises(AssertionError):
                assert_no_module_or_local_fetch(bad_snippet)

    def test_15_file_url_offline_navigation_positive_and_negative(self) -> None:
        probe = self.open_file_url("lessen/niveau-1/week-1.html")
        self.assertEqual(probe.page.evaluate("() => window.location.protocol"), "file:")
        bg = probe.page.evaluate(
            "() => getComputedStyle(document.documentElement).getPropertyValue('--roc-red').trim()"
        )
        self.assertEqual(bg.upper(), "#ED1A3B")
        self.assertTrue(
            probe.page.evaluate("() => typeof window.O365.SafeStorage.get === 'function'")
        )
        self.assert_no_runtime_errors(probe)

        # Negative: broken relative asset over file:// triggers requestfailed / console.error
        broken_probe = self.open_file_url(self._broken_fixtures["file_broken_asset"])
        with self.assertRaises(AssertionError):
            self.assert_no_runtime_errors(broken_probe)

        # Negative: missing file with expect_ok=True fails cleanly via AssertionError
        with self.assertRaises(AssertionError):
            self.open_file_url("lessen/niveau-1/does-not-exist.html", expect_ok=True)

    def test_16_sandboxed_local_storage_positive_and_negative(self) -> None:
        # Positive: compliant SafeStorage falls back to in-memory cleanly when localStorage throws SecurityError
        probe = self.open_page("index.html", block_local_storage=True)
        self.assert_no_runtime_errors(probe)
        is_persistent = probe.page.evaluate("() => window.O365.SafeStorage.isPersistent()")
        self.assertFalse(is_persistent)
        probe.page.evaluate("() => window.O365.SafeStorage.setStudentName('Sanne')")
        stored = probe.page.evaluate("() => window.O365.SafeStorage.getStudentName()")
        self.assertEqual(stored, "Sanne")

        # Negative: raw localStorage without try/catch crashes with SecurityError
        broken_probe = self.open_page(
            self._broken_fixtures["unsandboxed_storage"],
            block_local_storage=True,
        )
        with self.assertRaises(AssertionError) as ctx:
            self.assert_no_runtime_errors(broken_probe)
        self.assertIn("SecurityError", str(ctx.exception))

    def test_17_open_in_iframe_standard_and_sandbox_storage(self) -> None:
        before_files = sorted(p.relative_to(self.site_root()) for p in self.site_root().rglob("*"))

        # Standard Canvas iframe (sandbox_storage=False)
        probe, frame = self.open_in_iframe(
            "les.html", query="id=n1-basis-w1", viewport="canvas", sandbox_storage=False
        )
        self.assert_no_runtime_errors(probe)
        self.assertTrue(frame.evaluate("() => window.self !== window.top"))
        self.assertTrue(frame.evaluate("() => document.body.classList.contains('is-embed')"))
        header_display = frame.evaluate(
            "() => getComputedStyle(document.querySelector('header')).display"
        )
        self.assertEqual(header_display, "none")
        self.assert_no_horizontal_overflow(frame)
        self.assert_touch_targets_min_size(frame, "button", min_px=44)

        # Sandboxed Canvas iframe (sandbox_storage=True -> native opaque origin SecurityError)
        sb_probe, sb_frame = self.open_in_iframe(
            "les.html", query="id=n1-basis-w1", viewport="canvas", sandbox_storage=True
        )
        self.assert_no_runtime_errors(sb_probe)
        self.assertTrue(sb_frame.evaluate("() => window.self !== window.top"))
        storage_blocked = sb_frame.evaluate(
            """() => {
                try {
                    void window.localStorage;
                    return false;
                } catch (err) {
                    return err && err.name === 'SecurityError';
                }
            }"""
        )
        self.assertTrue(storage_blocked)
        self.assertFalse(sb_frame.evaluate("() => window.O365.SafeStorage.isPersistent()"))

        # Confirm virtual route /__e2e_iframe_host__ wrote ZERO files into site_root
        after_files = sorted(p.relative_to(self.site_root()) for p in self.site_root().rglob("*"))
        self.assertEqual(before_files, after_files)

    def test_18_positive_action_simulator_and_forms_with_radios(self) -> None:
        probe = self.open_page("les.html", query="id=n1-basis-w1")
        self.assert_no_runtime_errors(probe)
        self.assert_no_passive_quiz_only(probe.page, '[data-simulator-engine="excel"]')

        # Perform genuine UI action mutating checklist & unlocking certificate
        self.assertEqual(
            probe.page.locator('[data-check-id="chk1"]').get_attribute("data-done"),
            "false",
        )
        self.assertTrue(probe.page.locator('[data-panel="certificate"]').is_hidden())
        probe.page.fill("#formula-bar", "=SOM(A1:A3)")
        probe.page.click("#apply-formula")
        self.assertEqual(
            probe.page.locator('[data-check-id="chk1"]').get_attribute("data-done"),
            "true",
        )
        self.assertEqual(
            probe.page.locator('[data-metric="score"]').text_content(),
            "100%",
        )
        self.assertTrue(probe.page.locator('[data-panel="certificate"]').is_visible())

        # Forms simulator containing radio preview + genuine builder controls MUST pass
        forms_probe = self.open_page("forms_simulator.html")
        self.assert_no_runtime_errors(forms_probe)
        self.assert_no_passive_quiz_only(
            forms_probe.page, '[data-simulator-engine="productivity"]'
        )

    def test_19_negative_detects_all_passive_quiz_stub_classes(self) -> None:
        stub_keys = (
            "passive_quiz_radio",
            "passive_quiz_checkbox",
            "passive_quiz_abcd",
            "passive_quiz_single_btn",
            "passive_quiz_empty",
        )
        for key in stub_keys:
            with self.subTest(stub_class=key):
                probe = self.open_page(self._broken_fixtures[key])
                with self.assertRaises(AssertionError):
                    self.assert_no_passive_quiz_only(
                        probe.page, '[data-simulator-engine="word"]'
                    )

        # Missing simulator mount container MUST fail
        index_probe = self.open_page("index.html")
        with self.assertRaises(AssertionError):
            self.assert_no_passive_quiz_only(
                index_probe.page, '[data-simulator-engine="word"]'
            )

    def test_20_placeholder_scanner_positive_and_negative(self) -> None:
        self.assertEqual(scan_placeholder_text(self.read_site_file("index.html")), [])
        self.assert_no_placeholder_text(self.read_site_file("les.html"), "les.html")
        assert_no_placeholder_text("Microsoft 365 praktijkopdracht zonder fouten.", "plain")

        # Domain-safe false-positive traps MUST return zero hits
        safe_samples = (
            '<input type="text" placeholder="Vul je naam in">',
            "input::placeholder { color: #666; }",
            "Gebruik Microsoft To Do of een to-do lijst in Planner.",
            "Studenten bestubben de kaart niet; IBAN NL91 ABNA XXXX XXXX 00.",
            '=ALS(A1<5;"Laag";"Hoog")',
        )
        for sample in safe_samples:
            with self.subTest(safe_sample=sample):
                self.assertEqual(scan_placeholder_text(sample), [])

        # Broken placeholder page triggers all placeholder markers
        broken_text = self.read_site_file(self._broken_fixtures["placeholder"])
        hits = scan_placeholder_text(broken_text)
        joined = " | ".join(hits)
        for marker in (
            "TODO",
            "TBD",
            "FIXME",
            "Lorem ipsum",
            "coming soon",
            "nog in te vullen",
            "placeholder",
            "stub",
            "XXX",
        ):
            self.assertIn(marker, joined)
        with self.assertRaises(AssertionError):
            self.assert_no_placeholder_text(broken_text, "broken_placeholder.html")

    def test_21_nvt_digcomp_codes_and_eu_emblem_pos_and_neg(self) -> None:
        # Positive DigComp checks (must NOT false-positive on MOS refs, semver, CSS units, currency, Dutch decimals)
        safe_digcomp_text = (
            "MOS MO-110 2.3, MO-210 3.4, MO-310 2.5, MO-400 4.3; "
            "versie 3.4.1; margin: 2.5rem; prijs € 2.50; formule =A1*2.5; cijfer 2,5; "
            "actieve codes: 1.1, 1.2, 1.3, 2.1, 2.2, 2.4, 2.6, 3.1, 3.2, 3.3, 4.1, 4.2, 4.4, 5.1, 5.2, 5.3, 5.4."
        )
        assert_no_nvt_digcomp_codes(safe_digcomp_text, "safe_docent")
        assert_no_nvt_digcomp_codes(["1.1 (Niveau A)", "3.1 (Niveau B)", "MO-110 2.3"])

        # Negative DigComp checks (strings & iterables)
        for bad_input in (
            "2.3",
            "DigComp 2.3 (Niveau B)",
            "MBO Raad 3.4.",
            "Competentie (2.5)",
            ["1.1 (Niveau A)", "4.3 (Niveau B)"],
            self.read_site_file(self._broken_fixtures["nvt_digcomp"]),
        ):
            with self.subTest(bad_digcomp=bad_input), self.assertRaises(AssertionError):
                assert_no_nvt_digcomp_codes(bad_input)

        # EU emblem checks: positive on inline ROCvA SVG, negative on EU flag img & 12-star EU SVG
        self.assert_no_eu_emblem(self.read_site_file("index.html"), "index.html")
        broken_eu = self.read_site_file(self._broken_fixtures["eu_emblem"])
        with self.assertRaises(AssertionError) as ctx:
            assert_no_eu_emblem(broken_eu, "broken_eu_emblem.html")
        self.assertIn("EU", str(ctx.exception))

    def test_22_html_parser_landmarks_attributes_and_textarea_rcdata(self) -> None:
        parsed_index = parse_html(self.read_site_file("index.html"))
        self.assertEqual(parsed_index.lang, "nl")
        self.assertIn("header", parsed_index.landmarks)
        self.assertIn("nav", parsed_index.landmarks)
        self.assertIn("main", parsed_index.landmarks)
        self.assertTrue(any(tag == "h1" for tag, _ in parsed_index.headings))
        self.assertIn("main-content", parsed_index.ids)
        self.assertFalse(parsed_index.has_module_script)
        self.assertEqual(len(parsed_index.stylesheets), 1)
        self.assertEqual(len(parsed_index.svgs), 1)

        parsed_embed = parse_html(self.read_site_file("embed.html"))
        # <textarea><iframe src="https://..."></iframe></textarea> MUST NOT produce a live <iframe> tag
        self.assertEqual(parsed_embed.iframes, [])

    def test_23_cli_self_test_list_from_arbitrary_cwd(self) -> None:
        proc = subprocess.run(
            [sys.executable, str(RUN_E2E_SCRIPT), "--self-test", "--list"],
            cwd="/tmp",
            capture_output=True,
            text=True,
            check=False,
            timeout=30,
        )
        self.assertEqual(
            proc.returncode,
            0,
            msg=f"stdout={proc.stdout}\nstderr={proc.stderr}",
        )
        self.assertIn("test_self_test", proc.stdout)
        self.assertIn("Total discovered:", proc.stdout)
        listed_lines = [
            line for line in proc.stdout.splitlines() if line.strip().startswith("- ")
        ]
        self.assertGreaterEqual(len(listed_lines), 24)

    def test_24_cli_missing_tier_fails_nonzero_on_isolated_dir(self) -> None:
        with tempfile.TemporaryDirectory(prefix="o365_e2e_empty_tiers_") as tmp_dir:
            empty_dir = Path(tmp_dir)
            list_out = io.StringIO()
            list_err = io.StringIO()
            list_rc = run_e2e.main(
                ["--tier", "1", "--list"],
                e2e_dir=empty_dir,
                package_prefix=None,
                stream=list_out,
                err_stream=list_err,
                shutdown_on_exit=False,
            )
            self.assertEqual(list_rc, 1)
            self.assertIn("Missing tier module file", list_out.getvalue())

            run_out = io.StringIO()
            run_err = io.StringIO()
            run_rc = run_e2e.main(
                ["--tier", "all"],
                e2e_dir=empty_dir,
                package_prefix=None,
                stream=run_out,
                err_stream=run_err,
                shutdown_on_exit=False,
            )
            self.assertEqual(run_rc, 1)
            self.assertIn("Missing tier module file", run_out.getvalue())
            self.assertIn("E2E RESULT: FAIL (exit 1)", run_out.getvalue())

    def test_25_cli_invalid_root_and_mutually_exclusive_flags(self) -> None:
        bad_root = "/tmp/o365_nonexistent_root_dir_999999"
        proc_root = subprocess.run(
            [
                sys.executable,
                str(RUN_E2E_SCRIPT),
                "--root",
                bad_root,
                "--self-test",
                "--list",
            ],
            cwd="/tmp",
            capture_output=True,
            text=True,
            check=False,
            timeout=30,
        )
        self.assertEqual(proc_root.returncode, 2)
        self.assertIn(bad_root, proc_root.stderr)

        proc_mutex = subprocess.run(
            [sys.executable, str(RUN_E2E_SCRIPT), "--self-test", "--tier", "1", "--list"],
            cwd="/tmp",
            capture_output=True,
            text=True,
            check=False,
            timeout=30,
        )
        self.assertEqual(proc_mutex.returncode, 2)
        self.assertIn("not allowed with argument", proc_mutex.stderr)

    def test_26_cli_strict_exit_codes_fail_skip_subtest_xfail_setupclass_zero(
        self,
    ) -> None:
        cases: dict[str, tuple[str, dict[str, int]]] = {
            "assertion_failure": (
                (
                    "import unittest\n"
                    "class T(unittest.TestCase):\n"
                    "    def test_fail(self): self.assertEqual(1, 2)\n"
                ),
                {"failures": 1, "passed": 0},
            ),
            "skipped_test": (
                (
                    "import unittest\n"
                    "class T(unittest.TestCase):\n"
                    "    @unittest.skip('forbidden skip')\n"
                    "    def test_skip(self): pass\n"
                ),
                {"skipped": 1, "passed": 0},
            ),
            "subtest_double_failure": (
                (
                    "import unittest\n"
                    "class T(unittest.TestCase):\n"
                    "    def test_sub(self):\n"
                    "        for i in (1, 2):\n"
                    "            with self.subTest(i=i):\n"
                    "                self.fail(f'sub {i}')\n"
                ),
                {"tests_run": 1, "failures": 2, "passed": 0},
            ),
            "unexpected_success": (
                (
                    "import unittest\n"
                    "class T(unittest.TestCase):\n"
                    "    @unittest.expectedFailure\n"
                    "    def test_xpass(self): self.assertTrue(True)\n"
                ),
                {"unexpected_successes": 1, "passed": 0},
            ),
            "expected_failure": (
                (
                    "import unittest\n"
                    "class T(unittest.TestCase):\n"
                    "    @unittest.expectedFailure\n"
                    "    def test_xfail(self): self.assertTrue(False)\n"
                ),
                {"expected_failures": 1, "passed": 0},
            ),
            "setupclass_crash": (
                (
                    "import unittest\n"
                    "class T(unittest.TestCase):\n"
                    "    @classmethod\n"
                    "    def setUpClass(cls): raise RuntimeError('boom')\n"
                    "    def test_never(self): pass\n"
                ),
                {"tests_run": 0, "errors": 1, "passed": 0},
            ),
            "zero_tests": (
                "VALUE = 42\n",
                {"discovered": 0, "passed": 0},
            ),
            "syntax_error": (
                "def broken(:\n",
                {"discovered": 0, "passed": 0},
            ),
        }

        with tempfile.TemporaryDirectory(prefix="o365_e2e_exit_cases_") as tmp_dir:
            tmp_path = Path(tmp_dir)
            for name, (source, expected_fields) in cases.items():
                with self.subTest(case=name):
                    mod_name = f"mod_{name}"
                    (tmp_path / f"{mod_name}.py").write_text(source, encoding="utf-8")
                    discovered = run_e2e.discover_tier_suite(
                        "1",
                        mod_name,
                        label=f"Synthetic ({name})",
                        e2e_dir=tmp_path,
                        package_prefix=None,
                    )
                    buf = io.StringIO()
                    summary = run_e2e.run_discovered_tier(
                        discovered, verbosity=0, stream=buf
                    )
                    self.assertGreaterEqual(summary.passed, 0)
                    for field_name, expected_val in expected_fields.items():
                        self.assertEqual(getattr(summary, field_name), expected_val)
                    self.assertEqual(run_e2e.compute_exit_code([summary]), 1)

    def test_27_cli_root_propagation_and_ascii_summary_table(self) -> None:
        with (
            MockSiteBuilder() as target_mock,
            tempfile.TemporaryDirectory(prefix="o365_e2e_cli_pass_") as tmp_dir,
        ):
            target_mock.build_valid_site(site_marker="CLI_ROOT_PROPAGATION")
            tmp_e2e = Path(tmp_dir)
            (tmp_e2e / "test_tier1_features.py").write_text(
                "import os, unittest\n"
                "from pathlib import Path\n"
                "class SyntheticRootTest(unittest.TestCase):\n"
                "    def test_env_propagated(self):\n"
                f"        expected = {str(target_mock.root)!r}\n"
                f"        actual = str(Path(os.environ[{ENV_SITE_ROOT!r}]).resolve())\n"
                "        self.assertEqual(actual, expected)\n",
                encoding="utf-8",
            )
            out = io.StringIO()
            err = io.StringIO()
            rc = run_e2e.main(
                ["--tier", "1", "--root", str(target_mock.root)],
                e2e_dir=tmp_e2e,
                package_prefix=None,
                stream=out,
                err_stream=err,
                shutdown_on_exit=False,
            )
            output = out.getvalue()
            self.assertEqual(rc, 0, msg=f"out={output}\nerr={err.getvalue()}")
            for column in (
                "Tier",
                "Tests",
                "Passed",
                "Failed",
                "Errors",
                "Skipped",
                "Duration (s)",
                "TOTAL",
                "E2E RESULT: PASS (exit 0)",
            ):
                self.assertIn(column, output)

    def test_28_mock_site_builder_cleanup_no_tmp_or_env_leak(self) -> None:
        pre_env = os.environ.get(ENV_SITE_ROOT)
        with MockSiteBuilder() as mock:
            mock_root = mock.root
            mock.build_valid_site(site_marker="CLEANUP_CHECK")
            self.assertTrue(mock_root.is_dir())
            with self.override_site_root(mock_root, stop_server_on_exit=False):
                probe = self.open_page("index.html")
                self.assert_no_runtime_errors(probe)
                self.assertIn(mock_root, _SERVERS_BY_ROOT)

        self.assertFalse(mock_root.exists())
        self.assertNotIn(mock_root, _SERVERS_BY_ROOT)
        self.assertEqual(os.environ.get(ENV_SITE_ROOT), pre_env)

    def test_29_regression_js_html_strings_and_lexer_evasions_b1_b4(self) -> None:
        # B1: JS files containing HTML strings or `a<p` MUST NOT be misclassified as HTML
        b1_bad_js_samples = (
            (
                "js/engines/engine-word.js",
                (
                    "(function () {\n"
                    "  async function mount(root) {\n"
                    "    root.innerHTML = '<div class=\"word-sim\"><button>Vet</button></div>';\n"
                    "    const data = await fetch('./data/word.json');\n"
                    "    return data;\n"
                    "  }\n"
                    "})();"
                ),
            ),
            (
                "js/app.js",
                (
                    "(function () {\n"
                    "  el.innerHTML = '<span>Laden...</span>';\n"
                    "  const s = document.createElement('script');\n"
                    '  s.type = "module";\n'
                    "})();"
                ),
            ),
            (
                "",
                "if (a<p) { fetch('./data/n1.json'); }",
            ),
            (
                "",
                "function boot(el) { el.innerHTML = '<p>Laden...</p>'; return fetch('./x.json'); }",
            ),
        )
        for label, snippet in b1_bad_js_samples:
            with self.subTest(b1_bad=label or snippet[:30]):
                self.assertGreater(len(find_module_or_local_fetch(snippet)), 0)
                with self.assertRaises(AssertionError):
                    self.assert_no_module_or_local_fetch(snippet, label)

        # B1 positive: clean JS with innerHTML markup & zero fetch/module MUST PASS
        clean_ui_js = (
            "(function () {\n"
            "  function mount(root) {\n"
            "    root.innerHTML = '<div class=\"word-sim\"><button>Vet</button></div>';\n"
            "  }\n"
            "  window.O365 = window.O365 || {};\n"
            "  window.O365.mountWord = mount;\n"
            "})();"
        )
        self.assert_no_module_or_local_fetch(clean_ui_js, "js/engines/engine-word.js")
        self.assert_no_module_or_local_fetch(clean_ui_js, is_html=False)

        # B4 negative: optional chaining, parenthesized globals, backtick module, regex after if, ASI block, srcdoc
        b4_evasions = (
            "window?.fetch('./x.json');",
            "globalThis?.fetch('./x.json');",
            "self?.fetch('./x.json');",
            "(window).fetch('./x.json');",
            "(globalThis)?.fetch('./x.json');",
            "((window)).fetch('./x.json');",
            "window?.fetch?.('./x.json');",
            'window["fetch"]("./x.json");',
            "globalThis[`fetch`]('./x.json');",
            'const s = document.createElement("script"); s.type = `module`;',
            "const s = document.createElement('script'); s.setAttribute(`type`, `module`);",
            'if (cond) /["\']/.test(str);\nfetch("./x.json");',
            'while (cond) /["\']/.test(str);\nfetch("./x.json");',
            "fetch(url)\n{ console.log('after'); }",
            "function run() {\n  fetch(url)\n  { console.log('after'); }\n}",
            "class Store { run() {\n  fetch(url)\n  { console.log('after'); }\n} }",
            '<iframe srcdoc="<script type=&quot;module&quot;>console.log(1)</script>"></iframe>',
        )
        for bad_code in b4_evasions:
            with self.subTest(b4_evasion=bad_code), self.assertRaises(AssertionError):
                assert_no_module_or_local_fetch(bad_code)

        # B4 positive: zero false positives on strings, class methods, default string params, regex after if
        b4_safe_samples = (
            'const tip = \'Gebruik geen s.type = "module" bij offline file://\';',
            "const tip2 = `Gebruik geen s.setAttribute('type', 'module') offline`;",
            "class Store { save(v) { return v; } fetch(k) { return k; } }",
            'const store = { fetch(k = "default", opts = {}) { return k; } };',
            'if (cond) /"/.test(str);\nconst msg = "fetch(\'./x.json\')";',
            'if ((10 + 20) / 2 > 5) /\'/.test(str);\nconst msg = \'fetch("./x.json")\';',
            "obj.window.fetch('./x.json');",
            "cache?.fetch('./x.json');",
            'cache["fetch"]("./x.json");',
            "getClient()?.fetch('./x.json');",
            "foo(cache).fetch('./x.json');",
        )
        for safe_code in b4_safe_samples:
            with self.subTest(b4_safe=safe_code):
                assert_no_module_or_local_fetch(safe_code, "safe.js")

    def test_30_regression_nvt_digcomp_html_svg_mos_and_formulas_b2(self) -> None:
        # B2 negative: HTML cells/badges, prose operators, title, and adjacent spans MUST FAIL
        b2_bad_samples = (
            '<span class="digcomp-badge">2.3</span>',
            "<table><tr><td>3.4</td></tr></table>",
            "<ul><li>4.3 (Niveau B)</li></ul>",
            "<p>2.5</p>",
            "<!doctype html><html><body><span>DigComp</span><span>2.3</span></body></html>",
            "<!doctype html><html><head><title>DigComp 3.4</title></head><body><p>OK</p></body></html>",
            "Niveau 2 - 2.3",
            "DigComp 2.2/2.5/3.4/4.3",
            "DigComp = 3.4",
            "DigComp=3.4",
            "=SOM(A1:A3) en DigComp 2.3 (Niveau B)",
        )
        for sample in b2_bad_samples:
            with self.subTest(b2_bad=sample):
                self.assertGreater(len(find_nvt_digcomp_codes(sample)), 0)
                with self.assertRaises(AssertionError):
                    self.assert_no_nvt_digcomp_codes(sample)

        # B2 positive: MOS colon/dash refs, inline SVG decimal attrs, and real Excel formulas MUST PASS
        b2_safe_samples = (
            "MO-110: 2.3 en MO-210: 3.4 en MO-310 - 2.5 en MO-400: 4.3",
            (
                '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.5" stroke-width="2.5"/>'
                '<path d="M 2.5 4.3 L 10 10"/></svg>'
            ),
            (
                '<!doctype html><html lang="nl"><body>'
                '<svg viewBox="0 0 24 24"><rect rx="2.5" stroke-width="2.5"/>'
                '<path d="M 2.5 4.3 L 10 10"/></svg>'
                "<p>DigComp 3.1 en MO-110: 2.3</p></body></html>"
            ),
            '=A1*2.5 en =ALS(C2>=2.5;"Ja";"Nee") en =ALS(C2 >= 2.5; "Ja"; "Nee") en =(A1+B1)/4.3',
            '=ALS(EN(A1>1;B1<2);2.5;3.4)',
        )
        for sample in b2_safe_samples:
            with self.subTest(b2_safe=sample):
                self.assert_no_nvt_digcomp_codes(sample)

        self.assert_no_nvt_digcomp_codes(["MO-110: 2.3", "MO-210: 3.4", "3.1 (Niveau B)"])
        # Explicit is_html=False still catches raw text even if starting with <
        with self.assertRaises(AssertionError):
            self.assert_no_nvt_digcomp_codes("<p>2.5</p>", is_html=False)

    def test_31_regression_html_text_boundaries_title_textarea_placeholders_b3(self) -> None:
        # Parser separation vs inline phrasing concatenation
        parsed_heading = parse_html(
            "<!doctype html><html><body><h1><span>Microsoft</span><span>365</span></h1></body></html>"
        )
        self.assertEqual(parsed_heading.headings, [("h1", "Microsoft 365")])

        parsed_spans = parse_html(
            "<!doctype html><html><body><span>DigComp</span><span>2.3</span></body></html>"
        )
        self.assertEqual(parsed_spans.visible_text, "DigComp 2.3")

        parsed_bold = parse_html(
            "<!doctype html><html><body><b>TO</b><b>DO</b></body></html>"
        )
        self.assertEqual(parsed_bold.visible_text, "TODO")

        parsed_ta = parse_html(
            '<!doctype html><html><body>'
            '<textarea>Hallo wereld</textarea>'
            '<textarea><iframe src="https://example.com"></iframe></textarea>'
            "</body></html>"
        )
        self.assertEqual(parsed_ta.iframes, [])
        self.assertEqual(
            parsed_ta.textarea_texts,
            ["Hallo wereld", '<iframe src="https://example.com"></iframe>'],
        )

        # B3 negative: minified/adjacent HTML, <title>, Placeholder:, <textarea>, <b>TO</b><b>DO</b>, JS <style>/<script>
        b3_bad_samples = (
            "<!doctype html><html><body><table><tr><td>Cel</td><td>TODO</td></tr></table></body></html>",
            "<!doctype html><html><body><p>Welkom</p><p>TODO</p><td>Status</td><td>TBD</td></body></html>",
            "<!doctype html><html><body><h1>Les 1</h1><p>nog in te vullen</p></body></html>",
            "<!doctype html><html><body><div>Intro</div><div>stub</div></body></html>",
            "<!doctype html><html><body><div>Intro</div><div>Lorem ipsum</div></body></html>",
            "<!doctype html><html><head><title>TODO: Week 1</title></head><body><h1>Les 1</h1></body></html>",
            "<!doctype html><html><body><p>Placeholder: voeg inhoud toe</p></body></html>",
            "<!doctype html><html><body><textarea>Lorem ipsum dolor sit amet</textarea></body></html>",
            "<!doctype html><html><body><b>TO</b><b>DO</b></body></html>",
            "const tag = '<style>'; const title = 'Lorem ipsum';",
            'const s = "<script>"; const msg = "TODO: finish";',
        )
        for sample in b3_bad_samples:
            with self.subTest(b3_bad=sample), self.assertRaises(AssertionError):
                self.assert_no_placeholder_text(sample)

        # B3 positive: attributes, CSS ::placeholder, JS object keys, and <textarea> embed input attrs MUST PASS
        b3_safe_samples = (
            '<!doctype html><html><body><input type="text" placeholder="Vul je naam in"></body></html>',
            "<!doctype html><html><head><style>input::placeholder { color: #666; }</style></head><body><p>Les 1</p></body></html>",
            'const cfg = { placeholder: "Vul je naam in" };',
            '<!doctype html><html><body><textarea><input placeholder="Vul je naam in"></textarea></body></html>',
        )
        for sample in b3_safe_samples:
            with self.subTest(b3_safe=sample):
                self.assert_no_placeholder_text(sample)

    def test_32_regression_passive_quiz_dutch_buttons_and_summary_b5(self) -> None:
        with MockSiteBuilder() as mock:
            mock.build_valid_site(site_marker="B5_QUIZ_REGRESSION")
            bad_quizzes = {
                "controleer_antwoord": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ctrl+B</label>"
                    "<label><input type='radio' name='q1'> Ctrl+I</label>"
                    "<button type='button'>Controleer antwoord</button></div>"
                ),
                "antwoord_controleren": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Optie 1</label>"
                    "<button type='button'>Antwoord controleren</button></div>"
                ),
                "volgende_vraag": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ja</label>"
                    "<label><input type='radio' name='q1'> Nee</label>"
                    "<button type='button'>Volgende vraag</button></div>"
                ),
                "volgende_arrow": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ja</label>"
                    "<label><input type='radio' name='q1'> Nee</label>"
                    "<button type='button'>Volgende →</button></div>"
                ),
                "opdracht_afronden_and_hint": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ja</label>"
                    "<button type='button'>Opdracht afronden ✓</button>"
                    "<button type='button'>Inleveren</button>"
                    "<button type='button'>Opnieuw proberen</button>"
                    "<button type='button'>Hint tonen</button></div>"
                ),
                "details_summary_hint": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ctrl+B</label>"
                    "<label><input type='radio' name='q1'> Ctrl+I</label>"
                    "<details><summary>Hint tonen</summary><p>Tip</p></details>"
                    "<button type='button'>Controleren</button></div>"
                ),
                "english_multiword": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> A</label>"
                    "<button type='button'>Check answer</button>"
                    "<button type='button'>Next question</button>"
                    "<button type='button'>Submit answer</button>"
                    "<button type='button'>Finish</button></div>"
                ),
            }
            for key, body in bad_quizzes.items():
                mock.write_file(
                    f"b5_{key}.html",
                    f"<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>{body}</body></html>",
                )
            mock.write_file(
                "b5_real_sim.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>"
                    "<div data-simulator-engine='word'>"
                    "<details><summary>Hint tonen</summary><p>Gebruik Vet</p></details>"
                    "<button type='button' style='width:44px;height:44px' aria-label='Vet'>"
                    "<svg width='16' height='16'><rect width='16' height='16'/></svg></button>"
                    "<button type='button'>Controleer antwoord</button>"
                    "</div></body></html>"
                ),
            )

            with self.override_site_root(mock.root):
                for key in bad_quizzes:
                    with self.subTest(b5_bad=key):
                        probe = self.open_page(f"b5_{key}.html")
                        with self.assertRaises(AssertionError):
                            self.assert_no_passive_quiz_only(
                                probe.page, '[data-simulator-engine="word"]'
                            )

                real_probe = self.open_page("b5_real_sim.html")
                self.assert_no_passive_quiz_only(
                    real_probe.page, '[data-simulator-engine="word"]'
                )

    def test_33_regression_eu_emblem_tags_underscores_and_svg_style_b6(self) -> None:
        # B6 negative: div class, underscored filename/ID, <object data>, <svg><style> palette
        b6_bad_samples = (
            '<!doctype html><html><body><div class="eu-emblem"><span>EU</span></div></body></html>',
            '<!doctype html><html><body><img src="assets/icon_eu_flag.png" alt="decor"></body></html>',
            '<!doctype html><html><body><svg id="my_eu_emblem"><rect width="20" height="20"/></svg></body></html>',
            '<!doctype html><html><body><object data="assets/my_eu_logo.svg"></object></body></html>',
            (
                '<!doctype html><html><body><svg width="60" height="40">'
                "<style>.bg{fill:#003399}.st{fill:#ffcc00}</style>"
                '<rect class="bg" width="60" height="40"/>'
                + "".join('<polygon class="st" points="1,1 2,2 3,1"/>' for _ in range(12))
                + "</svg></body></html>"
            ),
        )
        for sample in b6_bad_samples:
            with self.subTest(b6_bad=sample[:60]), self.assertRaises(AssertionError):
                self.assert_no_eu_emblem(sample)

        # B6 positive: plain DigComp citation link/prose and commented SVG style MUST PASS
        b6_safe_html = (
            '<!doctype html><html lang="nl"><body>'
            '<a href="https://ec.europa.eu/jrc/en/digcomp">DigComp 3.0</a>'
            "<p>Gebaseerd op DigComp 3.0 (European Union / MBO Raad).</p>"
            '<svg width="40" height="40"><style>/* #003399 #ffcc00 */ .roc{fill:#ED1A3B}</style>'
            '<rect class="roc" width="40" height="40"/></svg>'
            "</body></html>"
        )
        self.assert_no_eu_emblem(b6_safe_html, "safe_digcomp_citation.html")

    def test_34_regression_srcset_input_srcdoc_css_strings_and_containment_m1_m2_m3(
        self,
    ) -> None:
        # M1: srcset data: URI without descriptor followed by external or root-absolute URL
        with self.assertRaises(AssertionError):
            assert_no_external_cdns(
                '<img srcset="data:image/png;base64,iVBORw0KGgo=, https://evil.example.com/2x.png 2x" alt="x">'
            )
        with self.assertRaises(AssertionError):
            assert_relative_asset_paths(
                '<img srcset="data:image/png;base64,iVBORw0KGgo=, /img/2x.png 2x" alt="x">'
            )
        assert_no_external_cdns(
            '<img srcset="data:image/png;base64,iVBORw0KGgo=, img/2x.png 2x" alt="x">'
        )
        assert_relative_asset_paths(
            '<img srcset="data:image/png;base64,iVBORw0KGgo=, img/2x.png 2x" alt="x">'
        )

        # M2: <input type="image">, <link imagesrcset>, <iframe srcdoc>, and CSS string masking
        for bad_cdn in (
            '<input type="image" src="https://evil.example.com/btn.png" alt="ok">',
            '<link rel="preload" as="image" imagesrcset="https://evil.example.com/a.png 1x">',
            '<iframe srcdoc="<script src=&quot;https://evil.example.com/a.js&quot;></script>"></iframe>',
        ):
            with self.subTest(m2_cdn=bad_cdn), self.assertRaises(AssertionError):
                assert_no_external_cdns(bad_cdn)

        for bad_rel in (
            '<input type="image" src="/img/btn.png" alt="ok">',
            '<link rel="preload" as="image" imagesrcset="/img/a.png 1x">',
            '<iframe srcdoc="<link rel=&quot;stylesheet&quot; href=&quot;/css/bad.css&quot;>"></iframe>',
        ):
            with self.subTest(m2_rel=bad_rel), self.assertRaises(AssertionError):
                assert_relative_asset_paths(bad_rel)

        # CSS string literals must not false-positive while active @import/url() still fail
        self.assertEqual(
            find_external_cdns_in_css(
                '.tip::after { content: "Voorbeeld: url(https://learn.microsoft.com)"; }'
            ),
            [],
        )
        self.assertEqual(
            find_non_relative_asset_paths_in_css(
                '.tip::after { content: "Pad: url(/img/x.svg)"; }'
            ),
            [],
        )
        self.assertEqual(
            len(find_external_cdns_in_css('@import/*x*/url("https://evil.example.com/a.css");')),
            1,
        )

        # M3: site_root containment on assert_file_exists, read_site_file, open_file_url
        for escape_path in ("/etc/passwd", "../../../etc/hosts"):
            with self.subTest(m3_escape=escape_path):
                with self.assertRaises(AssertionError):
                    self.assert_file_exists(escape_path)
                with self.assertRaises(AssertionError):
                    self.read_site_file(escape_path)
                with self.assertRaises(AssertionError):
                    self.open_file_url(escape_path)

    def test_35_regression_cli_empty_root_custom_import_and_browser_reconnect_polish(
        self,
    ) -> None:
        # Polish 1: empty / whitespace --root exits 2
        for empty_root in ("", "   "):
            with self.subTest(empty_root=empty_root):
                out = io.StringIO()
                err = io.StringIO()
                rc = run_e2e.main(
                    ["--root", empty_root, "--self-test", "--list"],
                    stream=out,
                    err_stream=err,
                    shutdown_on_exit=False,
                )
                self.assertEqual(rc, 2)
                self.assertIn("--root", err.getvalue())

        # Polish 2: custom Exception subclass & re.error during module import produce clean load_error (exit 1)
        custom_cases = {
            "custom_exc": (
                "class CustomTierBoom(Exception): pass\n"
                "raise CustomTierBoom('custom boom')\n"
            ),
            "re_error": "import re\nre.compile('[')\n",
        }
        with tempfile.TemporaryDirectory(prefix="o365_e2e_custom_exc_") as tmp_dir:
            tmp_path = Path(tmp_dir)
            for name, src in custom_cases.items():
                with self.subTest(import_case=name):
                    (tmp_path / "test_tier1_features.py").write_text(src, encoding="utf-8")
                    out = io.StringIO()
                    err = io.StringIO()
                    rc = run_e2e.main(
                        ["--tier", "1"],
                        e2e_dir=tmp_path,
                        package_prefix=None,
                        stream=out,
                        err_stream=err,
                        shutdown_on_exit=False,
                    )
                    self.assertEqual(rc, 1)
                    self.assertIn("Failed to import", out.getvalue())
                    self.assertIn("E2E RESULT: FAIL (exit 1)", out.getvalue())

        # Polish 3: BrowserManager.ensure_browser cleans up disconnected browser + stale playwright without deadlock
        closed_events: list[str] = []
        worker_error: list[BaseException] = []
        connected_flags: list[bool] = []

        class _DisconnectedBrowser:
            def is_connected(self) -> bool:
                return False

            def close(self) -> None:
                closed_events.append("browser.close")

        class _StalePlaywright:
            def stop(self) -> None:
                closed_events.append("pw.stop")

        def _run_reconnect_check() -> None:
            local_mgr = BrowserManager()
            local_mgr._browser = _DisconnectedBrowser()  # type: ignore[assignment]
            local_mgr._playwright = _StalePlaywright()  # type: ignore[assignment]
            try:
                fresh_browser = local_mgr.ensure_browser()
                connected_flags.append(fresh_browser.is_connected())
            except BaseException as exc:  # noqa: BLE001
                worker_error.append(exc)
            finally:
                local_mgr.close()
                connected_flags.append(local_mgr.is_running)

        worker = threading.Thread(target=_run_reconnect_check, name="o365-e2e-reconnect-test")
        worker.start()
        worker.join(timeout=30.0)
        self.assertFalse(worker.is_alive(), "BrowserManager.ensure_browser deadlocked on reconnect")
        if worker_error:
            raise worker_error[0]
        self.assertEqual(closed_events, ["browser.close", "pw.stop"])
        self.assertEqual(connected_flags, [True, False])

    def test_36_regression_excel_formula_balanced_scrubber_n1(self) -> None:
        # N1 positive: compound, spaced, deeply nested, sheet-qualified, and quoted Excel formulas MUST PASS
        n1_safe_samples = (
            "<p>Typ de formule <code>=SOM(A1:A5)*2.5</code> in cel B6.</p>",
            "<p>Typ de formule <code>=A1 * 2.5</code> in cel B2.</p>",
            "<p>Typ de formule <code>=(B2 + C2) * 2.5</code> in cel D2.</p>",
            "<p>Typ de formule <code>=ALS(EN(SOM(A1:A5) > 10; B1 < 2); 2.5; 3.4)</code>.</p>",
            "=ALS(EN(A1 > 1; OF(B1 < 2; C1 > 3)); 2.5; 3.4)",
            "=Blad1!$A$1:$A$5 * 2.5 + 3.4",
            '=\'Blad 1\'!A1 * -2.5 + (B1 - 3.4)',
            '=ALS(A1 > 1; "Optie (2.5) ""ok"""; 3.4)',
            "=(2.5) * A1",
            "=A1 * 2.5% + 3.4",
        )
        for sample in n1_safe_samples:
            with self.subTest(n1_safe=sample):
                self.assertEqual(find_nvt_digcomp_codes(sample), [])
                self.assert_no_nvt_digcomp_codes(sample)

        # N1 negative: non-formula =(2.3), trailing prose after formula, and bare prose MUST FAIL
        n1_bad_samples = (
            "DigComp =(2.3)",
            "=(2.3)",
            "=((2.3))",
            "=SOM(A1:A5)*2.5 en DigComp 3.4",
            "=SOM(A1:A5)*2.5; DigComp 3.4",
            "=SOM(A1:A5) - DigComp 2.3",
            "DigComp = 3.4",
            "DigComp=3.4",
            "DigComp - 2.3",
            "DigComp /2.5",
            "<span>2.3</span>",
            "=2.3",
            "=A1.2 * 2.5",
            "=SOM(A1:A5) + (2.3",
        )
        for sample in n1_bad_samples:
            with self.subTest(n1_bad=sample):
                self.assertGreater(len(find_nvt_digcomp_codes(sample)), 0)
                with self.assertRaises(AssertionError):
                    self.assert_no_nvt_digcomp_codes(sample)

    def test_37_regression_eu_emblem_split_strict_vs_graphic_and_css_n2(self) -> None:
        # N2 positive: accessible DigComp 3.0 citation links, footer prose, and CSS string literals MUST PASS
        n2_safe_samples = (
            (
                '<!doctype html><html><body><footer>'
                '<a href="https://ec.europa.eu/jrc/en/digcomp" '
                'title="DigComp 3.0 op ec.europa.eu">DigComp 3.0</a>'
                "</footer></body></html>"
            ),
            (
                '<!doctype html><html><body><footer>'
                '<a href="https://ec.europa.eu/jrc/en/digcomp" '
                'aria-label="Bron: European Union DigComp 3.0">DigComp 3.0</a>'
                "</footer></body></html>"
            ),
            (
                '<!doctype html><html><head>'
                '<style>.note::after { content: "url(assets/eu-flag.svg)"; } '
                "/* url(assets/european-union.png) */</style>"
                "</head><body>"
                '<input type="text" title="Bron: European Union">'
                "<p>Gebaseerd op European Union DigComp 3.0 (ec.europa.eu).</p>"
                '<svg width="40" height="40"><rect fill="#ED1A3B" width="40" height="40"/></svg>'
                "</body></html>"
            ),
        )
        for sample in n2_safe_samples:
            with self.subTest(n2_safe=sample[:60]):
                self.assertEqual(find_eu_emblem(sample), [])
                self.assert_no_eu_emblem(sample)

        # N2 negative: srcset, <source>, <input type="image">, inline/block CSS url(), strict tag attrs, srcdoc
        n2_bad_samples = (
            '<!doctype html><html><body><img src="assets/ok.png" srcset="assets/eu-flag.png 2x" alt="decor"></body></html>',
            '<!doctype html><html><body><picture><source srcset="assets/european-union.webp 1x"><img src="assets/ok.png" alt="ok"></picture></body></html>',
            '<!doctype html><html><body><input type="image" src="assets/eu-flag.png" alt="decor"></body></html>',
            '<!doctype html><html><body><div style="background:url(assets/eu-flag.svg)"></div></body></html>',
            '<!doctype html><html><head><style>.hero { background-image: url("assets/european-union-flag.png"); }</style></head><body></body></html>',
            '<!doctype html><html><body><a class="eu-flag" href="https://ec.europa.eu/jrc/en/digcomp">DigComp</a></body></html>',
            '<!doctype html><html><body><div class="eu-emblem"></div></body></html>',
            '<!doctype html><html><body><embed src="assets/european-union.svg"></body></html>',
            '<!doctype html><html><body><iframe srcdoc="<img src=\'assets/eu-flag.svg\' alt=\'x\'>"></iframe></body></html>',
            '<!doctype html><html><body><svg><image href="assets/ec.europa.eu-badge.png"></image></svg></body></html>',
        )
        for sample in n2_bad_samples:
            with self.subTest(n2_bad=sample[:70]):
                self.assertGreater(len(find_eu_emblem(sample)), 0)
                with self.assertRaises(AssertionError):
                    self.assert_no_eu_emblem(sample)

    def test_38_regression_js_lexer_prop_division_regex_n3(self) -> None:
        # N3 negative: dividing keyword-named properties MUST NOT open a bogus regex that blinds fetch()
        n3_bad_samples = (
            (
                "function load(item, el) {\n"
                "  const half = item.in / 2; el.innerHTML = '<div>' + half + '</div>';\n"
                "  const msg = 'ok';\n"
                "  return fetch('./data/word.json');\n"
                "}\n"
            ),
            "const a = obj.return / 2; fetch('./x.json'); const b = c / 4;",
            "const a = obj.in / 2; fetch('./x.json'); const b = c / 4;",
            "const a = obj.delete / 2; fetch('./x.json'); const b = c / 4;",
            "const a = obj?.in / 2; fetch('./x.json'); const b = c / 4;",
        )
        for bad_js in n3_bad_samples:
            with self.subTest(n3_bad=bad_js[:50]):
                self.assertGreater(len(find_module_or_local_fetch(bad_js, is_html=False)), 0)
                with self.assertRaises(AssertionError):
                    assert_no_module_or_local_fetch(bad_js, "n3.js")

        # N3 positive: genuine regexes after keywords/headers and clean property division MUST PASS
        n3_safe_samples = (
            "function ok(s) { return /\"fetch('x')\"/g.test(s); }",
            "function ok(s) { const t = typeof /'fetch(\"x\")'/; return t; }",
            "function ok(x, s) { if (x) /\"fetch('x')\"/.test(s); return 'safe'; }",
            (
                "function ok(item, el) {\n"
                "  const half = item.in / 2; el.innerHTML = '<div>' + half + '</div>';\n"
                "  const msg = \"fetch('./data/word.json')\";\n"
                "  return msg;\n"
                "}\n"
            ),
        )
        for safe_js in n3_safe_samples:
            with self.subTest(n3_safe=safe_js[:50]):
                assert_no_module_or_local_fetch(safe_js, "n3_safe.js")

    def test_39_regression_js_lexer_switch_label_braces_and_chained_window_h2_h3(
        self,
    ) -> None:
        # H2 negative: ASI fetch(url)\n{...} inside switch case/default or labeled block MUST FAIL
        h2_bad_samples = (
            "switch (x) { case 1: { fetch(url)\n{ console.log(1); } } }",
            "switch (x) { default: { fetch(url)\n{ console.log(1); } } }",
            "blk: { fetch(url)\n{ console.log(1); } }",
            "function run(x, c) { switch (x) { case c ? 1 : 2: { fetch(url)\n{ console.log(1); } } } }",
            "const o = { m() { blk: { fetch(url)\n{ console.log(1); } } } };",
        )
        for bad_js in h2_bad_samples:
            with self.subTest(h2_bad=bad_js[:55]), self.assertRaises(AssertionError):
                assert_no_module_or_local_fetch(bad_js, "h2_bad.js")

        # H2 positive: genuine object literal, ternary object, nullish object, and class methods MUST PASS
        h2_safe_samples = (
            "const o = { fetch(url) { return url; } };",
            "const o = { a: { fetch(url) { return url; } } };",
            "const o = cond ? {} : { fetch(url) { return url; } };",
            "const o = { a: cond ? { x: 1 } : { fetch(url) { return url; } } };",
            "const o = x ?? { fetch(url) { return url; } };",
            "class Store { fetch(k) { return k; } }",
        )
        for safe_js in h2_safe_samples:
            with self.subTest(h2_safe=safe_js[:55]):
                assert_no_module_or_local_fetch(safe_js, "h2_safe.js")

        # H3 positive: chained calls passing (window)/(globalThis) as argument MUST PASS
        h3_safe_samples = (
            "arr[0](window).fetch('./x.json');",
            "getApi()(window).fetch('./x.json');",
            'arr[0](window)["fetch"]("./x.json");',
            'getApi()(globalThis)["fetch"]("./x.json");',
            "foo((window)).fetch('./x.json');",
            "foo(a, (window)).fetch('./x.json');",
            "obj.bar?.(window).fetch('./x.json');",
        )
        for safe_js in h3_safe_samples:
            with self.subTest(h3_safe=safe_js):
                assert_no_module_or_local_fetch(safe_js, "h3_safe.js")

        # H3 negative: genuine parenthesized global receivers MUST FAIL
        h3_bad_samples = (
            "(window).fetch('./x.json');",
            "if (x) (window).fetch('./x.json');",
            "if (x)(window).fetch('./x.json');",
            "while (x) (window).fetch('./x.json');",
            "for (;;) (window).fetch('./x.json');",
            "with (x) (window).fetch('./x.json');",
            "foo((window).fetch('./x.json'));",
            "return (window).fetch('./x.json');",
            "x = (window).fetch('./x.json');",
            'if (x)(window)["fetch"]("./x.json");',
        )
        for bad_js in h3_bad_samples:
            with self.subTest(h3_bad=bad_js), self.assertRaises(AssertionError):
                assert_no_module_or_local_fetch(bad_js, "h3_bad.js")

    def test_40_regression_passive_quiz_possessives_emoji_verder_and_slash_h1(
        self,
    ) -> None:
        with MockSiteBuilder() as mock:
            mock.build_valid_site(site_marker="H1_QUIZ_REGRESSION")
            bad_quizzes = {
                "controleer_je_antwoord": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ctrl+B</label>"
                    "<label><input type='radio' name='q1'> Ctrl+I</label>"
                    "<button type='button'>Controleer je antwoord</button></div>"
                ),
                "controleer_mijn_het_antwoord": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Ja</label>"
                    "<button type='button'>Controleer mijn antwoord</button>"
                    "<button type='button'>Controleer het antwoord</button></div>"
                ),
                "ga_verder": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> A</label>"
                    "<button type='button'>Ga verder</button>"
                    "<button type='button'>Verder</button></div>"
                ),
                "hint_emoji": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> A</label>"
                    "<button type='button'>Hint 💡</button>"
                    "<button type='button'>💡 Hint tonen</button></div>"
                ),
                "controleren_slash_afronden_sole": (
                    "<div data-simulator-engine='word'>"
                    "<p>Klik op de knop om af te ronden.</p>"
                    "<button type='button'>Controleren / Afronden</button></div>"
                ),
                "slash_variants_with_radios": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Optie 1</label>"
                    "<button type='button'>Controleer / Afronden</button>"
                    "<button type='button'>Volgende / Afronden</button></div>"
                ),
            }
            for key, body in bad_quizzes.items():
                mock.write_file(
                    f"h1_{key}.html",
                    f"<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>{body}</body></html>",
                )

            mock.write_file(
                "h1_real_slash_sim.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>"
                    "<div data-simulator-engine='word'>"
                    "<button type='button'>Vet / Cursief</button>"
                    "<button type='button'>Kop 1 / Kop 2</button>"
                    "<button type='button'>Controleren / Afronden</button>"
                    "<button type='button'>Hint 💡</button>"
                    "</div></body></html>"
                ),
            )
            mock.write_file(
                "h1_real_icon_sim.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>"
                    "<div data-simulator-engine='excel'>"
                    "<button type='button' style='width:44px;height:44px' aria-label='Zoom in'>+</button>"
                    "<button type='button'>Hint 💡</button>"
                    "<button type='button'>Controleer je antwoord</button>"
                    "</div></body></html>"
                ),
            )

            with self.override_site_root(mock.root):
                for key in bad_quizzes:
                    with self.subTest(h1_bad=key):
                        probe = self.open_page(f"h1_{key}.html")
                        with self.assertRaises(AssertionError):
                            self.assert_no_passive_quiz_only(
                                probe.page, '[data-simulator-engine="word"]'
                            )

                slash_probe = self.open_page("h1_real_slash_sim.html")
                self.assert_no_passive_quiz_only(
                    slash_probe.page, '[data-simulator-engine="word"]'
                )

                icon_probe = self.open_page("h1_real_icon_sim.html")
                self.assert_no_passive_quiz_only(
                    icon_probe.page, '[data-simulator-engine="excel"]'
                )

    def test_41_regression_excel_unary_leading_num_lists_prose_and_quotes_i3_b1(
        self,
    ) -> None:
        # I3-B1 positive: unary-prefixed, leading-numeric, named-range, quoted-string, and escaped-apostrophe formulas
        i3_b1_safe_samples = (
            "<p>Typ <code>=-(A1)*2.5</code> in cel B2.</p>",
            "<p>Typ <code>=-A1*2.5</code> in cel B2.</p>",
            "<p>Typ <code>=-SOM(A1:A5)*2.5</code> in cel B2.</p>",
            "<p>Typ <code>=+A1*2.5</code> in cel B2.</p>",
            "<p>Typ <code>=-(B2 + C2) * 2.5</code> in cel B2.</p>",
            "=--(A1)*2.5",
            "=- (A1) * 2.5",
            "<p>Typ <code>=2.5 * A1</code> in cel B2.</p>",
            "=2.5 * SOM(A1:A5)",
            "=-2.5 * A1",
            "=2.5% * B2",
            "=100 - A1 * 2.5",
            "=(Omzet + Kosten) * 2.5",
            "=SOM(A1:A5) > 10",
            "=ALS(EN(A1 > 1; B1 < 2); 2.5; 3.4)",
            '=ALS(A1="en DigComp 2.5"; 2.5; 3.4)',
            "<p>Typ <code>='Jan''s Blad'!A1 * 2.5</code> in cel C1.</p>",
            "='O''Brien'!$A$1:$A$5 * 3.4",
            "=SOM('Jan''s Blad'!A1:A5) * 2.5",
            "=SOM(Tabel1[Totale omzet]) * 2.5",
        )
        for sample in i3_b1_safe_samples:
            with self.subTest(i3_b1_safe=sample):
                self.assertEqual(find_nvt_digcomp_codes(sample), [])
                self.assert_no_nvt_digcomp_codes(sample)

        # I3-B1 negative: bare unary/numeric, numeric-only ratios, bare paren lists, and prose-swallowing parens
        i3_b1_bad_samples = (
            "DigComp =-2.3",
            "DigComp =-(2.3)",
            "DigComp =(-2.3)",
            "DigComp =+2.3",
            "DigComp = 3.4",
            "=2.3",
            "=-2.3",
            "=2.3/2.5",
            "DigComp =2.3",
            "=A1.2 * 2.5",
            '=2.5 + "A1"',
            "DigComp =(2.3, 2.5)",
            "DigComp =(2.3; 3.4)",
            "DigComp =-(2.3, 2.5)",
            "<p>(voorbeeld: =SOM(A1:A5 en DigComp 2.5)</p>",
            "<p>(tip: =(A1 + B1 en DigComp 2.5)</p>",
            "<p>(voorbeeld: =SOM(A1:A5) en DigComp 2.5)</p>",
            "=2.5 * A1 en DigComp 3.4",
        )
        for sample in i3_b1_bad_samples:
            with self.subTest(i3_b1_bad=sample):
                self.assertGreater(len(find_nvt_digcomp_codes(sample)), 0)
                with self.assertRaises(AssertionError):
                    self.assert_no_nvt_digcomp_codes(sample)

    def test_42_regression_js_lexer_class_property_and_method_i3_b2(self) -> None:
        # I3-B2 negative: `{ class: ... }`, `{ class }`, and `class()` methods MUST NOT corrupt class-body state
        i3_b2_bad_samples = (
            "const btn = { class: 'primary', onClick(url) { fetch(url)\n{ log(); } } };",
            "const attrs = { class: 'btn' }\nfunction load(url) { fetch(url)\n{ log(); } }",
            "const obj = { class() { fetch(url)\n{ log(); } } };",
            "const obj = { class }; function f(url) { fetch(url)\n{ log(); } }",
            "class C { class() { fetch(url)\n{ log(); } } }",
            "class C { static class() { fetch(url)\n{ log(); } } }",
            "class C {\n  class\n  m(url) { fetch(url)\n{ log(); } }\n}",
        )
        for bad_js in i3_b2_bad_samples:
            with self.subTest(i3_b2_bad=bad_js[:60]):
                self.assertGreater(len(find_module_or_local_fetch(bad_js, is_html=False)), 0)
                with self.assertRaises(AssertionError):
                    assert_no_module_or_local_fetch(bad_js, "i3_b2_bad.js")

        # I3-B2 positive: genuine class declarations, extends expressions, object-value & commented class expressions
        i3_b2_safe_samples = (
            "class Store { fetch(k) { return k; } }",
            "class C extends (cond ? A : B) { fetch(k) { return k; } }",
            "class C extends mixin({ a: 1 }) { fetch(k) { return k; } }",
            "const o = { Factory: class { fetch(k) { return k; } } };",
            "const o = { class: class { fetch(k) { return k; } } };",
            "const X = class /* comment */ { fetch(k) { return k; } };",
            "const X = class // comment\n{ fetch(k) { return k; } };",
            "class C { factory = class { fetch(k) { return k; } }; }",
        )
        for safe_js in i3_b2_safe_samples:
            with self.subTest(i3_b2_safe=safe_js[:60]):
                assert_no_module_or_local_fetch(safe_js, "i3_b2_safe.js")

    def test_43_regression_eu_emblem_video_use_and_link_surfaces_n2(self) -> None:
        # N2 extra media/icon surfaces negative: <video poster>, <use>, <link rel=icon|preload as=image>
        n2_media_bad_samples = (
            '<!doctype html><html><body><video poster="assets/eu-flag.png"></video></body></html>',
            '<!doctype html><html><body><video poster="assets/european-union.jpg"></video></body></html>',
            '<!doctype html><html><body><svg><use href="assets/eu-flag.svg#flag"/></svg></body></html>',
            '<!doctype html><html><body><svg><use xlink:href="assets/european-union.svg#flag"/></svg></body></html>',
            '<!doctype html><html><head><link rel="icon" href="assets/eu-flag.png"></head><body></body></html>',
            '<!doctype html><html><head><link rel="shortcut icon" href="assets/european-union.ico"></head><body></body></html>',
            '<!doctype html><html><head><link rel="apple-touch-icon" href="assets/eu-logo.png"></head><body></body></html>',
            '<!doctype html><html><head><link rel="mask-icon" href="assets/eu-emblem.svg"></head><body></body></html>',
            '<!doctype html><html><head><link rel="preload" as="image" href="assets/eu-flag.png"></head><body></body></html>',
            '<!doctype html><html><head><link rel="preload" as="image" imagesrcset="assets/eu-flag.png 2x"></head><body></body></html>',
            (
                '<!doctype html><html><head>'
                '<link rel="preload" as="IMAGE" '
                'imagesrcset="data:image/png;base64,iVBORw0KGgo=, assets/european-union.png 2x">'
                "</head><body></body></html>"
            ),
        )
        for sample in n2_media_bad_samples:
            with self.subTest(n2_media_bad=sample[:75]):
                self.assertGreater(len(find_eu_emblem(sample)), 0)
                with self.assertRaises(AssertionError):
                    self.assert_no_eu_emblem(sample)

        # N2 positive: canonical & license attribution links and benign icon/video/use references MUST PASS
        n2_media_safe_samples = (
            '<!doctype html><html><head><link rel="canonical" href="https://ec.europa.eu/jrc/en/digcomp"></head><body></body></html>',
            '<!doctype html><html><head><link rel="license" href="https://ec.europa.eu/info/legal-notice_en"></head><body></body></html>',
            '<!doctype html><html><head><link rel="icon" href="assets/rocva-icon.svg"></head><body></body></html>',
            '<!doctype html><html><body><video src="assets/intro.mp4" title="Uitleg European Union DigComp 3.0"></video></body></html>',
            '<!doctype html><html><body><svg><use href="assets/rocva-icons.svg#word"/></svg></body></html>',
        )
        for sample in n2_media_safe_samples:
            with self.subTest(n2_media_safe=sample[:75]):
                self.assertEqual(find_eu_emblem(sample), [])
                self.assert_no_eu_emblem(sample)

    def test_44_regression_passive_quiz_conjunctions_and_aria_label_fallback_h1(
        self,
    ) -> None:
        with MockSiteBuilder() as mock:
            mock.build_valid_site(site_marker="H1_ITER4_REGRESSION")
            bad_quizzes = {
                "amp_sole": (
                    "<div data-simulator-engine='word'>"
                    "<p>Klik om af te ronden.</p>"
                    "<button type='button'>Controleren &amp; Afronden</button></div>"
                ),
                "amp_with_radios": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Optie A</label>"
                    "<button type='button'>Controleren &amp; Afronden</button></div>"
                ),
                "dutch_en_with_radios": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Optie A</label>"
                    "<button type='button'>Controleren en Afronden</button>"
                    "<button type='button'>Controleer je antwoord en Ga verder</button></div>"
                ),
                "symbol_aria_label_submit": (
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1'> Optie A</label>"
                    "<button type='button' aria-label='Controleer je antwoord'>✓</button>"
                    "<button type='button' aria-label='Hint tonen'>💡</button></div>"
                ),
                "symbol_aria_label_amp_sole": (
                    "<div data-simulator-engine='word'>"
                    "<button type='button' aria-label='Controleren &amp; Afronden'>→</button></div>"
                ),
            }
            for key, body in bad_quizzes.items():
                mock.write_file(
                    f"h1_i4_{key}.html",
                    f"<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>{body}</body></html>",
                )

            good_sims = {
                "amp_workspace": (
                    "<div data-simulator-engine='word'>"
                    "<button type='button'>Vet &amp; Cursief</button>"
                    "<button type='button'>Controleren &amp; Afronden</button></div>"
                ),
                "en_workspace": (
                    "<div data-simulator-engine='word'>"
                    "<button type='button'>Knippen en plakken</button>"
                    "<button type='button'>Zoeken en vervangen</button>"
                    "<button type='button'>Controleren en Afronden</button></div>"
                ),
                "mixed_en_workspace": (
                    "<div data-simulator-engine='word'>"
                    "<button type='button'>Controleren en tabel invoegen</button></div>"
                ),
                "svg_and_plus_icon_buttons": (
                    "<div data-simulator-engine='word'>"
                    "<button type='button' style='width:44px;height:44px' aria-label='Vet'>"
                    "<svg width='16' height='16'><rect width='16' height='16'/></svg></button>"
                    "<button type='button' style='width:44px;height:44px'>+</button>"
                    "<button type='button' aria-label='Controleer je antwoord'>✓</button></div>"
                ),
            }
            for key, body in good_sims.items():
                mock.write_file(
                    f"h1_i4_ok_{key}.html",
                    f"<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>{body}</body></html>",
                )

            with self.override_site_root(mock.root):
                for key in bad_quizzes:
                    with self.subTest(h1_i4_bad=key):
                        probe = self.open_page(f"h1_i4_{key}.html")
                        with self.assertRaises(AssertionError):
                            self.assert_no_passive_quiz_only(
                                probe.page, '[data-simulator-engine="word"]'
                            )

                for key in good_sims:
                    with self.subTest(h1_i4_ok=key):
                        probe = self.open_page(f"h1_i4_ok_{key}.html")
                        self.assert_no_passive_quiz_only(
                            probe.page, '[data-simulator-engine="word"]'
                        )

    def test_45_regression_js_lexer_debugger_asi_grouped_fetch_h3(self) -> None:
        # H3 negative: debugger/break/continue ASI followed by parenthesized global fetch MUST FAIL
        for bad_js in (
            "debugger\n(window).fetch('./x.json');",
            'debugger\n(globalThis)["fetch"]("./x.json");',
            "while (x) { break\n(window).fetch('./x.json'); }",
            "while (x) { continue\n(self).fetch('./x.json'); }",
        ):
            with self.subTest(h3_i4_bad=bad_js), self.assertRaises(AssertionError):
                assert_no_module_or_local_fetch(bad_js, "h3_i4_bad.js")

        # H3 positive: property-access methods named debugger/break/continue passing (window) MUST PASS
        for safe_js in (
            "obj.debugger(window).fetch('./x.json');",
            "obj.break(window).fetch('./x.json');",
            "obj.continue(window).fetch('./x.json');",
        ):
            with self.subTest(h3_i4_safe=safe_js):
                assert_no_module_or_local_fetch(safe_js, "h3_i4_safe.js")
