export const ACCENT_NAME = /^(.+)-accent-([0-9a-f]{6})$/

export function accentParts(name) {
  const match = ACCENT_NAME.exec(typeof name === 'string' ? name : '')
  return match ? { base: match[1], hex: `#${match[2]}` } : null
}

export function slugIn(catalog, name) {
  if (typeof name !== 'string' || !name || !catalog) return ''
  if (catalog[name]) return name
  const parts = accentParts(name)
  return parts && catalog[parts.base] ? parts.base : ''
}

export function sameTheme(name, wanted) {
  if (!name || !wanted) return false
  if (name === wanted) return true
  const parts = accentParts(name)
  return Boolean(parts) && parts.base === wanted
}
