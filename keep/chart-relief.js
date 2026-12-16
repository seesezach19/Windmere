import * as T from 'three'
import {group,bench,grid,m,half,tau,sin,cos,seed} from './studio.js'
import {outlines,frame,lap,stops,landmarks,ease} from './circuit.js'
import {flat,foil,bright,ice,teal} from './enamel.js'
import {walnut} from './timber.js'

// One projection for the relief, road, landmarks and moving pin. The oval is
// scaled at its parent so even a switchback stays in register with the road.
const scale=1/575, X=x=>x*scale, Z=z=>(z-24)*scale
export const mapPoint=p=>[X(p.x),.087,Z(p.z)]
const enamel=new T.MeshStandardMaterial({name:'Painted ivory relief',vertexColors:true,roughness:.66})
const water=new T.MeshStandardMaterial({name:'Inlaid turquoise',vertexColors:true,roughness:.24,
  metalness:.23,emissive:0x05242c,emissiveIntensity:.46})
const pink=new T.MeshStandardMaterial({name:'Wild cherry',color:0xf56b89,roughness:.7})
const pine=new T.MeshStandardMaterial({name:'Carved juniper',color:0x155747})
const tint=(hex)=>new T.Color(hex)
const spruce=tint(0x1e5646),meadow=tint(0x879e50),rock=tint(0x918172)
const snow=tint(0xffedcb),lagoon=tint(0x50bfb6),deep=tint(0x0b4260)

// Signed distance to the surveyed coast. Evaluated once while making the
// mesh. The moving model only receives a matrix update on each frame.
function coast(x,z){
  let inside=false,r2=Infinity
  const loop=outlines.lake
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const a=loop[j],b=loop[i],dx=b[0]-a[0],dz=b[1]-a[1]
    if((a[1]>z)!==(b[1]>z)&&x<a[0]+dx*(z-a[1])/dz)inside=!inside
    const u=x-a[0],v=z-a[1]
    const t=Math.max(0,Math.min(1,(u*dx+v*dz)/(dx*dx+dz*dz||1)))
    r2=Math.min(r2,(u-t*dx)**2+(v-t*dz)**2)
  }
  return (inside?-1:1)*Math.sqrt(r2)
}
const peak=(x,z)=>Math.abs(sin(x*.031+z*.019+.46*cos(z*.076)))*
  (.52+.48*cos(.03*z-.013*x))+.21*Math.abs(sin(.097*x)*cos(.067*z))
