import {foil,spark,bright,frieze} from './enamel.js'
import * as T from 'three'
import {fillPot} from './loam.js'
import {bench,group,seed,pi,half,tau,sin,cos,grid,m} from './studio.js'
import {greenX,mainY} from './plan.js'
import {walnut,mahogany,leather,parchment,swatch} from './timber.js'
import {blade as leafBlade,veining} from './botany.js'

// The bench faces the door. Each smaller cabinet fits in a gap between the
// established planters, its drawers facing the middle of the glasshouse.
const station=(a,r,w,d)=>[greenX+r*sin(a),r*cos(a),w,d,a+pi]
export const herbFootprints=[
  [greenX+.544,-.04,1.214,.554,-half],
  station(.551,1.881,.844,.341),
  station(2.56,1.882,.777,.321),
  station(4.217,1.891,.71,.277)
]
// The parison is roomy at the bottom, dark at the meniscus. Drawing
// reflected streaks in the glass keeps the colours readable even offline.
const cutGlass=swatch('Apothecary • cut glass',256,192,(u,v,rng)=>{
  const a=u*tau,phi=a+.069*sin(9*v+a*2)
  const crest=.536+.004*sin(5*a)
  const facet=Math.abs(sin(phi*5.0+v*5))
  const caustic=.5+.5*cos(11*phi+2*sin(29*v+a*3))
  const glint=Math.max(0,cos(3*phi+v*.4))**37
  const tier=v<crest?167-66*v+88*caustic**4:62+38*facet
  const line=Math.abs(v-crest)<.009||Math.abs(v-.084)<.018
  const grain=7*(rng()-.5)
  const q=tier+facet*47+grain+glint*153+(line?74:0)
  return [q-12,q,q+7]
})
const bottle=(name,color,emissive)=>new T.MeshStandardMaterial({
  name,color,roughness:.099,metalness:.27,emissive,emissiveIntensity:.116,
  map:cutGlass,emissiveMap:cutGlass
})
const emerald=bottle('Green tincture',0x347766,0x6cdabc)
const amber=bottle('Crocus infusion',0xa35820,0xff923c)
const indigo=bottle('Blue distillate',0x304e76,0x81b9f2)
const cornelian=bottle('Pomegranate essence',0xb13146,0xdd240c)
const ceramic=new T.MeshStandardMaterial({name:'Sea green glaze',color:0x438b83,roughness:.25,map:m.ashlar.map})
const bottles=[emerald,amber,emerald,amber,indigo,emerald,cornelian,amber]
const greens=[0x287638,0x55a444,0x9cbf39,0x6cb44c,0x4d8a2a,0x357b55,0xb7d655]
const herbs=[
  [0x367457,0x528640,0x83ad5f,0x638951], // sweet basil
  [0x618060,0x91a877,0x7ca184,0xaec79a], // silver sage
  [0x255840,0x3d773a,0x69a042,0x447831]  // lemon balm
]
const flowers=[0xee5cb5,0xad50fa,0xffb237,0xff5254,0xffe2a8]
const leaves=new T.MeshStandardMaterial({name:'Garden • folded fronds',map:veining,vertexColors:true,
  side:T.DoubleSide,roughness:.48,emissive:0x22411a,emissiveIntensity:.098,emissiveMap:veining})
const both=[-1,1]
const horizontal=[half,0,0]

