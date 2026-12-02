#!/usr/bin/env python3
"""Tiered CLI test runner for Office 365 Studentvaardigheden opaque-box E2E tests.

Invoke strictly with ``/opt/pyenv/shims/python3`` (NEVER ``/opt/pipx/bin/pytest``):

    /opt/pyenv/shims/python3 tests/e2e/run_e2e.py --self-test --list
    /opt/pyenv/shims/python3 tests/e2e/run_e2e.py --self-test -v
    /opt/pyenv/shims/python3 tests/e2e/run_e2e.py --tier all -v
"""

from __future__ import annotations

import argparse
import importlib
import importlib.util
import os
import sys
import time
import unittest
from dataclasses import dataclass
from pathlib import Path
from typing import Any, TextIO

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from tests.e2e import (
    E2E_DIR,
    ENV_SITE_ROOT,
    PACKAGE_PREFIX,
    SELF_TEST_KEY,
    SELF_TEST_MODULE,
    TIER_LABELS,
    TIER_MODULES,
    TIER_ORDER,
)
from tests.e2e.harness import shutdown_shared_resources

_FAILED_TEST_CLASS_NAMES = frozenset(
    {"_FailedTest", "ModuleImportFailure", "LoadTestsFailure"}
)


@dataclass
class DiscoveredTier:
    """Result of discovering a single E2E tier module without executing tests."""

    tier_key: str
    label: str
    module_name: str
    suite: unittest.TestSuite
    test_ids: list[str]
    load_error: str | None = None


class TieredTestResult(unittest.TextTestResult):
    """Custom ``TextTestResult`` tracking exact passed counts directly in ``addSuccess``.

    Counting passes inside ``addSuccess`` prevents negative ``passed`` numbers when
    a single test fails multiple ``subTest`` cases or when ``setUpClass`` raises an error.
    """

    def __init__(self, stream: Any, descriptions: bool, verbosity: int) -> None:
        super().__init__(stream, descriptions, verbosity)
        self.passed_count: int = 0
        self.subtest_failures: int = 0
        self.subtest_errors: int = 0

    def addSuccess(self, test: unittest.TestCase) -> None:
        super().addSuccess(test)
        self.passed_count += 1

    def addSubTest(
        self,
        test: unittest.TestCase,
        subtest: unittest.TestCase,
        err: Any,
    ) -> None:
        super().addSubTest(test, subtest, err)
        if err is not None:
            if issubclass(err[0], test.failureException):
                self.subtest_failures += 1
            else:
                self.subtest_errors += 1


@dataclass
class TierRunSummary:
    """Execution metrics for one tier module."""

    tier_key: str
    label: str
    module_name: str
    discovered: int
    tests_run: int
    passed: int
    failures: int
    errors: int
    skipped: int
    expected_failures: int
    unexpected_successes: int
    duration_s: float
    load_error: str | None = None

    @property
    def effective_failures(self) -> int:
        return self.failures + self.unexpected_successes

    @property
    def effective_errors(self) -> int:
        return self.errors + (1 if self.load_error else 0)

    @property
    def is_success(self) -> bool:
        return (
            self.load_error is None
            and self.discovered > 0
            and self.tests_run > 0
            and self.passed == self.tests_run
            and self.failures == 0
            and self.errors == 0
            and self.skipped == 0
            and self.unexpected_successes == 0
            and self.expected_failures == 0
        )


def iter_test_cases(suite: unittest.TestSuite) -> list[unittest.TestCase]:
    """Recursively flatten a ``unittest.TestSuite`` into leaf ``TestCase`` instances."""
    cases: list[unittest.TestCase] = []
    for item in suite:
        if isinstance(item, unittest.TestSuite):
            cases.extend(iter_test_cases(item))
        elif isinstance(item, unittest.TestCase):
            cases.append(item)
    return cases


