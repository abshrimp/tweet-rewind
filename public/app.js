const $=s=>document.querySelector(s),year=Number(window.REWIND_YEAR)||2026,start=+new Date(year,0,1),end=+new Date(year+1,0,1),zone=Intl.DateTimeFormat().resolvedOptions().timeZone
const languages=[["ja", "日本語", "Xでの2026年を振り返ろう", "振り返りを始める", "非公開アカウントは利用できません。", "返信を含む・リポストを除く", "", "閉じる", "戻る", "次へ", "まとめ", "最初から", "今年の投稿数", "投稿した日数", "最も投稿した月", "もらったいいね", "最多いいね数", "一番投稿した日", "よく投稿した時間帯", "よく投稿した曜日", "よく使った単語", "一番リプを送った相手", "最長連続投稿日数", "投稿", "日", "いいね", "返信した相手", "画像を保存", "Xで共有", "共有", "ツイートは全て取得できない可能性があり、取得できた分のみで集計します。", "取得できません。IDや公開設定を確認し、後で再試行してください。", "取得中", "投稿した日の平均", "返信", "回"], ["en", "English", "Your year in posts", "Start rewind", "Private accounts are not supported.", "Replies included, reposts excluded", "", "Close", "Back", "Next", "Summary", "Replay", "Posts this year", "Active days", "Busiest month", "Likes received", "Most likes on one post", "Busiest date", "Peak hour", "Busiest weekday", "Top words", "Most replied to", "Longest streak", "Posts", "days", "Likes", "Top replies to", "Save image", "Share on X", "Share", "Some posts may be unavailable. Only retrieved posts are counted.", "Unable to load. Check the handle and visibility, then retry later.", "Loading", "Per active day", "Replies", "uses"], ["ko", "한국어", "게시물로 돌아보는 한 해", "시작하기", "비공개 계정은 지원하지 않습니다.", "답글 포함 · 재게시 제외", "", "닫기", "이전", "다음", "요약", "다시 보기", "올해 게시물", "활동 일수", "가장 활발한 달", "받은 마음", "최다 마음 수", "가장 활발한 날", "주요 활동 시간", "주요 활동 요일", "자주 쓴 단어", "가장 많이 답글을 보낸 상대", "최장 연속 기록", "게시물", "일", "마음", "답글 상대", "이미지 저장", "X에 공유", "공유", "일부 게시물은 가져오지 못할 수 있으며, 가져온 게시물만 집계합니다.", "계정과 공개 설정을 확인하고 다시 시도하세요.", "불러오는 중", "활동일 평균", "답글", "회"], ["zh-Hans", "简体中文", "用帖子回顾这一年", "开始回顾", "不支持私密账号。", "包含回复，不含转帖", "", "关闭", "返回", "下一页", "总结", "重播", "今年发帖数", "活跃天数", "最活跃的月份", "收到的赞", "单帖最高点赞数", "最活跃的一天", "最活跃的时段", "最活跃的星期", "常用词", "回复最多的人", "最长连续发帖天数", "帖子", "天", "赞", "回复对象", "保存图片", "分享到 X", "分享", "可能无法获取所有帖子，仅统计已获取的帖子。", "请检查用户名和隐私设置，稍后重试。", "加载中", "活跃日平均", "回复", "次"], ["zh-Hant", "繁體中文", "用貼文回顧這一年", "開始回顧", "不支援私人帳號。", "包含回覆，不含轉發", "", "關閉", "返回", "下一頁", "總結", "重播", "今年貼文數", "活躍天數", "最活躍的月份", "收到的讚", "單篇最高按讚數", "最活躍的一天", "最活躍的時段", "最活躍的星期", "常用詞", "回覆最多的人", "最長連續發文天數", "貼文", "天", "讚", "回覆對象", "儲存圖片", "分享到 X", "分享", "可能無法取得所有貼文，僅統計已取得的貼文。", "請檢查帳號和隱私設定，稍後重試。", "載入中", "活躍日平均", "回覆", "次"], ["es", "Español", "Tu año en publicaciones", "Empezar", "No se admiten cuentas privadas.", "Incluye respuestas, excluye reposts", "", "Cerrar", "Atrás", "Siguiente", "Resumen", "Repetir", "Publicaciones del año", "Días activos", "Mes más activo", "Me gusta recibidos", "Máximo de Me gusta", "Día más activo", "Hora punta", "Día de la semana", "Palabras frecuentes", "A quién más respondiste", "Racha más larga", "Posts", "días", "Me gusta", "Respuestas a", "Guardar", "Compartir en X", "Compartir", "Puede que falten publicaciones. Solo se cuentan las obtenidas.", "Comprueba la cuenta y su privacidad e inténtalo más tarde.", "Cargando", "Por día activo", "Respuestas", "veces"], ["fr", "Français", "Votre année en posts", "Commencer", "Comptes privés non pris en charge.", "Réponses incluses, reposts exclus", "", "Fermer", "Retour", "Suite", "Bilan", "Revoir", "Posts de l’année", "Jours actifs", "Mois le plus actif", "J’aime reçus", "Record de J’aime", "Jour le plus actif", "Heure de pointe", "Jour de la semaine", "Mots fréquents", "Votre destinataire principal", "Plus longue série", "Posts", "jours", "J’aime", "Réponses à", "Enregistrer", "Partager sur X", "Partager", "Certains posts peuvent manquer. Seuls les posts récupérés sont comptés.", "Vérifiez le compte et sa visibilité, puis réessayez.", "Chargement", "Par jour actif", "Réponses", "fois"], ["de", "Deutsch", "Dein Jahr in Posts", "Starten", "Private Konten werden nicht unterstützt.", "Mit Antworten, ohne Reposts", "", "Schließen", "Zurück", "Weiter", "Rückblick", "Nochmal", "Posts des Jahres", "Aktive Tage", "Aktivster Monat", "Erhaltene Likes", "Meiste Likes pro Post", "Aktivster Tag", "Aktivste Stunde", "Aktivster Wochentag", "Häufige Wörter", "Meiste Antworten an", "Längste Serie", "Posts", "Tage", "Likes", "Antworten an", "Speichern", "Auf X teilen", "Teilen", "Es werden nur geladene Posts gezählt. Einige können fehlen.", "Konto und Sichtbarkeit prüfen und später erneut versuchen.", "Laden", "Pro aktivem Tag", "Antworten", "Mal"], ["pt", "Português", "Seu ano em posts", "Começar", "Contas privadas não são aceitas.", "Inclui respostas, sem reposts", "", "Fechar", "Voltar", "Avançar", "Resumo", "Repetir", "Posts do ano", "Dias ativos", "Mês mais ativo", "Curtidas recebidas", "Recorde de curtidas", "Dia mais ativo", "Horário de pico", "Dia da semana", "Palavras frequentes", "A quem mais respondeu", "Maior sequência", "Posts", "dias", "Curtidas", "Respostas a", "Salvar", "Compartilhar no X", "Compartilhar", "Alguns posts podem faltar. Só contamos os obtidos.", "Confira a conta e a privacidade e tente mais tarde.", "Carregando", "Por dia ativo", "Respostas", "vezes"], ["it", "Italiano", "Il tuo anno in post", "Inizia", "Account privati non supportati.", "Risposte incluse, repost esclusi", "", "Chiudi", "Indietro", "Avanti", "Riepilogo", "Ripeti", "Post dell’anno", "Giorni attivi", "Mese più attivo", "Mi piace ricevuti", "Record di Mi piace", "Giorno più attivo", "Ora di punta", "Giorno della settimana", "Parole frequenti", "A chi hai risposto di più", "Serie più lunga", "Post", "giorni", "Mi piace", "Risposte a", "Salva", "Condividi su X", "Condividi", "Alcuni post potrebbero mancare. Contiamo solo quelli recuperati.", "Controlla account e privacy e riprova più tardi.", "Caricamento", "Per giorno attivo", "Risposte", "volte"], ["id", "Indonesia", "Setahun dalam postingan", "Mulai", "Akun privat tidak didukung.", "Termasuk balasan, tanpa repost", "", "Tutup", "Kembali", "Lanjut", "Ringkasan", "Ulangi", "Postingan tahun ini", "Hari aktif", "Bulan teraktif", "Suka diterima", "Suka terbanyak", "Tanggal teraktif", "Jam tersibuk", "Hari teraktif", "Kata teratas", "Paling sering dibalas", "Rekor beruntun", "Postingan", "hari", "Suka", "Balasan ke", "Simpan", "Bagikan di X", "Bagikan", "Sebagian postingan mungkin tidak tersedia. Hanya yang dimuat yang dihitung.", "Periksa akun dan privasi lalu coba lagi nanti.", "Memuat", "Per hari aktif", "Balasan", "kali"], ["tr", "Türkçe", "Gönderilerle yılın", "Başla", "Gizli hesaplar desteklenmez.", "Yanıtlar dahil, yeniden paylaşımlar hariç", "", "Kapat", "Geri", "İleri", "Özet", "Tekrar", "Bu yılki gönderiler", "Aktif günler", "En aktif ay", "Alınan beğeniler", "En yüksek beğeni", "En aktif tarih", "En aktif saat", "En aktif gün", "Sık kullanılan kelimeler", "En çok yanıt verdiğin kişi", "En uzun seri", "Gönderi", "gün", "Beğeni", "Yanıt verilenler", "Kaydet", "X’te paylaş", "Paylaş", "Bazı gönderiler eksik olabilir. Yalnızca alınanlar sayılır.", "Hesabı ve gizliliği kontrol edip tekrar dene.", "Yükleniyor", "Aktif gün başına", "Yanıt", "kez"]]
// 「今年」と書くと翌年に見たとき誤解になる言語は、年を明示する
const yearLabels={"ja":"{y}年の投稿数","en":"Posts in {y}","ko":"{y}년 게시물","zh-Hans":"{y}年发帖数","zh-Hant":"{y}年貼文數","id":"Postingan {y}","tr":"{y} gönderileri"}
languages.forEach(l=>{if(yearLabels[l[0]])l[12]=yearLabels[l[0]].replace('{y}',year)})
const icon=n=>'<svg class="i" aria-hidden="true"><use href="#i-'+n+'"/></svg>'
const picker=$('#lang')
function detect(tags){
 for(const tag of tags){
 const base=tag.toLowerCase().split('-')[0]
 const code=base==='zh'?(/hant|tw|hk|mo/i.test(tag)?'zh-Hant':'zh-Hans'):base
 if(languages.some(l=>l[0]===code))return code
 }
 return 'en'
}
let T,locale
picker.innerHTML=languages.map(l=>'<option value="'+l[0]+'">'+l[1]+'</option>').join('')
picker.value=document.documentElement.dataset.lang||detect(navigator.languages?.length?navigator.languages:[navigator.language||'en'])
const notices=[
'X Corp.とは無関係の非公式サイトです。|利用規約|プライバシーポリシー',
'Unofficial site, unaffiliated with X Corp.|Terms of Use|Privacy Policy',
'X Corp.와 무관한 비공식 사이트입니다.|이용약관|개인정보 처리방침',
'本站为非官方网站，与 X Corp. 无关。|使用条款|隐私政策',
'本站為非官方網站，與 X Corp. 無關。|使用條款|隱私權政策',
'Sitio no oficial sin relación con X Corp.|Condiciones de uso|Privacidad',
'Site non officiel sans lien avec X Corp.|Conditions d’utilisation|Confidentialité',
'Inoffizielle Website ohne Verbindung zu X Corp.|Nutzungsbedingungen|Datenschutz',
'Site não oficial sem vínculo com a X Corp.|Termos de uso|Privacidade',
'Sito non ufficiale indipendente da X Corp.|Termini di utilizzo|Privacy',
'Situs tidak resmi dan tidak terkait dengan X Corp.|Ketentuan penggunaan|Kebijakan privasi',
'X Corp. ile bağlantısı olmayan bağımsız bir sitedir.|Kullanım koşulları|Gizlilik politikası'
]
const docs={
ja:[
['利用規約','利用目的','Tweet Rewind は、Xの公開投稿から一年の活動を振り返る非公式サービスです。X Corp.との提携・後援関係はありません。非公開アカウントは対象外です。','利用上のお願い','本サービスを利用する際は、適用される法令とXの利用規約を守ってください。第三者の権利やプライバシーを侵害する行為、嫌がらせ、なりすまし、自動化による大量取得、サービスの運営を妨げる行為を禁止します。','集計と共有','取得制限、削除済み投稿、言語解析などの影響で結果が不完全または不正確になる場合があります。投稿の権利は各権利者に帰属します。まとめ画像には返信相手のIDや頻出単語が含まれるため、公開前に内容と共有範囲を確認してください。','変更と停止','外部サービスの仕様変更や障害などにより、提供内容を変更・停止する場合があります。規約を変更する場合は、この画面に掲載します。'],
['プライバシーポリシー','取得する情報と目的','入力したXのユーザー名を、お使いのブラウザからFxTwitterに直接送信し、公開投稿のID、本文、日時、いいね数、返信先、アカウントの登録日を取得します。返信相手の画像表示のため、最多返信先のIDをFxTwitterに送信し、画像をXの配信サーバーから取得します。これらは振り返りの集計、表示、画像生成に使います。Xのパスワードやログイン情報は求めません。','端末での処理','ブラウザの優先言語と端末のタイムゾーンを表示と集計に使います。','アクセス解析','利用状況を把握するため、Google タグ マネージャーを通じて Google アナリティクスを利用し、ページ閲覧やスタートボタンの押下を計測します。Google が Cookie 等を使用する場合があります。スタートイベントには入力したユーザー名や投稿内容を含めません。','保存と通信記録','取得した投稿は、再取得を避けるため、入力したユーザー名とともにお使いのブラウザ（IndexedDB）に保存します。運営者のサーバーには送信・保存しません。ブラウザの設定でこのサイトのデータを消去すると削除できます。共用の端末では利用後に消去してください。FxTwitterやXの配信サーバーとは直接通信するため、IPアドレスなどの接続情報が送られます。CloudflareやFxTwitter、Xが通信記録を保持する場合があります。保存した画像は端末に残ります。','外部への共有','共有操作により、選択したアプリに画像と文章が渡されるか、集計文を含むXの投稿画面が開きます。自動投稿は行いません。外部サービスでの情報の扱いは各サービスの方針に従います。']],
en:[
['Terms of Use','Purpose','Tweet Rewind is an unofficial annual review of public X posts. It is not affiliated with or sponsored by X Corp. Private accounts are excluded.','Acceptable use','Follow applicable laws and X’s terms. Do not infringe rights or privacy, harass or impersonate others, automate bulk collection or disrupt the service.','Results and sharing','API limits, deleted posts and language processing may lead to incomplete or inaccurate results. Rights remain with their holders. Check frequent words, reply recipients and your audience before sharing.','Changes','External changes or outages may require changes or suspension. Revised terms will appear here.'],
['Privacy Policy','Data and purpose','Your browser sends your X handle directly to FxTwitter to retrieve public post IDs, text, dates, likes, reply recipients and the account’s join date for statistics, display and image generation. The most replied-to handle is sent to FxTwitter to load a profile image from X. We do not request X credentials.','On your device','Browser language preferences and local time zone inform display and calculations.','Analytics','We use Google Analytics through Google Tag Manager to measure page views and start button presses. Google may use cookies. The start event does not include the entered handle or post content.','Storage and logs','To avoid fetching them again, retrieved posts are stored in your browser (IndexedDB) together with the handle you entered. They are not sent to or stored on our servers. Clear this site’s data in your browser settings to delete them, especially on shared devices. Your browser connects directly to FxTwitter and X’s image servers, so they receive connection details such as your IP address. Cloudflare, FxTwitter and X may retain request logs. Images you save remain on your device.','Sharing','Sharing sends an image and text to your chosen app or opens an X composer with summary text. Nothing is posted automatically. External services apply their own privacy policies.']]}
function legal(i,lang){
 const [title,...info]=docs[lang][i],box=$('#legalBody')
 box.lang=lang;box.replaceChildren()
 ;[title,...info].forEach((s,n)=>{const e=document.createElement(!n?'h2':n%2?'h3':'p');e.textContent=s;box.append(e)})
 box.insertAdjacentHTML('beforeend','<div id="creator">'+(lang==='ja'?'製作者':'Created by')+' <a href="https://x.com/s__hrimp" target="_blank" rel="noopener noreferrer">@s__hrimp</a></div>')
 $('#switchDoc').textContent=lang==='ja'?'English':'日本語'
 $('#switchDoc').onclick=()=>legal(i,lang==='ja'?'en':'ja')
 if(!$('#legal').open){
  $('#legal').showModal()
  $('#legal').focus({preventScroll:true})
 }
 $('#legal').scrollTop=0
}
const modal=$('#legal')
function hideLegal(){
 if(!modal.open||modal.classList.contains('leaving'))return
 const done=()=>{modal.close();modal.classList.remove('leaving')}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return done()
 modal.classList.add('leaving')
 setTimeout(done,190)
}
$('#dismiss').onclick=hideLegal
modal.oncancel=e=>{e.preventDefault();hideLegal()}
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideLegal()}}

