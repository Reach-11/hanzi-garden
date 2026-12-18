'use client'
import { useState } from 'react'
import {
  acceptsSentence,
  idsFor,
  lessons,
  mixedIds,
  questions,
  type Question,
  type Scored,
  type Turn,
} from '@/lib/course'
import { newRun, answer, score, type Run, type StudyState } from '@/lib/progress'
import { useGarden } from './garden'
import { Button, Icon, AudioButton, Bar, Zh } from './ui'
import { Breakdown, Feedback } from './vocabulary'
import { Target, Lines, ComposeButton } from './dialogue'
import { ToneHelp } from './tones'

const names = {
  pinyin: 'Pinyin',
  tones: 'Tone practice',
  quiz: 'Lesson quiz',
  conversation: 'Conversation',
  sentences: 'Build sentences',
  mixed: 'Final review',
  retry: 'Review mistakes',
}
export function Explanation({ id, n }: { id: string; n: number }) {
  const { state, t } = useGarden()
  const q = questions[id],
    correct = n === q.answer
  const option = (i: number) => (q.turn !== undefined ? q.options[i] : t(q.options[i], q.optionsKm[i]))
  return (
    <div className="expl">
      <b>{t(q.prompt, q.promptKm)}</b>
      {q.sound !== undefined && <AudioButton id={q.sound} label="Replay question" />}
      <div className={correct ? 'green' : 'warn'}>
        {t('Your answer · ')}
        {q.mode === 'sentences' && !correct
          ? state.draft['miss' + id] || t('Different word order', 'លំដាប់ពាក្យខុស')
          : option(n)}
      </div>
      {!correct && (
        <strong>
          {t('Correct answer · ')}
          {option(q.answer)}
        </strong>
      )}
      <p>
        {t(q.why, q.whyKm)}
        <Feedback q={q} />
      </p>
    </div>
  )
}
function Tiles({
  turn,
  q,
  tiles,
  answered,
  set,
  choose,
}: {
  turn: Turn
  q: Question
  tiles: number[]
  answered: boolean
  set: (n: number[]) => void
  choose: (n: number, miss?: string) => void
}) {
  const { t } = useGarden()
  const order = turn.tiles.map((_, i) => i)
  const shift = 1 + ((q.l + q.turn!) % Math.max(1, order.length - 1))
  order.push(...order.splice(0, shift))
  function check() {
    const { correct, result } = acceptsSentence(turn, tiles)
    choose(correct ? q.answer : (q.answer + 1) % 4, correct ? undefined : result)
  }
  return (
    <>
      <div className="assembly" aria-label={t('Your sentence')}>
        {tiles.length ? (
          tiles.map((n) => (
            <button
              className="chip"
              key={n}
              disabled={answered}
              onClick={() => set(tiles.filter((i) => i !== n))}
            >
              <Zh>{turn.tiles[n]}</Zh>
            </button>
          ))
        ) : (
          <small>{t('Tap words below to build your sentence')}</small>
        )}
      </div>
      {!answered && (
        <>
          <div className="pieces">
            {order.map((n) => (
              <button
                className="chip"
                key={n}
                disabled={tiles.includes(n)}
                onClick={() => set([...tiles, n])}
              >
                <Zh>{turn.tiles[n]}</Zh>
              </button>
            ))}
          </div>
          <Breakdown tokens={order.map((i) => turn.tiles[i])} hint />
          <div className="row tail">
            <Button icon="Undo2" className="link" disabled={!tiles.length} onClick={() => set([])}>
              {t('Clear')}
            </Button>
            <button className="primary" disabled={tiles.length !== order.length} onClick={check}>
              {t('Check sentence')}
            </button>
          </div>
        </>
      )}
    </>
  )
}
type Kind = Scored | 'mixed' | 'retry'
export function Exercise({ kind, ids, finish }: { kind: Kind; ids?: string[]; finish?: () => void }) {
  const { state, l, edit, go, study, t, stop, mixed } = useGarden()
  const [retry, setRetry] = useState<Run | null>(() => (ids ? newRun(ids) : null))
  const key = kind === 'mixed' ? 'mixed' : l.id + kind
  const r = retry || state.runs[key] || newRun(idsFor(l.id, kind))
  const len = r.ids.length,
    points = score(r),
    label = names[retry ? 'retry' : kind]
  function update(fn: (s: StudyState, run: Run) => void, practice = false) {
    if (retry) {
      const copy = structuredClone(retry)
      edit((s) => fn(s, copy), practice)
      setRetry(copy)
    } else
      edit((s) => {
        const current = (s.runs[key] ??= structuredClone(r))
        if (current.i === r.i) fn(s, current)
      }, practice)
  }
  function next() {
    stop()
    update((_, current) => {
      if (current.i < current.chosen.length) {
        delete current.tiles
        current.i++
      }
    })
    document.getElementById('work')?.scrollIntoView({ block: 'nearest' })
  }
  function retake() {
    stop()
    if (retry) setRetry(newRun(r.ids))
    else
      edit((s) => {
        s.runs[key] = newRun(kind === 'mixed' ? mixedIds() : r.ids)
      })
  }
  if (r.i === len) {
    const misses = r.ids.filter((id) => state.answers[id] !== questions[id].answer)
    const chat = kind === 'conversation'
    return (
      <div className="centered results">
        <div className="bigTile">
          <Icon name="Award" size={36} />
        </div>
        <h2>{t(label + ' complete')}</h2>
        <div className="score">
          {points} / {len}
        </div>
        <p>
          {t(Math.round((100 * points) / len) + '% correct')}
          {misses.length ? ' · ' + t(misses.length + ' to review') : ''}
        </p>
        <div className="actions">
          <Button icon="RotateCcw" className="outline" onClick={retake}>
            {t('Try again')}
          </Button>
          {misses.length ? (
            <button className="primary" onClick={() => setRetry(newRun(misses))}>
              {t('Retry mistakes')}
            </button>
          ) : (
            <button
              className="primary"
              onClick={() =>
                retry
                  ? finish
                    ? finish()
                    : setRetry(null)
                  : kind === 'tones'
                    ? study('write')
                    : go('/progress')
              }
            >
              {t(retry ? 'Finish review' : kind === 'tones' ? 'Practice writing' : 'View progress')}
            </button>
          )}
        </div>
        {!retry && kind === 'quiz' && (
          <button className="link" onClick={() => (l.id < 15 ? study('cards', l.id + 1) : mixed())}>
            {t(l.id < 15 ? 'Go to Lesson ' + (l.id + 1) : 'Final review')}
          </button>
        )}
        {!retry && kind === 'pinyin' && (
          <Button icon="Layers" className="link" onClick={() => study('cards')}>
            {t('Continue to flashcards')}
          </Button>
        )}
        {!retry && (chat || kind === 'sentences') && (
          <>
            <div className="actions nextAct">
              <ComposeButton lesson={l} chat={chat} short />
              <button className="primary" onClick={() => study(chat ? 'quiz' : 'conversation')}>
                {t(chat ? 'Lesson quiz' : 'Conversation')}
              </button>
            </div>
            {chat && (
              <details>
                <summary>{t('Listen to all six lines')}</summary>
                <Lines lesson={l} />
              </details>
            )}
          </>
        )}
        <details>
          <summary>{t('Answers and explanations')}</summary>
          {r.ids.map((id, i) => (
            <Explanation key={id} id={id} n={r.chosen[i]} />
          ))}
        </details>
      </div>
    )
  }
  const q = questions[r.ids[r.i]],
    choice = r.chosen[r.i],
    answered = choice !== undefined,
    good = choice === q.answer
  const lesson = lessons[q.l - 1],
    turn = q.turn === undefined ? undefined : lesson.scene.turns[q.turn],
    chat = q.mode === 'conversation'
  function choose(n: number, miss?: string) {
    if (answered) return
    update((s, current) => {
      if (miss) s.draft['miss' + q.id] = miss
      answer(s, current, n, retry ? 'retry' : kind)
    }, true)
    if (window.innerWidth <= 760)
      requestAnimationFrame(() => document.querySelector('.tail')?.scrollIntoView({ block: 'nearest' }))
  }
  return (
    <div className={'exercise' + (turn ? ' studio' : '')} key={q.id}>
      <div className="row">
        <h2>{t(label)}</h2>
        <b>
          {r.i + 1} / {len}
        </b>
      </div>
      <div className="quizbar">
        <Bar value={(100 * r.chosen.length) / len} label="Questions answered" />
      </div>
      {q.mode === 'tones' && <ToneHelp />}
      {turn ? (
        <Target q={q} turn={turn} />
      ) : (
        <div className="question">
          {(retry || kind === 'mixed') && (
            <small>
              {t('Lesson ' + q.l)} · {t(names[q.mode])}
            </small>
          )}
          <h3>{t(q.prompt, q.promptKm)}</h3>
          {q.sound !== undefined && (
            <AudioButton id={q.sound} className="listen">
              {t('Listen')}
            </AudioButton>
          )}
        </div>
      )}
      {turn && !chat ? (
        <Tiles
          turn={turn}
          q={q}
          tiles={r.tiles || []}
          answered={answered}
          set={(items) =>
            update((_, run) => {
              run.tiles = items
            })
          }
          choose={choose}
        />
      ) : (
        <div className="answers">
          {q.options.map((opt, n) => {
            const sign = !answered ? '' : n === q.answer ? 'correct' : n === choice ? 'incorrect' : ''
            const text = t(opt, q.optionsKm[n])
            return (
              <button key={n} onClick={() => choose(n)} className={sign} disabled={answered}>
                {chat ? (
                  <Zh>{opt}</Zh>
                ) : (
                  <>
                    <b>{String.fromCharCode(65 + n)}</b>
                    <span
                      className={
                        text.length > 13 || (/[一-鿿]/.test(opt) && opt.length > 5) ? 'wordy' : ''
                      }
                    >
                      {text}
                    </span>
                  </>
                )}
                {sign && <Icon name={sign === 'correct' ? 'CircleCheck' : 'CircleX'} />}
              </button>
            )
          })}
        </div>
      )}
      {answered ? (
        <div className={'feedback ' + (good ? 'positive' : 'negative')} role="status">
          <b>
            {good
              ? t('Correct!')
              : turn
                ? t(chat ? 'Try this reply' : 'Model word order')
                : t('The answer is ', 'ចម្លើយត្រឹមត្រូវគឺ ') +
                  t(q.options[q.answer], q.optionsKm[q.answer]) +
                  t('.', '។')}
          </b>{' '}
          {t(q.why, q.whyKm)}
          <Feedback q={q} />
          {turn && <Breakdown tokens={turn.tiles} />}
        </div>
      ) : (
        !turn && (
          <div className="helper">
            <Icon name="Lightbulb" size={17} />
            {t(
              q.mode === 'tones'
                ? 'Choose the best answer. Replay any sound as often as you like.'
                : 'Choose an answer to see the explanation.',
            )}
          </div>
        )
      )}
      {(!turn || answered) && (
        <div className="row tail">
          {turn ? (
            <AudioButton id={turn.voice + '1'} className="link">
              {t('Listen & repeat')}
            </AudioButton>
          ) : (
            <span>{t(points + ' correct')}</span>
          )}
          {answered && (
            <button className="primary" onClick={next}>
              {t(
                r.i + 1 === len
                  ? 'See results'
                  : turn
                    ? chat
                      ? 'Next line'
                      : 'Next sentence'
                    : 'Next question',
              )}
            </button>
          )}
        </div>
      )}
      {turn && (
        <div className="studiofoot">
          <ComposeButton lesson={lesson} chat={chat} />
          {!retry && (
            <button onClick={() => study('grammar')} className="link">
              {t('Grammar')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
