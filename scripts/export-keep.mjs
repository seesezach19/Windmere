import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { deflateSync,crc32 } from 'node:zlib'
import { mkdirSync,writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { buildKeep, stepsPerLoop, loopDistance, speed } from '../keep/model.js'

// Minimal PNG encoder for the RGBA DataTextures. Preserve original texels
// and UV orientation when building outside the browser.
function word(v){
  const data=Buffer.alloc(4)
  data.writeUInt32BE(v)
  return data
}
function chunk(tag,data){
  const payload=Buffer.concat([Buffer.from(tag),data])
  return Buffer.concat([word(data.length),payload,word(crc32(payload))])
}
globalThis.ImageData=class {
  constructor(data,width,height){Object.assign(this,{data,width,height})}
}
globalThis.OffscreenCanvas=class {
  getContext(){return {putImageData:image=>this.image=image}}
  async convertToBlob({type}){
    assert.equal(type,'image/png')
    const {data,width,height}=this.image
    const encoded=Buffer.alloc(height*(width*4+1))
    for(let j=0;j<height;j++)encoded.set(data.subarray(j*4*width,(j+1)*4*width),j*(width*4+1)+1)
    const header=Buffer.concat([word(width),word(height),Buffer.from([8,6,0,0,0])])
    return new Blob([Buffer.from([137,80,78,71,13,10,26,10]),
      chunk('IHDR',header),chunk('IDAT',deflateSync(encoded)),chunk('IEND',Buffer.alloc(0))],{type})
  }
}
globalThis.FileReader=class {
  async readAsArrayBuffer(blob){
    this.result=await blob.arrayBuffer()
    this.onloadend()
  }
}

const {model,pose}=buildKeep()
const tracks=[],times=[],records=[]
const geometries=new Set()
model.traverse(o=>{
  records.push({o,position:[],quaternion:[],scale:[]})
  if(!o.isMesh||geometries.has(o.geometry))return
  geometries.add(o.geometry)
  const attr=o.geometry.attributes
  if(attr.color){
    for(let i=0;i<attr.color.array.length;i++)attr.color.array[i]=T.MathUtils.clamp(attr.color.array[i],0,1)
  }
  for(const a of Object.values(attr))assert.ok(a.array.every(Number.isFinite),o.name)
})
const frames=108*stepsPerLoop
for(let i=0;i<=frames;i++){
  pose(loopDistance*i/frames)
  times.push(loopDistance/speed*i/frames)
  for(const sample of records){
    sample.scale.push(...sample.o.scale.toArray())
    sample.position.push(...sample.o.position.toArray())
    sample.quaternion.push(...sample.o.quaternion.toArray())
  }
}
pose(0)
for(const {o,position,quaternion,scale} of records){
  for(const [values,type,n,Track] of [[position,'position',3,T.VectorKeyframeTrack],[quaternion,'quaternion',4,T.QuaternionKeyframeTrack],[scale,'scale',3,T.VectorKeyframeTrack]]){
    if(values.some((v,k)=>Math.abs(v-values[k%n])>1e-6)){
      for(let j=n;j<values.length;j+=n){
        if(n===4&&values.slice(j,j+4).reduce((s,v,a)=>s+v*values[j-4+a],0)<0){
          for(let k=j;k<j+4;k++)values[k]*=-1
        }
      }
      tracks.push(new Track(o.uuid+'.'+type,times,values))
    }
  }
}
const clip=new T.AnimationClip('Walk',loopDistance/speed,tracks)
const bytes=await new GLTFExporter().parseAsync(model,{binary:true,animations:[clip],trs:true})
const glb=Buffer.from(bytes)
assert.equal(glb.readUInt32LE(8),glb.length)
const manifest=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString())
assert.equal(manifest.animations[0].channels.length,tracks.length)
assert.ok(manifest.images.every(i=>i.bufferView!==undefined))
const maps=new Set()
model.traverse(o=>{
  if(!o.material)return
  for(const map of Object.values(o.material))if(map?.isTexture)maps.add(map)
})
assert.equal(manifest.images.length,maps.size)
for(const mat of manifest.materials){
  if(mat.normalTexture)assert.ok(mat.pbrMetallicRoughness.metallicRoughnessTexture,mat.name)
}
mkdirSync('dist',{recursive:true})
writeFileSync('dist/Wandering-Keep.glb',glb)
console.log('Wandering-Keep.glb',glb.length,'bytes,',manifest.meshes.length,'meshes,',tracks.length,'animated channels')

// Both modes share one hierarchy and one rest pose. Fail if any built-in
// deck becomes detached from the animated manor during export.
const manor=manifest.nodes.find(n=>n.name==='Aerial manor')
const builtIn=new Set()
function collect(node){
  builtIn.add(node.name)
  for(const i of node.children||[])collect(manifest.nodes[i])
}
collect(manor)
for(const name of ['Furnished rooms','Reading tables and vaulted doorway','Kitchen and pantry','Sleeping chamber','The scholars’ library','Glasshouse • apothecary','Celestial vaults','Crystal chamber','Spiral stair','Clock hall and upper arcade',
  'The tree that lost the ground','Levitation range','Library of unfinished spells','Chamber of borrowed dreams',
  'Hall of the two lights','The private universe','Gilded zodiac','Hearth flames',
  'West promenade','Sunset Porch','The forward lookout','The whistling roof','Lake clock','Glasshouse','Library stair','The high galleries','Astronomical lantern','The overlook • hanging garden']){
  assert.ok(builtIn.has(name),name)
}
