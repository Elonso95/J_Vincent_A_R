# JVincentAR.github.io

Portfolio published at https://elonso95.github.io/J_Vincent_A_R/, with one page per language: Spanish at the root and English, Asturian and Valencian in `/en/`, `/ast/` and `/ca-valencia/`.

## Structure

- `src/index.html`: page template. Elements with the `translate` class and a `data-key` are filled with the texts of each language. An attribute is translated with `data-translate-<attribute>="key"`, for example `data-translate-alt="ui.logo"`.
- `data/translations.js`: texts for each language, including the page title (`meta.title`) and description (`meta.description`).
- `css/`, `js/`, `fonts/`, `images/` and `assets/`: styles, scripts, fonts, images and documents.
- `scripts/build.js`: generates the published site in `_site/`.

## Build

```
node scripts/build.js
```

Open `_site/` with any static server to preview it. On every push to `main`, the `Deploy site` workflow builds the site and publishes it to GitHub Pages.
