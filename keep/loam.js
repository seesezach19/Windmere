import * as T from 'three'
import {seed,tau,sin,cos} from './studio.js'
import {swatch} from './timber.js'

// Seamless aggregates at several scales. Use the same grain on mulch,
// wet soil, grit and the exposed roots so each room needs just one batch.
const random=seed(9821)
const cells=Float32Array.from({length:256*256},()=>random()-.5)
function noise(x,z,n){
  const u=x*n,v=z*n,i=Math.floor(u),j=Math.floor(v)
  const a=i&(n-1),b=(i+1)&(n-1),c=(j&(n-1))*256,d=((j+1)&(n-1))*256
  const blend=(k,t)=>cells[a+k]*(1-t)+cells[b+k]*t
  return (1-v+j)*blend(c,u-i)+(v-j)*blend(d,u-i)
}
const grain=swatch('Forest humus and grit',256,256,(u,v,r)=>{
  const clods=noise(u,v,16)+.8*noise(u,v,32)+.7*noise(u,v,64)
  const grit=noise(u,v,128)+.68*noise(u,v,256)
  const sand=grit>.53?57:0
  const level=170+69*clods+112*grit+41*(r()-.5)+sand
  return [level+7,level+sand*.23,level+13*grit+sand*.37]
})
const loam=new T.MeshStandardMaterial({name:'Potting loam',vertexColors:true,
  map:grain,bumpMap:grain,bumpScale:.0024,roughness:.98})

function bed(b,x,y,z,r){
  const p=[],c=[],uv=[],idx=[],rgb=new T.Color()
  const rand=seed(124773+Math.round(81715*x+714633*z+4561*y))
  const u0=rand(),v0=rand()
  function point(dx,dy,dz,tint,light=1){
    p.push(dx,dy,dz)
    uv.push(u0+dx*3.1,v0+dz*3.1)
    rgb.setHex(tint).multiplyScalar(light)
    c.push(rgb.r,rgb.g,rgb.b)
  }
  function pebble(dx,dy,dz){
    const start=p.length/3,angle=rand()*tau
    const size=(.019+rand()**2*.061)*Math.min(r,.312)
    const tint=[0xa16a46,0x694838,0xecd5af,0xb29477,0xb98a54,0x644230,0x74645a][Math.floor(rand()*7)]
    point(dx,dy+size*.705,dz,tint)
    for(let k=0;k<5;k++){
      const a=tau*k/5,d=size*(.8+rand()*.48)
      const s=sin(a)*d,t=cos(a)*d*(k%2?.45:.72)
      point(dx+s*cos(angle)+t*sin(angle),dy-size*.34,dz+t*cos(angle)-s*sin(angle),tint,.67)
      idx.push(start,start+k+1,start+(k+1)%5+1)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    for(const [name,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,n))
    g.setIndex(idx)
    g.computeVertexNormals()
    b.put(loam,g,x,y,z)
  }
  return {p,idx,rand,point,pebble,finish}
}

// Polar mesh with a single centre vertex, projected UVs, scalloped relief
// and a darker edge just beneath the rim of the vessel.
export function fillPot(b,x,y,z,r,covered=false){
  const {p,idx,rand,point,pebble,finish}=bed(b,x,y,z,r)
  const n=covered?24:r>.38?42:r>.15?27:16,rows=n===42?14:n===27?8:4
  const phase=rand()*tau,h=Math.min(.265,r)
  const mound=(u,v)=>h*((1-u*u-v*v)*.037+.012*sin(11*v+6*u+phase)
    +.013*cos(14*u-7*v+phase)+.009*cos(20*v+9*u+phase))
  point(0,mound(0,0),0,0x724b34)
  for(let j=1;j<=rows;j++){
    const ring=1+(j-1)*n,t=j/rows
    for(let k=0;k<n;k++){
      const a=k*tau/n+phase,u=sin(a)*t,v=cos(a)*t
      point(r*u,mound(u,v),r*v,0x88583a,(.68+.5*rand())*(1-.55*t**6))
      const i=ring+k,next=ring+(k+1)%n
      if(j===1)idx.push(0,i,next)
      else idx.push(i-n,i,next,next,next-n,i-n)
    }
  }
  for(let j=0;j<(covered?14:r>.38?76:r>.15?37:9);j++){
    const a=tau*rand(),d=.914*Math.sqrt(rand()),u=sin(a)*d,v=cos(a)*d
    pebble(r*u,mound(u,v),r*v)
  }
  for(let k=0;k<(r>.15&&!covered?6:2);k++){
    const a=phase+k*2.4,points=[]
    for(let j=0;j<=6;j++){
      const t=j/6,f=a+.119*sin(8*t+k)+.33*t,d=.052+t*(.53+.19*sin(k))
      const u=d*sin(f),v=d*cos(f)
      points.push(new T.Vector3(u*r,mound(u,v)+(.008*sin(9*t)-.002)*h,v*r))
    }
    const root=new T.TubeGeometry(new T.CatmullRomCurve3(points),9,.012*h,4,false)
    const first=p.length/3,pos=root.attributes.position
    for(let i=0;i<pos.count;i++)point(pos.getX(i),pos.getY(i),pos.getZ(i),0xae7344)
    for(const i of root.index.array)idx.push(first+i)
  }
  finish()
}

// A mapped strip can follow the bow of the balcony as well as straight
// window boxes. All points stay relative to the builder's local frame.
export function fillBox(b,width,depth,at){
  const [baseX,baseY,baseZ]=at(.5,.5)
  const {idx,rand,point,pebble,finish}=bed(b,baseX,baseY,baseZ,depth*.41)
  const n=Math.ceil(width/.064)
  for(let j=0;j<=n;j++)for(let i=0;i<5;i++){
    const [x,y,z]=at(j/n,i/4)
    const dy=(i===0||i===4||j===0||j===n)?.001:.004+rand()*.012
    point(x-baseX,y+dy-baseY,z-baseZ,0x835435,.64+rand()*.5)
    if(i&&j){
      const k=5*j+i
      idx.push(k-6,k-5,k,k,k-1,k-6)
    }
  }
  for(let j=0;j<n;j++){
    const [x,y,z]=at((j+.5)/n,.15+.7*rand())
    pebble(x-baseX,y+.01-baseY,z-baseZ)
  }
  finish()
}
