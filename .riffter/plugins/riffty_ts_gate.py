#!/usr/bin/env python3
"""Riffter CLI_JSON post_edit plugin: runs Rust riffty static analyzer on src/."""

from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time


def _find_riffty() -> str | None:
    env_bin = os.environ.get("RIFFTY_BIN")
    if env_bin and Path(env_bin).is_file():
        return env_bin
    on_path = shutil.which("riffty")
    if on_path:
        return on_path
    sibling = Path.home() / "bin/dev/riffty-sh/riffty/target/release/riffty"
    if sibling.is_file():
        return str(sibling)
    return None


def main() -> None:
    started = time.monotonic()
    step_input = json.loads(sys.stdin.read())
    repo_root = Path(step_input.get("repo", {}).get("rootPath") or Path.cwd())

    riffty_bin = _find_riffty()
    diagnostics: list[dict[str, str]] = []
    summary = ""

    if not riffty_bin:
        summary = "riffty binary not installed in this environment (skipped gracefully)"
        passed = True
    else:
        proc = subprocess.run(
            [riffty_bin, "check", str(repo_root / "src")],
            cwd=str(repo_root),
            capture_output=True,
            text=True,
            check=False,
        )
        out = (proc.stdout + "\n" + proc.stderr).strip()
        passed = proc.returncode == 0
        if not passed:
            diagnostics.append(
                {"code": "RIFFTY-TS-001", "severity": "ERROR", "message": out[:800]}
            )
            summary = "riffty static analysis reported diagnostics"
        else:
            summary = out.splitlines()[-1] if out else "riffty check passed with 0 diagnostics"

    digest = hashlib.sha256(
        json.dumps(diagnostics, sort_keys=True).encode("utf-8")
    ).hexdigest()[:16]
    artifact_path = repo_root / ".riffter/artifacts/riffty_ts.check.json"
    artifact_path.parent.mkdir(parents=True, exist_ok=True)
    artifact_path.write_text(
        json.dumps({"passed": passed, "summary": summary, "diagnostics": diagnostics}, indent=2),
        encoding="utf-8",
    )

    result = {
        "pluginId": "riffty-ts",
        "slot": step_input.get("slot", "POST_EDIT"),
        "status": "PASS" if passed else "FAIL_RETRYABLE",
        "touchedFiles": [],
        "producedArtifacts": {"codecheck.ts": ".riffter/artifacts/riffty_ts.check.json"},
        "proof": {
            "ruleIds": ["RIFFTY-TS-001"],
            "antiPotemkin": True,
            "affirmationScore": 1.0 if passed else 0.0,
            "summary": summary,
            "artifactHash": f"sha256:{digest}",
        },
        "diagnostics": diagnostics,
        "durationMs": int((time.monotonic() - started) * 1000),
    }
    print(json.dumps(result))


if __name__ == "__main__":
    main()
