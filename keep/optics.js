import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {ridgeShadow,cloudLightPath} from './relight.js'

// Preserve highlights until the final pass. Contact shading is calculated
// from paired depths so an uninterrupted slanted surface is left unchanged.
export function optics(renderer,scene,camera,sun,west,sky,mobile){
  const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  const frame=new T.WebGLRenderTarget(1,1,{type,samples:matchMedia("(pointer: coarse)").matches?0:4,depthTexture:new T.DepthTexture(1,1)})
  const half=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
  const pixel=new T.Vector2(),size=new T.Vector2()
  function pass(values,fragmentShader){
    return new FullScreenQuad(new T.ShaderMaterial({
      uniforms:Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}])),
      depthTest:false,depthWrite:false,
      vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader
    }))
  }
  const toWorld=new T.Matrix4(),eye=new T.Vector3()
  const pre=pass({image:frame.texture,depth:frame.depthTexture,toWorld,pixel,limits:new T.Vector2(camera.near,camera.far),
    grain:sky.grain.value,weather:sky.weather.value,circuit:new T.Vector2(),lakeEye:sky.lakeEye.value,shafts:0,
    ridgeDepth:sky.ridgeDepth.value,ridgeTransform:sky.ridgeTransform.value,bounceField:sky.bounceField.value,dusk:0,
    eye,beam:new T.Vector3(),day:1,aboard:false,sunMap:null,westMap:null,sunMatrix:sun.shadow.matrix,westMatrix:west.shadow.matrix},`
    #include <packing>
    ${ridgeShadow}
    ${cloudLightPath}
    uniform sampler2D image;
    uniform highp sampler2D depth;
    uniform mat4 toWorld,sunMatrix,westMatrix;
    uniform highp sampler2D sunMap,westMap;
    uniform vec3 eye,beam,lakeEye;
    uniform vec2 circuit;
    uniform vec4 weather;
    uniform float shafts;
    uniform sampler2D grain;
    uniform float day,dusk;
    uniform bool aboard;
    uniform vec2 limits,pixel;
    varying vec2 st;
    float range(vec2 at){
      return -perspectiveDepthToViewZ(texture2D(depth,at).r,limits.x,limits.y);
    }
    // Integrate only through sunlit air in front of the first visible
    // surface. The shadow cameras are orthographic, so interpolation between
    // the transformed endpoints is linear even near the edge of the lens.
    float stream(sampler2D occlusion,mat4 light,vec3 segment,float jitter){
      vec3 origin=(light*vec4(eye,1.)).xyz;
      vec3 stepUV=(light*vec4(segment/16.,0.)).xyz;
      vec3 p=origin+jitter*stepUV;
      float sum=0.;
      for(int i=0;i<16;i++){
        float blocker=unpackRGBAToDepth(texture2D(occlusion,p.xy));
        if(all(lessThan(abs(p.xy-.5),vec2(.5))))sum+=smoothstep(-.0001,.0006,blocker-p.z);
        p+=stepUV;
      }
      return sum*length(segment)/16.;
    }
    void main(){
      float depthSample=texture2D(depth,st).r;
      float z=-perspectiveDepthToViewZ(depthSample,limits.x,limits.y),shade=0.;
      // Keep contact detail on the manor from any orbit distance. On the
      // open grass, let grove and sun shadows take over beyond the near field.
      vec4 world=toWorld*vec4(st*2.-1.,depthSample*2.-1.,1.);
      float radiusXZ=length(world.xz)/max(world.w,.0001);
      float contact=1.-smoothstep(29.,${mobile?'49.':'72.'},z)*smoothstep(18.,27.,radiusXZ);
      // Depth differences between adjacent rows grow at grazing angles.
      // Exclude the lake plane so flat water cannot shadow itself.
      float elevation=world.y/max(world.w,.0001)-eye.y+lakeEye.y;
      contact*=smoothstep(.036,.21,abs(elevation));
      vec3 shine=vec3(0.);
      float a=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      vec2 v=vec2(cos(a),sin(a));
      // Widen the footprint with distance to retain contact between
      // outcrops, tree roots and the ground beyond the first flower beds.
      float ground=smoothstep(18.,27.,radiusXZ)*smoothstep(5.,27.,z);
      float radius=clamp((.92+.49*ground)/z,.001,.063);
      for(int i=0;i<12;i++){
        float k=(float(i)+.57)/12.;
        vec2 d=v*vec2(pixel.x/pixel.y,1.)*k*k*radius;
        if(z<110. && contact>0.){
          float left=z-range(st-d),right=z-range(st+d);
          float spread=max(abs(left),abs(right));
          float delta=(left+right)*.5;
          // Allow for depth quantization on long sightlines across the meadow.
          float bias=.007+.0000022*z*z;
          float reach=1.+.53*ground;
          shade+=smoothstep(bias,bias+(.035+.217*k*k)*reach,delta)*(1.-smoothstep(.37*reach,1.69*reach,spread));
        }
        shine+=clamp(texture2D(image,st+v*pixel*9.*k).rgb-1.25,0.,6.);
        v=mat2(-.73737,.67549,-.67549,-.73737)*v;
      }
      shine/=12.;
      if(aboard){
        vec3 ray=world.xyz/world.w-eye;
        vec3 dir=normalize(ray);
        vec3 segment=dir*min(length(ray),10.);
        float jitter=a/6.283;
        float forward=max(0.,dot(dir,beam));
        float west=max(0.,dot(dir,normalize(vec3(-24.,9.,9.))));
        float haze=stream(sunMap,sunMatrix,segment,jitter)*(.026+.21*pow(forward,9.));
        if(eye.x<1. && eye.y>12. && eye.y<26.){
          haze+=stream(westMap,westMatrix,segment,jitter)*(.018+.132*pow(west,8.));
        }
        shine+=mix(vec3(.087,.125,.24),vec3(1.,.762,.43),day)*haze;
      }
      // Follow the view ray up to opaque depth, sampling only the thin
      // sunlit gaps. Integrate in half resolution and use the bloom gather
      // to filter jitter. The cloud and its shadow share survey coordinates.
      if(shafts>.005&&z>20.){
        vec3 ray=world.xyz/world.w-eye;
        float d=min(605.,length(ray));
        vec3 look=normalize(ray);
        mat2 lake=mat2(circuit.x,-circuit.y,circuit.y,circuit.x);
        vec2 slope=lake*beam.xz/max(.31,beam.y);
        vec2 start=(lakeEye.xz+(330.-lakeEye.y)*slope-weather.w*vec2(3.68,1.472))*.00057;
        const float layers=${mobile?'8.':'14.'};
        vec2 stepUV=(lake*look.xz-look.y*slope)*.00057*(d/layers);
        vec3 rayStep=vec3((lake*look.xz).x,look.y,(lake*look.xz).y)*(d/layers);
        vec3 site=lakeEye+rayStep*(a/6.283);
        vec2 uv=start+stepUV*(a/6.283);
        float radiance=0.;
        for(float i=0.;i<layers;i+=1.){
          float light=textureLod(grain,uv,1.).r;
          // Low sun traverses several banks. Let their translucent edges
          // through so a long grazing path still picks up narrow beams.
          float aperture=1.-smoothstep(.16+.056*dusk,.373+.123*dusk,light);
          if(aperture>.002&&site.y<275.){
            float through=cloudTransmission(uv,slope,day,dusk);
            float density=1.-smoothstep(48.,275.,site.y);
            radiance+=aperture*aperture*(.22+.78*through)*density*(1.-.62*i/layers)*sunPath(site);
          }
          site+=rayStep;
          uv+=stepUV;
        }
        float focus=.26+1.34*pow(max(0.,dot(look,beam)),5.);
        float glow=shafts*focus*(radiance/layers)*min(1.,d/306.);
        // Strands inside the wider shaft are constant in planes containing
        // the sun and the eye. Sampling across those planes keeps the fine
        // silver lining intact when the march step is wider than a gap.
        vec3 sun=vec3((lake*beam.xz).x,beam.y,(lake*beam.xz).y);
        vec2 across=normalize(vec2(sun.z,-sun.x));
        vec2 offset=lake*look.xz-look.y*slope;
        vec2 v=normalize(offset+vec2(.0001));
        vec2 projection=vec2(dot(v,across),dot(v,vec2(-across.y,across.x)));
        vec2 apertureUV=projection*.94+start*.59;
        float filament=texture2D(grain,apertureUV).r;
        float strand=smoothstep(.54,.82,.79*filament+.21*texture2D(grain,apertureUV*3.7).r);
        strand*=smoothstep(29.,405.,d)*smoothstep(-.48,.186,look.y)*(1.-smoothstep(.3,.85,look.y));
        vec3 scatter=mix(vec3(4.6,4.03,3.01),vec3(6.7,3.34,1.19),dusk);
        shine+=scatter*glow*(.157+3.72*strand);
      }
      gl_FragColor=vec4(shine,contact*shade/12.);
    }`)
  const post=pass({image:frame.texture,effects:half.texture,pixel},`
    varying vec2 st;
    uniform sampler2D image,effects;
    uniform vec2 pixel;
    void main(){
      vec3 col=texture2D(image,st).rgb;
      vec4 center=texture2D(effects,st);
      vec3 shine=center.rgb;
      float ao=center.a*3.;
      vec2 dir=vec2(0.,1.);
      for(int i=0;i<12;i++){
        vec4 effect=texture2D(effects,st+dir*pixel*float(i+1)*1.62);
        shine+=effect.rgb;
        if(i<4)ao+=texture2D(effects,st+dir*pixel*2.).a;
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      col*=exp(-1.78*ao/7.);
      col+=shine*.015;
      float edge=dot(st-.5,st-.5);
      col*=1.027-.91*edge;
      col*=mix(vec3(.83,.90,1.05),vec3(1.032,1.,.963),smoothstep(.023,.47,col.g));
      gl_FragColor=vec4(col,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb=gl_FragColor.rgb*.982+vec3(.01,.009,.016);
    }`)
  return (aboard,day,station,visible)=>{
    renderer.getDrawingBufferSize(size)
    if(size.x!==frame.width||size.y!==frame.height){
      frame.setSize(size.x,size.y)
      half.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2))
      pixel.set(1/size.x,1/size.y)
    }
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    toWorld.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    eye.setFromMatrixPosition(camera.matrixWorld)
    const u=pre.material.uniforms
    // Range and contact shading must reconstruct depth with the lens
    // used for this frame, including long exterior shots.
    u.limits.value.set(camera.near,camera.far)
    u.aboard.value=aboard
    u.day.value=day
    u.dusk.value=sky.twilight.value
    u.circuit.value.set(station.c,station.h)
    u.shafts.value=visible?day*(1-sky.weather.value.y)*(.082+.17*sky.mistBank.value+.68*u.dusk.value+1.21*sky.sunbreak.value):0
    u.beam.value.subVectors(sun.position,sun.target.position).normalize()
    u.sunMap.value=sun.shadow.map.texture
    u.westMap.value=west.shadow.map.texture
    renderer.setRenderTarget(half)
    pre.render(renderer)
    renderer.setRenderTarget(null)
    post.render(renderer)
  }
}
