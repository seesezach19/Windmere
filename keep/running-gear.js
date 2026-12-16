import {bridgeWeight,ease,foothold,frame,lap} from './circuit.js'
import {hipSocket,legPhase,stance,stride} from './drive.js'
import {sampleRate,voices} from './foley.js'

const scale=lap.strideMeters/stride
const shoes=[]
for(const x of [-1,1])for(const z of [-1,1])shoes[Math.round((1-legPhase(x,z))*4)]={x,z}
export const strikeAt=s=>Math.floor(4*s/lap.strideMeters+1e-7)

// The foot planting now and the knee lifting the next shoe are on
// different legs. Locate them in the same frame as the inverse kinematics.
export function contact(index){
  const {x,z}=shoes[index%4],next=shoes[(index+1)%4]
  const p=frame((index*.25+stance*.5)*lap.strideMeters)
  const foot=foothold(p,0,x,z,scale)
  const X=p.x+scale*(foot.x*p.c+foot.z*p.h),Z=p.z+scale*(foot.z*p.c-foot.x*p.h)
  const root=frame(index*.25*lap.strideMeters)
  const bearing=leg=>{
    const [u,v,w]=hipSocket(leg.x,leg.z)
    return [root.x+scale*(u*root.c+w*root.h),root.y+scale*v,root.z+scale*(w*root.c-u*root.h)]
  }
  return {sole:[X,p.y+scale*foot.y,Z],load:bearing({x,z}),lift:bearing(next),
    bridge:bridgeWeight(foot.station),voice:1+.027*x+.018*z}
}

const glazed=new Set(['Glass Promenade','Observatory','Glasshouse','Glassworks','Lantern Room','Celestial Baths','Lens Gallery'])
export function transmission(room,height,shelter){
  // The outside airborne path and vibrations carried by the structure
  // arrive independently. Keep a little of the latter on open balconies.
  const aboard=!!room,lower=1-ease(4,22,height),high=ease(20,49,height)
  const walls=aboard?.36:1
  return {
    direct:walls*(1-.95*shelter),
    cutoff:11600*(.017**shelter),
    frame:aboard?(.026+.018*lower-.008*high)*(.55+.45*shelter):0,
    timber:aboard?(.021-.015*lower+high*.003)*(.52+.48*shelter):0,
    glass:aboard&&glazed.has(room)?.009:0,
    engine:aboard?.017*lower:0
  }
}

export function runningGear(ctx,master){
  const bank=voices()
  for(const key in bank)bank[key]=bank[key].map(pcm=>{
    const clip=ctx.createBuffer(1,pcm.length,sampleRate)
    clip.copyToChannel(pcm,0)
    return clip
  })
  const bus=()=>{
    const g=ctx.createGain()
    g.gain.value=0
    g.connect(master)
    return g
  }
  const air=ctx.createBiquadFilter(),direct=bus(),frame=bus(),timber=bus(),glass=bus(),engine=bus()
  air.type='lowpass'
  air.Q.value=-3
  air.connect(direct)
  const channels={direct,frame,timber,glass,engine}
  const previous={}
  function hit(out,key,delay,amp,pan,pitch){
    const sounds=bank[key]
    let n=Math.floor(Math.random()*sounds.length)
    if(previous[key]===n)n=(n+1)%sounds.length
    previous[key]=n
    const src=ctx.createBufferSource(),gain=ctx.createGain(),side=ctx.createStereoPanner()
    src.buffer=sounds[n]
    src.playbackRate.value=pitch
    gain.gain.value=amp
    side.pan.value=pan
    src.connect(gain).connect(side).connect(out)
    src.onended=()=>{src.disconnect();gain.disconnect();side.disconnect()}
    src.start(ctx.currentTime+.004+delay)
  }
  let nextCreak=0,nextGlass=0,transfers=3
  return (step,place,room,height,shelter,rate=1)=>{
    const mix=transmission(room,height,shelter)
    const now=ctx.currentTime
    for(const key in channels)channels[key].gain.setTargetAtTime(mix[key],now,.064)
    air.frequency.setTargetAtTime(mix.cutoff,now,.066)
    if(step===null)return
    const {sole,load,lift,bridge,voice}=contact(step)
    const foot=place(...sole,60),joint=place(...load,56),swing=place(...lift,54)
    if(foot.level<.009&&!room)return
    const force=(.81+.26*Math.random())/Math.sqrt(Math.max(1,rate))
    const pitch=voice*(.962+.074*Math.random())
    // Neither steel nor soil changes its resonant pitch with the speed
    // slider. Only the winding stroke follows the swing of the next leg.
    hit(air,'sole',0,(.77+.11*bridge)*foot.level*force,.64*foot.pan,pitch)
    hit(air,'iron',.057+.051*Math.random(),(.158+.187*Math.random()+.06*bridge)*joint.level*force,joint.pan,voice)
    hit(air,'lift',.033,(.078+.18*Math.random())*swing.level*force,swing.pan,pitch*Math.sqrt(rate)*(.9+.22*Math.random()))
    if(--transfers===0){
      transfers=4+Math.floor(5*Math.random())
      hit(air,'pressure',.108,.129*joint.level*force,joint.pan,pitch)
      if(mix.engine>.001)hit(engine,'pressure',.126,.53*force,joint.pan,pitch*.75)
    }
    if(!room)return
    const lag=.044+.068*ease(5,45,height)
    hit(frame,'chassis',lag,force*(.76+.47*Math.random()),.24*joint.pan,.98+.04*Math.random())
    if(mix.engine>.001)hit(engine,'iron',lag+.047,force,.63*joint.pan,.76*voice)
    // A beam binds and releases on a weight shift. Leave quiet strides
    // between replies, especially when the house is moving quickly.
    if(now>=nextCreak&&Math.random()<.45){
      hit(timber,'timber',lag+.064+Math.random()*.159,.73+.47*Math.random(),.69*joint.pan,.87+.24*Math.random())
      nextCreak=now+1.46+Math.random()*1.88
    }
    if(mix.glass&&now>=nextGlass&&Math.random()<.31){
      hit(glass,'panes',lag+.108,.64+.41*Math.random(),.74*swing.pan,pitch)
      nextGlass=now+2.1+Math.random()*2.4
    }
  }
}
