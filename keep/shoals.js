import * as T from 'three'
import {seed,tau} from './studio.js'

const {sin,cos}=Math

// Sections through the gill covers, lateral line and narrow tail wrist.
// X points toward the snout. The fin membranes are thin, two-sided fans.
function trout(){
  const xyz=[],rgb=[],ix=[],fin=[]
  const paint=new T.Color()
  function vertex(x,y,z,colour,membrane=0){
    xyz.push(x,y,z)
    paint.setHex(colour)
    rgb.push(paint.r,paint.g,paint.b)
    fin.push(membrane)
  }
  const rings=[
    [-.365,.046,.016],[-.317,.035,.018],[-.228,.061,.034],[-.102,.097,.061],
    [.058,.118,.084],[.194,.11,.077],[.24,.099,.074],[.279,.096,.072],
    [.353,.067,.055],[.41,.031,.029],[.441,.012,.012]
  ]
  const n=12
  for(const [i,[x,h,w]] of rings.entries()){
    const k=xyz.length/3
    for(let j=0;j<n;j++){
      const a=tau*j/n,c=cos(a),s=sin(a)
      const tint=c>.65?0x2a5753:c>.16?0x96ae78:c>-.25?0xf3885c:0xffecd0
      vertex(x,h*c,w*s,i===6?0x52665b:tint)
      if(i){
        const u=k+j,v=k+(j+1)%n
        ix.push(u-n,v-n,u,u,v-n,v)
      }
    }
    if(i===0||i===rings.length-1)for(let j=2;j<n;j++)
      if(i)ix.push(k,k+j-1,k+j)
      else ix.push(k,k+j,k+j-1)
  }
  function fan(points,colour,edge){
    const k=fin.length
    points.forEach(([x,y,z],i)=>vertex(x,y,z,i===0?colour:edge,1))
    for(let i=2;i<points.length;i++)ix.push(k,k+i-1,k+i)
  }
  const gold=0xd67536,red=0xaf3927
  fan([[-.34,0,0],[-.34,.04,0],[-.494,.123,0],[-.461,.042,0],[-.424,0,0],
    [-.461,-.053,0],[-.506,-.118,0],[-.34,-.039,0]],gold,red)
  fan([[.062,.083,0],[.006,.173,0],[-.047,.181,0],[-.158,.076,0]],0x98a04d,0x49625b)
  fan([[-.159,-.065,0],[-.212,-.129,0],[-.27,-.041,0]],gold,red)
  for(const sign of [-1,1]){
    fan([[.224,-.026,.063*sign],[.125,-.063,.156*sign],[.069,-.084,.144*sign],
      [.136,-.071,.063*sign]],gold,red)
    fan([[.001,-.072,.033*sign],[-.079,-.134,.062*sign],[-.13,-.071,.038*sign]],gold,red)
    const k=fin.length
    vertex(.34,.034,.066*sign,0x081d25)
    for(let j=0;j<8;j++){
      const a=tau*j/8
      vertex(.34+.022*cos(a),.034+.019*sin(a),(.06-.005*cos(a))*sign,0x342916)
      const u=k+j+1,v=k+1+(j+1)%8
      if(sign>0)ix.push(k,u,v)
      else ix.push(k,v,u)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('fin',new T.Float32BufferAttribute(fin,1))
  geo.setIndex(ix)
  geo.computeVertexNormals()
  return geo
}

export const refraction=`
  // Solve for the air/water intersection along the horizontal bearing.
  // Snell's law gives the underwater run from the remaining air run.
  vec2 crossing(vec3 fish){
    vec2 bearing=lakeEye.xz-fish.xz;
    float distanceXZ=max(.001,length(bearing));
    float airRun=distanceXZ;
    const float eta=.751;
    float depth=-fish.y;
    for(int i=0;i<3;i++){
      float run=depth*eta*airRun*inversesqrt(lakeEye.y*lakeEye.y+(1.-eta*eta)*airRun*airRun);
      airRun=max(0.,distanceXZ-run);
    }
    return fish.xz+bearing*(1.-airRun/distanceXZ);
  }
`

const vertexShader=`
  uniform vec3 lakeEye;
  uniform float time;
  uniform bool mirrorPass;
  attribute float fin;
  varying vec3 pigment,site,N,skin;
  varying float membrane;

  ${refraction}
  void main(){
    if(mirrorPass){gl_Position=vec4(2.,2.,2.,1.);return;}
    pigment=color*instanceColor;
    membrane=fin;
    vec3 p=position;
    skin=p;
    float id=float(gl_InstanceID)*2.79;
    float phase=time*(9.+1.6*sin(id))+id;
    float bend=.4-p.x;
    p.z+=.148*bend*bend*sin(phase-5.7*bend);
    p.x+=.026*bend*bend*cos(phase*2.-8.4*bend);
    site=(instanceMatrix*vec4(p,1.)).xyz;
    N=mat3(instanceMatrix)*normal;
    vec2 surface=crossing(site);
    // Small ripples shear a deeper silhouette more than a shallow one.
    surface+=site.y*.021*sin(surface.yx*vec2(5.8,3.4)+time*vec2(2.3,-1.8));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(surface.x,.025,surface.y,1.);
  }`

const fragmentShader=`
  uniform vec3 lakeEye,tonality,sunDir;
  uniform vec4 weather;
  uniform float time,daylight;
  uniform sampler2D grain;
  varying vec3 pigment,site,N,skin;
  varying float membrane;
  void main(){
    if(!gl_FrontFacing&&membrane<.5)discard;
    vec3 toEye=lakeEye-site;
    float dist=length(toEye);
    float facing=lakeEye.y/dist;
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(toEye);
    float depth=-site.y;
    vec2 net=texture2D(grain,site.xz*.094+time*vec2(.008,-.012)).rg-.5;
    float caustic=1.-smoothstep(.008,.079,min(abs(net.x),abs(net.y)));
    float light=max(0.,dot(sunDir,n));
    float flash=pow(max(0.,dot(normalize(eye+sunDir),n)),34.);
    float lit=daylight*(1.-weather.y);
    vec3 c=pigment*(.72+light*lit*(1.15+caustic));
    // Dappled backs and the thin gold line behind the gills.
    vec2 spot=skin.xz*vec2(16.,25.);
    spot.x+=floor(spot.y)*.5;
    if(skin.y>.044&&skin.x<.235&&membrane<.5){
      float speck=1.-smoothstep(.11,.24,length(fract(spot)-.5));
      c=mix(c,vec3(1.,.79,.32),speck*.8);
    }
    c+=lit*flash*vec3(1.42,1.7,1.38);
    c=mix(vec3(.019,.21,.24),c,exp(-depth*vec3(.61,.25,.29)));
    float alpha=(.91-.15*membrane)*smoothstep(.029,.26,facing);
    alpha*=exp(-.26*depth)*(1.-.64*weather.y)*(1.-smoothstep(49.,72.,dist));
    gl_FragColor=vec4(c*tonality,alpha);
  }`

// Leave at least one body length of open water beneath each orbit.
const pools=[[-290,105.5],[-282,93.4],[-272,77],[220,100],[243,133],[199,141],
  [261,-60],[-88,221],[110,218],[-61,-216],[80,-201],[42,191]]

export function shoals(world,land,shared,mobile){
  const r=seed(87216),schools=[]
  const size=mobile?9:15
  for(const [x,z] of pools){
    if(land.shore(x,z)>-6)continue
    const school={centre:new T.Vector3(x,0,z),fish:[],speed:.24+.102*r(),phase:r()*tau}
    for(let i=0;i<size;i++){
      const row=Math.floor(i/3),lane=i%3
      const tint=new T.Color([0xfff9ee,0xffd9b2,0xc4f6ff,0xffbb69][Math.floor(r()*4)])
      school.fish.push({delay:.345*row+.145*(lane%2)+.062*r(),phase:tau*r(),
        length:.57+.38*r(),radius:2.16+.77*lane+.17*r(),depth:.38+.61*r(),tint})
    }
    schools.push(school)
  }
  const material=new T.ShaderMaterial({uniforms:shared,vertexShader,fragmentShader,vertexColors:true,
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const fish=new T.InstancedMesh(trout(),material,size*schools.length)
  if(schools.length)fish.setColorAt(0,new T.Color())
  fish.name='Heron Shallows • lake trout'
  fish.frustumCulled=false
  world.add(fish)
  const pose=new T.Matrix4(),scale=new T.Vector3(),p=new T.Vector3()
  const forward=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3(),axis=new T.Vector3(0,1,0)
  function swim(s,f,t,target){
    const u=t*s.speed+s.phase-f.delay,w=.77*t+f.phase
    const radius=f.radius+.167*sin(w)+.19*cos(2*u+.63*t)
    return target.set(s.centre.x+radius*sin(u),-f.depth+.13*sin(w)+.06*cos(u),
      s.centre.z+.87*radius*cos(u)+.35*sin(u*2.4))
  }
  return (time,station,eye)=>{
    let count=0
    if(eye.y>.1)for(const school of schools){
      if(school.centre.distanceToSquared(eye)>77**2)continue
      for(const f of school.fish){
        swim(school,f,time,p)
        swim(school,f,time+.025,forward).sub(p).normalize()
        side.crossVectors(forward,axis).normalize()
        up.crossVectors(side,forward)
        pose.makeBasis(forward,up,side).setPosition(p).scale(scale.setScalar(f.length))
        fish.setMatrixAt(count,pose)
        fish.setColorAt(count++,f.tint)
      }
    }
    fish.count=count
    fish.visible=count>0
    if(count)fish.instanceMatrix.needsUpdate=fish.instanceColor.needsUpdate=true
  }
}
