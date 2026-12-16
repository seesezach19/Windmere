import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {m,half,grid,tau,pi,cos,sin} from '../../keep/studio.js'
import {star,foil,peacock,flat,wine} from '../../keep/enamel.js'
import {walnut,mahogany,swatch} from '../../keep/timber.js'
import {boundBook} from '../../keep/library.js'
import {a,block,decks} from './plan.js'
import {sides} from './joinery.js'

const {abs}=Math
// Narrow damask panels repeat a stylised seed pod and paired leaves.
const silk=new T.MeshStandardMaterial({name:'Fern silk • Meridian stair',roughness:.83,
  map:swatch('Block-printed seed pods',192,304,(u,v,rng)=>{
    const x=abs(u-.5),y=v-.5
    const vine=sin(tau*v)*.107
    const branch=abs(x-.116-.17*cos(tau*v))
    const leaf=abs((x-.17)*5.4+sin(5.1*y))+.93*abs(y*5.3-.38+2.1*(x-.17))<.54
    const pod=Math.hypot(x*1.74,y+.272)<.097+.022*cos(x*81)
    const lines=branch<.012||abs(x-vine)<.01||pod
    const dye=lines?[126,134,97]:leaf?[65,102,85]:[37,76,74]
    return dye.map(t=>t*(.886+.18*rng()+.071*cos(v*127*pi)))
  })
})

function paneling(b,riseAt){
  b.local(-6,0,2.25,half)
  const W=4.708,w=W/4
  const datum=x=>1.488+riseAt(x)
  b.box(walnut,W/2,3.626,.214,W,7.251,.118)
  for(const [y,h,D,mat] of [[.177,.297,.092,mahogany],[.319,.028,.117,foil],[7.01,.09,.096,mahogany],
    [7.095,.035,.121,foil],[7.189,.141,.162,walnut]])b.box(mat,W/2,y,.305,W,h,D)
  for(let j=0;j<4;j++){
    const x=w*(j+.5),u=x-w*.406,v=x+w*.406,r=w*.406
    // Continuous rake, including the raised panels and the lower textile seam.
    b.solid(mahogany,[[u,.412],[v,.412],[v,datum(v)-.185],[u,datum(u)-.185]],.048,0,0,.272)
    b.solid(walnut,[[u+.066,.488],[v-.066,.488],[v-.066,datum(v-.066)-.267],[u+.066,datum(u+.066)-.267]],.032,0,0,.317)
    const arch=6.19
    const panel=grid(22,2,(s,t)=>{
      const U=u+s*(v-u),low=datum(U)+.094,high=arch+.626*Math.sqrt(1-(2*s-1)**2)
      return [U,low+(high-low)*t,.281]
    })
    const uv=panel.attributes.uv,p=panel.attributes.position
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-u)*2/(v-u),p.getY(i)*1.334)
    b.put(silk,panel)
    for(const X of [u,v]){
      const y=datum(X)+.13
      b.box(mahogany,X,(y+arch)/2,.3,.065,arch-y,.064)
      b.box(foil,X,(y+arch)/2,.333,.011,arch-y,.012)
    }
    const points=Array.from({length:25},(_,k)=>[x-r*cos(pi*k/24),arch+.626*sin(pi*k/24),.308])
    b.line(mahogany,points,.043,24)
    b.line(m.gold,points.map(([X,Y,Z])=>[X,Y,Z+.032]),.011,24,4)
    b.rod(foil,[x,6.506,.303],[x,6.815,.303],.008)
    star(b,foil,x,6.378,.324,.161)
    b.ball(m.pearl,x,6.378,.347,.043)
  }
  for(let j=0;j<=4;j++){
    const x=j*w
    b.box(walnut,x,3.637,.316,.121,6.86,.114)
    for(const y of [.324,6.196,7.004])b.box(m.brass,x,y,.31,.144,.061,.146)
  }
  const h=datum(W)-datum(0),angle=Math.atan2(h,W)
  b.box(mahogany,W/2,datum(W/2),.351,Math.hypot(W,h),.188,.16,[0,0,angle])
  for(const y of [-.077,.077])b.rod(foil,[0,datum(0)+y,.434],[W,datum(W)+y,.434],.018)
  b.local()
  block(-5.671,0,-.095,.31,W)
}

function lantern(b){
  // Wall-mounted reading lamp. The bracket projects over the end of the cushion.
  const x=4.045,z=-.114
  b.box(mahogany,x,1.794,-.737,.169,.419,.088)
  b.line(m.brass,[[x,1.69,-.712],[x,1.878,-.537],[x,1.91,z-.079],[x,1.804,z]],.026,19,7)
  b.rod(foil,[x,1.878,z],[x,1.719,z],.04)
  b.ball(foil,x,1.885,z,.055)
  b.put(m.lamp,grid(48,3,(u,v)=>{
    const r=.229-.134*v+.008*cos(24*u*tau)
    return [x+r*sin(u*tau),1.395+.315*v,z+r*cos(u*tau)]
  }))
  b.ball(m.light,x,1.486,z,.117)
  b.drum(m.brass,x,1.729,z,.117,.047,.046,14)
  for(const [y,r] of [[1.396,.231],[1.706,.096]])b.ring(foil,x,y,z,r,.013,flat,32,5)
  for(let i=0;i<8;i++){
    const t=tau*i/8
    b.rod(m.brass,[x+.237*sin(t),1.397,z+.237*cos(t)],[x+.104*sin(t),1.703,z+.104*cos(t)],.008,.008,4)
  }
}

