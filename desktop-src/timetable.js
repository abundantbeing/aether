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
    .map(slot => ({ at: slot.at, theme: typeof slot.theme === 'string' ? slot.theme : '' }))
  const unique = []
  for (const slot of slots) if (unique.length < 3 && !unique.some(other => other.at === slot.at)) unique.push(slot)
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
    hold: typeof src.hold === 'string' ? src.hold : '',
    done: typeof src.done === 'string' ? src.done : ''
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
