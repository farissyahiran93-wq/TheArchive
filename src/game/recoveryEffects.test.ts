import { describe, expect, it } from 'vitest'
import { swapRecoveryBlocks, type RecoveryMission, type RecoveryResolutionStep } from './recoveryPuzzle'

const board=()=>Array.from({length:36},(_,i)=>(Math.floor(i/6)*2+i%6)%5)
const row=(p:number)=>Array.from({length:6},(_,x)=>Math.floor(p/6)*6+x)
const column=(p:number)=>Array.from({length:6},(_,y)=>y*6+p%6)
const area=(p:number,r:number)=>Array.from({length:36},(_,i)=>i).filter(i=>Math.abs(Math.floor(i/6)-Math.floor(p/6))<=r&&Math.abs(i%6-p%6)<=r)
const ordered=(cells:number[])=>[...new Set(cells)].sort((a,b)=>a-b)
function resolve(a:number,b:number,from=14,to=15){
 const tiles=board();tiles[from]=a;tiles[to]=b
 const p:RecoveryMission={board:tiles,seed:23,moves:10,recovered:0,target:1000,rules:'special-v11'}
 const trace:RecoveryResolutionStep[]=[]
 const result=swapRecoveryBlocks(p,from,to,trace)
 return {trace,result,tiles}
}
describe('V11 exact combination footprint',()=>{
 it('records gravity sources and spawned tiles matching each authoritative board',()=>{
  const {trace}=resolve(25,26)
  for(const step of trace){
   for(const move of step.falling){
    expect(step.cleared).not.toContain(move.from)
    expect(step.before[move.from]).toBe(move.tile)
    expect(step.after[move.to]).toBe(move.tile)
    expect(move.to%6).toBe(move.from%6)
    expect(move.to).toBeGreaterThan(move.from)
   }
   for(const spawn of step.spawned)expect(step.after[spawn.to]).toBe(spawn.tile)
   expect(step.spawned).toHaveLength(step.cleared.length)
  }
 })

 it.each([[5,10],[10,5],[5,5],[10,10]])('rocket + rocket %i/%i clears the destination row and column once',(a,b)=>{
  const {trace,result}=resolve(a,b)
  expect(trace[0].cleared).toEqual(ordered([...row(15),...column(15),14,15]))
  expect(trace[0].activated).toEqual([14,15])
  expect(result.recovered).toBe(trace.reduce((sum,step)=>sum+step.cleared.length,0))
 })
 it.each([[5,20],[10,20],[20,5],[20,10]])('rocket + bomb %i/%i clears three rows and columns',(a,b)=>{
  const {trace}=resolve(a,b)
  const expected=Array.from({length:36},(_,i)=>i).filter(i=>Math.abs(Math.floor(i/6)-2)<=1||Math.abs(i%6-3)<=1)
  expect(trace[0].cleared).toEqual(expected)
 })
 it.each([[14,15],[0,1],[34,35]])('bomb + bomb clips the 7x7 footprint at %i/%i',(from,to)=>{
  const {trace}=resolve(20,21,from,to)
  expect(trace[0].cleared).toEqual(ordered([...area(to,3),from,to]))
 })
 it('fish + fish clears three distinct objective tiles',()=>{
  const {trace}=resolve(15,16)
  expect(trace[0].cleared).toEqual([0,1,2,14,15])
 })
 it.each([[15,5],[5,15]])('fish + horizontal rocket targets the first available objective', (a,b)=>{
  const {trace}=resolve(a,b)
  expect(trace[0].cleared).toEqual(ordered([...row(0),14,15]))
 })
 it.each([[15,10],[10,15]])('fish + vertical rocket targets the first available objective', (a,b)=>{
  const {trace}=resolve(a,b)
  expect(trace[0].cleared).toEqual(ordered([...column(0),14,15]))
 })
 it.each([[15,20],[20,15]])('fish + bomb targets and clips the objective area', (a,b)=>{
  const {trace}=resolve(a,b)
  expect(trace[0].cleared).toEqual(ordered([...area(0,2),14,15]))
 })
 it('activates a struck special exactly once without double counting overlapping clears',()=>{
  const tiles=board();tiles[14]=5;tiles[15]=10;tiles[12]=20
  const state:RecoveryMission={board:tiles,seed:23,moves:10,recovered:0,target:1000,rules:'special-v11'}
  const trace:RecoveryResolutionStep[]=[]
  const next=swapRecoveryBlocks(state,14,15,trace)
  expect(trace[0].activated).toEqual([12,14,15])
  expect(trace[0].cleared).toEqual(ordered([...row(15),...column(15),...area(12,2)]))
  expect(next.recovered).toBe(trace.reduce((sum,step)=>sum+step.cleared.length,0))
 })
 it('does not overwrite an existing special when a core transforms its color',()=>{
  const tiles=board();tiles[14]=25;tiles[15]=5;tiles[0]=20
  const state:RecoveryMission={board:tiles,seed:23,moves:10,recovered:0,target:1000,rules:'special-v11'}
  const trace:RecoveryResolutionStep[]=[]
  swapRecoveryBlocks(state,14,15,trace)
  expect(trace[0].before[0]).toBe(20)
  expect(trace[0].activated).toContain(0)
 })
 it('core + ordinary tile clears exactly the chosen color',()=>{
  const {trace}=resolve(25,2)
  const swapped=board();swapped[14]=2;swapped[15]=25
  expect(trace[0].cleared).toEqual(ordered([...swapped.map((v,i)=>v%5===2?i:-1).filter(i=>i>=0),14,15]))
 })
 it('core + core clears every cell exactly once',()=>{
  const {trace}=resolve(25,26)
  expect(trace[0].cleared).toEqual(Array.from({length:36},(_,i)=>i))
  expect(trace[0].activated).toEqual([14,15])
 })
 it.each([[25,5],[5,25],[25,20],[20,25],[25,15],[15,25]])('core combination %i/%i affects exactly its selected-color targets and their effects',(a,b)=>{
  const {trace,tiles}=resolve(a,b)
  const targets=tiles.map((v,i)=>v%5===0&&i!==14&&i!==15?i:-1).filter(i=>i>=0)
  const effect=a===25?b:a
  const expected=new Set([14,15,...targets])
  if(effect===5)for(const target of targets)for(const cell of row(target))expected.add(cell)
  if(effect===20)for(const target of targets)for(const cell of area(target,2))expected.add(cell)
  if(effect===15)for(const _target of targets){const target=Array.from({length:36},(_,i)=>i).find(i=>!expected.has(i));if(target!==undefined)expected.add(target)}
  expect(trace[0].cleared).toEqual([...expected].sort((x,y)=>x-y))
 })
 it.each([[25,5],[5,25],[25,20],[20,25],[25,15],[15,25]])('core combination %i/%i consumes each activated special once',(a,b)=>{
  const {trace,result}=resolve(a,b)
  for(const step of trace){
   expect(new Set(step.cleared).size).toBe(step.cleared.length)
   expect(new Set(step.activated).size).toBe(step.activated.length)
   expect(step.after).toHaveLength(36)
   // Gravity preserves the order and identities of surviving tiles in each column.
   for(let x=0;x<6;x++){
    const survivors=Array.from({length:6},(_,y)=>y*6+x).filter(i=>!step.cleared.includes(i)).map(i=>step.before[i])
    const actual=Array.from({length:survivors.length},(_,i)=>step.after[(6-survivors.length+i)*6+x])
    expect(actual).toEqual(survivors)
   }
  }
  expect(result.recovered).toBe(trace.reduce((sum,step)=>sum+step.cleared.length,0))
 })
})
