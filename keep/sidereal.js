import * as T from 'three'
import {bench,group,grid,m,seed,pi,tau,half,sin,cos,vec} from './studio.js'
import {survey} from './survey.js'
import {skyY} from './plan.js'
import {swatch,walnut,mahogany} from './timber.js'
import {bright,foil,flat,night,ice,ember,sun,velvet,finish,ornament,star,thread,spark,dial,armillary,wine} from './enamel.js'
import {compass} from './solstice.js'

export const scope={aim:.42,offset:.75,foot:.54}
const {aim}=scope,ox=scope.offset*sin(aim),oz=scope.offset*cos(aim)
// A short drawtube sights just beneath the copper eaves. The bell, including
// its retaining ring, ends inside the open arch rather than across the walk.
export const refractorAngle=.421, tubeReach=1.18
// Fine gold powder under deep blue lacquer. Working around the cylinder
// avoids vertical seams in the constellations when the lens catches sunlight.
const lacquer=swatch('Star atlas • vitreous enamel',384,512,(u,v,rng)=>{
  const a=u*tau,w=v*tau
  const cloud=sin(4*a+3*w+sin(6*a-8*w))+.51*cos(11*a+7*w)+.36*sin(15*w+a*4)
  const dust=38*(rng()-.5)+cloud*14
  const rule=Math.abs(sin(4*a))<.019||Math.abs(sin(w*6))<.019
  const star=rng()>.995
  if(rule||star)return star?[255,229,148]:[142,105,43]
  return [19+dust*.47,36+dust*.73,83+dust]
})
const porcelain=finish('Cobalt star atlas',0xffffff,.33,.226,{map:lacquer})

const planets=[[37,179,183],[219,78,43],[136,82,174],[215,146,76],[55,113,214],[70,185,113]].map(([r,g,b],j)=>{
  const map=swatch('Atmosphere '+j,256,128,(u,v,rand)=>{
    const x=u*tau,h=cos(v*pi)
    const k=v+.018*sin(2*x+29*h)+.013*sin(5*x+18*h)
    const clouds=j===3?.47+.29*sin(67*k)+.17*sin(136*k)+.15*cos(291*k):
      .37+.41*sin(x*4+13*h+sin(37*k))+.32*cos(h*13+x*3)+.16*cos(53*k)
    const sunlit=.52+.48*Math.max(0,clouds)+rand()*.1
    const crest=111*Math.max(0,clouds-.48)
    return [r,g,b].map(c=>c*sunlit+crest)
  })
  return finish('Wandering star '+(j+1),0xffffff,.23,.37,{map,emissive:0x999999,emissiveIntensity:.16,emissiveMap:map})
})
function heavens(b,rand){
  // Meet the widened shell at the eaves. Projecting the nebula from above
  // prevents the stars from stretching into streaks at the apex.
  const vault=(a,t,inset=0)=>[(2.665-inset)*cos(1.537*t)*sin(a),2.42+(1.166-inset)*sin(t*1.537),(2.665-inset)*cos(1.537*t)*cos(a)]
  const lining=grid(72,20,(u,v)=>vault(-u*tau,v))
  const {position,uv}=lining.attributes
  for(let k=0;k<uv.count;k++)uv.setXY(k,.5+position.getX(k)/5.4,.5+position.getZ(k)/5.4)
  b.put(night,lining)
  for(let j=0;j<10;j++){
    const a=.42+(j+.5)*tau/10
    thread(b,m.gold,t=>vault(a,t,.015),.017,24)
    for(let k=0;k<2;k++){
      let last
      for(let i=0;i<7;i++){
        const p=vault(a+.061+.079*i,.11+.343*k+.234*rand(),.023)
        if(last)b.rod(foil,last,p,.002,.002,4)
        spark(b,i%3?bright:ice,...p,.008+rand()*.011)
        last=p
      }
    }
  }
  for(let j=0;j<5;j++)thread(b,foil,t=>vault(t*tau,.13+.196*j,.012),.006,88)
  for(const r of [2.035,2.12,2.36])b.ring(m.gold,0,2.256,0,r,.015,flat,96)
  for(let j=0;j<40;j++){
    const a=aim+j*tau/40,x=2.079*sin(a),z=2.079*cos(a)
    b.box(foil,x,2.25,z,.053,.014,.053,[0,a+pi/4,0])
    if(j%4===0)spark(b,bright,x,2.244,z,.017)
  }
  b.drum(m.brass,0,3.52,0,.338,.123,.402,36)
  b.rod(foil,[0,3.53,0],[.233,2.224,.113],.015)
  for(let i=0;i<9;i++)b.ring(foil,0,3.467-.039*i,0,.335/(1+.773*i),.009,flat,32)
}
export const atlasStands=[[-.522,1.663],[.96,-1.425]]
function stand(b,x,z,yaw){
  b.local(x,0,z,yaw)
  b.drum(walnut,0,.403,0,.192,.051,.212,16)
  b.drum(m.brass,0,.208,0,.078,.388,.043,12)
  for(const y of [.038,.329,.436])b.drum(foil,0,y,0,.169,.013,.171,16)
  armillary(b,0,.648,.01,.179)
  if(z<0){
    b.box(walnut,0,.989,-.127,.574,.391,.038)
    b.box(velvet,0,.989,-.103,.548,.364,.012)
    for(const d of [-1,1]){
      b.drum(foil,.284*d,.659,-.106,.012,1.237,.012,8)
      b.box(foil,0,.989+.187*d,-.092,.616,.013,.014)
      spark(b,foil,.284*d,1.28,-.106,.033)
    }
    dial(b,0,.989,-.091,.165,36)
    for(let j=0;j<13;j++){
      const x=.223*sin(j*2.43),y=.991+.118*cos(j*.78)
      star(b,foil,x,y,-.087,.016)
      if(j%2)b.rod(foil,[x,y,-.087],[.223*sin((j+1)*2.43),.991+.118*cos((j+1)*.78),-.087],.002)
    }
  }
  b.drum(m.gold,0,.471,0,.065,.078,.014,12)
}
function pavement(parent){
  const room=group(parent,'Inlaid astronomical pavement')
  const b=bench(room)
  for(let i=0;i<36;i++){
    const a=tau*i/36
    const wedge=(r,R)=>grid(3,1,(u,v)=>{
      const t=a+(.999-u*.998)*tau/36,k=r+(R-r)*v
      return [k*sin(t),.002,k*cos(t)]
    })
    b.put(i%3?mahogany:walnut,wedge(.018,1.595))
    b.put(wine,wedge(1.598,1.883))
    b.put(i%3?walnut:mahogany,wedge(1.886,2.16))
  }
  b.drum(velvet,ox,.004,oz,.81,.008,.81,72)
  compass(b,ox,oz,.805,.014)
  for(let j=0;j<40;j++){
    const a=tau*j/40
    const c=[1.878*sin(a),.009,1.878*cos(a)],d=[1.612*sin(a),.009,1.612*cos(a)]
    b.rod(foil,c,d,.006)
  }
  for(const r of [1.604,1.651,1.853,1.871])b.ring(foil,0,.009,0,r,.005,flat,80)
  b.end()
}

