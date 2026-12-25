import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// For GitHub Pages set base to "/<repo-name>/"
export default defineConfig({
  base: "/taskflow/",
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
