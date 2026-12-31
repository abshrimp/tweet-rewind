import {quota,mock} from './quota-fixture.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from '../worker.mjs'
const src=readFileSync('public/app.js','utf8')
const client=new Function('window','fetch','previews','setTimeout = (fn,ms)=>globalThis.setTimeout(fn,[3000,5000,10000].includes(ms)?0:ms)',"const locale='en',T=[];"+
 src.slice(src.indexOf("const API='https://api.fxtwitter.com/"),src.indexOf('const store={'))+';return {load,fromPost,stopProbe}')
const load=(fx,tw,previews)=>client({},(url,opts)=>url==='/api/rewind'?tw(url,opts):fx(url,opts),previews).load
let count=0
const run=load(async()=>({status:(++count,500)}),async(_,opts)=>{
 assert.equal(count,1)
 return Response.json({posts:[],next:JSON.parse(opts.body).cursor?null:'abc'})
},()=>[])
assert.equal((await run('test','','',()=>{})).next,'tw:abc')
assert.equal((await run('test','','tw:abc',()=>{})).next,null)
const calls=[]
mock(async(url,options)=>{
 assert.equal(options.redirect,"manual")
 const key=options.headers['X-API-KEY']
 calls.push(key)
 if(key==='first')return new Response(null,{status:429})
 if(key==='second')return new Response(null,{status:402})
 const t={id:'1',author:{username:'test',id:'12'},createdAt:'2026-01-01',counts:{likes:4}}
 return Response.json({data:[t,{...t,retweetOf:{}},{...t,author:{username:'other'}}],hasNextPage:false})
})
const request=new Request('https://example.org/api/rewind',{method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},body:JSON.stringify({id:'test',uid:'12'})})
const result=await worker.fetch(request,quota('first,second,third'))
assert.deepEqual(calls,['first','second','third'])
const page=await result.json()
assert.equal(page.posts.length,1)
assert.equal(page.posts[0].likes,4)
const get=path=>new Request('https://example.org'+path)
assert.equal((await worker.fetch(get('/api/rewind'),{})).status,405)
assert.equal((await worker.fetch(get('/api/other'),{})).status,404)
assert.equal((await worker.fetch(request,{REWIND_LIMIT:{limit:async()=>({success:false})}})).status,429)
assert.equal(await worker.fetch(get('/ja/'),{ASSETS:{fetch:r=>r.url}}),'https://example.org/ja/')
const post=key=>worker.fetch(new Request('https://example.org/api/rewind',{method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},body:JSON.stringify({id:'test',uid:'12'})}),quota(key))
assert.equal((await (await post('')).json()).error,'missing_keys')
assert.equal((await (await post('second')).json()).error,'balance_or_trial')
let attempts=0
mock(async()=>++attempts===1?new Response(null,{status:503}):Response.json({data:[],hasNextPage:false}))
assert.equal((await post('ok')).status,200)
assert.equal(attempts,2)

// Browser → Worker → upstream, including characters requiring URL encoding.
const fxCursor='fx+/=?&%23'
const env=quota('test')
const relay=(path,options)=>worker.fetch(new Request('https://example.org'+path,{
 ...options,headers:{...options.headers,Origin:'https://example.org'}
}),env)
for(const mode of ['accepted','rejected','repeated','empty','busy','other']){
 const cursors=[]
 let fxCalls=0
 const readPage=load(async()=>++fxCalls===1?new Response(null,{status:500}):
  Response.json({code:200,results:[{author:{screen_name:'test'},id:'9',created_timestamp:1}]}),relay,()=>[])
 mock(async url=>{
  const cursor=new URL(url).searchParams.get('cursor')
  cursors.push(cursor)
  if(cursor===fxCursor){
   if(mode==='rejected')return Response.json({error:'Invalid cursor'},{status:400})
   if(mode==='other')return Response.json({error:'Invalid count'},{status:422})
   if(mode==='busy')return new Response(null,{status:503})
   if(mode==='empty')return Response.json({data:[],hasNextPage:false})
  }
  return Response.json({data:[],hasNextPage:cursor!=='next',nextCursor:mode==='repeated'&&cursor===fxCursor?cursor:'next'})
 })
 const first=await readPage('test','12',fxCursor,()=>{})
 const restart=['rejected','repeated'].includes(mode)
 assert.deepEqual(cursors,restart?[fxCursor,null]:mode==='busy'?Array(3).fill(fxCursor):[fxCursor],mode)
 assert.equal(!!first.restarted,restart)
 if(mode==='busy'||mode==='other'){assert.equal(fxCalls,2);continue}
 if(mode==='empty'){assert.equal(first.next,null);continue}
 assert.equal(first.next,'tw:next')
 await readPage('test','12',first.next,()=>{})
 assert.equal(cursors.at(-1),'next')
 assert.equal(fxCalls,1)
}

