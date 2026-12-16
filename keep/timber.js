import * as T from 'three'
import {seed,sin,cos,tau} from './studio.js'
import {wood} from './finishes.js'

// A continuous, repeatable quarter-sawn grain. Keeping the texture data in
// the model makes the browser viewer and the exported manor share finishes.
export function swatch(name,w,h,paint){
  const bytes=new Uint8ClampedArray(w*h*4)
  const rand=seed(2831)
  for(let j=0,p=0;j<h;j++)for(let i=0;i<w;i++){
    const rgb=paint(i/w,j/h,rand)
    for(const v of rgb)bytes[p++]=v
    bytes[p++]=255
  }
  const map=new T.DataTexture(new Uint8Array(bytes.buffer),w,h)
  Object.assign(map,{name,colorSpace:T.SRGBColorSpace,generateMipmaps:true,
    minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
    wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8})
  map.needsUpdate=true
  return map
}
const finish=(name,color,roughness,map)=>new T.MeshStandardMaterial({name,color,map,roughness})
export const walnut=new T.MeshStandardMaterial({name:'Carved walnut',color:0x603823,roughness:.54,...wood})
export const mahogany=new T.MeshStandardMaterial({name:'Oiled mahogany',color:0x85472b,roughness:.49,...wood})
const hide=swatch('Morocco grain',256,256,(x,y,rand)=>{
  const v=225+34*(rand()-.5)+7*sin(tau*(9*x+2*y))+9*cos(tau*(4*x-9*y))
  return [v,v-6,v-2]
})
export const leather=finish('Oxblood leather',0x702e22,.38,hide)
const vellum=swatch('Laid paper',384,384,(x,y,rand)=>{
  const fibre=sin(tau*(112*y+.038*cos(6*tau*x)))
  const tint=9*sin(tau*(3*y+2*x))+5*sin(tau*(7*y-4*x))+5*fibre
  const v=237+tint+22*(rand()-.5)
  return [v+5,v,v-4+tint*.44]
})
export const parchment=finish('Vellum',0xffdfab,.82,vellum)
