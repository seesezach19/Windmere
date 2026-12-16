// Inlined so the loading bar and audio respond while Three.js downloads.
;(()=>{
  const byId=id=>document.getElementById(id)
  const curtain=byId('curtain'),game=byId('game'),meter=curtain.querySelector('.track')
  const Context=window.AudioContext||window.webkitAudioContext
  const music=byId('soundtrack'),speaker=byId('ambience')
  let enabled=!!Context,source,mixer,preview,failed=false
  if(!Context)speaker.hidden=true
  function setSound(on){
    enabled=on
    speaker.setAttribute('aria-pressed',String(on))
    speaker.title=(on?'Mute':'Enable')+' ambience and piano (M)'
  }
  function startSound(){
    if(!enabled||!Context)return
    try{
      source??=new Context().createMediaElementSource(music)
      if(mixer)mixer(source,true)
      else{
        // Keep the piano audible on slow connections until the spatial
        // mixer is ready. An unconnected media source can stall at zero.
        if(!preview){
          preview=source.context.createGain()
          preview.gain.value=.2
          source.connect(preview).connect(source.context.destination)
        }
        source.context.resume().catch(()=>{})
        music.play().catch(()=>{})
      }
    }catch{setSound(false)}
  }
  function stopListening(){
    removeEventListener('pointerup',unlock,true)
    removeEventListener('keydown',unlock,true)
  }
  function unlock(e){
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.key==='Escape'||e.code==='KeyM'||speaker.contains(e.target))return
    stopListening()
    startSound()
  }
  if(enabled){
    addEventListener('pointerup',unlock,true)
    addEventListener('keydown',unlock,true)
  }
  speaker.onclick=()=>{
    stopListening()
    setSound(!enabled)
    if(enabled)startSound()
    else if(mixer)mixer(source,false)
    else if(source){
      music.pause()
      source.context.suspend().catch(()=>{})
    }
  }
  // Keep shortcuts from opening game panels while the scene is still inert.
  function loadingKey(e){
    e.stopPropagation()
    if(e.code==='KeyM'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!failed&&Context)speaker.click()
  }
  addEventListener('keydown',loadingKey,true)
  function progress(value,text){
    if(failed)return
    meter.setAttribute('aria-valuenow',String(value))
    meter.setAttribute('aria-valuetext',text+' '+value+'%')
    meter.style.setProperty('--value',value+'%')
  }
  byId('retry').onclick=()=>location.reload()
  function fail(message){
    failed=true
    stopListening()
    if(enabled&&source)speaker.click()
    meter.hidden=true
    curtain.querySelector('.failure p').textContent=message
    curtain.querySelector('.failure').hidden=false
    byId('retry').focus()
  }
  const module=document.querySelector('script[type="module"][src]')
  module?.addEventListener('error',()=>fail('Windmere couldn’t download. Check your connection and try again.'))
  curtain.entry={
    progress,
    bindSound(handler){
      mixer=handler
      if(source)mixer(source,enabled)
      if(preview){
        preview.gain.setTargetAtTime(0,source.context.currentTime,.18)
        setTimeout(()=>{source.disconnect(preview);preview.disconnect();preview=null},1000)
      }
    },
    mute(){setSound(false)},
    // Let the progress indicator paint and process input between CPU-heavy stages.
    async stage(value,text){
      progress(value,text)
      await new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)))
    },
    reveal(){
      removeEventListener('keydown',loadingKey,true)
      game.inert=false
      curtain.inert=true
      curtain.classList.add('departing')
      byId('model').focus({preventScroll:true})
      setTimeout(()=>curtain.remove(),300)
    },
    fail
  }
})()
