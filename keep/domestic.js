import {foil,frieze,thread,star,armillary} from './enamel.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,bench,grid,surfaceNormals,m,seed,sin,cos,pi,tau,half,vec} from './studio.js'
import {galley} from './galley.js'
import {familiar} from './familiar.js'
import {mainY,upperY} from './plan.js'
import {walnut,mahogany,leather,parchment} from './timber.js'
import {veining} from './botany.js'
import {petalSilk} from './bloom.js'
import {cachepot} from './house-plants.js'
import {apple,beatenCopper,china,check,claret,loaf,pine,piping,scraps,spine} from './domesticArt.js'
import {woven,wood} from './finishes.js'

// Coordinates are relative to the hull. Each island keeps a service aisle
// to the small arch at z=2 and a full-width corridor along the centerline.
export const kitchenFootprints=[
  [-2.64,2.721,1.562,.697,pi],[-1.30,2.86,1.081,.411,pi],
  [-3.798,2.86,.703,.411,pi],[-2.763,1.129,1.592,.634,pi],
  [-4.082,1.14,.774,.224,half],[-1.099,-2.836,.727,.418,0]
]
export const quartersFootprints=[
  [-2.56,2.27,1.354,1.532,pi],[-3.505,2.723,.421,.442,pi],
  [-1.615,2.723,.421,.442,pi],[-1.077,2.907,.595,.311,pi],
  [-3.71,1.092,.6,.579,2.068],[-3.832,1.807,.352,.352,0],
  [-2.56,1.269,1.032,.408,pi],[-3.93,-.824,.727,.418,half]
]

