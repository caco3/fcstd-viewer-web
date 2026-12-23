# fcstd-viewer-web

Standalone web viewer for FreeCAD `.FCStd` files. Static files only: everything runs in the browser, the file never leaves it.

**Try it: https://caco3.github.io/fcstd-viewer-web/**

Built on the library [fcstd-js](https://github.com/caco3/fcstd-js), which also lists
[what is shown and what is not](https://github.com/caco3/fcstd-js#what-it-shows).

## Use

Open a file with the button or by drag and drop; `?url=<file>` loads one from the same origin (or a CORS-enabled server).

The options (edges, wireframe, light theme) are remembered. Converted shapes are kept in the browser's IndexedDB, so a
file opens faster the next time; clearing the site data removes both. Shapes are only kept over https or on localhost.

## Development

This library is developed with AI assistance (Claude), reviewed and tested by the author.

```
tools/fetch-lib.sh  # clones fcstd-js next to this repository if it is not there (version in FCSTD_JS_REF)
npm install
npm run dev         # development server
npm run build       # static site in dist/ (relative paths: host it anywhere, any sub-path)
```

`package.json` references the library as `file:../fcstd-js`, as it is not on npm.

## GitHub Actions

- `Build`: every push to `main` and every pull request; uploads `dist/` as an artifact.
- `Pages`: every push to `main`; publishes the site to GitHub Pages.
- `Release`: tag `v*`; attaches the zipped site to a GitHub release.

## To do

- [x] Remember the last used options (edges, wireframe, light theme).
- [x] Keep converted shapes in the browser (library option `persistentCache`), so a file opens faster the next time.
- [x] Pin `FCSTD_JS_REF` to the library release `v0.1.0` (was `main`).
- [x] First release of this viewer (tag `v0.1.0`).

## Licence

AGPL-3.0-or-later.
