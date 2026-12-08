import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Resolve the `@/*` alias from tsconfig.json.
    tsconfigPaths: true,
  },
  test: {
    // Pure domain logic runs in Node. Add jsdom and React Testing Library
    // when component tests are needed.
    environment: "node",
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**", "design-reference/**"],
  },
});
