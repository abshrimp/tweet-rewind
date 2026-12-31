// public/index.html（日本語・雛形）から、言語別ページと sitemap.xml を作る
// あわせて、集計する年を public/config.js に書き込む
// 使い方: REWIND_YEAR=2026 node scripts/build-pages.mjs（省略すると 2026）
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const dir=new URL('../public/',import.meta.url)
const read=f=>readFileSync(new URL(f,dir),'utf8'),write=(f,s)=>writeFileSync(new URL(f,dir),s)
const year=process.env.REWIND_YEAR?.trim()||'2026'
if(!/^20\d\d$/.test(year))throw Error('REWIND_YEAR は 2026 のような4桁の西暦にしてください: '+year)
const closedFlag=process.env.REWIND_CLOSED?.trim().toLowerCase()||'false'
if(!['true','false','1','0'].includes(closedFlag))throw Error('REWIND_CLOSED は true/false または 1/0 を指定してください')
const closed=closedFlag==='true'||closedFlag==='1'
writeFileSync(new URL('../season.mjs',import.meta.url),`export const closed=${closed}\n`)
const first=process.env.TWITTRAPI_FIRST?.trim().toLowerCase()||'false'
if(!['true','false','1','0'].includes(first))throw Error('TWITTRAPI_FIRST は true/false または 1/0 を指定してください')
const timeout=Number(process.env.FXTWITTER_TIMEOUT_MS?.trim()||8000)
if(!Number.isInteger(timeout)||timeout<1||timeout>120000)throw Error('FXTWITTER_TIMEOUT_MS は1〜120000の整数を指定してください')
const probe=Number(process.env.FXTWITTER_PROBE_INTERVAL_MS?.trim()||5000)
if(!Number.isInteger(probe)||probe<0||probe>3600000||(probe>0&&probe<1000))throw Error('FXTWITTER_PROBE_INTERVAL_MS は0または1000〜3600000の整数を指定してください')
write('config.js',`window.REWIND_YEAR=${year}
window.REWIND_CLOSED=${closed}
window.TWITTRAPI_FIRST=${first==='true'||first==='1'}
window.FXTWITTER_TIMEOUT_MS=${timeout}
window.FXTWITTER_PROBE_INTERVAL_MS=${probe}
`)
const stamp=f=>createHash('sha256').update(readFileSync(new URL(f,dir))).digest('hex').slice(0,8)
const app=read('app.js'),base=read('index.html').replace(/20\d\d年/g,year+'年')
 // 更新がすぐ届くよう、ファイルの中身から作った番号を URL に付ける
 .replace(/"\/((?:app|bg|config)\.js|style\.css|fonts\.css|og(?:-en)?\.png)(?:\?v=\w+)?"/g,(_,f)=>'"/'+f+'?v='+stamp(f)+'"')
 .replace(/(\/og(?:-en)?\.png)\?v=\w+/g,(_,f)=>f+'?v='+stamp(f.slice(1)))
write('index.html',base)
const site=/const SITE='([^']+)'/.exec(app)[1]
const languages=JSON.parse(/^const languages=(.+)$/m.exec(app)[1])
const yearLabels=JSON.parse(/^const yearLabels=(.+)$/m.exec(app)[1])
for(const l of languages)if(yearLabels[l[0]])l[12]=yearLabels[l[0]].replace('{y}',year)
const notices=[.../const notices=\[\n([\s\S]+?)\n\]/.exec(app)[1].matchAll(/^'(.*)',?$/gm)].map(m=>m[1].split('|'))
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const pick=re=>{const m=re.exec(base);if(!m)throw Error('index.html に見つかりません: '+re);return m[1]}
const ja={
 title:pick(/<title>([^<]*)/),desc:pick(/name="description" content="([^"]*)/),
 h1:pick(/<h1>([^<]*)/),go:pick(/type="submit" class="go">([^<]*)/),lock:pick(/#i-lock"\/><\/svg><span>([^<]*)/),
 notice:pick(/id="notice">([^<]*)/),terms:pick(/id="terms">([^<]*)/),privacy:pick(/id="privacy">([^<]*)/)
}
languages.forEach((l,i)=>{
 const code=l[0],url=site+code+'/'
 let html=base
 const swap=(a,b)=>{if(!html.includes(a))throw Error('置き換え先がありません: '+a);html=html.replaceAll(a,b)}
 swap('<html lang="ja">',`<html lang="${code}" data-lang="${code}">`)
 swap(`<link rel="canonical" href="${site}">`,`<link rel="canonical" href="${url}">`)
 swap(`property="og:url" content="${site}"`,`property="og:url" content="${url}"`)
 swap(`"url": "${site}"`,`"url": "${url}"`)
 if(code!=='ja'){
  const [notice,terms,privacy]=notices[i]
  const desc=`${l[2]}: ${[l[12],l[15],l[20],l[21]].join(', ')}. ${l[5]}. ${l[4]}`
  swap(ja.desc,esc(desc));swap(ja.title,esc(`Tweet Rewind ${year} | ${l[2]}`))
  swap('"inLanguage": "ja"',`"inLanguage": "${code}"`);swap('og.png?v='+stamp('og.png'),'og-en.png?v='+stamp('og-en.png'));swap('/og.png','/og-en.png')
  swap(`<h1>${ja.h1}<`,`<h1>${esc(l[2])}<`);swap(`class="go">${ja.go}<`,`class="go">${esc(l[3])}<`)
  swap(`<span>${ja.lock}<`,`<span>${esc(l[4])}<`);swap(`id="notice">${ja.notice}<`,`id="notice">${esc(notice)}<`)
  swap(`id="terms">${ja.terms}<`,`id="terms">${esc(terms)}<`);swap(`id="privacy">${ja.privacy}<`,`id="privacy">${esc(privacy)}<`)
 }
 mkdirSync(new URL(code+'/',dir),{recursive:true});write(code+'/index.html',html)
})
const codes=languages.map(l=>l[0])
const alternates=codes.map(c=>`<xhtml:link rel="alternate" hreflang="${c}" href="${site}${c}/"/>`).join('')+`<xhtml:link rel="alternate" hreflang="x-default" href="${site}"/>`
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['',...codes.map(c=>c+'/')].map(p=>`<url><loc>${site}${p}</loc>${alternates}</url>\n`).join('')}</urlset>
`)
console.log(codes.length+' 言語のページ（'+year+'年）と sitemap.xml を書き出しました')

// Serve the browser bundle, compressed IPADIC and attribution from our own origin.
import {cpSync} from 'node:fs'
const kuromoji=new URL('../node_modules/kuromoji/',import.meta.url)
const target=new URL('kuromoji-0.1.2/',dir)
mkdirSync(target,{recursive:true})
for(const file of ['build/kuromoji.js','dict','LICENSE-2.0.txt','NOTICE.md']){
 cpSync(new URL(file,kuromoji),new URL(file,target),{recursive:true})
}

const anybody=new URL('../node_modules/@fontsource-variable/anybody/',import.meta.url)
mkdirSync(new URL('fonts/',dir),{recursive:true})
cpSync(new URL('files/anybody-latin-standard-normal.woff2',anybody),new URL('fonts/stats.woff2',dir))
cpSync(new URL('LICENSE',anybody),new URL('fonts/stats-LICENSE.txt',dir))
