import {foothold} from './circuit.js'
import * as T from 'three'
import {bronze as alloy} from './finishes.js'
import {shoeMetal,rub,turf} from './drive-wear.js'

const {sin, cos, PI, hypot} = Math
const TAU = PI * 2
export const stride = 3.6
export const stance = .75
export const legPhase = (sx,sz) => (sx>0?.25:.75)+(sz>0?0:.25)
export const hipSocket = (sx,sz) => [sx*5.3,4.65,sz*3.55]
const upperLength = 3.4, lowerLength = 4.68, ankleHeight = 1.39
const soot = 0x181821, iron = 0x42424c, steel = 0x857770, ink = 0x182442, navy = 0x203353
const bronze = 0x70422c, copper = 0xb46c3c, brass = 0xd49547, gold = 0xf6bc65, light = 0xffdb91
const jade = 0x447276
const V = (x,y,z) => new T.Vector3(x,y,z)
const alongZ = [PI / 2, 0, 0], alongX = [0, 0, -PI / 2]

// One indexed, vertex-coloured surface per moving rigid part. The shared
// copies on the four limbs remain shared meshes when exported to glTF.
function smith(part) {
  const vertices=[], normals=[], colors=[], indices=[],uv=[]
  const p=V(), n=V(), tint=new T.Color(), q=new T.Quaternion()
  function vertex(x,y,z,nx,ny,nz,u,v,lathed=false) {
    vertices.push(x,y,z)
    normals.push(nx,ny,nz)
    colors.push(tint.r,tint.g,tint.b)
    if(part!=='boot')uv.push(u,v)
    else{
      // Put the wrap seam in a gap between toes. Turned rings already
      // split the seam, so use their continuous circumferential UVs.
      const flat=Math.abs(ny)>.995
      const around=lathed?u-.3125:T.MathUtils.euclideanModulo(Math.atan2(x,z)/TAU-.3125,1)
      uv.push(flat?.5+.24*x:around,(.08+y+(flat?.031*z:0))/2.16)
    }
  }
  function add(g,c,center,rotation) {
    const {position:a,normal:b}=g.attributes, off=vertices.length/3
    tint.set(c)
    if(rotation?.isQuaternion)q.copy(rotation)
    else if(rotation)q.setFromEuler(new T.Euler(...rotation))
    else q.identity()
    for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyQuaternion(q)
      n.fromBufferAttribute(b,i).applyQuaternion(q)
      vertex(p.x+center[0],p.y+center[1],p.z+center[2],n.x,n.y,n.z,g.attributes.uv.getX(i),g.attributes.uv.getY(i),
        !rotation&&g.type==='CylinderGeometry')
    }
    for(const id of g.index.array)indices.push(id+off)
  }
  function face(c,...pts) {
    const off=vertices.length/3
    p.set(...pts[0])
    n.subVectors(V(...pts[1]),p).cross(V(...pts[2]).sub(p)).normalize()
    tint.set(c)
    const across=V(...pts[1]).sub(p).normalize(),along=n.clone().cross(across)
    for(const pt of pts){
      const delta=V(...pt).sub(p)
      vertex(...pt,n.x,n.y,n.z,across.dot(delta),along.dot(delta))
    }
    for(let i=1;i<pts.length-1;i++)indices.push(off,off+i,off+i+1)
  }
  // Two convex section loops with matching winding, viewed from the second end.
  function shell(c,a,b) {
    face(c,...[...a].reverse())
    face(c,...b)
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      face(c,a[i],a[j],b[j],b[i])
    }
  }
  function box(c,center,size,rot) { add(new T.BoxGeometry(...size),c,center,rot) }
  function disk(c,center,r,h,rot=alongZ,sides=16,top=r) {
    add(new T.CylinderGeometry(top,r,h,sides),c,center,rot)
  }
  function rod(c,a,b,r,top=r,sides=7) {
    const dir=V(...b).sub(V(...a))
    const g=new T.CylinderGeometry(top,r,dir.length(),sides)
    add(g,c,V(...a).lerp(V(...b),.5).toArray(),new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
  }
  function hoop(c,center,r,tube,rot,sides=24) {
    add(new T.TorusGeometry(r,tube,5,sides),c,center,rot)
  }
  function pipe(c,path,r,steps=10) {
    add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(pt=>V(...pt))),steps,r,6),c,[0,0,0])
  }
  function sphere(c,center,size,sides=12) {
    add(new T.SphereGeometry(1,sides,Math.ceil(sides*.56)).scale(...size),c,center)
  }
  // A shallow boss with alternating long and short gilded rays.
  function rose(x,y,z,r,sign) {
    for(let i=0;i<8;i++){
      const a=i*TAU/8, l=i%2?.7:1
      const pt=(angle,k)=>[x+r*k*cos(angle), y+r*k*sin(angle), z]
      const center=[x,y,z+sign*r*.178], tip=pt(a,l)
      face(gold,center,pt(a-sign*.39,.25),tip)
      face(copper,center,tip,pt(a+sign*.39,.25))
    }
    disk(brass,[x,y,z+.18*sign*r],r*.139,.078*r,alongZ,8)
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    rub(g,part)
    return g
  }
  return {add,face,shell,box,disk,rod,hoop,pipe,sphere,rose,finish}
}

