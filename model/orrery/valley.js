import * as T from 'three'
import {seed,tau,sin,cos} from '../../keep/studio.js'

// A sunlit lake below the house. The succession of independently modelled
// ridges allows real parallax from the engine room to the roof garden.
const vertex=`
  varying vec3 world;
  void main(){
    world=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const fields=`
  varying vec3 world;
  float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise2(vec2 p){
    vec2 f=fract(p),i=floor(p);
    f*=f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
               mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
  }
  float cloud(vec2 v){
    float sum=0.,w=.56;
    for(int i=0;i<5;i++){
      sum+=w*noise2(v);
      v=mat2(1.74,1.14,-1.14,1.74)*v+4.36;
      w*=.47;
    }
    return sum;
  }
  vec3 sunlight=normalize(vec3(-.51,.61,-1.));
`
export function valley(root){
  const rng=seed(189)
  function paint(geo,code){
    const mesh=new T.Mesh(geo,new T.ShaderMaterial({
      vertexShader:vertex,side:T.DoubleSide,
      fragmentShader:fields+'\nvoid main(){\n'+code+'\n}'
    }))
    root.add(mesh)
    return mesh
  }
  const sky=paint(new T.SphereGeometry(389,42,28),`
    vec3 d=normalize(world-cameraPosition);
    float h=max(0.,d.y),s=max(0.,dot(d,sunlight));
    vec3 blue=mix(vec3(1.7,1.34,.97),vec3(.14,.52,1.02),smoothstep(.02,.62,h));
    blue=mix(blue,vec3(.048,.22,.63),smoothstep(.48,1.,h));
    vec2 p=d.xz*2.41/(.18+h);
    float wisps=cloud(p);
    float t=cloud(p+vec2(wisps,-wisps)*.37);
    vec3 ivory=mix(vec3(.71,.87,1.18),vec3(2.,1.85,1.56),smoothstep(.52,.78,cloud(p-.065)+.12*s));
    vec3 sky=mix(blue,ivory,smoothstep(.475,.584,t)*smoothstep(0.,.24,h));
    gl_FragColor=vec4(sky+vec3(1.,.75,.48)*(1.72*pow(s,16.)+4.*pow(s,580.)),1.);
  `)
  sky.material.depthWrite=false;sky.renderOrder=5
  const level=-22
  const lake=paint(new T.CircleGeometry(180,96).rotateX(-Math.PI/2).translate(0,level,0),`
    vec3 d=normalize(world-cameraPosition);
    float g=max(0.,dot(d*vec3(1.,-1.,1.),sunlight));
    vec2 p=world.xz;
    vec2 q=vec2(p.y-.5*p.x,p.x+.5*p.y);
    float stroke=cloud(q*vec2(2.5,.21));
    float flicker=noise2(q*vec2(12.,.63)+stroke);
    float fresnel=pow(1.-abs(d.y),2.);
    float reflection=cloud(normalize(p)*7.+.14*stroke);
    vec3 color=mix(vec3(.022,.215,.276),vec3(.26,.644,.79),fresnel+stroke*.34);
    color=mix(color,vec3(.042,.177,.206),smoothstep(42.,93.,length(p)+stroke*18.)*reflection);
    color+=vec3(1.24,.9,.58)*pow(g,24.)*(.28+.67*stroke+2.*smoothstep(.78,.96,flicker));
    color+=vec3(.31,.55,.55)*(.13*flicker+.65*smoothstep(.81,.885,stroke));
    gl_FragColor=vec4(color,1.);
  `)
  lake.name='Water beneath the keel'
  const pos=[],rgb=[],index=[]
  function mark(x,y,z,color,gain=1){
    pos.push(x,y,z);rgb.push(color.r*gain,color.g*gain,color.b*gain)
    return pos.length/3-1
  }
  const palette=[0x346557,0x275652,0x487664,0x668556,0x365e54,0x537557].map(hex=>new T.Color(hex))
  const haze=new T.Color(0x90acb1)
  function fir(x,y,z,h,fog){
    const tint=palette[Math.floor(rng()*palette.length)].clone().lerp(haze,fog)
    for(let j=0;j<3;j++){
      const tip=mark(x,y+h*(.59+.205*j),z,tint,1.09)
      for(let i=0;i<6;i++){
        const angle=tau*i/6+j*3.72,R=h*(.204-.037*j)*(.8+rng()*.4)
        mark(x+R*cos(angle),y+h*(.19*j-.05-.085*rng()),z+R*sin(angle),tint,.67-.23*sin(angle)+rng()*.28+fog*.14)
        index.push(tip,tip+i+1,tip+(i+1)%6+1)
      }
    }
  }
  const sunlit=new T.Color(0xfff3da),shade=new T.Color(0xabc3d4)
  for(const [layer,[radius,height,amplitude,base,top]] of [
    [288,61,58,0xe6d6c8,0x799dcc],[219,34,31,0xd3dacf,0x6687a6],
    [163,17,21,0x9dbcbb,0x567485],[128,3,19,0x8da899,0x456969],
    [98,-13,18,0x5f8b83,0x5a754e]
  ].entries()){
    const foot=new T.Color(base),crest=new T.Color(top)
    const N=656,rows=16
    const datum=pos.length/3,trees=[]
    for(let i=0;i<N;i++){
      const a=tau*i/N,L=layer*1.41
      const head=height+amplitude*(.48*sin(5*a-L)+.33*cos(9*a+L)+.22*sin(17*a+L)+.086*cos(37*a-L)+.059*sin(83*a)+.062*rng())
      const R=radius+11*cos(3*a+L)+8*sin(7*a-L)+1.37*cos(31*a)
      for(let j=0;j<=rows;j++){
        const t=j/rows,angle=a+.034*sin(10*a+L)*(1-t)
        const rib=cos(47*a+3*t)+.6*sin(96*a+4*t)+.25*cos(181*a-7*t)
        const r=R-(1-t)*(radius*.23+2.7*rib)
        const y=T.MathUtils.lerp(level-3,Math.max(head,level-1),t)+sin(Math.PI*t)*(1.7*rib+rng()*1.84)
        const x=r*cos(angle),z=r*sin(angle)
        const color=foot.clone().lerp(crest,Math.pow(t,.68))
        const light=.461+.198*sin(a*34-5*t)+.128*rib+.082*rng()+.113*cos(127*a+22*t)
        if(layer===0){
          const snowy=T.MathUtils.smoothstep(y+4*rib+6*sin(14*a),62,79)
          color.lerp(shade.clone().lerp(sunlit,light),snowy)
        }else if(layer>=3)color.lerp(sunlit,Math.max(0,light-.53)*.162)
        mark(x,y,z,color,.88+.27*light)
        if(layer>=3&&y>level-.65&&rng()<.22+t*.28){
          const h=2.41+rng()*3.28+1.47*sin(a*16+t*7)
          trees.push([x,y-.3*h,z,h,layer===3?.36:.09])
        }
      }
    }
    // Vertices for the firs share a single draw with the hill.
    for(const tree of trees)fir(...tree)
    for(let i=0;i<N;i++)for(let j=0;j<rows;j++){
      const a=datum+i*(rows+1)+j,b=datum+((i+1)%N)*(rows+1)+j
      index.push(a,a+1,b,a+1,b+1,b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index)
  const ridge=new T.Mesh(geo,new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,
    vertexShader:`varying vec3 pigment;varying vec3 world;
      void main(){
        pigment=color;world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:fields+`
      varying vec3 pigment;
      void main(){
        vec2 p=vec2(world.x+.56*world.z,world.y-.12*world.z);
        float d=length(world.xz);
        float bank=cloud(p*vec2(.039,.115));
        float ink=cloud(p*vec2(.29,.45)+bank*.52);
        vec3 color=pigment*(.726+.38*bank+.21*ink);
        float mist=(.34*smoothstep(67.,179.,d)+.092)*(1.-smoothstep(-18.,17.,world.y+14.*bank));
        color=mix(color,vec3(.66,.774,.76),mist);
        gl_FragColor=vec4(color,1.);
      }`
  }))
  ridge.name='Silver firs and the far ranges';root.add(ridge)
}
