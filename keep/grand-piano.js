import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {travel} from './piano-roll.js'

export const salon={x:-12.51,z:-6.44,scale:1.58}
export const benchSeat=[-.153,.432,.614,.262,.36]
export const pianoSeat={
  name:'Piano',yaw:benchSeat[4],pitch:-.68,
  x:salon.x+salon.scale*benchSeat[0],z:salon.z+salon.scale*benchSeat[1]
}

// Two draw calls for the whole keyboard. Each shape has its origin at the
// back of the key, so a press lowers the lip while keeping the hinge still.
export function keyboard(root,ivory,ebony,brass){
  function rank(name,material,count,width,height,length){
    const shape=mergeVertices(new RoundedBoxGeometry(width,height,length,1,.0013))
    shape.translate(0,0,length/2)
    const keys=new T.InstancedMesh(shape,material,count)
    keys.name=name
    keys.instanceMatrix.setUsage(T.DynamicDrawUsage)
    keys.castShadow=keys.receiveShadow=true
    root.add(keys)
    return keys
  }
  const whites=rank('Ivory keys',ivory,52,.01835,.035,.249)
  const lacquer=ebony.clone()
  lacquer.name='Polished ebony'
  lacquer.color.setHex(0x42383a)
  lacquer.roughness=.31
  const blacks=rank('Ebony keys',lacquer,36,.012,.032,.138)
  const movement=[],matrix=new T.Matrix4(),shade=new T.Color()
  let white=0,black=0
  function press(key,depth){
    const {rank,index,x,sharp}=key
    matrix.makeRotationX((sharp ? .089:.065)*depth)
    matrix.setPosition(x,sharp ? .437:.408,.29)
    rank.setMatrixAt(index,matrix)
    // The shoulders of adjacent keys screen some light as the key drops.
    rank.setColorAt(index,shade.setScalar(1-depth*(sharp ? .53:.32)))
    rank.instanceMatrix.needsUpdate=rank.instanceColor.needsUpdate=true
    key.depth=depth
  }
  for(let note=21;note<=108;note++){
    const sharp=[1,3,6,8,10].includes(note%12)
    const x=(white-25.5-(sharp ? .5:0))*.0192
    const key={rank:sharp?blacks:whites,index:sharp?black++:white++,x,sharp}
    movement.push(key)
    press(key,0)
  }
  const foot=mergeVertices(new RoundedBoxGeometry(.034,.023,.143,1,.004))
  const damper=new T.Mesh(foot.translate(0,0,.0715),brass)
  damper.name='Damper pedal'
  damper.position.set(.062,.073,.2855)
  root.add(damper)
  root.userData.playhead=(lanes,time)=>{
    for(let i=0;i<88;i++){
      const depth=lanes?travel(lanes[i],time):0
      if(depth!==movement[i].depth)press(movement[i],depth)
    }
    damper.rotation.x=lanes ? .18*travel(lanes[88],time) : 0
  }
}
