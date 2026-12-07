import { classifyRecoveryMatches, type RecoverySpecial } from './recoveryPatterns'
const width = 6
const cells = width * width
const kinds = 5

export type RecoveryResolutionStep = { before: number[]; cleared: number[]; activated: number[]; after: number[]; falling: { from: number; to: number; tile: number }[]; spawned: { to: number; tile: number }[] }

export type RecoveryMission = {
  board: number[]
  seed: number
  moves: number
  recovered: number
  target: number
  rules?: 'special-v11'
  technicalRecovery?: true
}

function random(seed: number) {
  return (Math.imul(seed, 1664525) + 1013904223) >>> 0
}

function matches(board: number[]) {
  const matched = new Set<number>()
  for (let row = 0; row < width; row++) {
    for (let col = 0; col < width; col++) {
      const cell = row * width + col
      for (const [step, available] of [[1, width - col], [width, width - row]]) {
        if (available >= 3 && board[cell] === board[cell + step] && board[cell] === board[cell + 2 * step]) {
          matched.add(cell)
          matched.add(cell + step)
          matched.add(cell + 2 * step)
        }
      }
    }
  }
  return matched
}

function swap(board: number[], from: number, to: number) {
  const next = board.slice()
  next[from] = board[to]
  next[to] = board[from]
  return next
}

export function recoveryMove(board: number[], rules?: RecoveryMission['rules']) {
  for (let from = 0; from < cells; from++) {
    for (const to of [from % width === width - 1 ? cells : from + 1, from + width]) {
      if (to < cells && (rules === 'special-v11' ? specialSwapValid(board,from,to) : board[from] !== board[to] && matches(swap(board, from, to)).size > 0)) return [from, to] as const
    }
  }
}

function fill(seed: number, rules?: RecoveryMission['rules']) {
  for (let attempt=0;attempt<256;attempt++) {
    const board: number[] = []
    for (let cell = 0; cell < cells; cell++) {
      const choices = Array.from({ length: kinds }, (_, index) => index).filter(kind =>
        !(cell % width >= 2 && board[cell - 1] === kind && board[cell - 2] === kind) &&
        !(cell >= width * 2 && board[cell - width] === kind && board[cell - width * 2] === kind) &&
        !(rules === 'special-v11' && cell % width > 0 && cell >= width && board[cell-1] === kind && board[cell-width] === kind && board[cell-width-1] === kind))
      seed = random(seed)
      board.push(choices[(seed >>> 8) % choices.length])
    }
    if (recoveryMove(board,rules)) return { board, seed }
  }
  // A prevalidated board bounds generation even if the PRNG repeatedly fails.
  return {board:[0,3,2,3,1,4,0,0,3,3,0,3,2,1,4,0,3,0,3,4,0,3,0,0,0,0,3,1,0,3,0,2,4,0,2,0],seed}
}

export function startRecoveryMission(seed: number, target: number, moves: number, rules?: RecoveryMission['rules']): RecoveryMission {
  return { ...fill(seed,rules), target, moves, recovered: 0, ...(rules ? {rules} : {}) }
}

export function swapRecoveryBlocks(mission: RecoveryMission, from: number, to: number, trace?: RecoveryResolutionStep[]): RecoveryMission {
  if (mission.technicalRecovery || mission.moves <= 0 || mission.recovered >= mission.target ||
    !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= cells || to >= cells ||
    Math.abs(Math.floor(from / width) - Math.floor(to / width)) + Math.abs(from % width - to % width) !== 1) return mission
  if(mission.rules === 'special-v11') return swapSpecialRecovery(mission,from,to,trace)
  let board = swap(mission.board, from, to)
  let matched = matches(board)
  if (!matched.size) return mission

  let seed = mission.seed
  let recovered = mission.recovered
  while (matched.size) {
    recovered += matched.size
    for (let col = 0; col < width; col++) {
      let destination = (width - 1) * width + col
      for (let cell = destination; cell >= 0; cell -= width) {
        if (!matched.has(cell)) {
          board[destination] = board[cell]
          destination -= width
        }
      }
      for (; destination >= 0; destination -= width) {
        seed = random(seed)
        board[destination] = (seed >>> 8) % kinds
      }
    }
    matched = matches(board)
  }

  const moves = mission.moves - 1
  if (moves > 0 && recovered < mission.target && !recoveryMove(board)) {
    const next = fill(seed)
    board = next.board
    seed = next.seed
  }
  return { ...mission, board, seed, recovered, moves }
}


