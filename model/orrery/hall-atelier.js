import * as T from 'three'
import {m,half,tau,pi,grid,cos,sin,seed} from '../../keep/studio.js'
import {foil,teal,star} from '../../keep/enamel.js'
import {swatch,walnut} from '../../keep/timber.js'
import {sides} from './joinery.js'

const {abs,hypot,min,max,exp,floor}=Math

// A jacquard of the lake, the stone arch and its twin streams. The
// reflection is a succession of short bands of gilt and pale linen.
function moonrise(){
  const gold=[244,186,89],flax=[255,229,155],blue=[12,26,60]
  const hills=(x,offset)=>.011*sin(59*x+offset)+.004*sin(125*x)+.003*cos(291*x)
  const map=swatch('Moonrise over Veil Falls',512,1024,(u,v,rand)=>{
    const x=u-.5,y=v*2
    const edge=min(u,1-u,y,2-y)
    const thread=.898+.201*rand()+.062*sin(740*x+713*y)+.038*cos(1147*y)
    let c
    if(edge<.084){
      const s=edge===u||edge===1-u?y:u
      const curve=s*12*pi
      c=blue
      if(abs(edge-.012)<.005||abs(edge-.078)<.004||abs(edge-.067)<.002)c=gold
      if(abs(edge-.041-.013*cos(curve))<.002)c=flax
      if(hypot(edge-.041+.008*cos(curve),.032*sin(curve))<.009)c=gold
    }else{
      const mx=x-.035,r=hypot(mx,y-1.296)
      const daybreak=exp(-12*(y-1.03)**2),halo=exp(-24*r*r)
      c=[20+61*daybreak+112*halo,33+94*daybreak+91*halo,81+81*daybreak+42*halo]
      if(r<.151)c=[251,226+rand()*12,157+20*sin(43*x+5*sin(16*y))]
      else if(abs(r-.174)<.003||abs(r-.216)<.002)c=gold
      else if(rand()<.0037)c=flax
      const spire=max(1.317-abs(x+.261)*1.26,1.214-abs(x-.306)*1.47,1.147-abs(x-.184))
      const peaks=spire+hills(x,5)+.021*cos(x*34)
      if(y<peaks){
        const rib=sin(39*x+16*y+sin(19*y)*2)+.41*sin(79*x+67*y)
        const snow=max(0,min(1,1+11*(y-peaks)+rib*.74))
        c=[61+snow*134+18*rib,98+snow*112+19*rib,136+85*snow+15*rib]
      }
      const cliff=.826-x*.19+.046*sin(15*x+1)+hills(x,2)
      const arch=hypot((x+.11)*6.9,(y-.564)*5.7)
      if(y<cliff&&(y>.564?arch>1:abs(x+.11)>.145)){
        const ledge=sin(63*x+5*y)+.3*cos(141*x)
        c=y>cliff-.017?[121,171,155]:[23+12*ledge,57+19*ledge,91+25*ledge]
        if(abs(x-.145)<.022||abs(x-.202)<.012)c=sin(x*611)>0?flax:[155,219,222]
      }
      const water=.55+.012*sin(24*x)+hills(x,3)*.3
      if(y<water){
        const wave=sin(y*901+sin(14*x+sin(y*347))*1.51)
        const path=abs(mx+.049*sin(314*y)+.023*cos(543*y))
        c=path<.056&&wave>.1?gold:[17+33*y,61+108*y+wave*23,101+100*y+wave*26]
      }
      // Fir silhouettes in three staggered banks.
      for(let j=0;j<3;j++){
        const t=(x+j*.15)*(19-4*j),k=floor(t),f=abs(t-k-.5)
        const foot=.138-j*.154+abs(x)*(.81-.11*j)+.025*sin(19*x+2*j)
        const tip=(.117+(.48+.42*sin(k*31+j))*abs(x)*.854)*(1-.09*j)
        const q=(y-foot)/tip
        if(q<=0||q<1&&f<(.36+.21*cos(q*29))*(1-q)+.027)c=[[21,86,88],[21,57,74],blue][j]
      }
    }
    return [c[0]*thread,c[1]*thread,c[2]*thread+6]
  })
  return new T.MeshStandardMaterial({name:'Indigo, silk and gold thread',map,roughness:.86,
    side:T.DoubleSide,emissive:0xffe8ca,emissiveMap:map,emissiveIntensity:.22})
}