// Chamfered castings lofted along the link's local X axis.
function section(x,h,w,k=.063) {
  return [[h-k,w],[-h+k,w],[-h,w-k],[-h,-w+k],[-h+k,-w],[h-k,-w],[h,-w+k],[h,w-k]]
    .map(([y,z])=>[x,y,z])
}

function thigh() {
  const b=smith('beam')
  b.shell(soot,section(.13,.441,.535),section(3.21,.429,.533))
  b.shell(navy,section(.509,.413,.57),section(2.85,.372,.57))
  for(const k of [-1,1]){
    for(const h of [-1,1]){
      b.box(bronze,[1.69,h*.383,k*.539],[2.58,.121,.116])
      b.box(gold,[1.69,h*.352,k*.594],[2.48,.037,.028])
    }
    b.rod(steel,[.26,-.44,k*.32],[3.03,-.44,k*.32],.103,.103,10)
    b.rod(brass,[.289,-.44,k*.32],[1.908,-.44,k*.32],.137,.137,10)
    b.disk(bronze,[1.831,-.44,k*.32],.166,.164,alongX,10)
    b.rose(1.702,0,.58*k,.264,k)
    for(const d of [-1,1]){
      const x=1.702+d*.554
      b.box(brass,[x,0,.583*k],[.575,.031,.022])
      for(const h of [-1,1]){
        b.box(gold,[x-.148*d,h*.087,.583*k],[.28,.021,.026],[0,0,-d*h*.391])
        b.box(brass,[x+.204*d,h*.086,.583*k],[.19,.019,.024],[0,0,d*h*.65])
      }
      b.box(gold,[x+.04*d,0,.599*k],[.083,.083,.034],[0,0,PI/4])
    }
  }
  for(const x of [.51,2.84]){
    b.shell(bronze,section(x-.113,.471,.629),section(x+.113,.471,.629))
    b.shell(brass,section(x-.034,.483,.638),section(x+.034,.483,.638))
  }
  return b.finish()
}

