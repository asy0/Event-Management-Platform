import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    sequence: { concurrent: false },
    setupFiles: ["./tests/setup.ts"],
    exclude: ["**/node_modules/**", "**/e2e/**"],
    env: {
      CATCHUP_DB: "memory",
      DATABASE_URL: "",
    },
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: [
        "src/domain/**",
        "src/services/**",
        "src/lib/http.ts",
        "src/lib/session.ts",
        "src/lib/password.ts",
        "src/lib/db.ts",
        "src/app/api/**",
      ],
      thresholds: {
        statements: 80,
        lines: 80,
        functions: 90,
        branches: 70,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
