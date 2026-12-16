import { readClock } from './clock.js'
import { sameTheme } from './names.js'
import { $settings, $themeName, updateSettings } from './state.js'
import { request } from './sync.js'
import { backdrop } from './backdrop.js'
import { cleanSchedule, slotKey, slotWindow } from './timetable.js'

export { SLOT_NAMES, cleanSchedule, formatMinutes, minutesOf } from './timetable.js'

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
    this.applyingToken = ''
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
      const mine = sameTheme(name, this.applying)
      if (mine) setSchedule({ done: this.applyingToken })
      if (mine || performance.now() > this.applyingSince + 5000) this.applying = ''
      if (mine) return
    }
    if (performance.now() < this.quietUntil) return
    const now = scheduleNow()
    if (!now.schedule.on || !this.lastKey) return
    const wanted = now.schedule.slots[now.index].theme
    if (!wanted || sameTheme(name, wanted) || now.held) return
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
    const token = `${key}|${wanted}`
    this.lastKey = key
    if (now.held && wanted && sameTheme($themeName.get(), wanted)) {
      setSchedule({ hold: '' })
      return
    }
    if (!wanted || (schedule.done === token && !force) || (now.held && !force)) {
      this.waiting = false
      return
    }
    if (sameTheme($themeName.get(), wanted)) {
      this.waiting = false
      setSchedule({ done: token })
      return
    }
    if (isBusy(this.state)) {
      this.waiting = true
      return
    }
    this.waiting = false
    this.applying = wanted
    this.applyingToken = token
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
