import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  // The backend's CORS list names this exact address, so fail instead of moving to another port
  server: { port: 5173, strictPort: true },
  test: {
    restoreMocks: true,
    unstubGlobals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "ui",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/domain/**"],
          environment: "jsdom",
          setupFiles: "./src/test/setup.ts",
        },
      },
      // Date bugs often show up only in some timezones, so the logic tests run once per visitor timezone
      ...["Europe/Bucharest", "America/New_York", "Asia/Tokyo"].map((timezone) => ({
        extends: true as const,
        test: { name: timezone, include: ["src/domain/**/*.test.ts"], env: { TZ: timezone } },
      })),
    ],
  },
});
