
'use strict'
// Pinyin is read in syllables. Keep the written form separate from the Khmer cue.
let showKhSounds=true
try{showKhSounds=localStorage.getItem('garden-phonetic')!=='off'}catch{}
function pyPart(s){
 const tone=pitchNumbers(s)[0]||0
 const base=s.toLowerCase().replace(/[ǖǘǚǜü]/g,'v').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const latin=base.replace('v','ü')
 const initial=latin.match(/^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/u)?.[0]||''
 const rest=latin.slice(initial.length)
 const standAlone={yi:'i',yin:'in',ying:'ing',yong:'iong',you:'iu',ya:'ia',yan:'ian',ye:'ie',yao:'iao',yang:'iang',yu:'ü',yue:'üe',yun:'ün',yuan:'üan',wu:'u',wa:'ua',wei:'ui',wo:'uo',wen:'un',wan:'uan',wang:'uang',weng:'ueng'}
 const final=standAlone[latin]||(/^[jqx]$/.test(initial)?rest.replace(/^u/,'ü'):rest)
 return {s,base,latin,initial,final,tone,km:syllableKm[base],id:'py/'+base+tone}
}
const pyParts=line=>line.trim().split(/\s+/).map(pyPart)
const asKm=line=>line?pyParts(line).map(x=>x.km).join(' '):''
function cueFor(w){
 return w.id!==undefined?wordSyllables[w.id]:phraseSyllables[w.zh]
}
const pyCaution=()=>tr('Khmer spelling is an approximate sound guide. Follow the tone marks and Mandarin audio.','អក្សរខ្មែរបង្ហាញសំឡេងប្រហាក់ប្រហែលប៉ុណ្ណោះ។ សូមស្ដាប់សំឡេងចិន ហើយអានតាមសញ្ញាសំឡេងភីនអ៊ីន។')
function khSound(line,short=false){
 if(!showKhSounds||!line)return ''
 return `<span class="khSound${short?' smallCue':''}" lang="km" title="${pyCaution()}">${short?'':`<small>${tr('Khmer sound','សំឡេង')}</small> `}≈ ${asKm(line)}</span>`
}
function readCard(w){
 return btn('soundWord:'+w.id,`${showKhSounds?khSound(cueFor(w)):tr('Syllables','ព្យាង្គ')} ${ic('CircleHelp',15)}`,'soundLink',`aria-label="${tr('Hear each syllable','ស្ដាប់ម្ដងមួយព្យាង្គ')} · ${w.py}"`)
}
const pyTone=n=>kh?['សំឡេងស្រាល','ទី១ · ខ្ពស់ស្មើ','ទី២ · ឡើងខ្ពស់','ទី៣ · ចុះទាប','ទី៤ · ធ្លាក់ចុះ'][n]:['Neutral · light','1 · High and level','2 · Rising','3 · Low dip','4 · Falling'][n]
function syllableRows(line){
 return `<div class="syllables">${pyParts(line).map(({s,latin,initial,final,id,tone,km})=>{
  const detail=initial?`${initial} + ${final}`:latin===final?final:`${latin} · ${tr('final','ស្រៈ')} ${final}`
  return btn('listen:'+id,`<span class="partSpelling"><b>${s}</b><small>${detail}</small>${pyPieceHints(initial,final)}</span>${showKhSounds?`<span lang="km">≈ ${km}</span>`:''}<small>${pyTone(tone)}</small>${ic('Volume2',17)}`,'syllableRow')
 }).join('')}</div>`
}
function openWordSounds(id){
 const w=words[id],line=cueFor(w)
 openDialog(tr('Pinyin by syllable','ភីនអ៊ីនតាមព្យាង្គ'),`<article class="wordSounds">
 <div class="soundTitle">${zh(w.zh)}<strong>${w.py}</strong></div>
 <div class="meaning">${tr('Meaning','អត្ថន័យ')} · <span lang="km">${w.km}</span> · ${w.en}</div>
 <p>${tr('Tap a syllable to hear it on its own.','ចុចដើម្បីស្ដាប់ម្ដងមួយព្យាង្គ។')}</p>
 ${syllableRows(line)}
 <div class="actions">${btn('listen:'+w.id,ic('Volume2',17)+tr('Whole word','ពាក្យទាំងមូល'),'primary')}${btn('slow:'+w.id,ic('Turtle',18)+tr('Slow','យឺត'),'outline')}</div>
 <p>${tr(w.tip,pronunciationHint(w))}</p>
 ${showKhSounds?`<small class="cueNote">${pyCaution()}</small>`:''}
 ${btn('pyOpen','Pinyin · '+tr('Learn from the start','រៀនភីនអ៊ីនពីដំបូង'),'link')}</article>`)
}
// Full example syllables for consonants and finals, including spelling changes with y and w.
const pyChart=[
 ['Initials','ព្យញ្ជនៈដើម','b:bā p:pā m:mā f:fàn d:dā t:tā n:nǐ l:lái g:gē k:kē h:hē j:jī q:qī x:xī zh:zhā ch:chā sh:shā r:rì z:zā c:cā s:sā'],
 ['Simple finals','ស្រៈទោល','a:ā o:bō e:ē i:yī u:wū ü:nǚ'],
 ['Compound finals','ស្រៈផ្សំ','ai:mǎi ei:fēi ao:hǎo ou:kǒu ia:jiā ie:xiě iao:jiào iu:liù ua:huā uo:guó uai:kuài ui:shuǐ üe:yuè er:èr'],
 ['Nasal finals','ស្រៈបញ្ចប់ដោយសំឡេងច្រមុះ','an:sān en:rén ang:máng eng:lěng ong:zhōng ian:tiān in:jīn iang:xiǎng ing:míng iong:xióng uan:huān un:chūn uang:guāng ueng:wēng üan:yuán ün:yún'],
 ['Spelling with y and w','ការសរសេរដោយប្រើ y និង w','y:yī w:wǒ yu:yú']
]
const pyLessons=[null,
 ['nǐ','hǎo','hǎo',6],['xiè','zài','jiàn',0],['jiào','lǎo','shì',22],
 ['shéi','hàn','guó',30],['jiā','kǒu','suì',40],['shuō','hǎo','dú',65],
 ['jīn','tiān','qǐng',78],['chá','mǎi','hē',90],['gǒu','gōng','māo',107],
 ['zhuō','shàng','zuò',112],['diǎn','fēn','huí',133],['tiān','lěng','rè',148],
 ['xué','shuì','huà',160],['kāi','píng','fēn',174],['rèn','fēi','tīng',185]
]
function pyQuiz(l){
 const [one,two,three,i]=pyLessons[l]
 const add=(n,prompt,promptKm,right,others,sound,why,whyKm)=>{
  const id=l+'pinyin'+n,answer=(l+n*3)%4
  const options=Array.from(new Set(others.filter(x=>x!==right))).slice(0,3)
  options.splice(answer,0,right)
  questions[id]={id,l,mode:'pinyin',prompt,promptKm,answer,options,sound,why,whyKm}
 }
 const a=pyPart(one),b=pyPart(two),c=pyPart(three),w=words[i]
 const spell=x=>`${x.initial} + ${x.final} → ${x.s}`
 add(0,`Which initial starts ${one}?`,`តើ ${one} ចាប់ផ្ដើមដោយព្យញ្ជនៈណា?`,a.initial,
  [a.final,...(a.initial.length>1?[a.initial[0],'ch','z','sh']:['sh','q','b','n','j'])],a.id,
  `${spell(a)}. The initial is the sound at the beginning.`,`${spell(a)}។ ព្យញ្ជនៈដើមគឺ ${a.initial}។`)
 add(1,`Which final completes ${two}?`,`តើស្រៈរបស់ ${two} គឺអ្វី?`,b.final,
  [b.initial,'ia','ou','ao','an','u'],b.id,`${spell(b)}. The final follows ${b.initial}.`,`${spell(b)}។ ស្រៈ ${b.final} នៅក្រោយ ${b.initial}។`)
 const accent=Array.from(three).find(letter=>pitchNumbers(letter).length)
 const vowel=accent.normalize('NFD')[0]
 const variants=['\u0304','\u0301','\u030c','\u0300'].map(mark=>three.replace(accent,(vowel+mark).normalize('NFC')))
 add(2,'Listen for the tone. Which spelling fits?','ស្ដាប់សំឡេង។ តើភីនអ៊ីនមួយណាត្រឹមត្រូវ?',three,variants,c.id,
  `${three} · ${['neutral','high and level','rising','low dip','falling'][c.tone]}. The mark goes over ${vowel}.`,
  `${three} · សំឡេងទី${c.tone} (${toneNames[c.tone]})។ ដាក់សញ្ញាលើ ${vowel}។`)
 const options=lessons[l].deck.map(id=>words[id].py)
 add(3,'Listen to the whole word. Which Pinyin matches?','ស្ដាប់ពាក្យទាំងមូល។ តើភីនអ៊ីនណាត្រូវនឹងពាក្យនេះ?',w.py,options,i,
  `${w.zh} · ${wordSyllables[i]} · ${w.en}. ${w.tip}`,`${w.zh} · ${wordSyllables[i]} · ${w.km}។ ${pronunciationHint(w)}`)
}
modes.unshift(['pinyin','Pinyin','Ear','Pinyin'])
for(const l of courseIds)pyQuiz(l)
function pyFeedback(q){
 if(!showKhSounds)return ''
 if(q.mode==='pinyin'){
  if(typeof q.sound==='number')return khSound(wordSyllables[q.sound])
  return khSound(pyLessons[q.l][Number(q.id.slice(-1))])
 }
 if(q.tiles)return khSound(phraseSyllables[q.reply])
 const match=typeof q.sound==='number'?words[q.sound]:vocabFor(q.options[q.answer])
 return match?khSound(cueFor(match)):''
}
function pyTab(){
 const tab=state.pos[lesson+'pyPage']
 return [0,1,2,3].includes(tab)?tab:0
}
function switchPy(n){
 if(page!=='study'||mode!=='pinyin')return
 state.pos[lesson+'pyPage']=n
 store()
 render()
 if($('#work').getBoundingClientRect().top<0)$('#work').scrollIntoView({block:'start'})
}
function pinyinView(){
 const active=pyTab()
 const choices=kh?['មូលដ្ឋាន','តារាងសំឡេង','ពាក្យមេរៀន','តេស្ត']:['Basics','Sound chart','Lesson words','Quiz']
 const tabs=`<div class="pyTabs" role="group" aria-label="Pinyin">${choices.map((name,n)=>btn('pyTab:'+n,name,n===active?'pySelected':'',`aria-pressed="${n===active}"`)).join('')}</div>`
 if(active===3)return tabs+exercise()
 return `${tabs}<article class="pyPanel">${[pyPrimer,pySoundChart,pyLessonWords][active]()}</article>`
}
// Examples in each pair share their final and tone so the listener can focus on the initial.
 const soundPairs=[['bā','pā'],['dā','tā'],['gē','kē'],['jī','qī'],['zhā','chā'],['zā','cā']].map(group=>group.map(pyPart))
 const pairTrack=pair=>pair[0].id+'-'+pair[1].id.split('/')[1]
 const lipNote=()=>tr('round lips','បបូរមាត់មូល')
 const guideFor=(label,initial='')=>{
  if(label==='i'&&['zh','ch','sh','r','z','c','s'].includes(initial))return 'អឺ'
  return initialKm[label]||finalKm[label]||spellingKm[label]||''
 }
 function pieceLabel(label){
  const km=guideFor(label)
  return `<span class="pieceLabel"><b>${label}</b>${showKhSounds&&km?` <span lang="km">≈ ${km}</span>`:''}</span>${['ü','yu','ün'].includes(label)?`<small class="lipNote">${lipNote()}</small>`:''}`
 }
 function pyPieceHints(initial,final){
  if(!showKhSounds||!initial)return ''
  const start=initialKm[initial],end=guideFor(final,initial)
  return `<span class="pieceHints"><span>${initial} <span lang="km">≈ ${start}</span></span>${end?`<span>${final} <span lang="km">≈ ${end}</span>${final.startsWith('ü')?' · '+lipNote():''}</span>`:''}</span>`
 }
 const puffText=i=>i?tr('Puff of air','ខ្យល់ខ្លាំង'):tr('Little air','ខ្យល់តិច')
 function exampleLabel(part){
  return `<span class="exampleSound">${part.s}${showKhSounds?` <span lang="km">≈ ${part.km}</span>`:''} ${ic('Volume2',16)}</span>`
 }
 let pairIndex=0,earChoice=0
 function pairLesson(){
  const pair=soundPairs[pairIndex]
  return `<div class="pairPicker" role="group" aria-label="${tr('Compare initials','ប្រៀបធៀបព្យញ្ជនៈដើម')}">${soundPairs.map(([a,b],i)=>btn('pyPair:'+i,a.initial+' / '+b.initial,'',`aria-pressed="${pairIndex===i}"`)).join('')}</div>
  <div class="soundContrast">${pair.map((part,i)=>btn('listen:'+part.id,`${pieceLabel(part.initial)}<small>${puffText(i)}</small>${exampleLabel(part)}`,'pairCard')).join('')}</div>
  <div class="pairActions">${btn('listen:'+pairTrack(pair),ic('Volume2',18)+tr('Hear both','ស្ដាប់ទាំងពីរ'),'twinAudio')}${btn('pyEar',ic('Ear',17)+tr('Test your ear','សាកស្ដាប់'),'twinTest')}</div>`
 }
 function setPair(i){
  if(!soundPairs[i])return
  stopAudio()
  pairIndex=i
  const box=$('#pairLesson')
  box.innerHTML=pairLesson()
  box.querySelector?.('[aria-pressed="true"]')?.focus({preventScroll:true})
 }
 function earMarkup(choice){
  const pair=soundPairs[pairIndex],part=pair[earChoice],answered=choice!==undefined,ok=choice===earChoice
  const result=ok?tr('Correct!','ត្រឹមត្រូវ!'):tr('You heard','សំឡេងដែលអ្នកបានឮគឺ')
  return `<div class="earDrill">
   ${btn('listen:'+part.id,ic('Volume2',22)+tr('Replay','ស្ដាប់ម្ដងទៀត'),'primary earAudio')}
   <div class="soundContrast">${pair.map((item,i)=>btn('pyPick:'+i,pieceLabel(item.initial)+(answered&&i===earChoice?ic('Check',19):''),'earPick'+(answered&&i===earChoice?' rightPick':''),answered?'disabled':'')).join('')}</div>
   <div role="status">${answered?`<p><strong>${result}</strong> ${part.s} · ${part.initial} · ${puffText(earChoice)}</p>
   <p>${tr('Say both syllables with your hand near your lips. Feel more air on','ដាក់ដៃជិតមាត់ហើយអានព្យាង្គទាំងពីរ។ អ្នកនឹងមានអារម្មណ៍ថាខ្យល់ចេញខ្លាំងជាងពេលអាន')} <b>${pair[1].s}</b>${kh?'។':'.'}</p>`:`<p>${tr('Choose the sound at the start of the syllable. This practice does not affect your score.','ជ្រើសរើសសំឡេងដើមនៃព្យាង្គ។ ការហាត់នេះមិនប៉ះពាល់ដល់ពិន្ទុទេ។')}</p>`}</div>
   ${answered?`<div class="pairActions">${btn('listen:'+pairTrack(pair),ic('Volume2',17)+tr('Hear both','ស្ដាប់ទាំងពីរ'),'twinAudio')}${btn('pyEar',tr('Try again','សាកម្ដងទៀត')+ic('RotateCcw',15),'twinTest')}</div>`:''}
  </div>`
 }
 function earPractice(choice){
  stopAudio()
  if(choice===undefined)earChoice=Math.floor(Math.random()*2)
  openDialog(tr('Which initial did you hear?','តើអ្នកឮព្យញ្ជនៈដើមមួយណា?'),earMarkup(choice))
  const playBtn=$('#dialog .earAudio')
  playBtn.focus({preventScroll:true})
  if(choice===undefined)play(soundPairs[pairIndex][earChoice].id,playBtn,false)
 }
 function letterTile(cell){
  const [label,sy]=cell.split(':'),part=pyPart(sy)
  return btn('listen:'+part.id,pieceLabel(label)+exampleLabel(part),'soundTile')
 }
 function initialGuide(entries){
  const groups=[
   [4,'Lips','បបូរមាត់','Close both lips for b, p and m. For f, touch your top teeth to your lower lip.','បិទបបូរមាត់ទាំងពីរពេលចាប់ផ្ដើមអាន b, p និង m។ សម្រាប់ f ឱ្យធ្មេញលើប៉ះបបូរមាត់ក្រោម។'],
   [4,'Tongue tip','ចុងអណ្ដាត','Touch the ridge behind your upper teeth.','ឱ្យចុងអណ្ដាតប៉ះកន្លែងប៉ោងនៅពីក្រោយធ្មេញលើ។'],
   [3,'Back of the tongue','ផ្នែកខាងក្រោយនៃអណ្ដាត','Raise the back of your tongue. Let air rub through for h.','លើកផ្នែកខាងក្រោយនៃអណ្ដាត។ បញ្ចេញខ្យល់តាមចន្លោះតូចពេលអាន h។'],
   [3,'Tongue forward','អណ្ដាតទៅមុខ','Rest the tip behind your lower teeth. Raise the front of your tongue toward the roof of your mouth.','ដាក់ចុងអណ្ដាតពីក្រោយធ្មេញក្រោម។ លើកផ្នែកខាងមុខនៃអណ្ដាតទៅរកក្រអូមមាត់។'],
   [4,'Tongue tip raised','លើកចុងអណ្ដាត','Lift the tip slightly back. Keep it raised for r without rolling it.','លើកចុងអណ្ដាតថយទៅក្រោយបន្តិច។ ពេលអាន r កុំឱ្យចុងអណ្ដាតញ័រ។'],
   [3,'Near the teeth','ជិតធ្មេញ','Keep the tip low, just behind your lower teeth. Compare zā and zhā.','ដាក់ចុងអណ្ដាតទាបនៅពីក្រោយធ្មេញក្រោម។ ប្រៀបធៀប zā និង zhā។']
  ]
  const cells=entries.split(' ')
  return groups.map(([count,en,km,note,noteKm])=>`<section class="initialSet"><h3>${tr(en,km)}</h3><p>${tr(note,noteKm)}</p><div class="pyGrid" style="--cols:${count}">${cells.splice(0,count).map(letterTile).join('')}</div></section>`).join('')
 }
