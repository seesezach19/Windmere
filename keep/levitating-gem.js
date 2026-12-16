import * as T from 'three'
import {group,bench,vec,seed,tau,cos,sin} from './studio.js'
import {finish,ice,iris,spark} from './enamel.js'

// Each face of the cut is also a plane in the optical model. The shade
// behind a facet moves with the eye, even while the stone stands still.
function cutStone(){
  const pos=[],normal=[],edge=[],planes=[]
  const angles=[0,.68,1.56,2.47,3.12,3.89,4.72,5.43]
  const belt=h=>angles.map(a=>vec(.104*cos(a),h,.092*sin(a)))
  const top=vec(.013,.215,-.007),base=vec(-.009,-.209,.01)
  const upper=belt(.041),lower=belt(-.033)
  function face(...corners){
    const plane=new T.Plane().setFromCoplanarPoints(...corners)
    if(plane.constant>0){plane.negate();corners.reverse()}
    planes.push(new T.Vector4(...plane.normal.toArray(),plane.constant))
    for(const k of corners.length===3?[0,1,2]:[0,1,2,0,2,3]){
      const pt=corners[k]
      pos.push(...pt.toArray())
      normal.push(...plane.normal.toArray())
      // Distances to the four real edges, excluding triangulation seams.
      for(let i=0;i<4;i++){
        if(i===corners.length){edge.push(1);continue}
        const a=corners[i],b=corners[(i+1)%corners.length]
        edge.push(pt.clone().sub(a).cross(b.clone().sub(a)).length()/a.distanceTo(b))
      }
    }
  }
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    face(top,upper[i],upper[j])
    face(upper[i],lower[i],lower[j],upper[j])
    face(base,lower[j],lower[i])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  geo.setAttribute('facetEdge',new T.Float32BufferAttribute(edge,4))
  geo.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
  const stone=finish('Star sapphire',0x429be9,.24,.132,{
    emissive:0x0e4396,transparent:true,opacity:.85,depthWrite:false
  })
  stone.customProgramCacheKey=()=> 'windmere-sapphire'
  stone.onBeforeCompile=shader=>{
    shader.uniforms.cutPlanes={value:planes}
    shader.vertexShader=varyings+'attribute vec4 facetEdge;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
      #include <project_vertex>
      edgeDistance=facetEdge;
      facetPosition=position;
      facetNormal=normal;
      gemEye=-mvPosition.xyz*mat3(modelViewMatrix);`)
    shader.fragmentShader=varyings+optics+shader.fragmentShader.replace(
      '#include <opaque_fragment>',shade+'\n#include <opaque_fragment>')
  }
  return new T.Mesh(geo,stone)
}

const varyings=`
  varying vec4 edgeDistance;
  varying vec3 facetPosition,facetNormal,gemEye;
`
const optics=`
  uniform vec4 cutPlanes[24];
  // A convex stone only needs its nearest outward-facing intersection.
  float gemExit(vec3 p,vec3 ray,out vec3 bounce){
    float travel=1.;
    bounce=vec3(0.,1.,0.);
    for(int k=0;k<24;k++){
      vec4 f=cutPlanes[k];
      float denom=dot(f.xyz,ray);
      float d=-dot(f,vec4(p,1.))/max(denom,.00001);
      if(denom>.00001 && d<travel){
        travel=d;
        bounce=f.xyz;
      }
    }
    return travel;
  }
`
const shade=`
  vec3 eye=normalize(gemEye);
  vec3 ray=refract(-eye,facetNormal,.63);
  vec3 p=facetPosition+.00003*ray;
  vec3 farSide;
  float path=gemExit(p,ray,farSide);
  vec3 exitPoint=p+ray*path;
  vec3 bounceRay=reflect(ray,farSide),second;
  float depth=gemExit(exitPoint+.00003*bounceRay,bounceRay,second);
  vec3 through=reflect(bounceRay,second);
  float fresnel=pow(1.-clamp(dot(eye,facetNormal),0.,1.),3.);
  float flash=pow(max(0.,dot(through,vec3(-.366,.82,.44))),9.);
  float lightwell=.5+.5*through.y;
  vec3 deep=vec3(.021,.026,.17),iceBlue=vec3(.087,.74,1.17);
  vec3 tint=mix(deep,iceBlue,lightwell*lightwell);
  tint*=exp(-vec3(3.6,3.3,1.1)*(path+.45*depth));
  float heart=length(p+ray*clamp(-dot(p,ray),0.,path));
  tint+=vec3(.08,.71,.91)*exp(-48.*heart);
  tint+=flash*vec3(.82,1.29,1.5);
  float e=min(min(edgeDistance.x,edgeDistance.y),min(edgeDistance.z,edgeDistance.w));
  float bevel=1.-smoothstep(.0001,.00068+fwidth(e)*.82,e);
  float stria=exitPoint.y+exitPoint.x*.22+.003*sin(exitPoint.z*90.);
  float crystalBand=cos(stria*247.+2.7*sin(stria*61.)+1.32*sin(stria*32.));
  float growth=pow(.5+.5*crystalBand,12.)*(1.-smoothstep(.001,.009,fwidth(stria)));
  tint+=vec3(.051,.124,.181)*growth*(.32+lightwell);
  vec3 glints=totalSpecular/(1.+.69*totalSpecular);
  outgoingLight=.26*totalDiffuse+glints+tint+vec3(.18,.57,.94)*fresnel;
  outgoingLight+=vec3(.54,.92,1.2)*bevel*(.21+lightwell);
  diffuseColor.a=min(.98,.72+path+fresnel*.27+bevel*.14);
`

export function levitatingGem(root){
  const gem=group(root,'The levitating tincture',0,.878,.07)
  const jewel=cutStone()
  jewel.name='Eight-sided star sapphire'
  gem.add(jewel)
  const dust=group(root,'Frost motes',0,.878,.07)
  const flecks=bench(dust),rng=seed(817)
  for(let j=0;j<23;j++){
    const a=tau*rng(),r=.132+rng()*.063
    spark(flecks,j%3?ice:iris,r*cos(a),rng()*.264-.132,r*sin(a),.002+.006*rng())
  }
  flecks.end()
  return (t,...args)=>{
    // The scene supplies seconds. The portable animation exporter supplies
    // one full turn plus the route frame and needs a seamless loop.
    const loop=args.length>0
    gem.rotation.y=t*(loop?1:.39)
    gem.position.y=.878+.024*sin(t*(loop?3:1.63))
    dust.rotation.y=-t*(loop?1:.31)
    dust.position.y=.878+.018*sin(t*(loop?4:2.1))
  }
}