function greave() {
  const b=smith('shin')
  const size=x=>.853-.085*x
  b.shell(iron,section(.04,.621,.63),section(4.618,.433,.409))
  b.shell(ink,section(.842,.772,.756,.135),section(3.96,.514,.497,.111))
  for(const x of [.933,1.221,3.661,3.883]){
    const r=size(x)
    b.shell(bronze,section(x-.092,r+.039,r+.031),section(x+.086,r+.034,r+.027))
    b.shell(gold,section(x-.067,r+.042,r+.041),section(x+.016,r+.042,r+.041))
  }
  for(const k of [-1,1]){
    b.box(navy,[2.437,0,k*.625],[2.323,1.014,.071],[0,k*.081,0])
    b.box(navy,[2.437,k*.637,0],[2.323,.071,1.015],[0,0,-k*.081])
    for(const d of [-1,1]){
      b.rod(bronze,[1.124,k*.674,d*.674],[3.71,k*.454,d*.454],.104,.083,8)
      b.rod(gold,[1.23,k*.732,d*.618],[3.68,k*.507,d*.401],.034,.032,6)
      b.rod(brass,[1.23,k*.527,d*.756],[3.68,k*.351,d*.554],.028,.022,6)
      b.rod(brass,[1.23,k*.767,d*.536],[3.68,k*.559,d*.349],.029,.022,6)
    }
    // Compass lozenges down the principal planes of the navy enamel.
    for(const face of [0,1]){
      const pt=(x,d)=>face?[x,k*(.887-x*.081),d]:[x,d,k*(.872-x*.081)]
      for(const s of [-1,1]){
        b.rod(brass,pt(1.456,0),pt(2.04,.306*s),.026,.026,5)
        b.rod(gold,pt(2.04,.306*s),pt(2.752,0),.026,.018,5)
        b.rod(brass,pt(2.524,0),pt(2.81,.133*s),.02,.026,5)
        b.rod(gold,pt(2.81,.133*s),pt(3.383,0),.026,.014,5)
      }
      b.sphere(brass,pt(2.061,0),[.252,.124,.124],7)
      b.sphere(jade,pt(2.061,0),[.121,.138,.138],7)
    }
    for(const x of [1.066,3.774]){
      const z=size(x)+.018
      for(const h of [-1,0,1]){
        b.disk(gold,[x,h*z*.685,k*z],.062,.091,alongZ,6)
      }
    }
    // A narrow brass splice follows the taper of the outer enamel panel.
    // Opposite cheeks were mended in different places, clear of the inlay.
    const X=k>0?3.18:1.71,Y=k>0?.326:-.356
    const at=(u,v,offset)=>[X+u,Y+v,k*(.872-.081*(X+u)+offset)]
    const patch=h=>[[-.324,-.063],[.19,-.101],[.308,-.045],[.264,.057],
      [-.23,.087],[-.334,.031]].map(([u,v])=>at(u,k*v,h))
    b.shell(bronze,patch(-.025),patch(.022))
    b.shell(k>0?brass:copper,patch(.022),patch(.033))
    for(const dx of [-.26,.201])b.disk(steel,at(dx,0,.041),.033,.032,alongZ,7)
    for(const dx of [-.115,-.067,-.019])
      b.rod(ink,at(dx-.014,-.038,.034),at(dx+.014,.036,.034),.007,.006,4)
  }
  b.disk(steel,[4.259,0,0],.567,.634,alongX,12,.468)
  b.disk(brass,[4.339,0,0],.573,.119,alongX,12)
  b.sphere(soot,[lowerLength,0,0],[.565,.558,.558])
  return b.finish()
}

