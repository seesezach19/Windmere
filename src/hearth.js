import * as T from 'three'
import {group, workshop, seed, V, painted, pi} from './craft.js'
import {fireplaceFlames} from './interiorFire.js'

const half=pi/2, tau=pi*2

// Fireplace coordinates run along the mantel, up the chimney and out into the room.
export function hearth(root,kit){
  const forge=group(root,-4.48,0,-1.55)
  forge.rotation.y=half
  const rand=seed(472),pick=list=>list[Math.floor(rand()*list.length)]
  const w=workshop(forge)
  const {box,rod,ball,ring,pipe,place}=w
  const iron=kit.metal(0x343031),steel=kit.metal(0x796b5f),brass=kit.metal(0xc59b54)
  const copper=kit.metal(0xad623e),oak=kit.wood(0x654532)
  const mortar=kit.stone(0x3e342d),plaster=kit.stone(0x82796f)
  const coal=kit.stone(0x291e1d),ash=kit.stone(0x6e6054)
  const bricks=[0x71594b,0x977962,0x806a59,0x6c5e57,0x94836c,0x806356].map(c=>kit.stone(c))
  const inner=[0x492d26,0x482b23,0x622f20,0x62392d,0x654032].map(c=>kit.stone(c))
  const cap=[0x6e6155,0x887867,0x9b8b72].map(c=>kit.stone(c))
  const wood=[0x703923,0x4d2c21,0x532a20].map(c=>kit.wood(c,'z'))
  const glow=new T.MeshBasicMaterial({color:new T.Color(2.95,.132,.008)})
  const ember=new T.MeshBasicMaterial({color:new T.Color(.54,.026,.003)})

  // Flagstones projecting beyond a deep firebox.
  box(mortar,0,.078,.702,3.245,.156,1.40,.021)
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.544
    box(pick(cap),x,.155,.72,.543,.13,1.45+rand()*.025,.022)
  }
  box(coal,0,1.166,.07,3.13,2.01,.1)
  for(let row=0;row<12;row++){
    const n=row%2?8:7
    for(let j=0;j<n;j++){
      const x=2.68*((j+.5)/n-.5)
      box(row>8?coal:pick(inner),x,.296+.169*row,.142,2.68/n-.007,.167,.112+rand()*.022,.012)
    }
  }
  // Smoked upper reveal and arch cut out of the masonry backing.
  const spring=1.235
  const arch=(a,r=0)=>[(1.19+r)*Math.cos(a),spring+(.725+r)*Math.sin(a)]
  const field=new T.Shape()
  field.moveTo(-1.518,2.30)
  field.lineTo(-1.518,.22)
  field.lineTo(-1.217,.22)
  for(let i=0;i<=48;i++)field.lineTo(...arch(pi-i*pi/48,.027))
  field.lineTo(1.217,.22)
  field.lineTo(1.518,.22)
  field.lineTo(1.518,2.30)
  field.closePath()
  place(mortar,new T.ExtrudeGeometry(field,{depth:.89,bevelEnabled:false}),0,0,.067)
  for(const side of [-1,1]){
    for(let j=0;j<6;j++){
      const y=.30+j*.17
      const x=side*(1.36+.004*rand())
      box(pick(bricks),x,y,.839,.353,.16,.473+rand()*.045,.013,[0,0,rand()*.017])
      box(pick(inner),x,y,.324,.351,.16,.529,.014)
    }
    box(pick(cap),side*1.37,1.225,.588,.437,.107,1.08,.019)
    box(pick(cap),side*1.37,.31,.59,.43,.171,1.075,.017)
  }
  const count=21
  for(let i=0;i<count;i++){
    const key=i===10
    const p=new T.Shape()
    const a=(i+.039)*pi/count,b=(i+.961)*pi/count
    const outer=key?.356:.288+rand()*.029
    const innerRadius=key?-.055:rand()*.018-.008
    p.moveTo(...arch(a,innerRadius))
    p.lineTo(...arch(a,outer))
    p.lineTo(...arch(b,outer))
    p.lineTo(...arch(b,innerRadius))
    p.closePath()
    const brick=new T.ExtrudeGeometry(p,{depth:key?.991:.924+rand()*.045,bevelThickness:.005,bevelSize:.004,bevelSegments:2})
    // Local UVs keep the grain continuous across the brick faces and arch.
    const uv=brick.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*1.72,uv.getY(k)*1.72)
    place(key?cap[2]:pick(bricks),brick,0,0,.131)
  }
  for(const s of [-1,1]){
    const corner=new T.Shape()
    corner.moveTo(s*1.534,1.281)
    corner.lineTo(s*1.534,2.319)
    corner.lineTo(s*.048,2.319)
    for(let j=0;j<=28;j++){
      const a=half*(1-j/28)
      corner.lineTo(s*1.507*Math.cos(a),spring+1.041*Math.sin(a))
    }
    corner.closePath()
    place(plaster,new T.ExtrudeGeometry(corner,{depth:.13,bevelEnabled:false}),0,0,.843)
  }
  // Blackened iron and stone inside the arch.
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      box(pick(inner),sign*1.186,.3+i*.175,.58,.021,.168,.728,.006)
    }
  }
  box(mortar,0,3.282,.285,2.76,1.83,.475,.063)
  // Alternating courses in the chimney breast, greyed by decades of smoke.
  const course=seed(882)
  for(let i=0;i<7;i++){
    let x=-1.319
    for(let j=0;j<6;j++){
      const end=Math.min(x+((j===0&&i%2) ? .293 : .48+course()*.25),1.319)
      if(end-x<.021)break
      box(cap[Math.floor(course()*3)],(x+end)/2,2.575+i*.247,.516,
        end-x-.006,.244,.073+course()*.018,.012)
      x=end
    }
  }
  for(const sign of [-1,1]){
    box(kit.wood(0x51362a,'y'),sign*1.338,3.271,.508,.132,1.869,.166,.018)
    box(iron,sign*1.365,2.32,.54,.126,.112,1.22,.013)
    // Turned pilasters and the spring of the mantel's upper ogee.
    for(const u of [-1,0,1])rod(oak,[sign*1.338+u*.041,2.5,.6],[sign*1.338+u*.041,3.865,.6],.021,.021,8)
    const crown=[[1.342,3.372],[1.226,3.656],[1.021,3.804],[.677,3.816],[.55,3.965],[0,4.036]]
    for(const [m,r,z] of [[oak,.063,.597],[brass,.012,.66]])pipe(m,crown.map(([x,y])=>[sign*x,y,z]),r,18)
    for(const y of [2.515,3.678,3.832]){
      box(oak,sign*1.335,y,.569,.218,.106,.184,.013)
      box(brass,sign*1.335,y-.032,.576,.223,.014,.184,.006)
    }
    for(const [x,y,r] of [[1.225,1.713,.082],[1.347,1.923,.103],[1.073,2.07,.093]]){
      ring(iron,sign*x,y,.988,r,.012)
      ball(brass,sign*x,y,.991,.023,.023,.014,8)
    }
    pipe(iron,[[1.398,1.357],[1.239,1.613],[1.297,1.782],[1.463,1.987],[1.355,2.118],[1.166,2.13],[1.008,2.165]]
      .map(([x,y])=>[sign*x,y,.982]),.017,22)
  }
  box(kit.wood(0x432d22),0,2.346,.589,3.217,.157,1.14,.022)
  box(oak,0,2.436,.603,3.324,.058,1.194,.009)
  box(brass,0,2.403,.636,3.258,.013,1.096,.004)
  for(let i=-16;i<=16;i++){
    if(Math.abs(i)%5===0)continue
    box(oak,i*.096,2.31,1.162,.054,.076,.048,.006)
  }
  for(let i=-3;i<=3;i++){
    box(iron,i*.478,2.342,1.166,.087,.154,.02,.008)
    ball(steel,i*.478,2.352,1.178,.028,.027,.015)
  }
  // A tiny brass star in the keystone.
  ring(iron,0,2.099,1.129,.071,.012)
  for(let i=0;i<4;i++){
    const x=Math.cos(i*pi/4)*.049,y=Math.sin(i*pi/4)*.049
    rod(brass,[-x,2.099-y,1.141],[x,2.099+y,1.141],.009,.009,6)
  }
  // Irregular, split billets with torn bark and visible rings in the cut ends.
  function log(a,b,r,charred=false){
    const axis=V(...b).sub(V(...a)).normalize()
    const mid=V(...b)
    const radial=V(0,1,0).cross(axis).normalize(), up=axis.clone().cross(radial)
    rod(charred?coal:pick(wood),a,b,r,r*.965,10)
    const end=mid.clone().addScaledVector(axis,.004)
    rod(charred?ash:kit.wood(0xdfa46b),b,end.toArray(),r*.822,r*.818,10)
    if(!charred){
      const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),axis)
      for(const radius of [.29,.61])ring(oak,end.x,end.y,end.z,r*radius,.003,q,.92)
    }
    for(let i=0;i<10;i++){
      const a1=i*tau/10
      const offset=radial.clone().multiplyScalar(Math.cos(a1)*r*.95).addScaledVector(up,Math.sin(a1)*r*.95)
      const pts=[0,.25,.57,.8,1].map(t=>V(...a).lerp(mid,t).addScaledVector(offset,.96+rand()*.092)
        .addScaledVector(radial,.009*(rand()-.5)).toArray())
      pipe(charred?(i%3?coal:ember):pick(wood),pts,.006+rand()*.009,5)
    }
  }
  for(let row=0;row<3;row++)for(let j=0;j<3-row;j++){
    const x=.754+.166*j+.083*row
    const y=.305+row*.144
    log([x-.006,y,.637],[x+.004,y,1.255+rand()*.125],.083)
  }
  const soot=painted(256,256,(c,w,h)=>{
    const gradient=c.createRadialGradient(128,128,18,128,128,128)
    gradient.addColorStop(0,'#1b1110')
    gradient.addColorStop(.68,'#22110dda')
    gradient.addColorStop(1,'#38231d00')
    c.fillStyle=gradient
    c.fillRect(0,0,w,h)
  })
  const contact=new T.MeshBasicMaterial({map:soot,transparent:true,depthWrite:false})
  place(contact,new T.PlaneGeometry(2.19,1.173),-.039,.223,.742,[-half,0,0])
  for(let i=0;i<113;i++){
    const x=rand()*1.51-.824,z=.518+.67*rand(),s=.022+.055*rand()
    place(pick([coal,coal,ember,glow,ash]),new T.IcosahedronGeometry(s).scale(1,.57,1),x,.227+s*.32,z)
  }
  for(let i=-4;i<=4;i++)rod(iron,[i*.15,.308,.43],[i*.15,.308,1.044],.026)
  for(const sign of [-1,1]){
    const x=.607*sign
    rod(iron,[x,.22,1.056],[x,.475,1.056],.046,.028)
    ball(iron,x,.49,1.056,.058,.061,.058)
    rod(steel,[x,.392,1.056],[x,.411,1.056],.047)
    rod(iron,[x,.32,.41],[x,.32,1.09],.051)
  }
  log([-.625,.362,.518],[.61,.396,.655],.087,true)
  log([-.582,.421,.669],[.54,.382,.896],.093,true)
  log([-.608,.333,1.032],[.514,.372,.973],.081,true)

  // Swinging iron crane and black cooking pot.
  rod(iron,[1.168,.905,.69],[1.168,1.589,.69],.028)
  rod(iron,[1.173,1.47,.689],[.267,1.675,.886],.024)
  rod(iron,[1.16,1.175,.689],[.568,1.612,.82],.016)
  ball(steel,.256,1.68,.887,.036)
  for(const y of [1.02,1.402])rod(steel,[1.17,y-.046,.69],[1.17,y+.047,.69],.051)
  const pivot=group(forge,.679,1.583,.802)
  const chain=workshop(pivot)
  for(let i=0;i<3;i++)chain.ring(iron,0,-i*.045,0,.022,.008,[0,i*half+.24,0],1.42)
  chain.finish()
  const pot=group(pivot,0,.09,0)
  pot.name='Iron kettle'
  const pan=workshop(pot)
  pan.pipe(iron,[[0,-.192,0],[-.044,-.252,0],[.004,-.289,0],[.037,-.244,0]],.012,13)
  pan.pipe(iron,[[-.247,-.563,0],[-.216,-.416,0],[0,-.281,0],[.218,-.416,0],[.245,-.563,0]],.014)
  function turned(work,mat,profile,x,y,z){
    work.place(mat,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),36),x,y,z)
  }
  turned(pan,iron,[[0,-.152],[.142,-.145],[.21,-.112],[.25,-.013],[.235,.067],[.193,.125],[.198,.155],[.216,.163],[.215,.19],[.185,.184],[0,.18]],0,-.691,0)
  turned(pan,steel,[[.219,0],[.184,.023],[.12,.041],[0,.048]],0,-.503,0)
  pan.ball(brass,0,-.44,0,.038,.03,.038)
  for(const [y,r] of [[-.661,.247],[-.522,.212],[-.574,.201]])pan.ring(y===-.574?copper:steel,0,y,0,r,.008,[half,0,0])
  for(const side of [-1,1]){
    pan.ring(iron,side*.242,-.584,0,.05,.014)
    pan.ball(brass,side*.229,-.573,.013,.022)
  }
  pan.finish()

  // Wisps escape from the rim, drift and disperse under the arch.
  const mist=painted(64,64,c=>{
    const fade=c.createRadialGradient(32,32,0,32,32,32)
    fade.addColorStop(0,'#fff5e4')
    fade.addColorStop(.45,'#ffe7c54a')
    fade.addColorStop(1,'#ffe7c500')
    c.fillStyle=fade
    c.fillRect(0,0,64,64)
  })
  const steam=new T.InstancedMesh(new T.PlaneGeometry(1,1),
    new T.MeshBasicMaterial({map:mist,transparent:true,opacity:.095,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),18)
  steam.boundingSphere=new T.Sphere(V(-.108,-.272,.151),.49)
  pot.add(steam)
  const wisp=new T.Object3D()
  const vaporColor=new T.Color()

  // Stove tools, copper skillets and a long ladle hang by the fire.
  rod(iron,[-1.536,1.74,1.155],[-.711,1.74,1.155],.022)
  for(const x of [-1.479,-1.161])rod(iron,[x,1.74,1.155],[x,1.74,.966],.024)
  for(const [x,y,r] of [[-1.379,1.127,.216],[-.993,1.168,.159]]){
    ring(iron,x,1.721,1.153,.041,.012,[0,half,0],1.39)
    rod(iron,[x,y+.08,1.166],[x,1.678,1.166],.024,.016)
    rod(oak,[x,y+r+.08,1.166],[x,1.613,1.166],.032,.023)
    const base=group(forge,x,y,1.159)
    base.rotation.x=half
    const copperpan=workshop(base)
    turned(copperpan,copper,[[0,0],[.97*r,0],[r,.026],[.84*r,.094],[.77*r,.111],[0,.111]],0,0,0)
    for(let i=0;i<4;i++)copperpan.ring(i?copper:brass,0,.111,0,r*(.71-i*.17),.004,[half,0,0])
    copperpan.ball(brass,0,.109,0,.025,.011,.025)
    copperpan.finish()
  }
  ring(iron,-.758,1.709,1.155,.044,.009,[0,half,0])
  rod(steel,[-.758,1.69,1.154],[-.758,.962,1.151],.011)
  ball(steel,-.758,.94,1.145,.076,.105,.049)
  // Fire tongs and poker.
  for(const x of [-1.253,-1.131]){
    rod(iron,[x,.227,1.293],[x-.068,.947,1.317],.014)
    ring(iron,x-.069,.993,1.317,.047,.012)
    rod(brass,[x-.066,.886,1.317],[x-.068,.925,1.317],.026)
  }
  box(iron,-1.174,.263,1.285,.334,.072,.15,.015)
  w.finish()
  forge.updateMatrix()
  const updateFire=fireplaceFlames(root,forge.matrix,rand)
  return (t,camera)=>{
    pivot.rotation.z=.032*Math.sin(1.71*t)+.014*Math.cos(2.13*t)
    pivot.rotation.y=.14+.069*Math.sin(t*1.3)
    for(let i=0;i<steam.count;i++){
      const f=(t*.65+i/steam.count)%1
      const s=.052+.215*f
      wisp.position.set(-.128+f*(.066*Math.sin(t*3-7*f)-.039),-.507+.47*f,.163+.047*f*Math.cos(t*4-f*6))
      wisp.scale.set(s,s*1.45,1)
      wisp.updateMatrix()
      steam.setMatrixAt(i,wisp.matrix)
      steam.setColorAt(i,vaporColor.setScalar((1-f)**2))
    }
    steam.instanceMatrix.needsUpdate=true
    steam.instanceColor.needsUpdate=true
    glow.color.g=.13+.09*Math.sin(7*t)
    updateFire(t,camera)
  }
}
