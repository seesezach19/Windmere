import * as T from 'three'
import {bronze,marble,woven} from './finishes.js'
import {bench,group,grid,m,sin,cos,tau,half,pi} from './studio.js'
import {spiral} from './plan.js'

const {axis,half:spread,levels,r:rim}=spiral
const [floor,,main,upper]=levels
const start=axis+spread,finish=axis+tau-spread,turn=finish-start
const treads=34
const at=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const flat=[-half,0,0]
const casing=new T.MeshStandardMaterial({name:'Midnight enamel',color:0x142647,metalness:.43,roughness:.39,...marble})
const iron=new T.MeshStandardMaterial({name:'Oil-blackened iron',color:0x292233,metalness:.49,roughness:.48,...bronze})
const copper=new T.MeshStandardMaterial({name:'Hammered bronze',color:0xc88942,...bronze,roughness:.45,metalness:.55})
export const runner=new T.MeshStandardMaterial({name:'Midnight stair runner',color:0x1b3c75,roughness:.81,...woven})
const honey=new T.MeshStandardMaterial({name:'Honey lantern',color:0xfde6b3,roughness:.24,emissive:0xff9b36,emissiveIntensity:2.4})
const turnProfile=(points,n)=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)

// Turned sockets, a blown glass body and a pitched copper hood. The two
// kinds of bracket meet the same socket just below the glass.
const bowl=turnProfile([[.015,-.159],[.03,-.142],[.023,-.122],[.048,-.105],
  [.065,-.09],[.065,-.079],[.045,-.074]],10)
const globe=turnProfile([[.033,-.086],[.047,-.066],[.053,-.024],[.05,.033],[.036,.083]],12)
const hood=turnProfile([[.033,.076],[.067,.081],[.067,.091],[.055,.097],
  [.027,.124],[.016,.142],[.002,.145]],10)
const finial=turnProfile([[.003,.137],[.018,.154],[.014,.164],[.001,.188]],8)

