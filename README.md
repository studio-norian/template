# Studio Norian · Next.js + Tauri Template

Build a standalone product for browsers, desktop, Android and iOS. Next.js exports static files. Tauri embeds the same application.

## Explore the starter

After installing dependencies with `npm ci`, run `npm run web:dev` and open
the local URL printed in the terminal. Choose a palette from the grid, switch languages or color modes, and use the
feature buttons to explore the libraries and platforms. Get started opens the [Studio Norian wiki](docs/studio-norian.md)
([Español](docs/studio-norian.es.md)) with commands for your selected palette and language. The preview
does not edit project files. Development starts at port 3000 and preview at 4173. Both automatically select another loopback port when busy. Use
`npm run web:dev -- --port 3100` to prefer another port or add `--strict` to
require that exact port. Generated products omit the tour. Clean is the
default, while Example keeps the Items demo.

## Get started

Install Git, Node.js 24.15+ (24.x or 26+) and npm. From the starter checkout run

```sh
npm ci
npm run project:init
```

Choose a name, language and setup. Quick runs web validation without a browser installation. The starter and generated examples have no E2E tests. For a product journey, install Chromium with `npx playwright install chromium` and add `--e2e` to `npm run feature:add -- --name customers`. Use `check:quick` for shorter checks during development. Full checks also require Rust, Clippy, rustfmt and the [native prerequisites](https://v2.tauri.app/start/prerequisites/). All builds remain available.

## Create a product

For a Spanish workspace with a working local collection, use this instead of the interactive command.

```sh
npm run project:init -- --name Agenda --language es --validation quick --feature contacts --title-en Contacts --title-es Contactos
cd ../agenda
npm run dev
```

Open `/contacts` on the printed URL, save a fictional name and reload. Omit the feature and title flags to start with Home and Settings. Add `--mode example` for the Items demo. Use `--dry-run` to preview and `--out` for a new directory.

The generator installs dependencies and hooks and validates the product before moving it into place. Use a clean release tag for a reproducible baseline. Replace provisional identifiers before publishing.

Use `npm run project:configure -- --list-palettes` to browse [theme pairs](docs/design-style.md#built-in-palettes). Apply one with `npm run project:configure -- --palette nord --scheme auto`. Check both versions with `npm run project:info`. Only the product version changes with `npm run project:version -- --bump patch`.

## Daily commands

| Task                             | Command                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Start development                | `npm run dev`                                                                                             |
| Check setup                      | `npm run doctor`                                                                                          |
| Check changes during development | `npm run check:quick`                                                                                     |
| Validate before delivery         | `npm run check`                                                                                           |
| Export web files                 | `npm run build`                                                                                           |
| Add a view                       | `npm run feature:add -- --name customers --title-en Customers --title-es Clientes --navigation --dry-run` |
| Enable an integration            | `npm run module:add -- --name notifications --dry-run`                                                    |
| Preview an update                | `npm run template:update`                                                                                 |

## Customize

- Preview identity and theme changes with `npm run project:configure -- --name Agenda --profile minimal --accent indigo --scheme auto --dry-run`.
- Replace [Home](features/home/components/home-view.tsx) or [add a feature](starter/guide.md#grow-a-product).
- Choose a [design and product theme](docs/design-style.md#product-theme). Keep component styles in CSS Modules.
- See [optional modules and commands](.agents/commands.md), [builds](starter/guide.md#testing-builds) and [updates](docs/template-updates.md).

## Local commits and continuous integration

Contributors run `npm run hooks:install` once. See [validation](starter/guide.md#local-commits-and-continuous-integration), [starter checks](starter/guide.md#agent-and-product-checks) and [agent guidance](AGENTS.md).
