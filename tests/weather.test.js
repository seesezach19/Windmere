import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {forecast} from '../keep/weather.js'
import {martins} from '../keep/martins.js'
import {refractorAngle,tubeReach} from '../keep/sidereal.js'
import {walkHeight} from '../keep/passages.js'
import {skyY} from '../keep/plan.js'
import {landmarks} from '../keep/circuit.js'
import {grain} from '../keep/shore.js'

test('Cloud turbulence tiles across both axes at the same contrast as adjacent texels',()=>{
  const texture=grain(),{data,width,height}=texture.image
  for(const horizontal of [true,false]){
    let edge=0,all=0
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=x+y*width
      const j=horizontal?(x+1)%width+y*width:x+((y+1)%height)*width
      const contrast=Math.abs(data[4*i]-data[4*j])
      all+=contrast
      if(j<i)edge+=contrast
    }
    assert.ok(all>width*height)
    assert.ok(edge*(horizontal?width:height)<1.6*all)
  }
  texture.dispose()
})

test('Weather crosses a complete front with a sun shower, then clears smoothly',()=>{
  let rain=0,sun=0,peak=0,previous=forecast(0)
  for(let i=1;i<=7200;i++){
    const f=forecast(i/10)
    if(f.rain>.3)rain++
    if(f.rain>0&&f.breaks>.61)sun++
    for(const [key,value] of Object.entries(f)){
      assert.ok(Number.isFinite(value)&&value>=0&&value<=1,key)
      assert.ok(Math.abs(previous[key]-value)<.05,key)
    }
    peak=Math.max(peak,f.wind)
    previous=f
  }
  assert.ok(rain>450&&rain<1700)
  assert.ok(sun>20&&peak>.87)
  assert.equal(forecast(51,'rain').rain,1)
  assert.equal(forecast(51,'break').breaks,1)
  assert.equal(forecast(51,'sun').rain,0)
  assert.equal(forecast(51,'mist').veil,1)
})

test('Seeking a take advances bird tracks and wingbeats even with weather held still',()=>{
  const world=new T.Group(),weather={value:new T.Vector4(.4,0,.05,0)}
  const fly=martins(world,{daylight:{value:1},weather})
  const birds=world.children[0],matrix=new T.Matrix4()
  const sample=t=>{
    fly(t)
    assert.equal(birds.material.uniforms.flightTime.value,t)
    assert.equal(weather.value.w,0)
    birds.getMatrixAt(0,matrix)
    return new T.Vector3().setFromMatrixPosition(matrix)
  }
  const start=sample(-.5)
  const distance=start.distanceTo(sample(.5))
  assert.ok(distance>10&&distance<24)
  assert.ok(sample(-.5).equals(start))
  const {position,wing}=birds.geometry.attributes
  for(let i=0;i<position.count;i++){
    if(position.getX(i)<-.6)assert.equal(wing.getX(i),0)
    if(Math.abs(position.getZ(i))>1)assert.equal(wing.getX(i),1)
  }
})

test('Flocks circle the island and fly through the arch opening above the keep',()=>{
  const world=new T.Group(),daylight={value:1},pose=martins(world,{daylight})
  const birds=world.children[0],mat=new T.Matrix4(),p=new T.Vector3()
  const arch=landmarks.archOpening,garden=landmarks.islandCenter
  let arc=0,under=0
  for(let t=0;t<95;t+=.3){
    pose(t)
    for(let i=0;i<birds.count;i++){
      birds.getMatrixAt(i,mat)
      p.setFromMatrixPosition(mat)
      assert.ok(p.y>0&&Number.isFinite(p.x+p.z))
      if(Math.hypot(p.x-arch.x,p.z-arch.z)<24&&p.y>69&&p.y<103)under++
      if(i===12)arc|=1<<((p.x>garden.x?1:0)+(p.z>garden.z?2:0))
    }
  }
  assert.equal(arc,15)
  assert.ok(under>18)
  daylight.value=0
  pose(0)
  assert.equal(birds.visible,false)
})

test('Refractor clears every part of the sky balcony and sights through the open bay',()=>{
  const reach=.815+(tubeReach+.05)*Math.cos(refractorAngle)+.24*Math.sin(refractorAngle)
  assert.ok(reach<2.15)
  assert.ok(refractorAngle>.4)
  const y=r=>1.314+(r-.815)*Math.tan(refractorAngle)
  assert.ok(y(2.114)<2.14&&y(2.89)<2.27)
  for(let i=0;i<720;i++){
    const a=i*Math.PI/360
    for(const r of [2.47,2.62,2.78]){
      assert.equal(walkHeight(1.67+Math.sin(a)*r,-1.92+Math.cos(a)*r,skyY),skyY)
    }
  }
})
