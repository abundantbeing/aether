import { sdk } from '../sdk.js'
import { $catalog, $settings, $themeList, $themeName } from '../state.js'
import { SLOT_NAMES, cleanSchedule, formatMinutes, minutesOf, resumeSchedule, scheduleNow, setSchedule } from '../schedule.js'

const COUNT_CHOICES = [
  { value: '2', label: 'Day and night' },
  { value: '3', label: 'Morning, evening, night' }
]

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

function themeLabel(name, list) {
  if (!name) return 'Keep the current theme'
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

function Picker({ label, value, options, onChange }) {
  if (sdk.Select && sdk.SelectTrigger && sdk.SelectContent && sdk.SelectItem && sdk.SelectValue) {
    return (
      <sdk.Select onValueChange={onChange} value={value || '__none'}>
        <sdk.SelectTrigger aria-label={label} className="ae-select-trigger">
          <sdk.SelectValue />
        </sdk.SelectTrigger>
        <sdk.SelectContent>
          {options.map(o => (
            <sdk.SelectItem key={o.value || '__none'} value={o.value || '__none'}>
              {o.label}
            </sdk.SelectItem>
          ))}
        </sdk.SelectContent>
      </sdk.Select>
    )
  }
  return (
    <select aria-label={label} className="ae-select" onChange={event => onChange(event.target.value)} value={value || '__none'}>
      {options.map(o => <option key={o.value || '__none'} value={o.value || '__none'}>{o.label}</option>)}
    </select>
  )
}

function Timeline({ schedule, list, catalog, minutes }) {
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
          title={`${SLOT_NAMES[slots.length === 2 ? (i ? 2 : 0) : i]}: ${themeLabel(slots[i].theme, list)}`}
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
  const settings = sdk.useValue($settings)
  const list = sdk.useValue($themeList)
  const catalog = sdk.useValue($catalog)
  const current = sdk.useValue($themeName)
  const schedule = cleanSchedule(settings.schedule)
  const now = scheduleNow()
  const names = schedule.slots.length === 2 ? [SLOT_NAMES[0], SLOT_NAMES[2]] : SLOT_NAMES
  const themeOptions = [{ value: '', label: 'Keep the current theme' }, ...list.map(t => ({ value: t.name, label: t.label || t.name }))]
  const system = systemZone()
  const zoneOptions = [{ value: '', label: system ? `This computer (${system})` : 'This computer' }, ...zones().map(z => ({ value: z, label: z.replace(/_/g, ' ') }))]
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
    if (now.held) status = `Paused because you picked ${themeLabel(current, list)}. It picks up again at ${nextAt}.`
    else if (wanted) status = `${names[now.index]}: ${themeLabel(wanted, list)} until ${nextAt}.`
    else status = `${names[now.index]} keeps whatever theme is on until ${nextAt}.`
  }
  return (
    <div className="ae-sched">
      <sdk.ToggleRow
        checked={schedule.on}
        description="Switch themes on their own through the day, in your time zone. A reply in progress finishes first, then the scene dissolves into the next one. Picking a theme yourself pauses the schedule until the next change."
        label="Change theme by time of day"
        onChange={on => setSchedule({ on, hold: '' })}
      />
      {schedule.on ? (
        <div className="ae-sched-body">
          <Timeline catalog={catalog} list={list} minutes={now.minutes} schedule={schedule} />
          <div className="ae-sched-status">
            <span>{status}</span>
            {now.held ? (
              <sdk.Button onClick={() => resumeSchedule()} size="sm" variant="secondary">
                Resume now
              </sdk.Button>
            ) : null}
          </div>
          <sdk.ListRow
            action={
              <sdk.SegmentedControl onChange={setCount} options={COUNT_CHOICES} sizing="content" value={String(schedule.slots.length)} />
            }
            description="Two parts of the day, or three."
            title="Parts of the day"
          />
          {schedule.slots.map((slot, i) => (
            <div className="ae-sched-slot" key={`${i}-${schedule.slots.length}`}>
              <span className="ae-sched-swatch" style={{ background: swatch(slot.theme, list, catalog) }} />
              <span className="ae-sched-name">{names[i]}</span>
              <input
                aria-label={`${names[i]} starts at`}
                className="ae-select ae-time"
                onChange={event => minutesOf(event.target.value) >= 0 && setSlot(i, { at: event.target.value })}
                type="time"
                value={slot.at}
              />
              <Picker
                label={`${names[i]} theme`}
                onChange={value => setSlot(i, { theme: value === '__none' ? '' : value })}
                options={themeOptions}
                value={slot.theme}
              />
            </div>
          ))}
          <sdk.ListRow
            action={<Picker label="Time zone" onChange={value => setSchedule({ zone: value === '__none' ? '' : value })} options={zoneOptions} value={schedule.zone} />}
            description="Follows this computer's clock unless you pick a time zone."
            title="Time zone"
          />
        </div>
      ) : null}
    </div>
  )
}