// Closed annular sectors for the casing, winder treads and brass inlay.
// Top faces match the heights used by the walker, even at the room sills.
export function arc(b,material,u,v,low,high,r0,r1,n=1){
  const shape=[]
  for(let j=0;j<=n;j++){
    const a=u+(v-u)*j/n
    shape.push([r1*sin(a),-r1*cos(a)])
  }
  for(let j=n;j>=0;j--){
    const a=u+(v-u)*j/n
    shape.push([r0*sin(a),-r0*cos(a)])
  }
  b.solid(material,shape,high-low,0,low,0,flat)
}
function ring(b,material,low,high,r0,r1){
  for(const a of [0,pi])arc(b,material,a,a+pi,low,high,r0,r1,20)
}
export function lamp(b,a,r,y,wall=false){
  const [x,,z]=at(a,r,y)
  b.put(copper,bowl,x,y,z)
  b.put(honey,globe,x,y,z)
  b.put(copper,hood,x,y,z)
  b.put(m.gold,finial,x,y,z)
  for(const h of [-.088,.086])b.drum(m.gold,x,y+h,z,.066,.006,.066,10)
  for(let j=0;j<5;j++){
    const t=a+tau*j/5
    const pt=(r,h)=>[x+r*sin(t),y+h,z+r*cos(t)]
    b.rod(m.brass,pt(.052,-.083),pt(.057,.084),.004,.003,5)
    b.rod(m.gold,pt(.057,.092),pt(.018,.138),.004,.002,4)
  }
  if(wall){
    b.box(iron,...at(a,1.06,y-.198),.091,.157,.036,[0,a,0])
    b.line(m.brass,[at(a,1.053,y-.232),at(a,r+.018,y-.219),at(a,r,y-.189),
      at(a,r,y-.144)],.013,7,6)
    b.ball(m.gold,...at(a,1.034,y-.155),.014)
  }else{
    b.drum(copper,x,y-.186,z,.039,.081,.016,10)
    b.drum(m.gold,x,y-.218,z,.046,.022,.046,10)
  }
}
function sleeve(b){
  const outer=1.185,bore=1.07,lintel=2.96
  // Close the bottom to the casing, including the little wedge that
  // projects beyond the round floor pan of the crystal chamber.
  for(const [y,h,r,r2,mat] of [
    [floor-.269,.125,.617,.951,m.brass],[floor-.183,.103,.949,1.108,iron],
    [floor-.118,.067,1.108,outer,copper],[floor-.051,.102,outer,outer,casing]
  ])b.drum(mat,0,y,0,r,h,r2,40)
  arc(b,casing,start,finish,floor,lintel,bore,outer,36)
  arc(b,casing,start,finish,lintel,main-.025,bore,outer,36)
  arc(b,casing,finish,finish+2*spread,lintel,main-.025,bore,outer,10)
  for(const a of [start,finish]){
    b.drum(copper,...at(a,1.124,(floor+lintel)/2),.067,lintel-floor,.063,10)
    for(const h of [floor+.098,lintel-.138])b.drum(m.gold,...at(a,1.124,h),.081,.046,.081,10)
  }
  arc(b,copper,finish,finish+2*spread,lintel-.027,lintel+.067,1.052,outer+.011,10)
  // Structural hoops on both faces, split across the engine doorway.
  for(const y of [floor+.13,floor+.314,lintel+.131,levels[1]-.12,levels[1]+.15,5.72,6.82]){
    for(const [f,dy,h,r0,r1] of [[iron,-.028,.113,1.049,1.202],[copper,0,.052,1.037,1.217],[m.gold,.037,.014,1.043,1.21]]){
      if(y<lintel)arc(b,f,start,finish,y+dy-h/2,y+dy+h/2,r0,r1,36)
      else ring(b,f,y+dy-h/2,y+dy+h/2,r0,r1)
    }
  }
  for(let j=0;j<18;j++){
    const a=start+turn*(j+.5)/18
    b.local(0,0,0,a)
    b.box(iron,0,2.627,outer,.067,2.725,.05)
    b.box(copper,0,2.627,outer+.026,.022,2.717,.029)
    for(const y of [1.525,3.095,4.024])b.ball(m.gold,0,y,1.224,.034,.034,.026,7)
    if(j%3===1){
      b.box(m.brass,0,2.241,outer+.043,.243,.243,.041,[0,0,pi/4])
      b.box(m.blue,0,2.241,outer+.073,.196,.196,.024,[0,0,pi/4])
      b.ball(m.jewel,0,2.241,outer+.09,.077,.077,.034)
    }
  }
  b.local()
  // Tall inlaid panels line the bore. Each flight has four recessed lights.
  for(let j=0;j<16;j++){
    const a=start+tau*j/16
    const from=a>finish?lintel+.1:floor+.101
    b.rod(m.brass,at(a,1.066,from),at(a,1.066,main-.065),.021,.021,6)
    for(const y of [levels[1]+.678,6.56]){
      const corners=[[0,.224],[.092,0],[0,-.224],[-.092,0],[0,.224]]
      for(let i=0;i<4;i++){
        const pt=k=>at(a+corners[k][0],1.055,y+corners[k][1])
        b.rod(copper,pt(i),pt(i+1),.012)
      }
      b.ball(m.jewel,...at(a,1.045,y),.039,.068,.039)
    }
  }
  // The casing stops at the main floor. Bunch the upper four brackets
  // below that rim, between its reinforcing hoops and panel ornaments.
  const positions=[[.083,.347,.604,.907],[.04,.18,.34,.516]]
  for(const [j,flight] of positions.entries())for(const t of flight){
    const a=start+turn*t,y=levels[j]+t*(levels[j+1]-levels[j])+.906
    lamp(b,a,.986,y,true)
  }
}

function spine(b,last){
  const top=last+.58
  b.drum(iron,0,(floor+top)/2,0,.19,top-floor,.19,32)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    b.rod(i%2?m.brass:m.oak,at(a,.19,floor),at(a,.19,top),.012,.012,6)
  }
  for(const h of levels.filter(y=>y<=last))for(const y of [h+.07,h+.47]){
    b.drum(copper,0,y,0,.216,.073,.211,24)
    b.ring(m.gold,0,y+.029,0,.213,.012,flat)
  }
  b.drum(m.gold,0,top,0,.226,.089,.163,24)
  b.ball(m.jewel,0,top+.178,0,.171,.231,.171,10)
  for(const a of [0,half])b.ring(m.brass,0,top+.177,0,.231,.015,[0,a,0])
  b.ball(m.gold,0,top+.453,0,.041,.083,.041)
}

// Each baluster is turned as one piece. The flared shoe sinks into its
// tread and the upper collar disappears into the underside of the rail.
const baluster=turnProfile([[.024,-.012],[.024,.009],[.014,.028],[.012,.423],
  [.019,.443],[.019,.494]],5)
