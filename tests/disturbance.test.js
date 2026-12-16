import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {frame,grade,lap,makePath,deck} from '../keep/circuit.js'
import {drive} from '../keep/drive.js'
import {disturbance} from '../keep/disturbance.js'

const path=makePath()
const land={sample(x,z){
  const {s}=path(x,z)
  return {s,y:grade(s),q:10}
}}
function setup(mobile=false){
  const world=new T.Group()
  const update=disturbance(world,land,{},mobile)
  const [effect]=world.children
  const tick=(t,s,eye)=>update(t,frame(s),eye??frame(s))
  return {effect,tick,g:effect.geometry}
}

test('Loose soil originates at the actual stepping shoe on slopes and around the lap seam',()=>{
  const {g,tick}=setup()
  const rig=new T.Group(),pose=drive(rig,2)
  const shoes=[]
  rig.traverse(o=>{if(o.name.endsWith(' shoe'))shoes.push(o)})
  const {foot,scatter,debris}=g.attributes
  for(const step of [0,1,2,3,114,378,923,1279,1280]){
    const s=step*lap.strideMeters/4,p=frame(s)
    tick(0,s)
    rig.position.set(p.x,p.y,p.z)
    rig.rotation.y=p.angle
    pose(s%(6*lap.strideMeters),p)
    rig.updateMatrixWorld()
    const kinds=new Set()
    for(let i=0;i<g.instanceCount;i++){
      if(Math.abs(foot.getW(i))>.00001)continue
      const centre=new T.Vector3().fromBufferAttribute(foot,i)
      assert.ok(shoes.some(shoe=>centre.distanceTo(shoe.getWorldPosition(new T.Vector3()))<.0001))
      assert.ok(scatter.getY(i)>2.24&&scatter.getY(i)<2.54)
      kinds.add(debris.getX(i))
    }
    assert.deepEqual(kinds,new Set([0,1,2]))
  }
})

test('A paused landing stays fixed, then expires in seconds even as walking speed changes',()=>{
  const {tick,g,effect}=setup(true)
  const {foot}=g.attributes
  tick(0,0)
  assert.ok(effect.visible)
  const marks=foot.data.array.slice(),version=foot.data.version
  tick(0,0)
  assert.equal(foot.data.version,version)
  assert.deepEqual(foot.data.array,marks)
  for(let i=1;i<=80;i++)tick(i*.05,i<=60?i*.32:19.2+(i-60)*.04)
  assert.ok(g.instanceCount>0&&g.instanceCount<=foot.count)
  assert.ok(foot.data.array.every(Number.isFinite))
  for(let i=0;i<g.instanceCount;i++)assert.ok(foot.getW(i)>4-2.1)
  tick(4,20,{x:800,y:70,z:800})
  assert.equal(effect.visible,false)
})

test('At the spillway only shoes still on land throw debris, even after a map jump',()=>{
  const {tick,g,effect}=setup()
  const {foot}=g.attributes
  tick(0,31)
  tick(0,300)
  assert.ok(effect.visible)
  for(let i=0;i<g.instanceCount;i++){
    const {s}=path(foot.getX(i),foot.getZ(i))
    assert.ok(s>259&&s<330)
    assert.equal(deck(s),0)
  }
  tick(0,355)
  assert.equal(g.instanceCount,0)
  assert.equal(effect.visible,false)
})
