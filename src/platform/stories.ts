export interface Story {
  id: string
  slug: string
  title: string
  genre: string
  description: string
  cover: string
  status: 'draft' | 'coming-soon' | 'testing' | 'published' | 'archived'
  available: boolean
  order: number
  episodes: { number: number; scenes: number; free: boolean }[]
  contentVersion: string
  released?: string
}

export const greyhaven: Story = {
  id:'greyhaven', slug:'greyhaven', title:'Greyhaven',
  genre:'Interactive Detective Mystery',
  description:'Daniel Mercer is missing. His sister Sophie found your number in his contacts. Can you find out why?',
  cover:'/images/investigation-room-poster.jpg',
  status:'testing', available:true, order:1,
  episodes:Array.from({length:5},(_,index)=>({number:index+1,scenes:10,free:index===0})),
  contentVersion:'V13'
}

export const stories = [greyhaven]

export function visibleStories(catalog: readonly {id:string;status:string;sort_order:number}[]) {
  const records = new Map(catalog.map(item=>[item.id,item]))
  return stories.filter(story=>{
    const record = records.get(story.id)
    return story.available && record && ['testing','published'].includes(record.status)
      && ['testing','published'].includes(story.status)
  }).sort((a,b)=>(records.get(a.id)?.sort_order ?? a.order)-(records.get(b.id)?.sort_order ?? b.order))
}

export function storyStorageKey(key:string, owner:string, story:string) {
  if (!owner || !/^[a-z][a-z0-9-]*$/.test(story)) throw Error('Invalid account or story')
  // The V14 owner-only namespace belongs exclusively to Greyhaven.
  return story==='greyhaven' ? key+':'+owner : 'story:'+story+':'+key+':'+owner
}