// Folded blades share indexed faces and carry their darker undersides into
// the hanging baskets, with a pale midrib to catch light from above.
function foliage(b,rand){
  const p=[],c=[],index=[],uv=[],sheet={p,c,idx:index,uv}
  const green=()=>greens[Math.floor(rand()*greens.length)]
  function blade(x,y,z,a,length,rise,width,shade=green(),kind){
    leafBlade(sheet,x,y,z,a,length,rise,width,shade,kind)
  }
  function daisy(x,y,z,r,shade){
    for(let j=0;j<11;j++){
      const l=r*(1.03-.027*j)
      blade(x,y,z,2.39996*j,l,(.11+.18*sin(j*2)+.035*j)*r,l*.316,shade,'apple')
    }
    b.ball(m.gold,x,y+r*.21,z,r*.25,r*.216,r*.25,5)
  }
  function vine(x,y,z,drop,colour){
    const phase=rand()*tau
    const at=t=>[x+.053*sin(t*6+phase),y-t*drop,z+.066*sin(t*8+phase)]
    b.line(walnut,[0,.2,.4,.6,.8,1].map(at),.006,9,4)
    const n=Math.round(drop*19)
    for(let i=0;i<n;i++){
      const t=i/n,pt=at(t)
      const r=(.082+.092*rand())*(1-.48*t)
      for(const s of both)blade(...pt,2.4*i+s*.99,r,-r*(.21+rand()*.81),r*(.29+rand()*.23),undefined,'shield')
      if(colour&&i%6===0)daisy(...pt,.054,colour)
    }
  }
  function tuft(x,y,z,r,shade){
    // Each vessel holds a single medicinal species. Outer leaves cascade
    // beyond the rim and smaller new growth catches light near the centre.
    const species=Math.floor(Math.abs(11*x+7*z+23*y))%herbs.length
    const colours=herbs[species],broad=species===2
    for(let i=0;i<15;i++){
      const a=i*2.4,rise=r*(.66-i*.055+rand()*.29)
      const length=r*(.47+rand()*.73),width=r*(.108+rand()*.164)
      const tint=colours[Math.floor(4*rand())]
      blade(x,y,z,a,length,rise,width*(species===1?.56:broad?1.26:1),tint,
        broad&&i%2?'rose':species===1?'ribbon':'laurel')
      if(shade&&i<4){
        const top=[x+.57*r*sin(a),y+.76*r,z+.57*r*cos(a)]
        blade(x,y,z,a,.57*r,.76*r,.011)
        daisy(...top,r*.194,shade)
      }
    }
  }
  function finish(frame){
    if(!index.length)return
    // Gently fold the outermost tips back under the twelve flat panes.
    const [cx,cz,,,yaw]=frame||[greenX,0,0,0,0]
    for(let j=0;j<p.length;j+=3){
      const x=cx-greenX+p[j]*cos(yaw)+p[j+2]*sin(yaw)
      const z=cz-p[j]*sin(yaw)+p[j+2]*cos(yaw)
      const r=Math.hypot(x,z)
      if(r<=2.017)continue
      const t=(r-2.017)/.052
      const scale=(2.017+.052*t/(1+t))/r-1
      p[j]+=(x*cos(yaw)-z*sin(yaw))*scale
      p[j+2]+=(z*cos(yaw)+x*sin(yaw))*scale
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(c,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index)
    g.computeVertexNormals()
    b.put(leaves,g)
    p.length=c.length=index.length=uv.length=0
  }
  return {blade,daisy,tuft,vine,finish}
}

function turn(b,material,x,y,z,profile,n=10){
  b.put(material,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),x,y,z)
}
function jar(b,x,y,z,r,h,index){
  const kind=index%3,material=bottles[index%bottles.length]
  const neck=[.35,.49,.43][kind]*r,belly=[.294,.391,.46][kind],shoulder=[.536,.707,.633][kind]
  const foot=[.72,.49,.83][kind],top=[.64,.48,.81][kind]
  const profile=[[.015,0],[foot,0],[foot,.072],[(1+foot)*.52,.153],[1,belly],
    [(1+top)*.525,shoulder-.086],[top,shoulder],[neck*.63/r,shoulder+.104],
    [neck*.65/r,.916],[neck/r,.925],[neck/r,.988],[.015,1]]
  const body=new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u*r,v*h)),14)
  for(let k=0;k<body.attributes.uv.count;k++)body.attributes.uv.setY(k,profile[k%profile.length][1])
  b.put(material,body,x,y,z)
  b.drum(m.brass,x,y+h*1.011,z,neck*.67,h*.074,neck*.84,10)
  b.drum(m.gold,x,y+h*.917,z,neck*1.045,h*.036,neck*1.078,12)
  b.ring(foil,x,y+h*.084,z,r*foot,.0027,horizontal,14,4)
  b.ring(foil,x,y+h*shoulder,z,r*top,.0021,horizontal,14,4)
  const rim=(i,offset,a)=>{
    const [u,v]=profile[i+2],radius=u*r+.0014
    return [x+radius*sin(a+offset),y+h*v,z+radius*cos(a+offset)]
  }
  for(let k=0;k<6;k++)for(const sign of both){
    const a=tau*k/6
    b.put(foil,grid(2,4,(u,v)=>rim(v*4,(u-.5)*.044,a+sign*v*tau/6)))
  }
  const cap=y+h*1.047
  b.ball(material,x,cap+neck*.59,z,neck*.81,neck*.77,neck*.81,7)
  spark(b,bright,x+.33*neck,cap+neck*.93,z+.59*neck,.0029)
  if(kind!==2){
    const sign=index%2?-1:1
    b.line(m.gold,[[.72*neck,.89],[r*.84,.898],[r*1.23,.838],[r*1.12,.658],[r*.852,shoulder-.09]]
      .map(([u,v])=>[x+sign*u,y+h*v,z]),.0025,11,4)
  }
  if(index%3){
    const a=index===1?.186:-.211
    b.rod(foil,[x,y+h*.891,z+neck*.65],[x-.013,y+h*.579,z+r+.004],.0016,.0016,4)
    b.box(parchment,x-.012,y+h*.519,z+r+.005,.032,.047,.002,[0,0,a])
    b.ball(leather,x-.012,y+h*.544,z+r+.008,.006,.006,.002,6)
    for(const j of [-1,0,1])b.box(walnut,x-.012+j*a*.006,y+h*.514+j*.006,z+r+.0065,j===-1?.013:.021,.0015,.001,[0,0,a])
  }
}
function pot(b,plants,x,y,z,r,material,bloom){
  const h=1.226*r
  turn(b,material,x,y,z,[[0,0],[.628*r,0],[.663*r,.068*h],[.621*r,.103*h],[.714*r,.24*h],
    [.914*r,h*.77],[r,h*.8],[r,h*.968],[r*.981,h],[r*.871,h],[r*.852,h*.87]],24)
  fillPot(b,x,y+.899*h,z,r*.881)
  b.ring(m.brass,x,y+.811*h,z,r,.033*r,horizontal,24,4)
  b.ring(foil,x,y+.975*h,z,r,.0028,horizontal,24,4)
  for(let i=0;i<10;i++){
    const a=tau*i/10
    b.rod(m.gold,[x+r*.731*sin(a),y+h*.247,z+r*.731*cos(a)],[x+r*.923*sin(a),y+h*.76,z+r*.923*cos(a)],.003,.001,4)
  }
  plants.tuft(x,y+h*.91,z,r*1.861,bloom)
}
function lantern(b,x,y,z){
  for(const [lift,r,h,top,material] of [[.022,.067,.044,.061,walnut],[.051,.071,.022,.061,m.brass],
    [.126,.043,.136,.041,m.lamp],[.204,.073,.022,.069,m.gold],[.238,.068,.051,.022,m.copper],[.266,.021,.014,.023,m.brass]])
    b.drum(material,x,y+lift,z,r,h,top,8)
  for(let i=0;i<6;i++){
    const a=tau*i/6
    b.drum(m.brass,x+.056*sin(a),y+.126,z+.056*cos(a),.005,.138,.005,5)
    const p=(da,h)=>[x+.055*sin(a+da),y+h,z+.055*cos(a+da)]
    for(const sign of both)b.rod(m.brass,p(0,.14),p(sign*pi/6,.19),.0026,.003,4)
  }
  b.ring(m.brass,x,y+.301,z,.032,.006,undefined,12,4)
}
function folio(b,x,y,z,rng){
  const curve=t=>.024+.016*sin(t*pi*.83)+.003*t
  b.box(leather,x,y+.006,z,.389,.012,.24)
  for(const side of both){
    b.box(parchment,x+side*.091,y+.018,z,.174,.014,.225)
    b.put(parchment,grid(12,2,(u,v)=>{
      const t=side>0?u:1-u
      return [x+side*.188*t,y+curve(t),z+.114-.228*v]
    }))
    for(const sign of both){
      const line=Array.from({length:8},(_,i)=>{
        const t=.09+i*.117
        return [x+side*t*.188,y+curve(t)+.001,z+.098*sign]
      })
      b.line(m.brass,line,.0013,8,4)
    }
    for(const t of [.09,.91])b.box(m.brass,x+side*t*.188,y+curve(t)+.001,z,.0019,.001,.196)
  }
  const ink=(t,v)=>[x-.188*t,y+curve(t)+.002,z+v]
  b.line(emerald,[ink(.59,.084),ink(.51,.025),ink(.49,-.038),ink(.4,-.082)],.0016,8,4)
  for(let i=0;i<11;i++){
    const t=.577-i*.013,v=.068-i*.011,side=i%2?1:-1,w=.108*sin(pi*i/11)+.068,u=t+side*w*.5
    b.ball(i%3?emerald:mahogany,...ink(u,v-.013),.006,.0013,Math.hypot(.012,w*.093),6,[0,Math.atan2(side*w*.093,.012),.18*cos(u*pi)])
  }
  for(let i=0;i<5;i++)b.ball(indigo,...ink(.384+.082*sin(tau*i/5),-.07+.012*cos(tau*i/5)),.007,.002,.009,6)
  b.ball(m.gold,...ink(.387,-.069),.006,.003,.006)
  for(let i=0;i<15;i++){
    const end=i%5===4?.55:.822
    if(i===0)b.box(leather,x+.039,y+curve(.21)+.002,z-.073,.016,.003,.024,[0,0,.189])
    for(let t=i<2?.301:.154;t<end;){
      const w=.05+rng()*.083,u=t+.5*w
      b.box(i===0?leather:walnut,x+.188*u,y+curve(u)+.002,z-.08+i*.011,.188*w,.0014,i===0?.004:.002,[0,0,.22*cos(u*pi*.83)])
      t+=w+.028
    }
  }
  b.box(leather,x-.004,y+.025,z+.116,.012,.003,.102,[.083,.073,0])
}

