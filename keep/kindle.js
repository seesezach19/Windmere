import * as T from 'three'
import {bench,group,grid,seed,sin,cos,tau,pi} from './studio.js'
import {swatch} from './timber.js'

const {abs,floor,max,min}=Math
const {smoothstep}=T.MathUtils
const bark=swatch('Split oak • glowing fissures',256,512,(u,v,rng)=>{
  const a=tau*u,y=tau*v
  const grain=a+.045*sin(y*2+3*a)+.023*cos(5*y+a)+.014*sin(9*y+7*a)
  const flake=abs(sin(7*grain+.51*cos(6*grain)))
  const split=abs(sin(6*y+.83*cos(4*grain)+.34*sin(11*a+3*y)))
  const ember=(1-smoothstep(min(flake,split*1.1),.01,.249))*(.35+.49*cos(3*a-3*y)+.41*rng())
  const ash=14+19*rng()+14*sin(31*grain)**2+27*max(0,cos(5*a+y))**7
  return [ash+277*ember,.67*ash+105*ember**2,.54*ash+19*ember]
})
const wood=new T.MeshStandardMaterial({name:'Charring oak',map:bark,emissiveMap:bark,
  emissive:0xff922e,emissiveIntensity:2.2,roughness:1})
const cut=new T.MeshStandardMaterial({name:'Burnt end grain',color:0x241512,roughness:1})
const spark=new T.MeshBasicMaterial({name:'Sparks',color:new T.Color(3.7,.71,.066)})

// A periodic flow field sampled at three scales. No per-frame texture
// uploads. The red and green channels drive independent cross-draughts.
const rng=seed(7821),table=Float32Array.from({length:256},()=>rng())
function noise(u,v){
  const x=u*16,y=v*16,i=floor(x),j=floor(y)
  const f=smoothstep(x-i,0,1),g=smoothstep(y-j,0,1)
  const row=k=>table[(k&15)*16+(i&15)]*(1-f)+table[(k&15)*16+((i+1)&15)]*f
  return row(j)*(1-g)+row(j+1)*g
}
const eddies=swatch('Updraft',128,128,(u,v)=>[noise(u,v)*255,noise(v+.29,u-.2)*255,0])
eddies.colorSpace=T.NoColorSpace
// Retain a softly feathered flame even in viewers that only read the GLB.
const mantle=swatch('Fire • heat gradient',128,256,(u,v)=>{
  const edge=abs(2*u-1+.17*sin(v*12)*v)
  const k=max(0,1-edge*1.44-.87*v)
  return [255,74+242*k,9+143*k**2]
})
for(let j=0;j<256;j++)for(let i=0;i<128;i++){
  const v=j/256,w=abs(i/64-1+.17*sin(v*12)*v)
  mantle.image.data[(128*j+i)*4+3]=255*smoothstep(v,0,.12)*(1-smoothstep(w+v*.84,.23,.91))
}
mantle.wrapS=mantle.wrapT=T.ClampToEdgeWrapping

function firelight(phase){
  const mat=new T.MeshBasicMaterial({name:'Wood fire',map:mantle,transparent:true,
    side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
  mat.forceSinglePass=true
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{burn:phase,eddies:{value:eddies}})
    shader.vertexShader='varying vec3 flameP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      flameP=position;
    `)
    shader.fragmentShader='varying vec3 flameP; uniform float burn; uniform sampler2D eddies;\n'+
      shader.fragmentShader.replace('#include <map_fragment>',`
        float h=vMapUv.y;
        vec2 st=vec2(flameP.x*.74+flameP.z*.88,flameP.y*.32-burn);
        vec2 curl=texture2D(eddies,st).rg-.5;
        vec2 billow=texture2D(eddies,st*2.+.041*curl).rg-.5;
        vec2 wisps=texture2D(eddies,st*5.+.076*billow+.12*curl).rg-.5;
        float drift=(curl.x*1.28+billow.x*.53+wisps.x*.175)*(.18+.92*h);
        float margin=abs(vMapUv.x*2.-1.);
        float spread=abs(vMapUv.x*2.-1.+drift);
        float density=1.-spread-.98*h+.66*curl.y+.32*billow.y+.15*wisps.y;
        float hot=smoothstep(-.09,.89,density+.08*sin(14.*spread+3.*h));
        float veil=smoothstep(-.19,.22,density)*smoothstep(.0,.093,h)*
          (1.-smoothstep(.63,.995,margin))*(1.-smoothstep(.76,1.,h));
        float filament=1.-smoothstep(.0,.11,abs(density-.21));
        diffuseColor=vec4(mix(vec3(1.53,.073,.004),vec3(3.6,1.42,.19),hot)
          +vec3(.77,.35,.066)*filament+vec3(1.,1.,.76)*pow(hot,5.),veil*(.49+.47*hot));
      `)
  }
  return mat
}

export function kindle(parent,x,z){
  const root=group(parent,'Hearth flames',x,0,z,pi)
  const logs=bench(root)
  for(const [a,b,r] of [
    [[-.36,.215,.11],[.319,.228,.044],.061],
    [[-.26,.236,-.13],[.367,.21,-.069],.062],
    [[-.294,.258,.152],[.11,.37,-.126],.056],
    [[.225,.26,.149],[.086,.356,-.094],.054]
  ]){
    logs.rod(wood,a,b,r,r*.93,15)
    logs.ball(cut,...a,r*.86,r*.89,r*.75,12)
  }
  logs.end()
  const phase={value:0},light=firelight(phase)
  const layers=[],sparks=[],random=seed(8055)
  for(let j=0;j<3;j++){
    const row=group(root,'Rising flame',0,.219,-.044+j*.089)
    const b=bench(row)
    for(let i=0;i<6;i++){
      const mid=(i-2.5)*.124+.04*(random()-.5),a=(random()-.5)*1.53
      const w=.098+.071*random(),s=tau*random(),lean=.081*(random()-.5)-.31*mid
      const H=(.59-.83*abs(mid))*(.68+.39*random())*(j===2?.61:1)
      b.put(light,grid(6,15,(u,v)=>{
        const dx=(u-.5)*2*w*(1-.27*v)
        return [mid+cos(a)*dx+v*(lean+.047*sin(s+v*8)),v*H,
          sin(a)*dx+.018*cos(s+v*6)+dx*dx*2-.069*v]
      }))
    }
    b.end()
    layers.push(row)
  }
  for(let j=0;j<9;j++){
    const point=group(root,'Rising cinder')
    const b=bench(point)
    b.ball(spark,0,0,0,.0026,.008,.0026,5)
    b.end()
    sparks.push({point,x:(random()-.5)*.618,seed:random(),height:.23+.23*random()})
  }
  root.traverse(o=>{o.castShadow=o.receiveShadow=false})
  return t=>{
    phase.value=t/tau*2
    layers.forEach((row,i)=>{
      row.scale.y=.862+.134*sin(8*t+i*4.1)+.087*cos(16*t-i*3.3)
      row.rotation.z=.038*sin(9*t+i)
    })
    for(const {point,x,seed,height} of sparks){
      const k=(t/pi+seed)%1
      point.position.set(x+.037*sin(8*k+seed*37),.283+height*k,.101-.124*k)
      point.rotation.z=.33*cos(k*8+seed*37)
      point.scale.setScalar(max(0,sin(pi*k))**2)
    }
  }
}
