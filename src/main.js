// SPDX-License-Identifier: AGPL-3.0-or-later
import { mountViewer } from 'fcstd-js/ui'
import wasmUrl from 'fcstd-js/wasm'

const $ = (id) => document.getElementById(id)
const ui = mountViewer($('view'), { wasmUrl })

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
