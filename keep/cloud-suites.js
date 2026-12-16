import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,grid,bench,m,vec,half,tau,pi,sin,cos,seed} from './studio.js'
import {flat,finish,teal,foil,bright,ice,iris,moon,crescent,star,night,wine,peacock,spark} from './enamel.js'
import {swatch,walnut,mahogany,parchment} from './timber.js'
import {glass} from './porcelain.js'
import {climbers} from './climbers.js'
import {fernPot} from './house-plants.js'
import {carpet} from './loom.js'
import {keyboard,benchSeat} from './grand-piano.js'
import {poolFloor,springWater} from './spring-water.js'
import {taper} from './beeswax.js'

const sides=[-1,1],gold=m.gold
const tub=[.38,-.36]
const piano=[-.45,-.36,1.145,1.65,.36]
const chairs=[[1.26,-1.53,.64,.57,-.66],[-1.86,.836,.64,.57,1.78]]
const cases=[[-1.67,-1.48,.73,.73,.4],[1.52,-1.52,.73,.73,-.39]]
export const cloudLayout={
  bath:{view:[-1.78,1.31,-.932,-.104],furniture:[
    ...[0,1,2,3].map(i=>[...tub,2.29,.948,i*pi/4]),
    [-1.335,-1.83,.952,.357,0],[2.113,.966,.952,.357,-half],
    [1.838,-1.637,.439,.439,0],[.227,1.759,1.24,.382,pi]
  ]},
  music:{view:[1.525,1.434,.844,-.065],furniture:[
    [-.394,-.211,1.145,.902,.36],[-.925,-.963,.81,1.05,.36],benchSeat,...chairs,[-1.99,-.875,.746,.442,half],
    [.112,-1.852,1.44,.321,0],[-.926,1.765,.845,.285,pi]
  ]},
  vault:{view:[1.62,.786,.795,.018],furniture:[
    [-.114,-.984,1.031,1.031,0],...cases,[.46,1.803,2.43,.367,pi],
    [-1.53,1.439,.942,.612,.41]
  ]}
}

const pad=new RoundedBoxGeometry(1,1,1,1,.22)
const shell=finish('Opaline porcelain',0xffedcf,.12,.21)
const midnight=finish('Piano lacquer',0x19131b,.3,.22)
const jasper=finish('Jade glass',0x159688,.29,.28,{emissive:0x053830})
const garnet=finish('Garnet glass',0x982839,.31,.24,{emissive:0x421320})
const blueGlass=finish('Stained cobalt',0x2878bb,.16,.26,{emissive:0x05387c,
  transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide})
