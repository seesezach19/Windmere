import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// The joiner's bench emits one rigid mesh per finish in its parent's
// coordinates. The depth pass needs only their positions and winding.
// Keep separate draw ranges for the colour pass, sharing the same buffers
// with the shadow pass. Limit batches to preserve 16-bit indices.
function join(parts){
  if(parts.length<2)return
  // Only the caster gains a broader bounding sphere in the colour pass.
  // Give that role to the smallest surface for close camera views.
  parts.sort((a,b)=>a.geometry.index.count-b.geometry.index.count)
  const packed=mergeGeometries(parts.map(o=>o.geometry))
  if(!packed)return
  const caster=parts[0],first=caster.geometry.index.count
  let start=0
  for(const part of parts){
    const g=part.geometry,count=g.index.count
    if(!g.boundingSphere)g.computeBoundingSphere()
    if(part!==caster){
      caster.geometry.boundingSphere.union(g.boundingSphere)
      part.castShadow=false
    }
    g.setIndex(packed.index)
    for(const [name,attr] of Object.entries(packed.attributes))g.setAttribute(name,attr)
    g.setDrawRange(start,count)
    start+=count
  }
  // Three tests the caster against the light frustum before onBeforeShadow,
  // so its sphere must enclose every sibling even for an offscreen parent.
  const g=caster.geometry
  caster.onBeforeShadow=()=>g.setDrawRange(0,g.index.count)
  caster.onAfterShadow=()=>g.setDrawRange(0,first)
}

export function batchShadows(shell){
  const seen=new Set(),shared=new Set(),identity=new T.Matrix4()
  shell.traverse(({geometry:g})=>{
    if(!g)return
    if(seen.has(g))shared.add(g)
    seen.add(g)
  })
  shell.traverse(parent=>{
    if(!parent.isGroup)return
    const sets=new Map()
    for(const o of parent.children){
      const {geometry:g,material:m}=o
      if(!o.isMesh||!o.castShadow||!o.visible||o.customDepthMaterial||!m?.isMeshStandardMaterial||
        o.name!==parent.name+' • '+m.name||!m.visible||m.transparent||m.alphaTest||m.displacementMap||
        m.shadowSide!==null||m.wireframe||m.alphaToCoverage||!g.index||shared.has(g)||
        g.drawRange.count!==Infinity||Object.values(g.attributes).some(a=>a.usage!==T.StaticDrawUsage))continue
      o.updateMatrix()
      if(!o.matrix.equals(identity))continue
      const n=g.attributes.position.count
      if(n>65535)continue
      const key=m.side+' '+Object.keys(g.attributes).join(' ')
      let batch=sets.get(key)
      if(!batch||batch.count+n>65535){
        if(batch)join(batch.parts)
        sets.set(key,batch={parts:[],count:0})
      }
      batch.parts.push(o)
      batch.count+=n
    }
    for(const batch of sets.values())join(batch.parts)
  })
}
