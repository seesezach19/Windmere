import * as T from 'three'
import {seed,tau} from './studio.js'
import {frame} from './circuit.js'

function embers(world,shared,points,lamps){
  const g=new T.BufferGeometry()
  const size=[],pos=[]
  for(const [x,y,z,s] of points){
    pos.push(x,y,z)
    size.push(s)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('radius',new T.Float32BufferAttribute(size,1))
  const glow=new T.Points(g,new T.ShaderMaterial({
    uniforms:shared,defines:lamps?{BEACONS:1}:{},transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,
    vertexShader:`
      attribute float radius;
      uniform float time,viewHeight,daylight;
      varying float strength;
      void main(){
        vec3 p=position;
        float alpha=1.-daylight;
        #ifdef BEACONS
          alpha=.038+.92*alpha;
        #else
          float a=.362*time+p.x+31.*radius;
          p+=vec3(2.*cos(a),.62*sin(a*1.8),2.*sin(a*.7));
          alpha*=smoothstep(-.47,.856,cos(2.71*a+.31*p.z));
        #endif
        vec4 v=modelViewMatrix*vec4(p,1.);
        float span=radius*viewHeight*.5*projectionMatrix[1][1]/max(.5,-v.z);
        #ifdef BEACONS
          strength=alpha*smoothstep(1.7,12.,span);
          v.xyz*=1.-min(.3,radius*.098/max(1.,-v.z));
        #else
          strength=alpha*(1.-smoothstep(24.,144.,-v.z));
        #endif
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp(span,2.,162.);
        if(strength<.001)gl_Position=vec4(3.,3.,3.,1.);
      }`,
    fragmentShader:`
      varying float strength;
      void main(){
        float r=length(gl_PointCoord-.5);
        #ifdef BEACONS
          float light=.67*exp(-10.*r)+2.*exp(-24.*r);
          vec3 tint=vec3(1.,.405,.073);
        #else
          float light=1.9*exp(-9.*r)+3.*(1.-smoothstep(.012,.118,r));
          vec3 tint=vec3(1.,.831,.23);
        #endif
        gl_FragColor=vec4(tint*light*strength*(1.-smoothstep(.29,.5,r)),1.);
      }`
  }))
  glow.name=lamps?'Lamplight along the lake road':'Fireflies in the long grass'
  glow.renderOrder=4
  world.add(glow)
}
export function halos(world,shared,lights){embers(world,shared,lights,true)}
export function fireflies(world,land,shared){
  const points=[],random=seed(1046)
  for(let i=0;i<111;i++){
    const p=frame(random()*2304)
    if(p.s>272&&p.s<432)continue
    const from=(random()<.5?-1:1)*(8+random()*36)
    for(let j=0;j<28;j++){
      const angle=random()*tau,r=10*random()
      const x=p.x+p.h*from+r*Math.cos(angle),z=p.z+p.c*from+r*Math.sin(angle)
      const h=Math.max(0,land.sample(x,z).y)
      points.push([x,h+.76+random()**2*7,z,.54+.52*random()])
    }
  }
  embers(world,shared,points,false)
}