const seasonClosed=window.REWIND_CLOSED===true
function showClosing(jp){
 const copy=$('#home .copy')
 const title=document.createElement('h1')
 const detail=document.createElement('p')
 const follow=document.createElement('p')
 const link=document.createElement('a')
 link.href='https://x.com/s__hrimp'
 link.textContent='@s__hrimp'
 link.target='_blank'
 link.rel='noopener noreferrer'
 title.textContent=jp?year+'年版のご利用ありがとうございました':'Thank you for using Tweet Rewind '+year+'!'
 detail.textContent=jp?'反響がありましたら'+(year+1)+'年も開催するかもしれません':'If there’s enough interest, we may be back in '+(year+1)+'.'
 if(jp)follow.append(link,' をフォローしてお待ちください')
 else follow.append('Follow ',link,' on X for updates.')
 copy.lang=jp?'ja':'en'
 copy.classList.add('closing')
 copy.replaceChildren(title,detail,follow)
}
function localize(){
 locale=picker.value;T=languages.find(l=>l[0]===locale);document.documentElement.lang=locale
 const labels=notices[languages.indexOf(T)].split('|')
 ;['#notice','#terms','#privacy'].forEach((k,i)=>{$(k).textContent=labels[i];if(i)$(k).onclick=()=>legal(i-1,locale==='ja'?'ja':'en')})
 $('#dismiss').setAttribute('aria-label',T[7])
 if(seasonClosed)return showClosing(locale==='ja')
 $('#home h1').textContent=T[2];$('form button').innerHTML=icon('rewind')+T[3]
 if(locale==='ja')$('#home h1').innerHTML='<span>Xでの'+year+'年を</span><span>振り返ろう</span>'
 $('#home small span').textContent=T[4]
 $('#back').setAttribute('aria-label',T[7]);$('#prev').setAttribute('aria-label',T[8])
 $('input').setAttribute('aria-label','X @username')
}

