import * as T from 'three'
import {bench,group,m,seed,grid,pi,tau,half,sin,cos,vec} from './studio.js'
import {swatch} from './timber.js'
import {woven,marble,bronze} from './finishes.js'

export const flat=[half,0,0]
export const finish=(name,color,metalness=.08,roughness=.46,extra={})=>
  new T.MeshStandardMaterial({name,color,metalness,roughness,...extra})
const lit=(name,color,level)=>finish(name,color,.16,.27,{emissive:color,emissiveIntensity:level,side:T.DoubleSide})
export const bright=lit('Starlight',0xffd98b,1.28),ember=lit('Solar threads',0xffb657,1.18),
  ice=lit('Polar light',0x9ddbe2,1.33),mist=lit('Sea fire',0x6cb99f,.86),
  iris=lit('Orchid light',0xb88aa3,.57),silver=lit('Mother of pearl',0xffe9c7,.55),
  foil=finish('Illuminated gold leaf',0xe0ae62,.69,.46,{...bronze,emissive:0xb46811,emissiveIntensity:.064,side:T.DoubleSide}),
  teal=finish('Malachite enamel',0x08534b,.31,.32,marble),
  velvet=finish('Royal velvet',0x0e1e57,.08,.77,{...woven,side:T.DoubleSide}),
  wine=finish('Garnet brocade',0x831635,.12,.7,{...woven,side:T.DoubleSide}),
  peacock=finish('Kingfisher velvet',0x0a607a,.08,.72,{...woven,side:T.DoubleSide})

