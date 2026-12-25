import {beforeEach,describe,expect,it,vi} from 'vitest'

// A small in-memory Firestore: enough of the Admin SDK surface used by server/firebasePlatform.mjs.
class Stamp {
 constructor(ms){this.ms=ms}
 toDate(){return new Date(this.ms)}
 toMillis(){return this.ms}
}
vi.mock('firebase-admin/firestore',()=>({
 Timestamp:{fromMillis:ms=>new Stamp(ms)},
 FieldPath:{documentId:()=>'__name__'},
 AggregateField:{sum:field=>({sum:field})},
 FieldValue:{serverTimestamp:()=>new Stamp(Date.now())},
}))
const {dispatch,monthStart,paymentReference}=await import('../../server/firebasePlatform.mjs')

const value=v=>v instanceof Stamp?v.ms:v
const clone=d=>d instanceof Stamp?d:Array.isArray(d)?d.map(clone):d&&typeof d==='object'?Object.fromEntries(Object.entries(d).map(([k,v])=>[k,clone(v)])):d
let autoId=0
const compare=(a,b)=>value(a)<value(b)?-1:value(a)>value(b)?1:0
class Snap {
 constructor(path,data){this.ref=path;this.id=path.split('/').at(-1);this.exists=data!==undefined;this._d=data}
 data(){return this._d&&clone(this._d)}
 get(field){return field.split('.').reduce((o,k)=>o?.[k],this._d)}
}
class Query {
 constructor(db,path,filters=[],order=null,max=Infinity){Object.assign(this,{db,path,filters,order,max})}
 where(field,op,v){return new Query(this.db,this.path,[...this.filters,[field,op,v]],this.order,this.max)}
 orderBy(field,dir='asc'){return new Query(this.db,this.path,this.filters,[field,dir],this.max)}
 limit(n){return new Query(this.db,this.path,this.filters,this.order,n)}
 rows(){
  const depth=this.path.split('/').length+1
  let rows=[...this.db.store].filter(([p])=>p.startsWith(this.path+'/')&&p.split('/').length===depth)
  for(const [field,op,v] of this.filters)rows=rows.filter(([,d])=>{
   const x=field.split('.').reduce((o,k)=>o?.[k],d)
   if(x===undefined)return false
   const c=compare(x,v)
   return op==='=='?c===0:op==='>='?c>=0:op==='<='?c<=0:false
  })
  if(this.order){const [field,dir]=this.order;rows=rows.filter(([,d])=>d[field]!==undefined).sort(([,a],[,b])=>compare(a[field],b[field])*(dir==='desc'?-1:1))}
  return rows.slice(0,this.max).map(([p,d])=>new Snap(p,d))
 }
 async get(){const docs=this.rows();return {docs,size:docs.length,empty:!docs.length}}
 count(){return {get:async()=>({data:()=>({count:this.rows().length})})}}
}
class Doc {
 constructor(db,path){this.db=db;this.path=path;this.id=path.split('/').at(-1)}
 collection(name){return this.db.collection(this.path+'/'+name)}
 async get(){return new Snap(this.path,this.db.store.get(this.path))}
}
function resolve(data){
 if(data instanceof Stamp)return data
 if(Array.isArray(data))return data.map(resolve)
 if(data&&typeof data==='object')return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,resolve(v)]))
 return data
}
class Db {
 store=new Map()
 collection(path){const q=new Query(this,path);q.doc=id=>new Doc(this,path+'/'+(id??'auto'+(++autoId)));return q}
 doc(path){return new Doc(this,path)}
 async getAll(...refs){return refs.map(r=>new Snap(r.path,this.store.get(r.path)))}
 async runTransaction(fn){
  const writes=[]
  const t={get:ref=>ref.get(),set:(ref,d,o)=>writes.push(['set',ref.path,d,o]),update:(ref,d)=>writes.push(['update',ref.path,d]),create:(ref,d)=>writes.push(['create',ref.path,d])}
  const result=await fn(t)
  for(const [kind,path] of writes){
   if(kind==='create'&&this.store.has(path))throw Error('ALREADY_EXISTS')
   if(kind==='update'&&!this.store.has(path))throw Error('NOT_FOUND')
  }
  for(const [kind,path,d,o] of writes){
   const old=this.store.get(path)
   if(kind==='set'&&!o?.merge)this.store.set(path,resolve(d))
   else if(kind==='create')this.store.set(path,resolve(d))
   else{
    const next=clone(old??{})
    for(const [k,v] of Object.entries(d)){
     const parts=k.split('.');let o2=next
     for(const part of parts.slice(0,-1))o2=o2[part]??={}
     o2[parts.at(-1)]=resolve(v)
    }
    this.store.set(path,next)
   }
  }
  return result
 }
}

