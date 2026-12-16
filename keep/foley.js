import {seed} from './studio.js'
import {lap} from './circuit.js'

// Short mono voices, built once on audio enable. All times are seconds.
// Store at 24 kHz and let Web Audio resample to the device clock.
export const sampleRate=24000
const {PI,sin,cos,exp,min,max,sqrt}=Math
const samples=t=>Math.round(t*sampleRate)
// Match short and sustained voices by energy, measured over one step.
const beat=lap.seconds/(4*lap.strides)

function voice(length,rng){
  const pcm=new Float32Array(samples(length))
  // A struck part rings in several modes. Use a damped sinusoid recurrence
  // so that even a long, low resonance needs no per-sample trigonometry.
  function ring(at,hz,decay,level){
    const start=samples(at),end=min(pcm.length,start+samples(decay*7))
    const w=2*PI*hz/sampleRate,r=exp(-1/(sampleRate*decay))
    const a=2*r*cos(w),b=r*r
    let x=0,y=-level*sin(w)/r
    for(let i=start;i<end;i++){
      const v=a*x-b*y
      pcm[i]+=v
      y=x;x=v
    }
  }
  // Band-limited friction or a turbulent puff. Attack and decay are
  // independent of the bandwidth of the object being excited.
  function rub(at,hz,q,rise,decay,level){
    const start=samples(at),end=min(pcm.length,start+samples(decay*7))
    const w=2*PI*hz/sampleRate,k=sin(w)/(2*q)
    const a=2*cos(w)/(1+k),b=(1-k)/(1+k)
    const attack=exp(-1/(rise*sampleRate)),release=exp(-1/(decay*sampleRate))
    let x=0,y=0,n1=0,n2=0,env=level*sqrt(3*k/(1+k)),on=1
    for(let i=start;i<end;i++){
      const n=rng()*2-1,v=n-n2+a*x-b*y
      pcm[i]+=v*env*(1-on)
      on*=attack;env*=release
      y=x;x=v;n2=n1;n1=n
    }
  }
  function damp(hz){
    const k=1-exp(-2*PI*hz/sampleRate)
    let a=0,b=0
    for(let i=0;i<pcm.length;i++){
      a+=(pcm[i]-a)*k
      b+=(a-b)*k
      pcm[i]=b
    }
  }
  function finish(echo=0){
    // A little scattered reflection from the underside of the hull.
    // Traverse backwards to keep the short returns free of feedback.
    if(echo)for(const [time,amp] of [[.031,.46],[.048,-.34],[.079,.25],[.143,.15],[.221,-.08]]){
      const lag=samples(time*(.88+.24*rng()))
      for(let i=pcm.length-1;i>=lag;i--)pcm[i]+=pcm[i-lag]*amp*echo
    }
    let peak=0,energy=0
    for(let i=0;i<pcm.length;i++){
      pcm[i]*=min(1,i/16,(pcm.length-1-i)/720)
      peak=max(peak,Math.abs(pcm[i]))
      energy+=pcm[i]**2
    }
    // Equal energy per contact, leaving headroom for coincident voices.
    const gain=min(.94/peak,.08*sqrt(beat*sampleRate/energy))
    for(let i=0;i<pcm.length;i++)pcm[i]*=gain
    return pcm
  }
  return {ring,rub,damp,finish}
}

function sole(rng){
  const {ring,rub,damp,finish}=voice(1.58,rng)
  // A split shoe beds down in stages. The hard edge arrives first,
  // then the ground yields under the full weight of the leg.
  const seat=.019+.04*rng()
  rub(.008,84,1.48,.011,.097,.72)
  rub(seat,47,2.21,.024,.228,1.24)
  rub(seat+.066,116,1.43,.064,.168,.49)
  for(const [hz,decay,level] of [[35,.31,.65],[51,.202,.96],[76,.125,.71],[118,.116,.41],[205,.07,.16]])
    ring(seat+.009*rng(),hz*(.91+.18*rng()),decay,level)
  damp(178)
  rub(0,209,1.7,.001,.068,.67)
  rub(.002,530,1.13,.001,.027,.21)
  for(let i=0;i<36;i++){
    const t=rng()**2
    rub(.003+.31*t,313+1270*rng(),1.74,.0007,.005+.012*rng(),(.058+.20*rng())*(1-t))
  }
  return finish(.4)
}

function iron(rng){
  const {ring,rub,damp,finish}=voice(1.26,rng)
  // Ankle sleeve taking up slack, then the load reaching the knee.
  const f=.91+.17*rng()
  for(const [at,force] of [[0,.76],[.036+.039*rng(),1],[.13+.085*rng(),.19]]){
    rub(at,357,1.15,.001,.047,.52*force)
    rub(at,1260,2.14,.0007,.019,.36*force)
    for(const [hz,d,k] of [[95,.056,.58],[136,.094,.43],[216,.118,.21],[319,.085,.33],[475,.069,.31],
        [759,.092,.19],[884,.04,.26],[1341,.103,.12],[1970,.126,.059],[2913,.045,.06]])
      ring(at+.004*rng(),hz*f,d,k*force)
  }
  for(let i=0;i<7;i++){
    const t=rng()**2,at=.09+.21*t
    ring(at,613+198*rng(),.031,.075*(1-t))
    ring(at,1490+13*rng(),.011,.055*(1-t))
  }
  damp(2950)
  return finish(.71)
}