export function tapestry(b){
  b.local(10,0,5.61,-half)
  const rod=9.649
  for(const s of sides){
    b.rod(walnut,[1.176*s,rod,.147],[1.176*s,rod,.428],.075)
    b.rod(foil,[1.176*s,rod-.238,.18],[1.176*s,rod,.4],.031)
    b.ball(m.gold,1.292*s,rod,.42,.099,.11,.11,12)
    b.rod(foil,[1.203*s,rod,.42],[1.39*s,rod,.42],.077,.012)
  }
  b.rod(m.brass,[-1.267,rod,.42],[1.267,rod,.42],.058,.058,14)
  const at=(u,v,p=0)=>{
    const gather=cos(tau*8*u+.665*sin(v*pi*2))
    return [(u-.5)*(2.255-.056*v),4.635+4.89*v-.204*cos(pi*(u-.5))**4*(1-v)**4+
      .028*(gather-1)*v**6,.412+.054*gather+.025*sin(u*19.2+v*5.1)+.1*(1-v)**4+p]
  }
  b.put(moonrise(),grid(80,34,at))
  for(let j=0;j<=8;j++){
    const [x,y,z]=at(j/8,1)
    b.ring(foil,x,rod-.033,.42,.106,.023,[0,half,0],14)
    b.box(m.thread,x,y-.007,z+.009,.076,.058,.026)
  }
  for(let j=0;j<=52;j++){
    const [x,y,z]=at(j/52,0)
    b.rod(m.thread,[x,y,z],[x,y-.096-(j%4?.006:.103),z],.014,.008,5)
    if(j%4===0){
      b.ball(m.gold,x,y-.121,z,.032)
      b.drum(m.thread,x,y-.21,z,.045,.123,.013,8)
    }
  }
  const paths=[
    [[.124,.757],[.243,.825],[.275,.88],[.41,.854],[.524,.917],[.688,.883],[.694,.921]],
    [[.704,.766],[.77,.822],[.872,.812],[.841,.728],[.881,.666]]
  ]
  for(const path of paths)path.forEach(([u,v],i)=>{
    const [x,y,z]=at(u,v,.018)
    star(b,m.thread,x,y,z,i%3?.043:.101,4)
    if(!i)return
    const [a,h]=path[i-1]
    b.line(foil,Array.from({length:11},(_,j)=>at(a+(u-a)*j/10,h+(v-h)*j/10,.011)),.0069,12,4)
  })
  b.local()
}

// Individually carved, overlapping quills, with raised ribs along the
// feathers. The bird and the reeds project forward from the enamel tiles.
function carving(b,mat,z,first,...parts){
  const path=new T.Shape()
  path.moveTo(...first)
  for(const p of parts){
    if(p.length===2)path.lineTo(...p)
    else if(p.length===4)path.quadraticCurveTo(...p)
    else path.bezierCurveTo(...p)
  }
  path.closePath()
  b.put(mat,new T.ExtrudeGeometry(path,{depth:.018,bevelSegments:1,bevelSize:.005,bevelThickness:.004,curveSegments:8}),0,0,z)
}

function wing(b,x,y,z,direction,scale){
  const p=(u,v)=>[x+direction*scale*u,y+scale*v]
  const upper=t=>p(.34+.117*t,.114+.469*t-.096*t*t)
  const tip=t=>p(1.24-.91*t,.608+.65*t-.23*t*t)
  const root=t=>p(.034+.263*t,.017+.336*t)
  for(let i=0;i<10;i++){
    const t=i/9,d=z+i*.004
    const a=root(t),e=tip(t)
    const k=upper(t)
    carving(b,i%3?m.chalk:m.ash,d,a,[...p(.444,.022+.217*t),...p(.698-.47*t,.037+.767*t),...e],
      [...p(.863-.461*t,.558+.26*t),...k,...a])
  }
  carving(b,m.pearl,z+.05,p(0,0),[...p(.426,-.03),...p(.584,.304),...p(.399,.597)],
    [...p(.36,.687),...p(.301,.803),...p(.282,.915)],
    [...p(.233,.895),...p(.253,.761),...p(.141,.624)],
    [...p(-.059,.402),...p(-.1,.212),...p(0,0)])
  for(let i=0;i<5;i++){
    const t=i/4
    b.line(m.gold,[[...p(.04,.087),z+.075],[...p(.238,.193+.158*t),z+.075],
      [...p(.411-.08*t,.244+.392*t),z+.075]],.007,10,4)
  }
}

