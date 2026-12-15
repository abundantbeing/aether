const FADE = { send: 1.5, tool: 1.3, done: 0.85, gust: 0.9, flash: 3.5 }
const EASE = { think: 2.4, stream: 3 }

class Life {
  constructor() {
    this.value = { send: 0, think: 0, tool: 0, stream: 0, done: 0, gust: 0, flash: 0 }
    this.target = { think: 0, stream: 0 }
    this.toolAt = 0
    this.origin = null
    this.sends = 0
  }

  pulse(name, origin) {
    if (!(name in FADE)) return
    this.value[name] = 1
    if (origin) this.origin = origin
    if (name === 'send') {
      this.value.gust = 1
      this.sends += 1
    }
    if (name === 'tool') {
      this.value.flash = Math.max(this.value.flash, 0.6)
      this.toolAt = Math.random() * 2 - 1
    }
  }

  hold(name, on) {
    if (name in EASE) this.target[name] = on ? 1 : 0
  }

  step(dt) {
    const v = this.value
    for (const name in FADE) v[name] = Math.max(0, v[name] - dt * FADE[name])
    for (const name in EASE) v[name] += (this.target[name] - v[name]) * Math.min(1, dt * EASE[name])
  }

  quiet() {
    const v = this.value
    return v.send + v.think + v.tool + v.stream + v.done + v.gust + v.flash < 0.001
  }

  reset() {
    for (const name in this.value) this.value[name] = 0
    this.target.think = 0
    this.target.stream = 0
    this.origin = null
  }
}

export const life = new Life()

function watch(atom, fn) {
  if (!atom) return () => {}
  if (typeof atom.listen === 'function') return atom.listen(fn)
  if (typeof atom.subscribe === 'function') return atom.subscribe(fn)
  return () => {}
}

function busySessions(state) {
  const map = state.busyBySession && typeof state.busyBySession.get === 'function' ? state.busyBySession.get() : null
  if (map && typeof map === 'object') return map
  const focused = state.focusedSessionId && state.focusedSessionId.get()
  return state.busy && state.busy.get() ? { [focused || 'focused']: true } : {}
}

export function wireLife(ctx, sdk) {
  const state = sdk.host && sdk.host.state
  if (!state) return
  let was = busySessions(state)
  const read = () => {
    const now = busySessions(state)
    for (const id of Object.keys(now)) if (now[id] && !was[id]) life.pulse('send', id)
    was = { ...now }
    const any = Object.values(now).some(Boolean)
    const awaiting = Boolean(state.awaitingResponse && state.awaitingResponse.get())
    life.hold('think', any && (awaiting || !life.target.stream))
    if (!any) life.hold('stream', false)
  }
  const offs = [watch(state.busyBySession, read), watch(state.busy, read), watch(state.awaitingResponse, read)]
  const on = (type, fn) => {
    if (typeof ctx.onEvent === 'function') ctx.onEvent(type, fn)
    else if (sdk.host && typeof sdk.host.onEvent === 'function') offs.push(sdk.host.onEvent(type, fn))
  }
  const sessionOf = event => (event && (event.session_id || (event.payload && event.payload.session_id))) || null
  on('message.start', event => {
    life.origin = sessionOf(event) || life.origin
    life.hold('stream', true)
    life.hold('think', false)
  })
  on('tool.start', event => life.pulse('tool', sessionOf(event)))
  on('message.complete', event => {
    life.hold('stream', false)
    life.pulse('done', sessionOf(event))
    read()
  })
  ctx.onDispose(() => {
    for (const off of offs) off()
    life.reset()
  })
}
