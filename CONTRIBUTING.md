# Contributing

New wallpapers, better translations and fixes are welcome. Run `npm test` before you open a pull request; the same check runs on GitHub.

## Add a wallpaper

1. Make sure you may give the picture away under [CC0 1.0](LICENSES/CC0-1.0.txt). Anyone may then use it for anything, without credit, and you cannot take that back. Do not send logos, characters or other people's pictures, unless the picture is in the public domain or under CC0.
2. Run `npm run add -- <picture> <slug> "<English name>" <collection> <colour> <source>`. The [README](README.md#add-a-wallpaper) explains the arguments.
3. Add the name in the languages you know to `wallpapers/<slug>.json`. Use the common name of the plant or thing, not a word-for-word translation.
4. Run `npm run dev` and look at the page of the wallpaper with the home screen preview on. The clock and the app names must stay easy to read.
5. Say in the pull request how the picture was made: the camera, the program or the AI model, and any upscaling.

The page of every wallpaper names its source. A picture from an archive must be in the public domain or under CC0, for the scan as well as for the work; CC BY is not enough, because the wallpapers are given away without a duty to credit. A picture that was generated with anything other than Nano Banana 3 needs its own sentence on the site, so say it in the pull request.

## Fix a translation

The texts are in `src/i18n/<language>.json`, the names of the wallpapers in `wallpapers/*.json`. Keep the keys and the placeholders such as `{name}` and `{n}` as they are. In `detail.how2`, the name of the menu item must match DastLauncher in that language.

## Change the code

[AGENTS.md](AGENTS.md) holds the rules. They apply to people and coding agents alike. Commits follow [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(wallpapers): add wild rose`.

## Licence

By contributing you agree that your pictures and their JSON files are published under [CC0 1.0](LICENSES/CC0-1.0.txt) and your code and other texts under the [Apache License 2.0](LICENSE), and you confirm that you have the right to submit them.
