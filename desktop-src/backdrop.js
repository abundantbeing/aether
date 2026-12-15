// The backdrop: one fixed layer behind the whole window, plus one style tag that lets it show
// through. Both exist only while an Aether theme is painted; turning the theme off, disabling the
// plugin or reloading it removes them.
//
// The style applies the same rules Desktop's own Window Glass mode uses (styles.css, the
// `[data-hermes-glass]` block): the three field surface tokens go transparent, the app shell's
// full-window painters stop filling, and surfaces that declare `data-glass-opaque` /
// `data-glass-raised` keep their fills. The painters are found through the documented
// window-glass hook alone: `[data-contrib-shell]` and the elements that contain it, so no
// app-internal markup is named. Raised content
// (cards, menus, bubbles, the composer) is untouched, so it stays fully opaque over the scene.
//
// The side panels sit on frosted glass: the layer's own frost strips blur the scene where the panels
// are, sized by the edges Desktop publishes for the main pane (`--workspace-left` / `--workspace-right`),
// so no app markup is named here either. The tint and the matte grain come from the theme's own
// sidebar colour and follow Scene strength; Battery quality and the system's reduced-transparency
// setting keep the tint and drop the blur.
//
// Motion runs through the SDK's createBudgetedLoop: an fps budget, parked while the window is hidden
// or minimised, and fully stopped on dispose.

import { cssFallback, SceneRenderer, svgDataUrl, svgLooksSafe } from './renderer.js'
import { makeLoop } from './loop.js'
import { CLICK_SLOTS, modeIndex } from './pointer.js'
import { effectiveMotion, QUALITY, themeSettings } from './state.js'
import { readClock } from './clock.js'
import { life } from './life.js'
import { surface } from './surface.js'
import { pickWeather, reactionIds, WEATHER_KINDS } from './weather.js'

const LAYER_ID = 'aether-backdrop'
const STYLE_ID = 'aether-backdrop-style'
const ATTR = 'data-aether-backdrop'
const GLASS_ATTR = 'data-aether-glass'
const FROST_SIDES = ['left', 'right']
const GLASS_DIALS = [['--aether-tint-k', 'glassTint'], ['--aether-blur-k', 'glassBlur'], ['--aether-shine-k', 'glassShine']]
// A fine grey grain, laid over the glass tint so the frost reads matte rather than wet.
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 .16 0 0 0 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`
const CALM_LIFE = { send: 0, think: 0, tool: 0, done: 0, stream: 0, gust: 0, flash: 0 }
const STILL_TIME = 23.7 // a composed moment, not the first frame of every field
const STRENGTH = {
  calm: { tint: 1.18, focus: 1.6 },
  balanced: { tint: 1, focus: 1 },
  vivid: { tint: 0.7, focus: 0 }
}

const CSS = `
:root[${ATTR}] {
  background-color: transparent !important;
  --ui-chat-surface-background: transparent;
  --ui-sidebar-surface-background: transparent;
  --ui-editor-surface-background: transparent;
  --ui-terminal-surface-background: var(--ui-bg-chrome);
}
:root[${ATTR}] body { background: transparent !important; }
:root[${ATTR}] [data-contrib-shell],
:root[${ATTR}] :has([data-contrib-shell]) { background-color: transparent !important; }
:root[${ATTR}] [data-glass-opaque] {
  --ui-chat-surface-background: var(--ui-bg-chrome);
  --ui-editor-surface-background: var(--ui-bg-chrome);
  --ui-sidebar-surface-background: var(--ui-bg-sidebar);
}
:root[${ATTR}] [data-glass-raised] {
  --ui-chat-surface-background: color-mix(in srgb, var(--ui-bg-chrome) 94%, transparent);
  --ui-sidebar-surface-background: color-mix(in srgb, var(--ui-bg-sidebar) 94%, transparent);
  --ui-editor-surface-background: var(--ui-bg-chrome);
}
/* Desktop's redesigned shell (html[data-shell='portal']) paints its own artwork on every canvas painter
   and veils its panels over it. An Aether theme takes the artwork's place: through the redesign's own
   tokens the art, its ground and its veils go clear, so the scene shows where the artwork was and the
   panels keep their geometry, type and edges. What must still cover (a sheet, a cover inside a
   conversation) keeps an opaque fill in the theme's own colours, and a page body keeps a near-opaque
   one, as Desktop's Glass mode gives raised content. */
:root[${ATTR}][data-shell='portal'] {
  --artwork-paint: linear-gradient(transparent);
  --artwork-stage-noise: linear-gradient(transparent) !important;
  --artwork-panel-noise: linear-gradient(transparent);
  --portal-surface-canvas: transparent !important;
  --portal-surface-stage-veil: transparent !important;
  --portal-surface-stage-veil-conversation: transparent !important;
  --portal-sidebar-panel-background: transparent;
  --portal-page-sidebar-background: transparent;
  --portal-surface-stage: var(--ui-bg-chrome);
  --portal-sidebar-background: var(--ui-bg-sidebar, var(--ui-bg-chrome));
}
:root[${ATTR}][data-shell='portal'] [data-glass-raised] {
  --artwork-veil: color-mix(in srgb, var(--ui-bg-chrome) 94%, transparent);
}
/* The redesign's navy family (the composer card, the agent cards, the chrome tiles, settings cards) is
   Nous's brand blue under black. Under an Aether theme those take the theme's own surfaces, so nothing
   navy floats over a sunset. The brand accent (selection, badges, primary buttons) stays the one
   Desktop's Appearance settings give it. */
