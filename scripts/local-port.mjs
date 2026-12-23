import { execFileSync } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { resolve } from "node:path";

const script = resolve("scripts/local-port.mjs");

export function portNumber(value) {
  if (
    !/^\d+$/.test(String(value)) ||
    Number(value) < 1 ||
    Number(value) > 65535
  )
    throw new Error("Port must be an integer between 1 and 65535.");
  return Number(value);
}

// Bind the actual server when possible. Only retry address conflicts, and
// let the OS assign a port if the adjacent range is exhausted.
export async function listenLocal(server, preferred, strict = false) {
  const first = portNumber(preferred);
  for (let offset = 0; ; offset++) {
    const candidate =
      offset < 20 && first + offset <= 65535 ? first + offset : 0;
    try {
      server.listen(candidate, "127.0.0.1");
      await once(server, "listening");
      return server.address().port;
    } catch (error) {
      if (strict || !candidate || error.code !== "EADDRINUSE") throw error;
    }
  }
}

// External tools must open their own socket. Give the server and its clients
// one explicit port so they cannot silently switch to different addresses.
export async function availablePort(preferred) {
  const probe = createServer();
  const port = await listenLocal(probe, preferred);
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

// Playwright evaluates configuration synchronously in the runner and workers.
// Workers inherit the runner's selection, even after the server has bound it.
export function testPort(key, fallback) {
  const preferred = portNumber(process.env[key] ?? fallback);
  if (process.env.TEST_WORKER_INDEX !== undefined) return preferred;
  const selected = execFileSync(process.execPath, [script, String(preferred)], {
    encoding: "utf8",
  }).trim();
  process.env[key] = selected;
  return portNumber(selected);
}

if (process.argv[1] === script)
  availablePort(process.argv[2]).then((port) => console.log(port));
