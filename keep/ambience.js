import {ease,landmarks,lap,frame} from './circuit.js'
import {runningGear,strikeAt} from './running-gear.js'
import {pianoPresence,acousticShelter} from './acoustics.js'
export {strikeAt}

const {cos,sin,hypot,PI}=Math

const falls=[landmarks.waterfallBase,...landmarks.twinFalls]
const nearestGrove=Array.from({length:24},(_,i)=>frame(i*lap.distance/24))

// Right vector of the camera in the lake survey frame. Sources stay put
// as the observer pans around the house, turns a corner or goes indoors.
export function listener(eye,p,camera){
  const r=camera.matrixWorld.elements
  const rx=r[0]*p.c+r[2]*p.h,rz=r[2]*p.c-r[0]*p.h
  return (x,y,z,reach)=>{
    const dx=x-eye.x,dy=y-eye.y,dz=z-eye.z
    const d=hypot(dx,dy,dz)
    return {pan:.85*(dx*rx+dz*rz)/Math.max(1,d),level:1/(1+(d/reach)**2)}
  }
}

function instrument(source,piano){
  const ctx=source.context
  const master=ctx.createGain(),bed=ctx.createBiquadFilter()
  master.gain.value=0
  bed.type='lowpass'
  bed.frequency.value=13000
  bed.Q.value=.12
  // Fade the whole landscape bus, including bird notes already in flight.
  const landscape=ctx.createGain()
  landscape.gain.value=0
  bed.connect(landscape).connect(master)
  master.connect(ctx.destination)
  piano.connect(source,master)
  const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*4.83),ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  const panTo=(pan,out)=>{
    const p=ctx.createStereoPanner()
    p.pan.value=pan
    p.connect(out)
    return p
  }
  const aim=(param,value,lag=.085)=>param.setTargetAtTime(value,ctx.currentTime,lag)
  const air=(rate,q)=>{
    const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
    n.buffer=noise
    n.loop=true
    n.playbackRate.value=rate
    filter.type='bandpass'
    filter.Q.value=q
    g.gain.value=0
    const side=panTo(0,bed)
    n.connect(filter).connect(g).connect(side)
    n.start(0,Math.random()*noise.duration)
    return (freq,level,pan)=>{
      aim(filter.frequency,freq,.24)
      aim(g.gain,level,.17)
      aim(side.pan,pan)
    }
  }
  const rush=falls.map((_,i)=>[air(.67+i*.07,.62),air(.94+i*.04,.58)])
  const wind=air(.48,1.05),leaves=air(.73,.34),rain=air(1.02,.4)
  const gait=runningGear(ctx,master)
  function call(delay,seconds,level,pan,pitch){
    if(level<.00015)return
    const start=ctx.currentTime+.004+delay
    const env=ctx.createGain(),side=panTo(pan,bed),src=ctx.createOscillator()
    src.connect(env).connect(side)
    pitch.forEach((f,i)=>src.frequency[i?'exponentialRampToValueAtTime':'setValueAtTime'](f,start+seconds*i/(pitch.length-1)))
    env.gain.setValueAtTime(0,start)
    env.gain.linearRampToValueAtTime(level,start+Math.min(seconds*.14,.022))
    env.gain.exponentialRampToValueAtTime(level*.003,start+seconds)
    src.onended=()=>{src.disconnect();env.disconnect();side.disconnect()}
    src.start(start)
    src.stop(start+seconds)
  }
  function birds(volume,pan){
    const pitch=1680+1350*Math.random()
    const n=2+Math.floor(Math.random()*4)
    for(let i=0,dt=0;i<n;i++){
      const f=pitch*(.91+.22*Math.random()),len=.08+.12*Math.random()
      call(dt,len,.019*volume,pan,i%2?[f*1.29,f*1.57,f*.79]:[f*.9,f*1.18,f*1.54,f*1.31])
      call(dt+.003,len*.9,.003*volume,pan,[f*1.82,f*2.83,f*2.5])
      dt+=len+.032+Math.random()*.18
    }
  }
  let lastStep=-1,nextCall=0,nextMix=0
  return {
    fade:on=>aim(master.gain,on?.79:0,.027),
    reset(){
      lastStep=-1
      nextMix=0
      nextCall=ctx.currentTime+1.45
      landscape.gain.setValueAtTime(0,ctx.currentTime)
    },
    update(eye,p,camera,weather,day,playing,visible,room,rate,shelter){
      const t=ctx.currentTime,step=strikeAt(p.s)
      const strike=playing&&step===(lastStep+1)%(lap.strides*4)&&lastStep!==-1
      lastStep=step
      if(!strike&&t<nextMix)return
      nextMix=t+.044
      const place=listener(eye,p,camera)
      gait(strike?step:null,place,room,eye.y-p.y,shelter,rate)
      // Blend level in decibels and brightness in octaves. The short audio
      // ramps also cover viewpoint jumps when the camera skips the doorway.
      aim(landscape.gain,visible ? .15**shelter : 0,.26)
      aim(bed.frequency,14500*(900/14500)**shelter,.29)
      for(const [i,{x,z}] of falls.entries()){
        const {pan,level}=place(x,i?19:24,z+(i?5:24),i?52:86)
        const roar=level*(i?.64:1)
        rush[i][0](260+170*level,.46*roar,pan)
        rush[i][1](1200+1450*level,.137*roar,pan)
      }
      const wood=ease(130,320,-eye.x)+.54*ease(225,330,eye.z)
      const breeze=weather.wind,exposure=ease(27,124,eye.y)
      wind(125+250*breeze+127*exposure,.064+.16*breeze+.09*exposure,sin(t*.21)*.36)
      leaves(990+1160*breeze,(.012+.047*wood)*breeze,cos(t*.32)*.6)
      rain(3160,.062*weather.rain,0)
      if(t>=nextCall){
        // Scatter calls around the nearest stretch of woodland. Forest
        // calls are more frequent, silent after dark or out over the lake.
        const a=Math.random()*PI*2
        const source=hypot(p.x-eye.x,p.z-eye.z)<100?p:
          nearestGrove.reduce((a,b)=>hypot(a.x-eye.x,a.z-eye.z)<hypot(b.x-eye.x,b.z-eye.z)?a:b)
        const {pan,level}=place(source.x+cos(a)*38,source.y+7,source.z+sin(a)*38,79)
        birds(day*level*(1-.94*weather.rain),pan)
        nextCall=t+3+Math.random()*8/(1+wood)
      }
    }
  }
}

