import * as T from 'three'
import {seed,sin,cos,tau,vec,group} from './studio.js'
import {swatch} from './timber.js'

// Intersecting growth planes cross the whole stone. Bright seams remain
// thin at close range, with broad dark pools between them at a distance.
const fracture=swatch('Sapphire • growth planes',384,384,(u,v,rng)=>{
  const a=tau*u,b=tau*v
  const planes=[sin(3*a+b+.41*sin(2*b)),sin(2*a-4*b+.25*sin(a+b)),sin(5*a+2*b)]
  const edge=Math.min(...planes.map(Math.abs))
  const glint=137*Math.max(0,1-21*edge)**2
  const pool=planes.reduce((sum,x)=>sum+Math.sign(x)*19+x*13,0)
  const spark=rng()>.996?172:0
  const lustre=146+pool+glint+spark+13*(rng()-.5)
  return [lustre-13+glint,lustre+glint*.65,lustre+43]
})
const blue=new T.MeshStandardMaterial({name:'Glacial sapphire',vertexColors:true,
  roughness:.101,metalness:.14,emissive:0x103cf1,emissiveIntensity:.71,map:fracture,emissiveMap:fracture})
const colors=[0x12169d,0x0430df,0x0925dd,0x1280fa,0x0932ce,0x075afd,0x130d90]
const ice=new T.Color(0xc8ffff),shadow=new T.Color(0x040552)
const lerp=(p,q,k)=>p.clone().lerp(q,k)

// Irregular hexagonal growth, with a slanted termination, a broken root,
// pockets of clouding and thin inclusions following the growth planes.
function mineral(key,large){
  const random=seed(key),p=[],c=[],uv=[],indices=[]
  function point(v,color){
    p.push(...v.toArray())
    c.push(...color.toArray())
    uv.push(v.x+.649*v.z+.23*v.y,.548*v.y-.153*v.z)
  }
  function facet(a,b,d,ca,cb,cd){
    const i=p.length/3
    point(a,ca);point(b,cb);point(d,cd)
    indices.push(i,i+1,i+2)
  }
  function growth(bottom,top,radius,n,quality=0){
    const dir=top.clone().sub(bottom),phase=random()*tau
    const q=new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir.clone().normalize())
    const edge=[]
    for(let i=0;i<n;i++){
      const a=phase+tau*(i+.28*random())/n
      const axis=vec(sin(a),0,cos(a)).applyQuaternion(q).multiplyScalar(radius*(.85+random()*.27))
      const at=(h,r)=>bottom.clone().addScaledVector(dir,h).addScaledVector(axis,r)
      edge.push([at(.11+.24*random(),.66+.29*random()),at(.641+.224*random(),.8+.23*random())])
    }
    const tint=colors[Math.floor(random()*colors.length)]
    for(let i=0;i<n;i++){
      const [a,d]=edge[i],[b,e]=edge[(i+1)%n]
      const deep=new T.Color(tint).lerp(shadow,.76*random())
      const bright=new T.Color(colors[(i+key)%colors.length]).lerp(ice,.028+random()**4*.78)
      const light=bright.clone().lerp(ice,.21+random()*.61)
      const shade=deep.clone().lerp(shadow,.32)
      const band=(v,k)=>lerp(lerp(a,d,v),lerp(b,e,v),k)
      facet(a,bottom,b,deep,light,shade)
      facet(d,e,top,light,bright,ice)
      // Separate narrow zones make the two sides of a fracture reflect differently.
      const stops=quality?[0,.046,.15,.181,.197,.308,.477,.505,.529,.641,.665,.817,.881,.895,.98,1]:[0,.37,.82,1]
      let prev=[a,b,shade,deep]
      for(let j=1;j<stops.length;j++){
        const t=stops[j],h=t*(1-t)
        const L=band(t+h*.067,0),R=band(t-h*.18,1)
        const streak=(j===4||j===8||j===13)?.235:0
        const l=deep.clone().lerp(bright,t).lerp(ice,.04+streak)
        const r=shade.clone().lerp(bright,Math.max(.013,t-.25)).lerp(ice,streak*1.4)
        facet(prev[0],prev[1],L,prev[2],prev[3],l)
        facet(prev[1],R,L,prev[3],r,l)
        prev=[L,R,l,r]
      }
      if(quality){
        // Hairline mineral seams and broken glints sit directly on the prism.
        const normal=b.clone().sub(a).cross(d.clone().sub(a)).normalize()
        const along=(l,r,t)=>lerp(l,r,t).addScaledVector(normal,.0019)
        facet(along(a,d,.063),along(a,d,.932),along(b,e,.74).lerp(along(a,d,.74),.984),bright,ice,light)
        for(let k=0;k<8;k++){
          const t=random(),u=random(),v=band(t,u).addScaledVector(normal,.0015)
          const w=band(t+.007*random(),u+.015).addScaledVector(normal,.0015)
          const x=band(t+.031*random(),u+.002).addScaledVector(normal,.0015)
          facet(v,w,x,bright,ice,light)
        }
      }
    }
  }
  if(large){
    growth(vec(-.113,-.889,.046),vec(.162,.943,-.063),.336,7,1)
    growth(vec(-.123,-.607,-.024),vec(-.408,.593,.039),.205,6,1)
    growth(vec(.013,-.624,.102),vec(.499,.375,.139),.175,6,1)
    growth(vec(.016,-.518,-.058),vec(-.188,.424,-.42),.173,6,1)
    for(let i=0;i<11;i++){
      const a=i*2.399,r=.355+random()*.171
      growth(vec(-.06,-.655+.251*random(),.041),vec(sin(a)*r,-.272+random()*.538,cos(a)*r),.072+random()*.093,5)
    }
  }else growth(vec(-.063,-.91,.22),vec(.135,1,-.19),.312+.163*random(),5)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function minerals(room,y){
  const heart=group(room,'The sapphire heart',0,y)
  const cluster=new T.Mesh(mineral(88,true),blue)
  cluster.name='Natural sapphire cluster'
  heart.add(cluster)
  const fragments=group(room,'Floating shards',0,y),random=seed(5121)
  const shards=Array.from({length:13},(_,i)=>{
    const o=new T.Mesh(mineral(i+17,false),blue)
    o.name='Sapphire shard '+(i+1)
    o.scale.setScalar(i%3===0?.122+random()*.038:.039+random()*.054)
    fragments.add(o)
    return {o,start:tau*(i+random()*.48)/13,phase:tau*random(),latitude:(i%2?-1:1)*(.161+random()*.714)}
  })
  return t=>{
    heart.position.y=y+.047*sin(2*t)
    heart.rotation.set(.051*cos(t),t,.057*sin(t),'YXZ')
    for(const {o,start,phase,latitude} of shards){
      const a=start-t+.074*sin(2*t+phase)
      const l=latitude+.107*sin(3*t+phase)
      const radius=.716+.019*cos(2*t+phase)
      o.position.set(sin(a)*cos(l)*radius,radius*sin(l),cos(a)*cos(l)*radius)
      o.rotation.set(.48*sin(t+phase),a+phase,.84*cos(2*t+phase),'YXZ')
    }
  }
}
