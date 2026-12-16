import {rate} from '../render.js'

// Mono, signed 16-bit PCM at 32 kHz. The index stores concert pitch
// (including tuning), dynamic or take, frames and reference RMS.
export function openBank(bytes){
  const length=new DataView(bytes).getUint32(0,true)
  const index=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,length)))
  const bank={}
  let offset=length+4
  for(const [voice,root,take,count,rms] of index){
    const pcm=new Int16Array(bytes,offset,count)
    ;(bank[voice]??=[]).push({root,take,pcm,rms})
    offset+=count*2
  }
  if(offset!==bytes.byteLength)throw new Error('Incomplete orchestra bank')
  return bank
}

// Level at the listener, distance send, section width, release, attack.
// The bow attacks and air transients of the recordings are retained.
const seats={
  vl:     [.043,.56,.32,.32,.092],
  va:     [.039,.48,.28,.28,.12],
  vc:     [.046,.46,.28,.31,.083],
  cb:     [.046,.29,.18,.29,.107],
  trem:   [.04,.68,.38,.23,.09],
  spc:    [.082,.34,.28,.14,.005],
  spv:    [.056,.42,.3,.13,.004],
  harp:   [.055,.63,0,.55,.002],
  horn:   [.058,.79,.34,.3,.08],
  trumpet:[.041,.77,.24,.21,.05],
  tbn:    [.052,.69,.27,.27,.052],
  tuba:   [.045,.54,.2,.29,.078],
  flute:  [.044,.74,0,.18,.05],
  oboe:   [.043,.67,0,.19,.055],
  bd:     [.115,.42,0,.36,.002],
  giant:  [.112,.57,0,.17,.003],
  side:   [.032,.68,0,.16,.002],
  timp:   [.075,.44,0,.39,.004],
  roll:   [.069,.54,0,.25,.055],
  metal:  [.029,.75,.32,.6,.004],
  swell:  [.041,.81,.37,.29,.02],
  crash:  [.043,.85,.43,.55,.002],
  men:    [.064,.83,.72,.35,.093],
  women:  [.046,.97,.67,.49,.19],
  sub:    [.064,.04,0,.35,.086],
  bell:   [.049,.96,0,.84,.003]
}
const tau=Math.PI*2
const clamp=x=>Math.max(0,Math.min(1,x))
const hit=new Set(['harp','spv','spc','bd','giant','side','timp','metal','swell','crash'])
const waves=new Map()

// A choir of wordless vowels. Formants stay fixed in Hz while the
// fundamentals move. The low voices open from "oh" to "ah" on accents.
function vowel(note,open,female){
  const key=note+'-'+open+'-'+female
  if(waves.has(key))return waves.get(key)
  const wave=new Float32Array(2049)
  const f0=440*2**((note-69)/12)
  let energy=0
  for(let k=1;k*f0<5300;k++){
    const f=k*f0/(female?1.13:1)
    const formant=(c,w)=>Math.exp(-(((f-c)/w)**2))
    const a=(.14+1.15*formant(open?735:460,122)+.75*formant(open?1180:861,142)
      +.32*formant(2600,245)+.23*formant(3170,250))/k**.79
    for(let i=0;i<2048;i++)wave[i]+=a*Math.sin(tau*k*i/2048+k*k*.21)
    energy+=a*a
  }
  for(let i=0;i<2048;i++)wave[i]*=Math.sqrt(2/energy)
  wave[2048]=wave[0]
  waves.set(key,wave)
  return wave
}

function sing(out,{note,voice,shape},side,rand){
  const step=2048*440*2**((note-69)/12)/rate
  const oh=vowel(note,false,voice==='women'),ah=vowel(note,true,voice==='women')
  for(let j=0;j<5;j++){
    let p=rand()*2048,dp=step,open=0
    const start=rand()*tau,speed=28+rand()*7
    const pitch=step*(1+side*(j-1.69)*.0037+rand()*.003-.0015)
    for(let i=0;i<out.length;i++){
      if(!(i%32)){
        const t=i/rate
        dp=pitch*(1+.0047*Math.sin(t*speed+start)+.002*Math.sin(t*3+start)-.035*Math.exp(-t*23))
        open=shape==='chant'?.22+.73*clamp(t*7):.32+.22*Math.sin(t*2+start)
      }
      const k=p|0,a=p-k
      const x=oh[k]+a*(oh[k+1]-oh[k]),y=ah[k]+a*(ah[k+1]-ah[k])
      out[i]+=.46*(x+open*(y-x))
      p+=dp
      if(p>=2048)p-=2048
    }
  }
}