const mat=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,roughness:.71,...opts})
const verdigris=mat('Peacock enamel',0x155052,{roughness:.27})
const linen=mat('Flax linen',0xffedc9,{side:T.DoubleSide,...woven})
const duck=mat('Dyers woad',0x506585,{side:T.DoubleSide,...woven})
const olive=mat('Sage pantry',0x7d9673,{...wood})
const reed=mat('Osier basket',0xc38c53,{...wood})
const jam=mat('Greengage and plum preserve',0x682131,{roughness:.23})
const iron=mat('Soot black',0x211a1a,{metalness:.57,roughness:.35})
const sage=mat('Garden herbs',0x71863a,{side:T.DoubleSide})
const ivy=mat('English ivy',0x51772f,{map:veining,side:T.DoubleSide})
const spring=mat('New growth',0x9ab641,{map:veining,side:T.DoubleSide})
const lilac=mat('Lilac anemones',0xd598ea,{map:petalSilk,side:T.DoubleSide})
const rosePink=mat('Rose anemones',0xec675e,{map:petalSilk,side:T.DoubleSide})
const clay=mat('Glazed clay',0x873b1e,{roughness:.42})
const pillow=new RoundedBoxGeometry(1,1,1,1,.226)
const flat=[half,0,0],sides=[-1,1]
function pad(b,f,x,y,z,w,h,d,rot){b.put(f,pillow,x,y,z,rot,vec(w,h,d))}
function turn(b,f,x,y,z,profile,n=16,rot){
  b.put(f,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z,rot)
}
function rose(b,x,y,z,r){
  b.ring(m.brass,x,y,z,r,.068*r,undefined,16,4)
  for(let i=0;i<8;i++){
    const a=tau*i/8
    b.rod(m.gold,[x,y,z],[x+.89*r*sin(a),y+.89*r*cos(a),z],.159*r,.013*r,5)
  }
  b.ball(m.brass,x,y,z,.302*r,.302*r,.202*r,7)
}
function raisedPanel(b,x,y,z,w,h,material=mahogany){
  b.box(walnut,x,y,z,w,h,.033)
  b.box(m.brass,x,y,z+.017,w-.039,h-.042,.009)
  b.box(material,x,y,z+.024,w-.058,h-.06,.011)
  for(const d of sides){
    b.box(foil,x+d*(w/2-.027),y,z+.031,.004,h-.049,.004)
    b.box(foil,x,y+d*(h/2-.031),z+.031,w-.055,.004,.004)
  }
  b.box(m.brass,x,y,z+.036,.041,.041,.009,[0,0,pi/4])
  b.ball(m.gold,x,y,z+.055,.018,.018,.017,6)
}
function foot(b,x,z,h){
  b.drum(walnut,x,h/2,z,.027,h,.039,7)
  for(const y of [.056,h-.066]){
    b.ball(mahogany,x,y,z,.045,.038,.045,6)
    b.drum(m.brass,x,y+.027,z,.041,.014,.041,8)
  }
}
function chest(b,width,depth,n,wood=mahogany){
  b.box(walnut,0,.225,0,width-.05,.366,depth-.05)
  for(const [y,h,f,off] of [[.054,.066,mahogany,-.014],[.34,.018,m.brass,-.028],[.385,.069,walnut,0],[.425,.029,mahogany,.006]]){
    b.box(f,0,y,0,width+off,h,depth+off)
  }
  const w=(width-.072)/n
  for(let i=0;i<n;i++)raisedPanel(b,(i-(n-1)/2)*w,.214,depth/2-.024,w-.012,.238,wood)
}
function oilLamp(b,x,y,z){
  turn(b,m.brass,x,y,z,[[.002,0],[.083,0],[.084,.021],[.032,.053],[.016,.137],[.091,.155]],10)
  b.ball(m.light,x,y+.237,z,.079,.111,.079,9)
  for(let i=0;i<5;i++){
    const a=i*tau/5
    b.drum(m.brass,x+.079*sin(a),y+.232,z+.079*cos(a),.006,.165,.006,5)
  }
  b.drum(m.brass,x,y+.342,z,.098,.077,.029,10)
  for(const h of [.159,.312])b.ring(foil,x,y+h,z,.09,.006,flat,14,4)
  for(let i=0;i<5;i++){
    const at=(j,h)=>[x+.086*sin(j*tau/5),y+h,z+.086*cos(j*tau/5)]
    for(const s of sides)b.rod(m.brass,at(i,s>0?.31:.16),at(i+.5,.235),.005,.005,4)
  }
  b.ball(m.gold,x,y+.396,z,.021,.033,.021,7)
}
function ewer(b,x,y,z,h,f,handle=false){
  const shape=[[.007,0],[.323,0],[.336,.058],[.419,.174],[.46,.338],[.43,.484],
    [.315,.61],[.221,.723],[.228,.87],[.302,.979],[.277,1],[.184,.875],[.173,.716]]
  turn(b,f,x,y,z,shape.map(([a,c])=>[a*h,c*h]))
  b.drum(iron,x,y+.72*h,z,.172*h,.005,.172*h,14)
  for(const [v,s] of [[.978,.301],[.739,.224],[.052,.337]])b.ring(foil,x,y+v*h,z,h*s,.003,flat,16,4)
  if(f!==china){
    b.drum(foil,x,y+.358*h,z,.463*h,.062*h,.456*h,16)
    rose(b,x,y+h*.351,z+h*.466,h*.142)
  }
  if(handle)b.line(m.gold,[[x+.224*h,y+h*.824,z],[x+.565*h,y+h*.877,z],[x+.631*h,y+h*.57,z],[x+.422*h,y+h*.353,z]],.04*h,11,5)
}
const petal=grid(5,4,(u,v)=>{
  const s=2*u-1
  return [s*(.11+.39*sin(pi*v*.85)),.12*s*s+.29*v*v,.05+v*(1-.21*s*s)]
})
const sprig=grid(4,6,(u,v)=>{
  const w=(2*u-1)*(.006+.235*sin(pi*v))
  return [w,.2*sin(v*pi)-.35*Math.abs(w)+.28*w*w+.14*w*sin(7*v),v]
})
function posy(b,x,y,z,r){
  ewer(b,x,y,z,.177,verdigris)
  for(let i=0;i<14;i++){
    const a=i*2.3999,radius=.037*Math.sqrt(i),h=y+.466-.7*radius+.067*r()
    const u=x+radius*sin(a),v=z+radius*cos(a)
    const neck=[x+.128*radius*sin(a),y+.182,z+.128*radius*cos(a)]
    const bud=[x+.52*radius*sin(a),h-.097,z+.52*radius*cos(a)]
    b.rod(sage,[x,y+.133,z],neck,.004,.003,5)
    b.rod(sage,neck,bud,.003,.0026,5)
    b.rod(sage,bud,[u,h,v],.0026,.002,5)
    const length=.073+.069*r()
    b.put(i%3?ivy:spring,sprig,...bud,[-.65+.74*r(),a+.72,.6-r(),'YXZ'],vec(length,length,length))
    const size=.031+.019*r(),color=[lilac,linen,rosePink,lilac][i%4]
    const axis=new T.Quaternion().setFromEuler(new T.Euler(.12+radius*7,a,.24*r(),'YXZ'))
    for(let j=0;j<10;j++){
      const d=j<5?size:size*.68
      const rot=new T.Quaternion().setFromEuler(new T.Euler(j<5?-.04:-.51,j*tau/5+(j<5?0:.63),.09,'YXZ'))
      b.put(color,petal,u,h,v,rot.premultiply(axis),vec(d,d,d))
    }
    b.ball(m.gold,u,h+.006,v,.01,.011,.01,5)
  }
}
function pottery(b,x,y,z,n){
  for(let j=0;j<n;j++)b.drum(j%3?china:verdigris,x,y+.009+j*.017,z,.059,.018,.092,16)
  turn(b,china,x,y+n*.017,z,[[.001,0],[.04,.001],[.05,.012],[.078,.036],[.087,.066],[.079,.067],[.067,.038],[.038,.013],[.001,.013]])
  b.ring(foil,x,y+n*.017+.065,z,.086,.003,flat,16,4)
}

