import {Vector3} from 'three'

// Survey coordinates in metres. Orbiting does not change the route or move the castle.
export const vistas={
  meadow:['Bellflower Outlook',[41,104,451],[34,82,339],28],
  lake:['The Hanging Gardens',[38,48,181],[28,84,-180],205],
  basin:['Above the Valley',[-175,285,374],[88,105,-132],95],
  divide:['The Eastern Divide',[56,82,66],[464,119,-44],10],
  pass:['Elderwood Pass',[-362,79,-67],[-324,57,-171],10],
  spring:['Elderwood Spring',[-159,44,-84],[-243,27,-51],10],
  arch:['The Stone Arch',[-124.8,62,-37],[-132,86,-268],145],
  moss:['Mossy Ledge',[-98,57,-154],[-96,57.08,-153.65],.25],
  falls:['Veil Falls',[36,36,-22],[-17,74,-221],98],
  island:['Twin Falls',[156,44,134],[181,89,-145],146],
  temple:['Crescent Sanctuary',[189,175,-16],[183,173,-145],74],
  blossom:['Blossom Spring',[118,161,-88],[155,168,-147],8],
  glade:['Meadow Glade',[-30,30.25,353],[-53,34,371],10],
  oak:['The Old Oak',[-10,32.1,354],[-21.1,36,371.6],2],
  canopy:['Under the Canopy',[-24.05,36.21,361.2],[-23.43,36.38,361.49],.3],
  pine:['Spruce Tips',[-31,30.4,369.5],[-30.7,31.3,373],.5],
  shore:['Heron Shallows',[-297,3.1,117],[-263,4,42],3]
}
// A low tracking view keeps a planted foot and the recovering grass in
// frame. Unlike the lake overlooks, both coordinates are aboard the rig.
export const viewpoints={
  footsteps:['Giant Footsteps',[10,2.65,21.8],[17.3,1.08,13.6],2],
  ...vistas
}
export function toChassis(v,p){
  const x=v.x-p.x,z=v.z-p.z
  return v.set(x*p.c-z*p.h,v.y-p.y,x*p.h+z*p.c)
}
export function toLake(v,p){
  return v.set(p.x+v.x*p.c+v.z*p.h,p.y+v.y,p.z-v.x*p.h+v.z*p.c)
}
export function surveyCamera(camera,controls){
  let last=null,current=''
  const {minDistance,maxDistance}=controls
  const eye=new Vector3()
  return {
    get current(){return current},
    get anchored(){return !!current&&current!=='footsteps'},
    start(id,station){
      const [,position,target,near]=viewpoints[id]
      controls.maxDistance=656
      controls.minDistance=near
      const aim=new Vector3(...target)
      const offset=eye.set(...position).sub(aim)
      if(camera.aspect<1.24&&near>10){
        // Both overlooks face north. Pulling the island camera back
        // would put it in the grass and hide the plunge pools on phones.
        const extra=Math.min(.7,1.24/camera.aspect-1)
        if(id==='lake'){
          offset.multiplyScalar(1+extra*.29)
          offset.y+=extra*42
          // Pan towards the sanctuary without moving the camera into
          // the trees. Leave a margin around the east lip of the island.
          aim.x+=extra*52
          offset.x-=extra*52
        }else if(id==='island')offset.y+=extra*9
        else offset.multiplyScalar(1+extra)
      }
      current=id
      camera.position.copy(aim).add(offset)
      controls.target.copy(aim)
      if(this.anchored){
        toChassis(camera.position,station)
        toChassis(controls.target,station)
      }
      last=station
      controls.update()
    },
    follow(station){
      if(!this.anchored)return
      for(const v of [controls.target,camera.position])toChassis(toLake(v,last),station)
      last=station
    },
    stop(){
      current=''
      controls.minDistance=minDistance
      controls.maxDistance=maxDistance
    }
  }
}
