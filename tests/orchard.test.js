import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {orchard} from '../keep/orchard.js'
import {appleBed,crutch,wicket} from '../keep/apple-deck.js'
import {mainY,upperY} from '../keep/plan.js'
import {walkHeight,where} from '../keep/passages.js'
import {bench} from '../keep/studio.js'
import {fillPot} from '../keep/loam.js'

test('The orchard has a continuous upper-floor circuit clear of the trunk, crutch and rails',()=>{
  const deck=new T.Group()
  orchard(deck)
  deck.updateMatrixWorld()
  const downward=new T.Vector3(0,-1,0)
  const path=[[wicket.x,-3.96],[-1.03,-4.5],[-1.03,-6.69],[-3.89,-6.69],
    [-3.89,-5.16],[-3.44,-4.94],[-3.365,-4.63],[-3.13,-4.14],[wicket.x,-4.139]]
  for(let i=0;i<path.length;i++){
    const [x,z]=path[i],[u,v]=path[(i+1)%path.length]
    const steps=Math.ceil(Math.hypot(x-u,z-v)/.047)
    for(let j=0;j<steps;j++){
      const a=x+(u-x)*j/steps,d=z+(v-z)*j/steps
      assert.equal(walkHeight(a,d,upperY),upperY,[a,d].join())
      assert.equal(where(a,d,upperY),'orchard')
    }
    const ray=new T.Raycaster(new T.Vector3(x,upperY+1.087,z),downward,0,1.118)
    const surface=ray.intersectObject(deck)[0]
    assert.ok(surface&&Math.abs(surface.point.y-upperY)<.02,surface?.object.name)
  }
  for(const point of [[appleBed.x,appleBed.z],crutch,[-4,-4.45],[-2,-7.41],[-.44,-5.18],[-1.89,-3.6]]){
    assert.equal(walkHeight(...point,upperY),null)
  }
  assert.equal(walkHeight(wicket.x,-3.5,upperY),upperY)
  assert.equal(walkHeight(wicket.x,-3.5,mainY),null)
})

test('Potting mix has raised grit and non-radial grain shared by every pot',()=>{
  const row=new T.Group(),b=bench(row)
  for(const x of [0,.7,1.4])fillPot(b,x,.385,0,.23)
  b.end()
  assert.equal(row.children.length,1)
  const {geometry,material}=row.children[0]
  assert.equal(material.map,material.bumpMap)
  geometry.computeBoundingBox()
  assert.ok(geometry.boundingBox.max.y-geometry.boundingBox.min.y>.023)
  const {uv,normal}=geometry.attributes
  for(let i=0;i<normal.count;i++){
    assert.ok(Number.isFinite(uv.getX(i)+uv.getY(i)))
    assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(normal,i).length()-1)<1e-5)
  }
})
