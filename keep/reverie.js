import * as T from 'three'
import {bench,group,grid,m,seed,pi,tau,half,sin,cos,vec} from './studio.js'
import {leather} from './timber.js'
import {upperY} from './plan.js'
import {banner} from './rigging.js'
import {illuminatedLeaf} from './illumination.js'
import {fabric,frieze,ice,iris,star,thread,ornament,armillary,nebula,night,wine,foil,bright,moon,silver,crescent,spark,dial} from './enamel.js'

const sides=[-1,1]
function spread(b){
  for(const s of sides){
    b.box(leather,s*.112,.013,0,.233,.016,.321,[0,0,s*.15])
    for(let j=0;j<5;j++){
      const height=.018+j*.026
      const page=(u,v,h=0)=>[s*u*.221,.011+height*u+(.016+.008*j)*sin(pi*u)+.011*sin(pi*v)*u+h,(v-.5)*.316]
      if(j===4){
        illuminatedLeaf(b,s,page)
        thread(b,foil,t=>page(.956,.04+.92*t,.001),.0014,8)
      }else{
        b.put(m.sail,grid(11,4,page))
      }
    }
  }
}
export function libraryMagic(parent){
  const room=group(parent,'Library of unfinished spells',0,upperY,0)
  const cloth=bannerForPier(room)
  cloth.scale.set(.165,.159,.085)
  const b=bench(room)
  // Just one book is still reading itself. The pages catch a little
  // reflected firelight at the far edge of the writing table.
  const floating=ornament(room,'Flying volume 1',2.277,.868,1.38,spread)
  floating.scale.setScalar(.654)
  // Illuminated first leaf, creased along the spine of the book below.
  b.local(1.925,.418,1.121,.076)
  for(const s of sides){
    const page=(u,v)=>[s*.196*u,.052+.048*sin(2.16*u),.298*v-.149]
    illuminatedLeaf(b,s,page)
    thread(b,foil,t=>page(.96,t),.0014,8)
  }
  b.local()
  const center=[1.925,.639,1.108]
  const globe=ornament(room,'The atlas above the grimoire',...center,k=>{
    for(let i=0;i<3;i++){
      const e=new T.Euler(1.244+.107*i,.37*i,[-.427,.424,1.24][i],'ZXY')
      const point=t=>vec(.31*sin(t*tau),.31*cos(t*tau),0).applyEuler(e).toArray()
      thread(k,foil,point,.0032,58)
      for(let j=0;j<6;j++){
        const p=point(j/6+.035*i)
        k.ball(ice,...p,j%2?.008:.019)
        if(!(j%2))k.ring(foil,...p,.027,.004,undefined,12,4)
        k.rod(ice,p,point(j/6+.107),.0007,.0007,4)
      }
    }
  })
  const nova=ornament(room,'North star',...center,k=>{
    star(k,ice,0,0,0,.118,8)
    star(k,bright,0,0,.009,.069,4)
    k.ball(ice,0,0,0,.035)
  },-pi+.396)
  globe.scale.setScalar(.266)
  for(const [x,y,z] of [[2.468,1.336,2.641],[3.794,1.124,2.737],[1.783,1.153,2.718]]){
    armillary(b,x,y,z,.115)
  }
  b.end()
  return t=>{
    globe.rotation.y=.21*sin(t)
    nova.rotation.z=-.17*cos(t)
    nova.scale.setScalar(.196+.018*sin(2*t))
    floating.position.y=.871+.018*sin(t)
    floating.rotation.set(-.28+.037*sin(t),.35+.073*cos(t),.087+.042*sin(t),'YXZ')
  }
}

function bannerForPier(parent){
  const o=group(parent,'House of the golden oak',2.89,1.237,2.171,pi)
  banner(o,0,0,0)
  return o
}