:root[${ATTR}][data-shell='portal'] {
  --portal-composer-fill: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 94%, transparent);
  --portal-surface-chrome: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 70%, transparent);
  --portal-rail-fill: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 70%, transparent);
  --portal-settings-card: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 72%, transparent);
  --portal-surface-collection: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 72%, transparent);
}
/* Agent cards wear the redesign's light-mode finish on every theme: a hairline of the theme's accent
   round the open card (a faint one round the others), the card's CRT texture shimmering through its
   fill, and a soft glow of the accent under it. Light keeps its white cards, tinted by the accent;
   dark takes the theme's own surfaces, never navy. */
:root[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-rule: color-mix(in srgb, var(--ui-accent) 24%, transparent);
  --portal-sidebar-agent-rule-open: var(--ui-accent);
  --portal-sidebar-agent-shadow: 0 0 18px -6px color-mix(in srgb, var(--ui-accent) 55%, transparent);
}
:root[${ATTR}][data-shell='portal']:not(.dark) {
  --portal-sidebar-agent-fill: color-mix(in srgb, var(--ui-accent) 8%, color-mix(in srgb, #fff 80%, transparent));
  --portal-sidebar-agent-fill-open: var(--portal-sidebar-agent-fill);
}
:root.dark[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-fill: color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 62%, transparent);
  --portal-sidebar-agent-fill-open: color-mix(in srgb, var(--ui-accent) 24%, color-mix(in srgb, var(--ui-bg-elevated, var(--ui-bg-chrome)) 80%, transparent));
}
:root.dark[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 color-mix(in oklab, #fff 11%, transparent),
    inset 0 -10px 14px -12px color-mix(in srgb, var(--ui-accent) 18%, transparent),
    0 4px 10px -8px rgb(0 0 0 / 0.5);
}
:root.dark[${ATTR}][data-shell='portal'][data-portal-sidebar='rows'] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 color-mix(in oklab, #fff 10%, transparent),
    inset 0 -6px 8px -7px color-mix(in srgb, var(--ui-accent) 18%, transparent);
}
:root.dark[${ATTR}][data-shell='portal'] [data-active-agent] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 color-mix(in oklab, #fff 15%, transparent),
    inset 0 -12px 16px -12px color-mix(in srgb, var(--ui-accent) 34%, transparent),
    0 6px 16px -10px color-mix(in srgb, var(--ui-accent) 50%, transparent);
}
:root:not(.dark)[${ATTR}][data-shell='portal'] {
  --portal-sidebar-agent-shadow:
    inset 0 1px 0 #fff,
    inset 0 -12px 16px -12px color-mix(in srgb, var(--ui-accent) 16%, transparent),
    0 4px 12px -8px color-mix(in srgb, var(--ui-accent) 50%, transparent);
}
:root[${ATTR}][data-shell='portal'][${GLASS_ATTR}='vivid'] {
  --portal-composer-fill: color-mix(in srgb, var(--ui-bg-chrome) 90%, transparent);
}
#${LAYER_ID} {
  position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; contain: strict;
  background: var(--ui-bg-chrome);
}
#${LAYER_ID} > .aether-scene {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: cover;
  opacity: 0; transition: opacity 600ms cubic-bezier(0.22, 1, 0.36, 1);
}
#${LAYER_ID} > .aether-scene[data-ready] { opacity: 1; }
#${LAYER_ID} > .aether-scene[data-leaving] { transition: none; }
#${LAYER_ID} > .aether-scene[data-slow] { transition-duration: 2600ms; }
#${LAYER_ID} > canvas.aether-scene[data-crisp] { image-rendering: pixelated; }
#${LAYER_ID} > .aether-surface {
  position: absolute; inset: 0; width: 100%; height: 100%; display: block; pointer-events: none;
}
#${LAYER_ID} > .aether-veil {
  position: absolute; inset: 0;
  /* Calm edges for the title bar and status bar (small, dimmer text), the focus area behind the
     conversation column, then the even veil the readability floor is computed against. */
  background:
    linear-gradient(to bottom, color-mix(in srgb, var(--ui-bg-chrome) 70%, transparent) 0, transparent 56px),
    linear-gradient(to top, color-mix(in srgb, var(--ui-bg-chrome) 82%, transparent) 0, transparent 64px),
    radial-gradient(ellipse 62% 78% at 52% 54%,
      color-mix(in srgb, var(--ui-bg-chrome) var(--aether-focus, 30%), transparent), transparent 72%),
    color-mix(in srgb, var(--ui-bg-chrome) var(--aether-tint, 60%), transparent);
  transition: background 400ms ease;
}
/* Glass under the side panels: a blur of the scene, lifted a little in colour, under the theme's
   sidebar colour kept at the strength's share and a matte grain. Light from the top corner blooms in
   it and the edge facing the conversation catches the light in a thin-film shimmer drawn from the
   theme's accent. Now and then a broad soft light drifts down the pane and the rim lights where it
   crosses, and a faint light follows the pointer across the glass and along its rim. The tint, blur
   and shine settings scale all of it. */
