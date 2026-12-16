import * as T from 'three'
import {grid,seed,sin,cos,tau} from './studio.js'
import {swatch} from './timber.js'

// The same two leaves are used on the desk, in the air and as loose sheets.
// Paint at texel scale so tiny pen strokes still survive the mip chain.
function manuscript(){
  const rand=seed(4009),width=768,height=544
  const ink=[53,31,25],ruby=[148,37,23],lapis=[25,55,86],gold=[194,126,42]
  const map=swatch('Illuminated star tables',width,height,(u,v,r)=>{
    const d=Math.min(u,1-u,.69*v,.69*(1-v),Math.abs(u-.5))
    const shade=225+12*sin(39*u)*cos(17*v)+6*sin(239*u+sin(93*v))+24*(r()-.5)-64*Math.exp(-44*d)
    return [shade+17,shade,shade-39]
  })
  const pixels=map.image.data
  function dot(x,y,r,color){
    for(let j=Math.floor(y-r);j<=y+r+1;j++)for(let i=Math.floor(x-r);i<=x+r+1;i++){
      const a=Math.min(1,r+.55-Math.hypot(i-x,j-y))
      if(a<=0)continue
      const k=4*(j*width+i)
      for(let c=0;c<3;c++)pixels[k+c]+=a*(color[c]-pixels[k+c])
    }
  }
  function stroke(x,y,u,v,r,c){
    const n=Math.ceil(Math.hypot(u-x,v-y))||1
    for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,r,c)
  }
  function circle(x,y,r,w,color){
    const n=Math.ceil(tau*r)
    for(let i=0;i<n;i++)dot(x+r*sin(tau*i/n),y+r*cos(tau*i/n),w,color)
  }
  function rose(x,y,r,n){
    for(let j=0;j<n;j++){
      const a=j*tau/n
      for(let t=0;t<=r;t++)dot(x+t*sin(a),y+t*cos(a),.55+(r-t)*.147,j%2?gold:ruby)
    }
    dot(x,y,r*.224,lapis)
    dot(x,y,r*.12,gold)
  }
  function paragraph(x,y,w,rows){
    for(let j=0;j<rows;j++){
      const color=j%6?ink:ruby,len=w*(j===rows-1?.55+.28*rand():.95+.05*rand())
      let u=0
      while(u<len-8){
        const end=Math.min(len,u+9+rand()*33)
        while(u<end-2){
          const glyph=rand(),h=3.4+rand()*2.8,a=x+u,b=y-j*14+rand()
          if(glyph<.23){
            circle(a+2.3,b+2.7,2.2,.77,color)
          }else if(glyph<.43){
            stroke(a,b,a+1,b+h,.93,color)
            stroke(a+1,b+h,a+5,b+4,.63,color)
            stroke(a+5,b+4,a+4,b,.88,color)
          }else{
            stroke(a,b-(glyph>.91?3:0),a+2,b+h+(glyph<.63?4:0),1,color)
            if(glyph>.8)dot(a+3,b+h+2.5,.86,color)
          }
          stroke(a,b+.3,a+5.2,b+1.8,.56,color)
          u+=4.2+rand()*2
        }
        u=end+5+rand()*3
      }
    }
  }
  for(const cx of [192,576]){
    for(const s of [-1,1]){
      for(const [inset,c] of [[163,lapis],[158,gold],[149,ruby]]){
        stroke(cx+s*inset,272-inset-80,cx+s*inset,272+inset+80,1,c)
        stroke(cx-inset,272+s*(inset+80),cx+inset,272+s*(inset+80),1,c)
      }
      for(const t of [-1,1])rose(cx+s*156,272+t*235,17,8)
      for(let j=-9;j<=9;j++)dot(cx+s*154,272+j*22,1.85,j%2?gold:ruby)
    }
    paragraph(cx-132,89,264,3)
    paragraph(cx-132,478,264,3)
  }
  // A nested astrolabe with a ring of cabochons and a tilted rete.
  for(const [r,c] of [[137,ink],[130,ruby],[111,gold],[106,ink],[79,lapis],[41,gold],[34,ruby]])circle(192,290,r,1.7,c)
  for(let i=0;i<72;i++){
    const a=i*tau/72,x=sin(a),y=cos(a)
    stroke(192+131*x,290+131*y,192+137*x,290+137*y,1,ink)
    if(i%6)continue
    stroke(192+34*x,290+34*y,192+111*x,290+111*y,.95,lapis)
    rose(192+120*x,290+120*y,9,6)
    circle(192+76*x,290+76*y,28,.93,ruby)
  }
  circle(168,300,79,2,ink)
  rose(192,290,59,16)
  paragraph(60,131,264,2)
  // A chart of wandering stars surrounded by two columns of notes.
  for(const u of [445,583]){
    paragraph(u,425,122,6)
    paragraph(u,171,122,5)
  }
  for(const [x,y,r] of [[497,261,59],[576,263,73],[655,261,59]]){
    circle(x,y,r,1.3,lapis)
    circle(x,y,r-5,1.3,gold)
    rose(x,y,r*.42,8)
  }
  for(let i=0;i<27;i++){
    const x=453+rand()*245,y=219+rand()*89
    dot(x,y,1.3+rand()*1.85,ink)
  }
  return map
}

const pages=new T.MeshStandardMaterial({name:'Vellum • tables of the wandering stars',
  map:manuscript(),roughness:.79,side:T.DoubleSide})
export function illuminatedLeaf(b,side,point,n=16,k=5){
  const page=grid(n,k,point),uv=page.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setX(i,.5-side*(.003+.494*uv.getX(i)))
  b.put(pages,page)
}
