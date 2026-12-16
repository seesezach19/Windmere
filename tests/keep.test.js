import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildKeep,stride,speed,keepScale,loopDistance} from '../keep/model.js'
import {spiral} from '../keep/plan.js'
import {walker} from '../keep/walk.js'
import {deckY,bearing} from '../keep/chamber.js'

const {model,house,pose}=buildKeep()
test('One fireplace serves the library and all seven enchantments follow the house',()=>{
  const flames=house.getObjectsByProperty('name','Hearth flames')
  const hearths=house.getObjectsByProperty('name','Carved chimneypiece')
  assert.equal(hearths.length,1)
  assert.ok(flames.length>0&&flames.every(layer=>layer.parent===hearths[0]))
  assert.equal(house.getObjectByName('Cooking fire'),undefined)
  const spells=['Suspended cauldron','The self-pouring tea service','Phase of the moon 5',
    'Flying volume 1','Crowned noon','Moon of the drawing room','The tree that lost the ground',
    'The model sun','The hour band']
  for(const name of spells){
    const item=house.getObjectByName(name)
    assert.ok(item,name)
    const local=distance=>{
      pose(distance)
      item.updateMatrix()
      return item.matrix.toArray()
    }
    const first=local(0),mid=local(loopDistance*.1875),last=local(loopDistance)
    assert.ok(first.some((v,i)=>Math.abs(v-mid[i])>.0001),name+' moves')
    assert.ok(first.every((v,i)=>Math.abs(v-last[i])<1e-6),name+' loops')
  }
  pose(0)
})

test('The doubled keep is measured in metres with a unit-scale interior parent',()=>{
  pose(0)
  const bounds=new T.Box3().setFromObject(model,true)
  const size=bounds.getSize(new T.Vector3())
  assert.ok(size.distanceTo(new T.Vector3(49.862,52.829,40.459))<.01)
  assert.ok(Math.abs(bounds.min.y)<1e-6)
  const parent=model.getObjectByName('Aerial manor')
  assert.ok(parent.getWorldScale(new T.Vector3()).distanceTo(new T.Vector3(1,1,1))<1e-6)
  assert.equal(stride,7.2)
})
test('New keep is self-contained with complete indexed surfaces',()=>{
  for(const name of ['Glasshouse','Astronomical lantern','Library spire','Royal standard','The sapphire heart','Hanging gardens']){
    assert.ok(model.getObjectByName(name),name)
  }
  const normal=new T.Vector3()
  const checked=new Set()
  model.traverse(o=>{
    if(!o.isMesh||checked.has(o.geometry))return
    checked.add(o.geometry)
    const g=o.geometry,attr=g.attributes
    assert.ok(g.index?.count>0&&g.index.count%3===0,o.name)
    assert.ok(g.index.array.every(i=>i<attr.position.count),o.name)
    for(const a of Object.values(attr))assert.ok(a.array.every(Number.isFinite),o.name)
    for(let i=0;i<attr.normal.count;i++){
      assert.ok(Math.abs(normal.fromBufferAttribute(attr.normal,i).length()-1)<.001,o.name)
    }
    if(o.material.map){
      assert.equal(attr.uv.count,attr.position.count)
      assert.ok(o.material.map.isDataTexture)
    }
  })
})

test('Close materials carry aligned relief and polish maps, with a distinct finish for paper',()=>{
  const materials=new Map()
  let count=0
  model.traverse(o=>{
    if(!o.isMesh)return
    const f=o.material
    materials.set(f.name,f)
    if(!f.normalMap)return
    count++
    assert.equal(f.map.colorSpace,T.SRGBColorSpace,f.name)
    assert.equal(f.roughnessMap,f.metalnessMap,f.name)
    for(const map of [f.normalMap,f.roughnessMap]){
      assert.ok(map?.isDataTexture,f.name)
      assert.equal(map.colorSpace,T.NoColorSpace,f.name)
      assert.equal(map.image.width,f.map.image.width)
      assert.equal(map.image.height,f.map.image.height)
      assert.equal(map.wrapS,T.RepeatWrapping)
      assert.equal(map.wrapT,T.RepeatWrapping)
    }
  })
  assert.ok(count>0)
  for(const name of ['Hand-cut limestone','Waxed oak','Bright gilding','Royal velvet','Midnight stair runner','Veined paving']){
    assert.ok(materials.get(name)?.normalMap,name)
  }
  assert.notEqual(materials.get('Vellum').map,materials.get('Oxblood leather').map)
})
test('A complete 2.25 second walk holds the loaded shoes still, then closes the loop',()=>{
  assert.equal(stride/speed,2.25)
  pose(0)
  model.updateMatrixWorld()
  const initial=new Map(),feet=[]
  model.traverse(o=>{
    initial.set(o,o.matrixWorld.clone())
    if(o.name.endsWith(' shoe'))feet.push(o)
  })
  assert.equal(feet.length,4)
  const held=new Map()
  for(let i=0;i<=216;i++){
    const d=stride*i/216
    pose(d)
    model.updateMatrixWorld()
    let contact=0
    for(const foot of feet){
      const p=foot.getWorldPosition(new T.Vector3())
      p.x+=d
      if(p.y>1e-9){held.delete(foot);continue}
      contact++
      if(held.has(foot))assert.ok(held.get(foot).distanceTo(p)<1e-5)
      held.set(foot,p)
    }
    assert.ok(contact>=3)
  }
  for(const foot of feet)assert.ok(foot.matrixWorld.elements.every((v,k)=>Math.abs(v-initial.get(foot).elements[k])<1e-6))
  pose(loopDistance)
  model.updateMatrixWorld()
  for(const [o,mat] of initial){
    assert.ok(o.matrixWorld.elements.every((v,k)=>Math.abs(v-mat.elements[k])<1e-6),o.name)
  }
})