// Graduated pantry shelving with a band of gilt scrollwork.
function rack(b,w,h,rows,paint=walnut){
  b.box(paint,0,.452+h*.5,-.134,w-.04,h,.046)
  for(const d of sides){
    b.box(paint,d*(w/2-.039),.452+h*.5,.007,.039,h,.279)
    b.box(paint,d*(w/2-.039),.452+h*.5,.153,.025,h,.019)
  }
  for(let i=1;i<=rows;i++){
    const y=.439+h*i/rows
    b.box(mahogany,0,y-.025,.014,w,.048,.294)
    b.box(paint,0,y-.018,.16,w+.004,.031,.016)
    for(const s of sides){
      b.box(m.brass,s*(w/2-.038),y-.026,.166,.061,.06,.014)
      b.box(walnut,s*(w/2-.038),y-.026,.174,.044,.044,.006)
      b.box(foil,s*(w/2-.038),y-.026,.179,.023,.023,.008,[0,0,pi/4])
    }
  }
  b.box(paint,0,.486+h,.014,w+.012,.072,.339)
  b.box(mahogany,0,.526+h,.014,w+.034,.021,.363)
}

function preserves(b,x,y,z,h,label){
  b.drum(label?jam:clay,x,y+h*.5,z,.065,h,.068,12)
  b.drum(label?jam:clay,x,y+h+.012,z,.068,.025,.052,12)
  b.drum(linen,x,y+h*.53,z,.069,.053,.069,12)
  for(let i=-1;i<=1;i++)b.box(walnut,x,y+h*.53+.011*i,z+.069,.033+.012*cos(i*3),.003,.002)
  const cover=(u,v)=>{
    const a=u*tau,w=.056+v*(.021+.006*sin(a*9))
    return [x+w*cos(a),y+h+.037-v*(.048+.007*cos(5*a)),z+w*sin(a)]
  }
  b.put(label?check:linen,grid(24,4,cover))
  b.drum(label?check:linen,x,y+h+.034,z,.057,.006,.057,16)
  b.ring(reed,x,y+h+.022,z,.064,.004,flat,16,4)
}

