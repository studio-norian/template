import { parseArgs } from "node:util";
import { validate } from "../validation/i18n.mjs";
import { register } from "./registry.mjs";
import { apply } from "./files.mjs";
const { values } = parseArgs({ options: { "dry-run": { type: "boolean" } } });
const plan = new Map();
register(plan);
await apply(plan, !values["dry-run"], { verify: validate });
