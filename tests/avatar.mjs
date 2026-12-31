import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import worker from '../worker.mjs'
import {quota,mock} from './quota-fixture.mjs'
const app=readFileSync('public/app.js','utf8')
const code=app.slice(app.indexOf('function rankReplies'),app.indexOf('function show(id'))
const api='https://api.fxtwitter.com/2/profile/'
const cdn='https://pbs.twimg.com/profile_images/'
for(const mode of ['success','404','broken','both']){
 const calls=[]
 class Image {
  set src(url){
   this.url=url
   if(mode==='broken'&&url.includes('200x200'))this.onerror()
   else this.onload()
  }
 }
 const fetch=async(url,init)=>{
  calls.push(url)
  if(url===api+'target')return mode==='404'||mode==='both'?new Response(null,{status:404}):
   Response.json({user:{avatar_url:cdn+'fx_normal.jpg'}})
  assert.deepEqual(JSON.parse(init.body),{id:'target',avatarOnly:true})
  if(mode==='both')return new Response(null,{status:503})
  return worker.fetch(new Request('https://example.org'+url,{...init,headers:{...init.headers,Origin:'https://example.org'}}),quota('key'))
 }
 mock(async url=>{
  calls.push(url)
  return Response.json({data:{avatarUrl:cdn+'backup.jpg'}})
 })
 const {preloadPortrait,rankReplies}=Function('API','Image','fetch',code+';return {preloadPortrait,rankReplies}')(api,Image,fetch)
 assert.deepEqual(rankReplies('me',[{reply:'ME'},{reply:'@Target'},{reply:'target'}]),[['target',2]])
 assert.equal(await preloadPortrait(),null)
 const pic=await preloadPortrait('target')
 assert.equal(pic?.url,mode==='both'?undefined:cdn+(mode==='success'?'fx_200x200.jpg':'backup.jpg'))
 assert.deepEqual(calls,[api+'target',...mode==='success'?[]:mode==='both'?['/api/rewind']:['/api/rewind','https://api.twittrapi.com/user/by/username/target?format=simple']])
}
const share=app.slice(app.indexOf('  const text=(jp?year'),app.indexOf('  let imageFile'))
for(const jp of [true,false]){
 const a={}
 Function('jp','$','year','fmt','posts','partial','likes','total','T','SITE',share)(jp,()=>a,2026,String,[],false,0,0,[],'https://tweet.ebii.net/')
 assert.equal(new URL(a.href).searchParams.get('text').split('#TweetRewind').length,2)
}
