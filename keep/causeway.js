import * as T from 'three'
import {frame,deck,lap} from './circuit.js'
import {seed,tau} from './studio.js'
import {air} from './shore.js'
import {geology,stoneTexture} from './geology.js'

const {cos,sin,min,abs}=Math
const span=64

function limestone(shared,sun){
  const depths={value:null}
  const material=new T.ShaderMaterial({
    uniforms:{...shared,limestone:{value:stoneTexture()},depths,lightMatrix:{value:sun.shadow.matrix}},
    vertexShader:`
      uniform mat4 lightMatrix;
      attribute vec4 finish;
      varying vec4 stone;
      varying vec3 point,shadowCoord,toEye;
      varying float dst;
      void main(){
        point=position;
        stone=finish;
        vec4 p=modelMatrix*vec4(point,1.);
        toEye=(cameraPosition-p.xyz)*mat3(modelMatrix);
        shadowCoord=(lightMatrix*p).xyz;
        dst=distance(cameraPosition,p.xyz);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:air+geology+`
      #include <packing>
      varying vec4 stone;
      varying vec3 point,shadowCoord,toEye;
      varying float dst;
      uniform sampler2D depths,groundTrail;
      void main(){
        vec2 uv=point.xz;
        vec3 soil=texture2D(grain,.034*uv).rgb;
        vec3 pits=texture2D(grain,.45*uv).rgb;
        vec3 grit=texture2D(grain,2.4*uv).rgb;
        float roughness=.32*soil.r+.42*pits.r+.12*grit.g+.14*grit.b;
        vec3 n=normalize(cross(dFdx(point),dFdy(point)));
        vec3 eye=normalize(toEye);
        float facing=max(0.,dot(n,eye));
        float closeView=1.-smoothstep(93.,133.,dst);
        vec4 chips=texture2D(limestone,uv*.248+stone.x*.21);
        vec2 stoneUV=uv*.39+vec2(.79,-.56)*stone.x;
        vec3 fleck=chalkGrain(texture2D(rockPale,stoneUV).rgb);
        vec2 ridge=texture2D(rockPaleN,stoneUV).rg-.5;
        vec3 dust=texture2D(groundTrail,uv*.22+.3*soil.r).rgb;
        // Rain collects on low stones, leaving raised rims and high, rough
        // patches exposed. The wettest cavities have the smoothest surface.
        float wet=weather.y*(1.-smoothstep(.47,.87,.46*soil.r+.35*pits.r+.29*stone.x));
        vec2 chisel=(chips.rg-.5)*.34+ridge*.88;
        n=normalize(n+vec3(chisel.x,0.,chisel.y)*(1.-.74*wet)*closeView);
        float light=cavitySun(clamp(dot(n,sunDir),0.,1.),chips.b);
        float edge=smoothstep(1.91,3.52,abs(stone.z));
        float lichen=smoothstep(.55,.73,.42*soil.r+.3*pits.g+.28*pits.r)*edge;
        vec3 buff=mix(vec3(.46,.317,.206),vec3(.86,.735,.542),roughness);
        vec3 base=mix(buff,vec3(.18,.228,.054),lichen*.89);
        // Exposed bedding in the cracks, warm limestone faces, brass waymarks.
        vec3 c=base*stone.x*(.68+.64*roughness)*mix(vec3(1.),fleck,.36);
        c*=mix(vec3(1.),calcite(chips.ba,facing),.63);
        c=mix(c,dust*.91,edge*(.31+.22*soil.g));
        if(stone.x>1.5)c=vec3(1.87,.92,.162)*(.44+roughness);
        c*=stone.y;
        vec3 road=mix(base*.89,dust*1.32,.24+.54*edge);
        road*=roadBond(vec2((stone.z+2.52)*.81,stone.w*.949));
        c=mix(road,c,closeView);
        vec3 sc=shadowCoord;
        if(!mirrorPass && all(lessThan(abs(sc-.5),vec3(.499)))){
          float shade=0.;
          for(int i=0;i<4;i++){
            vec2 off=vec2(float(i/2),mod(float(i),2.))-.5;
            shade+=step(unpackRGBAToDepth(texture2D(depths,sc.xy+.00057*off)),sc.z-.00056);
          }
          light*=1.-.247*shade;
        }
        vec3 up=vec3(0.,1.,0.);
        float shadow=cloudShade(point)*ridgeSun(point,up);
        c*=localFill(point,up)+mix(sunDir.y,light,closeView)*shadow*vec3(1.36,1.22,1.);
        c=wetStone(c,n,eye,wet,light*shadow);
        gl_FragColor=vec4(aerial(c*treeLight(point),dst,point.y),1.);
      }`
  })
  return {material,bind(){depths.value=sun.shadow.map?.texture??null}}
}

// Coordinates on the deck use the same normal and eased grade as the feet.
// Blend to the extra 64 mm of the spillway deck before its first joint.
function pavement(start,end,rng,bed){
  const xyz=[],style=[],index=[]
  function vertex(s,w,y,tone,ao){
    const p=frame(s),a=tau*p.s/lap.distance
    const offset=.104*sin(23*a)+.056*cos(65*a)
    const width=w*(1+.038*sin(31*a)+.023*cos(102*a))
    const crown=.036*(1-min(1,abs(w)*.34)**2)
    xyz.push(p.x+p.h*(offset+width),p.y+deck(s)+crown+y,p.z+p.c*(offset+width))
    style.push(tone,ao,w,s)
  }
  // Half-buried blocks with a chipped corner at either end. Each chamfer
  // meets the soil below the mortar surface, including on the steep slopes.
  function block(s,w,length,width,rise,tone,ragged){
    const a=xyz.length/3
    const u=length*.5,v=width*.5
    const chip=()=>min(u,v)*(.087+rng()*(ragged?.86:.41))
    const corners=[[-u,-v+chip()],[-u,v-chip()],[-u+chip(),v],[u-chip(),v],
      [u,v-chip()],[u,-v+chip()],[u-chip(),-v],[-u+chip(),-v]]
    const bevel=min(.055,min(u,v)*.28)
    const tilt=(rng()-.5)*.033
    for(const [x,z] of corners)vertex(s+x,w+z,-.023,tone,.37)
    for(const [x,z] of corners){
      const y=rise+rng()*.011+x*tilt
      vertex(s+x*(1-bevel/u),w+z*(1-bevel/v),y,tone,1)
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      index.push(a+i,a+j,a+i+8,a+j,a+j+8,a+i+8)
      if(i>0&&i<7)index.push(a+8,a+8+i,a+9+i)
    }
  }
  function waymark(s,w,y){
    const a=xyz.length/3
    vertex(s,w,y+.034,2,1)
    for(let i=0;i<16;i++){
      const angle=-i*tau/16,r=i%2?.057:i%4?.097:.155
      vertex(s+cos(angle)*r,w+sin(angle)*r,y,2,.97)
      index.push(a,a+i+1,a+1+(i+1)%16)
    }
  }
  if(bed){
    // Continuous bedding also carries the colour of the road in distant
    // views. Only the nearby sections need the individual relief meshes.
    for(let s=start;s<=end;s++){
      const a=xyz.length/3
      for(const w of [-2.971,-1.6,0,1.6,2.971])vertex(s,w,.018,.346,1)
      if(s<end)for(let i=a;i<a+4;i++)index.push(i,i+1,i+5,i+1,i+6,i+5)
    }
  }else{
    // Random-bond flagstones. Adjacent courses share the same transverse
    // bed joint while the longitudinal joints shift from course to course.
    let s=start
    while(s<end){
      const next=s+1.66>end?end:s+.76+.58*rng()
      const pieces=3+Math.floor(3*rng())
      let w=-2.51
      for(let i=1;i<=pieces;i++){
        const edge=i===pieces?2.51:-2.51+i*5.02/pieces+(rng()-.5)*.57
        block((s+next)/2,(w+edge)/2,next-s-.017,edge-w-.023,.073+.032*rng(),.75+.42*rng(),false)
        w=edge
      }
      s=next
    }
    for(const side of [-1,1]){
      s=start
      while(s<end){
        const next=s+2.04>end?end:s+.95+.72*rng()
        const t=(s+next)*.5,h=.1+.069*rng(),w=.42+rng()*.18
        const b=side*(2.534+w*.5)
        if(rng()>.059){
          block(t,b,next-s-.043,w,h,.47+.38*rng(),true)
          if(rng()<.088)waymark(t,b,h+.021)
        }
        if(rng()<.67){
          const r=.11+rng()**2*.49
          block(t,side*(3.2+r*.6+1.21*rng()),r*1.31,r,.04+r*.31,.53+.39*rng(),true)
        }
        s=next
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('finish',new T.Float32BufferAttribute(style,4))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

export function causeway(world,shared,land,sun){
  const rng=seed(842937),{material,bind}=limestone(shared,sun)
  const relief=[]
  function add(start,end,bed){
    const mesh=new T.Mesh(pavement(start,end,rng,bed),material)
    mesh.name=bed?'Limestone roadbed':'Flagstones and brass waymarks'
    mesh.onBeforeRender=bind
    world.add(mesh)
    return mesh
  }
  add(0,lap.distance,true)
  for(let s=0;s<lap.distance;s+=span)relief.push(add(s,s+span,false))
  return eye=>{
    for(const mesh of relief){
      const b=mesh.geometry.boundingSphere
      mesh.visible=b.center.distanceToSquared(eye)<(134+b.radius)**2
    }
  }
}
