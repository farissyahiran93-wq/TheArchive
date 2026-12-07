/** Match classification for the opt-in V11 board. Tile color is encoded modulo five. */
export type RecoverySpecial = 'horizontal' | 'vertical' | 'fish' | 'bomb' | 'core'
export type RecoveryPattern = { cells: number[]; special?: RecoverySpecial; anchor: number }
const width = 6
const color = (value:number) => value % 5

type Run = { cells:number[]; direction:'horizontal'|'vertical' }
export function classifyRecoveryMatches(board: readonly number[], preferred?:number): RecoveryPattern[] {
  if(board.length!==36) return []
  const runs:Run[]=[]
  for (const direction of ['horizontal','vertical'] as const) {
    for(let line=0;line<width;line++) {
      let start=0
      const cell=(offset:number)=>direction==='horizontal'?line*width+offset:offset*width+line
      while(start<width) {
        let end=start+1
        while(end<width&&color(board[cell(start)])===color(board[cell(end)]))end++
        if(end-start>=3) runs.push({direction,cells:Array.from({length:end-start},(_,i)=>cell(start+i))})
        start=end
      }
    }
  }
  const groups:{cells:Set<number>;runs:Run[];square:boolean}[]=[]
  const add=(cells:number[],run?:Run,square=false)=>{
    const overlaps=groups.filter(group=>cells.some(cell=>group.cells.has(cell)))
    const merged={cells:new Set(cells),runs:run?[run]:[],square}
    for(const group of overlaps){for(const cell of group.cells)merged.cells.add(cell);merged.runs.push(...group.runs);merged.square ||= group.square;groups.splice(groups.indexOf(group),1)}
    groups.push(merged)
  }
  for(const run of runs)add(run.cells,run)
  for(let row=0;row<width-1;row++)for(let col=0;col<width-1;col++) {
    const a=row*width+col, cells=[a,a+1,a+width,a+width+1]
    if(cells.every(cell=>color(board[cell])===color(board[a]))) add(cells,undefined,true)
  }
  return groups.map(group=>{
    const cells=[...group.cells].sort((a,b)=>a-b)
    const long=group.runs.find(run=>run.cells.length>=5)
    const intersection=group.runs.find(run=>group.runs.some(other=>other.direction!==run.direction&&run.cells.some(cell=>other.cells.includes(cell))))
    const four=group.runs.find(run=>run.cells.length>=4)
    const special:RecoverySpecial|undefined=long?'core':intersection?'bomb':four?four.direction:group.square?'fish':undefined
    const candidates=long?.cells??(intersection?intersection.cells.filter(cell=>group.runs.some(other=>other.direction!==intersection.direction&&other.cells.includes(cell))):four?.cells)??cells
    const anchor=preferred!==undefined&&candidates.includes(preferred)?preferred:candidates[Math.floor(candidates.length/2)]
    return {cells,special,anchor}
  }).sort((a,b)=>a.anchor-b.anchor)
}
