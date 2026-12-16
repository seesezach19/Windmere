import * as T from 'three'
import {bench,grid,group,m,half,pi,tau,sin,cos} from './studio.js'
import {bronze} from './finishes.js'
import {bright,ember} from './enamel.js'

// Seen from ahead, +x is to the right, +z is towards the viewer.
// The cast shell narrows between the two trunnions before flaring out
// beneath the palm house. The nose of the glasshouse is at z=9.61.
const enamel=new T.MeshStandardMaterial({
  name:'Worn lapis',color:0x1b345b,metalness:.37,roughness:.45,...bronze
})
const glass=new T.MeshStandardMaterial({
  name:'Midnight optical glass',color:0x061328,metalness:.17,roughness:.124
})
const black=new T.MeshStandardMaterial({
  name:'Blacked iron',color:0x100f1a,metalness:.24,roughness:.71
})
const facing=[half,0,0]
const depth=(x,y)=>9-.039*x*x-.093*(y-4.83)**2
const under=(x,y,d=0)=>[x,y,depth(x,y)+d]
const rim=(a,r=1,d=0)=>{
  const u=cos(a),v=sin(a)
  return under(3.1*r*u*(1+.255*v*v),4.82+r*(1.39*v*(1+.28*u*u)+.14*u*u),d)
}
const path=(count,fn)=>Array.from({length:count+1},(_,i)=>fn(i/count))

function prow(b){
  const loft=(a,t)=>{
    const [x,y,z]=rim(a)
    const w=.64+.36*sin(half*t)**2
    return [x*w,4.84+(y-4.82)*(.70+.30*t),4.15+(z-4.15)*t]
  }
  b.put(enamel,grid(64,13,(u,t)=>loft(tau*u,t)))
  b.put(enamel,grid(64,10,(u,t)=>rim(tau*u,1-.97*t)))
  for(const t of [.21,.40,.675,.741,.939]){
    b.line(t===.741?m.gold:m.brass,path(64,u=>loft(u*tau,t)),t===.741?.022:.049,64,6)
  }
  for(let k=0;k<11;k++){
    const a=tau*k/11
    b.line(m.steel,path(12,t=>loft(a,t)),.035,15)
    for(const t of [.363,.45,.804,.902])b.ball(m.brass,...loft(a,t),.052,.052,.052,6)
  }
  // Rivets sit between the rolled edges of the bezel.
  for(const [r,mat,w] of [[1,m.brass,.062],[.976,m.gold,.022],[.871,m.copper,.016]]){
    b.line(mat,path(72,t=>rim(tau*t,r,.005)),w,72,6)
  }
  for(let i=0;i<60;i++){
    const a=tau*(i+.5)/60
    b.ball(i%3?m.brass:m.gold,...rim(a,.923,.014),.041,.041,.036,6)
  }
}

function compass(b){
  const y=4.946
  b.drum(m.brass,0,y,9.037,.421,.143,.421,32,facing)
  b.drum(enamel,0,y,9.111,.368,.02,.368,32,facing)
  b.ring(m.gold,0,y,9.131,.377,.032)
  for(const side of [-1,1]){
    // The brackets land on the blue plate and follow the overhang of
    // the glasshouse. Each shoe bears a small pin from the original yoke.
    const bracket=[[.598,5.453,9.001],[.709,5.799,8.989],
      [.92,6.133,8.899],[1.48,6.604,8.761]]
    const limb=(dx,dz)=>bracket.map(([x,y,z])=>[side*(x+dx),y,z+dz])
    b.line(m.ebony,limb(0,0),.123,15,9)
    b.line(m.brass,limb(-.062,.097),.03,15,6)
    b.line(m.brass,limb(.062,.097),.03,15,6)
    b.line(m.copper,[[.688*side,5.795,8.988],[1.056*side,5.979,8.855],
      [1.808*side,6.275,8.562],[2.141*side,6.655,8.023]],.065,15)
    const curve=new T.CatmullRomCurve3(limb(0,0).map(p=>new T.Vector3(...p)))
    for(const [a,c,f,r] of [[0,.12,m.brass,.174],[.109,.17,m.gold,.183],[.911,1,m.brass,.171]]){
      b.rod(f,curve.getPointAt(a).toArray(),curve.getPointAt(c).toArray(),r,r,12)
    }
    b.ball(m.brass,.598*side,5.434,9.029,.168,.121,.115,12)
    b.ball(m.gold,.598*side,5.435,9.127,.047)
    for(let k=0;k<5;k++){
      const u=side*(k+.5)*.259
      b.ball(m.brass,...under(u,4.29+.17*cos(u*2.22),.018),.046)
    }
    b.rod(m.brass,[0,y,9.071],[1.11*side,y,9.015],.096,.127,10)
    for(const sign of [-1,1]){
      b.line(m.brass,[[.31*side,y+.19*sign,9.08],[.57*side,y+.126*sign,9.084],
        [.78*side,y+.215*sign,9.073],[1.18*side,y+.125*sign,9.031]],.029,12)
      b.ball(m.gold,.79*side,y+.193*sign,9.068,.056)
    }
  }
  for(let i=0;i<8;i++){
    const a=i*pi/4,l=i%2?.281:.474
    const at=(r,t=0)=>[r*sin(a+t),y+r*cos(a+t)]
    for(const side of [-1,1]){
      b.solid(side<0?m.gold:m.brass,[at(0),at(.125,side*pi/4),at(l)],.046,0,0,9.136)
    }
    if(i%2===0)b.ball(m.gold,...at(l+.031),9.144,.051)
  }
  b.ball(m.gold,0,y,9.18,.118,.118,.063,12)
  b.ball(m.jewel,0,y,9.23,.065,.065,.035,10)
}