:root[${GLASS_ATTR}] {
  --aether-keep-base: 58%;
  --aether-blur-base: 18px;
  --aether-glass-keep: min(97%, calc(var(--aether-keep-base) * var(--aether-tint-k, 1)));
  --aether-glass-blur: calc(var(--aether-blur-base) * var(--aether-blur-k, 1));
  --aether-glass-lift: 1.2;
  --aether-glass-shine: 9%;
  --aether-glass-rim: 38%;
  --aether-glass-tint: color-mix(in srgb, var(--ui-bg-sidebar, var(--ui-bg-chrome)) var(--aether-glass-keep), transparent);
  --aether-glass-grain: ${GRAIN} 0 0 / 160px repeat;
  --aether-lamp-colour: var(--aether-film-b);
  --aether-lamp: 14%;
  --aether-lamp-rim: 80%;
  --aether-sheen: 26%;
  --aether-film-a: #fff;
  --aether-film-b: #fff;
  --aether-film-c: #fff;
  --aether-bloom-a: min(100%, calc(var(--aether-glass-shine) * var(--aether-shine-k, 1)));
  --aether-rim-a: min(100%, calc(var(--aether-glass-rim) * var(--aether-shine-k, 1)));
  --aether-glass-bloom: linear-gradient(162deg, color-mix(in oklab, var(--aether-film-b) var(--aether-bloom-a), transparent) 0, transparent 30%);
  --aether-glass-edge: linear-gradient(to bottom,
    color-mix(in oklab, var(--aether-film-a) var(--aether-rim-a), transparent),
    color-mix(in oklab, var(--aether-film-b) var(--aether-rim-a), transparent) 36%,
    color-mix(in oklab, var(--aether-film-c) var(--aether-rim-a), transparent) 72%,
    color-mix(in oklab, var(--aether-film-a) var(--aether-rim-a), transparent));
}
@supports (color: oklch(from red l c h)) {
  :root[${GLASS_ATTR}] {
    --aether-film-a: oklch(from var(--ui-accent, #9db8e0) 0.9 0.12 calc(h + 60));
    --aether-film-b: oklch(from var(--ui-accent, #9db8e0) 0.92 0.1 h);
    --aether-film-c: oklch(from var(--ui-accent, #9db8e0) 0.9 0.12 calc(h - 70));
  }
}
:root[${GLASS_ATTR}='calm'] { --aether-keep-base: 72%; }
:root[${GLASS_ATTR}='vivid'] { --aether-keep-base: 42%; }
/* On a light theme the veil under the glass already holds text to the theme's contrast floor, so the
   glass adds only a breath of colour and a lighter blur: the scene stays in view, softened, its
   colours lifted, the way a pane of glass shows a garden. */
:root:not(.dark)[${GLASS_ATTR}] {
  --aether-lamp-colour: #fff;
  --aether-lamp: 40%;
  --aether-lamp-rim: 100%;
  --aether-sheen: 40%;
  --aether-keep-base: 14%;
  --aether-blur-base: 6px;
  --aether-glass-lift: 1.4;
  --aether-glass-shine: 20%;
  --aether-glass-rim: 75%;
}
:root:not(.dark)[${GLASS_ATTR}='calm'] { --aether-keep-base: 30%; }
:root:not(.dark)[${GLASS_ATTR}='vivid'] { --aether-keep-base: 6%; }
#${LAYER_ID} > .aether-frost {
  position: absolute; top: 0; bottom: 0; display: none; pointer-events: none; overflow: hidden;
  background: var(--aether-glass-bloom), var(--aether-glass-grain), var(--aether-glass-tint);
  -webkit-backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift));
  backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift));
}
#${LAYER_ID}[data-battery] > .aether-frost { -webkit-backdrop-filter: none; backdrop-filter: none; }
:root[${GLASS_ATTR}] #${LAYER_ID} > .aether-frost, #${LAYER_ID}[data-frost] > .aether-frost { display: block; }
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost { background: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost::before,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost::after,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost > .aether-glint,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost > .aether-lamp,
:root:not([${GLASS_ATTR}]) #${LAYER_ID} > .aether-frost > .aether-sheen { display: none; }
#${LAYER_ID} > .aether-frost[data-side='left'] { left: 0; width: var(--workspace-left, 0px); }
#${LAYER_ID} > .aether-frost[data-side='right'] { right: 0; width: var(--workspace-right, 0px); }
/* The lit edge: a hairline of the shimmer where the glass meets the conversation, and its glow
   fading back into the pane. Its colours repeat every 640px, so they can flow along it without a
   seam. */
#${LAYER_ID} > .aether-frost::after {
  content: ''; position: absolute; top: 0; right: 0; width: 26px; height: calc(100% + 640px);
  background: var(--aether-glass-edge) right top / 1px 640px repeat-y, var(--aether-glass-edge) 0 0 / 100% 640px repeat-y;
  -webkit-mask-image: linear-gradient(to left, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
  mask-image: linear-gradient(to left, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
}
#${LAYER_ID} > .aether-frost[data-side='right']::after {
  right: auto; left: 0;
  background-position: left top, 0 0;
  -webkit-mask-image: linear-gradient(to right, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
  mask-image: linear-gradient(to right, #000 1px, rgb(0 0 0 / 0.28) 1px, transparent);
}
/* The pointer's light: a soft glow on the glass under the pointer and a brighter one on its rim. */
#${LAYER_ID} > .aether-frost > .aether-glint,
#${LAYER_ID} > .aether-frost > .aether-lamp > i {
  position: absolute; left: 0; top: 0; border-radius: 50%; pointer-events: none; will-change: transform;
  opacity: 0; transition: opacity 600ms ease;
}
#${LAYER_ID} > .aether-frost > .aether-glint {
  width: 460px; height: 460px; margin: -230px 0 0 -230px;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--aether-lamp-colour) min(100%, calc(var(--aether-lamp) * var(--aether-shine-k, 1))), transparent), transparent);
}
#${LAYER_ID} > .aether-frost > .aether-lamp {
  position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
