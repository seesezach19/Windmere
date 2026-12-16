import * as T from 'three'

// Cut every layer of a wall (mortar, individual ashlar, trim and overlapping
// turret walls) with the same planes. The matching window reveals, jambs and
// floor slabs close the cut edges. These are permanent cuts in the exported
// triangles, independent of cameras, shaders and render order.
export function carve(root,openings){
  root.updateWorldMatrix(true,true)
  const inverse=root.matrixWorld.clone().invert()
  const empty=[]
  root.traverse(o=>{
    if(!o.isMesh)return
    const matrix=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
    const g=o.geometry
    g.computeBoundingBox()
    const bounds=g.boundingBox.clone().applyMatrix4(matrix)
    const cuts=openings.filter(box=>bounds.intersectsBox(box))
    if(!cuts.length)return
    const next=clip(g,matrix,cuts)
    if(!next)empty.push(o)
    else o.geometry=next
  })
  for(const mesh of empty)mesh.removeFromParent()
}

export function opening(x0,x1,y0,y1,z0,z1){
  return new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1))
}

// The polygon is inscribed in the same rim as the spiral stair. Planes
// point into the shaft so the deck texture continues to its actual edge.
export function stairBore({x,z,r,levels}){
  const bore=opening(x-r,x+r,levels[0]-.04,levels.at(-1)+.022,z-r,z+r)
  const sides=40,step=Math.PI*2/sides,rim=r*Math.cos(step/2)
  bore.planes=[[0,1,0,-bore.min.y],[0,-1,0,bore.max.y]]
  for(let i=0;i<sides;i++){
    const a=step*(i+.5),u=Math.sin(a),v=Math.cos(a)
    bore.planes.push([-u,0,-v,rim+x*u+z*v])
  }
  return bore
}

function clip(g,transform,boxes){
  const data=Object.entries(g.attributes)
  const pos=g.attributes.position
  const point=new T.Vector3(),xyz=[]
  for(let i=0;i<pos.count;i++){
    point.fromBufferAttribute(pos,i).applyMatrix4(transform)
    xyz.push(point.x,point.y,point.z)
  }
  // Keep original vertex indices until all cuts are complete. Each new
  // vertex records the interpolation needed for UVs, colours and normals.
  const edges=[]
  function split(a,b,t){
    const p=xyz.length/3
    for(let i=0;i<3;i++)xyz.push(xyz[3*a+i]*(1-t)+xyz[3*b+i]*t)
    edges.push([a,b,t])
    return p
  }
  let indices=g.index.array
  for(const box of boxes){
    const lo=box.min.toArray(),hi=box.max.toArray()
    const planes=box.planes||[[1,0,0,-lo[0]],[-1,0,0,hi[0]],[0,1,0,-lo[1]],[0,-1,0,hi[1]],[0,0,1,-lo[2]],[0,0,-1,hi[2]]]
    const next=[]
    function emit(poly){
      for(let i=2;i<poly.length;i++)next.push(poly[0],poly[i-1],poly[i])
    }
    triangles:for(let k=0;k<indices.length;k+=3){
      const a=indices[k],b=indices[k+1],c=indices[k+2]
      let inside=true
      for(let d=0;d<3;d++){
        const min=Math.min(xyz[a*3+d],xyz[b*3+d],xyz[c*3+d])
        const max=Math.max(xyz[a*3+d],xyz[b*3+d],xyz[c*3+d])
        if(max<lo[d]||min>hi[d]){
          next.push(a,b,c)
          continue triangles
        }
        if(min<lo[d]||max>hi[d])inside=false
      }
      if(inside&&!box.planes)continue
      // At each half-space, the outside polygon is finished. Clip only the
      // remainder against the next side. Discard what survives all six.
      let poly=[a,b,c]
      for(const [nx,ny,nz,w] of planes){
        if(poly.length<3)break
        const dist=i=>nx*xyz[3*i]+ny*xyz[3*i+1]+nz*xyz[3*i+2]+w
        const out=[],rest=[]
        let prev=poly.at(-1),pd=dist(prev)
        for(const id of poly){
          const d=dist(id)
          if(d*pd<0){
            const mid=split(prev,id,pd/(pd-d))
            out.push(mid);rest.push(mid)
          }
          if(d<=0)out.push(id)
          if(d>=0)rest.push(id)
          prev=id;pd=d
        }
        if(out.some(i=>dist(i)<0))emit(out)
        poly=rest
      }
    }
    if(!next.length)return null
    indices=next
  }
  const remap=new Map(),result=new T.BufferGeometry()
  result.setIndex(indices.map(i=>{
    if(!remap.has(i))remap.set(i,remap.size)
    return remap.get(i)
  }))
  for(const [name,attribute] of data){
    const n=attribute.itemSize,arr=Array.from(attribute.array)
    for(const [a,b,t] of edges){
      for(let k=0;k<n;k++)arr.push(arr[a*n+k]*(1-t)+arr[b*n+k]*t)
    }
    const used=new Float32Array(remap.size*n)
    for(const [i,index] of remap)for(let k=0;k<n;k++)used[index*n+k]=arr[i*n+k]
    result.setAttribute(name,new T.BufferAttribute(used,n))
  }
  result.normalizeNormals()
  return result
}
