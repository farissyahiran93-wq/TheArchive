import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { relative } from 'node:path'

// Read-only in-memory build: capture the private runtime module graph without
// publishing artifacts or copying private media to a new output directory.
await build({
 configFile:'vite.config.ts',configLoader:'native',mode:'production',logLevel:'error',
 build:{write:false,copyPublicDir:false},
 plugins:[{name:'v12-private-inventory-graph',generateBundle(_options,bundle){
  const modules=new Set()
  for(const output of Object.values(bundle))if(output.type==='chunk')for(const id of Object.keys(output.modules)){
   const path=relative(process.cwd(),id.split('?')[0]).replaceAll('\\','/')
   if(path.startsWith('src/'))modules.add(path)
  }
  this.emitFile({type:'asset',fileName:'v12-private-graph.json',source:JSON.stringify({version:1,modules:[...modules].sort()})})
 }}],
}).then(async result=>{
 const outputs=Array.isArray(result)?result:[result]
 const file=outputs.flatMap(item=>item.output).find(item=>item.type==='asset'&&item.fileName==='v12-private-graph.json')
 if(!file||file.type!=='asset')throw new Error('Private graph missing')
 const graph=JSON.parse(String(file.source))
 graph.sourceHashes=Object.fromEntries(await Promise.all(graph.modules.map(async path=>[path,createHash('sha256').update(await readFile(path)).digest('hex')])))
 await mkdir('artifacts/v12-inventory',{recursive:true})
 await writeFile('artifacts/v12-inventory/private-module-graph.json',JSON.stringify(graph,null,2)+'\n')
})
