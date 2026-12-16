import * as T from 'three'
import {bench,group,grid,m,pi,tau,half,sin,cos,seed} from './studio.js'
import {upperY,porchEdge as edge,porchFurniture,seats,sideTables} from './plan.js'
import {walnut,mahogany,leather,parchment} from './timber.js'
import {chesterfield,service} from './drawing.js'
import {carpet} from './loom.js'
import {shingles} from './courses.js'
import {climbers} from './climbers.js'

const both=[-1,1],flat=[half,0,0],hub=-7.54
const spans=edge=>edge.map(([x,z],i)=>{
  const [u,v]=edge[(i+1)%edge.length]
  return {x,z,u,v,w:Math.hypot(u-x,v-z),a:Math.atan2(z-v,u-x)}
})

const perimeter=spans(edge)

function deck(b,braced){
  // The two clipped corners keep the far rail clear of the hind knees.
  for(const [h,d,k,f] of [[-.29,.09,.969,walnut],[-.2,.041,.994,m.brass],[-.159,.1,1,m.blue],
    [-.059,.028,1.017,m.gold],[-.031,.021,1.01,m.ebony]]){
    b.solid(f,edge.map(([x,z])=>[(x-hub)*k,-z*k]),d,hub,h,0,[-half,0,0])
  }
  // Individually laid teak boards follow the diagonal ends of the deck.
  for(let j=0;j<28;j++){
    const z0=-2.94+j*.21+.002,z1=z0+.206
    const tip=z=>Math.max(-11.05,Math.abs(z)-12.55)
    b.solid(j%4===1?walnut:mahogany,[[tip(z0),-z0],[-4.84,-z0],[-4.84,-z1],[tip(z1),-z1]],
      .014,0,-.011,0,[-half,0,0])
  }
  for(const {x,z,u,v,w,a} of perimeter){
    b.local((x+u)/2,0,(z+v)/2,a)
    for(const [d,h,mat] of [[.052,.114,walnut],[.132,.027,m.gold],[.178,.048,m.blue],[.23,.018,m.brass]]){
      b.box(mat,0,.006,-d,w-.77*d,.009,h)
    }
    for(let i=0;i<w/.28-1;i++){
      const dx=(i+.84)*.28-w/2
      b.box(m.gold,dx,-.106,.009,.049,.049,.019,[0,0,pi/4])
    }
  }
  if(braced){b.local();return}
  // The loads come back to the outside of the lower terrace. No beams
  // through its walking space, and no new hardware on the legs.
  for(const z of [-2.35,-1.26,0,1.26,2.35]){
    b.local(-7.28,0,z)
    const end=Math.min(3.58,5.10-Math.abs(z))
    b.drum(m.ebony,0,-1.63,0,.078,2.76,.09,12)
    for(const y of [-2.47,-2.19,-.46,-.29])b.drum(m.brass,0,y,0,.117,.087,.136,10)
    b.box(walnut,-end/2,-.264,0,end+.16,.149,.165)
    const strut=[[0,-2.34,0],[-.26,-1.48,0],[-end*.41,-.79,0],[-end*.8,-.434,0],[-end,-.28,0]]
    b.line(walnut,strut,.103,22,9)
    for(const s of both)b.line(m.brass,strut.map(([x,y])=>[x,y,s*.103]),.022,21,6)
    b.ring(m.gold,-.522,-.753,0,.375,.029,undefined,24)
    b.rod(m.brass,[0,-.82,0],[-1.805,-.312,0],.038)
  }
  b.local()
}

function post(b,x,z){
  b.drum(m.ebony,x,1.142,z,.093,2.28,.065,12)
  for(const [y,r,h,mat] of [[.084,.159,.16,walnut],[.18,.135,.044,m.gold],[.32,.099,.236,m.blue],
    [.475,.112,.061,m.brass],[.526,.126,.038,m.gold],[.63,.096,.026,m.copper],
    [1.58,.092,.029,m.gold],[1.7,.114,.087,m.blue],[1.78,.137,.059,m.gold],
    [2.107,.17,.18,walnut],[2.17,.202,.051,m.brass]]){
    b.drum(mat,x,y,z,r,h,r,8)
  }
  for(let i=0;i<6;i++){
    const a=i*tau/6
    b.rod(m.brass,[x+.088*sin(a),.525,z+.088*cos(a)],[x+.077*sin(a),1.69,z+.077*cos(a)],.011,.008)
  }
}

