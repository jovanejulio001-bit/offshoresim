import { existsSync, statSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = resolve(projectRoot, ".vercel/output");
const staticDir = resolve(outputDir, "static");
const handlerPath = resolve(outputDir, "functions/__server.func/index.mjs");

if (!existsSync(handlerPath)) {
  throw new Error("Falta o output Vercel. Execute `bun run build` antes do preview.");
}

const handler = (await import(handlerPath)).default;
const port = Number(process.env.PORT ?? 3000);

Bun.serve({
  port,
  hostname: process.env.HOST ?? "0.0.0.0",
  async fetch(incoming) {
    const url = new URL(incoming.url);
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Bad Request", { status: 400 });
    }

    const assetPath = resolve(staticDir, `.${pathname}`);
    if (
      assetPath.startsWith(`${staticDir}${sep}`) &&
      existsSync(assetPath) &&
      statSync(assetPath).isFile()
    ) {
      return new Response(Bun.file(assetPath));
    }

    // O Request nativo do Bun pode expor waitUntil como propriedade read-only.
    // O handler Vercel do Nitro acrescenta os seus metadados ao pedido; a cópia
    // preserva URL, método, cabeçalhos e corpo, mas permite essas atribuições.
    const request = new Request(incoming);
    const context = {
      waitUntil(promise) {
        void Promise.resolve(promise).catch(console.error);
      },
    };
    return handler.fetch(request, context);
  },
});