function pyPrimer(){
return `<h2>${tr('Start with two sounds','ចាប់ផ្ដើមពីសំឡេងពីរ')}</h2>
 <p>${tr('An initial is the consonant sound at the start of a syllable. Tap each card and repeat the syllable with your palm in front of your mouth.','ព្យញ្ជនៈដើមគឺជាសំឡេងព្យញ្ជនៈនៅដើមព្យាង្គ។ ចុចកាតនីមួយៗ រួចដាក់បាតដៃនៅមុខមាត់ ហើយអានតាម។')}</p>
 <section id="pairLesson">${pairLesson()}</section>
 ${btn('pyTab:1',tr('See all 21 initials and 36 finals','មើលព្យញ្ជនៈដើមទាំង ២១ និងស្រៈទាំង ៣៦')+ic('ChevronRight',15),'link fullChart')}
 <h2>${tr('How to read Pinyin','របៀបអានភីនអ៊ីន')}</h2>
 <p>${tr('Pinyin shows how Chinese sounds. In 好, combine the initial h with the final ao and add tone 3.','ភីនអ៊ីនប្រើអក្សរឡាតាំងដើម្បីបង្ហាញរបៀបអានអក្សរចិន។ ដើម្បីអាន 好 សូមផ្សំព្យញ្ជនៈដើម h ជាមួយស្រៈ ao រួចបន្ថែមសំឡេងទី៣។')}</p>
 <section class="firstSound">
 <div class="buildSound"><span>${pieceLabel('h')}<small>${tr('Initial','ព្យញ្ជនៈដើម')}</small></span><i>+</i><span>${pieceLabel('ao')}<small>${tr('Final','ស្រៈ')}</small></span><i>+</i><span><b>ˇ</b><small>${tr('Tone 3','សំឡេងទី៣')}</small></span></div>
 ${btn('listen:py/hao3',`<b>${zh('好')} hǎo</b> ${showKhSounds?'<span lang="km">≈ ហាវ</span>':''}${ic('Volume2',22)}`,'haoDemo')}
 <div class="demoMeaning">${tr('Meaning','អត្ថន័យ')} · <span lang="km">ល្អ</span> · good</div>
 </section>
 <p>${tr('Say h, then glide through ao in one syllable. The mark on ǎ tells you to dip your voice low and bring it back up when you say the word alone.','ចាប់ផ្ដើមដោយ h រួចភ្ជាប់នឹង ao ជាព្យាង្គតែមួយ។ សញ្ញាលើ ǎ ប្រាប់ឱ្យបន្ទាបសំឡេងរួចលើកឡើងវិញ ពេលអានពាក្យនេះដាច់ដោយឡែក។')}</p>
 ${showKhSounds?`<small class="cueNote">${pyCaution()}</small>`:''}
 <div class="toneDemo"><h3>${tr('Same letters, different tones','អក្សរដូចគ្នា សំឡេងខុសគ្នា')}</h3><p>${tr('Tap each sound. Keep your voice high, rise, dip, fall, then try a light syllable.','ចុចស្ដាប់ម្ដងមួយ។ អានខ្ពស់ស្មើ ឡើងខ្ពស់ ចុះទាបរួចឡើង ធ្លាក់ចុះ និងស្រាល។')}</p>
 <div class="maSet">${tonesTable.map(([py,ch,en,km,a,b,path,id])=>btn('listen:'+id,`<svg viewBox="0 0 76 42" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="4"/></svg><strong>${py}</strong>${zh(ch)}<small>${tr(en,km)}</small>`,'maSample')).join('')}</div>
 ${btn('toneHelp',ic('AudioLines',17)+tr('See all five tone shapes','មើលទម្រង់សំឡេងទាំងប្រាំ'),'link')}</div>
 <div class="pyNext">${btn('pyTab:1',tr('Explore sounds','តារាងសំឡេង'),'outline')}${btn('pyTab:2',tr('Try lesson words','សាកពាក្យមេរៀន'),'primary')}</div>`
}
function pySoundChart(){
 return `<h2>${tr('Pinyin sound chart','តារាងសំឡេងភីនអ៊ីន')}</h2>
<p>${tr('On each tile, the top line shows a Pinyin part. Tap to hear it in the syllable below.','ជួរខាងលើបង្ហាញផ្នែកមួយនៃភីនអ៊ីន។ ចុចដើម្បីស្ដាប់សំឡេងរបស់វាក្នុងព្យាង្គខាងក្រោម។')}</p>
 ${showKhSounds?`<small class="cueNote">${tr('≈ means “sounds a bit like”. Some sounds share a Khmer cue. Use the mouth tips and listen to hear how they differ.','សញ្ញា ≈ មានន័យថា «សំឡេងប្រហាក់ប្រហែល»។ សំឡេងចិនខ្លះប្រើអក្សរខ្មែរដូចគ្នា។ សូមមើលរបៀបដាក់អណ្ដាត និងស្ដាប់ដើម្បីសម្គាល់ភាពខុសគ្នា។')}</small>`:''}
 ${pyChart.map(([en,km,entries],n)=>`<details class="soundGroup" ${n===0?'open':''}><summary>${tr(en,km)}</summary>
 ${n===0?`<p>${tr('Hold your hand near your mouth. Feel the extra puff of air in p, t, k, q, ch and c compared with b, d, g, j, zh and z.','ដាក់បាតដៃជិតមាត់។ ពេលអាន p, t, k, q, ch និង c មានខ្យល់ចេញខ្លាំងជាង b, d, g, j, zh និង z។')}</p>`:''}
 ${n===1?`<p>${tr('For ü, start with the i in nǐ and round your lips without moving your tongue. After j, q and x, write ü as u. In zhi, chi, shi, ri, zi, ci and si the i sounds different from nǐ.','ពេលអាន ü សាកអាន i ដូចក្នុង nǐ រួចធ្វើបបូរមាត់ឱ្យមូលដោយរក្សាអណ្ដាតនៅដដែល។ ក្រោយ j, q, x គេសរសេរ ü ជា u។ អក្សរ i ក្នុង zhi, chi, shi, ri, zi, ci និង si មានសំឡេងខុសពី i ក្នុង nǐ។')}</p>`:''}
 ${n===4?`<p>${tr('Some syllables have no initial. Their spelling can start with y or w. For example, i becomes yi and u becomes wu.','ព្យាង្គខ្លះគ្មានព្យញ្ជនៈដើមទេ។ គេអាចសរសេរ y ឬ w នៅដើម។ ឧទាហរណ៍ i សរសេរជា yi និង u សរសេរជា wu។')}</p>`:''}
 ${n===0?initialGuide(entries):`<div class="pyGrid">${entries.split(' ').map(letterTile).join('')}</div>`}</details>`).join('')}
 ${showKhSounds?`<small class="cueNote">${pyCaution()}</small>`:''}
 <div class="pyNext">${btn('pyTab:2',tr('Try lesson words','សាកពាក្យមេរៀន'),'primary')}</div>`
}
function pyLessonWords(){
 return `<div class="row"><h2>${tr('Lesson '+lesson+' sounds','សំឡេងមេរៀនទី '+lesson)}</h2>${btn('pyTab:3',tr('Quiz · 4','តេស្ត · ៤'),'primary')}</div>
 <p>${tr('Tap a word to hear its syllables, then repeat the whole word.','ចុចលើពាក្យដើម្បីស្ដាប់ម្ដងមួយព្យាង្គ រួចអានពាក្យទាំងមូលតាម។')}</p>
 ${showKhSounds?`<small class="cueNote">${pyCaution()}</small>`:''}
 <div class="pyWords">${current().deck.map(i=>{const w=words[i];return `<div class="dictRow">${audioButton(i)}${btn('soundWord:'+i,entry(w)+ic('CircleHelp',18),'lookupMain')}</div>`}).join('')}</div>
 <div class="pyNext">${btn('pyTab:3',tr('Practice Pinyin · 4 questions','ហាត់ភីនអ៊ីន · ៤ សំណួរ'),'primary')}</div>`
}
