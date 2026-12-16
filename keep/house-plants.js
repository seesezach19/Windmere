import * as T from 'three'
import {m,seed,vec,half,tau,sin,cos} from './studio.js'
import {swatch} from './timber.js'
import {fillPot,fillBox} from './loam.js'
import {climbers} from './climbers.js'

// Three kiln glazes share one atlas. A continuous painted stem connects
// the rosettes, with graduated leaf pairs and a fine slip line at the foot.
const glazes=[
  [[28,105,106],[239,210,137],[116,193,157],[251,195,106]],
  [[192,92,56],[255,218,151],[241,152,87],[112,54,46]],
  [[232,212,169],[46,89,135],[65,138,146],[159,96,55]]
]
const glaze=swatch('Windmere • vine and starflower slipware',1024,768,(u,v,rng)=>{
  const row=Math.floor(3*v),[ground,petal,leaf,ink]=glazes[row]
  const y=3*v-row,x=(u*9)%1-.5
  const a=tau*x,stem=.44+.094*sin(a)
  const patina=cos(4*a+17*y)*cos(4*y-8*a)
  const wheel=sin(279*y+.44*cos(tau*u*3)+.38*patina)
  const d=Math.abs(x),rim=Math.min(Math.abs(y-.162),Math.abs(y-.768))
  let c=ground
  if(y<.118||y>.84)c=ink
  else if(rim<.009||Math.abs(rim-.029)<.004)c=petal
  else if(rim>.03){
    if(Math.abs(y-stem)<.007)c=leaf
    for(const side of [-1,1]){
      const X=x*side-.305,Y=(y-stem)*side-.057
      const t=X*.6+Y*.8
      if(Math.abs(t)<.115&&Math.abs(X*.8-Y*.6)<.042*(1-(t/.115)**2))c=leaf
    }
    // One repeat is narrower than the height of the throwing, so paint
    // in local arc length to keep the little flowers round on the pot.
    const Y=(y-.44)*1.98,R=Math.hypot(x,Y),phase=Math.atan2(Y,x)
    if(row===2){
      if(R<.133+.124*cos(4*phase)**8)c=petal
      if(R<.121+.11*cos(4*phase)**8)c=leaf
    }else if(R<.159+.05*cos((row===0?6:7)*phase))c=petal
    if(R<.067)c=ground
    if(R<.043||Math.hypot(d-.5,Y)<.029)c=ink
    if(Math.abs(Math.abs(y-.44)-.174)<.043*(1-d/.073))c=leaf
    if(Math.abs(y-.694)<.016&&d<.018)c=petal
  }
  const brush=3*wheel+6*patina+13*(rng()-.5)
  const light=.98+.054*sin(3*a+1.4*sin(a+22*y))-.14*(y<.1||y>.942)
  return c.map(k=>k*light+brush)
})
const ceramic=new T.MeshStandardMaterial({name:'Hand-painted slipware',map:glaze,roughness:.32,metalness:.045})
const stem=new T.MeshStandardMaterial({name:'Young stems',color:0x446033,roughness:.8})
const pots=new Map()
const horizontal=[half,0,0]
const greens=[0x347150,0x477937,0x638d42,0x70953d,0x397254,0x8baa48]
const colours=[
  [0xeb5061,0xf8ac77,0xffe5bb,0xf78b8a],
  [0xffc64b,0xff915c,0xfbe7c7,0xffbd80],
  [0xbca1ef,0xfcd8d5,0xab72c6,0xfff0ce]
]
const style=(x,y,z)=>Math.abs(Math.round(13*x+7*z+3*y))%3

// Use the actual height of the pot to place the slipwork. LatheGeometry's
// default equal spacing between profile points stretches the narrow mouldings.
function body(glaze,form,small){
  const key=glaze+3*form+9*Number(small)
  if(pots.has(key))return pots.get(key)
  const suspended=form===2,foot=suspended?.38:form?.606:.68
  const points=[[0,0],[foot,0],[foot+.021,.046],[foot-.028,.081],
    [suspended?.672:.75,.176],[suspended?.879:form?.96:.82,.37],[form?.965:.908,.619],
    [form?.885:.922,.773],[.94,.824],[.979,.84],[1,.908],[.991,.979],
    [.955,1],[.877,.995],[.852,.968],[.843,.843]]
  const g=new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),small?20:36)
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,(glaze+.012+.976*points[i%points.length][1])/3)
  pots.set(key,g)
  return g
}

