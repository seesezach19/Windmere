import * as T from 'three'
import {bench,group,m,half,tau,sin,cos,vec,seed} from './studio.js'
import {sneezeAt} from './lookout-face.js'
import {lap} from './circuit.js'

// Each entry starts at the axis of a real open pipe. The steam and the
// flared mouth share the same location and bore, in the moving shell's frame.
const stacks=[
  {x:-6.48,y:21.84,z:-.29,r:.394,h:2.71,finish:m.blue},
  {x:-7.92,y:19.13,z:-.96,r:.283,h:2.02,finish:m.copper},
  {x:-5.43,y:18.71,z:.706,r:.169,h:1.71,finish:m.brass},
  {x:5.005,y:17.887,z:1.289,r:.196,h:1.58,finish:m.steel}
]
const flat=[half,0,0]
const verdigris=m.copper.clone()
verdigris.name='Antique copper • verdigris'
verdigris.color.setHex(0x458484)
verdigris.metalness=.42

function coupling(b,x,y,z,r){
  b.drum(m.steel,x,y,z,1.186*r,.44*r,1.186*r,20)
  for(const s of [-1,1])b.drum(m.brass,x,y+s*.161*r,z,1.237*r,.12*r,1.237*r,20)
  for(let i=0;i<10;i++){
    const a=tau*i/10
    b.drum(m.gold,x+1.12*r*sin(a),y,z+1.12*r*cos(a),r*.084,r*.584,r*.084,6)
  }
}
function funnel(b,{x,y,z,r,h,finish}){
  b.local(x,y,z)
  b.drum(finish,0,-h/2-r*.737,0,r,h-r*1.45,r*.947,24)
  coupling(b,0,-h,0,r)
  b.ring(m.gold,0,-h+.435*r,0,r,.044*r,flat,24)
  for(let j=0;j<8;j++){
    const a=tau*j/8
    b.rod(m.brass,[r*sin(a),-h,r*cos(a)],[r*.947*sin(a),-1.54*r,r*.947*cos(a)],r*.039)
  }
  // The rolled trumpet lip turns back into a dark, open throat.
  const lathe=(f,pts)=>b.put(f,new T.LatheGeometry(
    pts.map(([u,v])=>new T.Vector2(u*r,v*r)),28))
  lathe(m.copper,[[.96,-1.65],[1.03,-1.48],[1.04,-1],[1.17,-.66],[1.53,-.14],[1.49,0],[1.32,0]])
  lathe(m.steel,[[1.32,0],[1.24,-.18],[.83,-.91],[.77,-1.49]])
  b.drum(m.ebony,0,-1.408*r,0,.84*r,.055*r,.84*r,24)
  for(const [k,s,t,mat] of [[-1.64,1.038,.095,m.gold],[-1.357,1.056,.103,verdigris],
    [-1.083,1.048,.045,m.gold],[-.218,1.442,.079,m.brass],[0,1.43,.11,m.gold]]){
    b.ring(mat,0,k*r,0,s*r,t*r,flat,28)
  }
  b.local()
}

function receiver(b){
  // A riveted saddle spans the aft roof ridge. The two big return pipes
  // feed a copper pressure chest bolted to the outside of the masonry flue.
  b.local(-5.222,0,-.49)
  b.box(m.steel,.484,14.85,0,1.61,.62,1.394)
  b.box(m.brass,.54,14.53,0,1.78,.103,1.498)
  b.drum(m.blue,0,15.827,0,.778,1.76,.778,28)
  b.ball(m.copper,0,16.693,0,.803,.59,.803,22)
  b.ball(m.copper,0,14.967,0,.805,.525,.805,22)
  for(const y of [14.99,15.224,16.473,16.712]){
    b.drum(m.brass,0,y,0,.834,.097,.834,28)
    b.ring(m.gold,0,y+.04,0,.831,.022,flat)
    for(let i=0;i<18;i++)b.ball(m.steel,.843*sin(i*tau/18),y,.843*cos(i*tau/18),.027)
  }
  for(let j=0;j<12;j++){
    const a=tau*j/12
    const at=(r,y)=>[r*sin(a),y,r*cos(a)]
    b.rod(m.copper,at(.785,15.243),at(.785,16.49),.046)
    b.line(m.brass,[at(.791,16.735),at(.711,16.977),at(.52,17.151),at(.24,17.261)],.028,8)
  }
  // Circular portholes show the colour of the fire between the ribs.
  for(const a of [-half,0,Math.PI]){
    const point=d=>[-5.222+d*sin(a),15.84,-.49+d*cos(a)]
    b.local(...point(.74),a)
    b.drum(m.steel,0,0,.013,.409,.176,.435,24,flat)
    b.drum(m.lamp,0,0,.11,.327,.032,.326,20,flat)
    b.ring(m.gold,0,0,.124,.366,.041)
    for(const s of [-.18,0,.18]){
      const len=Math.sqrt(.1225-s*s)
      b.rod(m.brass,[s,-len,.146],[s,len,.146],.027)
    }
  }
  b.local()
}

