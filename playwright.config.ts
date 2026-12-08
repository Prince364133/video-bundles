import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://127.0.0.1:3199",
    trace: "on-first-retry",
    launchOptions: {
      args: ["--no-proxy-server"],
    },
  },
  webServer: {
    command: "npx next start -H 127.0.0.1 -p 3199",
    url: "http://127.0.0.1:3199",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      HTTP_PROXY: "",
      HTTPS_PROXY: "",
      NO_PROXY: "127.0.0.1,localhost",
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
