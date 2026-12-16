import * as T from 'three'

// Ground and foliage are drawn in survey coordinates. Keep the sun camera
// there too, so walking and turning the house do not swim the leaf shadows.
// Only the instance buffers are separate. The twigs, leaves, UVs and wind
// deformation are the same ones seen from the lake.
export function dapple(renderer,shared,mobile){
  const width=mobile?1280:2048,radius=106
  const depth=new T.DepthTexture(width,width,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const map=new T.WebGLRenderTarget(width,width,{depthTexture:depth,format:T.RedFormat})
  const sun=new T.OrthographicCamera(-radius,radius,radius,-radius,1,488)
  const forest=new T.Scene(),batches=[]
  const origin=new T.Vector3(Infinity,0,0),direction=new T.Vector3()
  const focus=new T.Vector3(),shadow=new T.Matrix4()
  const box=new T.Frustum(),sphere=new T.Sphere()
  const remap=new T.Matrix4().makeScale(.5,.5,.5).setPosition(.5,.5,.5)
  shared.groveDepth={value:depth}
  shared.groveTransform={value:new T.Matrix4()}
  shared.grovePixel={value:1/width}
  shared.groveFocus={value:origin}
  // Install before materials copy the shared uniforms. Keep the registration
  // function out of their uniform lists.
  Object.defineProperty(shared,'setupGrove',{value:(trees,groups,leaf)=>{
    const material=new T.ShaderMaterial({
      side:T.DoubleSide,colorWrite:false,
      defines:leaf.defines,uniforms:{...leaf.uniforms,wind:{value:0}},
      vertexShader:leaf.vertexShader,
      fragmentShader:`
        varying vec2 sprig;
        uniform sampler2D leaves;
        void main(){
          if(sprig.x>=0.&&texture2D(leaves,sprig).a<.31)discard;
          gl_FragColor=vec4(1.);
        }`
    })
    for(const [kind,items] of trees.entries()){
      const levels=[1,2].map(level=>{
        const original=groups[kind][level].mesh.geometry
        const g=new T.InstancedBufferGeometry()
        g.setIndex(original.index)
        for(const [key,attr] of Object.entries(original.attributes))g.setAttribute(key,attr)
        const data=new T.InstancedInterleavedBuffer(new Float32Array(items.length*8),8)
        data.setUsage(T.DynamicDrawUsage)
        g.setAttribute('base',new T.InterleavedBufferAttribute(data,4,0))
        g.setAttribute('habit',new T.InterleavedBufferAttribute(data,4,4))
        const mesh=new T.Mesh(g,material)
        mesh.frustumCulled=false
        forest.add(mesh)
        return {mesh,data,count:0}
      })
      batches.push({items,levels})
    }
  }})
  return (eye,forward)=>{
    // Reuse across frames. Wind moves the fine shadow pattern cheaply in
    // the receiver, without freezing or stepping as the map is refreshed.
    focus.copy(eye).addScaledVector(forward,54)
    const beam=shared.sunDir.value
    if(origin.distanceToSquared(focus)<14**2&&direction.distanceToSquared(beam)<.0026**2)return
    direction.copy(beam)
    origin.copy(focus)
    sun.position.copy(origin).addScaledVector(beam,245)
    sun.lookAt(origin)
    sun.updateMatrixWorld()
    shadow.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
    box.setFromProjectionMatrix(shadow)
    shared.groveTransform.value.multiplyMatrices(remap,shadow)
    for(const {items,levels} of batches){
      for(const item of items){
        const h=item[3]
        sphere.center.set(item[0],item[1]+h*.5,item[2])
        sphere.radius=h
        if(!box.intersectsSphere(sphere))continue
        const batch=levels[h>=(mobile?22:16)?1:0]
        batch.data.array.set(item,8*batch.count++)
      }
      for(const b of levels){
        b.mesh.geometry.instanceCount=b.count
        b.mesh.visible=b.count>0
        if(!b.count)continue
        b.data.clearUpdateRanges()
        b.data.addUpdateRange(0,b.count*8)
        b.data.needsUpdate=true
        b.count=0
      }
    }
    const target=renderer.getRenderTarget()
    renderer.setRenderTarget(map)
    renderer.render(forest,sun)
    renderer.setRenderTarget(target)
  }
}