// Encoded values retain their color modulo five, while the quotient identifies a special.
const specialTypes:RecoverySpecial[]=['horizontal','vertical','fish','bomb','core']
export const recoverySpecial=(tile:number):RecoverySpecial|undefined=>specialTypes[Math.floor(tile/5)-1]
const encoded=(color:number,special:RecoverySpecial)=>color%5+(specialTypes.indexOf(special)+1)*5
function specialSwapValid(board:number[],from:number,to:number) {
 const a=recoverySpecial(board[from]),b=recoverySpecial(board[to])
 return !!(a&&b||a==='core'||b==='core'||classifyRecoveryMatches(swap(board,from,to)).some(pattern=>pattern.cells.includes(from)||pattern.cells.includes(to)))
}
function area(center:number,radius:number) {
 const row=Math.floor(center/width),col=center%width,result:number[]=[]
 for(let y=Math.max(0,row-radius);y<=Math.min(width-1,row+radius);y++)
  for(let x=Math.max(0,col-radius);x<=Math.min(width-1,col+radius);x++)result.push(y*width+x)
 return result
}
function lines(center:number,thickness=0) {
 const row=Math.floor(center/width),col=center%width,result:number[]=[]
 for(let cell=0;cell<cells;cell++)if(Math.abs(Math.floor(cell/width)-row)<=thickness||Math.abs(cell%width-col)<=thickness)result.push(cell)
 return result
}
function fishTarget(board:number[], excluded:Set<number>) {
 // Current V11 preview objective counts cleared fragments; any surviving tile contributes.
 return board.findIndex((_,index)=>!excluded.has(index))
}
export type RecoveryBoost =
 | { kind: 'hammer' | 'charge'; cell: number }
 | { kind: 'freeSwap'; from: number; to: number }
 | { kind: 'shuffle' | 'moves' }

export function boostRecovery(mission: RecoveryMission, boost: RecoveryBoost): RecoveryMission {
 if(mission.rules!=='special-v11'||mission.technicalRecovery||mission.recovered>=mission.target||mission.moves<=0)return mission
 if(boost.kind==='moves')return mission.moves<=21?{...mission,moves:mission.moves+5}:mission
 if(boost.kind==='shuffle'){
  const repaired=repairRecoveryBoard(mission.board,mission.seed,{shuffleAttempts:128,rebuildAttempts:0})
  return repaired.status==='repaired'&&repaired.board.some((tile,i)=>tile!==mission.board[i])?{...mission,board:repaired.board,seed:repaired.seed}:mission
 }
 if(boost.kind==='freeSwap'){
  const {from,to}=boost
  if(![from,to].every(validCell)||Math.abs(Math.floor(from/6)-Math.floor(to/6))+Math.abs(from%6-to%6)!==1||mission.board[from]===mission.board[to])return mission
  return swapSpecialRecovery(mission,from,to,undefined,{free:true})
 }
 if('cell' in boost&&validCell(boost.cell))return swapSpecialRecovery(mission,0,0,undefined,{clear:recoveryBoostFootprint(boost.kind,boost.cell)})
 return mission
}

const validCell=(cell:number)=>Number.isInteger(cell)&&cell>=0&&cell<cells

