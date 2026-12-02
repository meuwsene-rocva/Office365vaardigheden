"""Shared opaque-box E2E test harness for Office 365 Studentvaardigheden (MBO Niveaus 1-4).

Provides canonical curriculum constants, a root-keyed stdlib HTTP static server
with a virtual ``/__e2e_iframe_host__`` Canvas iframe wrapper, a lazily-started
shared Playwright Chromium manager, ``PageProbe`` runtime error listeners,
static HTML/CSS/JS compliance scanners, ``E2ETestCase``, and ``MockSiteBuilder``.

Playwright is imported lazily ONLY when launching Chromium so ``run_e2e.py --list``
never loads Playwright or starts a browser process.
"""

from __future__ import annotations

import atexit
import bisect
import contextlib
import functools
import html
import http.server
import os
import re
import sys
import tempfile
import threading
import types
import unittest
import urllib.parse
from collections.abc import Iterable, Iterator
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path
from typing import TYPE_CHECKING, Any, ClassVar, Self

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e import DEFAULT_REPO_ROOT, ENV_SITE_ROOT

if TYPE_CHECKING:
    from playwright.sync_api import Browser, BrowserContext, Frame, Page, Playwright


# ---------------------------------------------------------------------------
# 1. Canonical Curriculum, Branding, Viewport & Excel Constants (PROJECT.md)
# ---------------------------------------------------------------------------

MBO_LEVELS: tuple[int, ...] = (1, 2, 3, 4)
WEEKS: tuple[int, ...] = (1, 2, 3, 4, 5)
EXAM_WEEK: int = 5
LESSON_DURATION_MINUTES: int = 90
PASS_THRESHOLD_PERCENT: int = 80
STORAGE_PREFIX: str = "o365_mbo_v1_"

CANONICAL_ONDERDELEN: tuple[str, ...] = (
    "word",
    "excel",
    "powerpoint",
    "outlook",
    "onedrive-sharepoint",
    "teams",
    "onenote-forms-planner",
    "veilig-ai",
)

CANONICAL_ONDERDEEL_LABELS: dict[str, str] = {
    "basis": "Basiscursus",
    "word": "Microsoft Word",
    "excel": "Microsoft Excel",
    "powerpoint": "Microsoft PowerPoint",
    "outlook": "Microsoft Outlook",
    "onedrive-sharepoint": "OneDrive & SharePoint",
    "teams": "Microsoft Teams",
    "onenote-forms-planner": "OneNote, Forms & Planner",
    "veilig-ai": "Veilig Werken, AVG & Copilot (AI)",
}

ALL_ENGINES: tuple[str, ...] = (
    "word",
    "excel",
    "powerpoint",
    "outlook",
    "onedrive",
    "teams",
    "productivity",
    "security-ai",
)

ONDERDEEL_TO_ENGINE: dict[str, str] = {
    "word": "word",
    "excel": "excel",
    "powerpoint": "powerpoint",
    "outlook": "outlook",
    "onedrive-sharepoint": "onedrive",
    "teams": "teams",
    "onenote-forms-planner": "productivity",
    "veilig-ai": "security-ai",
}

N1_LESSON_ENGINES: dict[str, tuple[str, ...]] = {
    "n1-basis-w1": ("onedrive",),
    "n1-basis-w2": ("outlook",),
    "n1-basis-w3": ("word",),
    "n1-basis-w4": ("teams",),
    "n1-basis-w5": ("excel", "powerpoint"),
}

ENGINE_SCRIPTS: dict[str, tuple[str, ...]] = {
    "word": ("js/engines/engine-word.js",),
    "excel": ("js/engines/excel-formula.js", "js/engines/engine-excel.js"),
    "powerpoint": ("js/engines/engine-powerpoint.js",),
    "outlook": ("js/engines/engine-outlook.js",),
    "onedrive": ("js/engines/engine-onedrive.js",),
    "teams": ("js/engines/engine-teams.js",),
    "productivity": ("js/engines/engine-productivity.js",),
    "security-ai": ("js/engines/engine-security-ai.js",),
}

ENGINE_CSS: dict[str, str] = {
    "word": "css/engines-office.css",
    "excel": "css/engines-office.css",
    "powerpoint": "css/engines-office.css",
    "outlook": "css/engines-office.css",
    "onedrive": "css/engines-collab.css",
    "teams": "css/engines-collab.css",
    "productivity": "css/engines-collab.css",
    "security-ai": "css/engines-collab.css",
}

HUB_PAGES: tuple[str, ...] = ("index.html", "les.html", "docent.html", "embed.html")

ALL_LESSON_IDS: tuple[str, ...] = tuple(
    [f"n1-basis-w{w}" for w in WEEKS]
    + [
        f"n{level}-{slug}-w{w}"
        for level in (2, 3, 4)
        for slug in CANONICAL_ONDERDELEN
        for w in WEEKS
    ]
)

LESSON_ID_TO_LOCKED_PATH: dict[str, str] = {
    **{f"n1-basis-w{w}": f"lessen/niveau-1/week-{w}.html" for w in WEEKS},
    **{
        f"n{level}-{slug}-w{w}": f"lessen/niveau-{level}/{slug}/week-{w}.html"
        for level in (2, 3, 4)
        for slug in CANONICAL_ONDERDELEN
        for w in WEEKS
    },
}

LOCKED_HTML_PATHS: tuple[str, ...] = tuple(
    LESSON_ID_TO_LOCKED_PATH[lid] for lid in ALL_LESSON_IDS
)

LOCKED_PATH_TO_LESSON_ID: dict[str, str] = {
    path: lid for lid, path in LESSON_ID_TO_LOCKED_PATH.items()
}

LESSON_ID_TO_ENGINES: dict[str, tuple[str, ...]] = {
    **N1_LESSON_ENGINES,
    **{
        f"n{level}-{slug}-w{w}": (ONDERDEEL_TO_ENGINE[slug],)
        for level in (2, 3, 4)
        for slug in CANONICAL_ONDERDELEN
        for w in WEEKS
    },
}

EXAM_LESSON_IDS: tuple[str, ...] = tuple(
    lid for lid in ALL_LESSON_IDS if lid.endswith(f"-w{EXAM_WEEK}")
)

MODULE_DATA_FILES: tuple[str, ...] = tuple(
    ["js/data/n1-basiscursus.js"]
    + [
        f"js/data/n{level}-{slug}.js"
        for level in (2, 3, 4)
        for slug in CANONICAL_ONDERDELEN
    ]
)

NVT_DIGCOMP_CODES: frozenset[str] = frozenset({"2.3", "2.5", "3.4", "4.3"})

ACTIVE_DIGCOMP_CODES: frozenset[str] = frozenset(
    {
        "1.1",
        "1.2",
        "1.3",
        "2.1",
        "2.2",
        "2.4",
        "2.6",
        "3.1",
        "3.2",
        "3.3",
        "4.1",
        "4.2",
        "4.4",
        "5.1",
        "5.2",
        "5.3",
        "5.4",
    }
)

ROC_COLORS: dict[str, str] = {
    "red": "#ED1A3B",
    "red_hover": "#D01230",
    "red_active": "#B20D27",
    "red_soft": "#FEF1F3",
    "anthracite": "#1B1918",
    "charcoal": "#1E252D",
    "bg": "#F4F5F7",
    "surface": "#FFFFFF",
    "success": "#0D8A52",
}

ROC_PRIMARY_COLORS: tuple[str, ...] = ("#ED1A3B", "#1B1918", "#F4F5F7")

APP_ACCENT_COLORS: dict[str, str] = {
    "word": "#185ABD",
    "excel": "#107C41",
    "powerpoint": "#C43E1C",
    "outlook": "#0078D4",
    "onedrive": "#038387",
    "teams": "#5B5FC7",
    "productivity": "#7719AA",
    "security-ai": "#6B21A8",
}

VIEWPORTS: dict[str, dict[str, int]] = {
    "desktop": {"width": 1280, "height": 800},
    "canvas": {"width": 1024, "height": 760},
    "tablet": {"width": 768, "height": 1024},
    "mobile": {"width": 375, "height": 812},
}

PLACEHOLDER_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("TODO", re.compile(r"(?-i:\bTODO\b)|(?i:\btodo\s*:)")),
    ("TBD", re.compile(r"\bTBD\b", re.IGNORECASE)),
    ("FIXME", re.compile(r"\bFIXME\b", re.IGNORECASE)),
    ("Lorem ipsum", re.compile(r"\blorem\s+ipsum\b", re.IGNORECASE)),
    (
        "placeholder",
        re.compile(r"(?<![:\-.\w])placeholder(?![\w\-])(?!\s*[=:])", re.IGNORECASE),
    ),
    ("coming soon", re.compile(r"\bcoming\s+soon\b", re.IGNORECASE)),
    ("nog in te vullen", re.compile(r"\bnog\s+in\s+te\s+vullen\b", re.IGNORECASE)),
    ("stub", re.compile(r"\bstub\b", re.IGNORECASE)),
    ("XXX", re.compile(r"\bXXX\b")),
)

_VISIBLE_PLACEHOLDER_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = tuple(
    (
        label,
        re.compile(r"(?<![:\-.\w])placeholder(?![\w\-])(?!\s*=)", re.IGNORECASE)
        if label == "placeholder"
        else pattern,
    )
    for label, pattern in PLACEHOLDER_PATTERNS
)

EXCEL_ERROR_CODES: frozenset[str] = frozenset(
    {"#NAAM?", "#WAARDE!", "#VERW!", "#DEEL/0!", "#N/B"}
)

EXCEL_NL_TO_CANONICAL: dict[str, str] = {
    "SOM": "SUM",
    "GEMIDDELDE": "AVERAGE",
    "ALS": "IF",
    "AANTAL": "COUNT",
    "AANTALARG": "COUNTA",
    "AANTAL.LEEG": "COUNTBLANK",
    "AANTAL.ALS": "COUNTIF",
    "AANTAL.ALS.VOORWAARDEN": "COUNTIFS",
    "SOM.ALS": "SUMIF",
    "SOM.ALS.VOORWAARDEN": "SUMIFS",
    "GEMIDDELDE.ALS": "AVERAGEIF",
    "ALS.VOORWAARDEN": "IFS",
    "EN": "AND",
    "OF": "OR",
    "NIET": "NOT",
    "VERT.ZOEKEN": "VLOOKUP",
    "X.ZOEKEN": "XLOOKUP",
    "INDEX": "INDEX",
    "VERGELIJKEN": "MATCH",
    "LINKS": "LEFT",
    "RECHTS": "RIGHT",
    "DEEL": "MID",
    "HOOFDLETTERS": "UPPER",
    "KLEINE.LETTERS": "LOWER",
    "LENGTE": "LEN",
    "TEKST.SAMENV": "CONCAT",
    "TEKST.COMBINEREN": "TEXTJOIN",
    "UNIEK": "UNIQUE",
    "SORTEREN": "SORT",
    "FILTER": "FILTER",
    "VANDAAG": "TODAY",
    "AFRONDEN": "ROUND",
    "BET": "PMT",
    "MIN": "MIN",
    "MAX": "MAX",
}

# Import-time structural invariants so constant drift fails immediately.
if len(CANONICAL_ONDERDELEN) != 8:
    raise RuntimeError("CANONICAL_ONDERDELEN must have exactly 8 slugs")
if len(ALL_ENGINES) != 8:
    raise RuntimeError("ALL_ENGINES must have exactly 8 simulator engines")
if len(ALL_LESSON_IDS) != 125 or len(set(ALL_LESSON_IDS)) != 125:
    raise RuntimeError("ALL_LESSON_IDS must contain 125 unique canonical IDs")
if len(LOCKED_HTML_PATHS) != 125 or len(set(LOCKED_HTML_PATHS)) != 125:
    raise RuntimeError("LOCKED_HTML_PATHS must contain 125 unique paths")
if len(LESSON_ID_TO_LOCKED_PATH) != 125 or len(LOCKED_PATH_TO_LESSON_ID) != 125:
    raise RuntimeError("Lesson ID <-> locked path mappings must be 125-entry bijections")
if len(LESSON_ID_TO_ENGINES) != 125:
    raise RuntimeError("LESSON_ID_TO_ENGINES must cover all 125 lessons")
if len(EXAM_LESSON_IDS) != 25:
    raise RuntimeError("EXAM_LESSON_IDS must contain exactly 25 Week-5 exam IDs")
if len(MODULE_DATA_FILES) != 25:
    raise RuntimeError("MODULE_DATA_FILES must contain exactly 25 data packs")
if len(NVT_DIGCOMP_CODES) != 4 or len(ACTIVE_DIGCOMP_CODES) != 17:
    raise RuntimeError("DigComp code partitions must contain 4 nvt + 17 active codes")
if NVT_DIGCOMP_CODES & ACTIVE_DIGCOMP_CODES:
    raise RuntimeError("NVT_DIGCOMP_CODES and ACTIVE_DIGCOMP_CODES must be disjoint")


_LESSON_ID_RE = re.compile(r"^n([1-4])-([a-z-]+)-w([1-5])$")
_HEX_COLOR_RE = re.compile(r"^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")


def parse_lesson_id(lesson_id: str) -> tuple[int, str, int]:
    """Parse and validate a canonical lesson ID into ``(level, onderdeel_slug, week)``."""
    match = _LESSON_ID_RE.match(lesson_id.strip())
    if not match:
        raise ValueError(f"Invalid canonical lesson ID: {lesson_id!r}")
    level = int(match.group(1))
    slug = match.group(2)
    week = int(match.group(3))
    if level == 1:
        if slug != "basis":
            raise ValueError(
                f"Niveau 1 lesson ID must use 'basis' slug, got {lesson_id!r}"
            )
    elif slug not in CANONICAL_ONDERDELEN:
        raise ValueError(
            f"Unknown onderdeel slug {slug!r} in lesson ID {lesson_id!r}"
        )
    return level, slug, week


def expected_data_root(lesson_id: str) -> str:
    """Return expected relative ``data-root`` attribute for a locked lesson HTML file."""
    level, _, _ = parse_lesson_id(lesson_id)
    return "../../" if level == 1 else "../../../"


def hex_to_rgb(hex_str: str) -> str:
    """Convert ``#RGB`` or ``#RRGGBB`` hex color to browser ``rgb(r, g, b)`` string."""
    match = _HEX_COLOR_RE.match(hex_str.strip())
    if not match:
        raise ValueError(f"Invalid hex color string: {hex_str!r}")
    digits = match.group(1)
    if len(digits) == 3:
        digits = "".join(ch * 2 for ch in digits)
    r = int(digits[0:2], 16)
    g = int(digits[2:4], 16)
    b = int(digits[4:6], 16)
    return f"rgb({r}, {g}, {b})"


# ---------------------------------------------------------------------------
# 2. Dynamic Site Root Resolution & Root-Keyed StaticSiteServer
# ---------------------------------------------------------------------------


def get_site_root() -> Path:
    """Resolve the active site root dynamically from ``O365_E2E_ROOT`` or repo root."""
    raw = os.environ.get(ENV_SITE_ROOT, "").strip()
    if raw:
        return Path(raw).expanduser().resolve()
    return DEFAULT_REPO_ROOT.resolve()


site_root = get_site_root


@contextlib.contextmanager
def override_site_root(
    root_dir: Path | str,
    *,
    stop_server_on_exit: bool = True,
) -> Iterator[Path]:
    """Temporarily point ``O365_E2E_ROOT`` at ``root_dir`` and restore cleanly on exit."""
    resolved = Path(root_dir).expanduser().resolve()
    if not resolved.is_dir():
        raise FileNotFoundError(f"Override site root does not exist: {resolved}")
    previous = os.environ.get(ENV_SITE_ROOT)
    os.environ[ENV_SITE_ROOT] = str(resolved)
    try:
        yield resolved
    finally:
        if previous is None:
            os.environ.pop(ENV_SITE_ROOT, None)
        else:
            os.environ[ENV_SITE_ROOT] = previous
        if stop_server_on_exit:
            stop_server_for_root(resolved)


def _build_iframe_host_html(src: str, *, sandbox_storage: bool) -> bytes:
    """Render virtual Canvas-style iframe host HTML without touching disk."""
    safe_src = html.escape(src, quote=True)
    sandbox_attr = (
        ' sandbox="allow-scripts allow-forms allow-modals"' if sandbox_storage else ""
    )
    doc = (
        "<!doctype html><html lang='nl'><head><meta charset='utf-8'>"
        "<title>E2E Iframe Host</title>"
        "<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;}"
        "iframe{border:0;width:100%;height:100%;display:block;}</style>"
        "</head><body>"
        f'<iframe id="e2e-host-iframe" name="e2e-host-iframe" src="{safe_src}"'
        f"{sandbox_attr}></iframe>"
        "</body></html>"
    )
    return doc.encode("utf-8")


