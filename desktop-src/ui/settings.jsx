import { sdk } from '../sdk.js'
import { useT } from '../i18n.js'

import { POINTER_CHOICES, POINTER_MODES, pointerChoice } from '../pointer.js'
import { $settings, reducedMotion, updateSettings } from '../state.js'
import { ScheduleSection } from './schedule.jsx'
import { Styles } from './styles.js'

const MOTION = ['full', 'calm', 'still']

const STRENGTH = ['calm', 'balanced', 'vivid']

const LIVING_CHOICES = ['off', 'ambient', 'reactive']

const QUALITY = ['battery', 'balanced', 'high']

const choices = (tr, group, ids) => ids.map(id => ({ id, label: tr(`settings.${group}.${id}`) }))

export function MotionControl({ compact = false }) {
  const tr = useT()
  const settings = sdk.useValue($settings)
  return (
    <sdk.SegmentedControl
      onChange={motion => updateSettings({ motion })}
      options={choices(tr, 'motion', MOTION)}
      sizing={compact ? 'equal' : 'content'}
      value={settings.motion}
    />
  )
}

export function StrengthControl() {
  const tr = useT()
  const settings = sdk.useValue($settings)
  return (
    <sdk.SegmentedControl
      onChange={strength => updateSettings({ strength })}
      options={choices(tr, 'strength', STRENGTH)}
      sizing="equal"
      value={settings.strength || 'balanced'}
    />
  )
}

// The app's own Select draws its list in the theme's colours. A native <select> list is drawn by the
// system, light even under a dark theme, so its options took the theme's light text on a white list
// and could not be read; it is kept only for a Desktop without the SDK Select, with its colours set.
function PointerSelect() {
  const tr = useT()
  const settings = sdk.useValue($settings)
  const choice = pointerChoice(settings)
  const pick = id => updateSettings({ pointer: id !== 'off', pointerMode: id === 'off' ? settings.pointerMode || 'auto' : id })
  if (sdk.Select && sdk.SelectTrigger && sdk.SelectContent && sdk.SelectItem && sdk.SelectValue) {
    return (
      <sdk.Select onValueChange={pick} value={choice}>
        <sdk.SelectTrigger aria-label={tr('settings.pointer.title')} className="ae-select-trigger">
          <sdk.SelectValue />
        </sdk.SelectTrigger>
        <sdk.SelectContent>
          {POINTER_CHOICES.map(c => (
            <sdk.SelectItem key={c.id} value={c.id}>
              {tr(`settings.pointer.${c.id}`)}
            </sdk.SelectItem>
          ))}
        </sdk.SelectContent>
      </sdk.Select>
    )
  }
  return (
    <select aria-label={tr('settings.pointer.title')} className="ae-select" onChange={event => pick(event.target.value)} value={choice}>
      {POINTER_CHOICES.map(c => <option key={c.id} value={c.id}>{tr(`settings.pointer.${c.id}`)}</option>)}
    </select>
  )
}

export function SettingsPage() {
  const tr = useT()
  const settings = sdk.useValue($settings)
  const osReduced = reducedMotion()
  return (
    <div className="ae-settings">
      <Styles />
      <sdk.ListRow
        action={<MotionControl />}
        description={tr('settings.motion.desc')}
        title={tr('settings.motion.title')}
      />
      <sdk.ListRow
        action={
          <sdk.SegmentedControl
            onChange={living => updateSettings({ living })}
            options={choices(tr, 'living', LIVING_CHOICES)}
            sizing="content"
            value={settings.living || 'off'}
          />
        }
        description={tr('settings.living.desc')}
        title={tr('settings.living.title')}
      />
      <sdk.ToggleRow
        checked={settings.touches !== false}
        description={tr('settings.touches.desc')}
        disabled={settings.living === 'off'}
        label={tr('settings.touches.label')}
        onChange={value => updateSettings({ touches: value })}
      />
      <sdk.ToggleRow
        checked={settings.seasonal !== false}
        description={tr('settings.seasonal.desc')}
        disabled={settings.living === 'off'}
        label={tr('settings.seasonal.label')}
        onChange={value => updateSettings({ seasonal: value })}
      />
      <ScheduleSection />
      <sdk.ListRow
        action={
          <sdk.SegmentedControl
            onChange={strength => updateSettings({ strength })}
            options={choices(tr, 'strength', STRENGTH)}
            sizing="content"
            value={settings.strength || 'balanced'}
          />
        }
        description={tr('settings.strength.desc')}
        title={tr('settings.strength.title')}
      />
      <sdk.ToggleRow
        checked={settings.sidebarGlass !== false}
        description={tr('settings.glass.desc')}
        label={tr('settings.glass.label')}
        onChange={value => updateSettings({ sidebarGlass: value })}
      />
      <sdk.ToggleRow
        checked={settings.followReducedMotion}
        description={tr(osReduced ? 'settings.reduced.on' : 'settings.reduced.off')}
        label={tr('settings.reduced.label')}
        onChange={value => updateSettings({ followReducedMotion: value })}
      />
      <sdk.ToggleRow
        checked={settings.pauseUnfocused}
        description={tr('settings.pause.desc')}
        label={tr('settings.pause.label')}
        onChange={value => updateSettings({ pauseUnfocused: value })}
      />
      <sdk.ListRow
        action={<PointerSelect />}
        description={tr('settings.pointer.desc', {
          modes: POINTER_MODES.map(m => tr('settings.pointer.mode', { name: tr(`settings.pointer.${m.id}`), note: tr(`settings.pointer.${m.id}Note`) })).join(', ')
        })}
        title={tr('settings.pointer.title')}
      />
      <sdk.ListRow
        action={
          <sdk.SegmentedControl
            onChange={quality => updateSettings({ quality })}
            options={choices(tr, 'quality', QUALITY)}
            sizing="content"
            value={settings.quality}
          />
        }
        description={tr('settings.quality.desc')}
        title={tr('settings.quality.title')}
      />
      <sdk.ToggleRow
        checked={settings.toast}
        description={tr('settings.toast.desc')}
        label={tr('settings.toast.label')}
        onChange={value => updateSettings({ toast: value })}
      />
      <sdk.ListRow
        action={
          <sdk.Button onClick={() => sdk.host.navigate('/aether')} size="sm" variant="secondary">
            {tr('settings.gallery.open')}
          </sdk.Button>
        }
        description={tr('settings.gallery.desc')}
        title={tr('settings.gallery.title')}
      />
    </div>
  )
}