function swapSpecialRecovery(mission:RecoveryMission,from:number,to:number,trace?:RecoveryResolutionStep[],boost?:{free?:true;clear?:number[]}):RecoveryMission {
 if(!boost&&!specialSwapValid(mission.board,from,to))return mission
 let board=boost?.clear?mission.board.slice():swap(mission.board,from,to),seed=mission.seed,recovered=mission.recovered
 const initialA=recoverySpecial(board[from]),initialB=recoverySpecial(board[to])
 let first=true
 for(;;) {
  const patterns=classifyRecoveryMatches(board,first?to:undefined)
  const clearing=new Set<number>(),protectedCells=new Set<number>()
  const queued:number[]=[],activated=new Set<number>()
  const enqueue=(cell:number)=>{if(cell>=0&&cell<cells){clearing.add(cell);if(recoverySpecial(board[cell])&&!activated.has(cell))queued.push(cell)}}
  const enqueueMany=(items:number[])=>items.forEach(enqueue)
  if(first&&boost?.clear)enqueueMany(boost.clear)
  else if(first&&(initialA&&initialB||initialA==='core'||initialB==='core')) {
   const a=initialA,b=initialB
   // Combination consumes both specials once and enqueues all affected specials.
   if(a)activated.add(from);if(b)activated.add(to)
   clearing.add(from);clearing.add(to)
   if(a==='core'&&b==='core')enqueueMany(Array.from({length:cells},(_,i)=>i))
   else if(a==='core'||b==='core') {
    const core=a==='core'?from:to, other=core===from?to:from, replacement=recoverySpecial(board[other])
    const selected=board[other]%5
    const targets=board.map((tile,i)=>tile%5===selected?i:-1).filter(i=>i>=0&&i!==core&&i!==other)
    if(replacement){for(const cell of targets){if(!recoverySpecial(board[cell]))board[cell]=encoded(selected,replacement);enqueue(cell)}}else enqueueMany(targets)
   } else if((a==='horizontal'||a==='vertical')&&(b==='horizontal'||b==='vertical'))enqueueMany(lines(to))
   else if(a==='bomb'&&b==='bomb')enqueueMany(area(to,3))
   else if((a==='bomb'&&(b==='horizontal'||b==='vertical'))||(b==='bomb'&&(a==='horizontal'||a==='vertical')))enqueueMany(lines(to,1))
   else if(a==='fish'||b==='fish') {
    const other=a==='fish'?b:a, count=other==='fish'?3:1
    for(let i=0;i<count;i++){const target=fishTarget(board,clearing);if(target<0)break
     if(other==='bomb')enqueueMany(area(target,2));else if(other==='horizontal'||other==='vertical')enqueueMany(other==='horizontal'?Array.from({length:width},(_,x)=>Math.floor(target/width)*width+x):Array.from({length:width},(_,y)=>y*width+target%width));else enqueue(target)}
   }
  } else {
   const relevant=first?patterns.filter(pattern=>pattern.cells.includes(from)||pattern.cells.includes(to)):patterns
   for(const pattern of relevant){
    // Existing specials activate when matched; only an ordinary tile can become a new special.
    const anchor=pattern.special&&!recoverySpecial(board[pattern.anchor])?pattern.anchor:undefined
    if(anchor!==undefined){protectedCells.add(anchor);board[anchor]=encoded(board[anchor],pattern.special!)}
    for(const cell of pattern.cells)if(cell!==anchor)enqueue(cell)
   }
  }
  while(queued.length){
   const cell=queued.shift()!
   if(activated.has(cell))continue
   activated.add(cell);const kind=recoverySpecial(board[cell])
   if(kind==='horizontal')enqueueMany(Array.from({length:width},(_,x)=>Math.floor(cell/width)*width+x))
   else if(kind==='vertical')enqueueMany(Array.from({length:width},(_,y)=>y*width+cell%width))
   else if(kind==='bomb')enqueueMany(area(cell,2))
   else if(kind==='fish'){const target=fishTarget(board,clearing);if(target>=0)enqueue(target)}
   else if(kind==='core')enqueueMany(board.map((tile,i)=>tile%5===board[cell]%5?i:-1).filter(i=>i>=0))
  }
  for(const cell of protectedCells)clearing.delete(cell)
  if(!clearing.size)break
  const before=trace?board.slice():undefined
  const falling:RecoveryResolutionStep['falling']=[],spawned:RecoveryResolutionStep['spawned']=[]
  recovered+=clearing.size
  for(let col=0;col<width;col++){
   let destination=(width-1)*width+col
   for(let cell=destination;cell>=0;cell-=width)if(!clearing.has(cell)){if(trace&&cell!==destination)falling.push({from:cell,to:destination,tile:board[cell]});board[destination]=board[cell];destination-=width}
   for(;destination>=0;destination-=width){seed=random(seed);board[destination]=(seed>>>8)%kinds;if(trace)spawned.push({to:destination,tile:board[destination]})}
  }
  if(trace&&before)trace.push({before,cleared:[...clearing].sort((a,b)=>a-b),activated:[...activated].sort((a,b)=>a-b),after:board.slice(),falling,spawned})
  first=false
 }
 const moves=mission.moves-(boost?0:1)
 let technicalRecovery: true | undefined
 if(moves>0&&recovered<mission.target&&!recoveryMove(board,'special-v11')){
  const result=repairRecoveryBoard(board,seed)
  if(result.status==='repaired'){board=result.board;seed=result.seed}
  else technicalRecovery=true
 }

 return {...mission,board,seed,recovered,moves,...(technicalRecovery?{technicalRecovery}:{})}
}


/** Repair a V11 board without consuming a move or discarding a special tile. */
export function repairRecoveryBoard(board:number[],seed:number, options:{shuffleAttempts?:number; rebuildAttempts?:number}={}) {
 const valid=(candidate:number[])=>!classifyRecoveryMatches(candidate).length&&!!recoveryMove(candidate,'special-v11')
 const original=board.slice()
 for(let attempt=0;attempt<(options.shuffleAttempts??2000);attempt++){
  const candidate=original.slice()
  for(let i=candidate.length-1;i>0;i--){seed=random(seed);const j=seed%(i+1);[candidate[i],candidate[j]]=[candidate[j],candidate[i]]}
  if(valid(candidate))return {status:'repaired' as const,board:candidate,seed}
 }
 // Reconstruct only ordinary tiles. Special tiles remain at their original positions.
 const specials=original.map((tile,index)=>recoverySpecial(tile)?{tile,index}:undefined).filter((item):item is {tile:number;index:number}=>!!item)
 for(let attempt=0;attempt<(options.rebuildAttempts??64);attempt++){
  const generated=fill(seed,'special-v11');seed=generated.seed
  const candidate=generated.board
  for(const special of specials)candidate[special.index]=special.tile
  if(valid(candidate))return {status:'repaired' as const,board:candidate,seed}
 }
 return {status:'restart-required' as const,board:original,seed}
}

/** A technical restart never counts as a failed attempt. */
export function restartRecoveryAfterTechnicalFailure(mission:RecoveryMission,moves:number):RecoveryMission {
 if(!mission.technicalRecovery||mission.rules!=='special-v11'||!Number.isInteger(moves)||moves<1)return mission
 return startRecoveryMission(mission.seed,mission.target,moves,'special-v11')
}

export function recoveryBoostFootprint(kind:'hammer'|'charge',cell:number) {
 return validCell(cell)?kind==='hammer'?[cell]:area(cell,1):[]
}
