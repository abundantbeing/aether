export const WEATHER_KINDS = ['clear', 'snow', 'rain', 'storm']

const SUITS = {
  planet: ['clear', 'snow', 'rain', 'storm'],
  skyline: ['clear', 'rain', 'snow', 'storm'],
  aurora: ['clear', 'snow'],
  summit: ['clear', 'snow'],
  temple: ['clear', 'snow'],
  moonsea: ['clear', 'rain', 'snow'],
  clouds: ['clear', 'rain', 'storm', 'snow'],
  sakura: ['clear', 'rain'],
  horizon: ['clear', 'rain'],
  wings: ['clear', 'snow'],
  tides: ['clear', 'rain', 'storm'],
  dunes: ['clear'],
  blackhole: ['clear'],
  rain: ['clear'],
  embers: ['clear'],
  nebula: ['clear'],
  gradient: ['clear'],
  starfield: ['clear'],
  streaks: ['clear'],
  constellation: ['clear'],
  marble: ['clear'],
  plasma: ['clear'],
  radiance: ['clear'],
  svg: ['clear'],
  hearth: ['clear'],
  drift: ['snow'],
  pines: ['clear', 'snow'],
  lanterns: ['clear', 'snow'],
  fireworks: ['clear', 'snow'],
  cabin: ['clear', 'snow'],
  yule: ['clear', 'snow']
}

function hashString(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

export function allowedWeather(scene) {
  const own = scene && scene.weather && Array.isArray(scene.weather.allow) ? scene.weather.allow.filter(k => WEATHER_KINDS.includes(k)) : null
  if (own && own.length) return own
  return SUITS[scene && scene.engine] || ['clear']
}

export function pickWeather(scene, slug, clock, seasonal = true) {
  const allow = allowedWeather(scene)
  const own = scene && scene.weather && scene.weather.default
  if (own && own !== 'auto' && allow.includes(own)) return own
  const roll = hashString(`${slug}:${clock.year}:${clock.doy}`)
  const winter = clock.month === 12 || clock.month <= 2
  if (seasonal && winter && allow.includes('snow') && roll < 0.6) return 'snow'
  const wet = allow.filter(k => k !== 'clear' && k !== 'snow')
  if (!wet.length || roll < 0.7) return 'clear'
  return wet[Math.floor(((roll - 0.7) / 0.3) * wet.length) % wet.length]
}

export const REACTIONS = ['auto', 'gust', 'surge', 'ripple', 'flare', 'glint', 'spark', 'bloom', 'breathe', 'flicker', 'wave']

export function reactionIds(scene) {
  const own = (scene && scene.living) || {}
  return ['send', 'thinking', 'tool', 'done'].map(event => Math.max(0, REACTIONS.indexOf(own[event] || 'auto')))
}
