import { life } from './life.js'

const COL = 3
const FILL_SECONDS = 150
const BLOW_SECONDS = 0.55
const WIPE = 34
const GRAVITY = 420
const FLAKES = { battery: 0, balanced: 10, high: 18 }
const CALM = { send: 0, think: 0, gust: 0, done: 0 }

function hash(a, b) {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function smooth(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function valueNoise(x, y) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi)
  const b = hash(xi + 1, yi)
  const c = hash(xi, yi + 1)
  const d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x, y) {
  let s = 0
  let a = 0.5
  for (let i = 0; i < 3; i++) {
    s += a * valueNoise(x, y)
    x = x * 2.03 + 1.7
    y = y * 2.03 + 9.2
    a *= 0.5
  }
  return s
}

function hexToRgb(hex) {
  const h = String(hex || '#ffffff').replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h.padEnd(6, '0').slice(0, 6)
  return [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16))
}

function mixHex(a, b, t) {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')
}

function rgba(hex, alpha) {
  return `rgba(${hexToRgb(hex).join(', ')}, ${alpha})`
}

export function touchesFor(record, weather) {
  const own = (record && record.scene && record.scene.touches) || null
  if (own) return { chatbox: own.chatbox_snow !== false, frost: Boolean(own.frost), icicles: Boolean(own.icicles), garland: Boolean(own.garland), color: own.snow_color || '', full: true }
  if (weather === 'snow') return { chatbox: true, frost: false, icicles: false, garland: false, color: '', full: false }
  return null
}

function snowColours(record, touches) {
  const light = record && record.appearance === 'light'
  const colors = (record && record.scene && record.scene.colors) || []
  const brightest = light ? '#ffffff' : colors[colors.length - 1] || '#ffffff'
  const snow = touches.color || (light ? '#ffffff' : mixHex(brightest, '#ffffff', 0.55))
  const deep = light ? colors[Math.min(2, colors.length - 1)] || '#8a94a8' : colors[Math.min(2, colors.length - 1)] || '#6070a0'
  return {
    snow,
    shade: light ? mixHex(mixHex(snow, '#9fb0c8', 0.45), deep, 0.18) : mixHex(touches.color || brightest, deep, 0.55),
    shadow: light ? rgba(mixHex(deep, '#1a2233', 0.5), 0.28) : '',
    rim: '#ffffff',
    light
  }
}

class Ledge {
  constructor(el, session) {
    this.el = el
    this.session = session
    this.n = 0
    this.h = new Float32Array(0)
    this.pend = new Float32Array(0)
    this.cap = new Float32Array(0)
    this.left = 0
    this.top = 0
    this.width = 0
    this.radius = 0
    this.radiusAt = 0
    this.visible = false
    this.flakes = []
  }

  findFrame() {
    const own = this.el.getBoundingClientRect()
    let best = this.el
    let at = own
    let node = this.el.parentElement
    for (let k = 0; node && k < 7; k++, node = node.parentElement) {
      const b = node.getBoundingClientRect()
      if (b.width < own.width - 0.5 || b.width > own.width + 48 || b.top > own.top + 0.5 || own.top - b.top > 160) break
      if (b.width > at.width + 0.5 && b.top > at.top - 0.5 && best !== this.el) break
      best = node
      at = b
    }
    return best
  }

  measure(now) {
    if (!this.radiusAt || now - this.radiusAt > 1000) {
      this.frame = this.findFrame()
      const style = getComputedStyle(this.frame)
      this.radius = parseFloat(style.borderTopLeftRadius) || parseFloat(getComputedStyle(this.el).borderTopLeftRadius) || 0
      this.radiusAt = now
    }
    const r = (this.frame || this.el).getBoundingClientRect()
    this.visible = r.width > 40 && r.bottom > 0 && r.top < window.innerHeight
    if (!this.visible) return
    const box = this.stacked(r)
    this.radius = Math.min(box.width / 4, this.radius)
    this.left = box.left
    this.top = box.top
    if (Math.abs(box.width - this.width) > 0.5) this.resize(box.width)
  }

  stacked(r) {
    const box = { left: r.left, top: r.top, width: r.width }
    let node = this.frame || this.el
    for (let depth = 0; depth < 6 && node.parentElement; depth++) {
      for (let sib = node.previousElementSibling; sib; sib = sib.previousElementSibling) {
        const b = sib.getBoundingClientRect()
        if (b.height < 3 || b.width < r.width * 0.5 || b.right < r.left || b.left > r.right) continue
        if (sib.querySelector('h1, h2, h3')) break
        if (b.bottom > box.top + 6 || b.bottom < box.top - 16 || b.height > window.innerHeight * 0.45) break
        box.left = b.left
        box.top = b.top
        box.width = b.width
      }
      node = node.parentElement
      if (node.getBoundingClientRect().width > r.width + 24) break
    }
    return box
  }

