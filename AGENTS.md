# Project Instructions

## Stack & Constraints

- **Framework:** Astro with strict TypeScript (`astro/tsconfigs/strict`).
- **Styling & Markup:** Pure HTML and CSS only. Do not add Tailwind CSS or UI framework integrations (React, Vue, Svelte, etc.) unless explicitly requested.
- **Package Manager:** `pnpm`. Keep the Vite+ overrides in `pnpm-workspace.yaml` aligned with the installed `vite-plus` toolchain (`pnpm exec vp toolchain`).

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
  - [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
  - [Styling in Astro](https://docs.astro.build/en/guides/styling/)
  - [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
- Vite+ docs: local at `node_modules/vite-plus/docs` or https://viteplus.dev/guide/
