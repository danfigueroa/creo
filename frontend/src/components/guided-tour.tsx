import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { prayerActionsFor, type Tradition } from '@/lib/traditions'
import { useComposerStore } from '@/state/composer-store'
import { Flight } from './flight'
import { PrayerButton } from './prayer-button'
import { AudienceButtons } from './publish-dialog'
import { SymbolIcon } from './symbol'
import './guided-tour.css'

const steps = [
  { id: 'feed', path: '/feed', target: '.feed .tabs', icon: 'mural' },
  { id: 'pray', path: '/feed', target: '.feed .post__reactions', icon: 'I_PRAYED' },
  { id: 'write', path: '/feed', target: '.feed .composer', icon: 'edit' },
  { id: 'verse', path: '/feed', target: 'section.daily', icon: 'EVANGELICAL' },
  { id: 'search', path: '/feed', target: '.top__search, .top__searchbtn', icon: 'search' },
  { id: 'friends', path: '/friends', target: '.filters, .canvas__filter, .canvas__empty-title, .people__requests .canvas__h', icon: 'FRIENDS' },
  { id: 'groups', path: '/groups', target: '.canvas__headrow', icon: 'GROUP_ONLY' },
  { id: 'alerts', path: '/notifications', target: '.inbox-filters', icon: 'bell' },
  { id: 'profile', path: '/profile', target: '.pnav', icon: 'PUBLIC' },
  { id: 'finish', path: '/feed', target: '', icon: 'check' }
]

const memory = new Map<string, string>()
function remember(user: string, value: string) {
  memory.set(user, value)
  try { localStorage.setItem('creo:guide:v1:' + user, value) } catch { /* session only */ }
}
function progress(user: string) {
  if (memory.has(user)) return memory.get(user)
  try { return localStorage.getItem('creo:guide:v1:' + user) } catch { return undefined }
}
function stepPath(index: number) {
  const step = steps[index]
  return step.path + '?guia=' + step.id
}

export function GuideEntry({ userId, name }: { userId?: string; name?: string }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [, refresh] = useState(0)
  const saved = userId && progress(userId)
  const resume = steps.findIndex(s => s.id === saved)
  const visible = userId && (!saved || resume >= 0)
  const guideId = new URLSearchParams(location.search).get('guia')
  const active = steps.some(s => s.path === location.pathname && s.id === guideId)
  return (
    <>
      <div className="guide-title">
        <h1 className="feed__title">{t('nav.mural')}</h1>
        {userId && !visible && !active && (
          <button onClick={() => navigate(stepPath(0))}><SymbolIcon name="EVANGELICAL" size={17} />{t('guide.open')}</button>
        )}
      </div>
      {visible && !active && (
        <section className="guide-invite" aria-labelledby="guide-invite-title">
          <Flight />
          <div>
            <h2 id="guide-invite-title">{resume >= 0 ? t('guide.continue') :
              name?.trim() ? t('guide.hello', { name: name.trim().split(/\s+/)[0] }) : t('guide.welcome')}</h2>
            <p>{resume >= 0 ? t('guide.progress', { current: resume + 1, total: steps.length }) + ' · ' + t('guide.' + steps[resume].id + '.title') : t('guide.invite')}</p>
          </div>
          <footer>
            <button className="btn btn--primary" onClick={() => navigate(stepPath(Math.max(0, resume)))}>
              {t(resume >= 0 ? 'guide.resume' : 'guide.start')}
            </button>
            <button className="guide-link" onClick={() => { remember(userId, 'skipped'); refresh(n => n + 1) }}>{t('guide.skip')}</button>
          </footer>
        </section>
      )}
    </>
  )
}

function Practice({ tradition }: { tradition?: Tradition }) {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const { t } = useTranslation()
  return (
    <div className="guide-practice">
      <div>{prayerActionsFor(tradition).slice(0, 2).map(action => (
        <PrayerButton key={action.type} action={action} disabled={false} count={counts[action.type] ?? 0}
          onPress={() => setCounts(old => ({ ...old, [action.type]: (old[action.type] ?? 0) + 1 }))} />
      ))}</div>
      <small role="status">{t(Object.keys(counts).length ? 'guide.tested' : 'guide.practice')}</small>
    </div>
  )
}

function PrivacyPractice() {
  const { t } = useTranslation()
  const [value, setValue] = useState('PRIVATE')
  const options = ['GROUP_ONLY','PUBLIC','PRIVATE'].map(key => ({
    value: key, label: t('visibility.' + key + '.label'), description: t('visibility.' + key + '.description')
  }))
  return (
    <fieldset className="audience">
      <legend>{t('guide.preview')}</legend>
      <AudienceButtons options={options} value={value} onChange={setValue} />
      <small role="status">{t('visibility.' + value + '.description')}</small>
    </fieldset>
  )
}

export function GuidedTour({ userId, tradition }: { userId: string; tradition?: Tradition }) {
  const location = useLocation()
  const id = new URLSearchParams(location.search).get('guia')
  const index = steps.findIndex(step => step.path === location.pathname && step.id === id)
  if (index < 0) return null
  return <TourStep key={id} index={index} userId={userId} tradition={tradition} />
}

