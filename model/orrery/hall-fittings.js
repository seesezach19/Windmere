import * as T from 'three'
import {bench,group,m,grid,seed,pi,tau,half,sin,cos} from '../../keep/studio.js'
import {mahogany,parchment,leather,walnut,swatch} from '../../keep/timber.js'
import {flat,foil,velvet,teal} from '../../keep/enamel.js'
import {chesterfield,service} from '../../keep/drawing.js'
import {writingDesk,deskBooks} from '../../keep/library.js'
import {carpet} from '../../keep/loom.js'
import {sides,light,rug,sconce} from './joinery.js'
import {a,b as landing,c,block} from './plan.js'
import {bed} from './flora.js'

const rng=seed(423)
const linen=parchment.clone()
linen.side=T.DoubleSide
// Fired enamel with coastlines, fine graticules and rubbed gold continents.
export const enamelGlobe=new T.MeshStandardMaterial({
  name:'Atlas • painted latitude lines',metalness:.27,roughness:.44,
  map:swatch('Inlaid gores',512,256,(u,v,random)=>{
    const x=tau*u,y=pi*v
    const f=sin(4*x+sin(7*y))+cos(6*y+sin(5*x))+sin(3*y-2*x)*sin(x+5*y)+
      .34*sin(19*x+4*cos(9*y))+sin(43*x+y)*sin(39*y)*.16+random()*.073
    const ink=Math.abs(f-.46)<.084||Math.abs(sin(x*9))<.05||Math.abs(sin(y*12))<.09
    const col=ink?[246,191,113]:f>.46?[188,130,67]:[36,80,97]
    return col.map(value=>value+(random()-.5)*19+sin(36*x+cos(19*y))*3+f*4)
  })
})

