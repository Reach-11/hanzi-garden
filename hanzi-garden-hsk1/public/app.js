
'use strict'
const $=sel=>document.querySelector(sel)
const localGarden=document.documentElement?.dataset?.garden==='local'
const key=localGarden?'hanzi-garden-pc-v1':'hanzi-garden-v1'
const blank=()=>({lesson:2,mode:'cards',mixed:false,grammar:{},draft:{},days:[],cards:{},saved:{},writing:{},spoken:{},answers:{},runs:{},history:[],pos:{},slow:false,hide:false})
let state=blank(), persistent=true, loadedLocal=false
try{const cache=localStorage.getItem(key);loadedLocal=!!cache;state={...state,...JSON.parse(cache||'{}')}}catch{persistent=false}
state.history.forEach((h,i)=>{if(!h.id){h.id=[h.date,h.l,h.k,h.n,h.total,i].join('-');h.at=Date.parse(h.date)||0}})
const cloud=progressLink()
let page='study', mode=state.mode, lesson=state.lesson, list=[], index=0, flipped=false, recap=false, filtered=false
let character='',count=0, anim=null, playing=false, strokeTimer, motionRate=1, retry, toastTimer, audioPlayer, recording=null, clip, micTicket=0
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const ic=(name,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
const btn=(action,label,cl='',extra='')=>`<button class="${cl}" data-action="${action}" ${extra}>${label}</button>`
const iconBtn=(action,icon,label,cl='',size=21,extra='')=>btn(action,ic(icon,size),'icon '+cl,`title="${label}" aria-label="${label}" ${extra}`)
const zh=s=>`<span lang="zh-CN">${s}</span>`
const groups={}
for(const q of Object.values(questions))(groups[q.l+q.mode]??=[]).push(q.id)
const qids=(l,kind)=>groups[l+kind]||[]
const wrongIds=()=>Object.keys(questions).filter(id=>state.answers[id]!==undefined&&state.answers[id]!==questions[id].answer)
const againIds=()=>words.filter(w=>state.cards[w.id]==='again').map(w=>w.id)
const savedIds=()=>words.filter(w=>state.saved[w.id]).map(w=>w.id)
const current=()=>lessons[lesson]
const done=(l,k)=> {
 const d=lessons[l]
 if(k==='grammar')return state.grammar[l]?1:0
 if(k==='cards')return d.deck.filter(i=>state.cards[i]==='got').length
 if(k==='speak')return d.deck.filter(i=>state.spoken[i]).length
 if(k==='write')return [...d.chars].filter(c=>state.writing[l+c]).length
 return qids(l,k).filter(id=>state.answers[id]===questions[id].answer).length
}
const total=(l,k)=>k==='grammar'?1:k==='write'?lessons[l].chars.length:['cards','speak'].includes(k)?lessons[l].deck.length:qids(l,k).length
const percent=l=>Math.round(100*modes.reduce((n,[k])=>n+done(l,k),0)/modes.reduce((n,[k])=>n+total(l,k),0))
const bar=(val,label="Lesson progress")=>`<div class="bar" role="progressbar" aria-label="${label}" aria-valuenow="${val}" aria-valuemin="0" aria-valuemax="100"><span style="width:${val}%"></span></div>`
function day(n=0){
 const d=new Date()
 d.setDate(d.getDate()-n)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function streak(){
 let n=0, offset=state.days.includes(day())?0:1
 while(state.days.includes(day(n+offset))) n++
 return n
}
function store(practiced=false){
 if(practiced&&!state.days.includes(day()))state.days.push(day())
 if(page==='study'&&!filtered){state.lesson=lesson;state.mode=mode;state.mixed=false}
 if(page==='mixed')state.mixed=true
 cloud.edit()
}
function toast(message){
 clearTimeout(toastTimer)
 $('#toast').textContent=textFor(message)
 $('#toast').classList.add('show')
 toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2200)
}
function header(){
 if(document.documentElement)document.documentElement.lang=kh?'km':'en'
 const n=wrongIds().length+againIds().length
 const flame=`<svg aria-hidden="true" width="21" height="24" viewBox="0 0 24 28"><path fill="#ff8c3f" d="M11 1c7 4 6 9 7 11 1-1 2-3 2-4 7 9 2 19-8 19S-2 17 4 10c1 2 2 3 3 3C6 8 12 6 11 1Z"/><path fill="#ffce63" d="M12 13c1 4 5 5 5 9 0 6-10 6-10 0 0-3 3-5 5-9Z"/></svg>`
 $('#header').innerHTML=`<div class="wrap topline">
 ${btn('nav:study','<img alt="" src="mark.svg"><span>Hanzi <em>Garden</em></span>','brand','aria-label="Hanzi Garden home"')}
 <nav aria-label="Main">${[['study','BookOpen','Study'],['course','LibraryBig','Course'],['review','RotateCcw','Review'],['progress','ChartNoAxesColumn','Progress']].map(([id,i,t])=>btn('nav:'+id,ic(i,20)+t+(id==='review'&&n?`<b class="badge">${n}</b>`:''),(page===id||id==='course'&&page==='mixed')?'on':'',page===id?'aria-current="page"':'')).join('')}</nav>
 <div class="tools">${languageButton()}${btn('nav:progress',`${flame}<span>${streak()}<span class="daytext">${tr(" day streak"," ថ្ងៃ")}</span></span>`,'streak','aria-label="Study streak, '+streak()+' days"')}<i></i>${iconBtn('settings','Settings','Study settings','',22)}</div>
 </div>`
 $('#footer').innerHTML=`${btn('sources',ic('BookText',17)+'Study sources','link')}
 ${syncButton()}`
 translateArea($("#header"));translateArea($("#footer"))
}
function syncButton(){
 return btn('sync',ic('RefreshCcw',15)+'<span data-sync>'+cloud.label()+'</span>','link syncbutton','title="Sync now" aria-label="Sync progress now"')
}
function hero(){
 const info=current(), p=percent(lesson)
 return `<section class="hero ${lesson>2?'later':''}">
 <div class="heroactions">${btn('lessons',`<b>HSK 1</b><i></i>Lesson ${lesson}${ic('ChevronDown',16)}`,'selector','aria-label="Switch lesson, HSK 1 Lesson '+lesson+'" aria-haspopup="dialog"')}${btn('mode:grammar',ic('BookText',16)+'Grammar','guidebutton','aria-label="Open lesson grammar"')}${btn('words',ic('BookOpen',16)+tr('Word list','បញ្ជីពាក្យ'),'guidebutton vocabButton')}</div>
 <h1>${lessonName(lesson)} ${zh(info.zh)}</h1>
 <div class="meter"><div><span>Lesson progress</span><b>${p}%</b></div>${bar(p)}</div>
 </section>`
}
function activities(){
 return `<aside><div class="panel activities"><h2>Lesson activities</h2><div class="steps">
 ${modes.map(([k,label,i,short])=>{
  const complete=done(lesson,k)===total(lesson,k)
  if(k==='pinyin')return btn('mode:pinyin',`<span class="tile pyTile">ā</span><span class="pinyinLabel">Pinyin ${kh?'· ភីនអ៊ីន':''}</span>${!kh&&!done(lesson,k)?'<small>Start here</small>':''}${complete?`<span class="complete">${ic('CircleCheck',19)}</span>`:'<span class="circle"></span>'}`,mode==='pinyin'?'pyEntry active':'pyEntry',`aria-label="Pinyin${kh?' ភីនអ៊ីន':''}" ${mode===k?'aria-current="step"':''}`)
  return btn('mode:'+k,`<span class="tile ${k}">${ic(i,21)}</span><span class="long">${label}</span><span class="short">${short}</span>${complete?`<span class="complete">${ic('CircleCheck',19)}</span>`:`<span class="circle"></span>`}`,k===mode?'active':'',`aria-label="${label}${complete?', complete':''}" ${k===mode?'aria-current="step"':''}`)
 }).join('')}</div></div>${lessonLink()}</aside>`
}
function resetList(k){
 list=[...current().deck]
 index=Math.max(0,list.indexOf(state.pos[lesson+k]))
 filtered=false
 flipped=recap=false
 const chosenChar=state.pos[lesson+'write']
 character=chosenChar&&(current().chars+(current().extra||'')).includes(chosenChar)?chosenChar:current().chars[0];count=0
}
function showStudy(k=mode,l=lesson,ids=null){
 page='study';lesson=l;state.lesson=l;mode=k;retry=null
 resetList(mode)
 if(ids){list=[...ids];filtered=true;index=0}
 store();render()
}
function render(){
 stopAudio()
 cleanMic()
 cancelStroke()
 header()
 const reviewQuiz=page==='review'&&retry
 const sub=mode==='pinyin'?pinyinView:mode==='cards'?deckView:mode==='write'?writing:mode==='speak'?speaking:mode==='grammar'?grammarView:exercise
 $('#main').innerHTML=page==='study'?`${hero()}<div class="grid">${activities()}<section class="panel work" id="work" aria-label="${modes.find(m=>m[0]===mode)[1]}">${sub()}</section></div>`:
 page==='progress'?progressView():page==='course'?courseView():page==='mixed'?`<div class="reviewQuiz">${btn('nav:course',ic('ChevronLeft',17)+'Course','link')}<section class="panel work" id="work">${exercise()}</section></div>`:reviewQuiz?`<div class="reviewQuiz">${btn('nav:review',ic('ChevronLeft',17)+'Review','link')}<section class="panel work" id="work">${exercise()}</section></div>`:reviewView()
 translateArea($('#main'))
 if(page==='study'&&mode==='write')drawStroke()
 document.title=(page==='study'?`Lesson ${lesson} · ${current().title}`:page==='review'?'Review':page==='course'?'HSK 1 course':page==='mixed'?'Final review':'Progress')+' | Hanzi Garden'
}
function position(){
 return `<span class="position" aria-label="Card ${index+1} of ${list.length}"><b>${index+1}</b> <span>/</span> ${list.length}</span>
 <span class="segments ${list.length>9?'longdeck':''}" aria-hidden="true" ${filtered?'style="display:none"':''}>${list.map((_,i)=>`<i class="${i===index?'here':i<index?'past':''}"></i>`).join('')}</span>`
}
const audioButton=(id,label='Play pronunciation')=>iconBtn('play:'+id,'Volume2',label,'audio',24)
function deckFooter(center){
 return `<div class="deckfoot">${iconBtn('prev','ChevronLeft','Previous card','round',23)}<div class="rates">${center}</div>${iconBtn('next','ChevronRight','Next card','round',23)}</div>`
}
function summary(k){
 const speak=k==='speak'
 const n=list.filter(id=>speak?state.spoken[id]:state.cards[id]==='got').length, remaining=list.length-n
 return `<div class="centered"><div class="bigTile">${ic('CheckCheck',36)}</div><h2>${remaining?'Round complete':'Well done!'}</h2>
 <p>${n} of ${list.length} ${speak?'phrases practiced':'cards marked “Got it”'}.</p>
 <div class="actions">${btn('restart',ic('RotateCcw',18)+'Repeat all','outline')}
 ${remaining?btn('remaining',`Practice remaining (${remaining})`,'primary'):btn('mode:'+(speak?'grammar':'tones'),speak?'Study grammar':'Practice tones','primary')}</div>
 ${filtered?btn('nav:review','Back to review','link'):''}</div>`
}
function deckView(){
 if(recap)return summary('cards')
 const w=words[list[index]], saved=state.saved[w.id], hide=state.hide&&!flipped
 return `<div class="deck">
 <div class="decktop"><div>${filtered?btn('nav:review',ic('ChevronLeft',16)+'Review','link'):''}${position()}</div><div>${iconBtn('shuffle','Shuffle','Shuffle cards','',20)}${iconBtn('save','Bookmark',saved?'Remove bookmark':'Bookmark card',saved?'chosen':'',21,`aria-pressed="${!!saved}"`)}</div></div>
 <div class="face ${flipped?'back':''}" data-action="flip">
 ${flipped&&!state.hide?`<div class="prompt">${w.cn?`<span>${w.id>=190?'Extra practice':'In a sentence'}</span><h2 lang="zh-CN">${w.cn}</h2><div class="backSounds"><b>${phraseSyllables[w.cn]}</b>${khSound(phraseSyllables[w.cn])}</div><p class="keep">${w.ex}</p><p lang="km">${examplesKm[w.id-15]}</p><div class="exampleword">${audioButton(w.id,'Play word')} ${zh(w.zh)} · ${w.py}</div>`:`<span>Try saying it</span><h2>${tr(w.prompt,introPrompts[w.id])}</h2><p>${tr(w.tip,pronunciationHint(w))}</p>${audioButton(w.id)}`}</div>`:
 `<div class="word ${w.zh.length>3?'wideword':''}"><h2 lang="zh-CN">${w.zh}</h2>${audioButton(w.id)}</div>
 ${hide?`<p class="recall">Can you remember the sound and meaning?</p>`:`<div class="pinyin">${w.py}${btn('slow:'+w.id,ic('Turtle',18),'slowCard','aria-label="'+tr('Play slowly','ស្ដាប់យឺតៗ')+'" title="'+tr('Play slowly','ស្ដាប់យឺតៗ')+'"')}</div>${readCard(w)}<div class="translation"><strong>${w.en}</strong><span lang="km">${w.km}</span></div>`}`}
 ${btn('flip',ic('Repeat2',18)+(hide?'Reveal answer':flipped?'Flip back':'Flip card'),'flip')}
 </div>
 ${deckFooter(btn('rate:again',ic('RotateCcw',19)+'<span class="wideAgain">Practice again</span><span class="narrowAgain">Again</span>','again','aria-label="Practice again"')+btn('rate:got',ic('Check',21)+'Got it','primary'))}
 </div>`
}
function move(delta){
 index=(index+delta+list.length)%list.length
 state.pos[lesson+mode]=list[index]
 store()
 flipped=false
 render()
}
function rate(status){
 const id=list[index]
 if(mode==='speak')state.spoken[id]=true
 else state.cards[id]=status
 store(true)
 if(index+1===list.length){recap=true;state.pos[lesson+mode]=list[0];store();render()}
 else move(1)
 if(status==='again')toast('Added to Review')
}
function shuffle(){
 const first=list[index]
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 if(list[0]===first&&list.length>1) list.push(list.shift())
 index=0;move(0);toast('Cards shuffled')
}


function stopAudio(){
 if(audioPlayer){audioPlayer.pause();audioPlayer=null}
 document.querySelectorAll('.sounding').forEach(el=>el.classList.remove('sounding'))
}
function play(id,el,slow=state.slow){
 stopAudio()
 if(recording){toast('Stop recording before listening.');return}
 const player=new Audio(id==='self'?clip:`audio/${id}.mp3`)
 audioPlayer=player;player.playbackRate=slow?.74:1
 el.classList.add('sounding')
 player.onended=()=>{if(player===audioPlayer)stopAudio()}
 player.play().catch(()=>{if(player===audioPlayer){stopAudio();toast('Playback failed. Check your audio settings and try again.')}})
}
function speaking(){
 if(recap)return summary('speak')
 const w=words[list[index]]
 return `<div class="deck speakDeck">
 <div class="decktop"><div>${position()}</div><b>Pronunciation</b></div>
 <div class="practice"><h2 lang="zh-CN">${w.zh}</h2><div class="pinyin">${w.py} · ${tr(w.en,w.km)}</div>${readCard(w)}
 <p>${tr(w.tip,pronunciationHint(w))}</p><div class="actions">
 ${btn('listen:'+w.id,ic('Volume2',19)+'Listen','outline')}${btn('slow:'+w.id,ic('Turtle',20)+'Slow','outline')}</div>
 <div class="recrow" id="recrow">${btn('record',ic('Mic',18)+'Record myself','primary')}</div>
 <small role="status" id="micnote">Listen, repeat and compare. Audio stays on this page.</small></div>
 ${deckFooter(btn('rate:speak',ic('Check',19)+'I practiced this','primary'))}</div>`
}
function cleanMic(){
 micTicket++
 if(recording){
  clearTimeout(recording.timer)
  if(recording.rec.state!=='inactive') recording.rec.stop()
  recording.stream.getTracks().forEach(t=>t.stop())
  recording=null
 }
 if(clip){URL.revokeObjectURL(clip);clip=null}
}
function stopRecord(){
 if(!recording)return
 clearTimeout(recording.timer)
 if(recording.rec.state!=='inactive')recording.rec.stop()
 recording.stream.getTracks().forEach(t=>t.stop())
 recording=null
}
async function record(){
 stopAudio();cleanMic()
 const ticket=micTicket
 const area=$('#recrow'),note=$('#micnote')
 area.innerHTML=btn('cancelMic',textFor('Cancel'),'outline')
 note.textContent=textFor('Allow microphone access to compare your voice.');translateArea(area)
 let stream
 try{
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error()
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(ticket!==micTicket){stream.getTracks().forEach(t=>t.stop());return}
  const rec=new MediaRecorder(stream),buf=[]
  rec.ondataavailable=e=>{if(e.data.size)buf.push(e.data)}
  rec.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   if(ticket!==micTicket)return
   if(recording)clearTimeout(recording.timer)
   recording=null
   if(!buf.length){area.innerHTML=btn('record','Try again','outline');note.textContent=textFor('No audio captured. Try a longer recording.');translateArea(area);return}
   clip=URL.createObjectURL(new Blob(buf,{type:rec.mimeType||buf[0].type}))
   area.innerHTML=btn('mine',ic('Play',17)+'Play mine','primary')+btn('record',ic('Mic',17)+'Record again','outline')+iconBtn('cancelMic','Trash2','Delete recording')
   note.textContent=textFor('Compare your tones with the model. Leaving this card removes the recording.');translateArea(area)
  }
  rec.start()
  recording={rec,stream,timer:setTimeout(stopRecord,10000)}
  area.innerHTML=btn('stopRecord',ic('Square',17)+'Stop recording','red')
  note.textContent=textFor('Recording… Say the phrase now. Stops after 10 seconds.');translateArea(area)
 }catch{
  stream?.getTracks().forEach(t=>t.stop())
  if(ticket!==micTicket)return
  area.innerHTML=btn('record',ic('Mic',17)+'Try microphone again','outline')
  note.textContent=textFor('Microphone unavailable. Allow access in your browser, or listen and repeat aloud.');translateArea(area)
 }
}
const charData=()=>strokes[character]
function writing(){
 const d=current()
 const pick=chars=>[...chars].map(c=>btn('char:'+c,zh(c),`char ${character===c?'sel':''} ${state.writing[lesson+c]?'seen':''}`,`aria-label="Practice ${c}" aria-pressed="${c===character}"`)).join('')
 return `<div class="writebox"><div class="row"><h2>Stroke order</h2>${btn('speed',ic('Turtle',19)+textFor(motionRate===1?'Normal':'Slow'),'link')}</div>
 <div class="chips">${pick(d.chars)}</div>
 <div class="inkgrid"><div class="paper"><svg id="drawing" viewBox="0 0 1024 1024" role="img" aria-label="Stroke order for ${character}"></svg></div>
 <div class="inkinfo">
 <div class="gloss">${zh(character)} ${gloss[character]}</div>
 <div class="strokeStatus" aria-live="polite" id="counter"></div>
 <div class="actions">${iconBtn('backstep','SkipBack','Previous stroke','round',17)}${btn('animate','','primary','id="anim"')}${iconBtn('step','SkipForward','Next stroke','round',17)}</div>
 ${btn('resetInk',ic('RotateCcw',16)+'Reset','link')}</div></div>
 ${d.extra?`<div class="bonus"><span>Extra writing practice</span><div class="chips">${pick(d.extra)}</div></div>`:''}
 </div>`
}
function cancelStroke(){
 clearTimeout(strokeTimer)
 if(anim)anim.cancel()
 anim=null;playing=false
}
function drawStroke(animate=false){
 const d=charData(), svg=$('#drawing')
 if(!svg)return
 const n=d.strokes.length
 const path=(s,color)=>`<path d="${s}" fill="${color}"/>`
 let ink=d.strokes.map((s,i)=>path(s,i<count?'#163d32':'#e0e8e4')).join('')
 if(animate&&count<n){
  const line=d.medians[count].map(p=>p.join(',')).join(' L ')
  ink+=`<defs><clipPath id="mask">${path(d.strokes[count],'white')}</clipPath></defs><path clip-path="url(#mask)" d="M ${line}" id="brushline" stroke-width="200" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke="#139365"/>`
 }
 svg.innerHTML=`<g transform="translate(0 900) scale(1 -1)">${ink}</g>`
 const step=Math.min(count+(animate?1:0),n)
 $('#counter').textContent=tr(`Stroke ${step} of ${n}`,`គំនូសទី ${step} ក្នុងចំណោម ${n}`)
 $('#anim').innerHTML=ic(playing?'Pause':count===n?'RotateCcw':'Play',17)+textFor(playing?'Pause':count===n?'Replay':'Play')
 if(animate){
  const line=$('#brushline'),len=line.getTotalLength()+120
  line.style.strokeDasharray=len
  anim=line.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:(390+len*.38)*motionRate,fill:'forwards',easing:'ease-in-out'})
  anim.onfinish=()=>{
   if(!playing||!line.isConnected)return
   anim=null
   count++
   if(count>=n){playing=false;finishChar();drawStroke()}
   else{drawStroke();strokeTimer=setTimeout(()=>drawStroke(true),120*motionRate)}
  }
 }
}
function finishChar(){
 state.writing[lesson+character]=true;store(true)
 header()
 $('.meter').innerHTML=`<div><span>Lesson progress</span><b>${percent(lesson)}%</b></div>${bar(percent(lesson))}`
 $('aside').outerHTML=activities();translateArea($('aside'));translateArea($('.meter'))
 document.querySelectorAll('.char').forEach(b=>{if(b.textContent===character)b.classList.add('seen')})
}
function advanceInk(step){
 cancelStroke();count=Math.max(0,Math.min(count+step,charData().strokes.length))
 if(count===charData().strokes.length)finishChar()
 drawStroke()
}
function toggleInk(){
 if(playing){
  playing=false
  clearTimeout(strokeTimer)
  if(anim){anim.pause();$('#anim').innerHTML=ic('Play',17)+textFor('Play')}
  else drawStroke()
 }else{
  playing=true
  if(anim?.playState==='paused'){anim.play();$('#anim').innerHTML=ic('Pause',17)+textFor('Pause');return}
  if(count===charData().strokes.length)count=0
  drawStroke(true)
 }
}


