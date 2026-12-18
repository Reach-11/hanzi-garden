'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { shuffled, words } from '@/lib/course'
import { useGarden } from './garden'
import { Action, AudioButton, Button, Icon, Zh } from './ui'
import { ReadCard, Hint, phrase } from './vocabulary'

function Recorder() {
  const { t, play, stop, micBusy } = useGarden()
  const [status, setStatus] = useState<'idle' | 'pending' | 'active' | 'done' | 'error'>('idle')
  const ticket = useRef(0),
    clip = useRef(''),
    rec = useRef<MediaRecorder | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const finish = useCallback(() => {
    clearTimeout(timer.current)
    const r = rec.current
    if (r && r.state !== 'inactive') r.stop()
    r?.stream.getTracks().forEach((track) => track.stop())
    rec.current = null
    micBusy.current = false
  }, [micBusy])
  const clear = useCallback(() => {
    ticket.current++
    stop()
    finish()
    if (clip.current) URL.revokeObjectURL(clip.current)
    clip.current = ''
  }, [stop, finish])
  useEffect(() => {
    const reset = () => {
      clear()
      setStatus('idle')
    }
    window.addEventListener('pagehide', reset)
    return () => {
      window.removeEventListener('pagehide', reset)
      clear()
    }
  }, [clear])
  async function record() {
    clear()
    const id = ticket.current
    setStatus('pending')
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (ticket.current !== id) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      stop()
      const r = new MediaRecorder(stream),
        chunks: Blob[] = []
      rec.current = r
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      r.onstop = () => {
        if (ticket.current !== id) return
        finish()
        if (!chunks.length) {
          setStatus('error')
          return
        }
        clip.current = URL.createObjectURL(new Blob(chunks, { type: r.mimeType || chunks[0].type }))
        setStatus('done')
      }
      r.start()
      micBusy.current = true
      setStatus('active')
      timer.current = setTimeout(finish, 10000)
    } catch {
      stream?.getTracks().forEach((track) => track.stop())
      if (ticket.current === id) {
        finish()
        setStatus('error')
      }
    }
  }
  const hint = {
    idle: 'Listen, repeat and compare. Audio stays on this page.',
    pending: 'Allow microphone access to compare your voice.',
    active: 'Recording… Say the phrase now. Stops after 10 seconds.',
    done: 'Compare your tones with the model. Leaving this card removes the recording.',
    error: 'Microphone unavailable. Allow access in your browser, or listen and repeat aloud.',
  }
  const reset = () => {
    clear()
    setStatus('idle')
  }
  return (
    <>
      <div className="recrow" id="recrow">
        {status === 'pending' ? (
          <button className="outline" onClick={reset}>
            {t('Cancel')}
          </button>
        ) : status === 'active' ? (
          <Button icon="Square" className="red" onClick={finish}>
            {t('Stop recording')}
          </Button>
        ) : (
          <>
            {status === 'done' && (
              <Button icon="Play" className="primary" onClick={() => play(clip.current, false)}>
                {t('Play mine')}
              </Button>
            )}
            <Button icon="Mic" className={status === 'done' ? 'outline' : 'primary'} onClick={record}>
              {t(
                status === 'done'
                  ? 'Record again'
                  : status === 'error'
                    ? 'Try microphone again'
                    : 'Record myself',
              )}
            </Button>
            {status === 'done' && <Action icon="Trash2" label="Delete recording" onClick={reset} />}
          </>
        )}
      </div>
      <small role="status" id="micnote">
        {t(hint[status])}
      </small>
    </>
  )
}

