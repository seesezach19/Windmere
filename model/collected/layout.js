// The landscape viewer and the standalone study share the hall datum, the
// deck registry used by the joiner and all movement rules from Orrery House.
import {decks,obstacles,block,room,stair,c,d,e,f,g,k,l,r,route} from '../orrery/plan.js'
import {fitSpiral,stairStop} from './spiral.js'
import {fitGlassworks,kiln,lantern} from './glass-plan.js'
import {stops as original} from '../orrery/stops.js'
export {stand,move,checkRoute,decks,c,e,k,descent,engineLoop,route} from '../orrery/plan.js'

export const offset=3.24
export const east={offset}
for(const [key,y] of Object.entries({c,d,e,f,g,k,l,r}))east[key]=y+offset
const run=(u,v,x)=>Math.min(1,Math.max(0,(x-u)/(v-u)))
export const northRise=x=>offset*run(2.6,8,x)
export const bridgeRise=x=>offset/2*(run(-1.5,1.2,x)+run(2.8,5.5,x))
export const gardenRise=x=>offset*run(-2.1,3.3,x)
export const bowX=-12.5,bowZ=-16.55,bowR=6.5,bowD=4.72
export const foyerDoor=2.67,foyerTower={x:-5.21,z:-15.52,r:1.75}
let fitted=false
export function fit(){
  if(fitted)return
  fitted=true
  fitSpiral()
  // Transport the entire east suite, including its pre-cut doors. Elevation
  // is relative to each original walk surface. Nothing gets scaled in Y.
  for(const s of decks.slice()){
    // Seat the sloping rails on the treads, clear of the upper deck fascia.
    if(s.name==='Supper Stair'&&s.top===0)s.railInset=.25
    if(s.name==='North Gallery'&&s.z0===-14||s.name==='Cloud Garden'||s.name==='Glass Promenade'){
      decks.splice(decks.indexOf(s),1)
    }else if(s.x0>=10&&s.h>=c){
      const height=s.at
      s.at=(x,z)=>height(x,z)+offset
      s.h+=offset
      if(s.len){s.top+=offset;s.guard=true}
    }
  }
  for(const o of obstacles)if(o.x>=10&&o.y>=c)o.y+=offset
  fitGlassworks(east)
  room('North Gallery',c,-6,2.6,-14,-11)
  stair('Apothecary Approach',c,east.c,2.6,-12.5,8,-12.5,3,18)
  room('Stillroom Landing',east.c,8,10,-14,-11)
  room('Glass Promenade',k,-6,-1.5,-1.65,6)
  stair('Glass Promenade',k,k+offset/2,-1.5,2.175,1.2,2.175,7.65,9)
  room('Glass Promenade',k+offset/2,1.2,2.8,-1.65,6)
  stair('Glass Promenade',k+offset/2,east.k,2.8,2.175,5.5,2.175,7.65,9)
  room('Glass Promenade',east.k,5.5,10,-1.65,6)
  room('Cloud Garden',r,-6,-2.1,-1.65,6)
  stair('Orchard Steps',r,east.r,-2.1,2.175,3.3,2.175,7.65,18)
  room('Cloud Garden',east.r,3.3,10,-1.65,6)
  // The eastern opening beside the organ leads to the curved interval salon.
  room('Opera Foyer',c,bowX-bowR,bowX+bowR,bowZ-bowD,-14)
  Object.assign(decks.at(-1),{customFloor:true,contains:(x,z)=>
    Math.hypot(x-foyerTower.x,z-foyerTower.z)>foyerTower.r&&
    ((x-bowX)/(bowR-.12))**2+(Math.max(0,bowZ-z)/(bowD-.12))**2<=1})
  const eastJamb=bowX+bowR,entry=eastJamb-foyerDoor/2
  block(bowX-foyerDoor/2,c,-14,2*bowR-foyerDoor,.36)
  for(const s of [-1,1])block(entry+s*foyerDoor*.455,c,-14,.41,.48)
  // Circle the foyer and return along the banquette to the same entrance.
  const beforeMusic=route.findIndex(([x,z])=>x===-8.05&&z===-12.48)
  route.splice(beforeMusic,0,[entry,-12.48],[entry,-15.59],[-9.42,-17.42],[-12.5,-18.08],[-15.58,-17.42],
    [-16.87,-16.35],[-15.58,-15.91],[-9.42,-15.91],[entry,-15.59],[entry,-12.48])
}
export const stops=original.map(([name,x,z,y,A,P])=>{
  if(name==='Engine Stair')return [name,...stairStop]
  if(name==='North Gallery')return [name,-4.95,-12.18,c,1.57,.22]
  if(name==='Glass Promenade')return [name,-5.39,2.15,k,1.57,.21]
  if(name==='Cloud Garden')return [name,-5.2,4.24,r,1.09,.29]
  return [name,x,z,x>=10&&y>=c?y+offset:y,A,P]
})
stops.push(['Opera Foyer',-7.47,-15.87,c,-1.14,.18],['Stillroom Landing',9.2,-12.5,east.c,-1.57,-.36],
  ['Orchard Steps',4.07,3.29,east.r,-1.52,-.19])
stops.push(['Star Atlas',13.55,-10.53,east.g,Math.PI/2,.19],
  ['Glassworks',kiln.door,-13.17,kiln.y,-.53,-.04],
  ['Lens Gallery',lantern.x,-8.33,east.f,0,-.29],
  ['Lantern Room',lantern.x,-15.14,lantern.y,0,-.045])

