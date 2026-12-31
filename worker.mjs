import {closed as buildClosed} from './season.mjs'
const unavailable = (error='unavailable',status=503) =>
  Response.json({error}, {status,headers:{'Cache-Control':'no-store'}})
const reasons = {401:'invalid_key',402:'balance_or_trial',403:'access_denied',429:'rate_limited'}

const keysOf=env=>[...new Set((env.TWITTRAPI_KEYS||'').split(/[\s,，]+/).map(k=>k.replace(/^["']|["']$/g,'')).filter(Boolean))]
async function keyName(key){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))
  return Array.from(new Uint8Array(hash)).join('-')
}
const upstream=(key,path)=>fetch('https://api.twittrapi.com/'+path,{
  headers:{'X-API-KEY':key,'Accept':'application/json','User-Agent':'TweetRewind/1.0 (+https://tweet.ebii.net/)'},
  redirect:'manual',signal:AbortSignal.timeout(8500)
})
async function waitUntil(deadline){
  for(let ms=deadline-Date.now();ms>0;ms=deadline-Date.now()){
    await new Promise(resolve=>setTimeout(resolve,ms))
  }
}
// One object per key. Only pace request starts and persist provider cooldowns.
export class TrialQuota {
  constructor(state,env){
    this.storage=state.storage
    this.env=env
    this.tail=Promise.resolve()
    this.changes=Promise.resolve()
    this.nextStart=0
    const rate=Number(env.TWITTRAPI_RPS)
    this.rps=Number.isInteger(rate)&&rate>=1&&rate<=30?rate:3
    this.interval=Math.ceil(1000/this.rps)
    this.pending=0
  }
  async fetch(request){
    if(new URL(request.url).pathname==='/rotate'){
      const n=await this.storage.get('offset')||0
      await this.storage.put('offset',n+1)
      return Response.json(n)
    }
    if(this.pending>=Math.max(8,this.rps*3))return unavailable('rate_limited',429)
    this.pending++
    try{
      const {index,path,name}=await request.json()
      const key=keysOf(this.env)[index]
      if(!key||await keyName(key)!==name)return unavailable('missing_keys')
      // Queue launches, never the upstream response. Cooldown updates can run during sleep.
      const task=this.tail.then(async()=>{
        await waitUntil(this.nextStart)
        return this.lock(()=>this.launch(key,path))
      })
      this.tail=task.then(()=>{},()=>{})
      const ticket=await task
      if(ticket instanceof Response)return ticket
      const res=await ticket.response
      if(!res)return unavailable('upstream_network',502)
      if(reasons[res.status])return await this.lock(()=>this.pause(res,reasons[res.status]))
      return new Response(res.body,{status:res.status,headers:{'X-Upstream':'1'}})
    }finally{this.pending--}
  }
  lock(fn){
    const task=this.changes.then(fn)
    this.changes=task.then(()=>{},()=>{})
    return task
  }
  async pause(res,reason){
    const q=await this.storage.get('quota')
    const retry=res.headers.get('Retry-After')
    const wait=Number(retry)*1000||Date.parse(retry)-Date.now()
    const until=Date.now()+(res.status===429?(wait>0?wait:2000):900000)
    if(until>q.until){q.until=until;q.reason=reason}
    await this.storage.put('quota',q)
    await res.body?.cancel()
    return unavailable(reason,res.status===429?429:503)
  }
  async launch(key,path){
    const {next=0,until=0,reason,calls=0}=await this.storage.get('quota')||{}
    const interval=path.startsWith('search?')?Math.max(100,this.interval):this.interval
    if(until>Date.now()&&Object.values(reasons).includes(reason))
      return unavailable(reason,reason==='rate_limited'?429:503)
    await waitUntil(next)
    // Drop cached balances and local spending caps from older deployments.
    await this.storage.put('quota',{next:Date.now()+interval,until:0,calls:calls+1})
    const response=upstream(key,path).catch(()=>null)
    this.nextStart=Date.now()+interval
    return {response}
  }
}

async function read(env,path){
  if(!env.TRIAL_QUOTA)throw unavailable('missing_quota')
  const keys=keysOf(env)
  const start=keys.length===1?0:
    (await (await env.TRIAL_QUOTA.getByName('rotation').fetch('https://quota.internal/rotate')).json())%keys.length
  let failure
  for(let i=0;i<keys.length;i++){
    const index=(start+i)%keys.length
    const name=await keyName(keys[index])
    const stub=env.TRIAL_QUOTA.getByName(name)
    for(let attempt=0;attempt<2;attempt++){
      const res=await stub.fetch('https://quota.internal/',{method:'POST',body:JSON.stringify({index,path,name})})
      if(!res.headers.has('X-Upstream')){
        if(res.status===502&&!attempt)continue
        failure=res
        break
      }
      if((res.status===400||res.status===422)&&path.includes('&cursor=')){
        const error=await res.text().catch(()=>'')
        if(/cursor/i.test(error))throw unavailable('invalid_cursor',422)
        throw unavailable('upstream_'+res.status,502)
      }
      if(!res.ok){
        await res.body?.cancel()
        if(res.status>=500&&!attempt&&!env.streaming)continue
        if(res.status===409)throw unavailable('search_busy',503)
        throw unavailable('upstream_'+res.status,502)
      }
      const data=await res.json().catch(()=>null)
      if(data?.error==='search_busy'||(data?.code==='busy'&&data.retryable===true))
        throw unavailable('search_busy',503)
      if(!data)throw unavailable('invalid_json',502)
      return data
    }
  }
  throw failure
}

async function onRequestPost({request,env}) {
  if (request.headers.get('Origin')!==new URL(request.url).origin ||
      request.headers.get('Content-Type')!=='application/json') return new Response(null,{status:403})
  const keys=keysOf(env)
  if (!keys.length) return unavailable('missing_keys')
  const input = await request.json().catch(()=>null)
  if(input?.postId!==undefined){
    const post=input.postId
    if(typeof post!=='string'||!/^\d{1,25}$/.test(post))return new Response(null,{status:400})
    try{
      const {data}=await read(env,'tweet/'+post+'?format=simple')
      const author=Array.isArray(data)&&data.find(t=>String(t?.id)===post)?.author
      if(!author?.username||!/^\w{1,15}$/.test(author.username)||!/^\d{1,25}$/.test(author.id))
        return unavailable('profile_unavailable',404)
      return Response.json({id:author.username,uid:String(author.id)},{headers:{'Cache-Control':'no-store'}})
    }catch(e){return e instanceof Response?e:unavailable('processing_failed',502)}
  }
  const {id, cursor=''} = input||{}
  const search=input?.search===true
  const since=input?.since
  const until=input?.until
  if(search&&(!/^\d{4}-\d{2}-\d{2}$/.test(since)||!/^\d{4}-\d{2}-\d{2}$/.test(until)||
    !Number.isFinite(Date.parse(since))||!Number.isFinite(Date.parse(until))||since>=until||
    Date.parse(until)-Date.parse(since)>32*864e5))return new Response(null,{status:400})
  let uid = input?.uid||''
  if (typeof id!=='string'||!/^\w{1,15}$/.test(id)||typeof uid!=='string'||!/^\d{0,25}$/.test(uid)||
      typeof cursor!=='string'||cursor.length>4096) return new Response(null,{status:400})
  if(request.headers.get('Accept')==='text/event-stream'&&!input.avatarOnly){
    return streamPages(env,input,request.headers.get('CF-Connecting-IP')||'local')
  }
  return getPage(env,input)
}

function streamPages(env,input,key){
  const encoder=new TextEncoder()
  const seen=new Set()
  let cancelled=false
  // Bound Durable Object calls including rotation and retries, even with many keys.
  let remaining=44
  const scoped={streaming:true,TWITTRAPI_KEYS:env.TWITTRAPI_KEYS,TRIAL_QUOTA:env.TRIAL_QUOTA&&{
    getByName(name){
      const stub=env.TRIAL_QUOTA.getByName(name)
      return {fetch(...args){
        if(remaining--<=0||cancelled)throw unavailable('stream_budget')
        return stub.fetch(...args)
      }}
    }
  }}
  const body=new ReadableStream({
    cancel(){cancelled=true},
    async pull(controller){
      const cursor=input.cursor||''
      const allowed=!seen.size||(await env.REWIND_LIMIT.limit({key})).success
      if(cancelled)return
      seen.add(cursor)
      const response=allowed?await getPage(scoped,input):unavailable('rate_limited',429)
      const page=await response.json()
      if(cancelled)return
      if(!response.ok)page.status=response.status
      const done=!page.next||seen.has(page.next)||seen.size>=12||remaining<6
      controller.enqueue(encoder.encode('data: '+JSON.stringify({...page,done})+'\n\n'))
      if(done)controller.close()
      else input={...input,uid:page.uid,cursor:page.next}
    }
  },{highWaterMark:0})
  return new Response(body,{headers:{
    'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-transform'
  }})
}

async function getPage(env,input){
  const {id,cursor='',since,until}=input
  const search=input.search===true
  let uid=input.uid||''
  try {
    let joined=0
    if (!uid || input.avatarOnly===true) {
      const {data} = await read(env,'user/by/username/'+id+'?format=simple')
      if(input.avatarOnly===true){
        if(!/^https:\/\/pbs\.twimg\.com\//.test(data?.avatarUrl))return unavailable('avatar_unavailable',404)
        return Response.json({avatarUrl:data.avatarUrl},{headers:{'Cache-Control':'no-store'}})
      }
      if (!data || data.protected || !/^\d+$/.test(data.id)) return unavailable('profile_unavailable',404)
      uid=String(data.id)
      joined=Date.parse(data.createdAt)||0
    }
    const params=new URLSearchParams({format:'simple',count:'20'})
    if(cursor) params.set('cursor',cursor)
    let endpoint='user/'+uid+'/tweetsAndReplies?'+params
    if(search){
      const query='from:'+id+' since:'+since+' until:'+until
      const searchParams=new URLSearchParams({searchItem:query,category:'Latest',count:'20',format:'simple'})
      if(cursor)searchParams.set('cursor',cursor)
      endpoint='search?'+searchParams
    }
    const page=await read(env,endpoint)
    if(!Array.isArray(page.data)||typeof page.hasNextPage!=='boolean'||
       (page.hasNextPage && (!page.nextCursor||typeof page.nextCursor!=='string'))) return unavailable('invalid_timeline',502)
    const posts=page.data.filter(t=>t?.author?.username?.toLowerCase()===id.toLowerCase() &&
      (!t.author.id||String(t.author.id)===uid)&&!t.retweetOf&&/^\d+$/.test(t.id)&&Date.parse(t.createdAt)>0)
      .map(t=>({id:String(t.id),time:Date.parse(t.createdAt),text:String(t.text||''),
        likes:Number(t.counts?.likes)||0,reply:t.replyTo?.username||null,
        media:{all:(Array.isArray(t.media)?t.media:[]).filter(Boolean).map(m=>({url:m.previewUrl||m.url,altText:m.altText}))}}))
    return Response.json({posts,uid,joined,next:page.hasNextPage?page.nextCursor:null},
      {headers:{'Cache-Control':'no-store'}})
  } catch (e){return e instanceof Response?e:unavailable('processing_failed',502)}
}

export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname
    const closed=buildClosed||/^(true|1)$/i.test(String(env.REWIND_CLOSED??'').trim())
    if(closed&&path==='/config.js'){
      const asset=await env.ASSETS.fetch(new Request(new URL('/config.js',request.url)))
      if(!asset.ok)return asset
      return new Response(await asset.text()+'\nwindow.REWIND_CLOSED=true;\n',{
        headers:{'Content-Type':'application/javascript','Cache-Control':'no-store'}
      })
    }
    if(path!=='/api'&&!path.startsWith('/api/'))return env.ASSETS.fetch(request)
    if(closed)return unavailable('rewind_closed',503)
    if (path !== '/api/rewind') return new Response(null,{status:404})
    if (request.method !== 'POST') return new Response(null,{status:405,headers:{Allow:'POST'}})
    const key = request.headers.get('CF-Connecting-IP') || 'local'
    if (!(await env.REWIND_LIMIT.limit({key})).success)
      return new Response(null,{status:429,headers:{'Retry-After':'60'}})
    return onRequestPost({request,env})
  }
}
