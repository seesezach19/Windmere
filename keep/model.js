import * as T from 'three'
import {group,tau} from './studio.js'
import {salon} from './solstice.js'
import {gardenMagic} from './bloom.js'
import {planetarium} from './sidereal.js'
import {libraryMagic,dreamChamber} from './reverie.js'
import {drive,stride as driveStride} from './drive.js'
import {manor} from './manor.js'
import {chamber} from './chamber.js'
import {carve,stairBore} from './apertures.js'
import {readingRoom} from './reading.js'
import {library} from './library.js'
import {domestic} from './domestic.js'
import {drawing} from './drawing.js'
import {herbarium} from './herbarium.js'
import {rugs} from './loom.js'
import {vaults} from './vaults.js'
import {spiral} from './plan.js'
import {stairTower} from './stairtower.js'
import {sunsetPorch} from './porch.js'
import {lookoutFace} from './lookout-face.js'
import {skyworks} from './skyworks.js'
import {heritage} from './heritage.js'
import {oriel} from './oriel.js'
import {foredeck} from './foredeck.js'
import {mill} from './mill.js'
import {orchard} from './orchard.js'
import {shoulders} from './shoulders.js'
import {aerie} from './aerie.js'

export const keepScale=2
export const stride=driveStride*keepScale, speed=stride/2.25
export const stepsPerLoop=6,loopDistance=stride*stepsPerLoop
export function buildKeep(){
  const model=new T.Group()
  model.name='The Wandering Keep'
  const machinery=drive(model,keepScale)
  // Room furnishings can attach to the moving manor directly in metres.
  const house=group(model,'Aerial manor')
  const shell=group(house,'Architecture')
  shell.scale.setScalar(keepScale)
  manor(group(shell,'Manor exterior'))
  const turnHeart=chamber(shell)
  // The pressure case rides on the house side of the hip bearings. Bore
  // through it, the chamber vault, the hull and both floor slabs together.
  shell.add(model.getObjectByName('Pressure vessels and transfer case'))
  carve(shell,[stairBore(spiral)])
  stairTower(shell)
  sunsetPorch(shell)
  shoulders(shell)
  const interior=group(shell,'Furnished rooms')
  vaults(interior)
  rugs(interior)
  readingRoom(interior)
  drawing(interior)
  herbarium(interior)
  const glass=shell.getObjectByName('Gimballed glasshouse')
  const spells=[heritage(shell),lookoutFace(shell),skyworks(shell),
    foredeck(shell),oriel(shell),mill(shell),orchard(shell),
    library(interior),domestic(interior),libraryMagic(interior),dreamChamber(interior),
    salon(interior),gardenMagic(interior),planetarium(interior)]
  const upperGalleries=aerie(shell)
  function pose(distance,path,seconds){
    const t=distance*tau/stride
    machinery(distance,path)
    turnHeart(distance/loopDistance)
    const phase=distance*tau/loopDistance
    for(const move of spells)move(phase,path,seconds)
    upperGalleries.pose(phase,path,seconds)
    // The sprung glazing lags each footfall, with the sill and floor fixed.
    glass.rotation.z=.009*Math.sin(t-.81)+.003*Math.sin(2*t)
    glass.rotation.x=.006*Math.cos(t-.79)
    house.rotation.z=.0056*Math.sin(t)
    house.rotation.x=.0045*Math.cos(t)
    house.position.y=.044*keepScale*Math.cos(t*2)
  }
  pose(0)
  return {model,house,pose,shell,upperGalleries}
}
