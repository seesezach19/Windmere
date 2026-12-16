import * as T from 'three'
import {m,half,tau,pi,sin,cos} from '../../keep/studio.js'

const tint=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.7,...opts})
export const teal=tint(0x276568,{metalness:.22}),leaded=tint(0xffbc6b,{roughness:.28,emissive:0xf29643,emissiveIntensity:.33,transparent:true,opacity:.26,depthWrite:false})
const leaf=[0x326345,0x739044,0x588344,0xb3bf57].map(x=>tint(x))
const pink=[0xff7e92,0xffc9c3,0xffa397,0xd5486b,0xffdee0].map(x=>tint(x))
const cherry=tint(0x6c323a),wine=tint(0x992e3d),blue=tint(0x1e4061)
const horiz=[half,0,0],shade=tint(0x231926)
export function shrub(b,rng,x,y,z,w,h,d,n){
  for(let i=0;i<n;i++){
    const a=rng()*tau,r=rng(),k=rng()*.55+.68
    b.ball(i%5?leaf[i%4]:pink[i%5],x+cos(a)*w*r,y+rng()*h,z+sin(a)*r*d,.17*k,.15*k,.21*k,5)
  }
}
function tree(b,rng,r){
  b.drum(m.ash,0,.28,0,r,.56,r*.98,16)
  b.drum(m.brass,0,.55,0,r*1.03,.099,r*1.03,16)
  b.drum(m.ebony,0,.62,0,r*.93,.07,r*.93,16)
  shrub(b,rng,0,.73,0,r-.1,.23,r-.1,60)
  const stem=[[0,.6,0],[-.25,1.25,0],[.55,2.14,-.05],[.66,2.84,0],[-.33,3.55,0],[-.67,4.13,.21]]
  stem.slice(1).forEach((p,i)=>{b.rod(cherry,stem[i],p,.34-i*.037,.31-i*.037,12);b.ball(cherry,...p,.31-i*.037)})
  for(let j=0;j<21;j++){
    const a=j*2.4,reach=1.1+3.23*rng(),height=6.16-.41*reach+rng()*.69
    const end=[1.16*reach*cos(a),height,reach*.78*sin(a)]
    const bend=[end[0]*.65,3.84+(height-4)*.36,end[2]*.59]
    b.line(cherry,[stem[3+j%3],bend,end],.076+.055*rng(),8,5)
    for(let k=0;k<6;k++){
      const u=end[0]+rng()*1.68-.84,v=end[1]+rng()*.63-.22,w=end[2]+rng()*1.61-.8
      b.rod(cherry,bend,[u,v,w],.044,.02,5)
      b.ball(pink[(k+j)%3],u,v,w,.66,.37,.65,7)
      for(let n=0;n<6;n++)b.ball(pink[Math.floor(rng()*5)],u+rng()*1.35-.675,v+rng()*.7-.31,w+rng()*1.19-.6,.245,.206,.249,5)
    }
  }
}
function stair(b,r,h,up){
  b.drum(m.ebony,0,.045,0,r,.09,r,32)
  b.drum(m.brass,0,.098,0,r*.91,.04)
  b.drum(m.blue,0,.122,0,r*.84,.05)
  b.drum(m.oak,0,up?h/2:.72,0,.19,up?h:1.44)
  b.ball(m.gold,0,up?h:1.54,0,.23)
  const n=Math.floor(h/.185),t=up?n:4
  for(let i=0;i<t;i++){
    const a=i*5.37/n+.45,y=h*i/n,point=[sin(a)*r*.88,y,cos(a)*r*.88]
    b.box(i%3?m.oak:m.ebony,sin(a)*r*.49,y+.09,cos(a)*r*.49,r*.37,.18,r*.97,[0,a,0])
    b.rod(m.brass,point,[point[0],y+1,point[2]],.035)
  }
  const pts=Array.from({length:t},(_,i)=>[sin(i*5.37/n+.45)*r*.88,h*i/n+1,cos(i*5.37/n+.45)*r*.88])
  b.line(m.gold,pts,.077,t*2)
  if(!up){
    b.ring(m.brass,0,1.04,0,r*.94,.061,horiz)
    for(let i=0;i<12;i++)b.drum(m.brass,r*.94*cos(i*pi/6),.56,r*.94*sin(i*pi/6),.042,.96)
  }
}
export function decorate(b,f,l,p,rng){
  const {type,x,z,w,d,r}=f
  b.local(x,0,z)
  function table(y,mat=m.oak){
    b.box(m.ebony,0,y-.135,0,w*.97,.21,d*.96)
    for(const i of [-1,1])for(const k of [-1,1]){
      b.drum(m.oak,i*w*.4,y/2,k*d*.4,.069,y,.094,7)
      b.drum(m.brass,i*w*.4,.094,k*d*.4,.097,.09)
    }
    b.box(m.gold,0,y-.065,0,w,.046,d)
    b.box(mat,0,y,0,w,.099,d)
  }
  function stand(){
    for(let i=0;i<3;i++)b.rod(m.oak,[0,1.43,0],[.78*cos(i*tau/3),.02,.78*sin(i*tau/3)],.095,.048)
    b.drum(m.gold,0,1.25,0,.18,.52)
  }
  function rug(col,width,depth){
    for(const [a,e,y] of [[col,0,.011],[m.brass,.16,.017],[col,.24,.021]])b.box(a,0,y,0,width-e,.008,depth-e)
  }
  switch(type){
    case 'stair':stair(b,w/2,l.h,Boolean(p.floors[l.i+1]?.rooms.some(q=>q.id===r.id)));break
    case 'tree':tree(b,rng,w/2);break
    case 'planter':b.box(m.ash,0,.23,0,w,.46,d);shrub(b,rng,0,.51,0,w*.46,.35,d*.41,45);break
    case 'bench':case 'sofa':case 'stool':
      table(.45,type==='sofa'?wine:teal)
      if(type!=='stool'){
        b.box(m.ebony,0,.765,d*.41,w,.67,.14)
        b.box(type==='sofa'?wine:teal,0,.772,d*.32,w-.13,.52,.15)
        for(const k of [-1,1])b.box(m.brass,k*(w/2-.06),.59,0,.084,.28,d)
      }break
    case 'screen':b.box(teal,0,1,0,w,2,d);b.box(m.brass,0,2,0,w+.06,.083,d+.06);break
    case 'map':
      rug(blue,w+1.55,d+1.49);table(.87,m.cream)
      b.ball(teal,0,.94,0,1.45,.078,.994,32)
      b.ring(m.gold,0,.955,0,1.21,.037,horiz)
      for(let i=0;i<30;i++){
        const a=i*tau/30
        b.drum(leaf[i%4],1.36*sin(a),1,.87*cos(a),.135,rng()*.45+.1,.026,6)
      }
      b.drum(m.blue,0,1.13,0,.249,.31,.16,8);b.drum(m.gold,0,1.47,0,.225,.46,.003,8)
      break
    case 'bath':
      b.drum(m.ash,0,.34,0,w*.46,.68,w*.499,40)
      b.drum(teal,0,.7,0,w*.462,.046,w*.461,48)
      b.ring(m.chalk,0,.749,0,w*.475,.124,horiz,48)
      b.ring(m.gold,0,.605,0,w*.49,.047,horiz,48)
      b.line(m.gold,[[-.4,.4,-2.21],[-.4,1.17,-2.16],[-.4,1.22,-1.87],[-.4,1.06,-1.77]],.048)
      break
    case 'desk':case 'still':
      table(.88)
      if(type==='desk'){
        for(let i=0;i<4;i++)b.box(i%2?m.cream:wine,.2,.956+i*.069,.034,.44,.067,.5,[0,i*.056,0])
      }else{
        b.ball(m.copper,-.52,1.41,0,.61,.6,.63,14)
        b.line(m.brass,[[-.52,1.87,0],[-.46,2.43,0],[.9,2.21,0],[.9,1.38,0]],.091)
        for(let j=0;j<4;j++)b.ring(m.gold,.9,1.41+j*.144,0,.34,.061,horiz)
        for(let i=0;i<6;i++)b.drum(i%2?teal:m.jewel,i*.24-.66,1.08,.7,.099,.267,.087,8)
      }break
    case 'piano':
      rug(wine,w+.87,d+1.08)
      for(const [u,v] of [[-.94,1],[.93,1],[.57,-1]])b.drum(m.ebony,u,.46,v,.082,.94,.123)
      b.solid(shade,[[-1.29,1.32],[-1.29,-.14],[-.69,-.43],[-.42,-1.13],[.03,-1.35],[.8,-1.35],[1.29,-.84],[1.29,1.32]],.34,0,1.14,0,[half,0,0])
      b.box(m.chalk,0,1.14,1.11,2.41,.086,.35)
      b.box(m.brass,0,1.14,.84,2.53,.101,.052)
      for(let i=0;i<27;i++)if(i%7!==2&&i%7!==6)b.box(m.ebony,i*.09-1.16,1.217,1.034,.043,.068,.219)
      b.box(m.cream,0,1.461,.6,.86,.51,.05,[-.23,0,0])
      break
    case 'wheel':
      rug(blue,w+1.7,d+1.7);table(.96)
      b.drum(m.brass,0,1.19,0,.156,.62)
      b.ring(m.oak,-.29,1.45,0,.59,.078,[0,half,0])
      for(let j=0;j<8;j++)b.rod(m.gold,[-.29,1.45,0],[-.29,1.45+sin(j*pi/4)*.72,cos(j*pi/4)*.72],.036)
      for(const s of [-1,1]){b.drum(m.brass,0,1.06,s*1.12,.23,.11);b.drum(m.night,0,1.132,s*1.12,.204,.05)}
      break
    case 'scope':
      stand();b.rod(m.blue,[-.48,1.11,-.46],[1.28,2.88,.7],.158,.28,16)
      for(const t of [.13,.32,.7,.93]){
        const pt=q=>[1.76*q-.48,1.11+1.77*q,1.16*q-.46]
        b.rod(m.gold,pt(t),pt(t+.064),.199+t*.12,.215+t*.12,16)
      }break
    case 'globe':
      stand();b.ball(m.blue,0,1.45,0,w*.32,w*.32,w*.32,18)
      for(let j=0;j<3;j++)b.ring(m.gold,0,1.45,0,w*.42,.044,[.27+j,.45*j,0])
      break
    case 'bell':
      for(const i of [-1,1])b.box(m.ebony,i*1.08,1.7,0,.26,3.4,.32)
      b.box(m.oak,0,3.34,0,2.66,.25,.38)
      b.drum(m.brass,0,2.21,0,1,1.89,.49,24);b.drum(m.gold,0,1.22,0,1.13,.33,.87,24)
      b.ball(m.ebony,0,1,0,.25)
      b.ring(m.gold,0,.89,0,1.35,.06,horiz)
      for(let i=0;i<10;i++)b.drum(m.brass,1.35*cos(i*pi/5),.46,1.35*sin(i*pi/5),.051,.91)
      break
    case 'owls':
      b.box(m.ebony,0,1.38,0,w*.7,2.77,d)
      for(let k=0;k<3;k++){
        const v=(k-1)*1.41
        b.box(m.oak,.27,1.18,v,.77,.12,1.27)
        b.ball(m.cream,.47,1.63,v,.26,.41,.31)
        for(const i of [-1,1])b.ball(m.ebony,.682,1.76,v+i*.111,.07)
      }break
    case 'chest':case 'shelf':
      b.box(m.ebony,0,.437,0,w,.86,d)
      if(type==='shelf'){
        for(let j=0;j<3;j++){
          b.box(m.oak,0,j*.57+.88,0,w,.077,d)
          for(let k=0;k<w/.18-1;k++){
            const size=.33+rng()*.18
            b.box([teal,wine,m.cream,m.ochre][k%4],k*.18-w/2+.13,j*.57+.92+size/2,0,.149,size,.437)
          }
        }
      }else for(let j of [-1,1])b.box(m.brass,j*w*.29,.44,0,.082,.91,d+.03)
      break
  }
}

