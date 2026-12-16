import {bpm} from './score.js'

export const rate=44100
export const beatFrames=Math.round(rate*60/bpm)
const tau=2*Math.PI, {sin,cos,exp,sqrt,min,max}=Math
const hz=note=>440*2**((note-69)/12)
const samples=sec=>new Float32Array(Math.ceil(rate*sec))
const rise=x=>min(1,max(0,x))

// Repeatable bow, hammer and breath noise. The seed affects timbre only.
function noise(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1
}

// Resonant spectra for each register, with phase offsets between desks.
// The table is periodic, the pitch and bow pressure are not.
const tables=new Map()
const size=2048
function spectrum(voice,note,desk){
  const key=voice+note+'-'+desk
  if(tables.has(key))return tables.get(key)
  const wave=new Float32Array(size+1),rand=noise(1189+desk*717+note)
  const peak=(x,c,width)=>exp(-(((x-c)/width)**2))
  let energy=0
  for(let n=1;n<=48;n++){
    const f=hz(note)*n
    if(f>12500)break
    const phase=rand()*Math.PI
    let a
    if(voice==='choir'){
      a=(.12+peak(f,730,155)+.64*peak(f,1140,205)+.23*peak(f,2610,300))/n
    }else{
      const body=.74+.46*peak(f,460,155)+.58*peak(f,950,312)+.92*peak(f,2610,700)
      a=body*(1+.24*rand())*exp(-f/(voice==='bow'?5300:3200))/n**.98
    }
    energy+=a*a
    for(let i=0;i<size;i++)wave[i]+=a*sin(tau*n*i/size+phase)
  }
  for(let i=0;i<size;i++)wave[i]/=sqrt(energy)
  wave[size]=wave[0]
  tables.set(key,wave)
  return wave
}

function ensemble({voice,note,scoop},hold,rand,side){
  const solo=voice==='bow', choir=voice==='choir'
  const attack=solo?.17:choir?.68:.38, release=solo?.39:choir?1.27:.95
  const data=samples(hold+release)
  const volume=solo?.081:choir?.045:.045
  for(let j=0;j<4;j++){
    const table=spectrum(voice,note,j+(side>0?4:0))
    const speed=size*hz(note)/rate*(1+side*(j-.89)*.0035+rand()*.0015)
    const phase=rand()*Math.PI, flutter=tau*(5.13+rand()*.76)
    let pos=size*(.5+.49*rand()), step=0, pressure=0
    for(let i=0;i<data.length;i++){
      // Slowly moving pitch deviations keep the individual players distinct.
      if((i&31)===0){
        const t=i/rate
        const vibrato=sin(t*flutter+phase)*(.0016+(solo?.006:.0015)*rise(t*2))
        step=speed*(1+vibrato+.0022*sin(t*2.3+phase*2)+(scoop?scoop*.057*exp(-t*12):0))
        pressure=.5+.095*sin(3.9*t+phase)+.045*sin(t*9-phase)
      }
      const k=pos|0
      data[i]+=pressure*(table[k]+(table[k+1]-table[k])*(pos-k))
      pos+=step
      if(pos>=size)pos-=size
    }
  }
  for(let i=0;i<data.length;i++){
    const t=i/rate
    const swell=1-.19*cos(t*tau/hold)
    data[i]*=volume*swell*rise(t/attack)*rise((hold+release-t)/release)**2
  }
  return data
}

// Air through a wooden pipe. The lip bend and delayed vibrato are played
// by the melody line, including a little air before each pitch locks in.
function pipe({note,scoop},hold,rand){
  const data=samples(hold+.29)
  const f=hz(note), v=tau*(5.06+.3*rand()), start=rand()*Math.PI
  let p=0,air=0,body=0
  for(let i=0;i<data.length;i++){
    const t=i/rate, env=rise(t/.061)*rise((hold+.29-t)/.29)**2
    const flutter=sin(v*t+start+.21*sin(t*9))
    const vib=rise((t-.13)*2.72)*flutter
    const breath=exp(-t*18)
    const bend=scoop*.055*exp(-t*(Math.abs(scoop)>2?12:21))
    p+=tau*f/rate*(1+bend+.0065*vib+.0013*sin(8*t)+rand()*.0028)
    air+=.53*(rand()-air)
    body+=.13*(air-body)
    const tone=sin(p+.13*sin(p))+.135*sin(2*p+.35)+.087*sin(3*p)+.027*sin(4*p)
    const wind=(air-body)*(.126+.57*breath)*(.76+.24*sin(p))
    data[i]=.12*env*((1-.065*vib-.16*breath)*tone+wind)
  }
  return data
}

