import {launch} from '../local/server.mjs'
import {get as httpGet} from 'node:http'
import {mkdtempSync,rmSync,readdirSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import vm from 'node:vm'

const directory=mkdtempSync(join(tmpdir(),'garden-test-'))
 let instance
 const start=async(container=false)=>{instance=await launch({directory,port:0,container})}
 const stop=()=>new Promise(resolve=>instance.server.close(resolve))
 const get=(path,init)=>fetch(instance.origin+path,init)
 const api='/api/progress'
 const put=(body,origin=instance.origin)=>get(api,{method:'PUT',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)})
 try{
   await start()
   assert.equal(instance.server.address().address,'127.0.0.1')
   const html=await(await get('/')).text()
   assert.match(html,/data-garden="local"/)
   for(const [,url] of html.matchAll(/(?:src|href)="([^"]+)"/g))assert.equal((await get('/'+url)).status,200,url)
   const js=[...html.matchAll(/<script defer src="([^"?]+)/g)].map(m=>readFileSync('public/'+m[1],'utf8')).join('\n')
   const item={addEventListener(){},classList:{add(){},remove(){}},close(){},getBoundingClientRect:()=>({top:20})}
   async function student(){
     const env=vm.createContext({
       document:{documentElement:{dataset:{garden:'local'}},querySelector:()=>item,querySelectorAll:()=>[],addEventListener(){}},
       localStorage:{getItem:()=>null,setItem(){}},window:{addEventListener(){},scrollTo(){}},
       matchMedia:()=>({matches:true}),setTimeout:()=>0,setInterval(){},clearTimeout(){},
       fetch:(path,opts)=>get(path,{...opts,headers:{...opts.headers,origin:instance.origin}}),
     })
     const run=s=>vm.runInContext(s,env)
     run(js)
     for(let i=0;i<200&&run('cloud.label()')==='Syncing…';i++)await new Promise(r=>setTimeout(r,10))
     assert.equal(run('cloud.label()'),'Saved on this computer')
     return run
   }
   const audio=readdirSync('public/audio',{recursive:true}).filter(s=>s.endsWith('.mp3'))
   for(let i=0;i<audio.length;i+=12){
     await Promise.all(audio.slice(i,i+12).map(async s=>{
       const path='/audio/'+s.replaceAll('\\','/')
       const res=await get(path,{method:'HEAD'})
       assert.equal(res.status,200,path)
       assert.ok(+res.headers.get('content-length')>500)
       assert.equal(res.headers.get('content-type'),'audio/mpeg')
     }))
   }
   const clip=await get('/audio/py/ba1-pa1.mp3',{headers:{Range:'bytes=2-51'}})
   assert.equal(clip.status,206)
   assert.equal((await clip.arrayBuffer()).byteLength,50)
   for(const path of ['/.git/config','/server.mjs','/progress.sqlite','/package.json','/.env','/..%2FREADME.md','/../local/server.mjs'])assert.equal((await get(path)).status,404)
   assert.equal((await put({revision:0,data:{}},'https://other.invalid')).status,403)
   assert.equal((await get(api,{headers:{origin:'https://other.invalid'}})).status,403)
   assert.equal((await put({revision:0,data:{'draft:one':'a'.repeat(241000)}})).status,413)
   assert.deepEqual(await(await get(api)).json(),{revision:0,data:{}})
   const first=await student()
   first("showStudy('pinyin',2);doAction('pyTab:3');choose(questions[run().ids[0]].answer);doAction('nextQ')")
   await first('cloud.sync()')
   assert.equal((await put({revision:0,data:{}})).status,409)
   await stop()
   await start()
   const second=await student()
   assert.equal(second('lesson'),2)
   assert.equal(second('pyTab()'),3)
   assert.equal(second('run().i'),1)
   assert.equal(second('done(2,"pinyin")'),1)

   // Docker forwarding changes only the listener. Browser origins still have to match.
   await stop()
   await start(true)
   assert.equal(instance.server.address().address,'0.0.0.0')
   assert.equal(instance.origin,'http://127.0.0.1:'+instance.server.address().port)
   assert.equal((await get('/')).status,200)
   const foreignHost=await new Promise((resolve,reject)=>{
     httpGet(instance.origin+api,{headers:{Host:'other.invalid'}},res=>{
       res.resume()
       resolve(res.statusCode)
     }).on('error',reject)
   })
   assert.equal(foreignHost,403)
   const saved=await (await get(api)).json()
   assert.ok(saved.revision>0)
   assert.equal((await put(saved,'https://other.invalid')).status,403)
   assert.equal((await put(saved)).status,200)
   console.log('Container listener, host checks and progress storage passed.')
   console.log(`Local server passed. Checked ${audio.length} audio files, byte ranges, local access, profile recovery and Lesson 2 quiz resume after a real SQLite restart.`)
 }finally{
   if(instance?.server.listening)await stop()
   rmSync(directory,{recursive:true,force:true})
 }
