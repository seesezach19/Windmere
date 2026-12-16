import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {group,pi,half,sin,cos} from '../../keep/studio.js'
import {stand,move,route} from './plan.js'
import {valley} from './valley.js'
import {floors} from './joinery.js'
import {hall} from './hall.js'
import {wings} from './rooms.js'
import {lamps} from './lamplight.js'
import {tracery} from './silhouette.js'
import {pools,finish,motes} from './golden-hour.js'
import {lower,ground} from './rowan.js'

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const params=new URLSearchParams(location.search),plate=params.has('plate')
import {stops} from './stops.js'
const scene=new T.Scene(),forms=group(scene,'Orrery House'),front=group(forms,'South walls'),roof=group(forms,'Roofs')
const trim=group(scene,'Gables'),outlook=group(scene,'The valley')
const tick=[],keys=new Set()
const cam=new T.PerspectiveCamera(73,1,.045,480),orbit=new T.OrthographicCamera(-39,39,39,-39,.1,440)
let paint,lighting,resetLights=true,renderer,controls,mode,base,p,yaw,pitch,walking=false,index=0,pointer,stick=[0,0],dirty=true,t=0,prev=0,shown='',eyeY,sky,key,fill
function init(){
  renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:plate})
  renderer.setPixelRatio(plate?1:Math.min(1.65,devicePixelRatio))
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.04
  paint=finish(renderer)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  // A soft contact shadow grounds the posed undercarriage in the exterior elevation.
  const patch=document.createElement('canvas')
  patch.width=patch.height=192
  const ctx=patch.getContext('2d'),shade=ctx.createRadialGradient(96,96,0,96,96,96)
  shade.addColorStop(0,'#4a2418a3');shade.addColorStop(.64,'#4a241857');shade.addColorStop(1,'#4a241800')
  ctx.fillStyle=shade;ctx.fillRect(0,0,192,192)
  const shadow=new T.Mesh(new T.PlaneGeometry(66,48),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(patch),toneMapped:false}))
  shadow.name='Contact shadow';shadow.rotation.x=-half;shadow.position.y=ground-.03;scene.add(shadow)
  const studio=document.createElement('canvas')
  studio.width=1024;studio.height=768
  const sctx=studio.getContext('2d'),grad=sctx.createRadialGradient(536,524,12,512,396,729)
  grad.addColorStop(0,'#3b4a66');grad.addColorStop(.62,'#213047');grad.addColorStop(1,'#0f1520')
  sctx.fillStyle=grad;sctx.fillRect(0,0,1024,768)
  scene.userData.background=new T.CanvasTexture(studio)
  scene.userData.background.colorSpace=T.SRGBColorSpace
  sky=new T.HemisphereLight(0xfff2df,0xffd095,1)
  key=new T.DirectionalLight(0xffdfa8,4.75)
  key.castShadow=true
  key.shadow.mapSize.setScalar(3072)
  key.shadow.normalBias=.034;key.shadow.bias=-.00016
  fill=new T.DirectionalLight(0xffefd5,1.05)
  fill.position.set(5,7,3)
  scene.add(sky,key,key.target,fill)
  const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment()
  scene.environment=pm.fromScene(env,.05).texture;scene.environmentIntensity=.34
  pm.dispose();env.dispose()
  floors(forms);hall(forms,front,roof,tick);wings(forms,front,roof,tick)
  lighting=pools(forms)
  tick.push(motes(outlook))
  tracery(trim,tick)
  lamps(trim)
  base=lower(tick,forms);scene.add(base)
  for(const part of [forms,trim,base])part.traverse(o=>{if(o.material?.transparent)o.castShadow=false})
  const rim=new T.DirectionalLight(0xc5dcff,2.14)
  rim.position.set(-32,24,-52);rim.name='Cool rim';scene.add(rim)
  valley(outlook)
  controls=new OrbitControls(orbit,canvas)
  controls.minZoom=.56;controls.maxZoom=5
  controls.maxPolarAngle=pi*.57
  controls.addEventListener('change',()=>dirty=true)
  for(const [i,[name,x,z,y]] of stops.entries()){
    if(!stand(x,z,y))throw Error('Unreachable stop '+name)
    $('rooms').add(new Option(name,i))
  }
  $('rooms').add(new Option('Go to room…',''))
  $('rooms').onchange=()=>{if($('rooms').value!=='')jump(Number($('rooms').value))}
  for(const btn of document.querySelectorAll('[data-mode]'))btn.onclick=()=>{tour(false);switchMode(btn.dataset.mode)}
  $('tour').onclick=()=>tour(!walking)
  bind()
  jump(Number(params.get('room')||0))
  if(!params.has('room')&&params.get('mode')!=='walk')switchMode(['section','lookout'].includes(params.get('mode'))?params.get('mode'):'outside')
  if(plate)document.body.classList.add('clean')
  $('loading').hidden=true
  requestAnimationFrame(frame)
}
function resize(){
  const aspect=innerWidth/innerHeight
  renderer.setSize(innerWidth,innerHeight,false)
  cam.aspect=aspect;cam.fov=aspect<1?84:71;cam.updateProjectionMatrix()
  const h=(mode==='section'?Math.max(42,65/aspect)
    :mode==='lookout'?Math.max(plate?24.8:28.1,43/aspect)
    :Math.max(plate?60.8:65.7,71/aspect))/2
  Object.assign(orbit,{left:-h*aspect,right:h*aspect,top:h,bottom:-h})
  orbit.updateProjectionMatrix()
  dirty=true
}
function switchMode(next){
  mode=next
  const walk=mode==='walk',section=mode==='section',lookout=mode==='lookout',exterior=lookout||mode==='outside'
  base.visible=!section
  scene.getObjectByName('Contact shadow').visible=exterior
  front.visible=roof.visible=!section
  trim.visible=!section&&trim.children.length>0
  trim.getObjectByName('Evening lamplight').visible=exterior
  outlook.visible=walk
  scene.background=section?new T.Color(0x263045):scene.userData.background
  scene.getObjectByName('Cool rim').visible=!walk&&!section
  controls.enabled=!walk
  if(!walk){
    controls.target.set(1.35,section?14:7.46,0)
    orbit.position.set(section?14:57,section?45:14.92,135)
    if(lookout){
      controls.target.set(10,-9.4,.32)
      orbit.position.set(142,-7,17)
    }
    orbit.zoom=1
    controls.update()
  }
  resetLights=true
  scene.environmentIntensity=walk?.184:.34
  sky.color.set(walk?0xddedff:0xfff2df)
  sky.groundColor.set(walk?0xe59d70:0xffd095)
  sky.intensity=walk?.384:section?1.28:.76
  fill.intensity=walk?.158:section?1.5:.69
  key.color.set(walk?0xffdfa8:0xffe4c7)
  key.intensity=walk?6.15:3.51
  key.position.set(walk?-34:-43,walk?45:63,walk?-58:74)
  key.target.position.set(0,walk?6:7,0)
  const rad=walk?29:46
  Object.assign(key.shadow.camera,{left:-rad,right:rad,top:rad,bottom:-rad,far:206,near:.1})
  key.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.needsUpdate=true
  $('pad').hidden=!walk
  $('levels').hidden=!walk
  $('hint').textContent=walk?'WASD to walk  ·  Drag to look  ·  R to return':'Drag to orbit  ·  Scroll to zoom  ·  Right-drag to pan'
  for(const btn of document.querySelectorAll('[data-mode]'))btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode))
  shown='';resize()
}
function jump(n){
  tour(false)
  const [,x,z,y,A,P]=stops[n]
  p=stand(x,z,y);eyeY=p.y;yaw=A;pitch=P;resetLights=true
  if(mode!=='walk')switchMode('walk')
  dirty=true
}
function tour(on){
  if(on){
    jump(0)
    p=stand(...route[0],0);eyeY=p.y
    index=1
  }
  walking=on
  $('tour').textContent=on?'Ⅱ  Take control':'▷  Guided walk'
  $('tour').setAttribute('aria-pressed',String(on))
}
function bind(){
  addEventListener('resize',resize)
  addEventListener('blur',()=>{keys.clear();stick=[0,0]})
  addEventListener('keydown',evt=>{
    if(evt.ctrlKey||evt.altKey||evt.metaKey)return
    const v=evt.key.toLowerCase()
    if(v==='r'&&!evt.repeat)jump(0)
    if(v==='h')document.body.classList.toggle('clean')
    if(v==='escape'){document.body.classList.remove('clean');tour(false)}
    if(['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(v)){
      if(evt.target===$('rooms')&&v.startsWith('arrow'))return
      tour(false);keys.add(v);evt.preventDefault()
    }
  })
  addEventListener('keyup',evt=>keys.delete(evt.key.toLowerCase()))
  canvas.onpointerdown=evt=>{
    if(mode!=='walk')return
    tour(false);canvas.setPointerCapture(evt.pointerId)
    pointer=[evt.clientX,evt.clientY,evt.pointerId]
  }
  canvas.onpointermove=evt=>{
    if(pointer?.[2]!==evt.pointerId)return
    yaw-=(evt.clientX-pointer[0])*.004;pitch+= (evt.clientY-pointer[1])*.004
    pitch=T.MathUtils.clamp(pitch,-1.51,1.51)
    pointer=[evt.clientX,evt.clientY,evt.pointerId];dirty=true
  }
  canvas.onlostpointercapture=()=>pointer=null
  const pad=$('pad')
  pad.onpointerdown=evt=>{tour(false);pad.setPointerCapture(evt.pointerId);pad.onpointermove(evt)}
  pad.onpointermove=evt=>{
    if(!pad.hasPointerCapture(evt.pointerId))return
    const rect=pad.getBoundingClientRect(),u=evt.clientX-rect.left-52,v=evt.clientY-rect.top-52
    const R=Math.max(31,Math.hypot(u,v));stick=[u/R,-v/R]
    $('stick').style.transform='translate('+u*31/R+'px,'+v*31/R+'px)'
  }
  pad.onlostpointercapture=()=>{stick=[0,0];$('stick').style.transform=''}
}
function update(dt){
  if(walking){
    const [x,z]=route[index],u=x-p.x,v=z-p.z,L=Math.hypot(u,v)
    if(L<.001){if(++index>=route.length)tour(false);return}
    // Look into the next bay as we reach it. Feet still follow each
    // measured run, so the camera never cuts across a newel or stairwell.
    const angle=Math.atan2(u,-v)
    let aim=angle
    if(L<1.38&&index+1<route.length){
      const [X,Z]=route[index+1],bend=Math.atan2(X-x,z-Z)-angle
      aim+=Math.atan2(sin(bend),cos(bend))*.53*(1-T.MathUtils.smoothstep(L,.12,1.38))
    }
    const turn=aim-yaw
    yaw+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-5.7*dt))
    const factor=Math.min(1,dt*2.98/L*Math.max(.053,cos(angle-yaw)))
    const next=move(p,u*factor,v*factor)
    const slope=(next.y-p.y)/Math.max(.001,L*factor)
    pitch+=(T.MathUtils.clamp(slope*.71,-.56,.35)+.021-pitch)*(1-Math.exp(-4.5*dt))
    p=next
  }else{
    const held=(...v)=>+v.some(k=>keys.has(k))
    const forward=held('w','arrowup')-held('s','arrowdown')+stick[1],side=held('d')-held('a')+stick[0]
    const step=(keys.has('shift')?6.7:3.91)*dt/Math.max(1,Math.hypot(forward,side))
    yaw+=(held('arrowright')-held('arrowleft'))*dt*1.93
    if(forward||side)p=move(p,(forward*sin(yaw)+side*cos(yaw))*step,(side*sin(yaw)-forward*cos(yaw))*step)
  }
  // Let the eye settle as the player's feet meet a landing.
  eyeY+=(p.y-eyeY)*(1-Math.exp(-15*dt))
  cam.position.set(p.x,eyeY+1.65,p.z)
  cam.rotation.set(pitch,-yaw,0,'YXZ')
}
function frame(now){
  const dt=Math.min(.095,(now-prev)*.001)
  prev=now
  if(mode==='walk')update(dt)
  const name=mode==='walk'?p.name:mode==='outside'?'The Wandering Keep':mode==='lookout'?'Rowan’s Lookout':'The High Arch'
  if(name!==shown){
    shown=name;$('place').textContent=name
    const i=stops.findIndex(q=>q[0]===name)
    $('rooms').value=mode==='walk'&&i>=0?String(i):''
  }
  $('levels').textContent=(p.y>=0?'+':'')+p.y.toFixed(1)+' m'
  if(!plate||dirty||walking||keys.size||stick[0]||stick[1]){
    if(!plate)t+=dt
    for(const fn of tick)fn(t)
    lighting(cam,mode==='walk',dt,resetLights);resetLights=false
    paint(scene,mode==='walk'?cam:orbit)
    dirty=false;document.body.dataset.ready=mode
  }
  requestAnimationFrame(frame)
}
try{init()}catch(err){console.error(err);$('loading').hidden=false;$('status').textContent=err.message;throw err}

