import * as T from 'three'
import {seed,tau,sin,cos} from '../../keep/studio.js'
import {k} from './plan.js'

// Lamps sit in the same coordinate system as the landings. Only nearby
// pools need live lights. A tight falloff plus a small fade band prevents
// the abrupt change at an open window or at the porch threshold.
export function pools(root,design){
  // The glazed promenade rises twice. Follow the walking surface so the
  // warm pool stays above head height on both flights and the landing.
  const bridge=x=>k+(design?.bridgeRise?.(x)??0)
  const locations=[
    [3.52,5.25,.04,59,12],[-3.9,5,-3.55,33,8],[6.61,8.59,-4.18,13,7],
    [-13.57,13.74,-6,62,12],[16.32,12.8,-8.12,51,13],[-11.47,3.33,2.95,29,9],
    [2,bridge(2)+2.93,2.16,16,8],[-6.34,-1.95,-5.49,14,5],[7.48,.36,-2.87,16,6],
    [-1.5,bridge(-1.5)+2.92,2.16,15,7],[5.5,bridge(5.5)+2.92,2.16,15,7],
    [-1.16,1.52,-1.4,4.6,3.65,0xffc77e],[-7.05,3.615,.12,5.4,4.1,0xffd59b],
    [-10.44,4.11,-.87,8,5.4,0xffc780],[15.75,2.78,3.25,7,4.45,0xffad63],
    [-7.66,.94,-1.295,5.84,5,0xff711f],[16.72,5.751,3.42,16,7],
    [13.57,1.59,6.11,2.2,3.21,0xffbd7b],[17.91,2.46,5.2,4.8,3.6,0xffcf89],
    [18.84,2.42,-.92,4.9,3.5,0xffcf89],
    [15.44,5.83,.14,28,9],[11.6,5.88,4.8,14,5],[5.37,-2.74,1.12,44,9],[-4.99,-2.16,2.7,38,8],
    [13.99,-2.18,.14,29,8],[-6.33,-8.71,-4.95,11,6],[-6.33,-13.9,-.81,12,6],
    [-.2,-13.39,.19,83,12,0x76ccff],[-3.34,-15.47,-1.21,12,5],
    [-17.42,23.95,7.2,18,6],[20.36,24.81,1.68,35,12],[-24.47,16.31,1.47,32,8],
    [26.85,17.65,1.11,34,9],[28.24,11.88,-10.22,28,9],[1.78,10.88,-12.75,18,7],
    [-16.68,19.41,-9.1,25,7],[17.66,18.6,-8.49,25,8],[-13.67,17.35,2.82,24,9],
    [14.57,14.79,2.53,18,8],[-1.07,1.86,3.25,9,4],[-18.15,3.7,1.2,21,8]
  ].concat(design?.lamps??[]).map(([x,y,z,I,D,c=0xffb55d])=>({
    p:new T.Vector3(x,y+(x>=10&&y>9?design?.east.offset??0:0),z),I,D,c
  }))
  const lights=Array.from({length:7},()=>new T.PointLight(0xffba68,1,8,2))
  root.add(...lights)
  const slots=new Map()
  return (camera,walk,dt,reset,time=0)=>{
    const fire=1+.137*sin(8*time)+.078*cos(16*time)+.054*sin(23*time)
    for(const item of locations){
      const d=item.p.distanceTo(camera.position)
      // Fade the actual output too. Otherwise an unfilled slot can leave
      // a distant fixture lit at full strength beyond its selection range.
      const visible=walk?1-T.MathUtils.smoothstep(d,item.D+1,item.D+6):1
      item.power=item.I*visible*(item.c===0xff711f?fire:1)
      item.value=walk?item.I/(1+d*d)*Math.max(0,1-d/(item.D+6)):0
    }
    const nearest=walk?locations.slice().sort((a,b)=>b.value-a.value).slice(0,7):locations.slice(0,7)
    const fade=reset?1:1-Math.exp(-dt*9)
    for(const [s,item] of slots){
      if(nearest.includes(item))s.intensity+=(item.power-s.intensity)*fade
      else{
        s.intensity*=1-fade
        if(s.intensity<.45)slots.delete(s)
      }
    }
    for(const item of nearest){
      if([...slots.values()].includes(item))continue
      const lamp=lights.find(l=>!slots.has(l))
      if(!lamp)continue
      lamp.position.copy(item.p);lamp.color.setHex(item.c)
      lamp.distance=item.D;lamp.intensity=item.power*fade
      slots.set(lamp,item)
    }
  }
}

