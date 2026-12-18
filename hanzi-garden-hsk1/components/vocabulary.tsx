'use client'
import { useState } from 'react'
import { words, lessons, type Word, type Question } from '@/lib/course'
import sounds from '@/data/pinyin.json'
import parts from '@/data/syllables.json'
import helpers from '@/data/glossary.json'
import { Action, AudioButton, Button, Icon, Zh } from './ui'
import { useGarden } from './garden'

export const syllables: Record<string, (typeof parts)['xiè']> = parts
const phrases: Record<string, string> = sounds.phraseSyllables
type Term = Pick<Word, 'en' | 'py' | 'zh' | 'km'> & Partial<Word>
const dictionary = new Map<string, Term>([...words, ...Object.values(helpers)].map((w) => [w.zh, w]))
export function splitLine(text: string) {
  const tokens: string[] = []
  for (let i = 0; i < text.length;) {
    if (!/[一-鿿]/.test(text[i])) {
      i++
      continue
    }
    const token = [3, 2, 1].map((n) => text.slice(i, i + n)).find((s) => dictionary.has(s)) || text[i]
    tokens.push(token)
    i += token.length
  }
  return tokens
}
export const caution =
  'Khmer spelling is an approximate sound guide. Follow the tone marks and Mandarin audio.'
export const phrase = (s: string) => phrases[s] || ''
const cue = (line: string) =>
  line
    .trim()
    .split(/\s+/)
    .map((s) => syllables[s]?.km || '')
    .join(' ')
