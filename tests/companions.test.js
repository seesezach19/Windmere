import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {library} from '../keep/library.js'
import {domestic} from '../keep/domestic.js'
import {owlery} from '../keep/owlery.js'
import {upperY} from '../keep/plan.js'
import {walkHeight} from '../keep/passages.js'

const rooms=new T.Group()
const flame=library(rooms),nap=domestic(rooms)
test('The felt brim and its binding clear the quilted leather bench',()=>{
  const room=rooms.getObjectByName('Sleeping chamber')
  const heights=(material,accept)=>{
    const mesh=room.children.find(o=>o.material?.name===material)
    const p=mesh.geometry.attributes.position,ys=[]
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
      if(accept(x,y,z))ys.push(y)
    }
    assert.ok(ys.length>100,material)
    return ys
  }
  // Measure the actual surfaces in chamber space, excluding the hatband
  // and the shawl on the other side of the cushion.
  const seat=heights('Oxblood leather',(x,y,z)=>x>-3.04&&x<-2.09&&z>1.09&&z<1.45&&y>.30&&y<.35)
  const onHat=(x,y,z)=>x>-2.6&&x<-2.09&&z>1.03&&z<1.51&&y>.26&&y<.41
  const top=Math.max(...seat)
  for(const mat of ['Dyers woad','Carved walnut']){
    const gap=Math.min(...heights(mat,onHat))-top
    assert.ok(gap>.001&&gap<.012,mat+' gap '+gap)
  }
})
test('All three owls have a continuous coat and a separate blink',()=>{
  const roost=new T.Group(),animate=owlery(roost)
  for(const name of ['Thimble the postmaster','Barley','Anise']){
    const bird=roost.getObjectByName(name)
    const head=bird.getObjectByName(name+' • listening')
    const eyes=bird.getObjectByName(name+' • blink')
    animate(0)
    const pose=head.rotation.y
    animate(2.31)
    assert.notEqual(head.rotation.y,pose)
    assert.ok(eyes.scale.y>0&&eyes.scale.y<=1)
    const normal=new T.Vector3()
    bird.traverse(mesh=>{
      if(!mesh.isMesh)return
      const {position,normal:n}=mesh.geometry.attributes
      assert.ok(position.array.every(Number.isFinite))
      for(let i=0;i<n.count;i++)assert.ok(Math.abs(normal.fromBufferAttribute(n,i).length()-1)<.001,mesh.name)
    })
  }
})
function pose(phase){
  flame(phase)
  nap(phase)
  rooms.updateMatrixWorld()
}

test('The portrait positions are walkable and the tabby can see the visitor',()=>{
  assert.equal(walkHeight(1.41,1.924,upperY),upperY)
  const name='Jade eye',x=-3.22,z=.765
  assert.equal(walkHeight(x,z,upperY),upperY)
  const origin=new T.Vector3(x,upperY+.825,z)
  const eyes=rooms.getObjectsByProperty('name',name)
  assert.equal(eyes.length,2)
  pose(0)
  for(const eye of eyes){
    const toEye=eye.getWorldPosition(new T.Vector3()).sub(origin)
    const distance=toEye.length()
    const ray=new T.Raycaster(origin,toEye.normalize(),0,distance+.025)
    const [hit]=ray.intersectObject(rooms)
    assert.ok(hit?.object.parent===eye,name+' occluded by '+hit?.object?.name)
  }
})

test('The breathing flank stays behind both cheeks and the moving ear roots',()=>{
  const head=rooms.getObjectByName('Marmalade')
  const body=rooms.getObjectByName('A slow purr').children.find(o=>o.material?.name==='Marmalade tabby')
  const p=body.geometry.attributes.position,point=new T.Vector3()
  // Include the guard hairs, not only the skin. Work in head coordinates
  // so a lowered and a lifted chin are checked against the same profile.
  for(let i=0;i<=48;i++){
    pose(Math.PI*i/24)
    const toHead=head.matrixWorld.clone().invert().multiply(body.matrixWorld)
    let cheek=-Infinity,ear=-Infinity
    for(let j=0;j<p.count;j++){
      const {x,y,z}=point.fromBufferAttribute(p,j).applyMatrix4(toHead)
      if(Math.abs(x)<.078&&y>=-.04&&y<.066)cheek=Math.max(cheek,z)
      if(Math.abs(x)<.088&&y>=.033&&y<.098)ear=Math.max(ear,z)
    }
    assert.ok(cheek<.009,'shoulder crosses cheek at phase '+i)
    assert.ok(ear<-.035,'flank obscures ear at phase '+i)
  }
})

test('Marmalade dozes while the faceless hearth burns, then both animations loop',()=>{
  const fur=rooms.getObjectByName('Marmalade').children.find(o=>o.material?.name==='Marmalade tabby').material
  assert.ok(fur.map.isDataTexture&&fur.normalMap.isDataTexture&&fur.vertexColors)
  pose(0)
  const cat=rooms.getObjectByName('Jade eye')
  const hearth=rooms.getObjectByName('Hearth flames')
  const surround=hearth.parent.children.filter(mesh=>mesh.material?.name==='Peacock green • kiln glaze')
  assert.equal(surround.length,4)
  for(const tile of surround)assert.ok(tile.material.map.isDataTexture&&tile.material.normalMap.isDataTexture)
  assert.equal(rooms.getObjectByName('Sidelong glance'),undefined)
  assert.equal(rooms.getObjectByName('A knowing look'),undefined)
  const layers=hearth.getObjectsByProperty('name','Rising flame')
  assert.equal(layers.length,3)
  const coal=layers[0]
  const material=coal.children[0].material
  assert.ok(material.transparent&&!material.depthWrite)
  const shader={...T.ShaderLib.basic,uniforms:{}}
  material.onBeforeCompile(shader)
  const open=cat.matrixWorld.clone(),start=coal.matrixWorld.clone()
  assert.ok(cat.scale.y>.9&&shader.uniforms.burn.value===0)
  pose(.27)
  assert.ok(!coal.matrixWorld.equals(start)&&shader.uniforms.burn.value>0)
  pose(Math.PI)
  assert.ok(cat.scale.y<.02)
  pose(2*Math.PI)
  for(const [obj,initial] of [[cat,open],[coal,start]]){
    assert.ok(obj.matrixWorld.elements.every((v,i)=>Math.abs(v-initial.elements[i])<1e-6))
  }
})
