import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { relative, resolve, sep } from 'node:path'

// Candidates are conservative: naming alone never authorizes moving or deleting a file.
const sources = [
 'src/content/chapter2Warning.ts','src/content/chapter2Discussion.ts','src/content/chapter2Recovery.ts',
 'src/content/chapter2FinalActs.ts','src/content/campaignRecoveryDialogue.ts','src/content/recoveredAudio.ts',
 'src/game/chapter2Warning.ts','src/game/chapter2Discussion.ts','src/game/chapter2Recovery.ts','src/game/chapter2Finale.ts',
 'src/ui/Chapter2ActChat.tsx','src/ui/RecoveredAudioPlayer.tsx','src/content/storyPhotos.ts',
 'src/game/campaignRecovery.ts','src/game/chapter3.ts','src/game/store.ts','src/App.tsx',
]
const media = [
 ['public/media/audio/ch02_s19_recovered_audio_003_final_v2.mp3','chapter2-candidate'],
 ['public/media/chat/ch02_s12_noah_failed_coffee.png','chapter2-candidate'],
 ['public/media/chat/ch02_s16_ana_old_memory.png','shared-chapter2-chapter4'],
 ['public/media/chat/ch02_s16_noah_takeaway.png','chapter2-candidate'],
]
const entries=[]
for (const [name,classification] of [...sources.map(name=>[name,'source-review']),...media]) {
  const absolute=resolve(name)
  const rel=relative(process.cwd(),absolute)
  if (rel.startsWith(`..${sep}`) || rel==='..') throw Error('Path outside workspace')
  const bytes=await readFile(absolute)
  entries.push({path:rel.split(sep).join('/'),classification,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})
}
const inventory={version:1,status:'incomplete-review-required',note:'Candidates only; shared and dynamically referenced assets require review before upload or public removal.',entries}
const target=process.argv[2]
if (!target) throw Error('Provide an output path')
await writeFile(target,JSON.stringify(inventory,null,2)+'\n',{flag:'wx'})
console.log(`Inventoried ${entries.length} source/media candidates; no files were moved or uploaded.`)