function workbench(b,leaf,rand){
  const top=.45
  for(const s of both)for(const t of both){
    const x=s*.531,z=t*.206
    turn(b,walnut,x,0,z,[[.048,0],[.045,.048],[.023,.08],[.039,.11],[.023,.236],[.044,.284],[.042,.352],[.052,.4]],8)
    for(const y of [.048,.323])b.drum(m.brass,x,y,z,.045,.012,.045,8)
  }
  b.box(walnut,0,.126,0,1.12,.031,.441)
  for(const s of both){
    b.box(walnut,0,.364,s*.211,1.111,.093,.053)
    b.box(walnut,.531*s,.362,0,.056,.088,.448)
    for(let i=-1;i<=1;i++){
      b.box(mahogany,i*.314,.364,s*.24,.295,.073,.018)
      b.ball(m.brass,i*.314,.366,s*.26,.031,.021,.023,7)
    }
  }
  b.box(walnut,0,.412,0,1.213,.038,.549)
  for(let j=-2;j<=2;j++)b.box(mahogany,0,top-.012,j*.11,1.21,.024,.109)
  for(const s of both){
    b.rod(walnut,[-.606,.438,s*.274],[.606,.438,s*.274],.011,.011,12)
    b.rod(m.brass,[-.609,.431,s*.283],[.609,.431,s*.283],.003,.003,8)
    b.box(m.brass,.604*s,.431,0,.009,.017,.569)
    for(const t of both)b.ball(foil,s*.596,.438,t*.284,.006,.006,.003)
  }
  frieze(b,0,.362,.254,1.115,.062,12)
  // Almanacs and a row of stock jars under the worktop.
  for(let i=0;i<3;i++){
    const y=.146+i*.048
    b.box(i%2?m.blue:leather,-.274,y+.021,.057,.303,.045,.26,[0,i*.09,0])
    b.box(parchment,-.269,y+.021,.073,.28,.032,.245,[0,i*.09,0])
  }
  for(let j=0;j<4;j++)jar(b,.021+.122*j,.142,.077,.052,.124+rand()*.028,j)
  // An oak riser keeps the sample bottles behind the manuscript.
  b.box(walnut,-.218,top+.037,-.183,.689,.074,.139)
  b.box(m.brass,-.218,top+.073,-.183,.702,.008,.146)
  for(let i=0;i<6;i++){
    const x=-.494+i*.11,r=.038+.012*rand(),h=.121+.128*rand()
    if(i===2)brushes(b,leaf,x,top+.077,-.18)
    else jar(b,x,top+.077,-.18+.011*sin(3.7*i),r,h,i)
  }
  lantern(b,-.498,top,.097)
  pot(b,leaf,-.343,top,.058,.067,ceramic,flowers[0])
  folio(b,-.064,top,.089,rand)
  // A low stone mortar with a glazed hollow and a tapered pestle.
  const mx=.267,mz=.12
  turn(b,m.ash,mx,top,mz,[[.04,0],[.071,0],[.063,.018],[.089,.047],[.101,.114],[.082,.114],[.072,.059],[.011,.033]],16)
  b.drum(emerald,mx,top+.059,mz,.076,.018,.076,16)
  b.ring(m.brass,mx,top+.093,mz,.098,.005,horizontal,16,5)
  b.rod(walnut,[mx,top+.047,mz],[mx+.116,top+.214,mz-.004],.032,.021,8)
  b.ball(mahogany,mx+.116,top+.212,mz-.004,.026)
  for(let j=0;j<13;j++)leaf.blade(mx,top+.073,mz,2.4*j,.07*rand(),.009+rand()*.011,.012)
  for(let j=0;j<4;j++){
    const x=.501+rand()*.041
    b.rod(emerald,[x,top+.008,.194],[x-.114,top+.012,.074],.003,.002,5)
    for(let k=0;k<5;k++)leaf.blade(x-.031-k*.015,top+.01,.151-k*.015,-1.24+k*2.4,.046,.014,.01)
    leaf.daisy(x-.114,top+.02,.074,.031,flowers[1])
  }
  // Copper alembic and a receiver, linked by a curved swan neck.
  for(const y of [.011,.069])b.drum(m.brass,.256,top+y,-.142,.104,.014,.104,12)
  b.drum(m.lamp,.256,top+.041,-.142,.066,.053,.043,10)
  for(let j=0;j<4;j++)b.drum(m.ebony,.256+.087*sin(j*half),top+.04,-.142+.087*cos(j*half),.007,.06,.007,5)
  turn(b,m.copper,.256,top+.074,-.142,[[.069,0],[.102,.044],[.103,.079],[.07,.115],
    [.058,.138],[.081,.154],[.067,.185],[.015,.227]],14)
  b.ring(m.gold,.256,top+.218,-.142,.072,.008,horizontal,16,4)
  for(const y of [.049,.077])b.ring(m.brass,.256,top+.074+y,-.142,.104,.003,horizontal,24,4)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    b.box(foil,.256+.104*sin(a),top+.137,-.142+.104*cos(a),.014,.014,.004,[0,a,pi/4])
  }
  b.line(m.brass,[[.256,.741,-.142],[.263,.798,-.143],[.367,.789,-.14],
    [.49,.68,-.115],[.49,.6,-.115]],.012,15,6)
  turn(b,indigo,.49,top,-.115,[[.053,0],[.077,.043],[.065,.098],[.02,.134],[.02,.172]],12)
  b.drum(m.gold,.49,top+.155,-.115,.023,.026,.024,9)
  leaf.daisy(-.372,top+.004,.221,.032,flowers[0])
  for(let j=0;j<6;j++)leaf.blade(-.351+.013*j,top+.003,.218+.026*cos(2*j),2*j,.023,.004,.009,flowers[j%2])
}