const pad=n=>String(n).padStart(2,'0'),localDay=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const weekday=(i,style='short')=>new Date(2023,0,1+i).toLocaleDateString(locale,{weekday:style})
const clock=h=>locale==='ja'?h+'時台':pad(h)+':00'

const SITE='https://tweet.ebii.net/'
const home=$('#home'),msg=$('#msg'),back=$('#back'),story=$('#story'),nav=$('nav'),main=$('main'),root=document.documentElement
// タッチ操作中は自動フォーカスの枠を隠し、外付けキーボードの Tab で戻す。
document.addEventListener("pointerdown",e=>root.classList.toggle("touch-focus",e.pointerType==="touch"),true)
document.addEventListener("keydown",e=>{if(e.key==="Tab")root.classList.remove("touch-focus")},true)
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
// c:[背景, 強調]  e:残像の色(背景と明るさを揃え、上の文字を邪魔しない)  icon/word:残像になるもの
const looks=[
 {c:['#d8ff49','#5531ed'],e:['#ffdc4d','#93f59a'],ink:'#21134f',icon:'pencil',move:{at:[.92,.2],go:[-34,46],size:430,twist:.03}},
 {c:['#ff90c9','#5531ed'],e:['#ff9fb4','#f79fe2'],ink:'#271541',move:{at:[.62,.96],go:[10,-120],size:500,turn:-.08,n:7}},
 {c:['#4221c8','#ff90c9'],e:['#7a1fc4','#2a4df0'],ink:'#d8ff49',move:{at:[.86,.24],go:[-26,42],size:520,turn:.12}},
 {c:['#ff623a','#8f0a3c'],e:['#ff8a24','#ff6f96'],ink:'#211338',icon:'heart',move:{at:[.84,.13],go:[-30,52],size:400,turn:.25,twist:-.05}},
 {c:['#aaf1ff','#5531ed'],e:['#c9cfff','#a8ffce'],ink:'#24104d',icon:'trophy',move:{at:[.74,.86],go:[-20,-50],size:540,turn:-.16}},
 {c:['#f9df53','#5531ed'],e:['#ffc04a','#cdf265'],ink:'#25154a',move:{at:[.6,.12],go:[8,50],size:460,turn:-.1}},
 {c:['#22205c','#d8ff49'],e:['#41258c','#15497c'],ink:'#a1ffdc',icon:'moon',move:{at:[.95,.16],go:[-42,44],size:460,twist:.04}},
 {c:['#ffbadb','#802052'],e:['#ffc6c4','#f6c0ee'],ink:'#3b1234',move:{at:[.78,.86],go:[-30,-110],size:640,turn:.1,n:5}},
 {c:['#c9ff54','#5531ed'],e:['#dcf75a','#b4fa7c'],ink:'#23204b',move:{at:[.6,.9],go:[20,-120],size:400,turn:-.08,n:5}},
 {c:['#4825cc','#d8ff49'],e:['#7f24cb','#2a55f0'],ink:'#ffc4ea',icon:'chat',move:{at:[.9,.2],go:[-36,48],size:440,twist:-.04}},
 {c:['#ff794e','#8f0a3c'],e:['#ffa83d','#ff86ab'],ink:'#261346',icon:'fire',move:{at:[.86,.9],go:[-24,-50],size:560,twist:-.03}},
 {c:['#261451','#d8ff49'],e:['#4d1c80','#1f3390'],ink:'#ffc4ea',icon:'rewind',move:{at:[.9,.1],go:[-44,56],size:420,turn:-.2}}
]
const cover={c:['#3923df','#d8ff49'],e:['#6d27e2','#2458f8'],ink:'#dcff44',icon:'rewind',move:{at:[.86,.1],go:[-52,50],size:520,turn:-.2}}
const loading={...cover,move:{at:[1,.5],go:[-64,0],size:620}}
let look=cover
function scene(l,power=0){
 look=l
 // 子孫の再計算漏れを防ぐため、ストーリー側にも直接渡す
 for(const {style} of [root,story]){
  l.c.forEach((c,i)=>style.setProperty('--c'+i,c));style.setProperty('--ink',l.ink)
 }
 BG.set(l,power)
}
// 数字は字幅そのものを伸び縮みさせて横幅いっぱいに収める
function fit(el,width,height){
 const wide=v=>{el.style.fontVariationSettings='"wdth" '+v;return el.offsetWidth}
 el.style.fontSize=height+'px'
 const a=wide(50),b=wide(150)
 let w=50
 if(a>width)el.style.fontSize=height*width/a+'px'
 else w=b>a+2?Math.min(92,50+100*(width-a)/(b-a)):100
 wide(w);return w
}
// 表紙の年。4桁の幅の合計を保ったまま、右から左へ伸縮が送られていく
const yearBox=$('#year')
yearBox.innerHTML=[...String(year)].map(d=>'<span>'+d+'</span>').join('')
function breathe(t){
 if(home.offsetParent===null)return
 ;[...yearBox.children].forEach((d,i)=>d.style.fontVariationSettings='"wdth" '+(74+24*Math.sin(t/1100+i*Math.PI/2)).toFixed(1))
 if(!calm)requestAnimationFrame(breathe)
}
function sizeYear(){
 if(home.offsetParent===null)return
 const kids=[...yearBox.children];yearBox.style.fontSize='100px'
 kids.forEach(d=>d.style.fontVariationSettings='"wdth" 74')
 const w=kids.reduce((s,d)=>s+d.getBoundingClientRect().width,0)
 yearBox.style.fontSize=Math.min(97*yearBox.clientWidth/w,innerHeight*(innerWidth>800?.62:.34))+'px'
}
breathe(900)
// X 内ブラウザでは下部ツールバーが表示領域の上に重なる場合がある。
const viewport=window.visualViewport
const fromX=/Twitter(?:Android| for |\b)|X for (?:iPhone|Android)/i.test(navigator.userAgent)||
 /^https:\/\/(?:[\w-]+\.)*(?:t\.co|twitter\.com|x\.com)\//i.test(document.referrer)
if(fromX)root.classList.add('from-x')
function updateHeight(){
 if(viewport&&viewport.scale!==1)return
 root.style.setProperty('--visible-height',Math.floor(viewport?.height||innerHeight)+'px')
}
updateHeight()
viewport?.addEventListener('resize',updateHeight)
function relayout(){updateHeight();sizeYear();if(render)render.fit();scene(look)}
let render,page=0
picker.onchange=()=>{localize();scene(cover)};localize();sizeYear();scene(cover)
document.fonts?.ready.then(()=>relayout())
addEventListener('resize',relayout)
back.onclick=()=>location.reload()
function begin(){main.className='playing';home.hidden=true;$('#stage').hidden=msg.hidden=back.hidden=false}
function previews(media){
 const items=media?.all?.length?media.all:[...(media?.photos||[]),...(media?.videos||[])]
 const images=[]
 for(const item of items){
  try{
   const url=new URL(item.thumbnail_url||item.url)
   if(url.origin!=='https://pbs.twimg.com'||url.username||url.password)continue
   if(url.searchParams.has('name'))url.searchParams.set('name','small')
   images.push({src:url.href,alt:item.altText||''})
   if(images.length===4)break
  }catch{continue}
 }
 return images
}
function showPost(box,top,jp){
 const text=document.createElement('p')
 text.textContent=top.text.trim()
 if(text.textContent)box.append(text)
 const gallery=document.createElement('div')
 gallery.className='gallery'
 const fallback=()=>{
  gallery.remove()
  if(!text.textContent){
   text.textContent=jp?'投稿内容を表示できません':'Preview unavailable'
   box.prepend(text)
  }
 }
 if(!top.images?.length)return fallback()
 box.append(gallery)
 for(const {src,alt} of top.images){
  const img=new Image()
  img.alt=alt
  img.referrerPolicy='no-referrer'
  img.onerror=()=>{img.remove();if(!gallery.childElementCount)fallback()}
  gallery.append(img)
  img.src=src
 }
}
 const wordStop=new Set('これ それ あれ ここ そこ こと もの ため よう さん から まで ので けど でも って です ます まし ない いる ある する なる でき たい れる なん した てる くれ ありがとう ござい ほんと 今日 自分 そして ちゃん ですか the and for you this that with https amp'.split(' '))
