import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    "dist/**",
    "outputs/**",
    "work/**",
    // Local state left by the previous toolchain.
    ".vinext/**",
    ".wrangler/**",
    ".sites-runtime/**",
    // Third-party Python runtime, shipped as published.
    "public/skulpt*.js",
  ]),
]);