function choose(samples,e,side,ordinal){
  const {voice,note,gain,shape}=e
  let take=0
  if(['spv','spc','giant','side'].includes(voice))take=1+((ordinal+(side>0?1:0))%2)
  if(voice==='bd')take=gain<.6?3:gain>.96?2:1
  if(voice==='horn')take=gain>.87||shape==='call'?3:2
  if(voice==='vl')take=gain>.46||shape==='sing'?2:1
  if(voice==='vc')take=gain>.49?3:1
  // Seat neighboring players on different source notes where possible.
  const near=note+(take===0||voice==='vl'||voice==='vc'||voice==='horn'?side*1.48:0)
  let best,minimum=Infinity
  for(const sample of samples){
    const cost=Math.abs(sample.root-near)+(take&&sample.take!==take?2.1:0)
    if(cost<minimum){minimum=cost;best=sample}
  }
  return best
}

function read(pcm,p){
  const k=p|0
  return pcm[k]+(p-k)*(pcm[k+1]-pcm[k])
}

function sample(out,s,e,side,rand){
  const {voice,note,shape}=e
  const oneShot=hit.has(voice),pcm=s.pcm
  const tuning=s.root?note-s.root:voice==='giant'?-3:0
  const rateRatio=32000/rate*2**((tuning+side*.048+(rand()-.5)*(s.root?.044:.61))/12)
  const scale=1/(32768*Math.max(.09,s.rms))
  // For long bows and held air, return to the body of the same note
  // through an equal-power overlap. Percussive hits decay naturally.
  const end=pcm.length-(oneShot?2:1600),overlap=12288,cycle=end-22400-overlap
  let p=oneShot?0:rand()*1110
  if(!oneShot&&(shape==='sing'||shape==='sustain'))p+=side>0?5780:2910
  for(let i=0;i<out.length;i++){
    if(p>=end){
      if(oneShot)break
      p-=cycle
    }
    let x=read(pcm,p)
    if(!oneShot&&p>end-overlap){
      const a=(p-end+overlap)/overlap
      x=x*Math.sqrt(1-a)+read(pcm,p-cycle)*Math.sqrt(a)
    }
    out[i]=x*scale
    p+=rateRatio
  }
}

export function orchestra(bank){
  const count={}
  let seed=47085
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  return (e,seconds,add)=>{
    const {voice,pan,note,gain,shape}=e
    const [level,send,width,release,attack]=seats[voice]
    const ordinal=count[voice]??0
    count[voice]=ordinal+1
    const on=shape==='sing'||shape==='call'||shape==='chant'
    const off=on?Math.min(release,seconds*.32):release
    const hold=shape==='sing'?seconds+.016:on?seconds-off*.25:seconds
    for(const side of width?[-1,1]:[0]){
      const out=new Float32Array(Math.ceil((hold+off)*rate))
      if(voice==='bell'){
        const omega=tau*440*2**((note-69)/12)
        for(let i=0;i<out.length;i++){
          const t=i/rate,p=t*omega
          out[i]=Math.exp(-t*1.25)*(Math.sin(p)+.71*Math.sin(p*1.003)+.43*Math.sin(p*2.015))+
            Math.exp(-t*5)*(.58*Math.sin(p*2.74)+.39*Math.sin(p*4.79)+.25*Math.sin(p*6.2))
        }
      }else if(voice==='sub'){
        const step=tau*440*2**((note-69)/12)/rate
        for(let i=0;i<out.length;i++)out[i]=1.33*Math.sin(step*i)+.24*Math.sin(2*step*i)
      }else if(voice==='men'||voice==='women')sing(out,e,side,rand)
      else sample(out,choose(bank[voice],e,side,ordinal),e,side,rand)
      const vol=level*gain*(side?.712:1)*(.961+rand()*.078)
      const short=hit.has(voice)||voice==='bell',swell=shape==='rise'
      const rise=Math.min(attack*(on?.69:1),hold*.32)
      const warm=voice==='trumpet'||voice==='tbn'||voice==='oboe'
      let filter=0
      for(let i=0;i<out.length;i++){
        const t=i/rate,a=clamp(t/hold)
        const edge=clamp(t/rise)*clamp((hold+off-t)/off)**2
        const arc=swell?.05+.95*a*a:short?1:shape==='chant'||shape==='call'?
          .68+.52*Math.exp(-t*4)+.21*Math.sin(Math.PI*a):.59+.48*Math.sin(Math.PI*a)
        // A resonant low layer follows the bass drum's head tension.
        if(voice==='bd'){
          const p=tau*(39*t+.98*(1-Math.exp(-t*25)))
          out[i]+=(1.52*Math.sin(p)+.51*Math.sin(2*p))*Math.exp(-t*4.7)
        }
        const brightness=short?.96:(warm?.34:.48)+.32*clamp(gain*arc)
        filter+=brightness*(out[i]-filter)
        out[i]=vol*filter*edge*arc
      }
      const delay=rand()*(short?.009:.019)+(side>0?.012:0)
      add(out,pan+Math.min(width,.98-Math.abs(pan))*side,send,delay)
    }
  }
}