// A later TwittrAPI page fails. FxTwitter can still recover after another 500.
for(const status of [429,503,502]){
 let tw=0,fx=0
 const resume=load(async url=>{
  assert.equal(url.searchParams.get('cursor'),fxCursor)
  if(++fx===1)return new Response(null,{status:500})
  return Response.json({code:200,results:[{author:{screen_name:'test'},id:'9',created_timestamp:1}],cursor:{bottom:'fx-next'}})
 },async(_,opts)=>{
  assert.equal(JSON.parse(opts.body).cursor,fxCursor)
  tw++
  return new Response(null,{status})
 },()=>[])
 const page=await resume('test','12','tw:'+fxCursor,()=>{})
 assert.equal(page.next,'fx-next')
 assert.equal(page.posts[0].id,'9')
 assert.equal(tw,status===429?1:3)
 assert.equal(fx,2)
}

for(const stage of ['headers','body']){
 const calls=[]
 const {load}=client({FXTWITTER_TIMEOUT_MS:10},async(url,opts)=>{
  if(url==='/api/rewind'){
   calls.push(JSON.parse(opts.body).cursor)
   return Response.json({posts:[],next:'ok'})
  }
  calls.push('fx')
  const wait=()=>new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(opts.signal.reason)))
  return stage==='headers'?wait():{ok:true,json:wait}
 },()=>[])
 assert.equal((await load('test','12','resume',()=>{})).next,'tw:ok')
 assert.deepEqual(calls,['fx','resume'])
}
for(const fail of [false,true]){
 const calls=[]
 const {load}=client({},async(url,opts)=>{
  if(url==='/api/rewind'){
   calls.push('tw')
   return fail?new Response(null,{status:503}):Response.json({posts:[],next:'ok'})
  }
  calls.push('fx')
  return Response.json({code:200,results:[{author:{screen_name:'test'},id:'9',created_timestamp:1}]})
 },()=>[])
 const page=await load('test','','',()=>{},true)
 assert.deepEqual(calls,fail?['tw','tw','tw','fx']:['tw'])
 assert.equal(page.next,fail?null:'tw:ok')
}
mock(async url=>{
 assert.equal(url,'https://api.twittrapi.com/tweet/123?format=simple')
 return Response.json({data:[{id:'9',author:{username:'other',id:'2'}},{id:'123',author:{username:'test',id:'12'}}]})
})
const {fromPost}=client({TWITTRAPI_FIRST:true},relay,()=>[])
assert.deepEqual(await fromPost('https://x.com/test/status/123'),{id:'test',uid:'12'})

// The probe may finish on either side of the Worker response.
const tick=()=>new Promise(resolve=>setImmediate(resolve))
const fxData=(id,next)=>Response.json({code:200,cursor:{bottom:next},
 results:[{author:{screen_name:'test',id:'12'},id,created_timestamp:1}]})
for(const fast of [true,false]){
 const state={interval:10000,next:0}
 let tw=0,fx=0,release
 const calls=[]
 const c=client({},async(url,opts)=>{
  if(url==='/api/rewind'){
   calls.push('tw')
   const n=++tw
   if(fast)await tick()
   return Response.json({posts:[{id:String(n)}],uid:'12',next:'page'+n})
  }
  calls.push('fx')
  if(++fx===1){
   if(!fast)await new Promise(resolve=>release=resolve)
   return fxData('999','ignored')
  }
  assert.equal(url.searchParams.get('cursor'),'page'+tw)
  return fxData('42','fx-next')
 },()=>[])
 const read=cursor=>c.load('test',cursor?'12':'',cursor,()=>assert.fail(),!cursor,state)
 let page=await read('')
 assert.deepEqual(calls,['tw','fx'])
 assert.equal(page.posts[0].id,'1')
 if(!fast){
  page=await read(page.next)
  assert.equal(page.posts[0].id,'2')
  assert.equal(fx,1)
  release()
  await tick()
 }
 page=await read(page.next)
 assert.equal(page.posts[0].id,'42')
 assert.equal(page.next,'fx-next')
 assert.equal(tw,fast?1:2)
 c.stopProbe(state)
}
for(const status of [404,500,503,429,200]){
 const state={interval:10000,next:0}
 let probes=0
 const c=client({},async url=>{
  if(url==='/api/rewind')return Response.json({posts:[],next:'more'})
  probes++
  return new Response(null,{status,headers:{'Retry-After':'60'}})
 },()=>[])
 for(let i=0;i<2;i++){
  assert.equal((await c.load('test','12','tw:pos',()=>{},false,state)).next,'tw:more')
  await tick()
 }
 assert.equal(probes,1)
 assert.equal(!!state.ready,false)
 if(status===429)assert.ok(state.next>Date.now()+50000)
 c.stopProbe(state)
}
{
 const state={interval:25,next:0}
 let probes=0,aborted=false
 const c=client({},async(url,opts)=>{
  if(url==='/api/rewind')return Response.json({posts:[],next:'more'})
  if(++probes===1)return new Response(null,{status:404})
  return new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>{aborted=true;reject(Error())}))
 },()=>[])
 await c.load('test','12','tw:pos',()=>{},false,state)
 await new Promise(resolve=>setTimeout(resolve,80))
 c.stopProbe(state)
 assert.equal(probes,2)
 assert.equal(aborted,true)
}

