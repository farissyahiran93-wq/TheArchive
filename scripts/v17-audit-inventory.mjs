// Local demo evidence is checked in separately. No build or audit writes these pins.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

export const extraInputs=[
 '.env.firebase.example','scripts/v17-audit-inventory.mjs','scripts/v17-audit.node.mjs',
 'scripts/v16-candidate-check.mjs','scripts/prepare-vercel-player.mjs',
 'scripts/v17-local.mjs','firestore.rules','firestore.indexes.json','firebase.json'
]
const additionalPublic=new Set([
 'src/platform/firebase.ts','src/platform/google.ts','src/platform/manifest.ts',
 'src/platform/storageKey.ts','src/platform/storyService.ts','src/platform/integrations.ts'
])
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
export function firebaseInventory(baseline){
 const review=JSON.parse(readFileSync(new URL('../docs/V17_PUBLIC_DEMO_INVENTORY.json',import.meta.url),'utf8'))
 if(review.scope!=='demo-thearchive'||review.base!==digest(baseline)||
    review.graph!=='4a682a905beb1507a8c288f4bfaecc439948ebcd417541c67d55f9a256008b04')
  throw Error('Unreviewed Firebase demo baseline or graph')
 const prior=JSON.parse(baseline)
 const entries=new Map(prior.entries.map(e=>[e.source,e]))
 if(entries.size!==prior.entries.length)throw Error('Duplicate baseline source')
 for(const [source,sha256] of Object.entries(review.inputs)){
  const existing=entries.get(source)
  const classification=existing?.classification??(additionalPublic.has(source)?'PUBLIC':
   extraInputs.includes(source)?'EXCLUDED':'PRIVATE')
  if(classification==='PUBLIC'&&!/^(?:src\/platform\/|src\/backend\/|src\/Account\.tsx$)/.test(source))
   throw Error('Unexpected public change '+source)
  entries.set(source,{source,sha256,classification})
 }
 // Retain every static asset, stylesheet, protected object and historical marker.
 // Replace only the JS chunks and their HTML entry point.
 const retained=prior.artifactEntries.filter(a=>a.path!=='index.html'&&!a.path.endsWith('.js'))
 const shell=Object.entries(review.shell).map(([path,sha256])=>({path,sha256,classification:'PUBLIC',review:'EXACT_SHELL_DIGEST'}))
 if(shell.length!==4||!review.shell['index.html']||!review.shell[review.entry])
  throw Error('Incomplete demo shell')
 const virtualModules=prior.virtualModules.map(v=>({...v,file:review.entry,sha256:review.shell[review.entry]}))
 return {...prior,version:'17-demo',graph:review.graph,entries:[...entries.values()],
  artifactEntries:[...retained,...shell],virtualModules,dependencies:review.dependencies}
}
