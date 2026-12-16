import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {wildlife} from '../keep/wildlife.js'
import {shoals} from '../keep/shoals.js'
import {frame,lap} from '../keep/circuit.js'
import {basin} from '../keep/shore.js'

const land=basin(),glade=new T.Vector3(-40.15,30.04,350.5)
test('Trout circle below the lake surface and clear of the surveyed shallows',()=>{
  const world=new T.Group(),update=shoals(world,land,{},false)
  const [trout]=world.children
  assert.equal(world.children.length,1)
  assert.ok(trout.material.transparent&&!trout.material.depthWrite)
  const p=new T.Vector3(),pose=new T.Matrix4(),axis=new T.Vector3()
  const views=[[-297,3.1,117],[220,6,100],[261,6,-60],[-88,6,221],[110,6,218],
    [-61,6,-216],[80,6,-201],[42,6,191]]
  for(const v of views){
    const eye=new T.Vector3(...v)
    for(let i=0;i<=120;i++){
      update(i*.25,frame(0),eye)
      assert.ok(trout.count>=9)
      for(let j=0;j<trout.count;j++){
        trout.getMatrixAt(j,pose)
        p.setFromMatrixPosition(pose)
        assert.ok(p.y<-.16&&land.sample(p.x,p.z).y<p.y-.45)
        assert.ok(pose.determinant()>.1)
        assert.ok(Math.abs(axis.setFromMatrixColumn(pose,0).normalize().y)<.54)
      }
    }
  }
  update(0,frame(0),glade)
  assert.equal(trout.visible,false)
})

function scene(mobile=false){
  const world=new T.Group()
  const shared={daylight:{value:1},weather:{value:new T.Vector4()}}
  const update=wildlife(world,land,shared,mobile)
  const deer=world.children.filter(o=>!o.isInstancedMesh)
  const [butterflies,martins]=world.children.filter(o=>o.isInstancedMesh)
  world.updateMatrixWorld()
  return {deer,butterflies,martins,shared,update}
}

test('All four hooves stand on the verge between the tread and boulder beds',()=>{
  const {deer}=scene(),p=new T.Vector3()
  for(const mesh of deer){
    const {x,z}=mesh.position,{d,q}=land.sample(x,z)
    assert.ok(d>17&&d<23&&q>3)
    const {position,bone,normal}=mesh.geometry.attributes
    assert.ok(normal.array.every(Number.isFinite))
    const quadrants=new Set()
    for(let i=0;i<position.count;i++){
      if(bone.getX(i)!==0||position.getY(i)>0)continue
      p.fromBufferAttribute(position,i)
      quadrants.add(Math.sign(p.x)+2*Math.sign(p.z))
      p.applyMatrix4(mesh.matrixWorld)
      assert.ok(Math.abs(land.sample(p.x,p.z).y-p.y)<.055)
    }
    assert.equal(quadrants.size,4)
  }
})

test('Stag lifts first, then the youngster, and both resume feeding after the pass',()=>{
  const {deer:[stag,,fawn],update}=scene()
  function nose(mesh){
    const {neck,head,poll,shoulder}=mesh.material.uniforms
    return new T.Vector3(.393,-.06,0).applyMatrix3(head.value)
      .add(poll.value.clone().applyMatrix3(neck.value)).add(shoulder.value).y
  }
  update(0,frame(2263),glade)
  assert.ok(nose(stag)>1.45&&nose(fawn)<.4)
  update(0,frame(0),glade)
  assert.ok(nose(stag)>1.45&&nose(fawn)>1.45)
  update(0,frame(110),glade)
  assert.ok(nose(stag)>.05&&nose(stag)<.32)
  assert.ok(nose(fawn)>.05&&nose(fawn)<.32)
})

test('Low flights cross the lap seam and stay within mobile and desktop batch capacities',()=>{
  for(const mobile of [true,false]){
    const {update,shared,butterflies,martins}=scene(mobile)
    update(0,frame(-.001),glade)
    const start=martins.instanceMatrix.array.slice()
    update(0,frame(.001),glade)
    assert.ok(start.every((n,i)=>Math.abs(n-martins.instanceMatrix.array[i])<.01))
    assert.ok(martins.geometry.attributes.flight.array.includes(1))
    for(let s=0;s<lap.distance;s+=12){
      const p=frame(s)
      update(s/3.2,p,new T.Vector3(p.x,p.y+5,p.z))
      for(const mesh of [butterflies,martins]){
        assert.ok(mesh.count<=mesh.instanceMatrix.count)
        assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      }
    }
    shared.weather.value.y=1
    update(2,frame(0),glade)
    assert.equal(butterflies.visible,false)
    shared.daylight.value=0
    update(2,frame(0),glade)
    assert.equal(martins.visible,false)
  }
})
