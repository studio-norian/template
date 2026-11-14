import { json, read } from "./common.mjs";

export function validate(root) {
  const scripts = json(root, "package.json").scripts;
  const rows = read(root, ".agents/docs/commands.md")
    .split("\n")
    .filter((line) => /^\| `npm run /.test(line));
  const errors = [];
  const documented = new Set();
  for (const row of rows) {
    const name = row.match(/^\| `npm run ([\w:-]+)/)?.[1];
    if (documented.has(name))
      errors.push(
        `.agents/docs/commands.md: duplicate command ${name}; keep one inventory row`,
      );
    documented.add(name);
    if (!(name in scripts))
      errors.push(
        `.agents/docs/commands.md: ${name} no longer exists; remove its row`,
      );
    const alias = row.match(/(?:Alias of|Equivalent to) `([^`]+)`/i)?.[1];
    if (alias) {
      const command = scripts[name];
      if (
        !scripts[alias] ||
        (command !== scripts[alias] &&
          !new RegExp(`^npm run ${alias}(?: --)?$`).test(command))
      ) {
        errors.push(
          `.agents/docs/commands.md: ${name} is not an alias/equivalent of ${alias}; align its description and script`,
        );
      }
    }
  }
  for (const [name, command] of Object.entries(scripts)) {
    if (!documented.has(name))
      errors.push(
        `package.json: ${name} needs a row in .agents/docs/commands.md`,
      );
    for (const match of command.matchAll(/\bnpm run (?:-- )?([\w:-]+)/g)) {
      if (!(match[1] in scripts))
        errors.push(
          `package.json: ${name} references missing script ${match[1]}; fix the invocation`,
        );
    }
  }
  return errors;
}