let db,player,other,admin,owner
const stamp=ms=>new Stamp(ms)
function person(uid,id,name,extra={}){db.store.set('users/'+uid,{uid,id,name,status:'active',complete:true,login:1,created:stamp(Date.now()-86400000),lastLogin:stamp(Date.now()),...extra});db.store.set('playerIds/'+id,{uid});return {db,uid,login:1}}
function staff(ctx,role){db.store.set('adminUsers/'+ctx.uid,{role,active:true});return {...ctx,claim:role}}
const manage=(ctx,action,target,params={})=>dispatch(ctx,'manage',{action,target,reason:'synthetic review',...params})
const pendingOrder=(id,uid,player,extra={})=>db.store.set('orders/'+id,{uid,story:'greyhaven',episode:2,episodes:[2],player,price:500,currency:'MYR',state:'pending',created:stamp(Date.now()-3600000),...extra})
const payment={method:'DuitNow / bank transfer',bank:'Maybank',accountName:'AFS Studio',account:'5123 4567 8901',note:'Put your Player ID in the transfer note.'}

beforeEach(()=>{
 db=new Db()
 player=person('u-player','TA-0000000A','Detective')
 other=person('u-other','TA-0000000B','Sleuth')
 admin=staff(person('u-admin','TA-0000000C','Admin'),'ADMIN')
 owner=staff(person('u-owner','TA-0000000D','Owner'),'OWNER')
 db.store.set('stories/greyhaven',{status:'published',episodes:5,free:1,sales:true,products:{2:{enabled:true,price:500,currency:'MYR'}}})
})

describe('player payment report',()=>{
 it('records the reference a player sends for their own pending order, once',async()=>{
  pendingOrder('o1','u-player','TA-0000000A')
  expect(await dispatch(player,'v16_order_claim',{p_order:'o1',p_reference:' MBB 2026 1225 01 ',p_note:'Paid from my Maybank app'})).toBe(true)
  const claim=db.store.get('orders/o1').claim
  expect(claim.reference).toBe('MBB2026122501')
  expect(claim.note).toBe('Paid from my Maybank app')
  const at=claim.at.ms
  expect(await dispatch(player,'v16_order_claim',{p_order:'o1',p_reference:'MBB2026122501',p_note:'Paid from my Maybank app'})).toBe(true)
  expect(db.store.get('orders/o1').claim.at.ms).toBe(at)
  expect(db.store.get('orders/o1').state).toBe('pending')
 })
 it('refuses other players, finished orders and unusable references',async()=>{
  pendingOrder('o1','u-player','TA-0000000A')
  await expect(dispatch(other,'v16_order_claim',{p_order:'o1',p_reference:'ABCD1234'})).rejects.toThrow('Forbidden')
  for(const bad of ['abc','x'.repeat(41),'ref/123','<b>1234</b>',12345678,undefined])
   await expect(dispatch(player,'v16_order_claim',{p_order:'o1',p_reference:bad})).rejects.toThrow()
  await expect(dispatch(player,'v16_order_claim',{p_order:'o1',p_reference:'ABCD1234',p_note:'<script>'})).rejects.toThrow()
  pendingOrder('o2','u-player','TA-0000000A',{state:'approved'})
  await expect(dispatch(player,'v16_order_claim',{p_order:'o2',p_reference:'ABCD1234'})).rejects.toThrow('Conflict')
  await expect(dispatch(player,'v16_order_claim',{p_order:'missing',p_reference:'ABCD1234'})).rejects.toThrow('Forbidden')
 })
 it('normalizes references the same way the client does',()=>{
  expect(paymentReference(' ab-12 _34 ')).toBe('ab-12_34')
  expect(()=>paymentReference('12 3')).toThrow()
 })
})

