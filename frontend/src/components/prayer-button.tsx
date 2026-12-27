import { useState, type CSSProperties } from 'react'
import type { PrayerAction } from '@/lib/traditions'
import { SymbolIcon } from './symbol'
import './prayer-button.css'

type Props = {
  action: PrayerAction
  count: number
  active?: boolean
  disabled: boolean
  onPress: () => void
}

// Local to the tapped button, so refetches and other people's prayers never replay it.
export function PrayerButton({ action, count, active, disabled, onPress }: Props) {
  const [pulse, setPulse] = useState(0)
  const style = {
    '--rx-bg': action.bg, '--rx-border': action.border, '--rx-fg': action.fg, '--rx-dot': action.dot
  } as CSSProperties
  return (
    <button type="button" disabled={disabled} aria-pressed={active}
      aria-label={count ? `${action.label}, ${count}` : action.label}
      className={`rx prayer-button ${(active ?? count > 0) ? 'rx--on' : ''}`} style={style}
      onClick={() => { setPulse(n => n + 1); onPress() }}>
      <span className="rx__symbol" aria-hidden><SymbolIcon name={action.type} /></span>
      <span className="rx__label">{action.label}</span>
      {count > 0 && <span className="rx__count" key={count}>{count}</span>}
      {pulse > 0 && (
        <span className="prayer-fx" key={'fx' + pulse} aria-hidden
          onAnimationEnd={e => { if (e.target === e.currentTarget) setPulse(0) }}>
          <span className="prayer-halo" />
          <span className="prayer-medal"><SymbolIcon name={action.type} size={32} /></span>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ '--angle': i * 30 + 'deg', '--delay': (i % 3) * 42 + 'ms' } as CSSProperties} />
          ))}
        </span>
      )}
    </button>
  )
}