class _QuietThreadingHTTPServer(http.server.ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request: Any, client_address: Any) -> None:
        exc = sys.exc_info()[1]
        if isinstance(exc, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
            return
        super().handle_error(request, client_address)


class _QuietStaticHandler(http.server.SimpleHTTPRequestHandler):
    """Quiet HTTP/1.0 static handler with ``Cache-Control: no-store`` and virtual iframe host."""

    protocol_version = "HTTP/1.0"

    def log_message(self, format: str, *args: object) -> None:
        return

    def guess_type(self, path: str | os.PathLike[str]) -> str:
        ctype = super().guess_type(path)
        lower = ctype.lower()
        if ";" not in lower and lower in {
            "text/html",
            "text/css",
            "text/javascript",
            "application/javascript",
            "application/x-javascript",
        }:
            return f"{ctype}; charset=utf-8"
        return ctype

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _serve_virtual_iframe_host(self, *, head_only: bool) -> bool:
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path != "/__e2e_iframe_host__":
            return False
        qs = urllib.parse.parse_qs(parsed.query, keep_blank_values=True)
        src = qs.get("src", ["index.html"])[0]
        sandbox_raw = qs.get("sandbox_storage", ["0"])[0].strip().lower()
        sandbox_storage = sandbox_raw in {"1", "true", "yes"}
        body = _build_iframe_host_html(src, sandbox_storage=sandbox_storage)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if not head_only:
            self.wfile.write(body)
        return True

    def do_GET(self) -> None:
        if not self._serve_virtual_iframe_host(head_only=False):
            super().do_GET()

    def do_HEAD(self) -> None:
        if not self._serve_virtual_iframe_host(head_only=True):
            super().do_HEAD()


class StaticSiteServer:
    """Background stdlib HTTP server bound to ``127.0.0.1:0`` for a static site root."""

    def __init__(self, root_dir: Path | str) -> None:
        self.root_dir: Path = Path(root_dir).expanduser().resolve()
        self._httpd: _QuietThreadingHTTPServer | None = None
        self._thread: threading.Thread | None = None
        self._port: int | None = None

    @property
    def is_running(self) -> bool:
        return (
            self._httpd is not None
            and self._thread is not None
            and self._thread.is_alive()
        )

    @property
    def port(self) -> int:
        if self._port is None or not self.is_running:
            raise RuntimeError("StaticSiteServer is not running; call start() first")
        return self._port

    @property
    def base_url(self) -> str:
        return f"http://127.0.0.1:{self.port}"

    def start(self) -> StaticSiteServer:
        if self.is_running:
            return self
        if not self.root_dir.is_dir():
            raise FileNotFoundError(
                f"StaticSiteServer root directory does not exist: {self.root_dir}"
            )
        handler_factory = functools.partial(
            _QuietStaticHandler, directory=str(self.root_dir)
        )
        httpd = _QuietThreadingHTTPServer(("127.0.0.1", 0), handler_factory)
        self._port = int(httpd.server_address[1])
        self._httpd = httpd
        thread = threading.Thread(
            target=httpd.serve_forever,
            kwargs={"poll_interval": 0.05},
            name=f"o365-e2e-http-{self._port}",
            daemon=True,
        )
        thread.start()
        self._thread = thread
        return self

    def stop(self) -> None:
        httpd = self._httpd
        thread = self._thread
        self._httpd = None
        self._thread = None
        self._port = None
        if httpd is not None:
            with contextlib.suppress(OSError):
                httpd.shutdown()
            with contextlib.suppress(OSError):
                httpd.server_close()
        if thread is not None and thread.is_alive():
            thread.join(timeout=5.0)

    def url_for(self, rel_path: str, query: str = "") -> str:
        clean_path = rel_path.lstrip("/")
        url = f"{self.base_url}/{clean_path}" if clean_path else f"{self.base_url}/"
        clean_query = query.lstrip("?&")
        if clean_query:
            sep = "&" if "?" in url else "?"
            url = f"{url}{sep}{clean_query}"
        return url

    def __enter__(self) -> Self:
        return self.start()

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc: BaseException | None,
        tb: types.TracebackType | None,
    ) -> None:
        self.stop()


_SERVER_LOCK = threading.Lock()
_SERVERS_BY_ROOT: dict[Path, StaticSiteServer] = {}


def get_shared_server(root_dir: Path | str | None = None) -> StaticSiteServer:
    """Return a running ``StaticSiteServer`` cached per resolved ``root_dir``."""
    resolved = (
        Path(root_dir).expanduser().resolve() if root_dir is not None else get_site_root()
    )
    if not resolved.is_dir():
        raise FileNotFoundError(f"Site root directory does not exist: {resolved}")
    with _SERVER_LOCK:
        existing = _SERVERS_BY_ROOT.get(resolved)
        if existing is not None and existing.is_running:
            return existing
        server = StaticSiteServer(resolved).start()
        _SERVERS_BY_ROOT[resolved] = server
        return server


def stop_server_for_root(root_dir: Path | str) -> None:
    """Stop and evict the cached ``StaticSiteServer`` for ``root_dir`` if present."""
    resolved = Path(root_dir).expanduser().resolve()
    with _SERVER_LOCK:
        server = _SERVERS_BY_ROOT.pop(resolved, None)
    if server is not None:
        server.stop()


def stop_all_servers() -> None:
    """Stop and evict every cached ``StaticSiteServer`` across all roots."""
    with _SERVER_LOCK:
        servers = list(_SERVERS_BY_ROOT.values())
        _SERVERS_BY_ROOT.clear()
    for server in servers:
        server.stop()


# ---------------------------------------------------------------------------
# 3. Shared Playwright Chromium Manager & PageProbe
# ---------------------------------------------------------------------------

_BLOCK_STORAGE_INIT_SCRIPT: str = """
(() => {
    const deny = () => {
        throw new DOMException('Blocked by E2E harness', 'SecurityError');
    };
    Object.defineProperty(window, 'localStorage', {
        configurable: true,
        enumerable: true,
        get: deny,
    });
    Object.defineProperty(window, 'sessionStorage', {
        configurable: true,
        enumerable: true,
        get: deny,
    });
})();
"""

PRINT_STUB_INIT_SCRIPT: str = """
(() => {
    window.__o365PrintCalls = 0;
    window.print = () => {
        window.__o365PrintCalls += 1;
    };
})();
"""

_EXTERNAL_ROUTE_RE = re.compile(r"^https?://", re.IGNORECASE)
_LOOPBACK_HOSTS = frozenset({"127.0.0.1", "localhost", "::1"})


def _is_external_request_url(url: str) -> bool:
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme.lower() not in {"http", "https"}:
        return False
    hostname = (parsed.hostname or "").lower()
    return hostname not in _LOOPBACK_HOSTS


def _resolve_viewport(viewport: str | dict[str, int]) -> dict[str, int]:
    if isinstance(viewport, str):
        if viewport not in VIEWPORTS:
            raise ValueError(
                f"Unknown viewport {viewport!r}; expected one of {sorted(VIEWPORTS)}"
            )
        spec = VIEWPORTS[viewport]
        return {"width": int(spec["width"]), "height": int(spec["height"])}
    if "width" not in viewport or "height" not in viewport:
        raise ValueError(f"Viewport dict must contain 'width' and 'height': {viewport!r}")
    return {"width": int(viewport["width"]), "height": int(viewport["height"])}


@dataclass
class PageProbe:
    """Container pairing an isolated Playwright page/context with captured runtime errors."""

    page: Page
    context: BrowserContext
    url: str
    response_status: int | None = None
    console_errors: list[str] = field(default_factory=list)
    page_errors: list[str] = field(default_factory=list)
    failed_requests: list[str] = field(default_factory=list)
    http_errors: list[tuple[int, str]] = field(default_factory=list)
    external_requests: list[str] = field(default_factory=list)
    _closed: bool = field(default=False, repr=False)

    @property
    def status(self) -> int | None:
        return self.response_status

    @property
    def request_failures(self) -> list[str]:
        return self.failed_requests

    def has_errors(self) -> bool:
        return bool(
            self.console_errors
            or self.page_errors
            or self.failed_requests
            or self.http_errors
            or self.external_requests
        )

    def clear_errors(self) -> None:
        self.console_errors.clear()
        self.page_errors.clear()
        self.failed_requests.clear()
        self.http_errors.clear()
        self.external_requests.clear()

    def close(self) -> None:
        if self._closed:
            return
        self._closed = True
        with contextlib.suppress(Exception):
            self.page.close()
        with contextlib.suppress(Exception):
            self.context.close()

    def __enter__(self) -> Self:
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc: BaseException | None,
        tb: types.TracebackType | None,
    ) -> None:
        self.close()


class BrowserManager:
    """Lazily-started process-shared headless Chromium instance with per-test contexts."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._playwright: Playwright | None = None
        self._browser: Browser | None = None

    @property
    def is_running(self) -> bool:
        return self._browser is not None and self._browser.is_connected()

    def ensure_browser(self) -> Browser:
        needs_close = False
        with self._lock:
            if self._browser is not None and self._browser.is_connected():
                return self._browser
            if self._browser is not None or self._playwright is not None:
                needs_close = True
        if needs_close:
            self.close()
        with self._lock:
            if self._browser is not None and self._browser.is_connected():
                return self._browser
            from playwright.sync_api import sync_playwright

            pw = sync_playwright().start()
            try:
                browser = pw.chromium.launch(headless=True)
            except Exception:
                with contextlib.suppress(Exception):
                    pw.stop()
                raise
            self._playwright = pw
            self._browser = browser
            return browser

    def open_url(
        self,
        url: str,
        *,
        viewport: str | dict[str, int] = "desktop",
        expect_ok: bool = True,
        block_local_storage: bool = False,
        init_script: str | None = None,
        wait_until: str = "load",
        timeout_ms: int = 10000,
    ) -> PageProbe:
        from playwright.sync_api import Error as PlaywrightError

        vp = _resolve_viewport(viewport)
        browser = self.ensure_browser()
        context = browser.new_context(viewport=vp)
        if block_local_storage:
            context.add_init_script(_BLOCK_STORAGE_INIT_SCRIPT)
        if init_script:
            context.add_init_script(init_script)

        page = context.new_page()
        page.set_default_timeout(timeout_ms)
        probe = PageProbe(page=page, context=context, url=url)

        def _handle_route(route: Any) -> None:
            req_url = route.request.url
            if _is_external_request_url(req_url):
                if req_url not in probe.external_requests:
                    probe.external_requests.append(req_url)
                with contextlib.suppress(PlaywrightError):
                    route.abort("blockedbyclient")
                return
            with contextlib.suppress(PlaywrightError):
                route.continue_()

        context.route(_EXTERNAL_ROUTE_RE, _handle_route)

        def _on_console(msg: Any) -> None:
            if msg.type == "error":
                probe.console_errors.append(msg.text)

        def _on_pageerror(exc: Any) -> None:
            name = getattr(exc, "name", "") or ""
            msg = getattr(exc, "message", "") or str(exc)
            entry = f"{name}: {msg}" if name and not msg.startswith(name) else msg
            probe.page_errors.append(entry)

        def _on_requestfailed(req: Any) -> None:
            reason = req.failure or "unknown"
            probe.failed_requests.append(f"{req.url} ({reason})")

        def _on_response(resp: Any) -> None:
            if resp.status >= 400:
                probe.http_errors.append((int(resp.status), resp.url))

        def _on_request(req: Any) -> None:
            if _is_external_request_url(req.url) and req.url not in probe.external_requests:
                probe.external_requests.append(req.url)

        page.on("console", _on_console)
        page.on("pageerror", _on_pageerror)
        page.on("requestfailed", _on_requestfailed)
        page.on("response", _on_response)
        page.on("request", _on_request)

        try:
            response = page.goto(url, wait_until=wait_until, timeout=timeout_ms)
        except PlaywrightError as exc:
            if expect_ok:
                probe.close()
                raise AssertionError(
                    f"Navigation failed for {url}: {exc}"
                ) from exc
            probe.failed_requests.append(f"{url} ({exc})")
            return probe

        probe.response_status = int(response.status) if response is not None else None

        if expect_ok:
            is_file_scheme = url.lower().startswith("file:")
            if is_file_scheme:
                ok = probe.response_status in (None, 0, 200)
            else:
                ok = probe.response_status is not None and 200 <= probe.response_status < 400
            if not ok:
                status = probe.response_status
                probe.close()
                raise AssertionError(
                    f"Expected OK response for {url}, got status {status}"
                )

        return probe

    def close(self) -> None:
        with self._lock:
            browser = self._browser
            pw = self._playwright
            self._browser = None
            self._playwright = None
        if browser is not None:
            with contextlib.suppress(Exception):
                browser.close()
        if pw is not None:
            with contextlib.suppress(Exception):
                pw.stop()


BrowserSession = BrowserManager

_BROWSER_MANAGER = BrowserManager()


def get_browser_manager() -> BrowserManager:
    """Return the process-wide shared ``BrowserManager`` singleton."""
    return _BROWSER_MANAGER


def shutdown_shared_resources() -> None:
    """Idempotently close shared Chromium browser and stop every cached HTTP server."""
    _BROWSER_MANAGER.close()
    stop_all_servers()


atexit.register(shutdown_shared_resources)


# ---------------------------------------------------------------------------
# 4. Stdlib HTML Parser & Pure Static Compliance Scanners
# ---------------------------------------------------------------------------

VOID_ELEMENTS: frozenset[str] = frozenset(
    {
        "area",
        "base",
        "br",
        "col",
        "embed",
        "hr",
        "img",
        "input",
        "link",
        "meta",
        "param",
        "source",
        "track",
        "wbr",
    }
)
_MEDIA_TAGS: frozenset[str] = frozenset(
    {"audio", "video", "source", "object", "embed", "track", "picture", "image", "use"}
)
_LANDMARK_TAGS: frozenset[str] = frozenset(
    {"header", "nav", "main", "footer", "aside", "section", "article"}
)
_LANDMARK_ROLES: frozenset[str] = frozenset(
    {"main", "navigation", "banner", "contentinfo", "complementary"}
)
_NON_VISIBLE_TEXT_TAGS: frozenset[str] = frozenset(
    {"script", "style", "noscript", "template", "title"}
)
_HEADING_TAGS: frozenset[str] = frozenset({"h1", "h2", "h3", "h4", "h5", "h6"})
_TEXT_SEPARATOR_TAGS: frozenset[str] = frozenset(
    {
        "p",
        "div",
        "li",
        "td",
        "th",
        "tr",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "br",
        "hr",
        "section",
        "article",
        "header",
        "footer",
        "nav",
        "main",
        "aside",
        "blockquote",
        "pre",
        "dt",
        "dd",
        "figcaption",
        "option",
        "button",
        "label",
        "span",
        "a",
        "summary",
        "caption",
        "legend",
        "dl",
        "ul",
        "ol",
        "table",
        "thead",
        "tbody",
        "tfoot",
        "form",
        "fieldset",
        "figure",
        "details",
        "svg",
    }
)


@dataclass(frozen=True)
class TagInfo:
    """Immutable metadata record for a parsed HTML start tag."""

    tag: str
    attrs: dict[str, str | None]
    lineno: int
    is_self_closing: bool = False
    text: str = ""


@dataclass(frozen=True)
class SvgInfo:
    """Summary of an inline ``<svg>`` block for branding and EU emblem checks."""

    lineno: int
    attrs: dict[str, str | None]
    title_text: str
    color_values: tuple[str, ...]
    star_shape_count: int


@dataclass
class ParsedHTML:
    """Structured stdlib ``html.parser`` representation of an HTML document."""

    html_attrs: dict[str, str | None] = field(default_factory=dict)
    body_attrs: dict[str, str | None] = field(default_factory=dict)
    title: str = ""
    tags: list[TagInfo] = field(default_factory=list)
    scripts: list[TagInfo] = field(default_factory=list)
    styles: list[TagInfo] = field(default_factory=list)
    links: list[TagInfo] = field(default_factory=list)
    imgs: list[TagInfo] = field(default_factory=list)
    iframes: list[TagInfo] = field(default_factory=list)
    anchors: list[TagInfo] = field(default_factory=list)
    svgs: list[TagInfo] = field(default_factory=list)
    svg_details: list[SvgInfo] = field(default_factory=list)
    media: list[TagInfo] = field(default_factory=list)
    ids: list[str] = field(default_factory=list)
    landmarks: set[str] = field(default_factory=set)
    headings: list[tuple[str, str]] = field(default_factory=list)
    comments: list[tuple[int, str]] = field(default_factory=list)
    inline_style_attrs: list[tuple[int, str, str]] = field(default_factory=list)
    visible_text: str = ""
    textarea_texts: list[str] = field(default_factory=list)

    @property
    def lang(self) -> str | None:
        raw = self.html_attrs.get("lang")
        return raw.strip() if raw and raw.strip() else None

    @property
    def has_module_script(self) -> bool:
        return any(
            (s.attrs.get("type") or "").strip().lower() == "module"
            for s in self.scripts
        )

    @property
    def stylesheets(self) -> list[TagInfo]:
        return [
            ln
            for ln in self.links
            if "stylesheet" in (ln.attrs.get("rel") or "").lower().split()
        ]


class _PendingTagRecord:
    def __init__(
        self,
        index: int,
        tag: str,
        attrs: dict[str, str | None],
        lineno: int,
        *,
        is_self_closing: bool = False,
    ) -> None:
        self.index = index
        self.tag = tag
        self.attrs = attrs
        self.lineno = lineno
        self.is_self_closing = is_self_closing
        self.text_parts: list[str] = []


class _PendingSvgRecord:
    def __init__(self, lineno: int, attrs: dict[str, str | None]) -> None:
        self.lineno = lineno
        self.attrs = attrs
        self.title_parts: list[str] = []
        self.style_parts: list[str] = []
        self.color_values: list[str] = []
        self.star_shape_count: int = 0
        self.in_title: bool = False
        self.in_style: bool = False


class _O365HTMLParser(HTMLParser):
    """Stdlib HTMLParser with ``<textarea>`` RCDATA suppression and void handling."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.html_attrs: dict[str, str | None] = {}
        self.body_attrs: dict[str, str | None] = {}
        self.title_parts: list[str] = []
        self.records: list[_PendingTagRecord] = []
        self.ids: list[str] = []
        self.landmarks: set[str] = set()
        self.headings: list[tuple[str, str]] = []
        self.comments: list[tuple[int, str]] = []
        self.inline_style_attrs: list[tuple[int, str, str]] = []
        self.visible_parts: list[str] = []
        self.textarea_texts: list[str] = []
        self.svg_details: list[SvgInfo] = []

        self._open_stack: list[str] = []
        self._in_textarea: bool = False
        self._textarea_parts: list[str] = []
        self._non_visible_depth: int = 0
        self._in_title: bool = False
        self._capture_stack: list[_PendingTagRecord] = []
        self._heading_stack: list[tuple[str, list[str]]] = []
        self._svg_stack: list[_PendingSvgRecord] = []

    def _append_text_separator(self) -> None:
        if self._non_visible_depth == 0 and not self._in_textarea:
            self.visible_parts.append(" ")
            if self._heading_stack:
                self._heading_stack[-1][1].append(" ")

    def _record_tag(
        self,
        tag: str,
        attrs_list: list[tuple[str, str | None]],
        *,
        is_self_closing: bool,
    ) -> None:
        lower = tag.lower()
        if self._in_textarea:
            raw_start = self.get_starttag_text()
            if raw_start:
                self._textarea_parts.append(raw_start)
            return

        if lower in _TEXT_SEPARATOR_TAGS:
            self._append_text_separator()

        lineno = self.getpos()[0]
        attrs: dict[str, str | None] = {}
        for key, value in attrs_list:
            attrs[key.lower()] = value

        rec = _PendingTagRecord(
            index=len(self.records),
            tag=lower,
            attrs=attrs,
            lineno=lineno,
            is_self_closing=is_self_closing,
        )
        self.records.append(rec)

        if lower == "html" and not self.html_attrs:
            self.html_attrs = dict(attrs)
        elif lower == "body" and not self.body_attrs:
            self.body_attrs = dict(attrs)

        el_id = attrs.get("id")
        if el_id:
            self.ids.append(el_id)

        if lower in _LANDMARK_TAGS:
            self.landmarks.add(lower)
        role = (attrs.get("role") or "").strip().lower()
        if role in _LANDMARK_ROLES:
            self.landmarks.add(f"role:{role}")

        style_val = attrs.get("style")
        if style_val:
            self.inline_style_attrs.append((lineno, lower, style_val))

        if lower == "svg":
            svg_rec = _PendingSvgRecord(lineno=lineno, attrs=dict(attrs))
            for col_attr in ("fill", "stroke", "style"):
                val = attrs.get(col_attr)
                if val:
                    svg_rec.color_values.append(val)
            if is_self_closing:
                self.svg_details.append(
                    SvgInfo(
                        lineno=svg_rec.lineno,
                        attrs=svg_rec.attrs,
                        title_text="",
                        color_values=tuple(svg_rec.color_values),
                        star_shape_count=0,
                    )
                )
            else:
                self._svg_stack.append(svg_rec)
        elif self._svg_stack:
            active_svg = self._svg_stack[-1]
            for col_attr in ("fill", "stroke", "style"):
                val = attrs.get(col_attr)
                if val:
                    active_svg.color_values.append(val)
            if lower in {"polygon", "path", "use"}:
                active_svg.star_shape_count += 1
            if lower == "title" and not is_self_closing:
                active_svg.in_title = True
            elif lower == "style" and not is_self_closing:
                active_svg.in_style = True

        if is_self_closing or lower in VOID_ELEMENTS:
            return

        self._open_stack.append(lower)

        if lower == "textarea":
            self._in_textarea = True
            self._textarea_parts = []
            return

        if lower in _NON_VISIBLE_TEXT_TAGS:
            self._non_visible_depth += 1
            if lower == "title" and not self._svg_stack:
                self._in_title = True

        if lower in {"script", "style", "a", "svg"}:
            self._capture_stack.append(rec)

        if lower in _HEADING_TAGS:
            self._heading_stack.append((lower, []))

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._record_tag(tag, attrs, is_self_closing=False)

    def handle_startendtag(
        self, tag: str, attrs: list[tuple[str, str | None]]
    ) -> None:
        self._record_tag(tag, attrs, is_self_closing=True)

    def handle_endtag(self, tag: str) -> None:
        lower = tag.lower()
        if self._in_textarea:
            if lower == "textarea":
                self.textarea_texts.append("".join(self._textarea_parts))
                self._textarea_parts = []
                self._in_textarea = False
                if self._open_stack and self._open_stack[-1] == "textarea":
                    self._open_stack.pop()
            else:
                self._textarea_parts.append(f"</{tag}>")
            return

        if lower in VOID_ELEMENTS:
            return

        if lower in _TEXT_SEPARATOR_TAGS:
            self._append_text_separator()

        if self._svg_stack:
            if lower == "title" and self._svg_stack[-1].in_title:
                self._svg_stack[-1].in_title = False
            elif lower == "style" and self._svg_stack[-1].in_style:
                style_css = _CSS_COMMENT_RE.sub(
                    " ", "".join(self._svg_stack[-1].style_parts)
                ).strip()
                if style_css:
                    self._svg_stack[-1].color_values.append(style_css)
                self._svg_stack[-1].style_parts = []
                self._svg_stack[-1].in_style = False
            elif lower == "svg":
                done_svg = self._svg_stack.pop()
                if done_svg.style_parts:
                    style_css = _CSS_COMMENT_RE.sub(
                        " ", "".join(done_svg.style_parts)
                    ).strip()
                    if style_css:
                        done_svg.color_values.append(style_css)
                self.svg_details.append(
                    SvgInfo(
                        lineno=done_svg.lineno,
                        attrs=done_svg.attrs,
                        title_text=" ".join("".join(done_svg.title_parts).split()),
                        color_values=tuple(done_svg.color_values),
                        star_shape_count=done_svg.star_shape_count,
                    )
                )

        if lower in _NON_VISIBLE_TEXT_TAGS and self._non_visible_depth > 0:
            self._non_visible_depth -= 1
            if lower == "title":
                self._in_title = False

        if self._capture_stack and self._capture_stack[-1].tag == lower:
            self._capture_stack.pop()

        if self._heading_stack and self._heading_stack[-1][0] == lower:
            h_tag, parts = self._heading_stack.pop()
            self.headings.append((h_tag, " ".join("".join(parts).split())))

        if self._open_stack and self._open_stack[-1] == lower:
            self._open_stack.pop()

    def handle_data(self, data: str) -> None:
        if not data:
            return
        if self._in_textarea:
            self._textarea_parts.append(data)
            return
        if self._svg_stack:
            if self._svg_stack[-1].in_title:
                self._svg_stack[-1].title_parts.append(data)
            if self._svg_stack[-1].in_style:
                self._svg_stack[-1].style_parts.append(data)
        if self._in_title:
            self.title_parts.append(data)
        for rec in self._capture_stack:
            rec.text_parts.append(data)
        if self._heading_stack and self._non_visible_depth == 0:
            self._heading_stack[-1][1].append(data)
        if self._non_visible_depth == 0:
            self.visible_parts.append(data)

    def handle_comment(self, data: str) -> None:
        if self._in_textarea:
            self._textarea_parts.append(f"<!--{data}-->")
            return
        self.comments.append((self.getpos()[0], data))

    def finalize(self) -> ParsedHTML:
        if self._in_textarea:
            self.textarea_texts.append("".join(self._textarea_parts))
            self._textarea_parts = []
            self._in_textarea = False
        while self._svg_stack:
            done_svg = self._svg_stack.pop()
            if done_svg.style_parts:
                style_css = _CSS_COMMENT_RE.sub(
                    " ", "".join(done_svg.style_parts)
                ).strip()
                if style_css:
                    done_svg.color_values.append(style_css)
            self.svg_details.append(
                SvgInfo(
                    lineno=done_svg.lineno,
                    attrs=done_svg.attrs,
                    title_text=" ".join("".join(done_svg.title_parts).split()),
                    color_values=tuple(done_svg.color_values),
                    star_shape_count=done_svg.star_shape_count,
                )
            )
        while self._heading_stack:
            h_tag, parts = self._heading_stack.pop()
            self.headings.append((h_tag, " ".join("".join(parts).split())))

        parsed = ParsedHTML(
            html_attrs=self.html_attrs,
            body_attrs=self.body_attrs,
            title=" ".join("".join(self.title_parts).split()),
            ids=self.ids,
            landmarks=self.landmarks,
            headings=self.headings,
            comments=self.comments,
            inline_style_attrs=self.inline_style_attrs,
            svg_details=self.svg_details,
            visible_text=" ".join("".join(self.visible_parts).split()),
            textarea_texts=self.textarea_texts,
        )

        for rec in self.records:
            info = TagInfo(
                tag=rec.tag,
                attrs=rec.attrs,
                lineno=rec.lineno,
                is_self_closing=rec.is_self_closing,
                text="".join(rec.text_parts),
            )
            parsed.tags.append(info)
            if rec.tag == "script":
                parsed.scripts.append(info)
            elif rec.tag == "style":
                parsed.styles.append(info)
            elif rec.tag == "link":
                parsed.links.append(info)
            elif rec.tag == "img":
                parsed.imgs.append(info)
            elif rec.tag == "iframe":
                parsed.iframes.append(info)
            elif rec.tag == "a":
                parsed.anchors.append(info)
            elif rec.tag == "svg":
                parsed.svgs.append(info)
            if rec.tag in _MEDIA_TAGS:
                parsed.media.append(info)

        return parsed


