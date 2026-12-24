import { readdirSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * One folder per feature in src/features/, read from disk so a new feature gets its
 * boundaries too. "Arquitectura" in docs/guardrails/codigo.md: app -> features -> shared,
 * and a feature never imports another.
 */
const FEATURES = readdirSync(new URL("./src/features", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

const noApp = {
  regex: "^@/app(/|$)",
  message: "Only src/app composes the page: features and shared never import from @/app.",
};

const noParentRelative = {
  regex: "^\\.\\./",
  message: "Import across folders with the @/ alias (codigo.md, Arquitectura).",
};

/** A feature may use shared, content, config and its own files, but never another feature. */
const featureBoundaries = FEATURES.map((feature) => ({
  files: [`src/features/${feature}/**/*.{ts,tsx}`],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            regex: `^@/features/(?!${feature}(/|$))`,
            message:
              "A feature never imports another feature: compose them in src/app/page.tsx (children or a prop).",
          },
          noApp,
          noParentRelative,
        ],
      },
    ],
  },
}));

/** Shared code knows nothing about the site: it receives its data through props. */
const sharedBoundaries = {
  files: ["src/shared/**/*.{ts,tsx}"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            regex: "^@/(features|content)(/|$)",
            message:
              "Shared code never imports features or content: receive the data through props.",
          },
          noApp,
          noParentRelative,
        ],
      },
    ],
  },
};

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  ...featureBoundaries,
  sharedBoundaries,
  globalIgnores([
    ".claude/**",
    ".next/**",
    ".open-next/**",
    ".wrangler/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "docs/**",
    "plugins/**",
    "test-results/**",
    "playwright-report/**",
  ]),
]);
