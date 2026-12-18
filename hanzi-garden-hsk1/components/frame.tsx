'use client'
import { usePathname } from 'next/navigation'
import { useRef, useEffect, type ReactNode } from 'react'
import { useGarden } from './garden'
import { Action, Button, Icon, Sync } from './ui'
import { Sources } from './sources'
import { streak, words } from '@/lib/course'
import { wrong } from '@/lib/progress'

function Modal() {
  const { dialog, close, t } = useGarden()
  const ref = useRef<HTMLDialogElement>(null)
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (dialog) {
      if (!el.open) el.showModal()
      if (body.current) body.current.scrollTop = 0
    } else el.close()
  }, [dialog])
  return (
    <dialog
      ref={ref}
      id="dialog"
      aria-labelledby="dt"
      onCancel={close}
      onClick={(event) => {
        if (event.target !== ref.current) return
        const r = event.currentTarget.getBoundingClientRect()
        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        )
          close()
      }}
    >
      {dialog && (
        <>
          <div className="row dialogHeader">
            <h2 id="dt">{dialog.title}</h2>
            <Button className="dialogClose" icon="X" onClick={close}>
              {t('Close')}
            </Button>
          </div>
          <div className="dialogBody" ref={body}>
            {dialog.body}
          </div>
        </>
      )}
    </dialog>
  )
}
function Settings() {
  const { phonetic, state, edit, pref, t, open } = useGarden()
  return (
    <>
      {(
        [
          [
            'soundKH',
            'Khmer sound guides',
            'Khmer spelling is an approximate sound guide. Follow the tone marks and Mandarin audio.',
          ],
          ['hide', 'Recall mode', 'Hide Pinyin and translations until you flip the card.'],
          ['slow', 'Slow playback', 'Play flashcard and quiz audio more slowly.'],
        ] as const
      ).map(([key, name, description]) => (
        <label className="pref" key={key}>
          <span>
            <b>{t(name)}</b>
            <small>{t(description)}</small>
          </span>
          <input
            type="checkbox"
            name={key}
            checked={key === 'soundKH' ? phonetic : state[key]}
            onChange={(e) => {
              const v = e.currentTarget.checked
              if (key === 'soundKH') pref('phonetic', v)
              else
                edit((s) => {
                  s[key] = v
                })
            }}
          />
        </label>
      ))}
      <div className="pref">
        <span>
          <b>{t('Keyboard controls')}</b>
          <small>
            {t('Use the left and right arrow keys to move between cards. Space flips the card.')}
          </small>
        </span>
      </div>
      <p>
        {t(
          'One local profile is shared by browsers on this computer. Progress and drafts stay here, separate from your online course. Recordings are temporary.',
        )}
      </p>
      <Sync />
      <Button icon="BookOpen" className="link" onClick={() => open(t('Study sources'), <Sources />)}>
        {t('Books and practice materials')}
      </Button>
    </>
  )
}
const links = [
  ['/', 'BookOpen', 'Study'],
  ['/course', 'LibraryBig', 'Course'],
  ['/review', 'RotateCcw', 'Review'],
  ['/progress', 'ChartNoAxesColumn', 'Progress'],
]
export function Frame({ children }: { children: ReactNode }) {
  const { state, go, open, notice, t, kh, pref, ready } = useGarden()
  const path = usePathname()
  const active = path === '/' && state.mixed ? '/course' : path
  const n = wrong(state).length + words.filter((w) => state.cards[w.id] === 'again').length
  const count = streak(state.days)
  return (
    <>
      <header id="header">
        <div className="wrap topline">
          <button onClick={() => go('/')} className="brand" aria-label="Hanzi Garden home">
            <img src="/mark.svg" alt="" />
            <span>
              Hanzi <em>Garden</em>
            </span>
          </button>
          <nav aria-label="Main">
            {links.map(([url, icon, label]) => (
              <button
                key={url}
                onClick={() => go(url)}
                className={url === active ? 'on' : ''}
                aria-current={url === active ? 'page' : undefined}
              >
                <Icon name={icon} />
                {t(label)}
                {url === '/review' && n > 0 && <b className="badge">{n}</b>}
              </button>
            ))}
          </nav>
          <div className="tools">
            <div className="langSwitch" role="group" aria-label={t('Language')}>
              <button
                onClick={() => pref('kh', true)}
                className={kh ? 'on' : ''}
                aria-pressed={kh}
                aria-label="ភាសាខ្មែរ"
              >
                <span lang="km">ខ្មែរ</span>
              </button>
              <button
                onClick={() => pref('kh', false)}
                className={!kh ? 'on' : ''}
                aria-pressed={!kh}
                aria-label="English"
              >
                <span lang="en">EN</span>
              </button>
            </div>
            <button
              className="streak"
              onClick={() => go('/progress')}
              aria-label={t('Day streak') + ' ' + count}
            >
              <svg aria-hidden="true" width="21" height="24" viewBox="0 0 24 28">
                <path
                  fill="#ff8c3f"
                  d="M11 1c7 4 6 9 7 11 1-1 2-3 2-4 7 9 2 19-8 19S-2 17 4 10c1 2 2 3 3 3C6 8 12 6 11 1Z"
                />
                <path fill="#ffce63" d="M12 13c1 4 5 5 5 9 0 6-10 6-10 0 0-3 3-5 5-9Z" />
              </svg>
              <span>
                {count}
                <span className="daytext">{t(' day streak', ' ថ្ងៃ')}</span>
              </span>
            </button>
            <i />
            <Action
              icon="Settings"
              label="Study settings"
              onClick={() => open(t('Study settings'), <Settings />)}
            />
          </div>
        </div>
      </header>
      <main id="main" className="wrap" aria-busy={!ready}>
        {children}
      </main>
      <footer id="footer" className="wrap">
        <Button icon="BookText" className="link" onClick={() => open(t('Study sources'), <Sources />)}>
          {t('Study sources')}
        </Button>
        <Sync />
      </footer>
      <Modal />
      <div id="toast" role="status" className={notice ? 'show' : ''}>
        {notice}
      </div>
    </>
  )
}