// All components use the same unscaled frame, so the engraved lines,
// bearings and lenses stay concentric even though the dome is oblate.
function refractor(b){
  for(let j=0;j<3;j++){
    b.local(ox,0,oz,j*tau/3)
    const foot=scope.foot,h=1.105
    const p=(t,x=0,d=0)=>[x,.062+h*t+.512*d,foot*(1-t)+.07*t+.858*d]
    const leg=vec(...p(1)).sub(vec(...p(0)))
    const phi=Math.atan2(-leg.z,leg.y)
    const turn=[-phi,0,0]
    b.box(walnut,...p(.5),.133,leg.length(),.132,turn)
    b.box(mahogany,...p(.5,0,.068),.098,leg.length()*.832,.016,turn)
    b.ball(m.brass,0,.069,foot,.093,.068,.093,14)
    b.ring(foil,0,.036,foot,.087,.009,flat,20)
    for(const t of [.073,.907,.947])b.box(m.gold,...p(t),.149,.029,.171,turn)
    for(const s of [-1,1]){
      b.rod(m.brass,p(.076,.054*s,.073),p(.942,.054*s,.073),.006)
      for(let k=0;k<3;k++){
        const start=.113+.258*k
        thread(b,m.gold,t=>p(start+t*.239,s*.041*sin(pi*t),.078),.0032,10)
        spark(b,foil,...p(start+.121,s*.033,.08),.011)
      }
    }
    for(let k=0;k<3;k++){
      const t=.233+.258*k
      b.rod(m.brass,p(t-.063,0,.079),p(t+.063,0,.079),.006)
      b.ball(m.gold,...p(t,0,.082),.021,.022,.017,8)
      b.ball(m.blue,...p(t,0,.095),.012)
    }
    b.rod(m.brass,p(.491),[0,.391,0],.013)
    b.rod(m.gold,p(.443),[0,.355,0],.006)
  }
  b.local(ox,1.314,oz,aim)
  b.drum(m.brass,0,-.17,0,.211,.071,.199,28)
  b.ring(foil,0,-.201,0,.206,.011,flat,32)
  b.drum(m.gold,0,-.117,0,.13,.063,.092,20)
  b.drum(m.gold,0,-.946,0,.038,.079,.052,12)
  const angle=refractorAngle,rot=[-angle,0,0]
  const at=(d,r=0,a=0)=>[r*cos(a),d*sin(angle)+r*sin(a)*cos(angle),d*cos(angle)-r*sin(a)*sin(angle)]
  for(const [d,D,r,R] of [[-.912,-.592,.058,.066],[-.592,-.132,.104,.131],
    [-.132,.317,.131,.145],[.317,.981,.183,.205],[.981,tubeReach,.218,.219]]){
    b.put(porcelain,grid(40,1,(u,v)=>at(d+(D-d)*v,r+(R-r)*v,tau*u)))
    for(const [t,rad] of [[d,r],[D,R]]){
      b.rod(m.brass,at(t-.019),at(t+.019),rad+.009,rad+.009,32)
      for(const s of [-1,1])b.ring(foil,...at(t+s*.02),rad+.01,.006,rot,32,5)
    }
    if(D-d<.4)continue
    for(let i=0;i<8;i++){
      const a=(i+.5)*pi/4
      const pt=t=>at(d+t*(D-d),r+t*(R-r)+.001,a+.163*sin(3*pi*t+i))
      const times=[.106,.279,.447,.66,.74,.883]
      for(const [k,t] of times.entries()){
        if(k)b.rod(foil,pt(times[k-1]),pt(t),.0018,.0018,4)
        spark(b,k%3?foil:bright,...pt(t),k%3?.006:.008)
      }
    }
  }
  for(const [d,r] of [[-.817,.059],[-.533,.107],[.187,.145],[.379,.187],[.444,.191],[.911,.206],[1.111,.221]]){
    b.ring(m.gold,...at(d),r,.009,rot,36)
  }
  for(const [d,r] of [[-.933,.049],[tubeReach+.02,.202]])b.ball(m.night,...at(d),r,r,.029,32,rot)
  b.rod(m.brass,[-.249,0,0],[.249,0,0],.056,.056,20)
  for(const s of [-1,1]){
    b.rod(m.brass,[.187*s,-.17,0],[.187*s,0,0],.054,.032,12)
    b.ball(m.gold,.249*s,0,0,.069,.078,.078,16)
    b.ring(m.brass,.211*s,0,0,.213,.024,[0,half,0],48)
    for(let i=0;i<48;i++){
      const a=tau*i/48,k=i%4?.205:.192
      b.rod(foil,[.236*s,k*sin(a),k*cos(a)],[.236*s,.231*sin(a),.231*cos(a)],.003,.003,4)
    }
    b.ring(foil,s*.229,0,0,.236,.005,[0,half,0],48)
    b.rod(m.gold,[.241*s,0,0],[.241*s,.226*sin(angle),.226*cos(angle)],.012,.003)
    b.box(m.brass,.211*s,-.197,0,.063,.063,.097)
  }
  b.local()
}

