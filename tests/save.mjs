import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const app=readFileSync('public/app.js','utf8')
const setup=app.slice(app.indexOf("  const save=$('#save')"),app.indexOf("  $('#share').onclick"))
for(const mode of ['ios','unsupported','error','cancel','desktop']){
 const row={inert:true,removeAttribute(){}}
 const save={parentElement:row,download:'rewind-2026.png',isConnected:true}
 const hint={hidden:true}
 const select=q=>({'#save':save,'#saveHint':hint,'#shareX':{}})[q]
 let image,finish,payload
 const cv={replaceWith:img=>image=img,toDataURL:()=> 'data:image/png;base64,AA==',toBlob:cb=>finish=cb}
 const nav={userAgent:mode==='desktop'?'Linux':'iPhone',canShare:()=>mode!=='unsupported',share:async p=>{
  payload=p
  if(mode==='cancel')throw new DOMException('cancel','AbortError')
  if(mode==='error')throw Error('failed')
 }}
 const run=Function('$','navigator','cv','Image','window',`return (async()=>{
 const T=[],year=2026,jp=true,fmt=String,posts=[],partial=false,likes=0,SITE=''
 ${setup}
 })()`)
 const ready=run(select,nav,cv,class {},{File})
 assert.ok(row.inert)
 finish(new Blob(['png']))
 await ready
 assert.equal(row.inert,false)
 if(mode==='desktop'){
  assert.equal(save.onclick,undefined)
  assert.ok(save.href.startsWith('data:image/png'))
  continue
 }
 assert.equal(image.src,save.href)
 await save.onclick({preventDefault(){}})
 assert.equal(hint.hidden,!['error','unsupported'].includes(mode))
 if(mode==='ios'){
  assert.deepEqual(Object.keys(payload),['files'])
  assert.equal(payload.files[0].type,'image/png')
  assert.equal(payload.files[0].name,save.download)
 }
}
