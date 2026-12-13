/* Guided shadowing with optional, user-enabled French transcription. */
window.coach=(()=>{
  const C=window.SpeechCoach, guides=[...window.coachEarly,...window.coachMiddle,...window.coachLate]
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  const AudioCtx=window.AudioContext||window.webkitAudioContext
  let pageState=null, allowSpeech=false
  const labels=[
    ['bon','jour'],['je','m’a','pelle'],['et','vous'],['mer','ci'],['bon','soir'],['au','re','voir']
  ]
  const letters={
    'ɔ̃':'雙唇稍為收圓，舌頭向後，聲音由口同鼻一齊出。最後唔使再加 n 或 ng。',
    'ɑ̃':'打開口，放低舌頭，畀空氣同時由口同鼻出。唔好用舌尖封住個音。',
    'ɛ̃':'口略為打開，舌頭靠前，保持唇角放鬆，同時畀氣流經過鼻腔。',
    'œ̃':'雙唇微圓，舌頭靠前，讓聲音經鼻腔共鳴。有啲口音會接近 /ɛ̃/。',
    'y':'保持讀「衣」時嘅舌位，舌頭留喺前面，只將嘴唇收圓。唔好將舌頭縮後變成 /u/。',
    'u':'收圓雙唇，舌頭向後抬高，似廣東話「烏」嘅元音。保持嘴形穩定。',
    'ʒ':'嘴唇微微向前，舌前部升近上牙齦後面，留條窄縫。吹氣時開聲，摸住喉嚨感受震動。',
    'ʃ':'嘴唇微向前，舌前部抬近上牙齦後面，輕輕吹氣。喉嚨唔使震動。',
    'ʁ':'舌尖放鬆，舌後部靠近小舌，輕輕畀氣流擦過。唔使大力清喉嚨。',
    'v':'上門牙輕輕掂下唇，開聲吹氣。摸住喉嚨，應該會感到震動。',
    'f':'上門牙輕掂下唇，吹氣但唔開聲。跟住先接下一個元音。',
    'ɲ':'舌面貼住硬顎，氣流經鼻腔，再放開接住後面嘅元音。',
    'ø':'用 /e/ 嘅舌位，舌頭靠前，嘴唇收圓，唔使將舌頭縮後。',
    'œ':'張開少少口，舌頭留喺前面，將嘴唇收圓。比 /ø/ 略為開口啲。',
    'z':'牙齒靠近，舌尖留喺下門牙後面，吹氣時開聲，喉嚨有少少震動。',
    's':'上下牙靠近，舌尖放低，輕輕送氣，唔使加多個元音。',
    'ə':'嘴唇稍微收圓，舌頭放鬆，輕輕帶過呢個短音。',
    'ɛ':'舌頭靠前，口比 /e/ 打開多啲，保持單一元音，唔好滑去「衣」。',
    'i':'嘴角輕輕向兩邊拉，舌頭前部升高，好似廣東話「衣」嘅元音。',
    'e':'嘴角稍微拉開，舌頭向前抬高少少，發一個穩定嘅元音，唔好拉成兩個音。',
    'a':'嘴巴自然打開，舌頭放低，保持嘴唇放鬆。',
    'o':'嘴唇收圓，舌頭向後略為升高，保持同一個嘴形直至收音。',
    'ɔ':'稍微打開口，嘴唇收圓，舌頭向後。比 /o/ 再開口少少。'
  }
  const confusions={
    'tu|tout':'你想講 tu /ty/。保持「衣」嘅舌位，只將嘴唇收圓。舌頭一縮後，就容易似 tout /tu/。',
    'vous|vu':'讀 vous /vu/ 時，舌頭向後抬高，嘴唇收圓。vu /vy/ 嘅舌頭會靠前好多。',
    'rue|roue':'讀 rue /ʁy/ 時保持舌頭靠前、嘴唇收圓。roue /ʁu/ 嘅舌頭會靠後。',
    'deux|doux':'讀 deux /dø/ 時，舌頭靠前，嘴唇收圓。doux /du/ 嘅舌頭會靠後。',
    'bon|beau':'讀 bon /bɔ̃/ 時，畀空氣由口同鼻一齊出。beau /bo/ 就冇鼻音。',
    'je|chez':'je 開頭係 /ʒ/，輕吹氣同時開聲，摸住喉嚨會感到震動。chez 嘅 /ʃ/ 就唔震。',
    'sans|son':'sans /sɑ̃/ 嘅口要打開啲，son /sɔ̃/ 嘅嘴唇會圓啲。兩個音都唔需要讀出尾音 n。'
  }
  const errors={
    quiet:'收唔到清楚嘅聲音。將咪高峰放近少少，確認冇靜音，再讀一次。',
    brief:'只聽到好短嘅聲音。見到「錄音中」之後，讀晒成句先撳停止。',
    clip:'音量太大，有啲聲音失真。將咪高峰移遠少少，再試一次。',
    noise:'未聽到足夠清楚嘅語音變化。搵個靜啲嘅地方再試一次。',
    long:'錄音比示範長好多。試吓只讀畫面上嘅法文一次，讀完就撳停止。',
    short:'錄音比示範短好多。聽完慢速示範，再由頭讀一次。',
    permission:'未能使用咪高峰。請喺瀏覽器嘅網站設定允許咪高峰，再試一次。你亦可以揀一段錄音。',
    unavailable:'呢個瀏覽器未能直接錄音。請用手機錄音程式錄低呢句，再撳「揀錄音檔」。',
    unsupported:'呢個瀏覽器未能處理音訊，請用新版 Safari、Chrome 或 Edge 開啟。',
    file:'讀唔到呢段錄音。請揀一段 15 秒以內、少過 6 MB 嘅 MP3、WAV 或瀏覽器支援嘅錄音。',
    mic:'咪高峰暫時用唔到。試吓關閉其他錄音程式，或者改用錄音檔。'
  }
  function stopPlayback(){
    const s=pageState;if(!s)return
    if(s.playing){s.playing.pause();s.playing=null}
    cancelAnimationFrame(s.previewFrame||0)
    document.querySelectorAll('.coach .playing').forEach(el=>el.classList.remove('playing'))
  }
  function release(s){
    if(!s)return
    clearTimeout(s.limit)
    if(s.proc){s.proc.onaudioprocess=null;s.proc.disconnect();s.proc=null}
    if(s.stream)s.stream.getTracks().forEach(t=>t.stop())
    s.stream=null
    if(s.ctx&&s.ctx.state!=='closed')s.ctx.close().catch(()=>{})
    s.ctx=null
  }
  function dispose(){
    let s=pageState;if(!s)return
    stopPlayback();pageState=null
    try{s.recognition?.abort()}catch{}
    clearTimeout(s.wait);release(s)
    if(s.url)URL.revokeObjectURL(s.url)
  }
  const cue=(action,title,name,cls='light')=>btn(icon(name,19)+title,action,cls)
  function enter(i=st.current,j=0,origin='home'){
    let exit=origin==='intro'?`intro(${i})`:origin==='task'?'drawTask()':origin==='review'?'go(2)':'go(0)'
    if(origin==='task'&&recorder?.state==='recording'){toast('請先停止錄音。');return}
    open(i,j,exit)
  }
  function open(i,j,exit){
    const [word,translation]=lessons[i].cards[j],[ipa,tip]=guides[i][j],phones=coachSpans[word]
    const parts=C.chunks(phones)
    const chunks=parts.map((part,k)=>({
      label:(i===0&&labels[j].length===parts.length)?labels[j][k]:'第 '+(k+1)+' 段',
      ipa:part.map(p=>p[0]).join(''),
      ref:[part[0][1],part[part.length-1][2]]
    }))
    const newState={i,j,word,ipa,tip,phones,exit,chunks,mode:'idle',attempt:0}
    show(`<div class="coach">
    <div class="head spread"><div><h1>發音糾正</h1><p>先聽示範，撳「開始跟讀」，讀完撳「停止並分析」。</p></div>${btn('返回',exit,'light')}</div>
    <div class="coach-grid"><div class="stack">
      <section class="card trainer">
      <div class="coach-top">
        <div class="spread"><span class="badge">${icon('audio-lines',18)} 第 ${pad(i+1)} 課</span><span class="small">${j+1} / 6</span></div>
        <div class="sample"><h2 lang="fr">${esc(word)}</h2><p>${esc(translation)}</p>
        <span class="phonetic">${esc(ipa)}</span></div>
        <div class="center">${cue("coach.play(this,'ref')",'聽示範','volume-2','light')}${cue("coach.play(this,'ref',-1,.72)",'慢速','turtle','light')}</div>
        ${chunks.length>1?`<div class="chips center segment-row">${chunks.map((ch,k)=>btn(icon('play',13)+esc(ch.label),`coach.play(this,'ref',${k},.78)`,'piece','慢聽第 '+(k+1)+' 段')).join('')}</div>`:''}
      </div>
      <div class="coach-bottom">
        <div class="cue row">${icon('lightbulb',21)}<div><b>點樣讀？</b><p>${esc(tip)}</p></div></div>
        <div id="trainer-controls"></div><div id="feedback-box" aria-live="polite"></div>
        <div id="record-options">
         ${SR?`<label class="switch"><input type="checkbox" id="extra-speech" ${allowSpeech?'checked':''} onchange="coach.toggle(this.checked)">同時辨識我講嘅法文字詞</label><p class="small privacy" id="speech-disclosure">勾選後，瀏覽器可能會將聲音送去佢嘅語音服務。字詞辨識只供參考。</p>`:'<p class="small">呢個瀏覽器支援本機分析，未提供額外嘅逐字辨識。</p>'}
         <div class="spread file-row"><small>本機分析唔會上載或儲存錄音。</small>${btn('揀錄音檔',"document.getElementById('audio-file').click()",'textbtn')}<input id="audio-file" type="file" accept="audio/*" hidden onchange="coach.upload(this.files[0]);this.value=''"></div>
        </div>
      </div></section>
      <details class="card panel coach-how"><summary>點樣睇糾正提示？</summary><p>程式對齊你同示範嘅聲音，按音長、停頓同聲音頻譜揀一段畀你比較。分段位置係估算。聲線、口音同背景聲都會影響結果，提示唔代表嗰個音一定讀錯。你可以慢聽同跟讀，唔使模仿示範嘅音高。</p><p>如果開啟字詞辨識，橙色代表瀏覽器未認到嘅字。同音字同短句都可能認錯。每次錄音上限 12 秒。你揀嘅錄音檔只喺本機分析，離開練習就會清除錄音。</p></details>
    </div>
    <aside class="card panel stack trainer-list"><label for="lesson-choice">揀一課練發音</label>
    <select id="lesson-choice" onchange="coach.choose(+this.value,0)">${lessons.map((l,n)=>`<option value="${n}" ${n===i?'selected':''}>${pad(n+1)}　${esc(l.title)}</option>`).join('')}</select>
    <div class="lesson-words">${lessons[i].cards.map(([text,meaning],k)=>btn(`<span>${k+1}</span><div><b lang="fr">${esc(text)}</b><small>${esc(meaning)}</small></div>`,`coach.choose(${i},${k})`,k===j?'chosen':'')).join('')}</div>
    ${btn(j<5?'下一句':i<63?'下一課':'由第一課開始',`coach.choose(${(i+(j===5?1:0))%64},${(j+1)%6})`,'secondary')}</aside>
    </div></div>`,true)
    pageState=newState
    controls()
  }
  function controls(){
    const s=pageState;if(!s)return
    const busy=s.mode!=='idle'
    $('#record-options').hidden=busy
    document.querySelectorAll('.coach-top button').forEach(b=>b.disabled=busy)
    $('#trainer-controls').innerHTML=s.mode==='record'?`<div class="record-area"><span class="row"><i></i>錄音中 <b id="elapsed">0:00</b></span><div class="record-level"><span></span></div>${cue('coach.finish()','停止並分析','square','primary stop')}</div>`:
     busy?`<div class="record-area"><p>${s.mode==='waiting'?'等緊咪高峰授權…':'分析緊你嘅錄音…'}</p>${btn('取消','coach.cancel()','light')}</div>`:
     cue('coach.begin()',s.attempt?'再讀一次':'開始跟讀','mic','primary record')
    paint()
  }
  function choose(i,j){if(pageState)open(i,j,pageState.exit)}
  function cancel(){if(pageState)choose(pageState.i,pageState.j)}
  function play(el,kind,index=-1,rate=1){
    const s=pageState
    if(!s||s.mode!=='idle')return
    const same=el.classList.contains('playing')
    stopPlayback();stopSound()
    if(same)return
    let a=s.playing=new Audio(kind==='own'?s.url:sounds[s.word])
    const span=index<0?null:(s.result?.segments||s.chunks)[index][kind]
    el.classList.add('playing')
    if(span)a.currentTime=Math.max(0,span[0]/1000-.082)
    a.playbackRate=rate
    const poll=()=>{
      if(s.playing!==a)return
      if(a.currentTime>=span[1]/1000+.088){stopPlayback();return}
      s.previewFrame=requestAnimationFrame(poll)
    }
    if(span)s.previewFrame=requestAnimationFrame(poll)
    a.onended=()=>{if(s.playing===a)stopPlayback()}
    a.play().catch(()=>{if(s.playing===a){stopPlayback();toast('暫時未能播放音檔，請再試。')}})
  }
  function fail(s,code){
    if(s!==pageState)return
    release(s)
    try{s.recognition?.abort()}catch{}
    s.mode='idle';controls()
    $('#feedback-box').innerHTML=`<div class="hint peach"><p>${errors[code]||errors.mic}</p></div>`
  }
  function prepare(s,mode){
    stopPlayback();stopSound()
    if(s.url)URL.revokeObjectURL(s.url)
    s.url=null;s.result=null;s.heard=null;s.mode=mode
    $('#feedback-box').innerHTML=''
    controls()
  }
  function listen(s){
    if(!SR||!allowSpeech)return
    const r=s.recognition=new SR()
    r.lang='fr-FR';r.continuous=false;r.interimResults=false;r.maxAlternatives=1
    s.done=new Promise(resolve=>{
      r.onresult=e=>{if(e.results?.[0]?.[0]&&s.recognition===r)s.heard=e.results[0][0].transcript;resolve()}
      r.onerror=resolve;r.onend=resolve
      try{r.start()}catch{resolve()}
    })
  }
  async function begin(){
    const s=pageState
    if(!s||s.mode!=='idle')return
    if(!AudioCtx)return fail(s,'unsupported')
    if(!navigator.mediaDevices?.getUserMedia)return fail(s,'unavailable')
    prepare(s,'waiting')
    try{
      const ctx=s.ctx=new AudioCtx()
      const resume=ctx.resume().catch(()=>{})
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1},video:false})
      if(s!==pageState){stream.getTracks().forEach(t=>t.stop());return}
      s.stream=stream
      await resume
      if(s!==pageState)return
      const proc=s.proc=ctx.createScriptProcessor(2048,1,1),source=ctx.createMediaStreamSource(stream)
      s.blocks=[];s.frames=0;s.rate=ctx.sampleRate
      proc.onaudioprocess=e=>{
        if(s!==pageState||s.mode!=='record')return
        let block=new Float32Array(e.inputBuffer.getChannelData(0)),sum=0
        s.blocks.push(block);s.frames+=block.length
        for(let v of block)sum+=v*v
        const energy=Math.sqrt(sum/block.length)
        $('.record-level span').style.width=Math.min(100,Math.round(500*Math.sqrt(energy)))+'%'
        $('#elapsed').textContent='0:'+pad(Math.floor(s.frames/s.rate))
      }
      source.connect(proc);proc.connect(ctx.destination)
      s.mode='record';controls()
      try{listen(s)}catch{s.done=null}
      s.limit=setTimeout(()=>{if(pageState===s&&s.mode==='record')finish()},12000)
    }catch(e){fail(s,['NotAllowedError','SecurityError'].includes(e.name)?'permission':'mic')}
  }
  async function finish(){
    const s=pageState
    if(!s||s.mode!=='record')return
    s.mode='analyse';controls()
    try{s.recognition?.stop()}catch{}
    release(s)
    const pcm=new Float32Array(s.frames)
    let pos=0
    for(const block of s.blocks){pcm.set(block,pos);pos+=block.length}
    s.blocks=[]
    if(s.done){await Promise.race([s.done,new Promise(r=>s.wait=setTimeout(r,1600))]);s.done=null;clearTimeout(s.wait)}
    try{s.recognition?.abort()}catch{}
    s.recognition=null
    if(s===pageState)analyse(s,pcm,s.rate,true)
  }
  async function upload(file){
    const s=pageState
    if(!file||!s||s.mode!=='idle')return
    if(!AudioCtx)return fail(s,'unsupported')
    if(file.size>6*1024*1024)return fail(s,'file')
    prepare(s,'analyse')
    try{
      const ctx=s.ctx=new AudioCtx()
      const audio=await ctx.decodeAudioData(await file.arrayBuffer())
      if(pageState!==s)return
      release(s)
      if(audio.duration>15)return fail(s,'file')
      analyse(s,audio.getChannelData(0),audio.sampleRate,false)
    }catch{fail(s,'file')}
  }
  function wav(samples){
    const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer)
    function label(at,t){for(let x of t)view.setUint8(at++,x.charCodeAt(0))}
    label(0,'RIFF');view.setUint32(4,buffer.byteLength-8,true);label(8,'WAVEfmt ')
    view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true)
    view.setUint32(24,16000,true);view.setUint32(28,32000,true)
    view.setUint16(32,2,true);view.setUint16(34,16,true)
    label(36,'data');view.setUint32(40,samples.length*2,true)
    samples.forEach((v,i)=>view.setInt16(44+i*2,Math.max(-32768,Math.min(32767,Math.round(v*32767))),true))
    return URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
  }


  function analyse(s,pcm,rate,live){
    if(s!==pageState)return
    const data=C.resample(pcm,rate)
    const res=s.result=C.diagnose(s.word,lessons[s.i].cards.map(c=>c[0]),s.heard,C.features(data))
    if(res.error)return fail(s,res.error)
    s.url=wav(data)
    s.attempt++;s.mode='idle'
    const m=s.match=s.heard?C.speechMatch(s.word,s.heard):null
    let trans=''
    if(m){
      const missing=m.marked.filter(a=>!a[1]).map(a=>a[0])
      let comment=missing.length?'橙色嘅字未辨識到。慢讀一次，再連埋前後嘅字讀。':m.extra.length?'辨識到額外嘅字。試吓淨係讀示範嗰句。':'辨識到目標詞句。再留意嘴形同連讀。'
      const spoken=C.speechMatch(s.heard,s.heard).marked
      const tip=m.marked.length===spoken.length?
        m.marked.map(([x],i)=>confusions[x+'|'+spoken[i][0]]).find(Boolean):null
      trans=`<div class="transcript"><small>語音辨識聽到</small><p lang="fr">${esc(m.heard)}</p>
      <div class="tokens">${m.marked.map(([x,ok])=>`<span class="${ok?'yes':'miss'}">${icon(ok?'check':'rotate-ccw',14)} ${esc(x)}</span>`).join('')}</div>
      <p>${tip||comment}</p></div>`
    }else if(live&&allowSpeech)trans='<p class="small">今次未能辨識字詞。以下係本機錄音比較結果。</p>'
    const focus=res.focus
    const rateTip=res.gap>420?'句中有較長停頓。先逐段練，之後將兩段連住講。':res.ratio>1.55?'今次比示範慢。先讀準每個音，再縮短字與字之間嘅停頓。':res.ratio<.68?'今次比示範短。聽一次慢速版，留意有冇漏咗開頭或者尾音。':'唔使追求一樣快，先聽清楚每段嘅開頭同結尾。'
    const heading=focus>=0?`試吓重練「${esc(s.chunks[focus].label)}」`:res.segments.length===1?'一齊聽清楚呢個音':'逐段對照示範'
    const note=res.hint?.choice?`今次錄音聽落可能比較似「${esc(res.hint.choice)}」。對照示範，留意兩句嘅分別。`:res.hint?.sound?`今次嘅聲音可能比較接近 /${res.hint.alt}/，試吓集中練 /${res.hint.sound}/。`:focus>=0?'呢段同示範嘅聲音差別較大，可能同聲線或口音有關。':''
    $('#feedback-box').innerHTML=`<div class="coach-report stack">
      <div class="spread"><h3>${icon('audio-lines')} 跟讀回饋</h3><small>第 ${s.attempt} 次</small></div>
      <div class="chips">${cue("coach.play(this,'own')",'聽返自己','headphones','secondary')}${cue("coach.play(this,'ref')",'聽示範','volume-2')}</div>
      ${trans}
      <div class="cue-block"><h3>${heading}</h3><p>${note}${rateTip}</p>
      <small>你讀咗 ${(res.length/1000).toFixed(2)} 秒　·　示範 ${(res.refLength/1000).toFixed(2)} 秒</small></div>
      <div id="slice"></div>
      <p class="small">分段位置係估算。跟讀回饋只供練習，唔代表發音分數。</p>
      <div class="chips">${cue('coach.begin()','再讀一次','mic','primary')}${btn(s.j<5?'練下一句':s.i===63?'返回':'下一課',s.j===5&&s.i===63?s.exit:`coach.choose(${s.i+(s.j===5?1:0)},${(s.j+1)%6})`,'light')}</div></div>`
    selectSegment(Math.max(0,focus));controls();checkin()
    requestAnimationFrame(()=>{if(s===pageState)$('#feedback-box')?.scrollIntoView({behavior:'smooth',block:'nearest'})})
  }
  function selectSegment(n){
    const s=pageState
    if(!s?.result?.segments)return
    stopPlayback()
    const seg=s.result.segments[n],chunks=s.chunks
    const symbol=(s.result.hint?.part===n?s.result.hint.sound:null)||Object.keys(letters).find(x=>seg.ipa.includes(x))
    const help=letters[symbol]?`<b>練習 /${esc(symbol)}/</b>　${letters[symbol]}`:esc(s.tip)
    const lengthNote=seg.rel<.55?'呢段相對較短。試吓放慢，畀每個音足夠時間。':seg.rel>1.75?'呢段相對較長。試吓一口氣讀完，唔使拖長尾音。':''
    $('#slice').innerHTML=`<div class="chips">${chunks.map((part,k)=>btn(esc(part.label),`coach.selectSegment(${k})`,n===k?'primary':'light')).join('')}</div>
      <div class="chips">${cue(`coach.play(this,'ref',${n},.78)`,'慢聽示範','volume-2','textbtn')}${cue(`coach.play(this,'own',${n},.78)`,'慢聽自己','headphones','textbtn')}</div>
      <p>${lengthNote}${help}</p>`
    paint()
  }
  function toggle(on){allowSpeech=on}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&pageState?.mode==='record')finish()})
  return {enter,choose,begin,finish,play,dispose,toggle,cancel,upload,selectSegment}
})()
if(location.hash==='#pronunciation')coach.enter()

addEventListener('hashchange',()=>{if(location.hash==='#pronunciation')coach.enter()})
