import {DataTexture,LinearFilter,Vector4} from 'three'
import {ease,foothold,frame,lap} from './circuit.js'
import {legPhase,stance,stride} from './drive.js'

const step=lap.strideMeters,scale=step/stride,release=step*stance
const recovery=5.2*lap.speedMps
const landing=.11*lap.speedMps
// Reconstruct only the last few steps. The same pose always produces the
// same prints, including after a map jump, pause or crossing station zero.
export function footfalls(s,stamp){
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const u=s/step+legPhase(sx,sz)
    // The descending sole meets the tips just before it reaches the ground.
    for(let age=(u-Math.floor(u+landing/step))*step;age<release+recovery;age+=step){
      const p=frame(s-age+release*.5)
      const foot=foothold(p,0,sx,sz,scale)
      const weight=ease(-landing,0,age)*(1-ease(release,release+recovery,age))
      // The particles need the exact touchdown, in metres along the
      // route. The pressure field alone starts slightly before impact.
      stamp(p.x+scale*(foot.x*p.c+foot.z*p.h),p.z+scale*(foot.z*p.c-foot.x*p.h),
        weight,age,p.y+scale*foot.y)
    }
  }
}

// Compact, world-aligned pressure map. Red and green point away from the
// shoe, blue is compression. Texture cost stays constant per blade.
export function treadMap(){
  const size=256,ppm=2.5,span=size/ppm
  const data=new Uint8Array(size*size*4),map=new DataTexture(data,size,size)
  map.magFilter=map.minFilter=LinearFilter
  const origin=new Vector4(0,0,1/span,0)
  let last=-1
  function stamp(x,z,weight){
    const u=ppm*(x-origin.x)-.5,v=ppm*(z-origin.y)-.5
    const r=3.85*ppm
    for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(v+r,size-1);j++)
      for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(u+r,size-1);i++){
        const dx=i-u,dz=j-v,k=4*(i+j*size)
        const d=Math.sqrt(dx*dx+dz*dz)
        const push=weight*(1-ease(2.03*ppm,r,d))
        if(push*255<=data[k+2])continue
        const spread=126*push/Math.max(.8,d)
        data[k]=128+spread*dx
        data[k+1]=128+spread*dz
        data[k+2]=Math.round(255*push)
      }
  }
  return {uniforms:{tread:{value:map},treadBounds:{value:origin}},update(p){
    if(Math.abs(p.s-last)<.075)return
    last=p.s
    origin.set(Math.round(p.x*ppm)/ppm-span*.5,Math.round(p.z*ppm)/ppm-span*.5,1/span,p.y)
    data.fill(0)
    footfalls(p.s,stamp)
    map.needsUpdate=true
  }}
}
