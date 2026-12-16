import * as T from 'three'
import {tau,cos,sin,grid} from './studio.js'
import {finish} from './enamel.js'
import {swatch} from './timber.js'

// A hand-glazed bowl underneath the water. Project the decoration in XZ so
// the tiles never collapse to a single point in the middle of the pool.
const glaze=swatch('Celadon mosaic',512,512,(u,v,rng)=>{
  const x=2*u-1,z=2*v-1,r=Math.hypot(x,z),a=Math.atan2(z,x)
  const k=.72+.29*r+.07*sin(23*x+1.3*cos(16*z))+.056*sin(39*z-18*x)+rng()*.073
  const petal=.22+.21*cos(6*a)**2
  if(Math.min(Math.abs(r-.115),Math.abs(r-.51),Math.abs(r-.87),Math.abs(r-petal))<.007)
    return [177*k,168*k,99*k]
  const row=Math.floor(17*r),count=6*row
  const grout=row>1&&(17*r-row<.047||Math.abs(sin(count*a*.5+row*2.8))<.069)
  const hue=grout?.77:k+.063*cos(14*row+3*Math.floor(a*count/tau))
  return [r<.115?120*hue:56*hue,157*hue,162*hue]
})
export const poolFloor=finish('Inlaid celadon',0xffffff,.02,.45,{map:glaze})

export function birdBowl(b){
  // Open profile from the outer foot to the inner floor. Capping this rim
  // with a cylinder would hide the concave bowl beneath the clear surface.
  const profile=[[.105,.324],[.193,.37],[.25,.41],[.273,.441],[.281,.454],
    [.264,.46],[.248,.441],[.214,.42],[.163,.402],[.102,.391],[.044,.387],[.001,.386]]
  const bowl=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),64)
  const {position,uv}=bowl.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/.543,.5+position.getZ(i)/.543)
  b.put(poolFloor,bowl)
  b.drum(poolFloor,0,.385,0,.004,.002,.004,12)
}

// No extra scene render. Use the room's existing environment lighting,
// plus local reflected silhouettes for the window and the west railing.
// The whole field travels in the spring's own coordinates with the hull.
export function springWater(parent,x,y,z,radius,tap=false){
  const clock={value:0}
  const water=finish(tap?'Aether springs':'Rain in the birdbath',0x4896a8,.06,.115,{
    transparent:true,opacity:.38,depthWrite:false
  })
  water.customProgramCacheKey=()=> 'windmere-shallow-water'
  water.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{springTime:clock,poolRadius:{value:radius},flow:{value:tap}})
    shader.vertexShader=coords+'uniform float poolRadius;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
      #include <project_vertex>
      poolUV=position.xz/poolRadius;
      eyeLocal=-mvPosition.xyz*mat3(modelViewMatrix);
      eastDir=normalize(modelViewMatrix[0].xyz);
      southDir=normalize(modelViewMatrix[2].xyz);`)
    shader.fragmentShader=coords+surface+shader.fragmentShader
      .replace('#include <normal_fragment_maps>',ripples)
      .replace('#include <opaque_fragment>',mirror+'\n#include <opaque_fragment>')
  }
  const disc=new T.CircleGeometry(radius,80).rotateX(-Math.PI/2)
  const surfaceMesh=new T.Mesh(disc,water)
  surfaceMesh.name=water.name
  surfaceMesh.receiveShadow=true
  surfaceMesh.position.set(x,y,z)
  parent.add(surfaceMesh)
  if(tap){
    const stream=finish('Falling spring',0xa6f6fb,.19,.09,{
      transparent:true,opacity:.54,depthWrite:false,emissive:0x143536
    })
    stream.onBeforeCompile=shader=>{
      shader.uniforms.springTime=clock
      shader.fragmentShader='varying vec2 ribbon; uniform float springTime;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          float streak=sin(ribbon.x*37.699+1.12*sin(ribbon.y*16.-springTime*11.));
          float gloss=pow(.5+.5*streak,6.);
          outgoingLight+=vec3(.54,.74,.8)*gloss;
          diffuseColor.a=.31+.41*gloss;
          #include <opaque_fragment>`)
      shader.vertexShader='varying vec2 ribbon;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nribbon=uv;')
    }
    const falling=new T.Mesh(grid(18,14,(u,v)=>{
      const a=-u*tau,r=.022-.009*Math.sqrt(v)
      return [r*sin(a),.601-.357*v,-.672+.054*(1.8*v-.8*v*v)+r*cos(a)]
    }),stream)
    falling.name=stream.name
    falling.position.set(x,0,z)
    falling.renderOrder=1
    parent.add(falling)
  }
  return seconds=>{clock.value=seconds}
}

