import * as T from 'three'
import { group, painted, pi, seed, V, workshop } from './craft.js'

const tau=pi*2
const {sin,cos}=Math

// All cloth and carved parts use the same parametric tessellation, so even
// the irregular felt brim and the curling crown can share a draw call.
function surface(n,m,sample) {
  const pos=[],uv=[],index=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const u=i/n, v=j/m
    const a=pos.length/3, b=a+n+1
    pos.push(...sample(u,v))
    uv.push(u,v)
    if(i<n&&j<m)index.push(a,a+1,b,b,a+1,b+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}

function star(points=5,inner=.46){
  const shape=new T.Shape()
  for(let i=0;i<points*2;i++){
    const a=i*pi/points,r=i%2 ? inner : 1
    if(!i)shape.moveTo(0,1)
    else shape.lineTo(r*sin(a),r*cos(a))
  }
  shape.closePath()
  return shape
}

function velvet(rng){
  const map=painted(768,768,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#473c39')
    g.addColorStop(.29,'#332f2e')
    g.addColorStop(.64,'#1c1d23')
    g.addColorStop(1,'#101116')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    const pixels=c.getImageData(0,0,w,h)
    for(let i=0;i<pixels.data.length;i+=4){
      const d=(rng()-.5)*34+5*sin((i/4%w)*pi)
      for(let j=0;j<3;j++) pixels.data[i+j]+=d
    }
    c.putImageData(pixels,0,0)
    // Loops of gilt running stitch and tiny starbursts.
    c.lineWidth=1.6
    c.strokeStyle='#937652'
    c.setLineDash([4,4])
    for(let k=0;k<5;k++){
      const sx=22+k*149,sy=260+rng()*94
      c.beginPath()
      for(const [x,y] of [[0,0],[27,91],[62,62],[48,146],[110,207],[97,287]]){
        c.lineTo(sx+x,sy+y)
      }
      c.stroke()
      for(const [x,y] of [[0,0],[27,91],[62,62],[48,146],[110,207],[97,287]]){
        const size=5+rng()*13
        c.beginPath()
        c.fillStyle='#b29c6e'
        for(let i=0;i<8;i++){
          const r=i%2?size*.32:size, a=i*pi/4
          c.lineTo(sx+x+cos(a)*r,sy+y+sin(a)*r*.85)
        }
        c.fill()
      }
    }
    for(let j=0;j<374;j++){
      const size=rng()*2.5+.54
      c.fillStyle=j%3?'#efc790ad':'#fcd07c'
      c.fillRect(rng()*w,rng()*h,size,size)
    }
  })
  return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.004,roughness:.86,side:T.DoubleSide})
}