// Everything metal is a static batch except for one small eccentric governor.
export function skyworks(shell){
  const parts=group(shell,'The whistling roof')
  const b=bench(parts)
  receiver(b)
  const bends=[
    [[-5.222,16.92,-.49],[-5.222,17.67,-.49],[-5.42,18.037,-.44],[-6.248,18.432,-.309],[-6.48,18.78,-.29]],
    [[-5.7,15.85,-.923],[-6.04,15.85,-.96],[-7.44,16.073,-.96],[-7.851,16.34,-.96],[-7.92,16.72,-.96]],
    [[-5.37,16.311,.154],[-5.37,16.311,.51],[-5.43,16.533,.706]],
    [[3.876,15.485,1.128],[4.194,15.483,1.128],[4.729,15.673,1.26],[5.003,15.967,1.289]]
  ]
  stacks.forEach((stack,i)=>{
    const {x,y,z,r,h}=stack
    b.line(i===1?verdigris:m.copper,[...bends[i],[x,y-h,z]],r,24,18)
    funnel(b,stack)
  })
  coupling(b,-5.222,17.485,-.49,.411)
  // A yoke and a pair of tie rods brace the overhanging flues.
  for(const side of [-1,1]){
    const a=[-7.918,17.114,-.96+side*.237],c=[-6.486,19.132,-.29+side*.292]
    b.rod(m.brass,a,c,.045)
    b.rod(m.steel,[-5.65,15.072,-.486+side*.518],[-7.478,16.069,-.96+side*.153],.08,.05)
    b.ball(m.gold,...a,.083)
  }
  // A pair of copper pipes splits in front of the old firebrick stack.
  for(const s of [-1,1]){
    const z=-.636+s*.117
    b.line(m.brass,[[-4.286,18.256,z-.186],[-4.58,18.659,z],[-4.866,18.659,z],
      [-5.173,18.474,z],[-5.736,17.242,z],[-5.801,16.82,z]],.074,26,8)
    b.line(m.copper,[[-5.634,15.312,-.053+s*.113],[-6.127,15.184,.152+s*.113],
      [-6.701,15.438,.229+s*.113],[-6.88,16,.229+s*.113],
      [-6.88,17.414,.229+s*.113],[-6.66,17.738,.229+s*.113],[-5.342,17.741,-.302+s*.113]],.068,30,8)
  }
  b.rod(m.steel,[-6.884,16.904,-.953],[-6.884,16.904,.533],.109,.109,12)
  b.rod(m.brass,[-7.904,17.117,-.96],[-6.884,16.904,-.96],.071,.117)
  b.rod(m.brass,[-6.884,16.904,-.96],[-5.822,16.367,-.96],.117,.071)
  b.drum(m.copper,-6.884,16.904,-.96,.228,.204,.228,14,flat)
  b.drum(m.gold,-6.884,16.904,-1.078,.112,.081,.112,6,flat)
  b.drum(m.brass,-6.884,16.904,.21,.16,.394,.16,12,flat)
  b.end()
  const wheel=group(parts,'Pressure regulator',-6.884,16.904,.545)
  const w=bench(wheel)
  w.ring(m.brass,0,0,0,.572,.062)
  w.ring(m.gold,0,0,0,.444,.026)
  for(let i=0;i<5;i++){
    const a=tau*i/5
    w.rod(m.brass,[0,0,0],[sin(a)*.546,cos(a)*.546,0],.061,.029)
    w.ball(m.gold,.559*sin(a),.559*cos(a),0,.083)
  }
  w.drum(m.copper,0,0,.027,.147,.157,.13,12,flat)
  w.ball(m.light,0,0,.12,.079)
  w.end()
  const vane=shell.getObjectByName('Lunar weather vane')
  return phase=>{
    wheel.rotation.z=-4*phase+.15*sin(6*phase)
    if(vane)vane.rotation.y=.357*sin(phase)+.085*sin(4*phase)+.036*sin(11*phase)
  }
}

