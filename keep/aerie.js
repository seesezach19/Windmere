import * as T from 'three'
import {m,bench,group,pi,half,tau,sin,cos,seed,vec} from './studio.js'
import {flat,bright,foil,teal,star,night,ice,peacock,wine} from './enamel.js'
import {walnut,mahogany,parchment} from './timber.js'
import {carpet} from './loom.js'
import {finial} from './stone.js'
import {libraryStair} from './tower.js'
import {opening,carve,stairBore} from './apertures.js'
import {windStair} from './stairtower.js'
import {shaft,skyY} from './plan.js'
import {highStair,watchStair,wingZ,chartY,stillY,landingZ,wingRooms} from './high-plan.js'
import {cloudSuites} from './cloud-suites.js'
import {belfry} from './belfry.js'
import {owlery} from './owlery.js'
import {instruments} from './high-rooms.js'

const sides=[-1,1], depth=2.17
const windowGlass=new T.MeshStandardMaterial({name:'Seedy glass • evening reflection • high windows',
  color:0xb3ded7,opacity:.109,transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.24,metalness:.26,
  emissive:0x301a06})
const roof=m.slate.clone()
roof.name='Cobalt scales'
roof.color.setHex(0x26345a)
const gild=m.gold.clone()
gild.name='Leaf • chased bronze'
const mat=carpet.clone()
mat.name='Midnight knots'
mat.color.setHex(0x88bfd7)
const baseCube=new T.BoxGeometry()
function octagon(w,d,c=.41){
  return [[w-c,d],[-w+c,d],[-w,d-c],[-w,-d+c],[-w+c,-d],[w-c,-d],[w,-d+c],[w,d-c]]
}
function slab(b,f,y,w,d,h,c){
  b.solid(f,octagon(w,d,c),h,0,y-h,0,[-half,0,0])
}
function floor(b,{id,w,y}){
  const outside=id==='clouds'
  slab(b,m.ebony,0,w,depth,.164)
  const wood=outside||id==='bath'?m.chalk:walnut
  slab(b,wood,.004,w-.048,depth-.048,.023)
  const count=outside?8:21
  const l=(w-.1)*2/count
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*l
    const d=depth-.067-Math.max(0,Math.abs(x)+.5*l-w+.48)
    b.box(j%3===0&&!outside&&id!=='bath'?mahogany:wood,x,.004,0,l-.004,.008,2*d)
  }
  for(const s of sides){
    b.box(m.brass,0,.007,s*(depth-.258),2*w-.76,.007,.032)
    b.box(m.brass,s*(w-.254),.007,0,.03,.007,3.58)
  }
  if(['maproom','alchemy','bridge','attic','belfry'].includes(id)){
    b.put(id==='bridge'||id==='maproom'?mat:carpet,baseCube,0,.014,0,undefined,vec(w*1.45,.009,2.94))
  }
  if(y===chartY||id==='attic'){
    slab(b,m.brass,-.149,w+.067,depth+.067,.087)
    slab(b,m.oak,-.23,w,depth,.097)
    slab(b,m.copper,-.319,w-.167,depth-.167,.045)
  }
  if(outside)return
  slab(b,id==='maproom'||id==='vault'?night:m.ebony,2.842,w,depth,.071)
  for(let j=-1;j<=1;j++){
    b.box(walnut,j*(w-.65),2.713,0,.113,.12,4.26)
    b.box(m.gold,j*(w-.65),2.647,0,.027,.014,4.17)
  }
  for(const s of sides)for(const t of sides){
    const p=[[w-.27,1.69,depth-.26],[w-.47,2.198,depth-.45],[w-.89,2.494,depth-.83],[.0,2.715,0]]
    for(const [f,h,r] of [[m.oak,0,.073],[foil,-.07,.012]])
      b.line(f,p.map(([x,y,z])=>[s*x,y+h,t*z]),r,12,5)
    b.box(walnut,s*(w-.27),1.674,t*(depth-.26),.218,.136,.216,[0,pi/4,0])
    b.box(m.gold,s*(w-.27),1.605,t*(depth-.26),.207,.025,.207,[0,pi/4,0])
  }
  for(const r of [.338,.47,.55])b.ring(m.brass,0,2.605,0,r,.018,flat)
  if(id!=='belfry'&&id!=='owlery'){
    for(let i=0;i<6;i++){
      const a=tau*i/6,x=.42*sin(a),z=.42*cos(a)
      b.rod(m.gold,[x,2.609,z],[x,2.322,z],.007)
      b.ball(bright,x,2.305,z,.045,.117,.045)
      b.drum(m.brass,x,2.21,z,.048,.044,.079,8)
    }
    b.ring(m.gold,0,2.22,0,.42,.023,flat,24)
  }
}
// Place each wall in its own tangent frame. Shared walls are built only once.
function threshold(b,w,garden,secret=false){
  const r=secret?.714:.638
  if(!garden){
    for(const s of sides){
      b.box(m.cream,s*(w+r)*.5,1.392,0,w-r,2.784,.126)
      b.box(walnut,s*(w+r)*.5,.24,0,w-r,.484,.17)
      b.box(m.brass,s*(w+r)*.5,.493,0,w-r,.024,.189)
      b.box(m.ebony,s*r,.74,0,.1,1.48,.242)
      b.box(m.brass,s*r,.739,0,.027,1.478,.253)
      b.box(m.brass,s*r,1.466,0,.156,.065,.259)
    }
    const a=Array.from({length:17},(_,i)=>[r*cos(i*pi/16),1.46+.56*sin(i*pi/16)])
    b.solid(m.cream,[[r,2.82],...a,[-r,2.82]],.139,0,0,-.069)
    for(const s of sides){
      b.line(walnut,a.map(([x,y])=>[x,y,s*.074]),.066,22)
      b.line(m.gold,a.map(([x,y])=>[x,y,s*.132]),.018,24)
    }
    b.box(walnut,0,2.373,0,.53,.53,.174,[0,0,pi/4])
    for(const s of sides)star(b,foil,0,2.373,s*.091,.232)
  }else{
    for(const s of sides){
      b.box(m.ash,s*(w+r)*.5,.19,0,w-r,.38,.139)
      b.box(m.gold,s*(w+r)*.5,.413,0,w-r,.057,.191)
    }
  }
  b.box(m.brass,0,.004,0,r*2,.023,.156)
}
function arcade(b,w,id,open){
  const span=w*2,n=w<1.49?2:3
  const exterior=id==='clouds'
  const f=id==='bath'?teal:id==='music'||id==='vault'?wine:peacock
  b.box(exterior?m.ash:m.oak,0,.197,0,span,.406,.132)
  b.box(m.brass,0,.401,0,span+.025,.031,.172)
  b.box(m.ebony,0,.45,0,span+.045,.076,.215)
  if(exterior||open){
    for(let j=0;j<=n*3;j++){
      const x=span*j/(n*3)-w
      b.drum(m.gold,x,.274,.09,.022,.392,.018,6)
      b.ball(m.brass,x,.255,.09,.046,.055,.046,6)
    }
    return
  }
  b.box(m.ebony,0,2.55,0,span,.516,.157)
  for(const h of [2.314,2.616,2.77]){
    b.box(m.oak,0,h,0,span,.084,.225)
    b.box(m.brass,0,h+.051,0,span,.021,.234)
  }
  for(let j=0;j<=n;j++){
    const x=span*j/n-w
    b.drum(m.ebony,x,1.39,0,.069,1.9,.059,9)
    for(const h of [.514,.663,1.71,1.792,2.26])b.drum(m.brass,x,h,0,.085,.044,.091,9)
    if(j===n)continue
    const r=span/(2*n),u=x+r
    const arc=Array.from({length:15},(_,k)=>[u+r*cos(pi*k/14),1.716+.566*sin(pi*k/14)])
    b.solid(m.oak,[[u+r,2.321],...arc,[u-r,2.321]],.091,0,0,-.046)
    b.line(m.brass,arc.map(([v,y])=>[v,y,0]),.047,16)
    if(id!=='owlery'){
      // Fine leadwork leaves the centre of each view unbroken.
      b.box(windowGlass,u,1.384,0,2*r-.068,1.848,.012)
      b.box(m.brass,u,1.709,0,2*r-.084,.025,.03)
      for(const side of sides)b.box(m.brass,u+.707*r*side,1.167,0,.018,1.389,.024)
      for(const side of sides)b.rod(m.gold,[u,2.22,0],[u+side*r*.62,1.711,0],.012)
      b.ring(foil,u,1.901,0,.114,.012,undefined,16,4)
      b.box(id==='bath'?ice:f,u,1.901,0,.128,.128,.027,[0,0,pi/4])
    }
    b.box(m.oak,u,.213,-.077,r*1.69,.26,.038)
    b.box(f,u,.222,-.099,r*1.55,.192,.018)
    b.box(m.brass,u,.219,-.112,.089,.089,.014,[0,0,pi/4])
    b.box(m.brass,u,.204,.084,r*1.644,.036,.05)
    b.box(f,u,2.446,.081,r*1.74,.153,.017)
    b.ball(m.gold,u,2.446,.101,.037,.037,.025)
  }
}
function walls(b,room){
  const {id,w,x,y}=room, outside=id==='clouds',center=x===shaft.x
  const d=depth,c=.41
  for(const s of sides){
    b.local(0,0,s*d,s===1?0:pi)
    if(center)threshold(b,w-c,outside)
    else arcade(b,w-c,id,false)
    const neighbor=wingRooms.find(other=>other.y===y&&Math.abs(other.x-x-s*(w+other.w))<.001)
    b.local(s*w,0,0,s*half)
    if(!neighbor)arcade(b,d-c,id,id==='belfry'||id==='owlery')
    else if(s>0)threshold(b,d-c,outside,id==='attic')
    // Diagonal corner posts and bolted collars carry the overhanging cornice.
    for(const t of sides){
      b.local(s*(w-c/2),0,t*(d-c/2),Math.atan2(s,t))
      const height=outside?.52:2.825
      b.box(outside?m.chalk:m.ash,0,height/2,0,c*Math.SQRT2+.024,height,.161)
      for(const i of sides)b.box(walnut,i*.233,height/2,0,.092,height,.238)
      for(const h of [.086,.469,height-.052]){
        b.box(m.brass,0,h,0,.714,.083,.269)
        b.box(m.gold,0,h+.047,0,.723,.023,.28)
      }
      if(outside)b.ball(m.gold,0,.621,0,.09,.126,.09)
      else{
        b.box(m.blue,0,1.42,.096,.351,1.46,.057)
        b.box(m.brass,0,1.42,.13,.262,.262,.037,[0,0,pi/4])
        star(b,bright,0,1.42,.151,.144)
      }
    }
    if(!outside){
      b.local(0,0,s*d,s===1?0:pi)
      for(let j=-3;j<=3;j++){
        const u=j*(w-.46)/3.5
        b.box(m.ebony,u,2.586,.178,.117,.337,.266,[-.49,0,0])
        b.box(m.brass,u,2.72,.229,.149,.09,.309)
      }
      b.box(m.slate,0,2.759,.16,2*w-.45,.084,.5)
      b.box(m.gold,0,2.777,.413,2*w-.417,.065,.057)
    }
  }
  b.local()
}
// Rolled eaves, steep slate courses, raised seams and a gilded final spire.
function crown(b,w,rise,tint){
  const n=12,base=2.775,r=w+.236
  slab(b,m.ebony,base+.058,w+.06,depth+.056,.114)
  for(let j=0;j<14;j++){
    const t=j/14,at=t=>r*(1-t)**1.56+.077,h=rise/14
    b.drum(j===0?m.brass:j%3===1?tint:roof,0,base+h*(j+.5),0,at(t)+.048,h+.022,at(t+1/14),n)
    if(j===0||j===9)b.ring(m.gold,0,base+h*j+.01,0,at(t)+.039,.024,flat,n)
  }
  for(let i=0;i<n;i+=2)b.line(m.copper,Array.from({length:10},(_,k)=>{
    const t=k/9,R=r*(1-t)**1.56+.114
    return [R*sin(i*tau/n),base+t*rise,R*cos(i*tau/n)]
  }),.027,11)
  finial(b,base+rise,.84)
}
function flyingTrusses(b){
  for(const x of [-4.6,-2.1,.23,2.68,4.1,6.57,7.96]){
    const far=x>4,anchor=far?3.97:x,sy=far?12.14:10.69
    const foot=[anchor,sy,-3.621]
    b.line(m.ebony,[foot,[x,13.21,-5.41],[x,13.707,-7.88],[x,13.923,-9.315]],.134,12,8)
    b.rod(m.brass,foot,[x,13.938,-8.47],.075)
    b.rod(m.oak,foot,[x,13.916,-6.811],.124)
    b.rod(m.copper,[x,13.698,-5.381],[x,13.698,-9.388],.081)
    for(let i=0;i<4;i++){
      const z=-5.77-.867*i
      b.rod(m.gold,[x,13.901,z],[x,13.431,z],.033)
      b.ball(m.brass,x,13.412,z,.081,.086,.081)
    }
  }
  for(const x of [-5.51,-3.29,1.44,6.12]){
    const z=wingZ
    b.local(x,chartY-.38,z)
    b.drum(m.ebony,0,-.225,0,x===-5.51?.5:1.392,.513,x===-5.51?.6:1.944,12)
    b.drum(m.brass,0,-.619,0,.462,.294,x===-5.51?.5:1.41,12)
    b.drum(m.blue,0,-.901,0,.271,.281,.473,12)
    b.ball(m.gold,0,-1.081,0,.175,.217,.175)
  }
  b.local()
  for(const s of sides){
    b.rod(m.oak,[-5.474,chartY+.383,wingZ+s*1.3],[-8.76,stillY-.24,wingZ+s*1.32],.118)
    b.rod(m.brass,[-5.496,chartY+.514,wingZ+s*1.3],[-7.319,stillY-.277,wingZ+s*1.32],.061)
  }
}
function crossing(shell,b){
  const x=shaft.x
  const [lo,,top]=watchStair.levels
  const bore=stairBore({...watchStair,r:1.118,levels:[lo,top+1.815]})
  // A permanent opening through masonry and rafters, never a camera swap.
  carve(shell,[bore,opening(x-.65,x+.65,lo-.015,lo+1.604,shaft.z+.855,-2.564),
    ...[chartY,stillY].map(y=>opening(x-.641,x+.641,y-.026,y+1.604,landingZ-.064,shaft.z-.855)),
    opening(x-.63,x+.63,skyY+.018,skyY+1.698,landingZ-.09,-3.212)])
  libraryStair(shell)
  for(const y of highStair.levels)b.box(m.oak,x,y-.057,wingZ-2.28,1.115,.111,.271)
  const end=-4.24,z=(landingZ+end)/2,len=end-landingZ
  b.box(walnut,x,skyY-.066,z,1.308,.136,len+.049)
  b.box(m.brass,x,skyY-.014,z,1.34,.028,len+.043)
  b.box(m.blue,x,skyY,z,.945,.018,len+.049)
  for(const s of sides){
    b.box(m.brass,x+s*.641,skyY+.245,landingZ+.144,.058,.52,.288)
    b.box(m.oak,x+s*.641,skyY+.521,landingZ+.144,.083,.065,.288)
  }
}
export function aerie(shell){
  const root=group(shell,'The high galleries')
  const b=bench(group(root,'High Watch • covered crossings'))
  crossing(shell,b)
  flyingTrusses(b)
  b.end()
  windStair(root,highStair)
  const motion=[],detail=[]
  let bookcase
  for(const room of wingRooms){
    const {id,x,y,w,title}=room
    const bay=group(root,title,x,y,wingZ)
    const b=bench(group(bay,title+' • structure'))
    floor(b,room)
    walls(b,room)
    if(id==='belfry'||id==='owlery'||id==='attic')
      crown(b,w,id==='belfry'?2.412:id==='owlery'?1.743:1.662,id==='owlery'?teal:m.blue)
    b.end()
    bay.traverse(o=>{if(o.material===windowGlass)o.castShadow=false})
    const g=group(bay,title+' • furnishings')
    detail.push({g,room})
    const move=id==='belfry'?belfry(g):id==='owlery'?owlery(g):['music','vault','bath'].includes(id)?
      cloudSuites(id,g):instruments(id,g)
    if(move)motion.push(move)
    if(id==='belfry')bay.add(g.getObjectByName('Belfry • rose window'))
    if(id==='attic')bookcase=g.getObjectByName('Sliding archive')
  }
  return {
    pose(phase,path,seconds){for(const move of motion)move(phase,path,seconds)},
    update(view,scale,dt,detailed){
      for(const {g,room} of detail)g.visible=detailed&&(!view||Math.abs(view.height/scale-room.y)<3.12)
      // The two half shelves slide before the walker reaches the sill.
      const d=view?Math.hypot(view.x/scale+5.76,view.z/scale-wingZ,(view.height/scale-stillY)*2):9
      const open=1-T.MathUtils.smoothstep(d,.623,1.64)
      for(const o of bookcase.children)o.position.z=o.userData.side*(.345+.737*open)
    }
  }
}
