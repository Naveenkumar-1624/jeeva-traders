import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],

  server: {
    proxy: {
      "/api": {
        target: "https://jeeva-traders.onrender.com",
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
