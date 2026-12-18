'use client'
import sounds from '@/data/pinyin.json'
import { useGarden } from './garden'
import { Button, Icon, Zh } from './ui'
export function ToneTable({ compact = false }: { compact?: boolean }) {
  const { play, t, playing } = useGarden()
  return (
    <div className={compact ? 'maSet' : 'toneRows'}>
      {sounds.tonesTable.map(([py, ch, en, km, a, b, path, id], i) => (
        <button
          className={(compact ? 'maSample' : 'toneRow') + (playing === String(id) ? ' sounding' : '')}
          key={py}
          onClick={() => play(id, false)}
        >
          {!compact && <span className="toneN">{i < 4 ? i + 1 : '·'}</span>}
          <svg viewBox="0 0 76 42" aria-hidden="true">
            <path
              d={String(path)}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth={4}
            />
          </svg>
          {compact ? (
            <>
              <strong>{py}</strong>
              <Zh>{ch}</Zh>
              <small>{t(String(en), String(km))}</small>
            </>
          ) : (
            <>
              <span>
                <b>
                  {py} <Zh>{ch}</Zh> · {t(String(en), String(km))}
                </b>
                <small>{t(String(a), String(b))}</small>
              </span>
              <Icon name="Volume2" size={18} />
            </>
          )}
        </button>
      ))}
    </div>
  )
}
export function ToneHelp({ label = 'Hear the tones' }: { label?: string }) {
  const { t, open } = useGarden()
  return (
    <Button
      icon="AudioLines"
      className="link toneLink"
      onClick={() =>
        open(
          t('Hear the tones'),
          <>
            <p className="toneIntro">
              {t(
                'Tap a row to hear the same syllable with a different tone. Trace the line with your finger as you repeat it.',
              )}
            </p>
            <ToneTable />
            <p className="toneIntro">
              {t(
                'In a phrase, the third tone often stays low. Before another third tone it rises. Write nǐ hǎo and say ní hǎo.',
              )}
            </p>
          </>,
        )
      }
    >
      {t(label)}
    </Button>
  )
}
