export function storyStorageKey(key:string, owner:string, story:string) {
  if (!owner || !/^[a-z][a-z0-9-]*$/.test(story)) throw Error('Invalid account or story')
  // An identical-looking legacy subject is never proof of a Firebase mapping.
  if(import.meta.env.VITE_BACKEND==='firebase')owner='firebase:'+import.meta.env.VITE_FIREBASE_PROJECT_ID+':'+owner
  // The V14 owner-only namespace belongs exclusively to Greyhaven.
  return story==='greyhaven' ? key+':'+owner : 'story:'+story+':'+key+':'+owner
}

