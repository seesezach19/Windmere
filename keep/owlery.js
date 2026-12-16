import * as T from 'three'
import {bench,group,grid,seed,m,tau,pi,sin,cos} from './studio.js'
import {finish,foil,bright,teal,wine,star,flat} from './enamel.js'
import {walnut,mahogany,parchment} from './timber.js'
import {material} from './finishes.js'
import {groom} from './groom.js'

const sides=[-1,1]
const {abs,max,exp}=Math
const {smoothstep}=T.MathUtils
const rush=finish('Straw and reeds',0xb08038,0,.82)
const ink=finish('Faded envelope ink',0x603e39)
const color=hex=>new T.Color(hex)
const tawny=color(0x985734),dark=color(0x5c4234),snow=color(0xf5f5f4)
const buff=color(0xefdbb9),umber=color(0x382619),coal=color(0x1c1715)
const pupil=finish('Vitreous black',0x100e0d,.04,.16)
const gold=finish('Ochre iris',0xe5a425,0,.31)
const keratin=finish('Horn beak',0xb99764,.01,.56)
const claw=finish('Slate grey talons',0x372e2c,0,.39)
const quills=material('Owl • down and barbs',256,null,.092,(u,v,fleck)=>{
  const x=tau*u,y=tau*v
  const reed=x+.034*sin(y+3*x)+.013*cos(5*y-7*x)
  const shaft=cos(reed*27+1.6*sin(y*2))
  const fibres=sin(97*reed+cos(6*y))+cos(64*reed+sin(9*y+x))
  const mark=213+12*fibres+14*shaft+42*fleck
  return [mark+4,mark+2,mark,.51*fibres+shaft*.17,240]
})
const mantle=finish('Owl • layered plumage',0xffffff,0,.94,{...quills,vertexColors:true,side:T.DoubleSide})

