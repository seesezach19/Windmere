import * as T from 'three'
import {blade,veining} from './botany.js'
import {sin,cos,tau} from './studio.js'
import {petalSilk} from './bloom.js'

// Close foliage gets a folded blade and separate cupped petals. The distant
// sprays on the turrets use the same pigment with a simpler silhouette.
const leafMaterial=new T.MeshStandardMaterial({name:'Wisteria • leaflets',vertexColors:true,
  map:veining,side:T.DoubleSide,roughness:.68,emissive:0x21300c,emissiveIntensity:.183})
const petalMaterial=new T.MeshStandardMaterial({name:'Climbing roses and racemes',vertexColors:true,
  map:petalSilk,side:T.DoubleSide,roughness:.65})
const empty=()=>({p:[],c:[],uv:[],idx:[]})
export function climbers(){
  const leaves=empty(),flowers=empty(),tint=new T.Color()
  function leaf(x,y,z,angle,length,rise,width,shade,kind){
    blade(leaves,x,y,z,angle,length,rise,width,shade,kind)
  }
  function petal(x,y,z,a,len,width,lift,shade,light=1){
    const {p,c,uv,idx}=flowers,start=p.length/3
    const dx=sin(a),dz=cos(a)
    tint.set(shade).multiplyScalar(light)
    function vertex(t,s,h,k){
      p.push(x+dx*len*t+dz*s*width,y+lift*t+h*width,z+dz*len*t-dx*s*width)
      c.push(tint.r*k,tint.g*k,tint.b*k)
      uv.push(.5+s*.47,.03+t*.92)
    }
    vertex(0,0,0,.46)
    vertex(.53,-.86,.14,.79)
    vertex(.61,0,-.27,.84)
    vertex(.58,.92,.12,.76)
    vertex(.9,.73,.25,1.03)
    vertex(1,0,.21,1.28)
    vertex(.88,-.67,.32,1.1)
    for(const i of [0,1,2,0,2,3,3,2,4,4,2,5,5,2,6,6,2,1])idx.push(start+i)
  }
  function rose(x,y,z,a,r,shade){
    const tilt=.31*cos(4*x+6*z+a),rake=.24*sin(3*x+5*z-a)
    for(let i=0;i<5;i++){
      leaf(x,y,z,a+i*tau/5,.88*r,-.26*r,.17*r,0x729340,'small')
    }
    for(let i=0;i<16;i++){
      const t=i/16,b=a+i*2.39996+.182*cos(a*3+i)
      const opening=1-.859*t
      const twist=(tilt*sin(b)+rake*cos(b))*opening
      const height=.31+.58*sin(2.06*t)+twist+.099*sin(b*3)
      petal(x,y,z,b,r*opening,r*(.648-.44*t),r*height,shade,
        .69+.52*opening+.125*cos(b))
    }
    for(let i=0;i<5;i++)petal(x,y+.73*r,z,a+i*tau/5,.116*r,.081*r,.247*r,0xffba31)
  }
  // A layered flower for the room-scale bouquets. Roll the petal margins
  // up, turn the tips back and rotate the entire cup about the end of the
  // stem. Buds keep their sepals tucked against the first folded whorl.
  function camellia(x,y,z,a,r,shade,open=1){
    const {p,c,uv,idx}=flowers
    const incline=.34+.53*Math.abs(sin(x*11+z*8+a)),S=sin(incline),C=cos(incline)
    const ux=sin(a),uz=cos(a),n=open<.5?7:15
    for(let j=0;j<5;j++)leaf(x,y,z,a+j*tau/5,r*.53,-r*.12,r*.112,0x577c39,'small')
    for(let i=0;i<n;i++){
      const v=i/n,angle=i*2.39996+.19*cos(a+i),s=sin(angle),d=cos(angle)
      const reach=(1-.82*v)*open,spread=(.73-.424*v)*(.412+.588*open)
      const H=.43+(.37+.43*v)*(1-open)+.444*sin(v*1.97)+.066*sin(angle*4)
      tint.set(shade).multiplyScalar(1.01-.39*v+.13*cos(a+angle*3))
      const start=p.length/3
      function vertex(t,side,width){
        const w=side*spread*width
        const radial=reach*t*(.74+.26*t)+.14*sin(Math.PI*t)
        const h=H*t+spread*(.214*side*side-.18*t**5+.09*w)
        const X=r*(radial*s+w*d),Z=r*(radial*d-w*s),Y=r*h
        const T=C*Z+S*Y
        p.push(x+ux*T+uz*X,y+C*Y-S*Z,z+uz*T-ux*X)
        const k=.47+.99*t-.072*Math.abs(side)
        c.push(tint.r*k+.087*t**3,tint.g*k+.039*t**3,tint.b*k+.031*t**3)
        uv.push(.5+.47*side,.019+t*.96)
      }
      vertex(0,0,0)
      vertex(.37,-1,.47);vertex(.46,0,0);vertex(.37,1,.47)
      vertex(.688,-1,.934);vertex(.787,0,0);vertex(.688,1,.934)
      vertex(.813,-1,.853);vertex(.912,-.75,.896);vertex(.971,-.5,.94)
      vertex(.993,-.25,.985);vertex(1,0,0);vertex(.998,.25,.981)
      vertex(.974,.5,.95);vertex(.919,.75,.905);vertex(.818,1,.855)
      for(const q of [0,1,2,0,2,3,1,4,2,2,4,5,2,5,6,2,6,3,4,7,8,4,8,9,4,9,5,5,13,6,6,13,14,6,14,15])idx.push(start+q)
      for(let k=9;k<13;k++)idx.push(start+5,start+k,start+k+1)
    }
    if(open>.58)for(let j=0;j<7;j++)
      petal(x+ux*r*S*.68,y+r*C*.68,z+uz*r*S*.68,a+j*tau/7,.13*r,.053*r,.219*r,0xffc649)
  }
  // Wisteria flowers open first at the top of the raceme, with smaller
  // blue-violet buds at the tips. Each flower has a folded keel below
  // a lighter, outward-facing banner.
  function raceme(path,phase,rows,palette){
    for(let j=0;j<rows;j++){
      const t=j/rows,a=phase+2.39996*j
      const [x,y,z]=path(t)
      const size=(1-.66*t*t)*(.077+.016*sin(a*5))
      const c=palette[Math.min(palette.length-1,Math.floor((t+.11*sin(3*a)+.135)*palette.length))]
      petal(x,y,z,a,size,.707*size,-size*(.45+.777*t),c,1.15)
      if(t<.82)petal(x,y,z,a+.17,.76*size,size*.41,-size*(1.08+.43*t),c,.69)
      if(j%3===1)petal(x,y,z,a+2.68,size*.95,.626*size,-size,c,.92)
    }
  }
  function end(b,train){
    for(const [{p,c,uv,idx},mat] of [[leaves,leafMaterial],[flowers,petalMaterial]]){
      if(!idx.length)continue
      if(train)for(let i=0;i<p.length;i+=3)train(p,i)
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3))
      g.setAttribute('color',new T.Float32BufferAttribute(c,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(idx)
      g.computeVertexNormals()
      b.put(mat,g)
    }
  }
  return {leaf,petal,rose,camellia,raceme,end}
}
