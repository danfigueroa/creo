import { useEffect, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { api } from '@/lib/api'
import { useSessionStore } from '@/state/session-store'

type Invite = { id: string; state: string; expiresAt: string; token?: string }

export function GroupInvites({ groupId }: { groupId: string }) {
  const { t, i18n } = useTranslation()
  const url = '/groups/' + groupId + '/invites'
  const [link, setLink] = useState('')
  const list = useQuery({
    queryKey: ['group', groupId, 'invites'],
    queryFn: async () => (await api.get<{ items: Invite[] }>(url)).data.items
  })
  const action = useMutation({
    mutationFn: async (id?: string) => {
      setLink('')
      if (id) await api.delete(url + '/' + id)
      else {
        const { data } = await api.post<{ items: Invite[] }>(url)
        setLink(location.origin + '/invite#' + data.items[0].token)
      }
    },
    onSuccess: () => list.refetch()
  })
  return <section className="detail__section">
    <h2 className="detail__h2">{t('invite.title')}</h2>
    <p>{t('invite.help')}</p>
    <button className="btn btn--primary" disabled={action.isPending} onClick={() => action.mutate(undefined)}>{t('invite.create')}</button>
    {link && <label className="field">{t('invite.copy')}
      <input readOnly value={link} onFocus={e => e.target.select()} />
    </label>}
    {(list.isError || action.isError) && <p role="alert">{t('invite.error')}</p>}
    {list.data?.map(item => <p key={item.id}>
      {item.id.slice(0, 8)} · {t('invite.' + item.state)} · {new Date(item.expiresAt).toLocaleString(i18n.language)}{' '}
      {item.state === 'pending' && <button className="btn" disabled={action.isPending} onClick={() => action.mutate(item.id)}>{t('invite.revoke')}</button>}
    </p>)}
  </section>
}

const storageKey = 'creo:invite'
export function InvitePage() {
  const { t } = useTranslation()
  const user = useSessionStore(s => s.accessToken)
  const { hash } = useLocation()
  const [token] = useState(() => hash.slice(1) || sessionStorage.getItem(storageKey) || '')
  const valid = /^[a-f0-9]{64}$/.test(token)
  useEffect(() => {
    if (valid && !user) sessionStorage.setItem(storageKey, token)
    if (user) sessionStorage.removeItem(storageKey)
  }, [user, token, valid])
  const preview = useQuery({
    queryKey: ['invite-preview', token], enabled: !!user && valid, retry: false, gcTime: 0,
    queryFn: async () => (await api.post<{ name: string }>('/invites/redeem', { token })).data.name
  })
  const join = useMutation({
    mutationFn: () => api.post('/invites/redeem', { token, confirm: true })
  })
  return <main className="canvas" style={{ maxWidth: 600, margin: '8vh auto', padding: 24 }}>
    <h1 className="feed__title">{t('invite.title')}</h1>
    {join.isSuccess ? <p role="status">{t('group.pendingRequest')}</p>
      : !valid || preview.isError || join.isError ? <p role="alert">{t('invite.error')}</p>
      : !user ? <Link className="btn btn--primary" to="/auth?next=%2Finvite">{t('invite.login')}</Link>
      : preview.data ? <><h2>{preview.data}</h2><p>{t('invite.approval')}</p>
        <button className="btn btn--primary" disabled={join.isPending} onClick={() => join.mutate()}>{t('group.requestJoin')}</button></>
      : <p>{t('common.loading')}</p>}
    {user && <p><Link to="/groups">{t('groups.title')}</Link></p>}
  </main>
}
