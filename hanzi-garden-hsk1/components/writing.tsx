'use client'
import { useEffect, useRef, useState } from 'react'
import { Action, Button, Zh } from './ui'
import { useGarden } from './garden'
import gloss from '@/data/gloss.json'
import strokes from '@/data/strokes.json'

export function Writing() {
  const { state, l, edit, t } = useGarden()
  const key = l.id + 'write'
  const chosen = String(state.pos[key] || '')
  const char = chosen && (l.chars + l.extra).includes(chosen) ? chosen : l.chars[0]
  const [slow, setSlow] = useState(false)
  function pick(chars: string) {
    return [...chars].map((c) => (
      <button
        key={c}
        aria-label={'Practice ' + c}
        aria-pressed={char === c}
        className={'char ' + (char === c ? 'sel ' : '') + (state.writing[l.id + c] ? 'seen' : '')}
        onClick={() =>
          edit((s) => {
            s.pos[key] = c
          })
        }
      >
        <Zh>{c}</Zh>
      </button>
    ))
  }
  return (
    <div className="writebox">
      <div className="row">
        <h2>{t('Stroke order')}</h2>
        <Button icon="Turtle" className="link" onClick={() => setSlow(!slow)}>
          {t(slow ? 'Slow' : 'Normal')}
        </Button>
      </div>
      <div className="chips">{pick(l.chars)}</div>
      <Animation char={char} key={char} slow={slow} />
      {l.extra && (
        <div className="bonus">
          <span>{t('Extra writing practice')}</span>
          <div className="chips">{pick(l.extra)}</div>
        </div>
      )}
    </div>
  )
}
function Animation({ char, slow }: { char: string; slow: boolean }) {
  const { l, t, edit } = useGarden()
  const d = strokes[char as keyof typeof strokes]
  const length = d.strokes.length
  const [count, setCount] = useState(0),
    [playing, setPlaying] = useState(false)
  const line = useRef<SVGPathElement>(null)
  const animation = useRef<globalThis.Animation | null>(null)
  function advance(n: number) {
    const next = Math.min(length, Math.max(0, n))
    setCount(next)
    setPlaying(false)
    if (next === length)
      edit((s) => {
        s.writing[l.id + char] = true
      }, true)
  }
  useEffect(() => {
    const brush = line.current
    if (!brush) return
    const len = brush.getTotalLength() + 120
    brush.style.strokeDasharray = String(len)
    const a = brush.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
      duration: 390 + len * 0.38,
      fill: 'forwards',
      easing: 'ease-in-out',
    })
    a.pause()
    animation.current = a
    a.onfinish = () => {
      if (count + 1 === length) {
        setPlaying(false)
        edit((s) => {
          s.writing[l.id + char] = true
        }, true)
      }
      setCount(count + 1)
    }
    return () => {
      a.onfinish = null
      a.cancel()
      animation.current = null
    }
  }, [count, l.id, edit, char, length])
  useEffect(() => {
    const a = animation.current
    if (!a) return
    a.playbackRate = slow ? 0.55 : 1
    if (playing) a.play()
    else a.pause()
  }, [count, playing, slow])
  const step = playing ? Math.min(count + 1, length) : count
  return (
    <div className="inkgrid">
      <div className="paper">
        <svg id="drawing" viewBox="0 0 1024 1024" role="img" aria-label={'Stroke order for ' + char}>
          <g transform="translate(0 900) scale(1 -1)">
            {d.strokes.map((path, i) => (
              <path key={i} d={path} fill={i < count ? '#163d32' : '#e0e8e4'} />
            ))}
            {count < length && (
              <>
                <defs>
                  <clipPath id="mask">
                    <path d={d.strokes[count]} />
                  </clipPath>
                </defs>
                <path
                  ref={line}
                  clipPath="url(#mask)"
                  d={'M ' + d.medians[count].map((p) => p.join(',')).join(' L ')}
                  id="brushline"
                  strokeWidth={200}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  stroke="#139365"
                  strokeDasharray="5000"
                  strokeDashoffset="5000"
                />
              </>
            )}
          </g>
        </svg>
      </div>
      <div className="inkinfo">
        <div className="gloss">
          <Zh>{char}</Zh> {gloss[char as keyof typeof gloss]}
        </div>
        <div className="strokeStatus" aria-live="polite" id="counter">
          {t('Stroke ' + step + ' of ' + length, 'គំនូសទី ' + step + ' ក្នុងចំណោម ' + length)}
        </div>
        <div className="actions">
          <Action
            icon="SkipBack"
            label="Previous stroke"
            className="round"
            onClick={() => advance(count - 1)}
          />
          <Button
            icon={playing ? 'Pause' : count === length ? 'RotateCcw' : 'Play'}
            className="primary"
            id="anim"
            onClick={() => {
              if (count === length) setCount(0)
              setPlaying(!playing)
            }}
          >
            {t(playing ? 'Pause' : count === length ? 'Replay' : 'Play')}
          </Button>
          <Action
            icon="SkipForward"
            label="Next stroke"
            className="round"
            onClick={() => advance(count + 1)}
          />
        </div>
        <Button
          icon="RotateCcw"
          className="link"
          onClick={() => {
            advance(0)
            if (animation.current) animation.current.currentTime = 0
          }}
        >
          {t('Reset')}
        </Button>
      </div>
    </div>
  )
}
