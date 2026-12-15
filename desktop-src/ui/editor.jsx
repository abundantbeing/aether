// The editor: change the colours and the finish of any preset or saved theme. The scene preview follows
// every change at once; the agent half normalizes the result as you go (derived palette, readability
// floor, the glass measured again for the finish) and says in words what it had to move. Randomize
// gives the colours new hues from one colour harmony while keeping the theme's lightness and vividness.
// Saving a preset makes "<Preset> (custom)", or "<Preset>, <finish>" when only the finish changed;
// saving a theme of your own updates it under its own name. Without the agent half nothing can be
// saved, so the editor says so; every colour can still be tried.

import { sdk } from '../sdk.js'
import { useT } from '../i18n.js'
import { useEffect, useMemo, useRef, useState } from 'react'

import { randomHarmony } from '../harmony.js'
import { FINISHES } from '../presets.generated.js'
import { $agentHalf, $catalog, $editing, $settings, closeEditor, updateThemeSettings } from '../state.js'
import { later, previewColours, saveColours, sync } from '../sync.js'
import { allowedWeather } from '../weather.js'
import { ColourButton, ColourTile, Picker } from './controls.jsx'
import { ScenePreview } from './preview.jsx'
import { Styles } from './styles.js'

const MAX_STOPS = 5
const MIN_STOPS = 2
const PICKER_ORDER = ['none', 'dither', 'halftone', 'ascii', 'braille', 'pixel', 'crt', 'scanlines', 'glitch', 'grain']
const SIZED = new Set(['dither', 'pixel', 'halftone', 'ascii', 'braille', 'scanlines', 'crt'])
const PATTERNS = ['bayer2', 'bayer4', 'bayer8', 'noise']
const FINISH_BY_STYLE = Object.fromEntries(FINISHES.map(f => [f.style, f]))

function startingColours(record) {
  const c = record.theme.colors
  return { background: c.background, accent: c.primary, foreground: c.foreground, stops: [...record.scene.colors] }
}

function startingFinish(record) {
  const f = record.scene.finish || {}
  return { style: f.style || 'none', pixel: f.pixel || 2, pattern: f.pattern || 'bayer4' }
}

const sameFinish = (a, b) => a.style === b.style && a.pixel === b.pixel && a.pattern === b.pattern

function autoLabel(record, coloursChanged, finishChanged, style, tr) {
  if (record.source !== 'preset') return record.label
  if (finishChanged && !coloursChanged) return tr('editor.withFinish', { name: record.label, finish: tr(`editor.finishWords.${style}`) })
  return tr('editor.custom', { name: record.label })
}

function Finish({ finish, onChange, start }) {
  const tr = useT()
  const pick = style => {
    if (style === finish.style) return
    if (style === start.style) onChange(start)
    else onChange({ style, pixel: (FINISH_BY_STYLE[style] || {}).pixel || 2, pattern: 'bayer4' })
  }
  const styles = PICKER_ORDER.filter(style => FINISH_BY_STYLE[style]).map(style => ({ value: style, label: tr(`editor.finishes.${style}`) }))
  return (
    <section className="ae-ed-sec">
      <div className="ae-ed-head">
        <span className="ae-ed-legend">{tr('editor.finish')}</span>
      </div>
      <div className="ae-ed-finish">
        <Picker className="ae-ed-style" label={tr('editor.finish')} onChange={pick} options={styles} value={finish.style} />
        {SIZED.has(finish.style) ? (
          <label className="ae-ed-size">
            <span>{tr('editor.size')}</span>
            <input
              aria-label={tr('editor.finishSize')}
              className="ae-fin-range"
              max={24}
              min={1}
              onChange={event => onChange({ ...finish, pixel: Number(event.target.value) })}
              step={1}
              type="range"
              value={finish.pixel}
            />
            <span className="ae-fin-val">{finish.pixel}px</span>
          </label>
        ) : null}
        {finish.style === 'dither' ? (
          <Picker
            className="ae-ed-pattern"
            label={tr('editor.ditherPattern')}
            onChange={id => onChange({ ...finish, pattern: id })}
            options={PATTERNS.map(id => ({ value: id, label: tr(`editor.patterns.${id}`) }))}
            value={finish.pattern}
          />
        ) : null}
      </div>
      <div className="ae-ed-hint">{tr(`editor.finishNotes.${finish.style}`)}</div>
    </section>
  )
}

