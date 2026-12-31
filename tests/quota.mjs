import assert from 'node:assert/strict'
import worker from '../worker.mjs'
import {quota} from './quota-fixture.mjs'
const call=env=>worker.fetch(new Request('https://example.org/api/rewind',{
 method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},
 body:JSON.stringify({id:'test',uid:'12'})
}),env)
// A previously exhausted local budget must not block requests or trigger a balance check.
const old=quota('one',{TWITTRAPI_RPS:'30'},{left:0,spent:500000,budget:500000,next:0,until:0,calls:5000})
const urls=[]
globalThis.fetch=async url=>{
 urls.push(url)
 if(urls.length===3)return new Response(null,{status:402})
 return Response.json({data:[],hasNextPage:false},{headers:{'X-Remaining-Balance':'0'}})
}
assert.equal((await call(old)).status,200)
assert.equal((await call(old)).status,200)
for(let i=0;i<2;i++){
 const r=await call(old)
 assert.equal(r.status,503)
 assert.equal((await r.json()).error,'balance_or_trial')
}
assert.equal(urls.length,3)
assert.ok(urls.every(url=>url.includes('/user/12/tweetsAndReplies?')))
let attempts=0
globalThis.fetch=async()=>{attempts++;return new Response(null,{status:429,headers:{'Retry-After':'30'}})}
const blocked=quota('blocked')
assert.equal((await call(blocked)).status,429)
assert.equal((await call(blocked)).status,429)
assert.equal(attempts,1)

// Keep the first four upstream calls open. All must start before any completes.
const parallel=quota('parallel')
const launches=[],release=[]
globalThis.fetch=async()=>{
 launches.push(Date.now())
 return new Promise(resolve=>release.push(resolve))
}
const batch=Promise.all(Array.from({length:4},()=>call(parallel)))
const deadline=Date.now()+3500
while(release.length<4&&Date.now()<deadline)await new Promise(resolve=>setTimeout(resolve,10))
assert.equal(release.length,4)
for(let i=1;i<4;i++)assert.ok(launches[i]-launches[i-1]>=334)
console.log('Start offsets (ms):',launches.map(t=>t-launches[0]))
for(let i=3;i>=0;i--){
 release[i](Response.json({data:[],hasNextPage:false},{headers:{'X-Remaining-Balance':String((3-i)/10000)}}))
 await new Promise(resolve=>setImmediate(resolve))
}
assert.deepEqual((await batch).map(r=>r.status),[200,200,200,200])
assert.equal(launches.length,4)

// A 429 must stop an already queued launch, even if another call succeeds later.
const cooling=quota('cooling')
let sent=0
globalThis.fetch=async url=>{
 if(++sent===1){
  await new Promise(resolve=>setTimeout(resolve,500))
  return Response.json({data:[],hasNextPage:false})
 }
 return new Response(null,{status:429,headers:{'Retry-After':'30'}})
}
assert.deepEqual((await Promise.all([call(cooling),call(cooling),call(cooling)])).map(r=>r.status).sort(),[200,429,429])
assert.equal(sent,2)

const paid=quota('standard',{TWITTRAPI_RPS:'30'})
const starts=[]
globalThis.fetch=async url=>{
 starts.push(Date.now())
 return Response.json({data:[],hasNextPage:false})
}
const results=await Promise.all(Array.from({length:10},()=>call(paid)))
assert.equal(results.filter(r=>r.ok).length,10)
assert.equal(starts.length,10)
for(let i=1;i<starts.length;i++)assert.ok(starts[i]-starts[i-1]>=34)
console.log('Standard start offsets (ms):',starts.map(t=>t-starts[0]))
