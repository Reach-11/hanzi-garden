'use client'
import { useRef } from 'react'
import { lessons, words, type Turn, type Lesson, type Question } from '@/lib/course'
import { useGarden } from './garden'
import { Button, AudioButton, Icon, Zh } from './ui'
import { Hint, phrase, splitLine, Breakdown } from './vocabulary'

function Books() {
  const { l } = useGarden()
  return (
    <p>
      Student Book · pp. {l.sb}
      <br />
      Workbook · pp. {l.wb}
      <br />
      Character Book · PDF {l.cb}
    </p>
  )
}
function Guide() {
  const { l, t, study } = useGarden()
  return (
    <article className="guide">
      <div className="intro">
        <Zh>{l.zh}</Zh>
        <h3>{l.english}</h3>
      </div>
      <h3>
        {t('Grammar')} · {t(l.scene.form, l.khmer[1])}
      </h3>
      <p>{t(l.rule, l.khmer[3])}</p>
      <div className="actions">
        <button className="outline" onClick={() => study('grammar')}>
          {t('Grammar')}
        </button>
        <button className="primary" onClick={() => study('sentences')}>
          {t('Build sentences')}
        </button>
        <button className="outline" onClick={() => study('conversation')}>
          {t('Conversation')}
        </button>
      </div>
      <div className="sample">
        <Zh>{l.cn}</Zh>
        <b>{l.py}</b>
        <span>{l.en}</span>
        <span lang="km">{l.km}</span>
      </div>
      <h3>{t('Pronunciation')}</h3>
      <p>{t(l.note, l.khmer[4])}</p>
      <h3>{t('Try it aloud')}</h3>
      <p>{t(l.task, l.khmer[5])}</p>
      <div className="references">
        <b>{t('Follow along in your books')}</b>
        <Books />
      </div>
    </article>
  )
}
export function Grammar() {
  const { l, state, edit, study, t, open, notify } = useGarden()
  const example = l.scene.turns[[0, 1, 0, 0, 0, 2, 0, 2, 0, 0, 2, 1, 0, 0, 0, 0][l.id]]
  const complete = state.grammar[l.id]
  function review(practice: boolean) {
    edit((s) => {
      s.grammar[l.id] = true
    }, true)
    if (practice) study('sentences')
    else notify(t('Grammar reviewed'))
  }
  return (
    <article className="exercise guide">
      <div className="row">
        <h2>{t('Grammar')}</h2>
        <Button icon="BookOpen" className="link" onClick={() => open(t('Lesson guide'), <Guide />)}>
          {t('Lesson guide')}
        </Button>
      </div>
      <h3 className="pattern">{t(l.scene.form, l.khmer[1])}</h3>
      <p>{t(l.scene.rule, l.khmer[2])}</p>
      <div className="sample">
        <div className="row">
          <Zh>{example.reply}</Zh>
          <AudioButton id={example.voice + '1'} label="Listen to the example" />
        </div>
        <b>{example.rpy}</b>
        <Hint line={phrase(example.reply)} />
        <span>{example.ren}</span>
        <span lang="km">{example.km}</span>
        <Breakdown tokens={example.tiles} />
      </div>
      <h3>{t('How to use it')}</h3>
      <p>{t(l.rule, l.khmer[3])}</p>
      <div className="actions">
        <Button
          icon={complete ? 'CircleCheck' : 'Check'}
          className="outline"
          onClick={() => review(false)}
        >
          {t(complete ? 'Reviewed' : 'Mark as read')}
        </Button>
        <button className="primary" onClick={() => review(true)}>
          {t('Build sentences')}
          <Icon name="ChevronRight" size={17} />
        </button>
      </div>
      <details>
        <summary>{t('Pronunciation and speaking')}</summary>
        <p>{t(l.note, l.khmer[4])}</p>
        <p>{t(l.task, l.khmer[5])}</p>
      </details>
      <details>
        <summary>{t('Pages in your books')}</summary>
        <Books />
      </details>
    </article>
  )
}
function Line({ turn, you = false, hidden = false }: { turn: Turn; you?: boolean; hidden?: boolean }) {
  const { t } = useGarden(),
    text = you ? turn.reply : turn.cn,
    id = turn.voice + Number(you)
  return (
    <div className={'bubble ' + (you ? 'you' : '')}>
      <div className="row">
        <small>{t(you ? 'You' : 'Partner')}</small>
        <div className="voicecontrols">
          <AudioButton id={id} slow />
          <AudioButton id={id} label={you ? 'Hear your line' : 'Hear your partner'} />
        </div>
      </div>
      {hidden ? (
        <p>{t('Listen first', 'ស្ដាប់សិន')}</p>
      ) : (
        <>
          <div>
            <Zh>{text}</Zh>
          </div>
          <b>{you ? turn.rpy : turn.py}</b>
          <Hint line={phrase(text)} />
          <p className="keep">{you ? turn.ren : turn.en}</p>
          <span lang="km">{you ? turn.km : turn.partnerKm}</span>
          <Breakdown tokens={you ? turn.tiles : splitLine(turn.cn)} />
        </>
      )}
    </div>
  )
}
export function Lines({ lesson, count = 3 }: { lesson: Lesson; count?: number }) {
  return lesson.scene.turns.slice(0, count).map((turn) => (
    <div key={turn.voice}>
      <Line turn={turn} />
      <Line turn={turn} you />
    </div>
  ))
}
export function Target({ q, turn }: { q: Question; turn: Turn }) {
  const { t, kh, open, pref, listenFirst } = useGarden()
  const lesson = lessons[q.l - 1],
    chat = q.mode === 'conversation',
    title = t(lesson.scene.title, lesson.khmer[5])
  return (
    <>
      {chat && (
        <>
          <div className="row topic">
            <b>{title}</b>
            {!!q.turn && (
              <button
                className="link"
                onClick={() => open(title, <Lines lesson={lesson} count={q.turn} />)}
              >
                {t('Earlier lines')}
              </button>
            )}
          </div>
          <Button
            icon={listenFirst ? 'EyeOff' : 'Ear'}
            aria-pressed={listenFirst}
            className="link listenFirst"
            onClick={() => pref('listenFirst', !listenFirst)}
          >
            {listenFirst ? t('Show text', 'បង្ហាញអត្ថបទ') : t('Listen first', 'ស្ដាប់សិន')}
          </Button>
          <Line turn={turn} hidden={listenFirst} />
        </>
      )}
      <div className="target">
        <small>{t(chat ? 'Your reply' : 'Put the words in order')}</small>
        <h3>{t(turn.ren, turn.km)}</h3>
        <span lang={kh ? 'en' : 'km'}>{kh ? turn.ren : turn.km}</span>
      </div>
    </>
  )
}
export function ComposeButton({
  lesson,
  chat,
  short = false,
}: {
  lesson: Lesson
  chat: boolean
  short?: boolean
}) {
  const { t, open } = useGarden()
  const title = t(chat ? 'Create a conversation' : 'Write your own sentence')
  return (
    <Button
      className={short ? 'outline' : 'link'}
      icon="PencilLine"
      onClick={() => open(title, <Composer lesson={lesson} chat={chat} />)}
    >
      {short ? t('Create your own') : title}
    </Button>
  )
}
function Composer({ lesson: l, chat }: { lesson: Lesson; chat: boolean }) {
  const { t, edit, state, close } = useGarden()
  const input = useRef<HTMLTextAreaElement>(null)
  const key = l.id + (chat ? 'conversation' : 'sentences'),
    value = state.draft[key] ?? (chat ? 'A  ' : '')
  const tokens = [
    ...new Set([
      ...l.deck.map((i) => words[i].zh),
      ...l.scene.turns.flatMap((turn) => turn.tiles),
      '我',
      '你',
      '吗',
      '。',
      '？',
      '！',
      '，',
    ]),
  ]
  function save(text: string) {
    edit((s) => {
      s.draft[key] = text.slice(0, 800)
    }, true)
  }
  function insert(word: string, end = false) {
    const el = input.current
    if (!el) return
    const from = end ? value.length : el.selectionStart,
      to = end ? value.length : el.selectionEnd
    save(value.slice(0, from) + word + value.slice(to))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(from + word.length, from + word.length)
    })
  }
  return (
    <div className="compose">
      <p>
        {t(
          chat
            ? 'Write both parts. Start each speaker on a new line.'
            : 'Try the pattern below. Type or tap words to add them.',
        )}
      </p>
      <b>{chat ? t(l.scene.title, l.khmer[5]) : t(l.scene.form, l.khmer[1])}</b>
      <textarea
        id="draft"
        ref={input}
        aria-label={t(chat ? 'Your conversation' : 'Your sentence')}
        rows={chat ? 5 : 3}
        maxLength={800}
        placeholder={chat ? 'A  你好！\nB  你好！' : '…'}
        value={value}
        onChange={(e) => save(e.target.value)}
      />
      <div className="row">
        <small>{t('Private draft · autosaved')}</small>
        {chat && (
          <button
            className="link"
            onClick={() => insert('\n' + (value.split('\n').length % 2 ? 'B  ' : 'A  '), true)}
          >
            {t('Next speaker')}
          </button>
        )}
      </div>
      <div className="pieces">
        {tokens.map((s) => (
          <button key={s} className="chip" onClick={() => insert(s)}>
            <Zh>{s}</Zh>
          </button>
        ))}
      </div>
      <div className="row">
        <small>{t('Free practice · ungraded')}</small>
        <button className="primary" onClick={close}>
          {t('Done')}
        </button>
      </div>
    </div>
  )
}
