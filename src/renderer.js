import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

const vertexShader=`
varying vec2 st;
void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}
`
function shader(uniforms,fragmentShader){
  const mat=new T.ShaderMaterial({
    uniforms:Object.fromEntries(Object.entries(uniforms).map(([k,v])=>[k,{value:v}])),
    vertexShader,fragmentShader,depthTest:false,depthWrite:false
  })
  return new FullScreenQuad(mat)
}

export function makeRenderer(canvas,scene,camera,sun,cloud){
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const target={type:hdr?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false}
  const main=new T.WebGLRenderTarget(1,1,{...target,samples:matchMedia('(pointer:coarse)').matches?0:4,depthBuffer:true,depthTexture:new T.DepthTexture(1,1)})
  const atmosphere=new T.WebGLRenderTarget(1,1,target)
  const haze=new T.WebGLRenderTarget(1,1,target)
  const bloom=new T.WebGLRenderTarget(1,1,target)
  const worldFromClip=new T.Matrix4()
  const light=new T.Vector3()
  const eye=new T.Vector3()
  const pixel=new T.Vector2()
  // Integrate direct sunlight only along the visible part of the eye ray.
  // One channel stores ambient occlusion and one the shaft illumination.
  const lighting=shader({cloud,weather:new T.Vector2(),depth:main.depthTexture,sunDepth:null,worldFromClip,lightMatrix:sun.shadow.matrix,eye,light,pixel,limits:new T.Vector2(camera.near,camera.far)},`
    #include <packing>
    varying vec2 st;
    uniform sampler2D depth, sunDepth,cloud;
    uniform vec2 weather;
    uniform mat4 worldFromClip,lightMatrix;
    uniform vec3 eye,light;
    uniform vec2 pixel,limits;
    float depthAt(vec2 uv){return texture2D(depth,uv).x;}
    float z(float d){return -perspectiveDepthToViewZ(d,limits.x,limits.y);}
    void main(){
      float depthHere=depthAt(st), dist=z(depthHere);
      vec4 world=worldFromClip*vec4(st*2.-1.,depthHere*2.-1.,1.);
      vec3 toSurface=world.xyz/world.w-eye;
      float len=length(toSurface);
      vec3 dir=toSurface/len;
      float ao=0., rays=0.;
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(dist<15.){
        vec2 radius=vec2(pixel.x/pixel.y,1.)*min(.046,.115/dist);
        float angle=noise*6.283;
        vec2 v=vec2(cos(angle),sin(angle));
        for(int i=0;i<8;i++){
          vec2 off=v*radius*(float(i)+1.)*.125;
          float front=dist-z(depthAt(st+off));
          float back=dist-z(depthAt(st-off));
          float weight=1.-smoothstep(.03,.28,max(abs(front),abs(back)));
          ao+=smoothstep(.004,.071,front+back)*weight*.111;
          v=mat2(.7374,.6755,-.6755,.7374)*v;
        }
      }
      if(eye.z>-5.5&&length(eye.xz)<9.){
        float maxD=min(len,11.);
        vec3 stepRay=dir*maxD/20.;
        vec3 base=(lightMatrix*vec4(eye,1.)).xyz;
        vec3 stepLight=(lightMatrix*vec4(stepRay,0.)).xyz;
        for(int i=0;i<20;i++){
          float u=float(i)+noise;
          vec3 p=eye+stepRay*u;
          vec3 sc=base+stepLight*u;
          float shadow=unpackRGBAToDepth(texture2D(sunDepth,sc.xy));
          float inside=p.y>4.7?1.-smoothstep(4.,4.33,length(p.xz)):
            smoothstep(-4.35,-3.6,p.z)*(1.-smoothstep(4.35,4.65,abs(p.x)));
          inside*=1.-smoothstep(3.85,4.2,p.z);
          rays+=step(sc.z,shadow+.0002)*inside;
        }
        float phase=pow(max(dot(dir,light),0.),5.);
        rays*=maxD/20.*(.0031+.041*phase);
      }
      // Ground-hugging banks of mist. Integrating to the first opaque
      // surface leaves clear silhouettes on the near trees and window frames.
      float veil=0.;
      if(len>8.){
        float stride=min(len,122.)*.1;
        for(int i=0;i<10;i++){
          float t=(float(i)+noise)*stride;
          vec3 q=eye+dir*t;
          vec2 uv=(q.xz+weather)*vec2(.00027,.00048);
          float n=texture2D(cloud,uv).r*.7+texture2D(cloud,uv*2.9).r*.3;
          float bank=clamp((abs(q.z)-39.)*.17,0.,11.);
          float height=q.y+4.7-bank-4.*(n-.45);
          float density=exp(-height*height*.105)*(.15+.85*n);
          density+=.15*exp(-.015*abs(q.y-6.))*smoothstep(14.,100.,t);
          veil+=density*stride*smoothstep(9.,29.,length(q.xz))*.014;
        }
      }
      gl_FragColor=vec4(ao,rays,1.-exp(-veil),1.);
    }`)
  const glow=shader({source:main.texture,pixel},`
    varying vec2 st;
    uniform sampler2D source;
    uniform vec2 pixel;
    void main(){
      vec3 sum=vec3(0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec3 col=texture2D(source,st+vec2(i,j)*pixel*1.45).rgb;
        sum+=clamp(col-.46,0.,6.);
      }
      gl_FragColor=vec4(sum/9.,1.);
    }`)
  const blur=shader({source:haze.texture,pixel},`
    varying vec2 st;
    uniform sampler2D source;
    uniform vec2 pixel;
    void main(){
      vec3 sum=texture2D(source,st).rgb;
      vec2 r=vec2(1.,0.);
      for(int i=1;i<=16;i++){
        sum+=texture2D(source,st+pixel*r*(1.94*float(i))).rgb;
        r=mat2(.7374,.6755,-.6755,.7374)*r;
      }
      gl_FragColor=vec4(sum/17.,1.);
    }`)
  const finish=shader({source:main.texture,lighting:atmosphere.texture,bloom:bloom.texture,pixel},`
    varying vec2 st;
    uniform sampler2D source,lighting,bloom;
    uniform vec2 pixel;
    void main(){
      vec3 color=texture2D(source,st).rgb;
      vec3 sum=texture2D(lighting,st).rgb*2.;
      for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2)
        sum+=texture2D(lighting,st+pixel*vec2(i,j)*1.65).rgb;
      sum/=6.;
      color=color*(1.-sum.x*1.11)+vec3(1.,.802,.583)*sum.y;
      color=mix(color,vec3(.259,.328,.408),sum.z);
      color+=texture2D(bloom,st).rgb*.181;
      float vignette=dot(st-.5,st-.5);
      color*=1.02-.81*vignette;
      // Cool shadows and muted leather tones, preserving the warm wax highlights.
      float value=dot(color,vec3(.22,.71,.07));
      color=mix(vec3(value),color,.84);
      color*=mix(vec3(.85,.937,1.09),vec3(1.036,.981,.922),smoothstep(.003,.21,value));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      gl_FragColor.rgb=gl_FragColor.rgb*.965+vec3(.014,.019,.032)+(grain-.5)*.017;
    }`)
  function pass(quad,to){
    renderer.setRenderTarget(to)
    quad.render(renderer)
  }
  function resize(scale){
    const ratio=Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/(innerWidth*innerHeight)))*scale
    const w=Math.round(innerWidth*ratio), h=Math.round(innerHeight*ratio)
    renderer.setSize(w,h,false)
    camera.aspect=innerWidth/innerHeight
    camera.fov=Math.min(87,Math.max(60,2*Math.atan(.93/camera.aspect)*180/Math.PI))
    camera.updateProjectionMatrix()
    pixel.set(1/w,1/h)
    main.setSize(w,h)
    atmosphere.setSize(Math.ceil(w/2),Math.ceil(h/2))
    haze.setSize(Math.ceil(w/4),Math.ceil(h/4))
    bloom.setSize(Math.ceil(w/6),Math.ceil(h/6))
  }
  // Capture reflected light in the furnished cabin once. Materials sample the
  // filtered cubemap at their current view angle and roughness as they move.
  function reflect(){
    const cube=new T.WebGLCubeRenderTarget(128,{type:target.type})
    const probe=new T.CubeCamera(.07,650,cube)
    probe.position.set(0,1.85,-1.65)
    const pmrem=new T.PMREMGenerator(renderer)
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.needsUpdate=true
    probe.update(renderer,scene)
    scene.environment=pmrem.fromCubemap(cube.texture).texture
    scene.environmentIntensity=.305
    cube.dispose()
    pmrem.dispose()
    renderer.shadowMap.autoUpdate=true
  }
  function render(t=0,distance=12){
    lighting.material.uniforms.weather.value.set(distance+.321*t,-t*.207)
    renderer.setRenderTarget(main)
    renderer.render(scene,camera)
    worldFromClip.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    eye.copy(camera.position)
    light.copy(sun.position).sub(sun.target.position).normalize()
    lighting.material.uniforms.sunDepth.value=sun.shadow.map.texture
    pass(lighting,atmosphere)
    pass(glow,haze)
    pass(blur,bloom)
    pass(finish,null)
  }
  return {render,resize,reflect,renderer}
}
