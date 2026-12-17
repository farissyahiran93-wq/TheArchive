// Local owner-only preview. Never mount this server in the public deployment.
import { createHash, randomBytes } from 'node:crypto'
import { createServer } from 'node:http'
import { readFile,stat } from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import { resolve } from 'node:path'

const approved=JSON.parse(await readFile('docs/V15_QA_CHECKPOINT_HASHES.json','utf8'))
const entries=new Map()
for(const row of approved){
  const data=await readFile('dist-ssr/qa-entries/'+row.chapter+'.json')
  if(createHash('sha256').update(data).digest('hex')!==row.sha256) throw Error('Checkpoint mismatch. Review capture before use.')
  entries.set(String(row.chapter),data)
}
if(entries.size!==5) throw Error('Expected five approved checkpoints')
const root = resolve(process.env.ARCHIVE_QA_CODE && process.env.ARCHIVE_QA_V151_TEST==='1' ? 'dist-ssr/151-qa' : 'dist-ssr/owner-qa')
const token = process.env.ARCHIVE_QA_CODE || randomBytes(24).toString('hex')
if (!/^[a-f0-9]{48}$/.test(token)) throw Error('Invalid QA secret')
const cookie = randomBytes(32).toString('hex')
const origin = 'http://127.0.0.1:4397'
const types = {js:'text/javascript',css:'text/css',html:'text/html',jpg:'image/jpeg',webp:'image/webp',png:'image/png',svg:'image/svg+xml',mp4:'video/mp4',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',webm:'video/webm',m4a:'audio/mp4',woff2:'font/woff2'}
const server = createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  if (req.headers.host!=='127.0.0.1:4397' || (req.headers.origin && req.headers.origin!==origin)) {
    res.writeHead(403).end()
    return
  }
  if (req.method==='POST' && req.url==='/session' && req.headers.origin===origin) {
    let body=''
    for await (const part of req) {
      body+=part
      if(body.length>256) return res.writeHead(413).end()
    }
    if (new URLSearchParams(body).get('code')!==token) return res.writeHead(403).end('Access denied')
    return res.writeHead(303,{'Set-Cookie':'owner='+cookie+'; HttpOnly; SameSite=Strict; Path=/','Location':'/'}).end()
  }
  if (req.method!=='GET') return res.writeHead(405).end()
  if (!req.headers.cookie?.split('; ').includes('owner='+cookie)) {
    if (req.url!=='/') return res.writeHead(403).end()
    return res.writeHead(200,{'Content-Type':'text/html'}).end('<meta name="viewport" content="width=device-width"><body style="background:#10211f;color:white;font:18px system-ui;padding:8%"><h1>THEARCHIVE</h1><form action="/session" method="post"><label>Owner QA code <input name="code" type="password" required></label><button>Open private QA</button></form>')
  }
  const entry=/^\/owner-entry\/([1-5])$/.exec(req.url)
  if (entry) {
    return res.writeHead(200,{'Content-Type':'application/json'}).end(entries.get(entry[1]))
  }
  const file=req.url==='/'?'index.html':req.url.slice(1)
  if (!/^[\w./-]+$/.test(file) || file.includes('..') || file.startsWith('/')) return res.writeHead(404).end()
  const type=types[file.split('.').at(-1)]
  if (!type) return res.writeHead(404).end()
  res.setHeader('Content-Type',type)
  const path=resolve(root,file)
  const info=await stat(path).catch(()=>undefined)
  if(!info?.isFile()) return res.writeHead(404).end()
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range??'')
  const start=range ? Number(range[1]) : 0
  const end=range?.[2] ? Math.min(info.size-1,Number(range[2])) : info.size-1
  if(start>end) return res.writeHead(416).end()
  res.setHeader('Accept-Ranges','bytes')
  res.setHeader('Content-Length',end-start+1)
  if(range) {
    res.statusCode=206
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+info.size)
  }
  const stream=createReadStream(path,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
})
server.listen(4397,'127.0.0.1',()=>console.log('TheArchive owner QA',origin,process.env.ARCHIVE_QA_CODE?'':'code '+token))
