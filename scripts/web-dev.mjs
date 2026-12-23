import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { availablePort, portNumber } from "./local-port.mjs";

const [tool, ...args] = process.argv.slice(2);
const catalog = tool === "storybook";
if (!catalog && tool !== "next") throw new Error("Unknown development server");
const flags = [];
let preferred = catalog ? 6006 : (process.env.PORT ?? 3000);
let strict = false;
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (arg === "--port" || arg === "-p") preferred = args[++i];
  else if (arg.startsWith("--port=")) preferred = arg.slice(7);
  else if (arg === "--strict") strict = true;
  else flags.push(arg);
}
preferred = portNumber(preferred);
const port = strict ? preferred : await availablePort(preferred);
if (port !== preferred)
  console.log(`Port ${preferred} is busy. Using http://127.0.0.1:${port}`);

const dir = resolve("node_modules", tool);
const { bin } = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));
const cli = resolve(dir, typeof bin === "string" ? bin : bin[tool]);
const child = spawn(
  process.execPath,
  [
    cli,
    "dev",
    catalog ? "--host" : "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
    ...flags,
  ],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => child.kill(signal));
child.once("exit", (code, signal) => {
  process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1);
});