function brushes(b,leaf,x,y,z){
  turn(b,ceramic,x,y,z,[[.028,0],[.039,.007],[.032,.068],[.039,.083],[.034,.09],[.03,.084],[.022,.021]],16)
  for(const t of [.012,.078])b.ring(foil,x,y+t,z,.037,.0024,horizontal,16,4)
  for(let j=0;j<5;j++){
    const a=2.4*j,h=.138+.011*j,dx=.048*sin(a),dz=.037*cos(a)
    const point=t=>[x+t*dx,y+.018+t*h,z+t*dz]
    b.rod(j%2?m.brass:walnut,point(0),point(.8),.003,.004,5)
    if(j%2)b.rod(m.ink,point(.8),point(1),.007,.001,6)
    else for(const side of both)leaf.blade(...point(.71),a+side*.782,.027,h*.31,.011,0xe2bc71)
  }
}
function journals(b,x,y,z){
  for(let i=0;i<3;i++){
    const level=y+.033*i,rot=[0,.107*sin(i*2),0]
    const width=.158-.012*i
    b.box(parchment,x,level+.016,z,width-.011,.023,.116,rot)
    for(const h of [.003,.03])b.box(i===1?m.blue:leather,x,level+h,z,width,.006,.126,rot)
  }
  jar(b,x+.009,y+.099,z,.033,.092,6)
}

