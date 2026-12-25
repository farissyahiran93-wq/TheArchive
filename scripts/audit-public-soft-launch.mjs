import { readdir, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { verifyBoundary } from './verify-v151.mjs'
import { firebaseInventory, extraInputs } from './v17-audit-inventory.mjs'
import { classifications, classifyReviewedArtifact, unauthorizedModules } from './v12-classification.mjs'

// Detection is a release gate, not proof that an incomplete inventory is safe.
export const markers = [
  'v14_qa_entry',
  'QA Testing Mode',
  'Play From This Chapter',
  'gh-qa-restart',
  'gh-qa-run',
  'gh-qa-chapter',
  '/owner-entry/',
  "But I can't stop thinking about that card.",
  'There may be another version.',
  'There might be something I should have told you earlier.',
  'That someone could change his work and he',
  'She had authority over the decision that led to the incident.',
  'The player’s starred entry appears in the later export and has no match in the readable earlier region.',
  'The partial recording mentions a verified copy and another one. The speakers are unidentified.',
  'I might check in with Lucas later. He knew Daniel well.',
  'TRACE · compared readable matching region; later starred entry has no match in the earlier fragment',
  'Earlier Contact Export fragment',
  'Locked Previous Revision',
  'Adrian Ellis',
  "GH-PN-BOX-03 must contain June Ellis",
  'Reader: originating one-use request session only',
  'The evidence supports negligence and concealment. It doesn’t establish that Vivian intended June to die.',
  'The evidence suggests they wanted to know what Daniel had preserved and who had a copy.',
]
const media = /(?:^|\/)(?:ch0[2-5]_s\d+|chapter[2-5](?:\/|[_-]))/i
const lucideModule = /(?:^|\/)node_modules\/lucide-react\//
export function verifyLucideModules(modules, sourceHashes, family, installed, locked) {
  if (!modules.length) return []
  if (family?.name !== 'lucide-react' || installed?.name !== family.name ||
      installed.version !== family.installedVersion || locked?.version !== family.lockVersion ||
      locked.version !== installed.version || !locked.integrity || locked.integrity !== family.lockfileIntegrity)
    return modules.map(path => `${path}: Lucide package version or lockfile integrity differs from review`)
  const approvedEntries = family.representedFiles.filter(entry => entry.auditApproval === 'EXACT_SHA256')
  const approved = new Map(approvedEntries.map(entry => [entry.path, entry.sha256]))
  if (approved.size !== approvedEntries.length) return ['Duplicate Lucide file approvals']
  return modules.filter(path => {
    const hash = approved.get(path)
    return !/^node_modules\/lucide-react\/dist\/esm\/[\w./-]+\.mjs$/.test(path) || path.split('/').includes('..') ||
      !/^[a-f0-9]{64}$/.test(hash ?? '') || !Object.hasOwn(sourceHashes, path) || sourceHashes[path] !== hash
  }).map(path => `${path}: unauthorized or unclassified Lucide module`)
}

export function incompleteInventory(entries) {
  return entries.some(entry=>entry.classification==='UNCLASSIFIED')
}

export async function audit(directory, firebaseDemo=false) {
  const root = resolve(directory)
  const failures = []
  // Even when copied or renamed, known later-chapter assets remain forbidden.
  // Filename hints are only candidates; unresolved inventory still fails below.
  const inventory = JSON.parse(await readFile(new URL('../docs/V12_MEDIA_INVENTORY.json', import.meta.url), 'utf8'))
  if (!Array.isArray(inventory.entries)) throw new Error('Media inventory is invalid')
  const baseline = await readFile(new URL('../docs/V15_1_INVENTORY.json', import.meta.url))
  const contentInventory = firebaseDemo ? firebaseInventory(baseline) : JSON.parse(baseline)
  if (!Array.isArray(contentInventory.entries)) throw new Error('Content inventory is invalid')
  const knownSources = new Map(contentInventory.entries.map(entry => [entry.source, entry.sha256]))
  if(knownSources.size!==contentInventory.entries.length)failures.push('Duplicate content inventory paths')
  if(contentInventory.entries.some(entry=>!classifications.has(entry.classification)))failures.push('Invalid content inventory classification')
  const seenSources = new Set()
  async function checkSourceInventory(dir) {
    for (const entry of await readdir(dir,{withFileTypes:true})) {
      const path=join(dir,entry.name)
      if(entry.isSymbolicLink()){failures.push(`${path}: source symlink requires review`);continue}
      if(entry.isDirectory()){await checkSourceInventory(path);continue}
      const name=relative(process.cwd(),path).replaceAll('\\','/')
      seenSources.add(name)
      const hash=createHash('sha256').update(await readFile(path)).digest('hex')
      if(knownSources.get(name)!==hash)failures.push(`${name}: missing or changed in content inventory`)
    }
  }
  await Promise.all(['src','public','api','server','docs/sources','docs/narrative'].map(dir=>checkSourceInventory(resolve(dir))))
  for(const name of ['index.html','vite.config.ts','package.json','package-lock.json','tsconfig.json','tsconfig.app.json','tsconfig.node.json','scripts/audit-public-soft-launch.mjs','scripts/inventory-v12-content.mjs','scripts/v12-classification.mjs','scripts/v12-private-module-graph.mjs','scripts/report-v12-content.mjs','scripts/inventory-v151.mjs','scripts/package-v15-private.mjs','scripts/package-v151.mjs','scripts/verify-v151.mjs','scripts/v151-historical-fingerprints.json']){
    seenSources.add(name)
    const hash=createHash('sha256').update(await readFile(name)).digest('hex')
    if(knownSources.get(name)!==hash)failures.push(`${name}: missing or changed in content inventory`)
  }
  if(firebaseDemo)for(const name of extraInputs){
    seenSources.add(name)
    const hash=createHash('sha256').update(await readFile(name)).digest('hex')
    if(knownSources.get(name)!==hash)failures.push(name+': unreviewed V17 build input')
  }
  for(const name of knownSources.keys())if(!seenSources.has(name))failures.push(`${name}: inventoried source is missing`)
  if(incompleteInventory(contentInventory.entries))failures.push('Content inventory contains unclassified entries')
  if(!Array.isArray(contentInventory.artifactEntries))failures.push('Public artifact inventory is missing')
  else if(contentInventory.artifactEntries.some(entry=>!['PUBLIC','SHARED'].includes(entry.classification)))failures.push('Public artifact inventory contains unauthorized, invalid or unclassified entries')
  const artifactInventory=new Map((contentInventory.artifactEntries??[]).map(entry=>[entry.path,entry]))
  if(artifactInventory.size!==(contentInventory.artifactEntries??[]).length)failures.push('Duplicate public artifact inventory paths')
  const seenArtifacts=new Set()
  const graphChunks=new Set()
  const outputHashes=new Set(), publicText=[]
  let shellGraph
  try {
    const privateGraph=JSON.parse(await readFile('artifacts/v12-inventory/private-module-graph.json','utf8'))
    for(const entry of contentInventory.entries.filter(entry=>entry.source.startsWith('src/')&&entry.classification==='SHARED')){
      if(!privateGraph.modules?.includes(entry.source)||privateGraph.sourceHashes?.[entry.source]!==entry.sha256)failures.push(`${entry.source}: shared classification lacks matching private graph evidence`)
    }
  } catch { failures.push('Private module graph missing or invalid') }
  try {
    const graph=JSON.parse(await readFile(firebaseDemo?'dist-ssr/v17-inventory/public-module-graph.json':'artifacts/v151-inventory/public-module-graph.json','utf8'))
    shellGraph=graph
    if(graph.version!==3 || !Array.isArray(graph.chunks)||!graph.chunks.length)throw new Error('invalid graph')
    const emittedLucide = new Set()
    for(const chunk of graph.chunks){
      if(!chunk.file || chunk.file.includes('..') || !Array.isArray(chunk.modules) || !Array.isArray(chunk.lucideModules))throw new Error('invalid graph chunk')
      if(graphChunks.has(chunk.file))throw new Error('duplicate graph chunk')
      graphChunks.add(chunk.file)
      const digest=createHash('sha256').update(await readFile(join(root,chunk.file))).digest('hex')
      if(digest!==chunk.sha256)failures.push(`${chunk.file}: public module graph does not match artifact`)
      const virtual=(contentInventory.virtualModules??[]).filter(x=>x.source.startsWith('\0')&&x.file===chunk.file&&x.sha256===digest&&x.hashScope==='emitted containing chunk')
      for(const source of unauthorizedModules(chunk.modules,[...contentInventory.entries,...virtual]))failures.push(`${source}: unauthorized or unclassified public module`)
      for(const path of chunk.lucideModules) emittedLucide.add(path)
    }
    const observedLucide = Object.keys(graph.importers).filter(path => lucideModule.test(path))
    if (observedLucide.length !== emittedLucide.size || observedLucide.some(path => !emittedLucide.has(path)))
      failures.push('Lucide chunk membership does not match resolved module provenance')
    if (emittedLucide.size) {
      const [review, installed, lock] = await Promise.all([
        readFile('docs/V13_PUBLIC_DEPENDENCY_REVIEW.json','utf8').then(JSON.parse),
        readFile('node_modules/lucide-react/package.json','utf8').then(JSON.parse),
        readFile('package-lock.json','utf8').then(JSON.parse),
      ])
      const family = review.thirdPartyFamilyProvenance.find(entry => entry.name === 'lucide-react')
      failures.push(...verifyLucideModules([...emittedLucide],graph.lucideSourceHashes,family,installed,lock.packages['node_modules/lucide-react']))
    }
  } catch { failures.push('Public module graph missing, invalid, or does not match this artifact') }
  const restrictedHashes = new Set(inventory.entries.filter(entry => /^chapter-[2-5]$/.test(entry.nameHint ?? '')).map(entry => entry.sha256))
  if(firebaseDemo)for(const row of contentInventory.entries){
    if(row.classification==='PRIVATE')restrictedHashes.add(row.sha256)
  }
  const approvedMedia = new Map(inventory.entries
    .filter(entry => ['COMMON_PUBLIC', 'CHAPTER_01_PUBLIC'].includes(entry.classification) && entry.path?.startsWith('public/'))
    .map(entry => [entry.path.slice('public/'.length), entry.sha256]))
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name)
      const name = relative(root, path).replaceAll('\\', '/')
      if (entry.isSymbolicLink()) { failures.push(`${name}: symbolic link requires review`); continue }
      if (entry.isDirectory()) { await visit(path); continue }
      seenArtifacts.add(name)
      if (/\.map$/i.test(name)) failures.push(`${name}: source map`)
      if (/\.(?:js|mjs|cjs)$/i.test(name) && !graphChunks.has(name)) failures.push(`${name}: JavaScript artifact absent from public module graph`)
      if (/\.(?:zip|gz|br|tgz|tar|7z|rar)$/i.test(name)) failures.push(`${name}: compressed artifact requires inspection`)
      if (media.test(name)) failures.push(`${name}: later-chapter media`)
      const bytes = await readFile(path)
      const digest = createHash('sha256').update(bytes).digest('hex')
      outputHashes.add(digest)
      if(artifactInventory.get(name)?.sha256!==digest)failures.push(`${name}: missing or changed in public artifact inventory`)
      if(artifactInventory.get(name)?.review==='DUAL_BUILD_ARTIFACT'){
        let privateHash
        try{privateHash=createHash('sha256').update(await readFile(resolve('dist-ssr/private-full-game',name))).digest('hex')}catch{/* Missing private build is a failed verification. */}
        if(!classifyReviewedArtifact(name,digest,privateHash))failures.push(`${name}: shared artifact lacks matching private build evidence`)
      }
      if (restrictedHashes.has(digest)) failures.push(`${name}: matches later-chapter media fingerprint`)
      if (/\.(?:png|jpe?g|webp|gif|svg|mp3|wav|ogg|m4a|aac|mp4|webm|mov)$/i.test(name) && approvedMedia.get(name) !== digest)
        failures.push(`${name}: media path or content is not on the reviewed public allowlist`)
      if (/\.(?:js|mjs|cjs|html|json|css|txt|svg)$/i.test(name)) {
        const data = bytes.toString('utf8')
        publicText.push(data)
        if(/-----BEGIN (?:RSA |EC |ENCRYPTED )?PRIVATE KEY-----|FIREBASE_SERVICE_ACCOUNT_JSON|firebase-admin|adminAuditLogs|v16_(?:console|decide|manage)|SUPABASE_SECRET_KEY/.test(data))
          failures.push(name+': privileged backend material')
        if (/sourceMappingURL\s*=\s*data:/i.test(data)) failures.push(`${name}: inline source map`)
        if (/\/media\/chapter-0[2-5]-cover\./i.test(data)) failures.push(`${name}: restricted later-episode cover reference`)
        if (/\/(?:media|videos)\/(?:[^\s"'\x60/]+\/)*ch0[2-5]_s\d+[^\s"'\x60]*\.(?:png|jpe?g|webp|mp3|wav|ogg|m4a|mp4|webm)\b/i.test(data))
          failures.push(`${name}: restricted later-episode media reference`)
        if (/START EPISODE 0[2-5] · PRIVATE QA|TA-V13-EP02-PRIVATE-START/i.test(data)) failures.push(`${name}: private QA entry marker`)
        if (data.includes('greyhaven-admin-auth')) failures.push(`${name}: private administration marker`)
        if (/This is a development conversation|Open Test channel conversation/i.test(data))
          failures.push(`${name}: development conversation marker`)
        if (/\/media\/chat\/recovered-(?:maya-dinner|sophie-selfie)\.png\b/i.test(data))
          failures.push(`${name}: historical recovered-photo reference`)
        for (const marker of markers) if (data.includes(marker)) failures.push(`${name}: protected narrative marker`)
        if (/chapter2-narrative-candidate/i.test(data)) failures.push(`${name}: protected package reference`)
        if (/sb_secret_[A-Za-z0-9_-]{16,}/.test(data)) failures.push(`${name}: privileged key pattern`)
        // Inspect payloads only; never print token values in audit output.
        for (const token of data.match(/eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g) ?? []) {
          try {
            const payload=JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8'))
            if (payload.role === 'service_role') failures.push(`${name}: privileged JWT`)
          } catch { /* Not a parseable JWT. */ }
        }
      }
    }
  }
  await visit(root)
  if (!seenArtifacts.size || !artifactInventory.size || seenArtifacts.size!==artifactInventory.size)
    failures.push('Public artifact inventory is empty or has a different file count')
  for(const name of artifactInventory.keys())if(!seenArtifacts.has(name))failures.push(`${name}: inventoried public artifact is missing`)
  try {
    failures.push(...verifyBoundary(contentInventory,shellGraph,publicText,outputHashes,firebaseDemo))
  } catch (error) { failures.push('Unable to verify protected inventory and dependency graph: '+error.message) }
  return failures
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const directory = process.argv[2]
  if (!directory) { console.error('Usage: node scripts/audit-public-soft-launch.mjs <artifact-directory>'); process.exitCode = 2 }
  else {
    try {
      const demo=process.argv.includes('--firebase-demo')||process.env.VITE_BACKEND==='firebase'
      const failures = await audit(directory,demo)
      if (failures.length) { console.error('PUBLIC RELEASE AUDIT FAILED:\n' + failures.join('\n')); process.exitCode = 1 }
      else console.log(demo?'V17 public release audit passed for the pinned local Firebase demo only':'Public release audit passed')
    } catch (error) { console.error('Public release audit could not inspect artifacts:', error.message); process.exitCode = 1 }
  }
}
