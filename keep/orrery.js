import * as T from 'three'
import {group,tau} from './studio.js'
import {stride as machineStride} from './drive.js'
import {floors} from '../model/orrery/joinery.js'
import {hall} from '../model/orrery/hall.js'
import {wings} from '../model/orrery/rooms.js'
import {tracery,steamOutlets} from '../model/collected/silhouette.js'
import {fit} from '../model/collected/layout.js'
import {design} from '../model/collected/crossings.js'
import {habits} from '../model/orrery/habits.js'
import {lower,ground} from '../model/orrery/rowan.js'
import {lamps} from '../model/orrery/lamplight.js'
import {pools,motes} from '../model/orrery/golden-hour.js'
import {gardenSurfaces} from '../model/orrery/roof-cherry.js'

export const hallHeight=-ground
const stride=machineStride*2
export const speed=stride/2.25,loopDistance=stride*6
// Steam is drawn in the original half-scale engine coordinates.
export const vents=steamOutlets.map(([x,y,z,r])=>({x:x/2,y:(y+hallHeight)/2,z:z/2,r:r/2}))

export function buildKeep(nature){
  const model=new T.Group()
  model.name='The Wandering Keep'
  const house=group(model,'Aerial manor')
  const shell=group(house,'Orrery House',0,hallHeight,0)
  const south=group(shell,'South walls'),roof=group(shell,'Roofs')
  const trim=group(shell,'Gables'),tick=[]
  // The raised east wing, new rooms and engine spiral must share a single
  // deck registry with both the joiner and the first-person controller.
  fit()
  floors(shell)
  hall(shell,south,roof,tick,design)
  // The traveller can work the kiln and lantern while the journey is paused.
  const instruments=[]
  let station
  wings(shell,south,roof,tick,{...design,station:()=>station,glassworks(root,b,top,_,...dims){
    design.glassworks(root,b,top,instruments,...dims)
  }})
  tracery(trim,tick,false)
  const gear={},hull=lower(tick,shell,gear,design)
  shell.add(hull)
  habits(shell,tick)
  if(nature)gardenSurfaces(shell,nature)
  const {engine,advance:drive}=gear
  model.add(engine)
  shell.traverse(o=>{if(o.material?.transparent)o.castShadow=false})
  const furnace=group(house,'Steam manifold')
  furnace.scale.setScalar(2)
  function pose(distance,path,seconds,clock=seconds,location=path){
    station=location
    drive(distance,path)
    const phase=distance*tau/stride
    house.rotation.z=.0056*Math.sin(phase)
    house.rotation.x=.0045*Math.cos(phase)
    house.position.y=.088*Math.cos(phase*2)
    for(const animate of tick)animate(seconds)
    for(const operate of instruments)operate(clock)
  }
  function cutaway(open){
    for(const g of [south,roof,trim,engine,hull,furnace])g.visible=!open
  }
  // Fine interior pieces are smaller than their window mullions from
  // the chase camera. Keep the architecture and instruments at all ranges.
  const smallRooms=new Set(['The travelling collection','Silk and porcelain','The wizard’s rooms',
    'Mantel assembly','Illuminated manuscript','maproom','vault','owlery','bath','Buttoned upholstery',
    'Velvet • turned feet and studded rolls','Household'])
  const details=[]
  shell.traverse(o=>{if(smallRooms.has(o.name))details.push(o)})
  let close=true
  function detail(aboard,distance){
    const full=aboard||distance<(close?63:56)
    if(full===close)return false
    close=full
    for(const part of details)part.visible=full
    return true
  }
  pose(0,null,0)
  return {model,house,shell,trim,pose,cutaway,furnace,detail}
}

export function houseLighting({shell,trim}){
  const glow=lamps(trim,design),dust=group(shell,'Dust in the window light')
  const light=pools(shell,design),float=motes(dust),eye={position:new T.Vector3()}
  let reset=true
  return {
    reset(){reset=true},
    update(camera,inside,t,dt){
      glow.visible=!inside
      dust.visible=inside
      if(inside)float(t)
      eye.position.copy(camera.position)
      eye.position.y-=hallHeight
      light(eye,inside,dt,reset,t)
      reset=false
    }
  }
}
