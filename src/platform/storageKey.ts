export function storyStorageKey(key:string, owner:string, story:string) {
  if (!owner || !/^[a-z][a-z0-9-]*$/.test(story)) throw Error('Invalid account or story')
  // The V14 owner-only namespace belongs exclusively to Greyhaven.
  return story==='greyhaven' ? key+':'+owner : 'story:'+story+':'+key+':'+owner
}

