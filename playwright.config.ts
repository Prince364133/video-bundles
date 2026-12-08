import { randomBytes, scryptSync } from "node:crypto";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

function makeTestHash(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `scrypt$${salt}$${scryptSync(password, salt, 64).toString("hex")}`;
}

const e2eUsers = JSON.stringify([
  {
    id: "e2e-admin",
    email: "admin@preview.test",
    displayName: "E2E Admin",
    role: "ADMIN",
    passwordHash: makeTestHash("E2eAdminPass#2026"),
  },
  {
    id: "e2e-viewer",
    email: "viewer@preview.test",
    displayName: "E2E Viewer",
    role: "VIEWER",
    passwordHash: makeTestHash("E2eViewerPass#2026"),
  },
]);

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
      AUTH_SESSION_SECRET: "playwright-e2e-ephemeral-session-secret-2026",
      ADMIN_USERS_JSON: e2eUsers,
      PRIVATE_DATA_DIR: path.join(process.cwd(), "private-data", "e2e"),
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