test('The chamber follows the house and the slower sapphire and shards loop every six strides',()=>{
  const room=model.getObjectByName('Crystal chamber')
  const heart=room.getObjectByName('The sapphire heart')
  const shards=room.getObjectByName('Floating shards')
  assert.equal(shards.children.length,13)
  assert.equal(loopDistance/speed,13.5)
  pose(0)
  const initial=shards.children[0].position.clone()
  pose(stride)
  assert.ok(shards.children[0].position.distanceTo(initial)>.35)
  assert.ok(Math.abs(heart.rotation.y-Math.PI/3)<1e-6)
  for(let i=0;i<36;i++){
    pose(i*loopDistance/36)
    model.updateMatrixWorld()
    const local=house.matrixWorld.clone().invert().multiply(room.matrixWorld)
    assert.ok(local.elements.every((v,k)=>Math.abs(v-(k===15?1:k%5?0:keepScale))<1e-6))
    for(const shard of shards.children)assert.ok(shard.position.length()+shard.scale.x*1.04<.9)
  }
})

test('The chamber encloses the walking path except at the open stair portal',()=>{
  pose(0)
  model.updateMatrixWorld()
  const room=model.getObjectByName('Crystal chamber')
  const {inner,outer,eye}=walker(keepScale)
  const ray=new T.Raycaster()
  const down=new T.Vector3(0,-1,0).transformDirection(house.matrixWorld),up=down.clone().negate()
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30
    const radial=new T.Vector3(Math.sin(a),0,Math.cos(a))
    const atStair=Math.cos(a-spiral.axis)<-.916
    for(const r of [inner,atStair?1.86*keepScale:outer]){
      const origin=house.localToWorld(radial.clone().multiplyScalar(r).setY(eye))
      ray.set(origin,down)
      const floor=ray.intersectObject(room)[0]
      assert.ok(floor&&Math.abs(house.worldToLocal(floor.point).y-deckY*keepScale)<.055,'level walking surface')
      ray.set(origin,up)
      assert.ok(ray.intersectObject(room)[0]?.distance>1.4,'clear headroom and solid vault')
    }
    if(atStair)continue // The spiral's casing closes this sector. Its entrance is tested separately.
    ray.set(house.localToWorld(radial.clone().multiplyScalar(outer).setY(eye)),radial.transformDirection(house.matrixWorld))
    const side=ray.intersectObject(room)[0]
    assert.ok(side&&side.distance>.2&&side.distance<1.5,'wall or pane closes each other bay')
  }
})

test('Walking can circle the sapphire, slide along the rail and return to the entrance',()=>{
  const {view,inner,outer,move,look,reset}=walker(keepScale)
  const initial={...view},radius=()=>Math.hypot(view.x,view.z)
  for(let i=0;i<100;i++)move(0,1,1/60)
  assert.ok(Math.abs(radius()-inner)<1e-6)
  const n=240
  for(let i=0;i<n;i++){
    look(2*Math.PI/n,0)
    move(1,0,inner*Math.tan(2*Math.PI/n)/2.32)
    assert.ok(radius()>=inner-1e-6&&radius()<=outer+1e-6)
    if(i===119)assert.ok(view.z<-inner*.85)
  }
  assert.ok(Math.abs(Math.atan2(view.x,view.z)-bearing)<.02)
  for(let i=0;i<100;i++)move(0,-1,1/60)
  assert.ok(Math.abs(radius()-outer)<1e-6)
  look(4,10)
  assert.ok(view.pitch<Math.PI/2)
  reset()
  assert.deepEqual(view,initial)
})