function lift(rng){
  const {ring,rub,damp,finish}=voice(.79,rng)
  // The unloaded knee winds up and eases off as its shoe swings.
  rub(.011,174,3.21,.079,.147,.68)
  rub(.084+.115*rng(),492,1.92,.046,.107,.39)
  rub(.169+.155*rng(),2040,.85,.078,.12,.32)
  const teeth=14+Math.floor(9*rng())
  for(let i=0;i<teeth;i++){
    const t=i/teeth,p=.031+.47*(t+.101*sin(2*PI*t))
    const f=(.42+.58*rng())*sin(PI*t)
    ring(p,267,.033,1.24*f)
    ring(p,395,.016,.74*f)
    rub(p,680,2.36,.001,.012,.36*f)
  }
  damp(2470)
  return finish(.54)
}

function chassis(rng){
  const {ring,rub,damp,finish}=voice(2.12,rng)
  // The transfer case and floor joists have their own lower, slower
  // response. No sharp shoe contact is present in this signal.
  rub(.018,62,2.54,.086,.328,1.25)
  rub(.071,141,3.4,.131,.198,.63)
  rub(.165,195,2.24,.096,.214,.13)
  for(const [hz,d,k] of [[41,.36,.59],[59,.246,.48],[87,.281,.46],[132,.204,.32],[179,.153,.19]]){
    const t=.05+.123*rng()
    ring(t,hz,d,k)
    ring(t+.011,hz*1.026,d,-.87*k)
  }
  damp(163)
  return finish()
}

function timber(rng){
  const {ring,rub,damp,finish}=voice(1.22,rng)
  // Stick/slip at a mortise. Grain catches in irregular clusters as
  // the brace bends and releases, with occasional individual knocks.
  const f=.86+.57*rng(),duration=.34+.5*rng()
  const rise=rng()<.5,rate=39+197*rng()
  rub(0,178,2.1,.092,.186,.32)
  const pop=duration*(.64+.32*rng())
  for(const [hz,g] of [[171,.34],[316,.55],[672,.39],[907,.104]]){
    ring(pop,hz*f,.027,g)
    ring(pop+.023,hz*f,.02,-g*.28)
  }
  // An uneven release through the grain. Change the rate of the slips,
  // leaving the pitch of the beam itself fixed.
  for(let t=0;t<1;){
    const strain=sin(PI*t),bind=rise?t:1-t
    const force=(.42+.58*rng())*strain*(.79+.22*sin(t*18))
    const at=t*duration
    for(const [hz,d,k] of [[153,.017,.23],[257,.014,.37],[382,.01,.58],[654,.009,.52],[1137,.007,.24],[1760,.007,.14]])
      ring(at,hz*f,d,k*force)
    rub(at,492,1.28,.0008,.008,.33*force)
    const period=1/(26+bind*rate*f+12*sin(t*19))
    t+=(period*(1+(.84-.68*bind)*(rng()-.5))+(rng()<.083?.008+rng()*.022:0))/duration
  }
  damp(1810)
  return finish(.38)
}

function panes(rng){
  const {ring,rub,damp,finish}=voice(.68,rng)
  // Loose leadwork and a little glass chatter against the frame.
  const offset=.024+.033*rng()
  for(let i=0;i<7;i++){
    const at=i*offset+.012*rng(),force=(.4+.64*rng())/(1+i*.37)
    rub(at,653,1.64,.0006,.017,.62*force)
    for(const [hz,d,k] of [[281,.027,.42],[516,.016,.34],[982,.021,.25],[1679,.046,.22],[2571,.068,.13]])
      ring(at,hz*(.97+.06*rng()),d,k*force)
  }
  damp(2280)
  return finish()
}

function pressure(rng){
  const {ring,rub,damp,finish}=voice(1.12,rng)
  // A valve lifts briefly after several transfers of weight.
  const length=.098+.093*rng()
  ring(0,369,.038,.45)
  ring(.001,817,.031,.32)
  rub(.005,311,2.5,.011,.113,.41)
  rub(.014,946,1.54,.03,length,.49)
  rub(.02,2460,1.71,.042,length,.33)
  rub(.095,540,2.2,.091,.193,.34)
  damp(3360)
  return finish(.4)
}

export function voices(){
  const rng=seed(73113),bank={}
  for(const [name,make,count] of [['sole',sole,5],['iron',iron,4],['lift',lift,3],
    ['chassis',chassis,4],['timber',timber,6],['panes',panes,3],['pressure',pressure,2]]){
    bank[name]=Array.from({length:count},()=>make(rng))
  }
  return bank
}
