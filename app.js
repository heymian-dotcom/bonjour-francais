'use strict';
const $=s=>document.querySelector(s),main=$('#main'),modal=$('dialog'),key='bonjour-hk-1';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const icon=(name,size=20)=>`<i data-lucide="${name}" width="${size}" height="${size}" aria-hidden="true"></i>`;
function paint(){lucide.createIcons({attrs:{'stroke-width':1.95}})}
const btn=(label,action,cls='primary',title='')=>`<button class="${cls}" onclick="${esc(action)}" ${title?`title="${title}" aria-label="${title}"`:''}>${label}</button>`
const ic=(name,action,title,cls='edit',size=20)=>btn(icon(name,size),action,cls,title)
const pad=n=>String(n).padStart(2,'0')
const day=(n=0)=>{let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')}
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
let st={start:day(),goal:20,days:{},progress:{},cards:{},fav:[],current:0,quiz:{},attempts:{},drafts:{},exam:0,tests:{},...JSON.parse(localStorage.getItem(key)||'{}')};
let lessons=[...window.early,...window.middle,...window.late],levels=['A0 零基礎','A1 入門','A2 基礎','B1 中級','B2 進階','考試準備'],skillNames=['聽力','口語','閱讀','寫作'],types=['listen','speak','read','write'],colors=[['headphones','#2969e6','#e7f0ff'],['mic','#9254d9','#f2eaff'],['book-open','#079476','#dcf7ee'],['pen-line','#e78120','#fff0dc']],frSkills=['Écouter','Parler','Lire','Écrire']

const level=i=>Math.floor(i/12),done=i=>st.progress[i]||[],finished=i=>done(i).length===5,total=()=>lessons.filter((l,i)=>finished(i)).length;
const getCard=id=>id[0]==='d'?daily[+id.slice(1)]:lessons[parseInt(id)].cards[+id.split('-')[1]]
let page=0,session=false,nowPlaying,media,recorder,tick,recordUrl,alertTimer,activity=Date.now(),prev=Date.now(),homeDay=day()
const due=()=>Object.keys(st.cards).filter(id=>st.cards[id].due<=day()).sort((a,b)=>st.cards[a].due.localeCompare(st.cards[b].due))
function save(){try{localStorage.setItem(key,JSON.stringify(st))}catch{toast('儲存空間不足，請到設定匯出進度。')}}
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(alertTimer);alertTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
function mark(){st.days[day()]??={seconds:0,actions:0};return st.days[day()]}
function checkin(){mark().actions++;save();bar()}
function streak(){let n=0,offset=st.days[day()]?.actions?0:1;while(st.days[day(-n-offset)]?.actions)n++;return n}
;['pointerdown','keydown','input','scroll'].forEach(e=>addEventListener(e,()=>activity=Date.now(),{passive:true}))
setInterval(()=>{const t=Date.now();if(session&&!document.hidden&&!modal.open&&(t-activity<90000||nowPlaying||recorder?.state==='recording')){mark().seconds+=Math.min(3,(t-prev)/1000);if(Math.floor(mark().seconds)%5===0)save()}prev=t;if(!session&&page===0&&day()!==homeDay)go(0)},1000)
addEventListener('pagehide',()=>{save();cleanup()})
function stopSound(){if(nowPlaying){nowPlaying.pause?.();nowPlaying=null}window.speechSynthesis?.cancel();document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))}
function cleanup(){window.coach?.dispose();stopSound();clearInterval(tick);if(media)media.getTracks().forEach(t=>t.stop());media=null;if(recordUrl)URL.revokeObjectURL(recordUrl);recordUrl=null;recorder=null}
function say(s,el,rate=1){
 const stopping=el?.classList.contains('playing');stopSound();if(stopping)return
 el?.classList.add('playing')
 const end=()=>{el?.classList.remove('playing');nowPlaying=null}
 function synth(){if(!window.speechSynthesis){end();toast('請開啟裝置嘅法語語音功能。');return}
 let u=new SpeechSynthesisUtterance(s);u.lang='fr-FR';u.rate=rate;u.onend=end;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)){toast('未能播放，請試吓安裝法語語音。');end()}};nowPlaying=u;speechSynthesis.speak(u)}
 if(window.sounds?.[s]){let a=nowPlaying=new Audio(sounds[s]);a.playbackRate=rate;a.onended=end;a.play().catch(()=>{if(nowPlaying===a)synth()})}else synth()
}
const sound=(s,rate=1,label='',cls='round')=>btn(icon(rate===1?'volume-2':'turtle',21)+label,`say(${JSON.stringify(s)},this,${rate})`,cls,rate===1?'播放法語':'慢速播放')
const audioRow=s=>`<div class="chips playline">${sound(s,1,'播放','secondary')}${sound(s,.72,'慢速','light')}</div>`
const flame='<svg width="25" height="27" viewBox="0 0 24 28"><path fill="#ff7a27" d="M12 1c.8 7-7 8-6 14-1.9-.9-2.4-2.2-2.6-4.3C-3.3 23 7.8 27 12 27c7 0 15.3-7.3 7.7-18.4 0 2-.4 3.8-1.8 4.7C19 8.1 15.6 3.3 12 1Z"/><path fill="#ffd353" d="M12.5 13C13 17 7 18 7 22a5 5 0 0 0 10 0c0-4-2.8-5-4.5-9"/></svg>'
const sun='<svg viewBox="0 0 48 48" fill="none" stroke="#f7ab20" stroke-width="3.5" stroke-linecap="round"><path d="M24 3v5M9 9l4 4m-10 11h5m1 15 4-4m11 10v-5m15-1-4-4m10-11h-5M39 9l-4 4"/><circle cx="24" cy="24" r="11.8" fill="#ffc63d" stroke="none"/></svg>'
function bar(){
 $('nav').innerHTML=['今日備考','課程路線','溫習室','考試專區'].map((v,i)=>btn(icon(['house','map','layers','clipboard-list'][i])+v,`go(${i})`,page===i?'active':'')).join('')
 $('.account').innerHTML=btn(flame+streak()+' 天','stats()','streak','連續學習紀錄')+'<span class="line"></span>'+ic('settings','settings()','學習設定','gear',22)+btn('','stats()','avatar','學習紀錄')
 paint()
}
function show(html,learning=false,top=true){cleanup();session=learning;activity=Date.now();prev=activity;main.innerHTML=html;bar();if(top)scrollTo({top:0,behavior:'instant'})}
function go(i){if(modal.open)modal.close();page=i;save();[home,course,review,examPage][i]()}
function popup(title,body){modal.innerHTML=`<div class="spread"><h2>${title}</h2>${ic('x','modal.close()','關閉')}</div>${body}`;if(!modal.open)modal.showModal();modal.scrollTop=0;paint()}
function home(){
 const i=st.current,l=lessons[i],d=new Date(),weekday=(d.getDay()+6)%7,seconds=st.days[day()]?.seconds||0,pct=Math.min(100,Math.floor(seconds/(st.goal*.6))),dd=Math.max(0,Math.round((Date.parse(day())-Date.parse(st.start))/86400000))%daily.length,phrase=daily[dd],completed=done(i).filter(x=>x!=='vocab').length
 homeDay=day()
 show(`${prep.top()}
 <div class="spread sectiontitle"><h2>基礎課程</h2><div class="row date">${icon('calendar-days',18)} ${d.getMonth()+1} 月 ${d.getDate()} 日　星期${'一二三四五六日'[weekday]}</div></div>
 <div class="dashboard"><div><section class="card panel foundation"><div>
 <div class="row eyebrow"><span class="badge">${levels[level(i)]}</span> 第 ${pad(i+1)} 課</div><h2>${l.title}</h2>
 <div class="meta"><span>${icon('clock',17)} 約 ${duration(i)} 分鐘</span><span>${icon('book-open',18)} 6 個詞句</span></div>
 ${btn(icon('play',18)+(finished(i)?'重溫課堂':done(i).length||st.quiz[i]?'繼續學習':'開始學習'),`start(${i})`)}</div></section>
 ${due().length?`<div class="spread callout"><div><b>有 ${due().length} 個詞句要溫習</b><p>先試吓自己講，再睇答案。</p></div>${btn('開始溫習','go(2)')}</div>`:''}
 <button class="coach-entry" onclick="coach.enter()"><span class="voice-icon">${icon('audio-lines',25)}</span><span class="flex"><b>發音糾正</b><small>跟讀法文，逐段聽返自己嘅發音</small></span><span class="go-mic">${icon('mic',18)} 開始跟讀</span></button>
 <div class="spread sectiontitle"><h2>課堂練習</h2><small>已完成 ${completed} / 4</small></div><div class="practice">${types.map((t,k)=>skillBtn(i,k)).join('')}</div></div>
 <aside class="side"><section class="card panel goal"><div class="spread"><h2>每日目標</h2>${ic('pencil','settings()','更改每日目標','edit',17)}</div>
 <div class="goalbody"><div class="ring" style="--v:${pct}%"><b>${pct}%</b></div><div><div><strong>${Math.floor(seconds/60)}</strong><b> / ${st.goal} 分鐘</b></div><p>${pct>=100?'達成今日目標！':seconds>0?'繼續努力，保持節奏！':'準備好開始未？'}</p></div></div>
 <div class="week">${[...'一二三四五六日'].map((w,j)=>{let n=day(j-weekday),ok=st.days[n]?.actions;return `<span title="${n}" class="${j===weekday?'current':''} ${ok?'done':''}">${w}<i>${ok?icon('check',17):n.slice(-2).replace(/^0/,'')}</i></span>`}).join('')}</div></section>
 <section class="card panel phrase"><div class="spread"><h2 class="row">${icon('sparkles',22)} 每日一句</h2>${favButton('d'+dd)}</div><div lang="fr" class="quote">${phrase[0]}</div><p>${phrase[1]}</p><div class="row playline">${sound(phrase[0])}${sound(phrase[0],.72)}</div><img src="leon.webp" alt=""></section></aside></div>`)
}
const duration=i=>[15,20,25,30,40,45][level(i)]
const color=k=>`--tint:${colors[k][2]};--accent:${colors[k][1]}`
const tile=k=>`<span class="tile" style="${color(k)}">${icon(colors[k][0],27)}</span>`
function skillBtn(i,k){let ok=done(i).includes(types[k]);return `<button class="card skill ${ok?'done':''}" style="${color(k)}" onclick="practice(${i},${k},false)"><div class="align">${tile(k)}<div><h3>${skillNames[k]}練習</h3><span class="small">${frSkills[k]}</span></div></div><div class="spread"><span class="row">${icon('clock',16)} ${[2,3,2,3][k]+level(i)*(k%2?2:1)} 分鐘</span><span class="round">${icon(ok?'check':'play',ok?18:14)}</span></div></button>`}
function favButton(id){let on=st.fav.includes(id);return ic('bookmark',`toggleFav('${id}',this)`,on?'取消收藏':'收藏到溫習室',on?'edit saved':'edit',21)}
function toggleFav(id,el){let on=st.fav.includes(id);if(on)st.fav=st.fav.filter(x=>x!==id);else st.fav.push(id);save();el.outerHTML=favButton(id);paint();toast(on?'已取消收藏':'已收藏到溫習室');if(page===2&&!session&&reviewTab===1)renderCards()}
function settings(){popup('學習設定',`<h3>每日學習目標</h3><div class="chips">${[10,15,20,30,45,60].map(x=>btn(x+' 分鐘',`st.goal=${x};save();settings();if(!session&&page===0)home()`,x===st.goal?'primary':'light')).join('')}</div>
 <p>只會計算上堂、答題同溫習嘅活躍時間。每日答一題就可以打卡。</p><h3>學習紀錄</h3><p>進度同寫作草稿只會儲喺呢個瀏覽器。換裝置或者清除網站資料之前，記得先匯出備份。錄音唔會儲存。</p><div class="chips">${btn(icon('download',18)+'匯出進度','backup()','secondary')}${btn('匯入備份',`document.getElementById('importer').click()`,'light')}<input hidden type="file" id="importer" accept="application/json" onchange="restore(this.files[0])"></div>${btn('點樣有效學習？','guide()','textbtn')}`)}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({bonjour:1,state:st})],{type:'application/json'}));a.download='bonjour-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function restore(file){if(!file)return;try{let v=JSON.parse(await file.text()),s=v.state;if(!prep.validate(s)||v.bonjour!==1||!Number.isInteger(s.current)||!lessons[s.current]||![10,15,20,30,45,60].includes(s.goal)||![0,1].includes(s.exam)||!/^20\d\d-\d\d-\d\d$/.test(s.start))throw Error()
 for(let k of ['progress','days','cards','tests','attempts','quiz','drafts'])if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))throw Error()
 if(Object.values(s.cards).some(c=>!Number.isInteger(c.rank)||c.rank<0||c.rank>5||!/^20\d\d-\d\d-\d\d$/.test(c.due))||Object.values(s.quiz).some(q=>!Array.isArray(q.missed)))throw Error()
 if(!Array.isArray(s.fav)||![...s.fav,...Object.keys(s.cards)].every(id=>/^(d\d{1,2}|\d{1,2}-[0-5])$/.test(id)&&getCard(id)))throw Error()
 if(!Object.values(s.progress).every(ar=>Array.isArray(ar)&&ar.every(x=>['vocab',...types].includes(x)))||Object.values(s.days).some(x=>!Number.isFinite(x.seconds)||!Number.isFinite(x.actions))||Object.values(s.quiz).some(q=>!Array.isArray(q.queue)||q.queue.some(i=>!Number.isInteger(i)||i<0||i>5)))throw Error()
 if(confirm('匯入會取代目前嘅進度同草稿，確定匯入？')){st=s;save();go(0);toast('已匯入進度')}}catch{toast('無法讀取備份，請揀返 Bonjour 匯出嘅檔案。')}}
