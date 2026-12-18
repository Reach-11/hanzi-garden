import {DatabaseSync} from 'node:sqlite'
import {progress} from '../app/api/progress/store.ts'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'

const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync('drizzle/0000_progress.sql','utf8'))
const db={prepare(query){return {bind(...args){return {async first(){return sql.prepare(query).get(...args)}}}}}}
let conflicts=0
async function server(user,opts={}){
 const headers=new Headers(opts.headers)
 if(user)headers.set('oai-authenticated-user-id',user)
 const response=await progress(new Request('https://test.invalid/api/progress',{...opts,headers}),db)
 if(response.status===409)conflicts++
 return response
}
const scripts=['icons','content','course','strokes','dialogues','khmer','learn','phonetics','pinyin','sync','app'].map(n=>readFileSync('public/'+n+'.js','utf8')).join('\n')
async function device(account,local=null,disabled=false){
 const item={addEventListener(){},classList:{add(){},remove(){}},close(){},getBoundingClientRect:()=>({top:2})}
 const client=vm.createContext({
  document:{querySelector:()=>item,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){},scrollTo(){}},
  localStorage:{getItem:()=>local,setItem:(k,val)=>local=val},setInterval(){},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:true}),
  fetch(url,opts){assert.equal(url,'/api/progress');if(disabled)throw Error('offline');return server(account,opts)}
 })
 const run=source=>vm.runInContext(source,client)
 run(scripts)
 await new Promise(resolve=>setImmediate(resolve))
 return {run,getLocal:()=>local,send:()=>run('cloud.sync()'),pull:()=>run('cloud.sync(true)'),network:b=>disabled=!b}
}
assert.equal((await server(null)).status,401)
assert.equal((await server(null,{method:'PUT'})).status,401)
assert.equal((await server('aa',{method:'PUT',body:'{}'})).status,403)
const computer=await device('user1',JSON.stringify({lesson:2,cards:{0:'got'},saved:{2:true},days:['2026-12-16'],history:[{l:1,k:'tones',n:6,total:8,date:'2026-12-16'}]}))
assert.equal(computer.run('cloud.label()'),'Synced')
computer.run("showStudy('grammar',2);doAction('practiceRule');doAction('tile:0')")
await computer.send()
const phone=await device('user1')
assert.equal(phone.run('mode'),'sentences')
assert.equal(phone.run('run().tiles[0]'),0)
assert.equal(phone.run('done(2,"grammar")'),1)
assert.equal(phone.run('state.cards[0]'),'got')
assert.equal(phone.run('state.history[0].n'),6)
phone.run("doAction('tile:1');doAction('checkTiles');doAction('nextQ');saveDraft({dataset:{key:'2conversation'},value:'我叫李月。'})")
computer.run("showStudy('cards',1);doAction('save');doAction('rate:got')")
await computer.send()
await phone.send()
assert.ok(conflicts>0)
await computer.pull()
assert.equal(computer.run('state.draft["2conversation"]'),'我叫李月。')
assert.equal(computer.run('state.runs["2sentences"].i'),1)
assert.equal(phone.run('state.cards[6]'),'got')
assert.equal(phone.run('state.saved[6]'),true)
phone.run("showStudy('conversation',15);choose((questions[run().ids[0]].answer+1)%4)")
await phone.send()
await computer.pull()
assert.equal(computer.run('mode'),'conversation')
assert.equal(computer.run('lesson'),15)
assert.equal(computer.run('wrongIds()[0]'),'15conversation0')
computer.run("doAction('retryAll');choose(questions[run().ids[0]].answer);doAction('unsave:6')")
await computer.send()
await phone.pull()
assert.equal(phone.run('wrongIds().length'),0)
assert.equal(phone.run('savedIds().includes(6)'),false)
const guest=await device('user2')
assert.equal(guest.run('lesson'),2)
assert.equal(guest.run('state.history.length'),0)
assert.equal(guest.run('Object.keys(state.draft).length'),0)
const legacy=await device('user1',JSON.stringify({lesson:1,cards:{0:'again',9:'got'},saved:{10:true}}))
assert.equal(legacy.run('state.cards[0]'),'got')
assert.equal(legacy.run('state.cards[9]'),'got')
assert.equal(legacy.run('lesson'),15)
phone.network(false)
phone.run("showStudy('write',4);doAction('char:'+current().chars[1])")
await phone.send()
assert.ok(phone.run('cloud.label()').includes('locally'))
const reopened=await device('user1',phone.getLocal())
await computer.pull()
assert.equal(computer.run('lesson'),4)
assert.equal(computer.run('mode'),'write')
assert.equal(computer.run('character'),computer.run('current().chars[1]'))
assert.equal(computer.run('state.saved[10]'),true)
assert.equal(reopened.run('cloud.label()'),'Synced')
console.log('Passed. SQLite and isolated app clients verified legacy migration, activity resume, drafts, scores, conflict recovery, deletion, mistakes, retries, offline reload and account isolation.')

const reader=await device('pinyin-user')
reader.run("showStudy('pinyin',2);doAction('pyTab:3');choose(questions[run().ids[0]].answer);doAction('nextQ')")
await reader.send()
const otherReader=await device('pinyin-user')
assert.equal(otherReader.run('mode'),'pinyin')
assert.equal(otherReader.run('pyTab()'),3)
assert.equal(otherReader.run('run().i'),1)
assert.equal(otherReader.run('done(2,"pinyin")'),1)
console.log('Passed. Pinyin practice resumed on the same question on a second client.')
