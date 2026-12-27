import { Avatar } from './avatar'
import { SymbolIcon } from './symbol'
import { Audience, PublishDialog } from './publish-dialog'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api'
import { prayerCategoryOptions, type PrayerCategory } from '@/lib/categories'

type Visibility = 'GROUP_ONLY' | 'PRIVATE' | 'PUBLIC'

type Props = {
  author: { displayName: string; username?: string; avatarUrl?: string | null }
  open: boolean
  onClose: () => void
  onCreated?: (visibility: Visibility) => void
  defaultGroupId?: string
}

const TITLE_MIN = 3
const TITLE_MAX = 120
const BODY_MIN = 10
const BODY_MAX = 4000

const VISIBILITY_ORDER: Visibility[] = ['GROUP_ONLY', 'PUBLIC', 'PRIVATE']

export function NewRequestModal({ open, onClose, onCreated, author, defaultGroupId }: Props) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const categoryOptions = prayerCategoryOptions()
  const visibilityOptions = VISIBILITY_ORDER.map((value) => ({
    value,
    label: t(`visibility.${value}.label`),
    description: t(`visibility.${value}.description`)
  }))
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [category, setCategory] = useState<PrayerCategory>('OTHER')
  const [visibility, setVisibility] = useState<Visibility>(defaultGroupId ? 'GROUP_ONLY' : 'PRIVATE')
  const [groupIds, setGroupIds] = useState<string[]>(defaultGroupId ? [defaultGroupId] : [])
  const [allowAnonymous, setAllowAnonymous] = useState(false)
  const [error, setError] = useState('')
  const titleInputRef = useRef<HTMLInputElement | null>(null)

  const groups = useQuery({
    queryKey: ['groups', 'mine', 'for-request'],
    enabled: open,
    queryFn: async () => {
      const res = await api.get<{ items: Array<{ id: string; name: string }> }>('/groups')
      return res.data.items
    }
  })

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post('/requests', {
        title,
        body,
        category,
        visibility,
        allowAnonymous,
        groupIds: visibility === 'GROUP_ONLY' ? groupIds : []
      })
    },
    onSuccess: async () => {
      setError('')
      const targetGroupIds = visibility === 'GROUP_ONLY' ? groupIds : []
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['feed'] }),
        ...targetGroupIds.map((gid) =>
          queryClient.invalidateQueries({ queryKey: ['group', gid, 'feed'] })
        )
      ])
      setTitle('')
      setBody('')
      setCategory('OTHER')
      setGroupIds([])
      setVisibility(defaultGroupId ? 'GROUP_ONLY' : 'PRIVATE')
      setAllowAnonymous(false)
      onCreated?.(visibility)
      onClose()
    },
    onError: (err: any) => {
      if (err?.response?.status === 401) {
        setError(t('request.errorSessionExpired'))
        return
      }
      if (!err?.response) {
        setError(t('request.errorBackendDown'))
        return
      }
      setError(err?.response?.data?.error?.message || t('request.errorCreate'))
    }
  })

  const titleValid = title.trim().length >= TITLE_MIN && title.trim().length <= TITLE_MAX
  const bodyValid = body.trim().length >= BODY_MIN && body.trim().length <= BODY_MAX

  const myGroups = groups.data ?? []

  const selectedNames = myGroups.filter(g => groupIds.includes(g.id)).map(g => g.name)
  const titleCounter = useMemo(() => `${title.trim().length}/${TITLE_MAX}`, [title])
  const bodyCounter = useMemo(() => `${body.trim().length}/${BODY_MAX}`, [body])

  // Changing the entry point must not send a draft to a previous group.
  const previousGroup = useRef(defaultGroupId)
  useEffect(() => {
    if (!open) return
    setError('')
    if (defaultGroupId !== previousGroup.current || (!title && !body && defaultGroupId)) {
      setGroupIds(defaultGroupId ? [defaultGroupId] : [])
      setVisibility(defaultGroupId ? 'GROUP_ONLY' : 'PRIVATE')
    }
    previousGroup.current = defaultGroupId
  }, [open, defaultGroupId])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (createMutation.isPending) return
    if (!titleValid) {
      titleInputRef.current?.focus()
      setError(t('request.titleRange', { min: TITLE_MIN, max: TITLE_MAX }))
      return
    }
    if (!bodyValid) {
      document.getElementById('pv-body')?.focus()
      setError(t('request.bodyRange', { min: BODY_MIN, max: BODY_MAX }))
      return
    }
    if (visibility === 'GROUP_ONLY' && (!groupIds.length || selectedNames.length !== groupIds.length)) {
      document.getElementById('publish-groups')?.focus()
      setError(t('request.selectGroup'))
      return
    }
    createMutation.mutate()
  }

  if (!open) return null
  const summary = visibility === 'PUBLIC' ? t('request.footPublic')
    : visibility === 'PRIVATE' ? t('request.footPrivate')
    : selectedNames.length ? t('request.audienceNames', { names: selectedNames.join(', ') }) : t('request.footSelectGroup')

  return (
    <PublishDialog heading={t('shell.newIntention')} onSubmit={onSubmit} onClose={onClose}
      busy={createMutation.isPending} error={error} summary={summary}
      action={createMutation.isPending ? t('request.publishing') : t('request.publish')}>
      <div className="writer">
        {allowAnonymous ? <span className="mask"><SymbolIcon name="anonymous" /></span> : <Avatar user={author} />}
        <strong>{allowAnonymous ? t('landing.privacyAnonName') : author.displayName}</strong>
        <label>
          {t('request.anonymousLabel')}
          <input type="checkbox" role="switch" checked={allowAnonymous} onChange={e => setAllowAnonymous(e.target.checked)} />
        </label>
      </div>
      {allowAnonymous && <p className="identity-note">{t('request.anonymousHelp')}</p>}
      <input id="pv-title" name="title" data-editor ref={titleInputRef} value={title} autoComplete="off"
        aria-label={t('request.titleLabel')} placeholder={t('request.titlePlaceholder')} maxLength={TITLE_MAX}
        onChange={e => { setTitle(e.target.value); setError('') }} />
      {title.length > 90 && <small>{titleCounter}</small>}
      <textarea id="pv-body" name="body" rows={4} value={body} maxLength={BODY_MAX}
        aria-label={t('request.bodyLabel')} placeholder={t('request.bodyPlaceholder')}
        onChange={e => { setBody(e.target.value); setError('') }} />
      <small>{bodyCounter}</small>
      <fieldset className="topics">
        <legend>{t('request.categoryLabel')}</legend>
        <div>
          {categoryOptions.map(option => (
            <button key={option.value} type="button" title={option.hint} aria-pressed={category === option.value}
              onClick={() => setCategory(option.value)}>
              <SymbolIcon name={option.value} size={19} />{option.label}
            </button>
          ))}
        </div>
      </fieldset>
      <Audience options={visibilityOptions} value={visibility} label={t('request.visibilityLabel')}
        onChange={next => { setVisibility(next); setError('') }} groups={myGroups} loading={groups.isLoading}
        selected={groupIds} onSelect={ids => { setGroupIds(ids); setError('') }} />
    </PublishDialog>
  )
}