function stats(){popup('我嘅學習紀錄',`<div class="callout">連續學習 <b>${streak()}</b> 天 · 累積 <b>${Math.floor(Object.values(st.days).reduce((x,d)=>d.seconds+x,0)/60)}</b> 分鐘</div><h3>已完成 ${total()} / ${lessons.length} 課</h3>${meter(total(),lessons.length)}
 ${types.map((t,k)=>`<div class="spread"><div class="row">${tile(k)}${skillNames[k]}</div>${lessons.filter((_,i)=>done(i).includes(t)).length} 次課堂練習</div>`).join('')}<p>學習紀錄只反映完成量，語言程度要以正式考試評定。</p>${btn('查看課程路線','go(1)')}`)}
const meter=(n,max)=>`<div class="meter"><i style="width:${n/max*100}%"></i></div>`


const headings=['先聽清發音，再講到第一句。學識問候、拼名、數字同時間。','喺日常生活用簡短句子，練習買嘢、問路同講自己嘅計劃。','學識交代過去同未來嘅事，處理預約、租屋同其他生活需要。','嘗試解釋原因、比較方案，再用完整段落講一段經歷。','理解立場同言外之意，練習有理據咁表達自己嘅意見。','綜合運用四項能力，再去考試專區做限時練習。']
const pageTitle=(h,p,action='')=>`<div class="head spread"><div><h1>${h}</h1><p>${p}</p></div>${action}</div>`
function course(n=level(st.current)){
 show(pageTitle('課程路線',`由零開始，逐步準備加拿大法語考試。已完成 ${total()} / ${lessons.length} 課。`,btn(icon('circle-help',18)+'學習方法','guide()','textbtn'))+
 `<section class="card panel stack"><div class="chips">${levels.map((l,k)=>btn(l,`course(${k})`,k===n?'primary':'light')).join('')}</div><div class="row">${icon('flag',18)}<p>${headings[n]}</p></div>${meter(lessons.filter((l,i)=>level(i)===n&&finished(i)).length,Math.min(12,lessons.length-n*12))}</section>
 <div class="coursegrid">${lessons.map((l,i)=>level(i)!==n?'':`<button class="lesson card align ${i===st.current?'selected':''}" onclick="start(${i})"><span class="num">${finished(i)?icon('check'):pad(i+1)}</span><div><h3>${l.title}</h3><p lang="fr">${l.fr}</p><small>${finished(i)?'已完成':done(i).length?`已完成 ${done(i).length} / 5 項`:'約 '+duration(i)+' 分鐘'}</small></div></button>`).join('')}</div>${checkSummary(n)}<div class="spread sectiontitle"><p>分級係課程編排參考，唔代表已考獲相應程度。</p>${btn(n<5?'下一階段':'考試專區',n<5?`course(${n+1})`:'go(3)','secondary')}</div>`)
}
function guide(){popup('點樣有效學習？',`<h3>先聽、再講、遮住答案回想</h3><p>每日先清到期詞卡，再開始新課。每次集中學 6 個詞句。聽完示範，大聲跟讀兩次，之後唔望答案試講，最後先核對。</p><h3>隔開時間再試</h3><p>答啱嘅詞卡會隔 1、3、7、14、30、60 日再出現。答錯就會喺今次練習再試，聽日再溫一次。呢個係起步安排，可以喺溫習室提早自測。</p><h3>用自己嘅說話表達</h3><p>每課都做聽講讀寫。先試講或寫，再同例句比較。每星期搵語伴或者老師練對話，請佢哋指出一個最需要改善嘅地方。隔日再講同一個主題，換一個例子。</p><h3>幾時升級？</h3><p>每個階段完成後，隔幾日抽兩課重做。聽讀唔睇提示、口語同寫作可以獨立達到要求，先去下一階段。到 B2 階段加入官方樣題、長篇聽讀同完整限時模擬試。完成課程唔等於達到 NCLC 7。</p><p class="small">學習依據包括主動提取同分散練習。<a href="https://doi.org/10.1177/1529100612453266" target="_blank" rel="noopener">Dunlosky 等人（2013）研究綜述</a>。間隔日數係本程式嘅設定。</p><p class="small">法語示範採用 Piper（fr_FR-siwis-medium）合成語音，訓練資料來自 <a href="https://datashare.ed.ac.uk/handle/10283/2353" target="_blank" rel="noopener">SIWIS French Speech Synthesis Database</a>（CC BY 4.0）。建議配合真人錄音練習唔同口音。</p>`)}
function frame(label,title,body,progress='',exit=`go(${page})`){
 show(`<div class="study"><div class="spread head"><div><span class="eyebrow">${label}</span><h1>${title}</h1></div>${ic('x',exit,'離開練習','light')}</div>${progress}<section class="card work stack">${body}</section></div>`,true)
}
const label=i=>`${levels[level(i)]}　·　第 ${pad(i+1)} 課`
function setPart(i,t){if(!done(i).includes(t))st.progress[i]=[...done(i),t];checkin()}
function start(i){
 st.current=i;save()
 if(finished(i))return intro(i)
 if(st.quiz[i]?.queue.length)return learn(i)
 if(done(i).includes('vocab'))return nextPart(i)
 intro(i)
}
function intro(i){let l=lessons[i]
 frame(label(i),l.title,`<div class="spread"><h2 class="row">${icon('book-open')} 今日詞句</h2>${btn('遮住譯文','hideMeanings(this)','textbtn')}</div><p>撳喇叭聽一次，再跟住讀。撳咪高峰做發音糾正，再試吓遮住譯文自己講。</p>${finished(i)?`<div class="chips">${btn(i===63?'已完成，去考試專區':'已完成，去下一課','advance('+i+',true)','secondary')}${btn('重做聽力','practice('+i+',0,false)','light')}</div>`:''}
 <div class="wordlist">${l.cards.map((c,j)=>`<div class="spread">${sound(c[0])}<div class="flex"><b lang="fr">${c[0]}</b> <span class="meaning">${c[1]}</span></div>${sound(c[0],.72,'','edit')}${ic('mic',`coach.enter(${i},${j},'intro')`,'發音糾正','round')}${favButton(i+'-'+j)}</div>`).join('')}</div>
 <div class="hint"><h3>${icon('lightbulb')} 用法拆解</h3><p>${l.tip}</p></div><div class="hint peach"><h3>${icon('audio-lines')} 發音貼士</h3><p>${l.sound}</p></div>
 <div class="chips">${btn('試吓記得幾多',`beginLearn(${i})`)}${st.quiz[i]?.queue.length?btn('繼續答題',`learn(${i})`,'light'):''}</div>`)
}
function hideMeanings(el){el.textContent=$('.wordlist').classList.toggle('hide')?'顯示譯文':'遮住譯文'}
function beginLearn(i){st.quiz[i]={queue:shuffle([0,1,2,3,4,5]),missed:[]};save();learn(i)}
const intervals=[1,3,7,14,30,60]
function schedule(id,ok){let rank=ok?Math.min(5,(st.cards[id]?.rank??-1)+1):0;st.cards[id]={rank,due:day(intervals[rank])};checkin()}
const choices=(arr,action)=>`<div class="choices">${shuffle(arr.map((v,j)=>[v,j])).map(([v,j],a)=>`<button class="choice" data-answer="${j}" onclick="${action}(${j})"><span>${'ABCD'[a]}</span>${esc(v)}</button>`).join('')}</div>`
function indicate(n){document.querySelectorAll('.choice').forEach(b=>{b.disabled=true;if(+b.dataset.answer===0)b.classList.add('correct');else if(+b.dataset.answer===n)b.classList.add('wrong')})}
function learn(i){let q=st.quiz[i],j=q.queue[0],cards=lessons[i].cards,c=cards[j],rev=j%2===1,alts=shuffle(cards.filter(x=>x!==c)).slice(0,2),opts=[c,...alts].map(x=>x[rev?0:1])
 frame(label(i),'詞句小測',`<div class="spread"><small>${rev?'揀出相應嘅法文':'呢句法文係咩意思？'}</small>${btn('重睇詞句',`intro(${i})`,'textbtn')}</div>
 <h2 class="row big">${c[rev?1:0]} ${rev?'':sound(c[0])}</h2>${choices(opts,'answerWord')}<div id="feedback" aria-live="polite"></div>`,meter(6-q.queue.length,6))
}
function answerWord(n){
 let i=st.current,q=st.quiz[i],j=q.queue.shift(),c=lessons[i].cards[j],id=i+'-'+j;indicate(n)
 if(n!==0){q.queue.push(j);if(!q.missed.includes(j))q.missed.push(j)}
 if(!q.missed.includes(j)||n!==0||!st.cards[id])schedule(id,n===0);else checkin()
 let more=q.queue.length;if(!more){delete st.quiz[i];setPart(i,'vocab')}save()
 $('#feedback').innerHTML=`<div class="hint ${n?'peach':''}"><b>${n?'一陣再試一次':'答啱咗！'}</b><p>${c[0]}　${c[1]} ${sound(c[0])}</p></div>${btn(more?'下一題':'繼續課堂',more?`learn(${i})`:`nextPart(${i})`)}`;paint();reveal()
}
function reveal(){requestAnimationFrame(()=>$('#feedback')?.scrollIntoView({block:'nearest',behavior:'smooth'}))}
function nextPart(i){let k=types.findIndex(t=>!done(i).includes(t));if(k>=0)return practice(i,k,true)
 frame(label(i),'完成今課！',`<div class="congrats"><img src="leon.webp" alt=""><h2>Bravo !</h2><p>聽日返嚟溫習詞句，再試吓用自己嘅例子講一次。</p></div><div class="center chips">${btn('返今日學習',`advance(${i},false)`,'light')}${(i+1)%12===0||i===63?btn('階段測驗',`checkResult(${level(i)})`):''}${btn(i<lessons.length-1?'開始下一課':'去考試專區',`advance(${i},true)`)}</div>`,meter(5,5),`advance(${i},false)`)
}
function advance(i,begin){st.current=Math.min(i+1,lessons.length-1);save();if(begin&&i===lessons.length-1)go(3);else if(begin)start(i+1);else go(0)}
let reviewTab=0,reviewQueue,reviewWrong,reviewSize;
function review(tab=0){
 reviewTab=tab;const n=due().length,count=Object.keys(st.cards).length
 show(pageTitle('溫習室','先回想，再核對。掌握得愈好，下次溫習就會隔得愈耐。',btn(icon('circle-help',18)+'溫習方法','guide()','textbtn'))+
 `<section class="card panel revhead spread"><div><h2>今日到期　${n} 個詞句</h2><p>${n?'答錯嘅詞句會喺今次練習再出現。':count?'下次溫習日期　'+esc(Object.values(st.cards).map(x=>x.due).sort()[0]):'完成第一課詞句小測，就會自動安排溫習。'}</p></div><div class="chips">${count?btn('法語聽寫','dictStart()','light'):''}${btn(n?'開始溫習':count?'提早自測':'學習詞句',n?'beginReview(due())':count?'beginReview(shuffle(Object.keys(st.cards)).slice(0,12))':'intro(st.current)')}</div></section>
 <div class="sectiontitle chips">${['已學詞句 '+count,'我的收藏 '+st.fav.length,'再練一次 '+weak().length].map((t,j)=>btn(t,`review(${j})`,j===tab?'primary':'light')).join('')}</div>
 <div id="cardlist"></div>`);renderCards()
}
function weak(){return Object.keys(st.attempts).filter(id=>st.attempts[id]===false&&/^\d+:[0-3]$/.test(id)&&lessons[parseInt(id)])}
function renderCards(){let root=$('#cardlist');if(!root)return;let ids=reviewTab===0?Object.keys(st.cards).reverse():reviewTab===1?st.fav:weak()
 if(!ids.length)root.innerHTML=`<div class="card panel">${['未有已學詞句，先試吓詞句小測。','撳詞句旁邊嘅書籤，就可以收藏喺呢度。','暫時冇課堂錯題或者需要再練嘅項目。'][reviewTab]}</div>`
 else if(reviewTab===2)root.innerHTML=`<div class="wordlist card panel">${ids.map(id=>{let [i,k]=id.split(':').map(Number);return `<div class="spread">${tile(k)}<div class="flex">${lessons[i].title} · ${skillNames[k]}</div>${btn('再練',`practice(${i},${k},false)`,'secondary')}</div>`}).join('')}</div>`
 else root.innerHTML=`<div class="card panel stack">${reviewTab===1?btn('用收藏自測','beginReview(shuffle(st.fav))','secondary'):`<input type="search" placeholder="搜尋法文或中文" aria-label="搜尋詞句" oninput="searchCards(this.value)">`}<div class="wordlist">${ids.map(id=>{let c=getCard(id);return `<div class="spread">${sound(c[0])}<div class="flex"><b>${c[0]}</b>　${c[1]}${st.cards[id]?`<small>下次溫習　${esc(st.cards[id].due)}</small>`:''}</div>${id[0]!=='d'?ic('mic',`coach.enter(${parseInt(id)},${+id.split('-')[1]},'review')`,'發音糾正','round'):''}${favButton(id)}</div>`}).join('')}</div><small id="notfound"  hidden>搵唔到相關詞句。</small></div>`;paint()
}
function searchCards(s){let n=0;document.querySelectorAll('.wordlist>div').forEach(x=>{x.hidden=!x.textContent.toLowerCase().includes(s.trim().toLowerCase());if(!x.hidden)n++});$('#notfound').hidden=n>0}
function beginReview(ids){reviewQueue=[...ids];reviewSize=ids.length;reviewWrong=new Set();flip(false)}
function flip(back){
 let id=reviewQueue[0],c=getCard(id)
 frame('溫習室 · 尚餘 '+reviewQueue.length+' 個詞句','試吓用法文講',`<div class="flash stack"><p>${c[1]}</p>${back?`<h2 class="big">${c[0]}</h2><div class="center">${sound(c[0])}${sound(c[0],.72)}</div><p>對照自己頭先講嘅答案，揀返最接近嘅情況。</p><div class="center">${btn('未記得','rate(false)','light')}${btn('記得','rate(true)')}</div>`:btn('揭曉答案','flip(true)')}</div>`,meter(reviewSize-reviewQueue.length,reviewSize))
}
function rate(ok){let id=reviewQueue.shift();if(!ok){reviewQueue.push(id);reviewWrong.add(id);schedule(id,false)}else if(!reviewWrong.has(id)&&(!st.cards[id]||st.cards[id].due<=day()))schedule(id,true);else checkin()
 if(reviewQueue.length)flip(false);else frame('溫習室','完成溫習！',`<p>今次溫習咗 ${reviewSize} 個詞句，其中 ${reviewWrong.size} 個需要聽日再試。提早自測答啱嘅詞句會保留原來嘅溫習日期。</p>${btn('返溫習室','go(2)')}`,meter(1,1))}


