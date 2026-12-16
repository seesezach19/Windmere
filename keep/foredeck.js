import {DoubleSide} from 'three'
import {group,bench,seed,grid,m,half,tau,cos,sin} from './studio.js'
import {mainY,greenX,helmX,bowWidth} from './plan.js'
import {finish,flat} from './enamel.js'
import {wood,bronze,woven} from './finishes.js'

// A retired lake ferry supplied the pilot's deck, complete with its tiller
// linkage. Coordinates run bowwards, relative to the deck surface.
const paint=finish('Bottle green • ferry rails',0x205856,.09,.7,wood)
const oxide=finish('Red lead • clinker hull',0x933f30,.18,.67,wood)
const teal=finish('Copper exposed to spray',0x44857c,.49,.6,bronze)
const hemp=finish('Tarred rigging',0x5b3925,0,.93,woven)
const boards=[0xb78350,0xbb8655,0x9f6d43,0xb57948].map((c,i)=>finish('Scrubbed teak '+i,c,.04,.72,wood))
const pennants=[0xb03123,0xffdf91,0x1e747b,0xf3be52].map((c,i)=>finish('Dyed linen '+i,c,0,.88,{...woven,side:DoubleSide}))
const stem=11.76
const arc=(s,t,y,inset=0)=>{
  const x=8.94+(stem-8.94)*t
  return [x,y,s*(bowWidth(x)-inset)]
}
const range=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function hull(b){
  const rnd=seed(1601)
  // Adze each board to the dome at one end and to the curved rail at the other.
  const edge=z=>Math.min(stem,9.04+2.72*(Math.sqrt(.207**2+4*1.327*(1.702-Math.abs(z)))-.207)/2.654)
  const sill=z=>greenX+Math.sqrt(2.516**2-z*z)
  for(let i=-9;i<=9;i++){
    const z=i*.178,lo=z-.088,hi=z+.088
    const outline=[...range(4,t=>[sill(hi-.176*t),.176*t-hi]),...range(4,t=>[edge(lo+.176*t),-lo-.176*t])]
    b.solid(boards[Math.floor(rnd()*4)],outline,.088,0,-.084,0,[-half,0,0])
    for(const x of [sill(z)+.054,edge(z)-.057])b.drum(m.brass,x,.005,z,.008,.003,.008,6)
  }
  for(const s of [-1,1]){
    // Planks narrow towards the stem. Keep the underside above the eyebrow.
    for(let row=0;row<4;row++){
      const strip=(t,k)=>arc(s,t,-.026-.084*k+.026*t*t*k,.032*k)
      b.put(row===0?paint:oxide,grid(22,1,(u,v)=>strip(s<0?u:1-u,row+v)))
      b.line(row?m.ebony:m.brass,range(18,t=>strip(t,row+1)),.022,21)
    }
    for(const t of [0,.22,.43,.62,.78,.91,1]){
      const [x,,z]=arc(s,t,0,.044),y=.512+.122*t**4
      b.rod(paint,[x-.118,-.32,z*.89],[x,y,z],.072,.043,8)
      for(const h of [.054,y-.058])b.drum(m.brass,x,h,z,.063,.044,.063,8)
      b.ball(m.gold,x,y+.045,z,.044,.059,.044,10)
    }
    for(const [h,w,f] of [[.011,.064,m.ebony],[.043,.022,m.brass],[.511,.047,m.oak],[.472,.012,m.gold]]){
      b.line(f,range(20,t=>arc(s,t,h+(h>.4?.122:0)*t**4,.035)),w,24,8)
    }
    for(const h of [.184,.339])for(const [u,v] of [[0,.22],[.22,.43],[.43,.62],[.62,.78],[.78,.91],[.91,1]]){
      b.line(hemp,range(6,a=>{
        const t=u+(v-u)*a
        return arc(s,t,h+.116*t**4-.047*sin(a*half*2),.038)
      }),.012,8)
    }
    b.line(m.oak,[[8.17,-.43,s*1.77],[9.14,-.476,s*1.135],[10.02,-.38,s*.854],[11.34,-.14,s*.31]],.105,15,8)
    b.line(m.brass,[[8.17,-.46,s*1.85],[9.14,-.503,s*1.235],[10.02,-.42,s*.953],[11.34,-.183,s*.41]],.025)
  }
  b.solid(m.ebony,[...range(18,t=>arc(-1,t,0,.103)),...range(18,t=>arc(1,1-t,0,.103))]
    .map(([x,,z])=>[x,-z]),.12,0,-.306,0,[-half,0,0])
  b.line(paint,[[11.31,-.26,0],[11.68,-.113,0],[11.79,.482,0],[11.94,.728,0]],.174,15,8)
  b.line(m.gold,[[11.31,-.41,0],[11.819,-.151,0],[11.953,.392,0],[12.082,.621,0]],.028)
  b.ball(m.brass,11.962,.728,0,.169,.104,.169,12)
  b.drum(m.gold,11.962,.917,0,.085,.328,.007,10)
}
function capstan(deck,b){
  const axle=[0,0,half]
  b.drum(paint,helmX,.29,0,.164,.58,.083,10)
  for(const [y,r] of [[.027,.201],[.079,.16],[.424,.132],[.492,.138]])b.drum(m.brass,helmX,y,0,r,.034,r*.9,16)
  b.rod(m.brass,[helmX-.185,.556,0],[helmX+.169,.556,0],.065,.065,20)
  // An oil compass sits on the binnacle. The needle stays north as we turn.
  b.drum(m.copper,helmX+.085,.65,0,.079,.18,.116,16)
  b.drum(m.pearl,helmX+.085,.75,0,.109,.032,.108,32)
  b.ring(m.brass,helmX+.085,.77,0,.112,.013,flat)
  const needle=group(deck,'Needle • true north',helmX+.085,.772,0)
  const n=bench(needle)
  for(const s of [-1,1]){
    n.rod(s>0?oxide:paint,[0,0,0],[0,0,-s*.094],.015,.001,4)
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16
    b.rod(m.ebony,[helmX+.085+.087*sin(a),.767,.087*cos(a)],[helmX+.085+.102*sin(a),.767,.102*cos(a)],.002)
  }
  n.ball(m.gold,0,.008,0,.011)
  n.end()
  const wheel=group(deck,'The ferryman’s wheel',helmX-.116,.556,0)
  const w=bench(wheel)
  for(const [r,t,f] of [[.28,.031,m.oak],[.252,.011,m.brass],[.308,.009,m.brass]])w.ring(f,0,0,0,r,t,[0,half,0],56,8)
  w.drum(m.oak,0,0,0,.087,.085,.089,24,axle)
  for(const x of [-.047,.047])w.drum(m.brass,x,0,0,.079,.022,.079,24,axle)
  w.ball(teal,-.061,0,0,.027,.043,.043,12)
  for(let i=0;i<8;i++){
    const p=(r,x=0)=>[x,r*cos(i*tau/8),r*sin(i*tau/8)]
    for(const [r,s,v,u,f] of [[.077,.112,.024,.018,m.brass],[.112,.147,.014,.026,m.oak],
      [.147,.246,.026,.014,m.oak],[.232,.265,.021,.023,m.brass],[.302,.331,.025,.019,m.brass],
      [.331,.384,.016,.025,m.oak],[.384,.407,.026,.019,m.oak]]){
      w.rod(f,p(r),p(s),v,u,9)
    }
    w.ball(m.brass,...p(.28,-.03),.013)
    w.ball(i?m.oak:m.pearl,...p(.407),.02)
  }
  w.end()
  return {wheel,needle}
}
function beacon(deck,b){
  const post=[9.63,2.561,-1.576]
  b.rod(m.oak,[9.552,-.19,-1.584],post,.09,.052,12)
  b.rod(m.brass,post,[9.648,3.219,-1.576],.048,.017,10)
  b.ball(m.gold,9.65,3.218,-1.576,.058)
  for(const y of [.071,.545,1.915,2.441,2.521])b.drum(m.brass,9.554+y*.029,y,-1.576,.103-.014*y,.064,.104-.014*y,12)
  b.line(paint,[[9.6,1.374,-1.576],[9.766,1.92,-1.576],[10.25,2.35,-1.56],[10.925,2.422,-1.53],[11.16,2.29,-1.52]],.054,25,9)
  b.line(m.brass,[[9.6,1.762,-1.576],[9.984,2.186,-1.576],[10.46,2.478,-1.56],[10.934,2.467,-1.53],[11.16,2.332,-1.52]],.018,22)
  b.rod(hemp,post,[11.16,2.29,-1.52],.014)
  const halyard=t=>[9.65-3.775*t,3.174+.652*t-.488*sin(half*2*t),-1.576-1.13*t]
  b.line(hemp,range(18,halyard),.013)
  for(let j=0;j<7;j++){
    const start=.082+.119*j
    b.put(pennants[[1,0,2,3,0,1,2][j]],grid(7,6,(u,v)=>{
      const [x,y,z]=halyard(start+.088*(u*(1-.95*v)+.49*v))
      return [x-.19*v,y-v*(.409+.096*cos(j*1.8)),z+.083*v*sin(5*u+2*v+j)-.09*v]
    }))
  }
  const light=group(deck,'The pilot’s lantern',11.132,2.302,-1.527)
  const c=bench(light)
  for(let i=0;i<4;i++)c.ring(m.brass,0,-.042-i*.054,0,.041,.009,[0,i%2*half,0],12)
  c.drum(teal,0,-.349,0,.324,.219,.062,8)
  c.ball(m.brass,0,-.285,0,.122,.123,.122,12)
  c.drum(teal,0,-1.066,0,.103,.191,.248,8)
  c.ball(m.gold,0,-1.18,0,.065,.117,.065)
  c.ball(m.light,0,-.712,0,.188,.234,.188,20)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    c.rod(m.ebony,[.257*sin(a),-.45,.257*cos(a)],[.202*sin(a),-.992,.202*cos(a)],.02,.019)
  }
  for(const [y,r] of [[-.445,.318],[-.489,.275],[-.575,.247],[-.886,.213],[-.978,.237],[-1.043,.204]])
    c.ring(m.brass,0,y,0,r,.023,flat,8,6)
  c.end()
  return light
}
export function foredeck(shell){
  const deck=group(shell,'Pilot’s Deck',0,mainY,0)
  const b=bench(deck)
  hull(b)
  const {wheel,needle}=capstan(deck,b)
  const lamp=beacon(deck,b)
  b.end()
  return (phase,station)=>{
    const roll=.033*sin(6*phase)+.012*cos(12*phase)
    lamp.rotation.x=roll+.047*sin(3*phase)
    lamp.rotation.z=.084*sin(4*phase+.62)
    needle.rotation.y=-(station?.angle??0)
    wheel.rotation.x=.19*sin(phase)+roll+.08*sin(3*phase)
  }
}
