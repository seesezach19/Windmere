import * as T from 'three'
import {presets} from './daylight.js'

// One repeating patch of survey space, carried by the same wind as the
// shadows in shore.js. The volume axes are east, south, altitude.
const n=128,layers=32,cell=1/(.00057*n),floorY=235
const {sin,cos,min,max,sqrt,floor,ceil}=Math
function randomSource(state){
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
}

// Build a signed distance field. A broad parent lets the marcher skip
// empty air safely. Smaller lobes and torn edges need only a narrow band.
function banks(){
  const field=new Float32Array(n*n*layers).fill(184)
  const random=randomSource(719)
  function puff(x,y,z,r,pad){
    x=x/cell-.5
    y=(y-floorY)/cell-.5
    z=z/cell-.5
    const extent=(r+pad)/cell
    for(let k=max(0,ceil(y-extent));k<=min(layers-1,y+extent);k++){
      const dy=(k-y)**2
      for(let j=ceil(z-extent);j<=z+extent;j++){
        const d=dy+(j-z)**2
        const start=(k*n+(j&(n-1)))*n
        for(let i=ceil(x-extent);i<=x+extent;i++){
          const index=start+(i&(n-1))
          field[index]=min(field[index],sqrt(d+(i-x)**2)*cell-r)
        }
      }
    }
  }
  // Long low banks with rising heads, separated by lanes of open sky.
  // The largest towers sit behind the north ridgeline and eastern pass.
  for(const [x,z,span,size] of [
    [-602,-1004,495,119],[478,-836,380,98],[835,-346,560,126],
    [-355,-353,270,59],[114,-722,365,61],[-537,281,363,113],
    [354,491,476,133],[721,53,252,69],[-83,8,237,58],[-861,619,277,85]
  ]){
    const yaw=2.4*random()-1.2
    for(let j=-4;j<=4;j++){
      const a=span*(j+random()-.5)/8
      const r=size*(.81+.31*random())*(1-.15*Math.abs(j))
      const px=x+a*cos(yaw),pz=z+a*sin(yaw)+size*(random()-.5)
      const py=304+r*(.42+.56*random())
      puff(px,py,pz,r,187)
      for(let k=0;k<16;k++){
        const az=random()*6.283,h=1.46*random()-.54
        const u=r*sqrt(1-h*h)*(.8+.27*random()),s=r*(.23+.32*random())
        const bx=px+u*cos(az),by=py+h*r,bz=pz+u*sin(az)
        puff(bx,by,bz,s,61)
        for(let l=0;l<4;l++){
          const angle=random()*6.283
          puff(bx+s*cos(angle),by+s*(random()-.33),bz+s*sin(angle),s*.46,36)
        }
      }
    }
  }
  for(let i=0;i<field.length;i++){
    const y=floorY+(floor(i/(n*n))+.5)*cell
    field[i]=max(field[i],293-y,y-633)
  }
  // The small lobes only write a narrow band. Outside that band a long
  // step could otherwise cross an entire lobe and leave stripes in the
  // next bank. Extend the empty-space bound along each grid axis, taking
  // the periodic neighbours into account. Never modify the lit interior.
  const step=cell/Math.sqrt(3),margin=ceil((184-32)/step)
  function extend(origin,inc,length,wrap){
    const end=origin+(length-1)*inc
    let lo=184,hi=184
    if(wrap){
      for(let m=0;m<margin;m++){
        lo=min(lo,max(32-step,field[end-inc*m])+step*m)
        hi=min(hi,max(32-step,field[origin+inc*m])+step*m)
      }
    }
    for(let i=origin,j=end;i<=end;i+=inc,j-=inc){
      field[i]=min(field[i],lo+step)
      field[j]=min(field[j],hi+step)
      lo=max(32-step,field[i])
      hi=max(32-step,field[j])
    }
  }
  for(let j=0;j<layers*n;j++)extend(j*n,1,n,true)
  for(let k=0;k<layers;k++)for(let j=0;j<n;j++)extend(k*n*n+j,n,n,true)
  for(let i=0;i<n*n;i++)extend(i,n*n,layers,false)
  return field
}