function cabinet(b,leaf,rand,w,d,k){
  b.box(walnut,0,.226,0,w-.038,.42,d-.021)
  for(const y of [.041,.451])b.box(mahogany,0,y,0,w,.051,d)
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const x=i*(w-.091)/3,y=.132+j*.108
    b.box(mahogany,x,y,d/2-.001,(w-.112)/3,.097,.027)
    b.box(m.brass,x,y,d/2+.016,.083,.039,.011)
    b.box(parchment,x,y,d/2+.023,.072,.023,.004)
    for(const s of both){
      b.box(m.gold,x+s*.047,y,d/2+.017,.009,.039,.009)
      b.box(m.brass,x+s*(w-.175)/6,y+.029,d/2+.013,.021,.021,.005,[0,0,pi/4])
    }
    b.ball(m.brass,x,y-.025,d/2+.025,.012)
    b.ring(m.gold,x,y-.034,d/2+.031,.011,.0026,undefined,10,4)
  }
  frieze(b,0,.448,d/2+.008,w-.044,.039,8)
  const depth=d*.593
  for(const s of both){
    const x=s*(w*.5-.034)
    b.box(walnut,x,.816,-.086,.043,.731,.056)
    b.ball(m.gold,x,1.19,-.086,.024,.048,.024)
    for(const y of [.764,1.074])b.rod(m.brass,[x,y-.12,-.093],[x,y,.05],.011)
  }
  for(const y of [.764,1.074])b.box(mahogany,0,y,-.041,w,.028,depth)
  for(let j=0;j<2;j++){
    const n=j?5:4,y=j?.779:.477
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*(w-.109)/n
      if(k===3&&j===0){
        pot(b,leaf,x,y,-.022,.062,m.copper,flowers[i])
        continue
      }
      const r=.041+.016*rand(),h=.139+.083*rand()
      const z=-.034+.021*sin(7*i+4*j+3*k)
      if(!j&&i===4-k)journals(b,x,y,z)
      else if(j&&i===k)brushes(b,leaf,x,y,z)
      else if(k===2&&i===0)pot(b,leaf,x,y,z,.049,m.ash,flowers[3])
      else jar(b,x,y,z,r,h,(i+5*j+2*k)%8)
    }
  }
  pot(b,leaf,-w*.282,1.089,-.051,.088,k%2?ceramic:m.copper,flowers[k])
  if(k===1)lantern(b,.097,1.089,-.037)
  else pot(b,leaf,.112,1.089,-.033,.075,m.ash,flowers[k+1])
  leaf.vine(-w*.282,1.181,.047,.338,flowers[k])
}