function potherb(b,x,y,z,r){
  cachepot(b,x,y,z,.111,.157,1)
  for(let j=0;j<38;j++){
    const a=2.4*j,h=.11+.23*r(),radius=.046+.091*r(),size=.071+.11*r()
    const tip=[x+radius*sin(a),y+.151+h,z+radius*cos(a)]
    b.rod(sage,[x,y+.14,z],tip,.003,.0016,4)
    b.put(j%3?ivy:spring,sprig,...tip,[.34-.67*r(),a,.4*cos(j),'YXZ'],vec(size,size,size))
  }
}
function dresser(b,r,x,w,n){
  b.local(x,0,2.86,pi)
  chest(b,w,.411,n,olive)
  for(let j=0;j<3;j++){
    const y=.116+j*.098
    b.box(olive,0,y,.24,w-.077,.09,.057)
    for(const d of sides){
      b.box(foil,0,y+d*.037,.27,w-.109,.003,.003)
      b.box(m.gold,d*(w/2-.055),y,.27,.004,.074,.003)
      const x=w*d*.331
      b.ball(m.brass,x,y,.272,.029,.023,.009,8)
      b.ball(foil,x,y,.288,.018,.014,.018,8)
      b.ring(m.gold,x,y-.01,.298,.018,.0035,undefined,10,4)
    }
  }
  rack(b,w,1.16,4,olive)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*.284+.025*sin(i*3.97+x)
    pottery(b,u,.439,.013,3+i)
    if(n===2)preserves(b,u,.729,.011,.134+.041*r(),!i)
    else ewer(b,u,.729,.013,.16+r()*.074,[china,verdigris,clay][i],true)
    if(n===3){
      b.drum(verdigris,u,1.138,-.016,.119,.029,.121,24,flat)
      b.drum(linen,u,1.138,.005,.108,.021,.099,24,flat)
      b.ring(m.brass,u,1.138,.014,.106,.004,undefined,24,4)
      b.ring(verdigris,u,1.138,.016,.075,.002,undefined,24,4)
      star(b,verdigris,u,1.138,.017,.065,i+5)
    }else ewer(b,u,1.019,.022,.2+r()*.04,i?beatenCopper:china,true)
  }
  for(let j=0;j<n+1;j++)preserves(b,.181*(j-n*.5),1.309,.077-.085*r(),.125+.052*r(),j%2)
  potherb(b,n===3?-.218:.142,1.693,.016,r)
  ewer(b,n===3?.125:-.148,1.693,0,n===3?.321:.21,china,true)
  if(n===3)ewer(b,.33,1.693,.059,.143,clay)
}
// The five lobes grow more pronounced at the blossom and stem ends.
// Keep the same two random samples per apple as the rest of the kitchen.
const pippin=apple.clone()
pippin.vertexColors=true
function fruit(b,x,y,z,r){
  const yaw=r()*tau,age=r(),size=.928+.066*age
  const profile=[[0,-.032],[.018,-.041],[.032,-.036],[.041,-.021],[.046,.002],
    [.044,.022],[.037,.034],[.025,.041],[.014,.038],[.007,.03],[0,.028]]
  const shape=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),20)
  const {position,uv}=shape.attributes,col=[]
  for(let i=0;i<position.count;i++){
    const a=uv.getX(i)*tau,v=uv.getY(i),wave=cos(5*a+.38*v)
    const w=size*(1+.024*cos(a*3)+.047*wave*(2*v-1)**2)
    position.setXYZ(i,position.getX(i)*w,position.getY(i)+.0017*wave*sin(pi*v),position.getZ(i)*w)
    col.push(.82+.28*age,.75+1.65*(1-age)*(.68+.32*cos(a)),.82+.34*age)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(col,3))
  surfaceNormals(shape)
  b.put(pippin,shape,x,y,z,[0,yaw,(age-.5)*.233])
  const a=yaw+.364,at=(h,d)=>[x+d*sin(a),y+h,z+d*cos(a)]
  b.rod(walnut,at(.025,0),at(.059,.012),.0024,.0017,5)
  const leaf=grid(8,2,(u,v)=>{
    const [X,Y,Z]=at(.044+.007*u+.006*sin(pi*u),.007-.042*u)
    const w=(v-.5)*.023*sin(pi*u)**.79
    return [X+w*cos(a),Y-.28*Math.abs(w),Z-w*sin(a)]
  })
  b.put(sage,leaf)
}
function workbench(b,r){
  b.local(-2.763,0,1.129,pi)
  for(const x of sides)for(const z of sides)foot(b,.689*x,.214*z,.418)
  for(const [y,w,h,d,f] of [[.14,1.421,.038,.473,walnut],[.379,1.452,.142,.503,walnut],[.441,1.552,.034,.608,mahogany],
    [.461,1.558,.009,.612,m.brass],[.488,1.589,.053,.626,walnut]]){
    b.box(f,0,y,0,w,h,d)
  }
  for(const i of [-1,0,1]){
    raisedPanel(b,i*.439,.377,.241,.413,.127)
    pottery(b,i*.363,.159,.098,5)
  }
  frieze(b,0,.482,.316,1.568,.04,13)
  // Carved board, split-crust loaf and a bowl of orchard apples.
  pad(b,reed,0,.534,-.021,.582,.039,.387)
  loaf(b,.019,.553,-.032)
  turn(b,verdigris,.533,.515,.054,[[.003,0],[.077,0],[.081,.012],[.037,.026],
    [.045,.046],[.116,.074],[.166,.121],[.161,.129],[.143,.116],[.104,.089],[.003,.055]],24)
  for(const [h,w] of [[.524,.079],[.552,.042],[.635,.165]])b.ring(foil,.533,h,.054,w,.004,flat,24,4)
  for(let j=0;j<16;j++){
    const a=tau*j/16
    b.rod(m.gold,[.533+.047*sin(a),.56,.054+.047*cos(a)],[.533+.164*sin(a),.633,.054+.164*cos(a)],.006,.002,5)
  }
  fruit(b,.533,.621,.054,r)
  for(let j=0;j<9;j++){
    // Each upper apple rests between a pair on the lower ring.
    const a=j<6?tau*j/6:pi/6+tau*(j-6)/3,extent=j<6?.098:.058
    fruit(b,.533+extent*sin(a),j<6?.643:.711,.054+extent*cos(a),r)
  }
  fruit(b,-.338,.556,.036,r)
  fruit(b,.339,.556,-.06,r)
  ewer(b,-.658,.524,-.151,.233,china,true)
  preserves(b,-.432,.524,-.164,.114,true)
  pottery(b,.552,.515,-.201,2)
  b.local(-4.088,0,1.14,half)
  b.box(walnut,0,.824,0,.779,.121,.064)
  b.rod(m.brass,[-.39,.792,.071],[.39,.792,.071],.017)
  for(let i=-1;i<=1;i++){
    const x=i*.245
    const y=.493+.053*i*i,w=.114-.012*i
    b.ring(m.brass,x,.779,.076,.041,.008,[0,half,0],10,4)
    b.rod(m.brass,[x,y+w*.73,.079],[x,.752,.079],.009,.014,8)
    b.ring(foil,x,.749,.08,.017,.005,undefined,10,4)
    turn(b,beatenCopper,x,y,.061,[[w,0],[w,.033],[w*.95,.053],[w*.79,.065],[.001,.065]],24,flat)
    b.ring(foil,x,y,.065,w,.0035,undefined,24,4)
    b.ring(m.brass,x,y,.125,w*.687,.002,undefined,24,4)
  }
  // A well-used rail for drying towels, over the copper pans.
  b.rod(mahogany,[-.431,1.713,.004],[.431,1.713,.004],.019)
  for(const s of sides){
    b.rod(iron,[s*.362,1.713,0],[s*.362,1.713,-.252],.012)
    const corner=(u,v)=>[.278*s+.203*(u-.5)+.009*v*sin(v*4+s),1.719-(.576+.071*s)*v+.027*v*cos(u*8),
      .026+.012*sin(22*u+s+v*3)+.021*sin(v*4)]
    b.put(s<0?check:duck,grid(18,8,corner),0,0,0,undefined,undefined,[1,3])
    for(const t of [.928,.973])piping(b,linen,u=>corner(u,t),.0026,18)
    for(const u of [0,.92])b.box(reed,...corner(u,.015),.019,.068,.018,[.25,.09,.04])
  }
}