const smallFoot=new T.Vector3(.72,1,.72)
const facet=new T.OctahedronGeometry(1),beadSize=new T.Vector3(.028,.049,.028)
function rail(b,r,y,top,posts,first=start,sweep=turn,count=treads){
  const pt=(t,dy)=>at(first+t*sweep,r,y+t*(top-y)+dy)
  const level=y===top,inner=r<.4
  // The landing newels already support both ends. Put the remaining feet
  // at the centres of actual steps, clear of the nosings at each joint.
  for(let i=level||inner?1:0;i<posts;i++){
    const t=level?i/posts:(i*(count/posts)+.5)/count
    b.put(m.brass,baluster,...pt(t,0),undefined,inner?smallFoot:undefined)
    if(i%2===0)b.put(m.gold,facet,...pt(t,.328),undefined,beadSize)
  }
  for(const [f,dy,w] of [[m.brass,.095,.015],[m.ebony,.488,.032],[m.gold,.509,.021]]){
    b.line(f,Array.from({length:23},(_,i)=>pt(i/22,dy)),w,48,6)
  }
}

const stitch=new T.ShapeGeometry(new T.Shape(Array.from({length:8},(_,i)=>{
  const r=i%2?.004:.013
  return new T.Vector2(r*cos(i*pi/4),r*sin(i*pi/4))
})))
function border(b,a,end,y){
  // A pair of fine threads on each side of the runner, with a small
  // four-point motif between them. These stitches follow each winder.
  for(const r of [.377,.868]){
    for(const d of [-.019,.019]){
      b.put(m.gold,grid(1,1,(u,v)=>at(a+(end-a)*v,r+d+.005*u,y+.0015)),
        0,0,0,undefined,undefined,[.01,.2])
    }
    b.put(m.gold,stitch,...at((a+end)/2,r+.002,y+.0015),[-half,(a+end)/2,0,'YXZ'])
  }
}
export function flight(b,y,top,first=start,sweep=turn,count=treads){
  const angle=sweep/count
  for(let i=0;i<count;i++){
    const a=first+i*angle,h=y+(top-y)*(i+.5)/count
    arc(b,m.oak,a,a+angle,h-.111,h-.006,.174,1.034)
    // Project the bronze nose past the oak riser and tuck the cloth under
    // its trailing edge. No copper, fabric or wood shares a visible plane.
    arc(b,runner,a+.011,a+angle-.0015,h-.009,h,.344,.901)
    border(b,a+.015,a+angle-.003,h)
    arc(b,copper,a-.004,a+.014,h-.029,h+.0025,.211,1.029)
    if(i%3===1)b.ball(m.pearl,...at(a+.067,.942,h-.005),.023,.012,.023,6)
  }
  rail(b,.262,y,top,count/2,first,sweep,count)
  rail(b,.978,y,top,count,first,sweep,count)
  for(const r of [.278,.967]){
    // The steep inner stringer has a taller vertical section. Lower it
    // enough that it cannot break through the tread beneath a shoe.
    const drop=r<.4?.177:.108
    const path=Array.from({length:23},(_,i)=>at(first+i*sweep/22,r,y+i*(top-y)/22-drop))
    b.line(m.ebony,path,.049,64,7)
    b.line(copper,path.map(([x,h,z])=>[x,h-.042,z]),.013,64,6)
  }
}

