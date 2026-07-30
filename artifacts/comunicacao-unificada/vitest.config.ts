import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

// Standalone vitest config that does NOT extend vite.config.ts because the
// Vite config throws early when PORT / BASE_PATH env vars are missing (they
// are only set by the Replit workflow runner, not in CI / test runs).
export default defineConfig({
  plugins: [react()],
  // Teach Vite to treat static asset files as URL strings so that
  //   import logo from "@/assets/tcepr-logo.jpg"
  // resolves to a string rather than crashing in jsdom.
  assetsInclude: ["**/*.jpg", "**/*.jpeg", "**/*.png", "**/*.svg", "**/*.gif", "**/*.webp"],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
  define: {
    // Replicate the Vite-injected env values that App.tsx consumes.
    "import.meta.env.BASE_URL": JSON.stringify("/"),
    "import.meta.env.MODE": JSON.stringify("test"),
    "import.meta.env.DEV": JSON.stringify(false),
    "import.meta.env.PROD": JSON.stringify(false),
    "import.meta.env.SSR": JSON.stringify(false),
  },
  test: {
    // Run in a DOM-like environment so React components render.
    environment: "jsdom",
    // File executed before every test suite to register MSW and jest-dom matchers.
    setupFiles: ["./src/test/setup.ts"],
    // Expose vi / describe / it / expect globally so test files don't need
    // to import them (matches Jest convention, easiest migration path).
    globals: true,
    // Skip CSS processing — we're testing behaviour, not styles.
    css: false,
    environmentOptions: {
      jsdom: {
        url: "http://localhost/",
      },
    },
  },
});
