import { spawnSync } from "node:child_process";
const child = spawnSync(
  process.execPath,
  [
    process.env.npm_execpath,
    "run",
    "catalog",
    "--",
    "--host",
    "127.0.0.1",
    "--exact-port",
  ],
  { stdio: "inherit", env: { ...process.env, NORIAN_STORYBOOK_MCP: "1" } },
);
process.exitCode = child.status ?? 1;
