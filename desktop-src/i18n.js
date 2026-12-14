import { sdk } from './sdk.js'
import { LOCALES } from './locales.js'

export const PLUGIN_ID = 'aether'

const PLACEHOLDER = /\{(\w+)\}/g

export function fill(text, vars) {
  return String(text).replace(PLACEHOLDER, (all, name) =>
    vars && vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : all
  )
}

function compile(tree) {
  const out = {}
  for (const [key, value] of Object.entries(tree || {})) {
    if (value && typeof value === 'object') out[key] = compile(value)
    else if (typeof value === 'string') out[key] = value.includes('{') ? vars => fill(value, vars) : value
  }
  return out
}

export const BUNDLES = Object.fromEntries(Object.entries(LOCALES).map(([id, tree]) => [id, compile(tree)]))

function lookup(tree, key) {
  return key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), tree)
}

export function english(key, vars) {
  const value = lookup(LOCALES.en, key)
  return typeof value === 'string' ? fill(value, vars) : key
}

let plugin = null

export function bindI18n(ctx) {
  plugin = ctx && ctx.i18n && typeof ctx.i18n.register === 'function' ? ctx.i18n : null
  if (plugin) plugin.register(BUNDLES)
}

export function t(key, vars) {
  return plugin && typeof plugin.t === 'function' ? plugin.t(key, vars) : english(key, vars)
}

export function onLocaleChange(listener) {
  return plugin && typeof plugin.onLocaleChange === 'function' ? plugin.onLocaleChange(listener) : () => {}
}

const useEnglish = () => english

export const useT = typeof sdk.usePluginI18n === 'function' ? () => sdk.usePluginI18n(PLUGIN_ID) : useEnglish

export function describe(record, tr) {
  if (!record) return ''
  if (record.source === 'preset') {
    const key = `presets.${record.slug}`
    const text = tr(key)
    if (text && text !== key) return text
  }
  return record.description || ''
}
