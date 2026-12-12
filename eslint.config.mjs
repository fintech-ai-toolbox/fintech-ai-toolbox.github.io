import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Local toolchains for the motion-video-studio skill (Python venv, render deps, build output).
    ".agents/**/.venv/**",
    ".agents/**/node_modules/**",
    ".agents/**/build/**",
  ]),
]);

export default eslintConfig;