// Ferns at the feet of the established conservatory trees.
function ferns(b,leaf,rand){
  for(const a of [-.843,-.272,.141,1.033,2.187,2.963,3.734]){
    const x=1.83*sin(a),z=1.83*cos(a)
    for(let i=0;i<5;i++){
      const dir=a+pi+(i-2)*.769
      const h=.186+rand()*.27,r=.23+rand()*.109
      const point=t=>[x+r*sin(dir)*t,.396+h*t+.105*sin(t*pi),z+r*cos(dir)*t]
      b.line(emerald,[0,.25,.5,.75,1].map(point),.006,5,4)
      for(let j=0;j<6;j++){
        const t=.22+j*.134
        for(const s of both)leaf.blade(...point(t+.016*s),dir+s*(1.37-.56*t),.144-.077*t,.073-.104*t,.021,undefined,'fern')
      }
      leaf.blade(...point(.916),dir,.078,-.016,.024)
    }
    // A second tier of feather ferns fans out above the crocks. The
    // alternating pinnae and low hanging racemes frame the central blossom.
    if(a<.9||a>2.32)continue
    for(let i=0;i<6;i++){
      const direction=a+pi+(i%2?1:-1)*(1.33-.123*i)
      const r=.376+.218*rand(),height=.739+.417*rand()
      const point=t=>[x+r*sin(direction)*t,.409+height*(1-(1-t)**3)-.253*t**5,z+r*cos(direction)*t]
      b.line(walnut,[0,.15,.33,.58,.82,1].map(point),.004,12,4)
      for(let j=0;j<12;j++){
        const t=.27+j*.057,l=.048+.125*sin(pi*(t-.22)/.78)
        for(const s of both)leaf.blade(...point(t+s*.011),direction+s*1.03,l,.043-.089*t,
          .021+.014*(1-t),j%3?0x86b835:0xc2d74b,'fern')
      }
      if(i%3===0){
        const [u,h,v]=point(.79)
        leaf.vine(u,h,v,.417,flowers[i])
      }
    }
  }
}

