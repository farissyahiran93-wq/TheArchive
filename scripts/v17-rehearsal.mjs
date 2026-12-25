import assert from 'node:assert/strict'
import {hash,pack,unpack} from '../server/firebaseSave.mjs'
// Synthetic inputs only. Proof decisions belong to an independent human review.
const records=Array.from({length:4},(_,i)=>({subject:crypto.randomUUID(),playerId:'GH-DEMO-'+i,save:{schemaVersion:1,scene:i+1}}))
const digest=rows=>hash(JSON.stringify(rows))
const before=digest(records)
const quarantine=new Map(records.map(r=>[r.subject,structuredClone(r)]))
const users=new Map(),ids=new Map()
function importReviewed({subject,uid,verifiedLegacySession,verifiedFirebaseSession,reviewer}){
 const row=quarantine.get(subject)
 if(!row||!uid||!verifiedLegacySession||!verifiedFirebaseSession||!reviewer||users.has(uid)||ids.has(row.playerId))return false
 const restored=unpack(pack(row.save))
 assert.equal(digest(restored),digest(row.save))
 users.set(uid,{id:row.playerId,save:restored})
 ids.set(row.playerId,uid)
 quarantine.delete(subject)
 return true
}
assert.equal(importReviewed({...records[0],uid:'demo-a'}),false)
assert.equal(quarantine.size,4)
const approved={subject:records[0].subject,uid:'demo-a',verifiedLegacySession:true,verifiedFirebaseSession:true,reviewer:'test-only'}
assert(importReviewed(approved))
assert.equal(importReviewed(approved),false)
assert.equal(importReviewed({...approved,subject:records[1].subject}),false)
assert.equal(users.get('demo-a').id,records[0].playerId)
assert.equal(quarantine.size,3)
assert.equal(digest(records),before)
console.log('Synthetic rehearsal passed. Four preserved sources, one mock verified transfer, three unresolved.')
