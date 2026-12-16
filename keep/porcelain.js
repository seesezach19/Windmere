import * as T from 'three'
import {swatch} from './timber.js'
import {sin,cos,half} from './studio.js'

// The same gilt service is laid at the table and suspended above it.
const glaze=new T.MeshStandardMaterial({name:'Starburst porcelain',roughness:.23,side:T.DoubleSide,
  map:swatch('Malachite, gilding and underglaze',256,256,(u,v,rng)=>{
    const x=2*u-1,y=2*v-1,r=Math.hypot(x,y),a=Math.atan2(y,x)
    const k=.95+.069*rng()+.02*cos(46*r+3*sin(8*a))
    const gold=[233*k,163*k,61*k],green=[18*k,75*k,77*k],bone=[255*k,239*k,218*k]
    if(r<.078||r>.973||Math.abs(r-.81)<.013||Math.abs(r-.566)<.014)return gold
    if(r<.13)return green
    if(r<.514){
      const ray=.185+.294*(.5+.5*cos(12*a))**4
      if(r<ray)return sin(12*a)>0?green:gold
      if(Math.abs(.465-r)+.21*Math.abs(sin(6*a))<.068)return gold
    }
    if(r>.839)return Math.abs(.904-r)+.071*Math.abs(sin(12*a))<.047?gold:green
    if(r>.62&&Math.abs(.709-r-.055*sin(24*a))<.017)return green
    return bone
  })})

const face=new T.CircleGeometry(1,32)
export function saucer(b,x,y,z,r){
  b.put(glaze,face,x,y,z,[-half,0,0],new T.Vector3(r,r,1))
}

export const glass=new T.MeshStandardMaterial({name:'Etched crystal',color:0xfbeece,
  roughness:.13,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