function arcade(b,edge,perimeter){
  for(const [x,z] of edge)post(b,x,z)
  for(const {x,z,u,v,w,a} of perimeter.slice(0,-1)){
    b.local((x+u)/2,0,(z+v)/2,a)
    b.box(walnut,0,2.178,0,w,.162,.187)
    b.box(m.brass,0,2.095,0,w,.031,.194)
    for(const s of both){
      const arch=[[0,1.474],[.063,1.683],[.153,1.879],[.302,2.03],[.5,2.116]]
        .map(([t,y])=>[s*(w*.5-t*w),y,0])
      b.line(walnut,arch,.063,18,8)
      for(const k of both)b.line(m.gold,arch.map(([x,y])=>[x,y+.002,k*.061]),.012,18)
      b.line(m.brass,[[s*(w*.5-.046),1.79,0],[s*w*.427,1.996,0],[s*w*.26,2.103,0]],.024,11)
      b.ring(m.gold,s*(w*.5-.19),1.956,0,.105,.015,undefined,16)
    }
    b.box(m.oak,0,.046,0,w,.074,.097)
    b.box(m.brass,0,.088,0,w,.016,.082)
    b.box(walnut,0,.485,0,w,.037,.071)
    b.box(m.gold,0,.508,0,w,.012,.081)
    const n=Math.round(w/.31),gap=w/n
    for(let j=0;j<n;j++){
      const k=(j+.5)*gap-w*.5
      b.rod(m.ebony,[k,.08,0],[k,.485,0],.015,.011,7)
      for(const sign of both){
        const curl=[[0,.121],[.22,.23],[.425,.327],[.375,.396],[.183,.375],[.235,.324]]
          .map(([t,y])=>[k+sign*t*gap,y,0])
        b.line(m.brass,curl,.009,14,5)
      }
      b.ball(m.gold,k,.222,0,.025,.043,.025,6)
    }
  }
  b.local()
}

// A faceted, flared bell roof. Each hip has its own hand-laid slate courses.
// Retain a shallow opening at the crown for the brass compass boss.
function canopy(b){
  const h0=2.23
  for(const [i,{x,z,u,v,w}] of perimeter.entries()){
    const point=(p,t,d=0)=>{
      const k=1.099-.979*t
      const h=h0+.35*t+.99*t*t+d
      return [hub+(x+(u-x)*p-hub)*k,h,(z+(v-z)*p)*k]
    }
    b.put(m.slate,grid(4,15,point))
    b.put(walnut,grid(4,16,(p,t)=>point(1-p,t,-.041)))
    const length=3.38
    shingles(b,755+i,length,y=>w*(1.10-.979*y/length),(s,y,d,width)=>{
      const t=Math.min(1.009,Math.max(-.014,y/length))
      return point(Math.max(-.006,Math.min(1.006,s/width+.5)),t,.029+d)
    })
    const spar=(p,d)=>Array.from({length:14},(_,j)=>point(p,j/13,d))
    b.line(m.brass,spar(0,.114),.053,23,8)
    for(const p of [0,.5]){
      b.line(m.ebony,spar(p,-.073),p?.048:.084,19,8)
      b.line(m.gold,spar(p,p?-.12:-.154),.013,19)
    }
    for(const [h,r,f] of [[-.066,.072,walnut],[-.121,.021,m.gold],[.022,.034,m.brass]]){
      b.rod(f,point(0,0,h),point(1,0,h),r,r,9)
    }
    b.ball(m.gold,...point(0,0,.037),.082)
  }
  for(const [y,r,d,top,f] of [[3.46,.538,.266,.412,m.blue],[3.566,.566,.092,.52,m.brass],
    [3.67,.517,.17,.229,m.copper],[3.787,.243,.075,.279,m.gold],[3.906,.189,.19,.036,m.brass]]){
    b.drum(f,hub,y,0,r,d,top,12)
  }
  b.ball(m.jewel,hub,4.004,0,.076)
  b.drum(m.brass,hub,3.312,0,.565,.088,.524,12)
  b.drum(m.light,hub,3.26,0,.342,.085,.435,12)
}

