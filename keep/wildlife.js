import * as T from 'three'
import {frame,wrap,lap,ease} from './circuit.js'
import {air} from './shore.js'
import {seed,tau} from './studio.js'
import {harts} from './harts.js'
import {flock} from './martins.js'

const {sin,cos}=Math

// Stations and signed offsets keep the animals on grass, inside the
// boulder belt but clear of the two lines of footprints at ±13.8 m.
function verge(s,w){
  const p=frame(s)
  return [p.x+p.h*w,p.z+p.c*w,p.angle]
}
const herds=[
  [-42.8,357.7,.61,'stag',1.14],[-39.45,357.4,2.64,'doe',1.01],[-41,355.8,.39,'fawn',.694]
]
for(const [s,w] of [[87,-20.7],[717,20],[957,-20],[1574,20.6],[1941,-21],[2165,20]]){
  const [x,z,a]=verge(s,w),[u,v]=verge(s+4,w*.93)
  const buck=s===717||s===1941
  const direction=Math.sign(w)
  herds.push([x,z,a+.87*direction,buck?'stag':'doe',buck?1.12:1.04],
    [u,v,a+2.59*direction,buck?'doe':'fawn',buck?.98:.721])
}

function wings(shared,count){
  const xyz=[],tones=[],idx=[]
  function patch(outline,core,tone){
    const k=tones.length
    xyz.push(...core)
    tones.push(tone)
    for(const [i,p] of outline.entries()){
      const j=k+1+2*i,l=k+1+2*((i+1)%outline.length)
      xyz.push(...p.map((x,h)=>x*.82+core[h]*.18),...p)
      tones.push(tone*.83,.023)
      idx.push(k,j,l,j,j+1,l,l,j+1,l+1)
    }
  }
  for(const sign of [-1,1]){
    const edge=points=>points.map(([x,z])=>[x*.01,0,z*sign*.01])
    patch(edge([[1,0],[5,5.2],[5.3,7.6],[4.2,8.2],[1.6,7.9],[-1.4,5],[-1,0]]),
      [.017,.009,sign*.037],1.5)
    patch(edge([[0,0],[-1.1,5.3],[-2.7,6],[-4.7,4.4],[-4.2,2.1],[-2.4,0]]),
      [-.022,.006,sign*.031],1.1)
    patch(edge([[2.6,0],[0,.52],[-3,0]]),[0,.007,0],.016)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('tone',new T.Float32BufferAttribute(tones,1))
  g.setIndex(idx)
  const material=new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    vertexShader:`
      attribute float tone;
      uniform float time;
      varying vec3 paint;
      void main(){
        float beat=float(gl_InstanceID)*3.91;
        float a=.4+.94*sin(beat+time*(41.+7.*sin(beat)));
        vec3 p=position;
        p.y+=abs(p.z)*sin(a);
        p.z*=cos(a);
        paint=instanceColor*tone*(1.+.33*cos(a*2.));
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
      }`,
    fragmentShader:air+`
      varying vec3 paint;
      void main(){
        gl_FragColor=vec4(tonality*(paint+vec3(.015,.01,.025)),1.);
      }`
  })
  const mesh=new T.InstancedMesh(g,material,count)
  mesh.setColorAt(0,new T.Color())
  mesh.name='Meadow butterflies • blues, brimstones and coppers'
  mesh.frustumCulled=false
  return mesh
}