const coords=`
  varying vec2 poolUV;
  varying vec3 eyeLocal,eastDir,southDir;
`
const surface=`
  uniform float springTime;
  uniform bool flow;
  float band(float x,float w){
    return 1.-smoothstep(w,w+max(.006,fwidth(x)),abs(x));
  }
`
const ripples=`
  float t=springTime;
  vec2 p=poolUV;
  float r=length(p);
  // Crossing, low-amplitude wave trains. No polar seam or spinning texture.
  float a=dot(p,vec2(14.,9.))+1.19*t+sin(6.*p.y-t*.49);
  float b=dot(p,vec2(-6.,19.))-1.32*t+.8*cos(8.*p.x+t*.7);
  float c=dot(p,vec2(28.,-21.))+1.86*t+.7*cos(a);
  vec2 slope=.016*vec2(cos(a),sin(b))+.007*vec2(sin(c-b),cos(c+a));
  vec2 delta=flow?p-vec2(0.,-.619/.842):p+vec2(.29,-.11);
  float d=length(delta);
  float age=mod(t,4.1);
  float pulse=flow?exp(-2.95*d):exp(-2.4*age-55.*pow(abs(d-.88*age),2.));
  float crest=cos(69.*d-8.6*(flow?t:age));
  slope+=.104*pulse*crest*delta/max(d,.012);
  slope+=.068*smoothstep(.976,1.,r)*p;
  normal=normalize(normal+eastDir*slope.x+southDir*slope.y);
`
const mirror=`
  vec3 eye=normalize(eyeLocal);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 ray=reflect(-eye,n);
  float rim=pow(1.-clamp(dot(eye,n),0.,1.),4.);
  float shine=.11+.77*rim;
  vec3 reflection;
  if(flow){
    // Tall window lights on the far side of the bath.
    float u=atan(ray.z,ray.x)*3.82;
    float v=ray.y+.087*sin(u*2.);
    float w=abs(fract(u+.5)-.5);
    float mullion=band(w,.037)+band(v-.54,.016);
    float window=(1.-smoothstep(.82,.875,v+.23*w*w))*smoothstep(.07,.16,v);
    reflection=mix(vec3(.123,.081,.067),vec3(1.27,1.56,1.65),window*clamp(1.-mullion,0.,1.));
    reflection+=vec3(1.55,.87,.32)*band(w-.433,.038)*band(v-.25,.076);
  }else{
    // Intersect the reflected ray with the plane of the balustrade.
    vec2 rail=vec2(p.y*.259,.449)+ray.zy*(.622+p.x*.259)/max(.01,-ray.x);
    float post=abs(fract((rail.x-.245)/.191+.5)-.5);
    float silhouette=max(band(rail.y-.52,.049),band(post,.126+.054*sin(rail.y*26.)));
    silhouette*=1.-smoothstep(.55,.63,rail.y);
    vec3 sky=mix(vec3(1.39,1.63,1.64),vec3(.51,.99,1.65),max(0.,ray.y));
    float foliage=1.-smoothstep(.53,.89,rail.y+.09*cos(rail.x*23.)+.038*sin(rail.x*48.));
    reflection=mix(sky,vec3(.067,.174,.085),foliage);
    reflection=mix(reflection,vec3(.5,.396,.19),silhouette);
    reflection=mix(reflection,vec3(.15,.103,.076),smoothstep(-.28,.14,ray.x));
  }
  float caustic=sin(a+.71*sin(c))+cos(b+.84*sin(a))+.32*cos(c);
  float filaments=exp(-26.*caustic*caustic);
  float lightLevel=clamp(1.24*totalDiffuse.g+.073,.078,1.);
  float wetEdge=band(r-.994,.003);
  vec3 scatter=vec3(.052,.215,.26)+vec3(.28,.39,.36)*filaments*.36;
  scatter+=vec3(.59,.75,.82)*(pulse*(.5+.5*crest)+wetEdge*.54);
  if(flow){
    float contact=exp(-d*22.)*(1.02+.23*cos(t*18.));
    float rings=pow(.5+.5*crest,7.)*exp(-3.72*d);
    scatter+=vec3(.91,1.36,1.4)*(contact+rings*.67);
  }
  diffuseColor.a=clamp(.23+shine+wetEdge*.23+max(crest,0.)*pulse*.15,.28,.97);
  outgoingLight=(totalSpecular+scatter*lightLevel*.53+reflection*lightLevel*shine)/diffuseColor.a;
`
