import * as T from 'three'
import {group, V} from './craft.js'

// A single bank of fire. The features live in the same moving surface as
// the heat bands, while the outer tongues fall away into airborne sparks.
const vertexShader=`
  uniform float t, joy;
  attribute vec3 root;
  attribute float seed;
  varying vec3 p;
  varying float phase, h;
  void main(){
    float v=position.y;
    float k=seed;
    float wind=t*5.42-7.77*v+k;
    float flicker=sin(wind)+.36*sin(wind*1.79+2.*k)+.085*sin(wind*3.02);
    float mainFire=1.-step(.01,k);
    float width=(.92+.21*sin(2.7*t+k*3.)+.074*sin(t*8.51+k));
    width=mix(width,1.+.046*sin(t*5.),mainFire);
    float a=atan(position.x,position.z+.000001);
    float radius=1.+.11*sin(3.*a+wind)+.057*cos(7.*a-2.*wind);
    float focus=mainFire*(1.-smoothstep(.45,.74,v));
    radius=mix(radius,1.,focus*.94);
    vec3 q=position;
    q.xz*=width*radius;
    q.y=v*root.y*(1.+.13*sin(4.07*t+k*3.5)*v+.06*cos(8.1*t-k)*v+.095*joy);
    q.x+=root.x*(1.-v*.20)+(.062*flicker+.041*sin(3.*t+k))*v*v;
    q.z+=root.z+.04*cos(wind*1.89)*v*v;
    q.y+=.112*sin(a*4.+wind)*v*v*(1.-v);
    phase=seed;
    p=position;
    h=q.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
  }`

const fragmentShader=`
  varying vec3 p;
  varying float phase,h;
  uniform float t,blink,grin,joy;
  uniform vec2 gaze;
  float hash(vec2 q){
    vec3 a=fract(q.xyx*vec3(.1381,.1121,.1932));
    a+=dot(a,a.yzx+19.1);
    return fract((a.x+a.y)*a.z);
  }
  float noise(vec2 q){
    vec2 a=floor(q), f=fract(q);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
               mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),f.x),f.y);
  }
  float oval(vec2 q,vec2 r){
    float d=length(q/r)-1.;
    float w=max(.002,.55*fwidth(d));
    return 1.-smoothstep(-w,w,d);
  }
  void main(){
    vec2 uv=vec2(p.x*7.+phase+p.z*2.,h*3.7-t*2.9);
    uv.x+=noise(uv*.77)*1.38;
    float n=noise(uv)+.35*noise(uv*2.32)+.14*noise(uv*5.1)-.75;
    float v=p.y;
    float edge=phase<.01?pow(min(1.,abs(p.x)*2.4),2.):.32;
    float heat=v+.24*n+edge*.19+.045;
    vec3 red=vec3(1.92,.048,.003);
    vec3 amber=vec3(2.48,.229,.018);
    vec3 gold=vec3(3.18,1.09,.059);
    vec3 core=vec3(5.6,3.1,.74);
    vec3 color=mix(core,gold,smoothstep(.075,.305,heat));
    color=mix(color,amber,smoothstep(.31,.58,heat));
    color=mix(color,red,smoothstep(.59,.87,heat));
    color*=.96+.19*n;
    if(phase<.01&&p.z>0.){
      vec2 q=vec2(p.x,p.y-.399);
      vec2 e=q-vec2(sign(q.x)*.148,.0)-gaze;
      float smile=1.-blink;
      e.y-=smile*(.017-.017*min(1.,e.x*e.x/.0029));
      vec3 ink=vec3(.022,.001,.009);
      float eye=oval(e,vec2(.052,.009+.064*blink));
      color=mix(color,ink,eye);
      color=mix(color,vec3(.32,.039,.019),eye*smoothstep(.015,.069,-e.y));
      color=mix(color,core,eye*blink*oval(e-vec2(-.012,.021),vec2(.015,.018)));
      color=mix(color,core,eye*blink*oval(e-vec2(.018,-.025),vec2(.006)));
      vec2 m=q+vec2(.0,.099);
      m.x/=.073+.019*joy;
      m.y-=.033*m.x*m.x;
      float mouth=oval(m,vec2(1.,.009+.043*grin));
      color=mix(color,ink,mouth);
      color=mix(color,vec3(1.,.055,.018),mouth*oval(m+vec2(.0,.048),vec2(.71,.034)));
    }
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`

