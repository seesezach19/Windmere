import * as T from 'three'
import {bench,group,grid,m,seed,tau,half,sin,cos,vec} from '../../keep/studio.js'
import {fillPot} from '../../keep/loam.js'
import {petalSilk} from '../../keep/bloom.js'
import {climbers} from '../../keep/climbers.js'

const {min,max,sqrt}=Math
const flat=[half,0,0]

// The studio preview can run offline with the keep's built-in swatches.
// The walking viewer already has the valley's bark and moss scans in memory.
export function gardenSurfaces(root,nature){
  const tree=root.getObjectByName('The wind cherry')
  if(!tree)return
  tree.traverse(o=>{
    const f=o.material
    if(f?.name==='Flowering cherry bark'){
      f.map=nature.barkCherry.value
      f.normalMap=nature.barkCherryN.value
      f.normalScale.set(.86,.86)
      f.color.setRGB(1.31,.97,.98)
    }else if(f?.name==='Moss on the roots'){
      f.map=nature.rockMoss.value
      f.normalMap=nature.rockMossN.value
      f.color.setRGB(1.38,1.8,.78)
    }
  })
}

// Arc-length UVs preserve the grain through fork collars and exposed roots.
// The frame advances with the curve so a limb can roll under its own weight.
function arbor(b,bark,rng){
  return (pts,start,end,n=12,rings=8,spurs=0)=>{
    const line=new T.CatmullRomCurve3(pts.map(p=>vec(...p)))
    const arc=line.getLength(),spine=line.getSpacedPoints(n),basis=line.computeFrenetFrames(n,false)
    const phase=tau*rng(),sample=rng(),span=max(1,Math.round(tau*start/1.23))
    const pigment=[]
    const g=grid(rings,n,(u,t)=>{
      const j=Math.round(t*n),v=t*t*(3-2*t)
      const collar=1+.21*(1-t)**8+.041*sin(15*t+phase)
      const angle=tau*u+.69*t+.12*sin(5*t+phase)
      const grain=13*angle+1.35*sin(6*angle+5*t)+3.47*t
      const groove=max(0,sin(grain))**5
      const ridge=.077*sin(angle*5+2*t)+.071*sin(3*angle+phase)+.033*sin(11*angle+phase)-.032*groove
      const shade=(.94-.4*groove+.09*cos(angle*4-t*7))*(1-.38*(1-t)**7)
      const lichen=max(0,sin(angle*4+phase)+cos(t*18-3*angle)+.27*cos(81*t+grain)-1.47)
      pigment.push(shade*(1-.34*lichen),shade*(1+1.38*lichen),shade*(1-.21*lichen))
      const radius=(start+(end-start)*(.72*t+.28*v))*collar*
        (1+ridge+spurs*(1-t)**7*(.51+.46*sin(angle*7+phase)))
      return spine[j].clone().addScaledVector(basis.normals[j],radius*cos(angle))
        .addScaledVector(basis.binormals[j],radius*sin(angle)).toArray()
    })
    const {uv,normal}=g.attributes
    const side=vec(),other=vec()
    for(let j=0;j<=n;j++){
      const i=j*(rings+1)
      side.fromBufferAttribute(normal,i).add(other.fromBufferAttribute(normal,i+rings)).normalize()
      normal.setXYZ(i,...side)
      normal.setXYZ(i+rings,...side)
      for(let k=0;k<=rings;k++)uv.setXY(i+k,sample+span*k/rings,phase+arc*j/n/1.61)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
    b.put(bark,g)
    return line
  }
}

// A spray opens around a tilted stem. One set of folded petals serves the
// crown, fallen flowers and the loose petals that catch in the updraft.
function blossomBatch(parent,name,wind=true){
  const xyz=[],colors=[],uv=[],indices=[]
  const tint=new T.Color(),p=vec(),normal=vec(),tangent=vec(),radius=vec(),cross=vec()
  function bloom(x,y,z,az,up,size,shade,turn,loose=false){
    const lean=sqrt(max(0,1-up*up))
    normal.set(lean*sin(az),up,lean*cos(az))
    tangent.set(cos(az),0,-sin(az))
    cross.crossVectors(normal,tangent)
    tint.setHex(shade)
    const petals=loose?1:5
    for(let j=0;j<petals;j++){
      const a=turn+j*tau/5,start=xyz.length/3
      radius.copy(tangent).multiplyScalar(cos(a)).addScaledVector(cross,sin(a))
      const flute=.24+.17*sin(a*3+x*26)
      const vertex=(t,w,h,light)=>{
        p.set(x,y,z).addScaledVector(radius,size*t).addScaledVector(normal,h*size)
        p.addScaledVector(tangent,-sin(a)*size*w).addScaledVector(cross,cos(a)*size*w)
        xyz.push(p.x,p.y,p.z)
        colors.push(tint.r*light,tint.g*light,tint.b*light)
        uv.push(.5+.84*w,.014+.97*t)
      }
      vertex(0,0,0,.63)
      vertex(.60,-.467,flute,.99)
      vertex(1,-.23,flute+.025,1.27)
      vertex(.931,.24,flute+.02,1.24)
      vertex(.53,.443,flute,.96)
      indices.push(start,start+1,start+2,start,start+2,start+3,start,start+3,start+4)
    }
  }
  function end(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const f=new T.MeshStandardMaterial({name,map:petalSilk,vertexColors:true,side:T.DoubleSide,
      roughness:.69,emissive:0xff567a,emissiveIntensity:.069})
    const mesh=new T.Mesh(g,f)
    mesh.name=name
    mesh.castShadow=wind
    mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
  return {bloom,end}
}

const pink=[0xffafc4,0xffb4bd,0xf77a9c,0xff99b2,0xffcace,0xffd9d6,0xee7392]
const greens=[0x7e9735,0x889747,0x4b772c,0x5c8631,0x84982c]
function canopy(tree,b,limb,rng){
  const leaves=climbers(),spray=blossomBatch(tree,'Cherry sprays')
  const loose=[]
  // Each major fork takes a different share of the load. The long, low
  // lake-facing limb sweeps back upwards, the rear branch trails leeward.
  const trunk=limb([[.05,.51,0],[-.18,1.03,.05],[-.42,1.61,.11],[-.36,1.96,.09],
    [.21,2.72,-.03],[.36,3.25,-.05],[-.15,3.95,.13],[-.47,4.44,.17],
    [-.26,5.01,.09],[-.47,5.75,-.24],[-1.49,6.32,-.51]],.519,.068,65,52,.58)
  const forks=[
    [.31,.271,[-.94,2.95,.16],[-1.72,3.29,.41],[-3.34,3.42,.11],[-4.75,3.95,.46]],
    [.37,.301,[1.17,3.22,.1],[2.62,3.33,.38],[3.5,3.94,1.02],[4.96,4.27,1.59]],
    [.51,.22,[1.31,4,-.63],[2.19,4.82,-1.52],[3.94,5.23,-1.84]],
    [.53,.235,[.74,4.12,1.05],[1.83,4.94,1.65],[2.23,5.06,2.81]],
    [.48,.226,[-1.17,3.92,-.92],[-2.05,4.89,-1.33],[-3.59,5.01,-1.53]],
    [.58,.204,[-1.12,4.54,1.06],[-2.15,4.63,2.09],[-3.43,4.42,2.65]],
    [.66,.199,[.64,5.33,.25],[1.4,5.72,.16],[2.86,6.13,.04]],
    [.74,.17,[-1.33,5.38,.28],[-2.04,5.64,.33],[-2.79,5.93,.69]],
    [.78,.15,[.29,5.74,-1.11],[.55,6.11,-1.91],[.2,6.19,-2.8]],
    [.82,.114,[-.16,5.9,.88],[-.39,6.39,1.78]]
  ]
  const arms=forks.map(([t,r,...points])=>limb([trunk.getPointAt(t).toArray(),...points],r,.036,18,11))
  arms.push(trunk)
  const offset=(p,x,y,z)=>[p.x+x,p.y+y,p.z+z]
  const one=a=>a[Math.floor(rng()*a.length)]
  function truss(point,shade,fall){
    const [x,y,z]=point,az=tau*rng()
    const size=.31+.21*rng(),count=24+Math.floor(25*rng())
    if(loose.length<200&&rng()<.28)loose.push(point)
    for(let k=0;k<count;k++){
      const a=az+2.39996*k,r=size*sqrt(rng()),rise=sin(k*1.471)
      const dx=cos(a)*r,dz=sin(a)*r
      const dy=(size-r)*.61+.235*rise+.094*rng()-fall*r/size
      const hue=rng()<.46?shade:one(pink)
      const up=Math.max(-1,Math.min(1,.68*rise+.39*(rng()-.54)+.19))
      spray.bloom(x+dx,y+dy,z+dz,a+half,up,.074+.071*rng(),hue,az+rise)
      if(k%6===0){
        const dot=[x+dx*.8,y+dy-.066,z+dz*.8]
        b.rod(m.oak,point,dot,.012,.006,4)
        leaves.leaf(...dot,a,.179+.105*rng(),-.112+.14*rng(),.065,one(greens),'apple')
      }
    }
  }
  for(const [i,arm] of arms.entries()){
    const first=arm===trunk?.9:.46
    for(let j=0;j<6;j++){
      const t=first+(1-first)*j/5
      const p=arm.getPointAt(t),v=arm.getTangentAt(t)
      const a=Math.atan2(v.z,v.x)+(j%2?1:-1)*(.48+rng()*.79)
      const R=.51+rng()*.74,H=min(6.42-p.y,.31+.89*rng()-(j===5?.46:0))
      const branch=limb([p.toArray(),offset(p,.46*R*cos(a+.34),H*.23,.43*R*sin(a+.34)),
        offset(p,.75*R*cos(a),H*.8,.75*R*sin(a)),offset(p,R*cos(a),H,R*sin(a))],
        .064-.029*j/5,.012,7,5)
      const shade=one(pink)
      for(let k=0;k<5;k++){
        const shoot=branch.getPointAt(.34+k*.165)
        const angle=a+2.4*k,length=.32+rng()*.4
        const h=min(6.75-shoot.y,.08+rng()*.53)
        const tip=offset(shoot,length*cos(angle),h,length*sin(angle))
        b.rod(m.oak,shoot.toArray(),tip,.021,.005,5)
        truss(tip,shade,k===3?.29:.039)
      }
      if((j===3||j===5)&&i<7){
        const start=branch.getPointAt(.96)
        const L=min(start.y-2.88,.75+1.09*rng())
        if(L<.44)continue
        const pendulum=limb([start.toArray(),offset(start,.32*cos(a),-.15,.32*sin(a)),
          offset(start,.53*cos(a),-L*.68,.52*sin(a)),offset(start,.62*cos(a),-L,.56*sin(a))],.021,.004,9,4)
        for(let k=0;k<43;k++){
          const u=k/43,d=.046+.098*(1-u),v=pendulum.getPointAt(u)
          spray.bloom(v.x+cos(2.4*k)*d,v.y,v.z+sin(2.4*k)*d,k*2.4,-.54,.06+.058*rng(),one(pink),a+k)
        }
      }
    }
  }
  leaves.end(b)
  spray.end()
  return loose
}

function rootBall(b,limb,rng){
  // Course joints and brass staples, with a small sapphire set into the old well.
  const moss=new T.MeshStandardMaterial({name:'Moss on the roots',roughness:.98,map:m.ashlar.map,color:0x648033})
  const stems=climbers()
  b.drum(m.ebony,0,.277,0,1.496,.53,1.52,36)
  b.drum(m.ash,0,.088,0,1.587,.151,1.583,36)
  b.drum(m.brass,0,.137,0,1.615,.067,1.615,64)
  for(let i=0;i<16;i++){
    const a=tau*i/16
    b.box(i%3?m.ash:m.chalk,1.505*sin(a),.348,1.505*cos(a),.615,.372,.141,[0,a,0])
    b.ball(m.brass,1.572*sin(a),.354,1.572*cos(a),.041)
    if(i%4===0){
      b.box(m.blue,1.58*sin(a),.351,1.58*cos(a),.178,.178,.043,[0,a,Math.PI/4])
      b.ball(m.gold,1.613*sin(a),.35,1.613*cos(a),.056)
    }
  }
  b.drum(m.brass,0,.544,0,1.615,.069,1.615,64)
  b.ring(m.ash,0,.598,0,1.526,.085,flat,64,10)
  b.ring(m.gold,0,.598,0,1.61,.018,flat,64)
  fillPot(b,0,.6,0,1.469)
  for(let i=0;i<10;i++){
    const a=i*2.4,L=1.24+.18*rng()
    const p=(d,y,t)=>[sin(a+t)*d,y,cos(a+t)*d]
    limb([[-.16,.92,.01],p(.48,.782,.25),p(.83,.705,.14),p(L,.578,-.06)],.191,.028,11,7)
    for(let j=0;j<6;j++){
      const k=a+.07+.51*rng(),r=.57+.8*rng(),size=.113+.107*rng()
      b.ball(moss,r*sin(k),.628,r*cos(k),size,.57*size,size*.82,7)
    }
    const start=p(1+.32*rng(),.682,.46)
    for(let j=0;j<8;j++){
      const l=.15+rng()*.204
      stems.leaf(...start,j*2.39,l,.12+rng()*.246,.16*l,greens[j%5],'small')
    }
    if(i%3===0)for(let j=0;j<4;j++){
      const a=j*2.41,h=.16+.2*rng(),end=[start[0]+.102*cos(a),.69+h,start[2]+.102*sin(a)]
      b.rod(moss,start,end,.007,.005,4)
      for(let k=0;k<7;k++)stems.petal(...end,k*.898,.079,.028,.032,0xfff2dc)
      b.ball(m.gold,end[0],end[1]+.02,end[2],.021)
    }
  }
  stems.end(b)
}

// Petals spiral down with the keep. Start and end at zero scale so a
// re-entering gust never pops into view. Fallen petals collect at the rim.
function fall(tree,loose,rng){
  const drift=blossomBatch(tree,'Petals in the updraft',false)
  const motion=[]
  for(let i=0;i<84;i++){
    const p=loose[i%loose.length]
    const shade=pink[i%pink.length]
    drift.bloom(0,0,0,0,1,.058+.041*rng(),shade,0,true)
    motion.push({p,phase:rng(),rate:.069+.091*rng(),spin:2+5*rng(),sway:.29+rng()})
  }
  const g=drift.end().geometry,attr=g.attributes.position,source=attr.array.slice()
  attr.setUsage(T.DynamicDrawUsage)
  g.attributes.normal.setUsage(T.DynamicDrawUsage)
  g.boundingSphere=new T.Sphere(vec(0,3,0),11)
  const scatter=blossomBatch(tree,'Fallen petals',false)
  for(let k=0;k<385;k++){
    const a=2.39996*k,r=1.665+.29*rng()+3.42*rng()**3
    const x=r*cos(a),z=r*sin(a)
    if(z<.13||z>5.16||x< -2.48||x>3.76||z<1.01&&Math.abs(x)>2.4)continue
    scatter.bloom(x,.013+.009*rng(),z,0,1,.043+.046*rng(),pink[k%7],a,true)
  }
  scatter.end()
  return seconds=>{
    for(let j=0;j<motion.length;j++){
      const {p,phase,rate,spin,sway}=motion[j]
      const t=(phase+seconds*rate)%1,a=spin*seconds+phase*tau,s=.7*a
      const scale=min(1,t*16,(1-t)*8)
      const x=p[0]+t*2.41+sway*sin(a*.29),y=p[1]*(1-t)+.16*sin(a*.49)+.188
      const z=p[2]+.46*cos(a*.43)+1.54*t
      for(let i=j*5;i<j*5+5;i++){
        const u=source[3*i],v=source[3*i+1],w=source[3*i+2],d=cos(s)*w+sin(s)*v
        attr.setXYZ(i,x+scale*(cos(a)*u+sin(a)*d),y+scale*(cos(s)*v-sin(s)*w),z+scale*(cos(a)*d-sin(a)*u))
      }
    }
    attr.needsUpdate=true
    g.computeVertexNormals()
  }
}

export function roofCherry(root,x,y,z){
  const tree=group(root,'The wind cherry',x,y,z)
  const bark=m.oak.clone()
  bark.name='Flowering cherry bark'
  bark.vertexColors=true
  bark.color.setHex(0x633727)
  bark.roughness=.93
  bark.roughnessMap=bark.metalnessMap=null
  bark.metalness=0
  const b=bench(tree),rng=seed(1408059),limb=arbor(b,bark,rng)
  const loose=canopy(tree,b,limb,rng)
  rootBall(b,limb,rng)
  b.end()
  return fall(tree,loose,rng)
}
