import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Chronograph — Focus Island",
        short_name: "Chronograph",
        description:
          "Minimalist Braun × Nothing OS × iOS analog chronograph timer with multi-track ambient soundscapes.",
        theme_color: "#F3EFE6",
        background_color: "#F3EFE6",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});