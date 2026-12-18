'use client'
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  type ReactNode,
} from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { lessons, mixedIds, translate, type Mode } from '@/lib/course'
import { blank, newRun } from '@/lib/progress'
import { connect, type Edit } from '@/lib/sync'

type Preferences = { kh: boolean; phonetic: boolean; listenFirst: boolean }
const defaults: Preferences = { kh: false, phonetic: true, listenFirst: false }
const settings = { kh: 'garden-language', phonetic: 'garden-phonetic', listenFirst: 'garden-listen' }
function useController() {
  const router = useRouter(),
    path = usePathname()
  const [state, setState] = useState(blank),
    [prefs, setPrefs] = useState(defaults),
    [status, setStatus] = useState('Syncing…')
  const [notice, setNotice] = useState(''),
    [dialog, setDialog] = useState<{ title: string; body: ReactNode } | null>(null)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState<string | null>(null)
  const syncer = useRef<ReturnType<typeof connect> | null>(null),
    player = useRef<HTMLAudioElement | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const micBusy = useRef(false)
  const { kh, phonetic, listenFirst } = prefs
  const t = (s: string, km?: string) => translate(kh, s, km)
  const notify = useCallback((text: string) => {
    clearTimeout(timer.current)
    setNotice(text)
    timer.current = setTimeout(() => setNotice(''), 2300)
  }, [])
  const stop = useCallback(() => {
    player.current?.pause()
    player.current = null
    setPlaying(null)
  }, [])
  const close = useCallback(() => {
    stop()
    setDialog(null)
  }, [stop])
  useEffect(() => {
    try {
      setPrefs({
        kh: (localStorage.getItem(settings.kh) || navigator.language).startsWith('km'),
        phonetic: localStorage.getItem(settings.phonetic) !== 'off',
        listenFirst: localStorage.getItem(settings.listenFirst) === 'yes',
      })
    } catch {}
    const link = connect(setState, setStatus)
    syncer.current = link
    setReady(true)
    window.addEventListener('pagehide', stop)
    return () => {
      link.dispose()
      syncer.current = null
      clearTimeout(timer.current)
      stop()
      window.removeEventListener('pagehide', stop)
    }
  }, [stop])
  useEffect(() => {
    document.documentElement.lang = kh ? 'km' : 'en'
  }, [kh])
  useEffect(() => {
    close()
  }, [path, close])
  const edit: Edit = useCallback((fn, practiced) => syncer.current?.edit(fn, practiced), [])
  function pref(k: keyof Preferences, b: boolean) {
    setPrefs((prev) => ({ ...prev, [k]: b }))
    try {
      localStorage.setItem(
        settings[k],
        k === 'kh' ? (b ? 'km' : 'en') : k === 'phonetic' ? (b ? 'on' : 'off') : b ? 'yes' : 'no',
      )
    } catch {}
  }
  function play(id: string | number, slow = state.slow) {
    stop()
    if (micBusy.current) {
      notify(t('Stop recording'))
      return
    }
    const path = String(id)
    const audio = new Audio(path.startsWith('blob:') ? path : '/audio/' + path + '.mp3')
    audio.playbackRate = slow ? 0.74 : 1
    player.current = audio
    setPlaying(path)
    audio.onended = () => {
      if (player.current === audio) stop()
    }
    audio.play().catch(() => {
      if (player.current === audio) {
        stop()
        notify(t('Audio unavailable', 'មិនអាចចាក់សំឡេងបាន'))
      }
    })
  }
  function open(title: string, body: ReactNode) {
    stop()
    setDialog({ title, body })
  }
  function go(target: string) {
    close()
    if (target === '/' && state.mixed)
      edit((s) => {
        s.mixed = false
      })
    router.push(target)
  }
  function study(mode: Mode, lesson = state.lesson, word?: number) {
    close()
    edit((s) => {
      s.lesson = lesson
      s.mode = mode
      s.mixed = false
      if (word !== undefined) s.pos[lesson + mode] = word
    })
    if (path !== '/') router.push('/')
    else if (window.innerWidth < 761)
      requestAnimationFrame(() => document.querySelector('#work')?.scrollIntoView({ block: 'start' }))
    else window.scrollTo(0, 0)
  }
  function mixed() {
    close()
    edit((s) => {
      s.runs.mixed ??= newRun(mixedIds())
      s.mixed = true
    })
    router.push('/')
    window.scrollTo(0, 0)
  }
  const l = lessons[state.lesson - 1]
  return {
    state,
    l,
    kh,
    phonetic,
    listenFirst,
    ready,
    pref,
    t,
    edit,
    study,
    mixed,
    go,
    open,
    close,
    dialog,
    notice,
    notify,
    status,
    sync: () => syncer.current?.sync(),
    play,
    stop,
    playing,
    micBusy,
  }
}
const Garden = createContext<ReturnType<typeof useController> | null>(null)
export function GardenProvider({ children }: { children: ReactNode }) {
  const value = useController()
  return <Garden.Provider value={value}>{children}</Garden.Provider>
}
export function useGarden() {
  const ctx = useContext(Garden)
  if (!ctx) throw new Error('GardenProvider missing')
  return ctx
}
