import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8')
class Element{
 children=[]
 append(x){this.children.push(x);x.parent=this}
 prepend(x){this.children.unshift(x)}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this)}
 get childElementCount(){return this.children.length}
}
const code=app.slice(app.indexOf('function previews('),app.indexOf('function show(id'))
const {tokens,previews,showPost}=Function('Image','document',code+'\nreturn {tokens:tokenizer("en",wordStop),previews,showPost}')(Element,{createElement:()=>new Element()})
assert.deepEqual([...tokens('京都駅で音楽制作してました。曲が好きです。@user https://t.co/abcd')],['京都','駅','音楽','制作','曲','好き'])
assert.deepEqual([...tokens('ＷｅｂＧＰＵ #初音ミク #初音ミク www')],['webgpu','#初音ミク','#初音ミク'])
assert.deepEqual([...tokens('the train and music')],['train','music'])
const photo={url:'https://pbs.twimg.com/media/a.jpg?name=orig',altText:'写真'}
const video={thumbnail_url:'https://pbs.twimg.com/ext_tw_video_thumb/b.jpg'}
const images=previews({all:[photo,video,{url:'https://pbs.twimg.com.example.org/x'}]})
assert.deepEqual(images,[{src:photo.url.replace('orig','small'),alt:'写真'},{src:video.thumbnail_url,alt:''}])
assert.deepEqual(previews({photos:[photo],videos:[video]}),images)
assert.equal(previews({all:Array(5).fill(photo)}).length,4)
const box=new Element()
showPost(box,{text:'',images},true)
const [a,b]=box.children[0].children
a.onerror()
assert.equal(box.children[0].childElementCount,1)
b.onerror()
assert.equal(box.children[0].textContent,'投稿内容を表示できません')
