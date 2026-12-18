'use client'
import { useState, type CSSProperties } from 'react'
import { useGarden } from './garden'
import { AudioButton, Button, Icon, Zh } from './ui'
import { Piece, syllables, LessonWords, caution } from './vocabulary'
import { ToneTable, ToneHelp } from './tones'
import { Exercise } from './exercise'
import { initials } from '@/lib/initials'
import sounds from '@/data/pinyin.json'

type Pair = (typeof sounds.soundPairs)[number]
const pairAudio = (pair: Pair) => pair[0].id + '-' + pair[1].id.split('/')[1]
function Ear({ pair, first }: { pair: Pair; first: number }) {
  const { t, play } = useGarden()
  const [target, setTarget] = useState(first),
    [choice, setChoice] = useState<number>()
  const answered = choice !== undefined
  function repeat() {
    const n = Math.floor(Math.random() * 2)
    setChoice(undefined)
    setTarget(n)
    play(pair[n].id, false)
  }
  return (
    <div className="earDrill">
      <AudioButton id={pair[target].id} slow={false} className="primary earAudio">
        {t('Replay')}
      </AudioButton>
      <div className="soundContrast">
        {pair.map((part, i) => (
          <button
            key={part.id}
            className={'earPick' + (answered && i === target ? ' rightPick' : '')}
            disabled={answered}
            onClick={() => setChoice(i)}
          >
            <Piece label={part.initial} />
            {answered && i === target && <Icon name="Check" />}
          </button>
        ))}
      </div>
      <div role="status">
        {answered ? (
          <>
            <p>
              <strong>{t(choice === target ? 'Correct!' : 'You heard')}</strong> {pair[target].s} ·{' '}
              {pair[target].initial} · {t(target ? 'Puff of air' : 'Little air')}
            </p>
            <p>
              {t('Say both syllables with your hand near your lips. Feel more air on')} {pair[1].s}.
            </p>
          </>
        ) : (
          <p>{t('Listen and choose the initial.', 'ស្ដាប់ហើយជ្រើសព្យញ្ជនៈដើម។')}</p>
        )}
      </div>
      {answered && (
        <div className="pairActions">
          <AudioButton id={pairAudio(pair)} slow={false} className="twinAudio">
            {t('Hear both')}
          </AudioButton>
          <button className="outline" onClick={repeat}>
            {t('Try again')}
          </button>
        </div>
      )}
    </div>
  )
}
function Example({ part }: { part: Pair[number] }) {
  const { phonetic } = useGarden()
  return (
    <span className="exampleSound">
      {part.s}
      {phonetic && <span lang="km"> ≈ {part.km}</span>} <Icon name="Volume2" size={16} />
    </span>
  )
}
function Basics({ go }: { go: (i: number) => void }) {
  const { t, open, play, stop, phonetic } = useGarden()
  const [idx, setIdx] = useState(0),
    pair = sounds.soundPairs[idx]
  function test() {
    const n = Math.floor(Math.random() * 2)
    open(t('Which initial did you hear?'), <Ear pair={pair} first={n} />)
    play(pair[n].id, false)
  }
  return (
    <>
      <h2>{t('Start with two sounds')}</h2>
      <p>
        {t(
          'An initial is the consonant sound at the start of a syllable. Tap each card and repeat the syllable with your palm in front of your mouth.',
        )}
      </p>
      <section id="pairLesson">
        <div className="pairPicker" role="group" aria-label={t('Compare initials')}>
          {sounds.soundPairs.map(([a, b], i) => (
            <button
              key={a.id}
              className={idx === i ? 'picked' : ''}
              onClick={() => {
                stop()
                setIdx(i)
              }}
              aria-pressed={idx === i}
            >
              {a.initial} / {b.initial}
            </button>
          ))}
        </div>
        <div className="soundContrast">
          {pair.map((p, i) => (
            <button key={p.id} onClick={() => play(p.id, false)} className="pairCard">
              <Piece label={p.initial} />
              <small>{t(i ? 'Puff of air' : 'Little air')}</small>
              <Example part={p} />
            </button>
          ))}
        </div>
        <div className="pairActions">
          <AudioButton className="twinAudio" slow={false} id={pairAudio(pair)}>
            {t('Hear both')}
          </AudioButton>
          <Button icon="Ear" className="outline" onClick={test}>
            {t('Test your ear')}
          </Button>
        </div>
      </section>
      <button className="link fullChart" onClick={() => go(1)}>
        {t('See all 21 initials and 36 finals')}
        <Icon name="ChevronRight" size={15} />
      </button>
      <h2>{t('How to read Pinyin')}</h2>
      <p>
        {t(
          'Pinyin shows how Chinese sounds. In 好, combine the initial h with the final ao and add tone 3.',
        )}
      </p>
      <section className="firstSound">
        <div className="buildSound">
          <span>
            <Piece label="h" />
            <small>{t('Initial')}</small>
          </span>
          <i>+</i>
          <span>
            <Piece label="ao" />
            <small>{t('Final')}</small>
          </span>
          <i>+</i>
          <span>
            <b>ˇ</b>
            <small>{t('Tone 3', 'សំឡេងទី៣')}</small>
          </span>
        </div>
        <button className="haoDemo" onClick={() => play('py/hao3', false)}>
          <b>
            <Zh>好</Zh> hǎo
          </b>
          {phonetic && <span lang="km">≈ ហាវ</span>}
          <Icon name="Volume2" size={22} />
        </button>
        <div className="demoMeaning">
          {t('Meaning')} · <span lang="km">ល្អ</span> · good
        </div>
      </section>
      <p>
        {t(
          'Say h, then glide through ao in one syllable. The mark on ǎ tells you to dip your voice low and bring it back up when you say the word alone.',
        )}
      </p>
      {phonetic && <small className="cueNote">{t(caution)}</small>}
      <div className="toneDemo">
        <h3>{t('Same letters, different tones')}</h3>
        <ToneTable compact />
        <ToneHelp label="See all five tone shapes" />
      </div>
      <div className="pyNext">
        <button onClick={() => go(1)} className="outline">
          {t('Explore sounds')}
        </button>
        <button onClick={() => go(2)} className="primary">
          {t('Try lesson words')}
        </button>
      </div>
    </>
  )
}
function Chart() {
  const { t, phonetic, play } = useGarden()
  function tile(s: string) {
    const [label, sy] = s.split(':'),
      p = syllables[sy]
    return (
      <button key={label} className="soundTile" onClick={() => play(p.id, false)}>
        <Piece label={label} />
        <Example part={p} />
      </button>
    )
  }
  return (
    <>
      <h2>{t('Pinyin sound chart')}</h2>
      <p>{t('On each tile, the top line shows a Pinyin part. Tap to hear it in the syllable below.')}</p>
      {phonetic && (
        <small className="cueNote">
          {t(
            '≈ means “sounds a bit like”. Some sounds share a Khmer cue. Use the mouth tips and listen to hear how they differ.',
          )}
        </small>
      )}
      {sounds.pyChart.map(([en, km, entries], i) => {
        const cells = entries.split(' ')
        return (
          <details key={en} className="soundGroup" open={i === 0}>
            <summary>{t(en, km)}</summary>
            {i === 0 && (
              <p>
                {t(
                  'Hold your hand near your mouth. Feel the extra puff of air in p, t, k, q, ch and c compared with b, d, g, j, zh and z.',
                )}
              </p>
            )}
            {i === 1 && (
              <p>
                {t(
                  'For ü, start with the i in nǐ and round your lips without moving your tongue. After j, q and x, write ü as u. In zhi, chi, shi, ri, zi, ci and si the i sounds different from nǐ.',
                )}
              </p>
            )}
            {i === 4 && (
              <p>
                {t(
                  'Some syllables have no initial. Their spelling can start with y or w. For example, i becomes yi and u becomes wu.',
                )}
              </p>
            )}
            {i === 0 ? (
              initials.map(([n, label, name, note, noteKm]) => (
                <section key={label} className="initialSet">
                  <h3>{t(label, name)}</h3>
                  <p>{t(note, noteKm)}</p>
                  <div className="pyGrid" style={{ '--cols': n } as CSSProperties}>
                    {cells.splice(0, n).map(tile)}
                  </div>
                </section>
              ))
            ) : (
              <div className="pyGrid">{cells.map(tile)}</div>
            )}
          </details>
        )
      })}
      {phonetic && <small className="cueNote">{t(caution)}</small>}
    </>
  )
}
export function Pinyin() {
  const { l, t, edit, state, stop, phonetic } = useGarden()
  const key = l.id + 'pyPage',
    active = Number(state.pos[key]) || 0
  function go(n: number) {
    stop()
    edit((s) => {
      s.pos[key] = n
    })
    document.getElementById('work')?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <>
      <div className="pyTabs" role="group" aria-label="Pinyin">
        {[
          t('Basics', 'មូលដ្ឋាន'),
          t('Sound chart', 'តារាងសំឡេង'),
          t('Lesson words', 'ពាក្យមេរៀន'),
          t('Quiz'),
        ].map((label, i) => (
          <button
            key={i}
            className={active === i ? 'pySelected' : ''}
            aria-pressed={active === i}
            onClick={() => go(i)}
          >
            {label}
          </button>
        ))}
      </div>
      {active === 3 ? (
        <Exercise kind="pinyin" />
      ) : (
        <article className="pyPanel">
          {active === 0 ? (
            <Basics go={go} />
          ) : active === 1 ? (
            <>
              <Chart />
              <div className="pyNext">
                <button className="primary" onClick={() => go(2)}>
                  {t('Try lesson words')}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="row">
                <h2>{t('Lesson ' + l.id + ' sounds', 'សំឡេងមេរៀនទី ' + l.id)}</h2>
                <button className="primary" onClick={() => go(3)}>
                  {t('Quiz')} · 4
                </button>
              </div>
              <p>{t('Tap a word to hear its syllables, then repeat the whole word.')}</p>
              {phonetic && <small className="cueNote">{t(caution)}</small>}
              <LessonWords />
              <div className="pyNext">
                <button onClick={() => go(3)} className="primary">
                  {t('Practice Pinyin · 4 questions')}
                </button>
              </div>
            </>
          )}
        </article>
      )}
    </>
  )
}
