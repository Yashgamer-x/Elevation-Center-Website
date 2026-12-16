import { defineConfig } from "vitest/config";

// Separate from vite.config.js because the React Router plugin only works for dev and build.
export default defineConfig({
  envDir: false, // tests never read .env files, so they behave the same on every machine
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{js,jsx}"],
    setupFiles: ["tests/setup.js"],
    restoreMocks: true,
  },
});
