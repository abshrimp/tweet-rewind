import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const app=readFileSync('public/app.js','utf8')
const loop=app.slice(app.indexOf(' // 保存済みで続きがなければ'),app.indexOf(' // 取り直しで'))
const run=Function('load','recoverPage','saved',`return (async()=>{
 const posts=new Map((saved?.posts||[]).map(p=>[p.id,p])),seen=new Set(),id='test',start=1,end=100,window={},T=[],probeState={}
 const searchState=null,limit=posts.size+10000
 const fresh=false,trackDate=()=>{},progress=()=>{},stopProbe=()=>{},save=async()=>{}
 let cursor=saved?.cursor||'',note=false,oldPages=0,joined=0,uid='12',reached=end,down
 ${loop}
 return {count:posts.size,note,cursor,historyEnd,posts:[...posts.values()]}
})()`)
const rows=n=>Array.from({length:10},(_,i)=>({id:String(n*10+i),time:50}))
let calls=0
const result=await run(async()=>{
 const n=++calls
 return {posts:rows(n),next:n<250?'tw:'+n:null,joined:2}
})
const {posts,...summary}=result
assert.deepEqual(summary,{count:2500,note:false,historyEnd:false,cursor:''})

// Exercise the exact boundary, a split page, and more than 1,000 pages.
for(const size of [100,23,9]){
 const starts=[]
 const load=async(id,uid,cursor)=>{
  const offset=Number(cursor.slice(3))
  starts.push(offset)
  const items=Array.from({length:Math.min(size,10201-offset)},(_,n)=>({id:String(offset+n),time:50}))
  return {posts:[...items,items[0],{id:'future',time:101}],joined:2,
   next:offset+size<10201?'tw:'+(offset+size):null}
 }
 const first=await run(load)
 assert.equal(first.count,10000)
 assert.equal(first.note,true)
 assert.equal(first.historyEnd,false)
 assert.equal(first.cursor,'tw:'+Math.floor(10000/size)*size)
 starts.length=0
 const second=await run(load,null,first)
 assert.equal(starts[0],Math.floor(10000/size)*size)
 assert.equal(second.count,10201)
 assert.equal(second.note,false)
 assert.equal(second.cursor,'')
 assert.ok(second.posts.every((p,i)=>p.id===String(i)))
}
for(const next of [null,'tw:a']){
 let n=0
 const recovered=await run(async()=>{
  n++
  return {posts:rows(n),next:n===1?'tw:a':n===2?next:null,joined:n===3?2:0}
 },async()=>({posts:rows(2),next:'b'}))
 assert.equal(recovered.count,30)
 assert.equal(recovered.note,false)
}
let repeats=0
const stuck=await run(async()=>({posts:rows(1),next:'tw:'+ ++repeats}))
assert.equal(repeats,13)
assert.equal(stuck.note,true)
assert.equal(stuck.cursor,'tw:13')

// Reproduce a populated page followed by an empty terminal response in July.
const makeClient=Function('window','fetch','previews','setTimeout','clearTimeout',
 "const locale='ja';"+app.slice(app.indexOf("const API='https://api.fxtwitter.com/"),app.indexOf('const store={'))+
 ';return {load,recoverPage}')
for(const mode of ['retry','terminal','fx']){
 const cursors=[]
 const {load,recoverPage}=makeClient({},async(url,opts)=>{
  if(url!=='/api/rewind'){
   assert.equal(url.searchParams.get('cursor'),'july')
   if(mode==='fx')return Response.json({code:200,results:[],cursor:{bottom:'older'}})
   return new Response(null,{status:503})
  }
  const {cursor}=JSON.parse(opts.body)
  cursors.push(cursor)
  if(cursor==='july'&&(mode==='terminal'||cursors.length<3))return Response.json({posts:[],uid:'12',joined:0,next:null})
  return Response.json({posts:rows(2),uid:'12',joined:0,next:'older'})
 },()=>[],(fn,ms)=>{if(ms<3000)queueMicrotask(fn)},()=>{})
 const resume={posts:rows(1).slice(0,8),cursor:'tw:july'}
 const result=await run(async(...args)=>args[2].endsWith('older')?{posts:rows(3),joined:2,next:null}:load(...args),recoverPage,resume)
 assert.deepEqual(cursors,Array(mode==='fx'?1:3).fill('july'))
 assert.equal(result.count,mode==='fx'?18:mode==='terminal'?8:28)
 assert.equal(result.note,mode==='terminal')
 assert.equal(result.historyEnd,mode==='terminal')
 assert.equal(result.cursor,mode==='terminal'?'tw:july':'')
}