function kitchen(parent,r){
  const root=group(parent,'Kitchen and pantry',0,mainY),b=bench(root)
  dresser(b,r,-1.30,1.078,3)
  dresser(b,r,-3.798,.698,2)
  workbench(b,r)
  b.local(-1.099,0,-2.836)
  chest(b,.727,.418,2)
  ewer(b,-.218,.441,0,.261,clay,true)
  potherb(b,.093,.441,.021,r)
  b.end()
  return galley(root)
}

const benchTop=.311,tuftRise=.022
// Two diagonal seams meet at each button. A short taper at the perimeter
// lets the padded face roll into the rounded leather shell.
function quilting(b,cols,rows,place){
  const fold=(u,v)=>{
    const a=u*cols,c=v*rows,x=sin(pi*(a+c)),y=sin(pi*(a-c))
    const roll=Math.min(1,12*u,12*v,12*(1-u),12*(1-v))
    return place(u,v,roll*(.003+(tuftRise-.003)*Math.abs(x*y)**.67))
  }
  b.put(leather,grid(cols*8,rows*8,fold))
  for(let i=1;i<2*cols;i++)for(let j=1;j<2*rows;j++){
    if((i+j)%2===0)b.ball(m.brass,...fold(i/(2*cols),j/(2*rows)),.007,.007,.007,5)
  }
}