export function planetarium(parent){
  const observatory=group(parent,'The private universe',1.67,skyY,-1.92)
  const rand=seed(2468),b=bench(observatory)
  heavens(b,rand)
  pavement(observatory)
  const track=survey(observatory,...atlasStands[0])
  const [x,z]=atlasStands[1]
  stand(b,x,z,Math.atan2(-x,-z))
  refractor(b)
  b.end()
  const mobile=group(observatory,'Convocation of planets',.233,2.224,.113)
  mobile.rotation.z=.342
  mobile.scale.setScalar(.765)
  const starlet=ornament(mobile,'The model sun',0,0,0,k=>{
    k.ball(sun,0,0,0,.163,.163,.163,28)
    for(let i=0;i<60;i++){
      const a=2.4*i,y=2*i/60-1,d=Math.sqrt(1-y*y)
      k.rod(ember,[0,0,0],[.196*d*sin(a),.196*y,.196*d*cos(a)],.016,.001)
    }
  })
  const paths=[[1.076,3.35,.004],[.651,3.56,.102],[.798,.35,-.105],[1.216,-.125,.102],[.567,.965,.065],[1.353,2.32,.119]]
  const worlds=paths.map(([r,a,height],i)=>{
    const carrier=group(mobile,'Epicycle '+(i+1),0,height,0)
    const h=bench(carrier)
    h.ring(foil,0,0,0,r,.004,flat,84,5)
    for(let j=0;j<12;j++)h.ball(foil,r*sin(j*pi/6),0,r*cos(j*pi/6),.008)
    h.end()
    const size=[.123,.066,.096,.161,.073,.067][i]
    const globe=ornament(carrier,'Celestial body '+(i+1),r*sin(a),0,r*cos(a),k=>{
      k.ball(planets[i],0,0,0,size,size*.974,size,28)
      k.drum(foil,0,0,0,.006,size*2.43,.006,8)
      for(const s of [-1,1])spark(k,foil,0,s*(size+.008),0,.017)
      if(i===3)for(let j=0;j<10;j++){
        k.ring(j%3?m.brass:foil,0,0,0,.196+.011*j,j===5?.002:.0055,flat,60,4)
      }
    })
    return [carrier,globe]
  })
  return (t,station,seconds)=>{
    track(t,station,seconds)
    starlet.rotation.y=.32*sin(t)
    worlds.forEach(([carrier,world],i)=>{
      carrier.rotation.y=.133*sin(t+i)*Math.sign(i-2.5)
      world.rotation.set(.396+.072*sin(t+i),.23*sin(t+i)*(i%2?-1:1),.227,'ZXY')
    })
  }
}
