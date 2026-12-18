import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, statSync } from 'node:fs'
import {
  acceptsSentence,
  idsFor,
  lessons,
  words,
  questions,
  mixedIds,
  modes,
  translate,
} from '../lib/course.ts'
import { wrong, answer, score, blank, newRun, totals, metric } from '../lib/progress.ts'
import strokes from '../data/strokes.json' with { type: 'json' }
import pinyin from '../data/pinyin.json' with { type: 'json' }
import syllables from '../data/syllables.json' with { type: 'json' }
const sound = (id: string | number) =>
  assert.ok(statSync('public/audio/' + id + '.mp3').size > 500, String(id))
test('HSK 1 vocabulary, Khmer, exercises, and writing data cover all 15 lessons', () => {
  assert.equal(lessons.length, 15)
  assert.equal(words.length, 200)
  assert.equal(modes.length, 9)
  assert.equal(Object.keys(questions).length, 390)
  assert.equal(Object.keys(strokes).length, 197)
  assert.equal(translate(true, 'Thank you', lessons[1].khmer[0]), 'អរគុណ')
  const deck = new Set<number>()
  for (const l of lessons) {
    assert.equal(l.scene.turns.length, 3)
    assert.ok(l.khmer.length >= 6)
    for (const id of l.deck) {
      deck.add(id)
      const w = words[id]
      assert.ok(w.zh && w.py && w.en && w.km && w.hint && w.cue)
      assert.equal(w.l, l.id)
      sound(id)
    }
    for (const c of l.chars + l.extra) {
      const paths = strokes[c as keyof typeof strokes]
      assert.ok(paths.strokes.length > 0)
      assert.equal(paths.strokes.length, paths.medians.length)
    }
    for (const turn of l.scene.turns) {
      sound(turn.voice + '0')
      sound(turn.voice + '1')
      assert.ok(
        acceptsSentence(
          turn,
          turn.tiles.map((_, i) => i),
        ).correct,
        turn.reply,
      )
      assert.ok(turn.km && turn.partnerKm && turn.reasonKm)
    }
  }
  assert.equal(deck.size, 200)
  for (const q of Object.values(questions)) {
    assert.ok(q.prompt && q.promptKm && q.why && q.whyKm)
    assert.equal(new Set(q.options).size, 4)
    assert.ok(q.options[q.answer] && q.optionsKm[q.answer])
    if (q.sound !== undefined) sound(q.sound)
  }
})
test('all playable Pinyin examples, six pairs and 577 recordings are present', () => {
  const audio = readdirSync('public/audio', { recursive: true, encoding: 'utf8' }).filter((s) =>
    s.endsWith('.mp3'),
  )
  assert.equal(audio.length, 577)
  audio.forEach((file) => assert.ok(statSync('public/audio/' + file).size > 500, file))
  const chart = pinyin.pyChart.flatMap((row) => row[2].split(' ').map((s) => s.split(':')[1]))
  assert.equal(chart.length, 60)
  const ids = new Set<string>()
  for (const item of [...words.map((w) => w.cue), ...chart]) {
    for (const key of item.split(/\s+/)) {
      const part = syllables[key as keyof typeof syllables]
      assert.ok(part.km && part.final)
      sound(part.id)
      ids.add(part.id)
    }
  }
  assert.equal(ids.size, 213)
  assert.equal(pinyin.soundPairs.length, 6)
  for (const [a, b] of pinyin.soundPairs) {
    assert.equal(a.final, b.final)
    assert.equal(a.tone, b.tone)
    sound(a.id)
    sound(b.id)
    sound(a.id + '-' + b.id.slice(3))
  }
})
test('complete each activity and generate a balanced final review', () => {
  const s = blank()
  assert.equal(totals(s, lessons), 0)
  for (const l of lessons) {
    s.grammar[l.id] = true
    for (const c of l.chars) s.writing[l.id + c] = true
    for (const id of l.deck) {
      s.cards[id] = 'got'
      s.spoken[id] = true
    }
    for (const k of ['pinyin', 'tones', 'quiz', 'sentences', 'conversation'] as const) {
      const r = newRun(idsFor(l.id, k))
      for (const id of r.ids) {
        answer(s, r, questions[id].answer, k)
        r.i++
      }
      assert.equal(score(r), r.ids.length)
      assert.deepEqual(metric(s, l, k), [r.ids.length, r.ids.length])
    }
    assert.equal(totals(s, [l]), 100)
  }
  assert.equal(totals(s, lessons), 100)
  const mix = mixedIds()
  assert.equal(new Set(mix.map((id) => questions[id].l + questions[id].mode)).size, 30)
  const q = questions[mix[0]]
  const retry = newRun([q.id])
  answer(s, retry, (q.answer + 1) % 4, 'retry')
  answer(s, retry, q.answer, 'retry')
  assert.deepEqual(wrong(s), [q.id])
  answer(s, newRun([q.id]), q.answer, 'retry')
  assert.equal(wrong(s).length, 0)
  assert.equal(s.history.length, 75)
})