function canopy(b){
  b.local(-2.56,0,2.27,pi)
  for(const [y,w,h,d,f] of [[.172,1.235,.117,1.43,walnut],[.232,1.248,.022,1.46,m.brass],
    [.273,1.255,.067,1.466,mahogany],[1.562,1.319,.098,1.473,walnut],[1.618,1.346,.024,1.498,m.brass],[1.667,1.349,.077,1.514,mahogany]]){
    b.box(f,0,y,0,w,h,d)
  }
  for(const s of sides)for(const d of sides){
    const x=s*.595,z=d*.659
    b.box(walnut,x,.184,z,.116,.368,.117)
    b.drum(mahogany,x,.977,z,.048,1.383,.035,9)
    for(const h of [.082,.33,.411,1.288,1.506]){
      b.drum(m.brass,x,h,z,.061,.037,.063,9)
      b.ball(walnut,x,h+.052,z,.063,.047,.063,8)
    }
    b.ball(m.gold,x,1.774,z,.047,.083,.047,8)
    // Folded silk curtains pulled back to the carved corner posts.
    const sideFold=(u,v)=>{
      const w=.064+.266*Math.min(1,Math.abs(v-.412)*1.64)
      return [x+s*(.016+.032*sin(tau*u*4)+.036*cos(v*7)),.17+1.352*v+.015*sin(u*4),z+d*(.055-u*w)+.025*cos(u*3)]
    }
    const frontFold=(u,v)=>{
      const w=.064+.158*Math.abs(v-.399)*1.662
      return [x+s*(.07-w*u),.174+1.348*v+.024*sin(5*u),z+d*(.061+.021*sin(u*19.1)+.022*cos(v*7))]
    }
    b.put(linen,grid(28,18,sideFold),0,0,0,undefined,undefined,[1,4])
    b.put(pine,grid(22,18,frontFold),0,0,0,undefined,undefined,[1,5])
    // Bind directly along mesh columns. Interpolating across the folded
    // pleats here made the fine inner braid fall behind the fabric.
    for(const u of [0,1])piping(b,linen,v=>frontFold(u,v),.004,18)
    piping(b,claret,u=>sideFold(u,0),.006,28)
    piping(b,linen,u=>frontFold(u,0),.004,22)
    b.ring(m.gold,x,.725,z,.107,.014,flat,16,4)
    b.drum(m.brass,x-s*.109,.649,z+d*.065,.033,.117,.008,7)
  }
  const swag=(u,v)=>[(u-.5)*1.278,1.526-v*(.142+.099*sin(pi*u*3)**2),.718+.024*cos(95*u)+.037*sin(pi*u)]
  b.put(pine,grid(60,6,swag),0,0,0,undefined,undefined,[4,1])
  for(const t of [5/6,1])piping(b,linen,u=>swag(u,t),.005,60)
  for(let i=0;i<=60;i++){
    const [x,y,z]=swag(i/60,1)
    b.drum(linen,x,y-.019,z,.0028,.041,.0028,4)
  }
  for(const s of sides){
    const valance=(u,v)=>[s*(.637+.023*sin(101*u)+.021*sin(pi*u)),
      1.528-v*(.115+.13*sin(pi*u*3)**2),1.414*(u-.5)]
    b.put(claret,grid(60,6,valance),0,0,0,undefined,undefined,[4,1])
    piping(b,linen,u=>valance(u,1),.005,60)
    for(const j of [1,3,5]){
      const [x,y,z]=valance(j/6,1)
      b.ball(foil,x,y-.012,z,.016)
      b.drum(m.gold,x,y-.068,z,.025,.09,.009,8)
    }
    b.box(m.gold,.663*s,1.518,0,.014,.013,1.466)
    b.box(foil,.676*s,1.646,0,.007,.008,1.493)
  }
  b.box(walnut,0,.696,-.659,1.148,.81,.084)
  pad(b,leather,0,.735,-.597,1.053,.613,.082)
  quilting(b,6,3,(u,v,d)=>[(u-.5)*.975,.512+.473*v,-.556+d])
  b.box(m.brass,0,1.095,-.652,1.162,.042,.094)
  rose(b,0,1.235,-.632,.137)
  pad(b,linen,0,.382,0,1.159,.171,1.323)
  pad(b,linen,-.245,.552,-.386,.509,.194,.34,[.438,-.087,.094])
  pad(b,linen,.253,.543,-.421,.501,.19,.307,[.309,.021,-.103])
  pad(b,claret,.28,.605,-.269,.322,.274,.174,[-.285,.13,.214])
  pad(b,duck,-.188,.545,-.217,.352,.152,.239,[.16,-.078,-.074])
  // Each 8 x 6 block rises away from the stitched seams. The head is
  // folded down further on the near side, the hem hangs beyond the posts.
  const quilt=(u,v)=>{
    const x=.647*Math.tanh((u-.5)*3.89)+.008*cos(15*v)
    const drop=.176*Math.max((2*u-1)**10,v**12)
    const head=.185*cos(2.38*u)-.073+.031*sin(8*u)
    const z=head*(1-v)+v*.708+.016*cos(11*u)*v
    const puff=.022*(sin(8*pi*u)*sin(6*pi*v))**2
    const rumple=.015*cos(23*u+7*v)+.012*cos(18*v-13*u)+.009*sin(42*u+3*v)
    return [x,.529+.089*Math.exp(-92*(v-.144+.027*sin(7*u))**2)+puff+rumple-drop,z]
  }
  b.put(scraps,grid(64,48,quilt),0,0,0,undefined,undefined,[2,1.5])
  for(const u of [0,1])piping(b,claret,v=>quilt(u,v),.009,48)
  for(const v of [0,1])piping(b,claret,u=>quilt(u,v),.009,64)
  const turned=(u,v)=>{
    const [x,y,z]=quilt(u,v*.196)
    return [x,y+.014+.012*sin(pi*v),z+.008*sin(24*u)]
  }
  b.put(linen,grid(64,12,turned))
  for(const v of [9/12,1])piping(b,claret,u=>turned(u,v),.004,64)
}