function canopySky(b,rand){
  for(const x of [-3.371,-1.405])for(const z of [-2.092,0,2.092]){
    b.local(x,2.439,z)
    b.put(night,grid(1,1,(u,v)=>[(u-.5)*1.557,0,(v-.5)*(z?1.213:1.567)]))
    for(let j=0;j<3;j++){
      let last
      for(let i=0;i<6;i++){
        const p=[(i-2.5)*.224,.001-.016,(j-1)*.357+.264*rand()-.13]
        if(last)b.rod(foil,last,p,.0016,.0016,4)
        spark(b,bright,...p,.009+.009*rand())
        last=p
      }
    }
  }
}
export function dreamChamber(parent){
  const room=group(parent,'Chamber of borrowed dreams',0,upperY,0)
  const b=bench(room),rand=seed(902)
  canopySky(b,rand)
  b.local(-2.56,0,2.27,pi)
  // The headboard carries a crescent in relief and an opaline pearl.
  crescent(b,foil,0,1.056,-.364,.25,pi-.32)
  b.ball(silver,.044,.987,-.35,.122,.122,.122,24)
  for(let i=0;i<42;i++){
    const t=i*tau/42
    b.rod(foil,[.219*sin(t),1.043+.219*cos(t),-.452],
      [(.325+.08*(i%3===0))*sin(t),1.043+.344*cos(t),-.452],.005,.001)
  }
  for(let j=-8;j<=8;j++){
    const x=j*.074
    if(j===0||Math.abs(j)>5)star(b,foil,x,1.653,.764,.036,8)
    else crescent(b,foil,x,1.653,.767,.026,j>0?0:pi)
  }
  for(const s of sides){
    for(let j=0;j<6;j++){
      const t=j+.5
      b.rod(foil,[s*.591,.665,.749],[s*(.569+.012*j),.555+.019*sin(t),.77],.004,.007,5)
    }
    b.ball(m.jewel,s*.594,.72,.771,.041,.047,.018)
    dial(b,s*.594,.72,.761,.053,14)
  }
  frieze(b,0,1.585,.762,1.336,.041,13)
  for(const x of [-.39,0,.39])star(b,foil,x,1.425,.79,.046)
  const path=t=>[(t-.5)*1.132,1.094+.136*sin(pi*t),.774]
  thread(b,m.brass,path,.0028,24)
  const moons=[]
  for(let j=-4;j<=4;j++){
    const [x,y,z]=path(j/8+.5),r=.034-.004*Math.abs(j)
    const o=ornament(room,'Phase of the moon '+(j+5),-2.56-x,y,2.27-z,k=>{
      if(Math.abs(j)>=3)crescent(k,foil,0,0,0,r*1.1,j>0?0:pi)
      else{
        k.ball(moon,0,0,0,r,r,r,14)
        k.ring(foil,0,0,0,r,.0027,undefined,24)
      }
    },pi)
    moons.push([o,y])
  }
  const mirror=group(room,'Scrying glass',-1.634,1.078,3.02,pi)
  mirror.scale.y=1.49
  const bezel=bench(mirror)
  bezel.put(nebula,new T.CircleGeometry(.186,64),0,0,.016)
  for(let j=0;j<70;j++){
    const r=rand()*.17,a=22*r+j*pi+rand()*.23
    spark(bezel,j%4?bright:iris,r*cos(a),r*sin(a),.021,.002+rand()*.003)
  }
  dial(bezel,0,0,.02,.199,48)
  for(let j=0;j<48;j++){
    const a=tau*j/48,r=j%3?.228:.264
    bezel.rod(foil,[.194*sin(a),.194*cos(a),0],[r*sin(a),r*cos(a),.001],.011,.001,5)
    if(!(j%12))bezel.ball(silver,.207*sin(a),.207*cos(a),.023,.024,.017,.019)
  }
  bezel.end()
  // Hang the pennant on the stone reveal between the pier lamp and the
  // west window. Both pins sit beyond the outer edge of the lamp bracket.
  b.local(-4.207,0,1.464,half)
  for(const s of sides)b.rod(m.brass,[s*.125,1.959,-.091],[s*.125,1.959,0],.007)
  fabric(b,0,1.959,0,.219,.839,wine,'moon')
  b.local(-1.072,0,2.743,pi)
  armillary(b,0,1.18,.031,.093)
  for(let j=0;j<5;j++)b.drum(iris,.15+.023*j,.487,.018,.012,.07+.03*rand(),.001,5)
  b.end()
  return t=>moons.forEach(([o,y],i)=>{o.position.y=y+.005*sin(t+i*.68)})
}
