import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // forum_test is created by docker/init-test-db.sql on first container start
    env: { DATABASE_URL: "postgres://postgres:postgres@localhost:5433/forum_test" },
    // schema setup happens once in beforeAll; parallel files would race on the shared test DB
    fileParallelism: false,
  },
});