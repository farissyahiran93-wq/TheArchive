import { expect,it } from 'vitest'
import { storyStorageKey,visibleStories } from './stories'

it('keeps Greyhaven V14 keys and separates accounts and titles',()=>{
  expect(storyStorageKey('primary','owner','greyhaven')).toBe('primary:owner')
  const keys = ['greyhaven','synthetic'].flatMap(id=>['a','b'].map(owner=>storyStorageKey('primary',owner,id)))
  expect(new Set(keys).size).toBe(4)
})

it('shows only registered games with a permitted catalog entry',()=>{
  const fixture = {id:'synthetic',status:'published',sort_order:0}
  expect(visibleStories([fixture])).toEqual([])
  expect(visibleStories([{...fixture,id:'greyhaven',status:'archived'}])).toEqual([])
  expect(visibleStories([fixture,{...fixture,id:'greyhaven'}]).map(item=>item.id)).toEqual(['greyhaven'])
})
