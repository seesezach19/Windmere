import * as T from 'three'
import {seed,tau} from './studio.js'
import {air} from './shore.js'
import {reflectionShell} from './keep-reflection.js'
import {bakeRainCover,rainBounds} from './rain-cover.js'
import {rainGlass} from './rain-glass.js'

// All the banks share a draw. The near edge disperses when the eye flies
// through a bank. The cards roll over one another at different speeds.
export function valleyMist(world,shared,land){
  const r=seed(6793),geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  const places=[],profiles=[]
  function bank(x,y,z,width,height,opacity){
    places.push(x,y,z,opacity)
    profiles.push(width,height,tau*r(),.45+.78*r())
  }
  for(let i=0;i<104;i++){
    const a=tau*r(),d=280+r()*563
    const x=Math.sin(a)*d,z=Math.cos(a)*d
    const h=land.sample(x,z).y
    bank(x,h+8+r()*22,z,98+165*r(),18+46*r(),.28+.43*r())
  }
  for(let i=0;i<49;i++){
    const x=r()*461-225,z=r()*371-195
    if(land.shore(x,z)<-8)bank(x,2.2+r()*5.1,z,64+138*r(),7.1+14*r(),.264+.34*r())
  }
  for(let i=0;i<8;i++){
    bank(-45+i*22,7+10*r(),-184+19*r(),78,16+24*r(),.41)
    bank(141+i*13,10+8*r(),-83+25*r(),65,25+12*r(),.38)
  }
  geo.setAttribute('place',new T.InstancedBufferAttribute(new Float32Array(places),4))
  geo.setAttribute('profile',new T.InstancedBufferAttribute(new Float32Array(profiles),4))
  geo.instanceCount=places.length/4
  const sheet=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,uniforms:shared,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      uniform vec4 weather;
      uniform float mistBank;
      uniform bool mirrorPass;
      attribute vec4 place,profile;
      varying vec2 cell,patchUV;
      varying float opacity;
      varying vec3 origin;
      void main(){
        float t=weather.w,phase=profile.z;
        float progress=fract(t*.0097*profile.w+phase);
        vec3 center=place.xyz+vec3(109.*(progress-.5),2.75*sin(phase+t*.102),43.*(progress-.5));
        vec4 view=modelViewMatrix*vec4(center,1.);
        cell=position.xy*2.;
        patchUV=position.xy*vec2(.42,.146)+vec2(phase-.0026*t,.31*phase+.003*t);
        float fade=smoothstep(29.,126.,-view.z)*(1.-smoothstep(771.,1210.,-view.z));
        opacity=place.w*sin(3.14159*progress)*fade*(.13+mistBank*.85);
        vec2 offset=position.xy*profile.xy;
        origin=center+vec3(offset,0.)*mat3(modelViewMatrix);
        view.xy+=offset;
        gl_Position=projectionMatrix*view;
        if(opacity<.006||mirrorPass)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:air+`
      varying vec2 cell,patchUV;
      varying float opacity;
      varying vec3 origin;
      void main(){
        float d=dot(cell,cell);
        if(d>1.) discard;
        float coarse=texture2D(grain,patchUV).r;
        float curl=texture2D(grain,patchUV*2.843+coarse*.081).r;
        float smoke=smoothstep(.21,.847,coarse*.68+curl*.44-.307*d);
        float sun=daylight*sunPath(origin)*smoothstep(.62,1.19,cloudShade(origin));
        vec3 tint=mix(horizonLight,vec3(1.655,1.81,1.9)*tonality,.36+.26*cell.y);
        tint*=1.-.23*daylight;
        tint+=sun*(.27+.36*sunbreak+.29*twilight)*mix(vec3(1.04,1.,.93),vec3(1.79,.73,.25),twilight);
        gl_FragColor=vec4(tint*(.86+.29*curl),opacity*smoke*(1.-smoothstep(.03,1.,d)));
      }`
  }))
  sheet.name='Mist rolling through the glens'
  sheet.renderOrder=3
  sheet.frustumCulled=false
  world.add(sheet)
}

