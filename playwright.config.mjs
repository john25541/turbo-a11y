import { defineConfig, devices } from "@playwright/test"

export default defineConfig({
  fullyParallel: true,
  projects: [
    { name: "chrome", testDir: "test/browser", use: { ...devices["Desktop Chrome"], channel: "chrome", baseURL: "http://localhost:4410" } },
    { name: "firefox", testDir: "test/browser", use: { ...devices["Desktop Firefox"], baseURL: "http://localhost:4410" } },
    { name: "webkit", testDir: "test/browser", use: { ...devices["Desktop Safari"], baseURL: "http://localhost:4410" } },
    { name: "rails", testDir: "test/demo", use: { ...devices["Desktop Chrome"], channel: "chrome", baseURL: "http://localhost:4420" } }
  ],
  webServer: [
    { command: "node test/browser/server.mjs", url: "http://localhost:4410", reuseExistingServer: false },
    { command: "bundle exec puma -p 4420 demo/config.ru", url: "http://localhost:4420", reuseExistingServer: false }
  ]
})
