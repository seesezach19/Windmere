import * as T from 'three'
import {seed,cos,sin,tau} from './studio.js'

// Gusts cross the pasture in lake coordinates, even as the keep turns.
// The long crest bends whole stems. Smaller eddies ruffle exposed tips.
export const breeze=`
  uniform float time,wind;
  const vec2 airflow=vec2(.92848,.37139);
  float crest(vec2 p){
    float travel=dot(airflow,p);
    float t=time*1.43-travel*.192;
    return wind*(.62+.38*sin(t+sin(.097*p.y+.51*time))+.19*sin(time*2.21-travel*.49));
  }
`

// Eight botanical samples. Each lower tile begins with the cut stem at
// (.5,0), so sprays attach directly to the vein of the parent branch.
// The top row holds cherry blossom, a folded blade and a close flower cluster.
// R = relief, G = green pigment, B = wood and A = coverage. Store premultiplied
// channels; the GPU can then reduce them to thinner mip levels without halos.
export function sprigAtlas(){
  const size=512,w=4*size,h=2*size,pixels=new Uint8Array(w*h*4)
  const random=seed(34157),jitter=()=>random()*2-1
  let x0,y0
  function blade(x,y,a,len,width,light,green,wood=0,round=false){
    const c=cos(a),s=sin(a)
    const dx=Math.abs(c)*len+Math.abs(s)*width,dy=Math.abs(s)*len+Math.abs(c)*width
    const left=Math.max(3,Math.floor(x-dx)),right=Math.min(size-4,Math.ceil(x+dx))
    const bottom=Math.max(3,Math.floor(y-dy)),top=Math.min(size-4,Math.ceil(y+dy))
    const bend=round?0:jitter()*.21
    for(let j=bottom;j<=top;j++)for(let i=left;i<=right;i++){
      const u=((i-x)*c+(j-y)*s)/len,v=((j-y)*c-(i-x)*s)/width+bend*(1-u*u)
      const margin=!round&&width>6?.032*Math.sin(39*u+3*v):0
      const d=round?u*u+v*v:u*u+Math.abs(v)*(1+.29*u+margin)
      if(d>=1)continue
      const k=4*((i+x0)+(j+y0)*w)
      const fold=round?.86+.14*u+.16*d:Math.abs(v)<.044?1.22:
        (.92+.15*u+(v>0?.14:-.12))*(.81+.19*Math.sqrt(1-d))
      const veins=width>6&&!round?.072*Math.cos(23*(u-.71*Math.abs(v))):0
      pixels[k]=Math.min(255,light*(fold+veins))
      pixels[k+1]=green
      pixels[k+2]=wood
      pixels[k+3]=255
    }
  }
  function stem(x,y,x1,y1,r){
    blade((x+x1)/2,(y+y1)/2,Math.atan2(y1-y,x1-x),Math.hypot(y1-y,x1-x)*.56,r,106,0,255,true)
  }
  function flower(x,y,r,light){
    const start=random()*tau
    for(let j=0;j<5;j++){
      const a=start+tau*j/5
      blade(x+cos(a)*r*.83,y+sin(a)*r*.83,a,r,r*.74,light+jitter()*26,0,0,true)
    }
    blade(x,y,start,r*.51,r*.43,96,9,72,true)
    if(r>8)for(let j=0;j<7;j++){
      const a=start+tau*j/7
      blade(x+cos(a)*r*.41,y+sin(a)*r*.41,a,r*.102,r*.09,249,104,0,true)
    }
  }
  function cluster(x,y,r,light){
    // Five open blooms to a sprig. Separate centres and a notched outline
    // make the blossom break up softly at the edge of a weeping branch.
    const start=random()*tau
    for(let i=0;i<5;i++){
      const a=start+tau*i/5,d=r*(1.98+.33*jitter())
      flower(x+cos(a)*d,y+sin(a)*d,r*(.78+.19*random()),light+jitter()*25)
    }
  }
  function broad(flowers,variant){
    // Alternate side branches, with a longer middle and open tips.
    let x=256,y=34
    stem(256,4,x,y,4.6)
    const count=variant?10:8
    for(let i=0;i<count;i++){
      const t=i/count,bow=variant?.48:-.36
      const nx=256+sin((t+1/count)*4.05)*bow*104,ny=y+402/count
      stem(x,y,nx,ny,4.3-2.62*t)
      for(const sign of [-1,1]){
        let u=x,v=y
        if(sign===1){
          u+=(nx-x)*.48
          v+=(ny-y)*.48
        }
        const lean=sign*(.47+.78*(1-t)+jitter()*.24)
        const lower=Math.min(1,.69+1.72*t)
        const length=lower*(1+sign*(256-x)*.0037)*(116+91*sin(1.39+2.46*t))*(.92+.08*jitter())
        const steps=4+Math.floor(random()*3)
        for(let j=0;j<steps;j++){
          const q=j/steps,angle=lean*(1.11-.36*q)+jitter()*.25
          const a=u+sin(angle)*length/steps,b=v+cos(angle)*length/steps
          stem(u,v,a,b,2.25-1.32*q)
          u=a;v=b
          const light=.83+.17*t+.17*q
          for(const side of [-1,1]){
            const theta=Math.PI/2-angle+side*(.49+random()*.88)
            const l=(variant?19:20)*(.53+.68*random())*(flowers?.69:1)
            const cx=u+cos(theta)*l*.89,cy=v+sin(theta)*l*.89
            const pigment=flowers?255:124+64*q+60*sin(theta*36)
            blade(cx,cy,theta,l,l*(.36+.26*random()),light*(113+96*random()),pigment)
            if(flowers&&random()<.56+.26*q)cluster(cx,cy,3.3+random()*3.2,light*(131+67*random()))
          }
        }
      }
      x=nx;y=ny
    }
  }
  function spruce(variant){
    // Successive sprays bend away from the leader. Fine needles surround
    // shorter side twigs, with pale new tips and gaps in the older growth.
    function twig(x,y,a,length,order,light){
      const steps=Math.ceil(length/(order?4.8:6.2))
      const arch=.23*jitter(),phase=random()*tau
      for(let i=0;i<steps;i++){
        const t=i/steps,d=a*(1-.36*t)+arch*sin(t*3.14)+.09*sin(t*7+phase)
        const u=x+sin(d)*length/steps,v=y+cos(d)*length/steps
        stem(x,y,u,v,(order?1.9:2.98)*(1-.46*t))
        x=u;y=v
        if(!order&&i%5===2&&t<.8){
          const sign=i%2?1:-1
          twig(x,y,d+sign*(.43+.57*random()),(35+40*random())*(1-.49*t),1,light+9)
        }
        for(const sign of [-1,1]){
          const theta=1.57-d+sign*(.52+random()*.89)
          const l=(variant?10:12)*(.54+.85*random())
          blade(x+cos(theta)*l*.81,y+sin(theta)*l*.81,theta,l,.96+1.69*random(),
            light+25*jitter()+t*43,225*t**3)
        }
      }
    }
    let x=256,y=24
    stem(256,4,x,y,5.4)
    for(let j=0;j<21;j++){
      const t=j/21,nx=x+6*sin(7*t+variant*4),ny=y+20.5
      stem(x,y,nx,ny,4.6-2.81*t)
      const sign=j%2?1:-1
      const a=sign*(.44+.89*(1-t)+.21*jitter())
      const len=(.96+.22*jitter())*(variant?175:193)*(1-.71*t*t)
      twig(x,y,a,len,0,115+27*jitter()+22*t)
      x=nx;y=ny
    }
    twig(x,y,variant?.33:-.31,39,1,172)
  }
  for(let i=0;i<8;i++){
    x0=(i%4)*size;y0=Math.floor(i/4)*size
    if(i===6)blade(256,256,Math.PI/2,249,224,181,255)
    else if(i===7){
      stem(256,4,256,263,6)
      cluster(256,256,63,202)
    }
    else if(i===2||i===3)spruce(i%2)
    else broad(i>=4,i%2)
  }
  const map=new T.DataTexture(pixels,w,h)
  map.name='Crown sprays, hanging spruce, cherry blossom, leaf and flower cluster'
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=2
  map.needsUpdate=true
  return map
}
