import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import * as path from "node:path";
import svgr from "vite-plugin-svgr";
import { defineConfig } from "vitest/config";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    svgr({
      svgrOptions: {
        // svgr options
      },
      include: "**/*.svg?react"
    })
  ],

  server: {
    // open: true,
    port: 3335,
    host: true,
    watch: {
      ignored: ["**/node_modules/**", "**/dist/**"]
    }
  },

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src/"),
      "@assets": path.resolve(__dirname, "./src/assets/"),
      "@constants": path.resolve(__dirname, "./src/constants/"),
      "@hooks": path.resolve(__dirname, "./src/hooks/"),
      "@libs": path.resolve(__dirname, "./src/libs/"),
      "@routes": path.resolve(__dirname, "./src/routes/"),
      "@store": path.resolve(__dirname, "./src/store/"),
      "@types": path.resolve(__dirname, "./src/types/"),
      "@utils": path.resolve(__dirname, "./src/utils/"),
      "@pages": path.resolve(__dirname, "./src/views/pages/"),
      "@components": path.resolve(__dirname, "./src/views/components/")
    }
  }
});
