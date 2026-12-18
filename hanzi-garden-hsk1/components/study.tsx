'use client'
import { useGarden } from './garden'
import { modes, lessons } from '@/lib/course'
import { metric, totals } from '@/lib/progress'
import { Icon, Button, Bar, Zh } from './ui'
import { Deck } from './deck'
import dynamic from 'next/dynamic'
import { Exercise } from './exercise'
import { Pinyin } from './pinyin'
import { Grammar } from './dialogue'
import { Dictionary } from './vocabulary'

const Writing = dynamic(() => import('./writing').then((module) => module.Writing))

function SwitchLesson() {
  const { l, t, study, go } = useGarden()
  return (
    <>
      <div className="selectgrid">
        {lessons.map((item) => (
          <button
            key={item.id}
            onClick={() => study('cards', item.id)}
            className={'picklesson ' + (l.id === item.id ? 'currentLesson' : '')}
          >
            <span>
              <b>{t('Lesson ' + item.id)}</b>
              <small>{t(item.title, item.khmer[0])}</small>
            </span>
            {item.id === l.id && <Icon name="CircleCheck" size={17} />}
          </button>
        ))}
      </div>
      <Button icon="LibraryBig" className="link" onClick={() => go('/course')}>
        {t('View entire course')}
      </Button>
    </>
  )
}
function Sidebar() {
  const { state, l, t, kh, study, mixed } = useGarden()
  return (
    <aside>
      <div className="panel activities">
        <h2>{t('Lesson activities')}</h2>
        <div className="steps">
          {modes.map(([mode, label, icon, short]) => {
            const [d, n] = metric(state, l, mode),
              active = state.mode === mode
            return (
              <button
                key={mode}
                onClick={() => study(mode)}
                aria-current={active ? 'step' : undefined}
                aria-label={t(label) + (d === n ? t(', complete', ' បានបញ្ចប់') : '')}
                className={(mode === 'pinyin' ? 'pyEntry ' : '') + (active ? 'active' : '')}
              >
                {mode === 'pinyin' ? (
                  <>
                    <span className="tile pyTile">ā</span>
                    <span className="pinyinLabel">Pinyin {kh ? '· ភីនអ៊ីន' : ''}</span>
                    {!kh && !d && <small>Start here</small>}
                  </>
                ) : (
                  <>
                    <span className={'tile ' + mode}>
                      <Icon name={icon} size={21} />
                    </span>
                    <span className="long">{t(label)}</span>
                    <span className="short">{t(short)}</span>
                  </>
                )}
                {d === n ? (
                  <span className="complete">
                    <Icon name="CircleCheck" size={19} />
                  </span>
                ) : (
                  <span className="circle" />
                )}
              </button>
            )
          })}
        </div>
      </div>
      <div className="panel pager">
        {l.id > 1 && (
          <Button icon="RotateCcw" className="lessonBack" onClick={() => study('cards', l.id - 1)}>
            {t('Review Lesson ' + (l.id - 1))}
          </Button>
        )}
        <Button
          icon={l.id === 15 ? 'Award' : 'BookOpen'}
          className="lessonNext"
          onClick={() => (l.id === 15 ? mixed() : study('cards', l.id + 1))}
        >
          {t(l.id === 15 ? 'Final review' : 'Go to Lesson ' + (l.id + 1))}
          <Icon name="ChevronRight" size={17} />
        </Button>
      </div>
    </aside>
  )
}
export function Study() {
  const { l, state, open, study, t, go } = useGarden()
  const p = totals(state, [l]),
    mode = state.mode
  if (state.mixed && state.runs.mixed)
    return (
      <div className="reviewQuiz">
        <Button className="link" onClick={() => go('/course')} icon="ChevronLeft">
          {t('Course')}
        </Button>
        <section className="panel work" id="work">
          <Exercise kind="mixed" />
        </section>
      </div>
    )
  return (
    <>
      <section className={'hero ' + (l.id > 2 ? 'later' : '')}>
        <div className="heroactions">
          <button
            className="selector"
            aria-haspopup="dialog"
            onClick={() => open(t('Choose a lesson'), <SwitchLesson />)}
          >
            <b>HSK 1</b>
            <i />
            {t('Lesson ' + l.id)}
            <Icon name="ChevronDown" size={16} />
          </button>
          <Button icon="BookText" className="guidebutton" onClick={() => study('grammar')}>
            {t('Grammar')}
          </Button>
          <Button
            icon="BookOpen"
            className="guidebutton vocabButton"
            onClick={() => open(t('Word list'), <Dictionary />)}
          >
            {t('Word list')}
          </Button>
        </div>
        <h1>
          {t(l.title, l.khmer[0])} <Zh>{l.zh}</Zh>
        </h1>
        <div className="meter">
          <div>
            <span>{t('Lesson progress')}</span>
            <b>{p}%</b>
          </div>
          <Bar value={p} />
        </div>
      </section>
      <div className="grid">
        <Sidebar />
        <section
          className="panel work"
          id="work"
          aria-label={t(modes.find((m) => m[0] === mode)![1])}
          key={l.id + mode}
        >
          {mode === 'cards' || mode === 'speak' ? (
            <Deck speak={mode === 'speak'} />
          ) : mode === 'write' ? (
            <Writing />
          ) : mode === 'grammar' ? (
            <Grammar />
          ) : mode === 'pinyin' ? (
            <Pinyin />
          ) : (
            <Exercise kind={mode} />
          )}
        </section>
      </div>
    </>
  )
}