function canopy(b,leaf,rand){
  // An iron garden hoop is tied to the actual posts at the eaves.
  const hoop=(a,r,y)=>[r*sin(a),y,r*cos(a)]
  b.ring(m.ebony,0,2.343,0,1.833,.027,horizontal,60,6)
  b.ring(m.brass,0,2.361,0,1.843,.011,horizontal,60,5)
  for(let i=0;i<12;i++){
    const a=(i+.5)*tau/12
    b.rod(m.brass,hoop(a,2.159,2.617),hoop(a,1.833,2.345),.013,.017,6)
    for(let j=0;j<6;j++){
      const t=a+j*.084
      leaf.tuft(...hoop(t,1.831,2.337),.153+rand()*.174,j===1?flowers[i%5]:null)
    }
    leaf.vine(...hoop(a-.036,1.96,2.34),.55+.896*rand(),i%2?flowers[1]:null)
  }
  for(const [j,a] of [.596,1.276,1.895,2.59,3.359,4.157,5.721].entries()){
    const y=1.441+.352*rand(),x=1.816*sin(a),z=1.816*cos(a)
    for(let k=0;k<3;k++){
      const t=tau*k/3
      b.rod(m.brass,[x+.147*sin(t),y+.18,z+.147*cos(t)],hoop(a,1.833,2.331),.006,.006,4)
    }
    pot(b,leaf,x,y,z,.153,j%2?m.copper:ceramic,flowers[j%5])
    leaf.vine(x-.138*sin(a),y+.177,z-.138*cos(a),.31+.361*rand(),flowers[j%5])
  }
  // Chain the drying rack directly to the glazed roof, above the blossom.
  for(let i=0;i<4;i++){
    const a=i*half+pi/4
    b.rod(m.brass,hoop(a,1.167,1.918),hoop(a,1.835,2.346),.009)
  }
  b.ring(m.brass,0,1.918,0,1.167,.013,horizontal,36,6)
  for(let i=0;i<12;i++){
    const a=i*tau/12
    b.rod(m.brass,hoop(a,1.167,1.918),hoop(a,1.835,2.346),.007,.007,4)
    if(i===9)continue
    const [x,,z]=hoop(a,1.167,0),y=1.849+rand()*.03
    b.rod(walnut,[x,1.918,z],[x,y-.104,z],.009,.018,6)
    b.drum(m.gold,x,y,z,.023,.019,.022,6)
    for(let j=0;j<22;j++){
      const t=2.4*j,h=.099+.095*rand(),r=.025+rand()*.074
      leaf.blade(x,y-.008,z,t,r,-h,.015+rand()*.016,i%3===0?0xc19c53:undefined)
      if(i%2&&j%3===0)leaf.daisy(x+r*sin(t),y-h,z+r*cos(t),.023,flowers[i%5])
    }
  }
}