const skipJa=new Set(('そう なら たら たり だっ だった なく なっ なり なかっ なくて なくなる られ られる せる させ しまう しまっ ちゃう ちゃっ いく いけ いっ くる くれる もらっ もらう いただき おり おる あり あっ やっ やる できる すぎ すぎる すごい いい よい 良い よく よかっ よかった もん んで だけ とか など くらい ぐらい ほど しか こそ っていう いう 言う 思う 思っ 思い 思って わけ ところ とき ほう こんな そんな あんな どんな この その あの どの どう こう なんか なに これから いつ どこ また まだ もう ずっと ちょっと とても めっちゃ かな かも よね けれど けれども そして だから だけど ですが だし ねえ ください お願い おはよう ござい ございまし ました ません でし でした だろう でしょう ながら という について みたい みる みた みて らしい 本当 今回 最近').split(' '))
const singleJa=new Set([...'駅曲本画絵猫犬鳥車旅海山空星月雨雪風春夏秋冬朝昼夜酒肉米飯麺茶湯水花音歌声夢服靴髪家店街町島森川橋道船鉄神推沼謎鍵鯖草笑金体目手顔耳鼻口足心頭歯薬病熱部学祭球恋愛光色青赤黒白虹雲桜梅桃魚鮭牛豚馬卵餅運命死親母父兄弟姉妹友'])
function tokenizer(locale,stop){
 const make=lang=>typeof Intl.Segmenter==='function'?new Intl.Segmenter(lang,{granularity:'word'}):null
 const normal=make(locale),ja=locale==='ja'?normal:make('ja')
 return function* (text){
  const body=text.normalize('NFKC').toLowerCase().replace(/https?:\/\/\S+|@\w+|&(?:amp|lt|gt);/g,' ')
  const japanese=locale==='ja'||/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(body)
  const seg=japanese?ja:normal
  // ハッシュタグは単語の境界で分割しない
  for(const chunk of body.split(/(#[\p{L}\p{M}\d_]+)/u)){
   if(chunk.startsWith('#')){
    if(/^#[\p{L}][\p{L}\p{M}\d_]{0,17}$/u.test(chunk))yield chunk
    continue
   }
   const parts=seg?seg.segment(chunk):(chunk.match(/[\p{Script=Han}々]+|[\p{Script=Katakana}ー]+|[a-z][a-z0-9]*/gu)||[]).map(segment=>({segment}))
   for(const {segment:w} of parts){
    if(stop.has(w)||/^w+$/.test(w))continue
    if(japanese){
     if(skipJa.has(w)||/^[ぁ-ゖー]{1,2}$/.test(w))continue
     if(singleJa.has(w)){yield w;continue}
    }
    if(/^\p{L}[\p{L}\d]{1,17}$/u.test(w))yield w
   }
  }
 }
}
function prepareWords(){
 if(locale!=='ja'||typeof Worker==='undefined')return null
 try{
  const worker=new Worker('/words-ja.js')
  let finish
  const result=new Promise(resolve=>{finish=resolve})
  worker.onerror=()=>finish(null)
  worker.onmessage=e=>finish(e.data)
  return {worker,result,finish}
 }catch{return null}
}
async function analyze(job,posts){
 if(!job)return null
 const timer=setTimeout(()=>job.finish(null),20000)
 try{
  job.worker.postMessage({texts:posts.map(p=>p.text),stop:[...wordStop,...skipJa],singles:[...singleJa]})
  const rows=await job.result
  return rows&&new Map(posts.map((p,i)=>[p.id,rows[i]]))
 }catch{return null}
 finally{clearTimeout(timer);job.worker.terminate()}
}
function rankReplies(id,posts){
 const people=new Map()
 for(const p of posts){
  if(typeof p.reply!=='string')continue
  const who=p.reply.replace(/^@/,'').toLowerCase()
  if(/^\w{1,15}$/.test(who)&&who!==id.toLowerCase())people.set(who,(people.get(who)||0)+1)
 }
 return [...people].sort((a,b)=>b[1]-a[1])
}
function portraitImage(id,url){
 const u=new URL(url)
 if(u.origin!=='https://pbs.twimg.com')throw Error('invalid avatar')
 return new Promise((resolve,reject)=>{
  const pic=new Image()
  const timer=setTimeout(()=>reject(Error('image timeout')),4000)
  pic.alt='@'+id
  pic.onload=()=>{clearTimeout(timer);resolve(pic)}
  pic.onerror=()=>{clearTimeout(timer);reject(Error('image unavailable'))}
  pic.src=u.href
 })
}
async function preloadPortrait(id){
 if(!id)return null
 try{
  const r=await fetch(API+id,{signal:AbortSignal.timeout?.(3500)})
  if(r.ok){
   const {user}=await r.json()
   return await portraitImage(id,user.avatar_url.replace('_normal.','_200x200.'))
  }
 }catch{}
 try{
  const r=await fetch('/api/rewind',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({id,avatarOnly:true}),signal:AbortSignal.timeout?.(15000)})
  if(r.ok)return await portraitImage(id,(await r.json()).avatarUrl)
 }catch{}
 return null
}
function show(id,posts,note,analyzed,friends,portrait){
 msg.hidden=true;story.hidden=nav.hidden=false
 const day=p=>localDay(new Date(p.time))
 const partial=!!note
 const counts=Array(12).fill(0)
 posts.forEach(p=>counts[+day(p).slice(5,7)-1]++)
 const days=new Set(posts.map(day)).size,likes=posts.reduce((s,p)=>s+p.likes,0),peak=Math.max(...counts),month=counts.indexOf(peak)+1,top=posts.reduce((a,b)=>a.likes>=b.likes?a:b)
 const fmt=n=>n.toLocaleString(locale)

 const hours=Array(24).fill(0),week=Array(7).fill(0),words=new Map(),dates=new Map()
 const add=(m,k)=>m.set(k,(m.get(k)||0)+1)
 const stop=wordStop
 const tokens=tokenizer(locale,stop)
 for(const p of posts){
 const d=new Date(p.time)
 hours[d.getHours()]++;week[d.getDay()]++;add(dates,day(p))
 for(const w of analyzed?.get(p.id)??new Set(tokens(p.text)))add(words,w)
 }
 const rank=m=>[...m].sort((a,b)=>b[1]-a[1])
 const vocab=rank(words),busy=rank(dates)[0],hour=hours.indexOf(Math.max(...hours)),dow=week.indexOf(Math.max(...week))
 let streak=0,run=0,last=0,streakEnd=0
 for(const k of dates.keys()){const t=Date.parse(k);run=t-last===86400000?run+1:1;last=t;if(run>streak){streak=run;streakEnd=t}}
 const mon=new Date(year,month-1,1).toLocaleDateString(locale,{month:'short'})
 const amount=n=>fmt(n)+' '+T[23],active=n=>n+' '+T[24]
 const best=week.map((v,i)=>v===week[dow]?i:-1).filter(i=>i>=0)
 const jp=locale==='ja',avg=n=>n.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:1})
 const total=fmt(posts.length)+(partial?(jp?'以上':'+'):'')
 const md=t=>new Date(t).toLocaleDateString(locale,{month:'numeric',day:'numeric',timeZone:'UTC'})
 const peakDay=new Date(busy[0]+'T00:00'),likesBy=Array(12).fill(0)
 posts.forEach(p=>likesBy[new Date(p.time).getMonth()]+=p.likes)
 const slides=[
 [T[12],total,'@'+id],
 [T[13],active(days),jp?'投稿した日は1日平均'+avg(posts.length/days)+'件':T[33]+': '+avg(posts.length/days)+' '+T[23]],
 [T[14],mon,amount(peak)],
 [T[15],fmt(likes),jp?'1投稿あたり平均'+avg(likes/posts.length)+'いいね':avg(likes/posts.length)+' '+T[25]+' / '+T[23]],
 [T[16],fmt(top.likes),new Date(top.time).toLocaleDateString(locale,{year:'numeric',month:'long',day:'numeric'})],
 [T[17],(peakDay.getMonth()+1)+'/'+peakDay.getDate(),peakDay.toLocaleDateString(locale,{weekday:'long'})+(jp?'に':', ')+amount(busy[1])],
 [T[18],clock(hour),amount(hours[hour])],
 [T[19],best.map(i=>weekday(i,best.length>1?'short':'long')).join(' / '),amount(week[dow])],
 [T[20],vocab[0]?.[0]||'—',vocab.length?fmt(vocab[0][1])+(jp?'投稿':' '+T[35]):''],
 [T[21],friends.length?'@'+friends[0][0]:'—',friends.length?friends[0][1]+' '+T[34]:''],
 [T[22],active(streak),streak>1?md(streakEnd-(streak-1)*864e5)+' – '+md(streakEnd):''],
 [T[10]]]
 slides.forEach(([,n],i)=>{if(!looks[i].icon)looks[i].word=(/^[\d.,:/\s]*\d/.exec(n)||[i===7?[...n][0]:n])[0]})
 const pageLook=[0,-1,0,1,-1,1,0,0,0,0,0,0] // 縦の置き場所: 上 / 中央 / 下
 // 一年分のカレンダー。shade(日付) が 0〜1 の濃さを返す
 const months=(shade,cols=4)=>{
  const out=[]
  for(let m=0;m<12;m++){
   const ox=m%cols*84,oy=Math.floor(m/cols)*82,lead=new Date(year,m,1).getDay(),n=new Date(year,m+1,0).getDate()
   out.push({m,x:ox,y:oy+9,cells:Array.from({length:n},(_,d)=>{
    const key=year+'-'+pad(m+1)+'-'+pad(d+1),i=lead+d
    return{x:ox+i%7*11,y:oy+15+Math.floor(i/7)*11,v:shade(key)}
   })})
  }
  return out
 }
 const heat=k=>dates.has(k)?.3+.7*Math.sqrt(dates.get(k)/busy[1]):0
 const inRun=k=>{const t=Date.parse(k);return t<=streakEnd&&t>streakEnd-streak*864e5?1:dates.has(k)?.25:0}
 const calendar=(shade,label)=>'<svg class="cal viz" viewBox="0 0 329 246" role="img" aria-label="'+label+'">'+months(shade).map(o=>'<text x="'+o.x+'" y="'+o.y+'">'+(o.m+1)+'</text>'+o.cells.map(c=>'<rect x="'+c.x+'" y="'+c.y+'" width="9.6" height="9.6" rx="2.4" fill="var(--ink)" opacity="'+(c.v||.1).toFixed(2)+'"/>').join('')).join('')+'</svg>'
 const bars=(list,label,top,h,show)=>'<div class="bars viz">'+list.map((n,i)=>'<div class="'+(n===top?'win':'')+'">'+(show||n===top?fmt(n):'')+'<b style="animation-delay:'+i*30+'ms;height:calc('+(n/top).toFixed(3)+' * '+h+')"></b>'+label(i)+'</div>').join('')+'</div>'

 async function poster(){
  const cv=$('#poster'),c=cv.getContext('2d'),W=1080,H=1350
  const names=[...vocab.slice(0,3),...friends.slice(0,3)].map(e=>e[0]).join('')
  try{await Promise.all([document.fonts.load('700 40px "IBM Plex Sans JP"',names+T.join('')+mon+total),document.fonts.load('560 40px Stats','0123456789,:+'),document.fonts.load('700 40px NumNarrow','0123456789,:@')])}catch{}
  if(!cv.isConnected)return
  const lime='#d8ff49',pink='#ffc4ea'
  const background='#5931e9'
  c.fillStyle=background;c.fillRect(0,0,W,H)
  const jpf='"IBM Plex Sans JP","Hiragino Sans",system-ui,sans-serif'
  const put=(t,x,y,size,max,num,align='left',color=lime,stats=false)=>{
   c.font=stats?'560 '+size+'px Stats,NumNarrow,sans-serif':'700 '+size+'px '+(num?'NumNarrow,':'')+jpf;c.fillStyle=color;c.textAlign=align
   const w=c.measureText(t).width;if(w>max)c.font=c.font.replace(/[\d.]+px/,size*max/w+'px')
   c.fillText(t,x,y)
  }
  // 年の数字そのものが、右上へ残像を引いて巻き戻っていく
  c.font='700 330px NumNarrow,sans-serif'
  const trail=['#ff9bd2','#5931e9','#ff623a','#5931e9','#ffd23f','#5931e9','#8f6bff','#5931e9']
  for(let i=17;i>0;i--){
   c.save();c.translate(80+i*30+i*i*1.1,336-i*7-i*i*.75);c.rotate(-.006*i);c.scale(1+i*.012,1)
   c.fillStyle=trail[(i-1)%8===0?0:(i-1)%8];c.fillText(year,0,0);c.restore()
  }
  put(year,80,336,330,900,1)
  put('@'+id,92,408,44,800,0,'left',pink)
  ;[[T[12],total],[T[15],fmt(likes)],[T[13],fmt(days)],[T[18],clock(hour)]].forEach(([a,b],i)=>{
   const x=92+i%2*464,y=510+Math.floor(i/2)*212
   put(a,x,y,32,420,0,'left',pink);
   const [,digits,unit]=/^([\d.,:\s]*\d\+?)\s*(.*)$/.exec(b)||[0,b,'']
   put(digits,x,y+122,122,unit?420-unit.length*46:420,1,'left',lime,true)
   if(unit){const w=c.measureText(digits).width;put(unit,x+w+12,y+122,44,unit.length*46)}
  })
  ;[vocab,friends].forEach((items,k)=>{
   const x=92+k*464
   put(k?T[26]:T[20],x,960,28,420,0,'left',pink)
   for(let i=0;i<3;i++){
    const e=items[i]
    put(e?(k?'@':'')+e[0]:'—',x,1030+i*70,i?38:50,330)
    if(e)put(fmt(e[1]),x+420,1030+i*70,34,90,1,'right')
   }
  })
  put('tweet.ebii.net',92,1262,42,520,1);put('#TweetRewind',988,1262,30,400,0,'right')
  const save=$('#save')
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
  const png=cv.toDataURL('image/png')
  save.href=png
  if(ios){
   const img=new Image()
   img.id='poster';img.alt=T[10];img.src=png
   cv.replaceWith(img)
  }
  const text=(jp?year+'年は '+fmt(posts.length)+' 件'+(partial?'以上':'')+'投稿して '+fmt(likes)+' いいねもらいました':year+' · '+total+' '+T[23]+' · '+fmt(likes)+' '+T[25])+'\n#TweetRewind\n'+SITE
  $('#shareX').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(text)
  let imageFile
  if(window.File&&navigator.share&&navigator.canShare&&cv.toBlob){
   try{
    const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'))
    if(blob)imageFile=new File([blob],save.download,{type:'image/png'})
   }catch{}
  }
  if(!save.isConnected)return
  if(ios){
   const hint=$('#saveHint')
   save.onclick=async event=>{
    event.preventDefault()
    try{
     const payload={files:[imageFile]}
     if(imageFile&&navigator.canShare(payload)){
      await navigator.share(payload)
      return
     }
    }catch(e){if(e.name==='AbortError')return}
    hint.hidden=false
   }
  }
  save.parentElement.inert=false
  save.parentElement.removeAttribute('aria-busy')
  $('#share').onclick=async()=>{
   try{
    if(navigator.share){
     const payload={text}
     if(imageFile&&navigator.canShare({files:[imageFile]}))payload.files=[imageFile]
     await navigator.share(payload);return
    }
   }catch(e){if(e.name==='AbortError')return}
   const field=$('#copyText')
   field.value=text;field.hidden=false;field.select()
  }
 }

 render=(n,first)=>{
  const old=page
  page=Math.min(slides.length-1,Math.max(0,n))
  const [title,num,sub]=slides[page]
  $('#progress').innerHTML=slides.map((_,i)=>'<i class="'+(i<=page?'on':'')+'"></i>').join('')
  story.className=['high','','low'][pageLook[page]+1]
  $('#next').innerHTML=page===11?icon('again')+T[11]:(page===10?T[10]:T[9])+icon('next')
  $('#prev').innerHTML=icon('prev')+T[8];$('#prev').disabled=page===0
  if(page===slides.length-1){
   story.innerHTML='<canvas width="1080" height="1350" id="poster" role="img" aria-label="'+T[10]+'"></canvas><div class="row" inert aria-busy="true"><a id="save" download="rewind-'+year+'.png">'+icon('save')+T[27]+'</a><button id="share">'+icon('share')+T[29]+'</button><a id="shareX" target="_blank" rel="noopener noreferrer">'+icon('x')+T[28]+'</a></div><p id="saveHint" role="status" hidden>'+(jp?'上の画像を長押しして「写真に保存」を選んでください。':'Touch and hold the image above to save it to Photos.')+'</p><textarea id="copyText" readonly hidden></textarea>'
   poster()
  }else{
   const [,digits,unit]=/^([\d.,:/\s]*\d[\d.,:/]*\+?)\s*(.*)$/.exec(num)||[0,num,'']
   story.innerHTML='<h2>'+icon('p'+page)+title+'</h2><h1 class="num"></h1><p class="sub"></p>'
   const big=story.querySelector('h1');big.textContent=digits;big.classList.toggle('kanji',!/[\da-z]/i.test(digits))
   if(unit){const u=document.createElement('small');u.textContent=unit;big.append(u)}
   story.querySelector('.sub').textContent=sub
   const add=h=>story.insertAdjacentHTML('beforeend',h)
   if(page===0){
    const span=Math.round((new Date(year+1,0,1)-new Date(year,0,1))/864e5);let d=''
    for(let i=0;i<span;i++){const v=dates.get(localDay(new Date(year,0,1+i)));if(v)d+='M'+(i+.5)+' 100V'+(100-96*v/busy[1]).toFixed(1)}
    add('<svg class="days viz" viewBox="0 0 '+span+' 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+'" stroke="var(--ink)" stroke-width=".8"/></svg><div class="axis" aria-hidden="true">'+counts.map((_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div>')
   }
   if(page===1)add(calendar(heat,T[13]))
   if(page===2)add(bars(counts,i=>i+1,peak,'min(24svh,190px)'))
   if(page===3){
    const m=Math.max(...likesBy,1)
    if(jp)add('<p class="cap">月ごとのもらったいいね</p>')
    add(bars(likesBy,i=>new Date(year,i,1).toLocaleDateString(locale,{month:'short'}).replace('.',''),m,'min(21svh,165px)'))
   }
   if(page===4){
    add('<blockquote></blockquote>');showPost(story.querySelector('blockquote'),top,jp)
    if(top.id)story.querySelector('blockquote').insertAdjacentHTML('beforeend','<a target="_blank" rel="noopener" href="https://x.com/'+id+'/status/'+top.id+'">'+icon('out')+(jp?'Xで見る':'X')+'</a>')
   }
   if(page===6)add('<div class="clock viz">'+[0,12].map(o=>'<div>'+icon(o?'sun':'moon')+hours.slice(o,o+12).map((v,j)=>'<div class="hr '+(v===hours[hour]?'hot':'')+'"><span>'+pad(j+o)+(jp?'時':':00')+'</span><div><b style="width:'+100*v/hours[hour]+'%;animation-delay:'+j*25+'ms"></b></div><strong>'+fmt(v)+'</strong></div>').join('')+'</div>').join('')+'</div>')
   if(page===7)add(bars(week,i=>weekday(i),week[dow],'min(20svh,150px)',1))
   if(page===9&&friends.length){
    const box=document.createElement('div');box.className='portrait num';box.textContent=friends[0][0][0].toUpperCase()
    big.before(box)
    portrait.then(pic=>{if(pic&&box.isConnected)box.replaceChildren(pic)})
   }
   if(page===8||page===9){
    const wrap=document.createElement('div');wrap.className='viz'
    for(const [i,[name,v]] of (page===8?vocab:friends).slice(1,5).entries()){
     const row=document.createElement('div');row.className='rank';row.style.cssText='animation-delay:'+(120+i*70)+'ms;--s:'+(page===8?30-i*3:21-i)+'px'
     ;['i','span','em'].forEach((tag,k)=>{const e=document.createElement(tag);e.textContent=[i+2,(page===9?'@':'')+name,fmt(v)+(jp?(page===9?'件':'投稿'):'')][k];row.append(e)})
     wrap.append(row)
    }
    story.append(wrap)
   }
   if(page===10)add(calendar(inRun,T[22]))
  }
  story.scrollTop=0
  const w=(scene(looks[page]),render.fit())
  const forward=page>=old
  scene(looks[page],first?22:forward?-9:12)
  if(!calm){
   const big=story.querySelector('h1'),ease='cubic-bezier(.16,1,.3,1)'
   story.animate([{opacity:0,transform:'translateX('+(forward?46:-46)+'px)'},{opacity:1,transform:'none'}],{duration:420,easing:ease})
   if(big&&w)big.animate([{fontVariationSettings:'"wdth" 50',transform:'scaleX(.45)'},{fontVariationSettings:'"wdth" '+w,transform:'none'}],{duration:850,easing:ease})
  }
 }
 render.fit=()=>{
  const big=story.querySelector('h1');if(!big)return 0
  const tall=[.34,.2,.25,.27,.24,.4,.15,.2,.17,.12,.22][page]
  return fit(big,story.clientWidth,Math.min(innerHeight,900)*tall)
 }
 render(0,true)
}
$('#prev').onclick=()=>render(page-1)
$('#next').onclick=()=>render((page+1)%12)
document.onkeydown=e=>{if(render&&['ArrowLeft','ArrowRight'].includes(e.key))render(page+(e.key==='ArrowRight'?1:-1))}
let x
main.ontouchstart=e=>x=e.touches[0].clientX
main.ontouchend=e=>{const d=e.changedTouches[0].clientX-x;if(render&&Math.abs(d)>65)render(page-Math.sign(d))}

function failed(text=T[31]){msg.textContent=text;scene(cover)}
const API='https://api.fxtwitter.com/2/profile/'
const unstable={ja:'現在、投稿を取得できません。時間をおいて再度お試しください。',en:'Posts are temporarily unavailable. Please try again later.',ko:'현재 게시물을 가져올 수 없습니다. 잠시 후 다시 시도하세요.','zh-Hans':'目前无法获取帖子，请稍后再试。','zh-Hant':'目前無法取得貼文，請稍後再試。',es:'Las publicaciones no están disponibles temporalmente. Inténtalo más tarde.',fr:'Les posts sont temporairement indisponibles. Réessayez plus tard.',de:'Posts sind vorübergehend nicht verfügbar. Bitte später erneut versuchen.',pt:'Os posts estão temporariamente indisponíveis. Tente mais tarde.',it:'I post non sono al momento disponibili. Riprova più tardi.',id:'Postingan sementara tidak tersedia. Coba lagi nanti.',tr:'Gönderiler geçici olarak kullanılamıyor. Daha sonra tekrar deneyin.'}
async function ask(url,controller=new AbortController()){
 const timer=setTimeout(()=>controller.abort(),window.FXTWITTER_TIMEOUT_MS||8000)
 try{
  const r=await fetch(url,{signal:controller.signal})
  if(!r.ok)return r
  // JSON 本文の読み込みが止まった場合も同じ期限で中断する。
  return {ok:true,status:r.status,data:await r.json()}
 }catch{return controller.signal.aborted?{timedOut:true}:null}
 finally{clearTimeout(timer)}
}
function fxFailed(r){
 // CORS errors can hide the upstream status entirely.
 return !r||r.timedOut||r.status===403||r.data?.code===403||r.status>=500
}
// 名前で引けないときの別経路。投稿の URL から投稿者の名前と ID を得る
async function fromPost(text){
 const post=/(?:x|twitter)\.com\/\w+\/status\/(\d+)/i.exec(text)?.[1]
 if(!post)return null
 const lookup=async()=>{
  try{
   const r=await fetch('/api/rewind',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({postId:post}),signal:AbortSignal.timeout?.(40000)})
   if(r.ok){
    const {id,uid}=await r.json()
    if(/^\w{1,15}$/.test(id)&&/^\d+$/.test(uid))return {id,uid}
   }
  }catch{}
 }
 let tried=!!window.TWITTRAPI_FIRST
 if(tried){
  const author=await lookup()
  if(author)return author
 }
 for(let n=0;n<3;n++){
  const r=await ask(API.replace('profile/','status/')+post)
  if(!tried&&fxFailed(r)){
   tried=true
   const author=await lookup()
   if(author)return author
  }
  if(r?.status===403||r?.data?.code===403)break
  const a=r?.data?.status?.author
  if(a?.id&&/^\w{1,15}$/.test(a.screen_name))return{id:a.screen_name,uid:String(a.id)}
 }
 throw Error(unstable[locale])
}
const reconnecting={"ja": "再接続しています", "en": "Reconnecting", "ko": "다시 연결하고 있습니다", "zh-Hans": "正在重新连接", "zh-Hant": "正在重新連線", "es": "Reconectando", "fr": "Reconnexion en cours", "de": "Verbindung wird erneut aufgebaut", "pt": "Reconectando", "it": "Riconnessione in corso", "id": "Menghubungkan ulang", "tr": "Yeniden bağlanılıyor"}
const retryLabel={"ja": "再試行", "en": "Try again", "ko": "다시 시도", "zh-Hans": "重试", "zh-Hant": "重試", "es": "Reintentar", "fr": "Réessayer", "de": "Erneut versuchen", "pt": "Tentar de novo", "it": "Riprova", "id": "Coba lagi", "tr": "Tekrar dene"}
// 端末から取得先を直接呼ぶ。失敗したら待たずに同じ位置から取り直す。待つのは制限(429)のときだけ
let smaller=0 // 一度失敗したら、次のページからも少ない件数で頼む
function closeStream(state){
 const stream=state?.stream
 if(!stream)return
 state.stream=null
 stream.controller.abort()
 stream.reader?.cancel().catch(()=>{})
}

