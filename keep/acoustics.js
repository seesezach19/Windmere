import {ease} from './circuit.js'
import {decks,porch} from '../model/orrery/plan.js'
import {salon} from './grand-piano.js'

const deck=name=>decks.find(d=>d.name===name)
const music=deck('Music Salon')

// Bring the piano up by 5 dB against the outdoor ambience. Use the same
// doorway fade as the wind and water, leaving the salon at full strength.
export function pianoLevel(presence,shelter){
  const background=.14+.11*(1-shelter)
  return background+(1.16-background)*presence
}

// The listener rides in the same frame as the grand. Cross the threshold
// gradually from either gallery and let the sound carry up the open stair.
export function pianoPresence(view){
  if(!view)return 0
  const {x,z,height}=view
  const inset=Math.min(x-music.x0,music.x1-x,z-music.z0,music.z1-z)
  const floor=height-music.h
  const vertical=1-ease(.4,floor<0?3.6:8.4,Math.abs(floor))
  const distance=Math.hypot(x-salon.x,z-salon.z)
  return ease(-3.25,3.9,inset)*vertical*(1-.34*ease(3,11,distance))
}

// Follow the actual door spans. Keep references to the floors because the
// eastern tower and both its observatory arches rise during assembly.
function opening(name,edge,lo,hi){
  const floor=deck(name)
  const acrossX=edge[0]==='z'
  const a=lo??(acrossX?floor.x0:floor.z0)
  const b=hi??(acrossX?floor.x1:floor.z1)
  return {floor, distance(x,z,height){
    const u=acrossX?x:z, v=acrossX?z:x
    const jamb=Math.max(a-u,0,u-b)
    const depth=v-floor[edge]
    const rise=(height-floor.h)*1.6
    return depth*depth+jamb*jamb+rise*rise
  }}
}
const openings=[
  opening('Sunset Porch','x1',porch.z-1.2,porch.z+1.2),
  opening('Kitchen Terrace','x1'),
  opening('Clock Balcony','z0'),
  opening('Pilot’s Deck','x0'),
  opening('Rose Gallery','z0',-10.14,-6),
  opening('Stargazer’s Terrace','z0',11.1,14.1),
  opening('Stargazer’s Terrace','z0',18.4,21.4),
  opening('Garden Gate','x0',2.775,5.025)
]
const openAir=new Set([...openings.map(o=>o.floor.name),'Orchard Steps','Cloud Garden'])
export const shelteredRoom=name=>!!name&&!openAir.has(name)

// Sound travels a few metres into the room and clears the short balconies
// before the railing. Distance to the jambs keeps solid wall sections quiet.
export function acousticShelter(view,name){
  if(!view)return 0
  let nearest=Infinity
  for(const door of openings)nearest=Math.min(nearest,door.distance(view.x,view.z,view.height))
  const distance=Math.sqrt(nearest)
  return ease(-2,3.6,shelteredRoom(name)?distance:-distance)
}
