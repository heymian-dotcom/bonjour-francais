/* Local, reference-based feedback. Frame times use milliseconds.
 * No network calls, biometric matching, pass marks or inferred test level. */
window.SpeechCoach = (() => {
  const sampleRate = 16000, size = 512, step = 12.5, bands = 26, dims = 13
  const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
  const hann=list(400,i=>0.5-0.5*Math.cos(2*Math.PI*i/399))
  const rev=list(size,i=>parseInt(i.toString(2).padStart(9,'0').split('').reverse().join(''),2))
  const cos=list(size,i=>Math.cos(-2*Math.PI*i/size)),sin=list(size,i=>Math.sin(-2*Math.PI*i/size))
  const mel=list(bands+2,j=>Math.round((700*Math.pow(1+7400/700,j/(bands+1))-700)*size/sampleRate))
  const basis=list(dims-1,d=>list(bands,b=>Math.cos(Math.PI*(d+1)*(b+.5)/bands)*Math.sqrt(2/bands)))
  function resample(a,rate){
    if(rate===sampleRate)return a
    const ratio=rate/sampleRate,b=new Float32Array(Math.floor(a.length/ratio))
    for(let i=0;i<b.length;i++){
      let u=i*ratio, j=Math.floor(u),v=u+ratio,total=0
      for(;j<v;j++)total+=(a[j]||0)*(Math.min(j+1,v)-Math.max(j,u))
      b[i]=total/ratio
    }
    return b
  }
  // Hann window, power spectrum, mel filters and cepstral coefficients.
  function features(pcm,rate=sampleRate){
    const a=resample(pcm,rate), r=new Float64Array(size), im=new Float64Array(size)
    const frames=[],energy=[]
    let peaks=0,peak=0
    for(let x of a){peak=Math.max(peak,Math.abs(x));if(Math.abs(x)>.987)peaks++}
    if(peak<.006)return {error:'quiet'}
    for(let offset=0;offset+400<=a.length;offset+=200){
      r.fill(0);im.fill(0)
      let total=0
      for(let i=0;i<400;i++){
        const z=a[offset+i]
        total+=z*z
        r[rev[i]]=(z-.96*(a[offset+i-1]||0))*hann[i]
      }
      energy.push(10*Math.log10(total/400+1e-12))
      for(let len=2;len<=size;len*=2){
        const half=len/2
        for(let i=0;i<size;i+=len){
          for(let j=0;j<half;j++){
            const p=i+j,q=p+half,w=size*j/len
            const tx=cos[w]*r[q]-sin[w]*im[q], ty=sin[w]*r[q]+cos[w]*im[q]
            r[q]=r[p]-tx;im[q]=im[p]-ty;r[p]+=tx;im[p]+=ty
          }
        }
      }
      for(let j=0;j<=size/2;j++)r[j]=r[j]*r[j]+im[j]*im[j]
      const logs=list(bands,i=>{
        let s=0
        for(let j=mel[i];j<mel[i+1];j++)s+=r[j]*(j-mel[i])/(mel[i+1]-mel[i])
        for(let j=mel[i+1];j<mel[i+2];j++)s+=r[j]*(mel[i+2]-j)/(mel[i+2]-mel[i+1])
        return Math.log(s+1e-11)
      })
      const max=Math.max(...logs)
      frames.push(basis.map(row=>row.reduce((s,x,i)=>s+x*Math.max(logs[i],max-11),0)))
    }
    if(frames.length<12)return {error:'brief'}
    const max=Math.max(...energy)
    if(max< -47)return {error:'quiet'}
    const gate=max-28,active=energy.map(v=>v>gate)
    let start=Math.max(0,active.indexOf(true)-2),end=Math.min(active.lastIndexOf(true)+3,frames.length)
    if(active.filter(Boolean).length<10||end-start<13)return {error:'brief'}
    if(peaks>200*(end-start)*.035)return {error:'clip'}
    const mean=list(dims-1,()=>0)
    let n=0
    for(let i=start;i<end;i++)if(active[i]){frames[i].forEach((v,j)=>mean[j]+=v);n++}
    let e=0,gap=0,quiet=0,variation=0
    const vec=[]
    for(let i=start;i<end;i++){
      quiet=active[i]?0:quiet+1;gap=Math.max(quiet,gap)
      const row=frames[i].map((x,j)=>(x-.76*mean[j]/n)/(j<2?5:3.5))
      row.push(Math.max(-3.5,(energy[i]-max)/10))
      if(active[i])variation+=row.slice(0,6).reduce((s,v,j)=>s+Math.abs(v-.24*mean[j]/n/(j<2?5:3.5)),0)
      if(energy[i]>max-17)e++
      vec.push(row)
    }
    if(e<6||variation/n<.55)return {error:'noise'}
    // Require repeated cycles in several frames before giving speech advice.
    let voiced=0
    for(let i=start;i<end-1&&voiced<3;i+=2){
      if(energy[i]<max-18)continue
      const p=i*200
      for(let lag=35;lag<=225;lag+=2){
        let sum=0,aa=0,bb=0
        for(let j=0;j<350;j+=2){
          const x=a[p+j],y=a[p+j+lag]
          sum+=x*y;aa+=x*x;bb+=y*y
        }
        if(sum>.41*Math.sqrt(aa*bb)){voiced++;break}
      }
    }
    if(voiced<Math.min(3,Math.floor(e/3)))return {error:'noise'}
    return {start:start*step,duration:vec.length*step,gap:gap*step,vec}
  }
  function pack(f){
    if(f.error)throw Error(f.error)
    const data=f.vec.flat().map(x=>128+Math.max(-127,Math.min(127,Math.round(x*26))))
    return [f.start,btoa(String.fromCharCode(...data))]
  }
  function unpack([start,encoded]){
    const data=atob(encoded),vec=[]
    for(let i=0;i<data.length;i+=dims)vec.push(list(dims,j=>(data.charCodeAt(i+j)-128)/26))
    return {start,vec,duration:vec.length*step}
  }
  // Monotonic alignment. Repeated frames carry a penalty to avoid matching
  // an entire missing syllable against a single short sound.
  function align(ref,actual){
    let m=ref.length,n=actual.length
    const path=new Uint8Array(m*n),distance=new Float32Array(m*n)
    let prev=new Float64Array(n+1).fill(Infinity),row=new Float64Array(n+1)
    prev[0]=0
    for(let i=1;i<=m;i++){
      row[0]=Infinity
      for(let j=1;j<=n;j++){
        const a=ref[i-1],b=actual[j-1],k=(i-1)*n+j-1
        let d=0
        for(let f=0;f<dims;f++)d+=Math.min(8,(a[f]-b[f])**2)*(f===dims-1?.8:1)
        distance[k]=Math.sqrt(d/dims)
        let best=prev[j-1],dir=0
        if(prev[j]+.24<best){dir=1;best=prev[j]+.24}
        if(row[j-1]+.24<best){dir=2;best=row[j-1]+.24}
        row[j]=best+distance[k]+.35*Math.abs(i/m-j/n)
        path[k]=dir
      }
      ;[prev,row]=[row,prev]
    }
    const costs=new Float32Array(m),counts=new Uint16Array(m),time=new Uint16Array(m)
    for(let i=m-1,j=n-1;i>=0&&j>=0;){
      let k=i*n+j
      if(!counts[i])time[i]=j
      counts[i]++;costs[i]+=distance[k]
      if(path[k]!==2)i--
      if(path[k]!==1)j--
    }
    return {cost:costs.map((x,i)=>x/counts[i]),time}
  }
  function chunks(phones){
    const nuclei=phones.map(([s],j)=>'aeiouyɑɛəɔøœɐɜɪʊ'.includes(s[0])?j:-1).filter(j=>j>=0)
    if(nuclei.length<2)return [phones]
    const cuts=nuclei.slice(1).map((j,i)=>Math.max(nuclei[i]+1,j-(['w','j','ɥ'].includes(phones[j-1][0])?2:1)))
    const parts=[]
    let start=0
    for(const end of [...cuts,phones.length]){parts.push(phones.slice(start,end));start=end}
    return parts
  }
  function compare(reference,phones,test){
    if(test.error)return test
    const ref=unpack(reference),ratio=test.duration/ref.duration
    if(ratio<.34||ratio>3.3||test.gap>1600)return {error:ratio<1?'short':'long'}
    const {cost,time}=align(ref.vec,test.vec)
    const segments=chunks(phones).map((part,k,all)=>{
      const begin=k?Math.max(0,Math.round((part[0][1]-ref.start)/step)):0
      const last=k<all.length-1?Math.min(cost.length,Math.round((all[k+1][0][1]-ref.start)/step)):cost.length
      const vals=cost.slice(begin,last)
      const diff=vals.reduce((a,b)=>a+b,0)/Math.max(vals.length,1)
      const from=test.start+step*(time[begin]||0),to=test.start+step*((time[last-1]||0)+1)
      return {ipa:part.map(x=>x[0]).join(''),ref:[ref.start+begin*step,ref.start+last*step],own:[from,to],diff,rel:(to-from)/(Math.max(1,vals.length)*step*ratio)}
    })
    const avg=cost.reduce((a,b)=>a+b,0)/cost.length
    const maxSeg=segments.reduce((best,seg)=>best.diff>seg.diff?best:seg)
    const focus=avg>.23&&maxSeg.diff>avg*1.09&&maxSeg.diff>avg+.05&&segments.length>1?segments.indexOf(maxSeg):-1
    return {segments,avg,focus,ratio,refLength:ref.duration,length:test.duration,gap:test.gap}
  }
  const digits=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize','dix sept','dix huit','dix neuf','vingt']
  function words(x){
    return x.normalize('NFC').toLowerCase().replace(/\b\d+\b/g,s=>digits[Number(s)]||s)
      .replace(/œ/g,'oe').replace(/[^\p{L}\p{M}\d]+/gu,' ').trim().split(/\s+/).filter(Boolean)
  }
  function speechMatch(text,heard){
    const common={'va':'vas','vois':'voit','dit':'dis','parles':'parle','ces':'ses','sa':'ça','a':'à','où':'ou','es':'est','sais':'ses','sans':'cent','sang':'cent','mer':'mère','verre':'vers','vert':'vers','dans':'dent','on':'ont','appelles':'appelle','appel':'appelle','toutes':'toute','musées':'musée','enchantée':'enchanté','quelle':'quel','quels':'quel','quelles':'quel','peux':'peut','sont':'son','courriels':'courriel','an':'en','ans':'en'}
    const norm=w=>common[w]||w
    const a=words(text),b=words(heard),m=a.length,n=b.length
    let d=list(m+1,i=>list(n+1,j=>i+j))
    for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j-1]+(norm(a[i-1])===norm(b[j-1])?0:1),d[i-1][j]+1,d[i][j-1]+1)
    let marked=[],extra=[]
    for(let i=m,j=n;i||j;){
      if(i&&j&&norm(a[i-1])===norm(b[j-1])){marked.unshift([a[--i],true]);j--}
      else if(i&&d[i][j]===d[i-1][j]+1)marked.unshift([a[--i],false])
      else if(j&&d[i][j]===d[i][j-1]+1)extra.unshift(b[--j])
      else{marked.unshift([a[--i],false]);j--}
    }
    return {marked,extra,heard,distance:d[m][n]}
  }
  // Compare a potential confusion against the target. Only prompt a contrast
  // when the alternative has a strong advantage over the matching reading.
  function diagnose(word,choices,predicted,test){
    const res=compare(window.coachFeatures[word],window.coachSpans[word],test)
    if(res.error)return res
    const contrasts=window.coachContrasts?.[word]||[]
    const candidates=[]
    function distance(packed){
      const data=unpack(packed)
      if(test.duration/data.duration<.45||test.duration/data.duration>2.5)return Infinity
      const cost=align(data.vec,test.vec).cost
      return cost.reduce((x,y)=>x+y,0)/cost.length
    }
    for(let [sound,alt,ref] of contrasts){
      const d=distance(ref)
      if(d<res.avg*.83&&d<res.avg-.09&&d<.71){
        let part=res.segments.findIndex(p=>p.ipa.includes(sound))
        if(part>=0)candidates.push({d,part,sound,alt})
      }
    }
    for(const choice of choices){
      if(choice===word||!window.coachFeatures[choice])continue
      const d=distance(window.coachFeatures[choice])
      const matches=predicted&&speechMatch(choice,predicted).distance===0
      if(matches||d<res.avg*.73&&d<res.avg-.15&&d<.64){
        const other=chunks(window.coachSpans[choice]).map(p=>p.map(z=>z[0]).join(''))
        const part=res.segments.findIndex((seg,k)=>seg.ipa!==other[k])
        if(part>=0)candidates.push({d:matches?0:d,part,choice})
      }
    }
    res.hint=candidates.sort((a,b)=>a.d-b.d)[0]
    if(res.hint)res.focus=res.hint.part
    return res
  }
  return {diagnose,features,pack,unpack,compare,speechMatch,chunks,resample}
})()