def parse_html(html_text: str) -> ParsedHTML:
    """Parse HTML using stdlib ``html.parser`` with ``<textarea>`` RCDATA safety."""
    parser = _O365HTMLParser()
    parser.feed(html_text)
    parser.close()
    return parser.finalize()


# --- External CDN & Relative Asset Path Scanners ---

EXTERNAL_URL_RE = re.compile(r"^(?:https?:)?//", re.IGNORECASE)
_CSS_COMMENT_RE = re.compile(r"/\*.*?\*/", re.DOTALL)
_CSS_TOKEN_RE = re.compile(
    r"""
    /\*[\s\S]*?\*/
    |
    @import\b(?:\s|/\*[\s\S]*?\*/)*(?:
        url\((?:\s|/\*[\s\S]*?\*/)*(?:
            "(?P<imp_url_dq>(?:\\.|[^"\\])*)"
            |'(?P<imp_url_sq>(?:\\.|[^'\\])*)'
            |(?P<imp_url_u>[^)\s'"]+)
        )(?:\s|/\*[\s\S]*?\*/)*\)
        |"(?P<imp_dq>(?:\\.|[^"\\])*)"
        |'(?P<imp_sq>(?:\\.|[^'\\])*)'
    )
    |
    (?<![A-Za-z0-9_-])url\((?:\s|/\*[\s\S]*?\*/)*(?:
        "(?P<url_dq>(?:\\.|[^"\\])*)"
        |'(?P<url_sq>(?:\\.|[^'\\])*)'
        |(?P<url_u>[^)\s'"]+)
    )(?:\s|/\*[\s\S]*?\*/)*\)
    |
    "(?:\\.|[^"\\])*"
    |
    '(?:\\.|[^'\\])*'
    """,
    re.IGNORECASE | re.VERBOSE,
)
_CSS_URL_GROUPS: tuple[str, ...] = (
    "imp_url_dq",
    "imp_url_sq",
    "imp_url_u",
    "imp_dq",
    "imp_sq",
    "url_dq",
    "url_sq",
    "url_u",
)


def _extract_css_urls(css_text: str) -> list[str]:
    """Extract URLs from active CSS ``@import`` and ``url(...)`` while masking comments & strings."""
    urls: list[str] = []
    for match in _CSS_TOKEN_RE.finditer(css_text):
        for group_name in _CSS_URL_GROUPS:
            val = match.group(group_name)
            if val is not None:
                urls.append(val.strip())
                break
    return urls


def _iter_srcset_urls(srcset_value: str) -> list[str]:
    """Extract individual URLs from an HTML ``srcset`` / ``imagesrcset`` attribute safely."""
    raw = srcset_value.strip()
    if not raw:
        return []
    candidates: list[str] = []
    idx = 0
    length = len(raw)
    while idx < length:
        while idx < length and raw[idx] in " \t\r\n,":
            idx += 1
        if idx >= length:
            break
        if raw[idx:].lower().startswith("data:"):
            # A data: URI contains one metadata comma before its payload; any comma
            # after the payload ends this candidate and starts the next entry.
            end = idx
            seen_meta_comma = False
            while end < length and not raw[end].isspace():
                if raw[end] == ",":
                    if seen_meta_comma:
                        break
                    seen_meta_comma = True
                end += 1
            candidates.append(raw[idx:end])
            if end < length and raw[end] == ",":
                idx = end + 1
            else:
                comma = raw.find(",", end)
                idx = length if comma == -1 else comma + 1
            continue
        start = idx
        while idx < length and raw[idx] not in " \t\r\n,":
            idx += 1
        candidates.append(raw[start:idx])
        comma = raw.find(",", idx)
        idx = length if comma == -1 else comma + 1
    return candidates


def find_external_cdns_in_css(css_text: str) -> list[str]:
    """Return external ``http://``, ``https://``, or ``//`` URLs referenced in CSS."""
    violations: list[str] = []
    for url in _extract_css_urls(css_text):
        if EXTERNAL_URL_RE.match(url):
            violations.append(f"CSS external URL: {url}")
    return violations


def _find_external_cdns(html_text: str, *, _depth: int = 0) -> list[str]:
    parsed = parse_html(html_text)
    violations: list[str] = []

    def _check(tag_name: str, attr: str, raw_val: str | None, lineno: int) -> None:
        if not raw_val:
            return
        val = raw_val.strip()
        if EXTERNAL_URL_RE.match(val):
            violations.append(f"line {lineno}: <{tag_name} {attr}={val!r}>")

    for script in parsed.scripts:
        _check("script", "src", script.attrs.get("src"), script.lineno)

    for link in parsed.links:
        _check("link", "href", link.attrs.get("href"), link.lineno)
        for src_url in _iter_srcset_urls(link.attrs.get("imagesrcset") or ""):
            _check("link", "imagesrcset", src_url, link.lineno)

    for img in parsed.imgs:
        _check("img", "src", img.attrs.get("src"), img.lineno)
        for src_url in _iter_srcset_urls(img.attrs.get("srcset") or ""):
            _check("img", "srcset", src_url, img.lineno)

    for tag in parsed.tags:
        if (
            tag.tag == "input"
            and (tag.attrs.get("type") or "").strip().lower() == "image"
        ):
            _check("input", "src", tag.attrs.get("src"), tag.lineno)

    for iframe in parsed.iframes:
        _check("iframe", "src", iframe.attrs.get("src"), iframe.lineno)
        srcdoc = iframe.attrs.get("srcdoc")
        if srcdoc and _depth < 4:
            for nested in _find_external_cdns(srcdoc, _depth=_depth + 1):
                violations.append(f"line {iframe.lineno}: <iframe srcdoc> {nested}")

    for media_tag in parsed.media:
        for attr_name in ("src", "poster", "data", "href", "xlink:href"):
            _check(media_tag.tag, attr_name, media_tag.attrs.get(attr_name), media_tag.lineno)
        for src_url in _iter_srcset_urls(media_tag.attrs.get("srcset") or ""):
            _check(media_tag.tag, "srcset", src_url, media_tag.lineno)

    for style in parsed.styles:
        for hit in find_external_cdns_in_css(style.text):
            violations.append(f"line {style.lineno}: <style> {hit}")

    for lineno, tag_name, style_val in parsed.inline_style_attrs:
        for hit in find_external_cdns_in_css(style_val):
            violations.append(f"line {lineno}: <{tag_name} style> {hit}")

    return violations


def find_external_cdns(html_text: str) -> list[str]:
    """Return all external runtime CDN/asset references found in an HTML document."""
    return _find_external_cdns(html_text, _depth=0)


def assert_no_external_cdns(html_text: str, source_label: str = "") -> None:
    """Assert that HTML contains zero external CDN scripts, stylesheets, fonts, or media."""
    violations = find_external_cdns(html_text)
    if violations:
        prefix = f"[{source_label}] " if source_label else ""
        details = "\n  - ".join(violations)
        raise AssertionError(
            f"{prefix}External CDN/asset URL(s) detected ({len(violations)}):\n  - {details}"
        )


def _is_root_absolute_path(url: str) -> bool:
    return url.startswith("/") and not url.startswith("//")


def _has_local_backslash(url: str) -> bool:
    lower = url.lower()
    if lower.startswith(("http://", "https://", "//", "data:", "blob:", "mailto:", "javascript:", "#")):
        return False
    return "\\" in url


def find_non_relative_asset_paths_in_css(css_text: str) -> list[str]:
    """Return root-absolute (``/...``) or backslash local paths found in CSS."""
    violations: list[str] = []
    for url in _extract_css_urls(css_text):
        if _is_root_absolute_path(url):
            violations.append(f"CSS root-absolute path: {url!r}")
        elif _has_local_backslash(url):
            violations.append(f"CSS Windows backslash path: {url!r}")
    return violations


def _find_non_relative_asset_paths(html_text: str, *, _depth: int = 0) -> list[str]:
    parsed = parse_html(html_text)
    violations: list[str] = []

    def _check(tag_name: str, attr: str, raw_val: str | None, lineno: int) -> None:
        if not raw_val:
            return
        val = raw_val.strip()
        if _is_root_absolute_path(val):
            violations.append(
                f"line {lineno}: <{tag_name} {attr}={val!r}> uses root-absolute '/'"
            )
        elif _has_local_backslash(val):
            violations.append(
                f"line {lineno}: <{tag_name} {attr}={val!r}> contains backslash '\\'"
            )

    for tag in parsed.tags:
        if tag.tag == "script":
            _check("script", "src", tag.attrs.get("src"), tag.lineno)
        elif tag.tag == "link":
            _check("link", "href", tag.attrs.get("href"), tag.lineno)
            for src_url in _iter_srcset_urls(tag.attrs.get("imagesrcset") or ""):
                _check("link", "imagesrcset", src_url, tag.lineno)
        elif tag.tag == "img":
            _check("img", "src", tag.attrs.get("src"), tag.lineno)
            for src_url in _iter_srcset_urls(tag.attrs.get("srcset") or ""):
                _check("img", "srcset", src_url, tag.lineno)
        elif tag.tag == "input":
            if (tag.attrs.get("type") or "").strip().lower() == "image":
                _check("input", "src", tag.attrs.get("src"), tag.lineno)
        elif tag.tag == "iframe":
            _check("iframe", "src", tag.attrs.get("src"), tag.lineno)
            srcdoc = tag.attrs.get("srcdoc")
            if srcdoc and _depth < 4:
                for nested in _find_non_relative_asset_paths(srcdoc, _depth=_depth + 1):
                    violations.append(f"line {tag.lineno}: <iframe srcdoc> {nested}")
        elif tag.tag == "a":
            _check("a", "href", tag.attrs.get("href"), tag.lineno)
        elif tag.tag == "form":
            _check("form", "action", tag.attrs.get("action"), tag.lineno)
        elif tag.tag in _MEDIA_TAGS:
            for attr_name in ("src", "poster", "data", "href", "xlink:href"):
                _check(tag.tag, attr_name, tag.attrs.get(attr_name), tag.lineno)
            for src_url in _iter_srcset_urls(tag.attrs.get("srcset") or ""):
                _check(tag.tag, "srcset", src_url, tag.lineno)

    for style in parsed.styles:
        for hit in find_non_relative_asset_paths_in_css(style.text):
            violations.append(f"line {style.lineno}: <style> {hit}")

    for lineno, tag_name, style_val in parsed.inline_style_attrs:
        for hit in find_non_relative_asset_paths_in_css(style_val):
            violations.append(f"line {lineno}: <{tag_name} style> {hit}")

    return violations


def find_non_relative_asset_paths(html_text: str) -> list[str]:
    """Return root-absolute (``/...``) or backslash local asset/link paths in HTML."""
    return _find_non_relative_asset_paths(html_text, _depth=0)


def assert_relative_asset_paths(html_text: str, source_label: str = "") -> None:
    """Assert all local HTML/CSS asset paths are relative (GitHub Pages & ``file://`` safe)."""
    violations = find_non_relative_asset_paths(html_text)
    if violations:
        prefix = f"[{source_label}] " if source_label else ""
        details = "\n  - ".join(violations)
        raise AssertionError(
            f"{prefix}Non-relative asset path(s) detected ({len(violations)}):\n  - {details}"
        )


# --- Classic Script & Offline file:// Safety Scanner ---

