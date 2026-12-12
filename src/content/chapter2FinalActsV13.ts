import { finalActs } from './chapter2FinalActs'

// Keep the published historical screenplay intact. V13 replaces only lines
// tied to the removed player-facing recovery workflow.
const replacements:Record<string,string> = {
 "I think there's enough surviving data to reconstruct part of it.":"I've got a copy of part of the conversation. I'll send it to you.",
 'How much did you recover?':'How much of it can you hear?',
 'TRACE should have the reconstruction available.':"I'll send you the recording here.",
 'Can TRACE recover their identities?':'Is there any way to identify the speakers?',
 "We're only at forty percent.":'Are there any other records we can follow?',
 "There's still a lot we can't access.":"There are still people we can ask and records we can check.",
 'Can we recover anything else?':'Is there anything else in your copy?',
 'The other was reconstructed.':'The other was a partial copy Cipher shared.',
 'The recovered reference suggests a possible connection.':'The reference suggests a possible connection.',
 'The fragment is associated with his recovered data.':'The fragment came from the material Daniel shared.',
 "The earlier record we recovered doesn't contain your matching entry.":"The earlier copy Cipher shared doesn't contain your matching entry.",
 'The recovered record history points to a modification involving your entry.':'The record history points to a modification involving your entry.',
 'Then its recovery limitations matter.':'Then its source and missing context matter.',
 'Could damaged recovery create a false difference?':'Could a damaged copy create a false difference?',
}
function rewrite<T>(value:T):T {
 if(typeof value==='string')return (replacements[value]??value) as T
 if(Array.isArray(value))return value.map(item=>rewrite(item)) as T
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,rewrite(item)])) as T
 return value
}
export const v13FinalActs:typeof finalActs=rewrite(finalActs)