  resize(width) {
    const n = Math.max(4, Math.round(width / COL) + 1)
    const old = this.h
    const h = new Float32Array(n)
    for (let i = 0; i < n && old.length; i++) h[i] = old[Math.min(old.length - 1, Math.round((i / (n - 1)) * (old.length - 1)))]
    this.n = n
    this.h = h
    this.pend = new Float32Array(n)
    this.width = width
    const top = width < 260 ? 5.5 : width < 420 ? 7.5 : 9.5
    this.cap = new Float32Array(n)
    const r = Math.max(this.radius, 6)
    for (let i = 0; i < n; i++) {
      const dx = Math.min(i * COL, width - i * COL)
      this.cap[i] = top * smooth(r * 0.15, r * 0.95 + 3, dx) * (0.8 + 0.2 * valueNoise(i * 0.09, 3.7))
    }
    for (let i = 0; i < n; i++) this.h[i] = Math.min(this.h[i], this.cap[i])
  }

  base(i) {
    const dx = Math.min(i * COL, this.width - i * COL)
    const r = this.radius
    if (dx >= r) return this.top
    const k = r - dx
    return this.top + r - Math.sqrt(Math.max(0, r * r - k * k))
  }

  fill(share, seed) {
    for (let i = 0; i < this.n; i++) this.h[i] = this.cap[i] * share * (0.86 + 0.14 * valueNoise(i * 0.21, seed))
  }

  colAt(x) {
    return Math.round((x - this.left) / COL)
  }
}

class Surface {
  constructor() {
    this.ctx = null
    this.canvas = null
    this.g = null
    this.frostEl = null
    this.ledges = new Map()
    this.particles = []
    this.frost = null
    this.icicles = []
    this.touches = null
    this.colours = null
    this.record = null
    this.quality = 'balanced'
    this.moving = true
    this.reactive = false
    this.w = 0
    this.h = 0
    this.dpr = 1
    this.bandTop = 0
    this.paneLeft = 0
    this.paneRight = 0
    this.typedAt = 0
    this.lastPointer = { x: -1, y: -1, at: 0 }
    this.sends = life.sends
    this.gone = null
    this.wipeFrame = 0
    this.dirty = true
  }

  attach(ctx) {
    this.ctx = ctx
  }

  mount(layer, before, frostEl) {
    this.frostEl = frostEl
    this.layer = layer
    if (this.canvas && this.canvas.isConnected) return
    this.canvas = document.createElement('canvas')
    this.canvas.className = 'aether-surface'
    layer.insertBefore(this.canvas, before)
    this.g = this.canvas.getContext('2d')
    this.resize()
  }

  addLedge(key, el, session) {
    const ledge = new Ledge(el, session)
    const gone = this.gone
    const now = performance.now()
    if (gone && session && now - gone.at < 4000 && (!gone.session || now - (this.sentAt || -1e9) < 6000)) ledge.carry = gone.h
    this.gone = null
    this.ledges.set(key, ledge)
    this.dirty = true
    this.settle()
  }

  settle() {
    if (this.moving || !this.ctx) return
    this.ctx.setTimeout(() => {
      this.step(0)
      if (this.frost) {
        this.frost.v.set(this.frost.target)
        this.frost.dirty = true
      }
      this.draw()
    }, 60)
  }

  removeLedge(key) {
    const ledge = this.ledges.get(key)
    if (ledge && ledge.blow >= 0) this.stepBlow(ledge, BLOW_SECONDS)
    if (ledge && ledge.n && ledge.started) this.gone = { h: ledge.h, session: ledge.session, at: performance.now() }
    this.ledges.delete(key)
    this.dirty = true
  }

  configure(record, settings, weather) {
    let touches = settings.touches !== false ? touchesFor(record, weather) : null
    const bare = { chatbox: false, frost: false, icicles: false, garland: false, color: '', full: false }
    if (settings.chatSnow === true) touches = { ...bare, ...touches, chatbox: true }
    else if (settings.chatSnow === false && touches) touches = { ...touches, chatbox: false }
    if (settings.frost === true) touches = { ...bare, ...touches, frost: true }
    else if (settings.frost === false && touches) touches = { ...touches, frost: false }
    const changed = !this.record || !record || this.record.slug !== record.slug || Boolean(this.touches) !== Boolean(touches)
    this.record = record
    this.touches = touches
    this.colours = touches ? snowColours(record, touches) : null
    this.quality = settings.quality || 'balanced'
    this.reactive = settings.living === 'reactive'
    if (this.canvas) this.canvas.style.display = touches ? '' : 'none'
    if (this.layer) this.layer.toggleAttribute('data-frost', Boolean(touches && touches.frost))
    document.documentElement.toggleAttribute('data-aether-frost', Boolean(this.layer && touches && touches.frost))
    if (changed) {
      this.particles = []
      this.frost = null
      this.icicles = []
      for (const ledge of this.ledges.values()) {
        ledge.width = 0
        ledge.h = new Float32Array(0)
        ledge.started = false
      }
    }
    this.dirty = true
  }

