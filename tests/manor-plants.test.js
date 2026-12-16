import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bench} from '../keep/studio.js'
import {climbers} from '../keep/climbers.js'
import {windward} from '../keep/breezework.js'

test('The glasshouse and its outside troughs share a batch with different wind exposure',()=>{
  const house=new T.Group(),b=bench(house),garden=climbers()
  house.name='Glasshouse'
  for(const x of [1.83,2.448]){
    garden.leaf(x,.4,0,.1,.32,.06,.123,0x668f46,'ivy')
    garden.rose(x,.6,0,1.2,.089,0xee5662)
  }
  garden.raceme(t=>[2.448,.74-t*.63,0],1.6,35,[0xffe6ff,0xab6bff])
  garden.end(b)
  b.end()
  assert.equal(house.children.length,2)
  const update=windward(house,{wind:{value:.57}})
  update(3.7,{x:12,z:-7,c:1,h:0},.8,0,false)
  for(const mesh of house.children){
    const {position,flex,uv}=mesh.geometry.attributes
    let inner=0,outer=0
    for(let i=0;i<position.count;i++){
      const w=flex.getX(i)
      if(uv.getY(i)<.04)assert.equal(w,0)
      if(position.getX(i)<2.15)inner=Math.max(inner,w)
      else outer=Math.max(outer,w)
    }
    assert.equal(inner,0)
    assert.ok(outer>0,mesh.material.name+' remains windblown outdoors')
    const depth={...T.ShaderLib.depth,uniforms:{}}
    const colour={...T.ShaderLib.standard,uniforms:{}}
    mesh.material.onBeforeCompile(colour)
    mesh.customDepthMaterial.onBeforeCompile(depth)
    assert.equal(depth.uniforms.time,colour.uniforms.time)
    assert.equal(depth.uniforms.route,colour.uniforms.route)
    assert.equal(depth.uniforms.wind,colour.uniforms.wind)
    assert.equal(depth.uniforms.time.value,3.7)
    assert.match(colour.fragmentShader,/throughLeaf/)
    assert.doesNotMatch(depth.fragmentShader,/throughLeaf/)
  }
})
