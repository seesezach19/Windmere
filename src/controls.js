import * as T from 'three'
import { floorAt,stair } from './towerPlan.js'
import { navigation,views } from './walk.js'
import { soundscape } from './sound.js'

export function controls(camera,windows,blocks){
  const $=s=>document.querySelector(s)
  const canvas=$('canvas'),menu=$('dialog'),coarse=matchMedia('(pointer:coarse)').matches
  const audio=soundscape()
  const nav=navigation(blocks,windows)
  const keys=new Set()
  const pos={x:0,z:0,upstairs:false}
  let orbit=false,range=32,targetRange=32
  const stick=new T.Vector2()
  let yaw,pitch,targetYaw,targetPitch,step=0,walkAmount=0
  let drag=null,stickId=null,playing=false,active=null,locked=false,grace=0
  let speed=2,soundSelected=false,level=0,prior=.55
  const action=$('#action')
  const guide=$('#guide')
  const full=$('#full')

  function place(key){
    const view=Object.hasOwn(views,key)?views[key]:views.room
    orbit=key==='castle'
    document.body.classList.toggle('orbit',orbit)
    pos.upstairs=Boolean(view[4])
    const current=orbit?'castle':key==='stacks'?'library':key==='window'?'room':key
    const places={library:'Tower Library',room:'Living Room',fire:'The Hearth',stairs:'Staircase',balcony:'The Ashen Vale',castle:'The Walking Castle'}
    $('.brand small').textContent=places[current]||'The Ashen Vale'
    for(const button of menu.querySelectorAll('[data-place]')){
      button.setAttribute('aria-pressed',String(button.dataset.place===current))
    }
    $('#explore span').textContent=orbit?'Orbit the castle':(coarse?'Tap':'Click')+' to explore'
    $('#guide .strip').hidden=orbit
    $('#orbitGuide').hidden=!orbit
    $('#dot').hidden=orbit||!locked
    if(orbit){
      yaw=targetYaw=.618
      pitch=targetPitch=.107
      range=targetRange=T.MathUtils.clamp(innerWidth/innerHeight*18.6+4,27,33)
      return
    }
    pos.x=view[0]
    pos.z=view[1]
    const portrait=view===views.room&&innerWidth/innerHeight<.76
    yaw=targetYaw=portrait?.732:view[2]
    pitch=targetPitch=view[3]
  }
  place(new URLSearchParams(location.search).get('view')||'library')
  function setVolume(v){
    soundSelected=true
    level=v
    if(v>0)prior=v
    $('#sound').setAttribute('aria-pressed',String(v>0))
    $('#volume').value=Math.round(v*100)
    $('#volumeLabel').value=v?Math.round(v*100)+'%':'Off'
    audio.volume(v)
  }
  $('#volume').oninput=e=>setVolume(Number(e.target.value)/100)
  $('#sound').onclick=()=>setVolume(level?0:prior)
  $('#pace').oninput=()=>$('#paceLabel').value=$('#pace').value+'×'
  $('#motion').oninput=()=>$('#motionLabel').value=$('#motion').value+'%'
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('#motion').value=0
    $('#motion').oninput()
  }
  if(!document.fullscreenEnabled)full.hidden=true
  full.onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{full.hidden=true}
  }
  document.onfullscreenchange=()=>full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')

  function begin(lock){
    if(!playing){
      playing=true
      $('#start').hidden=true
      guide.hidden=coarse
      grace=performance.now()+4700
      if(!soundSelected)setVolume(.55)
    }
    canvas.focus({preventScroll:true})
    document.body.classList.add('dragging')
    if(lock&&!coarse&&!locked){
      try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
    }
  }
  canvas.addEventListener('wheel',e=>{
    if(!orbit||menu.open)return
    e.preventDefault()
    targetRange=T.MathUtils.clamp(targetRange+e.deltaY*.018,16,43)
  },{passive:false})
  $('#explore').onclick=()=>begin(true)
  function resetInput(){
    keys.clear()
    stick.set(0,0)
    $('#stick i').style.transform=''
    stickId=null
    drag=null
  }
  function showMenu(){
    resetInput()
    if(locked)document.exitPointerLock()
    guide.hidden=true
    if(!menu.open)menu.showModal()
  }
  function closeMenu(resume){
    menu.close()
    if(resume)begin(true)
    else canvas.focus({preventScroll:true})
  }
  for(const el of document.querySelectorAll('[data-place]'))el.onclick=()=>{
    place(el.dataset.place)
    closeMenu(playing)
  }
  $('#menu').onclick=showMenu
  $('#close').onclick=()=>closeMenu(false)
  $('#resume').onclick=()=>closeMenu(true)
  menu.oncancel=()=>{resetInput()}
  document.addEventListener('pointerlockchange',()=>{
    const had=locked
    locked=document.pointerLockElement===canvas
    document.body.classList.toggle('playing',locked)
    $('#dot').hidden=orbit||!locked
    if(had&&!locked)showMenu()
  })
  function interact(){
    if(!active)return
    active.target=1-active.target
    audio.latch()
  }
  $('#window').onclick=interact
  const movement=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
  window.addEventListener('keydown',e=>{
    if(menu.open||e.altKey||e.ctrlKey||e.metaKey)return
    if(movement.includes(e.code)){
      e.preventDefault()
      if(!playing)begin(false)
    }
    keys.add(e.code)
    if(e.repeat)return
    if(e.code==='KeyE')interact()
    if(e.code==='Escape'&&!locked){e.preventDefault();showMenu()}
    if(e.code==='KeyF')full.click()
    if(e.code==='KeyM')$('#sound').click()
    if(e.code==='KeyR')place('room')
    if(e.code==='KeyL')place('library')
    if(e.code==='KeyC')place('castle')
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',resetInput)
  function look(dx,dy,factor){
    targetYaw-=dx*factor
    targetPitch=T.MathUtils.clamp(targetPitch-dy*factor,-1.435,1.435)
  }
  document.addEventListener('mousemove',e=>{
    if(locked&&!menu.open)look(e.movementX,e.movementY,.00225)
  })
  canvas.onpointerdown=e=>{
    if(locked){if(e.button===0)interact();return}
    if(menu.open||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
    canvas.setPointerCapture(e.pointerId)
    if(e.pointerType==='touch')begin(false)
  }
  canvas.onpointermove=e=>{
    if(locked||drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<3)return
    if(!drag.moved)begin(false)
    drag.x=e.clientX
    drag.y=e.clientY
    drag.moved=true
    look(dx,dy,e.pointerType==='touch'?.005:.0035)
  }
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved&&e.pointerType!=='touch')begin(true)
    drag=null
  }
  canvas.onpointercancel=()=>{drag=null}
  const joystick=$('#stick')
  joystick.onpointerdown=e=>{
    joystick.setPointerCapture(e.pointerId)
    stickId=e.pointerId
    joystick.onpointermove(e)
  }
  joystick.onpointermove=e=>{
    if(stickId!==e.pointerId)return
    const b=joystick.getBoundingClientRect()
    stick.set(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2).divideScalar(36).clampLength(0,1)
    $('#stick i').style.transform='translate('+stick.x*30+'px,'+stick.y*30+'px)'
  }
  joystick.onpointerup=joystick.onpointercancel=e=>{
    if(e.pointerId===stickId)resetInput()
  }

  return {
    speed:()=>speed,
    exterior:()=>orbit,
    upstairs:()=>pos.upstairs,
    gallery:()=>pos.z>3.4,
    update(t,d,dt,root){
      speed=T.MathUtils.damp(speed,2*Number($('#pace').value),4,dt)
      if(speed<.01)speed=0
      const motion=Number($('#motion').value)/100
      const down=k=>Number(keys.has(k))
      targetYaw+=dt*(down('ArrowLeft')-down('ArrowRight'))*1.9
      targetPitch=T.MathUtils.clamp(targetPitch+dt*(down('ArrowUp')-down('ArrowDown'))*1.26,-1.435,1.435)
      if(orbit){
        targetYaw+=dt*(down('KeyA')-down('KeyD')-stick.x)*1.23
        targetPitch=T.MathUtils.clamp(targetPitch,-.143,1.18)
        targetRange=T.MathUtils.clamp(targetRange+dt*(down('KeyS')-down('KeyW')+stick.y)*10,16,43)
      }
      yaw=T.MathUtils.damp(yaw,targetYaw,24,dt)
      pitch=T.MathUtils.damp(pitch,targetPitch,24,dt)
      if(orbit){
        active=null
        action.hidden=true
        if(performance.now()>grace)guide.hidden=true
        range=T.MathUtils.damp(range,targetRange,10,dt)
        const r=range*Math.cos(pitch)
        camera.position.set(r*Math.sin(yaw),4.7+range*Math.sin(pitch),.18-r*Math.cos(yaw))
        camera.lookAt(0,4.7,.18)
        audio.update(t,d,speed,step,1,0,0)
        return
      }
      const forward=down('KeyW')-down('KeyS')-stick.y
      const side=down('KeyD')-down('KeyA')+stick.x
      const stride=dt*((down('ShiftLeft')||down('ShiftRight'))?3.44:1.92)/Math.max(1,Math.hypot(side,forward))
      const ox=pos.x,oz=pos.z
      const turn=nav.travel(pos,yaw,forward*stride,side*stride)
      yaw+=turn
      targetYaw+=turn
      const walked=Math.hypot(pos.x-ox,pos.z-oz)
      step+=walked/.72
      walkAmount=T.MathUtils.damp(walkAmount,walked>0?1:0,9,dt)
      const roll=root.rotation.z
      const bob=.023*Math.sin(step*Math.PI*2)*walkAmount
      const height=floorAt(pos)
      camera.position.set(pos.x,1.56+height+root.position.y+roll*pos.x+motion*(bob+.013*Math.sin(d*4.189)),pos.z)
      camera.rotation.set(pitch+motion*.003*Math.cos(d*2.095),yaw,roll+motion*(.006*Math.sin(step*Math.PI)*walkAmount+.005*Math.sin(d*2.094)),'YXZ')
      const out=pos.z>=stair.z?.7:pos.upstairs?0:T.MathUtils.smoothstep(-pos.z,3.34,4.87)
      const fire=pos.upstairs?0:1/(1+.17*((pos.x+3.3)**2+(pos.z+1.55)**2))
      active=null
      let opening=0
      for(const win of windows){
        if(Boolean(win.upper)!==pos.upstairs||pos.z>=stair.z)continue
        const dx=pos.x-win.pos.x,dz=pos.z-win.pos.z
        const dist=Math.hypot(dx,dz)
        const facing=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(dist,.001)
        if((pos.upstairs||pos.z>-4)&&dist<Math.max(1.62,win.r+.6)&&facing>.45&&Math.abs(pitch)<1.25)active=win
        opening+=win.open/(1+dist*.78)
      }
      audio.update(t,d,speed,step,out,fire,opening)
      const show=Boolean(active)&&!menu.open&&playing
      if(action.hidden===show)action.hidden=!show
      if(show){
        const label=active.target?'Close window':'Open window'
        if($('#window span').textContent!==label)$('#window span').textContent=label
      }
      if((show||performance.now()>grace)&&!guide.hidden)guide.hidden=true
    }
  }
}
