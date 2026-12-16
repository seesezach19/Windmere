import {BufferGeometry,Float32BufferAttribute} from 'three'
import {m,sin,cos,tau,pi} from './studio.js'
import {swatch} from './timber.js'
import {finish} from './enamel.js'

// A warm translucent-looking lip in the material, without extra point
// lights. The wax takes the room light below the wick. Avoiding transparent
// layers also keeps the flames visible through the bath steam.
const gold=swatch('Dipped beeswax',64,96,(u,v,rng)=>{
  const n=(rng()-.5)*13+3*sin(71*v+cos(tau*u))
  return [245+n,206+n-29*v,156+n-42*v]
})
const wax=finish('Honey wax',0xffffff,0,.52,
  {map:gold,emissive:0xff8630,emissiveIntensity:.095})
const heat=swatch('Wick and flame',16,64,(u,v)=>[255,142+109*sin(v*pi)**.61,29+169*sin(v*pi)**.82])
const fire=finish('Candlelight',0xffedb5,0,.62,{map:heat,emissive:0xffdeae,emissiveIntensity:2,emissiveMap:heat})

// End each taper in a triangle fan. A rectangular grid would collapse
// an entire row onto the wick and leave the seam with a zero normal.
function turned(n,rows,pointedBase,at){
  const p=[],uv=[],index=[]
  for(let j=0;j<=rows;j++){
    const pole=j===rows||(pointedBase&&j===0)
    const start=p.length/3
    for(let i=0;i<=(pole?0:n);i++){
      const u=pole?.5:i/n,v=j/rows
      p.push(...at(u,v))
      uv.push(u,v)
    }
    if(!j)continue
    for(let i=0;i<n;i++){
      const a=start-n-1+i,b=start+i
      if(pole)index.push(a,a+1,start)
      else if(j===1&&pointedBase)index.push(b,0,b+1)
      else index.push(a,a+1,b,b,a+1,b+1)
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(p,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function taper(b,x,y,z,r,h){
  const seed=8*x+12*z
  const body=turned(16,5,false,(u,v)=>{
    const a=tau*u,lip=.09*sin(3*a+seed)+.056*cos(4*a)
    const [w,d]=[[.95,0],[1,.03],[1,1+lip*r/h],[.86,1.014+lip*r/h],
      [.65,1-.14*r/h],[0,1-.19*r/h]][Math.round(v*5)]
    return [x+w*r*sin(a),y+h*d,z+w*r*cos(a)]
  })
  b.put(wax,body)
  for(const phase of [seed,seed+2.417]){
    const length=r*(.54+.32*cos(3*phase))
    b.ball(wax,x+.971*r*sin(phase),y+h-.5*length-.136*r,z+.971*r*cos(phase),
      r*.119,.675*length,r*.119,6)
  }
  b.rod(m.ebony,[x,y+h-.21*r,z],[x,y+h+.178*r,z],r*.052,r*.041,5)
  const flame=turned(9,8,true,(u,v)=>{
    const a=tau*u,w=r*.369*sin(pi*v)**.68*(1.38-1.05*v)
    return [x+w*sin(a)+.217*r*v*v*sin(seed),y+h+r*(.105+1.635*v),z+w*cos(a)+r*.088*v*v]
  })
  b.put(fire,flame)
}
