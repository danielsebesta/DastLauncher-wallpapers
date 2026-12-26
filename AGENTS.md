# Agent guide

Rules for coding agents and people working in this repository. [README.md](README.md) explains what it is and how to run it.

## Commands

- `npm test` checks the content, the types, the build and the built site. Run it before you call work done.
- `npm run dev` serves the site at `http://localhost:4321/`.
- `npm run add` adds a wallpaper and `npm run add-dark` a dark variant. Do not create the files by hand.

## Where things are

| Path | Content |
|---|---|
| `wallpapers/` | One WebP and one JSON file for each wallpaper, and `<slug>.dark.webp` when a light one has a dark variant |
| `src/i18n/` | The texts, one file for each language, with the same keys in all of them |
| `src/lib/locales.mjs` | The list of languages |
| `src/pages/`, `src/components/`, `src/styles/` | The Astro site: launcher pages at `/<locale>/`, gallery pages under `/wallpapers/` |
| `scripts/` | The checks and the command that adds a wallpaper |

## Rules

1. **The pictures are the gallery.** No hero, no slogans, no feature cards, no theme switch in the wallpaper gallery. The localized launcher landing page may have a hero, feature sections and an install/privacy story; this exception does not apply to the gallery.
2. **Adding a wallpaper means adding its two files.** Never write code that needs another edit for a new one.
3. **It works without JavaScript.** Scripts only improve it, and all of them together stay under 3 kB.
4. **No request to another origin.** No analytics, no web fonts from elsewhere. Plain links to github.com and to the source of a wallpaper are fine.
5. **No UI library, no Tailwind, no client framework.** The site is Astro with its own CSS.
6. **Every address uses the site helpers.** Astro does not add the base path to links you write; use the helpers in `src/lib/links.ts`. The production base is `/`, with the gallery under `/wallpapers/`. GitHub Pages is strict about letter case and the closing slash.
7. **Colours, type, shapes and motion come from the tokens in `src/styles/`.** The page of a wallpaper takes its colours from the `seed` in its JSON file.
8. **Everyone can use it.** Logical CSS properties, right-to-left layout for Arabic and Hebrew, text sizes in `rem`, targets of at least 48 px, WCAG AA contrast in the light and the dark theme, no movement when the visitor asks for reduced motion.
9. **Be honest about the pictures.** Every JSON file names its `source`, and the page of the wallpaper shows it. Only works in the public domain or under CC0 may be used. Never call a generated picture a photograph or handmade.
10. **Downloads stay byte for byte the files in `wallpapers/`.**

## Style

- No comments in code. Names carry the meaning, and the reasoning goes into the commit message.
- Small files and small functions. No dead code, no TODOs, no placeholder text.
- English everywhere except in translations. Every visible text is a key in `src/i18n/`, in all languages; only the 404 page is English.
- Exact versions in `package.json`, with the lockfile committed. TypeScript stays on version 6 until `@astrojs/check` accepts 7.
- Actions are pinned to a commit, with the version in a comment behind it.

## Git

Conventional Commits with a summary of at most 72 characters: `feat(wallpapers): add wild rose`, `fix(i18n): correct the Polish plural`. No co-author or tool attribution trailers. Never force-push `main`.
