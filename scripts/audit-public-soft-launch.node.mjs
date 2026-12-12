import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { copyFile, mkdtemp, mkdir, readFile, rm, unlink, writeFile } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { audit, verifyLucideModules } from './audit-public-soft-launch.mjs'
import { classifyReviewedArtifact, classifyReviewedShared, classifySource, classifications, unauthorizedModules } from './v12-classification.mjs'

test('Lucide approval rejects changed bytes, unreviewed paths and mismatched package identity', async () => {
 const review=JSON.parse(await readFile('docs/V13_PUBLIC_DEPENDENCY_REVIEW.json','utf8'))
 const family=review.thirdPartyFamilyProvenance.find(entry=>entry.name==='lucide-react')
 const installed={name:family.name,version:family.installedVersion}
 const locked={version:family.lockVersion,integrity:family.lockfileIntegrity}
 const {path,sha256}=family.representedFiles[0]
 const hashes={[path]:sha256}
 assert.deepEqual(verifyLucideModules([path],hashes,family,installed,locked),[])
 assert.equal(verifyLucideModules([path],{[path]:'0'.repeat(64)},family,installed,locked).length,1)
 assert.equal(verifyLucideModules([path+'-extra.mjs'],hashes,family,installed,locked).length,1)
 assert.equal(verifyLucideModules([path],hashes,family,{...installed,version:'99.0.0'},locked).length,1)
 assert.equal(verifyLucideModules([path],hashes,family,installed,{...locked,integrity:'sha512-changed'}).length,1)
})

test('classification requires test-framework evidence and never blindly approves runtime code', () => {
 assert.equal(classifySource('src/game/example.test.ts','', ['vitest'])?.classification,'EXCLUDED')
 assert.equal(classifySource('src/game/example.test.ts','', ['./engine']),undefined)
 assert.equal(classifySource('src/ui/Example.tsx','', ['react']),undefined)
 assert.equal(classifySource('src/content/chapter5Screenplay.ts','export const chapter5V11Finale = []', [])?.classification,'PRIVATE')
 assert.equal(classifySource('src/content/chapter5Screenplay.ts','export const unrelated = []', []),undefined)
 assert.equal(classifySource('docs/narrative/phase-02/assets/GCRO-EXP-20261008-041.txt','Reader: originating one-use request session only',[])?.classification,'PRIVATE')
 assert.equal(classifications.has('UNREVIEWED'),false)
 const p='src/ui/scene-markers.css',h='7246860134eb06ca53bde3ac3a166c09deaf7080543046e7dcf9d0400180ad03'
 assert.equal(classifyReviewedShared(p,h,new Set([p]),new Set([p]))?.classification,'SHARED')
 assert.equal(classifyReviewedShared(p,'changed',new Set([p]),new Set([p])),undefined)
 assert.equal(classifyReviewedShared(p,h,new Set([p]),new Set()),undefined)
 const ah='b56ac46c412623d1627d954f3dd4c8fddc369e992e0e002f035bd037d0348fa5'
 assert.equal(classifyReviewedArtifact('assets/AdminApp-DnGkiyWe.css',ah,ah)?.classification,'SHARED')
 assert.equal(classifyReviewedArtifact('assets/AdminApp-DnGkiyWe.css',ah,'changed'),undefined)
 const html='e03e2b8e5f4c3fd34c3f1ce057e1e7653ef5c2f7bb510924b3dc1ee51b3174c5'
 assert.equal(classifyReviewedArtifact('index.html',html,undefined)?.classification,'PUBLIC')
 assert.equal(classifyReviewedArtifact('index.html','changed',undefined),undefined)
})
test('public module checks reject private, excluded, unknown and invalid classifications', () => {
 const entries=[{source:'public',classification:'PUBLIC'},{source:'private',classification:'PRIVATE'},{source:'test',classification:'EXCLUDED'},{source:'invalid',classification:'WRONG'}]
 assert.deepEqual(unauthorizedModules(['public','private','test','missing','invalid'],entries),['private','test','missing','invalid'])
})