// The split iron shoe rolls through the air but does not swivel while loaded.
function shoe() {
  const b=smith('boot')
  const radial=(a,r,y,w)=>[r*cos(a)+w*sin(a),y,-r*sin(a)+w*cos(a)]
  b.disk(soot,[0,.131,0],1.131,.262,null,12,1.073)
  b.disk(bronze,[0,.331,0],1.069,.244,null,12,.872)
  b.disk(iron,[0,.535,0],.722,.167,null,12,.672)
  for(let i=0;i<8;i++) {
    const a=i*TAU/8
    function sole(y,r){
      const pt=(k,u)=>[r*k*cos(a+u),y,-r*k*sin(a+u)]
      return [pt(.44,-.378),pt(.959,-.355),pt(1.014,-.266),pt(1.014,.266),pt(.959,.355),pt(.44,.378)]
    }
    b.shell(bronze,sole(.042,1.191),sole(.144,1.19))
    b.shell(i%2?iron:steel,sole(.144,1.177),sole(.49,.942))
    b.shell(brass,sole(.49,.944),sole(.534,.918))
    b.box(soot,[1.055*cos(a),.317,-1.055*sin(a)],[.044,.342,.435],[0,a,.59,'YXZ'])
    b.box(steel,[1.074*cos(a),.314,-1.074*sin(a)],[.042,.299,.351],[0,a,.59,'YXZ'])
    // Toe-guard fasteners sit perpendicular to the face of the sloped iron.
    const fastener=new T.Quaternion().setFromUnitVectors(V(0,1,0),V(cos(a)*cos(.59),sin(.59),-sin(a)*cos(.59)))
    for(const s of [-1,1]){
      const p=radial(a,1.074-.108*sin(.59)+.024*cos(.59),.314+.108*cos(.59)+.024*sin(.59),s*.111)
      b.disk(i===2?steel:brass,p,.03,.022,fastener,6)
    }
  }
  turf(b,(i,w,y,h)=>radial(i*TAU/8,1.16-.66*Math.max(0,y-.144)+h,y,w))
  b.disk(iron,[0,.77,0],.681,.432,null,12,.574)
  b.disk(brass,[0,.687,0],.715,.125,null,12,.687)
  b.disk(bronze,[0,1.087,0],.835,.44,null,8,.693)
  b.disk(ink,[0,1.102,0],.838,.335,null,8,.726)
  b.disk(brass,[0,.927,0],.867,.081,null,8,.838)
  b.disk(gold,[0,1.294,0],.744,.092,null,8,.694)
  b.disk(iron,[0,ankleHeight,0],.552,1.472,alongZ,16)
  for(const z of [-.634,.634]){
    b.disk(bronze,[0,ankleHeight,z],.584,.135,alongZ,16)
    b.disk(brass,[0,ankleHeight,z],.59,.052,alongZ,16)
  }
  // Flared plackets on the toe and heel. These stay aligned with the planted
  // shoe as the circular ankle bearing turns inside its outer cheeks.
  for(const x of [-1,1]){
    b.box(bronze,[x*.648,1.155,0],[.102,.463,.614],[0,0,.34*x])
    b.box(brass,[x*.695,1.163,0],[.051,.394,.525],[0,0,.34*x])
    b.box(ink,[x*.717,1.169,0],[.035,.302,.458],[0,0,.34*x])
    b.disk(copper,[x*.746,1.181,0],.149,.062,alongX,8)
    b.disk(gold,[x*.788,1.181,0],.093,.035,alongX,8)
    b.disk(jade,[x*.815,1.181,0],.057,.026,alongX,8)
    // Slotted oil plug on the projecting side of the ankle sleeve.
    const t=.39
    const f=r=>[x*r*cos(t),ankleHeight+r*sin(t),0]
    b.rod(soot,f(.523),f(.568),.116,.106,12)
    b.rod(brass,f(.568),f(.592),.084,.079,8)
    b.box(iron,f(.594),[.006,.021,.111],[0,0,x*t])
  }
  for(const k of [-1,1]) {
    b.disk(copper,[0,ankleHeight,k*.746],.439,.103,alongZ,16)
    b.disk(ink,[0,ankleHeight,k*.799],.364,.048,alongZ,16)
    b.hoop(brass,[0,ankleHeight,k*.796],.394,.015,null,16)
    for(let i=0;i<8;i++){
      const a=TAU*(i+.5)/8
      b.disk(gold,[.395*cos(a),ankleHeight+.395*sin(a),k*.812],.026,.024,alongZ,6)
    }
    b.rose(0,ankleHeight,k*.828,.335,k)
    b.disk(brass,[0,ankleHeight,k*.878],.108,.095,alongZ,8)
  }
  return b.finish()
}

