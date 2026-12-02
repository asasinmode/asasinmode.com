# Project Instructions

## Stack & Constraints

- **Framework:** Astro 7 (static output) with strict TypeScript (`astro/tsconfigs/strict`).
- **Styling & Interactivity:** Pure HTML, CSS, and vanilla JS/TS only. Do not add Tailwind CSS or UI framework integrations (React, Vue, Svelte, etc.) unless explicitly requested.
- **Package Manager:** `pnpm`. Keep the Vite+ overrides in `pnpm-workspace.yaml` aligned with the installed `vite-plus` toolchain (`pnpm exec vp toolchain`).

## Architecture & Conventions

- **Routing & i18n:** Built-in Astro i18n (`locales: ['pl', 'en']`, `defaultLocale: 'pl'`, `prefixDefaultLocale: false`) with single-template `src/pages/[...locale]/` routes — do not duplicate pages per locale.
  - Translations live in `src/i18n/locales/` (`en.json`, `pl.json`, and dev-only `cv.json`) and are accessed via `src/i18n/index.ts` (`useTranslations`, `createTranslator`, `t`, `tParts`, `tList`, with fallback to `en`).
  - HTML `lang` uses full tags (`en-US` / `pl-PL`), which CSS (`:root[lang='pl-PL']`) and `skinIsEn()` depend on.
- **Dev-Only CV Route:** `src/pages/[...locale]/cv.astro` returns `[]` from `getStaticPaths()` when `!import.meta.env.DEV`, ensuring no CV HTML, `src/styles/cv.css`, or `src/i18n/locales/cv.json` is emitted into `dist/`.
  - Personal CV fields are injected via `astro:env/server` (`CV_IMAGE`, `CV_PHONE`, `CV_MID_2022`, `CV_LOCATION`, with placeholder defaults in `astro.config.ts`). Keep real values in local `.env` only — never commit them.
- **CSS Cascade Layers & Skin:**
  - `src/styles/index.css` declares `@layer reset, base, layout, component, page, skin, overrides;`. Keep layout/component styles in `<style is:global>` inside their explicit `@layer` so selectors stay un-mangled and layer precedence holds.
  - The site's visual/interactive skin lives separately in `src/skins/` (`default.css`, `index/default.ts`) and is hard-imported directly — do not add a runtime skin/theme manager.
- **Fluid CSS Variables:** Local Astro integration `astro-fluid-variables.ts` (configured with `maxViewport: 1440` in `astro.config.ts`) scans `src/**/*.{css,astro,html}` for `--fluid-[f<min>-]<from>-<to>[-t<max>]` tokens and generates `:root` `clamp()` declarations automatically.
- **Fonts & Assets:**
  - Uses Astro's built-in Fonts API (`fontProviders.bunny()`, `Atkinson Hyperlegible Next`, CSS variable `--font-atkinson-hyperlegible-next`, discrete weights `[400, 500, 700]`). Canvas/JS code must read `getComputedStyle(el).fontFamily` rather than hardcoding the font name since Astro hashes `@font-face` family names.
  - Content images live in `src/assets/` and use `<Image />` from `astro:assets`; favicons and `robots.txt` live in `public/`.
- **Color Scheme & Globals:** `src/layouts/BaseLayout.astro` runs a blocking `<script is:inline>` in `<head>` to set `document.documentElement.dataset.colorScheme` (`light` | `auto` | `dark`) and expose `skinIsDarkMode()` and `skinIsEn()` (typed in `src/env.d.ts`, alongside `window.skinUpdateColorScheme`). Interactive UI controls (`VCombobox`, `TheThemeSwitch`, `TheLanguageSwitch`, `VCopiableText`) live in `src/components/`.

## Toolchain (Vite+)

- This repo uses project-local `vite-plus` (`vp`) for formatting (Oxfmt), linting (Oxlint), and type-checking, all configured in `vite.config.ts`. Do not add separate `.oxlintrc`, `.oxfmtrc`, ESLint, or Prettier config files.
- **Astro vs. `vp` commands:** `vp dev` and `vp build` invoke raw Vite, not Astro. Always use the `package.json` scripts (`pnpm dev`, `pnpm build`, `pnpm preview`, or `pnpm exec vp run <script>`) for Astro commands.
- **Verification:** Run `pnpm check` (`vp check`) and `pnpm build` after changes. Run `pnpm exec vp check --fix` to auto-format.
- **Astro + Oxc notes:** Oxfmt formats `.astro` files via `@astrojs/compiler-rs` (`fmt.astro: true`). Oxlint only lints `.astro` frontmatter (`--- ... ---`), not template markup.

## Code Style & Cross-Platform

- Follow `.editorconfig` and `vite.config.ts`: tabs (`indent_size = 2`), LF line endings (`.gitattributes` enforces LF for Windows/macOS), single quotes, semicolons, trailing commas, `printWidth: 240`, sorted imports with no blank lines between groups.
- Prefer `import type` / `export type` and `interface` for type definitions (enforced by Oxlint).

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

- Astro docs: https://docs.astro.build
  - [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
  - [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
  - [Styling in Astro](https://docs.astro.build/en/guides/styling/)
  - [Using custom fonts](https://docs.astro.build/en/guides/fonts/)
  - [Type-safe environment variables](https://docs.astro.build/en/guides/environment-variables/)
  - [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
- Vite+ docs: local at `node_modules/vite-plus/docs` or https://viteplus.dev/guide/
