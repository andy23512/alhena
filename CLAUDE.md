<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (e.g., `pnpm nx build`, `npm exec nx test`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check nx_docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx_docs

- USE for: advanced config options, unfamiliar flags, migration guides, plugin configuration, edge cases
- DON'T USE for: basic generator syntax (`nx g @nx/react:app`), standard commands, things you already know
- The `nx-generate` skill handles generator discovery internally - don't call nx_docs just to look up generator syntax


<!-- nx configuration end-->

# Alhena

An unofficial layout label editor for CharaChorder 3D input devices (CharaChorder One, CharaChorder Two, CCU, Master Forge). Lets you draw a blank device layout, assign free-text or Material icon labels to each key, then export/import the layout as JSON, save it as an image, or print it. Not affiliated with CharaChorder.

## Tech stack

- Angular 21 (standalone components/bootstrap — no `AppModule`; see `src/main.ts`)
- Nx (single-project workspace, `@angular/build:application` esbuild-based executor) driving build/serve/lint
- Tailwind CSS + Angular Material (M3 `mat.theme()`, see `src/styles.scss`) + SCSS
- Package manager: **Yarn** (Yarn Berry config in `.yarnrc.yml`, `nodeLinker: node-modules`)
- No state management library yet (component-local Signals are enough for now); add `@ngrx/signals` only if/when state sharing across routes actually requires it
- `@ngx-translate/core` + `@ngx-translate/http-loader` (v17) for i18n (English, Traditional Chinese, Japanese)
- Tests: Karma + Jasmine, run in headless Chrome (`browsers: ChromeHeadless` in `project.json`)
- ESLint (flat config, `@nx/eslint-plugin` + `angular-eslint`) — unlike `alnitak`, this project does have lint configured

## Key commands

- Install: `yarn`
- Dev server: `yarn start` (nx serve)
- Build: `yarn build` (nx build, defaults to production configuration)
- Watch build (dev config): `yarn watch`
- Test: `yarn test` (nx test, Karma + Jasmine in ChromeHeadless)
- Lint: `npx nx lint alhena`
- Deploy (CI only, via `nx deploy` / `angular-cli-ghpages`): pushes `dist/alhena/browser` to GitHub Pages under base href `/alhena/`


## Architecture notes

- `src/app/` — device layout canvas, click-to-edit key editor, JSON export/import, device type switching, PNG image export, and print are implemented
- Sibling project `../alnitak` (also Angular/Nx) renders the same family of CharaChorder device layouts — its `src/app/components/switch`, `switch-sector`, `layout` drawing logic and `src/app/data`/`src/app/utils` layout data/math were ported as the starting point here, simplifying the label data model (`KeyLabel`: `text` | `icon`, see `src/app/models/key-label.models.ts`)
- `LayerStore` (`src/app/stores/layer.store.ts`) holds every locally-saved **layer** — a `Layer` (`src/app/models/layer.models.ts`: `id`, `name`, `deviceType`, `labels`) bundling a device type and its position-code → `KeyLabel` map together, since the two are always edited/switched as a unit — plus which layer is currently active, both as signals. Named "layer" rather than "profile"/"layout" since both of those already mean something else for CharaChorder devices; this is just the one layer of labels being edited. Users can create, switch between, and delete layers via the toolbar's Layer select + New/Delete icon buttons; at least one layer always exists (deleting the last one is refused). Auto-persisted to `localStorage` via `src/app/utils/layer-storage.utils.ts` — `alhena-layers` (the layer list, `{version, layers}`, each layer's labels reusing the same validation as the JSON export file via `parseLabels` in `layout-export.utils.ts`) and `alhena-active-layer-id` (the selected layer) — through `effect()`s so everything survives a reload; a `storage` event listener (fires only in *other* tabs) keeps every open tab in sync. The first time `alhena-layers` is empty, any pre-multi-layer `alhena-labels` data is migrated into a first layer so existing users don't lose work. No state management library yet — add `@ngrx/signals` only if/when state sharing across routes actually requires it
- `KeyLabel` also has optional `color` (preset name from `KEY_COLORS`, drawn as a non-interactive fill layer under the clickable shape so hover still works; label text turns black on colored keys) and `dimmed` (whole key at `DIMMED_OPACITY`). `value` may be empty when a key only has color/dimmed. Edited in the key edit dialog
- Multi-select mode (toolbar "Multi-select" toggle, state lives in `LayoutEditorPageComponent`): clicking keys toggles an orange dashed outline (`selectedKeys` input threaded layout → switch → sector) instead of opening the edit dialog; a second toolbar row batch-applies color / dim / undim via `LayerStore.setColorForKeys` / `setDimmedForKeys` (empty labels with no value/color/dimmed are removed). Outlines carry `data-export-ignore` (stripped from PNG export) and `print:hidden`
- Key labels auto-fit their available space (`src/app/utils/text-fit.utils.ts`): auto-wrap, then shrink font-size step by step down to a minimum readable size, then truncate with `…` if it still doesn't fit. Uses canvas `measureText` (not hover tooltips), so the result is the same in exported images/print as on screen. `SwitchComponent`/`SwitchSectorComponent` compute the actual available label area from the device geometry (inscribed square for the center circle, inner-radius chord × radial band for sectors) and pass it to `KeyLabelComponent` as `maxWidth`/`maxHeight`
- The selected `DeviceType` (`src/app/models/device.models.ts`: CharaChorder One/Two/CCU/Master Forge) lives on the active layer (`LayerStore.deviceType`), with a `showThumb3Switch` computed alongside it — only the Master Forge lacks the 3rd thumb switch, the other three have it. The layout editor page resolves this and passes it into `<app-layout showThumb3Switch>`; `LayoutComponent` itself stays decoupled from device selection
- Image export (`src/app/utils/svg-export.utils.ts`, exposed via `LayoutComponent.getSvgElement()` + the "Save Image" toolbar button) rasterizes the layout's `<svg>` to a PNG by cloning it, baking every element's computed style into inline `style` attributes, and inlining the Material Symbols font as a base64 `@font-face` (`src/app/utils/font-embed.utils.ts`) — all needed because an `<img>`-rendered SVG is an isolated document with no access to the page's external stylesheets/web fonts

