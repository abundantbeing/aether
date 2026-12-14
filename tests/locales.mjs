import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PRESETS } from '../desktop-src/presets.generated.js'

const dir = new URL('../locales/', import.meta.url)
const files = readdirSync(dir).filter(name => name.endsWith('.json')).sort()
const load = name => JSON.parse(readFileSync(new URL(name, dir), 'utf8'))
const en = load('en.json')

function leaves(tree, prefix = '', out = new Map()) {
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object') leaves(value, path, out)
    else out.set(path, value)
  }
  return out
}

const holes = text => [...String(text).matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',')
const english = leaves(en)

for (const [slug, text] of Object.entries(en.presets)) {
  const record = PRESETS.find(r => r.slug === slug)
  assert.ok(record, `en.json describes an unknown preset ${slug}`)
  assert.equal(text, record.description, `en.json presets.${slug} differs from the preset`)
}
for (const record of PRESETS) assert.ok(en.presets[record.slug], `en.json has no description for ${record.slug}`)

const listed = readFileSync(new URL('../desktop-src/locales.js', import.meta.url), 'utf8')
for (const name of files) {
  assert.ok(listed.includes(`'../locales/${name}'`), `desktop-src/locales.js does not import locales/${name}`)
  if (name === 'en.json') continue
  const other = leaves(load(name))
  for (const [key, text] of english) {
    assert.ok(other.has(key), `${name} is missing ${key}`)
    assert.equal(typeof other.get(key), 'string', `${name} ${key} is not text`)
    assert.ok(other.get(key).trim(), `${name} ${key} is empty`)
    assert.equal(holes(other.get(key)), holes(text), `${name} ${key} has different placeholders`)
  }
  for (const key of other.keys()) assert.ok(english.has(key), `${name} has ${key}, which English does not`)
}

console.log(`locales: ok (${files.length} languages, ${english.size} strings each)`)
