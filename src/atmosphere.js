import * as T from 'three'
import {seed,V,painted} from './craft.js'

// A wind-advected bank of clouds on the skydome. The projected noise uses
// the same coordinates in every direction, including across the meridian.
export function atmosphere(scene){
  const clock={value:0}
  const lightDir={value:V(-.5,.49,-.78).normalize()}
  const rng=seed(73)
  const noise=new T.DataTexture(Uint8Array.from({length:256**2},()=>rng()*256),256,256,T.RedFormat)
  noise.minFilter=noise.magFilter=T.LinearFilter
  noise.wrapS=noise.wrapT=T.RepeatWrapping
  noise.needsUpdate=true
  const sky=new T.Mesh(new T.SphereGeometry(580,48,28),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{clock,sun:lightDir,cloud:{value:noise}},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position.xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform sampler2D cloud;
      uniform vec3 sun;
      uniform float clock;
      float n(vec2 p){
        vec2 i=floor(p),f=fract(p);
        return texture2D(cloud,(i+.5+f*f*(3.-2.*f))/256.).r;
      }
      float skyNoise(vec2 uv){
        float f=0.;
        mat2 m=mat2(1.61,1.24,-1.24,1.61);
        float w=.56;
        for(int i=0;i<6;i++){
          f+=n(uv)*w; w*=.47; uv=m*uv;
        }
        return f;
      }
      // Project the star field onto the upper hemisphere. The two cell scales
      // give pin-pricks of varying magnitude without using point sprites.
      float stars(vec2 uv,float scale){
        vec2 cell=uv*scale;
        vec2 base=floor(cell);
        vec3 r=texture2D(cloud,(base+.5)/256.).rrr;
        r.yz=vec2(texture2D(cloud,(base+47.5)/256.).r,texture2D(cloud,(base+127.5)/256.).r);
        vec2 delta=fract(cell)-.3-.4*r.yz;
        float width=.024+.025*r.z;
        float pin=1.-smoothstep(.0,width+fwidth(delta.x)*.42,length(delta));
        return pin*pow(r.x,23.)*(.66+.28*sin(clock*1.2+234.*r.y));
      }
      void main(){
        vec3 d=normalize(dir);
        float h=max(.0,d.y);
        float s=max(.0,dot(d,sun));
        float dusk=pow(max(dot(normalize(d.xz+vec2(.001)),normalize(sun.xz)),0.),3.);
        vec3 horizon=mix(vec3(.411,.312,.274),vec3(.963,.569,.298),dusk);
        vec3 zenith=vec3(.009,.017,.047);
        vec3 color=mix(horizon,vec3(.088,.131,.192),smoothstep(.095,.564,h));
        color=mix(color,zenith,smoothstep(.44,.92,h));
        vec2 vault=d.xz/(1.+h);
        vec3 lunar=normalize(vec3(.34,.486,-1.));
        float radius=length(lunar-d);
        float moon=1.-smoothstep(.0545,.0555,radius);
        float dark=1.-smoothstep(.049,.050,length(normalize(lunar+vec3(.022,.017,0.))-d));
        float rim=moon*(1.-dark);
        float dust=skyNoise(vault*24.);
        float st=stars(vault,123.)+.49*stars(vault,248.);
        color+=vec3(.61,.79,1.)*st*2.8*(.5+dust)*smoothstep(.18,.47,h)*(1.-moon);
        color+=vec3(.39,.53,.78)*(.23*exp(-6.*radius)+.55*exp(-32.*radius));
        if(moon>0.){
          float mare=skyNoise(vault*116.+dust*.47);
          float relief=.42+.76*mare+.29*dust;
          color=mix(color,vec3(.115,.156,.235)*relief,moon);
          color+=vec3(1.68,1.81,2.01)*rim*relief;
        }
        // Two wind layers, with a torn edge lit by the last strip of sun.
        vec2 p=1.42*d.xz/(.13+h)+vec2(clock*.006,13.3);
        float high=skyNoise(p*.77+vec2(4.,-1.5));
        float f=skyNoise(p+high*.26);
        float coverage=smoothstep(.405,.655,f+.045*high)*smoothstep(.01,.105,h);
        coverage*=1.-.81*exp(-radius*radius*18.);
        float edge=skyNoise(p+.132*sun.xz)-f;
        vec3 clouds=mix(vec3(.025,.034,.055),vec3(.146,.166,.198),smoothstep(-.116,.14,edge));
        clouds*=.46+.69*(1.-h);
        clouds+=vec3(.64,.31,.11)*dusk*smoothstep(-.018,.12,edge)*(1.-smoothstep(.2,.66,h));
        color=mix(color,clouds,coverage);
        color+=vec3(1.,.632,.277)*(.22*pow(s,12.)+.56*pow(s,86.)+2.31*pow(s,1180.))*(1.-.84*coverage);
        gl_FragColor=vec4(color,1.);
      }`
  }))
  sky.renderOrder=5
  sky.layers.enable(1)
  scene.add(sky)
  const dots=painted(32,32,c=>{
    const gradient=c.createRadialGradient(16,16,0,16,16,16)
    gradient.addColorStop(0,'white')
    gradient.addColorStop(.28,'#fff4b4cc')
    gradient.addColorStop(1,'#fff1a400')
    c.fillStyle=gradient
    c.fillRect(0,0,32,32)
  })
  function particles(n,w,h,z,y,size){
    const geom=new T.BufferGeometry()
    const start=Float32Array.from({length:n*3},()=>rng())
    const p=new T.BufferAttribute(start.slice(),3)
    geom.setAttribute('position',p)
    const points=new T.Points(geom,new T.PointsMaterial({size,map:dots,color:0xffecab,opacity:.73,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
    points.frustumCulled=false
    scene.add(points)
    return (t,distance)=>{
      for(let i=0;i<n;i++){
        let a=start[3*i],b=start[3*i+1],c=start[3*i+2]
        const wind=z<0?-(distance*.87+t*.8):t*.112
        p.setXYZ(i,((a+.5+wind/w)%1+1)%1*w-w*.5+Math.sin(t*.89+12*b)*.24,
          y+(b*h+.19*Math.cos(t*.99+a*54)),z+(c-.5)*w+Math.cos(t*.57+a*81)*.27)
      }
      p.needsUpdate=true
    }
  }
  const dust=particles(179,8,3.86,0,.09,.017),pollen=particles(187,36,7,-20,-5,.065)
  scene.fog=new T.FogExp2(0x697380,.0085)
  const sun=new T.DirectionalLight(0xffdab0,2.1)
  const hemi=new T.HemisphereLight(0xbacced,0x948078,.72)
  sun.layers.enable(1)
  hemi.layers.enable(1)
  scene.add(sun,sun.target,hemi)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{near:1,far:54,left:-10,right:10,top:10,bottom:-10})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.017
  sun.shadow.bias=-.00016
  const bounce=new T.PointLight(0xa2c8ed,2.25,5.2)
  bounce.position.set(.05,2,-2.8)
  scene.add(bounce)
  const motes=particles(206,7.78,4.54,.01,5.13,.019)
  let shadowRadius=10
  return {sun,noise,update(t,distance,orbit=false,upper=false){
    const extent=orbit?17:10
    if(extent!==shadowRadius){
      shadowRadius=extent
      Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,far:72})
      sun.shadow.camera.updateProjectionMatrix()
    }
    sun.target.position.y=upper?7.6:orbit?5.1:1.07
    hemi.intensity=upper?.54:.71
    const cloudCover=.5+.25*Math.cos(t*.19)+.25*Math.sin(t*.13)
    sun.intensity=1.91+.47*cloudCover
    lightDir.value.set(-.50+.072*Math.sin(t*.064),.242+.027*Math.sin(t*.095),-.78).normalize()
    sun.position.copy(lightDir.value).multiplyScalar(32).add(sun.target.position)
    motes(t,distance)
    clock.value=t
    dust(t,distance)
    pollen(t,distance)
  }}
}