function bearing() {
  const b=smith('hip')
  b.disk(iron,[0,0,0],.812,1.604,alongZ,22)
  b.box(ink,[-.316,.148,0],[1.103,1.34,1.426])
  for(const k of [-1,1]) {
    b.disk(bronze,[0,0,k*.813],.771,.142,alongZ,20)
    b.disk(brass,[0,0,k*.899],.654,.06,alongZ,20)
    b.disk(ink,[0,0,k*.946],.556,.076,alongZ,12)
    b.disk(steel,[0,0,k*.987],.366,.107,alongZ,8)
    b.disk(iron,[0,0,k*1.029],.304,.127,alongZ,8)
    b.rose(0,0,k*1.095,.288,k)
    for(let i=0;i<8;i++) {
      const a=i*TAU/8
      b.disk(gold,[.467*cos(a),.467*sin(a),k*.986],.046,.067,alongZ,6)
    }
  }
  return b.finish()
}

// Raised, segmented copper cap around a toothed, independently turning wheel.
function knee() {
  const b=smith('knee')
  b.disk(iron,[0,0,0],.893,1.543,alongZ,28)
  b.disk(soot,[0,0,0],.948,1.355,alongZ,26)
  function arch(c,u,v,r,t,z,w,count) {
    for(let i=0;i<count;i++) {
      const a=u+(v-u)*i/count, d=a+(v-u)/count
      const pts=f=>[[r*cos(a),r*sin(a),f],[t*cos(a),t*sin(a),f],
        [t*cos(d),t*sin(d),f],[r*cos(d),r*sin(d),f]]
      b.shell(c,pts(z),pts(w))
    }
  }
  arch(bronze,-.12,3.261,.898,1.091,-.96,.96,17)
  for(let i=0;i<8;i++){
    const a=-.111+.421*i
    arch(i%3?brass:copper,a,a+.394,1.076,1.131,-.826,.826,3)
    arch(ink,a+.016,a+.381,1.115,1.154,-.378,.378,3)
    b.rod(brass,[1.123*cos(a+.19),1.123*sin(a+.19),0],[1.193*cos(a+.19),1.193*sin(a+.19),0],.067,.064,6)
  }
  for(const k of [-1,1]) {
    arch(gold,-.125,3.267,1.018,1.134,.838*k-.068,.838*k+.068,20)
    b.hoop(bronze,[0,0,.755*k],.87,.076,null,26)
    b.disk(ink,[0,0,k*.792],.79,.062,alongZ,26)
  }
  return b.finish()
}

function wheel() {
  const b=smith('wheel')
  for(const k of [-1,1]){
    b.hoop(brass,[0,0,.919*k],.605,.072,null,24)
    b.hoop(gold,[0,0,.969*k],.569,.027,null,24)
    for(let i=0;i<20;i++){
      const a=i*TAU/20
      b.box(copper,[.694*cos(a),.694*sin(a),.912*k],[.137,.105,.121],[0,0,a])
      if(i%2===0){
        b.box(brass,[.414*cos(a),.414*sin(a),.917*k],[.34,.074,.083],[0,0,a])
      }
    }
    b.disk(bronze,[0,0,.947*k],.343,.244,alongZ,16)
    b.disk(gold,[0,0,1.063*k],.302,.069,alongZ,16)
    b.disk(ink,[0,0,1.099*k],.249,.061,alongZ,12)
    b.rose(0,0,1.133*k,.225,k)
  }
  return b.finish()
}

