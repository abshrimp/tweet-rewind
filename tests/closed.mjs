import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from '../worker.mjs'

const base='https://tweet.ebii.net'
const assets={fetch:async()=>new Response('window.REWIND_YEAR=2028;')}
for(const flag of ['true','1',true,' TRUE ']){
 const env={REWIND_CLOSED:flag,ASSETS:assets}
 for(const path of ['/api','/api/rewind','/api/other']){
  for(const method of ['POST','GET','OPTIONS']){
   for(const Accept of ['application/json','text/event-stream']){
    const r=await worker.fetch(new Request(base+path,{method,headers:{Accept}}),env)
    assert.equal(r.status,503)
    assert.equal(r.headers.get('Cache-Control'),'no-store')
    assert.deepEqual(await r.json(),{error:'rewind_closed'})
   }
  }
 }
 const config=await worker.fetch(new Request(base+'/config.js?v=test'),env)
 const window={}
 Function('window',await config.text())(window)
 assert.equal(window.REWIND_CLOSED,true)
 assert.equal(window.REWIND_YEAR,2028)
}
for(const flag of [undefined,'0','false']){
 const env={REWIND_CLOSED:flag,ASSETS:assets}
 assert.equal((await worker.fetch(new Request(base+'/api/rewind'),env)).status,405)
}
const app=readFileSync('public/app.js','utf8')
const render=Function('$','document','year',app.slice(app.indexOf('function showClosing'),app.indexOf('function localize'))+';return showClosing')
const copy={classList:{add(){}},replaceChildren(...nodes){this.nodes=nodes}}
const document={createElement:()=>({append(...items){this.items=items}})}
const show=render(()=>copy,document,2028)
show(true)
const [title,detail,follow]=copy.nodes
assert.equal(title.textContent,'2028年版のご利用ありがとうございました')
assert.equal(detail.textContent,'反響がありましたら2029年も開催するかもしれません')
assert.equal(follow.items[0].href,'https://x.com/s__hrimp')
assert.equal(follow.items[1],' をフォローしてお待ちください')
show(false)
assert.match(copy.nodes[1].textContent,/2029/)
