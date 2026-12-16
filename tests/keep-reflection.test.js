import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {drive} from '../keep/drive.js'
import {frame} from '../keep/circuit.js'
import {water} from '../keep/water.js'

test('The reflected keep follows suspension, planted feet and turns without duplicating the drive',()=>{
  const world=new T.Scene(),model=new T.Group(),house=new T.Group()
  house.name='Aerial manor'
  model.add(house)
  const stride=drive(model,2)
  // One broad wall, a tiny moulding and a face belonging to another
  // material sharing the shadow batch. Only the wall should survive.
  const wall=new T.BufferGeometry()
  wall.setAttribute('position',new T.Float32BufferAttribute([0,0,0,3,0,0,0,3,0,.01,0,0],3))
  wall.setIndex([0,2,1,0,1,2,0,3,2])
  wall.setDrawRange(3,6)
  const trim=new T.Mesh(wall,new T.MeshStandardMaterial({color:0x7e4130}))
  trim.position.set(4,31.1,8)
  house.add(trim)
  const shared={mirrorPass:{value:false},viewHeight:{value:720},solar:{value:new T.Vector3(0,1,0)},
    sunbreak:{value:0},weather:{value:new T.Vector4()}}
  const camera=new T.PerspectiveCamera()
  camera.position.set(18,11,66)
  let captures=0
  const renderer={setRenderTarget(){},render(scene){
    const proxy=scene.getObjectByName('Keep in the lake')
    assert.equal(proxy.visible,true)
    const shell=proxy.children[0],geo=shell.geometry
    assert.equal(geo.index.count,3)
    const actual=new T.Vector3().fromBufferAttribute(geo.attributes.position,0).applyMatrix4(shell.matrixWorld)
    assert.ok(actual.distanceTo(trim.getWorldPosition(new T.Vector3()))<1e-5)
    for(const part of proxy.children.slice(1)){
      const original=model.getObjectByName(part.name)
      assert.equal(part.geometry,original.geometry)
      const src=original.matrixWorld.elements
      assert.ok(part.matrixWorld.elements.every((v,i)=>Math.abs(src[i]-v)<1e-6))
    }
    assert.equal(proxy.children.filter(o=>o.name.endsWith(' shoe')).length,4)
    captures++
  }}
  const reflect=water(renderer,world,shared,{map:null},{cull(){}},false)
  for(const d of [42,363,1365,1961]){
    const p=frame(d)
    world.rotation.y=-p.angle
    world.position.set(-p.c*p.x+p.h*p.z,-p.y,-p.h*p.x-p.c*p.z)
    world.updateMatrixWorld()
    stride(d,p)
    house.rotation.z=.0056*Math.sin(d)
    house.position.y=.088*Math.cos(d)
    reflect(camera,p,false,model)
    assert.equal(world.getObjectByName('Keep in the lake').visible,false)
  }
  assert.equal(captures,4)
})
