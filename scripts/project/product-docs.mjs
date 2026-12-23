import { starterOnly } from "./modules.mjs";
// Preserve stable headings referenced by the project rules and decision records.
export function productDocs(app, { write, edit }) {
  const features = [
    app.firebase
      ? "Firebase client and rules included. Configure a project before enabling the client."
      : "Full Firebase integration omitted.",
    app.notifications
      ? "Push notifications included. Configure the sender and opt in per device."
      : "Push notifications disabled. Use module:add to install the bundled adapters and sender.",
    app.sqlite
      ? "SQLite plugin enabled. No application schema is provisioned."
      : "SQLite disabled.",
  ].join(" ");
  const summary = `Initial language ${app.defaultLanguage}. Validation targets include ${app.platforms.join(", ")}.`;
  write(
    "README.md",
    `# ${app.name}

## Development

**Just generated?** Run \`npm run dev\` and open the printed local URL. Development tries port 3000 and automatically selects another port if busy. Dependencies, hooks and initial checks are complete. Open the route printed by the generator to try your first feature.

**Fresh clone?** Install Node.js 24.15+ (24.x or 26+) and npm.${app.platforms.some((p) => p !== "web") ? " Install Rust, Clippy and rustfmt for native checks." : ""} Run \`npm ci\` and \`npm run hooks:install\` once. Install Chromium with \`npx playwright install chromium\` for UI audits or optional product E2E tests. Use \`npm run doctor\` for setup issues.

${summary}
${features}

## Build the next feature

For a single workspace, replace [Home](features/home/components/home-view.tsx), update the labels in each locale’s navigation.json and test the product behavior with Vitest. Check [views](config/views.json) before adding routes.

For a new local list, preview \`npm run feature:add -- --name customers --title-en Customers --title-es Clientes --navigation --persistence local --dry-run\`. Remove \`--dry-run\` to write. The generator registers navigation, translations and tests. Adapt the fields and labels to the product. The Playwright fixture starts in English. Use a fresh page via \`context.newPage()\` to test the configured initial language. Use only non-sensitive sample data in browser storage.

Use the [built-in palettes](docs/design-style.md#built-in-palettes) and check the product and template versions separately with \`npm run project:info\`. Preview changes with \`npm run project:configure -- --profile minimal --accent indigo --scheme auto --dry-run\`. Use [design settings](config/design.json) and [branding](config/brand.json) plus the [local theme files](docs/design-style.md#product-theme) for visual changes. For optional animation use \`npm run module:add -- --name motion\`. The [command guide](.agents/commands.md) covers optional modules and platform builds. Check [host requirements](.agents/state/native.md) before native builds.
${app.firebase ? "See [Firebase setup](.agents/state/firebase.md)." : ""}
${app.notifications ? "See [push configuration](docs/notifications.md)." : ""}

## Local commits and continuous integration

Use \`npm run check:quick\` during development and \`npm run check\` before delivery.
Hooks verify the project and record the local validation receipt. Keep signing inputs and local environment files out of Git.
See [verification](.agents/rules/verification.md) and [template updates](docs/template-updates.md).
`,
  );
  function replaceSection(file, heading, next, body) {
    edit(file, (s) => {
      const start = s.indexOf("## " + heading + "\n"),
        end = s.indexOf("## " + next + "\n", start + 1);
      if (start < 0 || end < 0)
        throw Error("Missing documentation anchor in " + file);
      return (
        s.slice(0, start) +
        "## " +
        heading +
        "\n\n" +
        body +
        (file === "AGENTS.md" ? "\n" : "\n\n") +
        s.slice(end)
      );
    });
  }
  replaceSection(
    "AGENTS.md",
    "Current State",
    "Navigation Map",
    `- ${summary} See config/views.json for enabled routes.
- ${features}
- Chromium runs locally for product E2E specs or a requested UI audit. Verify native packages on each selected host.`,
  );
  edit(".agents/commands.md", (s) =>
    s
      .split("\n")
      .filter(
        (line) =>
          !starterOnly.scripts.includes(
            line.match(/^\| `npm run ([\w:-]+)/)?.[1],
          ),
      )
      .join("\n"),
  );
  edit(".agents/state/quality.md", (s) =>
    s
      .split("\n")
      .filter(
        (line) =>
          !/^- (?:`npm run test:starter`|Template pushes to main|Starter-only checks)/.test(
            line,
          ),
      )
      .join("\n"),
  );
  replaceSection(
    ".agents/state/native.md",
    "Current verification status",
    "Limits",
    "Host packaging and signing require fresh verification for this product.",
  );
  edit(".agents/state/native.md", (s) =>
    s.replace(/^- Log and Opener.*$/m, "- Log and Opener enabled. " + features),
  );
  edit(".agents/state/app.md", (s) =>
    s.replace(
      "## Current\n",
      "## Current\n\n- " + summary + " " + features + "\n",
    ),
  );
  if (!app.firebase)
    edit(".env.example", (s) =>
      s
        .split("\n")
        .filter(
          (line) =>
            !/^# (?:Firebase|wired in this starter|Auth providers|backend credentials|FIRESTORE_EMULATOR_HOST)/.test(
              line,
            ),
        )
        .join("\n"),
    );
  if (!app.firebase)
    write(
      ".agents/state/firebase.md",
      "# Firebase State\n\nThe full Firebase integration was omitted during generation. Notifications can still use the SDK for messaging and authentication. No session provider, rules or emulator commands are included. Use the [Firebase skill](../skills/use-firebase/SKILL.md) only for explicit adoption.\n",
    );
  else
    replaceSection(
      ".agents/state/firebase.md",
      "Verified",
      "Limits",
      "Run authorization tests for this product before deployment.",
    );
}
