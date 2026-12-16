import {CatmullRomCurve3,TubeGeometry,Float32BufferAttribute} from 'three'
import {m,pi,tau,sin,cos,grid,vec} from '../../keep/studio.js'
import {foil,star} from '../../keep/enamel.js'
import {walnut} from '../../keep/timber.js'
import {sides} from './joinery.js'
import {bed} from './flora.js'
import {black,brass,oak,sea,slate,seq,pin,lightBay} from './craft.js'

// A two-storey timber oriel wraps the outside corner of the organ loft.
// Eight splayed faces share a ring beam. Each bressummer lands on the
// same curved knees as the lead roof and sill, clear of the stair well.
function oriel(b,x,z,y,r,level,roof,metal){
  const N=8,step=tau/N,R=r/cos(step/2)
  const pt=(a,Y,D=r)=>[x+D*sin(a),Y,z+D*cos(a)]
  b.drum(black,x,y-.66,z,.24,1.32,R,N)
  b.drum(brass,x,y-1.3,z,.19,.32,.32,N)
  b.ball(foil,x,y-1.55,z,.2,.32,.2)
  for(let i=0;i<N;i++){
    const a=i*step,w=2*r*Math.tan(step/2)
    b.local(...pt(a,0),a)
    for(let j=0;j<2;j++){
      const h=y+j*level
      b.box(j===0?oak:m.cream,0,h+level*.5,-.115,w+.045,level,.23)
      lightBay(b,0,h+.57,.04,w-.25,level-.88,2,true)
      b.box(black,0,h+.24,.017,w,.38,.14)
      star(b,foil,0,h+.234,.097,.16)
      for(const s of sides)b.box(m.gold,s*w*.329,h+.227,.1,.19,.043,.051)
      b.box(walnut,w/2,h+level/2,.058,.144,level,.152)
    }
    b.local()
    b.line(brass,[pt(a+step/2,y-1.26,.291),pt(a+step/2,y-.81,R*.55),pt(a+step/2,y,R+.064)],.058)
  }
  for(const H of [y,y+level,y+2*level]){
    b.drum(walnut,x,H,z,R+.17,.28,R+.12,8)
    b.drum(foil,x,H-.053,z,R+.182,.064,R+.173,8)
  }
  const h=y+2*level
  const p=(a,t,j=0)=>pt(a,h+roof*t, .082+(R+.23)*(1-t)**1.49+j)
  b.put(metal,grid(N,19,(s,t)=>p(tau*s,t)))
  for(let i=0;i<N;i++){
    const a=i*step
    b.line(foil,seq(14,t=>p(a,t,.023)),.038)
    b.ball(brass,...p(a,0),.121,.211,.121)
  }
  for(let i=1;i<10;i++)b.line(brass,seq(N,t=>p(t*tau,i/11,.027)),.024,8)
  pin(b,x,h+roof,z,1.02)
}
// The north side is the working side. Copper boiler flues have seams,
// offsets, saddles and vented rain caps. Their feet sit inside the eaves.
const smoked=sea.clone()
smoked.name='Flue copper'
smoked.vertexColors=true
function flue(b,x,z,y,H,w,bend){
  const X=x+bend
  const path=[[x,y,z],[x,y+.91,z],[x+bend*.84,y+1.88,z],[X,y+2.46,z],[X,H,z]]
  // Heat-darkened lip and narrow streaks below the hammered collars.
  const tube=new TubeGeometry(new CatmullRomCurve3(path.map(p=>vec(...p))),28,w,12)
  const {position,uv}=tube.attributes,color=[]
  for(let i=0;i<position.count;i++){
    const v=tau*uv.getY(i),depth=H-position.getY(i)
    const heat=Math.max(0,1-depth/(.82+.2*sin(v*3+x)+.08*sin(6*v-z)))
    const k=1+.16*sin(v*5+z)+.08*cos(depth*11+v)
    color.push(k*(1-.58*heat),k*(1-.88*heat),k*(1-.79*heat))
    uv.setX(i,uv.getX(i)*(H-y)/2)
  }
  tube.setAttribute('color',new Float32BufferAttribute(color,3))
  b.put(smoked,tube)
  for(const [u,h] of [[x,y+.79],[X,y+2.46],[X,H-.37],[X,H]]){
    b.drum(brass,u,h,z,w*1.23,.16,w*1.23,12)
    b.drum(foil,u,h+.073,z,w*1.26,.036,w*1.26,12)
  }
  b.drum(m.steel,X,H+.081,z,w*.98,.043,w*.94,12)
  for(let k=0;k<8;k++){
    const a=k*tau/8,r=w*1.21
    b.ball(foil,X+r*sin(a),H-.381,z+r*cos(a),.035)
  }
  for(const s of sides)b.rod(black,[X+s*w*.78,H,z],[X+s*w*.78,H+.42,z],.044)
  b.drum(m.copper,X,H+.47,z,w*1.55,.32,.075,12)
  b.ball(foil,X,H+.69,z,.1)
}
function north(b){
  oriel(b,-19.64,-14.85,11.63,1.82,4.51,5.69,sea)
  oriel(b,9.35,-14.72,13.46,1.32,3.34,3.54,slate)
  // Continuous corner posts on the outward face of the glazed wings.
  for(const [x,X,z] of [[-19,-6,-14.3],[10,22.5,-14.3]]){
    for(let i=0;i<=3;i++){
      const u=x+i*(X-x)/3
      b.box(black,u,16.54,z,.29,16.36,.42)
      b.box(brass,u,16.54,z-.219,.062,16.36,.081)
      for(const h of [8.67,9.09,20.83,21.54,24.28]){
        b.box(oak,u,h,z,.51,.251,.621)
        b.box(m.gold,u,h+.071,z,.534,.064,.643)
      }
      if(i<3){
        const w=(X-x)/3
        for(const s of sides){
          const A=u+w*.5,S=s*w*.5
          const q=[[A+S,18.31,z-.22],[A+.901*S,19.95,z-.23],[A+S*.53,20.88,z-.25],[A,21.06,z-.28]]
          b.line(walnut,q,.102)
          b.line(brass,q.map(([v,h,Z])=>[v,h-.027,Z-.097]),.027)
        }
      }
    }
    for(const [h,w,f] of [[8.26,.37,black],[8.39,.1,brass],[21.21,.37,walnut],[21.36,.066,foil],[24.55,.36,walnut]])
      b.box(f,(X+x)/2,h,z,X-x+.46,w,.77)
    for(let i=1;i<=6;i++){
      const u=x+(X-x)*(i-.5)/6
      const v=z-1.51*sin(pi*(i-.5)/6)
      b.box(walnut,u,21.846,v,1.51,.389,.514)
      b.box(brass,u,21.971,v,1.534,.067,.553)
      bed(b,u,22.04,v,1.46,.56,.91,27,true)
    }
  }
  flue(b,-17.86,-10.62,26.01,31.27,.317,-.86)
  flue(b,-18.41,-9.16,25.56,29.66,.256,-.95)
  flue(b,13.24,-7.9,25.7,30.43,.338,-.73)
  flue(b,12.69,-9.24,25.29,28.94,.241,-.7)
  // Points of suspension for the little back porch over the compass.
  for(const j of sides){
    const x=2+j*4.8
    b.box(walnut,x,10.37,-14.29,.214,4.28,.27)
    b.rod(brass,[x,11.57,-14.34],[x,8.33,-15.62],.061)
    b.ball(foil,x,8.33,-15.62,.142)
    b.rod(walnut,[x,8.15,-13.67],[x,8.15,-15.62],.16)
    b.drum(brass,x,11.64,-14.31,.243,.106,.243,8)
  }
}
function bridge(b){
  // Scalloped brass fascia echoing the rose pattern, and an iron wind
  // bell at the crown. Nothing projects into the glazed promenade.
  for(const sign of sides){
    const z=sign>0?6.421:-1.979
    const arch=(t,y=0)=>[2+t*8,26.32+y+1.08*(1-t*t),z]
    b.line(walnut,seq(30,u=>arch(2*u-1)),.118,36,7)
    b.line(foil,seq(30,u=>arch(2*u-1,.105)),.039,36)
    for(let i=-7;i<=7;i++){
      const t=i/8
      b.rod(brass,[2+i,26.28,z],arch(t),.039)
      if(i<7)b.line(black,[arch(t),[2+i+.46,26.28,z],arch(t+.125)],.04,7)
      if(i%2===0)b.ball(foil,...arch(t,.104),.076)
    }
    const v=z+sign*.09
    for(let i=0;i<5;i++){
      const x=2+(i-2)*.293,h=20.21+.132*Math.abs(i-2)+.06*sin(i*2.5)
      b.rod(m.copper,[x,21.57,v],[x,h+.57,v],.024)
      b.drum(foil,x,h+.33,v,.089,.541,.07,10)
      b.ball(m.gold,x,h,v,.062)
    }
    b.drum(walnut,2,21.47,v,.78,.127,.48,18)
    b.drum(m.gold,2,21.39,v,.81,.074,.795,18)
  }
}
export function finishing(b){
  north(b)
  bridge(b)
}
