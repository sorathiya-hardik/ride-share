import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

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
    // Generated files
    "prisma/migrations/**",
    // Next.js auto-generated type validation files
    "types/validator.ts",
    "types/routes.d.ts",
    "types/cache-life.d.ts",
  ]),
  {
    rules: {
      // --- Type safety (constitution §V) ---
      // Disallow `any` types — use `unknown` and narrow
      "@typescript-eslint/no-explicit-any": "error",
      // Require explicit return types on exported functions (catches missing types early)
      "@typescript-eslint/explicit-module-boundary-types": "off", // too noisy for JSX; tsc --noEmit covers it
      // Disallow non-null assertions (use proper null checks instead)
      "@typescript-eslint/no-non-null-assertion": "warn",
      // No unused variables (type safety enabler)
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],

      // --- Server/Client boundary (constitution §II) ---
      // Catch accidental console.log left in server code
      "no-console": ["warn", { allow: ["warn", "error"] }],

      // --- Code quality ---
      // Prefer const over let where value never reassigned
      "prefer-const": "error",
      // Disallow var (use const/let)
      "no-var": "error",
      // Eqeqeq: always use === instead of ==
      eqeqeq: ["error", "always"],
      // No duplicate imports from same module
      "no-duplicate-imports": "error",

      // --- React / Next.js ---
      // React hooks rules already included via eslint-config-next
      // Disallow direct mutation of state (best-effort for Zustand immutability)
      "no-param-reassign": ["error", { props: false }],
    },
  },
  // Infrastructure / CLI scripts — console output is intentional in these files
  {
    files: ["server.ts", "prisma/seed.ts"],
    rules: {
      "no-console": "off",
    },
  },
  // Must be last — disables ESLint rules that conflict with Prettier formatting
  prettier,
]);

export default eslintConfig;
