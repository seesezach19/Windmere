import workerURL from './worker.js?worker&url'
import players from './orchestra/players.bin?url'
import {title} from './orchestra/score.js'

// Start only on a gesture. The worker stays three bars ahead, independent
// of frame rate. Suspending the audio clock preserves the exact playhead.
export function soundtrack(button,skip){
  const titles=[title,'Where the Lanterns Go']
  let context,gain,worker,fadeTimer,loading
  let playing=false,track=0
  function label(name){
    button.setAttribute('aria-pressed',String(playing))
    button.setAttribute('aria-label',name)
    button.title=name+' (M) · '+titles[track]
    skip.title='Play '+titles[1-track]+' (N)'
    skip.setAttribute('aria-label','Play '+titles[1-track])
  }
  function release(){
    loading?.abort()
    worker?.terminate()
    worker=null
    if(!gain)return
    const old=gain
    old.gain.setTargetAtTime(0,context.currentTime,.014)
    setTimeout(()=>old.disconnect(),100)
    gain=null
  }
  function failed(error){
    console.error('Soundtrack unavailable',error)
    clearTimeout(fadeTimer)
    playing=false
    release()
    context?.close()
    context=null
    label('Retry music')
  }
  function start(){
    context??=new AudioContext()
    gain=context.createGain()
    gain.gain.value=0
    gain.connect(context.destination)
    const active=new Worker(workerURL,{type:'module'})
    worker=active
    let until=0
    active.onerror=error=>{if(worker===active)failed(error)}
    const request=()=>{if(worker===active)active.postMessage('bar')}
    active.onmessage=({data:{left,right,rate}})=>{
      if(worker!==active)return
      const buffer=context.createBuffer(2,left.length,rate)
      buffer.copyToChannel(left,0)
      buffer.copyToChannel(right,1)
      const source=context.createBufferSource()
      source.buffer=buffer
      source.connect(gain)
      source.onended=request
      until=Math.max(until,context.currentTime+.035)
      source.start(until)
      until+=buffer.duration
    }
    function queue(bank){
      if(worker!==active)return
      if(bank)active.postMessage(bank,[bank])
      else request()
      request()
      request()
    }
    if(track===1)return queue()
    loading=new AbortController()
    fetch(players,{signal:loading.signal}).then(response=>{
      if(!response.ok)throw new Error('Could not load the orchestra')
      return response.arrayBuffer()
    }).then(queue).catch(error=>{if(worker===active)failed(error)})
  }
  function sync(){
    if(!context)return
    clearTimeout(fadeTimer)
    const audible=playing&&!document.hidden
    gain.gain.setTargetAtTime(audible?.64:0,context.currentTime,.016)
    if(audible)context.resume().catch(failed)
    else if(document.hidden)context.suspend()
    else fadeTimer=setTimeout(()=>context.suspend(),110)
  }
  button.onclick=()=>{
    try{
      if(!worker)start()
      playing=!playing
      label(playing?'Pause music':'Play music')
      sync()
    }catch(error){failed(error)}
  }
  skip.onclick=()=>{
    release()
    playing=false
    track=1-track
    button.click()
  }
  label('Play music')
  document.addEventListener('visibilitychange',sync)
}
