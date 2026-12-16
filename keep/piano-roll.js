// The recording supplies the sound. Only the key and pedal travel come from MIDI.
export function pianoRoll(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const tracks=view.getUint16(10),division=view.getUint16(12)
  if(view.getUint32(0)!==0x4d546864||view.getUint16(8)>1||!division||division&0x8000)
    throw Error('Expected a beat-based MIDI file, format 0 or 1')
  let p=8+view.getUint32(4)
  const events=[]
  function variable(){
    let n=0
    for(let i=0;i<4;i++){
      const b=view.getUint8(p++)
      n=128*n+(b&127)
      if(b<128)return n
    }
    throw Error('Invalid MIDI delta')
  }
  for(let track=0;track<tracks;track++){
    if(view.getUint32(p)!==0x4d54726b)throw Error('Missing piano track')
    const end=p+8+view.getUint32(p+4)
    p+=8
    let tick=0,status=0
    while(p<end){
      tick+=variable()
      if(bytes[p]>=128)status=bytes[p++]
      if(status===255||status===240||status===247){
        const kind=status===255?bytes[p++]:-1,size=variable()
        if(kind===81&&size===3)events.push({tick,tempo:65536*bytes[p]+view.getUint16(p+1)})
        p+=size
        continue
      }
      const type=status>>4,channel=status&15,note=bytes[p++]
      if(type===12||type===13)continue
      const value=bytes[p++]
      if((type===8||type===9)&&note>=21&&note<=108)
        events.push({tick,key:note-21,channel,value:type===8?0:value})
      if(type===11&&note===64)events.push({tick,key:88,channel,value:value>=64?value:0})
    }
    events.push({tick})
  }
  // Convert a shared tempo map once. The damper sustains the strings even
  // after fingers have left the keys, so CC64 has its own lane.
  const lanes=Array.from({length:89},()=>[]),held=new Map()
  let seconds=0,last=0,tempo=500000
  for(const {tick,key,value,channel,tempo:change} of events.sort((a,b)=>a.tick-b.tick)){
    seconds+=(tick-last)*tempo/(division*1e6)
    last=tick
    if(change)tempo=change
    if(key===undefined)continue
    const id=128*channel+key,previous=held.get(id)
    if(previous){
      if(key===88&&value)continue
      previous.end=seconds
      held.delete(id)
    }
    if(value){
      const strike={start:seconds,end:seconds,velocity:value}
      lanes[key].push(strike)
      held.set(id,strike)
    }
  }
  for(const strike of held.values())strike.end=seconds
  return lanes
}

function smooth(u){
  const x=Math.min(1,Math.max(0,u))
  return x*x*(3-2*x)
}

// Evaluate against the audio playhead, including after a seek or dropped frame.
// The hammer reaches the string at note-on. A louder stroke gets there faster.
export function travel(lane,time){
  let lo=0,hi=lane.length
  while(lo<hi){
    const i=(lo+hi)>>1
    if(lane[i].start<=time)lo=i+1
    else hi=i
  }
  const down=lane[lo-1],next=lane[lo]
  if(!next)return down?1-smooth((time-down.end)/.084):0
  const gap=down?next.start-down.start:Infinity
  const attack=next.start-Math.min(.063-.039*next.velocity/127,gap*.36)
  if(time>=attack)return smooth((time-attack)/(next.start-attack))
  if(!down)return 0
  const release=Math.min(down.end,attack-Math.min(.047,gap*.35))
  return 1-smooth((time-release)/Math.min(.084,attack-release))
}
