import * as T from 'three'
import {ease} from './circuit.js'
import {refraction} from './shoals.js'

// An independent migration. It crosses the southern water for less than
// a minute, then dives. The next crossing falls at a different stop.
export function passage(time){
  const t=time%1531-60
  if(Math.abs(t)>=22)return null
  const fade=ease(22,11,Math.abs(t))
  return {x:84+3.9*t,z:144-t-.046*t*t,course:Math.atan2(-1-.092*t,3.9),
    depth:6.45+.7*Math.cos(.52*t)+10*(1-fade),fade}
}

// Dorsal surface of a ray, from rounded forehead to a long swept
// pectoral fin on either side. The tissues are animated in the vertex
// shader before the same refraction step used by the little trout.
function mantle(){
  const points=[],uv=[],ix=[]
  function patch(width,length,id,sample){
    for(let i=0;i<=length;i++)for(let j=0;j<=width;j++){
      const u=j/width,v=i/length,k=points.length/3
      points.push(...sample(u,v))
      uv.push(u,v,id)
      if(i&&j)ix.push(k-width-2,k-width-1,k-1,k-1,k-width-1,k)
    }
  }
  patch(80,32,0,(u,v)=>{
    const a=Math.abs(2*u-1),nose=10.2-6.8*a-11.7*a*a
    const span=21.6*(1-a)**.72*(1-.2*Math.sin(a*Math.PI*2))
    const crown=Math.sin(Math.PI*v)**.65*(.75+2.35*Math.exp(-a*a*21))
    return [nose-v*span,crown*(1-a),25*(u*2-1)]
  })
  for(const side of [-1,1]){
    patch(8,18,1,(u,v)=>[7.7+7*v,.3+.63*Math.sin(u*3.14)-.72*v,
      side*(3.14+1.27*Math.sin(v*3.5)+(u-.5)*(2.6-1.91*v))])
  }
  for(const side of [0,-1,1]){
    patch(4,70,2,(u,v)=>[-9-v*(side?26:39),.5+v*Math.cos(v*7),
      side*(1.46+v*5)+(u-.5)*(side?.64:1.3)*(1-.88*v)])
  }
  // A diffuse pool of scattered light and a faint train in the water.
  patch(28,22,3,(u,v)=>[(v-.62)*92,0,(2*u-1)*42])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('tissue',new T.Float32BufferAttribute(uv,3))
  g.setIndex(ix)
  return g
}

export function moonray(world,shared){
  const path=new T.Vector4(),alpha={value:0}
  const shader=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    uniforms:{...shared,swimmer:{value:path},brightness:alpha},
    vertexShader:`
      uniform vec4 swimmer;
      uniform vec3 lakeEye;
      uniform float time;
      uniform bool mirrorPass;
      attribute vec3 tissue;
      varying vec3 skin,site;
      varying vec2 local;
      ${refraction}
      void main(){
        if(mirrorPass){gl_Position=vec4(2.,2.,2.,1.);return;}
        skin=tissue;
        local=position.xz;
        vec3 p=position;
        float span=abs(p.z)*.04;
        float tick=time*.94;
        if(skin.z<1.5){
          // The outer wing follows the shoulder. Bank as the animal turns.
          float beat=tick-3.1*span+.122*p.x;
          p.y+=span*(4.35*sin(beat)+sign(p.z)*.75*sin(.43*tick));
          p.z*=1.-.114*span*cos(beat)*cos(beat);
        }else if(skin.z<2.5){
          p.z+=skin.y*3.5*sin(.83*tick+.25*p.x);
          p.y+=skin.y*1.7*cos(.83*tick+.17*p.x);
        }
        float a=swimmer.w;
        p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
        site=p+swimmer.xyz;
        vec2 surf=crossing(site);
        surf+=.023*site.y*sin(surf.yx*vec2(1.63,1.22)+time*vec2(1.8,-1.45));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(surf.x,.035,surf.y,1.);
      }`,
    fragmentShader:`
      uniform vec3 lakeEye;
      uniform float time,brightness;
      uniform sampler2D grain;
      uniform vec4 weather;
      varying vec3 skin,site;
      varying vec2 local;
      void main(){
        vec3 toEye=lakeEye-site;
        float dist=length(toEye);
        float height=lakeEye.y/dist;
        vec2 n=texture2D(grain,site.xz*vec2(.08,.18)+time*vec2(.009,-.026)).rg-.5;
        float shimmer=.84+.46*n.x+.3*n.y;
        vec2 p=vec2(local.x,abs(local.y));
        float t=time*.94;
        vec3 light=vec3(.018,.54,.89),pearl=vec3(.39,1.55,1.45);
        vec3 c;
        if(skin.z>2.5){
          vec2 d=vec2((p.x+4.)/17.,p.y/18.);
          c=light*.161*exp(-dot(d,d));
          float wake=1.-smoothstep(.0,4.,abs(p.y+(.29*p.x)+n.x));
          c+=vec3(.004,.072,.134)*wake*smoothstep(-48.,-16.,p.x)*(1.-smoothstep(-19.,-5.,p.x));
        }else if(skin.z>1.5){
          c=pearl*(1.-.84*skin.y)*(.45+.23*cos(t+p.x*.8));
        }else if(skin.z>.5){
          c=mix(light,pearl,smoothstep(.35,.5,abs(skin.x-.5)))*.65;
        }else{
          float a=p.y*.04;
          float rim=1.-smoothstep(.004,.092,min(skin.y,1.-skin.y));
          float crest=exp(-.12*p.y*p.y);
          float stripe=sin(.97*p.x+.36*p.y+.021*p.y*p.y+1.2*sin(p.y*.25));
          float ribs=smoothstep(.63,.99,stripe)*(.36+.64*skin.y);
          vec2 cells=(p+vec2(0.,.05*p.x*p.x))*vec2(.54,.56);
          cells.x+=.38*sin(floor(cells.y)*2.1);
          float speck=1.-smoothstep(.07,.19,length(fract(cells)-.5));
          float stars=speck*(.83+.5*sin(t*.7+floor(cells.x)*4.9));
          float pulse=.67+.32*sin(1.5*t-a*5.+p.x*.27);
          c=vec3(.034,.073,.31)+light*(.26+.31*crest+.21*ribs)*pulse;
          c+=pearl*(.79*rim+.17*ribs+stars)*(.62+.38*pulse);
        }
        float clear=smoothstep(.018,.27,height)*(1.-smoothstep(255.,510.,dist));
        gl_FragColor=vec4(c*shimmer,brightness*clear*exp(.082*site.y)*(1.-.44*weather.y));
      }`
  })
  const mesh=new T.Mesh(mantle(),shader)
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.name='Moonray of the southern lake'
  world.add(mesh)
  return (time,eye)=>{
    const q=shared.daylight.value===0&&passage(time)
    mesh.visible=!!q&&eye.y>.12&&Math.hypot(q.x-eye.x,q.z-eye.z,eye.y)<530
    if(!mesh.visible)return
    path.set(q.x,-q.depth,q.z,q.course)
    alpha.value=q.fade
  }
}
