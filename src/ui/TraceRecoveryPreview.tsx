import { useRef, useState, type PointerEvent } from 'react'
import { startRecoveryMission, swapRecoveryBlocks, type RecoveryMission } from '../game/recoveryPuzzle'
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
  return startRecoveryMission(level, mission.target, mission.moves + extraMoves)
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
    {lost && <p role="status">No moves remaining. You can retry for free.</p>}
    {(lost || won) && <button type="button" onClick={() => openMission(level)}>{lost ? 'Retry' : 'Replay'}</button>}
    {lost && failures >= 2 && <button type="button" onClick={() => openMission(level, 6)}>Retry with 6 extra moves</button>}
    {won && level < missions.length && <button type="button" onClick={() => openMission(level + 1)}>Next level</button>}
  </main>
}

export function RecoveryGrid({mission, onSwap}:{mission:RecoveryMission;onSwap:(from:number,to:number)=>boolean}) {
  const [selected, setSelected] = useState<number>()
  const [invalid, setInvalid] = useState(false)
  const gesture = useRef<{ cell: number; x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const won=mission.recovered>=mission.target
  const lost=!won&&mission.moves===0
  function play(from:number,to:number) {
    setSelected(undefined)
    setInvalid(!onSwap(from,to))
  }
  function choose(cell: number) {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if (selected === undefined || selected === cell) {
      setInvalid(false)
      setSelected(selected === cell ? undefined : cell)
    } else {
      play(selected, cell)
    }
  }

  function startGesture(event: PointerEvent<HTMLButtonElement>, cell: number) {
    suppressClick.current = false
    if (event.pointerType === 'touch') gesture.current = { cell, x: event.clientX, y: event.clientY }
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

  return <>
    <div className="trace-puzzle-grid" aria-label="Recovery blocks" onPointerUp={finishGesture} onPointerCancel={() => { gesture.current = null }}>
      {mission.board.map((kind, cell) => <button type="button" key={cell} className={'trace-puzzle-block block-' + kind}
        aria-label={blocks[kind][1] + ', row ' + (Math.floor(cell / 6) + 1) + ', column ' + (cell % 6 + 1)}
        aria-pressed={selected === cell} disabled={won || lost} onPointerDown={event => startGesture(event, cell)}
        onClick={() => choose(cell)}>{blocks[kind][0]}</button>)}
    </div>
    {invalid && <p role="status">Swap adjacent blocks to make a row or column of three.</p>}
  </>
}