_LEADING_HTML_START_RE = re.compile(
    r"^(?:<!doctype\s+html\b|"
    r"<(?:html|head|body|title|meta|link|script|style|div|p|span|main|section|"
    r"header|footer|nav|article|aside|table|thead|tbody|tfoot|tr|td|th|ul|ol|li|"
    r"form|fieldset|legend|input|textarea|label|button|select|option|svg|iframe|"
    r"img|h[1-6]|a|details|summary|figure|figcaption|blockquote|pre|dl|dt|dd|"
    r"b|strong|em|i|u|mark|small|sub|sup|code|canvas|audio|video|source|object|"
    r"embed|picture|br|hr)\b[^>]*>)",
    re.IGNORECASE,
)


def _looks_like_html(text: str) -> bool:
    """Return True only when ``text`` starts with HTML doctype or a leading HTML tag."""
    trimmed = text.lstrip("\ufeff \t\r\n")
    while trimmed.startswith("<!--"):
        end = trimmed.find("-->", 4)
        if end == -1:
            return False
        trimmed = trimmed[end + 3 :].lstrip("\ufeff \t\r\n")
    return bool(_LEADING_HTML_START_RE.match(trimmed))


_REGEX_PRECEDING_KEYWORDS = frozenset(
    {
        "return",
        "case",
        "throw",
        "typeof",
        "void",
        "delete",
        "in",
        "instanceof",
        "new",
        "of",
        "yield",
        "await",
        "else",
        "do",
    }
)
_HEADER_PAREN_KEYWORDS = frozenset({"if", "while", "for", "with"})
_NO_REGEX_PREV_TOKENS = frozenset({"IDENT", "NUMBER", "STRING", "REGEX", ")", "]", "INCDEC"})
_GROUPING_PAREN_KEYWORDS = frozenset(
    {
        "return",
        "throw",
        "yield",
        "await",
        "typeof",
        "void",
        "delete",
        "new",
        "in",
        "instanceof",
        "of",
        "case",
        "default",
        "else",
        "do",
        "extends",
        "debugger",
        "break",
        "continue",
    }
)
_MEMBER_BRACE_PREV_TOKENS = frozenset(
    {
        "=",
        "OBJ_:",
        "TERNARY_:",
        "(",
        "[",
        ",",
        "?",
        "??",
        "&",
        "|",
        "!",
        "+",
        "-",
        "*",
        "/",
        "%",
        "^",
        "~",
        "<",
        ">",
    }
)
_MEMBER_BRACE_PREV_KEYWORDS = frozenset(
    {
        "return",
        "yield",
        "await",
        "typeof",
        "void",
        "delete",
        "throw",
        "default",
        "case",
        "in",
        "of",
        "new",
    }
)
_SIMPLE_ESCAPE_MAP = {
    "n": "\n",
    "r": "\r",
    "t": "\t",
    "b": "\b",
    "f": "\f",
    "v": "\v",
    "0": "\0",
}


def _decode_js_string_escapes(raw: str) -> str:
    """Decode common JS string escape sequences for literal value inspection."""
    if "\\" not in raw:
        return raw
    chars: list[str] = []
    idx = 0
    length = len(raw)
    while idx < length:
        ch = raw[idx]
        if ch != "\\" or idx + 1 >= length:
            chars.append(ch)
            idx += 1
            continue
        nxt = raw[idx + 1]
        if nxt == "\n":
            idx += 2
            continue
        if nxt == "x" and idx + 3 < length:
            hex_part = raw[idx + 2 : idx + 4]
            if all(c in "0123456789abcdefABCDEF" for c in hex_part):
                chars.append(chr(int(hex_part, 16)))
                idx += 4
                continue
        if nxt == "u":
            if idx + 2 < length and raw[idx + 2] == "{":
                close_brace = raw.find("}", idx + 3)
                if close_brace != -1:
                    hex_part = raw[idx + 3 : close_brace]
                    if hex_part and all(c in "0123456789abcdefABCDEF" for c in hex_part):
                        codepoint = int(hex_part, 16)
                        if 0 <= codepoint <= 0x10FFFF:
                            chars.append(chr(codepoint))
                            idx = close_brace + 1
                            continue
            elif idx + 5 < length:
                hex_part = raw[idx + 2 : idx + 6]
                if all(c in "0123456789abcdefABCDEF" for c in hex_part):
                    chars.append(chr(int(hex_part, 16)))
                    idx += 6
                    continue
        chars.append(_SIMPLE_ESCAPE_MAP.get(nxt, nxt))
        idx += 2
    return "".join(chars)


def _lex_js(
    js_text: str,
    *,
    keep_strings: bool = False,
    tag_strings: bool = False,
) -> tuple[str, list[str], list[tuple[int, bool]], set[int]]:
    """Lex JS code, stripping comments/strings/regexes while tracking regex, brace & paren state.

    Returns ``(output_code, string_values, brace_events, call_paren_positions)`` where
    ``string_values`` holds decoded literal contents when ``tag_strings=True``,
    ``brace_events`` maps output character offsets to whether the enclosing ``{...}`` is a
    class body or object literal member container, and ``call_paren_positions`` records
    output offsets of ``(`` tokens opening call argument lists / headers (not grouping).
    """
    out: list[str] = []
    out_len = 0
    string_values: list[str] = []
    brace_events: list[tuple[int, bool]] = [(0, False)]
    call_paren_positions: set[int] = set()

    def _emit(chunk: str) -> None:
        nonlocal out_len
        out.append(chunk)
        out_len += len(chunk)

    n = len(js_text)
    i = 0
    prev_token: str | None = None
    prev_ident: str = ""
    prev_ident_was_prop: bool = False
    brace_depth = 0
    paren_depth = 0
    bracket_depth = 0
    pending_class_body = False
    class_brace_depth = 0
    class_paren_depth = 0
    class_bracket_depth = 0
    paren_regex_stack: list[bool] = []
    brace_stack: list[tuple[str, int, int]] = []
    ternary_stack: list[tuple[int, int, int]] = []
    tpl_brace_stack: list[int] = []

    def _peek_next_non_trivia(pos: int) -> str:
        idx = pos
        while idx < n:
            c = js_text[idx]
            if c.isspace():
                idx += 1
                continue
            if c == "/" and idx + 1 < n and js_text[idx + 1] == "/":
                idx += 2
                while idx < n and js_text[idx] != "\n":
                    idx += 1
                continue
            if c == "/" and idx + 1 < n and js_text[idx + 1] == "*":
                idx += 2
                while idx < n:
                    if js_text[idx] == "*" and idx + 1 < n and js_text[idx + 1] == "/":
                        idx += 2
                        break
                    idx += 1
                continue
            return c
        return ""

    def _clear_pending_class_if_same_depth() -> None:
        nonlocal pending_class_body
        if (
            pending_class_body
            and len(brace_stack) == class_brace_depth
            and paren_depth == class_paren_depth
            and bracket_depth == class_bracket_depth
        ):
            pending_class_body = False

    def _prune_ternary_stack() -> None:
        while ternary_stack and (
            ternary_stack[-1][0] > brace_depth
            or ternary_stack[-1][1] > paren_depth
            or ternary_stack[-1][2] > bracket_depth
        ):
            ternary_stack.pop()

    def _can_start_regex() -> bool:
        if prev_token is None:
            return True
        if prev_token == "IDENT":
            return not prev_ident_was_prop and prev_ident in _REGEX_PRECEDING_KEYWORDS
        return prev_token not in _NO_REGEX_PREV_TOKENS

    def _open_brace_kind() -> str:
        nonlocal pending_class_body
        if (
            pending_class_body
            and len(brace_stack) == class_brace_depth
            and paren_depth == class_paren_depth
            and bracket_depth == class_bracket_depth
        ):
            pending_class_body = False
            return "CLASS"
        if prev_token in _MEMBER_BRACE_PREV_TOKENS:
            return "OBJECT"
        if (
            prev_token == "IDENT"
            and not prev_ident_was_prop
            and prev_ident in _MEMBER_BRACE_PREV_KEYWORDS
        ):
            return "OBJECT"
        return "BLOCK"

    def _consume_template(start_idx: int, *, can_tag: bool) -> int:
        nonlocal prev_token, prev_ident, prev_ident_was_prop
        idx = start_idx
        if tag_strings and can_tag:
            raw_parts: list[str] = []
            nl_count = 0
            while idx < n:
                ch = js_text[idx]
                if ch == "\\":
                    pair = js_text[idx : min(idx + 2, n)]
                    raw_parts.append(pair)
                    if len(pair) == 2 and pair[1] == "\n":
                        nl_count += 1
                    idx += 2
                    continue
                if ch == "`":
                    str_idx = len(string_values)
                    string_values.append(_decode_js_string_escapes("".join(raw_parts)))
                    _emit(f'"__S{str_idx}__"' + ("\n" * nl_count))
                    prev_token = "STRING"
                    prev_ident = ""
                    prev_ident_was_prop = False
                    return idx + 1
                if ch == "$" and idx + 1 < n and js_text[idx + 1] == "{":
                    tpl_brace_stack.append(brace_depth)
                    _emit('""' + ("\n" * nl_count) + " (${ ")
                    prev_token = "("
                    prev_ident = ""
                    prev_ident_was_prop = False
                    return idx + 2
                if ch == "\n":
                    nl_count += 1
                raw_parts.append(ch)
                idx += 1
            str_idx = len(string_values)
            string_values.append(_decode_js_string_escapes("".join(raw_parts)))
            _emit(f'"__S{str_idx}__"' + ("\n" * nl_count))
            prev_token = "STRING"
            prev_ident = ""
            prev_ident_was_prop = False
            return n

        _emit('""' if not keep_strings else "`")
        while idx < n:
            ch = js_text[idx]
            if ch == "\\":
                if keep_strings:
                    _emit(js_text[idx : min(idx + 2, n)])
                elif idx + 1 < n and js_text[idx + 1] == "\n":
                    _emit("\n")
                idx += 2
                continue
            if ch == "`":
                if keep_strings:
                    _emit("`")
                prev_token = "STRING"
                prev_ident = ""
                prev_ident_was_prop = False
                return idx + 1
            if ch == "$" and idx + 1 < n and js_text[idx + 1] == "{":
                tpl_brace_stack.append(brace_depth)
                _emit(" (${ ")
                prev_token = "("
                prev_ident = ""
                prev_ident_was_prop = False
                return idx + 2
            if ch == "\n":
                _emit("\n")
            elif keep_strings:
                _emit(ch)
            idx += 1
        prev_token = "STRING"
        prev_ident = ""
        prev_ident_was_prop = False
        return n

    while i < n:
        ch = js_text[i]
        nxt = js_text[i + 1] if i + 1 < n else ""

        # Line comment //
        if ch == "/" and nxt == "/":
            _emit(" ")
            i += 2
            while i < n and js_text[i] != "\n":
                i += 1
            continue

        # Block comment /* ... */
        if ch == "/" and nxt == "*":
            _emit(" ")
            i += 2
            while i < n:
                if js_text[i] == "*" and i + 1 < n and js_text[i + 1] == "/":
                    i += 2
                    break
                if js_text[i] == "\n":
                    _emit("\n")
                i += 1
            continue

        # Single or double quoted string
        if ch in {"'", '"'}:
            quote = ch
            i += 1
            if tag_strings:
                raw_parts: list[str] = []
                nl_count = 0
                while i < n:
                    c = js_text[i]
                    if c == "\\":
                        pair = js_text[i : min(i + 2, n)]
                        raw_parts.append(pair)
                        if len(pair) == 2 and pair[1] == "\n":
                            nl_count += 1
                        i += 2
                        continue
                    if c == quote:
                        i += 1
                        break
                    if c == "\n":
                        nl_count += 1
                    raw_parts.append(c)
                    i += 1
                str_idx = len(string_values)
                string_values.append(_decode_js_string_escapes("".join(raw_parts)))
                _emit(f'"__S{str_idx}__"' + ("\n" * nl_count))
            else:
                _emit(quote if keep_strings else '""')
                while i < n:
                    c = js_text[i]
                    if c == "\\":
                        if keep_strings:
                            _emit(js_text[i : min(i + 2, n)])
                        elif i + 1 < n and js_text[i + 1] == "\n":
                            _emit("\n")
                        i += 2
                        continue
                    if c == quote:
                        if keep_strings:
                            _emit(c)
                        i += 1
                        break
                    if c == "\n":
                        _emit("\n")
                    elif keep_strings:
                        _emit(c)
                    i += 1
            prev_token = "STRING"
            prev_ident = ""
            prev_ident_was_prop = False
            continue

        # Template literal `...`
        if ch == "`":
            i = _consume_template(i + 1, can_tag=True)
            continue

        # Regex literal vs division operator
        if ch == "/" and _can_start_regex():
            _emit('""')
            i += 1
            in_char_class = False
            while i < n:
                c = js_text[i]
                if c == "\\":
                    i += 2
                    continue
                if c == "[":
                    in_char_class = True
                    i += 1
                    continue
                if c == "]":
                    in_char_class = False
                    i += 1
                    continue
                if c == "/" and not in_char_class:
                    i += 1
                    while i < n and js_text[i].isalpha():
                        i += 1
                    break
                if c == "\n":
                    _emit("\n")
                    i += 1
                    break
                i += 1
            prev_token = "REGEX"
            prev_ident = ""
            prev_ident_was_prop = False
            continue

        # Closing brace terminating a template ${...} expression
        if ch == "}" and tpl_brace_stack and brace_depth == tpl_brace_stack[-1]:
            _clear_pending_class_if_same_depth()
            tpl_brace_stack.pop()
            _emit(" }) ")
            i = _consume_template(i + 1, can_tag=False)
            continue

        if ch == "{":
            kind = _open_brace_kind()
            is_member = kind in {"CLASS", "OBJECT"}
            brace_stack.append((kind, paren_depth, bracket_depth))
            brace_depth += 1
            _emit(ch)
            brace_events.append((out_len, is_member))
            prev_token = "{"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch == "}":
            _clear_pending_class_if_same_depth()
            brace_depth = max(0, brace_depth - 1)
            if brace_stack:
                brace_stack.pop()
            _prune_ternary_stack()
            current_is_member = bool(brace_stack) and brace_stack[-1][0] in {
                "CLASS",
                "OBJECT",
            }
            _emit(ch)
            brace_events.append((out_len, current_is_member))
            prev_token = "}"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch == "(":
            is_header = (
                prev_token == "IDENT"
                and not prev_ident_was_prop
                and prev_ident in _HEADER_PAREN_KEYWORDS
            )
            is_call_paren = prev_token in {")", "]", "?."} or (
                prev_token == "IDENT"
                and (prev_ident_was_prop or prev_ident not in _GROUPING_PAREN_KEYWORDS)
            )
            if is_call_paren:
                call_paren_positions.add(out_len)
            paren_regex_stack.append(is_header)
            paren_depth += 1
            _emit(ch)
            prev_token = "("
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch == ")":
            _clear_pending_class_if_same_depth()
            paren_depth = max(0, paren_depth - 1)
            _prune_ternary_stack()
            was_header = paren_regex_stack.pop() if paren_regex_stack else False
            _emit(ch)
            prev_token = "HEADER_)" if was_header else ")"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch == "[":
            bracket_depth += 1
            _emit(ch)
            prev_token = "["
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch == "]":
            _clear_pending_class_if_same_depth()
            bracket_depth = max(0, bracket_depth - 1)
            _prune_ternary_stack()
            _emit(ch)
            prev_token = "]"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch.isspace():
            _emit(ch)
            i += 1
            continue

        # Identifier / keyword
        if ch.isalpha() or ch in {"_", "$"}:
            start = i
            i += 1
            while i < n and (js_text[i].isalnum() or js_text[i] in {"_", "$"}):
                i += 1
            ident = js_text[start:i]
            was_prop = prev_token in {".", "?."}
            if ident == "class" and not was_prop:
                next_ch = _peek_next_non_trivia(i)
                in_same_container_level = (
                    bool(brace_stack)
                    and brace_stack[-1][1] == paren_depth
                    and brace_stack[-1][2] == bracket_depth
                )
                in_direct_member_pos = False
                if in_same_container_level:
                    container_kind = brace_stack[-1][0]
                    if container_kind == "OBJECT":
                        in_direct_member_pos = prev_token in {"{", ","}
                    elif container_kind == "CLASS":
                        can_start_class_expr = (
                            prev_token in _MEMBER_BRACE_PREV_TOKENS
                            or prev_token == "=>"
                            or (
                                prev_token == "IDENT"
                                and not prev_ident_was_prop
                                and prev_ident in _MEMBER_BRACE_PREV_KEYWORDS
                            )
                        )
                        in_direct_member_pos = not can_start_class_expr
                if not in_direct_member_pos and (
                    next_ch == "{" or next_ch.isalpha() or next_ch in {"_", "$"}
                ):
                    pending_class_body = True
                    class_brace_depth = len(brace_stack)
                    class_paren_depth = paren_depth
                    class_bracket_depth = bracket_depth
            _emit(ident)
            prev_token = "IDENT"
            prev_ident = ident
            prev_ident_was_prop = was_prop
            continue

        # Number literal
        if ch.isdigit() or (ch == "." and nxt.isdigit()):
            start = i
            i += 1
            while i < n and (js_text[i].isalnum() or js_text[i] in {".", "_"}):
                i += 1
            _emit(js_text[start:i])
            prev_token = "NUMBER"
            prev_ident = ""
            prev_ident_was_prop = False
            continue

        # Increment / decrement
        if (ch == "+" and nxt == "+") or (ch == "-" and nxt == "-"):
            _emit(ch + nxt)
            prev_token = "INCDEC"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 2
            continue

        # Arrow =>
        if ch == "=" and nxt == ">":
            _emit("=>")
            prev_token = "=>"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 2
            continue

        # Optional chaining ?. (only when '.' is not a decimal point like `a ? .5 : 1`)
        if ch == "?" and nxt == "." and not (i + 2 < n and js_text[i + 2].isdigit()):
            _emit("?.")
            prev_token = "?."
            prev_ident = ""
            prev_ident_was_prop = False
            i += 2
            continue

        # Nullish coalescing ??
        if ch == "?" and nxt == "?":
            _emit("??")
            prev_token = "??"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 2
            continue

        # Ternary ?
        if ch == "?":
            ternary_stack.append((brace_depth, paren_depth, bracket_depth))
            _emit("?")
            prev_token = "?"
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        # Context-sensitive ':' (ternary vs object property vs case/label colon)
        if ch == ":":
            _clear_pending_class_if_same_depth()
            if ternary_stack and ternary_stack[-1] == (
                brace_depth,
                paren_depth,
                bracket_depth,
            ):
                ternary_stack.pop()
                colon_token = "TERNARY_:"
            elif (
                brace_stack
                and brace_stack[-1][0] == "OBJECT"
                and brace_stack[-1][1] == paren_depth
                and brace_stack[-1][2] == bracket_depth
            ):
                colon_token = "OBJ_:"
            else:
                colon_token = ":"
            _emit(":")
            prev_token = colon_token
            prev_ident = ""
            prev_ident_was_prop = False
            i += 1
            continue

        if ch == ",":
            _clear_pending_class_if_same_depth()

        if ch == ";":
            _clear_pending_class_if_same_depth()
            while ternary_stack and ternary_stack[-1] == (
                brace_depth,
                paren_depth,
                bracket_depth,
            ):
                ternary_stack.pop()

        _emit(ch)
        prev_token = ch
        prev_ident = ""
        prev_ident_was_prop = False
        i += 1

    return "".join(out), string_values, brace_events, call_paren_positions