// One multisampled colour and depth pass. Reconstruct local geometry on
// screen so even small books, chair feet and turned rails have contact
// shadows. Mip levels provide a soft veil around high-luminance lamps.
export function finish(renderer){
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const gl=renderer.getContext()
  const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,hdr?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)
  const target=new T.WebGLRenderTarget(8,8,{
    type:hdr?T.HalfFloatType:T.UnsignedByteType,
    generateMipmaps:true,minFilter:T.LinearMipMapLinearFilter,
    depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
    samples:samples?.length?Math.min(2,samples[0]):0
  })
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const size=new T.Vector2()
  const u={frame:{value:target.texture},depthMap:{value:target.depthTexture},
    px:{value:new T.Vector2()},proj:{value:new T.Vector4()},walk:{value:0}}
  const mat=new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 tex;
      void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    uniform sampler2D frame,depthMap;
    uniform vec4 proj;
    uniform vec2 px;
    uniform float walk;
    varying vec2 tex;
    vec3 positionAt(vec2 p){
      float z=texture2D(depthMap,p).r;
      float d=walk>.5?proj.x*proj.y/(proj.y-z*(proj.y-proj.x)):mix(proj.x,proj.y,z);
      return vec3((2.*p-1.)*proj.zw*mix(1.,d,walk),-d);
    }
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
    float cavity(vec3 center,float seed){
      if(-center.z>mix(189.,44.,walk))return 0.;
      vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
      vec3 r=positionAt(tex+dx)-center,l=center-positionAt(tex-dx);
      vec3 t=positionAt(tex+dy)-center,b=center-positionAt(tex-dy);
      vec3 n=cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b);
      n*=inversesqrt(max(1.e-19,dot(n,n)));
      float occ=0.;
      float scale=proj.w*mix(1.,-center.z,walk);
      float radius=mix(1.04,.69,walk);
      vec2 spread=vec2(px.x/px.y,1.)*clamp(.45*radius/scale,px.y*3.,.087);
      float theta=6.283185*seed;
      vec2 dir=vec2(cos(theta),sin(theta));
      for(int i=0;i<18;i++){
        float q=(float(i)+.73)/18.;
        vec2 tap=tex+dir*spread*(.04+.96*q*q);
        vec3 d=positionAt(tap)-center;
        float dd=dot(d,d);
        float cosine=(dot(n,d)-.0025)*inversesqrt(dd+.00001);
        occ+=max(0.,cosine-.085)*max(0.,1.-dd/(radius*radius));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      return clamp(occ*.164,0.,.79);
    }
    void main(){
      vec3 p=positionAt(tex);
      float rnd=hash(gl_FragCoord.xy);
      vec3 color=texture2D(frame,tex).rgb;
      float shadow=cavity(p,rnd);
      color*=vec3(1.)-shadow*vec3(.92,.995,1.);
      vec3 m=textureLod(frame,tex,3.3).rgb;
      vec3 a=textureLod(frame,tex,4.7).rgb;
      vec3 b=textureLod(frame,tex,5.9).rgb;
      vec3 haze=max(m-.63,0.)*.126+max(a-.42,0.)*.154+max(b-.34,0.)*.114;
      color+=haze*mix(.49,1.,walk);
      float d=length(tex-.5);
      color*=1.018-mix(.21,.54,walk)*smoothstep(.215,.86,d);
      color=mix(color,vec3(dot(color,vec3(.232,.68,.088))),.066*walk);
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=vec3((rnd-.5)*.012);
    }`})
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
  return (world,eye)=>{
    renderer.getDrawingBufferSize(size)
    if(size.x!==target.width||size.y!==target.height){
      target.setSize(size.x,size.y)
      u.px.value.set(1/size.x,1/size.y)
    }
    const m=eye.projectionMatrix.elements
    u.proj.value.set(eye.near,eye.far,1/m[0],1/m[5])
    u.walk.value=eye.isPerspectiveCamera?1:0
    renderer.setRenderTarget(target)
    renderer.render(world,eye)
    renderer.setRenderTarget(null)
    renderer.render(scene,camera)
  }
}

export function motes(parent){
  const rng=seed(313)
  const geo=new T.BufferGeometry(),points=[]
  for(const [x,y,z,r] of [[1,5,0,8],[-12,2,1,4],[16,3,1,5],[-12,12,-7,6],[16,12,-8,6],[0,24,2,6],[14,24,3,6],[0,-4,1,5],[-1,-15,0,5]]){
    for(let i=0;i<145;i++)points.push(x+(rng()-.5)*r*2,y+(rng()-.45)*r,z+(rng()-.5)*r*2)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  const time={value:0}
  const mat=new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{time},
    vertexShader:`uniform float time; varying float light;
    void main(){
      vec3 p=position; float q=p.x*.91+p.y*13.57+p.z*3.976;
      p+=vec3(.16*sin(q+time*.27),.23*sin(q*2.+time*.30),.26*cos(q*.3+time*.15));
      vec4 v=modelViewMatrix*vec4(p,1.);
      light=(.26+.19*sin(q*11.+time*.61))*smoothstep(0.,1.7,-v.z)*(1.-smoothstep(8.,17.,-v.z));
      gl_PointSize=clamp(10./-v.z,1.1,4.);
      gl_Position=projectionMatrix*v;
    }`,
    fragmentShader:`varying float light; void main(){gl_FragColor=vec4(1.,.81,.52,light*(1.-smoothstep(.05,.5,length(gl_PointCoord-.5))));}`
  })
  const dust=new T.Points(geo,mat);parent.add(dust)
  return t=>time.value=t
}
