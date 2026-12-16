import * as T from 'three'
import { makeKit,group } from './craft.js'
import { makeRenderer } from './renderer.js'
import { atmosphere } from './atmosphere.js'
import { makeRoom } from './room.js'
import { createInterior } from './interior.js'
import { createMechanics } from './mechanics.js'
import { createMeadow } from './meadow.js'
import { wayside } from './wayside.js'
import { tower } from './tower.js'
import { stonework } from './masonry.js'
import { facade } from './facade.js'
import { gallery } from './gallery.js'
import { spires } from './spires.js'
import { controls } from './controls.js'

function start(){
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.048,650)
  const sky=atmosphere(scene)
  const display=makeRenderer(document.querySelector('canvas'),scene,camera,sky.sun,sky.noise)
  const kit=makeKit()
  const root=group(scene)
  const masonry=stonework()
  const room=makeRoom(root,kit,masonry)
  const furniture=group(root)
  const interior=createInterior(furniture,kit)
  const library=tower(root,kit,masonry)
  gallery(root,kit,masonry)
  facade(root,kit,masonry)
  const roofs=group(root)
  const smoke=spires(roofs,kit,masonry)
  const meadow=createMeadow(scene)
  const passingLights=wayside(scene,kit)
  const machine=createMechanics(scene,kit)
  const player=controls(camera,[...room.windows,...library.windows],[...room.colliders,...interior.colliders])
  let scale=1
  display.resize(scale)
  window.addEventListener('resize',()=>display.resize(scale))
  let t=0, distance=12, last=0
  function run(dt){
    t+=dt
    distance+=dt*player.speed()
    root.position.y=Math.cos(distance*Math.PI/1.5)*.026
    root.rotation.z=Math.sin(distance*Math.PI/3)*.006
    room.update(t,dt,distance)
    meadow.update(t,distance,dt)
    passingLights(t,distance)
    machine.update(t,distance,dt)
    player.update(t,distance,dt,root)
    const orbit=player.exterior(),upper=player.upstairs(),landing=player.gallery()
    sky.update(t,distance,orbit,upper)
    library.room.visible=orbit||upper||landing||camera.position.z< -3.2
    library.collection.visible=upper||landing||orbit
    roofs.visible=orbit||upper||landing||camera.position.z< -3.2
    furniture.visible=!upper||landing
    library.update(t,dt)
    if(roofs.visible)smoke(t)
    if(furniture.visible)interior.update(t,dt,camera)
  }
  run(0)
  // Always populate the cabin probe with the same furnishings, even for an upstairs start.
  const cabinVisible=furniture.visible
  furniture.visible=true
  display.reflect()
  furniture.visible=cabinVisible
  display.render()
  const loader=document.querySelector('#loader')
  loader.style.pointerEvents='none'
  loader.style.opacity=0
  setTimeout(()=>loader.remove(),580)
  const meter=import.meta.env.DEV&&new URLSearchParams(location.search).has('stats')?document.createElement('output'):null
  if(meter){
    meter.style.cssText='position:fixed;bottom:5px;left:8px;background:black;padding:3px;color:white;pointer-events:none'
    document.body.append(meter)
  }
  let samples=0,elapsed=0
  function frame(now){
    const raw=last ? (now-last)/1000 : 0
    last=now
    const dt=Math.max(0,Math.min(raw,.1))
    run(dt)
    if(raw>0&&raw<.25){
      elapsed+=raw
      samples++
      if(elapsed>2.5){
        const fps=samples/elapsed
        if(meter)meter.value=Math.round(fps)+' fps · '+Math.round(scale*100)+'% · '+display.renderer.info.memory.geometries+' geometries'
        const next=fps<37?Math.max(.7,scale-.1):fps>57?Math.min(1,scale+.05):scale
        if(Math.abs(next-scale)>.01)display.resize(scale=next)
        elapsed=samples=0
      }
    }
    meadow.reflect(display.renderer,scene,camera,t)
    display.render(t,distance)
  }
  document.addEventListener('visibilitychange',()=>{last=0})
  display.renderer.setAnimationLoop(frame)
}
requestAnimationFrame(()=>requestAnimationFrame(()=>{
  try{start()}catch(error){
    console.error(error)
    document.querySelector('#loader small').textContent='Unable to start. Check WebGL 2 and refresh.'
  }
}))
