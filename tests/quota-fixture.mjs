import {TrialQuota} from '../worker.mjs'
export function quota(keys,options={},initial){
 const objects=new Map()
 return {TWITTRAPI_KEYS:keys,REWIND_LIMIT:{limit:async()=>({success:true})},
  TRIAL_QUOTA:{getByName(name){
   if(!objects.has(name)){
    const data=new Map(initial?[["quota",structuredClone(initial)]]:[])
    const obj=new TrialQuota({storage:{get:k=>structuredClone(data.get(k)),put:(k,v)=>data.set(k,structuredClone(v))}},{TWITTRAPI_KEYS:keys,...options})
    objects.set(name,{fetch:(url,init)=>obj.fetch(new Request(url,init))})
   }
   return objects.get(name)
  }}}
}
export function mock(fn){
 globalThis.fetch=fn
}
