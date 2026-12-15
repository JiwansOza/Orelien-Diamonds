import { defineConfig } from "@playwright/test";

const externalServer = process.env.ORELIEN_TEST_URL;
const server = externalServer ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: {
    baseURL: server,
    browserName: "chromium",
    launchOptions: { executablePath: process.env.ORELIEN_CHROMIUM_PATH },
    reducedMotion: "reduce",
  },
  webServer: externalServer ? undefined : {
    command: "npm run dev -- --hostname 0.0.0.0 --port 3000",
    url: server,
    reuseExistingServer: true,
  },
});
