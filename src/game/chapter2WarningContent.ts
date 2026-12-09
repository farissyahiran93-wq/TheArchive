import { bundledWarning } from './chapter2WarningRegistry'

type Warning = typeof bundledWarning
const protectedMode = import.meta.env.VITE_PROTECTED_CHAPTER2_PILOT === 'true'
let installed: Warning | undefined
const strings=(value:unknown): value is string[] => Array.isArray(value) && value.every(item=>typeof item==='string' && item.length<=10000)
const record=(value:unknown): value is Record<string,unknown> => !!value && typeof value==='object' && !Array.isArray(value)

/** Validate the existing candidate's Scene 11 portion; no executable code is accepted. */
export function parseChapter2WarningPackage(value:unknown): Warning {
 if (!record(value) || value.version!==1 || value.chapter!==2 || !record(value.sections) || !record(value.sections.chapter2Warning)) throw Error('Invalid Chapter 2 package')
 const warning=value.sections.chapter2Warning.chapter2Warning
 if (!record(warning) || !strings(warning.opening) || !Array.isArray(warning.turns) || warning.turns.length!==10) throw Error('Invalid Scene 11 content')
 for (const turn of warning.turns) {
  if (!record(turn) || !strings(turn.prompts) || !strings(turn.closing) || !Array.isArray(turn.options) || turn.options.length!==3 || !turn.options.every(option=>record(option) && typeof option.text==='string' && option.text.length<=10000 && strings(option.replies))) throw Error('Invalid Scene 11 branch')
 }
 return warning as Warning
}
export function installChapter2Warning(value:unknown): void { installed=parseChapter2WarningPackage(value) }
export function chapter2WarningContent(): Warning | undefined { return protectedMode ? installed : bundledWarning }
