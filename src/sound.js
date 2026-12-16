// A small procedural soundscape. Audio is created only after a user gesture.
export function soundscape() {
  let ac,bus,noise,wind,breeze,hearth,drone,lastBeat=-1,lastStep=0
  let nextPop=0,nextBird=3,nextBell=6,enabled=false
  const rnd=Math.random
  function gainNode(gain,to) {
    const g=ac.createGain()
    g.gain.value=gain
    g.connect(to)
    return g
  }
  function filter(type,hz,q,to) {
    const f=ac.createBiquadFilter()
    f.type=type
    f.frequency.value=hz
    f.Q.value=q
    f.connect(to)
    return f
  }
  function loop(hz,q){
    const g=gainNode(0,bus)
    const source=ac.createBufferSource()
    source.loop=true
    source.buffer=noise
    source.connect(filter('lowpass',hz,q,g))
    source.start(0,rnd()*3)
    return g.gain
  }
  function init(){
    ac=new AudioContext()
    const compressor=ac.createDynamicsCompressor()
    compressor.connect(ac.destination)
    bus=gainNode(0,compressor)
    noise=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate)
    const plane=noise.getChannelData(0)
    for(let i=0;i<plane.length;i++)plane[i]=2*rnd()-1
    wind=loop(284,.86)
    breeze=loop(1580,.4)
    hearth=loop(511,.62)
    const low=gainNode(0,bus)
    const motor=ac.createOscillator()
    motor.type='triangle'
    motor.frequency.value=46
    motor.connect(low)
    motor.start()
    drone=low.gain
  }
  function volume(v) {
    if(v>0&&!ac)init()
    enabled=v>0
    if(!ac)return
    if(enabled&&ac.state==='suspended')ac.resume()
    bus.gain.setTargetAtTime(v,ac.currentTime,.08)
  }
  function note(type,hz,end,gain,duration,delay=0,pan=0){
    const at=ac.currentTime+delay
    const node=type==='noise'?ac.createBufferSource():ac.createOscillator()
    const pos=ac.createStereoPanner()
    pos.pan.value=pan
    pos.connect(bus)
    const env=gainNode(.00001,pos)
    env.gain.exponentialRampToValueAtTime(Math.max(.00002,gain),at+Math.min(.014,duration*.13))
    env.gain.exponentialRampToValueAtTime(.00001,at+duration)
    let freq
    if(type==='noise'){
      const band=filter('bandpass',hz,.7,env)
      node.buffer=noise
      node.connect(band)
      freq=band.frequency
    }else{
      node.type=type
      node.connect(env)
      freq=node.frequency
    }
    freq.setValueAtTime(hz,at)
    freq.exponentialRampToValueAtTime(end,at+duration)
    if(type==='noise')node.start(at,rnd()*3)
    else node.start(at)
    node.stop(at+duration+.01)
  }
  function latch(){
    if(!enabled)return
    note('noise',1530,391,.13,.13)
    note('sine',486,391,.036,.29,.04)
    note('noise',450,131,.08,.48,.16)
  }
  function update(t,distance,speed,step,out,fire,opening){
    if(!enabled)return
    const now=ac.currentTime
    const air=.14+.82*out+.39*opening
    const gust=.78+.14*Math.sin(.77*t)+.12*Math.sin(1.37*t)
    wind.setTargetAtTime(.59*air*gust,now,.27)
    breeze.setTargetAtTime(.066*air*gust,now,.23)
    hearth.setTargetAtTime(.19*fire,now,.22)
    drone.setTargetAtTime(Math.min(1,speed)*(.014+.006*Math.cos(distance*2.1)),now,.14)
    if(now>nextPop){
      nextPop=now+.06+rnd()**2*.49
      note('noise',1140+rnd()*2100,350,.07*fire*(.3+rnd()),.024+rnd()*.098,0,-.28)
    }
    if(now>nextBell){
      nextBell=now+28+24*rnd()
      // The ruined abbey bell and its faint return from the opposite ridge.
      const pan=.72*Math.sin(distance*.018)
      for(const [hz,gain,length] of [[110,.026,8],[220.3,.041,7],[264,.018,5.5],[330,.009,4],[441,.006,3]]){
        note('sine',hz,hz,gain*(.27+.73*air),length,0,pan)
        note('sine',hz,hz,gain*.33*air,length,.61,-pan)
      }
    }
    if(now>nextBird){
      nextBird=now+7+11*rnd()
      const pan=rnd()*1.8-.9
      const base=1670+rnd()*920
      for(let i=0;i<3+rnd()*3;i++){
        const a=base*(.86+.26*rnd())
        note('sine',a,a*(i%2?.76:1.48),air*(.0035+.005*rnd()),.18+rnd()*.16,.16*i+(.04*rnd()),pan)
      }
    }
    const beat=Math.floor(distance/1.5)
    if(lastBeat!==beat&&speed>0){
      const impact=(beat%2?.69:1)*(.7+.38*out)
      const pan=Math.cos(beat*1.57+.52)*.65
      note('sine',104,34,.19*impact,.73,0,pan)
      note('noise',219,81,.6*impact,.38,.015,pan)
      note('noise',826,165,.19*impact,.29,.055,pan)
      note('sine',247,211,.019*impact,.44,.036,pan)
      note('sine',547,515,.009*impact,.34,.067,pan)
      note('noise',1725,408,.053*impact,.62,.16,pan)
    }
    if(Math.floor(step)!==Math.floor(lastStep)){
      note('noise',346,118,.33,.23)
      note('sine',137+rnd()*15,83,.05,.14)
    }
    lastBeat=beat
    lastStep=step
  }
  document.addEventListener('visibilitychange',()=>{
    if(!ac)return
    if(document.hidden)ac.suspend()
    else if(enabled)ac.resume()
  })
  return {volume,latch,update}
}
