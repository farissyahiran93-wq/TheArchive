import { createServer } from 'vite'
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve, join, relative, isAbsolute, sep } from 'node:path'
const out = process.argv[2]
if (!out) throw Error('Specify a private output directory outside public/ and dist/')
const output=resolve(out), root=resolve('.')
const inside = (parent, child) => { const path=relative(parent,child); return path==='' || (!path.startsWith(`..${sep}`) && path!=='..' && !isAbsolute(path)) }
if (inside(root,output)) throw Error('Output must be outside the repository')
const vite=await createServer({configFile:resolve('vite.config.ts'),server:{middlewareMode:true},appType:'custom'})
try {
 const files=['chapter2Warning','chapter2Discussion','chapter2Recovery','chapter2FinalActs','recoveredAudio']
 const sections={}
 for (const name of files) {
  const mod=await vite.ssrLoadModule(`/src/content/${name}.ts`)
  sections[name]=Object.fromEntries(Object.entries(mod).filter(([,value])=>typeof value!=='function'))
 }
 const metadata=await vite.ssrLoadModule('/src/content/masterChapterMetadata.ts')
 sections.chapterMetadata=metadata.masterChapterMetadata.find(chapter=>chapter.number===2)
 const bytes=Buffer.from(JSON.stringify({version:1,chapter:2,sections}))
 await mkdir(output,{recursive:true})
 await writeFile(join(output,'chapter2-narrative-candidate.json'),bytes,{flag:'wx'})
 console.log(`Created candidate with ${files.length} source modules and chapter metadata; ${bytes.length} bytes; SHA-256 ${createHash('sha256').update(bytes).digest('hex')}. It is incomplete and must not be uploaded or published as a complete chapter.`)
} finally {await vite.close()}


