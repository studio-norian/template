import { register } from "./registry.mjs";
import { apply } from "./files.mjs";
const plan = new Map();
register(plan);
await apply(plan, true);
