// Test-only in-memory Firestore: enough of the Admin SDK surface used by the server modules. Not part of any app build.
export class Stamp {
 constructor(ms){this.ms=ms}
 toDate(){return new Date(this.ms)}
 toMillis(){return this.ms}
}

const value=v=>v instanceof Stamp?v.ms:v
const clone=d=>d instanceof Stamp?d:Array.isArray(d)?d.map(clone):d&&typeof d==='object'?Object.fromEntries(Object.entries(d).map(([k,v])=>[k,clone(v)])):d
let autoId=0
const compare=(a,b)=>value(a)<value(b)?-1:value(a)>value(b)?1:0
class Snap {
 constructor(path,data){const parts=path.split('/');this.ref={path,id:parts.at(-1),parent:{id:parts.at(-2)}};this.id=parts.at(-1);this.exists=data!==undefined;this._d=data}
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
   return op==='in'?v.some(o=>compare(x,o)===0):op==='=='?c===0:op==='>='?c>=0:op==='<='?c<=0:false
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
export class Db {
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


export const firestoreMock=()=>({
 Timestamp:{fromMillis:ms=>new Stamp(ms)},
 FieldPath:{documentId:()=>'__name__'},
 AggregateField:{sum:field=>({sum:field})},
 FieldValue:{serverTimestamp:()=>new Stamp(Date.now())},
})
