// Aether: living themes for Hermes Desktop.
//
// What this registers, all through the plugin SDK:
// - every preset and saved theme in THEMES_AREA (Settings > Appearance, the theme picker, /skin);
// - a backdrop host in the titleBar.center slot, the SDK's permanent mount point, which follows the
//   painted theme: an Aether theme paints its scene behind the window, any other theme removes it;
// - the /aether gallery page, a Settings > Plugins page, palette commands, an Appearance card,
//   a status-bar chip while a scene is on, the ::aether-theme transcript card and a colour editor;
// - the link to the agent half: plugin.aether.* RPC and the plugin.aether.theme session event.

import { sdk } from './sdk.js'
import { useEffect } from 'react'

import { backdrop } from './backdrop.js'
import { PRESETS } from './presets.generated.js'
import {
  $active,
  $catalog,
  $paintedName,
  $settings,
  $themeList,
  $themeName,
  bindStorage,
  rememberColours,
  updateSettings
} from './state.js'
import { refreshFromBase, wireCommunity } from './community.js'
import { applyRecord, bindSync, openSettings, registerThemes, sync, turnOff, wireSync } from './sync.js'
import { wireLife } from './life.js'
import { resumeSchedule, setSchedule, wireSchedule } from './schedule.js'
import { ThemeCardDirective } from './ui/card.jsx'
import { StatusChip } from './ui/chip.jsx'
import { EditorHost } from './ui/editor.jsx'
import { ComposerLedge } from './ui/ledge.jsx'
import { Gallery } from './ui/gallery.jsx'
import { ScenePreview } from './ui/preview.jsx'
import { RecolourHost } from './ui/recolour.jsx'
import { MotionControl, SettingsPage } from './ui/settings.jsx'
import { Styles } from './ui/styles.js'
import { bindI18n, onLocaleChange, t, useT } from './i18n.js'

const ROUTE = '/aether'

// The painted theme's name carries the mode (`<name>-dark`); Aether names never end in a mode word.
const baseName = name => String(name || '').replace(/-(light|dark)$/, '')

function BackdropHost() {
  const { theme, themeName, availableThemes } = sdk.useTheme()
  const active = sdk.useValue($active)
  const settings = sdk.useValue($settings)
  const painted = baseName(theme && theme.name)

  useEffect(() => {
    $themeName.set(themeName)
  }, [themeName])

  useEffect(() => {
    $paintedName.set(painted)
  }, [painted])

  // Every theme Hermes lists, for the gallery's "From other creators" section.
  useEffect(() => {
    if (Array.isArray(availableThemes)) $themeList.set(availableThemes)
  }, [availableThemes])

  // A creator's theme painted as they made it keeps your recolours of it in step with their latest styles.
  useEffect(() => {
    if (theme && !(sdk.$accentOverride && sdk.$accentOverride.get())) refreshFromBase(theme, painted)
  }, [theme, painted])

  useEffect(() => {
    if (theme && painted) rememberColours(painted, theme.colors)
  }, [theme, painted])

  useEffect(() => {
    if (active) backdrop.show(active, settings)
    else backdrop.hide()
  }, [active, settings])

  // The colour editor and the recolour dialog live here too: this slot is always mounted, and the dialogs
  // portal out of it.
  return (
    <>
      <EditorHost />
      <RecolourHost />
    </>
  )
}

function AppearanceCard() {
  const tr = useT()
  const active = sdk.useValue($active)
  const picks = PRESETS.slice(0, 4)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 0' }}>
      <Styles />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{tr('appearance.title')}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--ui-text-secondary)' }}>
            {active ? `${tr('appearance.isOn', { name: active.label })} ` : ''}{tr('appearance.desc')}
          </div>
        </div>
        <sdk.Button onClick={() => sdk.host.navigate(ROUTE)} size="sm" variant="secondary">
          {tr('appearance.open')}
        </sdk.Button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
        {picks.map(record => (
          <button
            className="ae-card"
            data-active={active && active.slug === record.slug ? '' : undefined}
            key={record.slug}
            onClick={() => applyRecord(record, { origin: 'user' })}
            title={record.label}
            type="button"
          >
            <ScenePreview mock={false} record={record} />
            <div className="ae-card-body">
              <div className="ae-card-title">{record.label}</div>
            </div>
          </button>
        ))}
      </div>
      {active ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--ui-text-tertiary)' }}>{tr('appearance.motion')}</span>
          <MotionControl compact />
        </div>
      ) : null}
    </div>
  )
}

