#!/usr/bin/env node

import { runCaptureWorker } from "./capture.mjs";

const [launchFile] = process.argv.slice(2);
if (!launchFile) {
  console.error("capture-runner requires a launch specification path");
  process.exitCode = 2;
} else {
  runCaptureWorker(launchFile)
    .then((exitCode) => {
      process.exitCode = exitCode;
    })
    .catch((error) => {
      console.error(`capture-runner: ${error.message}`);
      process.exitCode = 1;
    });
}
