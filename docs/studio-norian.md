# Studio Norian · Template wiki

## Create a project

In the Studio Norian template checkout, install Git, Node.js 24.15+ (24.x or 26+) and npm. Install the dependencies.

    npm ci

Replace both occurrences of my-app with your project name. Choose a new folder outside the template. The clean starter keeps the selected language and palette and leaves out the tour. Add --mode example for the sample Items feature. The quick option validates the web app. With Rust installed, replace --validation quick with --validation full to include native checks.

    npm run project:init -- --name my-app --out ../my-app --validation quick --language en --palette nord

Start the product and open the URL printed by the terminal. If port 3000 is busy, the server tries another port.

    cd ../my-app && npm run web:dev

## Palettes and tokens

Choose a palette in the tour and switch between light and dark to check contrast. The preview lasts for this browser tab. To set the project default, preview the change below in the product, then repeat without --dry-run.

    npm run project:configure -- --palette nord --scheme auto --dry-run

Review config/brand.json and config/design.json. Saved preferences override the initial mode. Use Mantine controls and CSS Modules with semantic tokens from styles/tokens.css such as var(--surface-canvas), var(--text-primary) and var(--space-4). Keep styles out of JSX.

## Views and navigation

Preview a new feature in the product. Check the proposed route and navigation changes before repeating without --dry-run.

    npm run feature:add -- --name customers --title-en Customers --title-es Clientes --navigation --dry-run

Open /customers after generation. Keep the route in app/, behavior in features/ and reusable controls in components/. Import across features through their public entry points.

## Interface and languages

Next.js exports static routes. Use React client components for interaction and TypeScript to describe inputs. Start with Mantine for forms and feedback. Pair Lucide icons with labels and respect reduced motion if you enable Motion.

Add matching i18next keys under lib/i18n/locales/en and lib/i18n/locales/es. Switch language with a form open, check that edits survive and verify keyboard focus and wrapping at narrow widths.

    npm run check:i18n

## Forms and data

Keep drafts in React Hook Form. Validate with Zod on submit and show errors beside the fields. Try a blank required field, correct it and confirm that a single record is saved.

Use Zustand for local preferences and TanStack Query for remote reads, retries and cache invalidation. Test offline and retry states. Check config/capabilities.json before using optional Firebase sessions or native SQLite storage. Configure access rules or migrations before storing real data.

## Web and native apps

Build the web app and inspect the static export in out/. Open a nested route directly and reload it. Tauri 2 embeds the same files and uses Rust for native operations.

    npm run web:build
    npm run web:preview

Install the target SDK and Rust toolchain described in .agents/state/native.md. Check the chosen target and run the matching development command.

    npm run doctor -- --target android

    npm run desktop:dev

    npm run android:dev

    npm run ios:dev

Verify permissions and permitted links on a device. Keep private data out of logs. For push notifications, follow docs/notifications.md and use a trusted sender.

## Quality and delivery

Use Vitest and Testing Library for state changes and error recovery. Check types, ESLint, CSS tokens and formatting while developing.

    npm run test:unit
    npm run check:quick

Run the full checks before delivery. The demo has no E2E tests. Install Chromium with npx playwright install chromium for UI audits or before adding product journeys with the --e2e option of feature:add.

    npm run check:all

In the template checkout, use Storybook and MSW to isolate UI states and simulate responses. Check Git hooks locally and review GitHub Actions after publishing.

## Agents and skills

Start at AGENTS.md. Describe the user action and expected outcome to find the matching skill and verification steps.

    npm run agent:context -- --task "Add a bilingual customer form"

Read the matching .agents/skills guide and relevant .agents/state files. Use .agents/commands.md for flags. Give the agent a concrete acceptance test, such as preserving an unsaved name while switching languages.

## Versions and updates

In a generated product, check both versions. Only Studio Norian releases the template. Apply a patch bump for a compatible product fix, minor for compatible functionality and major for breaking changes.

    npm run project:info

    npm run project:version -- --bump patch

Start with a clean Git working tree. Preview the upstream release, compare the plan with template-sync.json and resolve customizations before applying the steps in docs/template-updates.md. Repeat the full gate after updating.

    npm run template:update
