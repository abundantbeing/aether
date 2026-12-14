import { sdk } from '../sdk.js'
import { useEffect, useRef } from 'react'

import { surface } from '../surface.js'

const STYLE = { position: 'absolute', left: 0, right: 0, top: 0, height: 0, borderRadius: 'inherit', pointerEvents: 'none', visibility: 'hidden' }

let count = 0

function useSession() {
  const scope = typeof sdk.useComposerSession === 'function' ? sdk.useComposerSession() : null
  return (scope && (scope.sessionId || scope.storedSessionId)) || null
}

export function ComposerLedge() {
  const ref = useRef(null)
  const session = useSession()
  useEffect(() => {
    const key = `ledge-${++count}`
    if (ref.current) surface.addLedge(key, ref.current, session)
    return () => surface.removeLedge(key)
  }, [session])
  return <span aria-hidden="true" data-aether-ledge="" ref={ref} style={STYLE} />
}
