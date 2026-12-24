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
async function show(buffer, name, path = name, linked = () => null) {
	$('title').textContent = name
	$('hint').hidden = true
	readLinked = linked
	try {
		// linked documents are named relative to the path of the document that links them
		await ui.load(buffer, { path })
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
const baseName = (path) => path.split('/').pop()

// Of several files chosen together, the one to show: the first that none of the others links to.
// A browser gives no folders for chosen files, so they are matched by name.
async function mainFile(files) {
	const linked = new Set()
	for (const file of files) {
		const note = (path) => {
			linked.add(baseName(path))
			return null
		}
		// a file that cannot be read is reported when it is shown
		await parseFcstd(await file.arrayBuffer(), { resolve: note }).catch(() => {})
	}
	return files.find((f) => !linked.has(f.name)) || files[0]
}

async function openFiles(list) {
	const files = [...list]
	if (!files.length) return
	const mine = ++latest
	const byName = new Map(files.map((f) => [f.name, f]))
	const main = files.length > 1 ? await mainFile(files) : files[0]
	const buffer = await main.arrayBuffer()
	if (mine !== latest) return
	setSource(null)
	history.replaceState(null, '', location.pathname)
	show(buffer, main.name, main.name, (path) => byName.get(baseName(path))?.arrayBuffer())
}

// The path of a link comes from the file and is not to be trusted: only .FCStd files on the server of the opened file
const fromServer = (address) => async (path) => {
	const parts = path.split('/')
	// ".." is left over when a link goes above the root of the server
	if (parts.some((p) => p === '' || p === '.' || p === '..') || !/\.fcstd$/i.test(path)) return null
	const response = await fetch(new URL(parts.map(encodeURIComponent).join('/'), new URL('/', address)))
	return response.ok ? response.arrayBuffer() : null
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
		// r.url is the full address, after redirects
		const path = new URL(r.url).pathname.split('/').filter(Boolean).map(decodeURIComponent).join('/')
		show(buffer, name, path, fromServer(r.url))
	} catch (e) {
		if (mine === latest) $('title').textContent = 'Error: ' + (e instanceof TypeError ? 'not reachable, or the server does not allow loading it (CORS)' : e.message)
	}
}

// opens an address chosen in the page
function pickUrl(url) {
	// so that the address can be shared
	history.replaceState(null, '', '?url=' + encodeURIComponent(url))
	openUrl(url)
}

const urlInput = $('urlDialog').querySelector('input')
$('urlOpen').addEventListener('click', () => {
	$('urlDialog').showModal()
	urlInput.select()
})
$('urlDialog').querySelector('[data-close]').addEventListener('click', () => $('urlDialog').close())
$('urlDialog').querySelector('form').addEventListener('submit', () => {
	// the page of a file on GitHub cannot be loaded from here, the file behind it can
	pickUrl(urlInput.value.trim().replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//, 'https://raw.githubusercontent.com/$1/'))
})

const openLibrary = mountLibrary($('library'), pickUrl)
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
	// a file opened behind a dialog would not be seen
	$('library').close()
	$('urlDialog').close()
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