// Inharmonic tines, strings and mallets. A partial is specified by its
// frequency ratio, level, and decay time. The upper modes damp first.
const modes={
  glint:[[1,1,.35],[1.007,.32,.31],[2.1,.26,.19],[3.47,.41,.14],[5.84,.21,.095]],
  glass:[[1,1,1.05],[1.003,.37,.74],[2.01,.33,.42],[2.754,.21,.22],[4.07,.24,.19],[5.41,.15,.084],[8.34,.17,.06]],
  harp: [[1,1,.43],[1.999,.53,.33],[3.005,.39,.21],[4.01,.31,.15],[5.02,.2,.135],[6.034,.18,.12],[8.07,.12,.1],[11.1,.1,.05],[13.2,.091,.04]],
  keys: [[1,1,1.44],[.997,.39,1.27],[2.003,.27,.57],[3.007,.14,.41],[4.012,.13,.35],[5.021,.08,.22],[7.034,.08,.13],[10.12,.06,.057]],
  wood: [[1,1,.064],[1.51,.54,.042],[2.14,.26,.031],[3.93,.23,.052],[5.34,.12,.02]],
  drop: [[1,1,.24],[2.002,.41,.13],[3.03,.21,.05],[4.1,.28,.031]]
}
function strike({voice,note,scoop},hold,rand){
  const [vol,attack,release]={
    glass:[.099,.003,1.6],harp:[.069,.003,.52],keys:[.064,.007,.93],
    wood:[.13,.001,.06],drop:[.112,.007,.41],glint:[.043,.002,.47]
  }[voice]
  const data=samples(hold+release), f=hz(note)
  const tuning=1+rand()*.001
  for(const [ratio,amp,decay] of modes[voice]){
    if(f*ratio>16900)continue
    const step=tau*f*ratio*tuning/rate
    const fall=exp(-1/(rate*decay)),phase=rand()*.21
    let gain=amp*vol
    const change=voice==='wood'?.29:scoop*.055
    if(change){
      const bend=exp(-1/(rate*(voice==='wood'?.008:.053)))
      let glide=change,p=phase
      for(let i=0;i<data.length&&gain>.000001;i++){
        data[i]+=gain*sin(p)
        p+=step*(1+glide)
        gain*=fall
        glide*=bend
      }
    }else{
      // A damped resonator for each fixed partial avoids evaluating a
      // sine for every mode of every harp string at audio rate.
      const a=2*fall*cos(step),b=fall*fall
      const limit=min(data.length,Math.ceil(rate*decay*Math.log(gain*1e6)))
      let y=gain*sin(phase),prev=gain*sin(phase-step)/fall
      for(let i=0;i<limit;i++){
        data[i]+=y
        const next=a*y-b*prev
        prev=y
        y=next
      }
    }
  }
  let low=0
  for(let i=0;i<data.length;i++){
    const t=i/rate
    low+=.46*(rand()-low)
    const tap=low*vol*(voice==='wood'?1.7:.52)*exp(-t*126)
    data[i]=(data[i]+tap)*rise(t/attack)*rise((hold+release-t)/release)**2
  }
  return data
}

function bass({note},hold){
  const data=samples(hold+.16), f=hz(note)
  const volume=f>82?.085:.103
  for(let i=0;i<data.length;i++){
    const t=i/rate,p=t*tau*f
    const env=rise(t/.035)*rise((hold+.16-t)/.16)**2
    data[i]=volume*env*(.8+.2*exp(-t*2))*(sin(p)+.41*sin(p*2)+.16*sin(p*3)+.085*sin(p*4))
  }
  return data
}

