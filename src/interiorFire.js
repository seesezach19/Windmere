import * as T from 'three'
import { ember } from './ember.js'

// Rising turbulence breaks up each layer of the fire independently.
const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`

const fragmentShader = `
uniform float t;
uniform float seed;
varying vec2 vUv;

float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1291,.1447,.1192));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
void main(){
  float x=vUv.x*2.-1., y=vUv.y;
  vec2 p=vec2(x*5.+seed,y*4.2-t*1.67);
  p.x+=noise(p*.61)*1.6;
  float n=noise(p)*.56+noise(p*2.2)*.27+noise(p*4.5)*.17;
  float heat=1.85*n-y*1.49-pow(abs(x),1.72);
  float alpha=smoothstep(.007,.35,heat)*smoothstep(.0,.11,y);
  float glow=pow(max(0.,1.-length(vec2(x,y*1.1))),1.7);
  vec3 flame=mix(vec3(2.7,.13,.015),vec3(5.,1.46,.08),smoothstep(.3,.65,heat));
  flame=mix(flame,vec3(6.,4.55,1.28),smoothstep(.56,.95,heat));
  float fade=smoothstep(0.,.14,1.-abs(x))*smoothstep(.0,.2,1.-y);
  gl_FragColor=vec4(flame*alpha+glow*vec3(2.,.29,.04),fade);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

export function fireplaceFlames(room, placement, rnd) {
  const g = new T.Group()
  g.applyMatrix4(placement)
  room.add(g)
  const time={value:0}
  const animateSpirit=ember(g)
  const layers=[
    [.002,.878,.523,1.38,1.118,0],
    [-.38,.776,.684,.545,.829,.25],
    [.368,.714,.632,.539,.713,-.21]
  ]
  for(const [x,y,z,w,h,a] of layers){
    const mat=new T.ShaderMaterial({
      uniforms:{t:time,seed:{value:rnd()*32}},
      vertexShader,fragmentShader,
      transparent:true, blending:T.AdditiveBlending, depthWrite:false
    })
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat)
    mesh.position.set(x,y,z)
    mesh.rotation.y=a
    g.add(mesh)
  }
  const light = new T.PointLight(0xff7c2d,4.4,4.75,2)
  light.position.set(0,.801,1.163)
  g.add(light)
  const count=39
  const sparks = new T.InstancedMesh(
    new T.SphereGeometry(1,4,3),
    new T.MeshBasicMaterial({color:new T.Color(3.8,1.12,.12)}), count)
  g.add(sparks)
  const temp = new T.Object3D()
  function update(t,camera) {
    time.value=t
    animateSpirit(t,camera)
    light.intensity=4.22+.43*Math.sin(7*t)+.31*Math.sin(17*t)+.24*Math.cos(23*t)
    light.position.x=.07*Math.sin(3.4*t)
    for(let i=0;i<count;i++){
      const phase=(t*(.44+.22*Math.sin(i+1))+i*.3187)%1
      const s=.0087*(1.-phase)
      const x=.43*Math.sin(i*78.599)+phase*.087*Math.cos(i+t*5.19)
      temp.position.set(x,.426+phase*(1.002-.32*Math.abs(x)),.709+.06*Math.cos(i*8.24))
      temp.scale.set(s,s*1.82,s)
      temp.updateMatrix()
      sparks.setMatrixAt(i,temp.matrix)
    }
    sparks.instanceMatrix.needsUpdate=true
  }
  sparks.boundingSphere=new T.Sphere(new T.Vector3(0,.94,.84),.88)
  update(0)
  return update
}
