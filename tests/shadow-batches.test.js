import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bench} from '../keep/studio.js'
import {batchShadows} from '../keep/shadow-batches.js'

function surfaces(n){
  const group=new T.Group(),work=bench(group)
  for(let i=0;i<n;i++){
    const finish=new T.MeshStandardMaterial({name:'Finish '+i})
    work.box(finish,i*10,0,0,1,1,1)
  }
  work.end()
  return group
}

function vertices({index,drawRange,attributes}){
  const {start,count}=drawRange
  return Array.from(index.array.subarray(start,start+count),i=>attributes.position.getX(i))
}

test('Both shadow cameras draw one shared index buffer and restore each finish',()=>{
  const group=surfaces(3),[a,b,c]=group.children
  const before=group.children.map(o=>vertices(o.geometry))
  batchShadows(group)
  assert.equal(a.geometry.index,b.geometry.index)
  assert.equal(a.geometry.attributes.position,c.geometry.attributes.position)
  assert.ok(a.geometry.boundingSphere.containsPoint(new T.Vector3(20,0,0)))
  assert.deepEqual(group.children.filter(o=>o.castShadow),[a])
  for(let i=0;i<2;i++){
    a.onBeforeShadow()
    assert.deepEqual(vertices(a.geometry),before.flat())
    a.onAfterShadow()
    assert.deepEqual(group.children.map(o=>vertices(o.geometry)),before)
  }
})

test('Wind, motion, opacity, winding and shared geometry keep independent shadows',()=>{
  const group=surfaces(10)
  const [a,b,c,d,e,f,g,h]=group.children
  a.customDepthMaterial=new T.MeshDepthMaterial()
  b.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  c.position.y=1
  d.material.alphaTest=.45
  e.material.transparent=true
  f.material.side=T.DoubleSide
  g.geometry=h.geometry
  batchShadows(group)
  for(const o of [a,b,c,d,e,f,g,h]){
    assert.ok(o.castShadow)
    assert.equal(o.geometry.drawRange.count,Infinity)
  }
  assert.equal(group.children.filter(o=>o.castShadow).length,9)
})
