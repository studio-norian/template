import { validate } from "../validation/i18n.mjs";
import { register } from "./registry.mjs";
import { apply } from "./files.mjs";
const plan = new Map();
register(plan);
await apply(plan, !process.argv.includes("--dry-run"), { verify: validate });
