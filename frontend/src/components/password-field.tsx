import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  help?: ReactNode
  recovery?: ReactNode
}

export function PasswordField({ label, help, recovery, ...input }: Props) {
  const id = useId()
  const { t } = useTranslation()
  const [shown, setShown] = useState(false)
  return (
    <div className="welcome__field">
      <div className="welcome__label-row">
        <label className="welcome__label" htmlFor={id}>{label}</label>
        {recovery}
      </div>
      <div className="password">
        <input {...input} type={shown ? 'text' : 'password'} spellCheck={false} autoCapitalize="none"
          id={id} aria-describedby={help ? id + '-help' : undefined} />
        <button type="button" aria-controls={id} aria-label={t(shown ? 'ui.hide' : 'ui.show')}
          onClick={() => setShown(previous => !previous)}>
          <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" aria-hidden>
            <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
            <circle cx="12" cy="12" r="3.5" />
            {shown && <path d="M3 3L21 21" />}
          </svg>
        </button>
      </div>
      {help && <span className="welcome__hint" id={id + '-help'}>{help}</span>}
    </div>
  )
}