// The cooling grille opens from the top on a single floating lower jaw.
function intake(parent,b){
  const shape=(u,v,d=0)=>{
    const x=1.91*u
    const y=3.79+.065*u+.125*u*u+.061*sin(2*pi*u+.35)
    const h=.329*Math.sqrt(Math.max(0,1-u*u))*(1-.056*u)
    return under(x,y+h*v,d)
  }
  b.put(black,grid(40,3,(u,v)=>shape((2*u-1)*.999,2*v-1,.079)))
  for(const sign of [-1,1]){
    b.line(m.brass,path(48,t=>shape(-cos(pi*t),sign,.104)),.056,48,7)
    b.line(m.gold,path(48,t=>shape(-cos(pi*t),sign,.146)),.018,48)
  }
  b.line(ember,path(22,t=>shape(1.72*(t-.5),.26,.088)),.012,22,5)
  const jaw=group(parent,'Breathing grille',0,3.79,0)
  const teeth=bench(jaw)
  const count=13
  for(let i=0;i<count;i++){
    const center=(i+.5-count/2)*1.91/count
    const at=(u,v)=>{
      const t=center+(u-.5)*1.77/count*(1-.125*v)
      const p=shape(t,-.967+v*(1.48+.14*sin(4*i)),.156+.035*v+.021*sin(u*pi))
      p[1]-=jaw.position.y
      return p
    }
    teeth.put(i%4===2?m.copper:m.brass,grid(5,4,at))
    teeth.rod(m.gold,at(0,1),at(1,1),.017,.017,5)
    for(const u of [.171,.829])teeth.ball(m.gold,...at(u,.79),.018,.018,.018,5)
  }
  teeth.end()
  return jaw
}

function earpiece(parent,b,side){
  const pipe=[[2.35,5.812,8.22],[2.883,5.8,8.542],[3.34,5.596,8.92],[3.535,5.19,9.174],[3.56,4.97,9.187]]
  const bend=new T.CatmullRomCurve3(pipe.map(([x,y,z])=>new T.Vector3(side*x,y,z)))
  b.put(m.copper,new T.TubeGeometry(bend,24,.162,12))
  for(const u of [.054,.14,.202,.404,.454,.651,.858,.955]){
    const p=bend.getPointAt(u),v=bend.getTangentAt(u).multiplyScalar(.035)
    b.rod(m.brass,p.clone().sub(v).toArray(),p.clone().add(v).toArray(),.197,.197,12)
    b.rod(m.gold,p.toArray(),p.addScaledVector(v,.56).toArray(),.2,.2,12)
  }
  const x=3.56*side
  b.ball(m.brass,x,4.959,9.187,.171,.145,.165,10)
  b.ring(m.gold,x,4.824,9.187,.117,.031,undefined,14)
  const bell=group(parent,side<0?'Starboard bell':'Port bell',x,4.81,9.187)
  const c=bench(bell)
  c.ring(m.brass,0,-.128,0,.109,.024,[0,half,0],14)
  c.ball(m.copper,0,-.226,0,.088,.087,.088)
  c.put(m.brass,new T.LatheGeometry([
    [.083,-.804],[.323,-.788],[.346,-.742],[.252,-.671],
    [.193,-.545],[.16,-.348],[.119,-.276],[.043,-.235]
  ].map(v=>new T.Vector2(...v)),22))
  c.ring(m.gold,0,-.749,0,.333,.028,facing,24)
  c.ring(m.copper,0,-.664,0,.254,.02,facing,24)
  c.ring(m.gold,0,-.364,0,.164,.018,facing,20)
  c.ball(m.copper,0,-.855,0,.086,.109,.086)
  c.end()
  return bell
}

