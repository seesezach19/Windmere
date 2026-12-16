import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {cascades} from '../keep/water.js'
import {landmarks} from '../keep/circuit.js'

test('Every free jet has a closed cross section with depth when viewed from the tunnel',()=>{
  const scene=new Group()
  cascades(scene,{})
  const {attributes:{position,flow},index}=scene.children[0].geometry
  const rings=new Map()
  for(let i=0;i<position.count;i++)if(flow.getY(i)===.5)rings.set(i,new Set())
  for(let i=0;i<index.count;i+=3)for(let j=0;j<3;j++){
    const a=index.getX(i+j),b=index.getX(i+(j+1)%3)
    if(!rings.has(a)||!rings.has(b))continue
    rings.get(a).add(b)
    rings.get(b).add(a)
  }
  assert.ok(rings.size>0)
  for(const adjacent of rings.values())assert.equal(adjacent.size,2)
  while(rings.size){
    const start=rings.keys().next().value
    let i=start,area=0
    do{
      const next=[...rings.get(i)].find(k=>rings.has(k))??start
      area+=position.getX(i)*position.getZ(next)-position.getX(next)*position.getZ(i)
      rings.delete(i)
      i=next
    }while(i!==start)
    assert.ok(Math.abs(area)>.01,'jet flattened to a line')
  }
})

test('Splash particles originate at each plunge pool and on the intermediate Veil Falls ledge',()=>{
  const scene=new Group()
  cascades(scene,{})
  const {position,phase}=scene.children[1].geometry.attributes
  const outlets=[...landmarks.twinFalls,landmarks.waterfallBase]
  const clouds=[0,0,0,0]
  for(let i=0;i<position.count;i++){
    if(phase.getY(i)<=0||phase.getY(i)>=2)continue
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    const outlet=outlets.findIndex(p=>Math.abs(p.x-x)<(p===outlets[2]?40:14))
    assert.ok(outlet>=0)
    assert.ok(Math.hypot(phase.getZ(i),phase.getW(i))>0)
    if(y<1){
      assert.ok(z>outlets[outlet].z&&z<outlets[outlet].z+32)
      clouds[outlet]++
    }else{
      assert.equal(outlet,2)
      assert.ok(y>44&&y<77)
      clouds[3]++
    }
  }
  assert.ok(clouds.every(n=>n>0))
})
