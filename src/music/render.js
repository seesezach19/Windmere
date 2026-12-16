import {score,loopBars,concertBars} from './score.js'
import {perform,rate,beatFrames} from './instruments.js'

export {rate,concertBars}
export const barFrames=4*beatFrames

// Eight unequal paths with a lossless reflection matrix, gentle high
// frequency absorption and a little motion to keep chords from ringing.
export function hall(feedback=.876){
  const paths=[1553,1879,2039,2203,2521,2801,3083,3329]
  const delays=paths.map(n=>new Float32Array(n+64))
  const taps=new Float32Array(8), pos=new Int32Array(8)
  const diffuse=[211,337,569,859].map(n=>new Float32Array(n))
  const cursor=new Int32Array(4)
  let time=0
  const offsets=new Float32Array(8)
  return (input,wet)=>{
    for(let j=0;j<4;j++){
      const buf=diffuse[j],p=cursor[j]
      const y=buf[p]-.63*input
      buf[p]=input+.63*y
      input=y
      cursor[j]=(p+1)%buf.length
    }
    if((time++&15)===0){
      for(let j=0;j<8;j++)offsets[j]=32+21*Math.sin(time*(.000051+j*.000008)+j*1.8)
    }
    let sum=0
    for(let j=0;j<8;j++){
      const buf=delays[j],offset=pos[j]+offsets[j],k=offset|0
      const a=buf[k%buf.length],b=buf[(k+1)%buf.length]
      taps[j]+=.61*(a+(b-a)*(offset-k)-taps[j])
      sum+=taps[j]
    }
    for(let j=0;j<8;j++){
      const buf=delays[j],p=pos[j]
      buf[p]=input*.35+feedback*(taps[j]-sum*.25)
      pos[j]=(p+1)%buf.length
    }
    wet[0]=.5*(taps[0]+taps[2]-taps[4]-taps[6])
    wet[1]=.5*(taps[1]-taps[3]+taps[5]-taps[7])
  }
}

function mixer(){
  const reverb=hall(),wet=new Float32Array(2)
  const echo=new Float32Array(beatFrames*1.5)
  let index=0,lo=0,hi=0,energy=0,bodyL=0,bodyR=0
  let lastL=0,lastR=0
  return ([left,right,room,send],l,r)=>{
    for(let i=0;i<barFrames;i++){
      const near=echo[(index+echo.length/2)%echo.length],far=echo[index]
      lo+=.49*(send[i]+.32*far-lo)
      hi+=.032*(lo-hi)
      echo[index]=lo-hi
      index=(index+1)%echo.length
      reverb(room[i]+.42*(near+far),wet)
      const a=left[i]+.62*near+.08*far+wet[0]*1.1
      const b=right[i]+.07*near+.48*far+wet[1]*1.1
      const power=(a*a+b*b)*.5
      energy+=(power-energy)*(power>energy?.00068:.000115)
      const gain=1.6/(1+energy*17)**.32
      const spread=(a-b)*.145
      // Give the hammer attacks and bow noise a little more presence.
      bodyL+=.31*(a-bodyL)
      bodyR+=.31*(b-bodyR)
      // Round off the fastest snare transients and leave headroom for
      // reconstruction between samples, including after MP3 encoding.
      const satL=.84*Math.tanh(gain*(a+spread+.32*(a-bodyL)))
      const satR=.84*Math.tanh(gain*(b-spread+.32*(b-bodyR)))
      l[i]=.82*satL+.18*lastL
      r[i]=.82*satR+.18*lastR
      lastL=satL
      lastR=satR
    }
  }
}

// Render a bar ahead of playback, keeping note releases and all effect
// state alive across the loop. The browser and WAV export share this path.
export function createRenderer(loop=true){
  const bars=Array.from({length:loop?loopBars:concertBars},()=>[])
  for(const event of score())bars[Math.floor(event.beat/4)]?.push(event)
  const tracks=Array.from({length:4},()=>new Float32Array(4*barFrames))
  const mix=mixer()
  let bar=0
  return function nextBar(){
    const [left,right,room,send]=tracks
    for(const event of bars[bar]){
      const offset=Math.round((event.beat-bar*4)*beatFrames)
      perform(event,(data,pan,level,space,delay)=>{
        const a=Math.sqrt(1-pan),b=Math.sqrt(1+pan)
        for(let i=0;i<data.length;i++){
          const s=data[i]*level,k=i+offset
          left[k]+=s*a
          right[k]+=s*b
          room[k]+=s*space
          send[k]+=s*delay
        }
      })
    }
    const l=new Float32Array(barFrames), r=new Float32Array(barFrames)
    mix(tracks,l,r)
    for(const channel of tracks){
      channel.copyWithin(0,barFrames)
      channel.fill(0,-barFrames)
    }
    if(!loop&&bar===concertBars-1){
      for(let i=0;i<barFrames;i++){
        const fade=Math.cos(i/barFrames*Math.PI*.5)**2
        l[i]*=fade
        r[i]*=fade
      }
    }
    bar=(bar+1)%bars.length
    return [l,r]
  }
}
