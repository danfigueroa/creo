import { Audience, PublishDialog } from './publish-dialog'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { api } from '@/lib/api'
import type { BibleVerse, VerseShareVisibility } from '@/components/feed-card'

type Props = {
  open: boolean
  verse: BibleVerse | null
  onClose: () => void
  onShared?: () => void
}

// Espelha verseCommentMaxRunes no service Go.
const COMMENT_MAX = 500

const VISIBILITY_ORDER: VerseShareVisibility[] = ['PUBLIC', 'FRIENDS', 'GROUP_ONLY', 'PRIVATE']

export function ShareVerseModal({ open, verse, onClose, onShared }: Props) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [comment, setComment] = useState('')
  const [visibility, setVisibility] = useState<VerseShareVisibility>('PUBLIC')
  const [groupIds, setGroupIds] = useState<string[]>([])
  const [error, setError] = useState('')
  const commentRef = useRef<HTMLTextAreaElement | null>(null)

  const visibilityOptions = VISIBILITY_ORDER.map((value) => ({
    value,
    label: t(`verseVisibility.${value}.label`),
    description: t(`verseVisibility.${value}.description`)
  }))

  const groups = useQuery({
    queryKey: ['groups', 'mine', 'for-request'],
    enabled: open,
    queryFn: async () => {
      const res = await api.get<{ items: Array<{ id: string; name: string }> }>('/groups')
      return res.data.items
    }
  })

  const shareMutation = useMutation({
    mutationFn: async () => {
      await api.post('/verses/shares', {
        verseId: verse?.id,
        comment: comment.trim(),
        visibility,
        groupIds: visibility === 'GROUP_ONLY' ? groupIds : []
      })
    },
    onSuccess: async () => {
      setError('')
      const targetGroupIds = visibility === 'GROUP_ONLY' ? groupIds : []
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['feed'] }),
        queryClient.invalidateQueries({ queryKey: ['verse', 'today'] }),
        ...targetGroupIds.map((gid) => queryClient.invalidateQueries({ queryKey: ['group', gid, 'feed'] }))
      ])
      onShared?.()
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
      setError(err?.response?.data?.error?.message || t('verse.errorShare'))
    }
  })

  const commentValid = comment.trim().length <= COMMENT_MAX

  const myGroups = groups.data ?? []
  const commentCounter = useMemo(() => `${comment.trim().length}/${COMMENT_MAX}`, [comment])

  useEffect(() => {
    if (!open) {
      // Reabrir o modal não deve herdar o rascunho do compartilhamento anterior.
      setComment('')
      setVisibility('PUBLIC')
      setGroupIds([])
      setError('')
      return
    }
  }, [open])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (shareMutation.isPending) return
    if (!commentValid) {
      commentRef.current?.focus()
      setError(t('verse.commentTooLong', { max: COMMENT_MAX }))
      return
    }
    if (visibility === 'GROUP_ONLY' && groupIds.length === 0) {
      document.getElementById('publish-groups')?.focus()
      setError(t('request.selectGroup'))
      return
    }
    shareMutation.mutate()
  }

  if (!open || !verse) return null
  return (
    <PublishDialog heading={t('verse.shareCta')} onSubmit={onSubmit} onClose={onClose}
      busy={shareMutation.isPending} error={error}
      summary={visibilityOptions.find(o => o.value === visibility)!.description}
      action={shareMutation.isPending ? t('verse.sharing') : t('verse.shareAction')}>
      <blockquote className="verse">
        <p className="verse__text">{verse.text || t('verse.textUnavailable')}</p>
        <cite className="verse__ref">{verse.reference}</cite>
      </blockquote>
      <textarea data-editor ref={commentRef} name="comment" aria-label={t('verse.commentLabel')}
        rows={3} maxLength={COMMENT_MAX} placeholder={t('verse.commentPlaceholder')}
        value={comment} onChange={e => setComment(e.target.value)} />
      <small>{commentCounter}</small>
      <Audience options={visibilityOptions} value={visibility} label={t('verse.visibilityLabel')}
        onChange={next => { setVisibility(next); setError('') }} groups={myGroups} loading={groups.isLoading}
        selected={groupIds} onSelect={ids => { setGroupIds(ids); setError('') }} />
    </PublishDialog>
  )
}
