// Scoped styles for Aether's own UI. Disk plugins cannot rely on Tailwind classes the app never
// compiled, so layout lives here under an `ae-` prefix and every colour is a theme variable: the
// gallery reskins itself with each theme, Aether's or not.

export const CSS = `
.ae-page { height: 100%; overflow: auto; color: var(--ui-text-primary); }
.ae-wrap { max-width: 1120px; margin: 0 auto; padding: 28px 28px 48px; display: flex; flex-direction: column; gap: 28px; }
.ae-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.ae-title { font-size: 1.5rem; font-weight: 650; letter-spacing: -0.01em; margin: 0; }
.ae-sub { margin: 6px 0 0; color: var(--ui-text-secondary); font-size: 0.875rem; max-width: 60ch; line-height: 1.5; }
.ae-head-side { display: flex; align-items: center; gap: 12px; }
.ae-note { margin: -4px 0 0; font-size: 0.8125rem; line-height: 1.5; color: var(--ui-text-secondary); max-width: 72ch; }
.ae-shot { position: relative; display: block; width: 100%; aspect-ratio: 1.6; overflow: hidden; background: var(--ui-bg-quaternary); }
.ae-shot > img { display: block; width: 100%; height: 100%; object-fit: cover; }
.ae-shot-mark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  font-size: 2.25rem; font-weight: 600; color: var(--ui-text-quaternary); }
.ae-shot-accent { position: absolute; left: 8px; bottom: 8px; display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px 3px 4px;
  border-radius: 99px; font-size: 0.6875rem; font-weight: 600; color: var(--ui-text-primary);
  background: color-mix(in srgb, var(--ui-bg-chrome) 86%, transparent); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-shot-dot { width: 14px; height: 14px; border-radius: 99px; box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.35); }
.ae-card-by { font-size: 0.75rem; color: var(--ui-text-tertiary); }
.ae-pop-settings { align-self: flex-start; }
.ae-rc-title { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.ae-rc-exp { font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; line-height: 1;
  padding: 4px 8px; border-radius: 99px; color: var(--ui-text-secondary); background: var(--ui-bg-quaternary);
  box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-rc { display: flex; flex-direction: column; gap: 16px; width: min(440px, 84vw); text-align: left; }
.ae-rc-swatches { display: flex; flex-wrap: wrap; gap: 10px; }
.ae-rc-sw { width: 32px; height: 32px; border-radius: 99px; border: 0; cursor: pointer; padding: 0;
  box-shadow: inset 0 0 0 1px rgb(127 127 127 / 0.45); transition: transform 120ms ease; }
.ae-rc-sw:hover { transform: scale(1.08); }
.ae-rc-sw[data-on] { box-shadow: 0 0 0 2px var(--ui-bg-elevated), 0 0 0 4px var(--ui-text-primary); }
.ae-rc-sw:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 3px; }
.ae-rc-custom { display: flex; flex-direction: column; gap: 6px; }
.ae-rc-sample { display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: 12px;
  background: var(--ui-bg-quaternary); font-size: 0.8125rem; }
.ae-rc-btn { padding: 5px 12px; border-radius: 8px; font-weight: 600; background: var(--ui-accent); color: var(--dt-midground-foreground, #fff); }
.ae-rc-link { color: var(--ui-accent); text-decoration: underline; text-underline-offset: 3px; }
.ae-status { display: inline-flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--ui-text-tertiary); }
.ae-dot { width: 7px; height: 7px; border-radius: 99px; background: var(--ui-text-quaternary); }
.ae-dot[data-on] { background: var(--ui-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-accent) 22%, transparent); }
.ae-ask { display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 14px;
  background: var(--ui-bg-elevated); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-ask-row { display: flex; gap: 10px; align-items: stretch; }
.ae-ask-row > textarea { flex: 1; min-height: 44px; resize: none; }
.ae-ideas { display: flex; flex-wrap: wrap; gap: 6px; }
.ae-idea { font-size: 0.75rem; padding: 4px 10px; border-radius: 99px; cursor: pointer; border: 0;
  background: var(--ui-bg-quaternary); color: var(--ui-text-secondary); }
.ae-idea:hover { color: var(--ui-text-primary); }
.ae-section { display: flex; flex-direction: column; gap: 12px; }
.ae-section-head { display: flex; align-items: baseline; justify-content: space-between; }
.ae-h2 { margin: 0; font-size: 0.8125rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ui-text-tertiary); }
.ae-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.ae-card { position: relative; display: flex; flex-direction: column; text-align: left; padding: 0; cursor: pointer;
  border: 0; border-radius: 14px; overflow: hidden; background: var(--ui-bg-elevated); color: inherit;
  box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); transition: transform 160ms ease, box-shadow 160ms ease; }
.ae-card:hover { transform: translateY(-2px); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary), 0 10px 28px -14px rgb(0 0 0 / 0.5); }
.ae-card:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-card[data-active] { box-shadow: inset 0 0 0 2px var(--ui-accent); }
.ae-card-body { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 4px; }
.ae-card-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-weight: 600; font-size: 0.875rem; }
.ae-card-desc { font-size: 0.75rem; line-height: 1.4; color: var(--ui-text-secondary); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ae-tags { display: flex; gap: 4px; margin-top: 4px; flex-wrap: wrap; }
.ae-tag { font-size: 0.6875rem; padding: 1px 7px; border-radius: 99px; background: var(--ui-bg-quaternary); color: var(--ui-text-tertiary); }
.ae-on { font-size: 0.6875rem; font-weight: 600; padding: 1px 8px; border-radius: 99px; background: var(--ui-accent); color: var(--dt-midground-foreground, #fff); }
.ae-cardwrap { position: relative; display: flex; flex-direction: column; }
.ae-cardwrap > .ae-card { flex: 1; }
.ae-card-actions { position: absolute; top: 8px; right: 8px; display: flex; gap: 4px; opacity: 0; transition: opacity 120ms ease; }
.ae-cardwrap:hover .ae-card-actions, .ae-cardwrap:focus-within .ae-card-actions { opacity: 1; }
.ae-act { width: 26px; height: 26px; border-radius: 8px; border: 0; cursor: pointer; display: inline-flex; align-items: center;
  justify-content: center; background: color-mix(in srgb, var(--ui-bg-chrome) 82%, transparent); color: var(--ui-text-secondary);
  box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-act:hover { color: var(--ui-text-primary); }
.ae-empty { font-size: 0.8125rem; color: var(--ui-text-tertiary); padding: 6px 0; }
.ae-foot { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; font-size: 0.75rem; color: var(--ui-text-tertiary); }
.ae-settings { display: flex; flex-direction: column; gap: 4px; }
.ae-sect { display: flex; flex-direction: column; gap: 4px; padding: 16px 0 8px; border-top: 1px solid var(--ui-stroke-tertiary); }
.ae-sect-title { margin: 0 0 2px; font-size: 0.6875rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--ui-text-tertiary); }
.ae-pick { display: flex; flex-direction: column; gap: 10px; padding: 8px 0 12px; }
.ae-pick-title { font-size: 0.875rem; font-weight: 500; color: var(--ui-text-primary); }
.ae-pick-desc { margin-top: 2px; font-size: 0.75rem; line-height: 1.45; color: var(--ui-text-secondary); max-width: 72ch; }
.ae-choices { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; max-width: 540px; }
.ae-choice { display: flex; flex-direction: column; gap: 7px; padding: 6px 6px 8px; border-radius: 10px; border: 1px solid var(--ui-stroke-tertiary);
  background: var(--ui-bg-quinary, transparent); color: var(--ui-text-secondary); font: inherit; font-size: 0.8125rem; text-align: start; cursor: pointer;
  transition: border-color 0.15s, background-color 0.15s; }
.ae-choice:hover { background: var(--chrome-action-hover, var(--ui-bg-quaternary)); }
.ae-choice[aria-checked="true"] { border-color: var(--ui-accent); color: var(--ui-text-primary); font-weight: 500;
  background: color-mix(in srgb, var(--ui-accent) 6%, transparent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-accent) 20%, transparent); }
.ae-choice:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-pic { position: relative; display: block; aspect-ratio: 16 / 10; border-radius: 7px; overflow: hidden; direction: ltr;
  background: linear-gradient(165deg, color-mix(in srgb, var(--ui-accent) 55%, #0a0f1f) 0%, #0a0f1f 80%); }
.ae-pic > span { position: absolute; }
.ae-pic-glow { width: 70%; aspect-ratio: 1; left: 30%; top: -25%; border-radius: 50%; opacity: 0.85;
  background: radial-gradient(circle, color-mix(in srgb, var(--ui-accent) 75%, white) 0%, transparent 65%);
  animation: ae-pic-drift 6s ease-in-out infinite alternate; }
.ae-pic-flakes { inset: 0; display: none; }
.ae-pic-flakes i { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: #fff; opacity: 0.85; animation: ae-pic-fall 3.2s linear infinite; }
.ae-pic-flakes i:nth-child(1) { left: 8%; top: 18%; animation-delay: -0.4s; }
.ae-pic-flakes i:nth-child(2) { left: 22%; top: 62%; animation-delay: -1.9s; }
.ae-pic-flakes i:nth-child(3) { left: 36%; top: 35%; animation-delay: -1.1s; }
.ae-pic-flakes i:nth-child(4) { left: 50%; top: 80%; animation-delay: -2.6s; }
.ae-pic-flakes i:nth-child(5) { left: 63%; top: 12%; animation-delay: -0.2s; }
.ae-pic-flakes i:nth-child(6) { left: 77%; top: 50%; animation-delay: -1.5s; }
.ae-pic-flakes i:nth-child(n+7) { display: none; }
.ae-pic-flakes i:nth-child(7) { left: 88%; top: 28%; animation-delay: -2.2s; }
.ae-pic-flakes i:nth-child(8) { left: 15%; top: 44%; animation-delay: -2.9s; }
.ae-pic-flakes i:nth-child(9) { left: 57%; top: 66%; animation-delay: -0.9s; }
.ae-pic-flakes i:nth-child(10) { left: 94%; top: 8%; animation-delay: -1.3s; }
.ae-pic-veil { inset: 0; background: var(--ui-bg-chrome, #000); opacity: 0.38; }
.ae-pic-lines { left: 10%; bottom: 14%; width: 55%; display: flex; flex-direction: column; gap: 4px; }
.ae-pic-lines i { display: block; height: 4px; border-radius: 2px; background: var(--ui-text-primary); opacity: 0.55; }
.ae-pic-lines i + i { width: 65%; opacity: 0.35; }
.ae-pic-ring { left: 62%; top: 40%; width: 34%; aspect-ratio: 1; border-radius: 50%; display: none; opacity: 0;
  border: 2px solid color-mix(in srgb, var(--ui-accent) 70%, white); animation: ae-pic-pulse 2.4s ease-out infinite; }
@keyframes ae-pic-drift { from { transform: translate(-18%, 4%); } to { transform: translate(14%, 14%); } }
@keyframes ae-pic-fall { from { top: -6%; } to { top: 104%; } }
@keyframes ae-pic-pulse { from { transform: translate(-50%, -50%) scale(0.3); opacity: 0.9; } to { transform: translate(-50%, -50%) scale(1.6); opacity: 0; } }
.ae-pic[data-kind="motion"] .ae-pic-flakes, .ae-pic[data-kind="quality"] .ae-pic-flakes,
.ae-pic[data-kind="living"]:not([data-pick="off"]) .ae-pic-flakes { display: block; }
.ae-pic[data-pick="full"] .ae-pic-glow { animation-duration: 2.6s; }
.ae-pic[data-pick="calm"][data-kind="motion"] .ae-pic-glow { animation-duration: 10s; }
.ae-pic[data-pick="calm"][data-kind="motion"] .ae-pic-flakes i, .ae-pic[data-pick="ambient"] .ae-pic-flakes i { animation-duration: 7s; }
.ae-pic[data-pick="still"] *, .ae-pic[data-kind="living"][data-pick="off"] * { animation: none; }
.ae-pic[data-kind="strength"][data-pick="calm"] .ae-pic-veil { opacity: 0.7; }
.ae-pic[data-kind="strength"][data-pick="balanced"] .ae-pic-veil { opacity: 0.42; }
.ae-pic[data-kind="strength"][data-pick="vivid"] .ae-pic-veil { opacity: 0.12; }
.ae-pic[data-pick="reactive"] .ae-pic-ring { display: block; }
.ae-pic[data-pick="battery"] .ae-pic-glow { filter: blur(2px); }
.ae-pic[data-pick="battery"] .ae-pic-glow, .ae-pic[data-pick="battery"] .ae-pic-flakes i { animation-timing-function: steps(5); }
.ae-pic[data-pick="battery"] .ae-pic-flakes i:nth-child(n+4) { display: none; }
.ae-pic[data-kind="quality"][data-pick="high"] .ae-pic-flakes i:nth-child(n+7) { display: block; }
@media (prefers-reduced-motion: reduce) { .ae-pic * { animation: none !important; } }
.ae-inline { display: flex; flex-direction: column; gap: 10px; max-width: 560px; margin: 6px 0; padding: 12px; border-radius: 14px;
  background: var(--ui-widget-surface-background, var(--ui-bg-elevated)); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-inline-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ae-inline canvas { border-radius: 10px; }
.ae-chip { display: inline-flex; align-items: center; gap: 6px; height: 100%; padding: 0 6px; border: 0; background: transparent;
  color: var(--ui-text-tertiary); font-size: 0.6875rem; cursor: pointer; }
.ae-chip:hover { color: var(--ui-text-primary); }
.ae-pop { display: flex; flex-direction: column; gap: 10px; width: 260px; padding: 4px; }
.ae-pop-title { font-weight: 600; font-size: 0.8125rem; }
.ae-ed-dialog { width: min(860px, 94vw); }
.ae-ed { display: grid; grid-template-columns: minmax(0, 296px) minmax(0, 1fr); gap: 22px; text-align: left; }
.ae-ed-side { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.ae-ed-side canvas { border-radius: 10px; box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-ed-notes { display: flex; flex-direction: column; gap: 3px; min-height: 1.2em; }
.ae-ed-note { font-size: 0.71875rem; line-height: 1.45; color: var(--ui-text-secondary); padding-inline-start: 8px;
  box-shadow: inset 2px 0 0 color-mix(in srgb, var(--ui-accent) 70%, transparent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ae-ed-note[data-tone="ok"], .ae-ed-note[data-tone="quiet"] { box-shadow: none; padding: 0; color: var(--ui-text-tertiary); white-space: normal; }
.ae-ed-note[data-tone="error"] { color: var(--ui-text-primary); box-shadow: inset 2px 0 0 var(--destructive, #cf222e); white-space: normal; }
.ae-ed-fields { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ae-ed-name { display: flex; flex-direction: column; gap: 6px; }
.ae-ed-legend { font-size: 0.6875rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--ui-text-tertiary); padding: 0; margin-bottom: 2px; }
.ae-act:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-rc-any { display: inline-flex; align-items: center; gap: 8px; padding: 3px 10px 3px 3px; border-radius: 8px; font: inherit; cursor: pointer;
  color: var(--ui-text-primary); background: transparent; border: 1px solid var(--ui-stroke-secondary); }
.ae-rc-any:hover, .ae-rc-any[data-state="open"] { background: var(--ui-bg-quaternary); }
.ae-rc-any:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-rc-any-sw { width: 26px; height: 26px; border-radius: 6px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); }
.ae-rc-any-hex { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; }
.ae-fin-range:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-fin-range { width: 100%; accent-color: var(--ui-accent); }
.ae-glass-slider { display: flex; align-items: center; gap: 10px; width: min(15rem, 42vw); }
.ae-select { font: inherit; font-size: 0.8125rem; padding: 6px 10px; border-radius: 8px; cursor: pointer; min-width: 9.5rem;
  color: var(--ui-text-primary); background: var(--ui-bg-secondary, transparent); border: 1px solid var(--ui-stroke-secondary); }
.ae-select:hover { background: var(--ui-bg-quaternary); }
.ae-select option { color: var(--ui-text-primary); background: var(--ui-bg-elevated, var(--ui-bg-chrome, Canvas)); }
.ae-select-trigger { min-width: 9.5rem; }
.ae-select:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-pop-sched { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; color: var(--ui-text-secondary); }
.ae-pop-sched > span { flex: 1; }
.ae-sched { display: flex; flex-direction: column; gap: 4px; }
.ae-sched-body { display: flex; flex-direction: column; gap: 10px; margin: 4px 0 8px; padding: 14px; border-radius: 14px;
  background: var(--ui-widget-surface-background, var(--ui-bg-elevated)); box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-tl { position: relative; direction: ltr; height: 34px; border-radius: 10px; background: var(--ui-bg-quaternary); margin-bottom: 14px; }
.ae-tl-part { position: absolute; top: 0; bottom: 0; box-shadow: inset -1px 0 0 rgba(0,0,0,0.25); }
.ae-tl-part:first-child { border-radius: 10px 0 0 10px; }
.ae-tl-now { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; border-radius: 2px; background: var(--ui-text-primary);
  box-shadow: 0 0 0 2px var(--ui-bg-elevated, rgba(0,0,0,0.4)); }
.ae-tl-hours { position: absolute; left: 0; right: 0; top: 38px; display: flex; justify-content: space-between;
  font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.625rem; color: var(--ui-text-tertiary); }
.ae-sched-status { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
  font-size: 0.8125rem; color: var(--ui-text-secondary); }
.ae-sched-slot { display: grid; grid-template-columns: 14px 5.5rem 7rem minmax(0, 1fr); align-items: center; gap: 10px; }
.ae-tpick { display: contents; }
.ae-tcurrent { display: flex; align-items: center; gap: 10px; min-width: 0; width: 100%; padding: 4px 10px 4px 4px; border-radius: 9px; border: 1px solid var(--ui-stroke-tertiary);
  background: var(--ui-bg-quinary, transparent); color: var(--ui-text-primary); font: inherit; font-size: 0.8125rem; text-align: start; cursor: pointer; }
.ae-tcurrent:hover { background: var(--chrome-action-hover, var(--ui-bg-quaternary)); }
.ae-tcurrent:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-tmini { width: 48px; flex: none; }
.ae-tmini > .ae-tthumb { width: 100%; border-radius: 5px; }
.ae-tcurrent > .ae-tname { flex: 1; min-width: 0; }
.ae-tgrid { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; max-height: 300px; overflow-y: auto; padding: 4px; overscroll-behavior: contain; outline: none; }
.ae-tcard { min-width: 0; }
.ae-tthumb { position: relative; display: block; aspect-ratio: 16 / 10; border-radius: 6px; overflow: hidden; background: var(--ui-bg-quaternary);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 12%, transparent); }
.ae-tthumb > i { position: absolute; left: 12%; height: 7%; border-radius: 99px; opacity: 0.8; }
.ae-tthumb > i:nth-child(1) { top: 24%; width: 58%; }
.ae-tthumb > i:nth-child(2) { top: 40%; width: 42%; }
.ae-tthumb > i:nth-child(3) { top: 62%; width: 22%; opacity: 1; }
.ae-tthumb[data-keep] { background: repeating-linear-gradient(135deg, var(--ui-bg-quaternary) 0 6px, transparent 6px 12px); }
.ae-tname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ae-sched-swatch { width: 14px; height: 14px; border-radius: 4px; box-shadow: inset 0 0 0 1px var(--ui-stroke-secondary); }
.ae-sched-name { font-size: 0.8125rem; color: var(--ui-text-primary); }
.ae-time { display: inline-flex; align-items: center; justify-content: space-between; gap: 6px; min-width: 0; font-variant-numeric: tabular-nums; cursor: pointer; }
.ae-wheel-pop { width: auto; padding: 8px; }
.ae-wheels { position: relative; display: flex; align-items: center; gap: 2px; }
.ae-wheels::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 30px; margin-top: -15px; border-radius: 8px; background: var(--ui-bg-quaternary); pointer-events: none; }
.ae-wheel { position: relative; width: 2.75rem; height: 150px; overflow-y: auto; scroll-snap-type: y mandatory; scrollbar-width: none; overscroll-behavior: contain; outline: none; border-radius: 8px;
  -webkit-mask-image: linear-gradient(transparent, #000 34%, #000 66%, transparent); mask-image: linear-gradient(transparent, #000 34%, #000 66%, transparent); }
.ae-wheel::-webkit-scrollbar { display: none; }
.ae-wheel:focus-visible { background: color-mix(in srgb, var(--ui-accent) 14%, transparent); }
.ae-wheel-item { display: block; width: 100%; height: 30px; padding: 0; scroll-snap-align: center; border: 0; background: none; font: inherit; font-size: 0.9375rem;
  font-variant-numeric: tabular-nums; color: var(--ui-text-tertiary); cursor: pointer; }
.ae-wheel-item:hover { color: var(--ui-text-secondary); }
.ae-wheel-item[data-on] { color: var(--ui-text-primary); font-weight: 600; }
.ae-wheel-sep { position: relative; color: var(--ui-text-secondary); font-weight: 600; }
.ae-wheel-period { position: relative; display: flex; flex-direction: column; gap: 4px; margin-inline-start: 6px; }
.ae-wheel-period > button { padding: 4px 9px; border-radius: 6px; border: 1px solid var(--ui-stroke-tertiary); background: none; color: var(--ui-text-secondary);
  font: inherit; font-size: 0.75rem; cursor: pointer; }
.ae-wheel-period > button[aria-pressed='true'] { border-color: transparent; background: var(--ui-accent); color: var(--ui-accent-foreground, #fff); }
@media (max-width: 560px) { .ae-sched-slot { grid-template-columns: 14px 1fr 6.5rem; } .ae-tcurrent { grid-column: 2 / -1; } }
.ae-fin-val { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; color: var(--ui-text-tertiary); min-width: 3.2em; text-align: right; }
@media (max-width: 720px) { .ae-ed { grid-template-columns: minmax(0, 1fr); } }
.ae-ed-sec { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ae-ed-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 22px; }
.ae-ed-head > .ae-ed-legend { margin: 0; }
.ae-ed-hint { font-size: 0.71875rem; line-height: 1.4; color: var(--ui-text-tertiary); }
.ae-ed-switches { display: flex; flex-direction: column; border-radius: 9px; border: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
.ae-ed-switch { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 11px; font-size: 0.8125rem; color: var(--ui-text-primary); cursor: pointer; }
.ae-ed-switch + .ae-ed-switch { border-top: 1px solid color-mix(in srgb, currentColor 8%, transparent); }
.ae-tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.ae-tile { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 0; border: 0; background: none; font: inherit; text-align: start; color: var(--ui-text-secondary); cursor: pointer; }
.ae-tile-sw { display: block; height: 40px; border-radius: 8px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); transition: transform 120ms ease, box-shadow 120ms ease; }
.ae-tile:hover .ae-tile-sw { box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 45%, transparent); }
.ae-tile[data-state="open"] .ae-tile-sw { box-shadow: 0 0 0 2px var(--ui-accent); }
.ae-tile:active .ae-tile-sw { transform: scale(0.97); }
.ae-tile-label { font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ae-tile:hover .ae-tile-label, .ae-tile[data-state="open"] .ae-tile-label { color: var(--ui-text-primary); }
.ae-strip-row { display: flex; gap: 6px; }
.ae-strip { flex: 1; display: flex; gap: 2px; height: 40px; min-width: 0; border-radius: 8px; overflow: hidden; }
.ae-strip-seg { flex: 1; min-width: 0; padding: 0; border: 0; background: none; cursor: pointer; }
.ae-strip-seg > span { display: block; height: 100%; transition: box-shadow 120ms ease; }
.ae-strip-seg:hover > span { box-shadow: inset 0 0 0 1px color-mix(in srgb, #fff 50%, transparent); }
.ae-strip-seg:focus-visible { outline: none; }
.ae-strip-seg:focus-visible > span, .ae-strip-seg[data-state="open"] > span { box-shadow: inset 0 0 0 2px var(--ui-accent); }
.ae-strip-add { width: 40px; flex: none; display: inline-flex; align-items: center; justify-content: center; border-radius: 8px;
  border: 1px dashed var(--ui-stroke-secondary); background: transparent; color: var(--ui-text-tertiary); cursor: pointer; }
.ae-strip-add:hover { color: var(--ui-text-primary); border-color: currentColor; }
.ae-tile:focus-visible, .ae-strip-add:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; border-radius: 8px; }
.ae-ed-finish { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ae-ed-finish .ae-ed-style { width: 8.5rem; min-width: 0; flex: none; }
.ae-ed-finish .ae-ed-pattern { width: 7rem; min-width: 0; flex: none; }
.ae-ed-size { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--ui-text-secondary); }
.ae-ed-size .ae-fin-range { flex: 1; min-width: 40px; }
.ae-cp-pop { width: 15.5rem; padding: 10px; }
.ae-cp { display: flex; flex-direction: column; gap: 10px; }
.ae-cp-head { display: flex; align-items: center; justify-content: space-between; min-height: 22px; font-size: 0.75rem; font-weight: 600; color: var(--ui-text-primary); }
.ae-cp-x { width: 22px; height: 22px; border: 0; border-radius: 6px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  background: transparent; color: var(--ui-text-tertiary); }
.ae-cp-x:hover { color: var(--ui-text-primary); background: var(--ui-bg-quaternary); }
.ae-cp-sv { position: relative; height: 150px; border-radius: 6px; cursor: crosshair; touch-action: none;
  background-image: linear-gradient(to top, #000, rgba(0, 0, 0, 0)), linear-gradient(to right, #fff, rgba(255, 255, 255, 0)); }
.ae-cp-dot { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; border: 2px solid #fff; pointer-events: none;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.4); }
.ae-cp-hue { -webkit-appearance: none; appearance: none; width: 100%; height: 12px; margin: 0; border-radius: 99px; cursor: pointer;
  background: linear-gradient(to right, #f00, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00); }
.ae-cp-hue::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: transparent; border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.4); }
.ae-cp-sv:focus-visible, .ae-cp-hue:focus-visible, .ae-cp-x:focus-visible { outline: 2px solid var(--ui-accent); outline-offset: 2px; }
.ae-cp-row { display: flex; align-items: center; gap: 8px; }
.ae-cp-now { width: 28px; height: 28px; flex: none; border-radius: 6px; box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent); }
.ae-cp-hex { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; }
.ae-ed-reset { margin-inline-end: auto; }
.ae-ed-foot { margin-inline: calc(-1 * var(--dialog-body-padding, 1rem)); padding-inline: var(--dialog-body-padding, 1rem); background-color: var(--ui-chat-bubble-background) !important; border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
/* Desktop's redesigned shell: the gallery takes its page type (the display face for the title, the mono
   caption for section labels) and its squarer corners, from the redesign's own tokens. */
:root[data-shell='portal'] .ae-title { font-family: var(--portal-font-display); font-size: var(--portal-type-display-xl-size);
  font-weight: 300; line-height: 1.1; letter-spacing: var(--portal-tracking-display); }
:root[data-shell='portal'] .ae-h2 { font-family: var(--portal-font-mono); font-size: var(--portal-type-micro-size); font-weight: 400;
  letter-spacing: var(--portal-tracking-caption); }
:root[data-shell='portal'] .ae-card { border-radius: var(--portal-radius-tile, 12px); }
:root[data-shell='portal'] .ae-ask { border-radius: var(--portal-radius-panel, 9px); }
:root:lang(ar) .ae-h2, :root:lang(ar) .ae-ed-legend, :root:lang(ar) .ae-rc-exp { font-family: inherit; letter-spacing: 0; }
@keyframes ae-breathe { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
.ae-chip .ae-dot[data-on] { animation: ae-breathe 3.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ae-card, .ae-card-actions, .ae-rc-sw { transition: none; } .ae-chip .ae-dot[data-on] { animation: none; } }
`

export function Styles() {
  return <style>{CSS}</style>
}