export function Deck({
  speak = false,
  ids,
  back,
}: {
  speak?: boolean
  ids?: number[]
  back?: () => void
}) {
  const { state, l, edit, study, stop, t, dialog, notify } = useGarden()
  const [order, setOrder] = useState(ids || l.deck)
  const [position, setPosition] = useState(0),
    [flipped, setFlipped] = useState(false),
    [recap, setRecap] = useState(false)
  const key = l.id + (speak ? 'speak' : 'cards')
  const index = ids ? position : Math.max(0, order.indexOf(Number(state.pos[key])))
  const w = words[order[index]],
    saved = !!state.saved[w.id]
  const hide = state.hide && !flipped
  const remaining = order.filter((id) => (speak ? !state.spoken[id] : state.cards[id] !== 'got'))
  useEffect(() => {
    setFlipped(false)
    return stop
  }, [stop, w.id, state.hide])
  function move(delta: number) {
    const next = (index + delta + order.length) % order.length
    setPosition(next)
    setFlipped(false)
    stop()
    if (!ids)
      edit((s) => {
        s.pos[key] = order[next]
      })
  }
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (dialog || recap || e.ctrlKey || e.altKey || e.metaKey) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        move(e.key === 'ArrowLeft' ? -1 : 1)
      }
      if (!speak && e.key === ' ' && e.target === document.body) {
        e.preventDefault()
        setFlipped((v) => !v)
      }
    }
    document.addEventListener('keydown', press)
    return () => document.removeEventListener('keydown', press)
  })
  function rate(result: 'got' | 'again') {
    edit((s) => {
      if (speak) s.spoken[w.id] = true
      else s.cards[w.id] = result
    }, true)
    if (result === 'again') notify(t('Added to Review'))
    if (index + 1 === order.length) setRecap(true)
    move(1)
  }
  function restart(next: number[]) {
    setOrder(next)
    setRecap(false)
    setPosition(0)
    setFlipped(false)
    stop()
    if (!ids)
      edit((s) => {
        s.pos[key] = next[0]
      })
  }
  function shuffle() {
    const next = shuffled(order)
    if (next[0] === w.id && next.length > 1) next.push(next.shift()!)
    restart(next)
    notify(t('Cards shuffled'))
  }
  function bookmark() {
    edit((s) => {
      s.saved[w.id] = !saved
    })
    notify(t(saved ? 'Bookmark removed' : 'Bookmarked in Review'))
  }
  if (recap)
    return (
      <div className="centered">
        <div className="bigTile">
          <Icon name="CheckCheck" size={36} />
        </div>
        <h2>{t(remaining.length ? 'Round complete' : 'Well done!')}</h2>
        <p>
          {t(
            order.length -
              remaining.length +
              ' of ' +
              order.length +
              (speak ? ' phrases practiced.' : ' cards marked “Got it”.'),
          )}
        </p>
        <div className="actions">
          <Button icon="RotateCcw" className="outline" onClick={() => restart(ids || l.deck)}>
            {t('Repeat all')}
          </Button>
          {remaining.length ? (
            <button className="primary" onClick={() => restart(remaining)}>
              {t('Practice remaining')} ({remaining.length})
            </button>
          ) : (
            <button className="primary" onClick={() => study(speak ? 'grammar' : 'tones')}>
              {t(speak ? 'Study grammar' : 'Practice tones')}
            </button>
          )}
        </div>
        {back && (
          <button className="link" onClick={back}>
            {t('Review')}
          </button>
        )}
      </div>
    )
  return (
    <div className="deck">
      <div className="decktop">
        <div>
          {back && (
            <Button icon="ChevronLeft" className="link" onClick={back}>
              {t('Review')}
            </Button>
          )}
          <span className="position">
            <b>{index + 1}</b> <span>/</span> {order.length}
          </span>
          {!ids && (
            <span className={'segments ' + (order.length > 9 ? 'longdeck' : '')} aria-hidden>
              {order.map((id, i) => (
                <i key={id} className={i === index ? 'here' : i < index ? 'past' : ''} />
              ))}
            </span>
          )}
        </div>
        {speak ? (
          <b>{t('Pronunciation')}</b>
        ) : (
          <div>
            <Action label="Shuffle cards" icon="Shuffle" onClick={shuffle} />
            <Action
              icon="Bookmark"
              aria-pressed={saved}
              className={saved ? 'chosen' : ''}
              label={saved ? 'Remove bookmark' : 'Bookmark card'}
              onClick={bookmark}
            />
          </div>
        )}
      </div>
      {speak ? (
        <div className="practice" key={w.id}>
          <h2 lang="zh-CN">{w.zh}</h2>
          <div className="pinyin">
            {w.py} · {t(w.en, w.km)}
          </div>
          <ReadCard w={w} />
          <p>{t(w.tip, w.hint)}</p>
          <div className="actions">
            <AudioButton id={w.id} slow={false} className="outline">
              {t('Listen')}
            </AudioButton>
            <AudioButton slow id={w.id} className="outline">
              {t('Slow')}
            </AudioButton>
          </div>
          <Recorder />
        </div>
      ) : (
        <div className={'face ' + (flipped ? 'back' : '')} onClick={() => setFlipped((v) => !v)}>
          {flipped && !state.hide ? (
            <div className="prompt">
              {w.cn ? (
                <>
                  <span>{t(w.id >= 190 ? 'Extra practice' : 'In a sentence')}</span>
                  <h2 lang="zh-CN">{w.cn}</h2>
                  <div className="backSounds">
                    <b>{phrase(w.cn)}</b>
                    <Hint line={phrase(w.cn)} />
                  </div>
                  <p className="keep">{w.ex}</p>
                  <p lang="km">{w.exampleKm}</p>
                  <div className="exampleword">
                    <AudioButton id={w.id} label="Play word" /> <Zh>{w.zh}</Zh> · {w.py}
                  </div>
                </>
              ) : (
                <>
                  <span>{t('Try saying it')}</span>
                  <h2>{t(w.prompt, w.promptKm)}</h2>
                  <p>{t(w.tip, w.hint)}</p>
                  <AudioButton id={w.id} />
                </>
              )}
            </div>
          ) : (
            <>
              <div className={'word ' + (w.zh.length > 3 ? 'wideword' : '')}>
                <h2 lang="zh-CN">{w.zh}</h2>
                <AudioButton id={w.id} />
              </div>
              {hide ? (
                <p className="recall">{t('Can you remember the sound and meaning?')}</p>
              ) : (
                <>
                  <div className="pinyin">
                    {w.py}
                    <AudioButton slow id={w.id} />
                  </div>
                  <ReadCard w={w} />
                  <div className="translation">
                    <strong>{w.en}</strong>
                    <span lang="km">{w.km}</span>
                  </div>
                </>
              )}
            </>
          )}
          <Button className="flip" icon="Repeat2">
            {t(hide ? 'Reveal answer' : flipped ? 'Flip back' : 'Flip card')}
          </Button>
        </div>
      )}
      <div className="deckfoot">
        <Action icon="ChevronLeft" label="Previous card" className="round" onClick={() => move(-1)} />
        <div className="rates">
          {!speak && (
            <Button
              className="again"
              icon="RotateCcw"
              aria-label={t('Practice again')}
              onClick={() => rate('again')}
            >
              <span className="wideAgain">{t('Practice again')}</span>
              <span className="narrowAgain">{t('Again')}</span>
            </Button>
          )}
          <Button icon="Check" className="primary" onClick={() => rate('got')}>
            {t(speak ? 'I practiced this' : 'Got it')}
          </Button>
        </div>
        <Action icon="ChevronRight" label="Next card" className="round" onClick={() => move(1)} />
      </div>
    </div>
  )
}
