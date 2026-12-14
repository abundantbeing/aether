import { sdk } from '../sdk.js'
import { useT } from '../i18n.js'
import { $catalog, $settings, $themeList, $themeName } from '../state.js'
import { SLOT_NAMES, cleanSchedule, formatMinutes, minutesOf, resumeSchedule, scheduleNow, setSchedule } from '../schedule.js'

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
  const list = sdk.useValue($themeList)
  const catalog = sdk.useValue($catalog)
  const current = sdk.useValue($themeName)
  const schedule = cleanSchedule(settings.schedule)
  const now = scheduleNow()
  const names = (schedule.slots.length === 2 ? [SLOT_NAMES[0], SLOT_NAMES[2]] : SLOT_NAMES).map(name => partName(tr, name))
  const themeOptions = [{ value: '', label: tr('schedule.keep') }, ...list.map(t => ({ value: t.name, label: t.label || t.name }))]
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
              <input
                aria-label={tr('schedule.startsAt', { part: names[i] })}
                className="ae-select ae-time"
                onChange={event => minutesOf(event.target.value) >= 0 && setSlot(i, { at: event.target.value })}
                type="time"
                value={slot.at}
              />
              <Picker
                label={tr('schedule.themeOf', { part: names[i] })}
                onChange={value => setSlot(i, { theme: value === '__none' ? '' : value })}
                options={themeOptions}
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
