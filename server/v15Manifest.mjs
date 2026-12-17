import {createHash} from 'node:crypto'

// Independent release pin, supplied only after the operator has reviewed the export.
export function loadPaidManifest(raw, pin) {
 if(typeof raw!=='string'||createHash('sha256').update(raw).digest('hex')!==pin)throw Error('Unpinned release')
 const entries=JSON.parse(raw)
 const chapters=new Set()
 const media=new Set()
 for(const [key,item] of Object.entries(entries)){
  const {story,chapter,kind,path,sha256}=item
  if(story!=='greyhaven'||![2,3,4,5].includes(chapter)||typeof sha256!=='string'||!/^[0-9a-f]{64}$/.test(sha256))throw Error('Invalid identity')
  if(kind==='story'&&key==='paid-'+chapter+'-narrative'&&path==='story/'+sha256+'.json')chapters.add(chapter)
  else if(kind==='media'&&new RegExp('^paid-'+chapter+'-[a-f0-9]{24}$').test(key)&&
    ['.mp3','.png','.mp4'].some(ext=>path==='media/'+sha256+ext))media.add(chapter)
  else throw Error('Invalid asset')
  Object.freeze(item)
 }
 if(chapters.size!==4||media.size!==4)throw Error('Missing chapter')
 return Object.freeze(entries)
}