def discover_tier_suite(
    tier_key: str,
    module_name: str,
    *,
    label: str | None = None,
    e2e_dir: Path = E2E_DIR,
    package_prefix: str | None = PACKAGE_PREFIX,
) -> DiscoveredTier:
    """Safely discover tests for a tier module, rejecting missing files, ``_FailedTest``, and 0 tests."""
    resolved_label = label or TIER_LABELS.get(tier_key, f"Tier {tier_key}")
    module_file = Path(e2e_dir) / f"{module_name}.py"
    if not module_file.is_file():
        return DiscoveredTier(
            tier_key=tier_key,
            label=resolved_label,
            module_name=module_name,
            suite=unittest.TestSuite(),
            test_ids=[],
            load_error=f"Missing tier module file: {module_file}",
        )

    try:
        if package_prefix:
            full_name = f"{package_prefix}.{module_name}"
            module = importlib.import_module(full_name)
        else:
            unique_name = (
                f"_o365_e2e_isolated_{module_name}_{abs(hash(str(module_file.resolve())))}"
            )
            sys.modules.pop(unique_name, None)
            spec = importlib.util.spec_from_file_location(unique_name, module_file)
            if spec is None or spec.loader is None:
                return DiscoveredTier(
                    tier_key=tier_key,
                    label=resolved_label,
                    module_name=module_name,
                    suite=unittest.TestSuite(),
                    test_ids=[],
                    load_error=f"Unable to build import spec for: {module_file}",
                )
            module = importlib.util.module_from_spec(spec)
            sys.modules[unique_name] = module
            spec.loader.exec_module(module)
    # Catch any Exception because arbitrary tier modules may raise custom exceptions
    # (e.g., re.error or user-defined Exception subclasses) during import.
    except Exception as exc:  # noqa: BLE001
        return DiscoveredTier(
            tier_key=tier_key,
            label=resolved_label,
            module_name=module_name,
            suite=unittest.TestSuite(),
            test_ids=[],
            load_error=f"Failed to import {module_file}: {type(exc).__name__}: {exc}",
        )

    loader = unittest.TestLoader()
    suite = loader.loadTestsFromModule(module)
    if loader.errors:
        joined = "; ".join(str(err) for err in loader.errors)
        return DiscoveredTier(
            tier_key=tier_key,
            label=resolved_label,
            module_name=module_name,
            suite=unittest.TestSuite(),
            test_ids=[],
            load_error=f"Test loader error(s) in {module_file}: {joined}",
        )

    cases = iter_test_cases(suite)
    failed_cases = [
        case for case in cases if type(case).__name__ in _FAILED_TEST_CLASS_NAMES
    ]
    if failed_cases:
        failed_ids = ", ".join(case.id() for case in failed_cases)
        return DiscoveredTier(
            tier_key=tier_key,
            label=resolved_label,
            module_name=module_name,
            suite=unittest.TestSuite(),
            test_ids=[],
            load_error=f"Test discovery failed in {module_file}: {failed_ids}",
        )

    test_ids = [case.id() for case in cases]
    if not test_ids:
        return DiscoveredTier(
            tier_key=tier_key,
            label=resolved_label,
            module_name=module_name,
            suite=unittest.TestSuite(),
            test_ids=[],
            load_error=f"No tests discovered in {module_file}",
        )

    return DiscoveredTier(
        tier_key=tier_key,
        label=resolved_label,
        module_name=module_name,
        suite=suite,
        test_ids=test_ids,
        load_error=None,
    )


def run_discovered_tier(
    discovered: DiscoveredTier,
    *,
    verbosity: int = 1,
    stream: TextIO | None = None,
) -> TierRunSummary:
    """Execute a ``DiscoveredTier`` and return its ``TierRunSummary``."""
    out_stream = stream if stream is not None else sys.stdout
    if discovered.load_error is not None:
        print(
            f"[ERROR] {discovered.label} ({discovered.module_name}.py): {discovered.load_error}",
            file=out_stream,
        )
        return TierRunSummary(
            tier_key=discovered.tier_key,
            label=discovered.label,
            module_name=discovered.module_name,
            discovered=0,
            tests_run=0,
            passed=0,
            failures=0,
            errors=0,
            skipped=0,
            expected_failures=0,
            unexpected_successes=0,
            duration_s=0.0,
            load_error=discovered.load_error,
        )

    runner = unittest.TextTestRunner(
        stream=out_stream,
        verbosity=verbosity,
        resultclass=TieredTestResult,
    )
    started = time.perf_counter()
    raw_result = runner.run(discovered.suite)
    elapsed = time.perf_counter() - started
    if not isinstance(raw_result, TieredTestResult):
        raise TypeError("Unexpected TestResult class returned by TextTestRunner")

    return TierRunSummary(
        tier_key=discovered.tier_key,
        label=discovered.label,
        module_name=discovered.module_name,
        discovered=len(discovered.test_ids),
        tests_run=raw_result.testsRun,
        passed=raw_result.passed_count,
        failures=len(raw_result.failures),
        errors=len(raw_result.errors),
        skipped=len(raw_result.skipped),
        expected_failures=len(raw_result.expectedFailures),
        unexpected_successes=len(raw_result.unexpectedSuccesses),
        duration_s=elapsed,
        load_error=None,
    )


