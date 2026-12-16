import * as T from 'three'
import {bench,group,m,seed,grid,half,pi,tau,sin,cos,vec} from './studio.js'
import {walnut,mahogany,parchment} from './timber.js'
import {flat,finish,foil,teal,dial,star,thread,ornament} from './enamel.js'
import {backsplash,beatenCopper as copper,china,check} from './domesticArt.js'

const iron=finish('Black enamel',0x18161b,.47,.212)
const green=finish('Beryl',0x186358,.24,.26,{emissive:0x0b9654,emissiveIntensity:.051})
const lavender=finish('Dried lavender',0x8654ab,0,.78)
const sage=finish('Bay leaves',0x708336,0,.77)
const flour=finish('Flour',0xffedc9,0,.92)
const simmer=finish('Low flame',0xb54319,.17,.48,{emissive:0xff5113,emissiveIntensity:.72})
const teaBrown=finish('Chestnut tea',0xa24816,.04,.2,{emissive:0xb46417,emissiveIntensity:.32})
const straw=finish('Braided straw',0xd39a59,.03,.69)
const yolk=finish('Apricot yolk',0xff9d18,.04,.28)

function bunch(b,x,y,f){
  const z=-.157
  b.rod(m.gold,[x,y+.032,-.284],[x,y+.032,z],.009)
  b.ring(m.brass,x,y+.012,z,.025,.005,undefined,12,4)
  for(let i=0;i<11;i++){
    const a=2.4*i,d=.029+.0057*i
    const u=x+d*sin(a),v=z+d*cos(a),h=y-.135-.064*sin(2*i)
    b.rod(sage,[x,y+.019,z],[u,h,v],.003,.002,4)
    b.ball(f,u,h,v,.018,.068,.013,5,[-.45,a,0,'YXZ'])
    if(f===lavender)for(let j=-1;j<=1;j++)b.ball(f,u-.011*j*sin(a),h+.027*j,v-.011*j*cos(a),.024,.022,.019,5)
  }
  for(const h of [y,y-.016])b.ring(foil,x,h,z,.017,.005,flat,9,4)
}

function chimney(b){
  // Riveted copper hood turns in towards the old chimney breast. Three
  // separate curved skirts leave the underside open to the hot plates.
  const profile=v=>[.285+.517*(1-v)**2,.19+.556*(1-v)**2,1.563+.701*v]
  for(const side of [-1,0,1]){
    const skirt=(u,v)=>{
      const [x,z,y]=profile(v)
      return [side?side*x:x*(2*u-1),y,side?(side>0?1-u:u)*(z+.354)-.354:z-.354]
    }
    b.put(copper,grid(3,12,skirt))
    for(const f of (side?[.5]:[.03,.247,.753,.97])){
      thread(b,m.brass,t=>skirt(f,t),.014,16)
      for(const h of [.067,.25,.463,.728,.89])b.ball(m.gold,...skirt(f,h),.021,.018,.022,7)
    }
  }
  b.box(iron,0,1.551,.025,1.647,.093,.799)
  b.box(m.brass,0,1.585,.025,1.67,.027,.825)
  b.box(m.brass,0,1.501,.022,1.668,.023,.82)
  b.box(m.copper,0,2.551,-.259,.551,.627,.219)
  for(const h of [2.244,2.313,2.761])b.box(m.brass,0,h,-.253,.602,.043,.243)
  // The enamel timer has a dial and two black hands.
  b.drum(iron,0,1.861,.109,.161,.322,.161,32,flat)
  b.drum(parchment,0,1.861,.274,.142,.015,.142,32,flat)
  b.ring(m.brass,0,1.861,.286,.148,.01)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    b.box(iron,.122*sin(a),1.861+.122*cos(a),.287,.008,i%3?.014:.025,.003,[0,0,-a])
  }
  for(const a of [-1.3,.69])b.rod(iron,[0,1.861,.291],[.102*sin(a),1.861+.102*cos(a),.291],.009,.004)
  b.ball(m.brass,0,1.861,.293,.016)
  b.rod(m.brass,[-.724,1.391,-.167],[.724,1.391,-.167],.013)
  for(const s of [-1,1]){
    b.rod(m.brass,[s*.717,1.391,-.167],[s*.717,1.391,-.294],.015)
    b.ring(m.brass,s*.346,1.38,-.167,.034,.005,[0,half,0],10,4)
    b.rod(mahogany,[s*.346,1.355,-.141],[s*.346,1.144,-.121],.011,.014)
    if(s===1){
      b.ball(walnut,.346,1.132,-.118,.041,.068,.017,10)
    }else{
      for(const d of [-1,0,1])b.line(m.steel,[[-.346,1.193,-.121],[-.393,1.113,-.121+.018*d],
        [-.346,1.074,-.121+.027*d],[-.299,1.113,-.121+.018*d],[-.346,1.193,-.121]],.0027,14,4)
    }
  }
  // Braids of garlic bundled at uneven intervals, one head missing.
  b.line(straw,[[.588,1.394,-.182],[.557,1.292,-.158],[.595,1.172,-.14],[.581,1.041,-.142]],.012)
  for(let j=0;j<7;j++){
    const a=j*2.41,x=.584+.039*sin(a),z=-.153+.038*cos(a),y=1.252-j*.033
    b.rod(straw,[x,y,z],[.574,y+.068,-.16],.013,.005)
    for(let k=0;k<6;k++)b.ball(flour,x+.018*sin(k*1.047),y,z+.018*cos(k*1.047),.018,.033,.017,6)
    b.ball(straw,x,y-.029,z,.012,.007,.012,6)
  }
}

