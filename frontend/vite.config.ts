import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// https://vite.dev/config/
export default defineConfig(({ mode, command }) => {
  const demo = mode === "demo";
  const demoModule = (name: string) =>
    fileURLToPath(new URL("./src/demo/" + name, import.meta.url));
  return {
    base: demo ? "./" : "/",
    plugins: [
      react(),
      tailwindcss(),
      demo &&
        command === "build" && {
          name: "offline-demo",
          transformIndexHtml() {
            return [
              {
                tag: "meta",
                attrs: {
                  "http-equiv": "Content-Security-Policy",
                  content: "connect-src 'none'",
                },
                injectTo: "head-prepend" as const,
              },
            ];
          },
        },
    ],
    resolve: {
      alias: {
        ...(demo
          ? {
              "@/api/apiClients": demoModule("apiClients.ts"),
              "../../../api/apiClients": demoModule("apiClients.ts"),
              "./features/auth/context/AuthProvider":
                demoModule("AuthProvider.tsx"),
            }
          : {}),
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    build: {
      outDir: demo ? "dist-demo" : "dist",
      rolldownOptions: {
        output: {
          codeSplitting: {
            // Group the entry's static dependencies first so shared workspace code stays lazy.
            groups: [
              {
                name: "react",
                test: /node_modules\/(react|react-dom|scheduler)\//,
                priority: 2,
              },
              { name: "shell", test: /src\/main\.tsx$/, priority: 1 },
              { name: "workspace", minShareCount: 3 },
            ],
          },
        },
      },
    },
    server: {
      host: "localhost",
      port: 5173,
      strictPort: true,
      proxy: demo
        ? undefined
        : {
            "/api": {
              target: process.env.DEV_API_TARGET || "http://127.0.0.1:8080",
              changeOrigin: false,
            },
          },
    },
  };
});
