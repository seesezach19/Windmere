import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3} from 'three'
import {bench} from '../keep/studio.js'
import {stops} from '../keep/circuit.js'
import {libraryWall} from '../model/orrery/library-wall.js'
import {atlas,panorama} from '../model/orrery/cartography.js'
import {pools} from '../model/orrery/golden-hour.js'
import {k} from '../model/orrery/plan.js'
import {bridgeRise,east} from '../model/collected/layout.js'

test('map wall faces the library and leaves the arched passage clear',()=>{
  const root=new Group(),b=bench(root)
  libraryWall(b)
  b.end()
  for(const art of [atlas,panorama]){
    const mesh=root.children.find(o=>o.material===art)
    assert.ok(mesh)
    assert.ok(mesh.geometry.attributes.normal.getX(0)<-.999)
  }
  for(const {geometry:g,material} of root.children){
    g.computeBoundingBox()
    assert.ok(g.boundingBox.max.x < -6.14 && g.boundingBox.min.x > -7)
    const p=g.attributes.position
    for(let i=0;i<g.index.count;i+=3){
      const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2)
      if(Math.min(p.getY(a),p.getY(b),p.getY(c))>2.36)continue
      const z=[p.getZ(a),p.getZ(b),p.getZ(c)]
      assert.ok(Math.max(...z)<2.8||Math.min(...z)>5.7,material.name+' blocks the library')
    }
  }
})

test('every road stop is marked in gold and red on the library chart',()=>{
  const {data,width}=atlas.map.image
  for(const stop of stops){
    const x=Math.round(567+stop.x*1.043),y=Math.round(333-stop.z*.771)
    const i=(y*width+x)*4
    assert.ok(data[i]-data[i+1]>60 && data[i+1]-data[i+2]>75,stop.name+' centre')
    assert.ok(data[i+16]-data[i+17]>95 && data[i+17]-data[i+18]<25,stop.name+' ring')
  }
})

test('bridge lighting clears both flights, fades out, and reuses seven lamps',()=>{
  const root=new Group(),update=pools(root,{bridgeRise,east})
  const eye={position:new Vector3(2,k+bridgeRise(2)+1.65,2.16)}
  update(eye,true,.016,true)
  const lamps=root.children.filter(l=>l.isPointLight)
  assert.equal(lamps.length,7)
  for(const x of [-1.5,2,5.5]){
    const lamp=lamps.find(l=>l.position.x===x&&l.position.z===2.16)
    const h=lamp.position.y-k-bridgeRise(x)
    assert.ok(h>2.8&&h<3.05&&lamp.intensity>0)
  }
  eye.position.set(900,900,900)
  const peak=Math.max(...lamps.map(l=>l.intensity))
  update(eye,true,.016,false)
  assert.ok(lamps.some(l=>l.intensity>0)&&lamps.every(l=>l.intensity<peak))
  update(eye,true,.016,true)
  assert.ok(lamps.every(l=>l.intensity===0))
  update(eye,false,.016,true)
  assert.ok(lamps.every(l=>l.intensity>0))
  assert.deepEqual(root.children,lamps)
})
