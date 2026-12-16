import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bench,seed} from '../keep/studio.js'
import {floweringPot,fernPot,windowFlowers} from '../keep/house-plants.js'
import {windward} from '../keep/breezework.js'
import {boundBook} from '../keep/library.js'

function make(name,build){
  const root=new T.Group(),b=bench(root)
  root.name=name
  build(b)
  b.end()
  for(const {geometry,material} of root.children){
    const {position,normal,uv}=geometry.attributes
    assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite))
    if(material.map)assert.ok(uv.count===position.count&&uv.array.every(Number.isFinite))
    assert.ok(geometry.index.array.every(i=>i<position.count))
  }
  return root
}
const faces=root=>root.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0)
const named=(root,name)=>root.children.find(o=>o.material.name===name)
test('Room bouquets stay within the window reveal and sit in open glazed vessels',()=>{
  const radius=.52,x=-9.2,z=6.2
  const root=make('Daylit galleries',b=>floweringPot(b,x,0,z,radius))
  const pot=new T.Box3().setFromObject(named(root,'Hand-painted slipware'))
  const soil=new T.Box3().setFromObject(named(root,'Potting loam'))
  assert.equal(pot.min.y,0)
  assert.ok(pot.containsBox(soil)&&soil.min.y>pot.max.y*.83)
  windward(root,{wind:{value:.8}})
  for(const name of ['Wisteria • leaflets','Climbing roses and racemes']){
    const {position,flex}=named(root,name).geometry.attributes
    assert.ok(position.count>1000&&flex.array.every(w=>w===0))
    for(let i=0;i<position.count;i++){
      assert.ok(Math.hypot(position.getX(i)-x,position.getZ(i)-z)<radius*1.37)
      assert.ok(position.getZ(i)<6.92)
    }
  }
  assert.ok(faces(root)<8000)
})
test('Floor and hanging ferns keep the same furnishing seed progression and share batches',()=>{
  const rng=seed(734),other=seed(734)
  const root=make('The travelling collection',b=>{
    fernPot(b,-2,0,0,.4,0,rng)
    fernPot(b,2,3,0,.38,5,rng)
  })
  for(let i=0;i<72;i++)other()
  assert.equal(rng(),other())
  const bounds=new T.Box3().setFromObject(root)
  assert.equal(bounds.min.y,0)
  assert.ok(Math.abs(bounds.max.y-5)<.001)
  const leaves=named(root,'Wisteria • leaflets').geometry.attributes.position
  let trailing=false
  for(let i=0;i<leaves.count;i++)if(leaves.getX(i)>0&&leaves.getY(i)<2.8)trailing=true
  assert.ok(trailing)
  assert.ok(root.children.length<=7&&faces(root)<12000)
})
test('Gallery trough foliage remains between the window and the walking lane',()=>{
  for(const x of [-4.64,-1.78,.998]){
    const root=make('Daylit galleries',b=>windowFlowers(b,x,12.615,-13.53,1.86,.309,.48))
    const p=new T.Box3().setFromObject(root)
    assert.ok(p.min.z>-13.91&&p.max.z<-13.15)
    assert.ok(p.min.y<12.615&&p.max.y<13.25)
  }
})
test('Matched editions sit flush on the shelf and share the binding atlas',()=>{
  const root=make('Bookcase',b=>{
    for(let i=0;i<48;i++)boundBook(b,i*.1,1,.3,.092,.32,.18,i)
  })
  const p=new T.Box3().setFromObject(root)
  assert.ok(Math.abs(p.max.z-.3)<.001&&p.min.y===1)
  const {uv}=named(root,'Tooled bindings').geometry.attributes
  const tiles=new Set()
  for(let i=0;i<uv.count;i++)tiles.add(Math.floor(uv.getX(i)*8)+8*Math.floor(uv.getY(i)*6))
  assert.equal(tiles.size,48)
  assert.equal(root.children.length,2)
  assert.ok(faces(root)<=16*48)
})
