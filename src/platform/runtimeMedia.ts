import { useEffect, useState } from 'react'

let names: Record<string,string> = {}
let download: ((name:string)=>Promise<Blob>) | undefined

export function configureMedia(map:Record<string,string>, fetchMedia:(name:string)=>Promise<Blob>) {
  names = map
  download = fetchMedia
}

// Each mounted item owns its object URL. Signed URLs never enter saved state.
export function useRuntimeMedia(path?:string) {
  const [item,setItem] = useState<{path:string;src:string}>()
  useEffect(()=>{
    if (!download || !path) return
    const key = names[path.replace(/^\/media\//,'')]
    if (!key) return
    let active = true
    let url:string|undefined
    void download(key).then(blob=>{
      if (!active) return
      url = URL.createObjectURL(blob)
      setItem({path,src:url})
    }).catch(()=>{if(active)setItem({path,src:'data:,'})})
    return ()=>{
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  },[path])
  if (!download) return path
  return item && item.path===path ? item.src : undefined
}
