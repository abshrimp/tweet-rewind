import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const read=path=>readFileSync('public/'+path,'utf8')
const app=read('app.js')
const lists=Function(app.slice(app.indexOf('const wordStop='),app.indexOf('function tokenizer('))+
 'return {stop:[...wordStop,...skipJa],singles:[...singleJa]}')()
let output
const context=vm.createContext({
 setTimeout,clearTimeout,console,
 XMLHttpRequest:class {
  open(method,path){this.path=path}
  send(){
   this.status=200
   this.response=Uint8Array.from(readFileSync('public'+this.path)).buffer
   setTimeout(()=>this.onload(),0)
  }
 },
 importScripts:path=>vm.runInContext(read(path.slice(1)),context),
 postMessage:rows=>{output=structuredClone(rows)}
})
context.self=context
vm.runInContext(read('words-ja.js'),context)
const texts=['アプリを作ります','時間割を作りたい','曲を作った','鯖落ちした','曲作りが楽しい','大学生活','神すぎる','鯖が落ちた','今日 自分 最近 予約 予約','ＷｅｂＧＰＵ #初音ミク #初音ミク @abc https://t.co/test','ボカロ']
await context.onmessage({data:{...lists,texts}})
assert.deepEqual(output,[['アプリ'],['時間割'],['曲'],['鯖落ち'],['曲作り'],['大学生活'],['神'],['鯖'],['予約'],['webgpu','#初音ミク'],['ボカロ']])
