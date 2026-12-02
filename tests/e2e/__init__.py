"""Opaque-box E2E test package for Office 365 Studentvaardigheden (MBO Niveaus 1-4).

This package metadata module uses pure Python stdlib with zero side effects and
zero Playwright imports so ``run_e2e.py --list`` never launches Chromium.
"""

from __future__ import annotations

from pathlib import Path

__version__: str = "1.0.0"

PACKAGE_PREFIX: str = "tests.e2e"
ENV_SITE_ROOT: str = "O365_E2E_ROOT"
E2E_DIR: Path = Path(__file__).resolve().parent
DEFAULT_REPO_ROOT: Path = E2E_DIR.parent.parent

TIER_ORDER: tuple[str, ...] = ("1", "2", "3", "4")
SELF_TEST_KEY: str = "self"
SELF_TEST_MODULE: str = "test_self_test"

TIER_MODULES: dict[str, str] = {
    "1": "test_tier1_features",
    "2": "test_tier2_boundaries",
    "3": "test_tier3_pairwise",
    "4": "test_tier4_scenarios",
}

TIER_LABELS: dict[str, str] = {
    "1": "Tier 1 (Features)",
    "2": "Tier 2 (Boundaries)",
    "3": "Tier 3 (Pairwise)",
    "4": "Tier 4 (Scenarios)",
    "self": "Self-Test",
}

TIER_MIN_TARGETS: dict[str, int] = {
    "1": 80,
    "2": 80,
    "3": 20,
    "4": 10,
    "self": 20,
}

__all__ = [
    "DEFAULT_REPO_ROOT",
    "E2E_DIR",
    "ENV_SITE_ROOT",
    "PACKAGE_PREFIX",
    "SELF_TEST_KEY",
    "SELF_TEST_MODULE",
    "TIER_LABELS",
    "TIER_MIN_TARGETS",
    "TIER_MODULES",
    "TIER_ORDER",
    "__version__",
]
