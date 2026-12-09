import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, extname, join, relative } from 'node:path'

// Inventory evidence, not classification approval. References are lexical hints only:
// generated URLs, runtime concatenation and shared assets require manual review.
const contentExtensions=new Set(['.png','.jpg','.jpeg','.webp','.gif','.svg','.mp3','.m4a','.wav','.ogg','.mp4','.webm','.pdf','.vtt','.srt','.json','.zip','.gz','.br'])
async function files(dir) {
 const result=[]
 for (const item of await readdir(dir,{withFileTypes:true})) {
  const path=join(dir,item.name)
  if(item.isSymbolicLink()) throw Error(`Symlink requires review: ${path}`)
  if(item.isDirectory()) result.push(...await files(path))
  else if(item.isFile()) result.push(path)
 }
 return result
}
const [publicFiles,sourceFiles]=await Promise.all([files('public'),files('src')])
const inputs=[...publicFiles,...sourceFiles.filter(path=>contentExtensions.has(extname(path).toLowerCase()))].sort()
const textSources=await Promise.all(sourceFiles.filter(p=>/\.(ts|tsx|js|jsx|css|json)$/i.test(p)).map(async path=>({path,text:await readFile(path,'utf8')})))
const entries=[]
for(const path of inputs){
 const bytes=await readFile(path),name=basename(path)
 const references=textSources.filter(source=>source.text.includes(name)).map(source=>source.path.replaceAll('\\','/'))
 const normalized=relative('.',path).replaceAll('\\','/')
 const hint=normalized.match(/(?:^|\/)ch0?([1-5])(?:_|\/)/i)?.[1] ?? normalized.match(/(?:^|\/)chapter([1-5])(?:\/|[_-])/i)?.[1]
 entries.push({path:normalized,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),classification:'unclassified',nameHint:hint?`chapter-${hint}`:null,lexicalReferences:references})
}
const inventory={version:1,status:'incomplete-unreviewed',notes:['No asset is approved for public release by this inventory.','Lexical references and filename hints are incomplete and do not establish chapter ownership.','Review embedded metadata, variants and shared use before classification.'],entries}
await writeFile('docs/V12_MEDIA_INVENTORY.json',JSON.stringify(inventory,null,2)+'\n')
console.log(`Indexed ${entries.length} files; all remain unclassified pending review.`)