export function ember(hearth){
  const flame=group(hearth,0,.433,.731)
  const uniforms={t:{value:0},blink:{value:1},grin:{value:.6},joy:{value:0},gaze:{value:new T.Vector2()}}
  const points=[],roots=[],seeds=[],indices=[]
  function plume(x,z,w,height,k){
    const sides=k?14:56, rows=k?36:64
    for(let i=0;i<=rows;i++){
      const u=i/rows
      const radius=w*(1-Math.pow(u,1.82))*(.8+.2*Math.sin(u*5.8))*(.55+.45*T.MathUtils.smoothstep(u,0,.18))
      const start=points.length/3
      for(let j=0;j<sides;j++){
        const a=j/sides*Math.PI*2
        points.push(radius*Math.sin(a),u,radius*Math.cos(a)*.75)
        roots.push(x,height,z)
        seeds.push(k)
        if(i===rows)continue
        const p=start+j,q=start+(j+1)%sides
        indices.push(p,p+sides,q,q,p+sides,q+sides)
      }
    }
  }
  plume(0,0,.43,.924,0)
  for(let i=0;i<15;i++){
    const a=i*2*Math.PI/15
    const x=Math.sin(a),z=Math.cos(a)
    if(z>.18)continue
    const height=.612+.174*Math.cos(i*2.75)
    plume(x*.401,z*.195,.142+.031*Math.cos(6.*a),height,i*3.8+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('root',new T.Float32BufferAttribute(roots,3))
  g.setAttribute('seed',new T.Float32BufferAttribute(seeds,1))
  g.setIndex(indices)
  g.boundingSphere=new T.Sphere(V(0,.5,0),1.18)
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide}))
  mesh.name='Living fire'
  flame.add(mesh)
  const viewer=V(0,0,0),inverse=new T.Matrix4()
  let last=0,near=false,greet=-10
  return (t,camera)=>{
    const dt=T.MathUtils.clamp(t-last,0,.1)
    last=t
    if(camera){
      hearth.updateWorldMatrix(true,false)
      viewer.copy(camera.position).applyMatrix4(inverse.copy(hearth.matrixWorld).invert())
    }else viewer.set(-4,1.6,6)
    const d=Math.hypot(viewer.x,viewer.z-.78)
    if(!near&&d<2.72){near=true;greet=t}
    if(d>3.21)near=false
    const joy=Math.exp(-1.23*(t-greet))
    const angle=T.MathUtils.clamp(Math.atan2(viewer.x,viewer.z-.78),-.78,.78)
    flame.rotation.y=t===0?angle:T.MathUtils.damp(flame.rotation.y,angle*.96+.047*Math.sin(t*1.38),8,dt)
    flame.rotation.z=.043*Math.sin(2.4*t)+joy*.13*Math.cos((t-greet)*7.1)
    uniforms.t.value=t
    uniforms.joy.value=joy
    const blink=Math.min(1,Math.abs(Math.sin(t*.792+Math.sin(t*.4)*.3+1.17))*12)
    uniforms.blink.value=Math.min(blink,1-T.MathUtils.smoothstep(joy,.55,.86))
    uniforms.grin.value=Math.min(1,.53+.33*Math.sin(t*2.14)+.13*Math.sin(t*4.4)+joy)
    uniforms.gaze.value.set(.012*Math.sin(t*2.12)+.018*angle,.008*Math.cos(t*2.3)+.012*joy)
  }
}
