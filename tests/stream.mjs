import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from '../worker.mjs'
import {quota,mock} from './quota-fixture.mjs'

const src=readFileSync('public/app.js','utf8')
const waits=[]
const client=new Function('fetch','setTimeout',"const locale='en',unstable={en:'down'};"+
 src.slice(src.indexOf('function closeStream('),src.indexOf('async function backup('))+
 ';return {requestPage,closeStream}')
const timer=(fn,ms)=>ms===40000?setTimeout(fn,ms):(waits.push(ms),setTimeout(fn,0))
const env=quota('test')
let requests=0,checks=0
env.REWIND_LIMIT.limit=async()=>({success:++checks<=15})
const relay=(path,options)=>{
 requests++
 return worker.fetch(new Request('https://example.org'+path,{
  ...options,headers:{...options.headers,Origin:'https://example.org'}
 }),env)
}
const input={id:'test',uid:'12',cursor:''}
const state={}
const {requestPage,closeStream}=client(relay,timer)
const cursors=[]
mock(async url=>{
 const n=Number(new URL(url).searchParams.get('cursor'))
 cursors.push(n)
 return Response.json({data:[],hasNextPage:true,nextCursor:String(n+1)})
})
for(let n=0;n<15;n++){
 const page=await requestPage(state,input)
 assert.equal(page.next,String(n+1))
 input.cursor=page.next
}
assert.equal(requests,2)
await assert.rejects(requestPage(state,input),e=>e.down)
assert.deepEqual(cursors,Array.from({length:15},(_,n)=>n))
assert.deepEqual(waits,[])

env.REWIND_LIMIT.limit=async()=>({success:true})
let busy=0
mock(async url=>{
 assert.equal(new URL(url).searchParams.get('cursor'),'15')
 if(++busy===1)return Response.json({code:'busy',retryable:true,error:'TWI-BUSY'})
 if(busy===2)return Response.json({error:'search_busy'},{status:409})
 if(busy===3)return Response.json({error:'search_busy'},{status:503})
 return Response.json({data:[],hasNextPage:false})
})
await requestPage(state,{...input,search:true,since:'2026-01-01',until:'2026-01-31'})
assert.deepEqual(waits.splice(0),[3000,5000,10000])

const resumes=[]
let cancelled=false
const broken=client((url,opts)=>{
 const {cursor}=JSON.parse(opts.body)
 resumes.push(cursor)
 const bytes=new TextEncoder().encode('data: '+JSON.stringify({uid:'12',posts:[{text:'日本語'}],next:cursor?'b':'a'})+'\n\n')
 return new Response(new ReadableStream({
  start(c){
   for(const byte of bytes)c.enqueue(Uint8Array.of(byte))
   if(!cursor)c.close()
  },
  cancel(){cancelled=true}
 }),{headers:{'Content-Type':'text/event-stream'}})
},timer)
input.cursor=''
const first=await broken.requestPage(state,input)
assert.equal(first.posts[0].text,'日本語')
input.cursor=first.next
assert.equal((await broken.requestPage(state,input)).next,'b')
assert.deepEqual(resumes,['','a'])
assert.deepEqual(waits,[3000])
closeStream(state)
assert.ok(cancelled)

// Legacy clients send no Accept header or the browser default */*.
let legacyCalls=0
mock(async()=>{
 legacyCalls++
 return Response.json({data:[],hasNextPage:true,nextCursor:'legacy'})
})
for(const headers of [{},{Accept:'*/*'},{Accept:'application/json'}]){
 const response=await relay('/api/rewind',{method:'POST',
  headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(input)})
 assert.match(response.headers.get('Content-Type'),/^application\/json/)
 assert.deepEqual(await response.json(),{posts:[],uid:'12',joined:0,next:'legacy'})
}
assert.equal(legacyCalls,3)
