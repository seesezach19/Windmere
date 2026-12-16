import {stops} from './circuit.js'

// Local, opt-in frame pacing readout. Measure actual display callbacks in
// the foreground, including reflection frames. No data leaves the viewer.
export function meter(renderer,run,travel){
  const panel=document.createElement('output')
  panel.id='meter'
  panel.setAttribute('aria-live','off')
  document.body.append(panel)
  const {domElement:canvas,info}=renderer
  info.autoReset=false
  let begin=0,previous=0,visible=run,step=0,totals=[],done=false
  let frames=[],draws=0,tris=0,cpu=0
  let settle=18,idleStart=0,idleFrames=0,baseline=''
  // GPU timer queries are optional. Resolve asynchronously to avoid
  // blocking the command queue or turning a driver wait into CPU time.
  const gl=renderer.getContext()
  const clock=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const queue=[]
  let current=null,gpuTime=0,count=0
  function measure(now){
    if(!visible||document.hidden||done||!now)return true
    if(run&&!baseline){
      // Ignore initial upload, shader compilation and the first compositor swap.
      if(settle-- > 0)return false
      if(!idleStart){idleStart=now;return false}
      if(now-idleStart<1550){idleFrames++;return false}
      baseline='Idle refresh   '+(1000*(idleFrames+1)/(now-idleStart)).toFixed(1)+' Hz'
      panel.textContent=baseline+'\nWarming up…'
    }
    if(!clock)return true
    const invalid=gl.getParameter(clock.GPU_DISJOINT_EXT)
    while(queue.length&&(invalid||gl.getQueryParameter(queue[0],gl.QUERY_RESULT_AVAILABLE))){
      const q=queue.shift()
      if(!invalid&&begin&&(!run||now-begin>1250)){
        gpuTime+=gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6
        count++
      }
      gl.deleteQuery(q)
    }
    if(queue.length<6){
      current=gl.createQuery()
      gl.beginQuery(clock.TIME_ELAPSED_EXT,current)
    }
    return true
  }
  function reset(){
    begin=previous=draws=tris=cpu=0
    frames.length=gpuTime=count=0
  }
  function toggle(){
    visible=!visible
    panel.hidden=!visible
    run=false
    totals=[]
    baseline=''
    done=false
    panel.textContent='Sampling…'
    reset()
  }
  if(run){
    panel.textContent='Measuring idle refresh…'
    travel(stops[0].s)
  }else panel.hidden=true
  document.addEventListener('visibilitychange',()=>{settle=18;idleStart=idleFrames=0;reset()})
  return {toggle,measure,sample(now,start){
    if(current){
      gl.endQuery(clock.TIME_ELAPSED_EXT)
      queue.push(current)
      current=null
    }
    const stats=info.render
    if(visible&&!document.hidden&&now&&!done){
      if(!begin)begin=now
      const elapsed=now-begin
      if(previous&&(!run||previous-begin>1250)){
        frames.push(now-previous)
        draws+=stats.calls
        tris+=stats.triangles
        cpu+=performance.now()-start
      }
      previous=now
      if(frames.length&&elapsed>(run?4500:1300)){
        const n=frames.length,sum=frames.reduce((a,b)=>a+b,0)
        const p95=frames.sort((a,b)=>a-b)[Math.ceil(.95*n)-1]
        const fps=(n*1000/sum).toFixed(1)
        const title=canvas.width+' × '+canvas.height+'   ·   '+fps+' FPS'
        const details='p95 '+p95.toFixed(1)+' ms   ·   CPU '+(cpu/n).toFixed(1)+' ms\n'+
          Math.round(draws/n)+' draws   ·   '+(tris/n/1e6).toFixed(2)+' M triangles'
        if(run){
          totals.push(stops[step].name+'   '+fps+' FPS   '+p95.toFixed(1)+' ms'+(count?'   GPU '+(gpuTime/count).toFixed(1)+' ms':''))
          if(++step===stops.length)done=true
          else travel(stops[step].s)
        }
        const gpu=count?'GPU '+(gpuTime/count).toFixed(1)+' ms':''
        panel.textContent=[title,details,gpu,baseline,...totals].filter(Boolean).join('\n')
        reset()
      }
    }
    info.reset()
  }}
}