export function endGuard(b,y,a){
  // Tie the finial posts across only the blind end of the runner.
  for(const [f,t,r] of [[m.brass,.084,.015],[m.ebony,.474,.036],[m.gold,.502,.014]])
    b.rod(f,at(a,.278,y+t),at(a,.985,y+t),r,r,10)
  for(let j=1;j<6;j++){
    const r=.273+.714*j/6
    b.put(copper,baluster,...at(a,r,y))
    b.put(m.gold,facet,...at(a,r,y+.319),undefined,beadSize)
  }
}
function landing(b,y,last){
  const u=axis-spread,v=axis+spread
  if(y===last)endGuard(b,y,v)
  const outer=y===floor?1.18:y===levels[1]?1.069:rim
  arc(b,m.ebony,u,v,y-.126,y-.008,.174,outer,11)
  arc(b,runner,u,v,y-.009,y+.001,.225,outer,11)
  for(const r of [.343,.366,.904,.941])arc(b,m.gold,u,v,y+.001,y+.004,r,r+.009,11)
  for(let i=-3;i<=3;i++){
    const a=axis+i*.156
    b.box(i===0?m.jewel:m.pearl,...at(a,.662,y+.003),.052,.006,.052,[0,a+pi/4,0])
  }
  for(const [a,r] of [[u,.273],[v,.273],[u,.987],[v,.987]]){
    b.drum(m.oak,...at(a,r,y+.26),.032,.539,.035,8)
    b.drum(copper,...at(a,r,y+.022),.046,.051,.037,8)
    b.drum(m.gold,...at(a,r,y+.049),.039,.009,.039,8)
    b.drum(m.gold,...at(a,r,y+.484),.044,.048,.044,8)
    b.ball(m.gold,...at(a,r,y+.548),.041,.059,.041)
  }
  if(y>=main){
    // The exposed edges of the room slabs are the same 40-gon as the
    // opening carved from the manor. Only the landing is left unguarded.
    ring(b,casing,y-.121,y-.013,1.057,rim+.031)
    ring(b,copper,y-.024,y+.002,1.047,rim+.059)
    ring(b,m.gold,y+.002,y+.005,rim+.025,rim+.038)
    rail(b,rim+.008,y,y,32)
    for(const a of [u,v]){
      b.drum(m.ebony,...at(a,rim,y+.269),.041,.55,.045,8)
      b.drum(copper,...at(a,rim,y+.027),.057,.055,.046,10)
      b.drum(m.gold,...at(a,rim,y+.054),.049,.009,.049,10)
      lamp(b,a,rim,y+.743)
    }
  }
}

// Built once inside Architecture, so the brass casing, stairs and deck
// rims all inherit the same articulated transform as the engine.
export function windStair(parent,plan){
  const [lo,mid,top]=plan.levels
  const tower=group(parent,'Wind stair',plan.x,0,plan.z,-axis)
  const b=bench(tower)
  b.drum(m.ebony,0,(lo+top)/2+.22,0,.183,top-lo+.77,.168,16)
  b.ball(m.jewel,0,top+.694,0,.155,.256,.155,10)
  for(const y of plan.levels){
    arc(b,m.oak,axis-spread,axis+spread,y-.126,y-.007,.15,1.18,14)
    arc(b,runner,axis-spread,axis+spread,y-.009,y,.22,1.18,14)
    b.drum(m.brass,0,y+.23,0,.21,.54,.209,20)
    for(const a of [axis-spread,axis+spread])for(const r of [.27,.982]){
      b.rod(m.oak,at(a,r,y),at(a,r,y+.52),.036)
      b.ball(m.gold,...at(a,r,y+.54),.043,.062,.043)
    }
    if(y===top)endGuard(b,y,axis+spread)
    if(y===lo)endGuard(b,y,axis-spread)
    for(const t of [.17,.48,.82])lamp(b,start+turn*t,.991,y+(y===top?.87:2.97*t+.96),true)
  }
  flight(b,lo,mid)
  flight(b,mid,top)
  // Arched openings facing the lake make the ascent legible from outside.
  for(let i=0;i<12;i++){
    const a=axis+spread+i*turn/12
    b.rod(m.oak,at(a,1.125,lo-.17),at(a,1.125,top+1.89),.068,.063,8)
    if(i%3===0)b.rod(m.gold,at(a,1.19,lo-.17),at(a,1.19,top+1.89),.014)
    for(const y of plan.levels)for(const h of [.102,1.762])
      arc(b,m.brass,a,a+turn/12,y+h-.077,y+h,1.054,1.188,3)
  }
  b.drum(m.ebony,0,lo-.183,0,1.11,.132,1.226)
  b.drum(m.copper,0,lo-.582,0,.33,.681,1.205,16)
  b.drum(m.slate,0,top+2.727,0,1.47,1.88,.063,16)
  for(let j=0;j<=9;j++)b.drum(j?m.blue:m.brass,0,top+1.824+.19*j,0,1.52-.145*j,.072,1.464-.145*j,16)
  b.drum(m.gold,0,top+3.774,0,.087,.79,.009,10)
  b.end()
}

export function stairTower(parent,last=upper){
  const tower=group(parent,'Spiral stair',spiral.x,0,spiral.z)
  const b=bench(tower)
  sleeve(b)
  spine(b,last)
  if(last===main)endGuard(b,floor,axis-spread)
  for(let i=0;i<levels.length&&levels[i]<=last;i++){
    landing(b,levels[i],last)
    if(levels[i]<last)flight(b,levels[i],levels[i+1])
  }
  b.end()
  return tower
}
