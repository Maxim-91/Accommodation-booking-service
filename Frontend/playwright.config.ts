import { defineConfig, devices } from "@playwright/test";

const python = process.env.E2E_PYTHON || (
  process.platform === "win32"
    ? ".venv\\Scripts\\python.exe"
    : "python"
);

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,
  workers: 1,

  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,

  timeout: 90_000,

  expect: {
    timeout: 10_000
  },

  reporter: [
    ["list"],
    ["html", { open: "never" }]
  ],

  use: {
    baseURL: "http://127.0.0.1:5173",

    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure"
  },

  projects: [
    {
      name: "chromium",

      use: {
        ...devices["Desktop Chrome"]
      }
    }
  ],

  webServer: [
    {
      command: `"${python}" e2e_server.py`,
      cwd: "../Backend",
      url: "http://127.0.0.1:8000/health/e2e",
      reuseExistingServer: false,
      timeout: 120_000
    },
    {
      command: "npm start",
      cwd: ".",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: false,
      timeout: 120_000
    }
  ]
});
