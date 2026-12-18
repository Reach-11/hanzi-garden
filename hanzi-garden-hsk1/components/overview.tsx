'use client'
import { useState } from 'react'
import { lessons, modes, words, questions, streak } from '@/lib/course'
import { metric, totals, wrong } from '@/lib/progress'
import { useGarden } from './garden'
import { Bar, Icon, Action, Button, AudioButton, Sync, Zh } from './ui'
import { Hint } from './vocabulary'
import { Exercise, Explanation } from './exercise'
import { Deck } from './deck'

function CourseMeter() {
  const { state, t } = useGarden(),
    complete = lessons.filter((l) => totals(state, [l]) === 100).length,
    p = totals(state, lessons)
  return (
    <div className="overall">
      <div className="row">
        <b>{t(complete === 15 ? 'All 15 lessons complete!' : complete + ' of 15 lessons complete')}</b>
        <b className="green">{p}%</b>
      </div>
      <Bar value={p} label="Course progress" />
    </div>
  )
}
export function Course() {
  const { t, state, study, mixed } = useGarden(),
    r = state.runs.mixed
  const start = r?.i === 30 ? 'See results' : r?.chosen.length ? 'Resume review' : 'Start review'
  return (
    <div className="coursepage">
      <section className="hero">
        <h1>{t('HSK 1 course')}</h1>
        <CourseMeter />
      </section>
      <div className="coursegrid">
        {lessons.map((l) => {
          const p = totals(state, [l]),
            current = l.id === state.lesson
          return (
            <button
              key={l.id}
              className={'panel coursecard ' + (current ? 'currentLesson' : '')}
              onClick={() => study('cards', l.id)}
            >
              <span className="row">
                <b>{t('Lesson ' + l.id)}</b>
                {p === 100 ? (
                  <Icon name="CircleCheck" />
                ) : current ? (
                  <span className="badge">{t('Current')}</span>
                ) : (
                  <Icon name="ChevronRight" size={18} />
                )}
              </span>
              <strong>{t(l.title, l.khmer[0])}</strong>
              <Zh>{l.zh}</Zh>
              <span className="row">
                <small>{t(l.deck.length + ' cards')}</small>
                <small>{p}%</small>
              </span>
              <Bar value={p} label={'Lesson ' + l.id + ' progress'} />
            </button>
          )
        })}
      </div>
      <div className="panel block finalBlock">
        <div className="row">
          <h2>{t('Final review')}</h2>
          <Button icon="Award" className="primary" onClick={mixed}>
            {t(start)}
          </Button>
        </div>
        <p>
          {t(
            '30 questions from all 15 lessons. Each round mixes one tone exercise and one quiz question per lesson. Your latest answer counts toward your progress.',
          )}
        </p>
      </div>
    </div>
  )
}
export function Progress() {
  const { state, study, t } = useGarden()
  const stats = [
    ['Sprout', streak(state.days), 'Day streak'],
    [
      'BookOpenCheck',
      words.filter((w) => state.cards[w.id] === 'got').length + ' / ' + words.length,
      'Cards learned',
    ],
    ['Target', wrong(state).length, 'Incorrect answers'],
  ] as const
  return (
    <div className="subpage">
      <div className="row">
        <h1>{t('Progress')}</h1>
        <Sync />
      </div>
      <div className="stats">
        {stats.map(([icon, n, title]) => (
          <div className="panel stat" key={icon}>
            <Icon name={icon} size={24} />
            <b>{n}</b>
            <span>{t(title)}</span>
          </div>
        ))}
      </div>
      <div className="panel block lessonProgress">
        <h2>{t('Course progress')}</h2>
        <CourseMeter />
        {lessons.map((l) => (
          <details key={l.id} open={l.id === state.lesson}>
            <summary>
              <span>
                {t('Lesson ' + l.id)} · {t(l.title, l.khmer[0])}
              </span>
              <b>{totals(state, [l])}%</b>
              <Icon name="ChevronDown" size={18} />
            </summary>
            {modes.map(([k, label, icon]) => (
              <button key={k} className="prog" onClick={() => study(k, l.id)}>
                <span className={'tile ' + k}>
                  <Icon name={icon} size={19} />
                </span>
                {t(label)}
                <span className="value">{metric(state, l, k).join(' / ')}</span>
                <Icon name="ChevronRight" size={17} />
              </button>
            ))}
          </details>
        ))}
      </div>
      <p>
        {t(
          'Progress counts cards marked “Got it,” completed character demos, pronunciation practice, grammar sections read and correct answers, including sentences and conversations. Correct a mistake in Review to earn credit.',
        )}
      </p>
      <div className="panel block">
        <h2>{t('Recent scores')}</h2>
        {state.history.length ? (
          state.history.slice(0, 12).map((h) => (
            <div className="history" key={h.id}>
              <span>
                {h.k === 'mixed'
                  ? t('Final review')
                  : t('Lesson ' + h.l) + ' · ' + t(modes.find((m) => m[0] === h.k)?.[1] || '')}
              </span>
              <small>{h.date}</small>
              <b>
                {h.n} / {h.total}
              </b>
            </div>
          ))
        ) : (
          <p>{t('Finish a scored activity to see your results.')}</p>
        )}
      </div>
    </div>
  )
}
export function Review() {
  const { t, state, study, edit, mixed, stop } = useGarden()
  const [retry, setRetry] = useState<string[]>(),
    [deck, setDeck] = useState<number[]>()
  const mistakes = wrong(state)
  function back() {
    stop()
    setRetry(undefined)
    setDeck(undefined)
  }
  if (retry || deck)
    return (
      <div className="reviewQuiz">
        <Button className="link" icon="ChevronLeft" onClick={back}>
          {t('Review')}
        </Button>
        <section className="panel work" id="work">
          {retry ? <Exercise kind="retry" ids={retry} finish={back} /> : <Deck ids={deck} back={back} />}
        </section>
      </div>
    )
  function list(saved: boolean) {
    const items = words.filter((w) => (saved ? state.saved[w.id] : state.cards[w.id] === 'again'))
    return (
      <div className="panel block">
        <div className="row">
          <h2>
            {t(saved ? 'Bookmarked cards' : 'Practice again')}{' '}
            <span className="num">{items.length}</span>
          </h2>
          {!!items.length && (
            <button className="outline" onClick={() => setDeck(items.map((w) => w.id))}>
              {t('Practice')}
            </button>
          )}
        </div>
        {items.length ? (
          items.map((w) => (
            <div key={w.id} className="reviewWord">
              <AudioButton id={w.id} />
              <button onClick={() => study('cards', w.l, w.id)}>
                <b>
                  <Zh>{w.zh}</Zh>
                </b>
                <span>{w.py}</span>
                <Hint line={w.cue} small />
                <span>
                  {w.en} · <span lang="km">{w.km}</span>
                </span>
              </button>
              <Action
                icon={saved ? 'Bookmark' : 'X'}
                label={saved ? 'Remove bookmark' : 'Remove from practice list'}
                className={saved ? 'chosen' : ''}
                onClick={() =>
                  edit((s) => {
                    if (saved) delete s.saved[w.id]
                    else delete s.cards[w.id]
                  })
                }
              />
            </div>
          ))
        ) : (
          <p>
            {t(
              saved
                ? 'Bookmark a flashcard to keep it here.'
                : 'Cards marked “Practice again” will appear here.',
            )}
          </p>
        )}
      </div>
    )
  }
  return (
    <div className="subpage">
      <h1>{t('Review')}</h1>
      <div className="panel block">
        <div className="row">
          <h2>
            {t('Incorrect answers')} <span className="num">{mistakes.length}</span>
          </h2>
          {!!mistakes.length && (
            <button className="primary" onClick={() => setRetry(mistakes)}>
              {t('Retry all')}
            </button>
          )}
        </div>
        {mistakes.length ? (
          mistakes.map((id) => (
            <details key={id}>
              <summary>
                {t('Lesson ' + questions[id].l)} · {t(questions[id].prompt, questions[id].promptKm)}
              </summary>
              <Explanation id={id} n={state.answers[id]} />
              <button className="outline" onClick={() => setRetry([id])}>
                {t('Try this question')}
              </button>
            </details>
          ))
        ) : (
          <p>
            {t(
              'No mistakes to review. Missed quiz, tone, sentence and conversation questions will appear here.',
            )}
          </p>
        )}
      </div>
      {list(false)}
      {list(true)}
      <div className="panel block finalBlock">
        <div className="row">
          <h2>{t('All 15 lessons')}</h2>
          <button className="primary" onClick={mixed}>
            {t('Final review')}
          </button>
        </div>
        <p>{t('Practice 30 questions from across the course.')}</p>
      </div>
    </div>
  )
}
