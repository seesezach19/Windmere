import {carve,opening} from '../../keep/apertures.js'
import * as T from 'three'
import {m,pi,half,tau,sin,cos,vec,bench,group,seed} from '../../keep/studio.js'
import {foil,star,flat,bright} from '../../keep/enamel.js'
import {walnut,mahogany} from '../../keep/timber.js'
import {material} from '../../keep/finishes.js'
import {layPlank} from './boards.js'
import {decks,block,surface,lowerDecks,cuts,dining} from './plan.js'

export const rand=seed(1018),sides=[-1,1]
// Both the library jambs and the external balcony brackets follow this flare.
export function libraryX(x,y){
  const t=Math.min(1,Math.max(0,y/7.12))
  return x+4.12*Math.max(0,(-6-x)/13)*(1-t*t)
}
export const tint=(f,color)=>{const t=f.clone();t.color.setHex(color);return t}
export const wine=tint(m.cloth,0x8a2427),navy=tint(m.cloth,0x152d53),pine=tint(m.blue,0x296063),red=tint(m.oak,0xa74326)
const rubbed=tint(walnut,0x83502f)
rubbed.roughness=.34
rubbed.name='Hand-rubbed walnut'
function layBoards(B,s){
  const {h,x0,x1,z0,z1}=s
  // Short quarter-turned bundles in the public rooms and long planks
  // in the workshops. Work from a whole number of bays at both edges.
  const parquet=['Astrological Hall','The Library','Music Salon','Curiosity Vault','Observatory'].includes(s.name)
  if(parquet){
    const W=x1-x0,D=z1-z0,n=Math.round(W/.91),m=Math.round(D/.91)
    const w=W/n,d=D/m
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(let k=0;k<4;k++){
      const along=(i+j)%2===0
      const x=x0+(i+(along?.5:(k+.5)/4))*w,z=z0+(j+(along?(k+.5)/4:.5))*d
      layPlank(B,s,x,z,w/(along?1:4)-.003,d/(along?4:1)-.003,rand())
    }
    return
  }
  const n=Math.ceil((z1-z0)/.28),d=(z1-z0)/n
  for(let i=0;i<n;i++){
    for(let left=x0;left<x1-.004;){
      const w=Math.min(x1-left,1.45+rand()*3.6)
      layPlank(B,s,left+w/2,z0+(i+.5)*d,w-.003,d-.004,rand())
      left+=w
    }
  }
}
// Long, faint ripples from drawing out each hot sheet, with finer seeds
// held inside it. Only the reflections pick up significant distortion.
export const oldGlass=material('Drawn glass',256,[1.86,2.61],.37,(u,v)=>{
  const wave=sin(tau*(3*u+1.21*sin(tau*v)))+.51*sin(tau*(9*u+2*v+.39*sin(tau*4*u)))
  const seed=Math.max(0,cos(tau*(19*u+v))+cos(tau*(13*v+3*u))-1.96)*17
  return [249+3*wave,253+wave,255,wave-.63*seed,213+26*wave+40*seed]
})
export const glass=new T.MeshStandardMaterial({name:'Clear glass',...oldGlass,color:0x9cd8ff,transparent:true,opacity:.092,roughness:.13,depthWrite:false,side:T.DoubleSide})
export function light(b,x,y,z,s=1){
  b.drum(m.lamp,x,y,z,.15*s,.45*s,.17*s,8)
  for(const j of sides){
    b.drum(m.brass,x,y+j*s*.243,z,(j>0?.226:.086)*s,.12*s,(j>0?.086:.226)*s,8)
    b.ball(m.gold,x,y+j*.33*s,z,.062*s)
    for(const k of sides)b.rod(m.ebony,[x+j*.11*s,y-.24*s,z+k*.11*s],[x+j*.117*s,y+.24*s,z+k*.117*s],.016*s)
  }
}
// The lower ferrule sits in a curved bronze shoe. Anchor it to the actual
// masonry or mullion, even where a lantern has to turn round a corner.
export function sconce(b,x,y,z,s,postX,postZ){
  light(b,x,y,z,s)
  const foot=y-.33*s,dx=x-postX,dz=z-postZ
  b.line(m.brass,[[postX,foot-.155*s,postZ],[x-.21*dx,foot-.119*s,z-.21*dz],
    [x,foot-.081*s,z],[x,foot,z]],.031*s,8)
  b.drum(m.gold,x,foot-.038*s,z,.047*s,.049*s,.076*s,8)
}
// Local rail runs along +X. Separate sloping handrail, turned balusters, gilt caps.
// Where two runs meet, build one post in this batch. Separate batches
// still need their own posts when a wall is hidden in the cutaway.
const joints=new WeakMap()
function firstPost(b,kind,x,y,z){
  let placed=joints.get(b)
  if(!placed)joints.set(b,placed=new Set())
  const key=[kind,x,y,z].join('/')
  if(placed.has(key))return false
  placed.add(key)
  return true
}
export function rail(b,x,z,u,v,y,h=y,landingReturn=0){
  const w=Math.hypot(u-x,v-z)
  if(w<.12)return
  b.local(x,y,z,Math.atan2(z-v,u-x))
  const rise=h-y,n=Math.ceil(w/.31)
  for(const [a,r,f] of [[.12,.038,m.brass],[.94,.065,rubbed],[.995,.021,m.gold]]){
    const run=Math.abs(landingReturn)*.75
    const point=(t,d=0)=>[t,a+rise*t/w-.1*d,landingReturn*d]
    b.rod(f,point(run),point(w-run),r,r,8)
    // Inset rails turn back to the landing newels at both ends. The
    // landing rail sits 10 cm lower than the one above the stair nosings.
    if(landingReturn)for(const j of sides){
      const end=(s,d)=>point(j<0?s*run:w-s*run,d)
      b.line(f,[end(1),end(.65),end(.31,.08),end(.08,.32),end(0,.65),end(0,1)],r,10,8)
    }
  }
  for(let i=0;i<=n;i++){
    const t=w*i/n,H=rise*i/n,post=i===0||i===n
    if(post&&landingReturn)continue
    if(post&&!firstPost(b,'rail',i?u:x,i?h:y,i?v:z))continue
    b.drum(post?walnut:m.brass,t,H+.5,0,post?.082:.025,1,post?.082:.025,6)
    b.drum(m.gold,t,H+.47,0,post?.092:.053,.125,post?.092:.03,6)
    if(post){
      b.drum(walnut,t,H+.137,0,.109,.274,.103,8)
      for(const Y of [.075,.263,.74])b.drum(m.brass,t,H+Y,0,.115,.036,.115,8)
      b.drum(m.brass,t,H+.98,0,.097,.138,.13,8)
      b.ball(m.gold,t,H+1.13,0,.095,.115,.095)
    }else if(i%2&&i<n-1){
      const j=w/n
      b.line(m.brass,[[t,H+.39,0],[t+j*.24,H+.74,0],[t+j*.5,H+.835+rise/n*.5,0],[t+j*.76,H+.74+rise/n,0],[t+j,H+.39+rise/n,0]],.015,6,4)
    }
  }
  b.local()
}
function boundary(b,s,x,z,X,Z,ox,oz){
  const len=Math.hypot(x-X,z-Z),n=Math.ceil(len/.08)
  let start
  for(let i=0;i<=n;i++){
    const u=x+(X-x)*(i+.5)/n,v=z+(Z-z)*(i+.5)/n
    const open=i<n&&!surface(u+.04*ox,v+.04*oz,s.h,.08)
    if(open&&start===undefined)start=i
    if(!open&&start!==undefined){
      rail(b,x+(X-x)*start/n,z+(Z-z)*start/n,x+(X-x)*i/n,z+(Z-z)*i/n,s.h)
      start=undefined
    }
  }
}
export function floors(root,below=false){
  const boardsRoot=group(root,'Trusses and walkable decks')
  const B=bench(boardsRoot),F=bench(group(root,'Cabinet stairs and galleries'))
  for(const s of below?lowerDecks:decks.filter(s=>s.h>=0)){
    // The original teak deck follows its own clipped polygon.
    if(s.customFloor||s.name==='Sunset Porch')continue
    const {h,top,x,z,X,Z,dx,dz,n,len,w,x0,x1,z0,z1}=s
    if(len){
      const b=F,rise=(top-h)/n,run=len/n,angle=Math.atan2(-dx,-dz)
      b.local(x,h,z,angle)
      const mat=x< -6?wine:navy
      for(let i=0;i<n;i++){
        const y=(i+1)*rise,Z=-run*(i+.5),W=w*.54
        b.box(walnut,0,y-rise/2,Z,w,rise+.03,run+.002)
        b.box(mahogany,0,y-.008,Z,w+.05,.051,run+.059)
        b.box(m.brass,0,y-.026,Z+run/2+.03,w,.021,.015)
        b.box(mat,0,y+.022,Z,W,.018,run+.084)
        b.box(mat,0,y-rise*.4,Z+run/2+.045,W,rise,.014)
        for(const j of sides){
          const u=j*(W*.5-.063)
          b.box(m.thread,u,y+.033,Z,.029,.009,run+.085)
          b.box(m.thread,u-j*.054,y+.033,Z,.011,.009,run+.085)
          b.box(m.thread,u-j*.054,y-rise*.4,Z+run/2+.055,.011,rise-.006,.008)
          b.box(m.thread,u,y-rise*.4,Z+run/2+.055,.042,rise-.006,.008)
        }
        b.rod(m.gold,[-W*.55,y-rise+.048,Z+run*.5+.076],[W*.55,y-rise+.048,Z+run*.5+.076],.014)
        if(h<6)for(const u of [-W*.29,0,W*.29])star(b,foil,u,y-rise*.36,Z+run/2+.056,.055,6)
      }
      b.solid(walnut,[[0,-.19],[len,top-h-.19],[len,top-h+.05],[0,.05]],w,-w/2,0,0,[0,half,0])
      for(const j of sides){
        const u=j*(w*.5-.05)
        b.rod(m.oak,[u,0,0],[u,top-h,-len],.119,.119,8)
        b.rod(m.brass,[u*1.075,-.054,0],[u*1.075,top-h-.054,-len],.034)
      }
      for(const j of sides){
        const offset=j*(w*.5-(s.railInset??.05))
        const u=offset*cos(angle),v=-offset*sin(angle)
        rail(b,x+u,z+v,X+u,Z+v,h+.1,top+.1,j*(s.railInset??0))
        // Keep a player on the lower floor from entering a flight sideways.
        if(h===0||h===8.45||h===dining||s.guard)block((x+X)/2+u,h,(z+Z)/2+v,.14,len,angle,top-h+.8)
      }
      continue
    }
    const U=(x0+x1)/2,V=(z0+z1)/2,W=x1-x0,D=z1-z0
    B.box(m.ebony,U,h-.206,V,W,.305,D)
    B.box(m.blue,U,h-.195,V,W+.012,.205,D+.012)
    for(const y of [-.316,-.067])B.box(m.brass,U,h+y,V,W+.021,.042,D+.021)
    layBoards(B,s)
    for(const j of sides){
      B.box(m.brass,U,h+.003,V+j*(D/2-.18),W-.35,.006,.031)
      B.box(m.brass,U+j*(W/2-.18),h+.003,V,.031,.006,D-.35)
    }
    if(h>0){
      boundary(F,s,x0,z0,x1,z0,0,-1);boundary(F,s,x0,z1,x1,z1,0,1)
      boundary(F,s,x0,z0,x0,z1,-1,0);boundary(F,s,x1,z0,x1,z1,1,0)
    }
  }
  B.end();F.end()
  if(!below)carve(boardsRoot,cuts.map(([x,X,z,Z])=>opening(x,X,-1,.05,z,Z)))
}

