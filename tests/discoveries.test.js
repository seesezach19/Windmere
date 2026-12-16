import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {basin} from '../keep/shore.js'
import {frame,makePath} from '../keep/circuit.js'
import {plot,potter,dyer,onFootpath} from '../keep/doorsteps.js'
import {discoveries} from '../keep/discoveries.js'

test('Valley discoveries meet the ground, clear the route and cull by camera',()=>{
  const land=basin()
  for(const mobile of [false,true]){
    const scene=new T.Group(),rocks=[]
    const update=discoveries(scene,land,{},mobile,rocks)
    const sites=scene.children.filter(m=>m.isMesh)
    assert.equal(sites.length,5)
    for(const site of sites){
      const g=site.geometry,p=g.attributes.position
      assert.ok(rocks.includes(g))
      for(const attr of Object.values(g.attributes)){
        assert.equal(attr.count,p.count)
        assert.ok(attr.array.every(Number.isFinite))
      }
      let low=Infinity,high=-Infinity
      for(let i=0;i<p.count;i++){
        const {y,d,q}=land.sample(p.getX(i),p.getZ(i))
        assert.ok(d>24&&q>0,site.name)
        low=Math.min(low,p.getY(i)-y)
        high=Math.max(high,p.getY(i)-y)
      }
      assert.ok(low<0&&high>2,site.name)
      update(0,frame(0),g.boundingSphere.center)
      assert.ok(site.visible)
      assert.ok(sites.some(other=>!other.visible))
    }
    const smoke=scene.getObjectByName('Hearth smoke')
    assert.ok(smoke.visible)
    update(10,frame(210),new T.Vector3(200,-1,-300))
    assert.equal(smoke.visible,false)
  }
})

test('Both approaches meet the road and preserve flowers at either side',()=>{
  const path=makePath()
  for(const site of [potter,dyer]){
    const {x,z,angle}=plot(...site),c=Math.cos(angle),h=Math.sin(angle)
    const place=(side,t)=>[x+side*c+t*h,z-side*h+t*c]
    let nearest=Infinity
    for(let t=4;t<40;t+=.5){
      let span=0
      for(let side=-4;side<=4;side+=.25){
        const p=place(side,t)
        if(!onFootpath(...p))continue
        nearest=Math.min(nearest,path(...p).d)
        assert.ok(Math.abs(side)<3)
        span+=.25
      }
      assert.ok(span>=1.5&&span<=3.5)
    }
    assert.ok(nearest<1)
    assert.equal(onFootpath(...place(0,-5)),false)
    assert.equal(onFootpath(...place(0,42)),false)
  }
})