export function cachepot(b,x,y,z,r,h,glaze,form=0){
  const small=r<.2,n=small?20:36
  b.put(ceramic,body(glaze,form,small),x,y,z,undefined,vec(r,h,r))
  b.ring(m.gold,x,y+.95*h,z,.992*r,.017*r,horizontal,n,5)
  b.ring(m.brass,x,y+.827*h,z,.946*r,.02*r,horizontal,n,4)
  const surface=y+.92*h
  fillPot(b,x,surface,z,r*.858,true)
  return surface
}

// Only turn back growth in the narrow band beside a wall or a pane.
// The derivative is continuous where a tip starts to bend.
function train(x,z,R){
  return (p,i)=>{
    const u=p[i]-x,v=p[i+2]-z,d=Math.sqrt(u*u+v*v)
    if(d<.87*R)return
    const t=(d/R-.87)/.13,k=R*(.87+.13*t/(1+t))/d
    p[i]=x+u*k
    p[i+2]=z+v*k
    p[i+1]+=(1-k)*d*.34
  }
}
function twig(b,plants,at,a,r,rand,n=6){
  const base=at(0),joint=at(.51),tip=at(1)
  b.rod(stem,base,joint,.032*r,.021*r,5)
  b.rod(stem,joint,tip,.021*r,.011*r,5)
  for(let j=0;j<n;j++){
    const t=.156+.637*j/n,len=r*(.54+.31*rand())*(1-.29*t)
    const foot=t<.51?base:joint,end=t<.51?joint:tip,u=t<.51?t/.51:(t-.51)/.49
    const node=foot.map((v,i)=>v+u*(end[i]-v))
    plants.leaf(...node,a+j*2.4,len,len*(.26*rand()+.64*t-.32),len*(.221+.188*rand()),
      greens[Math.floor(rand()*6)],j%3?'laurel':'shield')
  }
}
export function floweringPot(b,x,y,z,r,kg=style(x,y,z)){
  const rng=seed(Math.round((x*1193+y*1009+z*1709)*100))
  const soil=cachepot(b,x,y,z,r,r*1.49,kg,kg===1?0:1)
  const plants=climbers(),rotation=tau*rng()
  for(let j=0;j<12;j++){
    const a=rotation+j*2.39996,d=Math.sqrt((j+.36)/12)
    const H=r*(2.14-.96*d+.39*(rng()-.5))
    const at=t=>[x+r*d*(.36+.685*t*t)*sin(a),soil+r*(.103*t-.025)+H*t,z+r*d*(.36+.685*t*t)*cos(a)]
    twig(b,plants,at,a,r,rng)
    const bud=j%3===2
    plants.camellia(...at(1),a,r*(bud?.214:.303+.081*rng()),colours[kg][j%4],bud?.23:.88+rng()*.12)
  }
  // Low shoots spread out from the neck and fall over the open lip.
  for(let j=0;j<15;j++){
    const a=rotation+j*2.4
    plants.leaf(x+r*.39*sin(a),soil+.021*r,z+r*.39*cos(a),a,r*(.69+.41*rng()),
      r*(.32*rng()-.19),.195*r,greens[j%6],'ribbon')
  }
  plants.end(b,train(x,z,r*1.366))
}

