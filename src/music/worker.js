import {createRenderer,rate} from './render.js'
import {createOrchestra} from './orchestra/render.js'

let next
self.onmessage=({data})=>{
  if(!next)next=data instanceof ArrayBuffer?createOrchestra(data):createRenderer()
  const [left,right]=next()
  self.postMessage({left,right,rate},[left.buffer,right.buffer])
}
