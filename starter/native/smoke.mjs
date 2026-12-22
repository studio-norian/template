import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
const { identifier } = JSON.parse(readFileSync("config/app.json"));
const [target, device] = process.argv.slice(2);
const command = (bin, ...args) => execFileSync(bin, args, { stdio: "inherit" });
if (target === "ios") {
  const simulator = device ?? "booted";
  mkdirSync(".ui-audit/native", { recursive: true });
  command("xcrun", "simctl", "launch", simulator, identifier);
  const output = ".ui-audit/native/launch.png";
  const deadline = Date.now() + 30000;
  for (;;) {
    await wait(1000);
    command("xcrun", "simctl", "io", simulator, "screenshot", output);
    const check = spawnSync(
      "xcrun",
      ["swift", "starter/native/heading.swift", output],
      { stdio: "inherit", timeout: 30000 },
    );
    if (check.status === 0) break;
    if (check.status !== 1 || Date.now() > deadline)
      throw Error("English Home heading missing. Inspect " + output);
  }
  console.log("English Home heading detected on the installed simulator app.");
} else if (target === "mobile") {
  command(
    "maestro",
    ...(device ? ["--device", device] : []),
    "test",
    "-e",
    "APP_ID=" + identifier,
    "starter/native/navigation.yaml",
  );
} else if (target === "desktop") {
  if (!["linux", "win32"].includes(process.platform) || !device)
    throw Error(
      "Start tauri-driver on Linux or Windows and pass the app binary",
    );
  async function request(path, body, method = "POST") {
    const response = await fetch("http://127.0.0.1:4444/session" + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
    const { value } = await response.json();
    if (!response.ok || value?.error)
      throw Error(value?.message ?? "WebDriver failure");
    return value;
  }
  const { sessionId } = await request("", {
    capabilities: {
      alwaysMatch: { "tauri:options": { application: resolve(device) } },
    },
  });
  if (!sessionId) throw Error("Missing session");
  const path = "/" + encodeURIComponent(sessionId);
  try {
    await request(path + "/timeouts", { implicit: 10000 });
    const el = await request(path + "/element", {
      using: "css selector",
      value: 'nav a[href^="/settings"]',
    });
    await request(
      path + "/element/" + el["element-6066-11e4-a52e-4f735466cecf"] + "/click",
      {},
    );
    await request(path + "/element", {
      using: "xpath",
      value: "//h1[normalize-space()='Settings']",
    });
  } finally {
    await request(path, undefined, "DELETE");
  }
} else throw Error("Choose ios [UDID], mobile [DEVICE] or desktop BINARY");