describe('account payment details',()=>{
 it('shows payment details only while manual orders are enabled, and each order with its reported reference',async()=>{
  pendingOrder('o1','u-player','TA-0000000A',{claim:{reference:'ABCD1234',note:'',at:stamp(Date.now())}})
  pendingOrder('o2','u-player','TA-0000000A',{created:stamp(Date.now()),episode:0,episodes:[2,3,4,5]})
  await manage(owner,'payment','main',{value:payment})
  expect((await dispatch(player,'v16_account')).payment).toBeNull()
  await manage(owner,'settings','main',{value:true})
  const account=await dispatch(player,'v16_account')
  expect(account.payment).toEqual(payment)
  expect(account.orders.map(o=>[o.id,o.state,o.reference])).toEqual([['o2','pending',null],['o1','pending','ABCD1234']])
  expect(account.orders[1]).toMatchObject({story:'greyhaven',episode:2,price:500,currency:'MYR'})
 })
})

describe('owner payment settings',()=>{
 it('keeps payment details when orders are switched and logs only the cleaned details',async()=>{
  await manage(owner,'payment','main',{value:{...payment,extra:'ignored',note:' Line one\nLine two '}})
  await manage(owner,'settings','main',{value:true})
  await manage(owner,'settings','main',{value:false})
  const main=db.store.get('platformSettings/main')
  expect(main.ordersEnabled).toBe(false)
  expect(main.payment.note).toBe('Line one\nLine two')
  expect(main.payment.extra).toBeUndefined()
  const logs=[...db.store].filter(([p])=>p.startsWith('adminAuditLogs/')).map(([,d])=>d).filter(d=>d.action==='payment')
  expect(logs).toHaveLength(1)
  expect(logs[0].value.extra).toBeUndefined()
 })
 it('lets only the owner change payment details and rejects incomplete or unsafe ones',async()=>{
  await expect(manage(admin,'payment','main',{value:payment})).rejects.toThrow('Forbidden')
  for(const value of [{...payment,account:''},{...payment,bank:'<img>'},{...payment,accountName:'x'.repeat(81)},'text',[payment]])
   await expect(manage(owner,'payment','main',{value})).rejects.toThrow()
  expect(db.store.get('platformSettings/main')).toBeUndefined()
 })
})

describe('payment review',()=>{
 it('approves with the reference, unlocks the episodes, and never reuses a reference',async()=>{
  pendingOrder('o1','u-player','TA-0000000A',{claim:{reference:'MBB123456',note:'',at:stamp(Date.now())}})
  pendingOrder('o2','u-other','TA-0000000B',{claim:{reference:'MBB123456',note:'',at:stamp(Date.now())}})
  await manage(admin,'approve','o1',{reference:'MBB123456'})
  expect(db.store.get('orders/o1')).toMatchObject({state:'approved',reference:'MBB123456'})
  expect(db.store.get('paymentReviews/o1')).toMatchObject({state:'approved',reference:'MBB123456'})
  expect(db.store.get('users/u-player/entitlements/greyhaven_2')).toMatchObject({active:true,order:'o1'})
  await expect(manage(admin,'approve','o2',{reference:'mbb123456'})).rejects.toThrow()
  expect(db.store.get('orders/o2').state).toBe('pending')
  expect(db.store.get('users/u-other/entitlements/greyhaven_2')).toBeUndefined()
  await manage(admin,'reject','o2',{reason:'Transfer not found in bank'})
  expect(db.store.get('paymentReviews/o2')).toMatchObject({state:'rejected',reason:'Transfer not found in bank'})
  expect(db.store.get('paymentReviews/o2').reference).toBeUndefined()
 })
})

