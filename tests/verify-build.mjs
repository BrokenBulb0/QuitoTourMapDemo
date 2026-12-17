import assert from 'node:assert/strict'
import { readFileSync, statSync, readdirSync } from 'node:fs'
const html = readFileSync('dist/index.html', 'utf8')
const base = '/QuitoTourMapDemo/'
for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
  const url = match[1]
  assert(url.startsWith(base), url)
  assert(statSync('dist/' + url.slice(base.length)).size > 0)
}
const files = readdirSync('dist/assets')
const styles = files
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync('dist/assets/' + f, 'utf8'))
  .join('')
assert(styles.includes('@font-face') && styles.includes('.marker') && styles.includes('--ink:'))
assert(files.some((f) => /^Scene-.*\.js$/.test(f)))
assert(files.some((f) => /^index-.*\.js$/.test(f)))
for (const path of readdirSync('dist', { recursive: true })) {
  assert(!/(^|\/)\.|node_modules|\.map$/.test(path), path)
}
console.log('Fonts, style rules, scene chunk and GitHub Pages paths verified.')