let task;
function practice(i,k,chain){
 const t=types[k],l=lessons[i],q=l[t],objective=k%2===0
 task={i,k,chain,t,id:i+':'+k,exam:false,material:objective?q[0]:'',question:objective?q[1]:q[0],opts:objective?q.slice(2,5):[],reason:objective?q[5]:q[2],model:objective?'':q[1]}
 drawTask()
}
function timeText(seconds){return pad(Math.floor(seconds/60))+':'+pad(seconds%60)}
function examPage(e=st.exam){st.exam=e;save();let exam=exams[e],names=['聽力','閱讀','口語','寫作']
 show(pageTitle('考試專區','以 Express Entry 法語類別為目標，四科都要至少達到 NCLC 7。',btn('移民要求','requirements()','textbtn'))+
 `<div class="card panel stack"><div class="chips">${exams.map((x,k)=>btn(x.name,`examPage(${k})`,k===e?'primary':'light')).join('')}</div><h2>NCLC 7 分數對照</h2><div class="scores">${exam.scores.map((s,i)=>`<div><small>${names[i]}</small><h3>${s}</h3></div>`).join('')}</div>
 <p>${exam.info} <a href="${exam.url}" target="_blank" rel="noopener">官方考試指南</a></p></div>
 <div class="chips sectiontitle">${btn(icon('library-big')+'題型訓練','prep.hub()','secondary')}${e===0?btn(icon('timer')+'計時套題','prep.mockMenu()','secondary'):''}${btn(icon('target')+'記錄分數','prep.scores()','light')}</div>
 <div class="sectiontitle"><h2>限時分項練習</h2><p>每套有四題，可以逐科做。開題即開始計時，計時完結仍然可以繼續練習。口語同寫作要自己對照範例。</p></div>
 <div class="sets">${exam.tests.map((test,n)=>`<div class="panel card stack"><h3>第 ${n+1} 套</h3>${test.map(([name,sec],k)=>{let status=st.tests[[e,n,k].join(':')];return btn(`<span class="row">${tile(skillNames.indexOf(name))}${name}</span><small>${status?esc(status):timeText(sec)}</small>`,`examTask(${n},${k})`,'test')}).join('')}</div>`).join('')}</div><p class="small sectiontitle">以上係原創短練習，唔係完整模擬試，亦唔能夠推算正式考試分數。</p>`)
}
function requirements(){popup('加拿大法語移民目標',`<h3>Express Entry 法語類別</h3><p>法語聽、講、讀、寫四科都要達到 NCLC 7 或以上，唔可以用平均分補足。你仲要符合至少一個 Express Entry 移民計劃同該輪邀請嘅條件。獲邀要視乎排名同名額，語言達標唔保證獲邀。</p><p>呢個目標唔適用於所有移民途徑。遞交 Express Entry 個人資料同申請永久居留時，語言成績都要未滿兩年。申請前請再核實官方最新要求。</p><a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/rounds-invitations/category-based-selection.html" target="_blank" rel="noopener">IRCC 類別邀請條件</a><a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html" target="_blank" rel="noopener">IRCC 官方分數對照表</a>`)}
function examTask(n,j){
 let e=st.exam,[name,seconds,material,question,opts,reason]=exams[e].tests[n][j],k=skillNames.indexOf(name)
 task={exam:true,id:[e,n,j].join(':'),e,n,j,k,t:types[k],seconds,material,question,opts,reason,model:''}
 drawTask()
}
function drawTask(){
 const {i,k,t,exam,id,e,n,material,question,opts,seconds,chain}=task
 let context=task.checkpoint?levels[n]+' 階段測驗 · '+checks[n].title:exam?exams[e].name+' · 第 '+(n+1)+' 套':label(i)+' · '+lessons[i].title
 let stimulus=k===0?`<div class="listenpanel stack"><h3>${icon('audio-lines',24)}　聽完錄音再揀答案</h3>${audioRow(material)}<small>先試一次原速，有需要先慢速重播。</small></div>`:material?`<p class="passage" lang="fr">${esc(material)}</p>`:''
 let production=k===3?`<div class="stack compact"><textarea id="draft" lang="fr" spellcheck="false" placeholder="喺呢度用法文作答…" aria-label="法文答案" oninput="draftChange()">${esc(st.drafts[id]||'')}</textarea><div class="spread"><div class="chips accents">${[...'àâçéèêëîïôùûüœ’'].map(x=>btn(x,`accent('${x}')`,'')).join('')}</div><small id="count"></small></div></div>`:
 `<div class="hint"><div class="chips" id="mic">${btn(icon('mic',18)+'開始錄音','record()','secondary')}</div><p class="small">可以直接開聲練習，或者錄音再聽。錄音只限今次重播，離開本題就會清除。</p><div id="clip"></div></div>`
 frame(context,skillNames[k]+'練習',`<div class="spread"><div class="align">${tile(k)}<h2>${frSkills[k]}</h2></div>${exam?`<b class="timer row">${icon('timer')} <span id="clock">${timeText(seconds)}</span></b>`:task.checkpoint?'':btn('課堂提示','taskHint()','textbtn')}</div>
 ${k===1&&!exam&&!task.checkpoint?btn(icon('audio-lines')+'先練今課發音',`coach.enter(${i},0,'task')`,'secondary'):''}${stimulus}<h3 class="question">${esc(question)}</h3>${opts.length?choices(opts,'answerTask'):production+btn('對照參考答案','modelAnswer()','primary submit')}<div id="feedback" aria-live="polite"></div>`,chain?meter(done(i).length,5):'')
 if(k===3)countWords()
 if(exam){let end=Date.now()+seconds*1000;tick=setInterval(()=>{let left=Math.max(0,Math.ceil((end-Date.now())/1000));$('#clock').textContent=left?timeText(left):'時間到';if(!left){clearInterval(tick);toast('時間到，可以繼續練習。')}},300)}
}
function taskHint(){let l=lessons[task.i];popup('課堂提示',`<p>${l.tip}</p><p>${l.sound}</p><div class="wordlist">${l.cards.map(c=>`<div class="align">${sound(c[0])}<b>${c[0]}</b> ${c[1]}</div>`).join('')}</div>`)}
function draftChange(){st.drafts[task.id]=$('#draft').value;save();countWords()}
function countWords(){let s=$('#draft').value.trim();$('#count').textContent=(s?s.split(/\s+/).length:0)+' 詞'}
function accent(x,dict=false){let a=$('#draft');a.setRangeText(x,a.selectionStart,a.selectionEnd,'end');a.focus();if(!dict)draftChange()}
async function record(){
 if(recorder?.state==='recording'){recorder.stop();media.getTracks().forEach(t=>t.stop());return}
 let slot=$('#mic');slot.innerHTML='等緊咪高峰授權…';stopSound()
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(!slot.isConnected){stream.getTracks().forEach(t=>t.stop());return}
  media=stream;const parts=[],r=recorder=new MediaRecorder(stream);r.ondataavailable=e=>parts.push(e.data)
  r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(!slot.isConnected)return;if(recordUrl)URL.revokeObjectURL(recordUrl);recordUrl=URL.createObjectURL(new Blob(parts,{type:r.mimeType}));$('#clip').innerHTML=`<audio controls src="${recordUrl}"></audio>`;slot.innerHTML=btn('重新錄音','record()','secondary')}
  r.start();slot.innerHTML=btn(icon('square',15)+'停止錄音','record()','light');paint()
 }catch{media?.getTracks().forEach(t=>t.stop());slot.innerHTML='未能錄音，請檢查咪高峰權限，或者直接開聲練習。'+btn('重試','record()','textbtn')}
}
function taskMark(ok){let {id,exam,i,t,opts}=task
 if(task.checkpoint){st.tests[id]=ok;checkin()}
 else if(exam){st.tests[id]=ok?(opts.length?'答啱':'已自評'):'再練一次';checkin()}
 else{st.attempts[id]=ok;if(ok)setPart(i,t);else checkin()}
}
function answerTask(n){
 clearInterval(tick);indicate(n);taskMark(n===0)
 let {material,k,reason,opts}=task
 $('#feedback').innerHTML=`<div class="hint ${n?'peach':''}"><h3>${n?'再試吓，正確答案係 '+esc(opts[0]):'答啱咗！'}</h3>${k===0?`<p lang="fr">${esc(material)}</p>`:sound(material)}<p>${esc(reason)}</p></div>${taskEnd(!n)}`;paint();reveal()
}
function modelAnswer(){
 if(task.k===3&&!$('#draft').value.trim())return toast('先試吓寫一句法文。')
 if(recorder?.state==='recording')record()
 clearInterval(tick);$('.submit').hidden=true
 let {model,k,reason}=task
 $('#feedback').innerHTML=`<div class="hint"><h3>參考答案同自評</h3>${model?`<p lang="fr">${esc(model)} ${k===1?sound(model):''}</p>`:''}<p>${esc(reason)}</p></div>
 <p class="small">${k===1?'有冇清楚回應問題？重聽時，發音同停頓是否清楚？':'有冇交代題目要求嘅資料？檢查動詞、性數配合同重音符號。'} 呢部分由你自評，唔會自動評分。</p>
 <div id="assessment" class="chips">${btn('要再練','selfAssess(false)','light')}${btn('做到要求','selfAssess(true)')}</div>`;paint();reveal()
}
function selfAssess(ok){taskMark(ok);$('#assessment').innerHTML=taskEnd(ok);reveal()}
function taskEnd(ok){
 let {i,exam,j,n,chain}=task
 if(task.checkpoint)return `<div class="chips">${ok?'':btn('再試一次','drawTask()','light')}${task.k<3?btn('下一項','checkTask('+n+','+(task.k+1)+')'):''}${btn('查看測驗紀錄','checkResult('+n+')','secondary')}</div>`
 let next=exam?(j<3?btn('下一項',`examTask(${n},${j+1})`):''):chain&&ok?btn(finished(i)?'完成課堂':'繼續課堂',`nextPart(${i})`):''
 return `<div class="chips">${ok?'':btn('再試一次','drawTask()')}${next}${btn(exam?'返考試專區':page===2?'返溫習室':'結束練習',`go(${page})`,next||!ok?'light':'primary')}</div>`
}
go(0)