// Tileable curl detail for all four plumes. Each wisp uses the same small
// texture with different rotations, erosion and offsets over its lifetime.
function vapour(){
  const random=seed(32041)
  const size=128,field=new Float32Array(size*size)
  for(let n=4;n<=64;n*=2){
    const values=Float32Array.from({length:n*n},random)
    const at=(x,y)=>values[(y%n)*n+x%n]
    for(let i=0;i<field.length;i++){
      const u=(i%size)*n/size,v=Math.floor(i/size)*n/size
      const x=Math.floor(u),y=Math.floor(v),f=u-x,g=v-y
      const a=at(x,y)*(1-f)+at(x+1,y)*f
      const b=at(x,y+1)*(1-f)+at(x+1,y+1)*f
      field[i]+=(a*(1-g)+b*g)*2/n
    }
  }
  const texture=new T.DataTexture(Uint8Array.from(field,v=>255*v),size,size,T.RedFormat)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.generateMipmaps=texture.needsUpdate=true
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.magFilter=T.LinearFilter
  return texture
}

// The shell translates through the valley in +X. Fresh vapour rises out of
// the mouths before drifting aft. Deriving age from journey time keeps pause,
// scrubbing and a change of viewpoint coherent without a particle history.
export function steam(shell,tonality={value:new T.Color(1,1,1)},vents=stacks){
  const geometry=new T.InstancedBufferGeometry()
  const quad=new T.PlaneGeometry()
  geometry.setIndex(quad.index)
  geometry.setAttribute('position',quad.attributes.position)
  const origin=[],clock=[],rng=seed(115)
  vents.forEach(({x,y,z,r},i)=>{
    const count=14+Math.floor(46*r)
    for(let j=0;j<count;j++){
      origin.push(x,y,z,r)
      clock.push((j+.55*rng())/count,1.97+6*r,2.25*(1+i),rng()*tau)
    }
  })
  const wisps=origin.length/4
  for(let n=0;n<18;n++){
    origin.push(9.15,3.81,(rng()-.5)*1.68,-1)
    clock.push(rng()*.28,rng()*.44+.62,0,rng()*tau)
  }
  geometry.instanceCount=wisps
  geometry.setAttribute('vent',new T.InstancedBufferAttribute(new Float32Array(origin),4))
  geometry.setAttribute('life',new T.InstancedBufferAttribute(new Float32Array(clock),4))
  const uniforms={tonality,time:{value:0},mist:{value:vapour()},spray:{value:0},breeze:{value:new T.Vector2()}}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms,
    vertexShader:`
      uniform float time,spray;
      uniform vec2 breeze;
      attribute vec4 vent,life;
      varying vec2 uvMist,cell;
      varying float opacity;
      void main(){
        float f=fract(time/life.y+life.x),age=f*life.y;
        float pulse=.5+.5*cos((time-age)*6.2831853/max(.1,life.z)+life.z);
        float p=life.w+age*.83;
        float r=vent.w*(1.98+age*2.35);
        vec3 pos=vent.xyz + vec3(-age*(1.63-exp(-age))+.14*age*cos(p),
          age*(1.51-.136*age)+.126*age*sin(p),age*(.27*sin(time*.84+life.z)+.166*cos(p)));
        pos.xz+=breeze*age*age*.63;
        if(vent.w<0.){
          f=clamp((spray-life.x)/life.y,0.,1.);
          r=.28+2.6*f;
          pos=vent.xyz+vec3(3.4*f, f*(f+.73*sin(p)),1.49*f*cos(p));
          pulse=1.;
        }
        vec4 center=modelViewMatrix*vec4(pos,1.);
        float a=life.w+.55*age*cos(life.w);
        cell=position.xy*2.;
        uvMist=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*.91+vec2(p*.082,life.w);
        opacity=smoothstep(0.,.05,f)*(1.-smoothstep(.15,1.,f))*
          (.06+.49*pulse*pulse)*smoothstep(1.,8.,-center.z);
        center.xy+=position.xy*r*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      uniform vec3 tonality;
      uniform sampler2D mist;
      varying vec2 uvMist,cell;
      varying float opacity;
      void main(){
        float curl=texture2D(mist,uvMist).r-.5;
        float alpha=opacity*(1.-smoothstep(.05,.81,dot(cell,cell)-curl*1.26));
        vec3 color=mix(vec3(.57,.64,.79),vec3(2.1,2.06,1.94),.5+.42*cell.y+curl);
        gl_FragColor=vec4(color*tonality,alpha);
      }`
  })
  const plume=new T.Mesh(geometry,material)
  plume.name='Steam over the stacks'
  geometry.boundingSphere=new T.Sphere(vec(0,15,0),vents===stacks?22:38)
  shell.add(plume)
  return (t,station,wind=0)=>{
    uniforms.time.value=t
    if(station)uniforms.breeze.value.set(station.c-.4*station.h,station.h+.4*station.c).multiplyScalar(wind)
    const age=((station?.s??0)-sneezeAt)/lap.speedMps
    geometry.instanceCount=wisps+(age>0&&age<1.35?18:0)
    uniforms.spray.value=age
  }
}