export function herbarium(parent){
  const room=group(parent,'Glasshouse • apothecary',greenX,mainY,0)
  const b=bench(room),rand=seed(74607),leaf=foliage(b,rand)
  for(const [i,[x,z,w,d,yaw]] of herbFootprints.entries()){
    b.local(x-greenX,0,z,yaw)
    if(i===0)workbench(b,leaf,rand)
    else cabinet(b,leaf,rand,w,d,i)
    leaf.finish(herbFootprints[i])
  }
  b.local()
  for(const a of [.551,2.56]){
    for(const s of [-1,1]){
      const v=a+s*.153
      pot(b,leaf,1.925*sin(v),1.088,1.925*cos(v),.095,m.copper,flowers[s+1])
      leaf.tuft(1.871*sin(v),1.235,1.871*cos(v),.303,flowers[s+3])
      leaf.vine(1.822*sin(v),1.275,1.822*cos(v),.378,flowers[s+1])
    }
  }
  for(const a of [-.272,1.033,2.187,2.963]){
    const x=1.851*sin(a),z=1.851*cos(a)
    for(let j=0;j<5;j++){
      const dir=a+pi+(j-2)*.726
      const reach=.21+rand()*.148,h=.43+rand()*.406
      leaf.blade(x,.539,z,dir,reach,h,.089,rand()<.52?0x205446:0x346337,'prayer')
    }
    leaf.tuft(x,.637,z,.28,flowers[Math.floor(rand()*4)])
  }
  // Cuttings from the lake circuit hang on a bent willow switch. Each
  // pressed specimen has a wax seal and a line of handwritten measurements.
  for(const side of [-1,1]){
    const a=side>0?.54:2.57
    b.local(1.732*sin(a),0,1.732*cos(a),a+pi)
    b.line(walnut,[[-.439,1.49,0],[0,1.446,.029],[.446,1.553,-.012]],.013)
    for(const k of [-1,1])b.rod(m.brass,[.41*k,1.507+.03*k,0],[.466*k,2.345,-.035],.005)
    for(let j=-1;j<=1;j++){
      const x=j*.219,y=1.435+.041*j*j+.016*j
      const z=.068
      b.rod(m.oak,[x,y+.013,.023],[x,y-.052,z],.004)
      b.box(parchment,x,y-.142,z,.151,.211,.003,[0,0,.054*j])
      b.ball(leather,x,y-.045,z+.003,.013,.011,.004)
      b.rod(walnut,[x-.019,y-.197,z+.005],[x+.024,y-.083,z+.005],.002,.001)
      for(let i=0;i<6;i++){
        const s=i%2?1:-1
        b.ball(i%3?m.copper:ceramic,x-.012+i*.006+s*.013,y-.177+i*.016,z+.007,
          .023,.006,.002,8,[0,0,.627*s])
      }
      for(let i=0;i<3;i++)b.box(walnut,x,y-.207-i*.009,z+.005,.046+.056*rand(),.002,.001)
    }
  }
  b.local()
  canopy(b,leaf,rand)
  ferns(b,leaf,rand)
  leaf.finish()
  b.end()
  return room
}