async function readPage(state,input){
 const key=JSON.stringify(input)
 if(state.stream?.key!==key)closeStream(state)
 const stream=state.stream??={controller:new AbortController(),buffer:'',decoder:new TextDecoder()}
 const timer=setTimeout(()=>stream.controller.abort(),40000)
 try{
  if(!stream.reader){
   const r=await fetch('/api/rewind',{method:'POST',headers:{'Content-Type':'application/json',Accept:'text/event-stream'},
    body:key,signal:stream.controller.signal})
   if(!r.ok||!r.headers.get('Content-Type')?.startsWith('text/event-stream')){
    const page=await r.json().catch(()=>({}))
    closeStream(state)
    return {...page,status:r.status}
   }
   stream.reader=r.body.getReader()
  }
  while(!stream.buffer.includes('\n\n')){
   const {done,value}=await stream.reader.read()
   if(done)throw Error('Interrupted stream')
   stream.buffer+=stream.decoder.decode(value,{stream:true})
  }
  const end=stream.buffer.indexOf('\n\n')
  const page=JSON.parse(stream.buffer.slice(6,end))
  stream.buffer=stream.buffer.slice(end+2)
  if(page.done||!page.next)closeStream(state)
  else stream.key=JSON.stringify({...input,uid:page.uid,cursor:page.next})
  return page
 }finally{clearTimeout(timer)}
}

