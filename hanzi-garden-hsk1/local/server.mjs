// Local, single-student server for Node.js 24. No packages or platform credentials required.
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname, join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { progress } from '../app/api/progress/store.ts'

const root = fileURLToPath(new URL('../',import.meta.url))
 const assets = realpathSync(join(root,'public'))
 const html = readFileSync(join(root,'shell.html'),'utf8').replace('<html lang="en">','<html lang="en" data-garden="local">')
 const defaultDir = join(homedir(),'.hanzi-garden-hsk1')
 const types = {
   '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
   '.woff2':'font/woff2', '.mp3':'audio/mpeg', '.webp':'image/webp',
   '.svg':'image/svg+xml', '.txt':'text/plain; charset=utf-8'
 }

 function files(req,res,path) {
   if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end()
   if(path==='/')return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
   // Only named web assets are served. No paths to source, databases, symlinks outside public or dotfiles.
   const type = types[extname(path)]
   if(!type||!/^\/(?:[\w-]+\/)*[\w-]+\.[a-z0-9]+$/.test(path))return res.writeHead(404).end()
   let body
   try {
     const file=realpathSync(join(assets,path))
     if(!file.startsWith(assets+sep)||!statSync(file).isFile())return res.writeHead(404).end()
     body=readFileSync(file)
   } catch { return res.writeHead(404).end() }
   res.setHeader('Content-Type',type)
   res.setHeader('Accept-Ranges','bytes')
   let status=200
   if(req.headers.range!==undefined){
     const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
     const size=body.length
     const start=m?.[1]?Number(m[1]):Math.max(0,size-Number(m?.[2]||0))
     const last=m?.[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1
     if(!m||start>last)return res.writeHead(416,{'Content-Range':`bytes */${size}`}).end()
     res.setHeader('Content-Range',`bytes ${start}-${last}/${size}`)
     status=206
     body=body.subarray(start,last+1)
   }
   res.setHeader('Content-Length',body.length)
   res.writeHead(status).end(body)
 }

 async function api(req,res,origin,db) {
   if(!['GET','PUT'].includes(req.method))return res.writeHead(405).end()
   if(req.method==='PUT'&&req.headers.origin!==origin)return res.writeHead(403).end()
   const headers=new Headers({'oai-authenticated-user-id':'local-student'})
   const options={method:req.method,headers}
   if(req.method==='PUT'){
     if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return res.writeHead(415).end()
     headers.set('content-type','application/json')
     let length=0
     const pieces=[]
     for await(const chunk of req){
       length+=chunk.length
       if(length>240000)return res.writeHead(413).end()
       pieces.push(chunk)
     }
     options.body=Buffer.concat(pieces)
   }
   const response=await progress(new Request(origin+'/api/progress',options),db)
   res.writeHead(response.status,Object.fromEntries(response.headers)).end(await response.text())
 }

 export async function launch({port=3000,directory=defaultDir,container=false}={}){
   if(!Number.isInteger(port)||port<0||port>65535)throw Error('Choose a valid port from 1 to 65535.')
   mkdirSync(directory,{recursive:true,mode:0o700})
   const file=join(directory,'progress.sqlite')
   const sqlite=new DatabaseSync(file)
   sqlite.exec('PRAGMA busy_timeout=3000')
   if(!sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='progress'").get()){
     sqlite.exec(readFileSync(join(root,'drizzle','0000_progress.sql'),'utf8'))
   }
   // Adapt only the D1 methods used by the same revision-aware handler as the hosted course.
   const db={prepare(sql){
     return {bind(...args){return {first:()=>sqlite.prepare(sql).get(...args)}}}
   }}
   const server=createServer(async(req,res)=>{
     const authority='127.0.0.1:'+server.address().port
     const origin='http://'+authority
     res.setHeader('Cache-Control','private, no-store')
     res.setHeader('X-Content-Type-Options','nosniff')
     res.setHeader('Cross-Origin-Resource-Policy','same-origin')
     res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self' blob:; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
     if(req.headers.host!==authority||(req.headers.origin&&req.headers.origin!==origin)||
       ['cross-site','same-site'].includes(req.headers['sec-fetch-site']))return res.writeHead(403).end()
     const path=req.url.split('?')[0]
     try {
       if(path==='/api/progress')return await api(req,res,origin,db)
       files(req,res,path)
     } catch {
       if(!res.headersSent)res.writeHead(500)
       res.end('Request failed. Check available disk space and restart Hanzi Garden.')
     }
   })
   server.once('close',()=>sqlite.close())
   await new Promise((ok,fail)=>{
     server.once('error',fail)
     // Docker forwards to the container interface. Compose publishes only on the PC's loopback.
     server.listen(port,container?'0.0.0.0':'127.0.0.1',ok)
   })
   return {server,origin:'http://127.0.0.1:'+server.address().port,file}
 }

 if(process.argv[1] && realpathSync(process.argv[1])===realpathSync(fileURLToPath(import.meta.url))){
   try{
     const {server,origin,file}=await launch({
       port:Number(process.env.HANZI_PORT||3000),
       container:process.argv.includes('--docker'),
     })
     console.log(`\nHanzi Garden | HSK 1\nOpen ${origin}/\nProgress on this computer: ${file}\nLeave this window open. Press Ctrl+C to stop.\n`)
     if(process.platform==='win32'&&process.argv.includes('--open')){
       const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',origin+'/'],{stdio:'ignore',detached:true})
       browser.on('error',()=>console.log('Open the address above in your browser.'))
       browser.unref()
     }
     for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close())
   }catch(error){
     console.error(error.code==='EADDRINUSE'?'Port in use. Open the running app, or set HANZI_PORT to another port.':error.message)
     process.exitCode=1
   }
 }
