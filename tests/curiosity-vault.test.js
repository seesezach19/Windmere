import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {curiosityVault} from '../model/orrery/curiosity-vault.js'
import {stand} from '../model/orrery/plan.js'
import {stops} from '../model/orrery/stops.js'

const room=new Group(),animate=curiosityVault(room)

test('The moon moth stays visible from the vault viewpoint as the wings fold',()=>{
  const [,x,z,y]=stops.find(([title])=>title==='Curiosity Vault')
  const eye=new Vector3(x,y+1.65,z),moth=room.getObjectByName('Moth of the dreaming hours')
  const wings=moth.children.filter(o=>o.name==='Luna forewing')
  assert.equal(wings.length,2)
  for(const time of [0,1,2,3]){
    animate(time)
    room.updateMatrixWorld(true)
    for(const wing of wings){
      // Aim through the centre of each wing, well inside its silhouette.
      wing.geometry.computeBoundingBox()
      const point=wing.localToWorld(wing.geometry.boundingBox.getCenter(new Vector3()))
      const ray=new Raycaster(eye,point.sub(eye).normalize())
      const [hit]=ray.intersectObject(room)
      assert.equal(hit?.object.uuid,wing.uuid,'occluded by '+hit?.object.name)
    }
  }
})

test('The path beneath the loft lamp and fringe clears a standing visitor',()=>{
  room.updateMatrixWorld(true)
  const up=new Vector3(0,1,0)
  for(const [x,z] of [[12.49,1.83],[14.45,1.78],[15.75,3.25],[14.51,4.23],[17.51,3.61],[18.78,1.79]]){
    assert.equal(stand(x,z,0)?.name,'Curiosity Vault')
    const ray=new Raycaster(new Vector3(x,.04,z),up,0,2.06)
    assert.equal(ray.intersectObject(room).length,0,'overhang or furniture at '+[x,z])
  }
})

test('Vault detail stays finite and batched on the near interior pass',()=>{
  let batches=0,triangles=0
  room.traverse(o=>{
    if(!o.isMesh)return
    ++batches
    triangles+=o.geometry.index.count/3
    for(const attribute of Object.values(o.geometry.attributes))assert.ok(attribute.array.every(Number.isFinite),o.name)
  })
  assert.ok(batches<=55&&triangles<125000,`${batches} meshes / ${triangles} triangles`)
})
