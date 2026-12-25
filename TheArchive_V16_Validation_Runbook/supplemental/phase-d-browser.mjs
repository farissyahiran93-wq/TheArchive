import binary from '@sparticuz/chromium'
import {chromium} from '/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
import {isolateLiveBackend} from './tests/e2e/isolated-live-backend.ts'
import assert from 'node:assert/strict'
import http from 'node:http'
const servers=[],urls=[],hits=[0,0,0]
const browser=await chromium.launch({executablePath:await binary.executablePath()})
try{
for(let i=0;i<3;i++){
const server=http.createServer((req,res)=>{if(req.url==='/probe')hits[i]++;res.end('ok')})
await new Promise(r=>server.listen(0,'127.0.0.1',r));servers.push(server);urls.push('http://127.0.0.1:'+server.address().port)}
const page=await browser.newPage()
const e=process.env;e.PLAYWRIGHT_PORT=String(servers[0].address().port);e.VITE_SUPABASE_ANON_KEY='local-placeholder'
for(const host of ['pekrbzxfcxtcrdpvvxaw','qtzltlqzayvcvnsgsdjw']){
e.VITE_SUPABASE_URL=e.QA_DISPOSABLE_ORIGIN='https://'+host+'.supabase.co';await assert.rejects(isolateLiveBackend(page),/non-disposable/)}
e.VITE_SUPABASE_URL=urls[1];e.QA_DISPOSABLE_ORIGIN=urls[2];await assert.rejects(isolateLiveBackend(page),/non-disposable/)
e.QA_DISPOSABLE_ORIGIN=urls[1];e.PLAYWRIGHT_RELEASE_DIR='old';await assert.rejects(isolateLiveBackend(page),/fresh build/);delete e.PLAYWRIGHT_RELEASE_DIR
await isolateLiveBackend(page)
for(const url of urls.slice(0,2))assert.equal((await page.goto(url+'/probe')).status(),200)
await assert.rejects(page.goto(urls[2]+'/probe'),/ERR_FAILED/)
assert.deepEqual(hits,[1,1,0]);console.log(browser.version(),hits)
}finally{await browser.close();servers.forEach(s=>s.close())}
