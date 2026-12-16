import {seed,tau} from './studio.js'
import {ease,landmarks} from './circuit.js'

const {x:cx,z:cz}=landmarks.islandCenter
const {abs,cos,sin,floor,max}=Math
const mix=(a,b,t)=>a+(b-a)*t

// Sections through the keel, measured east and south of the moon well.
// Height, west edge, east edge, half depth, south offset and exposure.
// The first break cuts obliquely across the keel. The second leaves a
// high cantilever to the west, opening up the space behind the thin fall.
const sections=[
  [49,21,21,0,0,.68],
  [50,14,27,6,0,.92],
  [52,12,29,7,0,1.06],
  [60,10,31,10,-1,.9],
  [67,4,39,14,-2,1.01],
  [76,-1,43,17,-2,.97],
  [77,-2,42,16,-2,.63],
  [78,-1,41,15,-2,.43],
  [79,-4,45,18,-2,1.23],
  [81,-5,46,19,-2,1.07],
  [93,-13,52,24,-2,.83],
  [101,-20,54,27,-1,.86],
  [105,-23,57,28,-1,.71],
  [109,-48,60,30,-1,.61],
  [112,-67,64,32,-2,.86],
  [115,-70,69,33,-2,1.12],
  [120,-72,73,34,-2,.96],
  [124,-71,75,34,-1,.68],
  [126,-77,80,38,-1,1.08],
  [136,-81,86,42,0,.9],
  [150,-84,91,46,0,.74]
]
export const rimRow=sections.length-1

// Flat faces remain legible at lake scale. Interpolate around the same
// broken polygon at each height, drawing it into the surveyed rim above.
const plan=[[-1,.04],[-.91,-.5],[-.59,-.81],[-.26,-.96],[.33,-1],[.86,-.58],
  [1,-.1],[.92,.43],[.65,.84],[.17,1],[-.19,.85],[-.7,.65]]

export function mantle({a,x,y,z,cut},row){
  if(row===rimRow)return [x,y,z,.74]
  const [h,left,right,depth,shift,light]=sections[row]
  const s=a*plan.length/tau,i=floor(s),f=s-i
  const p=plan[i%plan.length],q=plan[(i+1)%plan.length]
  const w=mix(p[0],q[0],f),d=mix(p[1],q[1],f)
  const size=ease(0,17,depth),lip=ease(107,150,h)
  const bearing=a+.0026*h+.047*sin(5*a)
  const split=max(0,1-abs(sin(6*bearing+sin(3*a)))*7)
  const joint=cos(13*bearing)+.48*sin(29*a+.09*h)-2.6*split
  // Scale both axes together so deep fissures cannot reverse a facet
  // where the section narrows near the tip.
  const radius=max(1,.25*(right-left)+.5*depth)
  const r=1+size*(1-lip*.73)*(2.5*sin(4*bearing)+1.28*joint)/radius
  const dx=mix(left,right,.5+.5*w*r)
  const dz=shift+d*depth*r
  const tilt=-.28*(dx-21)+.13*dz+size*(2.23*cos(3*a)+.77*sin(14*a))
  const bed=mix(tilt,2.4*sin(5*a+.5)+1.21*cos(11*bearing),ease(80,111,h))
  // Keep the back of each water chute well inside its lip.
  const approach=lip*(1-.42*cut)
  const flute=sin(19*a+.76*sin(7*a)+.021*h)
  const ridge=ease(115,130,h)*(1-cut)*(1.42*flute-2.23*split)
  // A pale fracture catches the reflected sky below the overhang.
  const tone=light*(1+.46*ease(110,77,h)+.08*ridge+size*(.085*joint-.21*split))
  return [mix(cx+dx,x,lip)+w*ridge,h+bed*(1-lip)+(y-150)*lip,
    mix(cz+dz,z,approach)+d*ridge,tone]
}

// Clip against the perpendicular bisectors of nearby cooling centres.
// Adjacent cells find the same joint, even where three columns meet.
function cell(x,z,sites,pitch){
  let polygon=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[u*pitch,v*pitch])
  for(const [a,b] of sites){
    const dx=a-x,dz=b-z,k=(dx*dx+dz*dz)*.5
    if(!k||k>2.1*pitch*pitch)continue
    const next=[]
    let p=polygon.at(-1),u=dx*p[0]+dz*p[1]-k
    for(const q of polygon){
      const v=dx*q[0]+dz*q[1]-k
      if((u<0)!==(v<0))next.push([mix(p[0],q[0],u/(u-v)),mix(p[1],q[1],u/(u-v))])
      if(v<0)next.push(q)
      p=q;u=v
    }
    polygon=next
  }
  return polygon
}

export function buttresses({surface,cliff}){
  const rng=seed(82153)
  function fan(x0,z0,columns,rows,pitch,lean,drift,fracture){
    const sites=[]
    // An extra ring of neighbours breaks up the outer silhouette.
    for(let j=-1;j<=rows;j++)for(let i=-1;i<=columns;i++){
      const x=x0+pitch*(i+.5*(j&1)+.32*(rng()-.5))
      const z=z0+pitch*(.866*j+.32*(rng()-.5))
      sites.push([x,z,i,j])
    }
    for(const [x,z,i,j] of sites){
      if(i<0||i>=columns||j<0||j>=rows)continue
      const h=fracture(x,z)
      if(!h)continue
      const polygon=cell(x,z,sites,pitch)
      const top=140,bottom=h+3.6*(rng()-.5)
      const chip=rng()<.24?.72:.21,angle=rng()*tau,shade=.89+.33*rng()
      const joint=.32+.21*sin(.13*x+.045*z)
      // Bevel the cut ends. A transverse split across the whole fan
      // interrupts the shafts without rotating each about its own axis.
      const rings=[[0,0,.79],[0,.81,1.12],[.037,.97,1.18],[joint-.024,.98,.94],
        [joint,.91,.49],[joint+.023,.98,1.05],[.88,.98,.8],[1,.69,.76],[1,0,.65]]
      surface(polygon.length,rings.length-1,cliff,(u,v,k,l)=>{
        const [t,r,light]=rings[l]
        const [a,b]=polygon[k%polygon.length]
        const cut=chip*(a*cos(angle)+b*sin(angle))
        const y=mix(bottom+r*cut,top,t)
        const run=top-y
        return [cx+x+a*r+lean*run,y,cz+z+b*r+drift*run,light*shade]
      })
    }
  }
  // Long eastern pipes, looking across their cut ends from the lake.
  fan(30,10,8,4,6.8,-.33,.12,(x,z)=>{
    if(x+1.25*z>100||x<34&&z<20)return
    return 73+.72*abs(x-51)+.66*(z-10)+(x>63?8:0)
  })
  // A shorter, fractured ledge on the other side of the western fault.
  fan(-71,-14,5,5,9,.17,.04,(x,z)=>{
    if(abs(z)*1.4-x>88)return
    return 97+.43*abs(x+57)-.16*z+(x>-47?10:0)
  })
  // From Garden Overlook the seams turn down the back of the keel.
  fan(-2,-33,7,2,8,.13,-.06,(x,z)=>80+.56*abs(x-18)-.78*(z+25))
}
