import * as T from 'three'
import {grid,vec} from './studio.js'

// Batch the silhouette hairs with the skin. Each tapered lock follows its
// underlying surface normal and the grain of the local UVs, even on the tail.
export function groom(b,random,coat,cream){
  return (nu,nv,surface,dye,count=0,length=.008,repeat=1)=>{
    const colours=[],g=grid(nu,nv,(u,v)=>{
      const p=surface(u,v)
      dye(u,v,...p).multiplyScalar(.89+.11*random()).toArray(colours,colours.length)
      return p
    })
    const {uv,position,normal}=g.attributes
    for(let j=0;j<=nv;j++){
      const a=j*(nu+1),d=a+nu
      const n=vec().fromBufferAttribute(normal,a).add(vec().fromBufferAttribute(normal,d)).normalize()
      for(const i of [a,d])normal.setXYZ(i,n.x,n.y,n.z)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    b.put(coat,g,0,0,0,undefined,undefined,[repeat,repeat])
    if(!count)return
    const vtx=[],norm=[],tone=[],st=[],idx=[]
    for(let k=0;k<count;k++){
      const i=Math.floor(random()*nu)+(nu+1)*(1+Math.floor(random()*(nv-2)))
      const n=vec().fromBufferAttribute(normal,i),p=vec().fromBufferAttribute(position,i)
      const width=vec().fromBufferAttribute(position,i+1).sub(p)
      const lengthwise=vec().fromBufferAttribute(position,i+nu+1).sub(p)
      p.addScaledVector(width,random()).addScaledVector(lengthwise,random()).addScaledVector(n,-.001)
      const h=length*(.53+.61*random()),w=.024+.068*random()
      width.normalize()
      const tip=p.clone().addScaledVector(lengthwise.normalize(),h*.81)
        .addScaledVector(n,h*.59).addScaledVector(width,(random()-.5)*h*.51)
      const tint=new T.Color().fromBufferAttribute(g.attributes.color,i).multiplyScalar(.62+.78*random())
      for(const s of [-1,1,0]){
        const point=s?p.clone().addScaledVector(width,s*h*w):tip
        point.toArray(vtx,vtx.length)
        n.toArray(norm,norm.length)
        if(!s)tint.lerp(cream,.106)
        tint.toArray(tone,tone.length)
        st.push(uv.getX(i)+.009*s,uv.getY(i)+(s?0:.034))
      }
      idx.push(3*k,3*k+1,3*k+2)
    }
    const hair=new T.BufferGeometry()
    for(const [name,values,size] of [['position',vtx,3],['normal',norm,3],['color',tone,3],['uv',st,2]])
      hair.setAttribute(name,new T.Float32BufferAttribute(values,size))
    hair.setIndex(idx)
    b.put(coat,hair)
  }
}
