import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { clockFace, damask, landscape, leafVeins, mapChart, rug, spines, study } from './interiorArt.js'
import { painted, seed as makeSeed } from './craft.js'
import { apothecary } from './apothecary.js'
import { grimoire } from './grimoire.js'
import { wizardHat } from './wizardHat.js'
import { hearth } from './hearth.js'

const PI = Math.PI, half = PI / 2, tau = PI * 2
const up = new T.Vector3(0,1,0)

// Furniture is assembled in local coordinates, then batched across the room.
// Even the books, upholstery studs and foliage share geometry and draw calls.
export function createInterior(room, kit) {
  const colliders = []
  const updateHat=wizardHat(room,kit)
  const updateBook=grimoire(room,kit)
  const updateApothecary=apothecary(room,kit)
  let seed = 31942
  const rnd = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296
  const pick = arr => arr[Math.floor(rnd()*arr.length)]
  const oak = kit.wood(0xffffff,'x'), upright = kit.wood(0xffffff,'y')
  const brass = kit.metal(0xc29958), stone = kit.stone(0xffffff)
  const plain = new T.MeshStandardMaterial({ roughness:.82 })
  const crockery = new T.MeshStandardMaterial({ roughness:.19 })
  const artRandom=makeSeed(617)
  const weave = damask(artRandom)
  weave.repeat.set(1.45,1.45)
  const cloth = new T.MeshStandardMaterial({map:weave,bumpMap:weave,bumpScale:.015,roughness:.92})
  const ao = new T.MeshBasicMaterial({
    transparent:true, depthWrite:false, color:0x1a0b06,
    map:painted(128,128,c=>{
      const g=c.createRadialGradient(64,64,3,64,64,64)
      g.addColorStop(0,'rgba(255,255,255,.86)')
      g.addColorStop(.6,'rgba(255,255,255,.54)')
      g.addColorStop(1,'rgba(255,255,255,0)')
      c.fillStyle=g
      c.fillRect(0,0,128,128)
    })
  })
  const cube = new T.BoxGeometry(), soft = new RoundedBoxGeometry(1,1,1,2,.19)
  const round = new T.SphereGeometry(.5,12,8)
  const low = new T.SphereGeometry(.5,7,5)
  const post = new T.CylinderGeometry(1,1,1,16)
  const platter = new T.CylinderGeometry(1,1,1,52)
  const cone = new T.CylinderGeometry(1,.65,1,16)
  const circle = new T.TorusGeometry(1,.055,6,32)
  const plane = new T.PlaneGeometry()
  const batches = new Map()
  const temp=new T.Object3D()
  let parent=new T.Matrix4()
  function setTransform(x,y,z,rx=0,ry=0,rz=0) {
    temp.position.set(x,y,z)
    temp.rotation.set(rx,ry,rz,'YXZ')
    temp.scale.set(1,1,1)
  }
  function group(x,y,z,ry,fn,rx=0,rz=0) {
    const save=parent
    setTransform(x,y,z,rx,ry,rz)
    temp.updateMatrix()
    parent=save.clone().multiply(temp.matrix)
    fn()
    parent=save
  }
  function place(geo,mat,color,w,h,d) {
    const key=geo.id+'-'+mat.id
    let batch=batches.get(key)
    if(!batch){
      batch={geo,mat,items:[]}
      batches.set(key,batch)
    }
    temp.scale.set(w,h,d)
    temp.updateMatrix()
    batch.items.push([parent.clone().multiply(temp.matrix),new T.Color(color)])
  }
  function box(x,y,z,w,h,d,color,mat=plain,geo=cube) {
    setTransform(x,y,z)
    place(geo,mat,color,w,h,d)
  }
  function ball(x,y,z,w,h,d,color,mat=plain,geo=round) {
    box(x,y,z,w,h,d,color,mat,geo)
  }
  function rod(a,b,r,color=white,mat=brass,geo=post) {
    const v = new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const h = v.length()
    setTransform(a[0]+v.x/2,a[1]+v.y/2,a[2]+v.z/2)
    temp.quaternion.setFromUnitVectors(up,v.normalize())
    place(geo,mat,color,r,h,r)
  }
  function cyl(x,y,z,r,h,color,mat=plain,geo=post) {
    box(x,y,z,r,h,r,color,mat,geo)
  }
  function ring(x,y,z,r,color=white,mat=brass,tilt=0) {
    setTransform(x,y,z,tilt)
    place(circle,mat,color,r,r,r)
  }
  function decal(tex,geo,x,y,z,w,h,rx=0) {
    const mat = new T.MeshStandardMaterial({map:tex, roughness:.92})
    setTransform(x,y,z,rx)
    place(geo,mat,white,w,h,1)
  }
  function shade(x,y,z,w,d) {
    setTransform(x,y,z,-half)
    place(plane,ao,white,w,d,1)
  }
  const white=0xffffff, mahogany=0x62412b, walnut=0x412c20, cherry=0x87593c
  const gold=0xffdf9f, dark=0x493730, ivory=0xe6d4ab
  const covers=[0x6d4034,0x3a4a43,0x583829,0x394048,0x7b502d,0x6a2721,0x41422f,0x4c312a,0x836042,0x463e2f]
  const leaves=[0x637034,0x686332,0x92934b,0x315037,0x554c28]
  const leafMaterial = new T.MeshStandardMaterial({
    side:T.DoubleSide, map:leafVeins(artRandom), roughness:.61
  })
  // Curled leaves with a raised central rib, folded flanks and trailing tips.
  const leaf = new T.PlaneGeometry(1,1,9,4)
  const p = leaf.attributes.position
  for(let i=0;i<p.count;i++){
    const t=p.getX(i)+.5, side=p.getY(i)*2
    const spread=Math.pow(Math.max(0,Math.sin(Math.PI*t**.76)),.71)
    p.setXYZ(i,t,.5*side*spread,.21*Math.sin(t*PI)-.13*t*t-.092*spread*Math.abs(side))
  }
  leaf.computeVertexNormals()

  function plant(x,y,z,s,drape=false) {
    const pot=pick([0x7a4028,0x395a51,0xa98b62])
    cyl(x,y+s*.405,z,s*.49,s*.81,pot,crockery,cone)
    cyl(x,y+s*.772,z,s*.525,s*.13,pot,crockery)
    cyl(x,y+s*.845,z,s*.47,s*.04,0x422c21)
    cyl(x,y+s*.665,z,s*.475,s*.038,white,brass)
    for(let j=0;j<12;j++) group(x,y+s*.85,z,tau*j/12,()=>{
      const reach=s*(.54+rnd()*.5), height=s*(rnd()*1.35+.24)
      const stem=pick(leaves)
      rod([0,0,0],[reach*.75,height,0],s*.014,stem,plain)
      for(let i=1;i<=4;i++){
        const t=i*.25,k=i%2?1:-1
        const len=s*(.61+artRandom()*.28)
        setTransform(t*reach*.75,height*t,0,-1.4+artRandom()*.81,k*(.57+artRandom()*.4),.08+t*.62)
        place(leaf,leafMaterial,pick(leaves),len,len*(.43+artRandom()*.23),len)
      }
    })
    if(drape) {
      for(let j=0;j<4;j++) {
        const a=(j-1.5)*.114
        const top=y+s*.83
        rod([x,top,z],[x+a,y,z+s*.91],.005,0x4f692a,plain)
        const len=s*(1+rnd()*2.3)
        rod([x+a,y,z+s*.91],[x+a,y-len,z+s*.91],.005,0x4f692a,plain)
        for(let i=0;i<12;i++){
          const side=i%2?1:-1
          const scale=s*(.59-.016*i)*(.83+.36*artRandom())
          setTransform(x+a,y-i*len/12,z+s*.936,-.33,-.37*side,-half+side*(.64+artRandom()*.54))
          place(leaf,leafMaterial,pick(leaves),scale,scale*.78,scale)
        }
      }
    }
  }

  // Small piles of volumes break up the ordered rows.
  function stack(x,y,z,n) {
    for(let i=0;i<n;i++) group(x,y+.027+i*.054,z,rnd()*.43-.215,()=>{
      const w=.268+rnd()*.092, c=pick(covers)
      box(0,0,0,w,.054,.246,c)
      box(0,0,.008,w-.018,.04,.236,ivory)
      box(0,0,-.115,w,.052,.02,c)
    })
  }
  const spinePoints=[],spineUV=[],spineIndices=[]
  function spine(x,y,z,w,h,color) {
    const col=covers.indexOf(color), row=Math.floor(artRandom()*2)
    const offset=spinePoints.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const pt=new T.Vector3(x+(u-.5)*w,y+h*v,z).applyMatrix4(parent)
      spinePoints.push(pt.x,pt.y,pt.z)
      spineUV.push((col+.012+.976*u)/covers.length,(row+.004+.992*v)*.5)
    }
    for(const id of [0,1,2,2,3,0])spineIndices.push(offset+id)
  }
  function library(x,z,width,n,angle) {
    group(x,0,z,angle,()=>{
      const bay=width/n, span=bay-.107
      shade(0,.004,.33,width*1.34,1.3)
      box(0,1.684,.106,width,3.33,.075,0x271910,upright)
      for(const [y,h,d,c] of [[.11,.22,.55,walnut],[.23,.05,.58,cherry],[3.32,.17,.52,walnut],[3.46,.105,.596,mahogany],[3.54,.052,.63,cherry]]){
        box(0,y,d*.5,width+.134,h,d,c,oak)
      }
      for(let i=0;i<=n;i++){
        const xx=i*bay-width/2
        box(xx,1.75,.274,.102,3.27,.468,mahogany,upright)
        box(xx,1.75,.51,.063,3.27,.038,cherry,upright)
        for(const y of [.29,.369,3.13,3.21])box(xx,y,.31,.14,.058,.484,walnut,oak)
        for(const v of [-1,0,1])cyl(xx+.021*v,1.764,.533,.009,2.73,mahogany,upright)
        for(const y of [.418,3.071])box(xx,y,.492,.119,.018,.107,white,brass)
        ball(xx,3.326,.52,.075,.095,.042,gold,brass,low)
      }
      for(let b=0;b<n;b++){
        const xx=(b+.5)*bay-width/2
        box(xx,.536,.394,span,.541,.143,walnut,upright)
        box(xx,.531,.47,span-.106,.413,.02,mahogany,upright)
        for(const s of [-1,1]){
          box(xx,.535+s*.195,.49,span-.116,.017,.018,cherry,oak)
          box(xx+s*(span/2-.062),.535,.49,.017,.405,.018,cherry,upright)
          group(xx+s*(span*.5-.088),3.146,.514,0,()=>{
            box(0,0,0,.246,.057,.052,mahogany,oak)
          },0,-s*PI/4)
        }
        for(let k=-4;k<=4;k++){
          const v=xx+k*span*.1
          box(v,3.276,.517,.041,.095,.046,cherry,upright)
          ball(v,3.23,.524,.027,.034,.019,mahogany,upright,low)
        }
        box(xx,3.418,.529,span,.017,.022,white,brass)
        if(b%2===0)stack(xx-.1,3.566,.311,2+b%3)
        else {
          box(xx,3.697,.316,.437,.253,.312,walnut,oak)
          box(xx,3.808,.316,.449,.055,.333,mahogany,oak)
          for(const s of [-1,1])box(xx+s*.149,3.695,.318,.018,.259,.33,gold,brass)
          box(xx,3.764,.497,.049,.102,.026,gold,brass)
        }
        ball(xx+.28,.562,.507,.053,.053,.061,gold,brass)
        for(let j=0;j<6;j++){
          const y=.828+j*.41
          box(xx,y,.308,span,.052,.394,mahogany,oak)
          box(xx,y,.51,span,.016,.014,cherry,oak)
          if(angle===-half&&(j===1||j===3))continue
          const open=rnd()>.72
          if(open)stack(xx+.5*span-.209,y+.027,.314,3+Math.floor(rnd()*3))
          const end=xx+span/2-(open ? .415 : 0)
          let pos=xx-span/2+.009
          let color=pick(covers),h=.32
          while(pos<end-.048){
            const w=Math.min(end-pos,.04+rnd()*.056)
            if(rnd()>.45){color=pick(covers); h=.219+rnd()*.148}
            const xx=pos+w*.5, z=.395+rnd()*.058
            box(xx,y+.026+h/2,z-.12,w-.003,h,.24,color)
            box(xx,y+h+.025,z-.12,w-.014,.002,.201,0xdfbf85)
            spine(xx,y+.026,z+.001,w-.003,h,color)
            for(const diff of [.012,h-.012]){
              box(xx,y+.026+diff,z+.002,w*.91,.003,.004,0xffefa1,brass)
            }
            pos+=w
          }
        }
      }
    })
  }
  library(-4.48,1.95,3.28,3,half)
  colliders.push([-4.5,-3.88,.19,3.72])
  library(4.48,1.78,3.8,4,-half)
  colliders.push([3.88,4.5,-.22,3.8])
  const bindings=new T.BufferGeometry()
  bindings.setAttribute('position',new T.Float32BufferAttribute(spinePoints,3))
  bindings.setAttribute('uv',new T.Float32BufferAttribute(spineUV,2))
  bindings.setIndex(spineIndices)
  bindings.computeVertexNormals()
  decal(spines(artRandom,covers),bindings,0,0,0,1,1)

  let clockUpdate
  const fireUpdate=hearth(room,kit)
  group(-4.48,.409,-1.55,half,()=>{
    shade(0,-.405,.638,4.42,2.528)
    rod([0,2.809,.53],[0,2.809,.685],.633,walnut,oak,platter)
    decal(clockFace(rnd),new T.CircleGeometry(1,64),0,2.809,.692,.572,.572)
    ring(0,2.809,.686,.59)
    ring(0,2.809,.711,.539,0x624428)
    const handProfile=new T.Shape()
    handProfile.moveTo(0,1)
    for(const [u,v] of [[.092,.749],[.034,.683],[.026,.091],[.08,0],[.022,-.19],[-.022,-.19],
      [-.08,0],[-.026,.091],[-.034,.683],[-.092,.749]]) handProfile.lineTo(u,v)
    handProfile.closePath()
    const hands = new T.InstancedMesh(new T.ExtrudeGeometry(handProfile,{
      depth:.008,bevelThickness:.002,bevelSize:.003,bevelSegments:1
    }),plain,3)
    hands.applyMatrix4(parent)
    hands.receiveShadow=true
    hands.frustumCulled=false
    for(const [i,c] of [0x2b1a17,0x441f14,0xe7653c].entries())hands.setColorAt(i,new T.Color(c))
    room.add(hands)
    clockUpdate = t=>{
      const hours=10.16667+t/3600
      for(let i=0;i<3;i++){
        const angle = i===2 ? Math.floor(t)/60 : i===1 ? hours : hours/12
        setTransform(0,2.809,.722+i*.014,0,0,-tau*angle)
        temp.scale.set(i===2?.159:.42,i===0?.315:.468,1)
        temp.updateMatrix()
        hands.setMatrixAt(i,temp.matrix)
      }
      hands.instanceMatrix.needsUpdate=true
    }
    clockUpdate(0)
    ball(0,2.809,.759,.117,.117,.076,gold,brass)
    for(const s of [-1,1]){
      for(let k=0;k<4;k++){
        const x=.68+.119*k
        const h=.544-.052*k+.055*Math.cos(4*k)
        cyl(s*x,2.809,.621,.041,h,mahogany,upright)
        cyl(s*x,2.809,.651,.013,h,white,brass)
        for(const d of [-1,1])ball(s*x,2.809+d*.5*h,.637,.079,.084,.063,white,brass,low)
      }
    }
    plant(-1.17,2.056,1.003,.261,true)
    stack(.865,2.056,.793,3)
    const wick=new T.MeshBasicMaterial({color:new T.Color(4.5,1.93,.37)})
    for (let i=0;i<3;i++) {
      const x=1.127+.121*i,h=.388+i%2*.233,z=.9-i*.143
      cyl(x,2.118,z,.092,.13,white,brass)
      cyl(x,2.056+h/2,z,.024,h,white,brass)
      cyl(x,2.056+h,z,.087,.042,white,brass)
      cyl(x,2.19+h,z,.047,.25,ivory)
      ball(x,2.347+h,z,.031,.073,.031,white,wick)
    }
  })
  colliders.push([-4.5,-3.03,-3.205,.078])

  // Knotted wool, with loose tassels along the short edges.
  group(-1.244,0,-.26,.027,()=>{
    box(0,.014,0,3.756,.023,5.464,0x4d2920)
    decal(rug(rnd),plane,0,.027,0,3.756,5.464,-half)
    for(const side of [-1,1])for(let i=0;i<182;i++) {
      box(-1.854+i*.0205,.018,side*2.758,.012,.012,.097+rnd()*.048,pick([ivory,0xd8b28d,0xeaca94]))
    }
  })

  const corners=[]
  for(let i=0;i<4;i++)for(let j=0;j<=4;j++){
    const x=(i===0||i===3) ? .31 : -.31, y=i<2 ? .31 : -.31
    const a=(i+j/4)*half
    corners.push(new T.Vector3(x+.19*Math.cos(a),y+.19*Math.sin(a),0))
  }
  const cord=new T.TubeGeometry(new T.CatmullRomCurve3(corners,true),48,.011,5,true)
  function welt(x,y,z,w,h,color,rx=0) {
    setTransform(x,y,z,rx)
    place(cord,cloth,color,w,h,.68)
  }
  function pillow(x,y,z,color,thread,yaw,lean) {
    group(x,y,z,yaw,()=>{
      box(0,0,0,.474,.469,.216,color,cloth,soft)
      welt(0,0,.043,.474,.469,thread)
      ball(0,0,.12,.234,.227,.022,thread,cloth)
      for(let i=0;i<12;i++) {
        const a=i*tau/12
        setTransform(.124*Math.sin(a),.124*Math.cos(a),.122,0,0,-a)
        place(low,cloth,color,.05,.093,.022)
      }
      ball(0,0,.139,.066,.066,.019,color,cloth,low)
    },lean,yaw*.21)
  }

  function seating(x,z,yaw,color,accent,n) {
    const w=n*.72+.436
    group(x,0,z,yaw,()=>{
      const floor = n === 1 ? .027 : 0
      shade(0,floor+.003,0,w*1.54,1.58)
      for(const side of [-1,1])for(const end of [-1,1]) {
        const xx=side*(w*.5-.138),zz=end*.354
        cyl(xx,.149,zz,.058,.214,walnut,upright,cone)
        cyl(xx,floor+.046,zz,.047,.092,white,brass)
        ball(xx,.218,zz,.155,.101,.155,mahogany,upright)
        shade(xx,floor+.005,zz,.351,.341)
      }
      box(0,.293,0,w,.211,.969,mahogany,oak,soft)
      box(0,.342,0,w+.02,.174,1.003,color,cloth,soft)
      box(0,.965,-.383,w,.81,.239,color,cloth,soft)
      // A turned frame follows the upholstered back and rolled arms.
      box(0,1.353,-.436,w+.05,.09,.127,mahogany,oak,soft)
      box(0,1.39,-.436,w,.017,.117,cherry,oak)
      for(const s of [-1,1]){
        const a=s*(w/2-.006)
        cyl(a,.884,-.385,.042,1.05,mahogany,upright)
        cyl(a,1.38,-.385,.05,.032,gold,brass)
        ball(a,1.439,-.385,.103,.11,.103,cherry,upright)
        rod([a,.676,-.382],[a,.676,.388],.034,mahogany,oak)
        cyl(a,.516,.374,.042,.36,mahogany,upright)
        for(const y of [.411,.612])cyl(a,y,.374,.048,.033,gold,brass)
      }
      // Walnut stretcher and narrow welt along the back of each chair.
      box(0,.513,-.457,w-.059,.232,.071,mahogany,oak,soft)
      box(0,.621,-.488,w-.092,.023,.023,white,brass)
      for (const side of [-1,1]) {
        box(side*(w*.5-.101),.886,-.506,.017,.567,.016,accent,cloth)
        ball(side*(w*.5-.101),.618,-.512,.04,.04,.024,gold,brass,low)
      }
      for(let i=0;i<n;i++){
        const xx=.72*(i-(n-1)*.5)
        box(xx,.481,.089,.712,.217,.827,color,cloth,soft)
        welt(xx,.533,.089,.712,.827,accent,half)
        group(xx,.936,-.286,0,()=>{
          box(0,0,0,.771,.957,.304,color,cloth,soft)
          welt(0,0,.089,.771,.957,accent)
          for(let row=0;row<3;row++) for(let k=-1;k<=1;k++){
            const v=k*.197+(row%2?.042:0)
            ball(v,.199*row-.099,.153,.038,.038,.026,accent,cloth,low)
          }
        },-.144)
      }
      for(const side of [-1,1]){
        const xx=side*(w*.5-.106)
        box(xx,.532,-.012,.24,.486,.934,color,cloth,soft)
        box(xx,.759,-.006,.296,.239,1.022,color,cloth,soft)
        welt(xx,.812,-.006,.296,1.022,accent,half)
        box(xx,1.023,-.263,.246,.695,.368,color,cloth,soft)
        ball(xx,.759,.49,.246,.207,.071,accent,cloth)
        ball(xx,.759,.525,.198,.169,.049,color,cloth)
        ball(xx,.759,.547,.042,.042,.022,gold,brass,low)
        for(let i=0;i<5;i++)ball(xx,.347+i*.061,.456,.02,.02,.018,gold,brass,low)
      }
      for(let i=0;i<14*n;i++)ball((i/(14*n-1)-.5)*(w-.22),.33,.502,.018,.018,.013,gold,brass,low)
      if(z>0)pillow(w*.5-.468,.807,.024,accent,ivory,-.315,-.273)
      if(n>1)pillow(-w*.5+.483,.814,.067,0x595635,ivory,.527,-.318)
    })
  }
  seating(-1.67,-2.463,.352,0x545b3d,0xb18c5c,1)
  colliders.push([-2.362,-.954,-3.073,-1.813],[-1.01,-.796,-2.77,-2.54])
  seating(-1.61,1.658,PI-.392,0x752932,0xb08c58,1)
  colliders.push([-2.31,-.933,.972,2.306])
  seating(.006,3.338,PI,0x7d6247,0x6b2e2a,3)
  colliders.push([-1.395,1.399,2.81,3.92])
  // Chamfered tea table, turned central pedestal and porcelain service.
  function cup(x,y,z) {
    shade(x,y+.003,z,.25,.25)
    cyl(x,y+.009,z,.109,.014,ivory,crockery)
    cyl(x,y+.065,z,.067,.103,ivory,crockery,cone)
    cyl(x,y+.108,z,.068,.009,white,brass)
    cyl(x,y+.118,z,.058,.003,0x843314,crockery)
    ring(x+.076,y+.071,z,.028,ivory,crockery)
  }
  group(-1.524,0,-.251,-.178,()=>{
    shade(0,.034,0,1.741,1.537)
    for(const a of [0,half,PI,-half])group(0,0,0,a,()=>{
      rod([0,.206,0],[.473,.112,0],.056,mahogany,oak)
      ball(.47,.095,0,.119,.132,.119,walnut,oak)
      cyl(.47,.052,0,.048,.042,white,brass)
    })
    cyl(0,.302,0,.107,.497,mahogany,upright)
    ball(0,.295,0,.312,.239,.312,cherry,upright)
    for(const y of [.16,.419]) cyl(0,y,0,.136,.029,white,brass)
    cyl(0,.49,0,.647,.09,walnut,oak,cone)
    cyl(0,.532,0,.689,.047,mahogany,oak,platter)
    cyl(0,.561,0,.674,.011,gold,brass,platter)
    cyl(0,.582,0,.693,.04,cherry,oak,platter)
    cyl(0,.6021,0,.588,.001,walnut,oak,platter)
    cyl(0,.6026,0,.552,.001,0x3c4130,stone,platter)
    for(let j=0;j<24;j++){
      group(0,.605,0,.2618*j,()=>box(.59,0,0,.031,.003,.032,gold,brass),0)
    }
    stack(.132,.606,-.341,2)
    cup(.292,.602,.061)
    cup(.069,.602,.411)
    group(-.263,.604,-.167,.52,()=>{
      shade(0,.003,0,.402,.362)
      ball(0,.126,0,.28,.248,.28,ivory,crockery)
      cyl(0,.061,0,.12,.022,0x325a69,crockery)
      cyl(0,.229,0,.094,.036,0x325a69,crockery)
      cyl(0,.248,0,.101,.021,white,brass)
      ball(0,.277,0,.058,.059,.058,white,brass)
      ring(.155,.134,0,.079,0x325a69,crockery)
      rod([-.224,.231,0],[-.098,.098,0],.048,ivory,crockery,cone)
      rod([-.239,.225,0],[-.206,.217,0],.032,gold,brass)
    })
  })
  colliders.push([-2.19,-.864,-.918,.414])

  // Twilight over the southern mountains.
  group(.006,2.55,3.953,PI,()=>{
    box(0,0,0,2.713,1.492,.101,walnut,oak)
    box(0,0,.048,2.606,1.38,.071,white,brass)
    box(0,0,.075,2.552,1.314,.047,0x4c281d,oak)
    decal(landscape(rnd),plane,0,0,.101,2.483,1.229)
    for(const s of [-1,1]) {
      box(0,s*.694,.059,2.72,.054,.077,cherry,oak)
      box(s*1.303,0,.059,.054,1.334,.077,cherry,upright)
    }
  })
  // Botanical plates and star charts from the owner's travels.
  for (const [x,y,w,kind] of [
    [-2.078,2.405,1.072,2],[-3.161,2.73,.711,1]
  ]){
    group(x,y,3.971,PI,()=>{
      const h=w*1.28
      box(0,0,0,w,h,.074,walnut,oak)
      box(0,0,.036,w-.063,h-.063,.018,white,brass)
      box(0,0,.048,w-.098,h-.098,.011,ivory)
      decal(study(artRandom,kind),plane,0,0,.055,w-.19,h-.203)
      for(const s of [-1,1])for(const t of [-1,1]){
        const a=s*(w/2-.026),b=t*(h/2-.026)
        box(a-s*.041,b,.049,.12,.027,.021,gold,brass)
        box(a,b-t*.042,.049,.027,.12,.021,gold,brass)
        ball(a,b,.062,.022,.022,.013,dark,brass,low)
      }
      rod([-.25*w,h*.5,.005],[0,h*.5+.136,.005],.004)
      rod([.25*w,h*.5,.005],[0,h*.5+.136,.005],.004)
      ball(0,h*.5+.136,.008,.043,.043,.027,white,brass,low)
    })
  }
  group(-3.323,0,3.398,.07,()=>{
    stack(-.223,0,.016,7)
    stack(.177,0,.015,4)
    stack(-.058,0,-.285,6)
    stack(-.241,0,.317,2)
  })
  colliders.push([-3.78,-3.01,2.958,3.81])
  plant(-2.808,0,3.038,.58)
  shade(-2.808,.004,3.038,1.03,.9)
  colliders.push([-3.11,-2.511,2.738,3.343])
  plant(-3.61,0,-3.485,.35)
  shade(-3.61,.004,-3.485,.65,.67)
  colliders.push([-3.809,-3.408,-3.675,-3.288])

  // The travelling cartographer's desk.
  group(3.897,0,-1.865,-half,()=>{
    shade(0,.005,0,2.87,1.44)
    for(const s of [-1,1]) {
      for(const t of [-1,1]){
        const x=s*.895,z=t*.28
        cyl(x,.356,z,.06,.664,walnut,upright,cone)
        cyl(x,.05,z,.047,.1,white,brass)
        ball(x,.467,z,.123,.171,.123,mahogany,upright)
      }
      box(s*.771,.564,0,.414,.309,.696,walnut,oak)
      for(const y of [.492,.636]) {
        box(s*.771,y,.36,.374,.129,.056,mahogany,oak)
        ball(s*.771,y,.407,.063,.054,.053,white,brass)
      }
    }
    box(0,.685,0,2.047,.129,.727,walnut,oak)
    box(0,.765,0,2.115,.064,.813,cherry,oak)
    box(0,.797,.072,.93,.007,.543,0x373924)
    box(0,.804,.072,.78,.008,.459,0xf1d49d)
    for(const s of [-1,1])rod([s*.385,.829,-.169],[s*.385,.829,.315],.035,ivory)
    decal(mapChart(rnd),plane,0,.81,.072,.745,.458,-half)
    stack(-.647,.798,.148,4)
    plant(-.849,.799,-.174,.183)
    cup(.477,.8,.228)
    group(.739,.798,-.064,-.419,()=>{
      cyl(0,.027,0,.196,.052,mahogany,oak)
      cyl(0,.129,0,.042,.227,white,brass)
      cyl(0,.186,0,.078,.048,gold,brass)
      const y=.447
      ring(0,y,0,.249)
      ring(0,y,0,.264,white,brass,half)
      group(0,y,0,.493,()=>{
        ring(0,0,0,.225,gold,brass)
        group(0,0,0,half,()=>ring(0,0,0,.222))
        ring(0,0,0,.218,white,brass,half)
        rod([0,-.277,0],[0,.277,0],.01)
        ball(0,0,0,.214,.214,.214,0xb7c8b2,brass)
      },.3,.48)
    })
  })
  colliders.push([3.477,4.315,-2.931,-.809])
  group(3.172,0,-1.391,.13,()=>{
    shade(0,.004,0,.847,.799)
    for(const x of [-.159,.159])for(const z of [-.159,.159]){
      rod([x,.001,z],[x*.756,.46,z*.756],.029,mahogany,upright)
    }
    cyl(0,.445,0,.241,.083,mahogany,oak)
    ball(0,.496,0,.518,.122,.518,0x4c4932,cloth)
  })
  colliders.push([2.914,3.427,-1.638,-1.142])
  for(const {geo,mat,items} of batches.values()){
    const instances = new T.InstancedMesh(geo,mat,items.length)
    let k=0
    for(const [matrix,color] of items){
      instances.setMatrixAt(k,matrix)
      instances.setColorAt(k++,color)
    }
    instances.castShadow = mat!==ao && geo!==plane
    instances.receiveShadow = mat!==ao
    room.add(instances)
  }
  return {colliders, update(t,dt,camera){
    clockUpdate(t)
    updateHat(t)
    updateBook(t)
    updateApothecary(t)
    fireUpdate(t,camera)
  }}
}
