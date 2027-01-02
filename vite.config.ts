import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react(), {
    name: "dreem-offline-version",
    apply: "build",
    writeBundle({dir}) {
      if (!dir) return;
      const version = createHash("sha256");
      for (const file of ["index.html","sw.js","offline.html","field.html"]) {
        version.update(readFileSync(dir+"/"+file));
      }
      const worker = dir+"/sw.js";
      const source = readFileSync(worker,"utf8");
      if (!source.includes('"dreem-shell-v5"')) throw new Error("Offline cache version marker missing");
      writeFileSync(worker,source.replace('"dreem-shell-v5"','"dreem-shell-'+version.digest("hex").slice(0,16)+'"'));
    }
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
          icons: ["lucide-react"],
        },
      },
    },
  },
  server: { host: "0.0.0.0", port: 4173 },
  preview: { host: "0.0.0.0", port: 4173 },
});