def strip_js_comments_and_strings(js_text: str, *, keep_strings: bool = False) -> str:
    """Strip JS comments, string literals, regexes & template text while preserving newlines.

    Template ``${...}`` expressions are recursively lexed so live calls like
    `` `${fetch("x")}` `` remain visible to static scanners while string literals
    inside `` `${"fetch('x')"}` `` are stripped.
    """
    stripped, _, _, _ = _lex_js(js_text, keep_strings=keep_strings, tag_strings=False)
    return stripped


_FETCH_TOKEN_RE = re.compile(
    r"(?:"
    r"(?<![A-Za-z0-9_$.])(?P<lparen>(?:\(\s*)+)?(?P<obj>[A-Za-z_$][A-Za-z0-9_$]*)"
    r"(?(lparen)(?:\s*\))+)\s*\??\.\s*"
    r"|(?P<dot>\??\.)\s*"
    r")?"
    r"(?<![A-Za-z0-9_$])fetch\s*(?:\?\.\s*)?\("
)
_GLOBAL_RECEIVERS = frozenset({"window", "globalThis", "self"})
_FUNC_DECL_PREFIX_RE = re.compile(r"\bfunction\s*\*?\s*$")
_METHOD_DECL_PREFIX_RE = re.compile(
    r"(?:^|[{},;])\s*(?:(?:async|static|get|set)\s+)*\*?\s*$"
)
_JS_IDENT_RE = re.compile(r"^[A-Za-z_$][A-Za-z0-9_$]*$")
_DYNAMIC_MODULE_TAGGED_RE = re.compile(
    r'(?:\??\.\s*type\s*=\s*"__S(?P<assign_idx>\d+)__"'
    r'|\??\.\s*setAttribute\s*\(\s*"__S(?P<attr_idx>\d+)__"\s*,\s*"__S(?P<val_idx>\d+)__"\s*\))',
    re.IGNORECASE,
)
_BRACKET_GLOBAL_FETCH_RE = re.compile(
    r'(?<![A-Za-z0-9_$.])(?P<lparen>(?:\(\s*)+)?(?P<obj>window|globalThis|self)'
    r'(?(lparen)(?:\s*\))+)\s*(?:\?\.\s*)?\[\s*"__S(?P<key_idx>\d+)__"\s*\]\s*(?:\?\.\s*)?\('
)


def _split_top_level(expr: str, sep: str = ",") -> list[str]:
    parts: list[str] = []
    depth_paren = 0
    depth_brace = 0
    depth_bracket = 0
    start = 0
    for idx, ch in enumerate(expr):
        if ch == "(":
            depth_paren += 1
        elif ch == ")":
            depth_paren = max(0, depth_paren - 1)
        elif ch == "{":
            depth_brace += 1
        elif ch == "}":
            depth_brace = max(0, depth_brace - 1)
        elif ch == "[":
            depth_bracket += 1
        elif ch == "]":
            depth_bracket = max(0, depth_bracket - 1)
        elif (
            ch == sep
            and depth_paren == 0
            and depth_brace == 0
            and depth_bracket == 0
        ):
            parts.append(expr[start:idx])
            start = idx + 1
    parts.append(expr[start:])
    return parts


def _find_top_level_assign(param: str) -> int:
    depth_paren = 0
    depth_brace = 0
    depth_bracket = 0
    for idx, ch in enumerate(param):
        if ch == "(":
            depth_paren += 1
        elif ch == ")":
            depth_paren = max(0, depth_paren - 1)
        elif ch == "{":
            depth_brace += 1
        elif ch == "}":
            depth_brace = max(0, depth_brace - 1)
        elif ch == "[":
            depth_bracket += 1
        elif ch == "]":
            depth_bracket = max(0, depth_bracket - 1)
        elif (
            ch == "="
            and depth_paren == 0
            and depth_brace == 0
            and depth_bracket == 0
        ):
            prev_c = param[idx - 1] if idx > 0 else ""
            next_c = param[idx + 1] if idx + 1 < len(param) else ""
            if prev_c not in {"=", "!", "<", ">"} and next_c not in {"=", ">"}:
                return idx
    return -1


def _is_valid_js_param_list(inner: str) -> bool:
    trimmed = inner.strip()
    if not trimmed:
        return True
    raw_params = _split_top_level(trimmed, ",")
    for idx, raw_param in enumerate(raw_params):
        param = raw_param.strip()
        if not param:
            if idx == len(raw_params) - 1 and len(raw_params) > 1:
                continue
            return False
        eq_idx = _find_top_level_assign(param)
        if param.startswith("..."):
            if eq_idx != -1:
                return False
            rest_target = param[3:].strip()
            if _JS_IDENT_RE.match(rest_target):
                continue
            if (rest_target.startswith("{") and rest_target.endswith("}")) or (
                rest_target.startswith("[") and rest_target.endswith("]")
            ):
                continue
            return False
        lhs = param[:eq_idx].strip() if eq_idx != -1 else param
        if _JS_IDENT_RE.match(lhs):
            continue
        if (lhs.startswith("{") and lhs.endswith("}")) or (
            lhs.startswith("[") and lhs.endswith("]")
        ):
            continue
        return False
    return True


def _is_in_member_container(brace_events: list[tuple[int, bool]], pos: int) -> bool:
    idx = bisect.bisect_right(brace_events, (pos, True)) - 1
    if idx < 0:
        return False
    return brace_events[idx][1]


def _is_bare_fetch_declaration(
    stripped_js: str,
    match: re.Match[str],
    *,
    in_member_container: bool,
) -> bool:
    before = stripped_js[: match.start()]
    if _FUNC_DECL_PREFIX_RE.search(before):
        return True
    if not in_member_container:
        return False
    if not _METHOD_DECL_PREFIX_RE.search(before):
        return False
    # Verify matching ')' contains only valid JS parameter syntax and is followed by '{'
    open_paren_idx = match.end() - 1
    depth = 0
    idx = open_paren_idx
    length = len(stripped_js)
    while idx < length:
        c = stripped_js[idx]
        if c == "(":
            depth += 1
        elif c == ")":
            depth -= 1
            if depth == 0:
                inner = stripped_js[open_paren_idx + 1 : idx]
                if not _is_valid_js_param_list(inner):
                    return False
                rest = stripped_js[idx + 1 :].lstrip()
                return rest.startswith("{")
        idx += 1
    return False


def _has_call_wrapping_paren(
    tagged: str,
    obj_start: int,
    obj_end: int,
    access_end: int,
    call_paren_positions: set[int],
) -> bool:
    """Return True when closing parens after ``obj`` belong to a call/enclosing group."""
    close_count = tagged.count(")", obj_end, access_end)
    if close_count == 0:
        return False
    idx = obj_start - 1
    found = 0
    while found < close_count and idx >= 0:
        ch = tagged[idx]
        if ch.isspace():
            idx -= 1
            continue
        if ch != "(":
            return True
        if idx in call_paren_positions:
            return True
        found += 1
        idx -= 1
    return found < close_count


def _scan_js_for_fetch_and_dynamic_module(js_text: str, base_line: int = 1) -> list[str]:
    violations: list[str] = []
    tagged, string_values, brace_events, call_paren_positions = _lex_js(
        js_text, keep_strings=False, tag_strings=True
    )

    for match in _FETCH_TOKEN_RE.finditer(tagged):
        obj = match.group("obj")
        dot = match.group("dot")
        if obj is not None:
            if obj not in _GLOBAL_RECEIVERS:
                continue
            if _has_call_wrapping_paren(
                tagged,
                match.start("obj"),
                match.end("obj"),
                match.end(),
                call_paren_positions,
            ):
                continue
        elif dot is not None or _is_bare_fetch_declaration(
            tagged,
            match,
            in_member_container=_is_in_member_container(brace_events, match.start()),
        ):
            continue

        lineno = base_line + tagged.count("\n", 0, match.start())
        snippet = match.group(0).strip()
        violations.append(f"line {lineno}: forbidden local/global fetch call {snippet!r}")

    for match in _BRACKET_GLOBAL_FETCH_RE.finditer(tagged):
        key_val = string_values[int(match.group("key_idx"))]
        if key_val == "fetch":
            if _has_call_wrapping_paren(
                tagged,
                match.start("obj"),
                match.end("obj"),
                match.end(),
                call_paren_positions,
            ):
                continue
            lineno = base_line + tagged.count("\n", 0, match.start())
            obj_name = match.group("obj")
            violations.append(
                f"line {lineno}: forbidden bracket global fetch call '{obj_name}[\"fetch\"]('"
            )

    for match in _DYNAMIC_MODULE_TAGGED_RE.finditer(tagged):
        assign_idx = match.group("assign_idx")
        if assign_idx is not None:
            if string_values[int(assign_idx)].strip().lower() == "module":
                lineno = base_line + tagged.count("\n", 0, match.start())
                violations.append(
                    f"line {lineno}: dynamic ES module script assignment '.type = \"module\"'"
                )
            continue
        attr_idx = match.group("attr_idx")
        val_idx = match.group("val_idx")
        if attr_idx is not None and val_idx is not None:
            attr_name = string_values[int(attr_idx)].strip().lower()
            attr_val = string_values[int(val_idx)].strip().lower()
            if attr_name == "type" and attr_val == "module":
                lineno = base_line + tagged.count("\n", 0, match.start())
                violations.append(
                    f"line {lineno}: dynamic ES module script assignment "
                    "'.setAttribute(\"type\", \"module\")'"
                )

    return violations


def _find_module_or_local_fetch(
    text: str, *, is_html: bool | None = None, _depth: int = 0
) -> list[str]:
    violations: list[str] = []
    treat_as_html = _looks_like_html(text) if is_html is None else is_html
    if treat_as_html:
        parsed = parse_html(text)
        for script in parsed.scripts:
            script_type = (script.attrs.get("type") or "").strip().lower()
            if script_type == "module":
                violations.append(
                    f"line {script.lineno}: forbidden <script type=\"module\"> (breaks offline file://)"
                )
            if script.text.strip():
                violations.extend(
                    _scan_js_for_fetch_and_dynamic_module(script.text, base_line=script.lineno)
                )
        for iframe in parsed.iframes:
            srcdoc = iframe.attrs.get("srcdoc")
            if srcdoc and _depth < 4:
                for nested in _find_module_or_local_fetch(
                    srcdoc, is_html=True, _depth=_depth + 1
                ):
                    violations.append(f"line {iframe.lineno}: <iframe srcdoc> {nested}")
    else:
        violations.extend(_scan_js_for_fetch_and_dynamic_module(text, base_line=1))
    return violations


def find_module_or_local_fetch(
    text: str, *, is_html: bool | None = None
) -> list[str]:
    """Detect ``<script type="module">`` and global/local ``fetch(...)`` calls in HTML or JS."""
    return _find_module_or_local_fetch(text, is_html=is_html, _depth=0)


def assert_no_module_or_local_fetch(
    text: str, source_label: str = "", *, is_html: bool | None = None
) -> None:
    """Assert HTML or JS uses classic scripts with zero ``type="module"`` and zero ``fetch()``."""
    effective_is_html = is_html
    if effective_is_html is None and source_label:
        lower_label = source_label.strip().lower()
        if lower_label.endswith((".js", ".mjs", ".cjs")):
            effective_is_html = False
        elif lower_label.endswith((".html", ".htm")):
            effective_is_html = True
    violations = find_module_or_local_fetch(text, is_html=effective_is_html)
    if violations:
        prefix = f"[{source_label}] " if source_label else ""
        details = "\n  - ".join(violations)
        raise AssertionError(
            f"{prefix}Offline file:// incompatibility detected ({len(violations)}):\n  - {details}"
        )


assert_classic_script_offline_safe = assert_no_module_or_local_fetch


# --- Placeholder Text Scanner ---


def scan_placeholder_text(text: str, *, is_html: bool | None = None) -> list[str]:
    """Scan HTML visible text, title & textarea content or plain text for stub/placeholder markers."""
    treat_as_html = _looks_like_html(text) if is_html is None else is_html
    if treat_as_html:
        parsed = parse_html(text)
        segments = [
            seg
            for seg in (parsed.title, parsed.visible_text, *parsed.textarea_texts)
            if seg
        ]
        patterns = _VISIBLE_PLACEHOLDER_PATTERNS
    else:
        segments = [text]
        patterns = PLACEHOLDER_PATTERNS

    hits: list[str] = []
    for segment in segments:
        for label, pattern in patterns:
            for match in pattern.finditer(segment):
                start = max(0, match.start() - 20)
                end = min(len(segment), match.end() + 20)
                context = segment[start:end].replace("\n", " ").strip()
                hits.append(f"{label}: {context!r}")
    return hits


def assert_no_placeholder_text(
    text: str, source_label: str = "", *, is_html: bool | None = None
) -> None:
    """Assert no stub or placeholder copy appears in HTML or plain text."""
    hits = scan_placeholder_text(text, is_html=is_html)
    if hits:
        prefix = f"[{source_label}] " if source_label else ""
        details = "\n  - ".join(hits)
        raise AssertionError(
            f"{prefix}Placeholder/stub text detected ({len(hits)}):\n  - {details}"
        )


# --- DigComp nvt Code Scanner ---

_NVT_CODE_RE = re.compile(
    r"(?<![0-9A-Za-z.€$£])(2\.3|2\.5|3\.4|4\.3)(?![0-9A-Za-z%]|\.\d)"
)
_MOS_REF_SCRUB_RE = re.compile(
    r"\b(?:MO|MS)-\d{3}\s*[:\-]?\s*\d+\.\d+(?:\.\d+)?\b", re.IGNORECASE
)
_CURRENCY_SCRUB_RE = re.compile(r"[€$£]\s*\d+\.\d+")
_EXCEL_FUNC_HEAD_RE = re.compile(r"(?<![A-Za-z0-9_])[A-Za-z_$][A-Za-z0-9_$.]*\(")
_EXCEL_QUOTED_SHEET_RE = re.compile(r"'(?:''|[^'\r\n])+'!")
_EXCEL_CELL_REF_RE = re.compile(
    r"(?<![A-Za-z0-9_])(?:(?:'(?:''|[^'\r\n])+'|[A-Za-z_][A-Za-z0-9_.]*)!)?"
    r"\$?[A-Za-z]{1,3}\$?\d+"
    r"(?::(?:(?:'(?:''|[^'\r\n])+'|[A-Za-z_][A-Za-z0-9_.]*)!)?\$?[A-Za-z]{1,3}\$?\d+)?"
    r"(?![A-Za-z0-9_.])"
)
_EXCEL_NUM_RE = re.compile(
    r"(?:\d+(?:[.,]\d+)?|\.\d+)(?:[eE][+-]?\d+)?%?(?![A-Za-z0-9_]|\.\d)"
)
_EXCEL_BOOL_RE = re.compile(r"(?:TRUE|FALSE|WAAR|ONWAAR)(?![A-Za-z0-9_])", re.IGNORECASE)
_EXCEL_BINOP_RE = re.compile(r"[ \t]*(<=|>=|<>|[+\-*/<>=^&])[ \t]*")
_EXCEL_UNARY_RE = re.compile(r"(?:[+-][ \t]*)+")
_EXCEL_INNER_OP_RE = re.compile(r"[+\-*/<>^&=]")
_EXCEL_TABLE_COL_RE = re.compile(r"\[[^\]\r\n0-9]+\]")
_EXCEL_PROSE_GAP_RE = re.compile(r"[\w$%.)][ \t]+[\w$(]")
_SPACED_UNIT_SCRUB_RE = re.compile(
    r"\b\d+\.\d+\s*(?:cm|mm|px|pt|rem|em|inch|mb|gb|kb|uur|min|sec|euro)\b",
    re.IGNORECASE,
)


def _scan_excel_string(text: str, quote_pos: int) -> int | None:
    """Scan a single-line Excel ``"..."`` string literal (handling escaped ``""``)."""
    n = len(text)
    idx = quote_pos + 1
    while idx < n:
        ch = text[idx]
        if ch in "\r\n":
            return None
        if ch == '"':
            if idx + 1 < n and text[idx + 1] == '"':
                idx += 2
                continue
            return idx + 1
        idx += 1
    return None


def _has_excel_prose_gap(expr: str) -> bool:
    """Return True if ``expr`` contains non-formula prose (adjacent word/number tokens)."""
    parts: list[str] = []
    idx = 0
    n = len(expr)
    while idx < n:
        ch = expr[idx]
        if ch == '"':
            end_str = _scan_excel_string(expr, idx)
            if end_str is None:
                return True
            parts.append("__STR__")
            idx = end_str
            continue
        if ch == "'":
            sheet_m = _EXCEL_QUOTED_SHEET_RE.match(expr, idx)
            if sheet_m is not None:
                parts.append("__SHEET__!")
                idx = sheet_m.end()
                continue
        parts.append(ch)
        idx += 1
    normalized = _EXCEL_TABLE_COL_RE.sub("__COL__", "".join(parts))
    return bool(_EXCEL_PROSE_GAP_RE.search(normalized))


def _scan_balanced_excel_parens(text: str, open_pos: int) -> int | None:
    """Advance from ``(`` through nested Excel parens, respecting strings & rejecting prose."""
    n = len(text)
    depth = 0
    idx = open_pos
    while idx < n:
        ch = text[idx]
        if ch in "\r\n":
            return None
        if ch == '"':
            end_str = _scan_excel_string(text, idx)
            if end_str is None:
                return None
            idx = end_str
            continue
        if ch == "'":
            sheet_m = _EXCEL_QUOTED_SHEET_RE.match(text, idx)
            if sheet_m is not None:
                idx = sheet_m.end()
                continue
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
            if depth == 0:
                if _has_excel_prose_gap(text[open_pos + 1 : idx]):
                    return None
                return idx + 1
        idx += 1
    return None


