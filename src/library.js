// SPDX-License-Identifier: AGPL-3.0-or-later
// Browser for the community parts of https://github.com/FreeCAD/FreeCAD-library (CC-BY 3.0). The list of files comes
// from the GitHub API, the files themselves from raw.githubusercontent.com: both only when the library is used.

const REPO = 'FreeCAD/FreeCAD-library'
const TREE_URL = `https://api.github.com/repos/${REPO}/git/trees/master?recursive=1`
const RAW = `https://raw.githubusercontent.com/${REPO}/master/`
const MAX_RESULTS = 300

const encode = (path) => path.split('/').map(encodeURIComponent).join('/')

/** The page of a library file on GitHub (authors are in its history), or null for any other URL. */
export const libraryPage = (url) => url.startsWith(RAW) ? `https://github.com/${REPO}/blob/master/${url.slice(RAW.length)}` : null

let files = null
async function loadList() {
	if (files) return files
	const r = await fetch(TREE_URL)
	if (!r.ok) {
		// without a token GitHub allows 60 requests an hour from one address
		throw new Error(r.status === 403 || r.status === 429 ? 'GitHub limits the requests from your address, try again later' : 'HTTP ' + r.status)
	}
	const { tree } = await r.json()
	files = tree.filter((e) => e.type === 'blob' && /\.fcstd$/i.test(e.path))
		.map((e) => ({ path: e.path, size: e.size }))
		.sort((a, b) => a.path.localeCompare(b.path, 'en', { numeric: true }))
	return files
}

const size = (n) => n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} kB` : `${(n / 1e6).toFixed(1)} MB`

/**
 * @param {HTMLDialogElement} dialog with an input[type=search], a nav, a ul and a p for messages
 * @param {(url: string) => void} onPick
 * @return {() => void} opens the dialog
 */
export function mountLibrary(dialog, onPick) {
	const [search, nav, list, message] = ['input', 'nav', 'ul', 'p'].map((s) => dialog.querySelector(s))
	let folder = ''

	const button = (text, onClick, className = '') => {
		const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text, className })
		b.addEventListener('click', onClick)
		return b
	}
	const item = (text, note, onClick, className) => {
		const li = document.createElement('li')
		const b = button(text, onClick, className)
		b.append(Object.assign(document.createElement('small'), { textContent: note }))
		li.append(b)
		return li
	}
	const fileItem = (f, text) => item(text, size(f.size), () => {
		dialog.close()
		onPick(RAW + encode(f.path))
	})

	function draw() {
		if (!files) return
		const words = search.value.toLowerCase().split(/\s+/).filter(Boolean)
		list.replaceChildren()
		nav.replaceChildren()
		list.scrollTop = 0
		message.textContent = ''
		if (words.length) {
			const found = files.filter((f) => words.every((w) => f.path.toLowerCase().includes(w)))
			list.append(...found.slice(0, MAX_RESULTS).map((f) => fileItem(f, f.path)))
			message.textContent = found.length > MAX_RESULTS ? `${found.length} parts, the first ${MAX_RESULTS} are shown` : `${found.length} ${found.length === 1 ? 'part' : 'parts'}`
			return
		}
		const go = (to) => () => {
			folder = to
			draw()
		}
		nav.append(button('Library', go('')))
		const parts = folder.split('/').filter(Boolean)
		parts.forEach((p, i) => nav.append(' / ', button(p, go(parts.slice(0, i + 1).join('/') + '/'))))
		const folders = new Map()
		const here = []
		for (const f of files) {
			if (!f.path.startsWith(folder)) continue
			const [name, ...rest] = f.path.slice(folder.length).split('/')
			if (rest.length) folders.set(name, (folders.get(name) || 0) + 1)
			else here.push([f, name])
		}
		list.append(...[...folders].map(([name, n]) => item(name, `${n} ${n === 1 ? 'part' : 'parts'}`, go(`${folder}${name}/`), 'folder')),
			...here.map(([f, name]) => fileItem(f, name)))
	}

	search.addEventListener('input', draw)
	dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close())

	return async () => {
		dialog.showModal()
		if (files) return
		message.textContent = 'Loading the list of parts…'
		try {
			await loadList()
			draw()
		} catch (e) {
			message.textContent = 'Error: ' + e.message
		}
	}
}