// FxTwitter can return HTTP 403, an error payload or an unreadable cross-origin response.
for(const mode of ['first','cursor','body','network','profile']){
 const calls=[]
 const uid=mode==='first'||mode==='profile'?'':'12'
 const cursor=uid?'abc+/=':''
 const read=load(async url=>{
  if(mode==='profile'&&url instanceof URL)return new Response(null,{status:404})
  if(mode==='network')throw new TypeError('Failed to fetch')
  if(mode==='body')return Response.json({code:403})
  return new Response(null,{status:403})
 },async(_,opts)=>{
  calls.push(JSON.parse(opts.body))
  return Response.json({posts:[],next:'continued'})
 },()=>[])
 const page=await read('test',uid,cursor,()=>{})
 assert.equal(page.next,'tw:continued')
 assert.deepEqual(calls,[{id:'test',uid,cursor}])
}
{
 const calls=[]
 const c=client({},async(url,opts)=>{
  calls.push(url)
  if(url!=='/api/rewind')return new Response(null,{status:403})
  assert.deepEqual(JSON.parse(opts.body),{postId:'123'})
  return Response.json({id:'test',uid:'12'})
 },()=>[])
 assert.deepEqual(await c.fromPost('https://x.com/test/status/123'),{id:'test',uid:'12'})
 assert.equal(calls.length,2)
}
{
 let tw=0
 const read=load(async()=>new Response(null,{status:403}),async()=>{
  tw++
  return new Response(null,{status:503})
 },()=>[])
 await assert.rejects(read('test','12','cursor',()=>{}),e=>e.down===true)
 assert.equal(tw,3)
}

// Historical search keeps the browser-facing response shape and filters out
// other authors and retweets, just like the timeline endpoint.
{
 const requests=[]
 mock(async url=>{
  const target=new URL(url)
  requests.push(target)
  assert.equal(target.pathname,'/search')
  assert.equal(target.searchParams.get('searchItem'),'from:test since:2026-01-01 until:2026-02-01')
  assert.equal(target.searchParams.get('category'),'Latest')
  assert.equal(target.searchParams.get('format'),'simple')
  assert.equal(target.searchParams.get('cursor'),'older')
  const author={username:'test',id:'12'}
  return Response.json({data:[
   {id:'101',author,createdAt:'2026-01-12T10:00:00Z',text:'hello',counts:{likes:5}},
   {id:'102',author,createdAt:'2026-01-12T11:00:00Z',retweetOf:{id:'9'}},
   {id:'103',author:{username:'someone_else',id:'13'},createdAt:'2026-01-12T12:00:00Z'}
  ],hasNextPage:false})
 })
 const response=await worker.fetch(new Request('https://example.org/api/rewind',{
  method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},
  body:JSON.stringify({id:'test',uid:'12',search:true,since:'2026-01-01',until:'2026-02-01',cursor:'older'})
 }),quota('key'))
 assert.equal(response.status,200)
 const body=await response.json()
 assert.equal(body.posts.length,1)
 assert.equal(body.posts[0].id,'101')
 assert.equal(body.posts[0].likes,5)
 assert.equal(body.next,null)
 assert.equal(requests.length,1)
}
{
 let count=0
 mock(async()=>{count++;return Response.json({data:[],hasNextPage:false})})
 const response=await worker.fetch(new Request('https://example.org/api/rewind',{
  method:'POST',headers:{Origin:'https://example.org','Content-Type':'application/json'},
  body:JSON.stringify({id:'test',uid:'12',search:true,since:'2026-03-10',until:'2026-02-01'})
 }),quota('key'))
 assert.equal(response.status,400)
 assert.equal(count,0)
}