describe('administration views',()=>{
 it('lists the payment queue with reported payments first and player names, without Firebase UIDs',async()=>{
  pendingOrder('old','u-other','TA-0000000B',{created:stamp(Date.now()-7200000)})
  pendingOrder('new','u-player','TA-0000000A',{created:stamp(Date.now()-60000),claim:{reference:'ABCD1234',note:'paid',at:stamp(Date.now())}})
  pendingOrder('done','u-player','TA-0000000A',{state:'approved'})
  const queue=await dispatch(admin,'dashboard',{section:'queue'})
  expect(queue.map(o=>[o.id,o.name,o.reference])).toEqual([['new','Detective','ABCD1234'],['old','Sleuth',null]])
  expect(JSON.stringify(queue)).not.toContain('u-player')
  await expect(dispatch(player,'dashboard',{section:'queue'})).rejects.toThrow('Forbidden')
 })
 it('summarizes players, waiting payments and this month\'s approved revenue',async()=>{
  pendingOrder('o1','u-player','TA-0000000A',{claim:{reference:'ABCD1234',note:'',at:stamp(Date.now())}})
  pendingOrder('o2','u-other','TA-0000000B')
  db.store.set('payments/p1',{player:'TA-0000000A',story:'greyhaven',episode:2,price:500,currency:'MYR',reference:'R1',reviewed:stamp(Date.now()-1000)})
  db.store.set('payments/p2',{player:'TA-0000000B',story:'greyhaven',episode:0,price:1500,currency:'MYR',reference:'R2',reviewed:stamp(Date.now())})
  db.store.set('payments/p3',{player:'TA-0000000B',story:'greyhaven',episode:3,price:900,currency:'MYR',reference:'R3',reviewed:stamp(Date.UTC(2020,0,5))})
  const [overview]=await dispatch(owner,'dashboard',{section:'overview',offset:-480})
  expect(overview).toMatchObject({players:4,logins7days:4,newPlayers7days:4,awaitingReview:1,awaitingPayment:1,approvedMonth:2,revenueMonth:{MYR:2000}})
  expect(overview.recent.map(r=>r.reference)).toEqual(['R2','R1'])
 })
 it('lists reviewed payments newest first with the order details',async()=>{
  pendingOrder('o1','u-player','TA-0000000A',{claim:{reference:'ABCD1234',note:'',at:stamp(Date.now())}})
  pendingOrder('o2','u-other','TA-0000000B')
  await manage(admin,'approve','o1',{reference:'ABCD1234'})
  await new Promise(r=>setTimeout(r,5))
  await manage(admin,'reject','o2')
  const history=await dispatch(admin,'dashboard',{section:'payment-history'})
  expect(history.map(h=>[h.id,h.state,h.name,h.reference])).toEqual([['o2','rejected','Sleuth',null],['o1','approved','Detective','ABCD1234']])
  expect(history[1]).toMatchObject({price:500,currency:'MYR',player:'TA-0000000A'})
 })
 it('finds players by Player ID or name and opens a profile with access, orders and progress',async()=>{
  expect((await dispatch(admin,'dashboard',{section:'player-search',query:'ta-0000000a'})).map(p=>p.name)).toEqual(['Detective'])
  expect((await dispatch(admin,'dashboard',{section:'player-search',query:'Sle'})).map(p=>p.id)).toEqual(['TA-0000000B'])
  expect(await dispatch(admin,'dashboard',{section:'player-search',query:'TA-FFFFFFFF'})).toEqual([])
  expect(await dispatch(admin,'dashboard',{section:'player-search'})).toHaveLength(4)
  db.store.set('users/u-player/entitlements/greyhaven_2',{story:'greyhaven',episode:2,active:true,order:'o1'})
  db.store.set('users/u-player/progress/greyhaven',{episode:2,scene:14,saved:stamp(Date.now())})
  pendingOrder('o1','u-player','TA-0000000A',{state:'approved'})
  const [profile]=await dispatch(admin,'dashboard',{section:'player-profile',player:'TA-0000000A'})
  expect(profile).toMatchObject({id:'TA-0000000A',name:'Detective',status:'active'})
  expect(profile.entitlements).toEqual([{story:'greyhaven',episode:2,active:true,order:'o1'}])
  expect(profile.orders.map(o=>o.id)).toEqual(['o1'])
  expect(profile.progress[0]).toMatchObject({story:'greyhaven',episode:2,scene:14})
  expect(JSON.stringify(profile)).not.toContain('u-player')
 })
 it('shows the newest audit entries first',async()=>{
  await manage(owner,'settings','main',{value:true})
  await new Promise(r=>setTimeout(r,5))
  await manage(owner,'payment','main',{value:payment})
  const logs=await dispatch(admin,'dashboard',{section:'audit-logs'})
  expect(logs.map(l=>l.action)).toEqual(['payment','settings'])
  expect(typeof logs[0].created).toBe('string')
 })
})

describe('month boundary',()=>{
 it('starts the month in the operator\'s time zone',()=>{
  // 1 January 2027 00:30 in Malaysia is still 31 December in UTC.
  const now=Date.UTC(2026,11,31,16,30)
  expect(new Date(monthStart(now,-480)).toISOString()).toBe('2026-12-31T16:00:00.000Z')
  expect(new Date(monthStart(now,0)).toISOString()).toBe('2026-12-01T00:00:00.000Z')
  expect(new Date(monthStart(now,9999)).toISOString()).toBe('2026-12-01T00:00:00.000Z')
 })
})
