importScripts('/kuromoji-0.1.2/build/kuromoji.js')
const ready=new Promise((resolve,reject)=>{
 kuromoji.builder({dicPath:'/kuromoji-0.1.2/dict/'}).build((err,k)=>err?reject(err):resolve(k))
}).catch(()=>null)

function words(k,text,stop,singles){
 const result=new Set()
 const body=text.normalize('NFKC').toLowerCase().replace(/https?:\/\/\S+|@\w+|&(?:amp|lt|gt);/g,' ')
 for(const part of body.split(/(#[\p{L}\p{M}\d_]+|[a-z][a-z0-9_]*)/u)){
  if(!part)continue
  if(part.startsWith('#')){
   if(/^#\p{L}[\p{L}\p{M}\d_]{0,17}$/u.test(part))result.add(part)
   continue
  }
  if(/^[a-z]/.test(part)){
   if(!stop.has(part)&&!/^w+$/.test(part)&&(part==='x'||part.length>=2&&part.length<=18))result.add(part)
   continue
  }
  let noun=''
  function flush(){
   if((noun.length>=2||singles.has(noun))&&!stop.has(noun))result.add(noun)
   noun=''
  }
  for(const t of k.tokenize(part)){
   const w=t.surface_form
   if(t.pos!=='名詞'||!/^\p{L}[\p{L}ー]*$/u.test(w)||stop.has(w)||w.length>18){
    flush();continue
   }
   if(t.pos_detail_1==='接尾'){
    if(noun&&/^(作り|づくり|落ち|曲|駅|線|祭|会|部|大学|研究所|化|版)$/.test(w)&&noun.length+w.length<=18)noun+=w
    flush();continue
   }
   if(!['一般','固有名詞','サ変接続'].includes(t.pos_detail_1)||w==='作り'||w==='落ち'){
    flush();continue
   }
   if(noun===w||noun.length+w.length>18)flush()
   noun+=w
  }
  flush()
 }
 return [...result]
}

self.onmessage=async({data})=>{
 const k=await ready
 if(!k)return self.postMessage(null)
 const stop=new Set(data.stop),singles=new Set(data.singles)
 self.postMessage(data.texts.map(text=>words(k,text,stop,singles)))
}
