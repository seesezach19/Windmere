import * as T from 'three'
import {bench,group,pi,sin,cos,tau} from './studio.js'
import {mainY,upperY,greenX} from './plan.js'
import {swatch} from './timber.js'

// Woven from the center out. Small repeating palmettes, chain borders,
// corner spandrels and one scalloped floral medallion on a faded madder field.
const madder=[103,13,38],ink=[31,34,40],wool=[207,159,83],rust=[132,65,31],
      lake=[80,28,28],sage=[82,93,72],indigo=[43,60,65]
const {abs,hypot,atan2,floor}=Math
function bloom(x,y,ground,dye,n=8){
  const r=hypot(x,y),a=atan2(y,x)
  if(r>.52)return ground
  if(r<.083)return wool
  if(r<.133)return lake
  const k=r-.088*cos(n*a)
  if(k<.24)return dye
  if(k<.27)return wool
  if(k<.348)return ink
  if(k<.38)return rust
  return ground
}
function ornament(u,v){
  const x=abs(u-.5)*2,y=abs(v-.5)*2,d=1-Math.max(x,y),w=Math.min(x,y)
  if(d<.014)return lake
  if(d<.024||abs(d-.065)<.006||abs(d-.202)<.006||abs(d-.232)<.005)return wool
  if(d<.063||d>.199&&d<.23)return abs(cos(145*w)*.011+.043-(d>.19?d-.172:d))<.006?rust:ink
  if(d<.196){
    const k=w*7.2, t=(d-.132)*7.2
    if(abs(t-.24*sin(tau*k))<.033)return wool
    return bloom(k-floor(k)-.5,t,ink,floor(k)%2?sage:madder,6)
  }
  const X=x*6,Y=y*6
  const r=hypot(x,y),a=atan2(y,x)
  const edge=x+y+.035*cos(42*(x-y))
  const medallion=r-.042*cos(12*a)-.014*cos(48*a)
  if(medallion<.337){
    if(medallion>.315)return lake
    if(medallion>.297)return wool
    if(medallion>.263)return indigo
    if(medallion>.25)return rust
    if(r<.14)return bloom(x*3,y*3,indigo,rust)
    return bloom(2.8*sin(a*6),8*(r-.19),ink,sage,5)
  }
  if(abs(edge-1.17)<.018)return wool
  const field=edge>1.17?indigo:madder
  const i=Math.round(X),j=Math.round(Y),dx=X-i,dy=Y-j
  if(abs(Math.abs(dx)+Math.abs(dy)-.71)<.034)return rust
  if(abs(Math.abs(dx)+Math.abs(dy)-.83)<.048)return wool
  const m=bloom(dx,dy,field,(i+j)%2?lake:sage,(i+j)%2?4:6)
  const u1=abs(dx)-.355,v1=abs(dy)-.355
  const r1=hypot(u1,v1)
  if(abs(r1-.067-.016*cos(6*atan2(u1,v1)))<.015)return wool
  if(abs(r1-.097)<.019)return rust
  return m
}
export const carpet=new T.MeshStandardMaterial({name:'Madder and indigo knotted wool',roughness:.95,
  map:swatch('Knotwork and palmettes',768,768,(u,v,rand)=>{
    const wear=.83+.073*sin(65*v+3*sin(8*u))+.26*rand()+.089*cos(v*tau*318)+.046*sin(191*u)
    return ornament(u+.0013*sin(v*42),v).map(c=>c*wear+6)
  })})
const fringe=new T.MeshStandardMaterial({name:'Unbleached warp',color:0xc9ae80,roughness:1})
const binding=new T.MeshStandardMaterial({name:'Claret binding',color:0x48191a,roughness:.8})
const weave=new T.BoxGeometry()
export function rugs(parent){
  const b=bench(group(parent,'Knotted carpets'))
  for(const [x,y,z,w,d] of [[greenX-.278,mainY,0,1.466,1.25],[1.927,upperY,1.295,1.19,1.574],[-2.4,mainY,.51,2.75,1.57],
    [-2.4,upperY,.51,2.75,1.57],[3.542,upperY,1.2,1.217,1.882],[3.02,mainY,1.645,1.97,2.29],[2.93,mainY,-1.59,2.18,2.18]]){
    b.local(x,y,z)
    b.box(binding,0,.008,0,w+.008,.009,d+.009)
    b.put(carpet,weave,0,.012,0,undefined,new T.Vector3(w,.006,d))
    const n=Math.floor(w/.02)
    for(const side of [-1,1])for(let i=0;i<n;i++){
      b.box(fringe,(i+.5-n/2)*w/n,.006,side*(d/2+.021),.011,.005,.049+.009*cos(i*27),[0,.09*sin(i*75),0])
    }
  }
  b.end()
}
