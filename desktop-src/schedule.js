import { readClock } from './clock.js'
import { $settings, $themeName, updateSettings } from './state.js'
import { request } from './sync.js'
import { backdrop } from './backdrop.js'

export const SLOT_NAMES = ['Morning', 'Evening', 'Night']
export const DEFAULT_SCHEDULE = {
  on: false,
  zone: '',
  slots: [
    { at: '07:00', theme: '' },
    { at: '19:00', theme: '' }
  ],
  hold: ''
}

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/

export function minutesOf(at) {
  const match = TIME.exec(typeof at === 'string' ? at : '')
  return match ? Number(match[1]) * 60 + Number(match[2]) : -1
}

export function formatMinutes(total) {
  const m = ((Math.round(total) % 1440) + 1440) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function validZone(zone) {
  if (!zone) return true
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
    return true
  } catch {
    return false
  }
}

export function cleanSchedule(raw) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const slots = (Array.isArray(src.slots) ? src.slots : DEFAULT_SCHEDULE.slots)
    .filter(slot => slot && minutesOf(slot.at) >= 0)
    .slice(0, 3)
    .map(slot => ({ at: slot.at, theme: typeof slot.theme === 'string' ? slot.theme : '' }))
  const unique = []
  for (const slot of slots) if (!unique.some(other => other.at === slot.at)) unique.push(slot)
  unique.sort((a, b) => minutesOf(a.at) - minutesOf(b.at))
  while (unique.length < 2) {
    const fallback = DEFAULT_SCHEDULE.slots.find(slot => !unique.some(other => other.at === slot.at))
    unique.push({ ...(fallback || { at: formatMinutes(minutesOf(unique[0].at) + 720), theme: '' }) })
    unique.sort((a, b) => minutesOf(a.at) - minutesOf(b.at))
  }
  return {
    on: src.on === true,
    zone: typeof src.zone === 'string' && validZone(src.zone) ? src.zone : '',
    slots: unique,
    hold: typeof src.hold === 'string' ? src.hold : ''
  }
}

export function activeIndex(slots, minutes) {
  let index = slots.length - 1
  for (let i = 0; i < slots.length; i++) if (minutesOf(slots[i].at) <= minutes) index = i
  return index
}

export function slotWindow(slots, minutes) {
  const index = activeIndex(slots, minutes)
  const start = minutesOf(slots[index].at)
  const next = slots[(index + 1) % slots.length]
  const end = minutesOf(next.at)
  const left = (end - minutes + 1440) % 1440 || 1440
  const since = (minutes - start + 1440) % 1440
  return { index, start, end, left, since }
}

export function slotKey(schedule, clock) {
  const minutes = clock.hour * 60
  const { index, since } = slotWindow(schedule.slots, minutes)
  const day = clock.doy - (since > minutes ? 1 : 0)
  return `${clock.year}-${day}:${index}:${schedule.slots[index].at}`
}

export function wantedTheme(schedule, clock) {
  return schedule.slots[activeIndex(schedule.slots, clock.hour * 60)].theme || ''
}

export function scheduleNow(date = new Date()) {
  const schedule = cleanSchedule($settings.get().schedule)
  const clock = readClock(date, schedule.zone || undefined)
  const minutes = clock.hour * 60
  const view = slotWindow(schedule.slots, minutes)
  return { schedule, clock, minutes, ...view, key: slotKey(schedule, clock), held: Boolean(schedule.hold) && schedule.hold === slotKey(schedule, clock) }
}

export function setSchedule(patch) {
  const current = cleanSchedule($settings.get().schedule)
  updateSettings({ schedule: cleanSchedule({ ...current, ...patch }) })
}

export function resumeSchedule() {
  setSchedule({ hold: '' })
  engine.check(true)
}

function isBusy(state) {
  if (!state) return false
  const map = state.busyBySession && typeof state.busyBySession.get === 'function' ? state.busyBySession.get() : null
  if (map && Object.values(map).some(Boolean)) return true
  return Boolean(state.busy && state.busy.get && state.busy.get())
}

class ScheduleEngine {
  constructor() {
    this.ctx = null
    this.state = null
    this.applying = ''
    this.lastKey = ''
    this.lastWanted = ''
    this.waiting = false
    this.quietUntil = 0
  }

  wire(ctx, sdk) {
    this.quietUntil = performance.now() + 4000
    this.ctx = ctx
    this.state = sdk.host && sdk.host.state
    const check = () => this.check(false)
    ctx.setInterval(check, 30000)
    ctx.addEventListener(window, 'focus', check)
    ctx.addEventListener(document, 'visibilitychange', check)
    const offTheme = $themeName.subscribe(name => this.onTheme(name))
    const offSettings = $settings.subscribe(() => this.check(false))
    ctx.onDispose(() => {
      offTheme()
      offSettings()
    })
    const watch = atom => (atom && typeof atom.subscribe === 'function' ? atom.subscribe(() => this.waiting && this.check(false)) : () => {})
    const offBusy = [watch(this.state && this.state.busyBySession), watch(this.state && this.state.busy)]
    ctx.onDispose(() => offBusy.forEach(off => off()))
    ctx.setTimeout(check, 1500)
  }

  onTheme(name) {
    if (!name) return
    if (this.applying) {
      if (name === this.applying || performance.now() > this.applyingSince + 5000) this.applying = ''
      return
    }
    if (performance.now() < this.quietUntil) return
    const now = scheduleNow()
    if (!now.schedule.on || !this.lastKey) return
    const wanted = now.schedule.slots[now.index].theme
    if (!wanted || name === wanted || now.held) return
    setSchedule({ hold: now.key })
  }

  check(force) {
    const now = scheduleNow()
    const { schedule, key } = now
    if (!schedule.on) {
      this.lastKey = ''
      return
    }
    if (schedule.hold && schedule.hold !== key && !force) setSchedule({ hold: '' })
    const wanted = schedule.slots[now.index].theme
    if (now.held && wanted && $themeName.get() === wanted) {
      setSchedule({ hold: '' })
      return
    }
    if (now.held && !force) {
      this.lastKey = key
      return
    }
    if (!wanted || $themeName.get() === wanted) {
      this.lastKey = key
      this.lastWanted = wanted
      this.waiting = false
      return
    }
    if (this.lastKey === key && this.lastWanted === wanted && !force) return
    if (isBusy(this.state)) {
      this.waiting = true
      return
    }
    this.waiting = false
    this.lastKey = key
    this.lastWanted = wanted
    this.applying = wanted
    this.applyingSince = performance.now()
    backdrop.slowNext = wanted.startsWith('aether-')
    request(wanted)
  }
}

export const engine = new ScheduleEngine()

export function wireSchedule(ctx, sdk) {
  engine.wire(ctx, sdk)
}

export function runScheduleCommand(mode, openSettings) {
  if (mode === 'off') return setSchedule({ on: false, hold: '' })
  if (mode === 'resume') return resumeSchedule()
  setSchedule({ on: true })
  if (mode === 'open' && openSettings) openSettings()
}
