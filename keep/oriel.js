import * as T from 'three'
import {bench,grid,group,half,pi,tau,sin,cos,seed,m} from './studio.js'
import {finish} from './enamel.js'
import {climbers} from './climbers.js'
import {bronze,wood} from './finishes.js'

const teal=finish('Ferry paint • shutters',0x35746a,0,.7,wood)
const russet=finish('Alizarin window frames',0x82392a,.09,.55,wood)
const sky=finish('Seedy glass • evening reflection',0x446675,.44,.22,{emissive:0x284243,emissiveIntensity:.32})
const warm=finish('Reading light behind glass',0xc99052,.18,.29,{emissive:0xf09438,emissiveIntensity:.53})
const tin=finish('Copper with green patina',0x498077,.36,.61,{...bronze,side:T.DoubleSide})
const bands=[0x31615a,0x34635e,0x558374,0x406c64].map((c,i)=>finish('Verdigris '+i,c,.32,.53,{...bronze,side:T.DoubleSide}))
const flat=[half,0,0]
function shutters(b,x,y,z,width,height,side){
  const w=width/2,h=height
  b.local(x,0,z,side*half)
  for(const s of [-1,1]){
    const mid=s*(w+.35),angle=-s*.153
    for(let i=-2;i<=2;i++){
      const dx=i*.104
      b.box(teal,mid+dx,y+h/2,.071-dx*sin(angle),.1,h,.063,[0,angle,0])
    }
    for(const k of [.122,h-.122]){
      b.box(m.ebony,mid,y+k,.101,.524,.062,.049,[0,angle,0])
      b.box(m.steel,mid-s*.127,y+k,.137,.375,.032,.018,[0,angle,0])
      b.ball(m.brass,mid,y+k,.15,.017)
    }
    b.rod(teal,[mid-s*.201,y+.231,.101],[mid+s*.201,y+h-.231,.147],.051,.051,4)
  }
  b.local()
}
function florets(b,leaves,rand,x,y,z,length){
  b.box(russet,x,y,z,.228,.209,length)
  for(const dy of [-.083,.078]){
    b.box(m.oak,x,y+dy,z,.268,.052,length+.046)
  }
  for(let j=0;j<length*17;j++){
    const u=x+.108*rand(),v=z+(rand()-.5)*length
    for(let i=0;i<6;i++){
      const a=rand()*tau
      leaves.leaf(u,y+.073,v,a,.081+.152*rand(),.031+.104*rand(),.048,i%2?0x467436:0x769542)
    }
    if(j%3)leaves.rose(u,y+.201+.061*rand(),v,j,.046+.035*rand(),j%4?0xcd3f31:0xffd69e)
    if(j%6===0){
      const p=t=>[u+.139+.067*sin(pi*t),y+.09-(.281+.227*cos(j))*t,v+.028*cos(9*t)]
      b.line(teal,[0,.25,.5,.75,1].map(p),.007,12,4)
      for(let i=0;i<9;i++)leaves.leaf(...p(i/9),i%2?.463:2.713,.1,-.074,.047,0x647c2a)
    }
  }
}
// A salvaged corner bay above the library. The first triangle of the
// cantilever carries the sill, the second braces into the masonry pier.
export function oriel(shell){
  const front=group(shell,'The weather office')
  const b=bench(front),rand=seed(116),leaves=climbers()
  const ox=5.88,oz=2.528
  for(const s of [-1,1]){
    const z=oz+s*.891
    b.line(m.oak,[[4.863,11.94,z],[5.215,12.309,z],[5.887,12.697,z],[6.261,12.729,z]],.11,14,8)
    b.line(m.brass,[[4.92,11.906,z],[5.305,12.259,z],[5.889,12.576,z],[6.391,12.712,z]],.038)
    b.box(m.ebony,5.557,12.758,z,1.505,.129,.158)
    b.box(m.cream,5.512,13.664,oz+s*.862,1.315,1.674,.126)
    b.rod(russet,[4.974,12.946,z],[5.838,14.363,z],.094,.089)
    b.box(russet,5.476,14.436,z,1.243,.139,.176)
    b.box(m.oak,5.476,12.902,z,1.243,.133,.179)
  }
  // Five exposed facets, deep carved mullions and divided lights.
  const R=1.042,delta=pi/4,d=R*cos(delta/2),w=2*R*sin(delta/2)
  for(const [y,r,h,mat] of [[12.696,.708,.207,m.oak],[12.808,1.071,.129,m.ebony],
    [12.877,1.107,.052,m.brass],[13.094,1.04,.405,russet],[13.282,1.122,.104,m.oak],
    [14.385,1.12,.12,m.oak],[14.503,1.191,.13,m.ebony],[14.567,1.254,.053,m.brass]]){
    b.drum(mat,ox,y,oz,r,h,r,8,[0,delta/2,0])
  }
  for(let i=0;i<8;i++){
    const a=i*delta
    b.local(ox+d*sin(a),0,oz+d*cos(a),a)
    b.box(m.cream,0,13.082,.019,w-.062,.27,.043)
    b.box(russet,0,13.082,.059,.178,.178,.029,[0,0,.7854])
    b.ball(m.brass,0,13.082,.074,.051,.054,.028)
    b.box(i===1||i===2?warm:sky,0,13.83,-.014,w,1.047,.04)
    for(const s of [-1,1]){
      b.box(m.ebony,s*w*.46,13.82,.025,.077,1.051,.099)
      b.box(m.oak,s*w*.387,13.81,.05,.032,1.024,.056)
    }
    for(let j=-1;j<=1;j++)b.box(m.oak,j*.197,13.835,.031,.023,1.022,.036)
    for(let j=-1;j<=1;j++)b.box(m.oak,0,13.851+j*.233,.028,w,.023,.041)
    b.box(m.brass,0,14.063,.046,w,.022,.036)
    b.box(m.oak,0,14.404,.117,.136,.186,.233,[-.511,0,0])
    b.ball(m.gold,0,14.369,.202,.04)
  }
  b.local()
  florets(b,leaves,rand,6.973,13.278,oz,.834)
  // Swaged copper roof. Vaulting ribs run continuously through six
  // overlapping rings of hammered plates.
  function point(t,a,lip=0){
    const r=.097+1.229*(1-t)**1.59+.082*(1-t)**13+lip
    return [ox+r*sin(a)+.212*t*t,14.621+1.947*t+.036*cos(8*a)*(1-t),oz+r*cos(a)+.181*t*t]
  }
  for(let i=0;i<12;i++){
    const angle=i*tau/12
    for(let j=0;j<7;j++){
      const k=(u,v)=>point((j+v)/7,angle+u*tau/12,.042*(1-v))
      b.put(bands[Math.floor(rand()*4)],grid(5,4,k))
      b.line(tin,[0,.25,.5,.75,1].map(u=>k(u,0)),.024,8)
    }
    b.line(m.brass,Array.from({length:16},(_,j)=>point(j/15,angle,.043)),.024,21)
  }
  b.drum(tin,ox,14.608,oz,1.426,.061,1.421,48)
  b.drum(m.brass,ox+.212,16.633,oz+.181,.046,.949,.029,12)
  b.ball(m.brass,ox+.212,16.551,oz+.181,.119,.129,.119,12)
  b.ball(m.gold,ox+.212,17.116,oz+.181,.061)
  // The signal line from the pilot's deck belays to a hook on the
  // opposite side of the facade, clear of the library's arched glazing.
  b.line(m.oak,[[4.847,10.116,-2.705],[5.098,10.513,-2.705],[5.853,10.848,-2.705]],.073)
  b.rod(m.ebony,[4.89,10.879,-2.705],[5.957,10.879,-2.705],.071,.052)
  b.ring(m.brass,5.877,10.881,-2.705,.092,.021,undefined,16)
  for(const side of [-1,1])for(const z of [-2.28,2.28]){
    shutters(b,side*4.957,7.401,z,1.235,1.465,side)
    shutters(b,side*4.974,10.231,z,1.239,1.546,side)
    if(side===1)florets(b,leaves,rand,5.134,7.293,z,1.332)
  }
  leaves.end(b)
  b.end()
  const spindle=group(front,'Three copper cups',ox+.212,16.955,oz+.181)
  const wind=bench(spindle)
  for(let i=0;i<3;i++){
    wind.local(0,0,0,i*tau/3)
    wind.rod(m.brass,[0,0,0],[.437,0,0],.022,.018)
    wind.put(tin,new T.SphereGeometry(.139,12,7,0,pi),.48,0,0)
    wind.ring(m.brass,.48,0,0,.138,.016,undefined,18)
  }
  wind.drum(m.oak,0,0,0,.094,.161,.092,10)
  wind.end()
  return phase=>{spindle.rotation.y=-5*phase+.392*sin(phase*3)}
}
