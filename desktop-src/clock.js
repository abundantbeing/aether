function parts(date, timeZone) {
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: timeZone || undefined,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    })
    const out = {}
    for (const p of fmt.formatToParts(date)) out[p.type] = p.value
    return { year: +out.year, month: +out.month, day: +out.day, hour: +out.hour, minute: +out.minute }
  } catch {
    return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), hour: date.getHours(), minute: date.getMinutes() }
  }
}

function dayOfYear(year, month, day) {
  return Math.round((Date.UTC(year, month - 1, day) - Date.UTC(year, 0, 0)) / 86400000)
}

export function readClock(date = new Date(), timeZone = '') {
  const p = parts(date, timeZone)
  const hour = p.hour + p.minute / 60
  const utc = date.getUTCHours() + date.getUTCMinutes() / 60
  let offset = hour - utc
  if (offset > 14) offset -= 24
  if (offset < -12) offset += 24
  return { ...p, hour, utc, offset, doy: dayOfYear(p.year, p.month, p.day) }
}

export function isWinter(clock) {
  return clock.month === 12 || clock.month <= 2
}