function turn(b,f,x,y,z,profile,n=16){
  b.put(f,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
}
function trim(b,f,x,y,z,r,tube=.005,n=20){
  b.ring(f,x,y,z,r,tube,flat,n,4)
}
function soft(b,f,x,y,z,w,h,d,r){
  b.put(f,pad,x,y,z,r,vec(w,h,d))
}
function vase(b,x,y,z,h,f){
  turn(b,f,x,y,z,[[.18,0],[.18,.07],[.27,.32],[.259,.55],[.113,.79],[.11,.97],[.153,1],[.08,1],[.08,.83]]
    .map(p=>p.map(q=>q*h)),12)
  trim(b,foil,x,y+.951*h,z,.121*h,.013*h,12)
}
function consoleTable(b,x,z,w,h,d,a){
  b.local(x,0,z,a)
  for(const s of sides)for(const t of sides){
    const X=s*(w/2-.052),Z=t*(d/2-.043)
    turn(b,walnut,X,0,Z,[[.032,0],[.039,.037],[.02,.06],[.026,h-.158],[.044,h-.127],[.032,h-.09]],8)
    b.drum(foil,X,.05,Z,.025,.016,.031,8)
  }
  b.box(mahogany,0,h-.081,0,w-.04,.119,d-.044)
  b.box(foil,0,h-.042,0,w,.009,d)
  b.box(walnut,0,h-.019,0,w+.016,.038,d+.014)
  for(const t of sides){
    b.box(walnut,t*w*.231,h-.093,d/2-.014,w*.44,.071,.02)
    b.ball(gold,t*w*.231,h-.093,d/2+.01,.014)
  }
  b.local()
}

const haze=swatch('Condensation',96,128,(u,v)=>{
  const a=Math.exp(-11*(u-.48+.11*sin(v*10))**2)
  const k=sin(v*pi)**2*a*(.54+.28*sin(41*u+4*sin(17*v))+.18*sin(8*v+16*u))
  return [213,249,255].map(x=>x*k)
})
for(let i=0;i<haze.image.data.length;i+=4){
  const bytes=haze.image.data
  bytes[i+3]=bytes[i+2]
  bytes[i]=bytes[i+1]=bytes[i+2]=255
}
const vapour=finish('Steam over spring water',0xc1e3de,.02,.93,{map:haze,transparent:true,opacity:.22,
  side:T.DoubleSide,depthWrite:false,emissive:0x7b9994,emissiveMap:haze})
function rosette(b){
  b.local(2.348,1.491,-.32,-half)
  for(const r of [.26,.28,.67,.705])b.ring(foil,0,0,0,r,.01,undefined,48,5)
  for(let j=0;j<12;j++){
    const a=tau*j/12,c=cos(a),s=sin(a)
    const pt=(x,y)=>[c*x+s*y,c*y-s*x]
    const panel=[[0,.272],[.096,.461],[.071,.566],[0,.663],[-.071,.566],[-.096,.461],[0,.272]].map(([x,y])=>pt(x,y))
    b.solid(j%2?blueGlass:glass,panel.slice(0,-1),.007)
    b.line(gold,panel.map(([x,y])=>[x,y,.011]),.008,12,4)
    b.ball(j%2?ice:iris,.476*s,.476*c,.01,.032,.032,.021,6)
  }
  b.drum(blueGlass,0,0,0,.253,.015,.253,32,flat)
  crescent(b,moon,.023,0,.019,.195,.42)
  star(b,bright,-.069,.071,.045,.067)
  b.local()
}

function bath(root){
  const b=bench(group(root,'Moon well and rose window')),leaves=climbers()
  const [x,z]=tub
  b.local(x,0,z)
  b.drum(m.ash,0,.038,0,1.143,.075,1.143,64)
  b.drum(teal,0,.091,0,1.069,.038,1.069,64)
  b.put(poolFloor,new T.CircleGeometry(.835,72),0,.122,0,[-half,0,0])
  turn(b,m.chalk,0,0,0,[[1.003,.089],[1.026,.142],[.99,.178],[.99,.241],
    [1.036,.256],[1.041,.294],[1.012,.319],[.874,.319],[.842,.281],[.827,.112]],64)
  for(const [r,y] of [[1.132,.076],[1.029,.147],[1.041,.27],[.965,.319],[.878,.32],[.677,.124],[.42,.124]])
    trim(b,foil,0,y,0,r,.009,60)
  for(let j=0;j<48;j++){
    const a=tau*j/48
    b.box(j%2?teal:m.blue,.917*sin(a),.319,.917*cos(a),.034,.008,.034,[0,a+pi/4,0])
    if(j%2===0)b.box(ice,.995*sin(a),.207,.995*cos(a),.019,.044,.018,[0,a,pi/4])
  }
  // Taps, enamel handles and the spring's descending stream.
  b.line(m.brass,[[0,.278,-.951],[0,.576,-.951],[0,.701,-.855],[0,.665,-.699],[0,.61,-.67]],.027,24,9)
  for(const s of sides){
    b.drum(gold,.125*s,.373,-.945,.035,.115,.021,10)
    b.rod(foil,[.125*s-.054,.432,-.945],[.125*s+.054,.432,-.945],.013)
    b.ball(s>0?jasper:garnet,.125*s,.438,-.945,.027)
  }
  b.drum(foil,0,.618,-.677,.039,.043,.032,12)
  b.local()
  rosette(b)
  for(const [cx,cz,angle] of [[-1.335,-1.83,0],[2.113,.966,-half]]){
    consoleTable(b,cx,cz,.936,.436,.343,angle)
    b.local(cx,.436,cz,angle)
    for(let i=0;i<5;i++)vase(b,-.349+.079*i,0,.056*cos(i*3),.134+.081*sin(i+.2),[jasper,shell,blueGlass][i%3])
    for(let i=0;i<3;i++){
      const y=.053+.091*(i===2),z=i===2?0:(i-.5)*.127
      b.drum(m.sail,.247,y,z,.059,.258,.059,14,[0,0,half])
      for(const s of sides)b.drum(peacock,.247+s*.103,y,z,.06,.013,.06,14,[0,0,half])
    }
    b.local()
  }
  consoleTable(b,.227,1.759,1.24,.243,.382,pi)
  soft(b,peacock,.227,.271,1.759,1.229,.079,.369)
  for(const s of sides)soft(b,m.sail,.227+.439*s,.351,1.796,.261,.163,.233,[.08,.21,.064*s])
  fernPot(b,1.838,0,-1.637,.22)
  for(const s of sides){
    const path=t=>[2.243+.04*sin(17*t),2.687-2.134*t,s*1.278+.11*sin(8*t+s)]
    b.line(teal,Array.from({length:15},(_,i)=>path(i/14)),.013,27,5)
    for(let j=0;j<41;j++){
      const pos=path(j/41)
      leaves.leaf(...pos,j*2.4,.139+.045*cos(j),-.101,.077,j%3?0x588246:0x8da447,'shield')
      if(j%9===3)leaves.camellia(...pos,j,.087,0xf7b7ae)
    }
    for(let j=0;j<4;j++){
      const a=s*1.204+j*.16,X=x+.923*sin(a),Z=z+.923*cos(a)
      const h=.059+.079*sin(j*5)**2
      taper(b,X,.321,Z,.033,h)
    }
  }
  leaves.end(b)
  b.end()
  const water=springWater(root,x,.254,z,.842,true)
  const clouds=[]
  for(let i=0;i<8;i++){
    const mist=new T.Mesh(new T.PlaneGeometry(.38+.15*cos(i),.64+.186*sin(3*i)),vapour)
    mist.name='Spring vapour '+i
    root.add(mist)
    clouds.push(mist)
  }
  return t=>{
    water(t)
    clouds.forEach((mist,i)=>{
      const a=2.4*i,r=.48+.093*cos(2*i+t)
      mist.position.set(x+r*sin(a)+.092*cos(t+i),.52+.109*sin(2*t+a),z+r*cos(a))
      mist.rotation.set(.083*sin(t+i),-.861+.38*sin(t+a),.16*cos(t+i))
      mist.scale.setScalar(.712+.26*cos(2*t+i))
    })
  }
}

const score=finish('Waltz for two hands',0xffffff,0,.84,{side:T.DoubleSide,
  map:swatch('Handwritten minims',384,512,(u,v,rng)=>{
    const f=224+22*rng(),row=v*6,b=row%1,x=(u-.102)*16
    if(u<.053||u>.947||v<.051||v>.956)return [f,.864*f,.633*f]
    const dx=x-Math.floor(x)-.5
    const top=.48+.094*Math.round(2.21*sin(2*Math.floor(row)+Math.floor(x)*2.2))
    if(b>.3&&b<.706&&Math.abs(((b+.05)*10)%1-.5)<.058)return [81,44,31]
    if(x>0&&x<13){
      if((dx/.237)**2+((b-top-.05*dx)/.059)**2<1||Math.abs(dx-.202)<.026&&b>top&&b<top+.236)return [37,23,24]
      if(Math.abs(x%4.33)<.036&&b>.294&&b<.7)return [56,32,29]
    }
    return [f,.897*f,.71*f]
  })})
function seat(b,[x,z,w,d,yaw]){
  b.local(x,0,z,yaw)
  for(const s of sides){
    for(const t of sides)b.rod(walnut,[s*.24,.012,.194*t],[s*.2,.192,.174*t],.023,.034)
    soft(b,wine,s*.256,.331,0,.118,.188,.511)
    b.drum(wine,s*.256,.44,0,.066,.522,.066,12,flat)
    b.ring(foil,s*.256,.44,.262,.049,.004,undefined,14,4)
  }
  soft(b,walnut,0,.154,0,w-.03,.094,d-.018)
  soft(b,wine,0,.24,.028,.459,.144,.44)
  soft(b,wine,0,.441,-.217,w-.035,.545,.145,[-.102,0,0])
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)
    b.ball(foil,.097*i,.46+.135*j,-.139-.012*j,.011,.011,.007,5)
  b.local()
}
function music(root){
  const b=bench(group(root,'Nocturne in the round'))
  const [x,z,,,a]=piano
  b.put(carpet,new T.BoxGeometry(),-.276,.011,-.134,[0,.36,0],vec(2.32,.009,2.68))
  for(const chair of chairs)seat(b,chair)
  // A floor harp with a swan neck and a fluted column.
  b.local(-1.99,0,-.875,half)
  b.box(walnut,0,.056,0,.657,.111,.335)
  b.box(foil,0,.105,0,.674,.021,.347)
  turn(b,mahogany,-.291,.114,0,[[.067,0],[.067,.044],[.041,.081],[.033,.982],[.067,1.023],[.068,1.092]],12)
  b.rod(mahogany,[.214,.128,0],[.352,.83,0],.137,.041,18)
  const neck=t=>[-.291+t*.645,1.137-.28*t+.115*sin(tau*t),0]
  const curve=Array.from({length:23},(_,i)=>neck(i/22))
  b.line(walnut,curve,.041,24,8)
  for(const s of sides)b.line(foil,curve.map(([x,y])=>[x,y,.037*s]),.008,24,4)
  for(let i=0;i<22;i++){
    const [x,y]=neck(.061+.843*i/22),q=i/21
    b.rod(i%7===1?garnet:foil,[x,y-.007,0],[.147+.157*q,.167+.544*q,0],.00187,.00187,4)
    b.ball(gold,x,y,.04,.009,.009,.016,5)
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8
    b.rod(foil,[-.291+.047*cos(a),.194,.047*sin(a)],[-.291+.036*cos(a),1.117,.036*sin(a)],.004)
  }
  star(b,foil,-.287,1.226,.047,.122)
  b.local()
  // Ranks of stopped organ pipes and their carved wind chest.
  consoleTable(b,.112,-1.852,1.44,.548,.321,0)
  for(let i=-10;i<=10;i++){
    const X=.112+i*.061,h=.623+.072*Math.abs(i)+.209*cos(i*.653)
    b.drum(i%2?gold:m.brass,X,.545+h/2,-1.87,.028,h,.028,10)
    b.drum(foil,X,.514+h,-1.87,.032,.03,.032,10)
    b.box(midnight,X,.733,-1.844,.039,.062,.011)
    b.box(foil,X,.709,-1.839,.046,.017,.013)
  }
  b.box(mahogany,.112,.613,-1.795,1.378,.116,.042)
  consoleTable(b,-.926,1.765,.845,.439,.285,pi)
  vase(b,-.673,.439,1.768,.183,garnet)
  for(let i=0;i<6;i++)b.drum(parchment,-1.057+.051*sin(i*2),.467+i*.035,1.768,.026,.231,.026,10,[0,0,half])
  b.local(x,0,z,a)
  // The keyboard faces local +Z. Bass strings run down the long straight
  // cheek, the treble strings end at a scalloped soundboard.
  const path=new T.Shape()
  path.moveTo(-.541,.213);path.lineTo(-.541,-.977)
  path.bezierCurveTo(-.532,-1.29,.151,-1.33,.166,-.831)
  path.bezierCurveTo(.168,-.234,.54,-.328,.54,-.114)
  path.lineTo(.54,.213)
  const profile=path.getPoints(12).map(p=>[p.x,-p.y])
  const lid=[-half,0,0]
  b.solid(midnight,profile,.108,0,.351,0,lid)
  b.solid(foil,profile,.012,0,.458,0,lid)
  b.solid(mahogany,profile,.006,0,.47,0,lid)
  const rim=path.getPoints(14).map(p=>[p.x,.493,p.y])
  b.line(midnight,rim,.023,60,7)
  b.line(foil,rim.map(([X,Y,Z])=>[X,Y+.022,Z]),.005,60,5)
  for(let i=0;i<46;i++){
    const X=-.475+i*.02,end=-1.159+.96*(i/45)**2
    b.rod(i<16?m.copper:gold,[X,.489,.115],[X,end<-.5?.486:.489,end],.00184,.00184,4)
  }
  for(const [X,Z] of [[-.475,.305],[.475,.305],[-.249,-1.09]]){
    turn(b,midnight,X,0,Z,[[.026,.027],[.043,.053],[.032,.093],[.049,.263],[.065,.326],[.082,.349]],10)
    b.drum(gold,X,.065,Z,.042,.057,.042,10)
    b.ball(foil,X,.033,Z,.033)
  }
  b.box(midnight,0,.354,.432,1.105,.06,.329)
  b.box(midnight,0,.487,.234,1.102,.162,.067)
  b.box(foil,0,.541,.272,1.014,.008,.009)
  b.box(gold,0,.38,.594,1.1,.012,.008)
  b.box(midnight,0,.21,.296,.138,.28,.064)
  for(let i=-1;i<=0;i++)b.box(gold,i*.062,.073,.357,.034,.023,.143)
  for(const s of sides)b.box(midnight,.533*s,.402,.448,.053,.116,.304)
  // Raise the lid on its long edge, revealing the gold harp and strings.
  const angle=.721
  b.solid(midnight,profile.map(([u,v])=>[u,Math.max(0,v)]),.032,
    -.541+.541*cos(angle),.58+.541*sin(angle),0,[-half,0,angle,'ZXY'])
  b.line(foil,rim.map(([X,,Z])=>[-.541+(X+.541)*cos(angle),.594+(X+.541)*sin(angle),Math.min(0,Z)]),.009,60,5)
  for(let j=0;j<3;j++)b.box(foil,-.539,.548,-.15-.333*j,.026,.102,.127)
  b.rod(foil,[.447,.493,-.099],[.176,1.203,-.167],.012)
  keyboard(group(root,'Salon grand',x,0,z,a),shell,midnight,gold)
  b.box(wine,0,.426,.279,1,.018,.022)
  b.box(midnight,0,.625,.13,.522,.224,.022,[-.38,0,0])
  for(const s of sides)b.rod(gold,[s*.192,.484,.087],[s*.192,.587,.139],.009)
  b.box(foil,0,.534,.189,.55,.012,.045)
  for(const s of sides)b.put(score,new T.PlaneGeometry(.218,.259),s*.112,.662,.134,[-.38,0,0])
  b.local(benchSeat[0],0,benchSeat[1],a)
  for(const s of sides)for(const k of sides)b.drum(midnight,s*.243,.102,k*.091,.021,.173,.029,8)
  soft(b,wine,0,.221,0,.613,.094,.268)
  b.local()
  b.end()
  const pages=[]
  for(let i=0;i<6;i++){
    const sheet=new T.Mesh(grid(8,5,(u,v)=>[(u-.5)*.252,(v-.5)*.303,.034*sin(6*u+2*v+i)]),score)
    sheet.name='A flying score • movement '+(i+1)
    root.add(sheet)
    pages.push(sheet)
  }
  return t=>{
    pages.forEach((sheet,i)=>{
      const u=i/5
      sheet.position.set(-.967+.231*cos(u*3.31)+1.054*u+.077*sin(t+i),
        1.04+.452*u+.441*sin(u*pi)+.088*sin(2*t+i),.226-.947*u+.072*cos(t+i))
      sheet.rotation.set(.137*cos(2*t+i),.579+.347*sin(t+.62*i),.44*cos(t+i*1.7))
    })
  }
}