function TourStep({ index, userId, tradition }: { index: number; userId: string; tradition?: Tradition }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dialog = useRef<HTMLDialogElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const spotlight = useRef<HTMLDivElement>(null)
  const step = steps[index]
  const finish = step.id === 'finish'
  const move = (i: number) => navigate(stepPath(i), { replace: true })
  function close(status: string, path = '/feed') {
    remember(userId, status)
    navigate(path, { replace: true })
    window.scrollTo(0, 0)
  }

  useLayoutEffect(() => {
    remember(userId, step.id)
    const modal = dialog.current!
    const card = panel.current!
    const hole = spotlight.current!
    const previous = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    modal.showModal()
    card.focus({ preventScroll: true })
    // Re-measure after lazy route transitions, asynchronous content and viewport changes.
    function place() {
      const w = modal.clientWidth, h = modal.clientHeight
      const target = step.target && Array.from(document.querySelectorAll<HTMLElement>(step.target))
        .find(el => el.getClientRects().length > 0)
      const pw = card.offsetWidth
      const ph = card.offsetHeight
      let x = (w - pw) / 2, y = (h - ph) / 2
      hole.hidden = true
      if (target) {
        let r = target.getBoundingClientRect()
        const side = !!target.closest('.community')
        if (!side && !target.closest('.top') && (r.top < 75 || r.bottom + ph + 36 > h)) {
          window.scrollBy({ top: r.top - 92, behavior: 'instant' })
          r = target.getBoundingClientRect()
        }
        const left = Math.max(5, r.left - 5)
        const top = Math.max(5, r.top - 5)
        const right = Math.min(w - 5, r.right + 5)
        const bottom = Math.min(h - 5, r.bottom + 5)
        if (right > left && bottom > top) {
          Object.assign(hole.style, { left: left + 'px', top: top + 'px', width: right-left+'px', height: bottom-top+'px' })
          hole.hidden = false
          x = Math.min(w - pw - 12, Math.max(12, (left + right - pw) / 2))
          if (side && left > pw + 36) {
            x = left - pw - 20
            y = Math.min(h - ph - 12, Math.max(12, (top + bottom - ph) / 2))
          } else if (bottom + ph + 30 <= h) y = bottom + 16
          else if (top > ph + 30) y = top - ph - 16
          else if (h - bottom >= 274) {
            card.style.maxHeight = h - bottom - 28 + 'px'
            y = bottom + 16
          } else {
            // Very short landscape viewports can only fit the dialog.
            hole.hidden = true
            x = (w - pw) / 2
          }
        }
      }
      modal.classList.toggle('guide-dim', hole.hidden)
      card.style.left = x + 'px'
      card.style.top = y + 'px'
    }
    place()
    function resetSize() {
      card.style.removeProperty('max-height')
      place()
    }
    window.addEventListener('resize', resetSize)
    const observer = new ResizeObserver(place)
    observer.observe(modal)
    observer.observe(card)
    const content = document.querySelector('.app')
    if (content) observer.observe(content)
    const changes = new MutationObserver(place)
    if (content) changes.observe(content, { childList: true, subtree: true })
    const timer = window.setTimeout(place, 350)
    return () => {
      window.clearTimeout(timer)
      changes.disconnect()
      window.removeEventListener('resize', resetSize)
      observer.disconnect()
      modal.close()
      document.documentElement.style.overflow = previous
    }
  }, [step, userId])

  return (
    <dialog className="guide-dialog" ref={dialog} aria-labelledby="guide-heading" aria-describedby="guide-description"
      onCancel={e => { e.preventDefault(); close(step.id) }}>
      <div aria-hidden="true" className="guide-hole" ref={spotlight} hidden />
      <div className="guide-panel" tabIndex={-1} ref={panel}>
        <header>
          <SymbolIcon name={step.icon} />
          <span>{t('guide.progress', { current: index+1, total: steps.length })}</span>
          <button className="guide-link" onClick={() => close(step.id)}>{t('guide.pause')}</button>
        </header>
        <progress aria-label={t('guide.open')} max={steps.length} value={index+1} />
        <div className="guide-copy">
          {finish && <Flight />}
          <h2 id="guide-heading">{t('guide.' + step.id + '.title')}</h2>
          <p id="guide-description">{t('guide.' + step.id + '.body')}</p>
          {step.id === 'pray' && <Practice tradition={tradition} />}
          {step.id === 'write' && <PrivacyPractice />}
          {finish && <div className="guide-actions">
            <button onClick={() => { close('done'); useComposerStore.getState().openComposer() }}>
              <SymbolIcon name="edit" size={18} />{t('shell.newIntention')}
            </button>
            <button onClick={() => close('done','/feed?scope=public')}>
              <SymbolIcon name="PUBLIC" size={18} />{t('guide.explore')}
            </button>
          </div>}
        </div>
        <footer>
          {index > 0 && <button className="guide-link" onClick={() => move(index-1)}>{t('common.back')}</button>}
          <button className="btn btn--primary" onClick={() => finish ? close('done') : move(index+1)}>
            {t(finish ? 'guide.done' : 'guide.next')}
          </button>
        </footer>
      </div>
    </dialog>
  )
}