function spray(b,plants,x,y,z,a,r,rng){
  // Paired leaflets follow the arch of each frond and shorten near its tip.
  const rise=r*(1.33+rng()),reach=r*(.96+rng()*.35)
  const at=t=>[x+reach*t*sin(a),y+rise*t*(1.89-1.27*t),z+reach*t*cos(a)]
  b.line(stem,[at(0),at(.36),at(.71),at(1)],r*.012,7,4)
  for(let j=0;j<7;j++)for(const s of [-1,1]){
    const t=.18+j*.116+s*.013,len=r*.452*(1.12-.83*t*t)
    plants.leaf(...at(t),a+s*(1.35-.5*t),len,len*(.52-t),len*.225,greens[j%6],'apple')
  }
  plants.leaf(...at(1),a,r*.241,-r*.148,r*.071,0x91af49,'apple')
}
export function fernPot(b,x,y,z,r,hang=0,rand){
  const kg=style(x,y,z),rng=seed(Math.round(1592*x+997*y+3347*z))
  const soil=cachepot(b,x,y,z,r,r*(hang?1.01:1.51),kg,hang?2:kg%2)
  const plants=climbers()
  if(hang){
    const join=Math.min(hang-.022,soil+2.03*r)
    b.rod(m.brass,[x,join,z],[x,hang,z],.016,.014,6)
    b.ball(m.gold,x,join,z,.049,.061,.049)
    for(let j=0;j<3;j++){
      const a=tau*j/3,eye=[x+.989*r*cos(a),soil,z+.989*r*sin(a)]
      b.rod(m.brass,eye,[x,join,z],.011,.009,5)
      b.ball(m.gold,...eye,.045,.054,.045)
    }
    for(let j=0;j<5;j++){
      const a=j*tau/5+rng()*.6,drop=r*(1.45+rng()*1.26)
      const path=t=>{
        const d=r*(.76+.39*Math.min(1,10*t)+.097*sin(12*t))
        return [x+d*sin(a),soil-.038*r+.256*r*sin(Math.min(1,6*t)*Math.PI)-drop*Math.max(0,t-.1),z+d*cos(a)]
      }
      b.line(stem,[0,.047,.1,.27,.52,.78,1].map(path),r*.021,14,4)
      for(let i=0;i<11;i++){
        const l=r*(.53-.022*i)
        plants.leaf(...path(.119+.087*i),a+i*2.39996,l,-l*.76,l*.495,greens[(i+j)%6],'shield')
      }
      if(j%2===0)plants.raceme(path,a,20,[0xffdbe8,0xd79ca8,0xa680c8,0xfbd0de])
    }
  }
  // The furniture generator reserves two draws per blade. Keep secondary
  // growth on the pot's own seed so furnishing layouts stay deterministic.
  const blade=rand??rng
  for(let j=0;j<18;j++){
    const a=j*2.39996,t=j/18
    const len=r*(.36+.76*t+.16*blade()),rise=r*((hang?.92:2.94)*(1-t)+.42*blade()-.25)
    plants.leaf(x+.154*r*sin(a),soil,z+.154*r*cos(a),a,len,rise,r*(.153+.137*rng()),
      greens[(j+kg)%6],hang?'shield':kg===1?'prayer':'ribbon')
  }
  if(hang)for(let j=0;j<4;j++){
    const a=tau*(j+.11)/4
    const at=t=>[x+t*.745*r*sin(a),soil+t*.65*r,z+t*.745*r*cos(a)]
    b.rod(stem,at(0),at(1),.012,.006,4)
    plants.camellia(...at(1),a,.273*r,colours[kg][j])
  }
  else for(let j=0;j<5;j++)spray(b,plants,x,soil,z,j*2.4,r,rng)
  plants.end(b,train(x,z,r*(hang?1.63:1.51)))
}

// A low window-box planting follows the broad and narrow profiles of the
// promenade troughs, gallery boxes and apothecary shelf rails.
export function windowFlowers(b,x,y,z,w,d,h,offset=0){
  const plants=climbers(),rng=seed(Math.round(937*x+691*y+875*z+offset))
  fillBox(b,w,d,(u,v)=>[x+(u-.5)*w,y,z+(v-.5)*d])
  const n=Math.max(4,Math.ceil(w/.246)),rows=d>.61?2:1
  for(let row=0;row<rows;row++)for(let i=0;i<n;i++){
    const a=tau*rng(),u=x+w*((i+.5+.34*(rng()-.5))/n-.5)
    const v=z+d*((row+.5+.44*(rng()-.5))/rows-.5)
    const H=h*(.56+.39*rng()),l=Math.min(.131,d*.165)
    const at=t=>[u+sin(a)*t*t*l,y-.01+t*H,v+cos(a)*t*t*l]
    twig(b,plants,at,a,h*.609,rng,7)
    const bud=(row+i)%4===3
    plants.camellia(...at(1),a,h*(bud?.167:.233),colours[style(x,y,z)][i%4],bud?.39:1)
    for(let q=0;q<5;q++)plants.leaf(u,y,v,a+q*2.4,h*.53,h*(.19+rng()*.31),h*.137,greens[q],'ribbon')
  }
  plants.end(b)
}