// The same enamel sky appears in a scrying mirror and the astronomical domes.
const {sqrt,atan2,abs,exp,pow,max,min,floor}=Math
const noise=seed(1245),field=Float32Array.from({length:256*256},noise)
function cloudy(x,y){
  const u=floor(x),v=floor(y),a=x-u,c=y-v
  const pair=j=>(1-a)*field[256*(j&255)+(u&255)]+a*field[256*(j&255)+((u+1)&255)]
  return (1-c)*pair(v)+c*pair(v+1)
}
export const universe=swatch('Spiral nebula',768,768,(u,v,rng)=>{
  const x=u-.5,y=v-.5,r=sqrt(x*x+y*y)
  const a=atan2(y,x)+r*13+4,dx=r*cos(a),dy=r*sin(a)
  let g=0
  for(let i=0;i<6;i++){
    const f=12<<i
    g+=(cloudy(dx*f,dy*f)-.5)*pow(.62,i)
  }
  const ray=pow(.5+.5*sin(a*3+g*2.7),3)
  const k=max(0,(1.1+g)*(.115+ray))*exp(-r*5.4),core=exp(-r*34)
  const dust=rng()>.994?168*rng():0
  return [11+k*229+core*267+dust,13+k*99+core*226+dust,37+k*274+core*186+dust]
})
export const night=finish('Enameled firmament',0xaaa7ff,.18,.59,{map:universe,emissive:0x8275ff,emissiveMap:universe,emissiveIntensity:.39,side:T.DoubleSide})
export const nebula=finish('Mirror of Andromeda',0xa7bfdd,.46,.29,{map:universe,emissive:0xb9a9db,emissiveMap:universe,emissiveIntensity:.42})
const blaze=swatch('Convective cells',384,192,(x,y,rng)=>{
  let t=0
  for(let j=0;j<5;j++)t+=abs(cloudy((23<<j)*x,(11<<j)*y)-.5)*pow(.75,j)
  const n=pow(t,3)*272
  return [205+n,37+n*1.4,3+n*.21]
})
export const sun=finish('Captured sunlight',0xffd581,.08,.51,{emissive:0xffbd64,emissiveMap:blaze,map:blaze,emissiveIntensity:1.72})
export const moon=finish('Moonstone',0xfff9d8,.16,.31,{emissive:0xffeaae,emissiveIntensity:.48,map:m.ashlar.map})
const chip=new T.OctahedronGeometry(1)
export const spark=(b,f,x,y,z,r)=>b.put(f,chip,x,y,z,undefined,vec(r,r*1.48,r))
export function glitter(b,rand,f,path,count,jitter=.02){
  for(let i=0;i<count;i++){
    const p=path(rand()),n=()=>jitter*(rand()-.5)
    spark(b,f,p[0]+n(),p[1]+n(),p[2]+n(),.0016+rand()**4*.005)
  }
}
export function thread(b,f,path,width=.002,n=52){
  b.line(f,Array.from({length:n+1},(_,i)=>path(i/n)),width,n,4)
}
export function star(b,f,x,y,z,r,n=8,rotation){
  const points=Array.from({length:2*n},(_,i)=>{
    const a=i*pi/n,k=r*(i%2?.224:i%4?.652:1)
    return [k*sin(a),k*cos(a)]
  })
  b.solid(f,points,r*.055,x,y,z,rotation)
}
export function crescent(b,f,x,y,z,r,angle=0){
  const end=2.06,offset=.433
  const outer=t=>[r*cos(t),r*sin(t)]
  const a=atan2(sin(end),cos(end)+offset),ri=r*sin(end)/sin(a)
  const path=Array.from({length:37},(_,i)=>outer(end*(2*i/36-1)))
  for(let j=1;j<36;j++){
    const t=a*(1-2*j/36)
    path.push([ri*cos(t)-r*offset,ri*sin(t)])
  }
  b.solid(f,path,r*.084,x,y,z,[0,0,angle])
}
export function dial(b,x,y,z,r,n=24){
  for(const k of [1,.918])b.ring(foil,x,y,z,k*r,r*.018,undefined,48,5)
  for(let i=0;i<n;i++){
    const a=tau*i/n
    b.box(i%3?m.gold:foil,x+.956*r*sin(a),y+.956*r*cos(a),z,.012*r,i%3?.038*r:.091*r,.02*r,[0,0,-a])
  }
}
export function armillary(b,x,y,z,r){
  for(const [j,q] of [[0,[0,0,0]],[1,[1.18,.22,.51]],[2,[1.3,-.63,-.524]],[3,[0,.97,.32]]])
    b.ring(j?foil:m.gold,x,y,z,r*(1-.046*j),r*(j?.019:.036),q,40,5)
  b.ball(ember,x,y,z,.156*r,.156*r,.156*r,10)
  b.rod(foil,[x-.46*r,y-1.07*r,z],[x+.46*r,y+1.07*r,z],.021*r)
}
export function fabric(b,x,y,z,w,h,f,emblem='sun'){
  const end=(u,v)=>[x+w*(u-.5),y-h*v+.34*w*abs(2*u-1)*v**9,z+.026*w*sin(u*18)]
  b.put(f,grid(18,18,end))
  for(const s of [-1,1]){
    for(const u of [.041,.089])thread(b,foil,t=>end(.5+s*(.5-u),t),.007*w,18)
    b.ball(m.gold,x+s*w*.61,y,z,w*.061)
  }
  b.rod(m.gold,[x-w*.61,y,z],[x+w*.61,y,z],w*.022)
  thread(b,foil,t=>end(t,.974),.013*w,20)
  for(let i=0;i<25;i++){
    const [a,c,d]=end(i/24,1)
    b.rod(foil,[a,c,d],[a,c-.078*w,d],w*.008,w*.012,4)
  }
  const v=y-h*.466,k=w*.244,t=z+.032*w
  if(emblem==='moon')crescent(b,foil,x,v,t,k,pi+.314)
  else star(b,foil,x,v,t,k,12)
  for(let i=0;i<14;i++){
    const a=tau*i/14
    spark(b,foil,x+sin(a)*.35*w,v+cos(a)*.312*h,t,.013*w)
  }
}
// Inlaid running scrolls, each centered around an individual cabochon.
export function frieze(b,x,y,z,width,h,n){
  for(const s of [-1,1])b.box(foil,x,y+s*h/2,z,width,.004,.005)
  for(let i=0;i<n;i++){
    const u=x+((i+.5)/n-.5)*width
    const w=width/n
    for(const s of [-1,1]){
      const p=t=>[u+s*w*(.075+.193*t+.099*sin(t*5.7)),y+h*(.354*cos(5*t)-.048)*s,z+.001]
      thread(b,foil,p,.003,11)
    }
    b.box(foil,u,y,z,.218*h,.218*h,.008,[0,0,pi/4])
  }
}
export function ornament(parent,name,x,y,z,fn,yaw=0){
  const g=group(parent,name,x,y,z,yaw)
  const b=bench(g)
  fn(b)
  b.end()
  for(const o of g.children)if(o.material?.emissiveIntensity>1)o.castShadow=false
  return g
}
