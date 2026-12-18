
'use strict'
// Keep individual answers and cards independent across edits on different devices.
const sections=['cards','saved','spoken','writing','pos','runs','answers','grammar','draft']
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function packed(s){
 const out={resume:{lesson:s.lesson,mode:s.mode||'cards',mixed:!!s.mixed}}
 for(const section of sections)for(const [id,val] of Object.entries(s[section]||{}))out[section+':'+id]=val
 for(const date of s.days)out['days:'+date]=true
 for(const h of s.history)out['history:'+h.id]=h
 return JSON.parse(JSON.stringify(out))
}
function changes(before,after){
 const delta={}
 for(const k of new Set([...Object.keys(before),...Object.keys(after)])){
  if(!same(before[k],after[k]))delta[k]=after[k]??null
 }
 return delta
}
function combine(base,legacy,delta){
 const out={...legacy,...base}
 for(const [k,v] of Object.entries(delta)){
  if(v===null)delete out[k]
  else out[k]=v
 }
 const hist=Object.keys(out).filter(k=>k.startsWith('history:'))
 hist.sort((a,b)=>(out[b].at||0)-(out[a].at||0))
 for(const k of hist.slice(100))delete out[k]
 return out
}
function unpacked(obj,s){
 const out={...blank(),hide:s.hide,slow:s.slow}
 const enabled=k=>modes.some(m=>m[0]===k)
 const r=obj.resume
 if(courseIds.includes(r?.lesson)&&enabled(r.mode)){
  out.lesson=r.lesson;out.mode=r.mode;out.mixed=!!r.mixed
 }
 for(const [k,v] of Object.entries(obj)){
  const [group,id]=k.split(':')
  if(!id||id in Object.prototype)continue
  if(group==='days'&&/^\d{4}-\d\d-\d\d$/.test(id))out.days.push(id)
  if(group==='history'&&v&&Number.isInteger(v.n)&&Number.isInteger(v.total)&&[0,...courseIds].includes(v.l)&&(enabled(v.k)||v.k==='mixed'))out.history.push({...v,id})
  if(group==='cards'&&words[id]&&['got','again'].includes(v))out.cards[id]=v
  if(['grammar','writing','spoken','saved'].includes(group)&&typeof v==='boolean')out[group][id]=v
  if(group==='pos'&&(Number.isInteger(v)||typeof v==='string'&&v.length===1))out.pos[id]=v
  if(group==='answers'&&Number.isInteger(v)&&questions[id]?.options[v]!==undefined)out.answers[id]=v
  if(group==='draft'&&typeof v==='string'&&v.length<=900)out.draft[id]=v
  if(group==='runs'&&validRun(id,v))out.runs[id]=v
 }
 out.history.sort((a,b)=>(b.at||0)-(a.at||0))
 if(!out.runs.mixed)out.mixed=false
 return out
}
function validRun(id,v){
 if(!v||!Array.isArray(v.ids)||!Array.isArray(v.chosen)||!Number.isInteger(v.i)||v.i<0||v.i>v.ids.length||!v.ids.length)return false
 if(v.chosen.length<v.i||v.chosen.length>Math.min(v.i+1,v.ids.length))return false
 if(id==='mixed'?v.ids.length!==30:!same(qids(parseInt(id),id.replace(/^\d+/,'')),v.ids))return false
 if(!v.ids.every(k=>Object.hasOwn(questions,k))||!v.chosen.every((n,i)=>Number.isInteger(n)&&questions[v.ids[i]].options[n]!==undefined))return false
 if(v.tiles&&(!Array.isArray(v.tiles)||!v.tiles.every(n=>Number.isInteger(n)&&questions[v.ids[v.i]]?.tiles?.[n])))return false
 return true
}
function progressLink(){
 const initial=packed(state)
 let pending=state.queue||{}, legacy=state.seed??(state.migrated||!loadedLocal?{}:initial), shadow=initial
 let timer,active=false,again=false,manual=false,revision=-1,remote={},status='Syncing…'
 const has=o=>Object.keys(o).length!==0
 function persist(){
  try{
   localStorage.setItem(key,JSON.stringify({...state,migrated:true,queue:pending,seed:legacy}))
   persistent=true
  }catch{persistent=false}
 }
 function label(){
  if(!persistent&&status!=='Synced')return 'Sync needed · Retry'
  return localGarden&&status==='Synced'?'Saved on this computer':status
 }
 function show(text){
  status=text
  for(const el of document.querySelectorAll('[data-sync]'))el.textContent=textFor(label())
 }
 function edit(){
  const next=packed(state)
  const update=changes(shadow,next)
  if(has(update)&&(page==='study'||page==='mixed'))update.resume=next.resume
  Object.assign(pending,update)
  shadow=next
  persist()
  if(!has(pending))return
  show('Syncing…')
  clearTimeout(timer);timer=setTimeout(()=>sync(),180)
 }
 async function request(update){
  const opts=update?{method:'PUT',body:JSON.stringify(update),headers:{'Content-Type':'application/json'}}:{}
  const resp=await fetch('/api/progress',{...opts,signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(18000):undefined,cache:'no-store',credentials:'same-origin',keepalive:!opts.body||opts.body.length<40000})
  if(resp.status===401||resp.redirected)throw Error('auth')
  if(!resp.ok&&resp.status!==409)throw Error()
  const body=await resp.json()
  if(!Number.isSafeInteger(body.revision)||body.revision<0)throw Error()
  if((!update||resp.status===409)&&(!body.data||typeof body.data!=='object'))throw Error()
  return body
 }
 async function sync(refresh=false,notify=false){
  if(typeof fetch==='undefined')return
  clearTimeout(timer)
  manual=manual||notify
  if(active){again=true;return}
  active=true
  show('Syncing…')
  try{
   if(refresh||revision===-1){
    const latest=await request()
    remote=latest.data;revision=latest.revision
   }
   for(let step=0;step<5;step++){
    const batch={...pending}
    const merged=combine(remote,legacy,batch)
    if(has(changes(remote,merged))){
     const result=await request({revision,data:merged})
     revision=result.revision
     if(result.data){remote=result.data;continue}
     remote=merged
    }
    legacy={}
    for(const k in batch)if(same(pending[k],batch[k]))delete pending[k]
    const view={resume:shadow.resume,...combine(remote,{},pending)}
    const diff=changes(shadow,view)
    if(has(diff)){
     const moved=!!diff.resume
     state=unpacked(view,state)
     shadow=packed(state)
     if(moved && page!=='study' && page!=='mixed'){
      lesson=state.lesson;mode=state.mode;resetList(mode)
     }
     if(moved && (page==='study'||page==='mixed')&&!recording&&!filtered){
      resumeStudy()
     }else if(!recording&&!playing&&!$('#dialog').open&&!filtered&&!retry){
      if(page==='study' && diff['pos:'+lesson+mode]!==undefined)resetList(mode)
      render()
     }
    }
    persist()
    if(has(pending)){again=true;break}
    show('Synced')
    if(manual){manual=false;toast(localGarden?'Saved on this computer':'Progress synced with your account')}
    return
   }
   if(!again)throw Error()
  }catch(err){
   revision=-1
   show(err.message==='auth'?'Sign in to sync':persistent?'Saved locally · Retry':'Sync needed · Retry')
   if(manual)toast(err.message==='auth'?'Reopen the private site while signed in.':'Sync unavailable. Try again when online.')
   manual=false
  }finally{
   active=false
   if(again){again=false;timer=setTimeout(()=>sync(true),120)}
  }
 }
 function start(){
  if(typeof fetch==='undefined')return
  persist()
  window.addEventListener('online',()=>sync(true))
  window.addEventListener('focus',()=>sync(true))
  window.addEventListener('pagehide',()=>{if(has(pending))sync()})
  document.addEventListener('visibilitychange',()=>{
   if(!document.hidden)sync(true)
   else if(has(pending))sync()
  })
  setInterval(()=>{if(!document.hidden&&!recording&&!playing&&!$('#dialog').open)sync(true)},30000)
  sync(true)
 }
 return {start,edit,sync,label}
}
