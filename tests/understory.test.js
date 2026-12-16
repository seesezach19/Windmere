import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {meadows} from '../keep/flora.js'
import {understory,specimen,fernRange,stoneRange} from '../keep/understory.js'
import {herbs,reed} from '../keep/wild-herbs.js'
import {landmarks} from '../keep/circuit.js'
import {channel} from '../keep/hanging-island.js'
import {basin} from '../keep/shore.js'
import {skerries} from '../keep/crags.js'
import {vistas} from '../keep/vistas.js'

test('Simplified forest floor meshes keep atlas UVs and valid normal-map frames',()=>{
  for(const i of understory.keys()){
    const g=specimen(i)
    const {position,normal,tangent,uv}=g.attributes
    assert.ok(g.index.count/3<400)
    assert.ok(uv.array.every(v=>v>=-.001&&v<=1.001))
    for(let k=0;k<position.count;k++){
      const n=new T.Vector3().fromBufferAttribute(normal,k)
      const t=new T.Vector3().fromBufferAttribute(tangent,k)
      assert.ok(n.length()>.99&&t.length()>.99)
      assert.ok(Math.abs(n.dot(t))<.001)
    }
    const tri=new T.Triangle()
    for(let k=0;k<g.index.count;k+=3){
      tri.a.fromBufferAttribute(position,g.index.getX(k))
      tri.b.fromBufferAttribute(position,g.index.getX(k+1))
      tri.c.fromBufferAttribute(position,g.index.getX(k+2))
      assert.ok(tri.getArea()>1e-8)
    }
  }
})

test('Glade ferns and rocks clear the lane, use local detail and skip mirror passes',()=>{
  const land=basin(),world=new T.Group(),plants=meadows(world,land,{},null)
  plants.finish()
  const eye=new T.Vector3(...vistas.glade[1])
  plants.cull(eye,false)
  const glade=world.getObjectByName('Glade windfall'),pass=world.getObjectByName('Elderwood windfalls')
  assert.ok(glade.visible&&!pass.visible)
  for(const mesh of [glade,pass]){
    const {position,normal,uv}=mesh.geometry.attributes
    assert.ok(mesh.geometry.index.count/3<5500)
    assert.ok(uv.array.some(v=>v<0),'Broken ends have a separate grain')
    let low=Infinity,high=-Infinity
    for(let i=0;i<position.count;i++){
      const p=new T.Vector3().fromBufferAttribute(position,i)
      const {d,y}=land.sample(p.x,p.z)
      assert.ok(d>19,'Timber stays clear of both tracks')
      assert.ok(new T.Vector3().fromBufferAttribute(normal,i).length()>.99)
      low=Math.min(low,p.y-y)
      high=Math.max(high,p.y-y)
    }
    assert.ok(low<0&&high>1&&high<2,'Wood settles into turf with exposed branches')
  }
  const batches=understory.map(name=>world.getObjectByName(name))
  for(const [i,{geometry:g}] of batches.entries()){
    const {base}=g.attributes
    assert.ok(g.instanceCount>0&&g.instanceCount<=base.count)
    for(let j=0;j<g.instanceCount;j++){
      const p=new T.Vector3().fromBufferAttribute(base,j)
      assert.ok(eye.distanceTo(p)<(i<2?fernRange:stoneRange))
      const {d}=land.path(p.x,p.z)
      if(i<2)assert.ok(d>3.34&&Math.abs(d-13.8)>2.2)
      else assert.ok(d-base.getW(j)>19)
    }
  }
  plants.cull(eye,true)
  assert.ok(!glade.visible&&!pass.visible)
  assert.ok(batches.every(m=>!m.visible&&m.geometry.instanceCount===0))
  plants.cull(new T.Vector3(...vistas.pass[1]),false)
  assert.ok(pass.visible&&!glade.visible)
  plants.cull(new T.Vector3(0,900,0),false)
  assert.ok(batches.every(m=>!m.visible))
})

test('Cattails emerge from shallow water and continue around the west islet',()=>{
  const land=basin(),world=new T.Group(),plants=meadows(world,land,{},null)
  plants.finish()
  const eye=new T.Vector3(...vistas.shore[1])
  plants.cull(eye,false)
  const mesh=world.getObjectByName(reed)
  const {instanceCount,attributes:{base,normal}}=mesh.geometry
  assert.ok(normal.array.every(Number.isFinite))
  let bank=0,islet=0
  for(let i=0;i<instanceCount;i++){
    const y=base.getY(i),h=base.getW(i)
    assert.ok(y<.84&&y>-.95&&y+h*.74>0)
    if(base.getZ(i)>85)bank++
    else islet++
  }
  assert.ok(bank>10&&islet>10)
  plants.cull(eye,true)
  assert.ok(!mesh.visible)
})

test('Hanging meadows leave both island streams and Veil Falls open',()=>{
  const world=new T.Group(),land=basin(),shared={}
  const plants=meadows(world,land,shared,null)
  skerries(world,shared,land,plants)
  plants.finish()
  plants.cull(new T.Vector3(...vistas.blossom[1]),false)
  const banks=new Set()
  for(const name of ['Wind meadow','Bentgrass','Bellflowers and lupines',...herbs,...understory]){
    const g=world.getObjectByName(name).geometry,{base}=g.attributes
    for(let i=0;i<g.instanceCount;i++){
      const x=base.getX(i),z=base.getZ(i)
      if(base.getY(i)<125||z<landmarks.islandCenter.z+8)continue
      for(const fall of landmarks.twinFalls){
        if(z>fall.z-3)continue
        const [centre,,width]=channel(fall,z)
        const gap=Math.abs(x-centre)-width
        assert.ok(gap>1.45,name)
        if(gap<4)banks.add(fall)
      }
    }
  }
  assert.equal(banks.size,2)
  const fall=landmarks.waterfallBase
  plants.cull(new T.Vector3(fall.x,45,fall.z),false)
  for(const name of ['Wind meadow','Bentgrass','Bellflowers and lupines',...herbs,...understory]){
    const g=world.getObjectByName(name).geometry,{base}=g.attributes
    for(let i=0;i<g.instanceCount;i++){
      const x=base.getX(i),z=base.getZ(i)
      assert.ok(z<fall.z-11||z>fall.z+31||Math.abs(x-fall.x)>26,name)
    }
  }
})
