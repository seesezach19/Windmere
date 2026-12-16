import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bakeValley,valleyLighting} from '../keep/relight.js'
import {daylight,presets} from '../keep/daylight.js'
import {cloudVolume} from '../keep/clouds.js'
import {frame} from '../keep/circuit.js'

function surface(y,style=0){
  const g=new T.PlaneGeometry(192,192,48,48).rotateX(-Math.PI/2).translate(0,y,0)
  const count=g.attributes.position.count
  g.setAttribute('style',new T.Float32BufferAttribute(new Float32Array(count*2).fill(style),2))
  return g
}

test('An overhang shades the house and still receives light reflected by the water below',()=>{
  const {sky,bounce,sample}=bakeValley(surface(-1),[surface(82)])
  const {width,data}=sky.image
  const at=h=>4*(width*width*h+(width+1)*width/2)
  assert.equal(data[at(12)],255)
  assert.ok(data[at(8)]<10)
  const low=at(1),high=at(6)
  assert.ok(bounce.image.data[low]>0)
  assert.ok(bounce.image.data[low]>bounce.image.data[high])
  assert.equal(bounce.image.data[low+1],0)
  assert.ok(bounce.image.data[at(11)+1]>100)
  // A low ceiling only shades the adjacent air, leaving open lake and
  // clear space above the rock free of contact occlusion.
  assert.equal(bounce.image.data[low+3],0)
  assert.equal(bounce.image.data[at(9)+3],128)
  assert.equal(bounce.image.data[at(11)+3],0)
  const ray=new T.Vector3(0,1,0)
  const below=sample({s:0,x:0,y:0,z:0,c:1,h:0},ray)
  assert.equal(below.sun,0)
  assert.ok(below.sky<.1)
  const clear=sample({s:1,x:200,y:0,z:200,c:1,h:0},ray)
  assert.equal(clear.sun,1)
  assert.ok(clear.sky>.99)
})

test('The cloud projection wraps around the bounce volume without replacing its top layer',()=>{
  const banks=cloudVolume()
  const {sky,bounce}=bakeValley(surface(2),[],banks)
  const {width:w,depth,data}=bounce.image
  const {width:n,data:cloud}=banks.image
  const border=(w-n)/2
  assert.equal(depth,sky.image.depth+1)
  assert.equal(n,128)
  assert.equal(border,16)
  for(let z=-1;z<=n;z++)for(let x=-1;x<=n;x++){
    const source=((z+n)%n*n+(x+n)%n)*4
    const target=((depth-1)*w*w+(border+z)*w+border+x)*4
    for(let j=0;j<3;j++){
      assert.equal(data[target+j],cloud[source+1+j])
      assert.equal(data[target-w*w*4+j],0)
    }
  }
  for(const texture of [sky,bounce,banks])texture.dispose()
})

test('Terrain depth is cached between stops and invalidated only by a new light direction',()=>{
  const field=daylight()
  const ground=surface(2)
  const previous=new T.WebGLRenderTarget(2,2)
  let target=previous,renders=0
  const renderer={
    capabilities:{maxTextureSize:3072},
    getRenderTarget:()=>target,setRenderTarget:t=>{target=t},
    render:(scene,camera)=>{
      assert.equal(scene.children[0].geometry,ground)
      assert.ok(camera.isOrthographicCamera)
      assert.equal(target.width,3072)
      assert.equal(target.depthTexture.compareFunction,T.LessEqualCompare)
      renders++
    }
  }
  const {prepare,update}=valleyLighting(renderer,field.uniforms,false)
  const sample=prepare(ground,[])
  const colour=field.uniforms.bounceField.value.image
  assert.ok(colour.data[4*(colour.width**2+colour.width*80+80)+2]>200)
  for(const preset of Object.values(presets)){
    for(let s=0;s<2304;s+=8){
      const {sunDir}=field.update(preset)
      update()
      const light=sample(frame(s),sunDir.value)
      for(const v of [light.sun,light.sky,...light.ground.toArray()])assert.ok(Number.isFinite(v)&&v>=0)
      assert.equal(target,previous)
    }
  }
  assert.equal(renders,3)
})
