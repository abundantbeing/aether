import { sdk } from '../sdk.js'
import { describe, t, useT } from '../i18n.js'
import { useMemo, useState } from 'react'

import { PRESETS } from '../presets.generated.js'
import { $communityThemes, deleteRecolour, openCreator, openRecolour, switchTo } from '../community.js'
import { slugIn } from '../names.js'
import { $agentHalf, $catalog, $paintedName, $saved, $themeName, openEditor } from '../state.js'
import { applyRecord, deleteSaved, later, openSettings, turnOff } from '../sync.js'
import { ScenePreview } from './preview.jsx'
import { Styles } from './styles.js'

const WINTER = PRESETS.filter(record => record.collection === 'winter')
const YEAR_ROUND = PRESETS.filter(record => record.collection !== 'winter')

const IDEAS = ['sunset', 'terminal', 'space', 'gold', 'tokyo', 'forest']

export function askHermes(text) {
  const want = String(text || '').trim()
  if (!want) return false
  const prompt = t('prompt.make', { want })
  // A chat already visible beside the gallery takes it directly.
  if (sdk.host.composer.submit(null, prompt)) return true
  // Otherwise open a fresh chat and hand it the request once its composer is mounted.
  sdk.host.newChat()
  let tries = 0
  const attempt = () => {
    if (sdk.host.composer.submit(null, prompt)) return
    if (++tries < 16) {
      later(attempt, 150)
      return
    }
    if (sdk.host.composer.setDraft) sdk.host.composer.setDraft(null, prompt)
    sdk.host.notify({ kind: 'info', title: 'Aether', message: t('notice.inComposer') })
  }
  later(attempt, 150)
  return true
}