const crystal=finish('Antique bell glass',0xa3cfe2,.14,.175,{transparent:true,
  depthWrite:false,opacity:.131,side:T.DoubleSide})
const garnetStone=finish('Rubies',0xd72448,.27,.154,{emissive:0x821733})
const specimen=new T.OctahedronGeometry()
function specimenCase(b,x,z,r){
  b.local(x,0,z)
  turn(b,walnut,0,0,0,[[r,.023],[r,.076],[.91*r,.101],[.87*r,.123],[.78*r,.423],
    [.97*r,.476],[r,.55],[0,.55]],24)
  for(const y of [.039,.086,.496,.531])trim(b,foil,0,y,0,r,.009,28)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    b.rod(m.brass,[.87*r*sin(a),.109,.87*r*cos(a)],[.805*r*sin(a),.429,.805*r*cos(a)],.011,.017,6)
  }
  b.drum(wine,0,.561,0,r*.91,.031,r*.91,28)
  const top=.584+1.77*r
  turn(b,crystal,0,0,0,[[.89*r,.562],[.89*r,top],[.82*r,top+r*.34],[.61*r,top+r*.616],
    [.29*r,top+r*.749],[0,top+r*.77]],28)
  for(let i=0;i<4;i++){
    const a=tau*i/4+.021
    b.line(foil,[[.894,.562],[.894,top],[.837,top+r*.33],[.618,top+r*.625],[.313,top+r*.751],[0,top+r*.77]]
      .map(([f,y])=>[r*f*sin(a),y,r*f*cos(a)]),.006,18,4)
  }
  trim(b,gold,0,top,0,r*.892,.011,28)
  b.drum(gold,0,top+r*.76,0,r*.129,.039,r*.092,12)
  b.ball(foil,0,top+r*.76+.052,0,.031,.052,.031)
  b.box(m.brass,0,.337,r*.861,.226,.084,.021)
  for(let j=0;j<3;j++)b.box(walnut,0,.318+.016*j,r*.875+.011,.11+.048*sin(j),.004,.004)
}
function vault(root){
  const b=bench(group(root,'An archive of impossible finds'))
  const rand=seed(972)
  b.put(carpet,new T.BoxGeometry(),-.117,.009,.06,undefined,vec(3.043,.007,2.756))
  specimenCase(b,-.114,-.984,.514)
  trim(b,ice,0,.584,0,.294,.006,36)
  for(let i=0;i<18;i++){
    const a=tau*i/18
    b.drum(foil,.338*sin(a),.619,.338*cos(a),.014,.072,.004,6)
  }
  const relic=group(root,'The first compass',-.114,1.089,-.984)
  const wheel=bench(relic)
  wheel.ball(night,0,0,0,.119,.119,.119,18)
  for(let i=0;i<4;i++)wheel.ring(i===2?ice:gold,0,0,0,.334-.041*i,.012,[.57*i,.96*i,.33*i],42,5)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    wheel.put(j%3===0?ice:foil,specimen,.353*sin(a),.353*cos(a),0,[0,0,-a],vec(.022,.051,.022))
  }
  wheel.end()
  for(const [i,[x,z,,,a]] of cases.entries()){
    specimenCase(b,x,z,.357)
    b.local(x,0,z,a)
    if(i===0){
      // A slate slab with a fossil spiral picked out in raised limestone.
      b.ball(m.slate,0,.919,-.039,.246,.278,.096,14)
      const spiral=t=>[.026+.217*t*cos(15*t),.903+.211*t*sin(15*t),.041-.036*t]
      b.line(m.ash,Array.from({length:70},(_,j)=>spiral(j/69)),.03,80,7)
      for(let j=1;j<36;j++){
        const t=j/36,[X,Y,Z]=spiral(t)
        b.rod(m.chalk,[X-.033*t*cos(15*t),Y-.033*t*sin(15*t),Z+.023],
          [X+.042*t*cos(15*t),Y+.042*t*sin(15*t),Z+.017],.008,.013,6)
      }
      b.drum(foil,0,.615,0,.116,.075,.086,14)
    }else{
      turn(b,teal,0,.575,0,[[.161,0],[.179,.062],[.088,.097],[.072,.26],[.176,.319],[.18,.391],[.153,.434],[0,.444]])
      trim(b,foil,0,.908,0,.177,.021)
      for(let j=0;j<8;j++){
        const a=tau*j/8
        b.line(gold,[[.161,.952],[.139,1.083],[0,1.16]].map(([r,y])=>[r*sin(a),y,r*cos(a)]),.011,9,4)
        spark(b,j%2===0?garnetStone:ice,.182*sin(a),.957,.182*cos(a),.021)
      }
      spark(b,garnetStone,0,1.193,0,.048)
    }
  }
  // Apothecary drawers, illuminated mineral shelves and small specimen labels.
  b.local(.46,0,1.803,pi)
  b.box(walnut,0,.92,-.151,2.41,1.8,.056)
  for(const j of [-1.181,-.407,.407,1.181]){
    b.box(mahogany,j,.92,0,.061,1.8,.34)
    b.box(foil,j,.993,.174,.015,1.654,.014)
  }
  for(let j=0;j<4;j++)for(let k=0;k<6;k++){
    const X=(k-2.5)*.387,Y=.091+j*.134
    b.box(mahogany,X,Y,.012,.373,.127,.298)
    b.box(m.brass,X,Y,.168,.112,.062,.012)
    b.box(parchment,X,Y+.016,.177,.083,.021,.009)
    b.ball(foil,X,Y-.011,.189,.017,.016,.019,6)
  }
  for(let j=0;j<4;j++){
    const y=.583+j*.413
    b.box(walnut,0,y,0,2.44,.047,.371)
    b.box(foil,0,y+.009,.189,2.436,.009,.011)
    if(j===3)break
    for(let k=0;k<9;k++){
      const X=(k-4)*.263
      if((j+k)%3===0)vase(b,X,y+.024,0,.216+.084*rand(),[jasper,shell,garnet][j])
      else{
        b.drum(m.steel,X,y+.043,0,.094,.041,.107,10)
        for(let l=0;l<5;l++)b.put([iris,teal,ice,garnetStone,m.jewel][(j+k)%5],specimen,
          X+.052*cos(l*2.4),y+.118,.056*sin(l*2.4),[.41*sin(l),0,.42*cos(l)],vec(.051,.109+.117*rand(),.043))
      }
      b.box(parchment,X,y+.052,.146,.116,.049,.009,[-.36,0,0])
    }
  }
  // An open sea chest, braced by hammered brass.
  b.local(-1.53,0,1.439,.41)
  b.box(mahogany,0,.204,0,.873,.38,.517)
  b.box(walnut,0,.683,.29,.882,.574,.078,[.145,0,0])
  b.box(wine,0,.681,.242,.779,.491,.028,[.145,0,0])
  for(const s of sides){
    b.box(m.brass,.323*s,.212,0,.067,.408,.556)
    b.box(m.brass,.323*s,.68,.29,.067,.586,.11,[.145,0,0])
    for(let j=0;j<6;j++)b.ball(foil,.323*s,.066+j*.058,-.281,.009)
  }
  for(const y of [.039,.386])b.box(foil,0,y,0,.913,.035,.565)
  for(let j=0;j<128;j++){
    const X=.782*(rand()-.5),Z=.457*(rand()-.5)
    b.drum(rand()<.79?foil:m.brass,X,.418+.087*rand()-.32*X*X,Z,.041,.012,.041,8,[rand()-.5,rand(),rand()-.5])
  }
  for(let j=0;j<19;j++)spark(b,[ice,garnetStone,jasper][j%3],.677*(rand()-.5),.479,.391*(rand()-.5),.038)
  for(let j=0;j<36;j++)b.ball(shell,.19+.093*sin(j*.167),.465-.28*(j/35)**2,.008-.32*Math.min(1,j/20),.015,.015,.015,5)
  b.local()
  // Suspended ribs of a flying fish above the clear central passage.
  const back=t=>[-1.397+2.813*t,2.247+.139*sin(4.65*t),.08+.126*cos(5*t)]
  b.line(m.ash,Array.from({length:18},(_,i)=>back(i/17)),.029,34,7)
  for(let j=0;j<24;j++){
    const t=j/24,[X,Y,Z]=back(t),r=.084+.211*sin(pi*(.074+t*.92))
    b.ball(m.chalk,X,Y,Z,.044,.038,.044,6)
    if(j%9===3)b.rod(m.brass,[X,Y,Z],[X,2.76,Z],.005,.005,5)
    for(const s of sides)b.line(m.chalk,[[X,Y,Z],[X+.052,Y-.34*r,Z+.803*s*r],
      [X+.109,Y-r,Z+.446*s*r],[X+.16,Y-1.23*r,Z+.093*s*r]],.011,7,4)
  }
  const [X,Y,Z]=back(0)
  b.ball(m.ash,X-.13,Y-.106,Z,.231,.158,.164,14)
  for(const s of sides){
    b.ball(midnight,X-.181,Y-.11,Z+.146*s,.071,.068,.023,8)
    b.line(m.chalk,[[X+.048,Y,Z],[X-.012,Y-.242,Z+.138*s],[X-.297,Y-.277,Z+.07*s]],.021,10,6)
    const [x,y,z]=back(1)
    for(let i=0;i<6;i++)b.rod(m.ash,[x,y,z],[x+.189+.15*i/5,y+.308*s*i/5,z],.021,.005,5)
  }
  b.end()
  return t=>{relic.rotation.set(.16*cos(2*t),t,.28*sin(t));relic.position.y=1.089+.039*sin(3*t)}
}

export function cloudSuites(id,root){
  return {bath,music,vault}[id](root)
}
