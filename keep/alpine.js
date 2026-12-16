import * as T from 'three'
import {martins} from './martins.js'
import {wildlife} from './wildlife.js'
import {shoals} from './shoals.js'
import {moonray} from './moonray.js'
import {disturbance} from './disturbance.js'
import {discoveries} from './discoveries.js'
import {rainfall,valleyMist} from './squall.js'
import {grain,basin,terrain} from './shore.js'
import {meadows} from './flora.js'
import {treadMap} from './footprints.js'
import {skerries} from './crags.js'
import {archMoss,mossGrain} from './arch-moss.js'
import {water,cascades} from './water.js'
import {causeway} from './causeway.js'
import flowers from '../model/Landscape/Runtime/flowers.webp'

import {atmosphere,skyReflections} from './sky.js'
import {fireflies} from './fireflies.js'
import {dapple} from './dapple.js'
import {valleyLighting} from './relight.js'
import {natureMaps} from './nature-maps.js'
export async function alpine(world,renderer,sun,mobile,sky,entry){
  const manager=new T.LoadingManager()
  manager.onProgress=(_,loaded,total)=>entry?.progress(7+Math.floor(36*loaded/total),'Loading textures')
  const loader=new T.TextureLoader(manager)
  const [plants,nature]=await Promise.all([loader.loadAsync(flowers),natureMaps(loader,mobile)])
  await entry?.stage(44,'Shaping the valley')
  plants.colorSpace=T.SRGBColorSpace
  plants.anisotropy=mobile?2:4
  sky.grain={value:mossGrain(grain())}
  sky.rootContact={value:null}
  sky.lakeEye={value:new T.Vector3()}
  const sunlight=valleyLighting(renderer,sky,mobile)
  const shared={...sky,...nature,time:{value:0},mirrorPass:{value:false},viewHeight:{value:1}}
  const shadows=dapple(renderer,shared,mobile),forward=new T.Vector3()
  world.fog=new T.FogExp2(0x9dbfee,.00083)
  const dome=atmosphere(world,shared,mobile)
  const skies=skyReflections(renderer,dome)
  // Stone uses the same world-space sky as the house even when the
  // visitor is indoors and scene.environment has switched to room light.
  shared.rockSky={value:skies.day??null}
  const land=basin()
  const depths={value:null},prints=treadMap()
  const ground=terrain(world,land,shared,sun,depths)
  const pave=causeway(world,shared,land,sun)
  await entry?.stage(51,'Planting meadows')
  const lawn={...shared,...prints.uniforms,depths,lightMatrix:{value:sun.shadow.matrix}}
  const vegetation=meadows(world,land,shared,plants,{ground,lawn,mobile})
  const rocks=[]
  const arch=skerries(world,shared,land,vegetation,sun,rocks)
  const moss=archMoss(world,arch,shared,land,rocks,mobile)
  await entry?.stage(58,'Filling the lake')
  const settlements=discoveries(world,land,shared,mobile,rocks)
  const fauna=wildlife(world,land,shared,mobile)
  const fish=shoals(world,land,shared,mobile)
  const visitor=moonray(world,shared)
  const tracks=disturbance(world,land,shared,mobile)
  const houseLight=sunlight.prepare(ground,rocks,dome.material.uniforms.banks.value)
  vegetation.finish()
  cascades(world,shared)
  fireflies(world,land,shared)
  const reflect=water(renderer,world,shared,land,vegetation,mobile)
  const flight=martins(world,shared)
  valleyMist(world,shared,land)
  const eye=shared.lakeEye.value
  function journey(time,p,camera,inside,sheltered,panoramic,period,model){
    if(!world.visible)return
    shared.rockSky.value=skies[period]??null
    shared.time.value=time
    world.fog.color.copy(sky.horizonLight.value)
    shared.viewHeight.value=renderer.domElement.height
    // Inverse route frame keeps controls, walkable rooms, local shadows and
    // leg IK in metres aboard the same moving ship. Nothing wraps at a tile.
    world.rotation.y=-p.angle
    world.position.set(-p.c*p.x+p.h*p.z,-p.y,-p.h*p.x-p.c*p.z)
    world.updateMatrixWorld()
    camera.getWorldPosition(eye)
    world.worldToLocal(eye)
    if(!inside){
      const ground=land.sample(eye.x,eye.z).y
      const deck=!panoramic&&p.s>278&&p.s<428?17:0
      const height=Math.max(panoramic?1-p.y:.51,camera.position.y,Math.max(deck,ground)+2-p.y)
      // The detail and shadow passes must use the same eye as the final view.
      eye.y+=height-camera.position.y
      camera.position.y=height
    }
    flight(time)
    settlements(time,p,eye)
    fauna(time,p,eye)
    tracks(time,p,eye)
    fish(time,p,eye)
    visitor(time,eye)
    pave(eye)
    camera.getWorldDirection(forward)
    forward.applyAxisAngle(world.up,p.angle)
    sunlight.update()
    shadows(eye,forward)
    moss(eye)
    reflect(camera,p,sheltered,model)
    prints.update(p)
    vegetation.cull(eye,false,camera)
  }
  return {journey,skies,houseLight,nature,attachRain:house=>rainfall(world,shared,mobile,house)}
}