#${LAYER_ID} > .aether-frost > .aether-lamp > i {
  width: 300px; height: 300px; margin: -150px 0 0 -150px;
  background: radial-gradient(closest-side, color-mix(in oklab, var(--aether-lamp-colour) min(100%, calc(var(--aether-lamp-rim) * var(--aether-shine-k, 1))), transparent), transparent);
}
#${LAYER_ID}[data-glass-motion] > .aether-frost[data-lit] > .aether-glint,
#${LAYER_ID}[data-glass-motion] > .aether-frost[data-lit] > .aether-lamp > i { opacity: 1; }
/* The drifting light: a broad glow with no edge to it, wider than the pane, that rolls down the glass
   and rests out of sight; its copy inside the rim lights the edge where it crosses. */
#${LAYER_ID} > .aether-frost > .aether-sheen,
#${LAYER_ID} > .aether-frost > .aether-lamp > b {
  position: absolute; left: -35%; top: -50%; width: 170%; height: 44%; opacity: 0; pointer-events: none;
  transform: translate3d(0, 0, 0); will-change: transform, opacity;
}
#${LAYER_ID} > .aether-frost > .aether-sheen {
  background: radial-gradient(closest-side,
    color-mix(in oklab, var(--aether-film-b) min(100%, calc(var(--aether-sheen) * var(--aether-shine-k, 1))), transparent),
    color-mix(in oklab, var(--aether-film-a) min(100%, calc(var(--aether-sheen) * 0.4 * var(--aether-shine-k, 1))), transparent) 55%,
    transparent);
}
#${LAYER_ID} > .aether-frost > .aether-lamp > b {
  background: radial-gradient(closest-side, color-mix(in oklab, var(--aether-lamp-colour) min(100%, calc(var(--aether-lamp-rim) * var(--aether-shine-k, 1))), transparent), transparent);
}
@keyframes aether-sheen {
  0% { transform: translate3d(0, 0, 0); opacity: 0; }
  4% { opacity: 1; }
  15% { opacity: 1; }
  18%, 100% { transform: translate3d(0, 380%, 0); opacity: 0; }
}
@keyframes aether-edge-flow {
  from { transform: translate3d(0, -640px, 0); }
  to { transform: translate3d(0, 0, 0); }
}
#${LAYER_ID}[data-glass-motion] { --aether-edge-time: 16s; --aether-sheen-time: 17s; }
#${LAYER_ID}[data-glass-motion='calm'] { --aether-edge-time: 32s; --aether-sheen-time: 34s; }
#${LAYER_ID}[data-glass-motion] > .aether-frost::after {
  animation: aether-edge-flow var(--aether-edge-time) linear infinite;
}
#${LAYER_ID}[data-glass-motion] > .aether-frost > .aether-sheen,
#${LAYER_ID}[data-glass-motion] > .aether-frost > .aether-lamp > b {
  animation: aether-sheen var(--aether-sheen-time) cubic-bezier(0.45, 0, 0.35, 1) 4s infinite;
}
#${LAYER_ID}[data-paused] > .aether-frost::after,
#${LAYER_ID}[data-paused] > .aether-frost > .aether-sheen,
#${LAYER_ID}[data-paused] > .aether-frost > .aether-lamp > b { animation-play-state: paused; }
/* In the redesign the panels paint the tint and the grain themselves (its sidebar, a page's nav, the
   side tool panes all read one panel token), and the frost under the chat sidebar is only the blur,
   fitted to its panel: between the destination rail and the main pane, under the title band, with
   the workspace frame's rounded corners. The rails stay clear canvas. The frost is there only while
   the redesign says its chat sidebar is docked at the window's start and no page covers the chat,
   and it takes the sidebar's own width token. The panel itself carries the rim and the sheen, so
   they stay crisp over its tint; dark and light glass each take their own, from the theme's own
   appearance, so a recolour that turns a theme dark turns its glass dark too. */