function SwitchRow({ checked, label, onChange, title }) {
  return (
    <label className="ae-ed-switch" title={title}>
      <span>{label}</span>
      {sdk.Switch ? (
        <sdk.Switch checked={checked} onCheckedChange={onChange} size="xs" />
      ) : (
        <input checked={checked} onChange={event => onChange(event.target.checked)} type="checkbox" />
      )}
    </label>
  )
}

function Extras({ base }) {
  const tr = useT()
  const settings = sdk.useValue($settings)
  const own = (settings.perTheme && settings.perTheme[base.slug]) || {}
  const set = patch => updateThemeSettings(base.slug, patch)
  const weathers = allowedWeather(base.scene)
  const snowy = Boolean(base.scene.touches) || weathers.includes('snow')
  const ownSnow = (base.scene.touches && base.scene.touches.chatbox_snow !== false) || weathers.includes('snow')
  const chatSnow = typeof own.chatSnow === 'boolean' ? own.chatSnow : settings.chatSnowAll === true || (ownSnow && own.touches !== false && settings.touches !== false)
  const ownFrost = Boolean(base.scene.touches && base.scene.touches.frost)
  const frost = typeof own.frost === 'boolean' ? own.frost : settings.frostAll === true || (ownFrost && own.touches !== false && settings.touches !== false)
  return (
    <section className="ae-ed-sec">
      <div className="ae-ed-head">
        <span className="ae-ed-legend">{tr('editor.extras')}</span>
        <span className="ae-ed-hint">{tr('editor.extrasNote')}</span>
      </div>
      <div className="ae-ed-switches">
        {snowy ? <SwitchRow checked={own.touches !== false} label={tr('editor.extraSnow')} onChange={value => set({ touches: value })} /> : null}
        <SwitchRow checked={chatSnow} label={tr('editor.extraChatSnow')} onChange={value => set({ chatSnow: value })} />
        <SwitchRow checked={frost} label={tr('editor.extraFrost')} onChange={value => set({ frost: value })} />
        {weathers.length > 1 ? <SwitchRow checked={own.weather !== false} label={tr('editor.extraWeather')} onChange={value => set({ weather: value })} /> : null}
        <SwitchRow
          checked={own.reactions !== false}
          label={tr('editor.extraReactions')}
          onChange={value => set({ reactions: value })}
          title={tr('editor.extraReactionsNote')}
        />
      </div>
    </section>
  )
}

