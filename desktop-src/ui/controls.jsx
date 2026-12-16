import { sdk } from '../sdk.js'
import { useT } from '../i18n.js'
import { useEffect, useRef, useState } from 'react'

const HEX = /^#[0-9a-f]{6}$/
const SHORT = /^#[0-9a-f]{3}$/

export function asHex(text) {
  const raw = String(text || '').trim().toLowerCase()
  const hex = raw.startsWith('#') ? raw : `#${raw}`
  if (HEX.test(hex)) return hex
  if (SHORT.test(hex)) return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
  return null
}

function toHsv(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max }
}

function toHex({ h, s, v }) {
  const f = n => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return `#${[f(5), f(3), f(1)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`
}

const clamp = x => Math.min(1, Math.max(0, x))

function Panel({ label, onChange, onRemove, removeLabel, value }) {
  const tr = useT()
  const [hsv, setHsv] = useState(() => toHsv(value))
  const [text, setText] = useState(value)
  const area = useRef(null)
  useEffect(() => {
    if (toHex(hsv) !== value) setHsv(toHsv(value))
    setText(value)
  }, [value])
  const pick = next => {
    setHsv(next)
    onChange(toHex(next))
  }
  const drag = event => {
    const box = area.current.getBoundingClientRect()
    pick({ ...hsv, s: clamp((event.clientX - box.left) / box.width), v: 1 - clamp((event.clientY - box.top) / box.height) })
  }
  const nudge = event => {
    const step = event.shiftKey ? 0.1 : 0.02
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    pick({ ...hsv, s: clamp(hsv.s + move[0]), v: clamp(hsv.v + move[1]) })
  }
  return (
    <div className="ae-cp">
      <div className="ae-cp-head">
        <span>{label}</span>
        {onRemove ? (
          <button aria-label={removeLabel} className="ae-cp-x" onClick={onRemove} title={removeLabel} type="button">
            <sdk.Codicon name="trash" />
          </button>
        ) : null}
      </div>
      <div
        aria-label={tr('editor.pick', { label })}
        className="ae-cp-sv"
        onKeyDown={nudge}
        onPointerDown={event => {
          event.currentTarget.setPointerCapture(event.pointerId)
          drag(event)
        }}
        onPointerMove={event => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event)
        }}
        ref={area}
        role="application"
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
        tabIndex={0}
      >
        <span className="ae-cp-dot" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: value }} />
      </div>
      <input
        aria-label={tr('editor.hue', { label })}
        className="ae-cp-hue"
        max={359}
        min={0}
        onChange={event => pick({ ...hsv, h: Number(event.target.value) })}
        type="range"
        value={Math.round(hsv.h)}
      />
      <div className="ae-cp-row">
        <span className="ae-cp-now" style={{ backgroundColor: value }} />
        <sdk.Input
          aria-label={tr('editor.hex', { label })}
          className="ae-cp-hex"
          onBlur={() => setText(value)}
          onChange={event => {
            setText(event.target.value)
            const hex = asHex(event.target.value)
            if (hex) onChange(hex)
          }}
          onFocus={event => event.target.select()}
          spellCheck={false}
          value={text}
        />
      </div>
    </div>
  )
}

export function ColourButton({ children, className, label, onChange, onRemove, removeLabel, value }) {
  const tr = useT()
  return (
    <sdk.Popover>
      <sdk.PopoverTrigger asChild>
        <button aria-label={tr('editor.pick', { label })} className={className} title={`${label} ${value}`} type="button">
          {children}
        </button>
      </sdk.PopoverTrigger>
      <sdk.PopoverContent
        align="start"
        className="ae-cp-pop"
        onOpenAutoFocus={event => {
          event.preventDefault()
          const hex = event.target && event.target.querySelector && event.target.querySelector('.ae-cp-hex')
          if (hex) hex.focus()
        }}
        side="bottom"
      >
        <Panel label={label} onChange={onChange} onRemove={onRemove} removeLabel={removeLabel} value={value} />
      </sdk.PopoverContent>
    </sdk.Popover>
  )
}

export function ColourTile({ label, onChange, value }) {
  return (
    <ColourButton className="ae-tile" label={label} onChange={onChange} value={value}>
      <span className="ae-tile-sw" style={{ backgroundColor: value }} />
      <span className="ae-tile-label">{label}</span>
    </ColourButton>
  )
}

export function Picker({ label, value, options, onChange, className = '' }) {
  if (sdk.Select && sdk.SelectTrigger && sdk.SelectContent && sdk.SelectItem && sdk.SelectValue) {
    return (
      <sdk.Select onValueChange={onChange} value={value || '__none'}>
        <sdk.SelectTrigger aria-label={label} className={`ae-select-trigger ${className}`}>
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
    <select aria-label={label} className={`ae-select ${className}`} onChange={event => onChange(event.target.value)} value={value || '__none'}>
      {options.map(o => <option key={o.value || '__none'} value={o.value || '__none'}>{o.label}</option>)}
    </select>
  )
}
