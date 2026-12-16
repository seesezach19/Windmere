import * as T from 'three'
import {deckY,wall,bearing,heartY,bays} from './chamber.js'
import {upperY,spiral,seats} from './plan.js'
import {highStair,wingZ,watchStair} from './high-plan.js'
import {cos,sin,tau,seed} from './studio.js'
import {walkHeight,where,places,landing} from './passages.js'

export function walker(scale,place='chamber'){
  const inner=1.24*scale+.34,outer=(wall-.36)*scale-.31
  const view={}
  let climbing,rest
  function reset(id=place){
    const [,,x,z,height,yaw,pitch]=places[id]
    climbing=rest=null
    Object.assign(view,{x:x*scale,z:z*scale,height:height*scale,yaw,pitch})
  }
  reset()
  function closestSeat(){
    if(rest)return rest.seat
    if(view.height!==upperY*scale||view.x>=-4.837*scale)return null
    let best,range=Infinity
    for(const seat of seats){
      const d=Math.hypot(view.x-seat.x*scale,view.z-seat.z*scale)
      if(d<range){best=seat;range=d}
    }
    return best
  }
  function sit(instant=false){
    const seat=closestSeat()
    if(!seat)return
    if(rest)rest.leaving=!rest.leaving
    else rest={seat,from:{...view},leaving:false,t:0}
    if(instant)settle(2)
  }
  function settle(dt){
    const {seat,from,leaving}=rest
    rest.t=T.MathUtils.clamp(rest.t+(leaving?-dt:dt)/.95,0,1)
    const t=T.MathUtils.smoothstep(rest.t,0,1)
    view.x=T.MathUtils.lerp(from.x,seat.x*scale,t)
    view.z=T.MathUtils.lerp(from.z,seat.z*scale,t)
    if(!leaving&&!rest.arrived){
      const delta=seat.yaw-from.yaw
      view.yaw=from.yaw+Math.atan2(sin(delta),cos(delta))*t
      view.pitch=T.MathUtils.lerp(from.pitch,-.032,t)
      rest.arrived=rest.t===1
    }
    if(leaving&&rest.t===0)rest=null
  }
  function look(yaw,pitch){
    view.yaw+=yaw
    view.pitch=T.MathUtils.clamp(view.pitch+pitch,-1.47,1.47)
  }
  function stop(){
    if(climbing)return -1
    const x=view.x/scale,z=view.z/scale,y=view.height/scale
    const dz=(z-watchStair.z)*(y===upperY?1:-1)
    if(Math.abs(x-watchStair.x)<.391&&dz>.42&&dz<1.654)
      return watchStair.levels.indexOf(y)
    if(z<wingZ&&Math.abs(x-highStair.x)<.35&&z-highStair.z>.42&&z-highStair.z<1.64)
      return highStair.levels.indexOf(y)
    return landing(x,z,y)
  }
  function climb(dir){
    const start=stop(),end=start+dir
    if(start<0||Math.abs(dir)!==1||end<0||end>2)return
    const px=view.x/scale,pz=view.z/scale
    const watch=Math.abs(px-watchStair.x)<.4&&Math.abs(pz-watchStair.z)<1.66
    const stair=watch?watchStair:pz<wingZ?highStair:spiral
    const axis=watch?stair.angles[start]:stair.axis
    const turns=watch?Math.abs(stair.angles[end]-axis)/tau:stair===spiral&&Math.min(start,end)===0?2:1
    climbing={dir,stair,axis,turns,x:px,z:pz,
      yaw:view.yaw,pitch:view.pitch,t:0}
  }
  function followStair(dt){
    // Follow the same treads as free walking. Ease between the threshold and
    // the walking line, then turn to face out of the next landing.
    const c=climbing,t=c.t+=dt
    const span=c.turns*5.8
    const smooth=n=>T.MathUtils.smoothstep(n,0,1)
    const approach=smooth(t/.72),exit=smooth((t-.72-span)/.83)
    const turn=c.dir*tau*c.turns*T.MathUtils.clamp((t-.72)/span,0,1)
    const r=.712+exit*.75
    const bearing=c.axis+turn
    const x=c.stair.x+r*sin(bearing),z=c.stair.z+r*cos(bearing)
    const px=T.MathUtils.lerp(c.x,x,approach),pz=T.MathUtils.lerp(c.z,z,approach)
    const y=walkHeight(px,pz,view.height/scale)
    if(y===null){climbing=null;return}
    const lead=c.stair===spiral?1.077:.891
    const target=bearing-c.dir*lead
    const angle=target-c.yaw
    const yaw=c.yaw+approach*Math.atan2(sin(angle),cos(angle))
    Object.assign(view,{x:px*scale,z:pz*scale,height:y*scale,
      yaw:yaw-c.dir*exit*(Math.PI-lead),
      pitch:T.MathUtils.lerp(c.pitch,c.dir>0?.089:-.49,approach)*(1-exit)-.102*exit})
    if(exit===1)climbing=null
  }
  function move(side,forward,dt){
    if(rest){
      if(rest.arrived&&(side||forward))rest.leaving=true
      settle(dt)
      return
    }
    if(climbing){
      const n=Math.ceil(dt/.05)
      for(let i=0;i<n&&climbing;i++)followStair(dt/n)
      return
    }
    if(!side&&!forward)return
    // Subdivide slow frames so step continuity and wall tests stay identical
    // on both integrated graphics and a fast desktop.
    if(dt>.06){
      const n=Math.ceil(dt/.06)
      for(let i=0;i<n;i++)move(side,forward,dt/n)
      return
    }
    const speed=2.32*dt/Math.max(1,Math.hypot(side,forward))
    const dx=speed*(side*cos(view.yaw)-forward*sin(view.yaw))
    const dz=-speed*(side*sin(view.yaw)+forward*cos(view.yaw))
    const x=view.x+dx,z=view.z+dz
    function attempt(x,z){
      const h=walkHeight(x/scale,z/scale,view.height/scale)
      if(h===null)return false
      Object.assign(view,{x,z,height:h*scale})
      return true
    }
    if(attempt(x,z))return
    const r=Math.hypot(x,z)
    if(view.height===deckY*scale&&Math.hypot(view.x,view.z)<=outer+1e-6&&r>.0001){
      const ratio=T.MathUtils.clamp(r,inner,outer)/r
      if(attempt(x*ratio,z*ratio))return
    }
    attempt(x,view.z)
    attempt(view.x,z)
  }
  return {view,inner,outer,get eye(){
      return view.height+1.65-(rest ? .34*T.MathUtils.smoothstep(rest.t,.55,1) : 0)
    },
    get seat(){return closestSeat()},get seated(){return !!rest&&!rest.leaving},sit,
    get place(){return where(view.x/scale,view.z/scale,view.height/scale)},
    get landing(){return stop()},
    get moving(){return !!climbing},look,move,climb,reset}
}

