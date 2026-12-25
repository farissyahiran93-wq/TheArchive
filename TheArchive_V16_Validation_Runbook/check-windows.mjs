import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
import {spawnSync} from 'node:child_process'
const root=process.argv[2]||'D:/Web app/TheArchive'
const backup=process.argv[3]||join(process.env.LOCALAPPDATA||homedir(),'TheArchiveRecovery','20261222T010742Z')
const check=(label,value)=>console.log(value?'FOUND':'CHECK',label)
console.log('Read-only inventory. No tests, installs or database connections.',process.platform,process.version)
const run=(cmd,args)=>spawnSync(cmd,args,{encoding:'utf8',timeout:8000,windowsHide:true})
for(const tool of ['git','docker','supabase','psql','pg_restore','pg_dump','npm']){
 const found=run(process.platform==='win32'?'where.exe':'which',[tool]).status===0
 check(tool,found||existsSync(join(root,'node_modules','.bin',tool+'.cmd'))||(['psql','pg_restore','pg_dump'].includes(tool)&&existsSync('C:/Program Files/PostgreSQL/17/bin/'+tool+'.exe')))
}
check('Docker Desktop installed',existsSync('C:/Program Files/Docker/Docker/Docker Desktop.exe'))
check('local Docker pipe',process.platform==='win32'&&existsSync(String.raw`\\.\pipe\docker_engine`))
check('backup directory',existsSync(backup))
check('manifest present only, checksum not verified',existsSync(join(backup,'manifest.json')))
for(const f of ['package-lock.json','playwright.config.ts','node_modules/@playwright/test/package.json','supabase/rehearsal/after.sql','supabase/migrations/202612230001_v16_platform.sql','tests/e2e/isolated-live-backend.ts','docs/V16_LOCAL_BASELINE.json'])check(f,existsSync(join(root,f)))
if(existsSync(join(root,'.git'))){
 const git=(...args)=>run('git',['--no-optional-locks','-C',root,...args])
 check('reviewed commit',git('rev-parse','HEAD').stdout?.trim()==='c52025f64c951e7dd8052c47ba2f3b46e6c3ebf6')
 const s=git('status','--porcelain')
 console.log('Changed entries to preserve:',s.status===0?s.stdout.split('\n').filter(Boolean).length:'unknown')
}else check('Git checkout',false)
