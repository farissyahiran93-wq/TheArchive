import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { copyFile, mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { audit } from './audit-public-soft-launch.mjs'

test('audit rejects protected narrative, media and source maps', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try {
  await mkdir(join(dir,'assets'))
  await writeFile(join(dir,'assets','app.js'),'There may be another version. sb_secret_'+'A'.repeat(20))
  await writeFile(join(dir,'assets','app.js.MAP'),'{}')
  await writeFile(join(dir,'assets','bundle.js.gz'),'compressed')
  await writeFile(join(dir,'assets','ch02_s12_photo.png'),'image')
  await copyFile('public/media/chat/ch02_s12_noah_failed_coffee.png',join(dir,'assets','renamed.png'))
  const result=await audit(dir)
  assert(result.some(x=>x.includes('protected narrative')))
  assert(result.some(x=>x.includes('privileged key pattern')))
  assert(result.some(x=>x.includes('source map')))
  assert(result.some(x=>x.includes('compressed artifact')))
  assert(result.some(x=>x.includes('later-chapter media')))
  assert(result.some(x=>x.includes('media fingerprint')))
  assert(result.some(x=>x.includes('inventory')))
 } finally { await rm(dir,{recursive:true,force:true}) }
})
test('an empty directory cannot pass without a reviewed complete inventory', async () => {
 const dir=await mkdtemp(join(tmpdir(),'archive-audit-'))
 try { assert((await audit(dir)).some(x=>x.includes('inventory'))) }
 finally { await rm(dir,{recursive:true,force:true}) }
})
