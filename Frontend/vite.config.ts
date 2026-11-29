import { defineConfig } from "vite";

const proxy = {
  "/api": { target: "http://127.0.0.1:8000", changeOrigin: true }
};

export default defineConfig({
  server: { host: "127.0.0.1", port: 8080, strictPort: true, proxy },
  preview: { proxy }
});