export function firstPerson(canvas,camera,stick,scale,makeWalker=walker){
  const keys=new Set(),thumb=stick.firstElementChild
  let walk=makeWalker(scale),active=false,drag=null,joystick=null,side=0,forward=0
  const motionKeys=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft']
  addEventListener('keydown',e=>{
    if(!active||e.metaKey||e.altKey||e.ctrlKey||!motionKeys.includes(e.code)||e.target.tagName==='SELECT'||document.querySelector('dialog[open]'))return
    e.preventDefault()
    keys.add(e.code)
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  const down=(code,alias)=>Number(keys.has(code)||keys.has(alias))
  canvas.addEventListener('pointerdown',e=>{
    if(!active||drag||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const rate=2.45/Math.min(canvas.clientWidth,canvas.clientHeight)
    walk.look((drag.x-e.clientX)*rate,(drag.y-e.clientY)*rate)
    drag.x=e.clientX
    drag.y=e.clientY
  })
  canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  function steer(e){
    if(joystick!==e.pointerId)return
    const rect=stick.getBoundingClientRect(),r=rect.width*.32
    const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2
    const length=Math.max(r,Math.hypot(dx,dy))
    side=dx/length
    forward=-dy/length
    thumb.style.transform='translate('+side*r+'px,'+(-forward*r)+'px)'
  }
  stick.onpointerdown=e=>{
    if(!active||joystick!==null)return
    stick.setPointerCapture(e.pointerId)
    joystick=e.pointerId
    steer(e)
  }
  stick.onpointermove=steer
  stick.onlostpointercapture=()=>{
    side=forward=0
    joystick=null
    thumb.style.transform=''
  }
  function release(){
    keys.clear()
    drag=null
    stick.onlostpointercapture()
  }
  addEventListener('blur',release)
  function update(dt){
    walk.look((down('ArrowLeft')-down('ArrowRight'))*dt*1.83,0)
    walk.move(side+down('KeyD')-down('KeyA'),forward+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),dt,camera.aspect)
    const {x,z,yaw,pitch}=walk.view
    camera.position.set(x,walk.eye,z)
    camera.rotation.set(pitch,yaw,0,'YXZ')
  }
  return {
    set(on,place){
      active=on
      release()
      if(!on)return
      // A named viewpoint starts a new walk. Boarding from outside resumes
      // the same deck, stair or seat, even after the house has moved.
      if(place!==undefined)walk=makeWalker(scale,place)
      update(0)
    },
    sit(instant=false,preferred){release();walk.sit(instant,preferred);update(0)},
    get seat(){return walk.seat},
    get seated(){return walk.seated},
    climb(dir){release();walk.climb(dir)},
    get landing(){return walk.landing},
    get place(){return walk.place},
    get title(){return walk.title},
    get guided(){return walk.guided},
    tour(on){release();walk.tour(on);update(0)},
    get view(){return walk.view},
    release,
    update
  }
}

// Local light and motes are viewer effects. The luminous stone, its two orbits
// and the individual lamps are also present in the standalone mesh.
export function chamberLighting(model){
  const room=model.getObjectByName('Crystal chamber')
  function light(color,power,range,x,y,z){
    const lamp=new T.PointLight(color,power,range)
    lamp.position.set(x,y,z)
    room.add(lamp)
    return lamp
  }
  const core=light(0x65aeef,39,8,0,heartY,0)
  for(const i of [1,3,6,8]){
    const a=bearing+(i+.5)*tau/bays
    light(0xff9d42,13,5,2.49*sin(a),2.384,2.49*cos(a))
  }
  const rand=seed(3219),pts=[]
  for(let i=0;i<34;i++){
    const r=.286+rand()*.968,a=rand()*tau
    pts.push(r*sin(a),rand()*2.41-1.205,r*cos(a))
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  const time={value:0}
  const sparks=new T.Points(geo,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{time},
    vertexShader:`
      uniform float time;
      varying float twinkle;
      void main(){
        vec3 pos=position;
        pos.y+=.099*sin(1.1*time+position.x*15.);
        vec4 p=modelViewMatrix*vec4(pos,1.);
        gl_Position=projectionMatrix*p;
        twinkle=.55+.45*sin(1.63*time+position.z*97.);
        gl_PointSize=clamp((9.+15.*twinkle)/-p.z,1.,20.);
      }`,
    fragmentShader:`
      varying float twinkle;
      void main(){
        float x=max(0.,1.-2.*length(gl_PointCoord-.5));
        gl_FragColor=vec4(.62,1.25,2.,x*x*twinkle);
      }`
  }))
  sparks.position.y=heartY
  room.add(sparks)
  return (t,s)=>{
    // The keeper recognises the orchard. A quicker double beat builds
    // as the island comes into view and settles again past the overlook.
    const pulse=T.MathUtils.smoothstep(s,745,864)*(1-T.MathUtils.smoothstep(s,913,1007))
    const beats=sin(5.4*t)+.48*sin(10.8*t-.67)
    core.intensity=39+3*sin(1.3*t)+pulse*(6+5*beats)
    sparks.rotation.y=-.065*t
    time.value=t
  }
}