  resize() {
    if (!this.canvas) return
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    this.w = window.innerWidth
    this.h = window.innerHeight
    this.canvas.width = Math.round(this.w * this.dpr)
    this.canvas.height = Math.round(this.h * this.dpr)
    this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.measure()
    this.frost = null
    this.icicles = []
    this.dirty = true
    this.settle()
  }

  measure() {
    const style = getComputedStyle(this.canvas)
    const px = name => parseFloat(style.getPropertyValue(name)) || 0
    const side = this.frostRect()
    const left = Math.max(side ? side.right : 0, px('--global-nav-width'), side ? 0 : px('--workspace-left'))
    const right = this.w
    this.measuredAt = performance.now()
    this.bandTop = px('--titlebar-band-height')
    if (Math.abs(left - this.paneLeft) < 2 && Math.abs(right - this.paneRight) < 2) return
    this.paneLeft = left
    this.paneRight = right
    this.icicles = []
  }

  cue() {
    return this.reactive ? life.value : CALM
  }

  active() {
    return Boolean(this.touches && this.canvas)
  }

  typed(target) {
    this.typedAt = performance.now()
    this.touch(target)
  }

  touch(target) {
    if (!target || target.nodeType !== 1) return
    for (const ledge of this.ledges.values()) {
      if (!(ledge.frame || ledge.el).contains(target)) continue
      this.lastInput = { ledge, at: performance.now() }
      return
    }
  }

  react(name, session) {
    if (!this.active() || name !== 'send' || !this.touches.chatbox) return
    const now = performance.now()
    const input = this.lastInput
    this.blowAt = now
    this.blowSession = session
    this.blowLedge = input && now - input.at < 6000 ? input.ledge : null
  }

  blowsOn(ledge, now) {
    if (!this.blowAt || now - this.blowAt > 1600 || ledge.blowAt === this.blowAt) return false
    const all = [...this.ledges.values()]
    const session = this.blowSession
    if (session && all.some(other => other.session === session)) return ledge.session === session
    if (all.includes(this.blowLedge)) return ledge === this.blowLedge
    return all.length === 1
  }

  stepBlow(ledge, dt) {
    if (!(ledge.blow >= 0)) return
    ledge.blow += dt
    const reach = Math.floor(ledge.n * (1 - Math.min(1, ledge.blow / BLOW_SECONDS)))
    for (let i = ledge.blown - 1; i >= reach; i--) this.gust(ledge, i, 1 - i / ledge.n)
    ledge.blown = Math.min(ledge.blown, reach)
    if (ledge.blow >= BLOW_SECONDS) ledge.blow = -1
  }

