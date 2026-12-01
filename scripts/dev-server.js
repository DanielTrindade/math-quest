import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

if (existsSync(join(ROOT, ".env"))) process.loadEnvFile(join(ROOT, ".env"));

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function withHelpers(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(data));
    return res;
  };
  return res;
}

async function handleApi(req, res, pathname) {
  const file = join(ROOT, "api", `${pathname.slice("/api/".length)}.js`);
  if (!existsSync(file)) return withHelpers(res).status(404).json({ erro: "nao_encontrado" });
  const { default: handler } = await import(`${pathToFileURL(file).href}?t=${Date.now()}`);
  req.body = await readBody(req);
  await handler(req, withHelpers(res));
}

async function handleStatic(res, pathname) {
  const safe = normalize(decodeURIComponent(pathname)).replace(/^([/\\])+/, "");
  let file = join(ROOT, safe);
  if (!file.startsWith(ROOT) || safe.split(/[/\\]/).some((part) => part.startsWith("."))) {
    res.statusCode = 404;
    return res.end();
  }
  if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, "index.html");
  const content = await readFile(file).catch(() => null);
  if (!content) {
    res.statusCode = 404;
    return res.end("Não encontrado");
  }
  res.setHeader("Content-Type", TYPES[extname(file)] || "application/octet-stream");
  res.setHeader("Cache-Control", "no-store");
  res.end(content);
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (pathname.startsWith("/api/")) await handleApi(req, res, pathname);
    else await handleStatic(res, pathname);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) withHelpers(res).status(500).json({ erro: "erro_interno" });
  }
  console.log(`${req.method} ${pathname} ${res.statusCode}`);
}).listen(PORT, () => {
  console.log(`MathQuest em http://localhost:${PORT}`);
  console.log(`Groq: ${process.env.GROQ_API_KEY ? "configurado" : "sem chave (usa explicação de reserva)"}`);
  console.log(`Planilha: ${process.env.SHEETS_WEBHOOK_URL ? "configurada" : "sem URL (registros ficam na fila do navegador)"}`);
});