:root[${GLASS_ATTR}][data-shell='portal'] {
  --portal-sidebar-panel-background: var(--aether-glass-tint);
  --artwork-panel-noise: var(--aether-glass-grain);
  --aether-keep-base: 58%;
  --aether-blur-base: 24px;
  --aether-glass-lift: 1.3;
  --aether-pane-bright: 1;
  --aether-sheen: 38%;
  --aether-rim-hi: color-mix(in oklab, var(--aether-film-b) min(100%, calc(30% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-mid: color-mix(in oklab, var(--aether-film-b) min(100%, calc(8% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-lo: color-mix(in oklab, var(--aether-film-c) min(100%, calc(12% * var(--aether-shine-k, 1))), transparent);
  --aether-pane-sheen: color-mix(in oklab, #fff min(100%, calc(4% * var(--aether-shine-k, 1))), transparent);
}
:root[${GLASS_ATTR}='calm'][data-shell='portal'] { --aether-keep-base: 72%; }
:root[${GLASS_ATTR}='vivid'][data-shell='portal'] { --aether-keep-base: 44%; }
:root:not(.dark)[${GLASS_ATTR}][data-shell='portal'] {
  --aether-keep-base: 34%;
  --aether-blur-base: 20px;
  --aether-glass-lift: 1.3;
  --aether-pane-bright: 1.02;
  --aether-sheen: 42%;
  --aether-rim-hi: color-mix(in oklab, #fff min(100%, calc(85% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-mid: color-mix(in oklab, #fff min(100%, calc(40% * var(--aether-shine-k, 1))), transparent);
  --aether-rim-lo: color-mix(in oklab, #000 min(100%, calc(8% * var(--aether-shine-k, 1))), transparent);
  --aether-pane-sheen: color-mix(in oklab, #fff min(100%, calc(22% * var(--aether-shine-k, 1))), transparent);
}
:root:not(.dark)[${GLASS_ATTR}='calm'][data-shell='portal'] { --aether-keep-base: 50%; }
:root:not(.dark)[${GLASS_ATTR}='vivid'][data-shell='portal'] { --aether-keep-base: 20%; }
:root[${GLASS_ATTR}][data-shell='portal'] #${LAYER_ID} > .aether-frost {
  background: none;
  -webkit-backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift)) brightness(var(--aether-pane-bright));
  backdrop-filter: blur(var(--aether-glass-blur)) saturate(var(--aether-glass-lift)) brightness(var(--aether-pane-bright));
}
:root[${GLASS_ATTR}][data-shell='portal'] #${LAYER_ID}[data-battery] > .aether-frost { -webkit-backdrop-filter: none; backdrop-filter: none; }
:root[data-shell='portal'] #${LAYER_ID} > .aether-frost::after { display: none; }
:root[data-shell='portal']:not([data-sessions-docked]) #${LAYER_ID} > .aether-frost,
:root[data-shell='portal'][data-route-covered] #${LAYER_ID} > .aether-frost { display: none; }
:root[data-shell='portal'] #${LAYER_ID} > .aether-frost[data-side='left'] {
  left: var(--global-nav-width, 0px);
  top: var(--titlebar-band-height, 0px);
  bottom: var(--portal-workspace-inset-bottom, 0px);
  width: var(--portal-panel-width, max(0px, calc(var(--workspace-left, 0px) - var(--global-nav-width, 0px))));
  border-radius: var(--portal-radius-frame, var(--portal-panel-radius, 0px)) 0 0 var(--portal-radius-frame, var(--portal-panel-radius, 0px));
}
:root[data-shell='portal'] #${LAYER_ID} > .aether-frost[data-side='right'] { display: none; }
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar { isolation: isolate; }
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::before,
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::after {
  content: ''; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  border-radius: var(--portal-radius-frame, var(--portal-panel-radius, 0px)) 0 0 var(--portal-radius-frame, var(--portal-panel-radius, 0px));
}
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::before {
  padding: 1px;
  background: linear-gradient(162deg, var(--aether-rim-hi) 0, var(--aether-rim-mid) 16%, transparent 42%, transparent 72%, var(--aether-rim-lo) 100%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor;
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
:root[${GLASS_ATTR}][data-shell='portal'] .portal-sidebar::after {
  background: linear-gradient(to bottom, var(--aether-pane-sheen), transparent 160px);
}
@media (prefers-reduced-motion: reduce) {
  #${LAYER_ID} > .aether-scene { transition: none; }
}
`

class Backdrop {
  constructor() {
    this.record = null
    this.key = ''
    this.layer = null
    this.style = null
    this.scene = null
    this.renderer = null
    this.loop = null
    this.time = STILL_TIME
    this.spin = STILL_TIME
    this.lastNow = 0
    this.settings = null
    this.ctx = null
    this.offResize = null
    this.offPointer = null
    this.offClick = null
    this.offBlur = null
    this.offFocus = null
    this.mode = -1
    this.clicksOn = false
    this.clock = readClock()
    this.clockAt = 0
    this.weather = 'clear'
    this.onResize = () => {
      this.resize()
      surface.resize()
    }
    this.onKey = () => surface.typed()
    // Pointer reaction: the target follows the mouse; the drawn point eases toward it each frame, and
    // its strength fades out after a short rest so a reader's still cursor never warps the page. The
    // velocity is the eased point's own, so it dies as the point settles. Clicks go in a small ring
    // buffer; each ring ages on its own and is spent after a couple of seconds.
    this.pointerTarget = { x: -1, y: -1, at: 0 }
    this.pointerNow = { x: -1, y: -1, s: 0, vx: 0, vy: 0 }
    this.clickX = new Float32Array(CLICK_SLOTS)
    this.clickY = new Float32Array(CLICK_SLOTS)
    this.clickAt = new Float64Array(CLICK_SLOTS)
    this.clickNext = 0
    this.onClick = event => {
      if (surface.click(event.clientX, event.clientY) && this.settings && effectiveMotion(this.settings) === 'still') surface.draw()
      if (!this.clicksOn) return
      const i = this.clickNext
      this.clickNext = (i + 1) % CLICK_SLOTS
      this.clickX[i] = event.clientX
      this.clickY[i] = event.clientY
      this.clickAt[i] = performance.now()
    }
    // The shimmer pauses with the scene while another app has focus, when the settings ask for that.
    this.onFocusChange = () => {
      if (this.layer) this.layer.toggleAttribute('data-paused', Boolean(this.settings && this.settings.pauseUnfocused) && !document.hasFocus())
    }
    this.onPointer = event => {
      surface.pointer(event.clientX, event.clientY)
      this.light(event.clientX, event.clientY)
      this.pointerTarget = { x: event.clientX, y: event.clientY, at: performance.now() }
      if (this.pointerNow.x < 0) this.pointerNow = { x: event.clientX, y: event.clientY, s: 0, vx: 0, vy: 0 }
    }
  }

  light(x, y) {
    this.lightAt = { x, y }
    if (this.lightFrame || !this.lamps) return
    this.lightFrame = requestAnimationFrame(() => {
      this.lightFrame = 0
      const at = this.lightAt
      for (const lamp of this.lamps) {
        const r = lamp.frost.getBoundingClientRect()
        const lit = r.width > 20 && at.x > r.left - 64 && at.x < r.right + 64 && at.y > r.top - 64 && at.y < r.bottom + 64
        lamp.frost.toggleAttribute('data-lit', lit)
        if (!lit) continue
        const move = `translate3d(${at.x - r.left}px, ${at.y - r.top}px, 0)`
        lamp.glint.style.transform = move
        lamp.dot.style.transform = move
      }
    })
  }

  /** Listeners and timers go through ctx so the plugin host retires them on unload. */
  attach(ctx) {
    this.ctx = ctx
    surface.attach(ctx)
  }

  show(record, all) {
    const settings = themeSettings(all, record.slug)
    const key = `${record.slug}:${record.updated_at}:${JSON.stringify(settings)}`
    if (key === this.key && this.layer) return
    const sceneChanged = !this.record || this.record.slug !== record.slug || this.record.updated_at !== record.updated_at
    this.key = key
    this.record = record
    this.settings = settings
    this.mount()
    const glass = record.scene.glass || {}
    // Balanced is the theme's own veil, the one its readability floor was computed for. Vivid thins
    // it for people who want the scene first; Calm thickens it for long reading sessions.
    const strength = STRENGTH[settings.strength] || STRENGTH.balanced
    const tint = Math.min(0.95, (glass.tint ?? 0.6) * strength.tint)
    const focus = Math.min(0.9, (glass.focus ?? 0.3) * strength.focus)
    this.layer.style.setProperty('--aether-tint', `${Math.round(tint * 100)}%`)
    this.layer.style.setProperty('--aether-focus', `${Math.round(focus * 100)}%`)
    // The glass under the side panels: as thick as the strength asks; Battery keeps it unblurred.
    this.layer.toggleAttribute('data-battery', settings.quality === 'battery')
    // The glass shimmer moves with the scene: not on Still or Battery, slower on Calm.
    const glassMotion = effectiveMotion(settings)
    if (glassMotion === 'still' || settings.quality === 'battery') this.layer.removeAttribute('data-glass-motion')
    else this.layer.setAttribute('data-glass-motion', glassMotion === 'calm' ? 'calm' : 'full')
    const rootStyle = document.documentElement.style
    for (const [name, key] of GLASS_DIALS) {
      const value = settings[key]
      rootStyle.setProperty(name, String(typeof value === 'number' && Number.isFinite(value) ? Math.min(2, Math.max(0, value)) : 1))
    }
    this.onFocusChange()
    if (settings.sidebarGlass === false) document.documentElement.removeAttribute(GLASS_ATTR)
    else document.documentElement.setAttribute(GLASS_ATTR, STRENGTH[settings.strength] ? settings.strength : 'balanced')
    this.clock = readClock()
    this.clockAt = performance.now()
    this.weather = settings.living === 'off' || !settings.weather ? 'clear' : pickWeather(record.scene, record.slug, this.clock, settings.seasonal !== false)
    surface.configure(record, settings, this.weather)
    if (sceneChanged || !this.scene) this.buildScene(record.scene)
    this.mode = modeIndex(settings, record.scene.engine)
    // Battery keeps the cheapest path: the pointer reaction stays, click rings do not.
    this.clicksOn = this.mode >= 0 && settings.quality !== 'battery'
    if (!this.clicksOn) this.clickAt.fill(0)
    this.restartLoop()
  }

  mount() {
    if (!this.style || !this.style.isConnected) {
      this.style = document.createElement('style')
      this.style.id = STYLE_ID
      this.style.textContent = CSS
      document.head.appendChild(this.style)
    }
    if (!this.layer || !this.layer.isConnected) {
      this.layer = document.createElement('div')
      this.layer.id = LAYER_ID
      this.layer.setAttribute('aria-hidden', 'true')
      const veil = document.createElement('div')
      veil.className = 'aether-veil'
      this.layer.append(veil)
      this.lamps = []
      for (const side of FROST_SIDES) {
        const frost = document.createElement('div')
        frost.className = 'aether-frost'
        frost.setAttribute('data-side', side)
        const glint = document.createElement('div')
        glint.className = 'aether-glint'
        const lamp = document.createElement('div')
        lamp.className = 'aether-lamp'
        const dot = document.createElement('i')
        lamp.append(dot, document.createElement('b'))
        const sheen = document.createElement('div')
        sheen.className = 'aether-sheen'
        frost.append(sheen, glint, lamp)
        this.layer.append(frost)
        this.lamps.push({ frost, glint, dot })
        if (side === 'left') this.frostLeft = frost
      }
      document.body.prepend(this.layer)
      surface.mount(this.layer, null, this.frostLeft)
      this.offKey = this.ctx ? this.ctx.addEventListener(window, 'keydown', this.onKey, { passive: true, capture: true }) : null
      this.offResize = this.ctx ? this.ctx.addEventListener(window, 'resize', this.onResize) : null
      this.offPointer = this.ctx ? this.ctx.addEventListener(window, 'pointermove', this.onPointer, { passive: true }) : null
      this.offClick = this.ctx ? this.ctx.addEventListener(window, 'pointerdown', this.onClick, { passive: true, capture: true }) : null
      this.offBlur = this.ctx ? this.ctx.addEventListener(window, 'blur', this.onFocusChange) : null
      this.offFocus = this.ctx ? this.ctx.addEventListener(window, 'focus', this.onFocusChange) : null
    }
    document.documentElement.setAttribute(ATTR, '')
  }

  buildScene(scene) {
    const slow = Boolean(this.slowNext)
    this.slowNext = false
    this.retireScene(slow ? 3000 : 900)
    const finish = (scene.finish && scene.finish.style) || 'none'
    let node
    if (scene.engine === 'svg' && finish === 'none' && svgLooksSafe(scene.svg)) {
      node = document.createElement('img')
      node.alt = ''
      node.decoding = 'async'
      node.onload = () => node.setAttribute('data-ready', '')
      node.src = svgDataUrl(scene.svg)
    } else {
      node = document.createElement('canvas')
      const renderer = new SceneRenderer(node)
      if (renderer.ok) {
        try {
          renderer.setScene(scene)
          this.renderer = renderer
        } catch (error) {
          console.warn('[aether] scene failed to compile, using a gradient', error)
          renderer.dispose()
        }
      }
      if (!this.renderer) {
        node = document.createElement('div')
        node.style.background = cssFallback(scene)
        node.setAttribute('data-ready', '')
      } else if (finish === 'dither' || finish === 'pixel') {
        node.setAttribute('data-crisp', '')
      }
    }
    node.className = 'aether-scene'
    if (slow) node.setAttribute('data-slow', '')
    // Above the scene it replaces (which holds until it is covered), below the veil.
    this.layer.insertBefore(node, this.layer.querySelector('.aether-veil'))
    this.scene = node
    this.time = STILL_TIME
    this.spin = STILL_TIME
    this.resize()
  }

  resize() {
    if (!this.renderer || !this.settings) return
    const q = QUALITY[this.settings.quality] || QUALITY.balanced
    this.renderer.resize(window.innerWidth, window.innerHeight, q.scale)
    this.paintOnce()
  }

  paintOnce() {
    if (this.renderer && this.renderer.draw(this.time, this.spin)) this.scene.setAttribute('data-ready', '')
  }

  restartLoop() {
    if (this.loop) this.loop.dispose()
    this.loop = null
    if (!this.renderer) return
    const motion = effectiveMotion(this.settings)
    const q = QUALITY[this.settings.quality] || QUALITY.balanced
    const speed = (this.record.scene.speed ?? 1) * (motion === 'calm' ? 0.45 : 1)
    surface.moving = motion !== 'still'
    if (motion === 'still' || speed === 0) {
      this.paintOnce()
      surface.step(0)
      surface.draw()
      // An SVG with a finish is rasterised from an animating image; give it a moment to load.
      if (this.record.scene.engine === 'svg' && this.ctx) this.ctx.setTimeout(() => this.paintOnce(), 300)
      return
    }
    const fps = motion === 'calm' ? Math.min(15, q.fps) : q.fps
    this.lastNow = 0
    this.loop = makeLoop(now => {
      const dt = this.lastNow ? Math.min(0.25, (now - this.lastNow) / 1000) : 0
      this.lastNow = now
      this.time += dt * speed
      this.stepPointer(dt)
      this.stepLife(dt)
      const v = life.value
      const boost = this.settings.living === 'reactive' ? 240 * v.send * v.send + 4 * v.think + 40 * v.tool + 30 * v.done : 0
      this.spin += dt * speed * (1 + boost)
      surface.step(dt)
      surface.draw()
      if (this.renderer && this.renderer.draw(this.time, this.spin)) this.scene.setAttribute('data-ready', '')
    }, fps, Boolean(this.settings.pauseUnfocused))
  }

  /** Hand the current scene off to fade out under the new one, then free it. */
  retireScene(after = 900) {
    if (this.loop) this.loop.dispose()
    this.loop = null
    const node = this.scene
    const renderer = this.renderer
    this.scene = null
    this.renderer = null
    if (!node) return
    node.setAttribute('data-leaving', '')
    const free = () => {
      node.remove()
      if (renderer) renderer.dispose()
    }
    if (this.ctx) this.ctx.setTimeout(free, after)
    else free()
  }

  stepPointer(dt) {
    if (!this.renderer) return
    const now = performance.now()
    const enabled = this.mode >= 0
    const fresh = now - this.pointerTarget.at < 2200
    const want = enabled && fresh && this.pointerTarget.x >= 0 ? 1 : 0
    const p = this.pointerNow
    const w = window.innerWidth
    const h = window.innerHeight
    const px = p.x
    const py = p.y
    p.x += (this.pointerTarget.x - p.x) * 0.14
    p.y += (this.pointerTarget.y - p.y) * 0.14
    p.s += (want - p.s) * (want ? 0.08 : 0.03)
    // Velocity in field units (screen heights) per second, eased and capped so a flick stays gentle.
    if (dt > 0 && px >= 0) {
      const k = Math.max(1, h) * dt
      p.vx += ((p.x - px) / k - p.vx) * 0.3
      p.vy += (-(p.y - py) / k - p.vy) * 0.3
      const m = Math.hypot(p.vx, p.vy)
      if (m > 1.4) { p.vx *= 1.4 / m; p.vy *= 1.4 / m }
    }
    this.renderer.setPointer(p.x, p.y, p.s < 0.002 ? 0 : p.s, w, h)
    this.renderer.setInteraction(this.mode, p.vx, p.vy)
    for (let i = 0; i < CLICK_SLOTS; i++) {
      const at = this.clickAt[i]
      this.renderer.setClick(i, this.clickX[i], this.clickY[i], at ? (now - at) / 1000 : 99, w, h)
    }
  }

  stepLife(dt) {
    if (!this.renderer || !this.settings || !this.record) return
    const living = this.settings.living || 'off'
    if (living === 'off') {
      this.renderer.setLife(CALM_LIFE, 0)
      this.renderer.setClock(12, 0, 0, false)
      this.renderer.setWeather(0, 0, 0)
      return
    }
    const now = performance.now()
    if (now - this.clockAt > 60000) {
      this.clock = readClock()
      this.clockAt = now
    }
    life.step(dt)
    if (this.weather === 'storm' && Math.random() < dt / 9) life.value.flash = 1
    const ids = reactionIds(this.record.scene)
    this.renderer.setReactions(ids[0], ids[1], ids[2], ids[3])
    if (living === 'reactive') this.renderer.setLife(life.value, life.toolAt)
    else this.renderer.setLife({ ...CALM_LIFE, flash: life.value.flash }, 0)
    const c = this.clock
    const declination = (23.44 * Math.PI / 180) * Math.sin((2 * Math.PI * (c.doy - 81)) / 365)
    this.renderer.setClock(c.hour, declination, c.offset, true)
    const own = this.record.scene.weather || {}
    const density = typeof own.density === 'number' ? own.density : 0.12
    const wind = 0.3 + 0.2 * Math.sin(this.time * 0.05)
    this.renderer.setWeather(WEATHER_KINDS.indexOf(this.weather), density, wind)
  }

  disposeScene() {
    if (this.loop) this.loop.dispose()
    this.loop = null
    if (this.renderer) this.renderer.dispose()
    this.renderer = null
    if (this.scene) this.scene.remove()
    this.scene = null
  }

  hide() {
    this.disposeScene()
    if (this.lightFrame) cancelAnimationFrame(this.lightFrame)
    this.lightFrame = 0
    if (this.layer) this.layer.remove()
    if (this.style) this.style.remove()
    if (this.offResize) this.offResize()
    if (this.offPointer) this.offPointer()
    if (this.offClick) this.offClick()
    if (this.offBlur) this.offBlur()
    if (this.offFocus) this.offFocus()
    if (this.offKey) this.offKey()
    surface.dispose()
    document.documentElement.removeAttribute(ATTR)
    document.documentElement.removeAttribute(GLASS_ATTR)
    for (const [name] of GLASS_DIALS) document.documentElement.style.removeProperty(name)
    this.offResize = null
    this.offPointer = null
    this.offClick = null
    this.offBlur = null
    this.offFocus = null
    this.offKey = null
    this.layer = null
    this.style = null
    this.record = null
    this.key = ''
  }
}

export const backdrop = new Backdrop()
