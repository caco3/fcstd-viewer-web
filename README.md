# fcstd-viewer-web

Standalone web viewer for FreeCAD `.FCStd` files, built on [fcstd-js](../fcstd-js). Static files only: everything runs in the browser, the file never leaves it.

```
npm install
npm run dev       # development server
npm run build     # static site in dist/ (relative paths: host it anywhere, any sub-path)
```

Open a file with the button or by drag and drop; `?url=<file>` loads one from the same origin (or a CORS-enabled server).
`fcstd-js` is referenced as `file:../fcstd-js` while the library is unpublished.

Licence AGPL-3.0-or-later.
