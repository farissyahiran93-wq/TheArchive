import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { recoverySpecial, restartRecoveryAfterTechnicalFailure, startRecoveryMission, swapRecoveryBlocks, type RecoveryMission, type RecoveryResolutionStep } from '../game/recoveryPuzzle'
import { recoveryLevels as missions } from '../game/campaignRecovery'
import './trace-recovery-puzzle.css'

const blocks = [
  ['◆', 'Diamond'],
  ['✚', 'Cross'],
  ['●', 'Circle'],
  ['▲', 'Triangle'],
  ['■', 'Square'],
]


function createMission(level: number, extraMoves = 0) {
  const mission = missions[level - 1]
  return startRecoveryMission(level, mission.target, mission.moves + extraMoves, 'special-v11')
}

export function TraceRecoveryPreview() {
  const [level, setLevel] = useState(1)
  const [progress, setProgress] = useState<number[]>([])
  const [mission, setMission] = useState<RecoveryMission>(() => createMission(1))


  const [failures, setFailures] = useState(0)


  const won = mission.recovered >= mission.target
  const lost = !won && mission.moves === 0

  function play(from: number, to: number) {
    const next = swapRecoveryBlocks(mission, from, to)


    if (next === mission) return false
    setMission(next)
    if (next.recovered >= next.target) {
      setProgress(previous => previous.includes(level) ? previous : [...previous, level])
    } else if (!next.moves) {
      setFailures(value => value + 1)
    }
    return true
  }

  function openMission(number: number, extraMoves = 0) {
    if (number !== level) setFailures(0)
    setLevel(number)
    setMission(createMission(number, extraMoves))


  }

  return <main className="trace-puzzle-preview">
    <a href="/">Back to GREYHAVEN</a>
    <h1>TRACE Recovery</h1>
    <p>Development preview · campaign progress is separate</p>
    <nav aria-label="Recovery missions">{missions.map((_, index) => {
      const number = index + 1
      return <button key={number} type="button" disabled={number > progress.length + 1} aria-current={level === number ? 'step' : undefined}
        onClick={() => openMission(number)}>Level {number}{progress.includes(number) ? ' ✓' : ''}</button>
    })}</nav>
    <h2>Level {level}</h2>
    <p>Preview recovery {progress.length * 5}%</p>
    <p aria-live="polite">Moves remaining {mission.moves} · Data blocks recovered {Math.min(mission.target, mission.recovered)}/{mission.target}</p>
    <RecoveryGrid key={level+":"+failures} mission={mission} onSwap={play}/>
    {won && <p role="status">Mission complete.</p>}
    {mission.technicalRecovery && <div role="alert"><p>This board could not be recovered safely. Restart the level without a penalty.</p><button type="button" onClick={()=>setMission(current=>restartRecoveryAfterTechnicalFailure(current,missions[level-1].moves))}>Restart level safely</button></div>}
    {lost && <p role="status">No moves remaining. You can retry for free.</p>}
    {(lost || won) && <button type="button" onClick={() => openMission(level)}>{lost ? 'Retry' : 'Replay'}</button>}
    {lost && failures >= 2 && <button type="button" onClick={() => openMission(level, 6)}>Retry with 6 extra moves</button>}
    {won && level < missions.length && <button type="button" onClick={() => openMission(level + 1)}>Next level</button>}
  </main>
}

