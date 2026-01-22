import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    // Para permitir acesso via ngrok (HTTPS tunnel) em apresentações no telemóvel.
    // Vite bloqueia hosts desconhecidos por segurança.
    allowedHosts: ['.ngrok-free.dev'],
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