function pollinators(world,land,shared,mobile){
  const rng=seed(99172),beds=[]
  const colours=[0x7fd6ff,0xffd34a,0xff7834,0xfff2b9].map(c=>new T.Color(c))
  function colony(x,z){
    const y=land.sample(x,z).y
    const insects=[]
    for(let j=0;j<(mobile?4:7);j++){
      insects.push({phase:rng()*tau,size:.71+.55*rng(),dx:rng()*5-2.5,dz:rng()*4-2,
        tint:colours[Math.floor(rng()*colours.length)]})
    }
    beds.push({centre:new T.Vector3(x,y,z),insects})
  }
  for(let s=4;s<lap.distance;s+=23){
    if((s>277&&s<431)||(s>1165&&s<1371))continue
    colony(...verge(s,(rng()>.5?1:-1)*(6+rng()*13)))
  }
  colony(-40,355)
  colony(-29,357)
  const mesh=wings(shared,mobile?52:98)
  world.add(mesh)
  const pose=new T.Matrix4(),scale=new T.Vector3()
  return (time,eye)=>{
    const flying=ease(.04,.4,shared.daylight.value)*ease(.77,.28,shared.weather.value.y)
    let n=0
    if(flying>0)for(const {centre,insects} of beds){
      const d=centre.distanceTo(eye)
      if(d>56)continue
      for(const {phase,size,dx,dz,tint} of insects){
        const t=phase+time*(.92+.32*size),u=t*1.71
        const x=centre.x+dx+1.05*sin(t)+.244*sin(u)
        const z=centre.z+dz+.822*cos(t)+.4*sin(u)
        const y=centre.y+1.01+.38*sin(u)+.14*sin(t*4)+.047*sin(t*11)
        pose.makeRotationY(Math.atan2(.822*sin(t)-.684*cos(u),1.05*cos(t)+.417*cos(u)))
        pose.setPosition(x,y,z).scale(scale.setScalar(size*flying*ease(56,34,d)))
        mesh.setMatrixAt(n,pose)
        mesh.setColorAt(n++,tint)
      }
    }
    mesh.visible=n>0
    mesh.count=n
    if(n)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
}

function flush(world,land,shared,mobile){
  const rng=seed(16321),birds=[]
  for(const [s,w] of [[2296,18],[53,-19],[237,20],[492,-19],[692,20],[910,-18],[1050,20],
    [1451,-19],[1581,19],[1743,-19],[1935,-18],[2140,19]]){
    const p=frame(s)
    for(let j=0;j<(mobile?5:9);j++){
      const [x,z]=verge(s+rng()*12-6,w+rng()*3-1.5)
      birds.push({p,root:new T.Vector3(x,land.sample(x,z).y+.43,z),side:Math.sign(w),
        phase:tau*rng(),delay:4*rng(),height:12+rng()*13,span:.27+rng()*.091})
    }
  }
  const mesh=flock(shared,birds.length,true),flight=mesh.geometry.attributes.flight
  mesh.name='Meadow martins • startled by footfalls'
  world.add(mesh)
  const pose=new T.Matrix4(),forward=new T.Vector3(),wing=new T.Vector3(),up=new T.Vector3()
  const axis=new T.Vector3(0,1,0),pos=new T.Vector3(),scale=new T.Vector3()
  // Distance along the lap gives a continuous takeoff and return even for
  // the flock at the seam. Seeking directly to a landmark gives the same pose.
  function arc(b,u,time,out){
    const {p,root,phase,side,height}=b
    const a=u*tau,r=sin(a*.5),t=phase+time
    const rise=ease(0,.24,u)*ease(1,.51,u)
    const along=(14+7*cos(phase))*sin(a)+r*(4*sin(t*.7)+4*cos(phase))
    const across=side*(4+5*sin(phase))*r*r+2*r*sin(t)
    return out.set(root.x+p.c*along+p.h*across,root.y+height*rise+1.36*r*cos(t),
      root.z-p.h*along+p.c*across)
  }
  return (time,station,eye)=>{
    mesh.material.uniforms.flightTime.value=time
    let n=0
    if(shared.daylight.value>.06)for(const b of birds){
      const distance=eye.distanceToSquared(b.root)
      if(distance>138**2)continue
      const d=wrap(station.s-b.p.s+33-b.delay)
      const u=d<98?d/98:0
      const flying=ease(0,.018,u)*ease(1,.965,u)
      arc(b,u,time,pos)
      arc(b,u+.001,time,forward).sub(pos).normalize()
      wing.crossVectors(forward,axis).normalize()
      up.crossVectors(wing,forward)
      pose.makeBasis(forward,up,wing).setPosition(pos)
      pose.scale(scale.setScalar(b.span*ease(138**2,102**2,distance)))
      flight.setX(n,flying)
      mesh.setMatrixAt(n++,pose)
    }
    mesh.count=n
    mesh.visible=n>0
    if(n)mesh.instanceMatrix.needsUpdate=flight.needsUpdate=true
  }
}

export function wildlife(world,land,shared,mobile){
  const deer=harts(world,land,shared,herds,mobile)
  const butterflies=pollinators(world,land,shared,mobile)
  const birds=flush(world,land,shared,mobile)
  return (time,station,eye)=>{
    deer(time,station,eye)
    butterflies(time,eye)
    birds(time,station,eye)
  }
}