// Deep sinuses between the five lobes give even a small ivy leaf a distinct
// silhouette. A raised midrib and twisted tips break up each trail in profile.
const lobes=[[.023,0],[.336,-.098],[.257,.226],[.552,.324],[.223,.493],[.169,.694],[.01,1]]
const leaf=grid(2,6,(u,v)=>{
  const [w,t]=lobes[Math.round(v*6)],s=u*2-1
  return [w*s,s?-t:-v,.21*sin(pi*v)*(1-.72*s*s)+.113*w*s-.083*v**3]
})
function trailingIvy(b,r){
  for(const s of sides){
    const x=s*.212
    cachepot(b,x,1.829,.041,.071,.083,0,1)
    for(let i=0;i<12;i++){
      const size=.058+.042*r()
      b.put(i%3?ivy:spring,sprig,x,1.909,.041,[-.12-.92*r(),i*2.4,.32*r(),'YXZ'],vec(size,size,size))
    }
    for(const [k,len] of [s<0?1.47:.61,.346,.168].entries()){
      const phase=r()*tau,dx=s*[.049,-.052,.013][k]
      const stem=t=>{
        const drop=len*t,reach=1-Math.exp(-drop*23)
        return [x+reach*(dx+.024*sin(drop*12+phase)+.012*sin(drop*27)),
          1.915-drop+.045*sin(pi*Math.min(1,drop*9)),.041+reach*(.185+.016*sin(drop*18+phase))]
      }
      thread(b,sage,stem,.0022,Math.ceil(10+len*25))
      const n=Math.ceil(len*32)
      for(let j=0;j<n;j++){
        const t=(j+.52*r())/n,h=(.058+.028*r())*(1-.59*t*t)
        const p=stem(t),angle=(j%2?1:-1)*(.43+.98*r())*(1-.46*t*t)
        const q=[p[0]+.29*h*sin(angle),p[1]-.21*h*cos(angle),p[2]+.12*h]
        b.rod(sage,p,q,.0016,.001,3)
        b.put(r()<.17+.55*t*t?spring:ivy,leaf,...q,[-.14-.82*r(),1.22*r()-.61,angle],vec(h,h,h))
      }
    }
  }
}

function readingCorner(b,r){
  b.local(-3.71,0,1.092,2.068)
  // Wingback with a raked back, nailhead trim and turned feet.
  for(const s of sides){
    for(const d of sides)foot(b,s*.19,d*.17,.178)
    pad(b,leather,s*.229,.253,0,.119,.276,.481)
    pad(b,leather,s*.231,.55,-.144,.084,.345,.195,[-.148,-s*.18,0])
    b.drum(leather,s*.227,.395,.024,.074,.467,.069,18,flat)
    b.ring(mahogany,s*.227,.395,.258,.064,.006,undefined,18,5)
    b.ball(leather,s*.227,.395,.256,.048,.048,.015,12)
    for(let i=0;i<12;i++){
      const a=tau*i/12
      b.ball(m.gold,s*.227+.053*sin(a),.395+.053*cos(a),.26,.006,.006,.006,5)
    }
    for(let i=0;i<6;i++)b.ball(m.gold,s*.23,.143+.032*i,.241,.007,.007,.007,5)
  }
  pad(b,walnut,0,.153,0,.493,.112,.453)
  pad(b,leather,0,.246,.01,.425,.135,.402)
  pad(b,leather,0,.47,-.192,.446,.591,.128,[-.158,0,0])
  quilting(b,3,3,(u,v,d)=>[(u-.5)*.38,.312+.396*v,-.10-.063*v+d])
  pad(b,check,.012,.504,-.09,.314,.075,.212,[-1.38,.05,.047])
  b.local(-3.832,0,1.807)
  foot(b,0,0,.354)
  b.drum(walnut,0,.046,0,.144,.051,.079,10)
  b.drum(m.brass,0,.332,0,.164,.021,.169,12)
  b.drum(mahogany,0,.354,0,.176,.033,.174,14)
  posy(b,0,.372,0,r)

  b.local(-1.077,0,2.903,pi)
  chest(b,.591,.309,1)
  rack(b,.577,1.306,5)
  for(let i=0;i<5;i++){
    let x=-.218
    while(x<.173){
      if(i===2&&x>-.138&&x<.107){x=.112;continue}
      if(i===0&&x>.061)break
      const h=.151+.055*r(),w=.033+.029*r(),z=.133+.017*r()
      const y=.44+i*.261,color=Math.floor(4*r())
      b.box([verdigris,leather,m.blue,mahogany][color],x+w/2,y+h*.5,z-.092,w,h,.184)
      spine(b,x+w/2,y,z+.0007,w,h,color)
      b.box(parchment,x+w/2,y+h,z-.092,w-.008,.004,.164)
      x+=w+.004
    }
  }
  // A small planetary model at the back of the bedside shelf.
  b.drum(walnut,0,1.84,0,.126,.031,.115)
  b.drum(m.gold,0,1.867,0,.054,.039,.019)
  armillary(b,0,1.994,0,.106)
  trailingIvy(b,r)
}