function Editor({ base }) {
  const tr = useT()
  const agent = sdk.useValue($agentHalf)
  const start = useMemo(() => startingColours(base), [base])
  const startFinish = useMemo(() => startingFinish(base), [base])
  const [colours, setColours] = useState(start)
  const [finish, setFinish] = useState(startFinish)
  const [textChosen, setTextChosen] = useState(false)
  const [label, setLabel] = useState(null) // null: named automatically from what changed
  const [harmony, setHarmony] = useState('')
  const [result, setResult] = useState(null)
  const [status, setStatus] = useState('checking') // checking | ready | saving | unavailable | error
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const ticket = useRef(0)

  const coloursChanged = textChosen || JSON.stringify(colours) !== JSON.stringify(start)
  const finishChanged = !sameFinish(finish, startFinish)
  const name = label ?? autoLabel(base, coloursChanged, finishChanged, finish.style, tr)

  const params = useMemo(() => {
    const out = { base: base.slug, background: colours.background, accent: colours.accent, scene_colors: colours.stops }
    if (name.trim()) out.label = name.trim()
    if (textChosen) out.foreground = colours.foreground
    if (finishChanged) out.finish = { ...finish }
    return out
  }, [base, colours, name, textChosen, finish, finishChanged])
  const key = JSON.stringify(params)
  const offline = status === 'unavailable' || agent === false

  useEffect(() => {
    if (agent === false) {
      setStatus('unavailable')
      sync()
      return undefined
    }
    const mine = ++ticket.current
    setStatus(current => (current === 'unavailable' ? current : 'checking'))
    return later(async () => {
      try {
        const out = await previewColours(params)
        if (mine !== ticket.current) return
        if (out && out.ok) {
          setResult({ key, ...out })
          setError('')
          setStatus('ready')
        } else {
          setError((out && out.error) || tr('editor.checkFailed'))
          setStatus('error')
        }
      } catch {
        if (mine !== ticket.current) return
        setStatus('unavailable')
        later(() => setAttempt(n => n + 1), 2000)
      }
    }, 220)
  }, [agent, key, attempt]) // keyed on the params' content, not the object, so a re-render never re-asks

  // The scene follows the swatches at once; the palette and glass follow the agent half's answer
  // for exactly these colours, and until it lands, the closest approximation.
  const fresh = result && result.key === key ? result.record : null
  const draft = useMemo(() => {
    if (fresh) return fresh
    const known = (result && result.record) || base
    const colors = { ...known.theme.colors, background: colours.background, primary: colours.accent }
    if (textChosen) colors.foreground = colours.foreground
    const levels = finish.style === startFinish.style ? (base.scene.finish || {}).levels || 0 : 0
    const sceneFinish = finishChanged ? { ...(base.scene.finish || {}), ...finish, levels } : base.scene.finish
    return {
      ...base,
      theme: { ...base.theme, colors },
      scene: { ...base.scene, glass: known.scene.glass, colors: colours.stops, finish: sceneFinish }
    }
  }, [fresh, result, base, colours, textChosen, finish, finishChanged, startFinish])

  const set = patch => {
    setHarmony('')
    setColours(current => ({ ...current, ...patch }))
  }
  // Always from the theme as it opened, so repeated rolls never drift from its lightness and vividness.
  const randomize = () => {
    const roll = randomHarmony({ background: start.background, accent: start.accent, stops: start.stops })
    setColours(current => ({ ...current, background: roll.background, accent: roll.accent, stops: roll.stops }))
    setTextChosen(false)
    setHarmony(tr('editor.harmonyNote', { harmony: tr(`editor.harmonies.${roll.harmony}`), hue: tr(`editor.hues.${roll.hue}`) }))
  }
  const setStop = (index, hex) => set({ stops: colours.stops.map((stop, i) => (i === index ? hex : stop)) })
  const removeStop = index => set({ stops: colours.stops.filter((_, i) => i !== index) })
  const addStop = () => set({ stops: [...colours.stops, colours.stops[colours.stops.length - 1]] })
  const reset = () => {
    setColours(start)
    setFinish(startFinish)
    setTextChosen(false)
    setLabel(null)
    setHarmony('')
  }
  const save = async () => {
    setStatus('saving')
    try {
      const out = await saveColours(params)
      if (out && out.ok) closeEditor()
      else {
        setError((out && out.error) || tr('editor.saveFailed'))
        setStatus('error')
      }
    } catch {
      setStatus('unavailable')
      later(() => setAttempt(n => n + 1), 2000)
    }
  }

  const notes = (fresh && result.notes) || []
  const changed = coloursChanged || finishChanged || label !== null
  const updating = Boolean(fresh && result.replaces)
  const banner = offline ? tr('editor.needsAgent') : null

  return (
    <sdk.DialogContent
      banner={banner}
      bannerTone="warn"
      className="ae-ed-dialog"
      fitContent
      onOpenAutoFocus={event => event.preventDefault()}
    >
      <Styles />
      <sdk.DialogHeader>
        <sdk.DialogTitle>{tr('editor.title', { name: base.label })}</sdk.DialogTitle>
        <sdk.DialogDescription>
          {tr('editor.desc')}
        </sdk.DialogDescription>
      </sdk.DialogHeader>
      <div className="ae-ed">
        <div className="ae-ed-side">
          <ScenePreview animate record={draft} />
          <div aria-live="polite" className="ae-ed-notes">
            {harmony ? (
              <div className="ae-ed-note" data-tone="quiet">
                {harmony}
              </div>
            ) : null}
            {status === 'error' ? (
              <div className="ae-ed-note" data-tone="error" role="alert">
                {error}
              </div>
            ) : notes.length ? (
              notes.map(note => (
                <div className="ae-ed-note" key={note} title={note}>
                  {note}
                </div>
              ))
            ) : status === 'ready' ? (
              <div className="ae-ed-note" data-tone="ok">
                {tr('editor.readable')}
              </div>
            ) : status === 'checking' && !offline ? (
              <div className="ae-ed-note" data-tone="quiet">
                {tr('editor.checking')}
              </div>
            ) : null}
          </div>
          <Extras base={base} />
        </div>
        <div className="ae-ed-fields">
          <label className="ae-ed-name">
            <span className="ae-ed-legend">{tr('editor.name')}</span>
            <sdk.Input maxLength={40} onChange={event => setLabel(event.target.value)} value={name} />
          </label>
          <section className="ae-ed-sec">
            <div className="ae-ed-head">
              <span className="ae-ed-legend">{tr('editor.theme')}</span>
              <sdk.Button className="ae-ed-roll" onClick={randomize} size="xs" title={tr('editor.rollTitle', { name: base.label })} variant="ghost">
                <sdk.Codicon name="sparkle" /> {tr('editor.roll')}
              </sdk.Button>
            </div>
            <div className="ae-tiles">
              <ColourTile label={tr('editor.background')} onChange={hex => set({ background: hex })} value={colours.background} />
              <ColourTile label={tr('editor.accent')} onChange={hex => set({ accent: hex })} value={colours.accent} />
              <ColourTile
                label={tr(textChosen ? 'editor.text' : 'editor.textAuto')}
                onChange={hex => {
                  setTextChosen(true)
                  set({ foreground: hex })
                }}
                value={(fresh && fresh.theme.colors.foreground) || colours.foreground}
              />
            </div>
          </section>
          <section className="ae-ed-sec">
            <div className="ae-ed-head">
              <span className="ae-ed-legend">{tr('editor.scene')}</span>
            </div>
            <div className="ae-strip-row">
              <div className="ae-strip">
              {colours.stops.map((stop, i) => {
                const stopLabel = tr('editor.sceneColour', { n: i + 1 })
                return (
                  <ColourButton
                    className="ae-strip-seg"
                    key={i}
                    label={stopLabel}
                    onChange={hex => setStop(i, hex)}
                    onRemove={colours.stops.length > MIN_STOPS ? () => removeStop(i) : null}
                    removeLabel={tr('editor.remove', { label: stopLabel })}
                    value={stop}
                  >
                    <span style={{ backgroundColor: stop }} />
                  </ColourButton>
                )
              })}
              </div>
              {colours.stops.length < MAX_STOPS ? (
                <button aria-label={tr('editor.addScene')} className="ae-strip-add" onClick={addStop} title={tr('editor.addScene')} type="button">
                  <sdk.Codicon name="add" />
                </button>
              ) : null}
            </div>
          </section>
          <Finish finish={finish} onChange={setFinish} start={startFinish} />
        </div>
      </div>
      <sdk.DialogFooter className="ae-ed-foot">
        <sdk.Button className="ae-ed-reset" disabled={!changed} onClick={reset} variant="ghost">
          {tr('editor.reset')}
        </sdk.Button>
        <sdk.Button onClick={() => closeEditor()} variant="secondary">
          {tr('common.cancel')}
        </sdk.Button>
        <sdk.Button disabled={offline || status === 'saving' || status === 'error'} onClick={save}>
          {tr(status === 'saving' ? 'editor.saving' : updating ? 'editor.update' : 'editor.save')}
        </sdk.Button>
      </sdk.DialogFooter>
    </sdk.DialogContent>
  )
}

/** Mounted once, in the permanent title-bar slot, so the editor opens from the gallery or the chip alike. */
export function EditorHost() {
  const slug = sdk.useValue($editing)
  const catalog = sdk.useValue($catalog)
  const base = slug ? catalog[slug] : null
  if (!sdk.Dialog || !sdk.DialogContent) return null
  return (
    <sdk.Dialog onOpenChange={open => (open ? null : closeEditor())} open={Boolean(base)}>
      {base ? <Editor base={base} key={base.slug} /> : null}
    </sdk.Dialog>
  )
}
