import * as T from 'three'
import {bench,m,group,seed,tau,pi,cos,sin} from './studio.js'
import {climbers} from './climbers.js'
import {veining} from './botany.js'

const eaves=new T.MeshStandardMaterial({name:'Turret vines',map:veining,side:T.DoubleSide,
  vertexColors:true,roughness:.57})

export function garden(parent){
  const body=group(parent,'Wisteria and climbing roses')
  const b=bench(body),rng=seed(65113)
  const near=climbers()
  const pos=[],col=[],idx=[],uv=[]
  const greens=[0x234331,0x547622,0x598936,0x92b437,0xb3c534,0x2b6822,0x365920]
  const mauves=[0x673692,0x9352cc,0xc088ed,0xd9b0ff,0x9754c5]
  const wisteria=[0xf7e2ff,0xd5a7ff,0xb377ee,0x8241b1,0x703893]
  const roses=[0xff6286,0xffb875,0xe83061,0xffd27a,0xff94ae]
  const choose=arr=>arr[Math.floor(rng()*arr.length)]
  const c=new T.Color()
  function leaf(x,y,z,r,shade,droop=.34){
    const a=rng()*tau, u=r*sin(a),v=r*cos(a),h=r*(rng()-.5-droop),start=pos.length/3
    if(y<11.8){
      rng()
      if(droop===.68)near.petal(x,y,z,a,r*.73,r*.32,h,shade)
      else near.leaf(x,y,z,a,r*.76,h*.86,r*.262,shade,r>.244?'ivy':undefined)
      return
    }
    c.set(shade).multiplyScalar(.74+rng()*.48)
    // Concave strips, still only four triangles on the high turrets.
    const fold=.034+.113*sin(x*17+a)
    pos.push(x,y,z,x+u*.44+v*.333,y+h*.48+r*(.126+fold),z+v*.44-u*.333,
      x+u*.51,y+h*.47+r*.259,z+v*.51,x+u*.44-v*.333,y+h*.44+r*(.126-fold),
      z+v*.44+u*.333,x+u,y+h,z+v)
    uv.push(.5,.01,.98,.45,.5,.51,.02,.45,.5,.99)
    for(const k of [.47,.89,1.31,.82,1.24])col.push(c.r*k,c.g*k,c.b*k)
    for(const k of [0,1,2,0,2,3,1,4,2,2,4,3])idx.push(start+k)
  }
  function tendril(x,y,z,h,flowers=false){
    const dr=rng()*tau
    b.line(m.oak,Array.from({length:10},(_,i)=>{
      const t=i/9
      return [x+.13*sin(dr+t*7),y-h*t,z+.121*cos(dr+t*7)]
    }),.005,11,3)
    for(let i=0;i<Math.ceil(h*17);i++){
      const t=i/(h*17)
      const u=x+.13*sin(dr+t*7),v=z+.121*cos(dr+t*7)
      for(let j=0;j<3;j++)leaf(u,y-t*h,v,(.095+rng()*.22)*(1-.62*t),choose(greens))
      if(flowers&&rng()<.38)bunch(u,y-t*h,v,.25+rng()*.47)
    }
  }
  function bunch(x,y,z,h){
    if(y<11.8){
      const at=k=>[x+.047*sin(k*6),y-k*h,z+.04*sin(k*4.7)]
      b.line(m.oak,Array.from({length:8},(_,i)=>at(i/7)),.004,9,3)
      near.raceme(at,x+z,Math.round(17+h*21),wisteria)
      return
    }
    for(let j=0;j<19;j++){
      const k=j/19
      const u=x+.039*sin(k*5), v=z+.046*cos(k*5)
      for(let q=0;q<3;q++)leaf(u,y-k*h,v,(1-.76*k)*(.072+rng()*.104),choose(mauves),.68)
    }
  }
  function border(fn,n,drop=false){
    for(let i=0;i<n;i++){
      const [x,y,z]=fn(i/n)
      if(y<11.8){
        // Springing stems, leaves in opposite pairs and a terminal rose.
        const start=y>10?10.545:7.545
        for(let j=0;j<4;j++){
          const a=rng()*tau,r=.053+.151*rng(),h=.091+.362*rng()
          const stem=t=>[x+r*sin(a)*t,start+h*t,z+r*cos(a)*t]
          b.rod(m.oak,stem(-.29),stem(1),.005,.002,4)
          for(let k=0;k<4;k++){
            const size=(.071+rng()*.109)*(1-.105*k)
            for(const s of [-1,1])near.leaf(...stem(.14+.24*k),a+s*(1.27+.3*sin(3*k+a)),
              size,size*(rng()-.26),size*.326,choose(greens),k===3?'rose':'small')
          }
          if(j<2&&rng()<.74)near.rose(...stem(1),a,.052+.042*rng(),roses[Math.floor(i/5)%roses.length])
        }
        if(rng()<.36)tendril(x,y,z,rng()*.77+.21)
        if(drop&&rng()<.34)bunch(x,y+.023,z,.5+rng()*.76)
        continue
      }
      for(let j=0;j<16;j++)leaf(x+rng()*.32-.16,y+rng()*.23,z+rng()*.295-.14,.133+rng()*.231,choose(greens),-.09)
      if(rng()<.52){
        const shade=choose(roses)
        for(let j=0;j<23;j++)leaf(x,y+.265+rng()*.173,z,.056+.12*rng(),shade,-.24)
      }
      if(rng()<(drop?.34:.11))tendril(x,y,z,rng()*1.24+.32)
      if(drop&&rng()<.52)bunch(x,y+.023,z,.51+rng()*1.094)
    }
  }
  for(const side of [-1,1]){
    border(t=>[-7.19+2.25*t,7.535,side>0?4.727:-3.657],29,true)
    border(t=>[-7.44,7.54,side*(2.06+t*(side>0?2.51:1.49))],15,true)
    border(t=>[4.249,12.9,side*(1.1+2.835*t)],21,true)
    border(t=>[-4.86+4.1*t,12.863,side*4.07],23)
    border(t=>[-7.44,7.541,2.19*t*side],13,true)
  }
  for(const [x,z,y] of [[-5.83,4.765,7.79],[-5.18,4.674,7.53],[3.793,4.135,12.81]]){
    for(let i=0;i<11;i++){
      const u=x+(i-5)*.063
      tendril(u,y,z,1.35+rng()*.798)
      bunch(u,y-.061,z+.099,1.404+rng()*.791)
    }
  }
  // The clock balcony has dedicated, smaller plantings in its copper boxes.
  for(const [x,y,z] of [[-.28,16.39,4.134],[.029,15.096,4.035],[-1.981,13.183,4.458],
    [2.63,19.927,-.44],[4.01,13.287,3.96],[-3.744,12.593,3.71],[-4.82,12.591,3.709]]){
    for(let j=0;j<7;j++)tendril(x+.16*(j-3),y+rng()*.22,z+.12*sin(j),1.22+1.51*rng(),j===1||j===6)
  }
  for(const [x,z,r,y,a] of [[-1.32,3.043,1.559,16.68,1.73],[1.67,-1.92,1.638,19.77,.74],
    [-3.875,1.49,1.31,14.43,-1.596],[-2.76,-2.746,1.477,14.89,3.1],[4.115,-1.771,1.063,13.933,1.36]]){
    const path=[]
    for(let i=0;i<44;i++){
      const t=i/43
      const angle=a-.43+t*1.32+.106*sin(t*9)
      const u=x+(r+.042)*sin(angle),v=z+(r+.042)*cos(angle)
      const h=y-(x===-1.32||x===1.67?4.927:1.266)*t
      path.push([u,h,v])
      for(let n=0;n<5;n++)leaf(u,h+.19*rng(),v,.242+rng()*.206,choose(greens))
      if(i%6===0&&x!==-3.875)tendril(u,h,v,.72+rng()*.898,i%12===0)
    }
    b.line(m.oak,path,.057,46)
  }
  near.end(b)
  b.end()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const plant=new T.Mesh(geo,eaves)
  plant.name='Hanging gardens'
  plant.receiveShadow=plant.castShadow=true
  body.add(plant)
}
