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
  const pick = id => updateSettings({ pointer: id !== 'off', pointerSet: true, pointerMode: id === 'off' ? settings.pointerMode || 'auto' : id })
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

const FLAKES = Array.from({ length: 10 }, (_, i) => <i key={i} />)

function Picture({ kind, pick }) {
  return (
    <span aria-hidden="true" className="ae-pic" data-kind={kind} data-pick={pick}>
      <span className="ae-pic-glow" />
      <span className="ae-pic-flakes">{FLAKES}</span>
      <span className="ae-pic-veil" />
      <span className="ae-pic-ring" />
      <span className="ae-pic-lines"><i /><i /></span>
    </span>
  )
}

function PictureChoice({ group, ids, value, onChange, bare = false }) {
  const tr = useT()
  return (
    <div className="ae-pick">
      <div>
        {bare ? null : <div className="ae-pick-title">{tr(`settings.${group}.title`)}</div>}
        <div className="ae-pick-desc">{tr(`settings.${group}.desc`)}</div>
      </div>
      <div aria-label={tr(`settings.${group}.title`)} className="ae-choices" role="radiogroup">
        {ids.map(id => (
          <button aria-checked={id === value} className="ae-choice" key={id} onClick={() => onChange(id)} role="radio" type="button">
            <Picture kind={group} pick={id} />
            <span>{tr(`settings.${group}.${id}`)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function GlassSlider({ id, settings }) {
  const tr = useT()
  const value = Math.round((typeof settings[id] === 'number' ? settings[id] : 1) * 100)
  return (
    <sdk.ListRow
      action={
        <label className="ae-glass-slider">
          <input
            aria-label={tr(`settings.${id}.label`)}
            className="ae-fin-range"
            max={200}
            min={0}
            onChange={event => updateSettings({ [id]: Number(event.target.value) / 100 })}
            onDoubleClick={() => updateSettings({ [id]: 1 })}
            step={5}
            type="range"
            value={value}
          />
          <span className="ae-fin-val">{value}%</span>
        </label>
      }
      description={tr(`settings.${id}.desc`)}
      title={tr(`settings.${id}.label`)}
    />
  )
}

function Section({ title, children }) {
  return (
    <section className="ae-sect">
      <h3 className="ae-sect-title">{title}</h3>
      {children}
    </section>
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
        action={
          <sdk.Button onClick={() => sdk.host.navigate('/aether')} size="sm">
            {tr('settings.gallery.open')}
          </sdk.Button>
        }
        description={tr('settings.gallery.desc')}
        title={tr('settings.gallery.title')}
      />
      <Section title={tr('settings.section.look')}>
        <PictureChoice group="motion" ids={MOTION} onChange={motion => updateSettings({ motion })} value={settings.motion} />
        <PictureChoice
          group="strength"
          ids={STRENGTH}
          onChange={strength => updateSettings({ strength })}
          value={settings.strength || 'balanced'}
        />
        <sdk.ToggleRow
          checked={settings.sidebarGlass !== false}
          description={tr('settings.glass.desc')}
          label={tr('settings.glass.label')}
          onChange={value => updateSettings({ sidebarGlass: value })}
        />
        {settings.sidebarGlass !== false ? (
          <>
            <GlassSlider id="glassTint" settings={settings} />
            <GlassSlider id="glassBlur" settings={settings} />
            <GlassSlider id="glassShine" settings={settings} />
          </>
        ) : null}
        <sdk.ToggleRow
          checked={settings.touches !== false}
          description={tr('settings.touches.desc')}
          label={tr('settings.touches.label')}
          onChange={value => updateSettings({ touches: value })}
        />
        <sdk.ToggleRow
          checked={settings.chatSnowAll === true}
          description={tr('settings.chatSnow.desc')}
          label={tr('settings.chatSnow.label')}
          onChange={value => updateSettings({ chatSnowAll: value })}
        />
        <sdk.ToggleRow
          checked={settings.frostAll === true}
          description={tr('settings.frostAll.desc')}
          label={tr('settings.frostAll.label')}
          onChange={value => updateSettings({ frostAll: value })}
        />
      </Section>
      <Section title={tr('settings.living.title')}>
        <PictureChoice
          bare
          group="living"
          ids={LIVING_CHOICES}
          onChange={living => updateSettings({ living, livingSet: true })}
          value={settings.living || 'off'}
        />
        <sdk.ToggleRow
          checked={settings.seasonal !== false}
          description={tr('settings.seasonal.desc')}
          disabled={settings.living === 'off'}
          label={tr('settings.seasonal.label')}
          onChange={value => updateSettings({ seasonal: value })}
        />
        <ScheduleSection />
      </Section>
      <Section title={tr('settings.section.speed')}>
        <PictureChoice group="quality" ids={QUALITY} onChange={quality => updateSettings({ quality })} value={settings.quality} />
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
      </Section>
      <Section title={tr('settings.section.more')}>
        <sdk.ListRow
          action={<PointerSelect />}
          description={tr('settings.pointer.desc', {
            modes: POINTER_MODES.map(m => tr('settings.pointer.mode', { name: tr(`settings.pointer.${m.id}`), note: tr(`settings.pointer.${m.id}Note`) })).join(', ')
          })}
          title={tr('settings.pointer.title')}
        />
        <sdk.ToggleRow
          checked={settings.toast}
          description={tr('settings.toast.desc')}
          label={tr('settings.toast.label')}
          onChange={value => updateSettings({ toast: value })}
        />
      </Section>
    </div>
  )
}
