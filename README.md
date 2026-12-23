# fcstd-viewer-web

Standalone web viewer for FreeCAD `.FCStd` files. Static files only: everything runs in the browser, the file never leaves it.

**Try it: https://caco3.github.io/fcstd-viewer-web/**

Built on the library [fcstd-js](https://github.com/caco3/fcstd-js), which also lists
[what is shown and what is not](https://github.com/caco3/fcstd-js#what-it-shows).

## Nextcloud

To open `.FCStd` files stored in Nextcloud, install [FreeCADViewerNC](https://github.com/caco3/FreeCADViewerNC): the same 3D view
inside Nextcloud Files, with thumbnails. It also follows links into other FreeCAD files, which this page cannot do as it
loads a single file.

## Use

Open a file with the button or by drag and drop; `?url=<file>` loads one from the same origin (or a CORS-enabled server).

## Development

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

- [ ] Remember the last used options (edges, wireframe, light theme).
- [ ] Keep converted shapes in the browser (library option `persistentCache`), so a file opens faster the next time.
- [ ] Pin `FCSTD_JS_REF` to the library release `v0.1.0` (now `main`).
- [ ] First release of this viewer (tag `v0.1.0`).

## Licence

AGPL-3.0-or-later.