test('audit rejects protected narrative, media and source maps', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try {
  await mkdir(join(dir,'assets'))
  await writeFile(join(dir,'assets','app.js'),'There may be another version. sb_secret_'+'A'.repeat(20)+'\n//# sourceMappingURL=data:application/json;base64,e30=')
  await writeFile(join(dir,'assets','app.js.MAP'),'{}')
  await writeFile(join(dir,'assets','bundle.js.gz'),'compressed')
  await writeFile(join(dir,'assets','ch02_s12_photo.png'),'image')
  await writeFile(join(dir,'assets','unexpected-dynamic.js'),'"/media/chat/ch02_s12_hidden.mp3"; "/videos/ch05_s49_hidden.mp4"; "START EPISODE 02 · PRIVATE QA"')
  await writeFile(join(dir,'assets','app.css'),'.cover{background:url(/media/chapter-03-cover.png)}')
  await writeFile(join(dir,'assets','admin.js'),'const storageKey = "greyhaven-admin-auth";')
  await writeFile(join(dir,'assets','history.js'),'"/media/chat/recovered-sophie-selfie.png"')
  await writeFile(join(dir,'assets','fixture.js'),'"Open Test channel conversation"')
  await copyFile('public/media/chat/ch02_s12_noah_failed_coffee.png',join(dir,'assets','renamed.png'))
  const result=await audit(dir)
  assert(result.some(x=>x.includes('protected narrative')))
  assert(result.some(x=>x.includes('privileged key pattern')))
  assert(result.some(x=>x.includes('source map')))
  assert(result.some(x=>x.includes('inline source map')))
  assert(result.some(x=>x.includes('compressed artifact')))
  assert(result.some(x=>x.includes('later-chapter media')))
  assert(result.some(x=>x.includes('media fingerprint')))
  assert(result.includes('assets/unexpected-dynamic.js: JavaScript artifact absent from public module graph'))
  assert(result.includes('assets/unexpected-dynamic.js: restricted later-episode media reference'))
  assert(result.includes('assets/unexpected-dynamic.js: private QA entry marker'))
  assert(result.includes('assets/app.css: restricted later-episode cover reference'))
  assert(result.includes('assets/admin.js: private administration marker'))
  assert(result.includes('assets/history.js: historical recovered-photo reference'))
  assert(result.includes('assets/fixture.js: development conversation marker'))
  assert(result.some(x=>x.includes('inventory')))
 } finally { await rm(dir,{recursive:true,force:true}) }
})
test('an empty directory cannot pass without a reviewed complete inventory', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try { assert((await audit(dir)).some(x=>x.includes('inventory'))) }
 finally { await rm(dir,{recursive:true,force:true}) }
})
test('audit refuses an inventory with unclassified content', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try { assert((await audit(dir)).some(x=>x.includes('unclassified entries'))) }
 finally { await rm(dir,{recursive:true,force:true}) }
})
test('audit detects changed and missing inventoried artifact files', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try {
  const snapshot=JSON.parse(await readFile('docs/V12_CONTENT_INVENTORY.json','utf8'))
  const item=snapshot.artifactEntries.find(entry=>!entry.path.includes('/'))
  assert(item)
  await writeFile(join(dir,item.path),'modified fixture')
  const result=await audit(dir)
  assert(result.some(x=>x.includes(item.path)&&x.includes('missing or changed in public artifact inventory')))
  assert(result.some(x=>x.includes('inventoried public artifact is missing')))
 } finally { await rm(dir,{recursive:true,force:true}) }
})
test('audit detects a newly introduced source file', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 const file=join('src',`v12-audit-probe-${randomUUID()}.ts`)
 try {
  await writeFile(file,'export {}\n',{flag:'wx'})
  assert((await audit(dir)).some(x=>x.includes(file.replaceAll('\\','/'))&&x.includes('missing or changed in content inventory')))
 } finally { await unlink(file); await rm(dir,{recursive:true,force:true}) }
})
test('audit detects later-chapter evidence text embedded in a JavaScript bundle', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try {
  await writeFile(join(dir,'app.js'),'The partial recording mentions a verified copy and another one. The speakers are unidentified.')
  await writeFile(join(dir,'finale.json'),JSON.stringify({line:'The evidence suggests they wanted to know what Daniel had preserved and who had a copy.'}))
  const result=await audit(dir)
  assert(result.includes('app.js: protected narrative marker'))
  assert(result.includes('finale.json: protected narrative marker'))
 } finally { await rm(dir,{recursive:true,force:true}) }
})
test('audit detects the historical session-scoped GCRO record in an artifact', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try {
  await writeFile(join(dir,'app.js'),'Reader: originating one-use request session only')
  assert((await audit(dir)).some(x=>x.includes('protected narrative marker')))
 } finally { await rm(dir,{recursive:true,force:true}) }
})
test('audit rejects unallowlisted media even when renamed from an approved asset', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try {
  await copyFile('public/archive-mark.svg',join(dir,'renamed.svg'))
  assert((await audit(dir)).some(x=>x.includes('media path or content is not on the reviewed public allowlist')))
 } finally { await rm(dir,{recursive:true,force:true}) }
})