def _strip_excel_strings(expr: str) -> str:
    parts: list[str] = []
    idx = 0
    n = len(expr)
    while idx < n:
        if expr[idx] == '"':
            end_str = _scan_excel_string(expr, idx)
            if end_str is None:
                break
            parts.append(" ")
            idx = end_str
            continue
        parts.append(expr[idx])
        idx += 1
    return "".join(parts)


def _peel_excel_outer_parens_and_unary(expr: str) -> str:
    """Strip redundant outer matching parentheses and leading unary ``+``/``-`` signs."""
    cur = expr.strip()
    while cur:
        if cur[0] in "+-":
            cur = cur.lstrip("+- \t")
            continue
        if (
            cur.startswith("(")
            and cur.endswith(")")
            and _scan_balanced_excel_parens(cur, 0) == len(cur)
        ):
            cur = cur[1:-1].strip()
            continue
        break
    return cur


def _consume_excel_operand(text: str, pos: int) -> int | None:
    n = len(text)
    if pos >= n:
        return None
    unary = _EXCEL_UNARY_RE.match(text, pos)
    if unary is not None:
        pos = unary.end()
        if pos >= n:
            return None
    ch = text[pos]
    if ch == "(":
        end = _scan_balanced_excel_parens(text, pos)
        if end is None:
            return None
    elif ch == '"':
        end = _scan_excel_string(text, pos)
        if end is None:
            return None
    else:
        func_m = _EXCEL_FUNC_HEAD_RE.match(text, pos)
        if func_m is not None:
            end = _scan_balanced_excel_parens(text, func_m.end() - 1)
            if end is None:
                return None
        else:
            cell_m = _EXCEL_CELL_REF_RE.match(text, pos)
            if cell_m is not None:
                end = cell_m.end()
            else:
                num_m = _EXCEL_NUM_RE.match(text, pos)
                if num_m is not None:
                    end = num_m.end()
                else:
                    bool_m = _EXCEL_BOOL_RE.match(text, pos)
                    if bool_m is not None:
                        end = bool_m.end()
                    else:
                        return None
    if end < n and text[end] == "%":
        end += 1
    return end


def _scrub_excel_formulas(text: str) -> str:
    """Scrub genuine Excel formulas (balanced parens & chained ops) before DigComp scanning."""
    if "=" not in text:
        return text
    out: list[str] = []
    n = len(text)
    idx = 0
    while idx < n:
        eq_pos = text.find("=", idx)
        if eq_pos == -1:
            out.append(text[idx:])
            break
        if (
            (eq_pos > 0 and (text[eq_pos - 1].isalnum() or text[eq_pos - 1] in "_="))
            or eq_pos + 1 >= n
            or text[eq_pos + 1].isspace()
        ):
            out.append(text[idx : eq_pos + 1])
            idx = eq_pos + 1
            continue

        pos = eq_pos + 1
        cur: int | None = None
        started_with_paren = False
        started_with_num = False
        paren_inner = ""

        unary_m = _EXCEL_UNARY_RE.match(text, pos)
        if unary_m is not None:
            pos = unary_m.end()

        if pos < n:
            func_m = _EXCEL_FUNC_HEAD_RE.match(text, pos)
            if func_m is not None:
                cur = _scan_balanced_excel_parens(text, func_m.end() - 1)
            elif text[pos] == "(":
                started_with_paren = True
                cur = _scan_balanced_excel_parens(text, pos)
                if cur is not None:
                    paren_inner = text[pos + 1 : cur - 1]
            else:
                cell_m = _EXCEL_CELL_REF_RE.match(text, pos)
                if cell_m is not None:
                    cur = cell_m.end()
                else:
                    num_m = _EXCEL_NUM_RE.match(text, pos)
                    if num_m is not None:
                        started_with_num = True
                        cur = num_m.end()

        if cur is None:
            out.append(text[idx : eq_pos + 1])
            idx = eq_pos + 1
            continue

        if cur < n and text[cur] == "%":
            cur += 1

        first_end = cur
        chained = 0
        while cur < n:
            op_m = _EXCEL_BINOP_RE.match(text, cur)
            if op_m is None:
                break
            next_end = _consume_excel_operand(text, op_m.end())
            if next_end is None:
                break
            cur = next_end
            chained += 1

        if started_with_num:
            if chained == 0:
                out.append(text[idx : eq_pos + 1])
                idx = eq_pos + 1
                continue
            tail_no_str = _strip_excel_strings(text[first_end:cur])
            if not (
                _EXCEL_CELL_REF_RE.search(tail_no_str)
                or _EXCEL_FUNC_HEAD_RE.search(tail_no_str)
            ):
                out.append(text[idx : eq_pos + 1])
                idx = eq_pos + 1
                continue

        if started_with_paren and chained == 0:
            inner_no_str = _strip_excel_strings(paren_inner)
            inner_unwrapped = _peel_excel_outer_parens_and_unary(inner_no_str)
            has_formula_signal = bool(
                _EXCEL_INNER_OP_RE.search(inner_unwrapped)
                or _EXCEL_FUNC_HEAD_RE.search(inner_no_str)
                or _EXCEL_CELL_REF_RE.search(inner_no_str)
            )
            if not has_formula_signal:
                out.append(text[idx : eq_pos + 1])
                idx = eq_pos + 1
                continue

        out.append(text[idx:eq_pos])
        out.append(" ")
        idx = cur

    return "".join(out)


def _scrub_non_digcomp_numbers(text: str) -> str:
    cleaned = _MOS_REF_SCRUB_RE.sub(" ", text)
    cleaned = _CURRENCY_SCRUB_RE.sub(" ", cleaned)
    cleaned = _scrub_excel_formulas(cleaned)
    return _SPACED_UNIT_SCRUB_RE.sub(" ", cleaned)


def find_nvt_digcomp_codes(
    codes_or_text: str | Iterable[str], *, is_html: bool | None = None
) -> list[str]:
    """Return any MBO Raad omitted ``nvt`` DigComp codes (2.3, 2.5, 3.4, 4.3) found."""
    violations: list[str] = []
    if isinstance(codes_or_text, str):
        treat_as_html = _looks_like_html(codes_or_text) if is_html is None else is_html
        if treat_as_html:
            parsed = parse_html(codes_or_text)
            target_text = " ".join(
                part for part in (parsed.title, parsed.visible_text) if part
            ).strip()
        else:
            target_text = codes_or_text
        scrubbed = _scrub_non_digcomp_numbers(target_text)
        for match in _NVT_CODE_RE.finditer(scrubbed):
            start = max(0, match.start() - 18)
            end = min(len(scrubbed), match.end() + 18)
            context = scrubbed[start:end].replace("\n", " ").strip()
            violations.append(f"nvt DigComp code {match.group(1)!r} in {context!r}")
        return violations

    for entry in codes_or_text:
        item = str(entry)
        scrubbed = _MOS_REF_SCRUB_RE.sub(" ", item)
        for match in _NVT_CODE_RE.finditer(scrubbed):
            violations.append(f"nvt DigComp code {match.group(1)!r} in {item!r}")
    return violations


def assert_no_nvt_digcomp_codes(
    codes_or_text: str | Iterable[str],
    source_label: str = "",
    *,
    is_html: bool | None = None,
) -> None:
    """Assert that no MBO Raad omitted ``nvt`` DigComp codes (2.3, 2.5, 3.4, 4.3) appear."""
    violations = find_nvt_digcomp_codes(codes_or_text, is_html=is_html)
    if violations:
        prefix = f"[{source_label}] " if source_label else ""
        details = "\n  - ".join(violations)
        raise AssertionError(
            f"{prefix}Forbidden MBO Raad nvt DigComp code(s) found ({len(violations)}):\n  - {details}"
        )


# --- EU Emblem Compliance Scanner ---

_EU_EMBLEM_STRICT_RE = re.compile(
    r"(?<![A-Za-z0-9])(?:eu[-_ ]?(?:flag|emblem|logo)|flag[-_ ]of[-_ ]europe)(?![A-Za-z0-9])",
    re.IGNORECASE,
)
_EU_EMBLEM_GRAPHIC_RE = re.compile(
    r"(?<![A-Za-z0-9])(?:eu[-_ ]?(?:flag|emblem|logo)|flag[-_ ]of[-_ ]europe|european[-_ ]union|ec\.europa\.eu)(?![A-Za-z0-9])",
    re.IGNORECASE,
)
_EU_BLUE_RE = re.compile(r"(?:#003399\b|#039\b|rgb\(\s*0\s*,\s*51\s*,\s*153\s*\))", re.IGNORECASE)
_EU_YELLOW_RE = re.compile(
    r"(?:#ffcc00\b|#fc0\b|rgb\(\s*255\s*,\s*204\s*,\s*0\s*\))", re.IGNORECASE
)
_EU_ICON_LINK_RELS = frozenset({"icon", "shortcut", "apple-touch-icon", "mask-icon"})


def _find_eu_emblem(html_text: str, *, _depth: int = 0) -> list[str]:
    parsed = parse_html(html_text)
    violations: list[str] = []

    for tag in parsed.tags:
        if tag.tag == "svg":
            continue
        is_image_input = (
            tag.tag == "input"
            and (tag.attrs.get("type") or "").strip().lower() == "image"
        )
        graphic_attrs: tuple[str, ...] = ()
        strict_attrs: tuple[str, ...] = ()
        srcset_attr_name = ""
        srcset_val = ""
        if tag.tag == "img":
            graphic_attrs = ("src", "alt", "id", "class", "aria-label", "title")
            srcset_attr_name = "srcset"
            srcset_val = tag.attrs.get("srcset") or ""
        elif is_image_input:
            graphic_attrs = ("src", "alt", "id", "class", "aria-label", "title")
        elif tag.tag == "object":
            graphic_attrs = ("data", "src", "id", "class", "aria-label", "title")
        elif tag.tag == "embed":
            graphic_attrs = ("src", "id", "class", "aria-label", "title")
        elif tag.tag == "source":
            graphic_attrs = ("src", "id", "class", "aria-label", "title")
            srcset_attr_name = "srcset"
            srcset_val = tag.attrs.get("srcset") or ""
        elif tag.tag in {"image", "use"}:
            graphic_attrs = ("href", "xlink:href", "id", "class", "aria-label", "title")
        elif tag.tag == "video":
            graphic_attrs = ("poster",)
            strict_attrs = ("id", "class", "aria-label", "title")
        elif tag.tag == "link":
            rel_tokens = set((tag.attrs.get("rel") or "").lower().split())
            as_val = (tag.attrs.get("as") or "").strip().lower()
            is_icon_link = bool(rel_tokens & _EU_ICON_LINK_RELS)
            is_image_link = as_val == "image"
            if is_icon_link or is_image_link:
                graphic_attrs = ("href",)
            if is_image_link:
                srcset_attr_name = "imagesrcset"
                srcset_val = tag.attrs.get("imagesrcset") or ""
            strict_attrs = ("id", "class", "aria-label", "title")
        else:
            strict_attrs = ("id", "class", "aria-label", "title")

        flagged = False
        for attr in graphic_attrs:
            val = tag.attrs.get(attr) or ""
            if val and _EU_EMBLEM_GRAPHIC_RE.search(val):
                violations.append(
                    f"line {tag.lineno}: <{tag.tag} {attr}={val!r}> references EU emblem/flag"
                )
                flagged = True
                break

        if not flagged:
            for attr in strict_attrs:
                val = tag.attrs.get(attr) or ""
                if val and _EU_EMBLEM_STRICT_RE.search(val):
                    violations.append(
                        f"line {tag.lineno}: <{tag.tag} {attr}={val!r}> references EU emblem/flag"
                    )
                    flagged = True
                    break

        if not flagged and srcset_val:
            for src_url in _iter_srcset_urls(srcset_val):
                if _EU_EMBLEM_GRAPHIC_RE.search(src_url):
                    violations.append(
                        f"line {tag.lineno}: <{tag.tag} {srcset_attr_name}={src_url!r}> references EU emblem/flag"
                    )
                    break

    for style in parsed.styles:
        for url in _extract_css_urls(style.text):
            if _EU_EMBLEM_GRAPHIC_RE.search(url):
                violations.append(
                    f"line {style.lineno}: <style> url({url!r}) references EU emblem/flag"
                )

    for lineno, tag_name, style_val in parsed.inline_style_attrs:
        for url in _extract_css_urls(style_val):
            if _EU_EMBLEM_GRAPHIC_RE.search(url):
                violations.append(
                    f"line {lineno}: <{tag_name} style> url({url!r}) references EU emblem/flag"
                )

    for svg in parsed.svg_details:
        named_fields = [
            svg.attrs.get("id") or "",
            svg.attrs.get("class") or "",
            svg.attrs.get("aria-label") or "",
            svg.attrs.get("title") or "",
            svg.title_text,
        ]
        if any(
            _EU_EMBLEM_GRAPHIC_RE.search(field_val)
            for field_val in named_fields
            if field_val
        ):
            violations.append(f"line {svg.lineno}: <svg> metadata references EU emblem/flag")
            continue
        joined_colors = " ".join(svg.color_values)
        if (
            svg.star_shape_count >= 12
            and _EU_BLUE_RE.search(joined_colors)
            and _EU_YELLOW_RE.search(joined_colors)
        ):
            violations.append(
                f"line {svg.lineno}: inline <svg> matches 12-star EU flag palette (#003399 + #FFCC00)"
            )

    for iframe in parsed.iframes:
        srcdoc = iframe.attrs.get("srcdoc")
        if srcdoc and _depth < 4:
            for nested in _find_eu_emblem(srcdoc, _depth=_depth + 1):
                violations.append(f"line {iframe.lineno}: <iframe srcdoc> {nested}")

    return violations


def find_eu_emblem(html_text: str) -> list[str]:
    """Detect forbidden EU flag/emblem elements, images, CSS URLs, or 12-star EU SVGs."""
    return _find_eu_emblem(html_text, _depth=0)


def assert_no_eu_emblem(html_text: str, source_label: str = "") -> None:
    """Assert no EU flag or emblem is placed on DigComp adaptations (PROJECT.md)."""
    violations = find_eu_emblem(html_text)
    if violations:
        prefix = f"[{source_label}] " if source_label else ""
        details = "\n  - ".join(violations)
        raise AssertionError(
            f"{prefix}Forbidden EU emblem/flag detected ({len(violations)}):\n  - {details}"
        )


# ---------------------------------------------------------------------------
# 5. Live Browser / DOM Assertion Helpers (Page & Frame Compatible)
# ---------------------------------------------------------------------------


def assert_no_runtime_errors(probe: PageProbe) -> None:
    """Assert zero console errors, page errors, failed/HTTP>=400 requests, or external calls."""
    issues: list[str] = []
    if probe.console_errors:
        issues.append(f"console.error ({len(probe.console_errors)}): {probe.console_errors}")
    if probe.page_errors:
        issues.append(f"pageerror ({len(probe.page_errors)}): {probe.page_errors}")
    if probe.http_errors:
        issues.append(f"HTTP >=400 ({len(probe.http_errors)}): {probe.http_errors}")
    if probe.failed_requests:
        issues.append(
            f"failed requests ({len(probe.failed_requests)}): {probe.failed_requests}"
        )
    if probe.external_requests:
        issues.append(
            f"external requests ({len(probe.external_requests)}): {probe.external_requests}"
        )
    if issues:
        joined = "\n  - ".join(issues)
        raise AssertionError(
            f"Runtime error(s) captured on {probe.url}:\n  - {joined}"
        )


_OVERFLOW_CHECK_JS = """
(tolerancePx) => {
    const docEl = document.documentElement;
    const body = document.body;
    const clientWidth = docEl ? docEl.clientWidth : 0;
    const docScroll = docEl ? docEl.scrollWidth : 0;
    const bodyScroll = body ? body.scrollWidth : 0;
    const scrollWidth = Math.max(docScroll, bodyScroll);
    const overflowPx = scrollWidth - clientWidth;
    const culprits = [];
    if (overflowPx > tolerancePx && body) {
        for (const el of body.querySelectorAll('*')) {
            const rect = el.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) continue;
            const selfStyle = window.getComputedStyle(el);
            const selfClips = (
                selfStyle.overflowX === 'auto'
                || selfStyle.overflowX === 'scroll'
                || selfStyle.overflowX === 'hidden'
                || selfStyle.overflowX === 'clip'
            );
            const effectiveRight = selfClips
                ? rect.right
                : Math.max(rect.right, rect.left + el.scrollWidth);
            if (effectiveRight <= clientWidth + tolerancePx) continue;
            let clippedByScrollContainer = false;
            let parent = el.parentElement;
            while (parent && parent !== body && parent !== docEl) {
                const ps = window.getComputedStyle(parent);
                if (
                    ps.overflowX === 'auto'
                    || ps.overflowX === 'scroll'
                    || ps.overflowX === 'hidden'
                    || ps.overflowX === 'clip'
                ) {
                    const pr = parent.getBoundingClientRect();
                    if (pr.right <= clientWidth + tolerancePx) {
                        clippedByScrollContainer = true;
                        break;
                    }
                }
                parent = parent.parentElement;
            }
            if (!clippedByScrollContainer) {
                culprits.push({
                    tag: el.tagName.toLowerCase(),
                    id: el.id || '',
                    cls: typeof el.className === 'string' ? el.className.slice(0, 40) : '',
                    right: Math.round(effectiveRight * 10) / 10,
                    width: Math.round(Math.max(rect.width, el.scrollWidth) * 10) / 10,
                });
                if (culprits.length >= 8) break;
            }
        }
    }
    return { clientWidth, scrollWidth, overflowPx, culprits };
}
"""


def assert_no_horizontal_overflow(
    target: Page | Frame, tolerance_px: int = 1
) -> None:
    """Assert zero page-level horizontal overflow on a Playwright ``Page`` or ``Frame``."""
    info = target.evaluate(_OVERFLOW_CHECK_JS, tolerance_px)
    if info["overflowPx"] > tolerance_px:
        raise AssertionError(
            "Horizontal overflow detected: "
            f"scrollWidth={info['scrollWidth']}px > clientWidth={info['clientWidth']}px "
            f"(overflow={info['overflowPx']}px, tolerance={tolerance_px}px); "
            f"culprits={info['culprits']}"
        )