export function wizardHat(root,kit){
  // Model in the wing chair's coordinates, with +Z facing out of the seat.
  const chair=group(root,-1.67,0,-2.463)
  chair.rotation.y=.352
  const w=workshop(chair)
  const {place,ball,pipe,rod}=w
  function ring(m,x,y,z,r,tube,rot) {
    place(m,new T.TorusGeometry(r,tube,5,r<.02?12:22),x,y,z,rot)
  }
  const gold=kit.metal(0xffcf6d),brass=kit.metal(0xe6a448)
  const wood=kit.wood(0x493226,'y')
  const leather=kit.stone(0x523723)
  const felt=velvet(seed(571))
  const lining=new T.MeshStandardMaterial({color:0x211b21,side:T.DoubleSide})
  const silk=new T.MeshStandardMaterial({color:0xba9860,metalness:.28,roughness:.42})
  const glowStone=new T.MeshStandardMaterial({
    color:0x66e6de,emissive:0x00ad97,emissiveIntensity:.95,roughness:.14,metalness:.18
  })
  const Y=.59,Z=.184
  function gemStar(x,y,z,r,a=0) {
    const geo=new T.ExtrudeGeometry(star(),{
      depth:.18,bevelThickness:.038,bevelSize:.04,bevelSegments:1
    }).scale(r,r,r)
    place(silk,geo,x,y,z,[0,a,-.18])
  }
  function roundTrip(sample,n=48){
    return Array.from({length:n},(_,i)=>sample(tau*i/n))
  }

  // Wavy brim. Its leading edge hangs out over the front cushion.
  function brim(a,t) {
    const x=(.162+t*(.146+.012*sin(3*a)+.008*sin(5*a)))*sin(a)
    const z=Z+(.16+t*(.164+.044*cos(a)+.015*cos(2*a-.9)))*cos(a)
    const y=Y+.028+t*t*(.047+.039*sin(3*a+.6)+.032*sin(2*a-.83)+.025*cos(5*a))
    return [x,y,z]
  }
  place(felt,surface(52,7,(u,v)=>brim(tau*(u-.5),1-v)),0,0,0)
  place(lining,surface(52,5,(u,v)=>{
    const [x,y,z]=brim(tau*(u-.5),1-v)
    return [x,y-.012,z]
  }),0,0,0)
  pipe(lining,roundTrip(a=>brim(a,1)),.012,52,true)
  pipe(silk,roundTrip(a=>brim(a,1.063)),.004,52,true)
  pipe(brass,roundTrip(a=>brim(a,.901)),.0035,52,true)

  // A crown bent around a spline. Rings follow the changing normal, including
  // the overhanging point, with pinched folds just above the leather band.
  const spine=new T.CatmullRomCurve3([
    V(0,.018,.186),V(0,.174,.183),V(-.025,.335,.188),
    V(.043,.615,.167),V(.009,.759,.163),V(-.084,.873,.18),
    V(-.212,.899,.19),V(-.31,.824,.191),V(-.387,.794,.215)
  ])
  function crown(a,t,lift=0) {
    const center=spine.getPointAt(t)
    const dir=spine.getTangentAt(t)
    const l=Math.hypot(dir.x,dir.y)
    const d=t+.022*sin(3*a+7*t)+.014*cos(a*2)
    const pinch=Math.exp(-((d-.228)**2)/.005)*sin(106*d)*.015
    const r=.196*(1-t)**.86*(1+.04*sin(a*5+t*14)+.022*cos(a*8-t*4))+pinch+lift
    return [
      center.x+r*sin(a)*dir.y/l,
      Y+center.y-r*sin(a)*dir.x/l,
      center.z+r*cos(a)*.98
    ]
  }
  place(felt,surface(40,50,(u,t)=>crown((u-.5)*tau,t)),0,0,0)
  // Torqued saddle leather, piped edges and a crescent brooch.
  function band(a,t,lift=0) {
    const v=.044+t*.086+.012*sin(a+.76)
    const radius=.205-.185*v+.004*sin(a*4)+lift
    return [radius*sin(a),Y+.021+v*1.207,Z+radius*cos(a)]
  }
  place(leather,surface(56,5,(u,t)=>band(u*tau,t)),0,0,0)
  for(const k of [0,1])pipe(gold,roundTrip(a=>band(a,k,.002)),.0048,52,true)
  for(let i=0;i<18;i++){
    const a=i*tau/18
    ball(brass,...band(a,.5,.005),.008,.008,.008,6)
  }
  const brooch=new T.Shape()
  brooch.moveTo(.036,.071)
  brooch.bezierCurveTo(-.098,.089,-.105,-.094,.039,-.073)
  brooch.bezierCurveTo(-.029,-.044,-.032,.041,.036,.071)
  brooch.closePath()
  const ornament=new T.ExtrudeGeometry(brooch,{
    depth:.013,bevelThickness:.003,bevelSize:.002,bevelSegments:2
  })
  const [mx,my,mz]=band(.249,.54,.012)
  place(gold,ornament,mx,my,mz,[-.066,.249,-.354])
  gemStar(mx+.028,my+.009,mz+.012,.032,.24)
  ball(glowStone,mx+.027,my+.009,mz+.021,.011,.011,.011,9)
  const tip=crown(0,1)
  for(let j=0;j<4;j++)ring(brass,tip[0],tip[1]-.017*j,tip[2],.011,.002,[0,j*pi*.5,0])
  gemStar(tip[0],tip[1]-.092,tip[2],.041,.19)
  for(const [a,t,r] of [[.14,.313,.037],[-.8,.36,.019],[1.06,.409,.027],[.41,.516,.024]]){
    const [x,y,z]=crown(a,t,.006)
    gemStar(x,y,z,r,a)
  }

  // A split peacock quill, individual barbs traced in alternating pigments.
  const featherMap=painted(128,512,(c,width,height)=>{
    const g=c.createLinearGradient(0,0,0,height)
    for(const [k,col] of [[0,'#ffeaa5'],[.14,'#eb9366'],[.3,'#984978'],[.39,'#f2a960'],[.5,'#378f99'],[.8,'#72d7c4'],[1,'#1d4766']])g.addColorStop(k,col)
    c.fillStyle=g
    c.fillRect(0,0,width,height)
    for(let i=0;i<132;i++) {
      c.strokeStyle=i%3?'#20274168':'#fff5aeac'
      c.beginPath()
      c.moveTo(0,i*4-39)
      c.lineTo(64,i*4)
      c.lineTo(128,i*4-57)
      c.stroke()
    }
  })
  const feather=new T.MeshStandardMaterial({map:featherMap,side:T.DoubleSide})
  function quill(t) {
    return [.156+.169*t+.061*sin(t*2.95),Y+.124+.46*t-.034*t*t,.281-.057*t]
  }
  place(feather,surface(4,56,(u,v)=>{
    const [x,y,z]=quill(v)
    const side=2*u-1
    const split=side<0?[17,22,43]:[19,33,37,46]
    const s=split.includes(Math.round(56*v)) ? .38 : 1
    const d=side*.055*sin(v*pi)**.84*s
    return [x+d,y+.019*Math.abs(side)-d*(.39+.391*cos(v*pi)),z-.036*Math.abs(d/.06)]
  }),0,0,0)
  pipe(silk,Array.from({length:10},(_,i)=>quill(i/9)),.0035,20)

  // Fluted staff, resting on the rug and leaning against the chair arm.
  const staff=new T.CatmullRomCurve3([
    V(.824,.027,.16),V(.714,.53,.104),V(.654,.786,.052),
    V(.626,1.096,.02),V(.595,1.371,-.008),V(.557,1.523,-.044),
    V(.586,1.662,-.045)
  ])
  function shaft(a,t,offset=0){
    const p=staff.getPointAt(t)
    const r=.024+t*.012+.0028*cos(5*a+33*t)+offset
    return [p.x+r*sin(a),p.y,p.z+r*cos(a)]
  }
  place(wood,surface(24,56,(u,t)=>shaft(u*tau,t)),0,0,0)
  for(const t of [0,.048,.56,.671,.881,.926,.959]){
    const p=staff.getPointAt(t)
    rod(brass,p.toArray(),staff.getPointAt(t+.016).toArray(),.031+t*.014,.033+t*.014)
    ring(gold,...p.toArray(),.032+t*.015,.004,[pi/2,0,0])
  }
  for(let i=0;i<3;i++){
    pipe(gold,Array.from({length:43},(_,j)=>{
      const t=.05+j*.0215
      return shaft(tau*i/3+tau*t*1.8,t,.002)
    }),.0028,52)
  }
  place(leather,surface(24,8,(u,t)=>shaft(tau*u,.568+.109*t,.006)),0,0,0)
  pipe(brass,Array.from({length:96},(_,i)=>shaft(tau*i/12,.568+.109*i/95,.007)),.003,108)

  // Two tapering boughs curl around the lens, loosely bound with gold.
  const lens=V(.576,1.817,-.042)
  rod(gold,[.586,1.645,-.045],[.576,1.691,-.042],.04,.031)
  for(let i=0;i<5;i++){
    const a=i*tau/5+.18
    const claw=[[.014,-.183],[.049,-.126],[.067,-.092],[.068,-.065]]
    pipe(gold,claw.map(([r,h])=>[lens.x+r*sin(a),lens.y+h,lens.z+r*cos(a)]),.006,8)
  }
  for(const side of [-1,1]){
    const bough=new T.CatmullRomCurve3([
      V(.574,1.576,-.047),V(.589+side*.061,1.656,-.047),
      V(.572+side*.132,1.734,-.072),V(.576+side*.143,1.845,-.066),
      V(.554+side*.101,1.978,-.052),V(.535+side*.04,2.029,-.048),
      V(.521+side*.012,2.036,-.031)
    ])
    function twine(a,t,lift=0){
      const p=bough.getPointAt(t), tangent=bough.getTangentAt(t)
      const r=.036*(1-t**1.9)+.003+lift
      return [p.x+tangent.y*r*sin(a),p.y-tangent.x*r*sin(a),p.z+r*cos(a)]
    }
    place(wood,surface(14,30,(u,t)=>twine(tau*u,t)),0,0,0)
    const along=fn=>Array.from({length:27},(_,i)=>fn(i/26))
    pipe(gold,along(t=>twine(.15*side,t,.001)),.0058,34)
    pipe(brass,along(t=>twine(-side*11.5*t,t,.001)),.004,31)
    pipe(gold,[
      [.578,1.628,.008],[.58+side*.066,1.687,.036],
      [.58+side*.083,1.736,.019],[.58+side*.055,1.764,.036],
      [.58+side*.042,1.739,.031],[.58+side*.06,1.728,.016]
    ],.008,22)
    ball(gold,.58+side*.06,1.728,.016,.013,.013,.013,8)
  }
  ring(gold,.52,2.014,-.031,.027,.008,[0,.4,.6])
  gemStar(.52,2.044,-.03,.031,.31)

  // Alternating triangular facets and an emissive core, without another light.
  const crystalMaterial=new T.MeshStandardMaterial({
    flatShading:true,vertexColors:true,emissive:0x24efc9,roughness:.12,metalness:.31
  })
  const crystal=surface(6,4,(u,v)=>{
    const row=Math.round(4*v)
    const a=tau*u+[0,0,.415,.12,0][row]
    const r=[.0001,.074,.09,.071,.0001][row]
    return [r*sin(a),[-.152,-.056,.016,.077,.147][row],r*cos(a)]
  }).toNonIndexed()
  const palette=[0x0bb3a9,0x26b7b8,0x9bffe0,0xfffbcb,0x0c5891,0x70faf7]
  const hues=[]
  for(let i=0;i<crystal.attributes.position.count/3;i++){
    const tint=new T.Color(palette[(i*5+Math.floor(i/6))%palette.length])
    for(let j=0;j<3;j++)hues.push(...tint.toArray())
  }
  crystal.setAttribute('color',new T.Float32BufferAttribute(hues,3))
  place(crystalMaterial,crystal,...lens.toArray())
  w.finish()
  const halo=painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [p,a] of [[0,.54],[.24,.26],[.59,.058],[1,0]])g.addColorStop(p,'rgba(45,255,212,'+a+')')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,blending:T.AdditiveBlending,depthWrite:false}))
  glow.position.copy(lens)
  glow.position.z+=.07
  glow.scale.setScalar(.7)
  chair.add(glow)
  return t=>{
    const pulse=.5+.5*cos(t*1.68)
    crystalMaterial.emissiveIntensity=.61+pulse*.33
    glow.material.opacity=.72+.28*pulse
  }
}
