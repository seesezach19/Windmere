import * as T from 'three'
import {m,grid,tau,cos,sin,seed} from './studio.js'

const stone=[0xb29a81,0xbaa995,0xd7c4a4,0xa99889,0xcdaf91,0xaa9280,0xe0c89d,0xa59788,0xceaf8b]
const slate=[0x414d69,0x505f78,0x3b455b,0x586170,0x454e66,0x323b4d,0x626c80,0x424960]
const fired=[0xb55936,0x9c5239,0xc5744b,0xbd6440,0x8d4834,0xa35436,0xb75c3d,0xac4c36]
const copper=[0x456761,0x448076,0x4d8075,0x3d655e,0x477875,0x60807a,0x70817a]
const pick=(values,rand)=>values[Math.floor(rand()*values.length)]
const {max,min,abs}=Math
const clamp=v=>max(0,min(1,v))

// Irregular moss cushions following the actual mounting surface, with
// small ochre rosettes at their fringes. Each patch joins the same batch.
const pillow=new T.MeshStandardMaterial({name:'Saxifrage and roof moss',
  vertexColors:true,roughness:.98,map:m.shingle.map,side:T.DoubleSide})
export function cushion(b,key,at,width,depth,height){
  const random=seed(key),p=[],c=[],uv=[],idx=[],tint=new T.Color()
  const point=(x,z,y,k)=>{
    p.push(...at(x,z,y))
    c.push(tint.r*k,tint.g*k,tint.b*k)
    uv.push(x*2.8,z*2.8)
  }
  const count=Math.ceil(8+width*6)
  for(let i=0;i<count;i++){
    const a=2.4*i,t=i/count,u=width*.47*cos(a)*t,v=depth*sin(a)*t*.44
    const scale=i===0?.55:(.13+.21*random())*(1-.46*t)
    const size=height*(.48+random()*.61)*(1-.63*t)
    const start=p.length/3,sides=i===0?7:5
    tint.setHex(i===0?0x5b702d:pick([0x65842b,0x92a734,0x4c792a,0xa6ad3b,0xb2bc56,0x356023],random))
    point(u,v,size*1.09,1.36)
    for(let j=0;j<sides;j++){
      const k=tau*j/sides+a,L=(.68+random()*.44)*scale,r=L*width*sin(k),s=L*depth*cos(k)
      point(u+.71*r,v+.71*s,size*(.49+.32*random()),.73+random()*.39)
      point(u+r,v+s,-height*.25,.26)
      const m=start+j*2+1,n=start+(j+1)%sides*2+1
      idx.push(start,m,n,m,m+1,n,n,m+1,n+1)
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(idx)
  g.computeVertexNormals()
  b.put(pillow,g)
}

// Water concentrates at drip moulds and the ends of sill stones. The
// long stain follows the bed joints and the short dark fringe hugs the lip.
export function runoff(sources,period=0){
  return (x,y)=>{
    let weight=0
    for(const [origin,top,width,length] of sources){
      const d=(top-y)/length
      if(d<0||d>=1)continue
      let dx=x-origin+.048*sin(5*y+origin)+.033*sin(y*14)
      if(period)dx-=period*Math.round(dx/period)
      const wet=clamp(1-abs(dx)/(width*(1.3-.63*d)))
      weight=max(weight,wet*(1-d)*(.81+.19*sin(11*y+x)))
    }
    return weight
  }
}

// A continuous backing closes every joint. Each visible piece has a slightly
// tilted face, a cut outline and a bevel which returns into that backing.
function relief(b,rand,palette,material,stain){
  const p=[],color=[],uv=[],indices=[],tint=new T.Color()
  function piece(map,outline,height,bevel){
    const n=outline.length,start=p.length/3
    let cx=0,cy=0
    for(const [x,y] of outline){cx+=x/n;cy+=y/n}
    tint.set(pick(palette,rand)).multiplyScalar(.91+rand()*.18)
    const ox=rand(),oy=rand()
    function add(x,y,h,k){
      p.push(...map(x,y,h))
      const wet=stain?stain(x,y):0
      color.push(tint.r*k*(1-.68*wet),tint.g*k*(1-.46*wet),tint.b*k*(1-.54*wet))
      uv.push(ox+x*.61,oy+y*.61)
    }
    add(cx,cy,height(cx,cy)+.002,1)
    for(let i=0;i<n;i++){
      const [x,y]=outline[i],v=(x-cx)*bevel,w=(y-cy)*bevel
      const k=material===m.shingle?1.01-.55*(y-cy):1
      add(x-v,y-w,height(x-v,y-w),k*(.941+rand()*.112))
      add(x,y,-.006,(material===m.shingle?.53:.72)*k)
      const a=start+1+2*i,c=start+1+2*((i+1)%n)
      indices.push(start,a,c,a,a+1,c,c,a+1,c+1)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(color,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    b.put(material,g)
  }
  return {piece,finish}
}

// Normalise randomly sized pieces to cover exactly one run without a thin
// sliver at the end. Adjacent pieces always share the same joint location.
function divisions(length,n,variation,rand){
  const cuts=[0]
  for(let i=0;i<n;i++)cuts.push(cuts[i]+1+(rand()-.5)*variation)
  return cuts.map(x=>x*length/cuts[n])
}

export function masonry(b,width,base,top,depth,key,round=false,taper=0,stain=null){
  const rand=seed(key),batch=relief(b,rand,stone,m.ashlar,stain)
  const wear=seed(key+7311)
  const rows=Math.max(1,Math.round((top-base)/.343))
  const beds=divisions(top-base,rows,.57,rand)
  const map=round?(x,y,d)=>[sin(x/depth)*(depth+d),y,cos(x/depth)*(depth+d)]:
    (x,y,d)=>[x,y,depth+d]
  const waviness=rand()*tau
  const sag=(x,y)=>.019*sin(x*tau*2/width+y*1.12+waviness)+.012*sin(x*tau*5/width+y*.45)
  for(let j=0;j<rows;j++){
    const low=base+beds[j],high=base+beds[j+1]
    const span=width-(high-base)*taper
    if(span<.16)continue
    const size=round?Math.min(.703,depth*.887):.775
    const count=Math.max(1,Math.round(span/(size*(.84+.32*rand()))))
    const cuts=divisions(span,count,.94,rand)
    const offset=round?rand()*width:-span/2
    for(let i=0;i<count;i++){
      const x0=cuts[i]+offset+.004,x1=cuts[i+1]+offset-.004
      const layers=(high-low>.367&&rand()<.195)?2:1
      for(let k=0;k<layers;k++){
        const y0=low+k*(high-low)/layers+.004,y1=low+(k+1)*(high-low)/layers-.004
        const w=x1-x0,h=y1-y0,lean=.016*(rand()-.5)
        const chip=()=>Math.min(.25*h,.15*w,.007+.025*rand()+(stain?.104*wear()**5:0))
        const edge=(u,v)=>[x0+w*u+lean*(v-.5),y0+h*v+sag(x0+w*u,y0+h*v)+.006*(rand()-.5)]
        const outline=[edge(chip()/w,0),edge(.5,0),edge(1-chip()/w,0),
          edge(1,chip()/h),edge(1,1-chip()/h),edge(1-chip()/w,1),edge(.5,1),
          edge(chip()/w,1),edge(0,1-chip()/h),edge(0,chip()/h)]
        const proud=(round?.032:.019)+rand()*(round?.014:.02)
        const slope=(rand()-.5)*.016
        batch.piece(map,outline,(x,y)=>proud+slope*(x-x0-w*.5)+.008*(y-y0),.04+.021*rand())
      }
    }
  }
  batch.finish()
}

export function shingles(b,key,length,widthAt,project,round=false,pigments=slate){
  const rand=seed(key),batch=relief(b,rand,pigments,m.shingle)
  const count=Math.ceil(length/.336)
  const rows=divisions(length,count,.285,rand)
  for(let i=0;i<count;i++){
    const bottom=rows[i],rise=rows[i+1]-bottom
    const width=widthAt(bottom)
    const n=Math.max(round?7:1,Math.round(width/(.373+.04*rand())))
    const cuts=divisions(width,n,.57,rand)
    const offset=round?rand()*width:-width/2
    for(let j=0;j<n;j++){
      const l=offset+cuts[j],w=cuts[j+1]-cuts[j]
      const tilt=(rand()-.5)*.148
      const slip=(rand()-.51)*.172
      const bow=.092+.123*rand(),lip=.047+.049*rand()
      const side=.13*rand()+.067
      const pt=(u,v)=>[l+w*u,bottom+rise*(v+tilt*(u-.5)+slip)]
      // One worn corner tends to sit higher than its neighbour.
      const outline=[pt(.006,bow),pt(side,.023),pt(.43+.135*rand(),-.014-rand()*.085),
        pt(.857,.014),pt(.994,bow*(.55+rand())),pt(.985,1.254),pt(.51,1.269),pt(.012,1.232)]
      const map=(x,y,d)=>project(x,y,d,width)
      batch.piece(map,outline,(_,y)=>lip*Math.max(.09,1.14-(y-bottom)/rise),.067)
    }
  }
  batch.finish()
}

export function pitchedTiles(b,side,saddle){
  const a=saddle?.869:.591,s=sin(a),c=cos(a)
  const length=saddle?4.096:5.03,width=saddle?8.428:10.327
  shingles(b,1217+783*side+341*saddle,length,()=>width,(x,y,d)=>{
    const rise=y-length/2,thickness=d+(saddle?.089:.086)
    const out=side*((saddle?1.327:2.072)-c*rise+s*thickness)
    const h=(saddle?14.667:14.072)+s*rise+c*thickness
    return saddle?[1.78+out,h,.064-side*x]:[side*x,h,out]
  },false,saddle?fired:slate)
}

export function spireTiles(b,y,r,h,key,lean,damp=false){
  const radius=t=>.063+r*(.95*(1-t)**1.64+.035*(1-t)**12)
  const surface=(a,t,d=0)=>{
    const uneven=.019*sin(3*a+key+2*t)+.012*cos(5*a-key-3*t)
    const sweep=.043*sin(2*a+key+3*t)*(1-t)
    const R=radius(t)*(1+uneven)+d
    return [R*sin(a)+lean*Math.max(0,t)**2.2,y+h*t+sweep,R*cos(a)+.08*sin(key)*t*t]
  }
  b.put(m.slate,grid(56,42,(u,t)=>surface(u*tau,t)))
  // The uneven lower edge laps over a continuous timber soffit.
  b.put(m.ebony,grid(56,1,(u,t)=>t?surface(u*tau,0):
    [.91*r*sin(u*tau),y-.085,.91*r*cos(u*tau)]))
  const height=h-.112
  shingles(b,key,height,y=>tau*radius(y/h),(x,y,d,width)=>{
    const t=Math.min(1,Math.max(-.015,y/h))
    return surface(tau*x/width,t,d*(1-.5*t))
  },true,h<4?copper:slate)
  if(damp){
    // Moss pins itself to successive laps on the cooler side of the spire.
    const rand=seed(3163+key),north=1.65+rand()*1.73
    for(let i=0;i<9;i++){
      const a=north+sin(i*2.4)*(.14+.084*i),t=(.22+rand()**2*.71)/h
      cushion(b,key+37*i,(x,z,k)=>surface(a+x/radius(t),t-z/h,.049+k),
        .25+rand()*.5,.19+rand()*.1,.047+rand()*.073)
    }
  }
  // Hammered ribs deliberately follow the irregular roof line.
  for(let i=0;i<8;i++){
    const a=tau*i/8
    const path=Array.from({length:21},(_,k)=>surface(a,k/20,.072-.045*k/20))
    b.line(m.brass,path,.019,32)
    b.ball(m.gold,...path[0],.064)
  }
  const eave=Array.from({length:49},(_,i)=>surface(tau*i/48,0,.032))
  b.line(m.gold,eave,.034,72,7)
  b.drum(m.brass,0,y-.098,0,r*.85,.18,r*1.037,40)
  b.drum(m.ebony,0,y-.214,0,r*.72,.142,r*.933,40)
  b.local(lean,0,.08*sin(key))
}
