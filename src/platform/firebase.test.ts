import {it,expect,vi} from 'vitest'
import {storyStorageKey} from './storageKey'
import {masterChapterMetadata} from '../content/masterChapterMetadata'
import {checkpointPosition} from './firebase'

it('separates legacy, demo and Firebase local journals even for the same subject',()=>{
 try{
  const key=()=>storyStorageKey('journal','same','greyhaven')
  vi.stubEnv('VITE_BACKEND','supabase')
  expect(key()).toBe('journal:same')
  vi.stubEnv('VITE_BACKEND','firebase')
  vi.stubEnv('VITE_FIREBASE_PROJECT_ID','demo-thearchive')
  expect(key()).toBe('journal:firebase:demo-thearchive:same')
  vi.stubEnv('VITE_FIREBASE_PROJECT_ID','thearchive-ad91f')
  expect(key()).toBe('journal:firebase:thearchive-ad91f:same')
 }finally{vi.unstubAllEnvs()}
})

// Check only the transport's position hint. These synthetic fragments never enter a save.
function fields(n:number){
 if(n<=3)return {prologue:{scene01:n===1?{}:n===2?{groupScript:{}}:{privateScene03:{}}}}
 if(n<=10)return {['masterScene'+String(n).padStart(2,'0')]:{}}
 if(n===11)return {chapter2Warning:{}}
 if(n<=13)return {chapter2Discussion:{lucas:n===13?{}:undefined}}
 if(n<=15)return {chapter2Recovery:{scene:n}}
 if(n<=20)return {chapter2Finale:{scene:n}}
 return {['chapter'+Math.ceil(n/10)]:{scene:n}}
}
it('maps all fifty Greyhaven scene positions to their original episode without changing the save',()=>{
 expect(masterChapterMetadata).toHaveLength(5)
 const snapshot:Record<string,unknown>={}
 const numbers:number[]=[]
 for(const episode of masterChapterMetadata){
  expect(episode.scenes).toHaveLength(10)
  for(const scene of episode.scenes){
   const number=(episode.number-1)*10+scene.number
   numbers.push(number)
   Object.assign(snapshot,fields(number))
   const original=structuredClone(snapshot)
   expect(checkpointPosition(snapshot)).toEqual({episode:episode.number,scene:number})
   expect(snapshot).toEqual(original)
  }
 }
 expect(numbers).toEqual(Array.from({length:50},(_,i)=>i+1))
})
