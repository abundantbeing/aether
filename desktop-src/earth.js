import { EARTH_CITIES, EARTH_LAND, EARTH_SIZE } from './earth.generated.js'

let cached = null

function decode(text) {
  const raw = atob(text)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

function unpackLand(w, h) {
  const runs = decode(EARTH_LAND)
  const land = new Uint8Array(w * h)
  let at = 0
  for (let row = 0; row < h; row++) {
    let col = 0
    let cur = 0
    for (;;) {
      const n = runs[at++]
      if (n === 0 && col >= w) break
      if (n === undefined) break
      for (let k = 0; k < n && col < w; k++) land[row * w + col++] = cur
      cur ^= 1
    }
  }
  return land
}

function seeded(i, k) {
  let h = Math.imul(i * 374761393 + k * 668265263, 1274126177)
  h ^= h >>> 13
  h = Math.imul(h, 1103515245)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function spreadCities(w, h, land) {
  const glow = new Float32Array(w * h)
  const add = (x, y, a) => {
    const ix = ((Math.round(x) % w) + w) % w
    const iy = Math.round(y)
    if (iy < 0 || iy >= h) return
    glow[iy * w + ix] = Math.min(1, glow[iy * w + ix] + a)
  }
  const bytes = decode(EARTH_CITIES)
  const sx = w / 256
  const sy = h / 256
  for (let i = 0; i + 2 < bytes.length; i += 3) {
    const cx = bytes[i] * sx
    const cy = bytes[i + 1] * sy
    const m = bytes[i + 2]
    const r = m + 1
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const d = dx * dx + dy * dy
        if (d <= r * r) add(cx + dx, cy + dy, (0.2 + 0.15 * m) * Math.exp(-d / (m + 0.6)))
      }
    }
    for (let k = 0; k < m * 9; k++) {
      const tx = cx + (seeded(i, k) - 0.5) * 9 * m
      const ty = cy + (seeded(k, i) - 0.5) * 5 * m
      const ix = ((Math.round(tx) % w) + w) % w
      const iy = Math.round(ty)
      if (iy >= 0 && iy < h && land[iy * w + ix]) add(tx, ty, 0.22)
    }
  }
  return glow
}

export function earthPixels() {
  if (cached) return cached
  const [w, h] = EARTH_SIZE
  const land = unpackLand(w, h)
  const glow = spreadCities(w, h, land)
  const data = new Uint8Array(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = land[i] * 255
    data[i * 4 + 1] = Math.round(glow[i] * 255)
    data[i * 4 + 3] = 255
  }
  cached = { width: w, height: h, data }
  return cached
}