export function RecoveryGrid({mission, onSwap, onTarget, targets, onAnimatingChange, freeSwap=false, reduceMotion=false}:{mission:RecoveryMission;onSwap:(from:number,to:number)=>boolean;reduceMotion?:boolean;onTarget?:(cell:number)=>void;targets?:number[];onAnimatingChange?:(busy:boolean)=>void;freeSwap?:boolean}) {
  const [selected, setSelected] = useState<number>()
  const [invalid, setInvalid] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [visualBoard, setVisualBoard] = useState<number[]>()
  const locked = useRef(false)
  const alive = useRef(true)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(()=>{ alive.current=true; return ()=>{alive.current=false; onAnimatingChange?.(false)} },[onAnimatingChange])
  const gesture = useRef<{ cell: number; x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const won=mission.recovered>=mission.target
  const lost=!won&&mission.moves===0
  function play(from:number,to:number) {
    if(locked.current)return
    setSelected(undefined)
    if(freeSwap){setInvalid(!onSwap(from,to));return}
    const a=buttons.current[from],b=buttons.current[to]
    const adjacent=Number.isInteger(from)&&Number.isInteger(to)&&from>=0&&to>=0&&from<36&&to<36&&Math.abs(Math.floor(from/6)-Math.floor(to/6))+Math.abs(from%6-to%6)===1
    const trace:RecoveryResolutionStep[]=[]
    const result=adjacent?swapRecoveryBlocks(mission,from,to,trace):mission
    const valid=result!==mission
    if(!adjacent||!a||!b){setInvalid(true);return}
    if(reduceMotion||window.matchMedia('(prefers-reduced-motion: reduce)').matches||typeof a.animate!=='function'){
      setInvalid(!onSwap(from,to));return
    }
    locked.current=true
    setAnimating(true)
    onAnimatingChange?.(true)
    setInvalid(false)
    const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect(),dx=br.left-ar.left,dy=br.top-ar.top
    const frames=(x:number,y:number)=>valid
      ? [{transform:'translate(0,0)'},{transform:`translate(${x}px,${y}px)`}]
      : [{transform:'translate(0,0)'},{transform:`translate(${x}px,${y}px)`,offset:.5},{transform:'translate(0,0)'}]
    const options={duration:valid?140:240,easing:'ease-in-out'}
    const animations=[a.animate(frames(dx,dy),options),b.animate(frames(-dx,-dy),options)]
    const nextFrame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
    const run=async()=>{
      await Promise.allSettled(animations.map(animation=>animation.finished))
      if(!alive.current)return
      if(valid){
        for(const step of trace){
          setVisualBoard(step.before)
          await nextFrame()
          if(!alive.current)return
          const disappearing=step.cleared.map(cell=>buttons.current[cell]?.animate([
            {opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.45)'}
          ],{duration:140,easing:'ease-in',fill:'forwards'})).filter(animation=>animation!==undefined)
          await Promise.allSettled(disappearing.map(animation=>animation.finished))
          if(!alive.current)return
          for(const animation of disappearing)animation.cancel()
          setVisualBoard(step.after)
          await nextFrame()
          if(!alive.current)return
          const falling=[...step.falling.map(move=>({to:move.to,distance:move.to-move.from})),...step.spawned.map(item=>({to:item.to,distance:item.to+6}))]
            .map(move=>{const destination=buttons.current[move.to],source=buttons.current[Math.max(0,move.to-6)]
              if(!destination||!source)return undefined
              const gap=destination.getBoundingClientRect().top-source.getBoundingClientRect().top || destination.getBoundingClientRect().height
              const rows=Math.max(1,Math.floor(move.distance/6))
              return destination.animate([{transform:`translateY(${-gap*rows}px)`,opacity:.6},{transform:'translateY(0)',opacity:1}],{duration:Math.min(350,140+rows*35),easing:'cubic-bezier(.2,.7,.3,1)'})
            }).filter(animation=>animation!==undefined)
          await Promise.allSettled(falling.map(animation=>animation.finished))
          if(!alive.current)return
        }
        onSwap(from,to)
        setVisualBoard(undefined)
      } else setInvalid(true)
      locked.current=false
      setAnimating(false)
      onAnimatingChange?.(false)
    }
    void run()
  }
  function choose(cell: number) {
    if (locked.current) return
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if(onTarget){onTarget(cell);return}
    if (selected === undefined || selected === cell) {
      setInvalid(false)
      setSelected(selected === cell ? undefined : cell)
    } else {
      play(selected, cell)
    }
  }

  function startGesture(event: PointerEvent<HTMLButtonElement>, cell: number) {
    if (locked.current) return
    suppressClick.current = false
    if (!onTarget && event.pointerType === 'touch') gesture.current = { cell, x: event.clientX, y: event.clientY }
  }

  function finishGesture(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    gesture.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return
    suppressClick.current = true
    const horizontal = Math.abs(dx) > Math.abs(dy)
    const direction = horizontal ? Math.sign(dx) : Math.sign(dy) * 6
    play(start.cell, start.cell + direction)
  }

  const specialIcons = { horizontal:'↔', vertical:'↕', fish:'◈', bomb:'✹', core:'✺' } as const
  const specialNames = { horizontal:'Horizontal rocket', vertical:'Vertical rocket', fish:'Data fish', bomb:'Pulse bomb', core:'Color core' } as const
  return <>
    <div className="trace-puzzle-grid" aria-label="Recovery blocks" aria-busy={animating} onPointerUp={finishGesture} onPointerCancel={() => { gesture.current = null }}>
      {(visualBoard??mission.board).map((tile, cell) => { const kind=tile%5, special=recoverySpecial(tile); return <button type="button" key={cell} ref={element=>{buttons.current[cell]=element}} className={'trace-puzzle-block block-' + kind + (special?' special-'+special:'')}
        aria-label={(special?specialNames[special]+' · ':'') + blocks[kind][1] + ', row ' + (Math.floor(cell / 6) + 1) + ', column ' + (cell % 6 + 1)}
        data-boost-target={targets?.includes(cell)||undefined} aria-pressed={selected === cell} disabled={won || lost || animating || !!mission.technicalRecovery} onPointerDown={event => startGesture(event, cell)}
        onClick={() => choose(cell)}>{special?specialIcons[special]:blocks[kind][0]}</button>})}
    </div>
    {invalid && <p role="status">Swap adjacent blocks to make a row or column of three.</p>}
  </>
}
