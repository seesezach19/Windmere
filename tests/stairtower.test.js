import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {stairTower} from '../keep/stairtower.js'
import {spiral} from '../keep/plan.js'

const stair=stairTower(new T.Group())
stair.updateMatrixWorld()
const {axis,half,levels}=spiral
const ray=new T.Raycaster(),tau=Math.PI*2
function polar(a,r,y){
  return new T.Vector3(spiral.x+Math.sin(a)*r,y,spiral.z+Math.cos(a)*r)
}
function clearStep(a,r,h){
  ray.set(polar(a,r,h+1.115),new T.Vector3(0,-1,0))
  ray.far=1.184
  const hit=ray.intersectObject(stair)[0]
  assert.ok(hit&&Math.abs(hit.point.y-h)<.058,'step or clearance at '+[a,r,h]+' hit '+hit?.object.name+' y '+hit?.point.y)
}
test('The spiral supports the full walking band from the engine to both decks',()=>{
  for(let i=0;i<levels.length;i++){
    for(const r of [.41,.647,.875]){
      for(let j=-4;j<=4;j++){
        const a=axis+j*half/4.1
        if(i===levels.length-1&&j===4){
          ray.set(polar(a,r,levels[i]+1.115),new T.Vector3(0,-1,0))
          const cap=ray.intersectObject(stair)[0]
          assert.ok(cap&&Math.abs(cap.point.y-levels[i]-.5)<.035,'missing upper landing handrail')
        }else clearStep(a,r,levels[i])
      }
      if(i+1===levels.length)continue
      for(let k=0;k<34;k++){
        const t=(k+.317)/34
        clearStep(axis+half+t*(tau-2*half),r,levels[i]+(levels[i+1]-levels[i])*t)
      }
    }
  }
})

test('Only the three actual doorways are open through the casing and guardrails',()=>{
  for(let i=0;i<levels.length;i++){
    for(const a of [axis-.4,axis,axis+.4]){
      ray.set(polar(a,.65,levels[i]+.51),new T.Vector3(Math.sin(a),0,Math.cos(a)))
      ray.far=.735
      const hit=ray.intersectObject(stair)[0]
      if(i===1)assert.ok(hit,'intermediate landing has an open wall')
      else assert.ok(!hit,'blocked doorway at '+[i,a]+' hit '+hit?.object.name)
    }
  }
  for(let i=0;i<20;i++){
    const a=axis+half+(i+.5)*(tau-2*half)/20
    ray.set(polar(a,.87,levels[3]+.492),new T.Vector3(Math.sin(a),0,Math.cos(a)))
    ray.far=.36
    assert.ok(ray.intersectObject(stair)[0],'gap in upper guardrail')
  }
  for(const piece of stair.children){
    const n=piece.geometry.attributes.normal,v=new T.Vector3()
    for(let i=0;i<n.count;i++)assert.ok(Math.abs(v.fromBufferAttribute(n,i).length()-1)<.001,piece.name)
  }
})
