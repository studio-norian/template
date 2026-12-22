#!/usr/bin/env node
import { run } from "../../scripts/template-sync.mjs";
import { doctor } from "../../scripts/template/doctor.mjs";
import { migrate } from "../../scripts/template/imports.mjs";
const [cmd, ...args] = process.argv.slice(2);
try {
  if (cmd === "doctor") process.exitCode = doctor(args);
  else if (cmd === "imports") migrate(args);
  else if (!cmd || cmd === "--help" || cmd === "-h") {
    console.log(
      "norian-template doctor [plan options] | imports --file PATH [--write]",
    );
    run(["--help"]);
  } else process.exitCode = run([cmd, ...args]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