function eye(parent,b,side){
  const left=side<0,x=side*(left?2.073:2.013),y=left?4.942:4.887
  const size=left?1:.937,z=left?9.262:9.084
  const name=left?'Starboard':'Port'
  const R=r=>r*size
  const mount=(f,z0,z1,r,r2=r)=>b.drum(f,x,y,(z0+z1)*.5,R(r),z1-z0,R(r2),44,facing)
  mount(m.copper,8.371,8.974,1.104,1.038)
  mount(m.steel,8.941,z-.059,.953,.94)
  mount(m.brass,z-.111,z,.98,.957)
  mount(black,z,z+.026,.821)
  for(const [mat,r,h,w] of [[m.brass,1.033,8.954,.048],[m.gold,1.008,8.996,.021],
    [m.brass,.94,z-.154,.061],[m.gold,.934,z-.023,.037],[m.gold,.819,z+.014,.024]]){
    b.ring(mat,x,y,h,R(r),w,undefined,42)
  }
  for(let i=0;i<24;i++){
    const a=tau*i/24
    b.drum(i%3?m.copper:m.gold,x+R(.88)*sin(a),y+R(.88)*cos(a),z+.014,.038,.044,.038,6,facing)
  }
  for(const k of [-1,1]){
    b.rod(m.brass,[x+k*R(.772),y,z],[x+k*R(1.124),y,z],.14,.117,12)
    b.ball(m.gold,x+k*R(.968),y,z+.083,.099,.095,.091,9)
  }
  const lens=group(parent,name+' lens',x,y,z+.034)
  const e=bench(lens)
  e.ball(glass,0,0,0,.699,.699,.699,34)
  // A solar spark and a narrow halo catch even the shaded sky.
  e.ring(m.blue,0,0,.644,.282,.007,undefined,32)
  e.ball(m.copper,0,0,.698,.11,.11,.02,12)
  e.ball(ember,0,0,.71,.069,.069,.018,10)
  e.ball(bright,0,0,.725,.046,.046,.009,8)
  e.end()
  const lid=group(parent,name+' copper rain shutter',x,y,z+.034)
  lens.scale.setScalar(size)
  lid.scale.setScalar(size)
  const c=bench(lid)
  // Hollow half-shell turning around the two brass bosses. The stops
  // retain a sliver of shade above even the wide-open telescope.
  const canopy=(u,v)=>{
    const a=(v-.5)*(pi-.037),t=(u-.5)*pi
    return [.768*sin(a),.768*cos(a)*cos(t),.768*cos(a)*sin(t)]
  }
  c.put(m.copper,grid(22,27,canopy))
  c.line(m.brass,path(32,v=>canopy(1,v)),.038,32,7)
  c.line(m.gold,path(32,v=>canopy(.965,v)),.012,32,5)
  for(let i=1;i<14;i++)c.ball(m.brass,...canopy(.939,i/14),.027,.027,.027,6)
  c.end()
  return {lens,lid,bell:earpiece(parent,b,side),side}
}

// Just beyond the wet rock shelf, the intake spits out a puff of spray.
export const sneezeAt=1342
export function lookoutFace(shell){
  const bird=shell.getObjectByName('Swallow')
  const face=group(shell,'The forward lookout',0,0,0,half)
  const b=bench(face)
  prow(b)
  compass(b)
  const jaw=intake(face,b)
  const eyes=[eye(face,b,-1),eye(face,b,1)]
  b.end()
  const smooth=T.MathUtils.smoothstep
  const pulse=(t,a,w)=>smooth(cos(t-a),cos(w),1)
  return (phase,station)=>{
    const s=station?.s??0
    const entering=smooth(s,1149,1168)
    const mist=entering*(1-smooth(s,1316,1337))
    const sneeze=smooth(s,1339,sneezeAt)*(1-smooth(s,sneezeAt,sneezeAt+2))
    const garden=smooth(s,797,864)*(1-smooth(s,895,971))
    const breath=sin(3*phase+.24*sin(phase))
    // The lead swallow crosses from starboard to port at phase zero.
    const track=pulse(phase,.04,1.27)
    const gaze=.116*sin(2*phase)+.078*cos(5*phase)+.42*garden
    jaw.scale.y=.929+.085*breath-.104*mist-.31*sneeze
    jaw.position.y=3.777+.035*breath-.079*sneeze
    for(const {lens,lid,bell,side} of eyes){
      const t=phase-.012*side
      // Duck under the spray, then open the longer telescope first.
      const dry=1319+3*side
      const blink=Math.max(pulse(t,1.44,.125),pulse(t,4.68,.139),pulse(t,4.913,.074),
        entering*(1-smooth(s,dry,dry+15)),sneeze)
      const rest=(side<0?-1.25:-.232)-.45*track-.37*garden+.061*breath
      lid.rotation.x=T.MathUtils.lerp(Math.max(-1.404,rest),1.555,blink)
      // The lookout faces +X in house space. Limit convergence to the
      // mechanical travel of each eyepiece as the swallow flies past.
      const x=-bird.position.z-lens.position.x,y=bird.position.y-lens.position.y
      const depth=Math.max(1,bird.position.x-lens.position.z)
      const aim=T.MathUtils.clamp(Math.atan2(x,depth),-.72,.72)
      const tilt=Math.max(-.66,-Math.atan2(y,Math.hypot(x,depth)))
      lens.rotation.y=T.MathUtils.lerp(gaze-side*.055,aim,track)
      lens.rotation.x=T.MathUtils.lerp(.218-.341*garden+.066*cos(4*t),tilt,track)
      bell.rotation.z=.079*sin(6*t+side*.64)+side*(.026+.194*garden+.3*sneeze)
      bell.rotation.x=.16*sin(12*t+.184*sin(6*t))+.031*breath-.115*mist
    }
  }
}
