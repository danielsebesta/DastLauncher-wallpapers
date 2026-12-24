# DastLauncher Wallpapers

The official wallpapers for [DastLauncher](https://github.com/danielsebesta/DastLauncher), a list-first Android launcher, in a static gallery.

**[Open the gallery](https://dast.ovh/DastLauncher-wallpapers/)**

![Sixteen wallpapers with flowers and plants on dark backgrounds](docs/wallpapers.webp)

## Use a wallpaper

1. Open the gallery on your phone, choose a picture and tap **Download**.
2. Touch and hold an empty spot on the DastLauncher home screen and choose **Wallpaper**.
3. Pick the picture in the app that opens.

The files are plain WebP pictures, 1440 × 3200 pixels. They work with any launcher.

## Run it locally

You need Node.js 24.

```sh
npm ci
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site and reloads it as you edit |
| `npm test` | Checks the wallpapers and translations, checks the types, builds the site and checks the result |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site |

## Add a wallpaper

```sh
npm run add -- picture.png wild-rose "Wild rose" pink
```

The arguments are the picture, a slug for the address, the English name and a colour: `red`, `pink`, `orange`, `green`, `violet` or `white`. The picture must have the ratio 9:20 and at least 1440 × 3200 pixels.

The command writes two files, and nothing else needs editing:

- `wallpapers/wild-rose.webp`, the picture as visitors download it
- `wallpapers/wild-rose.json`, its name, its colour and the seed for the colours of its page

Names in other languages go into the same JSON file. A language without a name shows the English one. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

## Publishing

Every push to `main` runs [the Pages workflow](.github/workflows/pages.yml): it tests the site, builds it and publishes it to GitHub Pages. Pull requests are only tested.

A new copy of the repository needs one setting: **Settings > Pages > Source: GitHub Actions**. If its address differs, change it in `astro.config.mjs` and `scripts/lib/site.mjs`, and the link to the repository in `src/lib/links.ts`.

## Languages

The site speaks the 15 languages of the launcher: English, Czech, Slovak, German, Spanish, French, Hungarian, Italian, Dutch, Polish, Brazilian Portuguese, Turkish, Ukrainian, Arabic and Hebrew. The texts are in `src/i18n/`, one file for each language.

## Licences and origin

The pictures were generated with Nano Banana 3 (Google Gemini) and upscaled with [Upscayl](https://github.com/upscayl/upscayl). They are not photographs.

| Part | Licence |
|---|---|
| Pictures and their JSON files, in `wallpapers/` | [CC0 1.0](LICENSES/CC0-1.0.txt): use them for anything, without asking and without credit |
| Code and other texts | [Apache-2.0](LICENSE) |
| [Allo](https://github.com/joshpuckett/allo), the font of the site | [OFL 1.1](LICENSES/OFL-1.1-Allo.txt) |
