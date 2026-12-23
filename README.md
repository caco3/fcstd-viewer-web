# fcstd-viewer-web

Standalone web viewer for FreeCAD `.FCStd` files, built on [fcstd-js](../fcstd-js). Static files only: everything runs in the browser, the file never leaves it.

```
npm install
npm run dev       # development server
npm run build     # static site in dist/ (relative paths: host it anywhere, any sub-path)
```

Open a file with the button or by drag and drop; `?url=<file>` loads one from the same origin (or a CORS-enabled server).
`fcstd-js` is referenced as `file:../fcstd-js` while the library is unpublished: `tools/fetch-lib.sh` clones it next to this repository (version in `FCSTD_JS_REF`); CI does the same, with the optional secret `FCSTD_JS_TOKEN` while the library is private.
GitHub Actions: `Build` (every push, uploads `dist/` as artifact) and `Release` (tag `v*` attaches the zipped site).

Licence AGPL-3.0-or-later.

## Online
Published on GitHub Pages with every push to `main`: https://caco3.github.io/fcstd-viewer-web/ (workflow `Pages`). Files you open stay in your browser.

## To do

- [ ] Follows the library: links and arrays, per-face colours, sketches, performance (see the to do list of [fcstd-js](https://github.com/caco3/fcstd-js#to-do)).
- [ ] Remember the last used options (edges, wireframe, light theme).
- [ ] Pin `FCSTD_JS_REF` to a library release.