function paletteCommands() {
  const commands = [
    { id: 'aether.gallery', label: t('palette.gallery'), keywords: ['theme', 'background', 'wallpaper', 'backdrop'], run: () => sdk.host.navigate(ROUTE) },
    { id: 'aether.off', label: t('palette.off'), keywords: ['theme', 'background'], run: () => turnOff() },
    {
      id: 'aether.motion',
      label: t('palette.motion'),
      keywords: ['animation', 'pause', 'reduce'],
      run: () => {
        const order = ['full', 'calm', 'still']
        const next = order[(order.indexOf($settings.get().motion) + 1) % order.length]
        updateSettings({ motion: next })
        sdk.host.notify({ kind: 'info', title: 'Aether', message: t('notice.motion', { mode: t(`settings.motion.${next}`) }), durationMs: 2500 })
      }
    },
    {
      id: 'aether.schedule',
      label: t('palette.schedule'),
      keywords: ['time', 'day', 'night', 'morning', 'evening', 'auto', 'switch'],
      run: () => {
        setSchedule({ on: true })
        openSettings()
      }
    },
    {
      id: 'aether.schedule-resume',
      label: t('palette.resume'),
      keywords: ['time', 'schedule', 'resume'],
      run: () => resumeSchedule()
    },
    {
      id: 'aether.describe',
      label: t('palette.describe'),
      keywords: ['make', 'create', 'theme', 'ask'],
      run: () => sdk.host.composer.setDraft && sdk.host.composer.setDraft(null, t('prompt.draft'))
    }
  ]
  return commands.map(data => ({ id: data.id, area: sdk.PALETTE_AREA, data }))
}

export default {
  id: 'aether',
  name: 'Aether',
  register(ctx) {
    bindI18n(ctx)
    bindStorage(ctx.storage)
    bindSync(ctx)
    backdrop.attach(ctx)
    ctx.onDispose(() => backdrop.hide())

    registerThemes($catalog.get())
    const unCatalog = $catalog.subscribe(catalog => registerThemes(catalog))
    ctx.onDispose(unCatalog)

    ctx.register({ id: 'backdrop-host', area: sdk.TITLEBAR_AREAS.center, render: () => <BackdropHost /> })
    ctx.register({ id: 'page', area: sdk.ROUTES_AREA, data: { path: ROUTE }, render: () => <Gallery /> })
    if (typeof sdk.SIDEBAR_NAV_AREA === 'string') {
      ctx.register({ id: 'nav', area: sdk.SIDEBAR_NAV_AREA, data: { codicon: 'paintcan', label: 'Aether', path: ROUTE } })
    }
    let unPalette = ctx.registerMany(paletteCommands())
    ctx.onDispose(onLocaleChange(() => {
      if (typeof unPalette === 'function') unPalette()
      unPalette = ctx.registerMany(paletteCommands())
    }))
    ctx.register({ id: 'chip', area: sdk.STATUSBAR_AREAS.right, order: 140, render: () => <StatusChip /> })
    if (sdk.COMPOSER_AREAS && sdk.COMPOSER_AREAS.top) {
      ctx.register({ id: 'ledge', area: sdk.COMPOSER_AREAS.top, render: () => <ComposerLedge /> })
    }

    if (sdk.APPEARANCE_AREAS && sdk.APPEARANCE_AREAS.extra) {
      ctx.register({ id: 'appearance', area: sdk.APPEARANCE_AREAS.extra, render: () => <AppearanceCard /> })
    }
    if (typeof sdk.TRANSCRIPT_DIRECTIVE_AREA === 'string') {
      ctx.register({
        id: 'theme-card',
        area: sdk.TRANSCRIPT_DIRECTIVE_AREA,
        data: { name: 'aether-theme', render: props => <ThemeCardDirective {...props} /> }
      })
    }
    if (ctx.registerSettingsPage) {
      ctx.registerSettingsPage({ id: 'settings', title: 'Aether', icon: 'sparkle', render: () => <SettingsPage /> })
    }

    wireSync(ctx)
    wireCommunity(ctx)
    wireLife(ctx, sdk)
    wireSchedule(ctx, sdk)
    sync()
  }
}

