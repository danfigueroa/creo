import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api'
import { useSessionStore } from '@/state/session-store'
import { useConfirm } from './confirm-dialog'

export const reportsEnabled = import.meta.env.VITE_CONTENT_REPORTS === 'true'
const key = (viewer: string, id: string) => 'creo:hidden:' + viewer + ':' + id
export function isHidden(viewer: string | undefined, id: string) {
  try { return !!viewer && sessionStorage.getItem(key(viewer, id)) === '1' } catch { return false }
}

export function ReportButton({ id, updateId, viewer }: { id: string; updateId?: string; viewer: string }) {
  const { t } = useTranslation()
  const [reason, setReason] = useState('privacy')
  const [hidden, setHidden] = useState(isHidden(viewer, id))
  const report = useMutation({
    mutationFn: () => api.post('/requests/' + id + '/reports', { reason, updateId })
  })
  return <details className="detail__section">
    <summary>{t('reports.title')}</summary>
    {report.isSuccess ? <p role="status">{t('reports.received')}</p> : <>
      <p>{t('reports.notice')}</p>
      <label>{t('reports.reason')}{' '}
        <select value={reason} onChange={e => setReason(e.target.value)}>
          {['privacy', 'abuse', 'fraud', 'other'].map(value =>
            <option key={value} value={value}>{t('reports.' + value)}</option>)}
        </select>
      </label>
      <button type="button" className="btn" disabled={report.isPending} onClick={() => report.mutate()}>{t('reports.send')}</button>
      {report.isError && <p role="alert">{t('reports.error')}</p>}
    </>}
    {!updateId && <button type="button" className="btn" onClick={() => {
      try {
        sessionStorage.setItem(key(viewer, id), hidden ? '0' : '1')
        setHidden(!hidden)
      } catch { window.alert(t('reports.error')) }
    }}>{t(hidden ? 'reports.show' : 'reports.session')}</button>}
  </details>
}

type Report = { id: string; reason: string; version: string; content: string; isUpdate: boolean }
export function ReportQueue() {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const token = useSessionStore(s => s.accessToken)
  const scope = useMemo(() => crypto.randomUUID(), [token])
  const list = useQuery({
    queryKey: ['moderation', 'reports', scope], gcTime: 0, enabled: !!token,
    queryFn: async () => (await api.get<{ items: Report[] }>('/moderation/reports')).data.items
  })
  const resolve = useMutation({
    mutationFn: ({ item, decision }: { item: Report; decision: string }) =>
      api.patch('/moderation/reports/' + item.id, { decision, version: item.version }),
    onSettled: () => list.refetch()
  })
  if (list.isError) return <p role="alert">{t('reports.error')}</p>
  if (!list.data?.length) return null
  return <section className="detail__section">
    <h2>{t('reports.queue')}</h2>
    {resolve.isError && <p role="alert">{t('reports.error')}</p>}
    {list.data.map(item => <article key={item.id} className="post">
      <strong>{t(item.isUpdate ? 'reports.update' : 'reports.request')} · {t('reports.' + item.reason)}</strong>
      <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{item.content}</p>
      {['keep', 'hide'].map(decision => <button key={decision} className="btn" disabled={resolve.isPending}
        onClick={async () => {
          const label = t('reports.' + decision)
          if (await confirm({ title: label, description: t('reports.audit'), confirmLabel: label, destructive: decision === 'hide' })) {
            resolve.mutate({ item, decision })
          }
        }}>{t('reports.' + decision)}</button>)}
    </article>)}
  </section>
}