def compute_exit_code(summaries: list[TierRunSummary]) -> int:
    """Return ``0`` strictly when >0 tests ran and every tier passed with zero skips/xfails/errors."""
    if not summaries:
        return 1
    total_run = sum(s.tests_run for s in summaries)
    if total_run <= 0:
        return 1
    if not all(s.is_success for s in summaries):
        return 1
    if sum(s.effective_failures for s in summaries) != 0:
        return 1
    if sum(s.effective_errors for s in summaries) != 0:
        return 1
    if sum(s.skipped for s in summaries) != 0:
        return 1
    if sum(s.expected_failures for s in summaries) != 0:
        return 1
    return 0


def format_summary_table(summaries: list[TierRunSummary]) -> str:
    """Render an ASCII summary table with exact columns and a ``TOTAL`` row."""
    headers = (
        "Tier",
        "Tests",
        "Passed",
        "Failed",
        "Errors",
        "Skipped",
        "Duration (s)",
    )
    tier_width = max(
        len(headers[0]),
        len("TOTAL"),
        *(len(s.label) for s in summaries),
    )
    num_widths = (5, 6, 6, 6, 7, 12)

    border = (
        "+"
        + "-" * (tier_width + 2)
        + "+"
        + "+".join("-" * (w + 2) for w in num_widths)
        + "+"
    )

    def _row(label: str, vals: tuple[str, str, str, str, str, str]) -> str:
        cells = [f" {label:<{tier_width}} "]
        for val, width in zip(vals, num_widths, strict=True):
            cells.append(f" {val:>{width}} ")
        return "|" + "|".join(cells) + "|"

    lines: list[str] = [
        border,
        _row(
            headers[0],
            (headers[1], headers[2], headers[3], headers[4], headers[5], headers[6]),
        ),
        border,
    ]

    for s in summaries:
        lines.append(
            _row(
                s.label,
                (
                    str(s.tests_run),
                    str(s.passed),
                    str(s.effective_failures),
                    str(s.effective_errors),
                    str(s.skipped),
                    f"{s.duration_s:.2f}",
                ),
            )
        )

    lines.append(border)
    lines.append(
        _row(
            "TOTAL",
            (
                str(sum(s.tests_run for s in summaries)),
                str(sum(s.passed for s in summaries)),
                str(sum(s.effective_failures for s in summaries)),
                str(sum(s.effective_errors for s in summaries)),
                str(sum(s.skipped for s in summaries)),
                f"{sum(s.duration_s for s in summaries):.2f}",
            ),
        )
    )
    lines.append(border)
    return "\n".join(lines)


def build_arg_parser() -> argparse.ArgumentParser:
    """Construct the CLI argument parser for ``run_e2e.py``."""
    parser = argparse.ArgumentParser(
        prog="run_e2e.py",
        description=(
            "Opaque-box tiered E2E test runner for Office 365 Studentvaardigheden "
            "(run via /opt/pyenv/shims/python3)."
        ),
    )
    selection = parser.add_mutually_exclusive_group()
    selection.add_argument(
        "--tier",
        choices=("1", "2", "3", "4", "all"),
        default=None,
        help="Select which E2E tier(s) to discover/run (default: all).",
    )
    selection.add_argument(
        "--self-test",
        action="store_true",
        help="Run only the harness & CLI self-test suite (test_self_test.py).",
    )
    parser.add_argument(
        "--root",
        type=str,
        default=None,
        help=f"Override static site root directory (propagated via {ENV_SITE_ROOT}).",
    )
    parser.add_argument(
        "--list",
        action="store_true",
        dest="list_only",
        help="List discovered tests and counts per tier without launching Chromium.",
    )
    parser.add_argument(
        "-v",
        "--verbose",
        action="store_true",
        help="Enable verbose unittest output (verbosity=2).",
    )
    return parser


def resolve_selected_tiers(
    args: argparse.Namespace,
) -> list[tuple[str, str, str]]:
    """Map parsed CLI arguments to ``[(tier_key, module_name, label), ...]``."""
    if args.self_test:
        return [
            (
                SELF_TEST_KEY,
                SELF_TEST_MODULE,
                TIER_LABELS[SELF_TEST_KEY],
            )
        ]
    tier_choice = args.tier if args.tier is not None else "all"
    keys = TIER_ORDER if tier_choice == "all" else (tier_choice,)
    return [(k, TIER_MODULES[k], TIER_LABELS[k]) for k in keys]


