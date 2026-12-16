import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

import { sdk } from '../sdk.js'
import { useT } from '../i18n.js'
import { $catalog, $seenColours, $settings, $themeList, $themeName } from '../state.js'
import { SLOT_NAMES, cleanSchedule, formatMinutes, minutesOf, resumeSchedule, scheduleNow, setSchedule } from '../schedule.js'
import { Picker } from './controls.jsx'
import { ScenePreview } from './preview.jsx'

const countChoices = tr => [
  { id: '2', label: tr('schedule.two') },
  { id: '3', label: tr('schedule.three') }
]

const partName = (tr, name) => tr(`parts.${String(name).toLowerCase()}`)

const THREE = ['07:00', '17:00', '22:00']

function zones() {
  try {
    return typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  } catch {
    return []
  }
}

function systemZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || ''
  } catch {
    return ''
  }
}

function themeLabel(name, list, tr) {
  if (!name) return tr('schedule.keep')
  const hit = list.find(t => t.name === name)
  return hit ? hit.label || hit.name : name
}

function swatch(name, list, catalog) {
  const record = catalog[name]
  if (record && record.scene && Array.isArray(record.scene.colors)) {
    const c = record.scene.colors
    return `linear-gradient(90deg, ${c[Math.min(1, c.length - 1)]}, ${c[Math.min(3, c.length - 1)]})`
  }
  const hit = list.find(t => t.name === name)
  const colors = hit && hit.colors
  if (colors && colors.background) return `linear-gradient(90deg, ${colors.background}, ${colors.primary || colors.background})`
  return 'var(--ui-bg-quaternary)'
}

function ThemeThumb({ name, list, catalog }) {
  const record = name ? catalog[name] : null
  if (record) return <ScenePreview className="ae-tthumb" record={record} />
  const hit = name ? list.find(t => t.name === name) : null
  const colors = (hit && hit.colors) || {}
  if (!name) return <span className="ae-tthumb" data-keep="" />
  return (
    <span className="ae-tthumb" style={{ background: colors.background || swatch(name, list, catalog) }}>
      <i style={{ background: colors.foreground || 'currentColor' }} />
      <i style={{ background: colors.foreground || 'currentColor' }} />
      <i style={{ background: colors.primary || 'currentColor' }} />
    </span>
  )
}

