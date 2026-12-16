import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {cloudVolume,cloudEddies} from '../keep/clouds.js'
import {atmosphere} from '../keep/sky.js'

const volume=cloudVolume()
const {data,width,height,depth}=volume.image

function checkWrap(map,channels,vertical){
  const {data,width,height,depth}=map.image
  assert.equal(map.wrapS,T.RepeatWrapping)
  assert.equal(map.wrapT,T.RepeatWrapping)
  assert.equal(map.wrapR,vertical?T.RepeatWrapping:T.ClampToEdgeWrapping)
  assert.equal(map.minFilter,T.LinearFilter)
  assert.equal(map.magFilter,T.LinearFilter)
  const axes=[[1,width],[width,height]]
  if(vertical)axes.push([width*height,depth])
  for(const [stride,n] of axes){
    let sum=0,seam=0
    for(let i=0;i<data.length/channels;i++){
      const wraps=Math.floor(i/stride)%n===n-1
      const next=i+stride*(wraps?1-n:1)
      const delta=Math.abs(data[i*channels]-data[next*channels])
      sum+=delta
      if(wraps)seam+=delta
    }
    assert.ok(seam>0&&seam*n<1.55*sum)
  }
}

test('Cumulus wraps horizontally without a density seam at either tile edge',()=>{
  checkWrap(volume,4,false)
})

test('Empty space steps stay continuous beside small lobes and across the wind seam',()=>{
  // A metre per byte, rounded up to allow for byte quantisation.
  const cell=Math.ceil(1/(.00057*width))
  let largest=0
  for(let i=0;i<data.length;i+=4){
    const x=i/4%width,z=Math.floor(i/(4*width))%height
    const east=i+4*(x===width-1?1-width:1)
    const south=i+4*width*(z===height-1?1-height:1)
    const up=i+4*width*height
    largest=Math.max(largest,Math.abs(data[i]-data[east]),Math.abs(data[i]-data[south]),
      up<data.length?Math.abs(data[i]-data[up]):0)
  }
  assert.ok(largest<=cell,'Cloud distance jumps by '+largest+' m in one cell')
})

test('Rising cells have continuous detail across all three tile boundaries',()=>{
  checkWrap(cloudEddies(),1,true)
})

test('Banks have open sky, enclosed cores and translucent rims under all three lights',()=>{
  let occupied=0,centre=0,edge=0
  const dark=[0,0,0],bright=[0,0,0],different=[0,0,0]
  for(let i=0;i<data.length;i+=4){
    const heightIndex=Math.floor(i/(width*height*4))
    const d=data[i]-71
    if(heightIndex===0||heightIndex===depth-1)assert.ok(d>0)
    if(d>=0)continue
    occupied++
    if(d<-37)centre++
    if(d>-8)edge++
    for(let j=0;j<3;j++){
      if(d<-37)dark[j]+=data[i+1+j]
      if(d>-8)bright[j]+=data[i+1+j]
      if(Math.abs(data[i+j+1]-data[i+(j+1)%3+1])>55)different[j]++
    }
  }
  assert.ok(occupied>width*height*depth*.04&&occupied<width*height*depth*.35)
  for(let j=0;j<3;j++){
    assert.ok(bright[j]/edge>dark[j]/centre+40)
    assert.ok(different[j]>.1*occupied)
  }
})

test('The mobile sky keeps the same banks, lake eye and weather across reflection passes',()=>{
  const world=new T.Scene()
  const shared={lakeEye:{value:new T.Vector3()},weather:{value:new T.Vector4()},mirrorPass:{value:false}}
  const dome=atmosphere(world,shared,true)
  const {uniforms}=dome.material
  for(const key in shared)assert.equal(uniforms[key],shared[key])
  assert.deepEqual(uniforms.banks.value.image.data,data)
  let disposed=0
  for(const map of [uniforms.banks,uniforms.eddies])map.value.addEventListener('dispose',()=>disposed++)
  dome.material.dispose()
  dome.geometry.dispose()
  assert.equal(disposed,2)
})
