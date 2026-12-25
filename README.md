# CAD Viewer 3D (web)

Standalone web viewer for FreeCAD, STEP, STL and 3MF files. Static files only: everything runs in the browser, the file never
leaves it. It was called fcstd-viewer-web up to version 0.2.

**Try it: https://caco3.github.io/CADViewer3D-web/**

## Supported file types

| Type | Extensions | What you see |
| --- | --- | --- |
| FreeCAD | `.FCStd` | the saved geometry with the object tree, colours, transparency and visibility |
| STEP | `.step`, `.stp` | the assembly structure, names and colours |
| STL (binary or text) | `.stl` | a single mesh without colour, with edge lines |
| 3MF | `.3mf` | the objects with their names, units and colours, with edge lines |

The same viewer for Nextcloud: [CAD Viewer 3D](https://github.com/caco3/CADViewer3D).

![The viewer showing a model of a kids' play room, with the object tree](docs/screenshot.png)

Built on the library [fcstd-js](https://github.com/caco3/fcstd-js), which also lists
[what is shown and what is not](https://github.com/caco3/fcstd-js#what-it-shows).

## Use

Open a file in one of these ways:

- **Open…** or drag and drop, for a file on your computer;
- **Open URL…** (or `?url=<file>`), for a file on the same server or on one that allows other sites to load it (CORS).
  Links to files on GitHub work;
- Load directly from the **[FreeCAD-library](https://github.com/FreeCAD/FreeCAD-library)**, see below.

Rotate, pan and zoom with the mouse. A click on an object's box in the object tree goes from shown to see-through
to hidden. You can also pick a standard view, or show edges
or wireframe in the toolbar.

A file that links into other documents (`App::Link`) shows them if they can be read:

- with `?url=`, they are fetched from the same server, at the paths the links give;
- from disk, select or drop them together with the file. A browser cannot read the folder around a chosen file, so they
  are matched by name, and the file that none of the others links to is shown.

The options (edges, wireframe, light theme) are remembered. Converted shapes are kept in the browser's IndexedDB, so a
file opens faster the next time; clearing the site data removes both. Shapes are only kept over https or on localhost.

**Open from FreeCAD-library** browses and searches the FreeCAD parts of
[FreeCAD-library](https://github.com/FreeCAD/FreeCAD-library) (CC-BY 3.0, by their authors). Only when you use it, the
list is fetched from the GitHub API and the chosen part from GitHub; the address then names the part and can be shared.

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
- [x] Pin `FCSTD_JS_REF` to a library release (now `v0.2.1`, was `main`).
- [x] First release of this viewer (tag `v0.1.0`).
- [x] Show linked documents (library option `resolve`).

## Licence

AGPL-3.0-or-later.