export function heron(b){
  // Centre between the projecting stone pier and the stair panelling.
  b.local(-6,5.865,3.99,half)
  const rng=seed(8771)
  b.box(walnut,0,0,.204,3.265,3.203,.117)
  b.box(m.ebony,0,0,.271,3.119,3.061,.039)
  const jade=teal.clone()
  jade.color.setHex(0x28787a)
  jade.name='Raku glaze • early light on the lake'
  jade.emissive.setHex(0x07302f)
  jade.roughness=.285
  for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)
    b.box(jade,i*.338,j*.338,.304,.331,.331,.036,[(rng()-.5)*.04,(rng()-.5)*.04,0])
  for(const s of sides){
    b.box(m.gold,s*1.546,0,.316,.044,3.098,.077)
    b.box(m.gold,0,s*1.546,.316,3.098,.044,.077)
    b.box(walnut,s*1.602,0,.286,.077,3.2,.098)
    b.box(walnut,0,s*1.59,.288,3.226,.071,.099)
    for(const v of sides)star(b,foil,1.397*s,1.397*v,.364,.115,4)
  }
  for(const r of [1.29,1.346])b.ring(foil,0,0,.358,r,.014,undefined,72,5)
  for(let j=0;j<40;j++){
    const t=tau*j/40
    b.ball(foil,1.319*cos(t),1.319*sin(t),.359,.021,.021,.018,6)
  }
  // Reeds follow the outer arc. A handful of low ripples describe the lake.
  for(const s of sides){
    for(let j=0;j<4;j++){
      const x=s*(.321+.112*j),X=s*(.82+.158*j)
      const y=-.35+.224*j
      b.line(m.gold,[[x,-1.213,.363],[X*.93,-.806,.371],[X,y,.375]],.011,16)
      b.ball(foil,X,y,.375,.041,.154,.021,9,[0,0,-.172*s])
      carving(b,foil,.375+j*.008,[x,-1.195],[s*.861,-.849,X*.956,y-.187],[X*.83,-.921,x,-1.195])
    }
    for(let j=0;j<5;j++){
      const x=s*(.087+.112*j),y=-.832-.123*j
      b.rod(foil,[x,y,.426],[s*(.77-.116*j),y,.426],.016,.003)
    }
  }
  for(const i of [-1,1]){
    b.line(m.gold,[[-.068,-.22,.45],[-.223+.05*i,-.571,.445],[-.602+.057*i,-.835+.053*i,.445]],.019,12)
    b.rod(foil,[-.602+.057*i,-.835+.053*i,.445],[-.755+.031*i,-.874+.053*i,.445],.019,.004)
  }
  wing(b,.16,-.143,.428,1,.769)
  // Swept tail and a continuous S from breast to crown.
  carving(b,m.chalk,.515,[-.572,-.462],
    [-.229,-.138,-.346,.036,.01,.091],[.269,.105,.12,.412,.214,.603],
    [.304,.815,.522,.823,.684,.713],[.598,.626,.392,.758,.356,.568],
    [.32,.374,.535,.254,.474,.044],[.436,-.182,.127,-.347,-.274,-.344],[-.572,-.462])
  carving(b,m.gold,.542,[.603,.734],[1.092,.809],[.612,.668])
  carving(b,m.ebony,.543,[.601,.768],[.394,.944,.215,.829,.091,.714],[.295,.794,.406,.821,.601,.768])
  b.ball(m.ink,.528,.734,.551,.036,.036,.014,12)
  b.ball(foil,.536,.741,.564,.011)
  wing(b,.056,-.154,.555,-1,1.015)
  b.local()
}