// R stores distance in metres. GBA hold transmittance towards the three
// celestial light positions. Sweep down a layer at a time, tracing back
// to the lit layer above. The wrap is important even on oblique sunset rays.
export function cloudVolume(){
  const field=banks(),data=new Uint8ClampedArray(field.length*4)
  for(let i=0;i<field.length;i++)data[4*i]=field[i]+71
  for(const [j,preset] of [presets.day,presets.golden,presets.night].entries()){
    const step=1/sin(preset.elevation),slope=step*cos(preset.elevation)
    const dx=slope*sin(preset.bearing),dz=-slope*cos(preset.bearing)
    const u=dx-floor(dx),v=dz-floor(dz)
    const mask=n-1
    for(let k=layers-1;k>=0;k--)for(let z=0;z<n;z++)for(let x=0;x<n;x++){
      const i=(k*n+z)*n+x,channel=1+j
      const a=x+floor(dx),b=z+floor(dz)
      const row=((k+1)*n+(b&mask))*n*4+channel
      const next=((k+1)*n+((b+1)&mask))*n*4+channel
      const p=(a&mask)*4,q=((a+1)&mask)*4
      const incoming=k===layers-1?255:
        (data[row+p]*(1-u)+data[row+q]*u)*(1-v)+(data[next+p]*(1-u)+data[next+q]*u)*v
      const density=max(0,min(1,(9-field[i])/29))
      data[4*i+channel]=incoming*Math.exp(-density*step*cell*.037)
    }
  }
  const texture=new T.Data3DTexture(new Uint8Array(data.buffer),n,n,layers)
  texture.name='Cumulus • distance and skylight'
  texture.format=T.RGBAFormat
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.minFilter=texture.magFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

// Circular sections at every angle, including directly underneath. The
// same tiny cellular volume supplies two independently moving eddy scales.
export function cloudEddies(){
  const size=48,r=8,random=randomSource(71357)
  const data=new Uint8Array(size**3)
  for(let z=0;z<size;z+=r)for(let y=0;y<size;y+=r)for(let x=0;x<size;x+=r){
    const a=x+random()*r,b=y+random()*r,c=z+random()*r
    for(let k=ceil(c-r);k<c+r;k++)for(let j=ceil(b-r);j<b+r;j++){
      const row=(((k+size)%size)*size+(j+size)%size)*size
      const d=(k-c)**2+(j-b)**2
      for(let i=ceil(a-r);i<a+r;i++){
        const index=row+(i+size)%size
        data[index]=max(data[index],255*(1-sqrt(d+(i-a)**2)/r))
      }
    }
  }
  const map=new T.Data3DTexture(data,size,size,size)
  map.name='Cumulus • rising cells'
  map.format=T.RedFormat
  map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

export const cumulus=`
  uniform highp sampler3D banks,eddies;
  uniform bool mirrorPass;
  vec3 cloudLight(vec3 clear,vec3 d,vec3 eye){
    if(d.y<.04)return clear;
    float wet=weather.y,cover=weather.z;
    float facing=max(dot(sunDir,d),0.);
    float halo=pow(facing,9.);
    float dusk=twilight;
    vec3 lamp=mix(vec3(.097,.174,.375),mix(vec3(1.77,1.69,1.54),vec3(3.4,1.36,.42),dusk),daylight);
    vec3 base=mix(vec3(.011,.023,.074),mix(vec3(.217,.348,.715),vec3(.23,.127,.24),dusk),daylight);
    lamp*=(1.+.79*halo+2.8*pow(facing,103.))*(1.-.78*wet);

    float dist=max(0.,(265.-eye.y)/d.y);
    float end=min((660.-eye.y)/d.y,3090.);
    float alpha=0.;
    vec3 color=vec3(0.);
    float expansion=36.*cover-8.*sunbreak-6.;
    // The light shafts and terrain shadows use these same horizontal
    // coordinates. Small eddies rise and shear through the advected banks.
    vec2 origin=driftUV(eye.xz);
    vec2 velocity=d.xz*.00057;
    for(int i=0;i<CLOUD_STEPS;i++){
      if(dist>end||alpha>.99)break;
      vec2 uv=origin+dist*velocity;
      float y=eye.y+d.y*dist;
      vec4 field=textureLod(banks,vec3(uv,(y-${floorY}.)/${layers*cell}),0.);
      float gap=field.r*255.-71.-expansion;
      float stride=clamp((gap-12.)*.88,7.65,132.);
      if(gap<32.){
        vec3 eddy=vec3(uv,y*.00057)*6.3-vec3(.0009,.0004,.0018)*weather.w;
        float rough=textureLod(eddies,eddy,0.).r-.491;
        float fleck=textureLod(eddies,eddy.zxy*2.81+.09*rough+vec3(.071,.002*weather.w,.124),0.).r-.491;
        float curl=rough*42.+fleck*17.;
        float density=smoothstep(-6.,13.,curl-gap);
        float light=daylight<.1?field.a:(twilight>.5?field.b:field.g);
        float height=smoothstep(286.,535.,y);
        float shine=smoothstep(.23,.99,light+.54*rough+.224*fleck);
        // Cooler reflected light underneath and a bright, translucent
        // fringe where only a shallow column of vapour catches the sun.
        vec3 lit=base*(.81+.76*height+.31*rough)+lamp*
          (.014+.92*shine+.086*height)*(.58+.67*(1.-density));
        float haze=(.13+.28*mistBank+.24*wet)*smoothstep(490.,2400.,dist);
        lit=mix(lit,horizonLight,haze);
        float opacity=(1.-exp(-density*stride*.063))*
          (1.-smoothstep(2070.,3090.,dist))*smoothstep(0.,7.,float(CLOUD_STEPS-i));
        color+=(1.-alpha)*opacity*lit;
        alpha+=(1.-alpha)*opacity;
      }
      dist+=stride;
    }
    vec3 c=color+clear*(1.-alpha);
    // Wind-stretched shreds lying in front of the higher banks.
    vec2 low=driftUV(eye.xz+d.xz*max(80.,226.-eye.y)/max(.09,d.y));
    float trace=textureLod(grain,low*vec2(.85,1.73),1.).r;
    float torn=textureLod(grain,low*vec2(4.1,8.3)+.062*trace,1.).r;
    float mist=smoothstep(.65,.84,.74*trace+.26*torn)*
      (1.-smoothstep(.15,.35,d.y))*(.39+.34*mistBank);
    return mix(c,base*1.19+lamp*.39,mist*smoothstep(.04,.1,d.y));
  }
`
