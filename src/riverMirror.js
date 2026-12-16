import * as T from 'three'

// One low-resolution planar reflection is shared by all the river strips.
// Layer 1 contains only the sky, mountains, terrain and landmarks.
export function riverMirror(water) {
  const mirror=new T.PerspectiveCamera()
  mirror.layers.set(1)
  const target=new T.WebGLRenderTarget(480,270)
  const projection=new T.Matrix4()
  const amount={value:0}
  const direction=new T.Vector3()
  let last=-100
  function update(renderer,scene,camera,time){
    camera.getWorldDirection(direction)
    amount.value=T.MathUtils.smoothstep(-camera.position.z,2.72,4.6)
      *(1-T.MathUtils.smoothstep(.12,.66,direction.z))
    if(amount.value<=0||time-last<1/27)return
    last=time
    mirror.position.copy(camera.position)
    mirror.position.y=2*water-camera.position.y
    mirror.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z,'YXZ')
    mirror.aspect=camera.aspect
    mirror.fov=camera.fov+6
    mirror.far=camera.far
    mirror.updateProjectionMatrix()
    mirror.updateMatrixWorld()
    projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    const previous=renderer.getRenderTarget()
    renderer.shadowMap.autoUpdate=false
    renderer.setRenderTarget(target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(previous)
    renderer.shadowMap.autoUpdate=true
  }
  return {update,uniforms:{lake:{value:target.texture},projectLake:{value:projection},amount}}
}
