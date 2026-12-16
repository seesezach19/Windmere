import * as T from 'three'
import {group,bench,m} from '../../keep/studio.js'
import {light} from './joinery.js'

// Lantern halos belong to the visible fixtures in the model. Depth-testing
// keeps the light behind the window bars as the camera circles the house.
export function lamps(parent,design){
  const root=group(parent,'Evening lamplight')
  const b=bench(root)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const ctx=canvas.getContext('2d')
  const gradient=ctx.createRadialGradient(48,48,0,48,48,48)
  for(const [pos,alpha] of [[0,1],[.049,.93],[.098,.66],[.214,.31],[.45,.12],[.75,.035],[1,0]]){
    gradient.addColorStop(pos,'rgba(255,255,255,'+alpha+')')
  }
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96)
  const map=new T.CanvasTexture(canvas)
  const material=new T.SpriteMaterial({map,color:0xff8e2e,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
  const warm=material.clone();warm.color.setHex(0xffbc56);warm.opacity=.81
  function halo(x,y,z,w,h,mat=material){
    const star=new T.Sprite(mat)
    star.position.set(x,y,z);star.scale.set(w,h,1)
    star.renderOrder=3
    root.add(star)
  }
  function flame(x,y,z,size=1,drop=1,show=true){
    if(design){
      if(x>=10&&y>9)y+=design.east.offset
      if(z===5.69)y+=design.bridgeRise(x)
    }
    if(show){
      light(b,x,y,z,size)
      b.rod(m.brass,[x,y+.26*size,z],[x,y+drop,z],.028)
    }
    halo(x,y,z+.21*size,2.34*size,3.17*size,warm)
    halo(x,y-.17,z,6.19*size,6.48*size)
  }
  for(const x of [-17.12,-13.7,-10.51])flame(x,24,8.31,1.35,1,false)
  for(const x of [-2.81,6.81])flame(x,4.07,9.15+(design?.projection??0),1.74,1,false)
  for(const x of [0,3.94])flame(x,3.04,7.43,1.31,3.66)
  for(const x of [-25.31,-22.93,-20.68])flame(x,16.46,5.19,1.09,3.89)
  for(const x of [-17.47,-14.16,-11.23,-7.63])flame(x,15.57,5.74,1.23,2.73)
  for(const x of [11.4,16.15,20.06])flame(x,17.63,5.29,1.22,4.34)
  for(const x of [11.2,17.81,21.65])flame(x,10.88,5.52,1.19,3.06)
  for(const x of [11.02,16.41,21.71])flame(x,24.69,5.71,.88,1.49)
  for(let i=0;i<8;i++)flame(-5+i*2,24.67,5.69,.71,1.41)
  for(const [x,y,z] of [[20.37,29.12,-4.51],[26.16,21.53,6.29],[29,16.33,4.48],[25.21,16.33,6.39],[28.64,10.84,-6.01],[15.84,1.93,8.43],[-10.18,3.33,6.54]]){
    flame(x,y,z,1.12,1.84)
  }
  for(const x of [-15.92,-11.55,-7.79,12.21,15.67,20.31]){
    flame(x,18.67,-13.64,1.25,2.73)
    halo(x,18.62,-13.94,3.46,4.43)
  }
  for(const x of [-4.55,-1.51,1.99,5.35,8.37])halo(x,10.46+(design?.northRise(x)??0),-13.76,3.56,5.14)
  for(const [x,y,z] of design?.halos??[])halo(x,y,z,3.9,5.1)
  for(const [x,z] of [[1.62,7.92],[5.3,7.92],[12.29,3.73],[12.29,-3.73],[-10.63,2.91],[-10.63,-2.97]]){
    flame(x,-2.21,z,1.11,1,false)
  }
  b.end()
  return root
}

