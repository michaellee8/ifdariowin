# Third-Party Notices and Asset Licensing

The original source code, prose, shaders, and Blender build scripts in this repository are licensed under the **MIT + NO CLAUDE License (`MITNC-1.0`)** in [`LICENSE`](LICENSE).

The third-party assets, data compilations, fonts, and software packages listed below remain under their respective licenses and are not relicensed under `MITNC-1.0`.

## Photograph

- **`public/lord-dario.jpg`**
  - Title: [_Dario Amodei in 2023 (cropped)_](<https://commons.wikimedia.org/wiki/File:Dario_Amodei_in_2023_(cropped).jpg>)
  - Author: Simon Walker / No 10 Downing Street, via Wikimedia Commons
  - License: [Creative Commons Attribution 2.0 Generic (CC BY 2.0)](https://creativecommons.org/licenses/by/2.0/) (cross-licensed from UK Open Government Licence v3.0)
  - Modifications: Resized and framed for the in-game satire, with an additional crop displayed on the apartment fridge.

## Congressional Data Compilation

- **`public/congress-120.json`**
  - ZIP-to-district crosswalk: Compiled from [`whatdistrictamiin.com`](https://whatdistrictamiin.com/zip-code-to-congressional-district/) (US federal government public domain source data; compilation released under **CC0 1.0**; attribution requested, not required).
  - House roster: Office of the Clerk, US House of Representatives ([`UOLM-120.pdf`](https://clerk.house.gov/member_info/UOLM-120.pdf), US federal government work in the public domain).
  - Senate roster: Incoming 120th Congress member names cross-checked against [Wikipedia's 120th United States Congress list](https://en.wikipedia.org/wiki/120th_United_States_Congress#Senate) (facts/names only).

## Fonts

The production bundle embeds self-hosted font subsets via Fontsource, all licensed under the **SIL Open Font License 1.1 (OFL-1.1)**:

- **Barlow Condensed** (`@fontsource/barlow-condensed`) — Copyright 2017 The Barlow Project Authors
- **IBM Plex Mono** (`@fontsource/ibm-plex-mono`) — Copyright 2017 IBM Corp.
- **Inter** (`@fontsource-variable/inter`) — Copyright 2016 The Inter Project Authors

Full font license texts are included in [`public/font-licenses.txt`](public/font-licenses.txt).

## Software Dependencies

Runtime libraries bundled into the web app (`react`, `react-dom`, `scheduler`, `three`, `zustand`, `lucide-react`) are licensed under MIT and ISC (with Feather-derived icons in `lucide-react` under MIT). Running `pnpm build` writes the full bundled dependency license report to `dist/third-party-licenses.txt`.

## Illustrations and Textures

`public/cover.webp`, `public/skyline.webp`, `public/neighbor.webp`, `public/villa.webp`, `public/warrant.webp`, and `src/browser/catalog.webp` are AI-generated illustrations created specifically for this project. `src/room/light.webp`, `src/room/wear.webp`, `src/ink.png`, and `public/icon.png` are procedurally generated project assets.
