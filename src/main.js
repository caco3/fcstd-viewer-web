// SPDX-License-Identifier: AGPL-3.0-or-later
import { mountViewer } from 'fcstd-js/ui'
import wasmUrl from 'fcstd-js/wasm'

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

const ui = mountViewer($('view'), { wasmUrl, persistentCache: true, edges: saved.edges, wireframe: saved.wireframe })
// The widget has no event for its checkboxes: read the scene's settings after any change inside it
$('view').addEventListener('change', () => ui.scene && save(ui.scene.settings))

async function open(buffer, name) {
	$('title').textContent = name
	$('hint').hidden = true
	try {
		await ui.load(buffer)
	} catch {
		// the widget shows the message
	}
}
const openFile = async (f) => open(await f.arrayBuffer(), f.name)

$('open').addEventListener('click', () => $('file').click())
$('file').addEventListener('change', (e) => e.target.files[0] && openFile(e.target.files[0]))
addEventListener('dragover', (e) => {
	e.preventDefault()
	document.body.classList.add('drag')
})
addEventListener('dragleave', () => document.body.classList.remove('drag'))
addEventListener('drop', (e) => {
	e.preventDefault()
	document.body.classList.remove('drag')
	if (e.dataTransfer.files[0]) openFile(e.dataTransfer.files[0])
})
$('theme').addEventListener('change', (e) => {
	document.body.classList.toggle('light', e.target.checked)
	ui.refreshTheme()
	save({ light: e.target.checked })
})

// ?url=… loads a file (same origin or a CORS-enabled server)
const url = new URLSearchParams(location.search).get('url')
if (url) {
	fetch(url).then((r) => {
		if (!r.ok) throw new Error('HTTP ' + r.status)
		return r.arrayBuffer()
	}).then((b) => open(b, decodeURIComponent(url.split('/').pop().split('?')[0])))
		.catch((e) => {
			$('title').textContent = 'Error: ' + e.message
		})
}