function couch(root,x,y,z,w,turn=0,throwOver=false){
  const sofa=group(root,'Velvet • turned feet and studded rolls',x,y,z,turn)
  const q=bench(sofa),s=1.68
  sofa.scale.setScalar(s)
  chesterfield(q,[0,0,w/s,.594,0],w>2.5?3:2)
  q.local()
  if(throwOver){
    const blanket=(u,v)=>{
      const t=half*Math.min(1,Math.max(0,(v-.45)/.22)),wave=.012*sin(26*u+3*v)+.007*cos(49*u-4*v)
      return [.21+.329*u+.041*sin(4*v),.321+wave*cos(t)-.067*(1-cos(t))-.197*Math.max(0,v-.65)/.35,
        -.056+.663*Math.min(v,.45)+(.076+wave)*sin(t)+.013*v]
    }
    q.put(velvet,grid(32,22,blanket))
    for(const u of [.028,.089,.911,.972]){
      q.line(m.thread,Array.from({length:25},(_,i)=>blanket(u,i/24)),.0035,25,4)
    }
    for(let i=0;i<=25;i++){
      const [X,Y,Z]=blanket(i/25,1)
      q.rod(i%3?m.thread:velvet,[X,Y,Z],[X+.006,Y-.043*rng(),Z+.004],.0036,.001,4)
    }
  }
  q.end()
  block(x,y,z,w,1.04,turn,1.1)
}
function tea(root,x,y,z){
  const q=bench(group(root,'Morning tea',x,y,z))
  q.drum(walnut,0,.081,0,.395,.144,.29,24)
  q.drum(m.gold,0,.151,0,.281,.038,.25)
  q.drum(walnut,0,.355,0,.162,.453,.094,18)
  q.drum(mahogany,0,.544,0,.194,.12,.615,28)
  q.drum(m.brass,0,.606,0,.624,.042,.624,32)
  q.drum(walnut,0,.642,0,.649,.067,.641,36)
  q.ring(foil,0,.676,0,.593,.01,flat,36)
  q.end()
  const tray=group(root,'A cup left cooling',x+.077,y+.181,z-.057,-.32)
  tray.scale.setScalar(1.63)
  const crockery=bench(tray)
  service(crockery)
  deskBooks(crockery,-.22,.308,.012,2,rng)
  crockery.end()
  block(x,y,z,1.25,1.25,0,1)
}
function lamp(q,x,y,z,s=1){
  for(const [d,h,w,W,mat] of [[.036,.072,.196,.179,walnut],[.083,.044,.143,.096,m.gold],[.21,.238,.095,.044,m.brass],
    [.47,.35,.029,.042,m.brass],[.667,.082,.073,.066,m.gold],[.74,.093,.094,.126,teal]]){
    q.drum(mat,x,y+d*s,z,w*s,h*s,W*s,18)
  }
  const shade=(u,v)=>{
    const r=(.354-.142*v+.018*cos(24*tau*u))*s
    return [x+r*sin(tau*u),y+s*(.724+v*.418),z+r*cos(tau*u)]
  }
  q.put(m.lamp,grid(48,4,shade))
  for(const t of [0,1])q.ring(m.brass,x,y+(.724+t*.418)*s,z,(.36-.142*t)*s,.016,flat,36)
  for(let j=0;j<8;j++)q.rod(m.brass,shade(j/8,0),shade(j/8,1),.007,.007,4)
  q.ball(m.light,x,y+.783*s,z,.092*s)
  q.ball(foil,x,y+1.163*s,z,.043*s)
}
function curtain(q,x,y,z,W,H,s){
  const pos=(u,t)=>{
    const gather=Math.exp(-((t-.34)**2)*14)
    const drape=W*(1-.66*gather)*(.08+u*.92)
    return [x+s*(drape-.07),y+H*t+.15*sin(6*u)*((1-t)**9),z+.103*sin(u*29+.32*sin(7*t))+.161*gather]
  }
  q.put(velvet,grid(38,32,pos))
  for(const u of [.93,.977])q.line(m.thread,Array.from({length:24},(_,i)=>pos(u,i/23)),.016,27)
  for(const t of [.023,.031])q.line(m.brass,Array.from({length:32},(_,i)=>pos(i/31,t)),.014,34)
  const P=pos(.52,.34)
  q.ring(m.gold,P[0],P[1],P[2],.28,.024,flat)
  q.rod(m.thread,[P[0],P[1],P[2]+.28],[P[0]+s*.12,P[1]-.41,P[2]+.24],.022)
  q.drum(m.brass,P[0]+s*.12,P[1]-.537,P[2]+.24,.076,.252,.031,12)
}
function cabinet(q,x,y,z,w,yaw=0){
  q.local(x,y,z,yaw)
  q.box(walnut,0,.493,0,w,.822,.548)
  for(const Y of [.136,.875,.957]){
    q.box(mahogany,0,Y,0,w+.122,.083,.664)
    q.box(m.brass,0,Y-.036,0,w+.138,.014,.681)
  }
  const span=w/3
  for(let j=-1;j<2;j++)for(let h=0;h<3;h++){
    const H=.292+h*.211,U=span*j
    q.box(mahogany,U,H,.294,span-.037,.188,.048)
    q.box(walnut,U,H,.328,span-.106,.119,.029)
    q.box(m.brass,U,H,.354,.172,.081,.023)
    q.box(parchment,U,H,.37,.126,.051,.01)
    for(const s of sides)q.ball(m.gold,U+s*.24*span,H,.38,.034)
  }
  q.local()
}
function charts(q,x,y,z){
  q.drum(walnut,x,y+.35,z,.255,.692,.307,14)
  for(const h of [.106,.61,.707])q.drum(m.gold,x,y+h,z,.268+h*.091,.042,.267+h*.091,14)
  for(let i=0;i<9;i++){
    const A=tau*i/9,k=.17+.17*rng(),H=.93+.42*rng()
    const p=t=>[x+k*t*cos(A),y+t*H,z+k*t*sin(A)]
    q.rod(parchment,p(.49),p(1),.062,.059,12)
    q.rod(i%2?leather:m.brass,p(.783),p(.825),.066,.067,12)
    q.rod(walnut,p(1),p(1.002),.036,.034,9)
  }
  block(x,y,z,.684,.684)
}
function tellurion(q,x,y,z,R){
  q.ball(enamelGlobe,x,y,z,R,R,R,36,[.21,-.36,.38])
  q.ring(foil,x,y,z,R+.028,.019,[half,0,.39],54)
  q.ring(m.brass,x,y,z,R+.083,.043,[0,.5,.1],54)
  q.ring(mahogany,x,y,z,R+.118,.041,flat,54)
  for(const j of sides)q.line(walnut,[[x,y-R-.093,z],[x+j*R*.85,y-R-.042,z],[x+j*(R+.12),y,z]],.047)
  q.drum(m.brass,x,y-R-.172,z,.184,.209,.121)
  q.drum(walnut,x,y-R-.279,z,.374,.042,.33,18)
}
function score(root,tick){
  const sheet=group(root,'The unfinished nocturne',7.93,landing+2.52,-7.78)
  const q=bench(sheet)
  const at=(u,v)=>[(u-.5)*.489,(v-.5)*.632,.04*sin(tau*u+1.9*v)+.097*v*v]
  q.put(linen,grid(20,13,at))
  for(let j=0;j<5;j++){
    const h=.822-j*.149
    for(let k=0;k<5;k++){
      const points=Array.from({length:14},(_,i)=>at(.093+i*.062,h-.0145*k))
      q.line(m.ink,points,.00165,14,3)
    }
    for(let i=0;i<10;i++){
      const u=.124+i*.078,v=h-.0072*Math.floor(rng()*12)
      q.ball(m.ink,...at(u,v),.008,.005,.005,5)
      q.rod(m.ink,at(u+.014,v),at(u+.014,v+.056),.0021,.0021,4)
    }
  }
  q.end()
  tick.push(t=>{
    sheet.rotation.set(-.31+.11*sin(t*1.17),-.39+.26*sin(t*.61),.19+.183*sin(t*.85))
    sheet.position.y=landing+2.529+.19*sin(t*.97)
    sheet.position.x=7.853+.21*cos(t*.71)
  })
}
export function fittings(root,q,top,tick,design){
  // The chart room gives way to the window seats and a darker undercroft.
  couch(root,-3.47,a,-7.137,2.75,0,true)
  couch(root,-5.318,a,-4.5,2.49,half)
  tea(root,-4.04,a,-5.702)
  rug(q,carpet,-3.51,a,-4.81,4.56,5.38)
  for(const s of sides){
    curtain(q,-3.52+2.018*s,a+.082,-7.56,1.28,7.09,-s)
    sconce(q,-3.52+2.225*s,a+1.813,-7.229,1.269,s<0?-5.93:-1.217,s<0?-7.819:-7.665)
  }
  q.rod(walnut,[-5.864,10.03,-7.58],[-1.18,10.03,-7.58],.074)
  // An open atlas, candle stubs and the last notes taken at the threshold.
  const bureau=group(root,'Atlas desk',-4.89,0,6.488,pi)
  bureau.scale.setScalar(1.829)
  const writing=bench(group(bureau,'Carved pedestals',-3.806,0,-1.192))
  writingDesk(writing,rng)
  writing.end()
  block(-4.89,0,6.488,1.34,2.68)
  q.local(-4.89,0,6.488,half)
  lamp(q,.497,.811,-.46,.82)
  q.local()
  // A reader can watch the pendulum from the recess underneath the gallery.
  couch(root,6.867,0,-7.06,2.72,0,true)
  rug(q,carpet,6.611,0,-5.727,4.67,3.693)
  tea(root,6.825,0,-5.446)
  cabinet(q,4.589,0,-7.227,1.321)
  block(4.589,0,-7.227,1.422,.71)
  lamp(q,4.48,1.02,-7.2,.821)
  charts(q,4.323,0,-4.422)
  // A brass desk globe, slotted cabinets and paper rolls line the far passage.
  cabinet(q,-3.27,c,-8.58,3.853,pi)
  block(-3.27,c,-8.58,3.97,.75)
  tellurion(q,-3.49,c+1.752,-8.58,.45)
  lamp(q,-1.82,c+1,-8.58,.72)
  charts(q,-1.036,c,-8.569)
  for(const x of [-4.666,-4.168,-2.529])deskBooks(q,x,c+1.011,-8.58,3+Math.floor(5*rng()),rng)
  if(design?.north){score(root,tick);return}
  for(const x of [-4.48,-1.2,2,5.2,8.36]){
    q.box(walnut,x,c+.491,-13.51,2.034,.885,.446)
    q.box(m.brass,x,c+.898,-13.51,2.089,.08,.489)
    bed(q,x,c+.939,-13.51,1.997,.314,.556,23)
    block(x,c,-13.51,2.105,.523)
    q.rod(m.brass,[x,c+3.13,-12.53],[x,c+3.98,-12.53],.024)
    light(q,x,c+2.872,-12.53,1.37)
    top.box(walnut,x+.42,c+3.904,-11,.193,.206,6)
  }
  for(let j=0;j<3;j++)rug(q,carpet,-3.225+5.218*j,c,-12.307,5.14,1.754)
  for(const j of sides){
    top.box(walnut,2,c+3.903,-12.47+j*1.233,16.08,.25,.267)
    top.box(m.gold,2,c+3.77,-12.47+j*1.233,16.08,.038,.171)
  }
  score(root,tick)
}

