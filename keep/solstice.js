import * as T from 'three'
import {bench,group,grid,m,pi,tau,half,sin,cos} from './studio.js'
import {swatch} from './timber.js'
import {mainY} from './plan.js'
import {flat,foil,bright,moon,sun,wine,velvet,spark,star,crescent,thread,ornament,fabric} from './enamel.js'

export function compass(b,x,z,r,y){
  for(const d of [.219,.309,.782,.814,.942,1])b.ring(foil,x,y,z,d*r,.004,flat,72,4)
  for(let i=0;i<64;i++){
    const a=i*tau/64
    const point=(t,angle=a)=>[x+r*t*sin(angle),y,z+r*t*cos(angle)]
    b.rod(foil,point(.943),point(i%4?.97:1),.003)
    if(i%4)continue
    const end=point(i%8?.609:.912)
    for(const s of [-1,1]){
      const p=point(.163,a+s*.39)
      b.rod(s===1?m.brass:foil,p,end,r*.033,.001,4)
      b.rod(foil,p,point(.032),.004)
    }
  }
}

function banquet(parent){
  const room=group(parent,'The midday lantern',2.93,0,-1.57,-half)
  const b=bench(room)
  const y=1.581
  b.rod(m.gold,[0,y,0],[0,2.666,0],.007)
  for(let j=0;j<13;j++)b.ring(foil,0,1.866+.058*j,0,.039-j*.002,.005,flat,16)
  for(let i=0;i<9;i++){
    const a=tau*i/9
    b.rod(foil,[.1*sin(a),1.757,.1*cos(a)],[.131*sin(a),1.842,.131*cos(a)],.026,.003)
    spark(b,bright,.131*sin(a),1.842,.131*cos(a),.012)
  }
  b.ring(foil,0,1.786,0,.121,.014,flat)
  b.end()
  const aureole=ornament(room,'Crowned noon',0,y,0,k=>{
    k.ball(sun,0,0,0,.188,.188,.188,36)
    for(let i=0;i<24;i++){
      const a=tau*i/24,r=i%2?.294:i%4?.373:.458
      k.rod(i%2?foil:m.brass,[.184*sin(a),.184*cos(a),0],[r*sin(a),r*cos(a),0],i%2?.023:.014,.001,5)
      if(!(i%4))spark(k,bright,r*sin(a),r*cos(a),0,.013)
    }
    for(const r of [.191,.213,.288])k.ring(foil,0,0,0,r,.005,undefined,64)
  })
  aureole.scale.setScalar(.51)
  return t=>{aureole.rotation.z=.039*sin(t*2)}

}
// Woven gold stars and scrolling selvedges follow the folds, including the
// constriction at the cord. The pattern uses the cloth's undistorted UVs.
const damask=new T.MeshStandardMaterial({name:'Midnight damask • tied curtains',
  side:T.DoubleSide,roughness:.72,metalness:.09,
  map:swatch('Star and vine damask',320,768,(u,v,rng)=>{
    const x=Math.min(u,1-u),t=23*v
    const weave=.87+.26*rng()+.064*sin(322*pi*u)+.071*cos(603*pi*v)
    const night=sin(15*pi*u+2*cos(44*v))+sin(11*pi*u-4*cos(45*v))
    const edge=Math.abs(x-.077)
    if(edge<.054){
      const a=t*tau,k=x-.077
      if(Math.abs(k-.025*sin(a))<.005||Math.abs(k+.025*sin(a))<.005||
        Math.abs(k)+.127*Math.abs(t-Math.round(t)-.25)<.012)
        return [219*weave,161*weave,77*weave]
    }else{
      const j=Math.round(v*18),i=u*7+.5*(j%2)
      const dx=Math.abs(i-Math.round(i)),dy=Math.abs(v*18-j)
      if(x>.15&&j>0&&j<18&&dx+dy<.25&&dx*dy<.005)return [188*weave,130*weave,66*weave]
    }
    return [(17+3*night)*weave,(34+5*night)*weave,(79+7*night)*weave]
  })})

