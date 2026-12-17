import { createHash } from 'node:crypto'

// Operator pins the exact export independently of Storage. Runtime packages are executable.
export function runtimeManifest(raw, pin) {
  if (typeof raw !== 'string' || createHash('sha256').update(raw).digest('hex') !== pin)
    throw Error('Unpinned runtime')
  const entries = JSON.parse(raw)
  const beds = {1:0,4:0}
  for (const [id,entry] of Object.entries(entries)) {
    if (/^runtime-[1-5]$/.test(id)) continue
    if (entry.story!=='greyhaven' || ![1,4].includes(entry.chapter) || entry.kind!=='audio' ||
        !/^[a-f0-9]{64}$/.test(entry.sha256) || entry.path!=='media/'+entry.sha256+'.mp3' ||
        id!=='runtime-'+entry.chapter+'-'+entry.sha256.slice(0,24)) throw Error('Invalid recording')
    beds[entry.chapter]++
  }
  if (beds[1]!==5 || beds[4]!==1) throw Error('Incomplete call media')
  for (let chapter=1; chapter<=5; chapter++) {
    const item = entries['runtime-'+chapter]
    if (item?.story !== 'greyhaven' || item.chapter !== chapter || item.kind !== 'runtime' ||
        !/^[a-f0-9]{64}$/.test(item.sha256) || item.path !== 'runtime/'+item.sha256+'.json')
      throw Error('Invalid runtime identity')
    Object.freeze(item)
  }
  return Object.freeze(entries)
}
