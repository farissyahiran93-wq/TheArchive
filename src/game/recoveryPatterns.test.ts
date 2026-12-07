import { describe, expect, it } from 'vitest'
import { classifyRecoveryMatches } from './recoveryPatterns'
import { recoveryMove, repairRecoveryBoard, restartRecoveryAfterTechnicalFailure, startRecoveryMission, swapRecoveryBlocks, type RecoveryMission } from './recoveryPuzzle'

const base=()=>Array.from({length:36},(_,i)=>(Math.floor(i/6)*2+i%6)%5)
const fixture=(indices:number[])=>{const board=base();for(const i of indices)board[i]=4;return board}

describe('V11 recovery patterns',()=>{
 it.each([
  ['horizontal rocket',[6,7,8,9],'horizontal'],
  ['vertical rocket',[2,8,14,20],'vertical'],
  ['horizontal core',[6,7,8,9,10],'core'],
  ['vertical core',[2,8,14,20,26],'core'],
  ['fish',[7,8,13,14],'fish'],
  ['L bomb',[6,12,18,19,20],'bomb'],
  ['T bomb',[7,8,9,14,20],'bomb'],
 ] as const)('classifies %s',(_,indices,special)=>{
  const pattern=classifyRecoveryMatches(fixture([...indices])).find(p=>indices.every(i=>p.cells.includes(i)))
  expect(pattern?.special).toBe(special)
 })
 it('does not generate initial matches and creates a playable deterministic board',()=>{
  for(let seed=1;seed<=30;seed++){
   const p=startRecoveryMission(seed,30,20,'special-v11')
   expect(classifyRecoveryMatches(p.board)).toEqual([])
   expect(recoveryMove(p.board,'special-v11')).toBeDefined()
   expect(p).toEqual(startRecoveryMission(seed,30,20,'special-v11'))
  }
 })
 it('keeps seeded games stable through cascades and JSON round trips',()=>{
  for(let seed=1;seed<=50;seed++){
   let state=startRecoveryMission(seed,1000,20,'special-v11')
   while(state.moves){
    const move=recoveryMove(state.board,'special-v11')
    expect(move,`seed ${seed}, moves ${state.moves}`).toBeDefined()
    const next=swapRecoveryBlocks(state,...move!)
    expect(next.moves).toBe(state.moves-1)
    expect(next.board.every(tile=>Number.isInteger(tile)&&tile>=0&&tile<30)).toBe(true)
    expect(classifyRecoveryMatches(next.board)).toEqual([])
    state=JSON.parse(JSON.stringify(next)) as RecoveryMission
   }
  }
 })
 it('reconstructs a playable board without deleting special tiles when shuffling is unavailable',()=>{
  const board=base();board[0]=5;board[30]=21
  const result=repairRecoveryBoard(board,123,{shuffleAttempts:0,rebuildAttempts:64})
  expect(result.status).toBe('repaired')
  expect(result.board[0]).toBe(5)
  expect(result.board[30]).toBe(21)
  expect(classifyRecoveryMatches(result.board)).toEqual([])
  expect(recoveryMove(result.board,'special-v11')).toBeDefined()
  expect(board[0]).toBe(5)
 })
 it('offers a technical restart without treating the broken board as a failed move',()=>{
  const board=base(), result=repairRecoveryBoard(board,99,{shuffleAttempts:0,rebuildAttempts:0})
  expect(result.status).toBe('restart-required')
  expect(result.board).toEqual(board)
  const broken:RecoveryMission={board,seed:result.seed,moves:7,recovered:8,target:30,rules:'special-v11',technicalRecovery:true}
  expect(swapRecoveryBlocks(broken,0,1)).toBe(broken)
  const reset=restartRecoveryAfterTechnicalFailure(broken,20)
  expect(reset.moves).toBe(20)
  expect(reset.recovered).toBe(0)
  expect(reset.technicalRecovery).toBeUndefined()
  expect(recoveryMove(reset.board,'special-v11')).toBeDefined()
  expect(restartRecoveryAfterTechnicalFailure(reset,20)).toBe(reset)
 })
 it('keeps invalid swaps free and consumes one move on a valid move',()=>{
  const p=startRecoveryMission(2,1000,20,'special-v11')
  expect(swapRecoveryBlocks(p,5,6)).toBe(p)
  const move=recoveryMove(p.board,'special-v11')!
  const next=swapRecoveryBlocks(p,...move)
  expect(next.moves).toBe(19)
  expect(next.recovered).toBeGreaterThanOrEqual(3)
  expect(next.board).toHaveLength(36)
 })
 it('creates a horizontal rocket from a real swap and preserves it through gravity',()=>{
  const board=base();for(const i of [6,7,8,15])board[i]=4;board[9]=1
  const p:RecoveryMission={board,seed:1,moves:10,recovered:0,target:1000,rules:'special-v11'}
  const next=swapRecoveryBlocks(p,9,15)
  expect(next.moves).toBe(9)
  expect(next.board).toContain(9)
 })
 it.each([
  ['rocket + rocket',5,10,11], ['rocket + bomb',5,20,21], ['bomb + bomb',20,21,25],
  ['fish + fish',15,16,5], ['fish + rocket',15,5,7], ['fish + bomb',15,20,10],
  ['core + rocket',25,5,5], ['core + bomb',25,20,5], ['core + fish',25,15,5], ['core + core',25,26,36],
 ] as const)('%s combines without a normal match',(_,a,b,min)=>{
  const board=base();board[14]=a;board[15]=b
  const p:RecoveryMission={board,seed:23,moves:10,recovered:0,target:1000,rules:'special-v11'}
  const next=swapRecoveryBlocks(p,14,15)
  expect(next).not.toBe(p)
  expect(next.moves).toBe(9)
  expect(next.recovered).toBeGreaterThanOrEqual(min)
  expect(next.board).toHaveLength(36)
  expect(JSON.parse(JSON.stringify(next))).toEqual(next)
 })
})