def _validate_root_dir(
    cli_root: str | None, *, err_stream: TextIO
) -> tuple[Path | None, int]:
    """Validate ``--root`` or pre-existing ``O365_E2E_ROOT`` before discovering tests."""
    if cli_root is not None:
        if not cli_root.strip():
            print(
                "ERROR: --root directory must not be empty or whitespace.",
                file=err_stream,
            )
            return None, 2
        candidate = Path(cli_root).expanduser().resolve()
        if not candidate.exists() or not candidate.is_dir():
            print(
                f"ERROR: --root directory does not exist or is not a directory: {candidate}",
                file=err_stream,
            )
            return None, 2
        return candidate, 0

    env_val = os.environ.get(ENV_SITE_ROOT, "").strip()
    if env_val:
        candidate = Path(env_val).expanduser().resolve()
        if not candidate.exists() or not candidate.is_dir():
            print(
                f"ERROR: {ENV_SITE_ROOT} does not exist or is not a directory: {candidate}",
                file=err_stream,
            )
            return None, 2
    return None, 0


def main(
    argv: list[str] | None = None,
    *,
    e2e_dir: Path = E2E_DIR,
    package_prefix: str | None = PACKAGE_PREFIX,
    stream: TextIO | None = None,
    err_stream: TextIO | None = None,
    shutdown_on_exit: bool = True,
) -> int:
    """CLI entrypoint returning ``0`` on full pass, ``1`` on failure/missing/skip, ``2`` on usage/root error."""
    out = stream if stream is not None else sys.stdout
    err = err_stream if err_stream is not None else sys.stderr
    parser = build_arg_parser()
    args = parser.parse_args(argv)

    validated_root, root_rc = _validate_root_dir(args.root, err_stream=err)
    if root_rc != 0:
        return root_rc

    previous_env = os.environ.get(ENV_SITE_ROOT)
    if validated_root is not None:
        os.environ[ENV_SITE_ROOT] = str(validated_root)

    try:
        selected = resolve_selected_tiers(args)
        discovered_tiers = [
            discover_tier_suite(
                tier_key,
                module_name,
                label=label,
                e2e_dir=e2e_dir,
                package_prefix=package_prefix,
            )
            for tier_key, module_name, label in selected
        ]

        if args.list_only:
            grand_total = 0
            error_count = 0
            for item in discovered_tiers:
                if item.load_error is not None:
                    error_count += 1
                    print(
                        f"=== {item.label} ({item.module_name}.py) — ERROR ===",
                        file=out,
                    )
                    print(f"  [ERROR] {item.load_error}", file=out)
                else:
                    count = len(item.test_ids)
                    grand_total += count
                    print(
                        f"=== {item.label} ({item.module_name}.py) — {count} test(s) ===",
                        file=out,
                    )
                    for test_id in item.test_ids:
                        print(f"  - {test_id}", file=out)
            print(
                f"Total discovered: {grand_total} test(s) across {len(discovered_tiers)} tier(s)",
                file=out,
            )
            if error_count > 0 or grand_total <= 0:
                print(
                    f"Discovery FAILED ({error_count} tier error(s), {grand_total} test(s)).",
                    file=out,
                )
                return 1
            return 0

        verbosity = 2 if args.verbose else 1
        summaries: list[TierRunSummary] = []
        try:
            for item in discovered_tiers:
                summaries.append(
                    run_discovered_tier(item, verbosity=verbosity, stream=out)
                )
        finally:
            if shutdown_on_exit:
                shutdown_shared_resources()

        print(file=out)
        print(format_summary_table(summaries), file=out)
        for s in summaries:
            if s.load_error is not None:
                print(f"[ERROR] {s.label}: {s.load_error}", file=out)
            if s.unexpected_successes > 0:
                print(
                    f"[NOTE] {s.label}: {s.unexpected_successes} unexpected success(es) counted as failure(s).",
                    file=out,
                )
            if s.expected_failures > 0:
                print(
                    f"[NOTE] {s.label}: {s.expected_failures} expected failure(s) disallow passing exit 0.",
                    file=out,
                )

        rc = compute_exit_code(summaries)
        status_label = "PASS" if rc == 0 else "FAIL"
        print(f"E2E RESULT: {status_label} (exit {rc})", file=out)
        return rc
    finally:
        if validated_root is not None:
            if previous_env is None:
                os.environ.pop(ENV_SITE_ROOT, None)
            else:
                os.environ[ENV_SITE_ROOT] = previous_env


if __name__ == "__main__":
    sys.exit(main())
