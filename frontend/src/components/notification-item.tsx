import type { CSSProperties } from 'react'
import { Avatar } from '@/components/avatar'
import { SymbolIcon } from '@/components/symbol'
import { prayerActionByType } from '@/lib/traditions'
import { copyFor, relativeTime, type Notification } from '@/lib/notifications'

type Props = {
  notification: Notification
  onSelect: (n: Notification) => void
  compact?: boolean
}

// Uma linha de notificação, usada na página e no painel do sino. Não lida ganha
// ponto e fundo marcados — antes a diferença era um tom de creme quase invisível.
export function NotificationItem({ notification: n, onSelect, compact }: Props) {
  const unread = !n.readAt
  const actorUser = n.actor
    ? { displayName: n.actor.displayName, username: n.actor.username, avatarUrl: n.actor.avatarUrl }
    : { displayName: '·' }
  // O tipo de oração vem no payload da reação; mostrar qual foi diz mais do
  // que "orou pelo seu pedido".
  const action =
    n.type === 'PRAYED' || n.type === 'VERSE_SHARE_PRAYED' ? prayerActionByType(n.payload?.actionType) : undefined

  const icon = action?.type ?? ({
    GROUP: 'GROUP_ONLY', FRIENDSHIP: 'FRIENDS', MILESTONE: 'THANKSGIVING',
    VERSE_SHARE: 'EVANGELICAL', PRAYER_REQUEST: 'I_PRAYED'
  }[n.subjectType] ?? 'bell')
  const text = copyFor(n)
  const actor = n.actor?.displayName || n.actor?.username
  return (
    <button
      type="button"
      onClick={() => onSelect(n)}
      className={`notif${compact ? ' notif--compact' : ''}${unread ? ' notif--unread' : ''}`}
    >
      <span className="inbox-face" data-kind={n.subjectType} aria-hidden>
        {n.actor && <Avatar user={actorUser} size={compact ? 'sm' : 'md'} />}
        <span className={n.actor ? 'inbox-badge' : 'inbox-icon'}><SymbolIcon name={icon} size={n.actor ? 14 : 22} /></span>
      </span>
      <div className="notif__body">
        <div className="notif__line">{actor && text.startsWith(actor)
          ? <><strong>{actor}</strong>{text.slice(actor.length)}</> : text}</div>
        <div className="notif__meta">
          {action && (
            <span
              className="notif__rx"
              style={{ '--rx-bg': action.bg, '--rx-border': action.border, '--rx-fg': action.fg } as CSSProperties}
            >
              <span className="notif__rx-glyph">
                <SymbolIcon name={action.type} size={12} />
              </span>
              {action.label}
            </span>
          )}
          <span className="notif__when">{relativeTime(n.createdAt)}</span>
        </div>
      </div>
      {unread && <span className="notif__dot" aria-hidden />}
    </button>
  )
}
