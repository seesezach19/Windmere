import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import {buildKeep,houseLighting,speed,loopDistance,vents} from './orrery.js'
import {places,voyager,destinations,destination} from './aboard.js'
import { frame, ease, stops, lap, wrap } from './circuit.js'
import { meter } from './benchmark.js'
import { alpine } from './alpine.js'
import {optics} from './optics.js'
import {firstPerson,chamberLighting} from './walk.js'
import {m,vec} from './studio.js'
import {viewpoints as vistas,surveyCamera,toLake} from './vistas.js'
import {daylight,sundial,presets} from './daylight.js'
import {weatherSystem} from './weather.js'
import {windward} from './breezework.js'
import {batchShadows} from './shadow-batches.js'
import {ambience} from './ambience.js'
import {shelteredRoom} from './acoustics.js'
import {recital} from './recital.js'
import {steam} from './skyworks.js'

const $=id=>document.getElementById(id)
function reflections(renderer,inside=false){
  // A compact high dynamic range sky card for the polished metals and glazing.
  const w=256,h=128,data=new Float32Array(w*h*4)
  const sun=vec(33,15,-9).normalize(),d=vec(),c=new T.Color()
  const blue=new T.Color(.18,.39,.88),haze=new T.Color(1.22,1.25,1.48),grass=new T.Color(.22,.24,.095)
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    const a=(i/w-.5)*Math.PI*2,b=(j/h-.5)*Math.PI
    d.set(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b))
    c.copy(haze).lerp(d.y>0?blue:grass,Math.abs(d.y)**.32)
    let glow=12*Math.max(0,d.dot(sun))**156+3*Math.max(0,-d.x)**24
    if(inside){
      // Deep reveals, three pointed windows on each side and the warmer
      // chandelier above. Keep the mullion silhouettes in polished brass.
      const wall=Math.max(.01,Math.abs(d.x)),u=d.z/wall,v=d.y/wall
      const bay=Math.abs(u-Math.round(u/.87)*.87)
      const glass=Math.abs(u)<1.16&&bay<.208&&v>-.34&&v<.64-5*bay*bay
      const daylight=glass&&bay>.012&&Math.abs(v-.13)>.018
      if(daylight)c.multiplyScalar(4.6)
      else c.setRGB(.36,.206,.127).multiplyScalar(.58+.32*Math.cos(16*a))
      glow=(daylight?glow:0)+6*Math.max(0,d.y)**32
      if(Math.abs(d.y-.72)<.052&&Math.cos(10*a)>.67)glow+=14
    }
    data[k++]=c.r+glow;data[k++]=c.g+.95*glow;data[k++]=c.b+.77*glow;data[k++]=1
  }
  const hdr=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
  hdr.mapping=T.EquirectangularReflectionMapping
  hdr.needsUpdate=true
  const gen=new T.PMREMGenerator(renderer)
  const env=gen.fromEquirectangular(hdr)
  gen.dispose();hdr.dispose()
  return env.texture
}
async function start(){
  const entry=$('curtain').entry
  let previous='',isolated=false,workstation,playhead
  const speaker=$('ambience')
  const piano=recital((...args)=>playhead?.(...args),$('piano-piece'),speaker,()=>{
    if(workstation===piano)$('operate').querySelector('span').textContent=piano.label()
  })
  const listen=ambience(entry,piano)
  await entry.stage(5,'Warming up')
  const renderer=new T.WebGLRenderer({canvas:$('model'),antialias:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=.879
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.12,3200)
  const valley=new T.Scene()
  const mobile=matchMedia('(pointer: coarse)').matches
  scene.add(valley)
  scene.background=new T.Color(0x17243d)
  const openAir=reflections(renderer),roomLight=reflections(renderer,true)
  scene.environment=openAir
  scene.environmentIntensity=.395
  const sun=new T.DirectionalLight(0xffe2b5,4.45)
  sun.target.position.set(1,26,0)
  sun.position.set(61,64,-39)
  sun.castShadow=true
  const extent=43
  Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.2,far:166})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(mobile?1536:3072)
  const light=daylight(),query=new URLSearchParams(location.search)
  const weather=weatherSystem(query,light.uniforms)
  await entry.stage(7,'Loading textures')
  const {journey,skies,houseLight,nature,attachRain}=await alpine(valley,renderer,sun,mobile,light.uniforms,entry)
  scene.fog=valley.fog
  sun.shadow.normalBias=.021
  sun.shadow.bias=-.000045
  const rim=new T.DirectionalLight(0xffdc9b,1.32)
  rim.position.set(-8,16,-13)
  const sky=new T.HemisphereLight(0xc9e3ff,0xffcc9e,.57)
  scene.add(sun,sun.target,rim,sky)
  const shadow=new T.Mesh(new T.PlaneGeometry(140,140),new T.ShadowMaterial({opacity:.38}))
  shadow.rotation.x=-Math.PI/2
  shadow.receiveShadow=true
  shadow.visible=false
  scene.add(shadow)
  await entry.stage(64,'Building the keep')
  const keep=buildKeep(nature),{model,house,shell,pose,furnace}=keep
  playhead=shell.getObjectByName('Salon grand').userData.playhead
  await entry.stage(79,'Lighting the halls')
  const workstations=new Map([
    ['Music Salon',piano],
    ['Glassworks',shell.getObjectByName('Glass kiln').userData.control],
    ['Lantern Room',shell.getObjectByName('Prism lantern').userData.control]
  ])
  const lamplight=houseLighting(keep)
  const vent=steam(furnace,light.uniforms.tonality,vents)
  const leaves=windward(shell,light.uniforms)
  const shower=attachRain(house)
  batchShadows(shell)
  scene.add(model)
  // Daylight reflected by the water enters on the opposite side. Its
  // static occluders travel with the house so this soft fill costs one bake.
  const west=new T.DirectionalLight(0xffe5c2,1.78)
  west.castShadow=true
  west.target.position.set(-2,6,0)
  west.position.set(-56,41,25)
  shell.add(west,west.target)
  Object.assign(west.shadow.camera,{left:-39,right:39,top:39,bottom:-39,near:1,far:130})
  west.shadow.camera.updateProjectionMatrix()
  west.shadow.mapSize.setScalar(mobile?768:1536)
  west.shadow.normalBias=.016
  west.shadow.bias=-.00009
  west.shadow.autoUpdate=false
  west.shadow.needsUpdate=true
  const draw=optics(renderer,scene,camera,sun,west,light.uniforms,mobile)
  const illuminate=chamberLighting(model)
  const controls=new OrbitControls(camera,renderer.domElement)
  const portrait=query.get('view')
  const walk=firstPerson(renderer.domElement,camera,$('stick'),1,(scale,id)=>voyager(scale,id,portrait))
  controls.enableDamping=true
  controls.dampingFactor=.123
  controls.zoomToCursor=true
  controls.minDistance=1.4
  controls.maxDistance=232
  controls.maxPolarAngle=Math.PI*.59
  controls.rotateSpeed=.624
  controls.autoRotateSpeed=.84
  let defaultView=true,inside=false,section=false
  const selectedLight=sundial(query,()=>walk.release())
  const survey=surveyCamera(camera,controls)
  // On the north side follow the road through the bore. A side-on
  // camera would run into the rock. A drag always takes manual control.
  let here=frame(0)
  // Leave clear sky around the towers, with the arch and garden across
  // the water. Match the wide study by dollying back on the normal lens.
  const meadowEye=vec(46.2,37,69.4),meadowTarget=vec(8.2,27,0)
  function trackingView(){
    const a=here
    const fit=Math.max(1,1.31/Math.max(1.15,camera.aspect))
    if(section){
      controls.target.set(1,34,0)
      camera.position.set(11,56,66*fit)
      return
    }
    if(!valley.visible&&!portrait){
      controls.target.set(2,27,0)
      camera.position.set(36*fit,34,65*fit)
      return
    }
    if(portrait==='cherry'){
      const d=Math.max(1,1.29/camera.aspect)
      controls.target.set(5.02,53.35,0)
      camera.position.set(5.02+7.58*d,53.35+1.36*d,15.91*d)
      return
    }
    if(portrait==='galleries'){
      controls.target.set(1.2,36,-7)
      const d=Math.max(1,.94/camera.aspect)
      camera.position.set(1+37*d,46,-11-57*d)
      return
    }
    const turn=ease(876,1038,a.s)*(1-ease(1756,1870,a.s))
    // Deliberate close-ups for the lookout and the cantilever. As with the
    // normal chase view, a single drag releases the camera to the visitor.
    if(['mill','orchard','bow'].includes(portrait)){
      const side=portrait==='mill'?1:-1
      const range=Math.max(1,.96/camera.aspect)
      if(portrait==='bow'){
        controls.target.set(12,20,0)
        camera.position.set(12+39*range,22,19*range)
      }else{
        controls.target.set(-14,side>0?35:22,side*7)
        camera.position.set(-14+range*(side>0?17:-26),32,side*(7+29*range))
      }
      return
    }
    if(portrait==='face'||portrait==='porch'){
      const front=portrait==='face',s=camera.aspect<.82?1.19:1
      controls.target.set(front?13:-17,front?14:21,0)
      camera.position.set(front?13+29*s:-14-38*s,front?12:24,(front?13:24)*s)
      return
    }
    const garden=ease(141,515,a.s)*(1-ease(996,1118,a.s))
    const shift=Math.min(10,Math.max(1,(camera.aspect-.8)*9))
    // Give the roof and the planted feet room in the narrow passage.
    const forest=ease(1430,1540,a.s)*(1-ease(1756,1870,a.s))
    const b=frame(a.s-81-20*turn+19*forest)
    const dx=(b.x-a.x)*a.c-(b.z-a.z)*a.h
    const dz=(b.x-a.x)*a.h+(b.z-a.z)*a.c+9
    // Swing ahead across the spillway, and behind to show the lanterns
    // above Heron Cove. Let the existing tunnel shot take over at the falls.
    const bow=ease(15,285,a.s)*(1-ease(411,646,a.s))
    const stern=ease(1635,1840,a.s)*(1-ease(1935,2240,a.s))
    // Follow an arc around the keep. Interpolating the two positions
    // directly would cut across the castle and the northern ridge.
    const bearing=(.286+.64*bow-.741*stern)*(1-turn)+Math.atan2(dx,dz)*turn
    // The library spire swings towards the lens as we clear the pass.
    const reveal=ease(1740,1797,a.s)*(1-ease(2010,2170,a.s))
    // Keep the camera inside the surveyed passage even in portrait mode.
    // Widen the lens for the spire instead of backing into the rock.
    const range=(76*(fit-(fit-1)*reveal)+10*garden)*(1-turn)+Math.hypot(dx,dz)*turn
    const zoom=1/(1+(.21+.11*turn)*reveal+.084*forest*turn)
    if(camera.zoom!==zoom){
      camera.zoom=zoom
      camera.updateProjectionMatrix()
    }
    // Rise over the rolling pasture before descending into the rock passage.
    const bluff=ease(293,423,a.s)*(1-ease(935,1060,a.s))
    controls.target.set(shift*(1-turn),27+3*garden+(1+2*forest)*turn+1.8*reveal,0)
    camera.position.set(controls.target.x+range*Math.sin(bearing),
      36-9*garden-8*turn-7*bow-5*stern+21*bluff+15*forest,range*Math.cos(bearing))
    if(valley.visible){
      const opening=ease(1.19,1.72,camera.aspect)*(1-ease(7,153,Math.min(a.s,lap.distance-a.s)))
      camera.position.lerp(meadowEye,opening)
      controls.target.lerp(meadowTarget,opening)
    }
  }
  function reset(){
    if(inside){visit(walk.place);return}
    if(survey.current){
      survey.stop()
      active=-1
      previous=''
      describe()
      $('location').title='Choose a lake stop (J)'
    }
    controls.reset()
    defaultView=true
    trackingView()
    controls.update()
  }
  // Retain the full botany and lighting on touch screens. Adjust only
  // pixel density on a sustained slowdown, never during the benchmark.
  const adapt=mobile&&!query.has('benchmark')&&!query.has('native')
  let density=1,samples=0,sampleTime=0,windows=0
  function pixels(){
    const cap=mobile?1380000:2400000
    renderer.setPixelRatio(density*Math.min(devicePixelRatio,2,Math.sqrt(cap/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
  }
  function pace(elapsed){
    if(!adapt||elapsed<=0||elapsed>.165||document.hidden)return
    sampleTime+=elapsed
    samples++
    if(sampleTime<2.45)return
    const fps=samples/sampleTime
    windows=fps<29?Math.min(0,windows)-1:fps>51?Math.max(0,windows)+1:0
    if(windows<=-2||windows>=5){
      const next=windows<0?Math.max(.7,density-.15):Math.min(1,density+.15)
      if(next!==density){density=next;pixels()}
      windows=0
    }
    samples=sampleTime=0
  }
  function resize(){
    pixels()
    camera.aspect=innerWidth/innerHeight
    camera.zoom=1
    // Fit the full silhouette including outboard turrets on portrait screens.
    camera.fov=inside?(camera.aspect<1?84:71):T.MathUtils.radToDeg(2*Math.atan(Math.max(.51,.59/camera.aspect)))
    camera.updateProjectionMatrix()
    if(defaultView&&!inside)reset()
  }
  resize()
  addEventListener('resize',resize)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const at=Number(query.get('at'))
  const initial=stops[Number(query.get('stop'))-1]?.s??
    (at>0&&at<lap.seconds?at*speed:0)
  let playing=!reduced&&!query.has('paused'),t=initial/speed,last=0
  // Integrate route time separately. Changing gear cannot teleport the
  // keep, and changing the length of a lap doesn't alter the room clocks.
  let roomTime=t
  const rate=$('house-speed')
  function displayRate(){
    $('house-rate').value=rate.value+'×'
    rate.setAttribute('aria-valuetext',rate.value+' times normal speed')
  }
  rate.addEventListener('input',displayRate)
  displayRate()
  let active=-1
  function locate(s){
    let closest=0,d=Infinity
    stops.forEach((station,i)=>{
      const delta=Math.abs(wrap(station.s-s+lap.distance/2)-lap.distance/2)
      if(delta<d){closest=i;d=delta}
    })
    if(active===closest||survey.current)return
    active=closest
    $('location').querySelector('span').textContent=stops[active].name
    Array.from($('stations').children).forEach((el,i)=>el.classList.toggle('current',active===i))
  }
  const label=(id,state,name)=>{
    const btn=$(id)
    btn.setAttribute('aria-pressed',state)
    btn.setAttribute('aria-label',name)
    btn.title=name
  }
  function toggle(){
    playing=!playing
    label('motion',playing,playing?'Pause walking':'Resume walking')
  }
  label('motion',playing,playing?'Pause walking':'Resume walking')
  $('motion').onclick=toggle
  function rotate(on){
    controls.autoRotate=on
    if(on)defaultView=false
    label('orbit',on,on?'Stop orbit':'Orbit automatically')
  }
  controls.addEventListener('start',()=>{defaultView=false;rotate(false)})
  $('orbit').onclick=()=>rotate(!controls.autoRotate)
  $('home').onclick=()=>{rotate(false);reset()}
  function cutaway(open){
    section=open
    keep.cutaway(open)
    west.shadow.needsUpdate=true
    shadow.visible=!open&&!valley.visible
    $('cutaway').setAttribute('aria-pressed',String(open))
    $('cutaway').textContent=open?'Whole castle':'Cutaway'
  }
  $('cutaway').onclick=()=>{cutaway(!section);rotate(false);reset()}
  function studio(on){
    if(section)cutaway(false)
    $('cutaway').hidden=!on||inside
    if(on&&survey.current){rotate(false);reset()}
    valley.visible=!on
    $('hour').hidden=on
    if(on)$('sundial').hidePopover()
    $('location').hidden=on
    scene.fog=on?null:valley.fog
    controls.maxPolarAngle=on?Math.PI*.96:Math.PI*.59
    shadow.visible=on
    label('stage',on,on?'Show landscape':'Isolate model')
  }
  $('stage').onclick=()=>{studio(valley.visible);rotate(false);reset()}
  studio(new URLSearchParams(location.search).has('studio'))
  const exteriorCamera=vec(),canvas=$('model'),outsideLabel=canvas.getAttribute('aria-label')
  const menu=$('landings')
  function operate(){
    if(!workstation||menu.open)return
    if(walk.guided)walk.tour(false)
    workstation.use()
    $('operate').querySelector('span').textContent=workstation.label()
    canvas.focus({preventScroll:true})
  }
  $('operate').onclick=operate
  function describe(){
    const place=inside?walk.place:'exterior'
    const seat=inside&&walk.seat,seated=inside&&walk.seated
    const key=[place,walk.title,seat?.name,seated,walk.guided].join('/')
    if(previous===key)return
    previous=key
    workstation=inside&&workstations.get(walk.title)
    $('piano-piece').hidden=workstation!==piano
    $('operate').hidden=!workstation
    if(workstation)$('operate').querySelector('span').textContent=workstation.label()
    $('enter').querySelector('kbd').textContent=workstation?'Esc':'E'
    $('enter').setAttribute('aria-keyshortcuts',workstation?'Escape':inside?'E Escape':'E')
    $('enter').title=workstation?'Return outside (Esc)':inside?'Return outside (E or Esc)':'Walk aboard · '+walk.title+' (E)'
    $('sit').hidden=!seat
    $('guided').hidden=!inside||seated
    $('guided').textContent=walk.guided?'Take control':'Guided walk'
    $('guided').setAttribute('aria-pressed',String(walk.guided))
    document.body.classList.toggle('seated',seated)
    if(seat)$('sit').querySelector('span').textContent=seated?'Stand up':workstation===piano?'Sit at piano':'Sit · '+seat.name+' view'
    const title=inside?walk.title:document.title
    const route=inside?(walk.guided?'Drag or move to take control':places[place][0]===title?places[place][1]:'Follow the runner to the next landing'):''
    document.querySelector('h1').textContent=title
    $('route').textContent=seated?seat.name+' view · Drag to look around':route
    canvas.setAttribute('aria-label',inside?title+'. Walk with WASD or arrows. Drag to look. V opens viewpoints. Escape to leave.':outsideLabel)
    for(const button of $('stops').children)button.disabled=button.value===place
  }
  // Change only the camera. No mesh or floor is substituted on entry.
  function visit(id){
    walk.set(true,id)
    lamplight.reset()
    resize()
    describe()
    canvas.focus({preventScroll:true})
  }
  function enter(on,id){
    if(!on&&!inside)return
    if(on&&!inside){
      if(survey.current)reset()
      rotate(false)
      isolated=!valley.visible
      exteriorCamera.copy(camera.position)
      house.add(camera)
    }
    inside=on
    controls.enabled=!on
    studio(!on&&isolated)
    document.body.classList.toggle('inside',on)
    document.body.classList.remove('clean')
    $('enter').querySelector('span').textContent=on?'Exterior':'Walk aboard'
    if(on)visit(id)
    else{
      walk.tour(false)
      lamplight.reset()
      camera.removeFromParent()
      camera.position.copy(exteriorCamera)
      walk.set(false)
      describe()
      canvas.focus({preventScroll:true})
    }
    resize()
    if(!on)controls.update()
  }
  function page(lake){
    const category=lake==='scenery'?'scenery':lake?'lakeside':'rooms'
    for(const [tab,panel] of [['rooms','stops'],['lakeside','stations'],['scenery','vistas']]){
      $(panel).hidden=category!==tab
      $(tab).setAttribute('aria-pressed',category===tab)
    }
    for(const b of $('vistas').children)b.disabled=survey.current===b.value
    menu.scrollTop=0
  }
  function viewpoints(lake=false){
    if(menu.open)return menu.close()
    walk.release()
    page(lake)
    menu.showModal()
  }
  function panorama(id){
    if(inside)enter(false)
    camera.zoom=1
    camera.updateProjectionMatrix()
    studio(false)
    rotate(false)
    defaultView=false
    survey.start(id,here)
    document.querySelector('h1').textContent=vistas[id][0]
    $('location').querySelector('span').textContent='Return to the keep'
    $('location').title='Return to the keep (R)'
    canvas.focus({preventScroll:true})
  }
  for(const [id,[name]] of Object.entries(vistas)){
    const b=document.createElement('button'),marker=document.createElement('span')
    marker.textContent='✧'
    b.value=id
    b.append(marker,name)
    b.onclick=()=>{menu.close();panorama(id)}
    $('vistas').append(b)
  }
  $('location').onclick=()=>survey.current?$('home').click():viewpoints(true)
  $('scenery').onclick=()=>page('scenery')
  $('lakeside').onclick=()=>page(true)
  $('rooms').onclick=()=>page(false)
  for(const {s,name} of stops){
    const btn=document.createElement('button'),stamp=document.createElement('span')
    const seconds=Math.round(s/speed)
    stamp.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    btn.append(stamp,name)
    btn.onclick=()=>{
      menu.close()
      studio(false)
      t=s/speed
      last=0
      if(!inside){rotate(false);reset()}
      canvas.focus({preventScroll:true})
    }
    $('stations').append(btn)
  }
  for(const [number,id] of destinations){
    const stop=document.createElement('button')
    const label=document.createElement('span')
    label.textContent=number
    stop.value=id
    stop.append(label,places[id][0])
    stop.onclick=()=>{menu.close();enter(true,id)}
    $('stops').append(stop)
  }
  $('guided').onclick=()=>{
    const start=!walk.guided
    if(start)visit('hall')
    walk.tour(start)
    describe()
    canvas.focus({preventScroll:true})
  }
  $('sit').onclick=()=>{walk.sit(reduced);describe();canvas.focus({preventScroll:true})}
  $('viewpoints').onclick=()=>viewpoints()
  $('enter').onclick=()=>enter(!inside)
  const id=query.has('chamber')?'chamber':portrait==='cat'?'quarters':portrait==='owls'?'owlery':
    portrait==='fire'?'fire':destination(query.get('room'))
  if(Object.hasOwn(places,id))enter(true,id)
  else describe()
  if(!inside&&Object.hasOwn(vistas,portrait))panorama(portrait)
  if((id==='gallery'||id==='music')&&query.has('seated')){
    walk.sit(true,query.get('seated'))
    if(query.get('seated')==='lake')walk.view.pitch=-.25
    describe()
  }
  if(!document.fullscreenEnabled)$('full').hidden=true
  $('full').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }
  document.onfullscreenchange=()=>label('full',!!document.fullscreenElement,document.fullscreenElement?'Exit full screen':'Full screen')
  const stats=meter(renderer,query.has('benchmark'),s=>{t=s/speed;last=0;if(!playing)toggle()})
  if(query.has('stats'))stats.toggle()
  addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
    if(e.target===$('piano-piece')&&e.code!=='KeyM'&&e.code!=='KeyE')return
    if(e.code==='KeyT'&&!menu.open&&valley.visible){$('sundial').togglePopover();return}
    if($('sundial').matches(':popover-open')&&e.code==='Escape')return
    if(e.code==='KeyB')stats.toggle()
    if(e.code==='KeyJ'){viewpoints(true);return}
    if(e.code==='KeyV'){viewpoints();return}
    if(menu.open)return
    if(inside&&e.code==='KeyC'&&walk.seat){$('sit').click();return}
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
    if(e.code==='KeyR')$('home').click()
    if(e.code==='KeyM')$('ambience').click()
    if(e.code==='KeyE'){
      if(workstation)operate()
      else enter(!inside)
    }
    if(e.code==='Escape'&&inside)enter(false)
    else if(e.code==='Escape'&&survey.current)$('home').click()
    if(e.code==='KeyI'&&!inside)$('stage').click()
    if(e.code==='KeyH')document.body.classList.toggle('clean')
  })
  const amber=new T.Color(0xffb974),daySun=new T.Color(0xffe5c1),lowSun=new T.Color(0xff9653)
  const moonlight=new T.Color(0x9cb8ff),blue=new T.Color(0x84aaff),rimGold=new T.Color(0xffdc9b)
  const keyLight=new T.Color(),sidelight=new T.Color()
  const studioLight={sun:1,sky:1,ground:sky.groundColor.clone()}
  let shelter=0
  function render(now){
    if(!stats.measure(now))return
    const start=performance.now()
    const elapsed=last?(now-last)/1000:0
    pace(elapsed)
    const dt=Math.min(.16,elapsed)
    last=now
    const progress=playing?Math.min(.55,elapsed):0
    t+=progress*rate.valueAsNumber
    roomTime+=progress
    const period=valley.visible?selectedLight():'day'
    const lighting=light.update(presets[period])
    const skyState=weather(progress,valley.visible)
    const {storm,sun:breaks}=skyState
    const d=t*speed
    const station=here=frame(d)
    locate(station.s)
    pose(d%loopDistance,valley.visible?station:null,roomTime,now*.001,station)
    vent(roomTime,station,skyState.wind)
    leaves(roomTime,station,lighting.daylight.value,storm,inside)
    shower(skyState.rain)
    illuminate(roomTime,station.s)
    if(inside){
      if(!menu.open)walk.update(dt)
      describe()
    }else{
      if(defaultView)trackingView()
      if(survey.current)survey.follow(station)
      controls.update(dt)
    }
    // Reserve close focus for the rooms. Give the distant scenery more
    // depth precision as the orbit pulls away from the house.
    const near=(inside||section) ? .12 : T.MathUtils.clamp(controls.getDistance()*.009,.12,.8)
    if(camera.near!==near){
      camera.near=near
      camera.updateProjectionMatrix()
    }
    if(keep.detail(inside||section,camera.position.length()))west.shadow.needsUpdate=true
    lamplight.update(camera,inside,roomTime,dt)
    const sheltered=inside&&shelteredRoom(walk.title)
    const shade=dt?1-Math.exp(-5*dt):1
    const day=lighting.daylight.value,dusk=lighting.twilight.value,beam=lighting.sunDir.value
    const local=valley.visible?houseLight(station,beam):studioLight
    const x=station.c*beam.x-station.h*beam.z,z=station.h*beam.x+station.c*beam.z
    if(valley.visible)sun.position.set(x,beam.y,z).multiplyScalar(74).add(sun.target.position)
    else sun.position.set(-43,78,74)
    sun.color.copy(moonlight).lerp(keyLight.copy(daySun).lerp(lowSun,dusk),day)
    sun.intensity=(1.01+day*3.45-dusk*.42)*(1-.74*storm+.41*breaks)*(.12+.88*local.sun)
    rim.color.copy(blue).lerp(rimGold,day)
    rim.position.set(-x*16,10,-z*16)
    west.color.copy(blue).lerp(sidelight.copy(daySun).lerp(amber,dusk),day)
    shelter+=(Number(sheltered)-shelter)*shade
    rim.intensity=(inside?.53-.34*shelter:1.24)*(.44+.56*day)*(1-.37*storm+.23*breaks)*(.41+.59*local.sky)
    west.intensity+=((inside?1.23:.38)*(.15+.85*day)-west.intensity)*shade
    sky.groundColor.copy(local.ground).lerp(blue,(1-day)*.61)
    sky.intensity=(.57-.12*shelter)*(.32+.68*day)*(.33+.67*local.sky)
    // Keep a continuous reflection field across every walkable doorway.
    // Switching the entire PMREM here made even distant floors flash blue.
    const outdoor=valley.visible&&!inside&&skies[period]
    scene.environment=inside?roomLight:outdoor||openAir
    scene.environmentRotation.y=outdoor?-station.angle:0
    scene.environmentIntensity=inside?.143+.119*day-.019*shelter:
      outdoor?(.78-.35*day)*(1-.42*storm)*(.3+.7*local.sky):.085+.31*day
    m.lamp.emissiveIntensity=.85+3.44*(1-day)+storm*.621
    m.light.emissiveIntensity=1.31+2.92*(1-day)+storm*.354
    west.updateWorldMatrix(true,false)
    west.target.updateWorldMatrix(false,false)
    west.shadow.updateMatrices(west)
    journey(roomTime,station,camera,inside,sheltered,survey.anchored,period,model)
    const eye=light.uniforms.lakeEye.value
    if(!valley.visible)toLake(camera.getWorldPosition(eye),station)
    listen(eye,station,camera,skyState,day,playing,valley.visible,inside?walk.title:'',rate.valueAsNumber,inside?walk.view:null)
    if(valley.visible&&!survey.current&&camera.position.y<.41)camera.position.y=.41
    shadow.visible=!valley.visible&&!section&&camera.position.y>0
    draw(inside,day,station,valley.visible)
    stats.sample(now,start)
  }
  document.addEventListener('visibilitychange',()=>{last=0})
  await entry.stage(91,'Preparing the view')
  render(0)
  await entry.stage(100,'Ready')
  last=0
  renderer.setAnimationLoop(render)
  entry.reveal()
}
requestAnimationFrame(()=>requestAnimationFrame(async()=>{
  try{await start()}catch(e){
    console.error(e)
    $('curtain').entry.fail(e?.target?.tagName==='IMG'
      ?'A landscape texture couldn’t load. Check your connection and try again.'
      :'Windmere couldn’t start. Check that WebGL 2 is enabled in your browser.')
  }
}))
