// node scripts/prepare-understory.mjs
// Offline derivatives of Poly Haven's CC0 Fern 02 (Rico Cilliers, Rob Tuytel)
// and Rock Moss Set 01 (Kless Gyzen). Only the reduced meshes enter the app.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {Vector2,Vector3,Triangle} from 'three'

const root=new URL('../model/Landscape/',import.meta.url)
function read(model,id){
  const url=new URL('Research/PolyHaven/'+model+'/',root)
  const file=JSON.parse(readFileSync(new URL(model+'_1k.gltf',url)))
  const bin=readFileSync(new URL(file.buffers[0].uri,url))
  function array(i){
    const a=file.accessors[i],v=file.bufferViews[a.bufferView]
    const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType]
    return new Type(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),v.byteLength/Type.BYTES_PER_ELEMENT)
  }
  const part=file.meshes[id].primitives[0]
  const {POSITION,NORMAL,TEXCOORD_0}=part.attributes
  const x=array(POSITION),n=array(NORMAL),uv=array(TEXCOORD_0),index=array(part.indices)
  // Distinct corners at a UV or normal seam must share the geometric vertex.
  const points=new Map(),corners=[]
  for(let i=0;i<x.length/3;i++){
    const p=new Vector3().fromArray(x,i*3),key=p.toArray().join(',')
    if(!points.has(key))points.set(key,{p})
    corners.push({site:points.get(key),normal:new Vector3().fromArray(n,i*3),
      uv:new Vector2(uv[2*i],1-uv[2*i+1])})
  }
  const faces=[]
  for(let i=0;i<index.length;i+=3)faces.push([corners[index[i]],corners[index[i+1]],corners[index[i+2]]])
  return faces
}

// Contract short edges in disjoint neighbourhoods. Lock the cut edges of
// each frond and prefer shallow changes of normal around a rock silhouette.
function simplify(faces,target){
  const normal=([a,b,c])=>Triangle.getNormal(a.site.p,b.site.p,c.site.p,new Vector3())
  const area=([a,b,c])=>(b.uv.x-a.uv.x)*(c.uv.y-a.uv.y)-(b.uv.y-a.uv.y)*(c.uv.x-a.uv.x)
  while(faces.length>target){
    const adj=new Map()
    for(const face of faces)for(const {site} of face){
      if(!adj.has(site))adj.set(site,[])
      adj.get(site).push(face)
    }
    const edges=[]
    for(const [site,ring] of adj){
      const neighbours=new Set(ring.flat().map(v=>v.site))
      if(neighbours.size!==ring.length+1)continue
      for(const to of neighbours){
        if(to===site)continue
        // Link condition prevents collapsing a narrow neck into an edge
        // shared by more than two faces.
        const common=new Set()
        for(const face of adj.get(to))for(const v of face)
          if(v.site!==site&&v.site!==to&&neighbours.has(v.site))common.add(v.site)
        if(common.size!==2)continue
        const remap=new Map()
        for(const f of ring){
          const dest=f.find(v=>v.site===to)
          if(dest)remap.set(f.find(v=>v.site===site),dest)
        }
        const cost=site.p.distanceToSquared(to.p)
        const bend=Math.max(...Array.from(remap,([a,b])=>1-a.normal.dot(b.normal)))
        edges.push({site,to,ring,remap,score:cost*(1+6*bend)})
      }
    }
    const locked=new Set(),discard=new Set()
    for(const {site,to,ring,remap} of edges.sort((a,b)=>a.score-b.score)){
      if(locked.has(site)||locked.has(to))continue
      // Only collapse seams if both sides can follow. Never flip an atlas
      // triangle or pull a face across a ridge onto the far side of a stone.
      const replacements=ring.map(face=>face.map(v=>v.site===site?remap.get(v):v))
      if(replacements.some((f,i)=>f.includes(undefined)||(!ring[i].some(v=>v.site===to)&&
        (area(f)<1e-8||normal(f).dot(normal(ring[i]))<.42||
          f.some(v=>normal(f).dot(v.normal)<.06)))))continue
      for(const [i,face] of ring.entries()){
        for(const v of face)locked.add(v.site)
        if(face.some(v=>v.site===to))discard.add(face)
        else face.splice(0,3,...replacements[i])
      }
      if(faces.length-discard.size<=target)break
    }
    if(!discard.size)break
    faces=faces.filter(f=>!discard.has(f))
  }
  return faces
}

function pack(model,id,target){
  const faces=simplify(read(model,id),target)
  const unique=new Map(),values=[]
  const index=faces.flat().map(v=>{
    if(!unique.has(v)){
      unique.set(v,unique.size)
      for(const q of v.site.p)values.push(Math.round(q*16384))
      for(const q of v.normal)values.push(Math.round(q*32767))
      for(const q of v.uv)values.push(Math.round(q*32000))
    }
    return unique.get(v)
  })
  const data=new Int16Array([...values,...index])
  console.log(model,id,unique.size,'vertices',faces.length,'triangles')
  return {count:unique.size,data:Buffer.from(data.buffer).toString('base64')}
}
const meshes=[pack('fern_02',2,284),pack('fern_02',3,284),
  pack('rock_moss_set_01',2,350),pack('rock_moss_set_01',3,350)]
mkdirSync(new URL('Runtime/',root),{recursive:true})
writeFileSync(new URL('Runtime/understory.json',root),JSON.stringify(meshes)+'\n')
