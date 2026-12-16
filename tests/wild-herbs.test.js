import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {herbs,wildHerb} from '../keep/wild-herbs.js'
import {meadows} from '../keep/flora.js'
import {frame} from '../keep/circuit.js'
import {basin} from '../keep/shore.js'

test('Field flowers and ferns have depth, rooted stems and valid leaf and petal surfaces',()=>{
  const triangle=new T.Triangle(),size=new T.Vector3()
  for(const [i,name] of herbs.entries()){
    const geometry=wildHerb(i)
    const {position,normal,pigment,petal}=geometry.attributes
    geometry.computeBoundingBox()
    geometry.boundingBox.getSize(size)
    assert.ok(geometry.boundingBox.min.y<.069,name)
    assert.ok(Math.min(size.x,size.y,size.z)>.5,name)
    assert.equal(position.count,pigment.count)
    assert.equal(petal.array.some(x=>x>0),name!=='Bracken')
    assert.ok(pigment.array.every(Number.isFinite))
    for(let j=0;j<geometry.index.count;j+=3){
      const k=geometry.index.getX(j)
      assert.ok(new T.Vector3().fromBufferAttribute(normal,k).length()>.98,name)
      triangle.a.fromBufferAttribute(position,k)
      triangle.b.fromBufferAttribute(position,geometry.index.getX(j+1))
      triangle.c.fromBufferAttribute(position,geometry.index.getX(j+2))
      assert.ok(triangle.getArea()>1e-6,name)
    }
  }
})

test('The flowerbeds grow outside both shoe tracks and skip reflections and distant views',()=>{
  const land=basin(),world=new T.Group(),plants=meadows(world,land,{},null)
  plants.finish()
  const p=frame(0),eye=new T.Vector3(p.x,p.y+12,p.z)
  plants.cull(eye,false)
  const beds=herbs.map(name=>world.getObjectByName(name))
  for(const {geometry:g} of beds){
    const {base}=g.attributes
    assert.ok(g.instanceCount>0)
    assert.ok(g.instanceCount<=base.count)
    for(let k=0;k<g.instanceCount;k++){
      const {d}=land.path(base.getX(k),base.getZ(k))
      assert.ok(d>3.34&&Math.abs(d-13.8)>2.2)
    }
  }
  plants.cull(eye,true)
  assert.ok(beds.every(mesh=>!mesh.visible&&mesh.geometry.instanceCount===0))
  plants.cull(new T.Vector3(0,2000,0),false)
  assert.ok(beds.every(mesh=>!mesh.visible))
})
