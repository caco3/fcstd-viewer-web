// SPDX-License-Identifier: AGPL-3.0-or-later
import { FcstdScene } from 'fcstd-js'
import wasmUrl from 'occt-import-js/dist/occt-import-js.wasm?url'

const $ = (id) => document.getElementById(id)
const canvas = $('canvas')
const scene = new FcstdScene(canvas, { wasmUrl, background: '#1b1e26' })
let rows = new Map() // object name -> { cb, row }

const status = (msg, busy) => {
	$('status').textContent = msg || ''
	$('status').classList.toggle('busy', !!busy)
}

// ---- tree ----
function refreshChecks() {
	for (const [name, { cb }] of rows) {
		const s = scene.state(name)
		cb.checked = s === true
		cb.indeterminate = s === 'mixed'
	}
}

function buildTree(nodes) {
	rows = new Map()
	const tree = $('tree')
	tree.innerHTML = ''
	tree.hidden = false
	$('hint').classList.add('hide')
	const draw = (list, parent) => {
		const ul = document.createElement('ul')
		parent.append(ul)
		for (const { obj, children } of list) {
			const li = document.createElement('li')
			const row = document.createElement('div')
			row.className = 'row'
			const cb = document.createElement('input')
			cb.type = 'checkbox'
			const sw = document.createElement('span')
			sw.className = 'sw'
			if (obj.hasShape) sw.style.background = obj.color ? `rgb(${obj.color.r},${obj.color.g},${obj.color.b})` : '#c8ccd2'
			else sw.style.visibility = 'hidden'
			const lab = document.createElement('span')
			lab.className = 'lab'
			lab.textContent = obj.label
			lab.title = `${obj.label} (${obj.name}) – ${obj.type}`
			row.append(cb, sw, lab)
			li.append(row)
			ul.append(li)
			rows.set(obj.name, { cb, row })
			cb.addEventListener('change', async () => {
				await scene.setVisible(obj.name, cb.checked)
				status('')
				refreshChecks()
			})
			lab.addEventListener('click', () => scene.select(obj.name))
			if (children.length) draw(children, li)
		}
	}
	draw(nodes, tree)
	refreshChecks()
}

scene.addEventListener('tree', (e) => buildTree(e.detail))
scene.addEventListener('progress', (e) => {
	const { done, total, label } = e.detail
	status(label ? `Tessellating ${done + 1}/${total}: ${label}` : '', !!label)
})
scene.addEventListener('visibility', refreshChecks)
scene.addEventListener('select', (e) => {
	for (const { row } of rows.values()) row.classList.remove('sel')
	const name = e.detail
	if (!name) return
	const r = rows.get(name)
	r?.row.classList.add('sel')
	r?.row.scrollIntoView({ block: 'nearest' })
	const it = scene.items.get(name)
	status(`${it.obj.label} (${it.obj.type})`)
})

// ---- toolbar ----
document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => scene.fit(b.dataset.view)))
$('fit').addEventListener('click', () => scene.fit())
$('edges').addEventListener('change', (e) => scene.setEdges(e.target.checked))
$('wire').addEventListener('change', (e) => scene.setWireframe(e.target.checked))
$('light').addEventListener('change', (e) => {
	document.body.classList.toggle('light', e.target.checked)
	scene.setBackground(e.target.checked ? '#eceff4' : '#1b1e26')
})

// ---- loading ----
async function open(buffer, name) {
	status('Reading ' + name + ' …', true)
	try {
		$('title').textContent = name
		await scene.load(buffer)
		status(`${[...scene.items.values()].filter((i) => i.group.children.length).length} shown objects`)
		refreshChecks()
	} catch (e) {
		console.error(e)
		status('Error: ' + e.message)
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

// ?url=… loads a file (same origin or CORS-enabled)
const url = new URLSearchParams(location.search).get('url')
if (url) {
	fetch(url).then((r) => {
		if (!r.ok) throw new Error('HTTP ' + r.status)
		return r.arrayBuffer()
	}).then((b) => open(b, decodeURIComponent(url.split('/').pop().split('?')[0])))
		.catch((e) => status('Error: ' + e.message))
}
