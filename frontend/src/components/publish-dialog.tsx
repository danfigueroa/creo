import { useLayoutEffect, useRef, type ReactNode, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { SymbolIcon } from './symbol'

type PublishProps = {
  heading: string
  action: string
  busy: boolean
  error: string
  summary: string
  onSubmit: (event: FormEvent) => void
  onClose: () => void
  children: ReactNode
}

export function PublishDialog({ heading, action, busy, error, summary, onClose, onSubmit, children }: PublishProps) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    if (window.matchMedia('(pointer:fine)').matches) {
      dialog.querySelector<HTMLElement>('[data-editor]')?.focus()
    }
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])

  return (
    <dialog ref={ref} className="publish" aria-labelledby="publish-title"
      onCancel={event => { event.preventDefault(); if (!busy) onClose() }}>
      <form onSubmit={onSubmit}>
        <header>
          <h2 id="publish-title">{heading}</h2>
          <button type="button" aria-label={t('common.close')} onClick={onClose} disabled={busy}><SymbolIcon name="close" /></button>
        </header>
        <div className="publish__content">
          <fieldset disabled={busy}>{children}</fieldset>
        </div>
        <footer>
          <div aria-live="polite">{error ? <span role="alert">{error}</span> : summary}</div>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {action}{busy ? <i className="spinner" /> : <SymbolIcon name="send" size={17} />}
          </button>
        </footer>
      </form>
    </dialog>
  )
}

type AudienceProps<T extends string> = {
  label: string
  options: { value: T; label: string; description: string }[]
  value: T
  onChange: (value: T) => void
  loading: boolean
  groups: { id: string; name: string }[]
  selected: string[]
  onSelect: (ids: string[]) => void
}

export function Audience<T extends string>({ label, options, value, onChange, groups, loading, selected, onSelect }: AudienceProps<T>) {
  const { t } = useTranslation()
  return (
    <fieldset className="audience">
      <legend>{label}</legend>
      <AudienceButtons options={options} value={value} onChange={onChange} />
      {value === 'GROUP_ONLY' && (
        <div className="audience__groups" tabIndex={-1} id="publish-groups" role="group" aria-label={t('request.selectGroupsLabel')}>
          {loading ? t('request.loadingGroups') : !groups.length ? t('request.noGroups') :
            groups.map(group => {
              const checked = selected.includes(group.id)
              return (
                <label key={group.id}>
                  <input type="checkbox" checked={checked} onChange={() => onSelect(checked
                    ? selected.filter(id => id !== group.id) : [...selected, group.id])} />
                  {group.name}
                </label>
              )
            })}
        </div>
      )}
    </fieldset>
  )
}

export function AudienceButtons<T extends string>({ options, value, onChange }: Pick<AudienceProps<T>, 'options' | 'value' | 'onChange'>) {
  return (
    <div className="audience__buttons">
      {options.map(option => (
        <button key={option.value} type="button" title={option.description}
          aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          <SymbolIcon name={option.value} size={17} />{option.label}
        </button>
      ))}
    </div>
  )
}
