// SPDX-License-Identifier: AGPL-3.0-or-later
import { defineConfig } from 'vite'

// Relative base: the built folder works from any URL path or static host.
export default defineConfig({ base: './', build: { target: 'es2022' } })