function cooker(b){
  b.box(parchment,0,.986,-.313,1.601,1.07,.052)
  backsplash(b)
  chimney(b)
  for(const s of [-1,1])b.box(mahogany,s*.799,1.03,-.281,.025,.952,.035)
  bunch(b,-.629,1.387,lavender)
  bunch(b,-.49,1.393,sage)
  b.box(teal,0,.331,0,1.552,.492,.623)
  for(const h of [.092,.436,.572])b.box(m.gold,0,h,0,1.577,.021,.647)
  for(const s of [-1,1]){
    b.drum(m.brass,s*.718,.065,.256,.061,.112,.037,10)
    b.drum(foil,s*.748,.327,.316,.022,.457,.022,9)
    b.ball(m.gold,s*.752,.56,.312,.041)
  }
  for(let i=-1;i<=1;i++){
    const x=i*.466
    b.box(m.brass,x,.267,.322,.45,.286,.027)
    b.box(teal,x,.267,.339,.431,.27,.019)
    star(b,foil,x,.227,.354,.103,16)
    b.ring(m.gold,x,.227,.352,.065,.005,undefined,24)
    b.rod(foil,[x-.152,.373,.376],[x+.152,.373,.376],.012)
    for(const s of [-1,1])b.drum(m.brass,x+s*.146,.373,.361,.015,.037,.018,9,flat)
    b.drum(m.gold,x*.706,.504,.333,.058,.044,.061,18,flat)
    b.drum(parchment,x*.706,.504,.357,.046,.004,.046,20,flat)
    const needle=.281-.7*i
    b.box(iron,x*.706-.011*sin(needle),.504+.011*cos(needle),.361,.005,.04,.004,[0,0,needle])
    b.ball(m.brass,x*.706,.504,.362,.007)
    for(let j=-5;j<=5;j++){
      const a=.46*j
      b.box(iron,x*.706+.037*sin(a),.504+.037*cos(a),.36,.0024,j%2?.007:.011,.002,[0,0,-a])
    }
    b.drum(iron,x,.596,0,.206,.028,.203,36)
    for(const r of [.055,.129,.167,.203])b.ring(i>0?m.steel:simmer,x,.612,0,r,.004,flat,36)
    for(let j=0;j<12;j++){
      const a=j*tau/12
      b.box(foil,x+.148*sin(a),.614,.148*cos(a),.012,.006,.028,[0,a,0])
    }
  }
  for(const x of [-.628,-.473,.473,.628]){
    b.drum(m.brass,x,.501,.331,.036,.067,.033,10,flat)
    b.ball(foil,x,.508,.369,.015)
  }
}

