# DastLauncher

The website and official wallpaper gallery for [DastLauncher](https://github.com/danielsebesta/DastLauncher), a list-first Android launcher.

**[Open the launcher](https://dastlauncher.sebesta.dev/)** · **[Open the gallery](https://dastlauncher.sebesta.dev/wallpapers/)**

![Sixteen wallpapers with flowers and plants on dark backgrounds](docs/wallpapers.webp)

## Use a wallpaper

1. Open [the gallery](https://dastlauncher.sebesta.dev/wallpapers/) on your phone, choose a picture and tap **Download**.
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
| `npm run dev` | Starts the site at `http://localhost:4321/` and reloads it as you edit |
| `npm test` | Checks the wallpapers and translations, checks the types, builds the site and checks the result |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site |

| Address | Content |
|---|---|
| `/` | Launcher language choice |
| `/<locale>/` | Localized launcher landing page |
| `/wallpapers/` | Gallery language choice |
| `/wallpapers/<locale>/` | Localized wallpaper gallery |
| `/wallpapers/<locale>/<slug>/` | Wallpaper detail |
| `/wallpapers/download/<file>.webp` | Byte-identical wallpaper download |

## Add a wallpaper

```sh
npm run add -- picture.png wild-rose "Wild rose" plants pink nano-banana-3
npm run add -- picture.png sea-fan "Sea fan" life red "Ernst Haeckel, Kunstformen der Natur, 1904" https://commons.wikimedia.org/wiki/File:Haeckel_Gorgonida.jpg
```

The arguments are:

1. the picture
2. a slug for the address
3. the English name
4. the collection: one of those in `src/lib/collections.ts`
5. the colour: `red`, `pink`, `orange`, `yellow`, `green`, `blue`, `violet` or `white`
6. the source: `nano-banana-3` for a generated picture, otherwise the author, the work and the year, followed by the address where the original is

The picture must have the ratio 9:20 and at least 1440 × 3200 pixels.

The command writes two files, and nothing else needs editing:

- `wallpapers/wild-rose.webp`, the picture as visitors download it
- `wallpapers/wild-rose.json`, its name, collection, colour and source, the seed for the colours of its page, and its tone, which decides whether the preview shows white or black text

A light wallpaper can have a dark variant for the dark theme. It is one more picture, `wallpapers/<slug>.dark.webp`, with the same crop:

```sh
npm run add-dark -- picture-at-night.png wild-rose
```

If the page of the original does not state the rights itself, add the address that does as `rights` to `source`. A new collection needs its id in `src/lib/collections.ts` and its title as `collection.<id>` in every language.

Names in other languages go into the same JSON file. A language without a name shows the English one. Read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

## Publishing

Every push to `main` runs [the Pages workflow](.github/workflows/pages.yml): it tests the site, builds it and publishes it to GitHub Pages at `https://dastlauncher.sebesta.dev/`. Pull requests are only tested. The custom domain is stored in `public/CNAME`.

A new copy of the repository needs **Settings > Pages > Source: GitHub Actions** and the custom domain setting. If its address differs, change it in `astro.config.mjs`, `scripts/lib/site.mjs` and `public/CNAME`, and the link to the repository in `src/lib/links.ts`.

## Languages

The site speaks the 15 languages of the launcher: English, Czech, Slovak, German, Spanish, French, Hungarian, Italian, Dutch, Polish, Brazilian Portuguese, Turkish, Ukrainian, Arabic and Hebrew. The texts are in `src/i18n/`, one file for each language.

## Licences and origin

The page of each wallpaper says where its picture comes from, and so does `source` in its JSON file:

- **Generated:** the plants were made with Nano Banana 3 (Google Gemini). They are not photographs.
- **From open archives:** the other pictures are made from works in the public domain or under CC0. They were cropped, extended and composed for a phone, and many were recoloured, so do not take their colours for the real ones. DNA is drawn from the positions of the atoms in [1BNA](https://www.rcsb.org/structure/1BNA).

The plants and the pictures with a small original were upscaled with [Upscayl](https://github.com/upscayl/upscayl).

| Part | Licence |
|---|---|
| Pictures and their JSON files, in `wallpapers/` | [CC0 1.0](LICENSES/CC0-1.0.txt): use them for anything, without asking and without credit |
| Code and other texts | [Apache-2.0](LICENSE) |
| [Allo](https://github.com/joshpuckett/allo), the font of the site | [OFL 1.1](LICENSES/OFL-1.1-Allo.txt) |
