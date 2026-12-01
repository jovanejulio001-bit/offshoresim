// @lovable.dev/vite-tanstack-config inclui os plugins React, TanStack Start, Tailwind e Nitro.
// O preset explícito Vercel orienta builds fora do sandbox; o pipeline Lovable selecciona
// o seu próprio preset de publicação.
// Nunca definir ssr.external: o Worker de Lovable não resolve módulos em runtime.
import { resolve } from "node:path";
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { runtimeDir } from "nitro/meta";

const nitroOptions = {
  preset: "vercel",
  renderer: {
    // Passa os pedidos HTML ao serviço SSR do TanStack em builds Vercel.
    handler: resolve(runtimeDir, "internal/vite/ssr-renderer"),
  },
};

export default defineConfig({
  nitro: nitroOptions,
  tanstackStart: {
    // Usa src/server.ts para normalizar erros SSR.
    server: { entry: "server" },
  },
});