function ThemeCard({ record, active, onDelete }) {
  const tr = useT()
  const [hover, setHover] = useState(false)
  const scene = record.scene
  return (
    <div
      className="ae-cardwrap"
      onBlur={() => setHover(false)}
      onFocus={() => setHover(true)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <button
        aria-pressed={active}
        className="ae-card"
        data-active={active ? '' : undefined}
        onClick={() => applyRecord(record, { origin: 'user' })}
        title={tr('gallery.applyTitle', { name: record.label })}
        type="button"
      >
        <ScenePreview animate={hover || active} record={record} />
        <div className="ae-card-body">
          <div className="ae-card-title">
            {sdk.DecodeText ? <sdk.DecodeText active={hover} key={hover ? 'on' : 'off'} text={record.label} /> : <span>{record.label}</span>}
            {active ? <span className="ae-on">{tr('common.on')}</span> : null}
          </div>
          <div className="ae-card-desc">{describe(record, tr)}</div>
          <div className="ae-tags">
            <span className="ae-tag">{scene.engine}</span>
            {scene.finish.style !== 'none' ? <span className="ae-tag">{scene.finish.style}</span> : null}
            <span className="ae-tag">{record.appearance}</span>
          </div>
        </div>
      </button>
      <div className="ae-card-actions">
        <button aria-label={tr('gallery.customiseAria', { name: record.label })} className="ae-act" onClick={() => openEditor(record.slug)} title={tr('gallery.customiseTitle')} type="button">
          <sdk.Codicon name="symbol-color" />
        </button>
        {onDelete ? (
          <button aria-label={tr('gallery.deleteAria', { name: record.label })} className="ae-act" onClick={() => onDelete(record)} title={tr('common.delete')} type="button">
            <sdk.Codicon name="close" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

/** A theme from another creator's plugin: their picture, their name, one click to switch to it. */
function CommunityCard({ entry, active, current }) {
  const tr = useT()
  const { name, label, description, plugin, hex, mine } = entry
  const by = plugin.author || plugin.name
  return (
    <div className="ae-cardwrap">
      <button
        aria-pressed={active}
        className="ae-card"
        data-active={active ? '' : undefined}
        onClick={() => switchTo(name)}
        title={tr('gallery.switchTo', { name: label })}
        type="button"
      >
        <div className="ae-shot">
          {plugin.image ? <img alt="" draggable={false} src={plugin.image} /> : <span className="ae-shot-mark">{label.slice(0, 1)}</span>}
          {hex ? (
            <span className="ae-shot-accent">
              <span className="ae-shot-dot" style={{ background: hex }} />
              {tr('gallery.yourAccent')}
            </span>
          ) : null}
        </div>
        <div className="ae-card-body">
          <div className="ae-card-title">
            <span>{label}</span>
            {active ? <span className="ae-on">{tr('common.on')}</span> : null}
          </div>
          <div className="ae-card-by">
            {tr(hex ? (mine ? 'gallery.byRecolouredYou' : 'gallery.byRecoloured') : 'gallery.by', { name: by })}
          </div>
          <div className="ae-card-desc">{description}</div>
        </div>
      </button>
      <div className="ae-card-actions">
        <button
          aria-label={tr('gallery.recolourAria', { name: label })}
          className="ae-act"
          onClick={() => openRecolour(entry.base || name, hex || null)}
          title={tr('gallery.recolourTitle')}
          type="button"
        >
          <sdk.Codicon name="symbol-color" />
        </button>
        {plugin.repo ? (
          <button
            aria-label={tr('gallery.pageAria', { by, plugin: plugin.name })}
            className="ae-act"
            onClick={() => openCreator(plugin.repo)}
            title={tr('gallery.pageTitle', { by })}
            type="button"
          >
            <sdk.Codicon name="link-external" />
          </button>
        ) : null}
        {mine ? (
          <button aria-label={tr('gallery.deleteAria', { name: label })} className="ae-act" onClick={() => deleteRecolour(name, current)} title={tr('gallery.deleteRecolour')} type="button">
            <sdk.Codicon name="close" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

function Ask() {
  const tr = useT()
  const [text, setText] = useState('')
  const agent = sdk.useValue($agentHalf)
  const submit = value => {
    if (askHermes(value)) setText('')
  }
  return (
    <div className="ae-ask">
      <div className="ae-ask-row">
        <sdk.Textarea
          aria-label={tr('gallery.describe')}
          onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              submit(text)
            }
          }}
          placeholder={tr('gallery.placeholder')}
          rows={1}
          value={text}
        />
        <sdk.Button disabled={!text.trim()} onClick={() => submit(text)}>
          {tr('gallery.make')}
        </sdk.Button>
      </div>
      <div className="ae-ideas">
        {IDEAS.map(id => tr(`gallery.ideas.${id}`)).map(idea => (
          <button className="ae-idea" key={idea} onClick={() => submit(idea)} type="button">
            {idea}
          </button>
        ))}
      </div>
      {agent === false ? (
        <div className="ae-empty">
          {tr('gallery.noAgent')}
        </div>
      ) : null}
    </div>
  )
}

export function Gallery() {
  const tr = useT()
  const saved = sdk.useValue($saved)
  const committed = sdk.useValue($themeName)
  const painted = sdk.useValue($paintedName)
  const agent = sdk.useValue($agentHalf)
  const community = sdk.useValue($communityThemes)
  const catalog = sdk.useValue($catalog)
  const shown = painted || committed
  const active = slugIn(catalog, shown) || shown
  const mine = useMemo(() => Object.values(saved).sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0)), [saved])
  const onDelete = record => deleteSaved(record.slug)

  return (
    <div className="ae-page">
      <Styles />
      <div className="ae-wrap">
        <div className="ae-head">
          <div>
            <h1 className="ae-title">Aether</h1>
            <p className="ae-sub">
              {tr('gallery.sub')}
            </p>
          </div>
          <div className="ae-head-side">
            <span className="ae-status">
              <span className="ae-dot" data-on={agent ? '' : undefined} />
              {tr(agent ? 'gallery.canPaint' : agent === false ? 'gallery.presetsOnly' : 'gallery.connecting')}
            </span>
            <sdk.Button aria-label={tr('gallery.settingsAria')} onClick={openSettings} size="sm" variant="secondary">
              <sdk.Codicon name="settings-gear" /> {tr('common.settings')}
            </sdk.Button>
          </div>
        </div>
        <Ask />
        <section className="ae-section">
          <div className="ae-section-head">
            <h2 className="ae-h2">{tr('gallery.yours')}</h2>
          </div>
          {mine.length ? (
            <div className="ae-grid">
              {mine.map(record => (
                <ThemeCard active={active === record.slug} key={record.slug} onDelete={onDelete} record={record} />
              ))}
            </div>
          ) : (
            <div className="ae-empty">
              {tr('gallery.yoursEmpty')}
            </div>
          )}
        </section>
        {community.length ? (
          <section className="ae-section">
            <div className="ae-section-head">
              <h2 className="ae-h2">{tr('gallery.community')}</h2>
            </div>
            <p className="ae-note">
              {tr('gallery.communityNote')}
            </p>
            <div className="ae-grid">
              {community.map(entry => (
                <CommunityCard active={active === entry.name} current={committed} entry={entry} key={entry.name} />
              ))}
            </div>
          </section>
        ) : null}
        <section className="ae-section">
          <div className="ae-section-head">
            <h2 className="ae-h2">{tr('gallery.winter')}</h2>
          </div>
          <div className="ae-grid">
            {WINTER.map(record => (
              <ThemeCard active={active === record.slug} key={record.slug} record={record} />
            ))}
          </div>
        </section>
        <section className="ae-section">
          <div className="ae-section-head">
            <h2 className="ae-h2">{tr('gallery.presets')}</h2>
          </div>
          <div className="ae-grid">
            {YEAR_ROUND.map(record => (
              <ThemeCard active={active === record.slug} key={record.slug} record={record} />
            ))}
          </div>
        </section>
        <div className="ae-foot">
          <sdk.Button onClick={() => turnOff()} size="sm" variant="secondary">
            {tr('gallery.turnOff')}
          </sdk.Button>
          <sdk.Button onClick={openSettings} size="sm" variant="ghost">
            {tr('gallery.motionSettings')}
          </sdk.Button>
          <span>{tr('gallery.motionNote')}</span>
        </div>
      </div>
    </div>
  )
}