function hangingGarden(b,perimeter){
  const rng=seed(9754),plants=climbers()
  const colors=[0x518245,0x6b9445,0x9ba745,0x255945,0x447331]
  const purple=[0xe8ceff,0xb192de,0x9464cf,0x7942b0]
  const pick=palette=>palette[Math.floor(rng()*palette.length)]
  // Keep the centre of every bay open at seated eye height.
  for(const {x,z,u,v,w,a} of perimeter.slice(0,-1)){
    const at=(p,dy,out=.17)=>[x+(u-x)*p+out*sin(a),dy,z+(v-z)*p+out*cos(a)]
    for(const s of both){
      const span=Math.min(.32,1.14/w)
      for(let j=0;j<12;j++){
        const p=s===1?span*rng():1-span*rng(),h=.23+1.04*rng()**2
        const stem=t=>at(p+.045*sin(j+4*t),2.194-t*h,.15+.063*cos(5*t+j))
        b.line(walnut,[0,.3,.6,1].map(stem),.009,8)
        for(let i=0;i<14;i++){
          const t=rng(),angle=t*tau
          plants.leaf(...stem(t),angle,(.122+.084*rng())*(1-.45*t),-.07*rng(),.061,pick(colors),i%4===1?'ivy':undefined)
        }
        if(j%2===0){
          const blooms=t=>at(p+.013*sin(t*5+j),2.07-t*h*.78,.218+.036*sin(t*4))
          b.line(walnut,[stem(.12),...Array.from({length:7},(_,i)=>blooms(i/6))],.003,9,3)
          plants.raceme(blooms,p*13+j,Math.round(11+22*h),purple)
        }
      }
    }
    if(w<2.1)continue
    for(const s of both){
      const p=s<0?.115:.885
      const length=.31+.203*rng()
      const [a0,y,c0]=at(p,2.10-length,-.145)
      b.local(a0,y,c0)
      b.drum(m.brass,0,length/2,0,.009,length,.009,6)
      b.drum(m.blue,0,-.028,0,.142,.114,.027,8)
      b.drum(m.brass,0,-.094,0,.161,.024,.161,8)
      b.drum(m.lamp,0,-.238,0,.088,.282,.122,8)
      b.drum(m.gold,0,-.381,0,.081,.043,.125,8)
      b.ball(m.brass,0,-.433,0,.039,.068,.039,8)
      for(let j=0;j<8;j++){
        const a=tau*j/8
        b.rod(m.brass,[.091*sin(a),-.374,.091*cos(a)],[.125*sin(a),-.097,.125*cos(a)],.01)
      }
      b.local()
    }
  }
  plants.end(b)
}

function teaAndBooks(b){
  b.put(carpet,new T.BoxGeometry(4.142,.012,4.392),-8.39,.014,0)
  for(const [i,{width}] of seats.entries()){
    chesterfield(b,porchFurniture[i],width>1?3:1)
    // Compass stitched into the leather backs, visible from the doorway.
    for(const d of both){
      b.rod(m.brass,[d*.12,.345,-.301],[d*(width*.5-.112),.345,-.301],.003)
      b.ball(m.gold,d*(width*.5-.111),.345,-.301,.008)
    }
    b.ring(m.brass,0,.345,-.301,.097,.004,[-.092,0,0],32)
    for(let n=0;n<8;n++){
      const a=n*tau/8,r=n%2?.059:.115
      b.rod(m.gold,[0,.345,-.303],[r*sin(a),.345+r*cos(a),-.303-.092*r*cos(a)],.013,.001,5)
    }
    b.ball(m.brass,0,.345,-.31,.021)
  }
  for(const [i,[x,z]] of sideTables.entries()){
    b.local(x,0,z,.19*i)
    b.drum(walnut,0,.041,0,.156,.068,.108,16)
    b.drum(mahogany,0,.174,0,.037,.221,.049,16)
    for(const y of [.086,.216,.241])b.drum(m.brass,0,y,0,.058,.02,.054,12)
    b.drum(walnut,0,.275,0,.172,.041,.259,24)
    b.drum(m.gold,0,.297,0,.259,.008,.261,24)
    b.drum(mahogany,0,.304,0,.264,.007,.259,24)
    if(i!==2)service(b)
    else{
      for(let j=0;j<3;j++){
        const a=.26*sin(j*6.1+2),y=.33+j*.053
        b.box(parchment,0,y,0,.194,.04,.272,[0,a,0])
        for(const d of both)b.box(j===1?m.blue:leather,0,y+d*.022,0,.211,.009,.284,[0,a,0])
        b.box(m.brass,0,y+.028,0,.084,.004,.084,[0,a+pi/4,0])
      }
    }
  }
  b.local()
}

export function sunsetPorch(parent,cover){
  const b=bench(group(parent,'Sunset Porch',0,upperY))
  const rail=cover?edge.map(([x,z])=>[Math.min(x,-5.79),z]):edge
  const bays=spans(rail)
  deck(b,cover)
  arcade(b,rail,bays)
  if(cover)cover(b)
  else canopy(b)
  hangingGarden(b,bays)
  teaAndBooks(b)
  b.end()
}
