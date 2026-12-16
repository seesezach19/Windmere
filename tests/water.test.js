import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {landmarks} from '../keep/circuit.js'
import {cascades,water} from '../keep/water.js'

test('The three surveyed springs split into jets and meet the lake inside their respective pools',()=>{
  const group=new T.Group()
  cascades(group,{})
  const [curtain,mist]=group.children
  const {position,flow}=curtain.geometry.attributes
  for(const obj of group.children)for(const attr of Object.values(obj.geometry.attributes))
    assert.ok(attr.array.every(Number.isFinite))
  assert.equal(mist.geometry.attributes.phase.count,mist.geometry.attributes.position.count)
  const {twinFalls,waterfallBase}=landmarks
  for(const outlet of [...twinFalls,waterfallBase]){
    const top=[],mid=[],base=[]
    for(let i=0;i<position.count;i++){
      const x=position.getX(i)-outlet.x,z=position.getZ(i)-outlet.z
      if(Math.abs(x)>(outlet===waterfallBase?40:14))continue
      if(flow.getW(i)<0){
        assert.ok(flow.getY(i)<.5)
        continue
      }
      if(flow.getY(i)===0&&Math.abs(z+9)<.01)top.push(x)
      if(flow.getY(i)===.5)mid.push(x)
      if(position.getY(i)<0&&z>0&&z<32)base.push(x)
    }
    assert.ok(top.length>30&&base.length===top.length)
    mid.sort((a,b)=>a-b)
    assert.ok(mid.some((x,i)=>i>0&&x-mid[i-1]>.23),'jets leave gaps')
  }
})

test('Paused clock, weather and shoreline camera changes immediately refresh the reflected pass',()=>{
  const world=new T.Group(),camera=new T.PerspectiveCamera(55,1.7,.12,3200)
  const shared={mirrorPass:{value:false},viewHeight:{value:720},solar:{value:new T.Vector3(0,1,0)},
    sunbreak:{value:0},weather:{value:new T.Vector4()}}
  let passes=0
  const renderer={setRenderTarget(){},render(scene){
    assert.ok(shared.mirrorPass.value)
    assert.equal(scene.children[0].visible,false)
    passes++
  }}
  const draw=water(renderer,world,shared,{map:null},{cull(){}},true)
  camera.position.set(0,4,0)
  const frame=()=>draw(camera,{s:10,y:0},false)
  frame()
  frame()
  const initial=passes
  frame()
  assert.equal(passes,initial)
  shared.solar.value.negate()
  frame()
  shared.weather.value.z=.93
  frame()
  camera.position.x+=1
  frame()
  assert.equal(passes,initial+3)
  assert.equal(world.children[0].visible,true)
  assert.equal(shared.mirrorPass.value,false)
  assert.equal(shared.viewHeight.value,720)
})