function landscape(b,rng){
  const road=Array.from({length:288},(_,i)=>frame(lap.distance*i/288))
  const pigments=[],saplings=[]
  const sectors=192,rings=86
  const terrain=grid(sectors,rings,(u,v)=>{
    const angle=tau*u,r=449*(1-v),x=r*cos(angle),z=24+r*sin(angle)
    const shore=coast(x,z)
    if(shore<0){
      const glint=.035*sin(.18*z+.55*sin(.08*x))+.021*rng()
      pigments.push(...lagoon.clone().lerp(deep,ease(-4,105,-shore)).multiplyScalar(.94+glint).toArray())
      return [X(x),.057+.00023*sin(.18*z+1.8*cos(.057*x))+.00015*cos(.14*x-.075*z),Z(z)]
    }
    let near2=Infinity
    for(const p of road)near2=Math.min(near2,(p.x-x)**2+(p.z-z)**2)
    const near=Math.sqrt(near2),fold=peak(x,z)
    const ridge=ease(21,84,near)*ease(297,405,r)*(1-ease(414,452,r))
    const h=.057+ease(0,17,shore)*(.019+ease(9,30,near)*fold*.013+
      ridge*(.041+.125*fold+.019*cos(.055*x))*(1-.57*ease(50,300,z)))
    const col=meadow.clone().lerp(spruce,.26+.49*fold).lerp(rock,ease(.092,.143,h))
    col.lerp(snow,Math.max(1-ease(0,8,shore),ease(.147,.217,h)))
    pigments.push(...col.multiplyScalar(.93+.15*rng()).toArray())
    if(near>36&&h<.118&&shore>14&&r<422&&rng()<.046)saplings.push([X(x),h,Z(z)])
    return [X(x),h,Z(z)]
  })
  // Grid winds inward with increasing v. Split the lake to give it a
  // polished finish without a coplanar transparent layer. Weld the seam
  // and pole, and copy only referenced vertices into each material.
  const land=[],sea=[],idx=terrain.index.array,verts=terrain.attributes.position
  const pole=(sectors+1)*rings
  const weld=i=>i>=pole?pole:i%(sectors+1)===sectors?i-sectors:i
  for(let i=0;i<idx.length;i+=3){
    const a=weld(idx[i]),c=weld(idx[i+1]),d=weld(idx[i+2])
    if(a===c||c===d||a===d)continue
    const face=Math.max(verts.getY(a),verts.getY(c),verts.getY(d))<.058?sea:land
    face.push(a,d,c)
  }
  for(const [indices,paint] of [[land,enamel],[sea,water]]){
    const mesh=new T.BufferGeometry(),positions=[],colors=[],lookup=new Map()
    mesh.setIndex(indices.map(i=>{
      if(!lookup.has(i)){
        lookup.set(i,lookup.size)
        positions.push(verts.getX(i),verts.getY(i),verts.getZ(i))
        colors.push(pigments[i*3],pigments[i*3+1],pigments[i*3+2])
      }
      return lookup.get(i)
    }))
    mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    mesh.computeVertexNormals()
    b.put(paint,mesh)
  }
  for(const [x,y,z] of saplings)tree(b,x,y,z,.023+.036*rng(),rng()<.075)
  const path=road.map(p=>[X(p.x),.079,Z(p.z)])
  b.line(foil,[...path,path[0]],.0036,384,5)
  for(const p of stops){
    const [x,,z]=mapPoint(frame(p.s))
    b.drum(foil,x,.08,z,.015,.006,.015,12)
    b.ball(bright,x,.084,z,.008,.005,.008)
  }
}
function tree(b,x,y,z,h,blossom){
  b.drum(walnut,x,y+h*.27,z,h*.073,h*.59,h*.05,5)
  if(blossom){
    for(let i=0;i<4;i++)b.ball(pink,x+.25*h*sin(i*2.4),y+h*(.68+.07*i),z+.22*h*cos(i*2.4),.36*h,.28*h,.35*h,6)
  }else for(let i=0;i<2;i++)b.drum(pine,x,y+h*(.46+.26*i),z,h*(.3-.081*i),h*.62,h*.018,6)
}
function islands(b,rng){
  for(const key of ['floatingGarden','westIslet']){
    const flying=key==='floatingGarden',loop=outlines[key]
    const cx=loop.reduce((s,p)=>s+X(p[0]),0)/loop.length
    const cz=loop.reduce((s,p)=>s+Z(p[1]),0)/loop.length
    const rim=loop.map(([x,z])=>[X(x),Z(z)]),height=flying?.194:.077
    const profile=flying?[[.13,.083],[.61,.126],[.81,.161],[1,.184],[.96,height]]:[[.92,.051],[1,.064],[.8,height]]
    const cliff=grid(loop.length,profile.length-1,(u,v)=>{
      const i=Math.round((1-u)*loop.length)%loop.length,[x,z]=rim[i]
      const [k,h]=profile[Math.round(v*(profile.length-1))]
      return [cx+(x-cx)*k,h+.007*(1-v)*sin(7*i+v),cz+(z-cz)*k]
    })
    b.put(m.ash,cliff)
    const k=profile.at(-1)[0]
    b.solid(pine,rim.map(([x,z])=>[cx+(x-cx)*k,-cz-(z-cz)*k]),.006,0,height-.001,0,[-half,0,0])
    for(let j=0;j<(flying?27:5);j++){
      const [x,z]=rim[Math.floor(rng()*rim.length)],r=rng()*.78
      if(!flying||r>.29)tree(b,cx+(x-cx)*r,height+.003,cz+(z-cz)*r,.016+rng()*.035,j%5===0)
    }
    if(flying){
      b.drum(m.ash,cx,.202,cz,.032,.01,.032,12)
      for(let j=0;j<8;j++)b.drum(foil,cx+.023*sin(j*tau/8),.222,cz+.023*cos(j*tau/8),.0026,.033,.0026,6)
      b.ball(teal,cx,.239,cz,.03,.02,.03,12)
      b.ring(foil,cx,.239,cz,.03,.002,flat,20)
      b.ball(bright,cx,.26,cz,.004)
    }
  }
  for(const {x,z} of landmarks.twinFalls){
    for(let j=-1;j<=1;j++){
      const u=X(x)+j*.006,v=Z(z)
      b.line(j?ice:bright,[[u,.2,v-.042],[u,.191,v-.018],[u,.156,v],[u,.058,v+.014]],.0042,12,5)
    }
    b.ring(ice,X(x),.059,Z(z)+.014,.018,.0017,flat,18)
  }
  // Softly weathered rock arch spans the road rather than blocking the pin.
  const a=frame(stops.find(s=>s.id===6).s)
  b.local(X(a.x),0,Z(a.z),a.angle)
  const ribs=grid(32,26,(u,v)=>{
    u=1-u
    const t=Math.PI*v,r=.029+.006*cos(31*v)+.012*Math.abs(cos(t))+.003*sin(7*t+tau*u*5)
    return [r*cos(tau*u),.056+(.206+r*sin(tau*u))*sin(t),(.113+r*sin(tau*u))*cos(t)]
  })
  b.put(m.ash,ribs)
  for(let j=-3;j<=3;j++)tree(b,.006*sin(j*4),.276-.0045*j*j,j*.024,.025+.028*rng(),j===2)
  b.local()
  // Veil Falls hangs over the road. Place the foot of the curtain at
  // the surveyed plunge pool and leave a tunnel for the moving pin.
  const falls=landmarks.waterfallBase
  b.local(X(falls.x),0,Z(falls.z))
  for(let j=-3;j<=3;j++){
    const x=.018*j,h=.231+.004*cos(j)
    b.rod(m.ash,[x,.11,-.11],[x,h,-.107],.032,.021)
    b.rod(m.ash,[x,h,-.11],[x,h,-.004],.021,.016)
    b.line(j%2?ice:bright,[[x,h+.016,-.026],[x,h+.011,.005],[x,.194,.015],[x,.062,.024]],.008,16,6)
    b.ball(ice,x,.058,.023,.015,.006,.015)
    if(j%2)tree(b,x,h+.018,-.067,.038,false)
  }
  b.local()
}
function keepPin(world){
  const pin=group(world,'Where we are'),b=bench(pin)
  b.drum(m.blue,0,0,0,.052,.009,.048,24)
  b.ring(foil,0,.004,0,.049,.003,flat,32)
  for(const side of [-1,1])for(const end of [-1,1]){
    b.rod(foil,[side*.032,.004,end*.022],[side*.02,.025,end*.012],.004)
    b.ball(m.gold,side*.031,.009,end*.021,.006)
  }
  b.box(m.brass,0,.024,0,.069,.009,.045)
  b.box(m.cream,0,.042,0,.064,.029,.04)
  b.box(foil,0,.073,0,.052,.006,.021)
  for(const [x,z,h,r] of [[-.024,0,.086,.016],[.024,0,.076,.018],[.007,.015,.061,.011],[-.009,-.016,.068,.01]]){
    b.drum(m.cream,x,(.036+h)/2,z,r*.88,h-.036,r*.91,10)
    b.drum(m.lamp,x,h-.008,z,r,.013,r,10)
    b.drum(foil,x,h,z,r*1.22,.004,r*1.22,10)
    b.drum(m.blue,x,h+.015,z,r*1.21,.03,.001,10)
    b.ball(bright,x,h+.031,z,.0034)
  }
  for(const s of [-1,1])b.ball(m.lamp,0,.042,.02*s,.011,.011,.004)
  tree(b,0,.075,0,.027,true)
  b.end()
  return pin
}
export function reliefAtlas(root){
  const world=group(root,'The thirteen reaches • relief atlas',0,.44,0)
  world.scale.set(1,.98,.81)
  const b=bench(world),rng=seed(896)
  b.drum(walnut,0,.025,0,.814,.044,.806,112)
  b.drum(teal,0,.049,0,.784,.01,.784,112)
  b.put(teal,new T.RingGeometry(.78,.817,112),0,.058,0,[-half,0,0])
  for(const [r,h,w] of [[.817,.047,.006],[.786,.061,.005],[.812,.06,.003]])b.ring(foil,0,h,0,r,w,flat,112)
  for(let i=0;i<120;i++){
    const a=tau*i/120
    b.box(i%15?foil:bright,.8*cos(a),.06,.8*sin(a),i%5?.008:.017,.003,i%15?.002:.007,[0,-a,0])
  }
  landscape(b,rng)
  islands(b,rng)
  b.end()
  const ship=keepPin(world)
  return (phase,path)=>{
    const p=path??frame(phase/tau*lap.distance)
    ship.position.set(...mapPoint(p))
    ship.rotation.y=p.angle
  }
}