function benchSeat(b,u,v){
  const mid=(u+v)/2,W=v-u
  b.box(walnut,mid,.184,-.309,W,.344,.849)
  b.box(m.brass,mid,.353,-.306,W,.035,.873)
  for(const s of sides){
    const x=mid+s*W*.24
    b.box(mahogany,x,.186,.118,W*.456,.247,.029)
    b.box(walnut,x,.186,.136,W*.401,.179,.02)
    b.box(m.brass,x,.208,.151,.149,.061,.018)
    b.ring(foil,x,.16,.165,.039,.009,undefined,12)
  }
  const seat=new RoundedBoxGeometry(W,.174,.807,2,.077)
  b.put(peacock,seat,mid,.452,-.29)
  b.put(peacock,new RoundedBoxGeometry(W,.608,.152,2,.066),mid,.732,-.575,[-.094,0,0])
  b.rod(m.thread,[u+.069,.454,.114],[v-.069,.454,.114],.008)
  b.rod(peacock,[u,.967,-.581],[v,.967,-.581],.088,.088,12)
  for(let i=0;i<9;i++){
    const x=u+W*(i+1)/10
    b.ball(foil,x,.734+(i%2?.101:-.049),-.492,.018)
  }
  const pillow=new RoundedBoxGeometry(.483,.492,.203,2,.099)
  for(const s of sides){
    const x=mid+s*.497,z=-.289
    const tilt=.193,rotation=[-tilt,0,-.18*s]
    const y=.791+.102*sin(tilt),face=z+.102*cos(tilt)
    b.put(s===1?wine:m.sail,pillow,x,.791,z,rotation)
    star(b,s===1?m.thread:peacock,x,y,face,.123,8,rotation)
    b.ball(foil,x,y,face+.008,.028)
  }
  // The throw conforms to the cushion and curls over its front welt.
  const throwAt=(u,v)=>{
    const a=half*Math.min(1,Math.max(0,(v-.46)/.207))
    const d=.064+.009*sin(19*u+v*3)+.006*cos(31*u)
    return [3.013+.399*u+.071*sin(3*v),.491+d*cos(a)-.313*Math.max(0,(v-.667)/.333),
      -.235+.632*Math.min(v,.46)+d*sin(a)+.046*v]
  }
  b.put(wine,grid(20,20,throwAt))
  for(const s of [.055,.12,.88,.945])b.line(m.thread,Array.from({length:22},(_,i)=>throwAt(s,i/21)),.0051,22,4)
  for(let i=0;i<19;i++){
    const [x,y,z]=throwAt(i/18,1)
    b.rod(m.thread,[x,y,z],[x,y-.057+.013*sin(i),z+.004],.006,.004,4)
  }
  lantern(b)
}

// The floor and inclined casing share the same endpoints as the treads.
// Fit successively taller stacks into the wedge, leaving headroom at the seat.
export function meridian(b,titles){
  const flight=decks.find(s=>s.name==='Meridian Stair'&&s.h===0)
  const len=flight.len,rise=x=>a*x/len
  paneling(b,rise)
  b.local(flight.x+flight.w/2,0,flight.z,half)
  const roof=x=>rise(x)-.19
  const end=len-.037
  b.solid(walnut,[[.297,0],[len,0],[len,roof(len)+.012]],flight.w-.77,0,0,-flight.w)
  b.solid(mahogany,[[.309,0],[len,roof(len)],[len,roof(len)+.112],[.14,0]],.888,0,0,-.779)
  b.rod(foil,[.216,.006,.113],[len,roof(len)+.048,.113],.016)
  b.solid(walnut,[[.302,0],[.961,0],[.961,roof(.961)]],.79,0,0,-.776)
  const start=.96,w=.556,n=3,seat=start+n*w
  for(const x of [start,start+w,start+2*w,seat,end]){
    b.box(walnut,x,roof(x)/2,-.349,.073,roof(x),.817)
    b.box(foil,x,roof(x)/2,.064,.011,roof(x),.013)
    b.box(mahogany,x,.068,.029,.111,.131,.095)
  }
  let index=0
  for(let i=0;i<n;i++){
    const x=start+i*w,top=roof(x),X=x+w
    // Close the triangular spandrel over each row of books.
    b.solid(mahogany,[[x,top-.036],[X,top-.036],[X,roof(X)]],.503,0,0,-.508)
    star(b,foil,X-.137,top+.077,.022,.074)
    for(let j=0;j<=i+1;j++){
      const y=.081+(top-.117)*j/(i+1)
      b.box(walnut,x+w/2,y,-.343,w,.048,.737)
      b.box(m.brass,x+w/2,y,.022,w,.013,.024)
      if(!j) b.box(walnut,x+w/2,y/2,-.116,w,.082,.217)
      if(j===i+1)continue
      const count=5-j%2,slot=(w-.081)/count
      for(let k=0;k<count;k++){
        const {volume,height,front}=titles[index++]
        boundBook(b,x+.041+(k+.5)*slot,y+.024,front-.307,slot-.006,.71*height,.243,volume)
      }
    }
  }
  benchSeat(b,seat+.038,end-.041)
  b.local()
  block(flight.x+flight.w/2,0,flight.z-(end+seat)/2,.341,end-seat,0,1.94)
}
