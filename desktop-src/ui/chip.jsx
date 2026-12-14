// A status-bar chip that exists only while an Aether theme is on: the theme's name with a slow
// breathing dot; click for motion controls, the colour editor, the gallery and off.

import { useState } from 'react'

import { sdk } from '../sdk.js'
import { describe, useT } from '../i18n.js'

import { $active, $settings, openEditor } from '../state.js'
import { openSettings, turnOff } from '../sync.js'
import { MotionControl, StrengthControl } from './settings.jsx'
import { Styles } from './styles.js'
import { SLOT_NAMES, formatMinutes, resumeSchedule, scheduleNow } from '../schedule.js'

function ScheduleLine({ settings, onResume }) {
  const tr = useT()
  if (!settings.schedule || !settings.schedule.on) return null
  const now = scheduleNow()
  const names = (now.schedule.slots.length === 2 ? [SLOT_NAMES[0], SLOT_NAMES[2]] : SLOT_NAMES).map(part => tr(`parts.${part.toLowerCase()}`))
  const next = names[(now.index + 1) % names.length]
  return (
    <div className="ae-pop-sched">
      <sdk.Codicon name="clock" />
      <span>{now.held ? tr('chip.paused', { time: formatMinutes(now.end) }) : tr('chip.next', { part: next, time: formatMinutes(now.end) })}</span>
      {now.held ? (
        <sdk.Button onClick={onResume} size="sm" variant="ghost">
          {tr('common.resume')}
        </sdk.Button>
      ) : null}
    </div>
  )
}

export function StatusChip() {
  const tr = useT()
  const active = sdk.useValue($active)
  const settings = sdk.useValue($settings)
  // controlled, so choosing an action closes the menu instead of leaving it over the gallery or the editor
  const [open, setOpen] = useState(false)
  if (!active) return null
  const run = fn => () => {
    setOpen(false)
    fn()
  }
  return (
    <sdk.Popover onOpenChange={setOpen} open={open}>
      <sdk.PopoverTrigger asChild>
        <button aria-label={tr('chip.aria', { name: active.label })} className="ae-chip" type="button">
          <Styles />
          <span className="ae-dot" data-on="" />
          {active.label}
        </button>
      </sdk.PopoverTrigger>
      <sdk.PopoverContent align="end" side="top">
        <div className="ae-pop">
          <div className="ae-pop-title">{active.label}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--ui-text-secondary)' }}>{describe(active, tr)}</div>
          <MotionControl compact />
          <StrengthControl />
          <ScheduleLine settings={settings} onResume={run(resumeSchedule)} />
          <div style={{ display: 'flex', gap: 6 }}>
            <sdk.Button onClick={run(() => openEditor(active.slug))} size="sm" variant="secondary">
              {tr('common.customise')}
            </sdk.Button>
            <sdk.Button onClick={run(() => sdk.host.navigate('/aether'))} size="sm" variant="secondary">
              {tr('common.gallery')}
            </sdk.Button>
            <sdk.Button onClick={run(() => turnOff())} size="sm" variant="ghost">
              {tr('common.off')}
            </sdk.Button>
          </div>
          <sdk.Button className="ae-pop-settings" onClick={run(openSettings)} size="sm" variant="ghost">
            <sdk.Codicon name="settings-gear" /> {tr('chip.allSettings')}
          </sdk.Button>
        </div>
      </sdk.PopoverContent>
    </sdk.Popover>
  )
}
