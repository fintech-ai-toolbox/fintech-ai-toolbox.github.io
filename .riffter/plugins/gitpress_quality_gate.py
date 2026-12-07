#!/usr/bin/env python3
"""Riffter CLI_JSON post_edit plugin: deterministic Next.js/TS quality gate for GitPress Studio."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import sys
import time


def _run(cmd: list[str], cwd: Path) -> tuple[int, str]:
    proc = subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, check=False)
    out = (proc.stdout + "\n" + proc.stderr).strip()
    return proc.returncode, out


def main() -> None:
    started = time.monotonic()
    step_input = json.loads(sys.stdin.read())
    repo_root = Path(step_input.get("repo", {}).get("rootPath") or Path.cwd())

    diagnostics: list[dict[str, str]] = []
    checks = [
        ("TSC-001", ["npm", "run", "typecheck"], repo_root),
        ("ESLINT-001", ["npm", "run", "lint"], repo_root),
        ("VITEST-001", ["npm", "test"], repo_root),
        ("NEXTBUILD-001", ["npm", "run", "build"], repo_root),
    ]
    for code, cmd, cwd in checks:
        rc, output = _run(cmd, cwd)
        if rc != 0:
            diagnostics.append({"code": code, "severity": "ERROR", "message": output[:800]})

    passed = len(diagnostics) == 0
    digest = hashlib.sha256(json.dumps(diagnostics, sort_keys=True).encode("utf-8")).hexdigest()[:16]
    artifact_path = repo_root / ".riffter/artifacts/gitpress.quality.json"
    artifact_path.parent.mkdir(parents=True, exist_ok=True)
    artifact_path.write_text(
        json.dumps(
            {"passed": passed, "checks": [c[0] for c in checks], "diagnostics": diagnostics},
            indent=2,
        ),
        encoding="utf-8",
    )

    result = {
        "pluginId": "gitpress-quality-gate",
        "slot": step_input.get("slot", "POST_EDIT"),
        "status": "PASS" if passed else "FAIL_RETRYABLE",
        "touchedFiles": [],
        "producedArtifacts": {"gitpress.quality": ".riffter/artifacts/gitpress.quality.json"},
        "proof": {
            "ruleIds": ["TSC-001", "ESLINT-001", "VITEST-001", "NEXTBUILD-001"],
            "antiPotemkin": True,
            "affirmationScore": 1.0 if passed else 0.0,
            "summary": "All TypeScript, ESLint, Vitest, and Next.js production build gates passed"
            if passed
            else f"{len(diagnostics)} deterministic quality gate(s) failed",
            "artifactHash": f"sha256:{digest}",
        },
        "diagnostics": diagnostics,
        "durationMs": int((time.monotonic() - started) * 1000),
    }
    print(json.dumps(result))


if __name__ == "__main__":
    main()
