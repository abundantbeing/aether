import assert from 'node:assert/strict'
import { accentParts, sameTheme, slugIn } from '../desktop-src/names.js'

const catalog = { 'aether-aether': { slug: 'aether-aether' }, olympus: { slug: 'olympus' } }

assert.deepEqual(accentParts('aether-aether-accent-8e5ded'), { base: 'aether-aether', hex: '#8e5ded' })
assert.equal(accentParts('aether-aether'), null)
assert.equal(accentParts('x-accent-XYZ123'), null)

assert.equal(slugIn(catalog, 'aether-aether'), 'aether-aether')
assert.equal(slugIn(catalog, 'aether-aether-accent-8e5ded'), 'aether-aether')
assert.equal(slugIn(catalog, 'nous-accent-8e5ded'), '')
assert.equal(slugIn(catalog, 'nous'), '')
assert.equal(slugIn(catalog, ''), '')
assert.equal(slugIn(null, 'olympus'), '')

assert.equal(sameTheme('olympus', 'olympus'), true)
assert.equal(sameTheme('olympus-accent-112233', 'olympus'), true)
assert.equal(sameTheme('selene-accent-112233', 'olympus'), false)
assert.equal(sameTheme('', 'olympus'), false)
assert.equal(sameTheme('olympus', ''), false)

console.log('names: ok (accented themes resolve to their base)')
