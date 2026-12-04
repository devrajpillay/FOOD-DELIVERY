import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
const target = process.env.API_PROXY_TARGET || "http://127.0.0.1:4000";
const proxy = { "/api": target, "/images": target };

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      react: here("./node_modules/react"),
      "lucide-react": here("./node_modules/lucide-react/dist/esm/lucide-react.js"),
      "react-router-dom": here("./node_modules/react-router-dom"),
    },
  },
  server: { proxy, fs: { allow: [here("."), here("../admin"), here("../backend/scripts/menu.json"), here("../backend/config/cuisines.json")] } },
  preview: { proxy },
  build: { rollupOptions: { output: { manualChunks: (id) => id.endsWith("/three/build/three.core.js") ? "three-core" : undefined } } },
});