// A shallow skirt under the stone platform. The engine's transverse pressure
// drums nest between the four sockets above the crystal chamber.
function chassis() {
  const b=smith('hull')
  function collar(c,y,h,x,z) {
    const rim=v=>[[x-.72,v,z],[x,v,z-.72],[x,v,-z+.72],[x-.72,v,-z],
      [-x+.72,v,-z],[-x,v,-z+.72],[-x,v,z-.72],[-x+.72,v,z]]
    b.shell(c,rim(y),rim(y+h))
  }
  collar(iron,5.782,.318,5.572,3.805)
  collar(brass,5.961,.091,5.617,3.856)
  collar(ink,5.429,.39,5.42,3.66)
  collar(copper,5.459,.072,5.493,3.707)
  collar(soot,5.265,.168,4.91,3.164)
  for(const s of [-1,1]){
    for(let i=-8;i<=8;i++) {
      const x=i*.537
      b.box(brass,[x,5.638,s*3.675],[.116,.116,.062],[0,0,PI/4])
      for(const k of [-1,1])b.box(bronze,[x+k*.136,5.641,s*3.674],[.298,.042,.045],[0,0,-k*.578])
    }
    b.disk(copper,[0,5.049,s*2.956],.554,5.684,alongX,26)
    for(let i=-3;i<=3;i++){
      b.disk(iron,[.758*i,5.049,s*2.956],.586,.167,alongX,22)
      b.disk(gold,[.758*i,5.049,s*2.956],.607,.046,alongX,22)
    }
    b.disk(iron,[0,5.027,s*3.528],.545,.253,alongZ,20)
    b.disk(brass,[0,5.027,s*3.683],.482,.087,alongZ,20)
    b.disk(navy,[0,5.027,s*3.734],.397,.047,alongZ,20)
    b.rose(0,5.027,s*3.774,.362,s)
    const x=3.772*s
    b.disk(iron,[x,4.763,0],.985,6.497,alongZ,24)
    for(let i=-2;i<=2;i++) {
      const z=1.38*i
      b.disk(i%2?navy:bronze,[x,4.763,z],1.016,1.214,alongZ,24)
      b.disk(copper,[x,4.763,z],1.048,.189,alongZ,24)
      for(const d of [-1,1])b.disk(brass,[x,4.763,z+d*.53],1.059,.073,alongZ,24)
    }
    for(let j=-2;j<=2;j++) {
      const z=1.283*j
      b.box(iron,[s*5.129,5.219,z],[.418,.711,.312],[0,0,-s*.498])
      b.box(brass,[s*5.145,5.22,z],[.456,.061,.358],[0,0,-s*.498])
    }
    for(const k of [-1,1]){
      b.disk(bronze,[x,4.774,k*3.366],1.012,.234,alongZ,24)
      b.hoop(brass,[x,4.774,k*3.498],.846,.084)
      b.disk(soot,[x,4.774,k*3.509],.788,.071,alongZ,24)
      for(let j=0;j<16;j++){
        const a=j*TAU/16
        b.box(brass,[x+.593*cos(a),4.774+.593*sin(a),3.583*k],[.211,.086,.089],[0,0,a])
      }
      b.disk(copper,[x,4.774,k*3.592],.513,.124,alongZ,16)
      b.disk(navy,[x,4.774,k*3.655],.423,.052,alongZ,16)
      b.rose(x,4.774,k*3.684,.396,k)
      b.box(iron,[s*4.938,5.035,k*3.107],[1.303,1.319,1.271],[0,-k*s*.58,0])
      b.sphere(bronze,[s*5.12,4.697,k*3.443],[.89,.833,.886],16)
      for(let j=0;j<3;j++){
        const v=.185*j
        b.pipe(j===1?brass:copper,[[s*(.834+v),5.12,k*3.381],[s*(.924+v),4.447,k*3.366],
          [s*(1.649+v),4.131-v,k*3.155],[s*(2.521+v),4.203-v,k*2.918],[s*(3.125+v),4.497,k*2.806]],.082)
      }
      b.pipe(bronze,[[s*4.795,5.491,k*1.316],[s*4.883,4.624,k*1.381],[s*4.607,3.939,k*1.437],
        [s*3.644,3.543,k*1.402],[s*2.796,4.018,k*1.427]],.145,13)
    }
  }
  return b.finish()
}

