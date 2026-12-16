import {night} from './enamel.js'
import * as T from 'three'
import {bench,group,grid,m,seed,sin,cos,tau,half} from './studio.js'
import {mainY,upperY} from './plan.js'
import {walnut,mahogany} from './timber.js'

const keystone=new T.MeshStandardMaterial({name:'Brownstone ribs',color:0x675447,map:m.ashlar.map,roughness:.78})
const star=new T.MeshStandardMaterial({name:'Gold leaf stars',color:0xe2b465,roughness:.38,metalness:.64,
  emissive:0xa66925,emissiveIntensity:.22})
const sides=[-1,1]

// Each groin is the intersection of two pointed vaults. The diagonal ribs
// follow the resulting valley from the supporting piers to a central boss.
export function vaults(parent){
  const vaults=group(parent,'Celestial vaults')
  const b=bench(vaults)
  const rng=seed(879)
  for(const upper of [false,true]){
    const base=upper?upperY:mainY
    const spring=upper?1.307:1.78,crown=upper?2.316:2.736
    const rise=t=>crown-(crown-spring)*(.21*t+.79*t**3.2)
    const bays=upper?[[1.546,1.345,.695,1.698],[3.587,.696,.695,1.698]]:
      [[1.962,2.313,0,1.14],[1.962,2.313,2.15,1.01],[1.962,2.313,-2.15,1.01]]
    for(const [mid,w,z,d] of bays){
      b.local(mid,base,z)
      b.put(night,grid(32,32,(u,v)=>{
        const x=2*u-1,y=2*v-1
        return [w*x,rise(Math.min(Math.abs(x),Math.abs(y))),d*y]
      }))
      for(const sx of sides)for(const sz of sides){
        const curve=Array.from({length:21},(_,i)=>{
          const t=i/20
          return [w*t*sx,rise(t),d*t*sz]
        })
        b.line(walnut,curve,.071,20,8)
        b.line(keystone,curve.map(([x,y,z])=>[x,y-.041,z]),.048,20,7)
        for(const s of sides)b.line(m.brass,curve.map(([x,y,z])=>[x,y-.049,z+.049*s]),.012,20,5)
        for(let i=1;i<=12;i++){
          const t=i/13
          const x=w*t*sx,y=rise(t)-.092,h=d*t*sz
          const along=(u,v)=>[x+sx*u-.71*v,y-.004-u*(.17+1.37*t*t),h+sz*u+sx*sz*v*.71]
          for(const sign of sides){
            b.line(mahogany,[along(-.052,0),along(-.008,.029*sign),along(.044,.037*sign),along(.025,.007*sign)],.0067,7,5)
          }
          b.ball(keystone,x,y-.009,h,.023,.012,.022,6)
          b.ball(m.brass,x,y-.021,h,.008,.007,.008,5)
        }
        if(sz===1||z<0||upper){
          const arc=curve.map(([x,y])=>[x,y,d*sz])
          b.line(walnut,arc,.076,21,8)
          b.line(m.brass,arc.map(([x,y,z])=>[x,y-.071,z]),.016,21,5)
        }
        if(sz===1){
          const border=curve.map(([,y,z])=>[w*sx,y,z])
          for(const sign of sides){
            const side=border.map(([x,y,z])=>[x,y,z*sign])
            b.line(walnut,side,.058,18,7)
            b.line(m.brass,side.map(([x,y,z])=>[x-.053*sx,y,z]),.013,18,6)
          }
        }
      }
      for(let i=0;i<835;i++){
        const x=2*rng()-1,t=2*rng()-1
        if(Math.abs(Math.abs(x)-Math.abs(t))<.107)continue
        const r=.0018+rng()**5*.004,y=rise(Math.min(Math.abs(x),Math.abs(t)))-.006
        b.ball(star,x*w,y,t*d,r,r,r,5)
        if(r>.0055)b.box(star,x*w,y-.009,t*d,.006,.006,r*4)
      }
      if(upper){
        for(const [r,k,f] of [[.257,.028,walnut],[.28,.008,keystone],[.23,.013,m.brass],[.152,.018,mahogany]]){
          b.ring(f,0,crown-.099,0,r,k,[half,0,0],32)
        }
        b.drum(walnut,0,crown-.062,0,.256,.065,.25,32)
        for(let j=0;j<16;j++){
          const a=j*tau/16
          b.ball(j%2?mahogany:m.brass,.188*sin(a),crown-.115,.188*cos(a),.022,.021,.034,7,[0,a,0])
        }
      }
      b.drum(mahogany,0,crown-.044,0,.128,.116,.182,16)
      b.ring(m.brass,0,crown-.101,0,.126,.018,[half,0,0],22)
      for(let i=0;i<8;i++)b.ball(m.brass,.069*sin(i*tau/8),crown-.11,.069*cos(i*tau/8),.044,.022,.043,6)
      b.ball(star,0,crown-.128,0,.036,.029,.036)
    }
  }
  b.end()
  // The short window aisle fans out from the free pier to the masonry at
  // the back corner. No rib terminates on the glass.
  for(const mesh of vaults.children){
    const {position:v,normal:n}=mesh.geometry.attributes
    const normal=new T.Vector3()
    for(let i=0;i<v.count;i++){
      if(v.getY(i)<upperY)continue
      const t=T.MathUtils.clamp((v.getX(i)-2.95)/1.33,0,1)
      const spread=(v.getZ(i)+1.003)*.264-.137
      v.setZ(i,v.getZ(i)+t*spread)
      // Transform smooth normals with the inverse transpose of the shear.
      normal.fromBufferAttribute(n,i)
      normal.z/=1+.264*t
      if(t>0&&t<1)normal.x-=normal.z*spread/1.33
      normal.normalize()
      n.setXYZ(i,normal.x,normal.y,normal.z)
    }
  }
}
