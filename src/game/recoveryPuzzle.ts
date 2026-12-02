const width = 6
const cells = width * width
const kinds = 5

export type RecoveryMission = {
  board: number[]
  seed: number
  moves: number
  recovered: number
  target: number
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

export function recoveryMove(board: number[]) {
  for (let from = 0; from < cells; from++) {
    for (const to of [from % width === width - 1 ? cells : from + 1, from + width]) {
      if (to < cells && board[from] !== board[to] && matches(swap(board, from, to)).size) return [from, to] as const
    }
  }
}

function fill(seed: number) {
  for (;;) {
    const board: number[] = []
    for (let cell = 0; cell < cells; cell++) {
      const choices = Array.from({ length: kinds }, (_, index) => index).filter(kind =>
        !(cell % width >= 2 && board[cell - 1] === kind && board[cell - 2] === kind) &&
        !(cell >= width * 2 && board[cell - width] === kind && board[cell - width * 2] === kind))
      seed = random(seed)
      board.push(choices[(seed >>> 8) % choices.length])
    }
    if (recoveryMove(board)) return { board, seed }
  }
}

export function startRecoveryMission(seed: number, target: number, moves: number): RecoveryMission {
  return { ...fill(seed), target, moves, recovered: 0 }
}

export function swapRecoveryBlocks(mission: RecoveryMission, from: number, to: number): RecoveryMission {
  if (mission.moves <= 0 || mission.recovered >= mission.target ||
    !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= cells || to >= cells ||
    Math.abs(Math.floor(from / width) - Math.floor(to / width)) + Math.abs(from % width - to % width) !== 1) return mission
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
