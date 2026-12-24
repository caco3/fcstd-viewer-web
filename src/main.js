// SPDX-License-Identifier: AGPL-3.0-or-later
import { parseFcstd } from 'fcstd-js'
import { mountViewer } from 'fcstd-js/ui'
import wasmUrl from 'fcstd-js/wasm'
import { libraryPage, mountLibrary } from './library.js'

const $ = (id) => document.getElementById(id)

// The options are remembered for the next visit. Storage can be blocked: then they are just not kept.
const STORE = 'fcstd-viewer-web'
let saved = {}
try {
	saved = JSON.parse(localStorage.getItem(STORE)) || {}
} catch {
	// start with the defaults
}
function save(values) {
	Object.assign(saved, values)
	try {
		localStorage.setItem(STORE, JSON.stringify(saved))
	} catch {
		// not kept
	}
}

// before mounting, so that the view starts with the right background
$('theme').checked = !!saved.light
document.body.classList.toggle('light', $('theme').checked)

// Documents that the opened file links to (App::Link into another file) are read from where that file came from
let readLinked = () => null
const resolve = (path) => readLinked(path)
const ui = mountViewer($('view'), { wasmUrl, resolve, persistentCache: true, edges: saved.edges, wireframe: saved.wireframe })
// The widget has no event for its checkboxes: read the scene's settings after any change inside it
$('view').addEventListener('change', () => ui.scene && save(ui.scene.settings))

// only the file asked for last is shown, however long the others take to arrive
let latest = 0
async function show(buffer, name) {
	$('title').textContent = name
	$('hint').hidden = true
	try {
		await ui.load(buffer)
	} catch {
		// the widget shows the message
	}
}
// the address bar and the link to the source follow what is shown
function setSource(url) {
	const page = url && libraryPage(url)
	$('source').hidden = !page
	if (page) $('source').href = page
}
async function openFile(f) {
	const mine = ++latest
	const buffer = await f.arrayBuffer()
	if (mine !== latest) return
	setSource(null)
	history.replaceState(null, '', location.pathname)
	show(buffer, f.name)
}
async function openUrl(url) {
	const mine = ++latest
	const name = decodeURIComponent(url.split('/').pop().split('?')[0])
	$('title').textContent = `Loading ${name}…`
	setSource(null)
	try {
		const r = await fetch(url)
		if (!r.ok) throw new Error('HTTP ' + r.status)
		const buffer = await r.arrayBuffer()
		if (mine !== latest) return
		setSource(url)
		show(buffer, name)
	} catch (e) {
		if (mine === latest) $('title').textContent = 'Error: ' + e.message
	}
}

const openLibrary = mountLibrary($('library'), (url) => {
	// so that the address can be shared
	history.replaceState(null, '', '?url=' + encodeURIComponent(url))
	openUrl(url)
})
$('libraryOpen').addEventListener('click', openLibrary)
$('open').addEventListener('click', () => $('file').click())
$('file').addEventListener('change', (e) => openFiles(e.target.files))
addEventListener('dragover', (e) => {
	e.preventDefault()
	document.body.classList.add('drag')
})
addEventListener('dragleave', () => document.body.classList.remove('drag'))
addEventListener('drop', (e) => {
	e.preventDefault()
	document.body.classList.remove('drag')
	openFiles(e.dataTransfer.files)
})
$('theme').addEventListener('change', (e) => {
	document.body.classList.toggle('light', e.target.checked)
	ui.refreshTheme()
	save({ light: e.target.checked })
})

// ?url=… loads a file (same origin or a CORS-enabled server)
const url = new URLSearchParams(location.search).get('url')
if (url) openUrl(url)
