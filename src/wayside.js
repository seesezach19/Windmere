import * as T from 'three'
import {seed,painted,group,workshop,pi} from './craft.js'
import {elevation} from './meadow.js'

const tau=2*pi
const {sin,cos}=Math
const wrap=(x,d)=>T.MathUtils.euclideanModulo(x+d*.5,d)-d*.5

// Constellations incised into the slate point the way through the valley.
// The same small set of stones is reused far behind the mist.
export function wayside(scene,kit){
  const random=seed(382),halo=painted(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    for(const [v,a] of [[0,1],[.055,.94],[.12,.47],[.28,.17],[.56,.048],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+a+')')
    c.fillStyle=g
    c.fillRect(0,0,96,96)
  })
  const mist=new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false,color:0x72cdff})
  const silver=kit.stone(0x72706d),basalt=kit.stone(0x464649),lichen=kit.stone(0x595933)
  const gold=kit.metal(0xae8857)
  const glyph=new T.MeshBasicMaterial({color:new T.Color(.37,1.15,1.69)})
  const star=new T.MeshBasicMaterial({color:new T.Color(1.07,2.62,3.21)})
  const arch=group(scene)
  arch.name='Rune stone'
  const w=workshop(arch)
  function splinter(material,x,z,height,r,lean){
    const geo=new T.CylinderGeometry(r*.58,r,height,7,4)
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
      const u=b/height+.5
      const s=.94+.11*cos(5*a+6*c+b*3)
      p.setXYZ(i,(a+u*lean)*s,b+u*u*(a*.65+c*.231),c*s)
    }
    geo.computeVertexNormals()
    w.place(material,geo,x,height/2-.18,z)
  }
  splinter(basalt,0,0,3.96,.695,.046)
  splinter(silver,-.68,-.06,2.676,.362,-.177)
  splinter(basalt,.54,.027,2.224,.318,.215)
  for(let i=0;i<21;i++){
    const a=i*2.4,r=.79+random()*.644,b=.128+random()*.44
    w.place(i%4===0?lichen:i%2?basalt:silver,new T.IcosahedronGeometry(b).scale(1.136,.72,1),
      cos(a)*r,.037,sin(a)*r,[a,3*b,a*.61])
  }
  for(const side of [-1,1]){
    for(const [r,m,t] of [[.37,gold,.033],[.303,glyph,.013],[.202,gold,.011]]){
      w.ring(m,.032,2.9,.45*side,r,t)
    }
    for(let i=0;i<8;i++){
      const a=i*pi*.25,r=i%2?.181:.349
      w.rod(glyph,[.032,2.9,.451*side],[.032+r*cos(a),2.9+r*sin(a),.451*side],.012,.005,5)
    }
    w.ball(star,.031,2.9,.45*side,.047,.068,.031)
    for(let i=0;i<4;i++){
      const y=2.224-.338*i,z=(.505+.042*i)*side
      for(const s of [-1,1]){
        w.rod(glyph,[0,y+.105,z],[s*.086,y,z],.013,.012,5)
        w.rod(glyph,[s*.086,y,z],[0,y-.102,z],.012,.013,5)
      }
    }
  }
  w.finish()
  arch.removeFromParent()
  const rocks=[]
  for(let i=0;i<6;i++){
    const root=arch.clone()
    const x=[-1,103,195,40,154,244][i]
    const z=i<3?-14.21-random()*1.347:15.042+random()*4.226
    const s=.81+random()*.386
    root.rotation.y=.35*(random()-.5)
    root.scale.setScalar(s)
    root.traverse(o=>o.layers.enable(1))
    const light=new T.Sprite(mist)
    light.position.set(0,2.9,.503*(i<3?1:-1))
    root.add(light)
    scene.add(root)
    rocks.push({root,x,z,light})
  }

  // Cold lights drift above the water in small groups. Tiny warm lights
  // rise inland around the birches. A single points pass draws both.
  const n=344,geometry=new T.BufferGeometry()
  const points=new T.BufferAttribute(new Float32Array(n*3),3)
  const colors=new T.BufferAttribute(new Float32Array(n*3),3)
  const sources=Array.from({length:n},(_,i)=>{
    const cold=i%4===0
    const x=random()*148,z=(i%7>4?1:-1)*(12.5+random()*31)
    return {x,z,phase:random()*tau,pace:.24+random()*.56,amp:random()**3,cold}
  })
  geometry.setAttribute('position',points)
  geometry.setAttribute('color',colors)
  const material=new T.PointsMaterial({map:halo,vertexColors:true,size:.78,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})
  const swarm=new T.Points(geometry,material)
  swarm.frustumCulled=false
  swarm.layers.enable(1)
  scene.add(swarm)

  const line=new T.MeshBasicMaterial({color:new T.Color(1.7,.57,.133)})
  const flame=new T.MeshBasicMaterial({color:new T.Color(6.,2.44,.43)})
  const bronze=kit.metal(0x673d1e)
  const lantern=group(scene)
  const lamp=workshop(lantern)
  lamp.rod(line,[0,-.168,0],[0,.166,0],.104,.137,7)
  for(const side of [-1,1]){
    lamp.rod(bronze,[0,side*.135,0],[0,.237*side,0],.175,.043,7)
    lamp.ring(gold,0,.133*side,0,.16,.016,[pi/2,0,0])
  }
  for(let j=0;j<7;j++){
    const a=tau*j/7
    lamp.rod(gold,[.109*sin(a),-.154,.109*cos(a)],[.14*sin(a),.153,.14*cos(a)],.011)
  }
  lamp.ball(flame,0,-.269,0,.021,.045,.021)
  lamp.ring(bronze,0,.277,0,.053,.011)
  lamp.finish()
  const warmth=mist.clone()
  warmth.color.setHex(0xffa644)
  const lamps=[]
  lantern.removeFromParent()
  for(let i=0;i<13;i++){
    const model=lantern.clone()
    const glow=new T.Sprite(warmth)
    model.add(glow)
    scene.add(model)
    model.traverse(o=>o.layers.enable(1))
    const x=17+11*i+random()*6
    const z=(i%3===0?1:-1)*(16.45+random()*10)
    lamps.push({model,x,z,glow})
  }

  return (t,distance)=>{
    for(const {root,x,z,light} of rocks){
      const dx=wrap(x-distance,293)
      root.position.set(dx,elevation(dx+distance,z),z)
      light.scale.setScalar(2.52+.49*sin(t*1.7+x))
    }
    for(let i=0;i<n;i++){
      const {x,z,phase,pace,amp,cold}=sources[i]
      const a=t*pace+phase,dx=wrap(x-distance,148)
      const y=-5.73+amp*6.6+.57*sin(a)
      points.setXYZ(i,dx+1.04*sin(phase+a*.69),y,z+cos(a*.63))
      const f=(1-T.MathUtils.smoothstep(Math.abs(dx),48,72))*(.74+.51*sin(a*3.2))*(cold?.87:1.24)
      if(cold)colors.setXYZ(i,f*.22,f*.827,f*1.53)
      else colors.setXYZ(i,f*1.84,f*.92,f*.18)
    }
    points.needsUpdate=colors.needsUpdate=true
    for(const {model,x,z,glow} of lamps){
      const dx=wrap(x-distance,159),a=x+t*.619
      const fade=1-T.MathUtils.smoothstep(Math.abs(dx),56,78)
      model.position.set(dx+1.36*sin(.41*a),-2.63+2.66*cos(x)+1.053*sin(a),z+.973*sin(a*.844))
      model.visible=fade>0
      model.scale.setScalar(fade)
      model.rotation.set(.116*sin(a),a*.3,.12*cos(.81*a))
      glow.scale.setScalar(3.27+.402*cos(6.9*a))
    }
  }
}
