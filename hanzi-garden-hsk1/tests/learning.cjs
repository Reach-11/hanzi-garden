
const fs=require('node:fs'), assert=require('node:assert/strict'),vm=require('node:vm')
const files=['icons','content','course','strokes','dialogues','khmer','learn','phonetics','pinyin','sync','app'].map(name=>fs.readFileSync(`public/${name}.js`,'utf8')).join('\n')
const element={addEventListener(){},classList:{add(){},remove(){}},close(){},getBoundingClientRect:()=>({top:20})}
const env={
 document:{querySelector:()=>element,querySelectorAll:()=>[],addEventListener(){}},
 localStorage:{getItem:()=>null,setItem:(k,val)=>JSON.parse(val)},
 setTimeout:()=>0,clearTimeout(){},matchMedia:()=>({matches:true}),
 window:{addEventListener(){},scrollTo(){}},assert,fs,console
}
const verify=()=>{
 assert.equal(lesson,2)
 assert.equal(percent(2),0)
 assert.equal(words.length,200)
 assert.equal(Object.keys(questions).length,390)
 for (const w of words){
  assert.ok(fs.statSync(`public/audio/${w.id}.mp3`).size>2500)
  assert.ok(w.zh && w.en && w.py && w.km && w.tip && w.prompt)
 }
 for(const q of Object.values(questions)){
  assert.equal(q.options.length,4)
  assert.equal(new Set(q.options).size,4)
  assert.ok(q.options[q.answer] && q.why)
  if(q.sound!==undefined)assert.ok(fs.existsSync(`public/audio/${q.sound}.mp3`))
 }
 for(const l of courseIds){
  assert.equal(sceneBook[l].turns.length,3)
  for(const t of sceneBook[l].turns){
   for(let side=0;side<2;side++)assert.ok(fs.statSync('public/audio/'+t.voice+side+'.mp3').size>3500)
   assert.ok(t.reply&&t.ren&&t.rpy&&t.km&&t.why&&t.en&&t.py&&t.cn)
  }
  showStudy('cards',l)
  doAction('rate:again')
  assert.equal(againIds().length,1)
  doAction('prev')
  doAction('save')
  assert.ok(savedIds().includes(list[0]))
  for(const i of current().deck)doAction('rate:got')
  assert.ok(recap)
  assert.equal(againIds().length,0)
  showStudy('speak',l)
  for(const i of current().deck)doAction('rate:speak')
  assert.ok(recap)
  showStudy('write',l)
  for(const c of current().chars+current().extra){
   const data=strokes[c]
   assert.ok(gloss[c]&&data.strokes.length)
   assert.equal(data.strokes.length,data.medians.length)
   assert.ok(data.medians.every(x=>x.length>1))
   state.writing[l+c]=true
  }
  showStudy('grammar',l)
  assert.ok(grammarView().includes(sceneBook[l].form))
  doAction('practiceRule')
  assert.equal(mode,'sentences')
  for(const k of ['sentences','conversation','tones','quiz','pinyin']){
   showStudy(k,l)
   const group=qids(l,k)
   for(const id of group){
    const q=questions[id]
    if(k==='sentences'){
     for(const n of q.tiles.keys())doAction('tile:'+n)
     doAction('untile:0')
     doAction('clearTiles')
     for(const n of [...q.tiles.keys()].reverse())doAction('tile:'+n)
     doAction('checkTiles')
     assert.ok(state.draft['miss'+id])
    }else choose((q.answer+1)%4)
    assert.ok(exercise().includes(q.why))
    doAction('nextQ')
   }
   assert.equal(wrongIds().length,group.length)
   assert.ok(exercise().includes('0% correct'))
   doAction('retryAll')
   for(const id of group){
    if(k==='sentences'){
     for(const n of questions[id].tiles.keys())doAction('tile:'+n)
     doAction('checkTiles')
    }else choose(questions[id].answer)
    doAction('nextQ')
   }
   assert.ok(exercise().includes('100% correct'))
   assert.equal(wrongIds().length,0)
   showStudy(k,l)
   doAction('retake')
   for(const id of group){choose(questions[id].answer);doAction('nextQ')}
   assert.equal(state.history[0].n,group.length)
  }
  assert.equal(percent(l),100)
 }
 assert.equal(streak(),1)
 assert.equal(courseIds.length,15)
 assert.equal(Object.keys(strokes).length,197)
 assert.equal(words[0].zh,'谢谢')
 assert.equal(words[6].zh,'你好')
 assert.equal(courseIds.flatMap(n=>lessons[n].deck).length,200)
 for(const l of courseIds){
  const g=lessons[l]
  assert.equal(qids(l,'tones').length,8)
  assert.equal(qids(l,'quiz').length,8)
  assert.ok(g.rule&&g.note&&g.cn&&g.py&&g.en&&g.km&&g.sb&&g.wb&&g.cb)
  for(const i of g.deck)assert.equal(words[i].l,l)
  for(const [k] of modes){
   doAction('jump:'+l+k)
   assert.equal(lesson,l)
   assert.equal(mode,k)
   if(k==='cards'){
    for(const id of list){index=list.indexOf(id);flipped=false;assert.ok(deckView().includes(words[id].km));flipped=true;assert.ok(deckView().includes(words[id].prompt))}
   }
  }
 }
 doAction('nav:course')
 assert.ok(courseView().includes('All 15 lessons complete!'))
 doAction('mixed')
 const mix=run().ids
 assert.equal(mix.length,30)
 assert.equal(new Set(mix).size,30)
 for(const l of courseIds)for(const kind of ['tones','quiz'])assert.equal(mix.filter(id=>questions[id].mode===kind&&questions[id].l===l).length,1)
 for(const id of mix){choose(questions[id].answer);doAction('nextQ')}
 assert.equal(state.history[0].k,'mixed')
 assert.equal(state.history[0].n,30)
 assert.ok(exercise().includes('100% correct'))
 doAction('retake')
 assert.equal(run().i,0)
 assert.equal(run().chosen.length,0)
 assert.ok(progressView().includes('Final review'))
 console.log('Passed: progress for all 15 lessons, 200 cards, all 390 questions, 197 characters, audio, wrong answers, retries, mixed final, retakes, navigation and completion.')
}
vm.runInNewContext(files+'\n;('+verify.toString()+')()',{...env})