const newRun=ids=>({ids,i:0,chosen:[]})
function run(){
 if(retry)return retry
 if(page==='mixed')return state.runs.mixed
 return state.runs[lesson+mode]??=newRun(qids(lesson,mode))
}
function exercise(){
 const r=run(), len=r.ids.length
 const title=retry?'Review mistakes':page==='mixed'?'Final review':mode==='pinyin'?'Pinyin':mode==='tones'?'Tone practice':mode==='sentences'?'Sentences':mode==='conversation'?'Conversation':'Lesson quiz'
 const score=r.chosen.filter((x,i)=>x===questions[r.ids[i]].answer).length
 if(r.i===len){
  const misses=r.ids.filter(id=>state.answers[id]!==questions[id].answer)
  return `<div class="centered results"><div class="bigTile">${ic('Award',36)}</div><h2>${title} complete</h2>
  <div class="score">${score} / ${len}</div><p>${Math.round(100*score/len)}% correct${misses.length?' · '+misses.length+' to review':''}</p>
  <div class="actions">${btn('retake',ic('RotateCcw',18)+'Try again','outline')}
  ${misses.length?btn('retryRun','Retry mistakes','primary'):btn(retry?'nav:review':page!=='mixed'&&mode==='tones'?'mode:write':'nav:progress',retry?'Finish review':page!=='mixed'&&mode==='tones'?'Practice writing':'View progress','primary')}</div>
  ${!retry&&page==='study'&&mode==='quiz'?btn(lesson<15?'lesson:'+(lesson+1):'mixed',lesson<15?'Go to Lesson '+(lesson+1):'Final review','link'):''}
  ${!retry&&page==='study'&&mode==='pinyin'?btn('mode:cards',ic('Layers',17)+tr('Continue to flashcards','បន្តទៅកាតពាក្យ'),'link'):''}
  ${studioResults()}<details><summary>Answers and explanations</summary>${r.ids.map((id,i)=>explanation(id,r.chosen[i])).join('')}</details></div>`
 }
 const q=questions[r.ids[r.i]], choice=r.chosen[r.i], answered=choice!==undefined, good=choice===q.answer
 if(q.tiles)return studioQuestion(q,r,score)
 return `<div class="exercise">
 <div class="row"><h2>${title}</h2><b>${r.i+1} / ${len}</b></div>
 <div class="quizbar">${bar(100*r.chosen.length/len,"Questions answered")}</div>
 ${q.mode==='tones'?btn('toneHelp',ic('AudioLines',18)+tr('Hear the tones','ស្ដាប់គំរូសំឡេង'),'link toneLink'):''}
 <div class="question">${retry||page==='mixed'?`<small>Lesson ${q.l} · ${practiceName(q.mode)}</small>`:''}<h3>${qPrompt(q)}</h3>${q.sound!==undefined?btn('play:'+q.sound,ic('Volume2',20)+'Listen','listen'):''}</div>
 <div class="answers">${q.options.map((opt,n)=>{
  const sign=!answered?'':n===q.answer?'correct':n===choice?'incorrect':''
  return btn('choose:'+n,`<b>${String.fromCharCode(n+65)}</b><span class="${optText(opt).length>13||(/[一-鿿]/.test(opt)&&opt.length>5)?'wordy':''}">${optText(opt)}</span>${sign?ic(sign==='correct'?'CircleCheck':'CircleX',20):''}`,sign,answered?'disabled':'')
 }).join('')}</div>
 ${answered?`<div role="status" class="feedback ${good?'positive':'negative'}"><b>${good?'Correct!':tr('The answer is ','ចម្លើយត្រឹមត្រូវគឺ ')+optText(q.options[q.answer])+tr('.','។')}</b> ${qWhy(q)}${pyFeedback(q)}</div>`:
 `<div class="helper">${ic('Lightbulb',17)}${q.mode==='tones'?'Choose the best answer. Replay any sound as often as you like.':'Choose an answer to see the explanation.'}</div>`}
 <div class="row tail"><span>${score} correct</span>${answered?btn('nextQ',r.i+1===len?'See results':'Next question','primary'):''}</div>
 </div>`
}
function explanation(id,answer){
 const q=questions[id], right=answer===q.answer
 return `<div class="expl"><b>${qPrompt(q)}</b>${q.sound!==undefined?audioButton(q.sound,'Replay question'):''}
 <div class="${right?'green':'warn'}">Your answer · ${q.mode==='sentences'&&!right?esc(state.draft['miss'+id]||'Different word order'):optText(q.options[answer])}</div>
 ${right?'':`<strong>Correct answer · ${optText(q.options[q.answer])}</strong>`}
 <p>${qWhy(q)}${pyFeedback(q)}</p></div>`
}
function choose(n){
 const r=run()
 if(r.i!==r.chosen.length)return
 const id=r.ids[r.i]
 r.chosen.push(n)
 state.answers[id]=n
 if(!retry&&r.chosen.length===r.ids.length){
  const score=r.chosen.filter((x,i)=>x===questions[r.ids[i]].answer).length
  const at=Date.now()
  state.history.unshift({id:at+'-'+Math.random().toString(36).slice(2),at,l:page==='mixed'?0:lesson,k:page==='mixed'?'mixed':mode,n:score,total:r.ids.length,date:day()})
  state.history.length=Math.min(100,state.history.length)
 }
 store(true);render()
 if(!matchMedia('(min-width: 761px)').matches) $('.tail')?.scrollIntoView({block:'nearest'})
}
function reviewView(){
 const wrong=wrongIds(), again=againIds(), saved=savedIds()
 const deckrow=(title,arr,type)=>`<div class="panel block"><div class="row"><h2>${title} <span class="num">${arr.length}</span></h2>${arr.length?btn('filtered:'+type,'Practice','outline'):''}</div>
 ${arr.length?arr.map(i=>{const w=words[i];return `<div class="reviewWord">${audioButton(i)}${btn('single:'+i,`<b>${zh(w.zh)}</b><span>${w.py}</span>${khSound(cueFor(w),true)} <span>${w.en} · <span lang="km">${w.km}</span></span>`)}${iconBtn(type==='saved'?'unsave:'+i:'clearAgain:'+i,type==='saved'?'Bookmark':'X',type==='saved'?'Remove bookmark':'Remove from practice list',type==='saved'?'chosen':'')}</div>`}).join(''):`<p>${type==='saved'?'Bookmark a flashcard to keep it here.':'Cards marked “Practice again” will appear here.'}</p>`}</div>`
 return `<div class="subpage"><h1>Review</h1>
 <div class="panel block"><div class="row"><h2>Incorrect answers <span class="num">${wrong.length}</span></h2>${wrong.length?btn('retryAll','Retry all','primary'):''}</div>
 ${wrong.length?wrong.map(id=>`<details><summary>Lesson ${questions[id].l} · ${qPrompt(questions[id])}</summary>${explanation(id,state.answers[id])}${btn('retryOne:'+id,'Try this question','outline')}</details>`).join(''):'<p>No mistakes to review. Missed quiz, tone, sentence and conversation questions will appear here.</p>'}</div>
 ${deckrow('Practice again',again,'again')}${deckrow('Bookmarked cards',saved,'saved')}<div class="panel block finalBlock"><div class="row"><h2>All 15 lessons</h2>${btn('mixed','Final review','primary')}</div><p>Practice 30 questions from across the course.</p></div></div>`
}
function progressView(){
 return `<div class="subpage"><div class="row"><h1>Progress</h1>${syncButton()}</div><div class="stats">${[['Sprout',streak(),'Day streak'],['BookOpenCheck',words.filter(w=>state.cards[w.id]==='got').length+' / '+words.length,'Cards learned'],['Target',wrongIds().length,'Incorrect answers']].map(([i,n,t])=>`<div class="panel stat">${ic(i,24)}<b>${n}</b><span>${t}</span></div>`).join('')}</div>
 ${progressLists()}
 <p>Progress counts cards marked “Got it,” completed character demos, pronunciation practice, grammar sections read and correct answers, including sentences and conversations. Correct a mistake in Review to earn credit.</p>
 <div class="panel block"><h2>Recent scores</h2>${state.history.length?state.history.slice(0,12).map(h=>`<div class="history"><span>${h.k==='mixed'?'Final review':`Lesson ${h.l} · ${practiceName(h.k)}`}</span><small>${esc(h.date)}</small><b>${h.n} / ${h.total}</b></div>`).join(''):'<p>Finish a scored activity to see your results.</p>'}</div></div>`
}
function openDialog(title,body){
 const d=$('#dialog')
 d.innerHTML=`<div class="row"><h2 id="dt">${title}</h2>${iconBtn('close','X','Close')}</div>`+body
 translateArea(d)
 if(!d.open)d.showModal()
 d.scrollTop=0
}
function settings(){
 const toggle=(id,title,description)=>`<label class="pref"><span><b>${title}</b><small>${description}</small></span><input type="checkbox" name="${id}" ${state[id]?'checked':''}></label>`
 openDialog('Study settings',`<label class="pref"><span><b>${tr('Khmer sound guides','ជំនួយសំឡេងជាអក្សរខ្មែរ')}</b><small>${pyCaution()}</small></span><input type="checkbox" name="soundKH" ${showKhSounds?'checked':''}></label>`+toggle('hide','Recall mode','Hide Pinyin and translations until you flip the card.')+toggle('slow','Slow playback','Play flashcard and quiz audio more slowly.')+`<div class="pref"><span><b>Keyboard controls</b><small>Use the left and right arrow keys to move between cards. Space flips the card.</small></span></div>
 <p>${localGarden?tr('One local profile is shared by browsers on this computer. Progress and drafts stay here, separate from your online course. Recordings are temporary.','កម្មវិធីរុករកលើកុំព្យូទ័រនេះប្រើប្រវត្តិសិក្សារួមគ្នា។ លទ្ធផល និងសេចក្ដីព្រាងរក្សាទុកក្នុងកុំព្យូទ័រនេះ ដាច់ដោយឡែកពីមេរៀនអនឡាញ។ សំឡេងថតត្រូវបានរក្សាទុកជាបណ្ដោះអាសន្ន។'):'Use this private link with the same ChatGPT account on both devices. Progress and writing drafts sync automatically when online. Open the browser you used before to bring over earlier progress. Recordings stay on this device and are temporary.'}</p>${syncButton()} ${btn('sources',ic('BookOpen',17)+'Books and practice materials','link')}`)
}
function sources(){
 openDialog('Study sources',`<article><h3>HSK Standard Course 1</h3>
 <p><b>Student Book</b> · Pages 2–119 and the vocabulary lists on pages 120–127. All 15 lessons follow your edition. Open each lesson guide for specific page numbers.</p>
 <p><b>Workbook</b> · Pages 1–114. The listening, matching and writing exercises inspired the practice here.</p>
 <p><b>Character Book</b> · PDF pages 2–34. The writing lists follow the book, with repeated characters combined.</p>
 <h3>Additional practice</h3><p>Ten extra cards cover everyday words and numbers. Pinyin lessons, Khmer pronunciation approximations, sentence builders, guided conversations, grammar tips and the final review are independent practice aligned to the lesson topics. English and Khmer study glosses, speaking prompts, tips, quizzes and explanations were prepared for this site. The recordings are study models assembled from syllables, separate from the book audio.</p>
 <details><summary>Audio, strokes and design credits</summary>
 <p>Audio uses adapted <a href="licenses/pinyin.txt">@hanzikite/pinyin-mp3</a> samples from davinfifield’s mp3-chinese-pinyin-sound collection. Stroke data from Hanzi Writer Data and Make Me a Hanzi, based on <a href="licenses/arphic.txt">Arphic fonts</a>.</p>
 <p><a href="licenses/lucide.txt">Lucide icons</a>, <a href="licenses/dm-sans.txt">DM Sans</a>, <a href="licenses/noto-cjk.txt">Noto Sans CJK</a> and <a href="licenses/noto-core.txt">Noto Sans Khmer</a>. Original AI-generated garden illustration.</p></details></article>`)
}