// Recessed arched lights with continuous archivolts, mullions and a rose.
export function windowBay(b,x,y,w,h,door=false,style='stone'){
  const timber=style!=='stone',frame=timber?walnut:m.ash,body=timber?m.cream:m.stone
  const r=w*.41,sill=door?0:Math.min(.76,h*.14),spring=h-Math.min(r,h*.4)-.29
  const R=h-.29-spring
  const arc=(rad,rise,depth)=>Array.from({length:19},(_,i)=>[x+rad*cos(pi*i/18),y+spring+rise*sin(pi*i/18),depth])
  const path=arc(r,R,0)
  b.solid(body,[[x-w/2,y+h],[x+w/2,y+h],[x+w/2,y+spring],...path.map(([u,v])=>[u,v]),[x-w/2,y+spring]],.31,0,0,-.155)
  for(const j of sides){
    b.box(body,x+j*(w/2+r)/2,y+spring/2,0,w/2-r,spring,.31)
    b.box(frame,x+j*r,y+spring/2-.004,0,.16,spring+.008,.42)
    for(const a of [.15,spring-.11])b.box(timber?m.oak:m.chalk,x+j*r,y+a,0,.275,.2,.52)
    b.line(frame,arc(r,R,.183*j),.113,21,6)
    b.line(m.brass,arc(r-.067,R-.057,.232*j),.034,21,5)
    b.box(walnut,x,y+h-.06,.16*j,w,.14,.14)
    b.box(m.gold,x,y+h-.15,.16*j,w,.036,.077)
  }
  if(door)return
  b.box(body,x,y+sill*.5,0,2*r,sill,.32)
  b.box(frame,x,y+sill,0,2*r+.28,.15,.49)
  b.box(glass,x,y+(sill+spring)/2,0,r*2,spring-sill,.019)
  b.box(walnut,x,y+spring,0,2*r,.095,.14)
  const paneCount=w>4?4:3
  for(let i=1;i<paneCount;i++){
    const u=r*(-1+2*i/paneCount),H=spring+R*Math.sqrt(1-u*u/(r*r))-sill
    b.box(m.ebony,x+u,y+sill+H/2,0,.061,H,.1)
    b.box(m.brass,x+u,y+sill+H/2,.055,.019,H,.021)
  }
  for(let i=sill+1.42;i<spring-.51;i+=1.42)b.box(m.brass,x,y+i,0,r*2,.046,.066)
  const rad=Math.min(r*.31,R*.46)
  b.ring(m.brass,x,y+spring+R*.51,.04,rad,.044,undefined,20)
  for(const j of sides)b.line(m.ebony,[[x+j*r*.88,y+spring,0],[x+j*r*.58,y+spring+R*.33,0],[x,y+spring+.01,0]],.04,10,5)
}
export function wall(b,x,z,X,Z,y,h,count,style='wood',door=-1){
  const w=Math.hypot(X-x,Z-z)/count
  const angle=Math.atan2(z-Z,X-x)
  b.local(x,y,z,angle)
  for(let i=0;i<count;i++)windowBay(b,w*(i+.5),0,w,h,door===i,style)
  for(let i=0;i<=count;i++){
    if((i===0||i===count)&&!firstPost(b,[style,angle,h],i?X:x,y,i?Z:z))continue
    b.box(style==='stone'?m.ash:walnut,w*i,h/2,0,.25,h,.46)
    for(const j of [.24,h-.27])b.box(m.brass,w*i,j,0,.32,.094,.5)
    if(i>0&&i<count){
      const y=Math.min(h*.61,2.58)
      b.box(m.brass,w*i,y-.437,.233,.132,.198,.031)
      sconce(b,w*i,y,.38,.94,w*i,.231)
    }
  }
  b.local()
}
export function doorway(b,x,z,X,Z,y,h,width,style='stone'){
  const length=Math.hypot(X-x,Z-z)
  b.local(x,y,z,Math.atan2(z-Z,X-x))
  const dx=(length-width)/2,H=Math.min(4.16,h)
  if(dx>1e-5)for(const j of sides)b.box(style==='stone'?m.stone:walnut,length/2+j*(length-dx)/2,h/2,0,dx,h,.34)
  if(h>H)b.box(style==='stone'?m.stone:walnut,length/2,(h+H)/2,0,width,h-H,.34)
  windowBay(b,length/2,0,width,H,true,style)
  b.local()
}
export function rug(b,material,x,y,z,w,d){
  b.put(material,new T.BoxGeometry(),x,y+.017,z,undefined,vec(w,.02,d))
}

