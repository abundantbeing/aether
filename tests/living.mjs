import assert from 'node:assert/strict'
import { readClock } from '../desktop-src/clock.js'
import { allowedWeather, pickWeather, reactionIds } from '../desktop-src/weather.js'
import { activeIndex, cleanSchedule, formatMinutes, minutesOf, slotKey, slotWindow } from '../desktop-src/timetable.js'
import { surface } from '../desktop-src/surface.js'

let count = 0
const check = (name, fn) => {
  fn()
  count++
}

check('minutes parse and format', () => {
  assert.equal(minutesOf('07:30'), 450)
  assert.equal(minutesOf('24:00'), -1)
  assert.equal(minutesOf('7:30'), -1)
  assert.equal(formatMinutes(-30), '23:30')
  assert.equal(formatMinutes(1440 + 65), '01:05')
})

check('clean schedule keeps two or three sorted unique slots, off by default', () => {
  const empty = cleanSchedule(null)
  assert.equal(empty.on, false)
  assert.equal(empty.slots.length, 2)
  const messy = cleanSchedule({ on: 'yes', zone: 'Not/AZone', slots: [{ at: '22:00', theme: 'b' }, { at: '07:00', theme: 'a' }, { at: '07:00', theme: 'c' }, { at: 'x' }, { at: '12:00' }, { at: '13:00' }] })
  assert.equal(messy.on, false)
  assert.equal(messy.zone, '')
  assert.deepEqual(messy.slots.map(s => s.at), ['07:00', '12:00', '22:00'])
  assert.equal(messy.slots[0].theme, 'a')
  const one = cleanSchedule({ on: true, slots: [{ at: '09:00', theme: 'x' }] })
  assert.equal(one.slots.length, 2)
  assert.equal(one.on, true)
})

check('the schedule remembers which slot it already switched, and nothing else', () => {
  assert.equal(cleanSchedule({ done: '2026-349:1:19:00|aether-hestia' }).done, '2026-349:1:19:00|aether-hestia')
  assert.equal(cleanSchedule({ done: 7 }).done, '')
  assert.equal(cleanSchedule(null).done, '')
})

check('the active slot wraps past midnight', () => {
  const slots = cleanSchedule({ slots: [{ at: '07:00' }, { at: '17:00' }, { at: '22:00' }] }).slots
  assert.equal(activeIndex(slots, 3 * 60), 2)
  assert.equal(activeIndex(slots, 7 * 60), 0)
  assert.equal(activeIndex(slots, 16 * 60 + 59), 0)
  assert.equal(activeIndex(slots, 23 * 60), 2)
  const w = slotWindow(slots, 23 * 60)
  assert.equal(w.left, 8 * 60)
  assert.equal(w.since, 60)
})

check('a slot that began yesterday keeps yesterday as its key', () => {
  const schedule = cleanSchedule({ on: true, slots: [{ at: '07:00' }, { at: '22:00' }] })
  const key = iso => slotKey(schedule, readClock(new Date(iso), 'UTC'))
  assert.equal(key('2026-12-14T23:00:00Z'), key('2026-12-15T03:00:00Z'))
  assert.notEqual(key('2026-12-15T03:00:00Z'), key('2026-12-15T08:00:00Z'))
  assert.notEqual(key('2026-12-14T08:00:00Z'), key('2026-12-15T08:00:00Z'))
})

check('the clock follows the chosen time zone', () => {
  const at = new Date('2026-12-14T12:00:00Z')
  assert.equal(Math.round(readClock(at, 'Europe/Copenhagen').hour), 13)
  assert.equal(Math.round(readClock(at, 'America/New_York').hour), 7)
  assert.equal(readClock(at, 'Asia/Tokyo').offset, 9)
})

check('weather holds for the day and respects the theme', () => {
  const scene = { engine: 'skyline' }
  const morning = readClock(new Date('2026-12-14T07:00:00Z'), 'UTC')
  const night = readClock(new Date('2026-12-14T22:00:00Z'), 'UTC')
  assert.equal(pickWeather(scene, 'aether-after-hours', morning), pickWeather(scene, 'aether-after-hours', night))
  assert.equal(pickWeather({ engine: 'skyline', weather: { default: 'rain' } }, 'x', morning), 'rain')
  assert.deepEqual(allowedWeather({ engine: 'nope' }), ['clear'])
  const july = readClock(new Date('2026-07-14T12:00:00Z'), 'UTC')
  for (let d = 0; d < 120; d++) assert.notEqual(pickWeather({ engine: 'pines' }, 'x', { ...july, doy: 150 + d }, true), 'snow')
  for (let d = 0; d < 60; d++) assert.notEqual(pickWeather({ engine: 'pines' }, 'x', { ...morning, doy: d }, false), 'snow')
  let snowy = 0
  for (let d = 0; d < 60; d++) if (pickWeather({ engine: 'pines' }, 'aether-pocket-winter', { ...morning, doy: d }, true) === 'snow') snowy++
  assert.ok(snowy > 20 && snowy < 50)
})

check('reactions map to shader ids with auto as zero', () => {
  assert.deepEqual(reactionIds({}), [0, 0, 0, 0])
  assert.deepEqual(reactionIds({ living: { send: 'gust', done: 'flare', tool: 'nonsense' } }), [1, 0, 0, 4])
})

check('a send in split view blows snow only off the pane it came from', () => {
  const pane = session => {
    const input = { nodeType: 1 }
    return { input, ledge: { session, el: { contains: node => node === input } } }
  }
  const saved = pane('saved')
  const fresh = pane(null)
  const blown = () => [saved.ledge, fresh.ledge].map(ledge => surface.blowsOn(ledge, performance.now()))
  surface.touches = { chatbox: true }
  surface.canvas = {}
  surface.ledges = new Map([['saved', saved.ledge], ['fresh', fresh.ledge]])
  surface.react('send', 'saved')
  assert.deepEqual(blown(), [true, false])
  surface.typed(fresh.input)
  surface.react('send', 'new')
  assert.deepEqual(blown(), [false, true])
  surface.lastInput = null
  surface.react('send', 'elsewhere')
  assert.deepEqual(blown(), [false, false])
  surface.ledges = new Map([['saved', saved.ledge]])
  surface.react('send', 'saved')
  assert.equal(surface.blowsOn(saved.ledge, performance.now()), true)
})

console.log(`living: ok (${count} checks)`)