function crock(b){
  b.ball(iron,0,0,0,.217,.149,.216,18)
  b.drum(iron,0,.104,0,.148,.058,.182,20)
  for(const y of [-.09,.129,.141])b.ring(foil,0,y,0,.179,.008,flat,24)
  for(const s of [-1,1])b.ring(m.brass,s*.206,.061,0,.051,.011)
  b.drum(teaBrown,0,.135,0,.169,.007,.169,20)
  dial(b,0,0,.212,.066,12)
  star(b,foil,0,0,.218,.054)
  for(let j=0;j<12;j++)b.ball([sage,flour,m.copper][j%3],.103*cos(j*2.397),.139,.12*sin(j*2.397),.02,.007,.012,6,[0,j,0])
}
function kettle(b){
  b.ball(copper,0,0,0,.123,.101,.11,18)
  for(const h of [-.052,.057])b.ring(foil,0,h,0,.101,.005,flat,24)
  b.drum(m.gold,0,.086,0,.09,.034,.047,15)
  b.ball(green,0,.12,0,.022)
  b.line(copper,[[-.079,-.023,0],[-.124,-.03,0],[-.163,.036,0],[-.216,.044,0]],.018,16,10)
  b.ring(foil,-.216,.044,0,.019,.003,[0,half,0],14,4)
  b.rod(copper,[-.091,-.024,0],[-.139,-.01,0],.031,.018,12)
  b.line(foil,[[.082,.05,0],[.179,.101,0],[.173,.019,0],[.109,-.019,0]],.012,16,7)
  dial(b,0,0,.106,.054,12)
  b.ball(green,0,0,.113,.029,.034,.015)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const a=(i-1)*.58
    b.ball(foil,s*.071*cos(a),.071*sin(a),.089,.022,.007,.006,7,[0,s*.7,s*a+.3])
  }
}
function lathe(b,f,p){
  b.put(f,new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),24))
}
function pan(b,lidded){
  lathe(b,copper,[[.001,-.035],[.096,-.035],[.111,-.029],[.127,-.013],[.136,.031],
    [.132,.035],[.127,.029],[.118,-.009],[.105,-.023],[.001,-.023]])
  b.ring(foil,0,.033,0,.134,.004,flat,24,4)
  b.ring(copper,0,-.034,0,.077,.002,flat,24,4)
  b.rod(m.brass,[.116,.007,0],[.285,.034,0],.014,.01,9)
  b.rod(walnut,[.179,.017,0],[.28,.033,0],.014,.017,9)
  b.ring(foil,.289,.035,0,.015,.004,flat,12,4)
  for(const d of [-1,1])b.ball(m.brass,.122,.008,d*.018,.009)
  if(lidded){
    lathe(b,copper,[[.138,.032],[.131,.044],[.102,.064],[.056,.08],[.001,.085]])
    b.ball(foil,0,.098,0,.021)
  }else{
    for(const s of [-1,1]){
      const x=s*.048,z=s*.021
      b.ball(flour,x,-.016,z,.052,.01,.061,12,[0,-.41,0])
      b.ball(flour,x+.018,-.016,z-.021,.033,.01,.048,10,[0,.53,0])
      b.ball(yolk,x+.008,-.007,z,.026,.019,.026,12)
    }
  }
}
export function galley(parent){
  const g=group(parent,'Levitation range',-2.64,0,2.724,pi)
  const rand=seed(7319)
  const b=bench(g)
  cooker(b)
  for(const side of [-1,1]){
    b.local(.466*side,.652,.02,side<0?-2.56:-.47)
    pan(b,side>0)
  }
  const pot=ornament(g,'Suspended cauldron',0,.794,.038,crock)
  const spoon=ornament(pot,'The patient spoon',0,.139,0,k=>{
    k.ball(mahogany,.058,.005,0,.026,.035,.016,8,[0,0,-.52])
    k.rod(mahogany,[.061,.014,0],[.21,.251,0],.008,.012)
    k.ring(m.brass,.215,.259,0,.011,.004,undefined,10,4)
  })
  // The service moves together so the stream still meets the lip on each
  // step. Only the teapot noticeably defies gravity, just above the table.
  const tea=group(g,'The self-pouring tea service',-.425,.527,1.734)
  const service=bench(tea)
  service.drum(china,0,0,0,.102,.017,.116,24)
  lathe(service,china,[[.015,.009],[.045,.011],[.043,.022],[.069,.05],
    [.077,.087],[.081,.107],[.076,.109],[.071,.086],[.064,.055],[.035,.025],[.001,.025]])
  service.drum(teaBrown,0,.087,0,.071,.002,.071,24)
  service.ring(foil,0,.008,0,.116,.003,flat,24,4)
  service.ring(foil,0,.107,0,.081,.005,flat,24)
  service.line(foil,[[.073,.089,0],[.109,.09,0],[.108,.062,0],[.058,.041,0]],.006,12,6)
  const pour=t=>[-.026*(1-t),.087+.18*t,0]
  thread(service,teaBrown,pour,.0055,13)
  service.ring(teaBrown,-.026,.088,0,.026,.0018,flat,18)
  service.end()
  const teapot=ornament(tea,'Cinnamon teapot',.199,.363,0,kettle)
  teapot.rotation.z=.65
  b.local(.123,.002,1.595)
  const cloth=(u,v)=>{
    const side=Math.max(0,v-.5),fold=.019*sin(28*u+7*v)+.011*cos(17*u-v)
    return [-.535+.378*(u-.5)+.02*cos(5*v),.518-.722*side+.025*side*sin(7*u),
      v<.5?-.3+1.27*v:.335+fold*Math.min(1,side*8)]
  }
  b.put(check,grid(32,24,cloth),0,0,0,undefined,undefined,[1.5,3.8])
  for(const p of [0,1])thread(b,flour,t=>cloth(p,t),.005,24)
  thread(b,flour,t=>cloth(t,1),.005,32)
  b.rod(mahogany,[.113,.542,.25],[.521,.542,.25],.012,.012,10)
  b.rod(mahogany,[.211,.542,.25],[.429,.542,.25],.029,.029,18)
  for(const x of [.211,.429])b.ring(m.gold,x,.542,.25,.028,.003,[0,half,0],16,4)
  for(const x of [.111,.521])b.ball(m.brass,x,.542,.25,.015)
  const flake=new T.CircleGeometry(1,5)
  for(let i=0;i<220;i++){
    const r=.001+.006*rand()
    b.put(flour,flake,rand()*.69-.435,.513+.001*rand(),.183+.101*rand(),[-half,0,i],vec(r,r*.67,1))
  }
  b.end()
  return t=>{
    pot.position.y=.797+.015*sin(3*t)
    spoon.rotation.y=t*3
    tea.position.y=.527+.003*sin(t*2)
  }
}
