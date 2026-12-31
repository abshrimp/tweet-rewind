import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const app=readFileSync('public/app.js','utf8')
const code=app.slice(app.indexOf(' let shown='),app.indexOf(' const seen=',app.indexOf(' let shown=')))
const simulate=Function('start','end','saved','Date','setInterval','scene','loading','dateBox',code+';return ()=>shown')
for(const zone of ['Asia/Tokyo','America/New_York']){
 process.env.TZ=zone
 const start=+new Date(2026,0,1),end=+new Date(2027,0,1)
 for(const time of [start-864e5,start,start+3600000,start+864e5*10]){
  let step
  const box={}
  const read=simulate(start,end,{posts:[{time}]},class extends Date{static now(){return end}},fn=>step=fn,()=>{},null,box)
  for(let n=0;n<150;n++){step();assert.ok(read()>=Math.max(start,time))}
  assert.equal(read(),Math.max(start,time))
  assert.equal(box.textContent,time<=start+3600000?"1/1":"1/11")
 }
}

// One or two outliers must not advance the display ahead of the timeline.
const monitor=Function('start','end','saved','Date','setInterval','scene','loading','dateBox',
 code+';return {trackDate,shown:()=>shown}')
for(const zone of ['Asia/Tokyo','America/New_York']){
 process.env.TZ=zone
 const date=(month,day)=>+new Date(2026,month-1,day)
 const start=date(1,1),end=date(13,1)
 const times=[date(7,1),date(6,1),...Array.from({length:9},(_,i)=>date(9,27-i))]
 for(const resume of [false,true]){
  const saved=resume?{posts:times.map(time=>({time})),cursor:'abc',note:true}:null
  const box={}
  let step
  const m=monitor(start,end,saved,class extends Date{static now(){return end}},fn=>step=fn,()=>{},null,box)
  if(!resume)for(const time of times){
   m.trackDate(time)
   for(let n=0;n<100;n++)step()
   assert.ok(m.shown()>=date(9,19))
  }
  for(let n=0;n<100;n++)step()
  assert.equal(box.textContent,'9/19')
  for(const d of [31,30,29])m.trackDate(date(8,d))
  for(let n=0;n<100;n++)step()
  assert.equal(box.textContent,'8/29')
 }
}