function dayClothes(b){
  // A wool shawl spills across the bench. Its embroidered hems and fringe
  // follow the turn where the fabric wraps over the padded edge.
  b.local(-2.56,0,1.269,pi)
  const shawl=(u,v)=>{
    const fold=.015*sin(24*u+3*v)+.007*sin(48*u-v)
    const t=Math.max(0,v-.56)
    return [.073+.394*u+.025*sin(4*v),.354+fold-.587*t,
      -.15+.711*Math.min(.56,v)+fold*t+.021*sin(9*u)*t]
  }
  b.put(duck,grid(32,25,shawl))
  for(const u of [1/32,3/32,29/32,31/32])piping(b,linen,v=>shawl(u,v),.003,25)
  for(let j=0;j<37;j++){
    const [x,y,z]=shawl(j/36,1)
    b.rod(j%3?duck:linen,[x,y,z],[x+.01*sin(j),y-.056,z+.011],.003,.002,4)
  }
  // Set the felt on the crests of the buttoned seat. Even the lowest
  // scallop of the binding needs clearance over the leather.
  b.local(-2.344,benchTop+tuftRise+.001,1.276,pi+.23)
  const hatRadius=.148
  const brim=(u,v)=>{
    const a=u*tau,r=hatRadius+(.242-hatRadius)*v
    const turn=.037+.022*sin(3*a)+.009*cos(a)
    return [r*cos(a),.003+v*v*turn,(r-.026*v)*sin(a)]
  }
  const cone=(u,v)=>{
    const a=u*tau,r=(hatRadius-.009)*(1-v)**1.38+.009
    const crease=.012*sin(2*a+10*v)*(1-v)*Math.min(1,9*v)
    return [.169*v**2+r*cos(a),.003+.557*v-.274*v**3+crease,r*sin(a)]
  }
  b.put(duck,grid(48,8,brim))
  b.put(duck,grid(48,24,cone))
  b.ball(duck,.169,.286,0,.01,.011,.01,10)
  piping(b,walnut,u=>brim(u,1),.005,48)
  piping(b,leather,u=>cone(u,.094),.018,32)
  b.ball(m.brass,0,.049,.144,.032,.031,.012,8)
  b.ball(verdigris,0,.049,.153,.021,.022,.009,8)
  const quill=t=>[-.084-.13*t,.051+.241*t,.109-.032*t]
  for(let j=1;j<22;j++){
    const t=j/22,w=.038*sin(pi*t)
    const [x,y,z]=quill(t)
    for(const s of sides)b.rod(linen,[x,y,z],[x+s*w-.018,y+w*(1+.52*s),z],.006,.003,4)
  }
  thread(b,reed,quill,.004,14)
  // The mismatched toes face the door to the porch.
  for(const s of sides){
    b.local(-1.938+s*.082,0,1.024+s*.034,-2.39+.31*s)
    pad(b,leather,0,.016,0,.089,.021,.164)
    pad(b,linen,0,.029,0,.086,.021,.154)
    b.ball(s>0?pine:claret,0,.044,.029,.046,.034,.061,10)
    b.ball(linen,0,.072,.052,.014,.016,.014,6)
  }
}
function quarters(parent,r){
  const root=group(parent,'Sleeping chamber',0,upperY),b=bench(root)
  canopy(b)
  for(const x of [-3.505,-1.615]){
    b.local(x,0,2.723,pi)
    chest(b,.421,.442,1)
    oilLamp(b,-.043,.441,-.046)
    star(b,m.brass,0,.214,.231,.082)
    for(let j=0;j<2;j++){
      const y=.456+.032*j,a=[0,.065+j*.168,0]
      b.box(j?leather:m.blue,.074,y,.134,.198,.03,.116,a)
      b.box(parchment,.074,y,.14,.183,.021,.116,a)
    }
  }
  readingCorner(b,r)
  b.local(-2.56,0,1.269,pi)
  for(const s of sides)for(const d of sides)foot(b,s*.421,d*.116,.221)
  b.box(walnut,0,.189,0,1.011,.09,.371)
  pad(b,leather,0,.256,0,1.032,.111,.408)
  quilting(b,6,2,(u,v,d)=>[(u-.5)*.895,benchTop+d,(.5-v)*.32])
  for(let j=-6;j<=6;j++)b.ball(m.gold,j*.068,.251,.205,.007,.007,.007,5)
  dayClothes(b)
  b.local(-3.93,0,-.824,half)
  chest(b,.727,.418,2)
  posy(b,-.174,.442,0,r)
  for(let j=0;j<3;j++){
    const y=.465+j*.044
    b.box(claret,.152,y,0,.242,.043,.19,[0,j*.089,0])
    b.box(parchment,.152,y,.006,.232,.034,.189,[0,j*.089,0])
  }
  b.end()
  return familiar(root)
}

export function domestic(parent){
  const r=seed(68314)
  const levitate=kitchen(parent,r)
  const doze=quarters(parent,r)
  return t=>{levitate(t);doze(t)}
}