_TOUCH_TARGET_CHECK_JS = """
({ selector, minPx }) => {
    const nodes = Array.from(document.querySelectorAll(selector));
    let visibleCount = 0;
    const tooSmall = [];
    for (const el of nodes) {
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const isVisible = typeof el.checkVisibility === 'function'
            ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
            : (
                style.display !== 'none'
                && style.visibility !== 'hidden'
                && parseFloat(style.opacity || '1') > 0
            );
        const isSrOnly = (
            (rect.width <= 1 && rect.height <= 1 && style.overflow === 'hidden')
            || style.clip === 'rect(0px, 0px, 0px, 0px)'
            || style.clipPath === 'inset(50%)'
        );
        if (!isVisible || isSrOnly || rect.width <= 0 || rect.height <= 0) {
            continue;
        }
        visibleCount += 1;
        if (rect.width < minPx - 0.5 || rect.height < minPx - 0.5) {
            tooSmall.push({
                tag: el.tagName.toLowerCase(),
                id: el.id || '',
                text: (el.textContent || '').trim().slice(0, 40),
                width: Math.round(rect.width * 10) / 10,
                height: Math.round(rect.height * 10) / 10,
                position: style.position,
            });
        }
    }
    return { totalMatched: nodes.length, visibleCount, tooSmall };
}
"""


def assert_touch_targets_min_size(
    target: Page | Frame,
    selector: str,
    min_px: int = 44,
    min_count: int = 1,
) -> None:
    """Assert visible matching interactive controls meet the ``min_px x min_px`` touch rule."""
    info = target.evaluate(
        _TOUCH_TARGET_CHECK_JS, {"selector": selector, "minPx": min_px}
    )
    if info["visibleCount"] < min_count:
        raise AssertionError(
            f"Expected at least {min_count} visible touch target(s) matching {selector!r}, "
            f"found {info['visibleCount']} (total DOM matched: {info['totalMatched']})"
        )
    if info["tooSmall"]:
        raise AssertionError(
            f"Undersized touch target(s) (<{min_px}x{min_px}px) matching {selector!r}: "
            f"{info['tooSmall']}"
        )


_SIMULATOR_INTERACTIVITY_JS = """
(selector) => {
    const root = document.querySelector(selector);
    if (!root) {
        return {
            exists: false,
            visible: false,
            totalEnabledInteractive: 0,
            radios: 0,
            checkboxes: 0,
            quizSubmitButtons: 0,
            quizOptionButtons: 0,
            textInputs: 0,
            selects: 0,
            draggables: 0,
            richWidgets: 0,
            workspaceButtons: 0,
            clickableItems: 0,
            genuineWorkspaceControls: 0,
        };
    }

    const rootRect = root.getBoundingClientRect();
    const rootVisible = (
        rootRect.width > 0
        && rootRect.height > 0
        && (
            typeof root.checkVisibility !== 'function'
            || root.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
        )
    );

    const isUsable = (el) => {
        if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') {
            return false;
        }
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return false;
        if (typeof el.checkVisibility === 'function') {
            return el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
        }
        return (
            style.display !== 'none'
            && style.visibility !== 'hidden'
            && parseFloat(style.opacity || '1') > 0
        );
    };

    const submitTextRe = /^(?:(?:controleer|controleren)(?:\\s+(?:(?:je|jouw|mijn|het|de)\\s+)?(?:antwoord(?:en)?|keuze|stap))?|(?:(?:je|jouw|mijn|het|de)\\s+)?antwoord(?:en)?\\s+(?:controleren|indienen|bevestigen|verzenden)|(?:volgende|vorige)(?:\\s+(?:vraag|stap|opdracht))?|(?:ga\\s+)?verder|(?:opdracht\\s+)?(?:afronden|inleveren|indienen)|verzend(?:en)?|bevestig(?:en)?|antwoord|opnieuw(?:\\s+proberen)?|(?:toon\\s+)?hint(?:\\s+tonen)?|check(?:\\s+(?:your\\s+)?answer)?|submit(?:\\s+(?:your\\s+)?answer)?|next(?:\\s+question)?|previous(?:\\s+question)?|finish|done|ok|klaar)$/;
    const quizOptionTextRe = /^[A-Da-d][.):]\\s+/;
    const quizOptionClassRe = /(?:^|\\s|-)(?:quiz-option|mcq-option|choice-option)(?:\\s|$|-)/i;

    const normalizeLabel = (raw) => (raw || '')
        .normalize('NFC')
        .toLowerCase()
        .replace(/[^\\p{L}\\p{N}\\s/&]+/gu, ' ')
        .replace(/\\s+/g, ' ')
        .trim();

    const isPassiveSubmitLabel = (norm) => {
        if (!norm) return false;
        if (submitTextRe.test(norm)) return true;
        const parts = norm
            .split(/(?:\\s*[/&]\\s*|\\s+en\\s+)/)
            .map((part) => part.trim())
            .filter(Boolean);
        return parts.length >= 2 && parts.every((part) => submitTextRe.test(part));
    };

    const radios = new Set();
    const checkboxes = new Set();
    const quizSubmitButtons = new Set();
    const quizOptionButtons = new Set();
    const textInputs = new Set();
    const selects = new Set();
    const draggables = new Set();
    const richWidgets = new Set();
    const workspaceButtons = new Set();
    const clickableItems = new Set();

    for (const el of root.querySelectorAll('input[type="radio"], [role="radio"]')) {
        if (isUsable(el)) radios.add(el);
    }
    for (const el of root.querySelectorAll('input[type="checkbox"], [role="checkbox"]')) {
        if (isUsable(el)) checkboxes.add(el);
    }

    const buttonSelector = 'button, input[type="button"], input[type="submit"], [role="button"]';
    for (const el of root.querySelectorAll(buttonSelector)) {
        if (!isUsable(el) || radios.has(el) || checkboxes.has(el)) continue;
        const label = (
            el.tagName.toLowerCase() === 'input'
                ? (el.value || '')
                : (el.textContent || '')
        ).trim();
        const normalizedLabel = normalizeLabel(label);
        const effectiveLabel = normalizedLabel || normalizeLabel(el.getAttribute('aria-label'));
        const cls = typeof el.className === 'string' ? el.className : '';
        const isQuizAttr = el.hasAttribute('data-quiz-option') || el.hasAttribute('data-mcq-option');
        if (isPassiveSubmitLabel(effectiveLabel)) {
            quizSubmitButtons.add(el);
        } else if (quizOptionTextRe.test(label) || quizOptionClassRe.test(cls) || isQuizAttr) {
            quizOptionButtons.add(el);
        } else {
            workspaceButtons.add(el);
        }
    }

    const excludedQuizNodes = new Set([
        ...radios,
        ...checkboxes,
        ...quizSubmitButtons,
        ...quizOptionButtons,
    ]);

    const textSel = [
        'input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"])',
        'textarea',
        '[contenteditable="true"]',
        '[contenteditable=""]',
    ].join(', ');
    for (const el of root.querySelectorAll(textSel)) {
        if (isUsable(el) && !excludedQuizNodes.has(el)) textInputs.add(el);
    }

    for (const el of root.querySelectorAll('select, [role="combobox"], [role="listbox"]')) {
        if (isUsable(el) && !excludedQuizNodes.has(el)) selects.add(el);
    }

    for (const el of root.querySelectorAll('[draggable="true"]')) {
        if (isUsable(el) && !excludedQuizNodes.has(el)) draggables.add(el);
    }

    const richSel = [
        'canvas',
        '[role="grid"]',
        '[role="gridcell"]',
        '[role="treeitem"]',
        '[role="tab"]',
        '[role="slider"]',
        '[role="switch"]',
        '[role="menuitem"]',
        '[role="toolbar"] button',
        'table td[tabindex]',
        'table td button',
        '[data-cell]',
        '[data-slide]',
        '[data-action]',
    ].join(', ');
    for (const el of root.querySelectorAll(richSel)) {
        if (isUsable(el) && !excludedQuizNodes.has(el)) richWidgets.add(el);
    }

    const clickSel = '[tabindex="0"], a[href], svg [role="button"], svg [tabindex]';
    for (const el of root.querySelectorAll(clickSel)) {
        if (
            el.tagName.toLowerCase() !== 'summary'
            && isUsable(el)
            && !excludedQuizNodes.has(el)
        ) {
            clickableItems.add(el);
        }
    }

    const genuineSet = new Set([
        ...textInputs,
        ...selects,
        ...draggables,
        ...richWidgets,
        ...workspaceButtons,
        ...clickableItems,
    ]);
    const totalSet = new Set([...excludedQuizNodes, ...genuineSet]);

    return {
        exists: true,
        visible: rootVisible,
        totalEnabledInteractive: totalSet.size,
        radios: radios.size,
        checkboxes: checkboxes.size,
        quizSubmitButtons: quizSubmitButtons.size,
        quizOptionButtons: quizOptionButtons.size,
        textInputs: textInputs.size,
        selects: selects.size,
        draggables: draggables.size,
        richWidgets: richWidgets.size,
        workspaceButtons: workspaceButtons.size,
        clickableItems: clickableItems.size,
        genuineWorkspaceControls: genuineSet.size,
    };
}
"""


def inspect_simulator_interactivity(
    target: Page | Frame, engine_selector: str = "[data-simulator-engine]"
) -> dict[str, Any]:
    """Inspect enabled visible controls inside a simulator mount container."""
    return dict(target.evaluate(_SIMULATOR_INTERACTIVITY_JS, engine_selector))


def assert_no_passive_quiz_only(
    target: Page | Frame, engine_selector: str = "[data-simulator-engine]"
) -> None:
    """Assert simulator container renders genuine interactive workspace controls, not a quiz stub."""
    metrics = inspect_simulator_interactivity(target, engine_selector)
    if not metrics["exists"]:
        raise AssertionError(
            f"Simulator container {engine_selector!r} does not exist in DOM"
        )
    if not metrics["visible"]:
        raise AssertionError(
            f"Simulator container {engine_selector!r} is hidden or zero-sized"
        )
    if metrics["totalEnabledInteractive"] == 0:
        raise AssertionError(
            f"Simulator container {engine_selector!r} has zero enabled interactive controls "
            f"(static/dead stub): {metrics}"
        )
    if (metrics["radios"] + metrics["checkboxes"]) > 0 and metrics[
        "genuineWorkspaceControls"
    ] == 0:
        raise AssertionError(
            f"Passive radio/checkbox quiz stub detected inside {engine_selector!r} "
            f"(zero genuine workspace controls): {metrics}"
        )
    if metrics["quizOptionButtons"] >= 2 and metrics["genuineWorkspaceControls"] == 0:
        raise AssertionError(
            f"Passive A/B/C/D multiple-choice button quiz stub detected inside "
            f"{engine_selector!r}: {metrics}"
        )
    if metrics["genuineWorkspaceControls"] == 0:
        raise AssertionError(
            f"Simulator stub detected inside {engine_selector!r}: only generic submit/finish "
            f"button(s) with zero genuine simulator workspace controls: {metrics}"
        )


# ---------------------------------------------------------------------------
# 6. E2ETestCase Base Class
# ---------------------------------------------------------------------------


class E2ETestCase(unittest.TestCase):
    """Base ``unittest.TestCase`` managing shared HTTP server, Chromium contexts, and assertions."""

    SITE_ROOT_OVERRIDE: ClassVar[Path | None] = None

    def site_root(self) -> Path:
        active = getattr(self, "_active_root_override", None)
        if active is not None:
            return Path(active).resolve()
        if self.SITE_ROOT_OVERRIDE is not None:
            return self.SITE_ROOT_OVERRIDE.resolve()
        return get_site_root()

    def get_server(self) -> StaticSiteServer:
        return get_shared_server(self.site_root())

    def base_url(self) -> str:
        return self.get_server().base_url

    @contextlib.contextmanager
    def override_site_root(
        self, root_dir: Path | str, *, stop_server_on_exit: bool = True
    ) -> Iterator[Path]:
        prev_override = getattr(self, "_active_root_override", None)
        with override_site_root(
            root_dir, stop_server_on_exit=stop_server_on_exit
        ) as resolved:
            self._active_root_override = resolved
            try:
                yield resolved
            finally:
                self._active_root_override = prev_override

    def _resolve_site_path(self, rel_path: str) -> Path:
        root = self.site_root().resolve()
        raw = Path(rel_path)
        if raw.is_absolute():
            self.fail(
                f"Site path must be relative to site_root ({root}), got absolute path: {rel_path!r}"
            )
        target = (root / raw).resolve()
        try:
            target.relative_to(root)
        except ValueError:
            self.fail(
                f"Site path escapes site_root ({root}): {rel_path!r} (resolved: {target})"
            )
        return target

    def assert_file_exists(self, rel_path: str) -> Path:
        target = self._resolve_site_path(rel_path)
        if not target.is_file():
            self.fail(f"Required site file does not exist: {rel_path} (resolved: {target})")
        return target

    def read_site_file(self, rel_path: str, *, encoding: str = "utf-8") -> str:
        target = self.assert_file_exists(rel_path)
        return target.read_text(encoding=encoding)

    def open_page(
        self,
        rel_path: str,
        query: str = "",
        viewport: str | dict[str, int] = "desktop",
        expect_ok: bool = True,
        block_local_storage: bool = False,
        init_script: str | None = None,
        wait_until: str = "load",
        timeout_ms: int = 10000,
    ) -> PageProbe:
        url = self.get_server().url_for(rel_path, query=query)
        probe = get_browser_manager().open_url(
            url,
            viewport=viewport,
            expect_ok=expect_ok,
            block_local_storage=block_local_storage,
            init_script=init_script,
            wait_until=wait_until,
            timeout_ms=timeout_ms,
        )
        self.addCleanup(probe.close)
        return probe

    def open_file_url(
        self,
        rel_path: str,
        query: str = "",
        viewport: str | dict[str, int] = "desktop",
        expect_ok: bool = True,
        block_local_storage: bool = False,
        init_script: str | None = None,
        wait_until: str = "load",
        timeout_ms: int = 10000,
    ) -> PageProbe:
        target = self._resolve_site_path(rel_path)
        if expect_ok and not target.is_file():
            self.fail(
                f"Expected local file to exist for file:// navigation: {rel_path} "
                f"(resolved: {target})"
            )
        url = target.as_uri()
        clean_query = query.lstrip("?&")
        if clean_query:
            url = f"{url}?{clean_query}"
        probe = get_browser_manager().open_url(
            url,
            viewport=viewport,
            expect_ok=expect_ok,
            block_local_storage=block_local_storage,
            init_script=init_script,
            wait_until=wait_until,
            timeout_ms=timeout_ms,
        )
        self.addCleanup(probe.close)
        return probe

    def open_in_iframe(
        self,
        iframe_src_rel_path: str,
        query: str = "",
        viewport: str | dict[str, int] = "canvas",
        sandbox_storage: bool = False,
        init_script: str | None = None,
        wait_until: str = "load",
        timeout_ms: int = 10000,
    ) -> tuple[PageProbe, Frame]:
        rel = iframe_src_rel_path.lstrip("/")
        clean_query = query.lstrip("?&")
        if clean_query:
            sep = "&" if "?" in rel else "?"
            rel = f"{rel}{sep}{clean_query}"
        iframe_src = f"/{rel}"
        host_query = urllib.parse.urlencode(
            {
                "src": iframe_src,
                "sandbox_storage": "1" if sandbox_storage else "0",
            }
        )
        host_url = self.get_server().url_for("/__e2e_iframe_host__", query=host_query)
        probe = get_browser_manager().open_url(
            host_url,
            viewport=viewport,
            expect_ok=True,
            block_local_storage=False,
            init_script=init_script,
            wait_until=wait_until,
            timeout_ms=timeout_ms,
        )
        self.addCleanup(probe.close)

        frame = probe.page.frame(name="e2e-host-iframe")
        if frame is None:
            handle = probe.page.locator("#e2e-host-iframe").element_handle(
                timeout=timeout_ms
            )
            if handle is not None:
                frame = handle.content_frame()
        if frame is None:
            self.fail(
                f"Failed to resolve child iframe #e2e-host-iframe for {iframe_src!r}"
            )
        if wait_until in {"load", "domcontentloaded", "networkidle"}:
            frame.wait_for_load_state(wait_until, timeout=timeout_ms)
        return probe, frame

    # Assertion helper methods mirroring module-level functions
    def assert_no_runtime_errors(self, probe: PageProbe) -> None:
        assert_no_runtime_errors(probe)

    def assert_no_horizontal_overflow(
        self, target: Page | Frame, tolerance_px: int = 1
    ) -> None:
        assert_no_horizontal_overflow(target, tolerance_px=tolerance_px)

    def assert_touch_targets_min_size(
        self,
        target: Page | Frame,
        selector: str,
        min_px: int = 44,
        min_count: int = 1,
    ) -> None:
        assert_touch_targets_min_size(
            target, selector, min_px=min_px, min_count=min_count
        )

    def assert_no_external_cdns(
        self, html_text: str, source_label: str = ""
    ) -> None:
        assert_no_external_cdns(html_text, source_label=source_label)

    def assert_no_module_or_local_fetch(
        self, text: str, source_label: str = "", *, is_html: bool | None = None
    ) -> None:
        assert_no_module_or_local_fetch(
            text, source_label=source_label, is_html=is_html
        )

    def assert_classic_script_offline_safe(
        self, text: str, source_label: str = "", *, is_html: bool | None = None
    ) -> None:
        assert_no_module_or_local_fetch(
            text, source_label=source_label, is_html=is_html
        )

    def assert_relative_asset_paths(
        self, html_text: str, source_label: str = ""
    ) -> None:
        assert_relative_asset_paths(html_text, source_label=source_label)

    def assert_no_passive_quiz_only(
        self, target: Page | Frame, engine_selector: str = "[data-simulator-engine]"
    ) -> None:
        assert_no_passive_quiz_only(target, engine_selector=engine_selector)

    def assert_no_placeholder_text(
        self, text: str, source_label: str = "", *, is_html: bool | None = None
    ) -> None:
        assert_no_placeholder_text(text, source_label=source_label, is_html=is_html)

    def assert_no_nvt_digcomp_codes(
        self,
        codes_or_text: str | Iterable[str],
        source_label: str = "",
        *,
        is_html: bool | None = None,
    ) -> None:
        assert_no_nvt_digcomp_codes(
            codes_or_text, source_label=source_label, is_html=is_html
        )

    def assert_no_eu_emblem(
        self, html_text: str, source_label: str = ""
    ) -> None:
        assert_no_eu_emblem(html_text, source_label=source_label)


# ---------------------------------------------------------------------------
# 7. MockSiteBuilder (Isolated /tmp Fixtures for --self-test & Adversarial Audits)
# ---------------------------------------------------------------------------

