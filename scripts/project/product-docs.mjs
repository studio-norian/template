import { starterOnly } from "./modules.mjs";
// Preserve stable headings referenced by the project rules and decision records.
export function productDocs(app, { write, edit }) {
  const views =
    app.mode === "example" ? "Home, Items and Settings" : "Home and Settings";
  const features = [
    app.firebase
      ? "Firebase client and rules included. Configure a project before enabling the client."
      : "Full Firebase integration omitted.",
    app.notifications
      ? "Push notifications included. Configure the sender and opt in per device."
      : "Push notifications disabled.",
    app.sqlite
      ? "SQLite plugin enabled. No application schema is provisioned."
      : "SQLite disabled.",
  ].join(" ");
  const summary = `${views}. Initial language ${app.defaultLanguage}. Validation targets include ${app.platforms.join(", ")}.`;
  write(
    "README.md",
    `# ${app.name}

Initial setup — ${summary}

${features}

For the active configuration run \`npm run project:info\`. Check prerequisites with \`npm run project:doctor\`.
Use \`npm run feature:add -- --name customers --title-es Clientes --navigation --form --persistence local --dry-run\` before creating your first feature. Remove the final flag to write it.
Translate generated titles and labels, then run \`npm run i18n:generate\` and \`npm run check:all\`.
Choose a profile in [design settings](config/design.json) and follow [Norian](docs/norian-design.md). Edit \`config/brand.json\` and \`public/brand/\` for branding. Add product providers and native handlers in \`providers/product-providers.tsx\` and \`src-tauri/src/product.rs\`.
For optional alerts see [push configuration](docs/notifications.md).
See the [command guide](.agents/commands.md) for platform and module activation, preview and migration options.

## Development

Install Node.js 24.15+ (24.x or 26+), npm and Chromium.${app.platforms.some((p) => p !== "web") ? " Install Rust, Clippy and rustfmt." : ""}
Run \`npm ci\`, \`npm run hooks:install\`, then \`npm run dev\`.
Use \`npm run doctor\` for setup, \`npm test\` for unit tests, \`npm run check\` for the full gate and \`npm run build\` for a static export.
Preview releases with \`npm run template:update\`. Review before applying.
Read individual offline skill topics with \`npm run --silent skill:read -- use-git/references/remotes.md\`.
Every profile includes web, desktop, Android and iOS builds. Run \`npm run web:build\`, \`npm run desktop:build\`, \`npm run android:build\` or \`npm run ios:build\` directly with the appropriate host toolchain. Native builds require Rust and platform SDKs.
Open http://127.0.0.1:3000. For native work check [host requirements](.agents/state/native.md).
Use \`config/app.json\` for identity and default choices. Run \`npm run project:rename\` with the arguments in the [command guide](.agents/commands.md) to synchronize names.
${app.firebase ? "See [Firebase setup](.agents/state/firebase.md)." : ""}

## Local commits and continuous integration

Install Chromium with \`npx playwright install chromium\`. Run \`npm run check:all\` before delivery.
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
        "\n\n" +
        s.slice(end)
      );
    });
  }
  replaceSection(
    "AGENTS.md",
    "Current State",
    "Navigation Map",
    `- ${summary}
- ${features}
- Critical Chromium journeys run in the local gate. Validate native packages on the selected hosts.
- See the State Index for implementation details and verification limits.`,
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
      .filter((line) => !line.startsWith("- `npm run test:starter`"))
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
