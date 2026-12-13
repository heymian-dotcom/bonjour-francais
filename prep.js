'use strict'
window.prep=(()=>{
  const extras=(window.simExtras||[]).map((q,j)=>({...q,title:'進階推論 '+(j+1),tip:'先搵出講者觀點，再比較四個選項嘅條件同語氣。'}))
  const bank=[...drillA,...drillB,...drillC,...extras]
  const listeningKey=i=>bank[i].listen[0]+' '+bank[i].listen[1]
  const clip=i=>i<36?bank[i].listen[0]:listeningKey(i)
  const order=[0,2,1,3], group=['零基礎','日常應用','考試難度']
  const stages=[
    ['聽清關鍵資料','練問候、時間、數字同否定句。聽到兩個答案時，留意最後更正嘅資料。','唔睇譯文講 5 句自我介紹，聽得出改期後嘅日子。'],
    ['完成指定任務','由問路、預約、改期開始。口試練追問，寫作要答齊題目要求。','用兩分鐘介紹自己，寫一封 60 至 120 詞、齊資料嘅短訊。'],
    ['理解立場同推論','練辨認轉折、語氣同隱含意思。每個論點都要有原因同具體例子。','限時完成口試三個部分，寫作能夠比較兩方意見再表態。'],
    ['限時練習同覆盤','每星期做一次未見過嘅官方樣題或外部模擬試，另外做計時口試同寫作，針對最低嗰科重練。','找合資格評核者檢查口語同寫作。確認四科近兩次獨立評估都有餘量，再決定考期。']
  ]
  function data(){
    if(!st.prep||st.prep.version!==1)st.prep={version:1,anchor:day(),week:1,log:[],scores:{},recent:{},plan:null}
    return st.prep
  }
  const delta=(a,b)=>Math.floor((Date.parse(a)-Date.parse(b))/86400000)
  const week=()=>Math.min(32,Math.max(1,data().week+Math.floor(delta(day(),data().anchor)/7)))
  const phase=()=>Math.floor((week()-1)/8)
  const target=k=>parseInt(exams[st.exam].scores[order.indexOf(k)])
  const recordKey=(i,k)=>i+'.'+k
  const sample=k=>data().log.filter(x=>x.k===k&&x.newTask).slice(-8)
  const success=k=>sample(k).filter(x=>x.ok).length
  const gaps=()=>Object.values(data().recent).filter(x=>!x.ok).sort((a,b)=>a.date.localeCompare(b.date))
  function ranking(){
    const d=data().scores[st.exam]
    const risk=k=>{
      const recent=sample(k)
      const fail=d&&d.marks[k]<target(k)
      if(fail)return 10+(target(k)-d.marks[k])/target(k)
      if(!recent.length)return 5
      return 1-success(k)/recent.length+Math.min(3,gaps().filter(x=>x.k===k).length)*.06
    }
    return order.slice().sort((a,b)=>risk(b)-risk(a))
  }
  function nextIndex(k){
    const p=data()
    const overdue=gaps().find(t=>t.k===k&&t.date<day())
    if(overdue)return overdue.i
    const ceiling=Math.min(36,12*(phase()+1)),base=phase()===0?0:phase()===1?12:24
    const indices=Array.from({length:ceiling-base},(_,j)=>base+j)
    return indices.find(i=>!p.recent[recordKey(i,k)])??indices.sort((a,b)=>p.recent[recordKey(a,k)].date.localeCompare(p.recent[recordKey(b,k)].date))[0]
  }
  function agenda(){
    const p=data()
    if(!p.plan||p.plan.date!==day()||p.plan.exam!==st.exam){
      p.plan={date:day(),exam:st.exam,tasks:ranking().map(k=>({k,i:nextIndex(k),done:false}))}
      save()
    }
    return p.plan.tasks
  }
  const header=()=>`<div class="head spread prep-head"><div><h1>${exams[st.exam].name} <span>備考</span></h1><p>加拿大移民法語目標　·　四科各達 NCLC 7</p></div>${btn(icon('calendar-days',19)+`第 ${week()} / 32 週`,'prep.plan()','light')}</div>`
  function goals(){
    const scores=data().scores[st.exam]
    const count=scores?order.filter(k=>scores.marks[k]>=target(k)).length:0
    return `<section class="panel card thresholds"><div class="spread"><h2>四科分數線</h2>${ic('info','requirements()','查看官方要求')}</div>
    <div class="goal-rows">${order.map(k=>`<button onclick="prep.skill(${k})" class="target-row" style="${color(k)}"><span class="row">${icon(colors[k][0],19)}${skillNames[k]}</span>${scores?`<span class="score-tag ${scores.marks[k]>=target(k)?'enough':''}">${Number(scores.marks[k])}${scores.marks[k]>=target(k)?' ✓':''}</span>`:''}<b>≥ ${target(k)}</b></button>`).join('')}</div>
    <div class="spread result-line"><small>${scores?(scores.real?'成績單':'外部模考')+' · '+count+'/4 達線':'四科分開計，唔睇平均分'}</small>${btn(scores?'更新分數':'記錄分數','prep.scores()','textbtn')}</div>
    ${st.exam?'<small>TEF 用 Équivalence ancien score 欄。</small>':''}</section>`
  }
  function top(){
    const plan=agenda(),next=plan.find(x=>!x.done),left=plan.filter(x=>!x.done).length
    const pending=gaps().length
    return `${header()}<div class="dashboard prep-dash"><section class="hero prep-hero"><div>
    <div class="row eyebrow"><span class="badge">${next?group[Math.min(2,Math.floor(next.i/12))]:'已完成'}</span> 今日訓練　${4-left} / 4</div>
    <h2>${next?'先練'+skillNames[next.k]:'完成今日四科'}</h2>
    <p>${next?esc(bank[next.i].title):pending?'仲有 '+pending+' 題要重練':'試吓限時做題'}</p>
    ${btn(icon('play',17)+(next?(left===4?'開始今日訓練':'繼續訓練'):pending?'重練錯題':'限時練習'),next?'prep.today()':pending?'prep.mistakes()':'prep.hub()')}</div></section>
    ${goals()}</div>
    <div class="spread sectiontitle"><h2>今日四科</h2>${btn(icon('rotate-ccw',17)+' 待重練 '+pending,'prep.mistakes()','textbtn')}</div>
    <div class="agenda">${plan.map(({i,k,done:ok})=>`<button class="card agenda-item" onclick="prep.drill(${i},${k},true)"><div class="spread"><span class="row">${tile(k)}<b>${skillNames[k]}</b></span>${ok?icon('circle-check',20):''}</div><span class="small">${ok?'已練習':['聽懂','講出','讀懂','寫出'][k]+' · '+esc(bank[i].title)}</span></button>`).join('')}</div>
    <div class="card prep-links">${btn(icon('library-big')+'題型訓練','prep.hub()')}${btn(icon('timer')+'計時套題','prep.mockMenu()')}${btn(icon('chart-no-axes-column')+'弱項分析','prep.report()')}${btn(icon('calendar-days')+'備考計劃','prep.plan()')}</div>`
  }
  function scores(){
    const e=st.exam,d=data().scores[e],limits=e?[360,450,300,450]:[699,20,699,20]
    popup('記錄 '+exams[e].name+' 分數',`<p>輸入同一次考試嘅四科分數。唔好填答啱題數或百分比。${e?'請用 Équivalence ancien score，唔好用 Score / 699。':'聽讀用量表分，口寫用 20 分制。'}</p>
    <form onsubmit="prep.saveScores(event)" class="stack">
    <label>分數來源<select name="origin"><option value="mock">外部模考估分</option><option value="real" ${d?.real?'selected':''}>正式成績單</option></select></label>
    <div class="scoring">${order.map(k=>`<label>${skillNames[k]} / ${limits[k]}<input required type="number" inputmode="numeric" name="k${k}" min="0" max="${limits[k]}" step="1" value="${d?Number(d.marks[k]):''}" placeholder="目標 ${target(k)}"></label>`).join('')}</div>
    <button type="submit" class="primary">儲存同分析</button></form>
    ${d?btn('移除呢次分數','prep.clearScores()','textbtn'):''}<p class="small">只用作對照語言門檻，未核實成績單有效期或其他移民條件。</p>`)
  }
  function clearScores(){delete data().scores[st.exam];data().plan=null;save();go(0)}
  function saveScores(e){
    e.preventDefault()
    const form=new FormData(e.target),marks=types.map((_,k)=>Number(form.get('k'+k)))
    data().scores[st.exam]={real:form.get('origin')==='real',marks}
    data().plan=null;save();go(0);report()
  }
  function report(){
    const d=data().scores[st.exam],first=ranking()[0],needs=d&&order.filter(k=>d.marks[k]<target(k))
    const head=d?(needs.length?'低過目標嘅科目有 '+needs.map(k=>skillNames[k]).join('、'):(d.real?'輸入嘅分數全部達到門檻':'模考估分全部達線，仍要正式考試確認')):'未有外部分數，先練齊四科'
    popup('弱項分析',`<h3>${head}</h3>
    ${d?`<p>${d.real?'成績單':'外部模考'}　${order.map(k=>skillNames[k]+' '+Number(d.marks[k])+' / 目標 '+target(k)).join('　')}</p>`:''}
    <p>${d&&needs.length?'按分數同目標嘅相對差距排序。':'先補未練科目，再睇近 8 道新題嘅首次表現同未改正嘅錯題。'}重做同一題唔會推高首次表現。</p>
    ${ranking().map(k=>`<div class="spread"><strong>${skillNames[k]}</strong><small>${sample(k).length?(k%2?'自評做到 ':'首次答啱 ')+success(k)+' / '+sample(k).length:'未做新題'}　·　待練 ${gaps().filter(t=>t.k===k).length}</small></div>`).join('')}
    <p class="small">短練習唔可以換算 NCLC。口語同寫作係自評，建議考前搵合資格評核者獨立批改。</p>
    <div class="chips">${btn('優先練'+skillNames[first],`prep.skill(${first})`)}${btn('記錄分數','prep.scores()','light')}</div>`)
  }
  function subpage(title,sub,body){
    if(modal.open)modal.close()
    page=3
    show(pageTitle(title,sub,btn('返回首頁','go(0)','light'))+body)
  }
  function plan(){
    let p=phase()
    subpage('32 週備考計劃','按半年以上嘅準備期安排。進度可以調慢，唔使為咗趕日期跳過弱項。',`<div class="card panel stack">
    <div class="spread"><h2>第 ${week()} 週 · ${stages[p][0]}</h2>${btn('調整週次','prep.setWeek()','textbtn')}</div>
    ${meter(week(),32)}<p>${stages[p][1]}</p>
    <div class="hint">${icon('flag')}　階段檢查<p>${stages[p][2]}</p></div>
    <h3>今星期點練</h3>
    ${[['星期一至五','每天先做四科短題，再用一半時間專攻最低嗰科。唔識嘅詞句返基礎課堂補返。','今日訓練','prep.today()'],['星期六','將弱項放入限時情境。記低聽漏嘅轉折、漏答嘅要求同寫作超時位置。','限時練習','prep.mockMenu()'],['星期日','唔睇答案再做錯題，用新例子重講同重寫。未達到階段要求就留喺同一階段再練。','重練錯題','prep.mistakes()']].map(([a,b,c,f])=>`<div class="spread routine"><div><b>${a}</b><p>${b}</p></div>${btn(c,f,'secondary')}</div>`).join('')}
    </div><div class="sectiontitle"><h2>四個階段</h2></div>
    <div class="phase-grid">${stages.map(([title,desc,gate],j)=>`<section class="card panel stack"><small>第 ${j*8+1}–${(j+1)*8} 週</small><h3>${title}</h3><p>${desc}</p><p><b>檢查重點　</b>${gate}</p>${btn('預覽練習',`prep.hub(${Math.min(j,2)})`,'secondary')}</section>`).join('')}</div>`)
  }
  function setWeek(){
    popup('調整備考週次',`<p>由你揀嘅週次起，每 7 日前進一週。原本嘅答題紀錄會保留。</p><label>目前週次<select id="select-week">${stages.flatMap(([t],j)=>Array.from({length:8},(_,i)=>{let n=j*8+i+1;return `<option value="${n}" ${n===week()?'selected':''}>第 ${n} 週 · ${t}</option>`})).join('')}</select></label>${btn('更新計劃','prep.adjustWeek()')}`)
  }
  function adjustWeek(){
    const p=data();p.week=Number($('#select-week').value);p.anchor=day();p.plan=null;save();plan()
  }
  function skill(k){
    const t=testStrategy[st.exam][types[k]]
    popup(exams[st.exam].name+' · '+skillNames[k],`<p>${esc(t.format)}</p>
    <h3>做題步驟</h3>${t.method.map((v,i)=>`<p>${i+1}. ${esc(v)}</p>`).join('')}
    <div class="hint peach"><b>容易失分嘅位</b>${t.traps.map(v=>`<p>${esc(v)}</p>`).join('')}</div>
    <h3>實用法文</h3>${t.frames.map(([v,z])=>`<p><b lang="fr">${esc(v)}</b><br>${esc(z)}</p>`).join('')}
    <div class="chips">${btn('練呢一科',`prep.drill(${nextIndex(k)},${k})`)}<a href="${esc(t.url)}" target="_blank" rel="noopener">官方題型資料</a></div>`)
  }
  const names=['listen','speak','read','write']
  function hub(band=Math.min(2,phase())){
    subpage('題型訓練','由短題學答題方法，再做計時套題。兩個考試共用基礎題庫。',`<div class="card panel stack"><h2>${exams[st.exam].name} 做題方法</h2><div class="chips">${order.map(k=>btn(icon(colors[k][0])+skillNames[k],`prep.skill(${k})`,'secondary')).join('')}</div></div>
    <div class="chips sectiontitle">${group.map((g,j)=>btn(g,`prep.hub(${j})`,band===j?'primary':'light')).join('')}${btn('計時套題','prep.mockMenu()','textbtn')}</div><div class="phase-grid">${bank.map((r,i)=>Math.floor(i/12)!==band?'':`<div class="card panel stack"><h3>${esc(r.title)}</h3><div class="chips">${order.map(k=>{let result=data().recent[recordKey(i,k)];return btn(skillNames[k]+(result?result.ok?' ✓':' 重練':''),`prep.drill(${i},${k})`,'light')}).join('')}</div></div>`).join('')}</div>`)
  }
  function mistakes(){
    let items=gaps()
    subpage('重練錯題','呢度收錄四科短題同未達要求嘅自評。隔日會優先安排重練。',`<div class="card panel stack">${items.length?items.map(x=>`<div class="spread"><div><b>${skillNames[x.k]} · ${esc(bank[x.i].title)}</b><p>${esc(x.date)}　${esc(x.notes||'再試一次，留意干擾選項。')}</p></div>${btn('重練',`prep.drill(${x.i},${x.k})`,'secondary')}</div>`).join(''):'<p>目前冇待重練嘅短題。試吓做一組新題。</p>'}${btn('揀題目','prep.hub()','light')}</div>`)
  }


  let current=null
  const micBox=()=>`<div class="hint"><div class="chips" id="mic">${btn(icon('mic',18)+'開始錄音','record()','secondary')}</div><p class="small">亦可以直接開聲練。錄音只供即場重聽，離開題目會清除。</p><div id="clip"></div></div>`
  const count=s=>s.trim().split(/\s+/).filter(x=>/\p{L}|\p{N}/u.test(x)).length
  const marks='àâçéèêëîïôùûüœ’'
  function today(){
    const next=agenda().find(t=>!t.done)
    if(next)drill(next.i,next.k,true);else go(0)
  }
  function drill(i,k,chain=false){
    if(modal.open)modal.close()
    const set=bank[i],q=set[types[k]],id='drill-'+i+'-'+k
    current={i,k,chain,q,id}
    task={id,k,drill:true}
    const notes=`<div class="hint"><b>${icon('lightbulb',18)}　應試提示</b><p>${esc(set.tip)}</p></div>`
    const input=k===3?`<textarea id="draft" lang="fr" spellcheck="false" placeholder="試吓用法文作答" aria-label="法文答案" oninput="draftChange()">${esc(st.drafts[id]||'')}</textarea><div class="spread"><div class="chips accents">${[...marks].map(x=>btn(x,`accent('${x}')`,'')).join('')}</div><small id="count"></small></div>`:micBox()
    const taskHtml=k%2?`<h3 class="question">${esc(q[0])}</h3>${input}${btn('對照答案同自評','prep.model()','primary submit')}`:
     `${k===0?`<div class="listenpanel stack"><b>先聽一次，再揀答案</b>${audioRow(clip(i))}</div>`:`<p class="passage" lang="fr">${esc(q[0])}</p>`}<h3 class="question">${esc(q[1])}</h3>${choices(q[2],'prep.pick')}`
    frame(`${exams[st.exam].name} · ${group[Math.min(2,Math.floor(i/12))]}短題`,skillNames[k]+' · '+set.title,
      `<div class="spread"><div class="row">${tile(k)}<b>${frSkills[k]}</b></div>${btn('做題方法',`prep.skill(${k})`,'textbtn')}</div>
      ${i<3?notes:`<details><summary>應試提示</summary>${notes}</details>`}${taskHtml}<div id="feedback" aria-live="polite"></div>`,
      chain?meter(agenda().filter(t=>t.done).length,4):'',chain?'go(0)':`prep.hub(${Math.min(2,Math.floor(i/12))})`)
    if(k===3)countWords()
  }
  function log(i,k,ok,notes=''){
    const p=data(),id=recordKey(i,k),plan=agenda()
    const item={i,k,ok,notes,date:day(),newTask:!p.recent[id]}
    p.recent[id]=item
    if(item.newTask)p.log.push(item)
    for(const t of plan)if(t.i===i&&t.k===k)t.done=true
    checkin()
  }
  function end(ok){
    const {i,k,chain}=current
    const left=agenda().filter(t=>!t.done).length
    return `<div class="chips">${ok?'':btn('再做一次',`prep.drill(${i},${k},${chain})`,'light')}
    ${chain?btn(left?'下一科':'今日訓練完成',left?'prep.today()':'go(0)'):btn('返題型訓練',`prep.hub(${Math.min(2,Math.floor(i/12))})`)}
    ${btn('弱項分析','prep.report()','textbtn')}</div>`
  }
  function pick(n){
    const {i,k,q}=current
    indicate(n);log(i,k,n===0)
    $('#feedback').innerHTML=`<div class="hint ${n?'peach':''}"><h3>${n?'正確答案係 '+esc(q[2][0]):'答啱咗！'}</h3>
    ${k===0?`<p lang="fr">${esc(q[0])}</p>`:''}<p>${esc(q[3])}</p></div>${end(!n)}`;paint();reveal()
  }
  function model(){
    const {k,q}=current
    if(k===3&&!$('#draft').value.trim())return toast('先試寫一句法文。')
    if(recorder?.state==='recording')record()
    $('.submit').hidden=true
    $('#feedback').innerHTML=`<div class="hint"><h3>參考答法</h3><p lang="fr">${esc(q[1])} ${k===1?sound(q[1]):''}</p></div>
    <div class="stack compact" id="rubric"><b>只剔你頭先獨立做到嘅項目</b>${q[2].map((x,j)=>`<label class="switch"><input type="checkbox" value="${j}">${esc(x)}</label>`).join('')}
    <p class="small">未做到嘅項目會列入重練，口寫自評唔代表正式分數。</p>${btn('儲存自評','prep.rateTask()')}</div>`;paint();reveal()
  }
  function rateTask(){
    const {i,k,q}=current
    const todo=q[2].filter((_,j)=>!$(`#rubric input[value="${j}"]`).checked)
    log(i,k,!todo.length,todo.join(' '))
    $('#rubric').innerHTML=`<p>${todo.length?'重練重點　'+esc(todo.join(' ')):'三項都已自評做到。試吓換個情境再用一次。'}</p>${end(!todo.length)}`;reveal()
  }
  const formats=[['聽力短測','12 題 · 每段只播一次'],['口試計時','3 個任務 · 12 分鐘'],['閱讀短測','12 題 · 18 分鐘'],['寫作計時','3 個任務 · 60 分鐘']]
  function mockMenu(){
    if(st.exam===1){examPage(1);return}
    const outcomes=data().outcomes||{}
    subpage('TCF Canada 計時套題','全屬自編題，成績唔可以換算 NCLC。做過嘅題目用嚟練配速，考前再做未見過嘅官方樣題。',`<section class="card panel stack"><h2>聽讀全長配速</h2><p>每科 39 題，由淺入深，全法文作答。聽力每題只播一次，錄音包括問題。限時連續倒數，交卷後先睇答案。</p>
    <div class="chips">${[0,2].map(k=>btn(icon(colors[k][0])+skillNames[k]+' · '+(k===0?35:60)+' 分鐘',`prep.mockReady(${k},true)`)).join('')}</div>
    <small>自編練習包括部分已學題目，無圖像題，使用合成語音。對照官方樣題可前往 <a href="https://www.france-education-international.fr/test/tcf-canada" target="_blank" rel="noopener">France Éducation international</a>。</small>
    ${[0,2].filter(k=>outcomes['full'+k]).map(k=>`<small>上次${skillNames[k]}　${esc(outcomes['full'+k])}</small>`).join('')}</section>
    <h2 class="sectiontitle">聽讀短測同口寫計時</h2><div class="phase-grid">${order.map(k=>`<div class="card panel stack">
      <div class="align">${tile(k)}<div><h2>${formats[k][0]}</h2><p>${formats[k][1]}</p></div></div>
      <p>${['由入門到進階，每題播放後先顯示文字問題。播完唔可以重聽，交卷後先睇解析。','按次序做自我介紹、互動查詢同表達立場。可以請語伴扮考官。','先睇問題，再搵支持答案嘅原文。每題交出後就會進入下一題。','三題共用一個倒數鐘。可以切換題目，系統會提示詞數，交卷後先睇範文。'][k]}</p>
      ${outcomes[k]?`<small>上次　${esc(outcomes[k])}</small>`:''}
      ${btn('準備開始',`prep.mockReady(${k})`)}</div>`).join('')}</div>
      <div class="callout"><p>聽讀短測從 36 組訓練題抽取，優先用未做過嘅題目。口寫採用考試專區首三套嘅相應任務，做過嘅題目只適合練習配速。</p></div>`)
  }
  function mockReady(k,full=false){
    if(full)return popup(skillNames[k]+'全長配速',`<p>39 題共 ${k===0?35:60} 分鐘，倒數期間無法暫停。每題交出後就會進入下一題，時間到自動交卷。離開本頁會結束練習。</p>${k===0?'<p>每題只可以播一次。先聽錄音同問題，再揀最適合嘅選項。撳下面嘅示範測試聲音。</p>'+audioRow('Bonjour !'):''}${btn('開始計時練習',`prep.beginMock(${k},true)`)}`)
    popup(formats[k][0],`<p>${formats[k][1]}</p><p>${['每題撳播放先開始計時。請先確認耳機有聲。聽完錄音有 30 秒答題，正式試問題亦會以錄音讀出。','每題獨立倒數。第二題先準備 2 分鐘，再對話 3 分 30 秒。計時到就停止錄音，確認後進入下一題。','開題後連續倒數 18 分鐘。時間到會自動交卷，未答題目計入總題數。','開題後連續倒數 60 分鐘，時間到自動交卷。新一輪會由空白開始。'][k]}</p><p class="small">請留喺本頁做題，離開會結束今次計時。${k===3?'上次交卷嘅作文會保留到下一次交卷。':''}</p>
    ${k===0?audioRow('Bonjour !'):''}
    <div class="chips">${btn('開始計時練習',`prep.beginMock(${k})`)}${k===3&&data().writing?btn('上次作文','prep.previousWriting()','light'):''}</div>`)
  }
  let trial=null
  function sampleSet(k){
    const p=data()
    return [0,12,24].flatMap(first=>shuffle(Array.from({length:12},(_,j)=>first+j)).sort((a,b)=>Number(!!p.recent[recordKey(a,k)])-Number(!!p.recent[recordKey(b,k)])).slice(0,4))
  }
  function beginMock(k,full=false){
    modal.close();stopSound()
    trial={k,j:0,start:Date.now(),answers:[],texts:['','','',''],full,list:full?Array.from({length:39},(_,i)=>i+6):sampleSet(k)}
    if(k===1)return oral()
    if(k===3)return writeMock()
    objective()
  }
  function clock(end,onDone,format=timeText){
    clearInterval(tick)
    const update=()=>{
      const left=Math.max(0,Math.ceil((end-Date.now())/1000))
      if($('#limit'))$('#limit').textContent=format(left)
      if(!left){clearInterval(tick);onDone()}
    }
    tick=setInterval(update,250);update()
  }
  const timerHtml=()=>`<span class="timer row">${icon('timer')}<span id="limit">未開始</span></span>`
  function objective(){
    const {j,k,list}=trial
    if(j>=list.length)return summary()
    const row=bank[list[j]][types[k]]
    frame('TCF Canada · '+(trial.full?skillNames[k]+'全長配速':formats[k][0]),`第 ${j+1} / ${list.length} 題`,`<div class="spread">${tile(k)}${timerHtml()}</div>
    ${k===0?`<div class="listenpanel" id="single">${btn(icon('volume-2')+'播放一次','prep.once()')}</div>`:`<p class="passage" lang="fr">${esc(row[0])}</p>`}
    <div id="response" class="stack" ${k===0?'hidden':''}><h3 class="question">${esc(row[1])}</h3>${choices(row[2],'prep.submitOne')}${btn('跳過','prep.submitOne(-1)','textbtn')}</div>`,meter(j,list.length),'prep.mockMenu()')
    if(trial.full)clock(trial.start+(k===0?2100000:3600000),summary)
    else if(k===2)clock(trial.start+1080000,summary)
  }
  function once(){
    const q=trial,i=q.list[q.j],block=$('#single')
    if(!block||!block.isConnected)return
    block.innerHTML='播放中…'
    const a=nowPlaying=new Audio(sounds[q.full?listeningKey(i):clip(i)])
    const error=()=>{if(block.isConnected){nowPlaying=null;block.innerHTML='未能播放，請檢查聲音設定。 '+btn('重試','prep.once()','light')}}
    a.onended=()=>{
      if(!block.isConnected||trial!==q)return
      nowPlaying=null;block.textContent='錄音已播完。請揀答案。';$('#response').hidden=false
      if(!q.full)clock(Date.now()+30000,()=>submitOne(-1))
    }
    a.onerror=error;a.play().catch(error)
  }
  function submitOne(n){
    clearInterval(tick)
    const {k,list,j}=trial,i=list[j]
    if((k===2||trial.full)&&Date.now()>=trial.start+(trial.full?(k===2?3600000:2100000):1080000))return summary()
    log(i,k,n===0,n===-1?'未有作答':'')
    trial.answers.push(n);trial.j++;objective()
  }
  function outcome(k,text){
    const p=data();p.outcomes??={};p.outcomes[k]=day()+' · '+text;checkin()
  }
  function summary(){
    const {answers,k,list}=trial
    const correct=answers.filter(a=>a===0).length
    const blank=list.length-answers.filter(a=>a>=0).length
    const text=`答啱 ${correct} / ${list.length}　未答 ${blank}`
    outcome(trial.full?"full"+k:k,text)
    frame('TCF Canada · '+skillNames[k]+(trial.full?'全長配速':'短測'),text,`<p>呢個係自編題答啱題數，唔可以直接換算正式試分數。</p>
    ${list.map((i,n)=>{
      const q=bank[i][types[k]],a=answers[n]
      return `<details class="review-answer"><summary>${n+1}. ${a===0?'答啱':a>=0?'答錯':'未答'}　${esc(bank[i].title)}</summary>
      <p lang="fr">${esc(q[0])} ${k===0?sound(trial.full?listeningKey(i):clip(i)):''}</p><b>${esc(q[1])}</b>
      <p>你揀咗　${a>=0?esc(q[2][a]):'未答'}</p><p>答案　${esc(q[2][0])}</p><p>${esc(q[3])}</p>${btn('重做',`prep.drill(${i},${k})`,'textbtn')}</details>`
    }).join('')}${btn('返回計時套題','prep.mockMenu()')}`,'','prep.mockMenu()')
  }


  function oral(){
    const {j}=trial
    const [,seconds,material,guide,_,reason]=exams[0].tests[j][2]
    const q=['自我介紹','互動查詢','表達立場'][j]
    frame('TCF Canada · 口試任務 '+(j+1)+' / 3',q,`<div class="spread">${tile(1)}${timerHtml()}</div>
      <p class="passage" lang="fr">${esc(material)}</p><p>${esc(guide)}</p>${micBox()}
      <div id="finish-oral">${btn('完成呢一題','prep.oralEnd(false)')}</div><div id="feedback"></div>`,meter(j,3),'prep.mockMenu()')
    clock(Date.now()+seconds*1000,()=>oralEnd(true),sec=>j===1&&sec>210?'準備 '+timeText(sec-210):'作答 '+timeText(sec))
  }
  function oralEnd(expired){
    clearInterval(tick)
    if(recorder?.state==='recording')record()
    $('#mic').hidden=true
    $('#finish-oral').textContent=expired?'時間到，請重聽自己嘅錄音。':'呢一題已結束。'
    const j=trial.j
    const criteria=[
      ['用完整句子介紹背景','有交代例子同動機','能順暢由一個話題過渡到下一個'],
      ['問齊活動、價錢、參加條件','用 vous 禮貌提問','有按對方回應再追問'],
      ['清楚表明立場','有兩個理由同實例','有回應反方考慮同總結']
    ][j]
    $('#feedback').innerHTML=`<b>自評今題</b>${criteria.map((x,i)=>`<label class="switch"><input type="checkbox">${x}</label>`).join('')}<details class="review-answer"><summary>對照參考答案</summary><p>${esc(exams[0].tests[j][2][5])}</p></details>${btn(j===2?'查看自評結果':'開始下一題','prep.oralNext()')}`;reveal()
  }
  function oralNext(){
    trial.answers.push(Array.from(document.querySelectorAll('#feedback input')).filter(x=>!x.checked).map(x=>x.parentNode.textContent))
    if(++trial.j<3)return oral()
    const text=`自評做到 ${9-trial.answers.flat().length} / 9 項`
    outcome(1,text)
    frame('TCF Canada · 口試練習',text,`<p>自評紀錄唔代表考官評級。記低要改善嘅部分，再搵法語使用者實際對話一次。</p>${trial.answers.map((miss,j)=>`<div class="hint"><b>任務 ${j+1}</b><p>${miss.length?miss.join('、'):'已剔選全部要求。下一次試吓唔睇提示。'}</p></div>`).join('')}${btn('返回計時套題','prep.mockMenu()')}`,'','prep.mockMenu()')
  }
  const ranges=[[60,120],[120,150],[40,60],[80,120]]
  const writingNames=['任務一 · 短訊','任務二 · 分享經歷','任務三 · 比較觀點','任務三 · 個人立場']
  const rangeText=(n,j)=>n<ranges[j][0]?'仲差 '+(ranges[j][0]-n)+' 詞':n>ranges[j][1]?'超出 '+(n-ranges[j][1])+' 詞':'符合詞數'
  function writeMock(){
    frame('TCF Canada · 三題共用 60 分鐘','寫作計時',`<div class="spread">${tile(3)}${timerHtml()}</div><div id="writing-tabs" class="chips"></div><div id="writing-work" class="stack"></div><p class="small">按空格估算詞數。限時內可以修改，交卷後先會儲存呢次作文。</p>${btn('交卷','prep.confirmWriting()')}`,'','prep.mockMenu()')
    turnWriting(0)
    clock(trial.start+3600000,()=>finishWriting(true))
  }
  function turnWriting(j){
    trial.j=j
    const t=exams[0].tests[j][3]
    $('#writing-tabs').innerHTML=[0,1,2].map(n=>btn('任務 '+(n+1),`prep.turnWriting(${n})`,n===j?'primary':'light')).join('')
    $('#writing-work').innerHTML=`<p class="passage" lang="fr">${esc(t[2])}</p><p>${esc(t[3])}</p>${(j===2?[2,3]:[j]).map(h=>`<label class="stack compact"><b>${writingNames[h]}　${ranges[h].join('–')} 詞</b><textarea id="composition${h}" lang="fr" spellcheck="false" oninput="prep.captureText(${h})">${esc(trial.texts[h])}</textarea><small id="length${h}"></small></label>`).join('')}
    <div class="chips accents">${[...marks].map(x=>btn(x,`prep.addAccent('${x}')`,'')).join('')}</div>`
    trial.field=j
    for(let n of j===2?[2,3]:[j]){
      $('#composition'+n).onfocus=()=>trial.field=n
      captureText(n)
    }
  }
  function addAccent(x){
    const el=$('#composition'+trial.field)
    el.setRangeText(x,el.selectionStart,el.selectionEnd,'end');el.focus();captureText(trial.field)
  }
  function captureText(n){
    const text=trial.texts[n]=$('#composition'+n).value
    $('#length'+n).textContent=count(text)+' 詞　'+rangeText(count(text),n)
  }
  function confirmWriting(){
    popup('確定交卷？',`<p>交卷之後會結束計時。以下係每部分目前嘅詞數。</p>${trial.texts.map((s,i)=>`<p>${writingNames[i]}　${count(s)} 詞 · ${rangeText(count(s),i)}</p>`).join('')}<div class="chips">${btn('繼續作答','modal.close()','light')}${btn('確認交卷','prep.finishWriting(false)')}</div>`)
  }
  function finishWriting(expired){
    if(modal.open)modal.close()
    const passed=trial.texts.filter((t,i)=>rangeText(count(t),i)==='符合詞數').length
    data().writing=[...trial.texts]
    outcome(3,`${passed}/4 部分符合詞數`)
    previousWriting(expired)
  }
  function previousWriting(expired=false){
    if(modal.open)modal.close()
    const texts=data().writing
    frame('TCF Canada · 寫作檢查',expired?'時間到 · 已交卷':'作文同範文對照',`<p>逐段核對內容、語氣同連貫性。字數檢查只係第一步，無法評定語法或正式分數。</p>
    ${[0,1,2].map(j=>`<section class="hint"><b>任務 ${j+1}</b>${(j===2?[2,3]:[j]).map(n=>`<p>${writingNames[n]} · ${count(texts[n])} 詞 · ${rangeText(count(texts[n]),n)}</p><p lang="fr">${esc(texts[n]||'未作答')}</p>`).join('')}<details class="review-answer"><summary>展開原題同範文</summary><p>${esc(exams[0].tests[j][3][2])}</p><p>${esc(exams[0].tests[j][3][5])}</p></details></section>`).join('')}${btn('返回計時套題','prep.mockMenu()')}`,'','prep.mockMenu()')
  }
  function validate(s){
    const p=s.prep
    if(p===undefined)return true
    if(p?.version!==1||!Number.isInteger(p.week)||p.week<1||p.week>32||!Number.isFinite(Date.parse(p.anchor))||!Array.isArray(p.log)||!p.scores||!p.recent)return false
    const valid=t=>t&&Number.isInteger(t.i)&&bank[t.i]&&Number.isInteger(t.k)&&types[t.k]
    return (!p.plan||Array.isArray(p.plan.tasks)&&p.plan.tasks.every(valid))&&p.log.every(valid)&&Object.values(p.recent).every(valid)&&Object.values(p.scores).every(d=>Array.isArray(d.marks)&&d.marks.length===4&&d.marks.every(Number.isFinite))&&(!p.writing||Array.isArray(p.writing)&&p.writing.length===4&&p.writing.every(x=>typeof x==='string'))
  }
  return {top,plan,setWeek,adjustWeek,scores,clearScores,saveScores,report,skill,today,drill,hub,pick,model,rateTask,mistakes,mockMenu,mockReady,beginMock,once,submitOne,oralEnd,oralNext,turnWriting,addAccent,captureText,confirmWriting,finishWriting,previousWriting,validate}
})()

