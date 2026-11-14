import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { resolve, relative, isAbsolute, extname } from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: { port: { type: "string", default: "4173" } },
});
const port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("--port must be an integer between 1 and 65535.");
}
const root = await realpath(new URL("../out/", import.meta.url)).catch(() => {
  throw new Error("Static export missing. Run npm run web:build first.");
});
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
};

function inside(path) {
  const rel = relative(root, path);
  return (
    rel !== ".." &&
    !rel.startsWith("../") &&
    !rel.startsWith("..\\") &&
    !isAbsolute(rel)
  );
}

async function findFile(paths) {
  for (const path of paths) {
    if (!inside(path)) continue;
    try {
      const actual = await realpath(path);
      if (inside(actual) && (await stat(actual)).isFile()) return actual;
    } catch (error) {
      if (!["ENOENT", "ENOTDIR"].includes(error.code)) throw error;
    }
  }
}

const server = createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(request.url, "http://localhost").pathname,
    );
    if (pathname.includes("\0") || pathname.includes("\\"))
      throw new Error("Invalid path");
  } catch {
    response.writeHead(400);
    response.end();
    return;
  }
  try {
    const path = resolve(root, `.${pathname}`);
    const found = await findFile([
      path,
      `${path}.html`,
      resolve(path, "index.html"),
    ]);
    const file = found ?? (await findFile([resolve(root, "404.html")]));
    const body = file ? await readFile(file) : Buffer.from("Not found");
    response.writeHead(found ? 200 : 404, {
      "Content-Type": file
        ? (types[extname(file)] ?? "application/octet-stream")
        : "text/plain",
      "Content-Length": body.length,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    console.error(error);
    response.writeHead(500);
    response.end("Preview server error");
  }
});

server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(port, "127.0.0.1", () => {
  console.log(`Static preview: http://127.0.0.1:${port}`);
});