// No context, buffers or network requests until an explicit gesture.
export function ambience(entry,piano){
  let source,ctx,mix,enabled=false,timer
  const quiet=()=>{
    clearTimeout(timer)
    if(!ctx)return
    mix.fade(false)
    piano.sleep()
    const sleep=()=>ctx.suspend().catch(()=>{})
    if(document.hidden)sleep()
    else timer=setTimeout(sleep,145)
  }
  async function wake(){
    clearTimeout(timer)
    try{
      if(!mix){ctx=source.context;mix=instrument(source,piano)}
      // Start both on the same user gesture, before awaiting context unlock.
      const ready=ctx.resume()
      piano.wake()
      if(document.getElementById('game')?.inert)piano.update(.46,0)
      await ready
      if(enabled&&!document.hidden){mix.reset();mix.fade(true)}
    }catch{
      enabled=false
      piano.sleep()
      entry.mute()
    }
  }
  entry.bindSound((node,on)=>{
    source=node
    enabled=on
    if(enabled&&!document.hidden)wake()
    else quiet()
  })
  document.addEventListener('visibilitychange',()=>{
    if(enabled)document.hidden?quiet():wake()
  })
  return (eye,p,camera,weather,day,playing,visible,room,rate,view)=>{
    if(enabled&&mix&&ctx.state==='running'&&!document.hidden){
      const shelter=acousticShelter(view,room)
      mix.update(eye,p,camera,weather,day,playing,visible,room,rate,shelter)
      piano.update(pianoPresence(view),shelter)
    }
  }
}
