import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  use: {
    baseURL: process.env.IMS_BASE_URL,
    serviceWorkers: "block",
    screenshot: "only-on-failure",
    launchOptions: {
      executablePath:
        process.env.IMS_CHROMIUM ||
        (!process.env.CI && existsSync("/usr/bin/chromium")
          ? "/usr/bin/chromium"
          : undefined),
    },
  },
});