async function requestPage(state,input){
 const delays=input.search?[3000,5000,10000]:[3000,5000]
 for(let attempt=0;;attempt++){
  let page
  try{page=await readPage(state,input)}catch{closeStream(state)}
  if(Array.isArray(page?.posts)||page?.error==='invalid_cursor')return page
  if(/^upstream_4\d\d$/.test(page?.error)||attempt>=delays.length||page?.status===429||
     (page?.status<500&&![408,409].includes(page.status)))throw Object.assign(Error(unstable[locale]),{down:true})
  await new Promise(resolve=>setTimeout(resolve,delays[attempt]))
 }
}

async function backup(id,uid,cursor,handoff=false,state=null){
 const session=state||{}
 const page=await requestPage(session,{id,uid,cursor})
 if(!state)closeStream(session)
 // FxTwitter から切り替える最初のページだけ、拒否・同一カーソルなら先頭に戻す
 if(handoff&&cursor&&(page?.error==='invalid_cursor'||page?.next===cursor)){
  return {...await backup(id,uid,'',false,state),restarted:true}
 }
 if(!Array.isArray(page?.posts))throw Object.assign(Error(unstable[locale]),{down:true})
 return {...page,source:"tw",posts:page.posts.map(({media,...post})=>({...post,images:previews(media)})),
  next:page.next?'tw:'+page.next:null}
}
// Search older history in 30-day windows only after the timeline cannot continue.
async function searchOlder(id,uid,since,until,cursor,state){
 const page=await requestPage(state,{id,uid,search:true,since,until,cursor})
 if(!Array.isArray(page?.posts))throw Object.assign(Error(unstable[locale]),{down:true})
 return {...page,posts:page.posts.map(({media,...post})=>({...post,images:previews(media)}))}
}
const utcDay=time=>new Date(time).toISOString().slice(0,10)
function timelineURL(id,uid,cursor){
 const url=new URL(API+(uid?'id:'+uid:id)+'/statuses?with_replies=true')
 if(cursor)url.searchParams.set('cursor',cursor)
 return url
}
function fxPage(p,id,uid){
 const own=p.results.filter(t=>t?.author?.screen_name?.toLowerCase()===id.toLowerCase())
 return{
  source:"fx",posts:own.filter(t=>!t.reposted_by&&/^\d+$/.test(t.id)&&Number(t.created_timestamp)>0).map(t=>({id:String(t.id),time:t.created_timestamp*1000,text:String(t.text||''),images:previews(t.media),reply:t.replying_to?.screen_name??t.replying_to?.username??t.replying_to??null,likes:Number(t.likes)||0})),
  joined:Date.parse(own.find(t=>t.author.joined)?.author.joined)||0,
  uid:own.find(t=>/^\d+$/.test(t.author.id))?.author.id||uid,
  next:p.cursor?.bottom||null
 }
}
async function recoverPage(id,uid,cursor,page,state){
 const raw=cursor.replace(/^tw:/,'')
 if(page.source==='fx')return backup(id,uid,raw).catch(()=>null)
 stopProbe(state)
 let alt=null
 if(!(state.limitedUntil>Date.now())){
  const url=timelineURL(id,uid,raw)
  url.searchParams.set('count','20')
  const r=await ask(url)
  if(r?.status===429){
   state.limitedUntil=Date.now()+fxRetryMs(r)
   state.next=Math.max(state.next,state.limitedUntil)
  }
  const p=r?.data
  if(p?.code===200&&Array.isArray(p.results))alt=fxPage(p,id,uid)
 }
 if(alt?.next===raw)alt.next=null
 if(alt?.next||alt?.posts.length||page.posts.length||page.next)return alt
 // Both timelines can transiently return an empty terminal page. Never restart at the top.
 for(const delay of [750,2000]){
  await new Promise(resolve=>setTimeout(resolve,delay))
  const retry=await backup(id,uid,raw).catch(()=>null)
  if(!retry)break
  if(retry.next==='tw:'+raw)retry.next=null
  if(retry.next||retry.posts.length)return retry
 }
 return alt
}
function fxRetryMs(r){
 const retry=r.headers.get('Retry-After')
 if(!retry)return 15000
 return Number(retry)>0?Number(retry)*1000:Math.max(0,Date.parse(retry)-Date.now())||15000
}
// One independent health check per rewind. Its posts and cursor are never consumed.
function stopProbe(state){
 if(!state)return
 closeStream(state)
 clearTimeout(state.timer)
 state.controller?.abort()
 state.controller=null
 state.timer=null
 state.ready=false
}
function monitorFx(state,id,uid,cursor){
 if(!state?.interval)return
 state.url=timelineURL(id,uid,cursor)
 state.url.searchParams.set('count','20')
 if(state.controller||state.timer!=null||state.ready)return
 const check=async()=>{
  const wait=state.next-Date.now()
  if(wait>0){state.timer=setTimeout(check,wait);return}
  state.next=Date.now()+state.interval
  const controller=state.controller=new AbortController()
  const r=await ask(state.url,controller)
  if(state.controller!==controller)return
  if(r?.status===200&&r.data?.code===200&&Array.isArray(r.data.results)&&(r.data.results.length||r.data.cursor?.bottom)){
   state.ready=true
   return
  }
  if(r?.status===429){
   state.limitedUntil=Date.now()+fxRetryMs(r)
   state.next=Math.max(state.next,state.limitedUntil)
  }
  state.timer=setTimeout(check,Math.max(0,state.next-Date.now()))
 }
 check()
}
async function load(id,uid,cursor,stalled,first=false,state=null){
 const continuing=cursor.startsWith('tw:')
 const recovered=continuing&&state?.ready
 const triedTw=(continuing||first)&&!recovered
 if(continuing)cursor=cursor.slice(3)
 if(recovered)stopProbe(state)
 if(triedTw){
  try{
   const page=backup(id,uid,cursor,!continuing,state)
   monitorFx(state,id,uid,cursor)
   return await page
  }catch{
   stopProbe(state)
   // Respect a probe's Retry-After even when TwittrAPI also fails.
   const wait=state?.limitedUntil-Date.now()
   if(wait>120000)throw Object.assign(Error(unstable[locale]),{down:true})
   if(wait>0)await new Promise(resolve=>setTimeout(resolve,wait))
   stalled()
  }
 }
 // 2ページ目以降はユーザーIDで呼び、不安定な名前検索を避ける
 const url=timelineURL(id,uid,cursor)
 const began=Date.now()
 let missing=0,empty=0,triedBackup=triedTw
 for(let n=0;;n++){
  // 件数が多いと失敗しやすいため、失敗するたびに減らす
  url.searchParams.set('count',[100,40,20][smaller])
  if(n===5)stalled() // 5 回続けて失敗するまでは何も出さない
  const r=await ask(url),p=r?.data
  // A username 404 may be temporary. Check the profile once per attempt.
  const profile=r?.status===404&&!uid?await ask(API+id):undefined
  const user=profile?.data?.user
  if(user?.protected)throw Error(T[31])
  const failed=fxFailed(r)||(r?.status===404&&(uid||fxFailed(profile)))
  const invalid=recovered&&(p?.code!==200||!Array.isArray(p.results)||!p.results.length||p.cursor?.bottom===cursor)
  if((failed||invalid)&&!triedBackup){
   triedBackup=true
   stalled()
   if(state){
    state.next=Date.now()+state.interval
    if(r?.status===429){
     state.limitedUntil=Date.now()+fxRetryMs(r)
     state.next=Math.max(state.next,state.limitedUntil)
    }
   }
   monitorFx(state,id,uid,cursor)
   try{return await backup(id,uid,cursor,!recovered,state)}catch{
    stopProbe(state)
    // Keep the original retry path when Worker or credentials are unavailable.
   }
  }
  // 途中でも空の応答が返ることがあるため、3 回続けて空なら終わりとみなす
  if(p?.code===200&&Array.isArray(p.results)&&(p.results.length||p.cursor?.bottom||++empty>=3)){
   return fxPage(p,id,uid)
  }
  if(p?.code===200&&empty)continue
  const limited=r?.status===429
  if(!limited&&r?.status!==404)smaller=Math.min(smaller+1,2)
  if(r?.status===403||p?.code===403||profile?.status===403||profile?.data?.code===403)
   throw Object.assign(Error(unstable[locale]),{down:true})
  if(r&&!limited&&r.status<500&&r.status!==404)throw Error(T[31])
  if(r?.status===404&&!uid){
   if(user?.id){uid=String(user.id);url.pathname='/2/profile/id:'+uid+'/statuses';continue}
   // 1 回の 404 では判断できない。続けて 20 回なら、存在しないとみなす
   if(++missing>=20)throw Error(T[31])
  }
  if(n>=60||Date.now()-began>120000)throw Object.assign(Error(unstable[locale]),{down:true})
  if(limited){
   const sec=Math.ceil(fxRetryMs(r)/1000)
   if(sec>120)throw Error(T[31])
   await new Promise(done=>setTimeout(done,sec*1000))
  }
 }
}
// 取得した投稿をこの端末の IndexedDB に残し、同じユーザーを再び取得しない。使えない環境では何もしない
const store={
 open:()=>new Promise((ok,ng)=>{
  const q=indexedDB.open('tweet-rewind',1)
  q.onupgradeneeded=()=>q.result.createObjectStore('years')
  q.onsuccess=()=>ok(q.result);q.onerror=q.onblocked=()=>ng(q.error)
 }),
 async run(mode,act){
  let db
  try{
   db=await this.open()
   return await new Promise((ok,ng)=>{
    const tx=db.transaction('years',mode),q=act(tx.objectStore('years'))
    tx.oncomplete=()=>ok(q.result);tx.onerror=tx.onabort=()=>ng(tx.error)
   })
  }catch{return null}finally{db?.close()}
 },
 key:id=>'v2:'+year+':'+id.toLowerCase() /* 集計の条件を変えたら v2 を上げる */,
 async get(id){
  const d=await this.run('readonly',s=>s.get(this.key(id)))
  // 年内に保存したものは、年が明けたら一度だけ取り直す（年末の投稿が抜けるため）
  return d&&Array.isArray(d.posts)&&!(!d.cursor&&!d.searchState&&d.at<end&&Date.now()>=end)?d:null
 },
 put(id,d){return this.run('readwrite',s=>s.put({...d,at:Date.now()},this.key(id)))}
}
const refetch={ja:'最新の投稿を取り直す',en:'Fetch latest posts',ko:'최신 게시물 다시 가져오기','zh-Hans':'重新获取最新帖子','zh-Hant':'重新取得最新貼文',es:'Actualizar publicaciones',fr:'Actualiser les posts',de:'Neu laden',pt:'Atualizar posts',it:'Aggiorna i post',id:'Muat ulang postingan',tr:'Gönderileri yenile'}
async function runRewind(fresh,resume=null){
 if(home.hidden&&!fresh&&!resume)return
 let id=$('input').value.trim().normalize('NFKC').replace(/^@/,''),given=null
 const reason=$('#reason'),go=$('form button')
 if(id.includes('/')&&!go.disabled){
  go.disabled=true
  try{given=await fromPost(id)}catch(e){reason.hidden=false;reason.textContent=e.message;return}finally{go.disabled=false}
  if(given)id=given.id
 }
 if(!/^\w{1,15}$/.test(id)){
 reason.hidden=false;reason.textContent=locale==='ja'?'ユーザー名（半角英数字とアンダースコア、15文字以内）か、投稿のURLを入力してください。':'@username (A–Z, a–z, 0–9, _) / https://x.com/…/status/…';$('input').focus();scene(cover);return
 }
 reason.hidden=true
 const saved=resume||(fresh?null:await store.get(id))
 if(home.hidden&&!fresh&&!resume)return
 begin()
 const wordJob=prepareWords()
 // 固定投稿や返信元の混入で巻き戻し表示が先走らないよう、古い側の5件の中央値を使う。
 msg.innerHTML='<div class="date num" aria-hidden="true"></div><div role="status"></div><small></small>'
 const dateBox=msg.querySelector('.date'),status=msg.querySelector('[role]'),hint=msg.querySelector('small')
 hint.textContent=T[30]
 let shown=Math.max(start,Math.min(Date.now(),end-1)),reached=shown,settled
 const oldest=[]
 function trackDate(time){
  if(oldest.length===5&&time>=oldest[4])return
  oldest.push(time)
  oldest.sort((a,b)=>a-b)
  if(oldest.length>5)oldest.pop()
  if(oldest.length===5)reached=Math.min(reached,oldest[2])
 }
 if(saved){
  for(const p of saved.posts)trackDate(p.time)
  if(!saved.cursor&&!saved.note&&oldest.length)reached=Math.min(reached,oldest[0])
 }
 const paintDate=()=>{const d=new Date(shown);dateBox.textContent=(d.getMonth()+1)+'/'+d.getDate()}
 paintDate();scene(loading)
 const ticker=setInterval(()=>{
  const target=Math.max(start,reached)
  if(shown<=target){settled?.();return}
  const days=Math.ceil((shown-target)/(9*864e5))
  shown=Math.max(target,shown-days*864e5)
  paintDate()
 },45)
 const seen=new Set(),posts=new Map((saved?.posts||[]).map(p=>[p.id,p]))
 const probeState={interval:window.FXTWITTER_PROBE_INTERVAL_MS??5000,next:0}
 let cursor=saved?.cursor||'',note=!!saved?.note,oldPages=0,joined=saved?.joined||0,uid=given?.uid||saved?.uid||'',down=null // note: 取り切れなかった（「以上」を付ける）
 let searchState=saved?.searchState||null
 const dots=document.createElement('span')
 dots.className='loading-dots'
 dots.setAttribute('aria-hidden','true')
 dots.innerHTML='<i></i><i></i><i></i>'
 const details=document.createTextNode('')
 status.replaceChildren(locale==='ja'?'ツイートを取得中':T[32],dots,details)
 const progress=(retry=false)=>{
  details.data='\n@'+id+'\n'+posts.size.toLocaleString(locale)+' '+T[23]+(retry?'\n'+reconnecting[locale]+'…':'')
 }
 progress()
 const limit=posts.size+10000
 const save=()=>posts.size&&store.put(id,{posts:[...posts.values()],cursor,note,joined,uid,historyEnd,searchState})
 // 保存済みで続きがなければ通信しない。途切れた分は保存した位置から再開する
 let historyEnd=!!saved?.historyEnd
 if((!saved||cursor)&&!searchState)try{
 historyEnd=false
 note=false

 const visited=new Set()
 let stagnant=0,rewound=false
 if(cursor)seen.add(cursor)
 pages:for(let i=1;;i++){
  progress()
  const page=await load(id,uid,cursor,()=>progress(true),i===1&&window.TWITTRAPI_FIRST,probeState)
  if(page.restarted){
   if(rewound)throw Error(T[30])
   rewound=true
   seen.clear()
   visited.clear()
   oldPages=0
   stagnant=0
  }
  uid=page.uid||uid
  joined=page.joined||joined
  const rows=page.posts
  let next=page.next
  // 前年まで到達する前にカーソルが途切れた場合だけ、同じ位置を別の取得先で確認する。
  if(cursor&&!page.restarted&&(!next||seen.has(next))&&
     (next||joined<start)&&oldPages<2&&(!rows.length||rows.some(p=>p.time>=start))){
   progress(true)
   const alt=await recoverPage(id,uid,cursor,page,probeState)
   if(alt){
    rows.push(...alt.posts)
    if(alt.next&&!seen.has(alt.next))next=alt.next
    joined=alt.joined||joined
   }
  }
  const previous=visited.size
  if(rows.length)oldPages=rows.every(p=>p.time<start)?oldPages+(rows.length>2?2:1):0
  for(const p of rows){
   visited.add(p.id)
   if(p.time>=start&&p.time<end){
    // ページ途中で上限に達した場合、再開時に同じページを読み、IDで重複を除く。
    if(posts.size>=limit&&!posts.has(p.id)){note=true;break pages}
    if(!posts.has(p.id))trackDate(p.time)
    posts.set(p.id,p)
   }
  }
  if(oldPages>=4){cursor='';break}
  if(!next){
   note=oldPages<2&&!(joined>=start)
   historyEnd=note
   if(!note)cursor=''
   break
  }
  if(seen.has(next)){historyEnd=true;throw Error(T[30])}
  seen.add(next);cursor=next
  stagnant=visited.size===previous?stagnant+1:0
  if(posts.size>=limit||stagnant>=12){historyEnd=posts.size<limit;note=true;break}
  if(i%5===0&&!fresh){note=true;await save();note=false}
 }
 }catch(err){note=true;down=err.down?err.message:null}
 finally{stopProbe(probeState)}
 // 取り直しで前より大きく減ったときは取りこぼしなので、前の分と合わせる
 // Search covers dates earlier than the oldest returned timeline post. Its
 // cursor is separate from the timeline cursor and survives an interrupted run.
 if(posts.size<limit&&(historyEnd||searchState)&&joined<start&&(note||searchState)){
  if(!searchState){
   const earliest=[...posts.values()].reduce((t,p)=>Math.min(t,p.time),end)
   searchState={until:utcDay(Math.min(end,earliest)+864e5),cursor:''}
  }
  cursor=''
  const floor=utcDay(start)

  try{
   for(let n=0;n<200&&searchState;n++){
    const until=searchState.until
    const since=utcDay(Math.max(start,Date.parse(until)-30*864e5))
    if(since>=until){searchState=null;note=false;historyEnd=false;break}
    progress()
    const page=await searchOlder(id,uid,since,until,searchState.cursor,probeState)
    uid=page.uid||uid
    joined=page.joined||joined
    for(const p of page.posts){
     if(p.time<start||p.time>=end||posts.has(p.id))continue
     if(posts.size>=limit){note=true;break}
     trackDate(p.time)
     posts.set(p.id,p)
    }
    if(posts.size>=limit){note=true;break}
    if(page.next===searchState.cursor)throw Object.assign(Error('Search cursor did not advance'),{down:true})
    if(page.next){
     searchState={until,cursor:page.next}
    }else if(since===floor){
     searchState=null
     note=false
     historyEnd=false
     break
    }else{
     searchState={until:since,cursor:''}
    }
    if(n%5===4){note=true;await save()}
   }
   if(searchState)note=true
  }catch(err){
   note=true
   down=err.down?err.message:null
  }finally{closeStream(probeState)}
 }
 if(fresh){
  const before=await store.get(id)
  if(before&&posts.size<before.posts.length*.95){
   for(const p of before.posts)if(!posts.has(p.id))posts.set(p.id,p)
   historyEnd=!!before.historyEnd
   cursor=before.cursor;note=before.note;joined=joined||before.joined;uid=uid||before.uid
   searchState=before.searchState||searchState
  }
 }
 if(!saved||saved.cursor||searchState||saved?.searchState)await save()
 if(!posts.size){
  wordJob?.worker.terminate()
  clearInterval(ticker);failed(down||undefined)
  {
   const retry=document.createElement('button')
   retry.type='button';retry.className='go';retry.innerHTML=icon('again')+retryLabel[locale]
   retry.onclick=()=>{$('input').value=id;runRewind(true).catch(()=>failed())}
   msg.append(retry);scene(cover)
  }
  return
 }
 progress()
 const rows=[...posts.values()].sort((a,b)=>a.time-b.time)
 if(!note)reached=Math.min(reached,rows[0].time)
 const friends=rankReplies(id,rows)
 const portrait=preloadPortrait(friends[0]?.[0])
 const analyzed=await analyze(wordJob,rows)
 await new Promise(done=>{settled=done;setTimeout(done,saved&&!saved.cursor?700:1600)})
 clearInterval(ticker)
 const [ready,label]=['取得完了|スタート','Ready|Start','가져오기 완료|시작','获取完成|开始','取得完成|開始','Listo|Empezar','Prêt|Commencer','Bereit|Starten','Tudo pronto|Começar','Pronto|Inizia','Siap|Mulai','Hazır|Başla'][languages.indexOf(T)].split('|')
 const summary=note?(locale==='ja'?(posts.size-(saved?.posts.length||0)>=10000?'今回の取得上限に達しました':'一部の投稿を取得しました'):T[30]):ready
 status.textContent=summary+'\n@'+id+'\n'+posts.size.toLocaleString(locale)+' '+T[23]
 if(locale==='ja'&&note&&historyEnd){
  hint.textContent=searchState?'古い投稿の検索を完了できませんでした。続きから取得できます。':'Xの仕様上、これ以上昔のツイートは取得できない可能性があります。'
 }else hint.remove()
 const startButton=document.createElement('button')
 startButton.type='button';startButton.className='go';startButton.innerHTML=icon('rewind')+label
 startButton.id='rewind-start'
 startButton.onclick=()=>{
  if(startButton.disabled)return
  startButton.disabled=true
  try { window.dataLayer.push({event:'rewind_start'}) } catch {}
  show(id,rows,note,analyzed,friends,portrait)
 }
 msg.append(startButton)
 if(note&&(cursor||searchState)){
  const more=document.createElement('button')
  more.type='button';more.className='text again'
  more.textContent=locale==='ja'?'続きから取得':retryLabel[locale]
  more.onclick=()=>{
   more.disabled=true
   $('input').value=id
   runRewind(false,{posts:rows,cursor,note,joined,uid,historyEnd,searchState}).catch(()=>failed())
  }
  msg.append(more)
 }
 if(saved||note){
  const again=document.createElement('button')
  again.type='button';again.className='text again';again.innerHTML=icon('again')+refetch[locale]
  again.onclick=()=>{again.disabled=true;$('input').value=id;runRewind(true).catch(()=>failed())}
  msg.append(again)
 }
 startButton.focus({preventScroll:true})
 scene(loading)
}
function submitRewind(e){
 e.preventDefault()
 runRewind().catch(err=>{console.error(err);msg.hidden=false;back.hidden=false;failed()})
}
if(!seasonClosed){
 $('form').onsubmit=submitRewind
 $('form button').onclick=submitRewind
}
