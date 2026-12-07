import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const appDir = path.join(rootDir, "src", "app");
const stashDir = path.join(rootDir, ".next-static-stash");
const outDir = path.join(rootDir, "out");

const serverOnlySegments = ["api", "studio"];
const stashed = [];

function restoreSegments() {
  while (stashed.length > 0) {
    const { from, to } = stashed.pop();
    if (fs.existsSync(to) && !fs.existsSync(from)) {
      fs.renameSync(to, from);
    }
  }
  if (fs.existsSync(stashDir)) {
    fs.rmSync(stashDir, { recursive: true, force: true });
  }
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    restoreSegments();
    process.exit(1);
  });
}

try {
  fs.mkdirSync(stashDir, { recursive: true });

  for (const segment of serverOnlySegments) {
    const from = path.join(appDir, segment);
    const to = path.join(stashDir, segment);
    if (fs.existsSync(from)) {
      fs.renameSync(from, to);
      stashed.push({ from, to });
    }
  }

  // Clear stale Next.js generated route types referencing stashed segments
  const nextTypesDir = path.join(rootDir, ".next", "types");
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  const nextBin = path.join(
    rootDir,
    "node_modules",
    ".bin",
    process.platform === "win32" ? "next.cmd" : "next"
  );

  const result = spawnSync(nextBin, ["build"], {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      GITPRESS_STATIC_EXPORT: "true",
      NEXT_PUBLIC_STATIC_EXPORT: "true",
    },
  });

  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
  } else {
    fs.writeFileSync(path.join(outDir, ".nojekyll"), "", "utf8");
  }
} finally {
  restoreSegments();
}