// Shape breast, wing coverts and the softer facial ruff with separate
// feather tracts. The same small batch holds the fine silhouette barbs.
function owl(root,name,x,y,z,yaw,size,coat,phase){
  const bird=group(root,name,x,y,z,yaw)
  bird.scale.setScalar(size)
  const random=seed(888+Math.round(phase*100)),white=coat===snow
  const light=white?snow:buff
  const b=bench(bird),feather=groom(b,random,mantle,light)
  function mottled(u,v,breast){
    const x=tau*u,y=tau*v
    const brush=sin(15*x+.93*cos(3*y+x)+.71*sin(7*x+3*y)+.55*sin(9*y+6*x))
    const cross=cos(11*y+1.31*cos(11*x+2*y)+.41*sin(4*x))
    const stripe=smoothstep(brush+.21*cross+.29*sin(y*5+x*8),.07,1.08)
    if(white)return snow.clone().lerp(umber,.91*smoothstep(cross+.86*brush,1.18,1.81)*(1-.84*breast))
    return coat.clone().lerp(light,.24+.51*breast+.16*cross)
      .lerp(umber,.96*stripe).lerp(coal,.45*smoothstep(cross,.63,.98)*(1-breast))
  }
  feather(84,62,(u,v)=>{
    const t=pi*(.002+.996*v),a=-tau*u,r=sin(t)**.74
    return [.137*r*sin(a),.199+.174*cos(t),.116*r*cos(a)+.068*(.5-v)]
  },(u,v)=>mottled(u,v,smoothstep(cos(tau*u),.03,.92)),2110,.016,2.7)
  for(const s of sides){
    feather(42,36,(u,v)=>{
      const t=pi*(.001+.998*v),r=sin(t)**.76,a=-tau*u
      return [s*(.092+.019*sin(t)-.027*v*v)+.043*r*sin(a),
        .29-.263*v+.027*r*cos(a),.022-.166*v+.086*r*cos(a)]
    },(u,v)=>mottled(u*.49,v*.67,0),405,.013,1.56)
    // Overlapping folded primaries sweep back into a short barred tail.
    for(let j=0;j<6;j++){
      const k=j/5
      feather(12,16,(u,v)=>{
        const a=-tau*u,r=sin(pi*(.002+.996*v))**.47
        return [s*(.11+.029*k-.026*v)+.011*r*sin(a),.22-.064*k-.208*v,
          -.104+.133*k-.11*v+.032*r*cos(a)]
      },(u,v)=>coat.clone().lerp(umber,.8*smoothstep(cos(32*v+2*k),.13,.92))
        .lerp(light,.71*smoothstep(v,.81,.91)))
    }
    feather(20,16,(u,v)=>{
      const r=sin(pi*(.002+.996*v))**.83,a=-tau*u
      return [s*.052+.041*r*sin(a),.113-.092*v,.021+.046*r*cos(a)]
    },(u,v)=>mottled(u*.24,v*.14,.9),275,.012)
    for(let i=-1;i<=1;i++){
      const toe=s*.051+.022*i
      b.line(white?keratin:claw,[[toe,.039,.008],[toe,.022,.036],[toe+.006*i,.003,.049]],.0084,7,6)
      b.rod(pupil,[toe+.006*i,.006,.049],[toe+.007*i,-.018,.04],.006,.0007,7)
    }
  }
  b.end()

  const head=group(bird,name+' • listening',0,.35,.02)
  const face=bench(head),ruff=groom(face,random,mantle,light)
  ruff(72,42,(u,v)=>{
    const a=-tau*u,t=pi*(.001+.998*v),r=sin(t)**.81
    return [.136*r*sin(a),.114*cos(t),.115*r*cos(a)]
  },(u,v)=>mottled(u,v,.21),1640,.012,1.89)
  // Paired, nearly flush facial discs with fine radial feathers and
  // darker outer fringes. A tapered saddle runs between the two eyes.
  for(const s of sides){
    ruff(64,34,(u,v)=>{
      const a=tau*u,r=.001+.999*v
      const dx=.085*r*cos(a),dy=-.089*r*sin(a)
      const x=s*.046+dx,y=.003+dy+.13*dx*s
      const bridge=smoothstep(s*x,-.003,.017)
      const brow=.006*exp(-(((y-.024-.26*dx*s)/.014)**2))
      const z=.134-.033*r*r-.025*max(0,s*dx/.085)**2-.016*(1-bridge)+brow
      return [x,y,z]
    },(u,v,x,y)=>{
      const streak=.5+.5*cos(tau*36*u+sin(5*v))
      const band=smoothstep(v+.043*streak,.77,.94)
      const arch=exp(-(((y-.019-.35*(abs(x)-.046))/.012)**2))
      const bridge=1-smoothstep(abs(x),.003,.027)
      if(white)return snow.clone().lerp(coal,.4*(1-smoothstep(v,.17,.34)))
      return buff.clone().lerp(coat,.12+.37*streak+.31*bridge)
        .lerp(umber,max(band*(.53+.44*streak),.52*arch,.76*bridge,1-smoothstep(v,.18,.43)))
    },1260,.009,1.51)
  }
  ruff(34,24,(u,v)=>{
    const a=-tau*u,r=sin(pi*(.001+.998*v))**.71
    return [(.018+.006*v)*r*sin(a),.085-.142*v,
      .082+.049*sin(pi*v*.725)+.005*r*cos(a)]
  },(u,v)=>white?snow.clone():coat.clone().lerp(umber,.49+.36*cos(34*u+13*v))
    .lerp(buff,.26+.25*cos(64*u+24*v)),540,.009)
  face.put(white?claw:keratin,grid(20,14,(u,v)=>{
    const w=.014*(1-.998*v)**.61,a=tau*u
    return [w*cos(a),-.023-.051*v,.119+.033*sin(v*2.46)+w*sin(a)]
  }))
  face.end()
  const eyes=group(head,name+' • blink',0,.002,.13)
  const eye=bench(eyes)
  for(const s of sides){
    const x=s*.047
    eye.ball(claw,x,0,.004,.026,.016,.009,21,[0,0,s*.16])
    eye.ball(white?gold:pupil,x,0,.007,.022,.012,.008,21,[0,0,s*.16])
    eye.ball(pupil,x,0,.01,white?.009:.017,white?.009:.013,.007,19)
    eye.ball(bright,x-.004,.005,.0168,.0022,.0017,.00072,8)
  }
  eye.end()
  return t=>{
    const q=t+phase
    const notice=.5+.5*Math.tanh(6*sin(q+.37))
    head.rotation.set(.039*sin(2*q)+.05*notice,.49*(notice-.5)+.067*sin(q),
      .036*cos(2*q)-.061*notice,'YXZ')
    const open=1-.99*max(0,cos(q+.49))**216
    eyes.scale.y=open
    eyes.position.z=.103+.027*smoothstep(open,.05,.81)
    head.position.y=.35+.0021*cos(2*q)
  }
}
function nest(b,x,y,z,r,eggs=false){
  b.drum(walnut,x,y+.034,z,.67*r,.068,.918*r,16)
  for(let i=0;i<6;i++){
    const u=i/5,angle=i*2.39
    b.line(i%3===2?mahogany:rush,Array.from({length:20},(_,j)=>{
      const a=angle+tau*j/19,w=r*(.762+.179*u+.077*sin(4*a+i))
      return [x+cos(a)*w,y+.021+.078*u+.011*sin(7*a+2*angle),z+sin(a)*w]
    }),.012,23,4)
  }
  for(let j=0;j<17;j++){
    const a=j*2.39
    b.rod(j%2?walnut:rush,[x+r*.77*sin(a),y+.017,z+r*.77*cos(a)],
      [x+r*1.028*sin(a+.79),y+.097+.026*sin(6*a),z+r*1.028*cos(a+.79)],.008,.002,4)
  }
  if(eggs)for(let i=0;i<3;i++)b.ball(m.pearl,x+.063*sin(i*2.09),y+.119,z+.063*cos(i*2.09),
    .041,.066,.041,9,[.19,0,.4*sin(i)])
}
function letter(b,x,y,z,seal){
  b.box(parchment,x,y,z,.199,.009,.132)
  for(const s of sides)b.rod(ink,[x+s*.097,y+.005,z-.062],[x,y+.006,z+.025],.0017,.0012,4)
  b.drum(seal,x,y+.008,z+.024,.017,.007,.016,10)
  b.box(foil,x,y+.012,z+.024,.013,.003,.013,[0,.67,0])
}
function postOffice(b,rng){
  // Sorting board with a slot for each stop along the lakeshore.
  b.local(-1.27,0,1.72,pi)
  for(const s of sides){
    for(const t of sides){
      b.drum(walnut,.66*s,.216,.241*t,.039,.421,.052,9)
      b.drum(foil,.66*s,.059,.241*t,.043,.018,.047,9)
    }
    b.box(mahogany,s*.689,.83,-.171,.052,.873,.287)
    b.box(foil,s*.689,.811,-.011,.011,.839,.02)
    b.ball(m.brass,s*.689,1.279,-.164,.041,.056,.041)
  }
  b.box(walnut,0,.426,0,1.513,.067,.642)
  b.box(m.brass,0,.406,.319,1.484,.014,.018)
  b.box(m.ebony,0,.845,-.292,1.357,.753,.023)
  for(let j=0;j<4;j++)b.box(mahogany,0,.627+.194*j,-.157,1.413,.019,.282)
  for(let i=-2;i<=2;i++)b.box(walnut,.267*i-.133,.92,-.168,.014,.579,.254)
  for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
    const x=i*.267,y=.627+j*.194
    for(let k=0;k<1+rng()*4;k++)
      b.box(k%3?parchment:m.sail,x+.034*(rng()-.5),y+.021+.021*k,-.126+.066*rng(),
        .197,.019,.142,[0,.3*(rng()-.5),0])
    b.box(foil,x,y,-.014,.102,.026,.009)
    b.box(ink,x,y,-.008,.043+.031*rng(),.006,.003)
  }
  for(let i=0;i<6;i++)letter(b,-.481+.05*sin(i),.468+.015*i,.174+.024*cos(i),wine)
  letter(b,-.14,.465,.167,wine)
  letter(b,.084,.466,.239,teal)
  // Goose quill with a cut vane and dark brass inkwell.
  b.drum(teal,.487,.51,.121,.061,.093,.054,9)
  b.drum(foil,.487,.564,.121,.043,.022,.044,9)
  b.rod(m.ash,[.487,.565,.121],[.341,.918,.139],.006,.002)
  for(const s of sides)for(let j=0;j<19;j++){
    const t=.275+.68*j/19,r=.043*s*sin(pi*(t-.275)/.725)
    const x=.487-.146*t,y=.565+.353*t,z=.121+.018*t
    b.rod(m.sail,[x,y,z],[x+r-.021,y+.05+.39*r,z+.008],.006,.001,4)
  }
  b.local()
}
export function owlery(root){
  const b=bench(group(root,'The night post')),rng=seed(2741)
  const birds=[]
  postOffice(b,rng)
  // Three niches set into a cabinet. The lower openings remain clear for
  // the birds to fly straight out over the terrace.
  b.local(-.55,0,-1.78)
  b.box(m.ebony,0,.951,-.241,2.852,1.84,.041)
  for(let i=0;i<=3;i++){
    const x=(i-1.5)*.941
    b.box(walnut,x,.972,0,.063,1.917,.495)
    b.box(foil,x,1.048,.251,.017,1.568,.011)
    b.ball(m.gold,x,1.978,.129,.051,.084,.051)
  }
  for(const y of [.059,.519,1.179,1.857]){
    b.box(mahogany,0,y,0,2.922,.062,.529)
    b.box(foil,0,y+.016,.271,2.921,.011,.017)
  }
  for(let j=-1;j<2;j++){
    const x=j*.941
    b.box(walnut,x,.292,.013,.847,.391,.439)
    b.box(mahogany,x,.293,.242,.749,.309,.021)
    b.ring(foil,x,.293,.259,.071,.009,undefined,16,5)
    b.ball(m.brass,x,.346,.266,.022)
    for(const y of [1.153,1.831]){
      b.line(m.brass,Array.from({length:13},(_,k)=>[x+.439*cos(k*pi/12),
        y-.29+.29*sin(k*pi/12),.228]),.023,14,6)
      star(b,foil,x,y-.112,-.209,.077)
    }
    if(j!==0)nest(b,x,.554,.034,.195,j===1)
    if(j!==-1)nest(b,x,1.213,.034,.188,j===0)
    for(let i=0;i<4;i++)b.drum(i%2?parchment:m.sail,x-.329+.056*i,.655,.119,.032,.221+.031*sin(i),.032,9,[0,0,.117])
  }
  b.local()
  birds.push(owl(root,'Anise',-1.491,.625,-1.746,-.053,.802,snow,1.73))
  birds.push(owl(root,'Barley',.391,1.284,-1.746,-.463,.831,dark,3.29))
  // The postmaster overlooks both entrances from a freestanding perch.
  const x=.67,z=-.81
  b.box(walnut,x,.052,z,.689,.097,.344)
  b.box(foil,x,.102,z,.637,.013,.298)
  for(const s of sides){
    b.drum(mahogany,x+s*.255,.39,z,.043,.574,.036,10)
    for(const y of [.135,.571,.648])b.drum(foil,x+s*.255,y,z,.05,.026,.048,10)
  }
  b.rod(walnut,[x-.316,.674,z],[x+.316,.674,z],.046,.046,12)
  for(const s of sides)b.ball(foil,x+s*.321,.674,z,.058,.063,.058)
  birds.push(owl(root,'Thimble the postmaster',x,.711,z,-1.061,1.223,tawny,0))
  b.drum(walnut,.53,.226,1.42,.221,.425,.193,16)
  for(const y of [.056,.364])b.ring(m.brass,.53,y,1.42,.219-.066*y,.016,flat,18,5)
  b.drum(mahogany,.53,.446,1.42,.29,.056,.29,22)
  nest(b,.53,.474,1.42,.243,true)
  b.rod(m.brass,[-.907,2.73,-1.31],[-.907,2.222,-1.31],.01)
  b.drum(teal,-.907,2.233,-1.31,.155,.112,.047,12)
  b.ball(bright,-.907,2.141,-1.31,.086,.091,.086,12)
  b.end()
  return phase=>{for(const pose of birds)pose(phase)}
}
