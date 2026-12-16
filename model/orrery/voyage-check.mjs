import assert from 'node:assert/strict'
import * as T from 'three'
import {buildKeep,loopDistance,speed} from '../../keep/orrery.js'
import {destinations,voyager} from '../../keep/aboard.js'
import {frame,lap} from '../../keep/circuit.js'
import {stoneBridge} from '../../keep/stonebridge.js'

const {model,house,shell,pose,cutaway}=buildKeep()
const shoe=model.getObjectByName('Fore starboard shoe')
assert.ok(shoe)
assert.ok(Math.abs(speed*lap.seconds-lap.distance)<.001)
const engine=model.getObjectByName('Crystal chamber')
const relative=()=>house.worldToLocal(engine.getWorldPosition(new T.Vector3()))
const anchor=relative(),start=shoe.position.clone()
const box=new T.Box3().setFromObject(model,true)
for(const distance of [2,40,1260,2011]){
  pose(distance%loopDistance,frame(distance),distance/speed)
  assert.ok(relative().distanceTo(anchor)<1e-5)
  assert.ok(shoe.position.distanceTo(start)>.01)
}
cutaway(true);assert.equal(shell.getObjectByName('Gables').visible,false)
cutaway(false);assert.ok(shell.getObjectByName('Gables').visible)
for(const [,id] of destinations){
  const w=voyager(1,id)
  assert.ok(Number.isFinite(w.eye)&&w.title)
}
const seated=voyager(1,'gallery')
seated.sit(true);assert.ok(seated.seated)
seated.sit(true);assert.ok(!seated.seated)
for(const dt of [1/60,1/30,.16]){
  const w=voyager(1,'hall'),rooms=new Set()
  w.tour(true)
  for(let i=0;i<240/dt&&w.guided;i++){
    w.move(0,0,dt)
    rooms.add(w.title)
  }
  assert.ok(!w.guided&&rooms.has('Cloud Garden')&&rooms.has('Crystal Chamber')&&w.title==='Astrological Hall',w.title)
}
console.log('Moving hull, planted leg motion, porch seating, cutaway, '+destinations.length+' viewpoints and guided route passed.')

// Compare the entire new silhouette against the modeled intrados at
// one-metre intervals. Expand the hull to cover the suspension travel.
const done=Symbol(),points=[]
try{
  stoneBridge({surface(n,m,material,point){
    if(n!==180||m!==80)return
    for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
      const [x,y,z]=point(i/n,j/m)
      if(y<box.max.y+38)points.push([x,y,z])
    }
    throw done
  }})
}catch(error){if(error!==done)throw error}
assert.ok(points.length)
let margin=Infinity
box.expandByScalar(.6)
for(let i=1000;i<1570;i++){
  const {c,h,x,y,z}=frame(i)
  for(const [X,Y,Z] of points){
    const u=(X-x)*c-(Z-z)*h,v=(X-x)*h+(Z-z)*c
    margin=Math.min(margin,Math.max(u-box.max.x,box.min.x-u,Y-y-box.max.y,v-box.max.z,box.min.z-v))
  }
}
console.log('Stone Arch sampled clearance around expanded box',margin.toFixed(2),'m')
assert.ok(margin>0)
