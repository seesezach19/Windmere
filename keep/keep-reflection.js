import * as T from 'three'
import {air} from './shore.js'

// At the far bank a mirror texel covers roughly half a metre. Keep broad
// faces at their original coordinates, with a finer cut for lights and
// glazing. Batch in the moving house frame so the suspension still works.
const shells=new WeakMap()
export function reflectionShell(house){
  if(shells.has(house))return shells.get(house)
  house.updateWorldMatrix(true,true)
  const vertices=[],colours=[],glow=[],indices=[]
  const a=new T.Vector3(),b=a.clone(),c=a.clone()
  const inverse=house.matrixWorld.clone().invert(),local=new T.Matrix4()
  let remap=new Uint32Array(0)
  house.traverseVisible(mesh=>{
    const {geometry:g,material:m}=mesh
    if(!mesh.isMesh||!m.color||!m.visible||mesh.isInstancedMesh)return
    const {position,color}=g.attributes,index=g.index?.array
    local.multiplyMatrices(inverse,mesh.matrixWorld)
    const glass=m.transparent&&/glass|panes/i.test(m.name)
    const lit=m.emissive?.r>.35&&m.emissiveIntensity>.25
    // The continuous slate underlay tapers to a fine point beneath
    // thousands of individual shingles. Keep the entire underlay.
    // The same shell casts the rain shadow. Preserve the small triangles
    // where the glass ribs converge at the top of the observatory dome.
    const area=m.name==='Slate underlay'?0:m.name==='Clear glass'?.006:lit?.013:glass?.036:.15
    const limit=(2*area/local.getMaxScaleOnAxis()**2)**2
    if(remap.length<position.count)remap=new Uint32Array(position.count)
    else remap.fill(0,0,position.count)
    function add(i,point){
      if(!remap[i]){
        point.applyMatrix4(local)
        vertices.push(point.x,point.y,point.z)
        const {r,g,b}=m.color
        if(m.vertexColors&&color)colours.push(r*color.getX(i),g*color.getY(i),b*color.getZ(i))
        else colours.push(r,g,b)
        glow.push(lit?1:glass?.24:0)
        remap[i]=vertices.length/3
      }
      indices.push(remap[i]-1)
    }
    // Shadow batching shares index buffers between several finishes.
    // Respect each material's colour range, including non-indexed solids.
    const {start,count}=g.drawRange,end=Math.min(start+count,index?.length??position.count)
    for(let i=start;i<end;i+=3){
      const u=index?index[i]:i,v=index?index[i+1]:i+1,w=index?index[i+2]:i+2
      a.fromBufferAttribute(position,u)
      b.fromBufferAttribute(position,v).sub(a)
      c.fromBufferAttribute(position,w).sub(a)
      if(b.cross(c).lengthSq()<limit)continue
      add(u,a)
      add(v,b.fromBufferAttribute(position,v))
      add(w,c.fromBufferAttribute(position,w))
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.setAttribute('lamp',new T.Float32BufferAttribute(glow,1))
  geo.setIndex(indices)
  shells.set(house,geo)
  return geo
}

export function keepReflection(world,model,shared){
  const house=model.getObjectByName('Aerial manor'),engine=model.getObjectByName('Marching engine')
  const proxy=new T.Group()
  proxy.name='Keep in the lake'
  proxy.visible=false
  proxy.matrixAutoUpdate=false
  world.add(proxy)
  // The proxy cancels the valley transform. Use the same inverse to
  // light the house in lake coordinates, even on bends in the road.
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    uniforms:{...shared,toLake:{value:proxy.matrix}},
    vertexShader:`
      uniform mat4 toLake;
      attribute float lamp;
      varying vec3 site,pigment;
      varying float emission,range;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        site=(toLake*p).xyz;
        pigment=color;
        emission=lamp;
        range=distance(cameraPosition,p.xyz);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:air+`
      varying vec3 site,pigment;
      varying float emission,range;
      void main(){
        if(site.y<0.)discard;
        vec3 n=normalize(cross(dFdx(site),dFdy(site)));
        float direct=max(0.,dot(n,sunDir))*sunPath(site)*cloudShade(site);
        vec3 rgb=pigment*tonality*(localFill(site,n)+1.22*direct);
        rgb+=vec3(1.,.39,.087)*emission*(1.38-1.14*daylight);
        gl_FragColor=vec4(haze(rgb,range,site.y),1.);
      }`
  })
  material.defaultAttributeValues.lamp=[0]
  const parts=[]
  function bind(source,geometry){
    const part=new T.Mesh(geometry,material)
    part.name=source.name
    part.matrixAutoUpdate=false
    parts.push({source,part})
    proxy.add(part)
  }
  bind(house,reflectionShell(house))
  // The drive already shares small vertex-coloured meshes across legs.
  // Reuse them without copying buffers or running a second gait solver.
  engine.traverse(part=>{if(part.isMesh)bind(part,part.geometry)})
  return {
    show(){
      proxy.matrix.copy(world.matrixWorld).invert()
      house.updateWorldMatrix(true,false)
      engine.updateWorldMatrix(true,true)
      for(const {source,part} of parts)part.matrix.copy(source.matrixWorld)
      proxy.visible=true
      proxy.updateMatrixWorld(true)
    },
    hide(){proxy.visible=false}
  }
}