function drums({voice,note},hold,rand){
  const duration={kick:.68,snare:.59,rim:.48,tom:.59,shaker:.152,swell:hold+.2,wash:hold+.9}[voice]
  const data=samples(duration)
  const tuning=hz(note)
  let bass=0,mid=0,high=0
  for(let i=0;i<data.length;i++){
    const t=i/rate, white=rand()
    high+=.83*(white-high)
    mid+=.35*(high-mid)
    bass+=.081*(mid-bass)
    let s
    if(voice==='kick'){
      const p=tau*(36.7*t+2.22*(1-exp(-t*31))+.26*(1-exp(-t*320)))
      s=.48*exp(-t*6.9)*(sin(p)+.22*sin(2*p)+.09*sin(3*p))+.17*high*exp(-t*267)
    }else if(voice==='tom'){
      const p=tau*(tuning*t+.83*(1-exp(-t*50)))
      s=.29*exp(-t*8)*(sin(p)+.39*sin(1.47*p)+.21*sin(2.08*p))+.31*mid*exp(-t*117)
    }else if(voice==='rim'){
      const p=tau*(209*t+.63*(1-exp(-t*73)))
      s=(.194*sin(p)+.1*sin(p*2.32))*exp(-t*32)+
        (high-bass)*(.34*exp(-t*48)+.2*exp(-t*13))+.13*mid*exp(-t*243)
    }else if(voice==='snare'){
      const p=tau*(175*t+1.32*(1-exp(-t*58)))
      const flams=exp(-t*79)+.77*rise((t-.012)*2400)*exp(-max(0,t-.012)*96)
        +.65*rise((t-.025)*2400)*exp(-max(0,t-.025)*92)
      const wires=(mid-bass)*.51+(high-mid)*.126
      s=.19*exp(-t*26)*(sin(p)+.52*sin(p*1.67))+
        wires*(.88*flams+.59*exp(-t*14))+.057*exp(-t*12)*sin(tau*341*t)
    }else if(voice==='shaker'){
      s=(white-mid)*.111*rise(t/.012)*exp(-t*33)
    }else{
      const swell=voice==='swell'
      const env=swell?rise(t/hold)**2*exp(-max(0,t-hold)*20):exp(-t*1.55)
      const shimmer=sin(11234*t+1.7*sin(8722*t))+sin(25023*t+2.3*sin(9761*t))
      s=env*((white-mid)*.054+(mid-bass)*(swell?.144:.063)+.007*shimmer)
    }
    data[i]=s*rise(t/.0014)*rise((duration-t)/.046)
  }
  return data
}

// Dry gain is in the instruments. Send levels here set the distance to
// the hall and to the two echoes on opposite sides of the river.
const voices={
  strings:[ensemble,.56,0,true],choir:[ensemble,.93,0,true],bow:[ensemble,.69,.12,true],
  pipe:[pipe,.86,.55],keys:[strike,.53,.3],glass:[strike,.66,.63],
  harp:[strike,.49,.31],wood:[strike,.38,.32],drop:[strike,.82,.55],glint:[strike,.8,.6],
  bass:[bass,.035,0],kick:[drums,.043,0],snare:[drums,.57,.07],
  rim:[drums,.52,.15],tom:[drums,.38,.09],
  shaker:[drums,.19,0],swell:[drums,.53,0,true],wash:[drums,.62,0,true]
}
export function perform(event,add){
  const [synth,reverb,echo,stereo]=voices[event.voice]
  const rand=noise(15261+Math.floor(beatFrames*event.beat)+event.note)
  const hold=event.length*beatFrames/rate
  if(stereo){
    const width=.99*(1-Math.abs(event.pan))
    for(const side of [-1,1])add(synth(event,hold,rand,side),side*width+event.pan,.71*event.level,reverb,echo)
  }else add(synth(event,hold,rand),event.pan,event.level,reverb,echo)
}