export function drive(parent, scale) {
  const metal=new T.MeshStandardMaterial({name:'Chased gilt and lapis',vertexColors:true,metalness:.53,roughness:.406,...alloy})
  function group(parent,name){
    const child=new T.Group()
    child.name=name
    parent.add(child)
    return child
  }
  function mesh(parent,name,geometry,material=metal){
    const child=new T.Mesh(geometry,material)
    child.name=name
    child.receiveShadow=child.castShadow=true
    parent.add(child)
    return child
  }
  const root=group(parent,'Marching engine')
  root.scale.setScalar(scale)
  mesh(root,'Pressure vessels and transfer case',chassis())
  const g={thigh:thigh(),shin:greave(),shoe:shoe(),knee:knee(),hip:bearing(),gear:wheel()}
  const legs=[]
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const id=(sx>0?'Fore':'Hind')+(sz>0?' starboard':' port')
    const pivot=group(root,id+' trunnion')
    pivot.position.set(...hipSocket(sx,sz))
    mesh(pivot,id+' bearing',g.hip)
    const foot=mesh(root,id+' shoe',g.shoe,shoeMetal())
    foot.rotation.order='YXZ'
    foot.rotation.y=Math.atan2(-sz*3.35,sx*4.95)
    legs.push({sx,sz,pivot,foot,phase:legPhase(sx,sz),
      femur:mesh(pivot,id+' upper beam',g.thigh),
      knee:mesh(pivot,id+' knee cap',g.knee),
      wheel:mesh(pivot,id+' reduction gear',g.gear),
      shin:mesh(pivot,id+' greave',g.shin)})
  }
  const socket=V()
  function update(distance,path) {
    const cycle=distance/(stride*scale)
    for(const l of legs){
      const u=T.MathUtils.euclideanModulo(cycle+l.phase,1)
      const t=Math.max(0,(u-stance)/(1-stance))
      const lift=16*t*t*(1-t)*(1-t)
      const returnStep=t*t*t*(10+t*(6*t-15))
      // The shoe stays completely fixed in world coordinates while bearing load.
      const delta=stride*(stance*.5-u+returnStep)
      const anchor=path&&foothold(path,delta*scale,l.sx,l.sz,scale)
      const x=anchor?anchor.x:l.sx*10.25+delta
      const z=(anchor?anchor.z:l.sz*6.9)+l.sz*.112*lift
      l.foot.rotation.y=Math.atan2(-l.sz*3.35,l.sx*4.95)+(anchor?.yaw??0)
      l.foot.position.set(x,(anchor?.y??0)+.537*lift,z)
      l.foot.rotation.z=.124*l.sx*sin(TAU*t)*lift
      socket.set(0,ankleHeight,0).applyQuaternion(l.foot.quaternion).add(l.foot.position).sub(l.pivot.position)
      const {x:dx,y:dy,z:dz}=socket
      const reach=hypot(dx,dz), d=hypot(reach,dy)
      l.pivot.rotation.y=-Math.atan2(dz,dx)
      const cosine=(upperLength**2+d*d-lowerLength**2)/(2*upperLength*d)
      const a=Math.atan2(dy,reach)+Math.acos(T.MathUtils.clamp(cosine,-1,1))
      const kx=upperLength*cos(a), ky=upperLength*sin(a)
      const b=Math.atan2(dy-ky,reach-kx)
      l.femur.rotation.z=a
      l.knee.position.set(kx,ky,0)
      l.knee.rotation.z=.22*(a+b)+.161
      l.wheel.position.copy(l.knee.position)
      l.wheel.rotation.z=1.92*(b-a)
      l.shin.position.copy(l.knee.position)
      l.shin.rotation.z=b
    }
  }
  update(0)
  return update
}
