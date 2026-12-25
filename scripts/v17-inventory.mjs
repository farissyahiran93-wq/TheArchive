import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
const tracked=execFileSync('git',['ls-files','-z','--','src','scripts','tests','supabase','api','server','.github','vercel.json','package.json','package-lock.json','playwright.config.ts','.env.example'],{encoding:'utf8',maxBuffer:8e6}).split('\0').filter(Boolean)
const references=[],variables=new Set(),functions=new Set()
for(const file of tracked){
 if(!/\.(tsx?|jsx?|mjs|ps1|json|sql|toml|yml|example)$/.test(file))continue
 const body=readFileSync(file,'utf8')
 if(!/supabase|\bv1[2-6]1?_\w+|greyhaven-google-v14|chapter-0[1-5]\//i.test(body)&&!file.startsWith('supabase/'))continue
 references.push(file)
 for(const [name] of body.matchAll(/\b[A-Z0-9_]*SUPABASE_[A-Z0-9_]+\b/g))variables.add(name)
 if(file.startsWith('supabase/migrations'))for(const [,name] of body.matchAll(/create\s+(?:or replace\s+)?function\s+public\.(\w+)/gi))functions.add(name)
}
writeFileSync('docs/V17_DEPENDENCIES.json',JSON.stringify({scope:'Tracked application, SQL, server, test and deployment references. No environment values.',references,variables:[...variables].sort(),sqlFunctions:[...functions].sort()},null,2)+'\n')
console.log(references.length,'files',functions.size,'SQL functions')
