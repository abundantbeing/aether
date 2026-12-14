import { sdk } from '../sdk.js'

import { POINTER_CHOICES, POINTER_MODES, pointerChoice } from '../pointer.js'
import { $settings, reducedMotion, updateSettings } from '../state.js'
import { ScheduleSection } from './schedule.jsx'
import { Styles } from './styles.js'

const MOTION = [
  { id: 'full', label: 'Full' },
  { id: 'calm', label: 'Calm' },
  { id: 'still', label: 'Still' }
]

const STRENGTH = [
  { id: 'calm', label: 'Calm' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'vivid', label: 'Vivid' }
]

const LIVING_CHOICES = [
  { id: 'off', label: 'Off' },
  { id: 'ambient', label: 'Ambient' },
  { id: 'reactive', label: 'Reactive' }
]

const QUALITY = [
  { id: 'battery', label: 'Battery' },
  { id: 'balanced', label: 'Balanced' },
  { id: 'high', label: 'High' }
]

export function MotionControl({ compact = false }) {
  const settings = sdk.useValue($settings)
  return (
    <sdk.SegmentedControl
      onChange={motion => updateSettings({ motion })}
      options={MOTION}
      sizing={compact ? 'equal' : 'content'}
      value={settings.motion}
    />
  )
}

export function StrengthControl() {
  const settings = sdk.useValue($settings)
  return (
    <sdk.SegmentedControl
      onChange={strength => updateSettings({ strength })}
      options={STRENGTH}
      sizing="equal"
      value={settings.strength || 'balanced'}
    />
  )
}

// The app's own Select draws its list in the theme's colours. A native <select> list is drawn by the
// system, light even under a dark theme, so its options took the theme's light text on a white list
// and could not be read; it is kept only for a Desktop without the SDK Select, with its colours set.
function PointerSelect() {
  const settings = sdk.useValue($settings)
  const choice = pointerChoice(settings)
  const pick = id => updateSettings({ pointer: id !== 'off', pointerMode: id === 'off' ? settings.pointerMode || 'auto' : id })
  if (sdk.Select && sdk.SelectTrigger && sdk.SelectContent && sdk.SelectItem && sdk.SelectValue) {
    return (
      <sdk.Select onValueChange={pick} value={choice}>
        <sdk.SelectTrigger aria-label="Pointer reaction" className="ae-select-trigger">
          <sdk.SelectValue />
        </sdk.SelectTrigger>
        <sdk.SelectContent>
          {POINTER_CHOICES.map(c => (
            <sdk.SelectItem key={c.id} value={c.id}>
              {c.label}
            </sdk.SelectItem>
          ))}
        </sdk.SelectContent>
      </sdk.Select>
    )
  }
  return (
    <select aria-label="Pointer reaction" className="ae-select" onChange={event => pick(event.target.value)} value={choice}>
      {POINTER_CHOICES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
    </select>
  )
}

export function SettingsPage() {
  const settings = sdk.useValue($settings)
  const osReduced = reducedMotion()
  return (
    <div className="ae-settings">
      <Styles />
      <sdk.ListRow
        action={<MotionControl />}
        description="Full animates at the quality below. Calm is slower and lighter. Still paints one frame and stops."
        title="Motion"
      />
      <sdk.ListRow
        action={
          <sdk.SegmentedControl
            onChange={living => updateSettings({ living })}
            options={LIVING_CHOICES}
            sizing="content"
            value={settings.living || 'off'}
          />
        }
        description="Off keeps scenes exactly as they are. Ambient adds weather and follows your clock. Reactive also answers what Hermes is doing: a gust when you send, a surge while it thinks, a flare when the reply lands."
        title="Living scenes"
      />
      <sdk.ToggleRow
        checked={settings.touches !== false}
        description="Snow that piles up on the chat box, frost on the sidebar glass and icicles under the title bar, on themes that have them. Click the snow to knock it off, or swipe across it to wipe it clean."
        disabled={settings.living === 'off'}
        label="Snow and frost on the app"
        onChange={value => updateSettings({ touches: value })}
      />
      <sdk.ToggleRow
        checked={settings.seasonal !== false}
        description="From December to February, scenes that suit it get snow some days."
        disabled={settings.living === 'off'}
        label="Seasonal weather"
        onChange={value => updateSettings({ seasonal: value })}
      />
      <ScheduleSection />
      <sdk.ListRow
        action={
          <sdk.SegmentedControl
            onChange={strength => updateSettings({ strength })}
            options={STRENGTH}
            sizing="content"
            value={settings.strength || 'balanced'}
          />
        }
        description="Balanced keeps every theme's text contrast guarantee. Vivid lets more of the scene through, so text over the brightest spots (a moon, a sun) can be harder to read. Calm suits long reading."
        title="Scene strength"
      />
      <sdk.ToggleRow
        checked={settings.sidebarGlass !== false}
        description="Frosts the scene behind the sidebar so its text stays easy to read on bright themes. It follows Scene strength: thicker on Calm, clearer on Vivid."
        label="Frosted glass behind the sidebar"
        onChange={value => updateSettings({ sidebarGlass: value })}
      />
      <sdk.ToggleRow
        checked={settings.followReducedMotion}
        description={osReduced
          ? 'Your system asks for reduced motion, so scenes are held still.'
          : 'Hold scenes still whenever your system asks for reduced motion.'}
        label="Follow the system's reduced motion"
        onChange={value => updateSettings({ followReducedMotion: value })}
      />
      <sdk.ToggleRow
        checked={settings.pauseUnfocused}
        description="Scenes always sleep while Hermes is hidden or minimised. This also pauses them while another app has focus."
        label="Pause when Hermes is in the background"
        onChange={value => updateSettings({ pauseUnfocused: value })}
      />
      <sdk.ListRow
        action={<PointerSelect />}
        description={'How the scene reacts while your pointer moves, then settles when you stop to read. Auto picks one for each scene: ' +
          POINTER_MODES.map(m => `${m.label.toLowerCase()} (${m.note})`).join(', ') + '. Off keeps the scene still.'}
        title="Pointer reaction"
      />
      <sdk.ListRow
        action={
          <sdk.SegmentedControl
            onChange={quality => updateSettings({ quality })}
            options={QUALITY}
            sizing="content"
            value={settings.quality}
          />
        }
        description="Frame rate and render resolution for smooth scenes. Dithered and pixel scenes are crisp at every level."
        title="Quality"
      />
      <sdk.ToggleRow
        checked={settings.toast}
        description="A short notice with Undo when Hermes or /aether changes your theme."
        label="Announce theme changes"
        onChange={value => updateSettings({ toast: value })}
      />
      <sdk.ListRow
        action={
          <sdk.Button onClick={() => sdk.host.navigate('/aether')} size="sm" variant="secondary">
            Open gallery
          </sdk.Button>
        }
        description="Presets, themes Hermes made for you, themes from other creators you have installed, and a box to describe a new one."
        title="Theme gallery"
      />
    </div>
  )
}
