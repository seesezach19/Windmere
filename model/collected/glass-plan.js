import {room,stair,decks,block,route} from '../orrery/plan.js'

// All four thresholds, the floor plan and the built walls use these same
// vertices. The kiln keeps the bearing of the pitched roof above it.
const a=.204,cs=Math.cos(a),sn=Math.sin(a)
const corner=u=>[17.91-u*cs+2.77*sn,-15.04-u*sn-2.77*cs]
export const kiln={y:23.88,door:17.44,z:-12.22,outline:[[13.31,-12.22],corner(4.44),corner(-4.44),[21.98,-12.22]]}
const x=20.55,r=2.59,z=-16.91
const ring=Array.from({length:10},(_,i)=>{
  const u=(i+.5)*Math.PI/5
  return [x+r*Math.sin(u),z+r*Math.cos(u)]
})
export const lantern={x,z,r,y:18.09,outline:ring,entry:ring[0][1]}
function polygon(name,{y,outline}){
  const X=outline.map(p=>p[0]),Z=outline.map(p=>p[1])
  room(name,y,Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z))
  const edges=outline.map(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    if(i<outline.length-1)block((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z),.29,Math.atan2(z-v,u-x))
    return (a,b)=>(u-x)*(b-z)-(v-z)*(a-x)
  })
  Object.assign(decks.at(-1),{outline,customFloor:true,contains:(x,z)=>
    edges.every(f=>f(x,z)>=-1e-6)||edges.every(f=>f(x,z)<=1e-6)})
}
export function fitGlassworks(east){
  // The high stair branches before the existing flight down to the lenses.
  stair('Kiln Stair',east.g,kiln.y,14,-10.53,16.34,-10.53,1.94,8)
  // Return the handrails to the existing landing posts at both ends.
  Object.assign(decks.at(-1),{guard:true,railInset:.165})
  room('Kiln Landing',kiln.y,16.34,18.54,kiln.z,-9.56)
  polygon('Glassworks',kiln)
  for(const [u,v] of [[13.31,16.51],[18.37,21.98]])block((u+v)/2,kiln.y,kiln.z,v-u,.39)
  block(14.98,kiln.y,-15.29,2.26,2.41)
  block(17.47,kiln.y,-16.69,2.29,1.05)
  block(21.23,kiln.y,-14.5,1.06,2.72)
  // Stop the gallery at the first nosing. Its old deck and balustrade
  // otherwise span the head of the descending flight.
  decks.find(s=>s.name==='Lens Gallery'&&!s.len).z0=-10.55
  stair('Lantern Stair',lantern.y,east.f,x,-13.45,x,-10.55,1.94,10)
  Object.assign(decks.at(-1),{guard:true,railInset:.165})
  room('Lantern Threshold',lantern.y,x-.97,x+.97,lantern.entry,-13.45)
  polygon('Lantern Room',lantern)
  for(const j of [-1,1])block(x+j*.88,lantern.y,-14.04,.37,1.26)
  block(x,lantern.y,z-.74,1.24,1.24)
  // Enter each room on foot and retrace the same stairs on the way out.
  const spur=(u,v,path)=>{
    const i=route.findIndex(([a,b])=>a===u&&b===v)
    route.splice(i+1,0,...path,...path.slice(0,-1).reverse(),[u,v])
  }
  spur(12.05,-8,[[13.55,-8.57],[13.55,-10.53],[kiln.door,-10.53],[kiln.door,-14.56],[16.58,-15.09]])
  spur(20.4,-8,[[x,-9.13],[x,-16.33]])
}
