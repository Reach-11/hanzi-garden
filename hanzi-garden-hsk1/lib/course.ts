import wordData from '../data/words.json' with { type: 'json' }
import lessonData from '../data/lessons.json' with { type: 'json' }
import questionData from '../data/questions.json' with { type: 'json' }
import activities from '../data/modes.json' with { type: 'json' }
import strings from '../data/textKH.json' with { type: 'json' }

export type Mode =
  'cards' | 'pinyin' | 'tones' | 'write' | 'speak' | 'grammar' | 'sentences' | 'conversation' | 'quiz'
export type Scored = Exclude<Mode, 'cards' | 'write' | 'speak' | 'grammar'>
export type Lesson = (typeof lessonData)[number]
export type Turn = Lesson['scene']['turns'][number]
export type Word = (typeof wordData)[number]
export type Question = {
  id: string
  l: number
  mode: Scored
  prompt: string
  why: string
  answer: number
  options: string[]
  promptKm: string
  whyKm: string
  optionsKm: string[]
  sound?: string | number
  turn?: number
}
export const words = wordData
export const lessons = lessonData
export const modes = activities as [Mode, string, string, string][]
export const questions = questionData as Record<string, Question>
export const translation: Record<string, string> = strings
const groups: Record<string, string[]> = {}
for (const q of Object.values(questions)) (groups[q.l + q.mode] ??= []).push(q.id)
export function idsFor(lesson: number, mode: string) {
  return groups[lesson + mode] || []
}
export function shuffled<T>(items: T[]) {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[j], result[i]] = [result[i], result[j]]
  }
  return result
}
export function mixedIds() {
  return shuffled(
    lessons.flatMap((l) =>
      ['tones', 'quiz'].map((k) => {
        const group = idsFor(l.id, k)
        return group[Math.floor(Math.random() * group.length)]
      }),
    ),
  )
}
export function acceptsSentence(turn: Turn, order: number[]) {
  const result = order.map((i) => turn.tiles[i]).join('') + turn.reply.slice(-1)
  const alternate = turn.reply.replace(
    /^(我们|我|你|他)(今天|今年|明天|现在|晚上|十二点|五点前|十分钟后)/,
    '$2$1',
  )
  return { result, correct: result === turn.reply || result === alternate }
}
export function today(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() - offset)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function streak(days: string[]) {
  let count = 0
  const offset = days.includes(today()) ? 0 : 1
  while (days.includes(today(count + offset))) count++
  return count
}
export function translate(kh: boolean, s: string, km?: string) {
  if (!kh) return s
  if (km) return km
  if (Object.hasOwn(translation, s)) return translation[s]
  return s
    .replace(/Review Lesson (\d+)/g, 'រំឭកមេរៀនទី $1')
    .replace(/Go to Lesson (\d+)/g, 'ទៅមេរៀនទី $1')
    .replace(/(\d+) of 15 lessons complete/, 'បញ្ចប់ $1 ក្នុងចំណោម ១៥ មេរៀន')
    .replace(/Lesson (\d+)/g, 'មេរៀនទី $1')
    .replace(/(\d+) cards$/, '$1 កាត')
    .replace(/(\d+) correct$/, 'ត្រូវ $1')
    .replace(/Your answer · /g, 'អ្នកឆ្លើយ · ')
    .replace(/Correct answer · /g, 'ចម្លើយត្រឹមត្រូវ · ')
    .replace(/Practice remaining/, 'ហាត់កាតនៅសល់')
    .replace(/(\d+) of (\d+) cards marked “Got it”./, 'ចេះ $1 កាត ក្នុងចំណោម $2 កាត។')
    .replace(/(\d+) of (\d+) phrases practiced./, 'បានហាត់ $1 ក្នុងចំណោម $2 ឃ្លា។')
    .replace(/(\d+)% correct/, 'ត្រឹមត្រូវ $1%')
    .replace(/(\d+) to review/, 'ត្រូវរំឭក $1')
    .replace(
      /(Lesson quiz|Conversation|Sentences|Tone practice|Review mistakes|Final review|Pinyin) complete/,
      (_, key) => 'បញ្ចប់ · ' + translation[key],
    )
}