export function Hint({ line, small = false }: { line: string; small?: boolean }) {
  const { t, phonetic } = useGarden()
  if (!phonetic || !line || !cue(line).trim()) return null
  return (
    <span lang="km" className={'khSound' + (small ? ' smallCue' : '')} title={t(caution)}>
      {!small && <small>{t('Khmer sound')}</small>} ≈ {cue(line)}
    </span>
  )
}
export function Feedback({ q }: { q: Question }) {
  const word =
    typeof q.sound === 'number'
      ? words[q.sound]
      : words.find((w) => w.en === q.options[q.answer] || w.zh === q.options[q.answer])
  const line =
    q.turn !== undefined
      ? phrase(lessons[q.l - 1].scene.turns[q.turn].reply)
      : q.mode === 'pinyin' && typeof q.sound !== 'number'
        ? String(sounds.pyLessons[q.l]?.[Number(q.id.slice(-1))] || '')
        : word?.cue
  return line ? <Hint line={line} /> : null
}
export function ReadCard({ w }: { w: Word }) {
  const { open, t, phonetic } = useGarden()
  return (
    <button
      className="soundLink"
      aria-label={t('Hear each syllable', 'ស្ដាប់មួយព្យាង្គម្ដង') + ' ' + w.zh}
      onClick={(e) => {
        e.stopPropagation()
        open(t('Pinyin by syllable'), <Sounds w={w} />)
      }}
    >
      {phonetic ? <Hint line={w.cue} /> : t('Syllables')} <Icon name="CircleHelp" size={15} />
    </button>
  )
}
const guide: Record<string, string> = { ...sounds.initialKm, ...sounds.finalKm, ...sounds.spellingKm }
export function Piece({ label }: { label: string }) {
  const { phonetic, t } = useGarden()
  return (
    <>
      <span className="pieceLabel">
        <b>{label}</b>
        {phonetic && guide[label] && <span lang="km"> ≈ {guide[label]}</span>}
      </span>
      {['ü', 'yu', 'ün'].includes(label) && <small className="lipNote">{t('round lips')}</small>}
    </>
  )
}
function Syllables({ line }: { line: string }) {
  const { play, kh, t, phonetic } = useGarden()
  const tones = kh
    ? ['សំឡេងស្រាល', 'ទី១ · ខ្ពស់ស្មើ', 'ទី២ · ឡើងខ្ពស់', 'ទី៣ · ចុះទាប', 'ទី៤ · ធ្លាក់ចុះ']
    : ['Neutral · light', '1 · High and level', '2 · Rising', '3 · Low dip', '4 · Falling']
  return (
    <div className="syllables">
      {line.split(/\s+/).map((s, i) => {
        const part = syllables[s]
        if (!part) return null
        const { id, initial, final, latin, km, tone } = part
        const end =
          final === 'i' && ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(initial) ? 'អឺ' : guide[final]
        return (
          <button key={i} className="syllableRow" onClick={() => play(id, false)}>
            <span className="partSpelling">
              <b>{s}</b>
              <small>
                {initial
                  ? initial + ' + ' + final
                  : latin === final
                    ? final
                    : latin + ' · ' + t('final') + ' ' + final}
              </small>
              {phonetic && initial && (
                <span className="pieceHints">
                  <span>
                    {initial} <span lang="km">≈ {guide[initial]}</span>
                  </span>
                  {end && (
                    <span>
                      {final} <span lang="km">≈ {end}</span>
                      {final.startsWith('ü') ? ' · ' + t('round lips') : ''}
                    </span>
                  )}
                </span>
              )}
            </span>
            {phonetic && <span lang="km">≈ {km}</span>}
            <small>{tones[tone]}</small>
            <Icon name="Volume2" size={17} />
          </button>
        )
      })}
    </div>
  )
}
function Sounds({ w }: { w: Word }) {
  const { t, phonetic, study, edit, l } = useGarden()
  return (
    <article className="wordSounds">
      <div className="soundTitle">
        <Zh>{w.zh}</Zh>
        <strong>{w.py}</strong>
      </div>
      <div className="meaning">
        {t('Meaning')} · <span lang="km">{w.km}</span> · {w.en}
      </div>
      <p>{t('Tap a syllable to hear it on its own.')}</p>
      <Syllables line={w.cue} />
      <div className="actions">
        <AudioButton className="primary" id={w.id} slow={false}>
          {t('Whole word')}
        </AudioButton>
        <AudioButton id={w.id} slow className="outline">
          {t('Slow')}
        </AudioButton>
      </div>
      <p>{t(w.tip, w.hint)}</p>
      {phonetic && <small className="cueNote">{t(caution)}</small>}
      <button
        className="link"
        onClick={() => {
          edit((s) => {
            s.pos[l.id + 'pyPage'] = 0
          })
          study('pinyin')
        }}
      >
        Pinyin · {t('Learn from the start')}
      </button>
    </article>
  )
}
function Entry({ w }: { w: Term }) {
  const { kh } = useGarden()
  return (
    <div className="wordEntry">
      <div className="vcn">
        <Zh>{w.zh}</Zh>
        <span>{w.py}</span>
        <Hint small line={w.cue || phrase(w.zh)} />
      </div>
      <div>
        {kh ? (
          <>
            <b lang="km">{w.km}</b> · {w.en}
          </>
        ) : (
          <>
            {w.en} · <span lang="km">{w.km}</span>
          </>
        )}
      </div>
    </div>
  )
}
export function Breakdown({ tokens, hint = false }: { tokens: string[]; hint?: boolean }) {
  const { t, open } = useGarden()
  return (
    <details className="breakdown">
      <summary>{t(hint ? 'Need a hint? See word meanings' : 'Word by word')}</summary>
      <div className="glossary">
        {tokens.map((token, i) => {
          const w = dictionary.get(token)
          return w ? (
            <button
              key={i}
              className="miniWord"
              onClick={() => open(t('Word help'), <Definition w={w} />)}
            >
              <b lang="zh-CN">{w.zh}</b>
              <span>{w.py}</span>
              <Hint line={w.cue || phrase(w.zh)} small />
              <small>{t(w.en, w.km)}</small>
            </button>
          ) : (
            <Zh key={i}>{token}</Zh>
          )
        })}
      </div>
    </details>
  )
}
function Definition({ w, back }: { w: Term; back?: string }) {
  const { t, open } = useGarden()
  const turn = lessons
    .flatMap((l) => l.scene.turns)
    .find((x) => x.tiles.includes(w.zh) || x.cn.includes(w.zh))
  const you = turn?.tiles.includes(w.zh)
  return (
    <div className="lookup">
      <Entry w={w} />
      {w.id !== undefined ? (
        <>
          <Syllables line={w.cue!} />
          <div className="actions">
            <AudioButton id={w.id} slow={false} className="outline">
              {t('Listen')}
            </AudioButton>
            <AudioButton id={w.id} slow className="outline">
              {t('Slow')}
            </AudioButton>
          </div>
          {w.cn && (
            <div className="sample">
              <Zh>{w.cn}</Zh>
              <b>{phrase(w.cn)}</b>
              <Hint line={phrase(w.cn)} />
              <span>{w.ex}</span>
              <span lang="km">{w.exampleKm}</span>
            </div>
          )}
        </>
      ) : (
        <div className="compound">
          {turn && (
            <div className="row">
              <Zh>{you ? turn.reply : turn.cn}</Zh>
              <AudioButton id={turn.voice + (you ? 1 : 0)} />
            </div>
          )}
          {[...w.zh].map((c, i) => {
            const part = dictionary.get(c)
            return (
              part?.id !== undefined && (
                <div key={i} className="row">
                  <Entry w={part} />
                  <AudioButton id={part.id} />
                </div>
              )
            )
          })}
        </div>
      )}
      {back !== undefined && (
        <Button
          icon="ChevronLeft"
          className="link"
          onClick={() => open(t('Word list'), <Dictionary initial={back} />)}
        >
          {t('Word list')}
        </Button>
      )}
    </div>
  )
}
function Row({ w, search }: { w: Word; search?: string }) {
  const { open, t, edit, state } = useGarden()
  const saved = !!state.saved[w.id],
    lookup = search !== undefined
  return (
    <div className="dictRow">
      <AudioButton id={w.id} />
      <button
        className="lookupMain"
        onClick={() =>
          lookup
            ? open(t('Word help'), <Definition w={w} back={search} />)
            : open(t('Pinyin by syllable'), <Sounds w={w} />)
        }
      >
        <Entry w={w} />
        {!lookup && <Icon name="CircleHelp" size={18} />}
      </button>
      {lookup && (
        <Action
          icon="Bookmark"
          label={saved ? 'Remove bookmark' : 'Bookmark'}
          aria-pressed={saved}
          className={saved ? 'chosen' : ''}
          onClick={() =>
            edit((s) => {
              s.saved[w.id] = !saved
            })
          }
        />
      )}
    </div>
  )
}
const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\s’'·-]/g, '')
export function Dictionary({ initial = '' }: { initial?: string }) {
  const { l, t } = useGarden()
  const [query, setQuery] = useState(initial),
    needle = clean(query)
  const results = words
    .filter((w) => [w.zh, w.en, w.py, w.km, cue(w.cue)].some((x) => clean(x).includes(needle)))
    .sort((a, b) => Number(b.l === l.id) - Number(a.l === l.id) || a.l - b.l)
  return (
    <>
      <div className="lookupHead">
        <input
          type="search"
          aria-label={t('Word list')}
          id="lookup"
          autoComplete="off"
          placeholder="好 · hao · ហាវ · ល្អ · good"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div id="dict">
        <small>
          {results.length} {t('words')} · {t('Lesson ' + l.id + ' first', 'មេរៀនទី ' + l.id + ' មុនគេ')}
        </small>
        {results.map((w) => (
          <Row key={w.id} w={w} search={query} />
        ))}
      </div>
    </>
  )
}
export function LessonWords() {
  const { l } = useGarden()
  return (
    <div className="pyWords">
      {l.deck.map((i) => (
        <Row key={i} w={words[i]} />
      ))}
    </div>
  )
}
