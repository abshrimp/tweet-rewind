// 巻き戻しの残像: その画面の主役(数字・単語・アイコン)を特大で連ねる。めくると開いて、すっと畳まれる
const BG=(()=>{
const ICONS={"pencil": "M227.31,73.37,182.63,28.68a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H92.69A15.86,15.86,0,0,0,104,219.31L227.31,96a16,16,0,0,0,0-22.63ZM192,108.68,147.31,64l24-24L216,84.68Z", "heart": "M240,102c0,70-103.79,126.66-108.21,129a8,8,0,0,1-7.58,0C119.79,228.66,16,172,16,102A62.07,62.07,0,0,1,78,40c20.65,0,38.73,8.88,50,23.89C139.27,48.88,157.35,40,178,40A62.07,62.07,0,0,1,240,102Z", "trophy": "M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z", "moon": "M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm65.14,94.33A88.07,88.07,0,0,1,105.67,46.86a8,8,0,0,0-10.6-9.06A96,96,0,1,0,218.2,160.93a8,8,0,0,0-9.06-10.6Z", "chat": "M132,24A100.11,100.11,0,0,0,32,124v84a16,16,0,0,0,16,16h84a100,100,0,0,0,0-200Zm32,128H96a8,8,0,0,1,0-16h68a8,8,0,0,1,0,16Zm0-32H96a8,8,0,0,1,0-16h68a8,8,0,0,1,0,16Z", "fire": "M143.38,17.85a8,8,0,0,0-12.63,3.41l-22,60.41L84.59,58.26a8,8,0,0,0-11.93.89C51,87.53,40,116.08,40,144a88,88,0,0,0,176,0C216,84.55,165.21,36,143.38,17.85Zm40.51,135.49a57.6,57.6,0,0,1-46.56,46.55A7.65,7.65,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z", "rewind": "M232,71.84V184.16a15.92,15.92,0,0,1-24.48,13.34L128,146.86v37.3a15.92,15.92,0,0,1-24.48,13.34L15.33,141.34a15.8,15.8,0,0,1,0-26.68L103.52,58.5A15.91,15.91,0,0,1,128,71.84v37.3L207.52,58.5A15.91,15.91,0,0,1,232,71.84Z"} // Phosphor Icons (MIT)
const paths=Object.fromEntries(Object.entries(ICONS).map(([k,d])=>[k,new Path2D(d)]))
const cv=document.querySelector('#bg'),c=cv.getContext('2d')
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
let look,time=0,kick=0,prev=0,raf,born=-1e4
// 残像を奥から手前へ重ねる。at:[x,y](画面比) go:[x,y](1枚ごとのずれ) turn:傾き size:高さ(960基準)
function echo(c,W,H,l,t,open,grow){
 const s=H/960,{at,go,turn=0,size,twist=0,n=15}=l.move
 c.fillStyle=l.c[0];c.fillRect(0,0,W,H)
 for(let i=n;i>=0;i--){
  const wave=1+.16*Math.sin(t*.9-i*.42),d=i*grow*(wave+open*.55)*s
  c.save()
  c.translate(W*at[0]+go[0]*d,H*at[1]+go[1]*d)
  c.rotate(turn+twist*i*grow*(1+open*.4)+.012*Math.sin(t*.7-i*.3))
  c.fillStyle=i%2?l.c[0]:l.e[(i/2)%l.e.length]
  if(l.icon){const k=size*s/256;c.scale(k,k);c.translate(-128,-128);c.fill(paths[l.icon])}
  else{c.font='700 '+size*s+'px NumNarrow,"IBM Plex Sans JP",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(l.word||'2026',0,0)}
  c.restore()
 }
}
function tick(t){
 raf=still?0:requestAnimationFrame(tick)
 if(!still&&t-prev<15)return
 const dt=Math.min(.06,(t-prev)/1000);prev=t
 time+=dt*(1-kick*.5);kick*=Math.pow(.012,dt)
 const d=Math.min(devicePixelRatio||1,2),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d)
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 const k=still?1:Math.min(1,(t-born)/800)
 echo(c,w,h,look,time,Math.abs(kick)/9,1-Math.pow(1-k,4))
}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden&&look)raf=requestAnimationFrame(tick)})
document.fonts?.load('700 40px NumNarrow','0123456789').catch(()=>{})
return{
 // power: 巻き戻す勢い（負なら早送り）
 set(l,power=0){
  if(l!==look)born=performance.now()
  look=l;document.body.style.background=l.c[0]
  if(power)kick=still?0:power
  cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)
 }
}
})()