// Rain runs on a repeating 3D lattice around the viewer. The falling
// positions stay fixed in lake coordinates through camera pans and turns.
// A single rain shadow moves with the suspension, including roll and pitch.
export function rainfall(world,shared,mobile,house){
  const cover={value:null},toHouse={value:new T.Matrix4()},wetness={value:0}
  rainGlass(house,{toHouse,wetness,weather:shared.weather,daylight:shared.daylight})
  const count=mobile?14336:23680,r=seed(1193)
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
  geo.setAttribute('birth',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},r),4))
  const sheet=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{...shared,cover,toHouse,bounds:{value:rainBounds}},
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
    attribute vec4 birth;
    uniform float daylight,viewHeight,sunbreak;
    uniform vec4 weather;
    uniform vec3 lakeEye;
    uniform bool mirrorPass;
    varying vec2 shape;
    varying float alpha;
    uniform mat4 toHouse;
    uniform sampler2D cover;
    uniform vec4 bounds;
    bool roof(vec4 world){
      vec3 p=(toHouse*world).xyz;
      vec2 uv=(p.xz-bounds.xy)/bounds.zw;
      if(any(lessThan(uv,vec2(0.)))||any(greaterThanEqual(uv,vec2(1.))))return false;
      float top=texture2D(cover,uv).r;
      // Reject the whole streak before its lower tip enters the roof.
      return top>0.&&p.y<top+.34;
    }
    void main(){
      float t=weather.w,rate=birth.w;
      vec3 cell=vec3(40.,36.,40.);
      float speed=16.+11.*rate;
      vec3 velocity=vec3(5.6,-speed,2.24);
      vec3 drop=birth.xyz*cell+t*velocity;
      drop+=vec3(1.,0.,.4)*.76*sin(t*1.65+birth.y*6.28);
      vec3 p=lakeEye+mod(drop-lakeEye+.5*cell,cell)-.5*cell;
      vec4 world=modelMatrix*vec4(p,1.);
      vec4 v=viewMatrix*world;
      float dist=length(v.xyz);
      vec3 dir=mat3(modelViewMatrix)*velocity;
      vec2 axis=normalize(dir.xy+vec2(.00001));
      float units=2.*max(1.,-v.z)/(projectionMatrix[1][1]*viewHeight);
      v.xyz+=dir*position.y*(.011+.011*rate);
      v.xy+=vec2(-axis.y,axis.x)*position.x*max(.008,1.26*units);
      alpha=(.095+.29*rate)*smoothstep(1.65,5.7,dist)*(1.-smoothstep(8.,19.,dist));
      alpha*=smoothstep(.01,.28,weather.y)*(.51+.49*daylight);
      shape=2.*position.xy;
      gl_Position=projectionMatrix*v;
      if(alpha<.002||mirrorPass||p.y<0.||roof(world))gl_Position=vec4(2.,2.,2.,1.);
    }`,
    fragmentShader:`
      varying float alpha;
      varying vec2 shape;
      uniform float daylight,sunbreak;
      void main(){
        float fade=(1.-shape.y*shape.y)*(1.-shape.x*shape.x);
        vec3 tint=mix(vec3(.347,.516,.82),vec3(.882,1.19,1.53),daylight);
        gl_FragColor=vec4(tint+sunbreak*vec3(1.3,.62,.1),alpha*fade);
      }`
  }))
  sheet.name='Passing shower'
  sheet.renderOrder=9
  sheet.frustumCulled=false
  world.add(sheet)
  return rain=>{
    wetness.value=rain
    sheet.visible=rain>.014
    if(!sheet.visible)return
    if(!cover.value)cover.value=bakeRainCover(reflectionShell(house))
    house.updateWorldMatrix(true,false)
    toHouse.value.copy(house.matrixWorld).invert()
    geo.instanceCount=Math.floor(count*rain**.72)
  }
}