function windowDressing(b,s){
  // Keep the standards on the exposed strip of stone beside each lamp.
  const offset=s*.812
  fabric(b,offset,1.811,.103,.257,1.076,velvet,s>0?'moon':'sun')
  for(const d of [-1,1]){
    b.rod(m.gold,[offset+d*.133,1.811,.103],[offset,1.944,.042],.004)
    b.rod(m.brass,[offset+d*.096,1.814,.103],[offset+d*.096,1.814,-.014],.009)
  }
  b.ball(foil,offset,1.944,.042,.018)
  for(const y of [.898,1.661])star(b,foil,offset,y,.115,.028,4)
  for(let i=0;i<4;i++){
    const x=.203+.097*i,t=Math.sqrt(1-x/.531)
    const y=1.723+.563*t*(1.42-.42*t)+.14
    if(i===0)b.ball(foil,s*x,y,.091,.031,.031,.011,9)
    else crescent(b,foil,s*x,y,.092,.031,s<0?pi+.2:.2)
  }
  const drape=(u,v)=>[s*(1.402+.045*cos(5*v)+(.304+.508*(1-v)**3+.254*v**5)*u),
    2.307-2.063*v+.013*v*sin(34*u),.154+.041*sin(31*u+.71*v)+.066*(v-.666)**2]
  b.rod(m.brass,[s*1.392,2.341,.173],[s*2.32,2.341,.173],.016)
  for(const u of [1.432,2.299]){
    b.rod(m.brass,[s*u,2.341,.173],[s*u,2.341,-.018],.013)
    b.ball(foil,s*u,2.341,.173,.027)
  }
  for(let j=0;j<7;j++){
    const [x]=drape(j/6,0)
    b.ring(m.gold,x,2.323,.173,.033,.006,[0,half,0],10,4)
  }
  b.put(damask,grid(56,28,drape))
  for(const t of [.018,.136,.864,.982])thread(b,foil,v=>drape(t,v),.0045,31)
  for(const v of [.012,.98])thread(b,foil,u=>drape(u,v),.005,58)
  for(let j=0;j<3;j++)thread(b,foil,t=>[s*(1.349+.35*t),.962+.068*t+.013*j,.145+.083*sin(t*pi)],.008,16)
  for(const d of [-1,1]){
    const x=s*(1.491+.042*d),y=.882+.024*d
    b.rod(foil,[s*1.506,1.02,.213],[x,y,.223],.009)
    b.ball(foil,x,y,.223,.024,.031,.024,8)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      b.rod(j%2?foil:m.gold,[x+.009*cos(a),y-.022,.223+.009*sin(a)],
        [x+.026*cos(a),y-.194+.01*sin(j),.223+.026*sin(a)],.005,.011,4)
    }
  }
}
export function salon(parent){
  const room=group(parent,'Hall of the two lights',0,mainY,0)
  const b=bench(room)
  const solar=banquet(room)
  compass(b,2.35,0,.431,.009)
  for(const s of [-1,1]){
    for(const z of [.418,.451]){
      b.box(foil,2.119,.007,z*s,4.245,.005,.005)
    }
    b.local(4.273,0,0,-half)
    windowDressing(b,s)
    b.local()
  }
  b.local(3.35,0,.658,-half-.243)
  fabric(b,0,.468,.358,.246,.353,wine,'moon')
  b.box(wine,0,.522,.279,.244,.009,.162)
  b.box(wine,0,.49,.36,.244,.079,.008)
  b.local(3.13,0,1.69,-half)
  b.rod(m.brass,[0,1.736,0],[0,2.785,0],.008)
  b.drum(m.brass,0,1.717,0,.041,.033,.022,12)
  b.end()
  const lunar=ornament(room,'Moon of the drawing room',3.13,1.503,1.69,k=>{
    crescent(k,moon,0,0,0,.39,-.15)
    const trace=t=>[.405*cos(t*tau),.405*sin(t*tau),.011]
    thread(k,foil,trace,.0034,72)
    for(let j=-11;j<=11;j++){
      const a=.104*j
      spark(k,foil,.323*cos(a),.336*sin(a),.038,.011)
    }
  },-half)
  lunar.scale.setScalar(.52)
  return t=>{
    solar(t)
    lunar.position.y=1.503+.003*sin(t*2)
    lunar.rotation.z=.044*cos(t)
  }
}