function verifyKhmer(){
 assert.equal(examplesKm.length,185)
 assert.equal(introPrompts.length,15)
 for(const w of words){
  assert.match(w.cn?examplesKm[w.id-15]:introPrompts[w.id],/[ក-៿]/)
 }
 for(const q of Object.values(questions)){
  assert.match(q.promptKm,/[ក-៿]/)
  assert.match(q.whyKm,/[ក-៿]/)
  assert.doesNotMatch(q.whyKm,/undefined|NaN/)
  assert.equal(new Set(q.options.map(answerKm)).size,4,q.id)
  if(q.tiles){
   assert.ok([...q.tiles,...splitLine(q.cn)].every(t=>helperMap.has(t)))
   assert.ok(q.partnerKm)
  }
 }
 doAction('language:km')
 assert.ok(kh)
 assert.equal(document.documentElement?.lang||'km','km')
 for(const term of ['អរគុណ','谢谢','xiexie','xièxie','thank you'])assert.ok(dictionary(term).includes('谢谢'))
 for(const l of courseIds){
  assert.equal(explanations[l].length,9)
  assert.equal(quizKH[l-1].length,8)
  assert.equal(conceptNotes[l-1].length,8)
  showStudy('grammar',l)
  assert.ok(grammarView().includes(explanations[l][2]))
  for(const k of ['tones','quiz','sentences','conversation','pinyin']){
   showStudy(k,l)
   for(const id of run().ids){
    const q=questions[id]
    assert.ok(exercise().includes(q.tiles?q.km:q.promptKm))
    if(k==='sentences')assert.ok(exercise().includes('មើលអត្ថន័យពាក្យ'))
    if(k==='conversation'){
     assert.ok(exercise().includes(q.partnerKm))
     doAction('listenFirst')
     assert.ok(exercise().includes('បង្ហាញអត្ថបទនិងអត្ថន័យ'))
     doAction('listenFirst')
    }
    choose(q.answer)
    assert.ok(exercise().includes(q.whyKm))
    doAction('nextQ')
   }
  }
 }
 for(const [,,,,,,,soundId] of tonesTable)assert.ok(fs.existsSync('public/audio/'+soundId+'.mp3'))
 doAction('language:en')
 assert.equal(kh,false)
 assert.equal(lesson,15)
 assert.equal(mode,'pinyin')
 console.log('Passed Khmer and English study flows, 390 translated prompts and explanations, 200 examples or speaking cues, word help, listen-first, tone guide audio files and multilingual dictionary.')
}
vm.runInNewContext(files+'\n;('+verifyKhmer.toString()+')()',{...env})