function ThemeGrid({ label, value, onChange, list, catalog }) {
  const tr = useT()
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const choices = [...list.filter(t => catalog[t.name]), { name: '', label: tr('schedule.keep') }, ...list.filter(t => !catalog[t.name])]
  const onBlur = event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }
  const onKeyDown = event => {
    if (event.key !== 'Escape' || !open) return
    event.preventDefault()
    event.stopPropagation()
    setOpen(false)
    if (trigger.current) trigger.current.focus()
  }
  return (
    <div className="ae-tpick" onBlur={onBlur} onKeyDown={onKeyDown}>
      <button aria-expanded={open} aria-label={label} className="ae-tcurrent" onClick={() => setOpen(!open)} ref={trigger} type="button">
        <span className="ae-tmini">
          <ThemeThumb catalog={catalog} list={list} name={value} />
        </span>
        <span className="ae-tname">{themeLabel(value, list, tr)}</span>
        <sdk.Codicon name={open ? 'chevron-up' : 'chevron-down'} />
      </button>
      {open ? (
        <div aria-label={label} className="ae-tgrid" role="radiogroup" tabIndex={-1}>
          {choices.map(t => (
            <button
              aria-checked={(value || '') === t.name}
              className="ae-choice ae-tcard"
              key={t.name || '__none'}
              onClick={() => {
                onChange(t.name)
                setOpen(false)
              }}
              role="radio"
              type="button"
            >
              <ThemeThumb catalog={catalog} list={list} name={t.name} />
              <span className="ae-tname">{t.label || t.name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const ROW = 30

function twelveHour() {
  try {
    const cycle = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle
    return cycle === 'h11' || cycle === 'h12'
  } catch {
    return false
  }
}

function clockText(at) {
  const m = Math.max(0, minutesOf(at))
  try {
    return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(2000, 0, 1, Math.floor(m / 60), m % 60))
  } catch {
    return at
  }
}

function dayPeriods() {
  try {
    const format = new Intl.DateTimeFormat(undefined, { hour: 'numeric', hour12: true })
    const at = h => (format.formatToParts(new Date(2000, 0, 1, h)).find(part => part.type === 'dayPeriod') || {}).value
    return [at(9) || 'AM', at(21) || 'PM']
  } catch {
    return ['AM', 'PM']
  }
}

function Wheel({ items, index, onPick, label }) {
  const ref = useRef(null)
  const n = items.length
  const place = k => {
    if (ref.current) ref.current.scrollTop = (k - 2) * ROW
  }
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const centred = Math.round(el.scrollTop / ROW) + 2
    if (centred < n || centred >= 2 * n || centred % n !== index) place(n + index)
  }, [index, n])
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const settle = () => {
      const k = Math.round(el.scrollTop / ROW) + 2
      const i = ((k % n) + n) % n
      if (k < n || k >= 2 * n) place(n + i)
      if (i !== index) onPick(i)
    }
    el.addEventListener('scrollend', settle)
    return () => el.removeEventListener('scrollend', settle)
  })
  const onKeyDown = event => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    onPick((index + (event.key === 'ArrowDown' ? 1 : n - 1)) % n)
  }
  return (
    <div aria-label={label} className="ae-wheel" onKeyDown={onKeyDown} ref={ref} role="listbox" tabIndex={0}>
      {[0, 1, 2].map(copy =>
        items.map((item, i) => (
          <button
            aria-hidden={copy === 1 ? undefined : true}
            aria-selected={copy === 1 ? i === index : undefined}
            className="ae-wheel-item"
            data-on={i === index ? '' : undefined}
            key={`${copy}-${i}`}
            onClick={() => onPick(i)}
            role={copy === 1 ? 'option' : undefined}
            tabIndex={-1}
            type="button"
          >
            {item}
          </button>
        ))
      )}
    </div>
  )
}

function TimeWheel({ value, onChange, label }) {
  const tr = useT()
  const twelve = useMemo(twelveHour, [])
  const periods = useMemo(dayPeriods, [])
  const total = Math.max(0, minutesOf(value))
  const hour = Math.floor(total / 60)
  const minute = total % 60
  const minutes = useMemo(() => {
    const out = []
    for (let m = 0; m < 60; m += 5) out.push(m)
    if (!out.includes(minute)) out.push(minute)
    return out.sort((a, b) => a - b)
  }, [minute])
  const pm = hour >= 12
  const hours = twelve ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : Array.from({ length: 24 }, (_, h) => h)
  const set = (h, m) => onChange(formatMinutes(h * 60 + m))
  return (
    <sdk.Popover>
      <sdk.PopoverTrigger asChild>
        <button aria-label={label} className="ae-select ae-time" type="button">
          <span>{clockText(value)}</span>
          <sdk.Codicon name="watch" />
        </button>
      </sdk.PopoverTrigger>
      <sdk.PopoverContent align="start" className="ae-wheel-pop" side="bottom">
        <div className="ae-wheels">
          <Wheel
            index={twelve ? hour % 12 : hour}
            items={hours.map(h => (twelve ? String(h) : String(h).padStart(2, '0')))}
            label={tr('schedule.hours')}
            onPick={i => set(twelve ? i + (pm ? 12 : 0) : i, minute)}
          />
          <span className="ae-wheel-sep">:</span>
          <Wheel
            index={minutes.indexOf(minute)}
            items={minutes.map(m => String(m).padStart(2, '0'))}
            label={tr('schedule.minutes')}
            onPick={i => set(hour, minutes[i])}
          />
          {twelve ? (
            <div className="ae-wheel-period">
              {periods.map((period, i) => (
                <button aria-pressed={pm === (i === 1)} key={period} onClick={() => set((hour % 12) + (i ? 12 : 0), minute)} type="button">
                  {period}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </sdk.PopoverContent>
    </sdk.Popover>
  )
}

function Timeline({ schedule, list, catalog, minutes }) {
  const tr = useT()
  const slots = schedule.slots
  const parts = []
  for (let i = 0; i < slots.length; i++) {
    const start = minutesOf(slots[i].at)
    const end = minutesOf(slots[(i + 1) % slots.length].at)
    const ranges = end > start ? [[start, end]] : [[start, 1440], [0, end]]
    for (const [a, b] of ranges) {
      if (b <= a) continue
      parts.push(
        <div
          className="ae-tl-part"
          key={`${i}-${a}`}
          style={{ left: `${(a / 1440) * 100}%`, width: `${((b - a) / 1440) * 100}%`, background: swatch(slots[i].theme, list, catalog) }}
          title={tr('schedule.slot', { part: partName(tr, SLOT_NAMES[slots.length === 2 ? (i ? 2 : 0) : i]), name: themeLabel(slots[i].theme, list, tr) })}
        />
      )
    }
  }
  return (
    <div className="ae-tl" aria-hidden="true">
      {parts}
      <div className="ae-tl-now" style={{ left: `${(minutes / 1440) * 100}%` }} />
      <div className="ae-tl-hours">
        {['00', '06', '12', '18', '24'].map(h => <span key={h}>{h}</span>)}
      </div>
    </div>
  )
}

export function ScheduleSection() {
  const tr = useT()
  const settings = sdk.useValue($settings)
  const listed = sdk.useValue($themeList)
  const seen = sdk.useValue($seenColours)
  const list = useMemo(() => listed.map(t => (t.colors || !seen[t.name] ? t : { ...t, colors: seen[t.name] })), [listed, seen])
  const catalog = sdk.useValue($catalog)
  const current = sdk.useValue($themeName)
  const schedule = cleanSchedule(settings.schedule)
  const now = scheduleNow()
  const names = (schedule.slots.length === 2 ? [SLOT_NAMES[0], SLOT_NAMES[2]] : SLOT_NAMES).map(name => partName(tr, name))
  const system = systemZone()
  const zoneOptions = [{ value: '', label: system ? tr('schedule.computerZone', { zone: system }) : tr('schedule.computer') }, ...zones().map(z => ({ value: z, label: z.replace(/_/g, ' ') }))]
  const setSlot = (i, patch) => setSchedule({ slots: schedule.slots.map((s, j) => (j === i ? { ...s, ...patch } : s)) })
  const setCount = value => {
    if (value === '3' && schedule.slots.length === 2) {
      setSchedule({ slots: THREE.map((at, i) => ({ at, theme: i === 0 ? schedule.slots[0].theme : i === 2 ? schedule.slots[1].theme : '' })) })
    } else if (value === '2' && schedule.slots.length === 3) {
      setSchedule({ slots: [schedule.slots[0], schedule.slots[2]] })
    }
  }
  const nextAt = formatMinutes(now.end)
  const wanted = schedule.slots[now.index].theme
  let status = ''
  if (schedule.on) {
    if (now.held) status = tr('schedule.paused', { name: themeLabel(current, list, tr), time: nextAt })
    else if (wanted) status = tr('schedule.until', { part: names[now.index], name: themeLabel(wanted, list, tr), time: nextAt })
    else status = tr('schedule.keeps', { part: names[now.index], time: nextAt })
  }
  return (
    <div className="ae-sched">
      <sdk.ToggleRow
        checked={schedule.on}
        description={tr('schedule.toggleDesc')}
        label={tr('schedule.toggle')}
        onChange={on => setSchedule({ on, hold: '' })}
      />
      {schedule.on ? (
        <div className="ae-sched-body">
          <Timeline catalog={catalog} list={list} minutes={now.minutes} schedule={schedule} />
          <div className="ae-sched-status">
            <span>{status}</span>
            {now.held ? (
              <sdk.Button onClick={() => resumeSchedule()} size="sm" variant="secondary">
                {tr('schedule.resumeNow')}
              </sdk.Button>
            ) : null}
          </div>
          <sdk.ListRow
            action={
              <sdk.SegmentedControl onChange={setCount} options={countChoices(tr)} sizing="content" value={String(schedule.slots.length)} />
            }
            description={tr('schedule.partsDesc')}
            title={tr('schedule.parts')}
          />
          {schedule.slots.map((slot, i) => (
            <div className="ae-sched-slot" key={`${i}-${schedule.slots.length}`}>
              <span className="ae-sched-swatch" style={{ background: swatch(slot.theme, list, catalog) }} />
              <span className="ae-sched-name">{names[i]}</span>
              <TimeWheel label={tr('schedule.startsAt', { part: names[i] })} onChange={at => setSlot(i, { at })} value={slot.at} />
              <ThemeGrid
                catalog={catalog}
                label={tr('schedule.themeOf', { part: names[i] })}
                list={list}
                onChange={value => setSlot(i, { theme: value })}
                value={slot.theme}
              />
            </div>
          ))}
          <sdk.ListRow
            action={<Picker label={tr('schedule.zone')} onChange={value => setSchedule({ zone: value === '__none' ? '' : value })} options={zoneOptions} value={schedule.zone} />}
            description={tr('schedule.zoneDesc')}
            title={tr('schedule.zone')}
          />
        </div>
      ) : null}
    </div>
  )
}
