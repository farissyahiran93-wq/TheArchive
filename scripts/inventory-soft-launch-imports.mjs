import { readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve, extname } from 'node:path'
import ts from 'typescript'

// Conservative lexical graph: type-only edges are retained; nonliteral dynamic
// imports are listed as unresolved. This is a review aid, never an allowlist.
const root=process.cwd(), seen=new Map(), queue=[resolve('src/main.tsx')]
async function resolveLocal(from,specifier){
 const base=resolve(dirname(from),specifier)
 for(const suffix of ['', '.ts','.tsx','.js','.jsx','.mjs','.json','/index.ts','/index.tsx']){
  try { const file=base+suffix; await readFile(file); return file } catch { /* next candidate */ }
 }
 return undefined
}
while(queue.length){
 const file=queue.shift();if(seen.has(file))continue
 const rel=relative(root,file).replaceAll('\\','/')
 const code=await readFile(file,'utf8')
 const info=ts.preProcessFile(code,true,true)
 const edges=[],unresolved=[]
 for(const item of info.importedFiles){
  if(!item.fileName.startsWith('.'))continue
  const target=await resolveLocal(file,item.fileName)
  if(!target){unresolved.push(item.fileName);continue}
  const name=relative(root,target).replaceAll('\\','/')
  edges.push(name)
  if(/\.(?:ts|tsx|js|jsx|mjs)$/.test(extname(target)))queue.push(target)
 }
 const ast=ts.createSourceFile(file,code,ts.ScriptTarget.Latest,true)
 function visit(node){
  if(ts.isCallExpression(node)&&node.expression.kind===ts.SyntaxKind.ImportKeyword&&!ts.isStringLiteral(node.arguments[0]))unresolved.push('nonliteral dynamic import')
  ts.forEachChild(node,visit)
 }
 visit(ast)
 seen.set(file,{path:rel,imports:[...new Set(edges)].sort(),unresolved:[...new Set(unresolved)].sort()})
}
const modules=[...seen.values()].sort((a,b)=>a.path.localeCompare(b.path))
const later=modules.filter(x=>/\/(?:chapter[2-5]|chapter2|chapter3|chapter4|chapter5)/i.test(x.path)).map(x=>x.path)
await writeFile('docs/V12_IMPORT_GRAPH.json',JSON.stringify({status:'review-aid-not-complete-security-proof',entry:'src/main.tsx',moduleCount:modules.length,laterChapterNameMatches:later,modules},null,2)+'\n')
console.log(`Recorded ${modules.length} source modules; ${later.length} later-chapter named modules reachable. Review dynamic and indirect dependencies.`)
