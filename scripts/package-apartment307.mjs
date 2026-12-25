// Builds Apartment 307's protected chapter packages and media from the Apartment308 project.
//   node scripts/package-apartment307.mjs "D:\Web app\Apartment308" [--out dist-ssr/apartment307]
// Writes, without uploading anything:
//   <out>/episodes/<n>/<sha256>.json   one data package per chapter (scenes, that chapter's media entries, ending text in 5)
//   <out>/media/<sha256>.<ext>         every media file, named by digest
//   <out>/release.json                 what to upload and the Firestore documents to write (phase 3)
//   src/stories/apartment307/manifest.generated.ts   the reviewed manifest the player bundle pins
import {createHash} from 'node:crypto'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,relative,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {build} from 'vite'

const args=process.argv.slice(2)
const source=resolve(args[0]??'')
if(!args[0]||!existsSync(join(source,'src','narrative','index.ts')))throw Error('Give the Apartment308 folder')
const out=resolve(args.includes('--out')?args[args.indexOf('--out')+1]:'dist-ssr/apartment307')
const story='apartment307'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
// Stable JSON: the same content always gives the same digest.
const stable=v=>Array.isArray(v)?'['+v.map(stable).join(',')+']':v&&typeof v==='object'?
 '{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join(',')+'}':JSON.stringify(v)

// Load the TypeScript sources with Vite (server-side bundle), exactly as the app compiles them.
const tmp=mkdtempSync(join(tmpdir(),'apt307-'))
const entry=join(tmp,'entry.ts'),srcUrl=p=>JSON.stringify(join(source,'src',p).replaceAll('\\','/'))
writeFileSync(entry,`export { CHAPTERS } from ${srcUrl('narrative/index.ts')};
export { MEDIA } from ${srcUrl('media/manifest.ts')};
export { ENDING_TEXT } from ${srcUrl('narrative/ending.ts')};
export { CALLS, AVATARS, assetPath } from ${srcUrl('media/registry.ts')};
`)
await build({configFile:false,root:source,logLevel:'warn',build:{ssr:entry,outDir:join(tmp,'out'),emptyOutDir:true,minify:false,rollupOptions:{output:{format:'es',entryFileNames:'entry.mjs'}}}})
const app=await import(pathToFileURL(join(tmp,'out','entry.mjs')).href)
rmSync(tmp,{recursive:true,force:true})
const {CHAPTERS,MEDIA,ENDING_TEXT,CALLS,AVATARS,assetPath}=app
if(CHAPTERS.length!==5)throw Error('Expected 5 chapters')

// Which chapter each shipped media file belongs to. Shared files (avatars, group icons, sounds) are chapter 1.
const chapterOfScene=id=>{const m=/^ch0(\d)_/.exec(id);if(!m)throw Error('Unknown scene '+id);return Number(m[1])}
const owner=new Map()
const claim=(path,chapter,why)=>{
 const name=path.replace(/^media\//,'')
 if(owner.has(name)&&owner.get(name)!==chapter)throw Error(name+' belongs to two chapters ('+why+')')
 owner.set(name,chapter)
}
for(const a of Object.values(MEDIA))claim(assetPath(a),a.chapter,'manifest')
for(const a of Object.values(AVATARS)){
 claim(a.path,1,'avatar')
 if(a.then)claim(a.then.path,MEDIA[a.then.revealedBy]?.chapter??1,'avatar reveal')
}
const mediaDir=join(source,'public','media'),files=[]
const walk=dir=>{for(const n of readdirSync(dir).sort()){const p=join(dir,n);statSync(p).isDirectory()?walk(p):files.push(relative(mediaDir,p).replaceAll('\\','/'))}}
walk(mediaDir)
const types=new Set(['jpg','png','webp','mp3','mp4'])
const media={1:{},2:{},3:{},4:{},5:{}}
mkdirSync(join(out,'media'),{recursive:true})
for(const name of files){
 const ext=name.split('.').pop().toLowerCase()
 if(!types.has(ext))throw Error('Unsupported media type: '+name)
 let chapter=owner.get(name)
 const call=/^calls\/([^/]+)\//.exec(name)
 if(call){if(!CALLS[call[1]])throw Error('Media for unknown call: '+name);chapter=chapterOfScene(CALLS[call[1]].scene)}
 if(/^(groups|sfx)\//.test(name))chapter=1
 if(!chapter)throw Error('No chapter for media file '+name+': add it to the manifest or the rules above')
 const bytes=readFileSync(join(mediaDir,name)),digest=sha(bytes)
 media[chapter][name]={sha256:digest,ext}
 copyFileSync(join(mediaDir,name),join(out,'media',digest+'.'+ext))
}

// Packages: content first, then a version derived from everything shipped.
const strip=({generation:_g,...rest})=>rest
const data=CHAPTERS.map(({forbidden:_f,...chapter},i)=>{
 const n=i+1
 return {chapter,media:Object.fromEntries(Object.values(MEDIA).filter(a=>a.chapter===n).map(a=>[a.id,strip(a)])),
  files:Object.keys(media[n]).sort(),...(n===5?{ending:ENDING_TEXT}:{})}
})
const version='a-'+sha(stable({data,media})).slice(0,12)
const episodes=data.map((d,i)=>{
 const n=i+1,bytes=Buffer.from(stable({story,version,episode:n,data:d}))
 const digest=sha(bytes)
 mkdirSync(join(out,'episodes',String(n)),{recursive:true})
 writeFileSync(join(out,'episodes',String(n),digest+'.json'),bytes)
 return {number:n,scenes:d.chapter.scenes.length,free:n===1,sha256:digest,bytes:bytes.length,media:media[n]}
})
writeFileSync(join(out,'release.json'),JSON.stringify({story,version,episodes},null,1)+'\n')
writeFileSync(resolve('src/stories/apartment307/manifest.generated.ts'),`// Generated by scripts/package-apartment307.mjs. Pins each chapter package by digest; do not edit.
import type { Manifest } from '../../platform/manifest'

export const apartment307: Manifest = {
  manifestVersion: 1, adapter: 'apartment307', runtimeApi: { min: 1, max: 1 }, saveSchema: 1,
  id: 'apartment307', slug: 'apartment-307', title: 'Apartment 307',
  genre: 'Interactive Mystery Romance',
  description: 'A new building, a sealed box in storage and a letter that was never sent. Who was Emily Hart?',
  cover: '/images/investigation-room-poster.jpg',
  status: 'testing', available: true, order: 2,
  episodes: ${JSON.stringify(episodes.map(({number,scenes,free,sha256})=>({number,scenes,free,sha256})))},
  contentVersion: ${JSON.stringify(version)},
}
`)
const total=episodes.reduce((n,e)=>n+e.bytes,0)
console.log('Apartment 307',version,'·',episodes.map(e=>'ch'+e.number+' '+e.scenes+' scenes, '+Object.keys(e.media).length+' media').join(' · '),'·',Math.round(total/1024)+' KB of packages')
