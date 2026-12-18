// One-time helper for the extracted source ZIP. Run only when you want to publish to your private GitHub.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, lstatSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
 const owner='Reach-11', name='hanzi-garden-hsk1', repo=owner+'/'+name
 const url='https://github.com/'+repo
 const manifest='local/release-files.json'
 function run(cmd,args,{show=false,optional=false,input}={}){
   const r=spawnSync(cmd,args,{encoding:'utf8',input,stdio:show?'inherit':['pipe','pipe','pipe'],env:{...process.env,GH_HOST:'github.com'}})
   if(r.error)throw Error(`Could not run ${cmd}. Install ${cmd==='gh'?'GitHub CLI':'Git'} and reopen your terminal.`)
   if(r.status!==0){
     if(optional)return null
     throw Error((r.stderr||'').trim()||`${cmd} ${args[0]} failed. Check sign-in, repository access and your connection.`)
   }
   return r.stdout?.trim()||''
 }
 const git=(...args)=>run('git',args)
 const gh=(...args)=>run('gh',args)
 const query=()=>run('gh',['api','repos/'+repo],{optional:true})
 function info(){
   const data=query()
   if(!data)return null
   const r=JSON.parse(data)
   if(r.full_name.toLowerCase()!==repo.toLowerCase()||r.private!==true||r.html_url.toLowerCase()!==url.toLowerCase())throw Error('Stopped. Expected the private repository '+url)
   return r
 }
 function main(){
   if(!existsSync(manifest))throw Error('Use this helper from the original extracted ZIP. Use git push for later updates.')
   const release=JSON.parse(readFileSync(manifest,'utf8'))
   const files=Object.keys(release.files)
   for(const file of files){
     if(!/^(?!.*\.\.)[\w./-]+$/.test(file)||file.startsWith('/')||!lstatSync(file).isFile()||
        createHash('sha256').update(readFileSync(file)).digest('hex')!==release.files[file])throw Error('Release changed. Extract a fresh ZIP before publishing. Check '+file)
   }
   git('--version')
   gh('--version')
   const account=run('gh',['api','user','--jq','.login'],{optional:true})
   if(!account){
     if(process.argv.includes('--check'))throw Error('Sign in with gh auth login before publishing.')
     run('gh',['auth','login','--hostname','github.com','--web','--git-protocol','https'],{show:true})
   }
   if(gh('api','user','--jq','.login').toLowerCase()!==owner.toLowerCase())throw Error('Select '+owner+' with gh auth switch and try again.')
   const existing=info()
   if(existing&&existing.size>0)throw Error('Repository has content. Nothing was pushed. Check '+url)
   if(process.argv.includes('--check')){console.log('Account and source checks passed. No changes.');return}
   if(!existsSync('.git')){
     git('init','-b','main')
     run('git',['add','--pathspec-from-file=-'],{input:files.join('\n')+'\n'})
     for(const file of release.executables)git('update-index','--chmod=+x',file)
     if(git('write-tree')!==release.tree)throw Error('Staged files differ from this release. Nothing was uploaded.')
     git('-c','user.name=Hanzi Garden','-c','user.email=hanzi-garden@localhost','-c','commit.gpgsign=false','commit','-m','Add HSK 1 study site and local SQLite launcher')
   }
   if(git('branch','--show-current')!=='main'||git('rev-list','--count','HEAD')!=='1'||git('rev-parse','HEAD^{tree}')!==release.tree)throw Error('Found different Git history. Use a fresh ZIP.')
   const remote=run('git',['remote','get-url','origin'],{optional:true})
   if(remote&&remote!==url+'.git')throw Error('Existing origin differs. No changes made to the remote.')
   if(!existing)gh('repo','create',repo,'--private','--description','HSK 1 study with Pinyin, Khmer and English')
   const target=info()
   if(!target||target.size>0)throw Error('Could not verify an empty private destination. Nothing was pushed.')
   if(!remote)git('remote','add','origin',url+'.git')
   const args=['-c','credential.helper=','-c','credential.https://github.com.helper=!gh auth git-credential']
   if(git('remote','get-url','--push','origin')!==url+'.git'||git(...args,'ls-remote','origin'))throw Error('The remote changed or has existing refs. Upload stopped.')
   run('git',[...args,'push','--set-upstream','origin','main'],{show:true})
   if(gh('api','repos/'+repo+'/commits/main','--jq','.sha')!==git('rev-parse','HEAD')||!info())throw Error('Could not verify the remote. Check '+url)
   console.log('Private upload verified. '+url)
 }
 try{main()}catch(e){console.error(e.message);process.exitCode=1}