  gust(ledge, i, late) {
    const take = ledge.h[i] * 0.95
    ledge.h[i] -= take
    ledge.pend[i] = 0
    if (take < 0.2) return
    const x = ledge.left + i * COL
    const y = ledge.base(i) - ledge.h[i]
    const lift = 0.55 + 0.45 * Math.min(1, take / 6)
    const count = Math.min(6, Math.ceil(take / 1.1))
    for (let k = 0; k < count && this.particles.length < 1400; k++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 3,
        y: y - Math.random() * take,
        vx: -(120 + Math.random() * 240) * (1 - 0.35 * late),
        vy: -(60 + Math.random() * 190) * lift,
        life: 0.9 + Math.random() * 1,
        r: 0.6 + Math.random() * 1.5,
        blow: true
      })
    }
  }

  throwSnow(x, y, vx, vy, count) {
    for (let k = 0; k < count && this.particles.length < 1400; k++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 3,
        y: y + Math.random() * 2,
        vx: vx + (Math.random() - 0.5) * 60,
        vy: vy - Math.random() * 50,
        life: 1 + Math.random() * 0.6,
        r: 0.7 + Math.random() * 1.2
      })
    }
  }

  ledgeAt(x, y, above) {
    for (const ledge of this.ledges.values()) {
      if (!ledge.visible || x < ledge.left || x > ledge.left + ledge.width) continue
      if (y > ledge.top - above && y < ledge.top + 6) return ledge
    }
    return null
  }

  burst(ledge, x, radius, push) {
    let moved = 0
    for (let i = 0; i < ledge.n; i++) {
      const cx = ledge.left + i * COL
      const d = Math.abs(cx - x)
      if (d > radius || ledge.h[i] < 0.3) continue
      const share = smooth(radius, radius * 0.3, d)
      const take = ledge.h[i] * share
      ledge.h[i] -= take
      ledge.pend[i] = 0
      moved += take
      const up = -70 - Math.random() * 110
      this.throwSnow(cx, ledge.base(i) - ledge.h[i], push + (cx - x) * 2.2, up, Math.min(4, Math.ceil(take / 1.6)))
    }
    return moved
  }

  click(x, y) {
    if (!this.active()) return false
    const ledge = this.ledgeAt(x, y, 30)
    if (!ledge) return false
    return this.burst(ledge, x, 38, 0) > 0
  }

  pointer(x, y) {
    const now = performance.now()
    const last = this.lastPointer
    this.lastPointer = { x, y, at: now }
    if (!this.active() || last.x < 0) return
    const dt = Math.max(1, now - last.at)
    const vx = (x - last.x) / dt
    if (Math.abs(vx) > 0.6) {
      const ledge = this.ledgeAt(x, y, 20)
      if (ledge) {
        const from = Math.min(last.x, x)
        const to = Math.max(last.x, x)
        for (let px = from; px <= to; px += 10) this.burst(ledge, px, 12, vx * 260)
      }
    }
    if (this.frost) this.wipeFrost(last.x < 0 || now - last.at > 120 ? null : last, x, y)
  }

  step(dt) {
    if (!this.active()) return
    const now = performance.now()
    const away = this.moving && this.steppedAt ? Math.min(3600, Math.max(0, (now - this.steppedAt) / 1000 - dt)) : 0
    this.steppedAt = this.moving ? now : 0
    if (now - (this.measuredAt || 0) > 1000) this.measure()
    if (life.sends !== this.sends) {
      this.sends = life.sends
      this.sentAt = now
      if (this.reactive && this.moving) this.react('send', life.origin)
    }
    for (const ledge of this.ledges.values()) {
      ledge.measure(now)
      if (!ledge.visible || !ledge.n) continue
      if (!ledge.started) {
        ledge.started = true
        const carry = ledge.carry
        ledge.carry = null
        if (carry && carry.length) {
          for (let i = 0; i < ledge.n; i++) ledge.h[i] = Math.min(ledge.cap[i], carry[Math.min(carry.length - 1, Math.round((i / Math.max(1, ledge.n - 1)) * (carry.length - 1)))])
        } else ledge.fill(0.95, hash(ledge.n, 7) * 40)
      }
      if (this.blowsOn(ledge, now)) {
        ledge.blowAt = this.blowAt
        ledge.blow = 0
        ledge.blown = ledge.n
      }
      this.stepLedge(ledge, dt, away > 1 ? away : 0)
    }
    this.stepParticles(dt)
    this.stepFrost(away > 1 ? dt + away : dt)
    this.stepIcicles(away > 1 ? dt + away : dt, now)
  }

  stepLedge(ledge, dt, away = 0) {
    if (!this.touches.chatbox) return
    this.stepBlow(ledge, dt)
    const grow = this.moving ? (dt + away) / FILL_SECONDS : 0
    const h = ledge.h
    const pend = ledge.pend
    const cap = ledge.cap
    for (let i = 0; i < ledge.n; i++) {
      const settle = Math.min(pend[i], dt * 5)
      pend[i] -= settle
      h[i] = Math.min(cap[i], h[i] + settle + cap[i] * grow * (0.4 + 1.2 * valueNoise(i * 0.27, 1.3)))
    }
    for (let i = 0; i < ledge.n - 1; i++) {
      const d = h[i] - h[i + 1]
      if (d > 1.1) {
        const m = (d - 1.1) * 0.5
        h[i] -= m
        h[i + 1] += m
      } else if (d < -1.1) {
        const m = (-d - 1.1) * 0.5
        h[i + 1] -= m
        h[i] += m
      }
    }
    for (let i = 0; i < ledge.n; i++) h[i] = Math.min(h[i], cap[i])
    this.stepFlakes(ledge, dt)
  }

  stepFlakes(ledge, dt) {
    const want = this.moving ? Math.round((FLAKES[this.quality] ?? 10) * Math.min(1.6, ledge.width / 520)) : 0
    const flakes = ledge.flakes
    while (flakes.length < want) flakes.push(this.newFlake(ledge, true))
    if (flakes.length > want) flakes.length = want
    const wind = 10 + 26 * this.cue().gust
    for (const f of flakes) {
      f.ph += dt
      f.x += (Math.sin(f.ph * 1.4 + f.seed) * 9 + wind * 0.4) * dt
      f.y += f.vy * dt
      const i = ledge.colAt(f.x)
      if (i < 0 || i >= ledge.n) {
        Object.assign(f, this.newFlake(ledge, false))
        continue
      }
      if (f.y >= ledge.base(i) - ledge.h[i] - 0.5) {
        for (let k = -1; k <= 1; k++) if (i + k >= 0 && i + k < ledge.n) ledge.pend[i + k] += k ? 0.06 : 0.16
        Object.assign(f, this.newFlake(ledge, false))
      }
    }
  }

  newFlake(ledge, anywhere) {
    return {
      x: ledge.left + Math.random() * ledge.width,
      y: ledge.top - (anywhere ? 10 + Math.random() * 150 : 110 + Math.random() * 60),
      vy: 16 + Math.random() * 16,
      ph: Math.random() * 6,
      seed: Math.random() * 6,
      r: 0.7 + Math.random() * 0.9
    }
  }

  stepParticles(dt) {
    const keep = []
    for (const p of this.particles) {
      p.vy += (p.blow ? GRAVITY * 0.45 : GRAVITY) * dt
      p.vx *= Math.pow(p.blow ? 0.35 : 0.5, dt)
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
      if (p.life <= 0 || p.y > this.h) continue
      if (p.vy > 0 && p.life < 1.1 && !p.blow) {
        const ledge = this.ledgeAt(p.x, p.y, 2)
        if (ledge) {
          const i = ledge.colAt(p.x)
          if (i >= 0 && i < ledge.n && p.y >= ledge.base(i) - ledge.h[i]) {
            ledge.pend[i] += 0.3
            continue
          }
        }
      }
      keep.push(p)
    }
    this.particles = keep
  }

  frostRect() {
    if (!this.frostEl || !this.frostEl.isConnected) return null
    const r = this.frostEl.getBoundingClientRect()
    return r.width > 20 && r.height > 20 ? r : null
  }

  buildFrost(rect) {
    const cs = 4
    const cols = Math.ceil(rect.width / cs)
    const rows = Math.ceil(rect.height / cs)
    const f = { cs, cols, rows, rect, v: new Float32Array(cols * rows), target: new Float32Array(cols * rows), deep: new Float32Array(cols * rows), hold: new Float32Array(cols * rows) }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i / cols
        const y = j / rows
        const edge = Math.min(Math.min(x, 1 - x) * 1.6, Math.min(y, 1 - y) * 1.1)
        const grain = fbm(i * 0.23, j * 0.23) * 0.9 + 0.35
        f.target[j * cols + i] = Math.min(1, Math.max(0, grain - edge * 2.6))
        f.deep[j * cols + i] = Math.min(0.92, Math.max(0, grain - edge * 1.05))
      }
    }
    f.age = 0
    f.dirty = true
    f.drift = 0
    f.tint = this.colours && this.colours.light ? [196, 212, 236] : [255, 255, 255]
    if (this.touches.full) f.v.set(f.target.map(t => t * 0.85))
    f.mask = document.createElement('canvas')
    f.mask.width = cols
    f.mask.height = rows
    f.mctx = f.mask.getContext('2d')
    f.image = f.mctx.createImageData(cols, rows)
    f.tex = document.createElement('canvas')
    f.tmp = document.createElement('canvas')
    f.tex.width = f.tmp.width = Math.ceil(rect.width)
    f.tex.height = f.tmp.height = Math.ceil(rect.height)
    const tc = f.tex.getContext('2d')
    tc.strokeStyle = this.colours && this.colours.light ? 'rgba(92,116,156,0.9)' : 'rgba(255,255,255,0.9)'
    tc.lineWidth = 1
    const fern = (x, y, a, len, depth) => {
      if (depth > 5 || len < 3) return
      const x2 = x + Math.cos(a) * len
      const y2 = y + Math.sin(a) * len
      tc.globalAlpha = 0.14 + 0.07 * (5 - depth)
      tc.beginPath()
      tc.moveTo(x, y)
      tc.lineTo(x2, y2)
      tc.stroke()
      const forks = 2 + Math.floor(Math.random() * 2)
      for (let q = 0; q < forks; q++) {
        const at = 0.3 + Math.random() * 0.6
        fern(x + (x2 - x) * at, y + (y2 - y) * at, a + (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5), len * 0.55, depth + 1)
      }
    }
    for (let q = 0; q < 70; q++) {
      const side = Math.random()
      const w = rect.width
      const h = rect.height
      if (side < 0.3) fern(0, Math.random() * h, (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0)
      else if (side < 0.6) fern(w, Math.random() * h, Math.PI + (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0)
      else if (side < 0.85) fern(Math.random() * w, h, -Math.PI / 2 + (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0)
      else fern(Math.random() * w, 0, Math.PI / 2 + (Math.random() - 0.5) * 1.4, 18 + Math.random() * 30, 0)
    }
    tc.globalAlpha = 1
    tc.globalCompositeOperation = 'copy'
    tc.filter = 'blur(0.6px)'
    tc.drawImage(f.tex, 0, 0)
    tc.filter = 'none'
    tc.globalCompositeOperation = 'source-over'
    return f
  }

  stepFrost(dt) {
    if (!this.touches.frost) {
      this.frost = null
      return
    }
    const rect = this.frostRect()
    if (!rect) {
      this.frost = null
      return
    }
    const f = this.frost
    if (!f || Math.abs(f.rect.width - rect.width) > 1 || Math.abs(f.rect.height - rect.height) > 1) this.frost = this.buildFrost(rect)
    else f.rect = rect
    const fr = this.frost
    const typing = performance.now() - this.typedAt < 1500 ? 1 : 0
    const keep = 1 - 0.7 * typing
    const up = Math.min(1, dt * 0.29)
    const down = Math.min(1, dt * 1.4)
    fr.age += dt
    const reach = Math.min(1, fr.age / 90)
    let moved = 0
    for (let i = 0; i < fr.v.length; i++) {
      const target = (fr.target[i] + (fr.deep[i] - fr.target[i]) * reach) * keep
      if (fr.hold[i] > 0) {
        fr.hold[i] -= dt
        if (fr.v[i] <= target) continue
      }
      const step = (target - fr.v[i]) * (fr.v[i] < target ? up : down)
      fr.v[i] += step
      moved = Math.max(moved, Math.abs(step))
    }
    fr.drift += moved
    if (fr.drift > 0.004) fr.dirty = true
  }

  wipeFrost(from, x, y) {
    const f = this.frost
    const ax = (from ? from.x : x) - f.rect.left
    const ay = (from ? from.y : y) - f.rect.top
    const bx = x - f.rect.left
    const by = y - f.rect.top
    if (Math.max(ax, bx) < -WIPE || Math.max(ay, by) < -WIPE || Math.min(ax, bx) > f.rect.width + WIPE || Math.min(ay, by) > f.rect.height + WIPE) return
    const cs = f.cs
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - WIPE) / cs))
    const i1 = Math.min(f.cols - 1, Math.ceil((Math.max(ax, bx) + WIPE) / cs))
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - WIPE) / cs))
    const j1 = Math.min(f.rows - 1, Math.ceil((Math.max(ay, by) + WIPE) / cs))
    const dx = bx - ax
    const dy = by - ay
    const len = dx * dx + dy * dy
    let touched = false
    for (let j = j0; j <= j1; j++) {
      const py = (j + 0.5) * cs
      for (let i = i0; i <= i1; i++) {
        const px = (i + 0.5) * cs
        const t = len ? Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / len)) : 0
        const d = Math.hypot(px - ax - dx * t, py - ay - dy * t) / WIPE
        if (d >= 1) continue
        const k = 1 - smooth(0.4, 1, d)
        const c = j * f.cols + i
        if (f.v[c] > 0.01) touched = true
        f.v[c] *= 1 - k
        f.hold[c] = Math.max(f.hold[c], 10 * Math.min(1, k * 2))
      }
    }
    if (touched) {
      f.dirty = true
      this.paint()
    }
  }

  paint() {
    if (this.wipeFrame) return
    this.wipeFrame = requestAnimationFrame(() => {
      this.wipeFrame = 0
      this.draw()
    })
  }

  stepIcicles(dt, now) {
    if (!this.touches.icicles || this.paneRight - this.paneLeft < 80) {
      this.icicles = []
      return
    }
    if (!this.icicles.length) {
      for (let x = this.paneLeft + 14; x < this.paneRight - 14; x += 12 + Math.random() * 16) {
        this.icicles.push({ x, max: 3 + Math.random() * 11, len: this.touches.full ? 2 + Math.random() * 6 : 0, w: 1.6 + Math.random() * 2.2, drip: Math.random() * 9 })
      }
    }
    for (const c of this.icicles) {
      c.len += (c.max - c.len) * Math.min(1, dt * 0.08)
      c.drip -= dt
      if (this.moving && c.drip < 0 && c.len > c.max * 0.8) {
        this.particles.push({ x: c.x, y: this.bandTop + c.len, vx: 0, vy: 20, life: 1.2, r: 0.8, drop: true })
        c.drip = 7 + Math.random() * 12
      }
    }
  }

  draw() {
    const g = this.g
    if (!g) return
    g.clearRect(0, 0, this.w, this.h)
    if (!this.active()) return
    const c = this.colours
    this.drawFrost()
    for (const ledge of this.ledges.values()) {
      if (!ledge.visible || !ledge.n) continue
      g.fillStyle = c.snow
      g.globalAlpha = 0.85
      for (const f of ledge.flakes) {
        g.beginPath()
        g.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        g.fill()
      }
      g.globalAlpha = 1
      this.drawPile(ledge)
    }
    for (const p of this.particles) {
      g.globalAlpha = Math.min(1, p.life * 1.3)
      g.fillStyle = p.drop ? c.shade : c.snow
      if (p.drop) g.fillRect(p.x - 0.7, p.y, 1.4, 3)
      else {
        g.beginPath()
        g.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.globalAlpha = 1
    this.drawIcicles()
    this.drawGarland()
  }

  drawPile(ledge) {
    const g = this.g
    const c = this.colours
    const h = ledge.h
    let tallest = 0
    for (let i = 0; i < ledge.n; i++) tallest = Math.max(tallest, h[i])
    if (tallest < 0.35) return
    const x = i => ledge.left + Math.min(i * COL, ledge.width)
    const top = i => ledge.base(i) - h[i]
    g.beginPath()
    g.moveTo(x(0), ledge.base(0))
    g.lineTo(x(0), top(0))
    for (let i = 1; i < ledge.n; i++) {
      const mx = (x(i - 1) + x(i)) / 2
      const my = (top(i - 1) + top(i)) / 2
      g.quadraticCurveTo(x(i - 1), top(i - 1), mx, my)
    }
    g.lineTo(x(ledge.n - 1), top(ledge.n - 1))
    for (let i = ledge.n - 1; i >= 0; i--) g.lineTo(x(i), ledge.base(i))
    g.closePath()
    const gradient = g.createLinearGradient(0, ledge.top - tallest, 0, ledge.top + 1)
    gradient.addColorStop(0, c.snow)
    gradient.addColorStop(0.55, c.snow)
    gradient.addColorStop(1, c.shade)
    g.fillStyle = gradient
    if (c.shadow) {
      g.save()
      g.shadowColor = c.shadow
      g.shadowBlur = 5
      g.shadowOffsetY = -1
      g.fill()
      g.restore()
    } else g.fill()
    if (c.light) return this.drawSparkles(ledge)
    g.save()
    g.clip()
    g.lineWidth = 1.1
    g.strokeStyle = 'rgba(255,255,255,0.8)'
    g.beginPath()
    let pen = false
    for (let i = 0; i < ledge.n; i++) {
      if (h[i] < 0.9) {
        pen = false
        continue
      }
      if (!pen) g.moveTo(x(i), top(i) + 0.55)
      else g.lineTo(x(i), top(i) + 0.55)
      pen = true
    }
    g.stroke()
    g.restore()
    this.drawSparkles(ledge)
  }

  drawSparkles(ledge) {
    const g = this.g
    const h = ledge.h
    const x = i => ledge.left + Math.min(i * COL, ledge.width)
    const top = i => ledge.base(i) - h[i]
    const t = performance.now() / 1000
    g.fillStyle = this.colours.light ? rgba(this.colours.shadow ? '#8fa6c4' : '#ffffff', 0.9) : this.colours.rim
    for (let i = 2; i < ledge.n - 2; i++) {
      if (h[i] < 2 || hash(i, Math.floor(t * 2.2 + i * 0.37)) < 0.985) continue
      const sx = x(i)
      const sy = top(i) + 1
      g.globalAlpha = 0.45 + 0.45 * Math.sin(t * 9 + i)
      g.fillRect(sx - 0.5, sy - 1.5, 1, 3)
      g.fillRect(sx - 1.5, sy - 0.5, 3, 1)
    }
    g.globalAlpha = 1
  }

  softFrost(f) {
    const { cols, rows } = f
    const a = f.soft || (f.soft = new Float32Array(cols * rows))
    const b = f.blur || (f.blur = new Float32Array(cols * rows))
    for (let i = 0; i < a.length; i++) a[i] = Math.min(1, Math.max(0, f.v[i]))
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < rows; j++) {
        const r = j * cols
        for (let i = 0; i < cols; i++) b[r + i] = (a[r + Math.max(0, i - 1)] + a[r + i] + a[r + Math.min(cols - 1, i + 1)]) / 3
      }
      for (let j = 0; j < rows; j++) {
        const up = Math.max(0, j - 1) * cols
        const r = j * cols
        const dn = Math.min(rows - 1, j + 1) * cols
        for (let i = 0; i < cols; i++) a[r + i] = (b[up + i] + b[r + i] + b[dn + i]) / 3
      }
    }
    return a
  }

  composeFrost(f) {
    f.dirty = false
    f.drift = 0
    const d = f.image.data
    const soft = this.softFrost(f)
    let any = 0
    for (let i = 0; i < soft.length; i++) {
      const a = Math.round(soft[i] * 255)
      d[i * 4] = f.tint[0]
      d[i * 4 + 1] = f.tint[1]
      d[i * 4 + 2] = f.tint[2]
      d[i * 4 + 3] = a
      any |= a
    }
    f.empty = !any
    if (f.empty) return
    f.mctx.putImageData(f.image, 0, 0)
    const tc = f.tmp.getContext('2d')
    tc.globalCompositeOperation = 'source-over'
    tc.clearRect(0, 0, f.tmp.width, f.tmp.height)
    tc.imageSmoothingEnabled = true
    tc.globalAlpha = this.colours.light ? 0.5 : 0.4
    tc.drawImage(f.mask, 0, 0, f.tmp.width, f.tmp.height)
    tc.globalAlpha = 1
    tc.drawImage(f.tex, 0, 0)
    tc.globalCompositeOperation = 'destination-in'
    tc.drawImage(f.mask, 0, 0, f.tmp.width, f.tmp.height)
    tc.globalCompositeOperation = 'source-over'
  }

  drawFrost() {
    const f = this.frost
    if (!f) return
    if (f.dirty) this.composeFrost(f)
    if (f.empty) return
    this.g.globalAlpha = this.colours.light ? 0.8 : 0.72
    this.g.drawImage(f.tmp, f.rect.left, f.rect.top)
    this.g.globalAlpha = 1
  }

  drawIcicles() {
    if (!this.icicles.length) return
    const g = this.g
    g.fillStyle = this.colours.light ? 'rgba(150,170,210,0.85)' : 'rgba(220,235,255,0.75)'
    for (const c of this.icicles) {
      if (c.len < 0.5) continue
      g.beginPath()
      g.moveTo(c.x - c.w, this.bandTop)
      g.lineTo(c.x + c.w, this.bandTop)
      g.lineTo(c.x, this.bandTop + c.len)
      g.closePath()
      g.fill()
    }
  }

  drawGarland() {
    if (!this.touches.garland) return
    const g = this.g
    const left = this.paneLeft + 8
    const right = this.paneRight - 8
    if (right - left < 120) return
    const top = this.bandTop + 2
    const swags = Math.max(3, Math.round((right - left) / 260))
    const span = (right - left) / swags
    const sag = Math.min(26, span * 0.12)
    const t = performance.now() / 1000
    const sway = Math.sin(t * 0.7) * 1.2 + this.cue().gust * 3
    const at = (k, u) => {
      const x0 = left + k * span
      return [x0 + u * span, top + 4 * sag * u * (1 - u) + sway * Math.sin(u * Math.PI)]
    }
    g.lineCap = 'round'
    for (let k = 0; k < swags; k++) {
      for (let j = 0; j < 3; j++) {
        g.strokeStyle = j === 0 ? 'rgba(14,40,26,0.95)' : j === 1 ? 'rgba(32,84,52,0.9)' : 'rgba(70,130,80,0.55)'
        g.lineWidth = 6 - j * 2
        g.beginPath()
        for (let u = 0; u <= 1.001; u += 0.05) {
          const [x, y] = at(k, u)
          if (u === 0) g.moveTo(x, y - j * 0.6)
          else g.lineTo(x, y - j * 0.6)
        }
        g.stroke()
      }
      g.strokeStyle = 'rgba(60,120,72,0.8)'
      g.lineWidth = 1
      for (let n = 1; n < 18; n++) {
        const u = n / 18
        const [x, y] = at(k, u)
        const a = hash(k * 31 + n, 3) * Math.PI * 2
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 4)
        g.stroke()
      }
      const [px, py] = at(k, 0)
      g.fillStyle = '#b8323a'
      g.beginPath()
      g.arc(px, py + 2, 3.2, 0, Math.PI * 2)
      g.fill()
    }
    const bulbs = ['#ffcd42', '#ff6b5a', '#7fd3ff', '#fff3c4', '#9be38a']
    const count = swags * 6
    const thinking = this.cue().think > 0.25
    for (let i = 0; i < count; i++) {
      const k = Math.floor(i / 6)
      const u = ((i % 6) + 0.5) / 6
      const [x, y] = at(k, u)
      const on = thinking ? (i + Math.floor(t * 9)) % 5 < 2 : hash(i, Math.floor(t * 0.9 + i * 0.13)) > 0.25
      const flash = this.cue().done
      const colour = bulbs[i % bulbs.length]
      g.strokeStyle = 'rgba(20,30,20,0.9)'
      g.lineWidth = 1
      g.beginPath()
      g.moveTo(x, y + 1)
      g.lineTo(x, y + 5)
      g.stroke()
      if (on || flash > 0.2) {
        g.globalAlpha = 0.22 + 0.25 * flash
        g.fillStyle = colour
        g.beginPath()
        g.arc(x, y + 9, 10, 0, Math.PI * 2)
        g.fill()
        g.globalAlpha = 1
      }
      g.fillStyle = on || flash > 0.2 ? colour : rgba(colour, 0.35)
      g.beginPath()
      g.ellipse(x, y + 9, 2.6, 4, 0, 0, Math.PI * 2)
      g.fill()
    }
  }

  dispose() {
    if (this.wipeFrame) cancelAnimationFrame(this.wipeFrame)
    this.wipeFrame = 0
    if (this.canvas) this.canvas.remove()
    document.documentElement.removeAttribute('data-aether-frost')
    this.canvas = null
    this.g = null
    this.frost = null
    this.particles = []
    this.icicles = []
  }
}

export const surface = new Surface()