_MOCK_TOKENS_CSS = """
:root {
  --roc-red: #ED1A3B;
  --roc-anthracite: #1B1918;
  --roc-charcoal: #1E252D;
  --roc-bg: #F4F5F7;
  --roc-surface: #FFFFFF;
  --roc-success: #0D8A52;
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  max-width: 100%;
  background: var(--roc-bg);
  color: var(--roc-anthracite);
  font-family: system-ui, -apple-system, sans-serif;
}
header, nav, main {
  width: 100%;
  max-width: 100%;
  padding: 12px 16px;
}
header {
  background: var(--roc-surface);
  border-bottom: 3px solid var(--roc-red);
}
h1 {
  font-size: clamp(1.2rem, 5vw, 1.75rem);
  overflow-wrap: anywhere;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
button, a.btn, input[type="text"], textarea, select {
  min-width: 44px;
  min-height: 44px;
  max-width: 100%;
  padding: 8px 12px;
  font-size: 16px;
}
.scroll-wrap {
  max-width: 100%;
  overflow-x: auto;
}
.wide-inner {
  width: 900px;
  padding: 8px;
}
.is-hidden {
  display: none !important;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
body.is-embed header,
body.is-embed nav,
body.is-embed footer,
body.is-locked header,
body.is-locked nav,
body.is-locked footer {
  display: none;
}
.cert-panel[hidden] {
  display: none;
}
"""

_MOCK_STORAGE_JS = """
(function () {
  window.O365 = window.O365 || {};
  var PREFIX = 'o365_mbo_v1_';
  var memStore = Object.create(null);
  var persistent = false;
  try {
    var probeKey = PREFIX + '__probe__';
    window.localStorage.setItem(probeKey, '1');
    window.localStorage.removeItem(probeKey);
    persistent = true;
  } catch (err) {
    persistent = false;
  }

  function safeGet(key, fallback) {
    var fullKey = PREFIX + key;
    if (persistent) {
      try {
        var raw = window.localStorage.getItem(fullKey);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        persistent = false;
      }
    }
    return Object.prototype.hasOwnProperty.call(memStore, fullKey)
      ? memStore[fullKey]
      : fallback;
  }

  function safeSet(key, value) {
    var fullKey = PREFIX + key;
    memStore[fullKey] = value;
    if (persistent) {
      try {
        window.localStorage.setItem(fullKey, JSON.stringify(value));
      } catch (err) {
        persistent = false;
      }
    }
  }

  function safeRemove(key) {
    var fullKey = PREFIX + key;
    delete memStore[fullKey];
    if (persistent) {
      try {
        window.localStorage.removeItem(fullKey);
      } catch (err) {
        persistent = false;
      }
    }
  }

  window.O365.SafeStorage = {
    isPersistent: function () { return persistent; },
    get: safeGet,
    set: safeSet,
    remove: safeRemove,
    getStudentName: function () { return safeGet('student_name', ''); },
    setStudentName: function (name) { safeSet('student_name', String(name || '')); }
  };
})();
"""

_MOCK_INDEX_HTML = """<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Microsoft 365 (Office 365) Studentvaardigheden — Mock</title>
  <link rel="stylesheet" href="css/tokens.css">
</head>
<body>
  <a href="#main-content" class="sr-only">Ga naar inhoud</a>
  <header>
    <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg" aria-label="ROCvA Westpoort logo">
      <rect width="36" height="36" rx="6" fill="#ED1A3B"></rect>
      <text x="8" y="24" fill="#FFFFFF" font-size="14">ROC</text>
    </svg>
    <h1>Microsoft 365 (Office 365) Studentvaardigheden</h1>
  </header>
  <nav aria-label="Niveaus">
    <button type="button" role="tab" data-level="1" aria-selected="true">Niveau 1</button>
    <button type="button" role="tab" data-level="2" aria-selected="false">Niveau 2</button>
    <button type="button" role="tab" data-level="3" aria-selected="false">Niveau 3</button>
    <button type="button" role="tab" data-level="4" aria-selected="false">Niveau 4</button>
    <a class="btn" href="https://learn.microsoft.com/nl-nl/" rel="noopener">Microsoft Learn</a>
  </nav>
  <main id="main-content">
    <label for="student-name-input">Naam student</label>
    <input id="student-name-input" type="text" placeholder="Vul je naam in">
    <button type="button" data-action="print-passport">Voortgangspaspoort</button>
    <div class="is-hidden" id="closed-drawer">
      <button type="button" style="width:12px;height:12px;min-width:0;min-height:0">Verborgen</button>
    </div>
    <div class="scroll-wrap">
      <div class="wide-inner">Interne scrollbare tabel binnen 100% breedte.</div>
    </div>
  </main>
  <script src="js/storage.js"></script>
</body>
</html>
"""

_MOCK_LES_HTML = """<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Les speler — Mock</title>
  <link rel="stylesheet" href="css/tokens.css">
</head>
<body>
  <header><h1>Lesoverzicht</h1></header>
  <nav><a class="btn" href="index.html">Terug naar portaal</a></nav>
  <main id="app" data-lesson-id="n1-basis-w1" data-level="1" data-onderdeel="basis" data-week="1" data-embed="false" data-locked="false">
    <button type="button" data-action="toggle-lesplan">Lesopbouw (90 min)</button>
    <section data-panel="lesplan" hidden>
      <p>Start 10 min · Uitleg 15 min · Praktijk 50 min · Reflectie 10 min · Afronding 5 min</p>
    </section>
    <div data-metric="errors">0</div>
    <div data-metric="score">0%</div>
    <div data-role="feedback">Voer een formule in.</div>
    <ul>
      <li data-check-id="chk1" data-done="false">Bereken het totaal met =SOM(A1:A3)</li>
    </ul>
    <section data-simulator-engine="excel" aria-label="Excel simulator">
      <div role="toolbar">
        <button type="button" data-action="insert-sum">AutoSom</button>
      </div>
      <label for="formula-bar">Formulebalk</label>
      <input id="formula-bar" type="text" placeholder="Typ bijv. =SOM(A1:A3)">
      <button type="button" id="apply-formula">Formule toepassen</button>
    </section>
    <section class="cert-panel" data-panel="certificate" hidden>
      <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-label="ROCvA certificaat logo">
        <rect width="32" height="32" fill="#ED1A3B"></rect>
      </svg>
      <input type="text" data-input="cert-student-name" placeholder="Naam op certificaat">
      <button type="button" data-action="print-certificate">Certificaat afdrukken</button>
    </section>
  </main>
  <script src="js/storage.js"></script>
  <script>
    (function () {
      var params = new URLSearchParams(window.location.search);
      var app = document.getElementById('app');
      var lessonId = params.get('id') || 'n1-basis-w1';
      app.setAttribute('data-lesson-id', lessonId);
      var inIframe = false;
      try {
        inIframe = window.self !== window.top;
      } catch (err) {
        inIframe = true;
      }
      var isEmbed = inIframe || params.get('embed') === 'true' || params.get('embed') === '1';
      var isLocked = isEmbed || params.get('lock') === '1' || document.body.getAttribute('data-locked') === 'true';
      if (isEmbed) {
        document.body.classList.add('is-embed');
        app.setAttribute('data-embed', 'true');
      }
      if (isLocked) {
        document.body.classList.add('is-locked');
        app.setAttribute('data-locked', 'true');
      }
      document.getElementById('apply-formula').addEventListener('click', function () {
        var val = (document.getElementById('formula-bar').value || '').trim().toUpperCase();
        var chk = document.querySelector('[data-check-id="chk1"]');
        var scoreEl = document.querySelector('[data-metric="score"]');
        var cert = document.querySelector('[data-panel="certificate"]');
        if (val.indexOf('=SOM(') === 0 || val.indexOf('=SUM(') === 0) {
          chk.setAttribute('data-done', 'true');
          scoreEl.textContent = '100%';
          cert.hidden = false;
          window.O365.SafeStorage.set('last_formula', val);
        }
      });
    })();
  </script>
</body>
</html>
"""

_MOCK_EMBED_HTML = """<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <title>Canvas LMS Embed Generator — Mock</title>
  <link rel="stylesheet" href="css/tokens.css">
</head>
<body>
  <header><h1>Canvas Embed Generator</h1></header>
  <nav><a class="btn" href="index.html">Portaal</a></nav>
  <main>
    <label for="embed-code">Embed-code</label>
    <textarea id="embed-code" data-output="embed-code"><iframe src="https://meuwsene-rocva.github.io/Office365vaardigheden/lessen/niveau-1/week-1.html?embed=true" width="100%" height="760"></iframe></textarea>
    <button type="button" data-action="copy-embed">Kopieer embed-code</button>
  </main>
</body>
</html>
"""

_MOCK_FORMS_SIMULATOR_HTML = """<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <title>Forms Simulator — Mock</title>
  <link rel="stylesheet" href="css/tokens.css">
</head>
<body>
  <main>
    <section data-simulator-engine="productivity">
      <input type="text" placeholder="Titel van formuliervraag" value="Hoe beoordeel je de stage?">
      <button type="button" data-action="add-question">Vraag toevoegen</button>
      <fieldset>
        <legend>Voorbeeld meerkeuzevraag</legend>
        <label><input type="radio" name="preview" value="1"> Goed</label>
        <label><input type="radio" name="preview" value="2"> Uitstekend</label>
      </fieldset>
    </section>
  </main>
</body>
</html>
"""

_MOCK_LOCKED_N1_W1_HTML = """<!doctype html>
<html lang="nl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Niveau 1 Week 1 — Mock</title>
  <link rel="stylesheet" href="../../css/tokens.css">
</head>
<body class="is-locked" data-lesson-id="n1-basis-w1" data-locked="true" data-root="../../">
  <main id="app" data-lesson-id="n1-basis-w1" data-level="1" data-onderdeel="basis" data-week="1" data-embed="false" data-locked="true">
    <h1>Niveau 1 — Week 1: OneDrive Basis</h1>
    <section data-simulator-engine="onedrive">
      <button type="button" data-action="new-folder">Nieuwe map</button>
    </section>
  </main>
  <script src="../../js/storage.js"></script>
</body>
</html>
"""


class MockSiteBuilder:
    """Isolated temporary site builder under ``/tmp/o365_e2e_mock_*`` for self-tests."""

    def __init__(self) -> None:
        self._temp_dir: tempfile.TemporaryDirectory[str] = (
            tempfile.TemporaryDirectory(prefix="o365_e2e_mock_")
        )
        self.root: Path = Path(self._temp_dir.name).resolve()
        self._cleaned: bool = False

    def write_file(self, rel_path: str, content: str) -> Path:
        raw_path = Path(rel_path)
        if raw_path.is_absolute():
            raise ValueError(f"MockSiteBuilder path must be relative: {rel_path!r}")
        target = (self.root / raw_path).resolve()
        try:
            target.relative_to(self.root)
        except ValueError as exc:
            raise ValueError(
                f"MockSiteBuilder blocked path traversal outside mock root: {rel_path!r}"
            ) from exc
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        return target

    def build_valid_site(self, *, site_marker: str = "VALID_MOCK_SITE") -> Path:
        self.write_file(".nojekyll", "")
        self.write_file(
            ".gitignore",
            ".agents/\n__pycache__/\n.pytest_cache/\n.DS_Store\nnode_modules/\n",
        )
        self.write_file("css/tokens.css", _MOCK_TOKENS_CSS)
        self.write_file("js/storage.js", _MOCK_STORAGE_JS)
        self.write_file(
            "index.html",
            _MOCK_INDEX_HTML.replace(
                "</h1>", f" <span data-site-marker=\"{site_marker}\"></span></h1>"
            ),
        )
        self.write_file("les.html", _MOCK_LES_HTML)
        self.write_file("embed.html", _MOCK_EMBED_HTML)
        self.write_file("forms_simulator.html", _MOCK_FORMS_SIMULATOR_HTML)
        self.write_file("lessen/niveau-1/week-1.html", _MOCK_LOCKED_N1_W1_HTML)
        return self.root

    def build_broken_fixtures(self) -> dict[str, str]:
        fixtures: dict[str, tuple[str, str]] = {
            "console_error": (
                "broken_console_error.html",
                (
                    "<!doctype html><html lang='nl'><body><h1>Broken Console</h1>"
                    "<script>console.error('deliberate console failure');</script></body></html>"
                ),
            ),
            "pageerror": (
                "broken_pageerror.html",
                (
                    "<!doctype html><html lang='nl'><body><h1>Broken PageError</h1>"
                    "<script>throw new Error('deliberate uncaught pageerror');</script></body></html>"
                ),
            ),
            "http_404": (
                "broken_http_404.html",
                (
                    "<!doctype html><html lang='nl'><body><h1>Broken 404</h1>"
                    "<script src='js/nonexistent-script-404.js'></script></body></html>"
                ),
            ),
            "overflow": (
                "broken_overflow.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'>"
                    "<meta name='viewport' content='width=device-width, initial-scale=1'></head>"
                    "<body style='margin:0'><div id='overflow-box' style='width:2400px;height:80px'>Overflow</div>"
                    "</body></html>"
                ),
            ),
            "small_touch": (
                "broken_small_touch.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'></head><body>"
                    "<button class='ok-btn' style='width:48px;height:48px'>Goed</button>"
                    "<button class='tiny-btn' style='width:24px;height:20px;padding:0;min-width:0;min-height:0'>X</button>"
                    "<button class='tiny-fixed' style='position:fixed;right:8px;bottom:8px;width:24px;height:24px;padding:0'>?</button>"
                    "</body></html>"
                ),
            ),
            "cdn": (
                "broken_cdn.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'>"
                    "<link rel='stylesheet' href='https://fonts.googleapis.com/css2?family=Figtree'>"
                    "<script src='https://cdn.tailwindcss.com'></script>"
                    "<script src='//cdn.example.invalid/lib.js'></script>"
                    "<style>@import url('https://cdn.example.invalid/theme.css');"
                    ".bg{background:url(https://cdn.example.invalid/bg.png);}</style>"
                    "</head><body>"
                    "<img src='local.png' srcset='https://cdn.example.invalid/pic-2x.png 2x' alt='x'>"
                    "</body></html>"
                ),
            ),
            "absolute_path": (
                "broken_absolute_path.html",
                (
                    "<!doctype html><html lang='nl'><head><meta charset='utf-8'>"
                    "<link rel='stylesheet' href='/css/tokens.css'>"
                    "<link rel='stylesheet' href='css\\win.css'>"
                    "<style>.bg{background:url(/assets/bg.svg);}</style>"
                    "</head><body>"
                    "<a href='/index.html'>Home</a>"
                    "<script src='/js/storage.js'></script>"
                    "</body></html>"
                ),
            ),
            "esmodule_fetch": (
                "broken_esmodule_fetch.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<script type='module'>console.log('mod');</script>"
                    "<script>async function load() { return await fetch('./data/n1.json'); }</script>"
                    "</body></html>"
                ),
            ),
            "file_broken_asset": (
                "broken_file_asset.html",
                (
                    "<!doctype html><html lang='nl'><body><h1>Missing local file asset</h1>"
                    "<script src='js/does-not-exist-file.js'></script></body></html>"
                ),
            ),
            "passive_quiz_radio": (
                "broken_passive_quiz.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<div data-simulator-engine='word'>"
                    "<label><input type='radio' name='q1' value='a'> Optie A</label>"
                    "<label><input type='radio' name='q1' value='b'> Optie B</label>"
                    "<button type='button' data-action='submit'>Controleren</button>"
                    "</div></body></html>"
                ),
            ),
            "passive_quiz_checkbox": (
                "broken_passive_quiz_checkbox.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<div data-simulator-engine='word'>"
                    "<label><input type='checkbox' value='a'> Optie A</label>"
                    "<label><input type='checkbox' value='b'> Optie B</label>"
                    "<button type='button'>Verzenden</button>"
                    "</div></body></html>"
                ),
            ),
            "passive_quiz_abcd": (
                "broken_passive_quiz_abcd.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<div data-simulator-engine='word'>"
                    "<button type='button'>A. Kop 1 kiezen</button>"
                    "<button type='button'>B. Kop 2 kiezen</button>"
                    "<button type='button'>C. Vet maken</button>"
                    "<button type='button'>Volgende</button>"
                    "</div></body></html>"
                ),
            ),
            "passive_quiz_single_btn": (
                "broken_passive_quiz_single_btn.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<div data-simulator-engine='word'>"
                    "<p>Lees de tekst en klik op afronden.</p>"
                    "<button type='button'>Afronden</button>"
                    "</div></body></html>"
                ),
            ),
            "passive_quiz_empty": (
                "broken_passive_quiz_empty.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<div data-simulator-engine='word' style='width:300px;height:120px'>"
                    "<p>Alleen statische tekst.</p>"
                    "</div></body></html>"
                ),
            ),
            "placeholder": (
                "broken_placeholder.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<p>TODO: maak deze les af. Lorem ipsum dolor sit amet. TBD.</p>"
                    "<p>FIXME coming soon, nog in te vullen, dit is een placeholder stub XXX.</p>"
                    "</body></html>"
                ),
            ),
            "unsandboxed_storage": (
                "broken_unsandboxed_storage.html",
                (
                    "<!doctype html><html lang='nl'><body><h1>Unsafe storage</h1>"
                    "<script>window.localStorage.setItem('raw', '1');</script></body></html>"
                ),
            ),
            "eu_emblem": (
                "broken_eu_emblem.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<img src='assets/eu-flag.svg' alt='EU flag'>"
                    "<svg width='60' height='40' xmlns='http://www.w3.org/2000/svg'>"
                    "<rect width='60' height='40' fill='#003399'/>"
                    + "".join(
                        "<polygon points='1,1 2,2 3,1' fill='#FFCC00'/>"
                        for _ in range(12)
                    )
                    + "</svg></body></html>"
                ),
            ),
            "nvt_digcomp": (
                "broken_nvt_digcomp.html",
                (
                    "<!doctype html><html lang='nl'><body>"
                    "<p>DigComp 2.3 (Niveau B), MBO Raad 3.4, competentie 4.3.</p>"
                    "</body></html>"
                ),
            ),
        }
        mapping: dict[str, str] = {}
        for key, (filename, content) in fixtures.items():
            self.write_file(filename, content)
            mapping[key] = filename
        return mapping

    def cleanup(self) -> None:
        if self._cleaned:
            return
        self._cleaned = True
        stop_server_for_root(self.root)
        self._temp_dir.cleanup()

    def __enter__(self) -> Self:
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc: BaseException | None,
        tb: types.TracebackType | None,
    ) -> None:
        self.cleanup()
