import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {layout,options,roman,canStand,roomAt,contains} from './plans.js'
import {model,foundation} from './architecture.js'

const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),area=$('stage')
const params=new URLSearchParams(location.search),poster=params.has('plate')
let index=0,level=0,mode='outside',scene,renderer,controls,base,plan,upper,shadow,cam,view,redraw=true,labels=true,backdrop
let x=0,z=0,aim=0,pitch=-.12,drag,room,now=0,frame=0,sheet=-1
const cache=new Map(),pressed=new Set(),keys=['a','s','d','w','arrowup','arrowdown','arrowleft','arrowright']
// Simple layered card silhouettes give the windows a distant reference in walk mode.
function horizon(){
  const group=new T.Group()
  for(let j=0;j<4;j++){
    const points=[],colors=[],idx=[],r=127-j*17
    const paint=new T.Color([0xb0c5cf,0x92acb9,0x648f92,0x416e6c][j])
    for(let k=0;k<=400;k++){
      const a=k*Math.PI/200
      const ridge=37+13*Math.sin(4*a+j)+7*Math.cos(11*a+3*j)+2*Math.cos(23*a+j)+.7*Math.sin(73*a)
      const y=51-j*4.7+(ridge-37)*.67+6*Math.sin(a)
      for(const h of [-25,y]){
        points.push(r*Math.cos(a),h,r*Math.sin(a))
        colors.push(...paint.clone().lerp(new T.Color(0xffefd9),h<0?.73:.12).toArray())
      }
      const n=2*k
      if(k)idx.push(n-2,n-1,n,n,n-1,n+1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.setIndex(idx)
    group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})))
  }
  return group
}
function init(){
  scene=new T.Scene()
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:poster,powerPreference:'high-performance'})
  renderer.setPixelRatio(poster?1:Math.min(devicePixelRatio,1.8))
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.91
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const sky=new T.HemisphereLight(0xfff6ef,0xd6bb9f,1.27)
  const key=new T.DirectionalLight(0xffdeaa,3.8)
  key.position.set(32,82,44);key.target.position.set(0,29,0)
  key.castShadow=true
  Object.assign(key.shadow.camera,{near:.1,far:147,left:-41,right:41,top:41,bottom:-41})
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias=-.00021;key.shadow.normalBias=.05
  key.shadow.mapSize.setScalar(poster?2048:1536)
  const rim=new T.DirectionalLight(0xffebcb,2.05);rim.position.set(-3,4,-3)
  scene.add(key,key.target,sky,rim)
  const pm=new T.PMREMGenerator(renderer),env=new RoomEnvironment()
  scene.environment=pm.fromScene(env,.04).texture
  scene.environmentIntensity=.58
  pm.dispose();env.dispose()
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const g=cv.getContext('2d'),gradient=g.createRadialGradient(64,64,3,64,64,64)
  gradient.addColorStop(0,'rgba(64,35,13,.4)');gradient.addColorStop(.68,'rgba(97,56,31,.21)');gradient.addColorStop(1,'rgba(121,68,16,0)')
  g.fillStyle=gradient;g.fillRect(0,0,128,128)
  shadow=new T.Mesh(new T.PlaneGeometry(66,43),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,toneMapped:false,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-.015
  scene.add(shadow)
  base=foundation();backdrop=horizon();scene.add(base,backdrop)
  cam=new T.OrthographicCamera(-30,30,35,-35,.05,300)
  view=new T.PerspectiveCamera(71,1,.04,160)
  controls=new OrbitControls(cam,canvas)
  controls.minZoom=.5;controls.maxZoom=6;controls.maxPolarAngle=Math.PI*.54
  controls.addEventListener('change',()=>{redraw=true})
}
function resize(){
  if(!renderer||$('studio').hidden)return
  const width=area.clientWidth,height=area.clientHeight,aspect=width/height
  if(!height||!width)return
  renderer.setSize(width,height,false)
  const range=mode==='floor'?Math.max(26,53/aspect):Math.max(poster?65:74,58/aspect)
  Object.assign(cam,{left:-range*aspect/2,right:range*aspect/2,top:range/2,bottom:-range/2})
  cam.updateProjectionMatrix()
  view.aspect=aspect;view.updateProjectionMatrix()
  redraw=true
}
function setView(where){
  const target=controls.target
  const floor=plan.floors[level]
  cam.zoom=1
  if(where==='cut'){
    const min=Math.min(...floor.rooms.map(r=>r.x0)),max=Math.max(...floor.rooms.map(r=>r.x1))
    const a=Math.min(...floor.rooms.map(r=>r.z0)),b=Math.max(...floor.rooms.map(r=>r.z1))
    target.set((min+max)/2,floor.y+.3,(a+b)/2)
    const portrait=area.clientWidth/area.clientHeight<.92
    cam.position.set(target.x+(portrait?27:0),target.y+84,target.z+(portrait?0:27))
    cam.zoom=Math.min((cam.right-cam.left)/(portrait?b-a+4:max-min+4),cam.top*2/(portrait?max-min+7:b-a+7),4.6)
    if(poster){
      const span=[50,55,46,43,33][level]
      cam.zoom=(cam.right-cam.left)/span
      target.set((min+max)/2,floor.y+.65,(a+b)/2)
      cam.position.set(target.x,target.y+90,target.z+36)
    }
  }else{
    target.set(0,poster?29:27,0)
    cam.position.set(...(where==='back'?[-29,54,-106]:where==='high'?[48,126,32]:[28,48,111]))
    if(where==='high'){target.y=43;cam.zoom=1.18}
    if(poster)cam.position.set(23,44,112)
  }
  cam.updateProjectionMatrix();controls.update();redraw=true
}
const option=(value,label)=>new Option(label,value)
function rooms(){
  const floor=plan.floors[level]
  $('room').replaceChildren(...floor.rooms.map(r=>option(r.id,r.title)))
  $('level').value=level
  room=floor.rooms.find(r=>r.id===room?.id)||floor.rooms.find(r=>r.id===['passage','helm','owl','walk','garden'][level])||floor.rooms[0]
  $('room').value=room.id
}
function stand(id,atStair=false){
  const floor=plan.floors[level],r=floor.rooms.find(q=>q.id===id)||floor.rooms[0]
  // Choose an inside viewpoint looking toward the main furnishing, clear of all walls.
  const center=floor.fittings.find(f=>f.r===r&&f.type!=='stair')||r
  let best=-Infinity
  for(let j=0;j<32;j++)for(let k=1;k<=32;k++){
    const a=j*Math.PI/16,t=k*.22,u=r.x+t*Math.sin(a),v=r.z+t*Math.cos(a)
    if(!contains(r,u,v)||!canStand(floor,u,v))continue
    const ideal=r.id==='walk'||r.id==='garden'?-Math.PI/2:r.id==='helm'||r.id==='passage'?-.5*Math.PI:r.id==='entry'?Math.PI*.04:0
    const score=-Math.abs(t-(r.stair?2.88:Math.max(r.w,r.d)*.41))+Math.cos(a-ideal)*1.3
    if(score>best){best=score;x=u;z=v}
  }
  if(!Number.isFinite(best))throw Error('Missing viewpoint for '+r.title)
  aim=Math.atan2(center.x-x,z-center.z)
  if(r.stair&&atStair){
    const exits=floor.walls.filter(w=>w.r===r&&w.hole)
    const exit=exits.find(w=>r.id==='aft'?w.dx===0&&w.mx>r.x:w.dx===0&&w.mx<r.x)||exits[0]
    if(exit){
      // Arrive on the door side of the stair, facing the next walkable threshold.
      const u=exit.mx-exit.dz*1.05,v=exit.mz+exit.dx*1.05
      if(canStand(floor,u,v)){x=u;z=v}
      aim=Math.atan2(exit.mx-x,z-exit.mz)
    }
  }
  pitch=r.id==='garden'?.14:-.155
  room=null;track();redraw=true
}
function track(){
  const r=roomAt(plan.floors[level],x,z)
  if(!r||r===room)return
  room=r;$('room').value=r.id
  $('readout').textContent=roman[level]+'   ·   '+r.title+'   ·   '+Math.round(r.area)+' m²'
  const stair=r.stair&&r.id!=='entry'
  $('stairs').hidden=!stair
  for(const [id,step] of [['up',1],['down',-1]])$(id).disabled=!plan.floors[level+step]?.rooms.some(q=>q.id===r.id)
  $('help').textContent=stair?'F / G to change floors · Drag to look':'WASD or arrows to walk · Drag to look · Esc for cutaway'
}
function climb(step){
  if(mode!=='walk'||!room?.stair||room.id==='entry')return
  const id=room.id
  if(!plan.floors[level+step]?.rooms.some(q=>q.id===id))return
  level+=step;pressed.clear();rooms();stand(id,true)
}
function tags(){
  const group=$('tags');group.replaceChildren()
  if(mode!=='floor'||!labels)return
  const boxes=[]
  for(const r of plan.floors[level].rooms){
    const pt=new T.Vector3(r.x,plan.floors[level].y+.55,r.z).project(cam)
    const x=(pt.x+1)*area.clientWidth/2,y=(1-pt.y)*area.clientHeight/2
    if(pt.z>1||Math.abs(pt.x)>.99||Math.abs(pt.y)>.99)continue
    const b=document.createElement('button')
    b.className='pin';b.textContent=r.title;b.setAttribute('aria-label','Walk in '+r.title)
    b.onclick=()=>change('walk',r.id)
    group.append(b)
    const hw=b.offsetWidth/2,hh=b.offsetHeight/2
    const px=Math.max(hw+2,Math.min(area.clientWidth-hw-2,x))
    const spot=[0,-1,1,2,-2].map(k=>y+k*(2*hh+4)).find(py=>py>hh&&py<area.clientHeight-hh&&boxes.every(q=>Math.abs(q.x-px)>q.w+hw+3||Math.abs(q.y-py)>q.h+hh+3))
    if(spot==null){b.remove();continue}
    boxes.push({x:px,y:spot,w:hw,h:hh})
    b.style.left=px+'px';b.style.top=spot+'px'
  }
}
function draw(){
  if(!renderer||$('studio').hidden)return
  if(mode==='walk'){
    view.position.set(x,plan.floors[level].y+1.65,z)
    view.rotation.set(pitch,-aim,0,'YXZ')
  }
  renderer.render(scene,mode==='walk'?view:cam)
  tags();redraw=false
}
function tick(t){
  frame=requestAnimationFrame(tick)
  const dt=Math.min(.064,(t-now)*.001);now=t
  if(mode==='walk'&&pressed.size){
    const u=Number(pressed.has('w')||pressed.has('arrowup'))-Number(pressed.has('s')||pressed.has('arrowdown'))
    const v=Number(pressed.has('d')||pressed.has('arrowright'))-Number(pressed.has('a')||pressed.has('arrowleft'))
    const d=dt*3.32/Math.max(1,Math.hypot(u,v))
    const xx=x+d*(Math.sin(aim)*u+Math.cos(aim)*v),zz=z+d*(-Math.cos(aim)*u+Math.sin(aim)*v)
    if(canStand(plan.floors[level],xx,z))x=xx
    if(canStand(plan.floors[level],x,zz))z=zz
    track();redraw=true
  }
  if(redraw)draw()
}
function change(next,id,keepAngle=false){
  mode=next;pressed.clear()
  const walk=mode==='walk',cut=mode==='floor'
  controls.enabled=!walk
  $('outside').hidden=walk||cut;$('decks').hidden=!walk&&!cut;$('enter').hidden=!cut
  $('readout').hidden=!walk;$('keys').hidden=!walk;$('stairs').hidden=true;$('labels').hidden=!cut
  area.classList.toggle('walk',walk)
  $('caption').textContent=walk?'':cut?'Floor '+roman[level]+'   ·   '+plan.floors[level].y+' m above ground':plan.story
  $('help').textContent=cut?'Select a room to enter · Drag to orbit · Scroll to zoom':'Drag to orbit · Scroll or pinch to zoom'
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  upper.show(mode,level);base.visible=shadow.visible=!cut;backdrop.visible=walk
  scene.environmentIntensity=walk?.85:.58
  renderer.shadowMap.needsUpdate=true
  resize()
  if(walk)stand(id||room?.id)
  else if(!keepAngle||cut)setView(cut?'cut':'wind')
  draw()
}
function open(i,next){
  const same=!!renderer&&!$('studio').hidden&&mode===next
  if($('studio').hidden)level=sheet>=0?sheet:next==='walk'?3:0
  $('album').hidden=true;$('studio').hidden=false;$('notice').hidden=false
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    try{
      if(!renderer)init()
      if(upper)upper.root.visible=false
      index=i;$('layout').value=i
      if(!cache.has(i)){
        const data=layout(i),mesh=model(data)
        cache.set(i,{data,mesh});scene.add(mesh.root)
      }
      const {data,mesh}=cache.get(i)
      plan=data;upper=mesh;upper.root.visible=true
      rooms();change(next,room.id,same)
      $('notice').hidden=true
      if(poster)document.body.dataset.ready='yes'
      else if(!frame)frame=requestAnimationFrame(tick)
    }catch(err){
      console.error(err)
      $('notice').textContent='Unable to load this WebGL study. '+err.message
      document.body.dataset.ready='error'
    }
  }))
}
$('layout').replaceChildren(...options.map((p,i)=>option(i,p.letter+' · '+p.name)))
$('level').replaceChildren(...roman.map((q,i)=>option(i,q+' · '+['Chart landing','Helm','Lofts','Glass walk','Garden'][i])))
$('home').onclick=()=>{cancelAnimationFrame(frame);frame=0;pressed.clear();$('studio').hidden=true;$('album').hidden=false;room=null;level=0}
$('layout').onchange=e=>open(+e.target.value,mode)
$('room').onchange=e=>{if(mode==='walk')stand(e.target.value);else change('walk',e.target.value)}
$('level').onchange=e=>{level=+e.target.value;room=null;rooms();change(mode,room.id)}
$('enter').onclick=()=>change('walk',room.id)
$('up').onclick=()=>climb(1);$('down').onclick=()=>climb(-1)
$('labels').onclick=()=>{labels=!labels;$('labels').setAttribute('aria-pressed',String(labels));redraw=true}
for(const id of ['wind','back','high'])$(id).onclick=()=>setView(id)
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>change(b.dataset.mode)
const sets=JSON.parse($('drawings').textContent)
const studies=[
  ['The bath looks out over the lake. The map and still sit on opposite sides of the aft stair.','The bath moves to the stern. A small tea terrace projects from the forward stair.','The music salon takes the bow beside the bath, one level below the helm.'],
  ['The salon and curiosities share a landing. The attic opens behind the cases.','The grand piano sits between both towers. A clear aisle runs to the captain’s bridge.','The owlery shares the aft landing with the vault. The helm has a private landing.'],
  ['Bell and owl lofts share the red roofs above the salon. The fore stair has a quiet landing.','The bell and the owls move to opposite ends, leaving a narrow opening above the salon.','The tea terrace faces forward above the wheel. The belfry sits over the vault.'],
  ['A 4.6 m deep glass walk leads to the forward telescope and wraparound balcony.','A shorter, 5.4 m deep crossing reverses the view, with the telescope overlooking the stern.','The 8 m deep gallery has space for plants and seating. The telescope gets its own room beyond the stair.'],
  ['A narrow retreat with a single entrance from the aft spire and a bench at the far end.','The garden opens from the fore stair. The bench looks back toward the observatory.','The wide roof joins both stairs. Walk on either side of the tree to complete the loop.']
]
const plates=Array.from(document.querySelectorAll('.plate')).map((el,i)=>({
  el,img:el.querySelector('img'),cover:el.querySelector('img').src,caption:el.querySelector('p'),name:options[i].name
}))
for(const b of document.querySelectorAll('[data-floor]'))b.onclick=()=>{
  sheet=+b.dataset.floor
  for(const t of document.querySelectorAll('[data-floor]'))t.setAttribute('aria-pressed',String(t===b))
  $('plates').classList.toggle('decks',sheet>=0)
  for(const [i,item] of plates.entries()){
    item.img.src=sheet<0?item.cover:sets[i][sheet]
    item.img.alt=item.name+(sheet<0?' from the windmill side':' floor '+roman[sheet])
    item.caption.textContent=sheet<0?options[i].story:studies[sheet][i]
    item.el.querySelector('.art').dataset.open=sheet<0?'outside':'floor'
  }
}
for(const b of document.querySelectorAll('[data-layout]'))b.onclick=()=>open(+b.dataset.layout,b.dataset.open)
for(const b of document.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pressed.add(b.dataset.key)}
  b.onlostpointercapture=()=>pressed.delete(b.dataset.key)
}
canvas.addEventListener('pointerdown',e=>{if(mode==='walk'){drag=e.pointerId;canvas.setPointerCapture(drag)}})
canvas.addEventListener('lostpointercapture',()=>{drag=null})
canvas.addEventListener('pointermove',e=>{
  if(mode==='walk'&&drag===e.pointerId){
    aim-=e.movementX*.005
    pitch=Math.max(-1.41,Math.min(1.41,pitch-e.movementY*.005));redraw=true
  }
})
window.addEventListener('keydown',e=>{
  if($('studio').hidden||e.target.nodeName==='SELECT'&&e.key.startsWith('Arrow'))return
  const k=e.key.toLowerCase()
  if(k==='escape'){if(mode==='walk')change('floor');else $('home').click();return}
  if(mode!=='walk')return
  if(['f','g'].includes(k)){e.preventDefault();if(!e.repeat)climb(k==='f'?1:-1)}
  if(keys.includes(k)){e.preventDefault();pressed.add(k)}
})
window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>pressed.clear())
new ResizeObserver(resize).observe(area)
if(poster){
  document.querySelector('nav').hidden=$('dock').hidden=true
  $('caption').hidden=true
  open(+params.get('plate'),'outside')
}