## i18n

- The UI is available in English (`en`), Traditional Chinese (`zh-TW`) and Japanese (`ja`; the UI language code is also the `<html lang>` value). All texts live in `public/i18n/{en,zh-TW,ja}.json` (sections: `meta`, `toolbar`, `selection`, `colors`, `keyDialog`, `iconPicker`, `messages`, `layer`, `errors`), loaded over HTTP from `./i18n/` (so the files are copied from `public/` with the other assets). Templates use the `translate` pipe; TypeScript uses `TranslateService.instant`.
- `LanguageStore` (`src/app/stores/language.store.ts`) holds `uiLanguage`: the saved choice, or else the browser language (`detectUiLanguage` in `src/app/utils/language.utils.ts`: `ja*` → `ja`, `zh-TW`/`zh-Hant`/`zh-HK` → `zh-TW`, `zh-CN`/`zh-Hans` and anything else → `en`). An effect calls `translate.use`, sets `<html lang>`, `document.title` and the meta description (from `meta.title` / `meta.description`), and saves the choice to `localStorage` under `alhena-languageSetting`. Japanese used to be saved as `jp`; `loadLanguage` reads that as `ja` (it is saved as `ja` on the next start). localStorage is shared by every project on `andy23512.github.io`, so keep keys prefixed with `alhena-`.
- `app.config.ts` waits for the first translation file in `provideAppInitializer`, so nothing renders in the wrong language and `LayerStore` can name the first layer (`layer.defaultName`) in the current language. Layer names are user data: once saved they do not change with the language.
- Errors thrown by `layout-export.utils.ts` and `svg-export.utils.ts` are `TranslatableError`s (`src/app/utils/translatable-error.ts`): the English `message` is kept (logs, tests) and `key` + `params` point at `errors.*`. `LayoutEditorPageComponent.describeError` shows them in the current language; any other error shows its own message.
- Device names (`DEVICE_TYPE_LABELS`), the export file names and `<head>` tags other than title/description (`og:*`, keywords) stay English.
- Adding a text: add the key to all three JSON files (`src/app/i18n.spec.ts` fails when keys or `{{placeholders}}` differ, or when `zh-TW` contains Simplified Chinese). `zh-TW` must use Traditional Chinese with Taiwan wording. In the blog and here, "layer" is 層 (zh-TW) / レイヤー (ja).
- Tests get the real texts through `provideTestTranslate()` (`src/app/testing/translate-testing.ts`, excluded from the app build in `tsconfig.app.json`). It fixes the browser language to `en-US` through the `BROWSER_LANGUAGE` token, so tests do not depend on the machine's language; provide `BROWSER_LANGUAGE` after it to test another one.
- The toolbar wraps onto more than one row when the window is narrow (`flex-wrap`), because the Japanese and Chinese labels are longer than the English ones.

## Gotchas / conventions

- No `AppModule` — everything is standalone; new components/directives/pipes should follow the standalone pattern.
- This is a fully static, client-only app (no backend). Layers (device type + labels) auto-persist to `localStorage` (`LayerStore`, key-prefixed `alhena-`) and sync across tabs; JSON file export/import is still the way to back up a layer or move it to another browser/device.
- Keep naming suffixes consistent with `alnitak` for files that play the same role (`.models.ts`, `.utils.ts`, `.const.ts`, etc.) once those files start getting created.