import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {archMoss,mossGrain} from '../keep/arch-moss.js'
import {basin,grain,riverEdge} from '../keep/shore.js'
import {landmarks} from '../keep/circuit.js'
import {skerries} from '../keep/crags.js'
import {vistas} from '../keep/vistas.js'

test('Moss detail preserves the shared grain map used by water, grass and stone',()=>{
  const map=grain(),data=map.image.data,original=data.slice()
  mossGrain(map)
  let lo=255,hi=0
  for(let i=3;i<data.length;i+=4){
    hi=Math.max(hi,data[i])
    lo=Math.min(lo,data[i])
    original[i]=data[i]
  }
  assert.deepEqual(data,original)
  assert.ok(hi-lo>128)
  map.dispose()
})

test('Valley moss leaves bare stone and buildings visible and shares two bounded draws',()=>{
  const land=basin(),world=new T.Group(),rocks=[]
  const arch=skerries(new T.Group(),{},land,{tree(){}},null,rocks)
  const cull=archMoss(world,arch,{},land,rocks,true)
  for(const geometry of rocks){
    const {style,mossBed,position}=geometry.attributes
    let bare=0,covered=0
    for(let i=0;i<style.count;i++){
      const cover=mossBed.getX(i)
      if(style.getX(i)>0||position.getY(i)<0)assert.equal(cover,0)
      else if(cover>.55)covered++
      else bare++
    }
    if(bare+covered)assert.ok(covered>0&&bare>0)
  }
  const [beds,nap]=world.children.slice(-2).map(m=>m.geometry)
  const buffer=beds.attributes.root.data
  assert.equal(nap.attributes.root.data,buffer)
  cull(new T.Vector3(...vistas.pass[1]))
  assert.ok(beds.instanceCount>0&&beds.instanceCount<=3072)
  assert.ok(nap.instanceCount>0&&nap.instanceCount<=beds.instanceCount)
  const sample=()=>buffer.array.slice(0,beds.instanceCount*buffer.stride)
  const first=sample()
  cull(new T.Vector3(...vistas.basin[1]))
  assert.equal(beds.instanceCount+nap.instanceCount,0)
  cull(new T.Vector3(...vistas.pass[1]))
  assert.deepEqual(sample(),first)
})

test('Arch moss roots meet the rock, clear the route and regrow identically after a vista change',()=>{
  const land=basin(),world=new T.Group()
  const arch=skerries(new T.Group(),{},land,{tree(){}})
  const cull=archMoss(world,arch,{},land)
  const {style,mossBed}=arch.attributes
  assert.equal(mossBed.normalized,true)
  for(let i=0;i<mossBed.count;i++)if(style.getX(i)!==-2)assert.equal(mossBed.getX(i),0)

  const eye=new T.Vector3(...vistas.moss[1])
  const rock=new T.Mesh(arch,new T.MeshBasicMaterial({side:T.DoubleSide}))
  const point=new T.Vector3(),normal=new T.Vector3()
  const {x:fx,z:fz}=landmarks.waterfallBase
  cull(eye)
  const [shoots,...tiles]=world.children
  assert.ok(tiles.some(m=>m.visible))
  assert.ok(shoots.visible&&shoots.geometry.instanceCount>0)
  for(const {geometry} of world.children){
    const {root,axis}=geometry.attributes
    for(let i=0;i<geometry.instanceCount;i++){
      const {x,y,z}=point.fromBufferAttribute(root,i)
      normal.fromBufferAttribute(axis,i)
      assert.ok(Math.abs(normal.length()-1)<1e-5)
      assert.ok(y>=76||land.path(x,z).d>=26)
      assert.ok(y<=128||z>=fz+8||riverEdge(x,z)>=3)
      assert.ok(Math.abs(x-fx)>=26||z<=fz-14||z>=fz+35)
      if(i===0&&(geometry===shoots.geometry||geometry===tiles[0].geometry)){
        const ray=new T.Raycaster(point.clone().addScaledVector(normal,.012),normal.negate(),0,.03)
        assert.ok(ray.intersectObject(rock).some(hit=>hit.point.distanceTo(point)<.001))
      }
    }
  }
  const g=shoots.geometry,buffer=g.attributes.root.data
  const sample=()=>buffer.array.slice(0,g.instanceCount*buffer.stride)
  const before=sample()
  cull(new T.Vector3(...vistas.arch[1]))
  assert.equal(g.instanceCount,0)
  assert.ok(tiles.some(m=>m.visible))
  cull(new T.Vector3(...vistas.meadow[1]))
  assert.ok(world.children.every(m=>!m.visible))
  cull(eye)
  assert.deepEqual(sample(),before)
})