function doAction(action,el){
 const [a,p]=action.split(':'), num=Number(p)
 if(a==='close'){stopAudio();$('#dialog').close();return }
 if(['lesson','mixed','nav','mode','jump','single','filtered','retryAll','retryRun','retryOne'].includes(a)){
  $('#dialog').close()
  window.scrollTo(0,0)
 }
 switch(a){
  case 'language':changeLanguage(p);break
  case 'words':lookup();break
  case 'soundWord':openWordSounds(num);break
  case 'pyOpen':
   $('#dialog').close();state.pos[lesson+'pyPage']=0;showStudy('pinyin')
   $('#work')?.scrollIntoView({block:'nearest'});break
  case 'pyPair':setPair(num);break
  case 'pyEar':earPractice();break
  case 'pyPick':earPractice(num);break
  case 'pyTab':switchPy(num);break
  case 'toneHelp':toneHelp();break
  case 'gloss':showGloss(p);break
  case 'def':{
   const query=$('#lookup').value
   showGloss(words[num].zh)
   $('#dialog').insertAdjacentHTML('beforeend',btn('backWords',ic('ChevronLeft',17)+tr('Word list','បញ្ជីពាក្យ'),'link'))
   $('#dialog').querySelector('[data-action="backWords"]').dataset.query=query
   break
  }
  case 'backWords':lookup(el.dataset.query);break
  case 'pin':{
   state.saved[num]=!state.saved[num];store()
   el.classList.toggle('chosen',state.saved[num]);el.setAttribute('aria-pressed',String(state.saved[num]))
   const label=state.saved[num]?tr('Remove bookmark','លុបសញ្ញារក្សាទុក'):tr('Bookmark','រក្សាទុក')
   el.title=label;el.setAttribute('aria-label',label)
   if(mode==='cards')render()
   break
  }
  case 'listenFirst':listenToggle();break
  case 'settings':settings();break
  case 'sources':sources();break
  case 'lessons':switcher();break
  case 'guide':openGuide();break
  case 'sync':cloud.sync(true,true);break
  case 'create':openComposer(p);break
  case 'addWord':insertWord(el.textContent);break
  case 'newline':$('#draft').setSelectionRange($('#draft').value.length,$('#draft').value.length);insertWord('\n'+($('#draft').value.split('\n').length%2?'B  ':'A  '));break
  case 'earlier':openDialog(tr(sceneBook[lesson].title,explanations[lesson][5]),sceneLines(lesson,questions[run().ids[run().i]].turn));break
  case 'learnRule':case 'practiceRule':
   state.grammar[lesson]=true
   store(true)
   if(a==='practiceRule')showStudy('sentences')
   else{render();toast('Grammar reviewed')}
   break
  case 'tile':case 'untile':case 'clearTiles':case 'checkTiles':editTiles(a,num);break
  case 'mixed':retry=null;page='mixed';state.runs.mixed??=makeMixed();store();render();break
  case 'nav':
   if(p==='study'&&(filtered||retry)){state.mixed=false;resumeStudy();store()}
   else{retry=null;page=p;if(page==='study')store();render()}
   break
  case 'lesson':showStudy('cards',num);break
  case 'jump':showStudy(p.replace(/^\d+/,''),parseInt(p,10));break
  case 'mode':showStudy(p)
   if(!matchMedia('(min-width: 761px)').matches) $(p==='pinyin'?'#work':'.activities')?.scrollIntoView({block:'start'})
   break
  case 'flip':
   flipped=!flipped
   render()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('.face').animate([{opacity:.3,transform:'rotateY(65deg)'},{opacity:1,transform:'rotateY(0)'}],{duration:200})
   break
  case 'prev':move(-1);break
  case 'next':move(1);break
  case 'rate':rate(p);break
  case 'shuffle':shuffle();break
  case 'save':{
   const id=list[index]
   state.saved[id]=!state.saved[id];store();render()
   toast(state.saved[id]?'Bookmarked in Review':'Bookmark removed');break
  }
  case 'unsave':delete state.saved[num];store();render();break
  case 'clearAgain':delete state.cards[num];store();render();break
  case 'restart':index=0;recap=false;move(0);break
  case 'remaining':{
   const pending=list.filter(i=>mode==='cards'?state.cards[i]!=='got':!state.spoken[i])
   showStudy(mode,lesson,pending);break
  }
  case 'filtered':showStudy('cards',lesson,p==='again'?againIds():savedIds());break
  case 'single':showStudy('cards',words[num].l);index=list.indexOf(num);move(0);break
  case 'play':play(p,el);break
  case 'listen':play(p,el,false);break
  case 'slow':play(p,el,true);break
  case 'mine':play('self',el,false);break
  case 'cancelMic':render();break
  case 'record':record();break
  case 'stopRecord':stopRecord();break
  case 'char':character=p;state.pos[lesson+'write']=p;count=0;store();render();break
  case 'animate':toggleInk();break
  case 'speed':motionRate=motionRate===1?1.8:1;el.innerHTML=ic('Turtle',19)+(motionRate===1?'Normal':'Slow');break
  case 'resetInk':advanceInk(-count);break
  case 'step':advanceInk(1);break
  case 'backstep':advanceInk(-1);break
  case 'choose':choose(num);break
  case 'nextQ':
   delete run().tiles;run().i++;store();render()
   if($('#work').getBoundingClientRect().top<0)$('#work').scrollIntoView({block:'start'})
   break
  case 'retake':{
   const r=newRun(run().ids)
   if(retry)retry=r
   else if(page==='mixed')state.runs.mixed=makeMixed()
   else state.runs[lesson+mode]=r
   store();render();window.scrollTo(0,0);break
  }
  case 'retryOne':case 'retryAll':case 'retryRun':{
   const ids=a==='retryOne'?[p]:a==='retryAll'?wrongIds():run().ids.filter(i=>wrongIds().includes(i))
   if(ids.length){retry=newRun(ids);page='review';render()}
   break
  }
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]')
 if(el&&!el.disabled)doAction(el.dataset.action,el)
})
$('#dialog').addEventListener('close',stopAudio)
$('#dialog').addEventListener('click',e=>{
 const r=e.currentTarget.getBoundingClientRect()
 if(e.target===e.currentTarget&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))e.currentTarget.close()
})
$('#dialog').addEventListener('change',e=>{
 if(e.target.matches('input[type=checkbox]')){
  if(e.target.name==='soundKH'){
   showKhSounds=e.target.checked
   try{localStorage.setItem('garden-phonetic',showKhSounds?'on':'off')}catch{}
   render()
   return
  }
  state[e.target.name]=e.target.checked;store();flipped=false
  if(page==='study'&&mode==='cards')render()
 }
})
document.addEventListener('keydown',e=>{
 if(page!=='study'||!['speak','cards'].includes(mode)||recap||$('#dialog').open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
 if(mode==='cards'&&e.key===' '&&e.target===document.body){e.preventDefault();doAction('flip')}
})
window.addEventListener('pagehide',()=>{stopAudio();cleanMic();cancelStroke()})
function lessonLink(){
 const before=lesson>1?btn('lesson:'+(lesson-1),ic('RotateCcw',18)+'Review Lesson '+(lesson-1),'lessonBack'):''
 const next=lesson<15?btn('lesson:'+(lesson+1),ic('BookOpen',18)+'Go to Lesson '+(lesson+1)+ic('ChevronRight',17),'lessonNext'):btn('mixed',ic('Award',18)+'Final review'+ic('ChevronRight',17),'lessonNext')
 return `<div class="panel pager">${before}${next}</div>`
}
function courseSummary(){
 const complete=courseIds.filter(l=>percent(l)===100).length
 const n=courseIds.reduce((sum,l)=>sum+modes.reduce((v,[k])=>v+done(l,k),0),0)
 const max=courseIds.reduce((sum,l)=>sum+modes.reduce((v,[k])=>v+total(l,k),0),0)
 const pct=n===max?100:Math.min(99,Math.round(100*n/max))
 return `<div class="overall"><div class="row"><b>${complete===15?'All 15 lessons complete!':complete+' of 15 lessons complete'}</b><b class="green">${pct}%</b></div>${bar(pct,'Course progress')}</div>`
}
function courseView(){
 const r=state.runs.mixed
 const start=r?r.i===r.ids.length?'See results':r.chosen.length?'Resume review':'Start review':'Start review'
 return `<div class="coursepage"><section class="hero"><h1>HSK 1 course</h1>${courseSummary()}</section>
 <div class="coursegrid">${courseIds.map(l=>{
  const d=lessons[l],p=percent(l)
  return btn('lesson:'+l,`<span class="row"><b>Lesson ${l}</b>${p===100?ic('CircleCheck',20):l===lesson?'<span class="badge">Current</span>':ic('ChevronRight',18)}</span>
  <strong>${lessonName(l)}</strong>${zh(d.zh)}
  <span class="row"><small>${d.deck.length} cards</small><small>${p}%</small></span>${bar(p,'Lesson '+l+' progress')}`,'panel coursecard '+(l===lesson?'currentLesson':''),`aria-label="Lesson ${l}, ${d.title}, ${p}% complete"`)
 }).join('')}</div>
 <div class="panel block finalBlock"><div class="row"><h2>Final review</h2>${btn('mixed',ic('Award',19)+start,'primary')}</div><p>30 questions from all 15 lessons. Each round mixes one tone exercise and one quiz question per lesson. Your latest answer counts toward your progress.</p></div></div>`
}
function makeMixed(){
 const ids=courseIds.flatMap(l=>['tones','quiz'].map(k=>{
  const a=qids(l,k)
  return a[Math.floor(Math.random()*a.length)]
 }))
 for(let i=ids.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[ids[i],ids[j]]=[ids[j],ids[i]]
 }
 return newRun(ids)
}
function openGuide(){
 const g=current()
 openDialog(`${tr(`Lesson ${lesson} guide`,`សេចក្ដីណែនាំមេរៀនទី ${lesson}`)}`,`<article class="guide"><div class="intro">${zh(g.zh)}<h3>${g.english}</h3></div>
 <h3>${tr("Grammar","វេយ្យាករណ៍")} · ${tr(sceneBook[lesson].form,explanations[lesson][1])}</h3><p>${tr(g.rule,explanations[lesson][3])}</p>
 <div class="actions">${btn('mode:grammar','Grammar','outline')}${btn('mode:sentences','Build sentences','primary')}${btn('mode:conversation','Conversation','outline')}</div>
 <div class="sample">${zh(g.cn)}<b>${g.py}</b><span>${g.en}</span><span lang="km">${g.km}</span></div>
 <h3>Pronunciation</h3><p>${tr(g.note,explanations[lesson][4])}</p>
 <h3>Try it aloud</h3><p>${g.task}</p>
 <div class="references"><b>Follow along in your books</b><small>Student Book · pp. ${g.sb}<br>Workbook · pp. ${g.wb}<br>Character Book · PDF ${g.cb}</small></div></article>`)
}
function progressLists(){
 return `<div class="panel block lessonProgress"><h2>Course progress</h2>${courseSummary()}
 ${courseIds.map(l=>`<details ${l===lesson?'open':''}>
 <summary><span>Lesson ${l} · ${lessonName(l)}</span><b>${percent(l)}%</b>${ic('ChevronDown',18)}</summary>
 ${modes.map(([k,t,i])=>btn('jump:'+l+k,`<span class="tile ${k}">${ic(i,19)}</span>${t}<span class="value">${done(l,k)} / ${total(l,k)}</span>${ic('ChevronRight',17)}`,'prog')).join('')}</details>`).join('')}</div>`
}
function switcher(){
 openDialog('Choose a lesson',`<div class="selectgrid">${courseIds.map(l=>btn('lesson:'+l,`<span><b>Lesson ${l}</b><small>${lessonName(l)}</small></span>${l===lesson?ic('CircleCheck',17):''}`,'picklesson '+(l===lesson?'currentLesson':''))).join('')}</div>${btn('nav:course',ic('LibraryBig',17)+'View entire course','link')}`)
}
function resumeStudy(){
 page=state.mixed&&state.runs.mixed?'mixed':'study'
 lesson=state.lesson
 mode=state.mode
 retry=null
 resetList(mode)
 render()
}
resumeStudy()
cloud.start()
