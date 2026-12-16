import {rate,hall} from '../render.js'
import {tempo,orchestration,loopBars} from './score.js'
import {openBank,orchestra} from './players.js'

export const lengths=tempo.map(bpm=>Math.round(rate*240/bpm))

// A little space for the horns in the low mids, and more of the bow
// and drum transients. Identical curves on both sides of the stage.
function equalizer(){
  const cut=Math.tan(Math.PI*520/rate),q=.76,amp=10**(-2.1/40)
  const norm=1/(1+cut/(q*amp)+cut*cut)
  const a=(1+cut*amp/q+cut*cut)*norm,b=2*(cut*cut-1)*norm
  const c=(1-cut*amp/q+cut*cut)*norm,d=(1-cut/(q*amp)+cut*cut)*norm
  let z1=0,z2=0,low=0,mid=0
  return input=>{
    const y=a*input+z1
    z1=b*(input-y)+z2
    z2=c*input-d*y
    low+=.013*(y-low)
    mid+=.395*(y-mid)
    return y+.37*low+.54*(y-mid)
  }
}

function stage(){
  // Short, asymmetric wall returns precede the common diffuse tail.
  const wallL=new Float32Array(4096),wallR=new Float32Array(4096)
  const reverb=hall(.922),wet=new Float32Array(2)
  const eqL=equalizer(),eqR=equalizer()
  let pos=0,bass=0,pressure=0,dcL=0,dcR=0
  return (tracks,frames)=>{
    const [left,right,sendL,sendR]=tracks
    const l=new Float32Array(frames),r=new Float32Array(frames)
    for(let i=0;i<frames;i++){
      wallL[pos]=sendL[i]
      wallR[pos]=sendR[i]
      const a=wallR[(pos-797)&4095]*.35+wallL[(pos-1337)&4095]*.23-wallR[(pos-2211)&4095]*.16
      const b=wallL[(pos-917)&4095]*.33+wallR[(pos-1579)&4095]*.25-wallL[(pos-2347)&4095]*.18
      pos=(pos+1)&4095
      const hallIn=(sendL[i]+sendR[i])*.5+.3*(a+b)
      bass+=.015*(hallIn-bass)
      reverb(hallIn-.91*bass,wet)
      const width=(left[i]-right[i])*.15
      let x=left[i]+width+a+1.38*wet[0],y=right[i]-width+b+1.38*wet[1]
      dcL+=.0025*(x-dcL)
      dcR+=.0025*(y-dcR)
      x=eqL(x-dcL)
      y=eqR(y-dcR)
      const power=(x*x+y*y)*.5
      pressure+=(power-pressure)*(power>pressure?.00052:.000085)
      const master=1.32/(1+pressure*8)**.24
      l[i]=.85*Math.tanh(master*x)
      r[i]=.85*Math.tanh(master*y)
    }
    return [l,r]
  }
}

export function createOrchestra(bytes,loop=true){
  const play=orchestra(openBank(bytes)),mix=stage()
  const parts=orchestration()
  const tracks=Array.from({length:4},()=>new Float32Array(3*Math.max(...lengths)))
  let bar=0
  return ()=>{
    const frames=lengths[bar],step=frames/12
    const [left,right,roomL,roomR]=tracks
    for(const event of parts[bar]){
      play(event,event.length*step/rate,(data,pan,send,delay)=>{
        const start=Math.round(event.time*step+delay*rate)
        const a=Math.sqrt(1-pan),b=Math.sqrt(1+pan)
        for(let i=0;i<data.length;i++){
          const k=start+i,x=data[i]*a,y=data[i]*b
          left[k]+=x
          right[k]+=y
          roomL[k]+=x*send
          roomR[k]+=y*send
        }
      })
    }
    const output=mix(tracks,frames)
    for(const row of tracks){
      row.copyWithin(0,frames)
      row.fill(0,-frames)
    }
    if(!loop&&bar===parts.length-1){
      for(const ch of output)for(let i=0;i<frames;i++)ch[i]*=Math.cos(i/frames*Math.PI*.5)**2
    }
    bar=(bar+1)%(loop?loopBars:parts.length)
    return output
  }
}
