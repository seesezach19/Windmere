import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {dapple} from '../keep/dapple.js'
import {forest} from '../keep/forest.js'
import {seed} from '../keep/studio.js'

test('Tree shadows stay anchored between updates and only render nearby casters',()=>{
  const shared={sunDir:{value:new T.Vector3(1,2,0).normalize()}}
  const original=new T.WebGLRenderTarget(2,2)
  let target=original,renders=0
  const update=dapple({
    getRenderTarget:()=>target,setRenderTarget:t=>{target=t},
    render(scene,sun){
      assert.equal(target.depthTexture,shared.groveDepth.value)
      assert.equal(target.width,2048)
      assert.ok(sun.isOrthographicCamera)
      const visible=scene.children.filter(m=>m.visible)
      assert.equal(visible.length,2)
      for(const {geometry,material} of visible){
        assert.equal(geometry.instanceCount,1)
        assert.ok(material.uniforms.leaves.value)
        assert.equal(material.uniforms.wind.value,0)
      }
      renders++
    }
  },shared,false)
  const grove=forest(new T.Group(),shared,seed(81))
  grove.tree(0,0,-50,21,4)
  grove.tree(10,0,-46,8,1)
  grove.tree(600,0,-46,12,1)
  grove.finish()
  const eye=new T.Vector3(),forward=new T.Vector3(0,0,-1)
  update(eye,forward)
  const first=shared.groveTransform.value.clone()
  assert.equal(target,original)
  assert.equal(renders,1)
  assert.ok(shared.groveFocus.value.clone().applyMatrix4(first).distanceTo(new T.Vector3(.5,.5,.5))<.004)
  eye.x+=4
  update(eye,forward)
  assert.equal(renders,1)
  assert.ok(first.equals(shared.groveTransform.value))
  eye.x+=12
  update(eye,forward)
  assert.equal(renders,2)
  assert.ok(!first.equals(shared.groveTransform.value))
  shared.sunDir.value.set(-.3,.85,0).normalize()
  update(eye,forward)
  assert.equal(renders,3)
  assert.equal(target,original)
})