function checkSummary(n){
 const results=types.map((_,k)=>st.tests['level'+n+':'+k])
 const complete=results.filter(x=>x!==undefined).length,misses=results.map((x,k)=>x===false?skillNames[k]:'').filter(Boolean)
 const instruction=complete===0?'用未見過嘅情境，試吓自己能唔能夠獨立運用。':misses.length?'建議重溫 '+misses.join('、')+'，隔兩日再試。':complete===4?'四項練習已完成。試吓換一個例子，搵語伴再練。':'繼續完成未做嘅題目。'
 return `<div class="card panel stack checkpoint"><h2>${levels[n]} 階段測驗</h2><p>${checks[n].title} · ${instruction}</p>
 <div class="chips">${types.map((t,k)=>btn(skillNames[k]+'　'+(results[k]===undefined?'未做':results[k]?(k%2?'已自評':'答啱'):'再練'),`checkTask(${n},${k})`,results[k]===false?'secondary':'light')).join('')}</div><small>聽力同閱讀各有一條新題目，口語同寫作按示範自評。結果只用嚟揀溫習重點。</small></div>`
}
function checkTask(n,k){let t=types[k],q=checks[n][t],objective=k%2===0
 task={k,n,id:'level'+n+':'+k,checkpoint:true,t,material:objective?q[0]:'',question:objective?q[1]:q[0],opts:objective?q.slice(2,5):[],reason:objective?q[5]:q[2],model:objective?'':q[1]}
 drawTask()
}
function checkResult(n){page=1;show(pageTitle('階段測驗','學習進度已儲存。')+checkSummary(n)+`<div class="chips sectiontitle">${btn('重溫呢個階段',`course(${n})`,'light')}${btn(n===5?'考試專區':'下一階段',n===5?'go(3)':`course(${n+1})`)}</div>`)}
let dictIds,dIndex,dRight
function dictStart(){dictIds=shuffle(Object.keys(st.cards)).slice(0,8);dIndex=dRight=0;dictNext()}
function dictNext(){
 if(dIndex===dictIds.length)return frame('溫習室','聽寫完成',`<h2>答啱 ${dRight} / ${dIndex}</h2><p>寫錯嘅詞句已經安排聽日再溫。重音符號會計分，標點同大細楷就唔計。</p>${btn('返溫習室','go(2)')}`,meter(1,1))
 let c=getCard(dictIds[dIndex])
 frame('溫習室 · '+(dIndex+1)+' / '+dictIds.length,'法語聽寫',`<p>聽完寫低法文。留意重音符號，標點同大細楷唔計。近音詞可以參考譯文。</p>${audioRow(c[0])}<details><summary>睇譯文提示</summary>${c[1]}</details>
 <textarea id="draft" lang="fr" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" aria-label="法文聽寫" placeholder="寫低聽到嘅詞句…" style="min-height:90px"></textarea><div class="chips accents">${[...'àâçéèêëîïôùûüœ’'].map(x=>btn(x,`accent('${x}',true)`,'')).join('')}</div>
 ${btn('核對答案','dictCheck()','primary submit')}<div id="feedback" aria-live="polite"></div>`,meter(dIndex,dictIds.length))
}
function dictCheck(){
 let a=$('#draft');if(!a.value.trim())return toast('試吓寫低聽到嘅詞句。')
 let id=dictIds[dIndex],c=getCard(id)
 const norm=x=>x.normalize('NFC').toLowerCase().replace(/œ/g,'oe').replace(/[^\p{L}\p{N}]/gu,'')
 let ok=norm(c[0])===norm(a.value)
 if(ok){dRight++;checkin()}else schedule(id,false)
 dIndex++;a.disabled=true;$('.submit').hidden=true
 $('#feedback').innerHTML=`<div class="hint ${ok?'':'peach'}"><b>${ok?'答啱咗！':'對照一下拼法，聽日再試。'}</b><p>${c[0]}　${c[1]} ${sound(c[0])}</p></div>${btn(dIndex===dictIds.length?'查看結果':'下一題','dictNext()')}`;paint();reveal()
}


function openPrepRoute(){if(location.hash==='#exam')prep.hub();if(location.hash==='#timed')prep.mockMenu();if(location.hash==='#plan')prep.plan()}
openPrepRoute();addEventListener('hashchange',openPrepRoute)