function verifyPinyin(){
 const exists=id=>fs.existsSync('public/audio/'+id+'.mp3')
 assert.ok(breakdown(['好']).includes('gloss:好'))
 assert.equal(Object.keys(initialKm).length,21)
 assert.equal(Object.keys(finalKm).length,36)
 assert.equal(initialKm.b,'ប៉')
 assert.equal(initialKm.p,'ផ')
 assert.equal(guideFor('i','zh'),'អឺ')
 assert.equal(guideFor('i','j'),'អ៊ី')
 assert.ok(syllableRows('bā pā').includes('≈ ប៉'))
 assert.ok(syllableRows('bā pā').includes('≈ ផ'))
 const chart=pySoundChart()
 for(const [,,group] of pyChart){
  for(const entry of group.split(' ')){
   const [letter,syl]=entry.split(':')
   assert.ok(guideFor(letter),letter)
   assert.ok(chart.includes(letterTile(entry)),entry)
   assert.ok(letterTile(entry).includes('≈ '+guideFor(letter)))
   assert.ok(letterTile(entry).includes('≈ '+asKm(syl)))
  }
 }
 for(const [i,pair] of soundPairs.entries()){
  assert.equal(pair[0].tone,pair[1].tone)
  assert.equal(pair[0].final,pair[1].final)
  assert.ok(exists(pairTrack(pair)))
  for(const item of pair)assert.ok(exists(item.id)&&item.km&&initialKm[item.initial],item.s)
  doAction('pyPair:'+i)
  assert.ok(pairLesson().includes('listen:'+pairTrack(pair)))
  for(const answer of [0,1]){
   earChoice=answer
   assert.ok(earMarkup().includes('listen:'+pair[answer].id))
   assert.ok(earMarkup(answer).includes('Correct!'))
   assert.ok(earMarkup(1-answer).includes('You heard'))
   assert.ok(earMarkup(1-answer).includes('rightPick'))
   assert.ok(earMarkup(1-answer).includes('pyEar'))
   kh=true
   assert.ok(earMarkup(answer).includes('ត្រឹមត្រូវ!'))
   kh=false
  }
 }
 doAction('pyPair:0')
 showKhSounds=false
 for(const part of [pySoundChart(),pairLesson(),earMarkup(),syllableRows('bā pā')])assert.ok(!part.includes('≈'))
 showKhSounds=true
 console.log('Letter cues and audio passed for 21 initials, 36 finals, y/w spellings and 6 listening pairs in English and Khmer.')
 const required=new Set()
 for(const s of [...wordSyllables,...pyChart.flatMap(t=>t[2].split(' ').map(x=>x.split(':')[1]))]){
  assert.ok(s)
  for(const part of pyParts(s)){
   assert.ok(part.km&&part.final&&exists(part.id),part.id)
   required.add(part.id)
  }
 }
 for(const w of words){
  assert.ok(asKm(cueFor(w)).trim())
  if(w.cn)assert.ok(asKm(phraseSyllables[w.cn]))
 }
 for(const w of helperMap.values())assert.ok(asKm(cueFor(w)),w.zh)
 for(const x of sceneBook.slice(1).flatMap(s=>s.turns)){
  for(const line of [x.cn,x.reply])assert.ok(asKm(phraseSyllables[line]),line)
 }
 assert.equal(asKm('hǎo'),'ហាវ')
 assert.equal(asKm('nǐ hǎo'),'នី ហាវ')
 assert.ok(dictionary('ហាវ').includes('好'))
 for(const l of courseIds){
  showStudy('pinyin',l)
  assert.ok(pinyinView().includes('hǎo'))
  doAction('pyTab:1')
  assert.ok(pinyinView().includes('Initials'))
  doAction('pyTab:2')
  assert.ok(pinyinView().includes('soundWord:'+current().deck[0]))
  doAction('pyTab:3')
  assert.equal(run().ids.length,4)
  for(const id of run().ids){
   assert.ok(pinyinView().includes(qPrompt(questions[id])))
   choose(questions[id].answer)
   assert.ok(pinyinView().includes(questions[id].why))
   doAction('nextQ')
  }
  assert.equal(done(l,'pinyin'),4)
  assert.ok(pinyinView().includes('100% correct'))
 }
 showStudy('cards',1)
 index=list.indexOf(8)
 assert.ok(deckView().includes('ហាវ'))
 state.hide=true
 assert.ok(!deckView().includes('ហាវ'))
 state.hide=false;showKhSounds=false
 assert.ok(!deckView().includes('ហាវ'))
 console.log('Pinyin passed. All 200 words, 90 dialogue lines, audio for '+required.size+' distinct word and chart syllables, 60 quiz questions, four tabs, Khmer lookup and recall controls.')
}
vm.runInNewContext(files+'\n;('+verifyPinyin.toString()+')()',{...env})
