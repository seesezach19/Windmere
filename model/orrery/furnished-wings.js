import * as T from 'three'
import {bench,group,seed,m,cos,sin,half,tau,pi,grid} from '../../keep/studio.js'
import {walnut,mahogany,leather,parchment,swatch} from '../../keep/timber.js'
import {claret,pine,china,beatenCopper,piping} from '../../keep/domesticArt.js'
import {foil,flat,star,peacock,nebula,moon,teal,velvet,armillary,sun,dial} from '../../keep/enamel.js'
import {carpet} from '../../keep/loom.js'
import {chesterfield,service} from '../../keep/drawing.js'
import {folio,deskBooks} from '../../keep/library.js'
import {block,c,d,e,f,g,k,l,r} from './plan.js'
import {light,sides,rug,tint} from './joinery.js'
import {climbers} from '../../keep/climbers.js'
import {fernPot,windowFlowers} from '../../keep/house-plants.js'
import {compass} from '../../keep/solstice.js'

// Treat the instrument cases, curtains and bindings as a continuous palette.
// The weave runs down the pleats, the oak grain along each rail.
const merlot=tint(carpet,0xf49277)
const peony=tint(claret,0xb3616c),moss=tint(pine,0xa8ce95)
const bronze=tint(m.brass,0xba8347)
const rand=seed(427)
const every=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n))
export function silk(b,x,y,z,width,H,yaw=0,material=claret){
  b.local(x,y,z,yaw)
  b.rod(walnut,[-width*.57,H,0],[width*.57,H,0],.065,.065,12)
  for(const j of sides){
    b.ball(foil,width*.584*j,H,0,.112)
    const w=Math.min(1.26,width*.35)
    const panel=(u,v)=>{
      const t=Math.pow(Math.abs(v-.34),.79),a=u*tau*5+.5*sin(v*6+u*3)
      return [j*(width*.49-w*(.23+t)*u+.08*sin(4*v)),
        H*v+.09*cos(a)*(1-v)**9+.14*(1-v),.08+.11*t*cos(a)+.16*sin(v*pi*2+u*.34)]
    }
    b.put(material,grid(42,19,panel),0,0,0,undefined,undefined,[w,H*.75])
    for(const u of [.938,.99])piping(b,foil,t=>panel(u,t),u>.96?.016:.008,30)
    for(const v of [.03,.34,.35,.987])piping(b,foil,t=>panel(t,v),.012,58)
    const [X,Y,Z]=panel(.63,.34)
    b.line(m.gold,[[X,Y,Z],[X-j*.19,Y-.24,Z+.06],[X-j*.16,Y-.52,Z+.1]],.018)
    b.drum(foil,X-j*.16,Y-.604,Z+.1,.087,.2,.032,10)
    for(let i=0;i<7;i++)b.ring(foil,j*(width*.5-w*.15*i),H,0,.088,.013,[0,half,0],12)
  }
  const swag=(u,v)=>[(u-.5)*width,H-.12-Math.max(0,sin(pi*u))**.83*(.32+v*.41),.15+.064*sin(7*pi*v)+.05*cos(tau*u)]
  b.put(material,grid(32,18,swag),0,0,0,undefined,undefined,[width*.61,.74])
  piping(b,foil,u=>swag(u,1),.028,43)
  b.local()
}

function pendant(b,x,y,z,top){
  b.rod(bronze,[x,y+.22,z],[x,top,z],.026)
  b.drum(walnut,x,y+.33,z,.302,.187,.073,12)
  b.drum(m.lamp,x,y,z,.163,.49,.241,8)
  for(let i=0;i<8;i++){
    const A=i*pi/4
    b.rod(bronze,[x+.165*cos(A),y-.246,z+.165*sin(A)],[x+.248*cos(A),y+.248,z+.248*sin(A)],.021)
  }
  for(const j of sides)b.drum(foil,x,y+.25*j,z,.22+j*.04,.057,.232+j*.04,12)
  b.ball(bronze,x,y-.33,z,.071,.106,.071)
}

// A navy-and-gold slipware pattern under the glaze. Separate from the
// library's wood marquetry, shared by the apothecary and the baths.
const tiles=new T.MeshStandardMaterial({name:'Mosaic • eight leaf tile',roughness:.28,
  map:swatch('Hand painted ceramic',384,384,(u,v,rng)=>{
    const x=u-.5,y=v-.5,r=Math.hypot(x,y),a=Math.atan2(y,x)
    const f=.135+.22*Math.abs(cos(4*a)),d=Math.max(Math.abs(x),Math.abs(y))
    const c=d>.489?[44,39,36]:Math.abs(r-f)<.014||Math.abs(r-.405)<.01||r<.073?[194,141,61]:
      r<f?[40,111,110]:r<.408?[25,47,73]:r<.48?[233,224,182]:[76,118,125]
    const l=.82+rng()*.22+.07*cos(x*43+sin(44*y))
    return c.map(v=>v*l)
  })})
tiles.map.userData.span=[.28,.28]

const colors=[teal,peacock,leather,beatenCopper,china,nebula]
function flask(b,x,y,z,h,i){
  const w=h*(i%2?.204:.288),body=colors[i%colors.length]
  b.drum(body,x,y+h*.31,z,w*.88,h*.62,w,12)
  b.ball(body,x,y+h*.61,z,w,h*.17,w,12)
  b.drum(body,x,y+h*.8,z,w*.41,h*.24,w*.46,10)
  b.drum(m.gold,x,y+h*.919,z,w*.55,.016,w*.55,10)
  b.drum(m.oak,x,y+h*.981,z,w*.35,h*.115,w*.42,8)
  b.drum(parchment,x,y+h*.343,z,w*1.009,h*.23,w*1.009,14)
  b.box(m.ink,x,y+h*.36,z+w*1.023,w*.91,.012,.008)
  b.box(m.ink,x,y+h*.31,z+w*1.023,w*.65,.008,.008)
}

function cupboard(b,x,y,z,w,A,kind){
  b.local(x,y,z,A)
  for(const j of sides)for(const q of sides)b.drum(walnut,j*(w*.5-.109),.092,q*.29,.051,.188,.084,8)
  for(const h of [.153,.947]){
    b.box(walnut,0,h,0,w+.1,.087,.824)
    b.box(foil,0,h+.031,0,w+.129,.018,.836)
  }
  b.box(m.ebony,0,.543,0,w,.73,.721)
  const n=Math.round(w/.53)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const u=w*((i+.5)/n-.5),h=.324+j*.233,W=w/n
    b.box(walnut,u,h,.378,W-.009,.215,.088)
    b.box(mahogany,u,h,.431,W-.049,.174,.028)
    b.box(bronze,u,h,.449,.175,.098,.022)
    b.box(parchment,u,h+.009,.466,.137,.056,.009)
    b.ball(m.gold,u,h-.035,.494,.033)
  }
  if(kind==='herbs'){
    b.box(walnut,0,1.877,-.31,w,1.841,.12)
    b.box(tiles,0,1.877,-.241,w,1.784,.053)
    for(const j of sides)b.box(walnut,j*(w/2-.028),1.909,-.127,.118,1.949,.514)
    for(let j=0;j<4;j++){
      const h=1+j*.596
      b.box(walnut,0,h,-.096,w+.1,.075,.534)
      b.box(foil,0,h,.175,w+.07,.018,.014)
      if(j===3)break
      for(let i=0;i<Math.floor((w-.27)/.3);i++){
        if(rand()<.12)continue
        flask(b,-w/2+.257+i*.301,h+.038,.045*rand(),.192+.307*rand(),Math.floor(rand()*6))
      }
    }
    // Set the herbs into a narrow planter seated on the cupboard cornice.
    b.box(walnut,0,2.863,-.065,w-.16,.118,.363)
    b.box(foil,0,2.914,-.065,w-.123,.025,.392)
    windowFlowers(b,0,2.925,-.065,w-.2,.32,.317,x*718+z*1337)
    const flowers=climbers()
    for(let i=0;i<32;i++){
      const x=(rand()-.5)*w*.91,A=i*2.4
      flowers.leaf(x,2.93,-.045,A,.166,.074+rand()*.14,.062,i%2?0x355931:0x7a9929,'laurel')
      flowers.leaf(x,2.93,-.045,A+pi,.218,.043,.081,0x426635,'shield')
    }
    flowers.end(b)
  }else{
    armillary(b,-w*.31,1.424,0,.358)
    b.drum(bronze,-w*.31,1.057,0,.154,.132,.08,14)
    deskBooks(b,w*.299,1,0,6,rand)
    b.box(velvet,0,1,.02,.76,.012,.63)
    dial(b,0,1.49,-.195,.379)
    b.rod(foil,[0,1.49,-.163],[-.196,1.647,-.163],.023,.011)
    b.rod(foil,[0,1.49,-.163],[.301,1.599,-.163],.017,.009)
    b.ball(foil,0,1.49,-.163,.042)
    b.drum(mahogany,0,1.49,-.24,.421,.091,.407,32,flat)
    b.drum(bronze,0,1.19,-.24,.058,.38,.067,12)
  }
  b.local()
  block(x,y,z,w+.16,.967,A)
}
function chartLadder(b,x,y,z,h){
  b.local(x,y,z)
  const p=(t,j)=>[j*.349,t*h,.91*(1-t)]
  for(const j of sides){
    b.rod(walnut,p(0,j),p(1,j),.043,.043,9)
    for(const t of [0,.103,.968,1])b.ball(foil,...p(t,j),.063)
  }
  const n=Math.round(h/.29)
  for(let i=1;i<n;i++)b.rod(mahogany,p(i/n,-1),p(i/n,1),.038,.038,8)
  b.local()
  block(x,y,z+.46,.759,.996,0,h)
}

function fern(b,x,y,z,R=.42,hang=0){
  fernPot(b,x,y,z,R,hang,rand)
  if(!hang)block(x,y,z,R*2,R*2)
}

// The scale, wood tripod, tube collars and finder derive from a historical
// Dollond instrument. All parts are centred on the same altitude pivot.
function telescope(root,b,tick,k){
  const X=16.17,Z=2.29
  b.local(X,k,Z)
  block(X,k,Z,2.05,2.1)
  b.drum(velvet,0,.021,0,2.36,.038,2.36,72)
  compass(b,0,0,2.258,.044)
  for(let i=0;i<36;i++){
    const A=tau*i/36
    b.box(i%3?foil:m.brass,2.4*sin(A),.016,2.4*cos(A),.047,.02,i%3?.14:.28,[0,A,0])
  }
  for(let j=0;j<3;j++){
    const A=tau*j/3
    b.local(X,k,Z,A)
    const p=(t,u=0)=>[u,.084+1.427*t,1.03-.876*t]
    b.ball(bronze,...p(0),.135,.081,.135,12)
    for(const s of sides){
      b.rod(walnut,p(0,.04*s),p(1,.087*s),.073,.093,8)
      b.rod(foil,p(.071,.112*s),p(.939,.177*s),.012)
    }
    for(const t of [.05,.16,.74,.928]){
      b.box(m.brass,...p(t),.278+.09*t,.063,.181,[-.549,0,0])
      b.ball(foil,0,p(t)[1],p(t)[2]+.116,.039)
    }
    b.rod(bronze,p(.362),[0,.438,0],.027)
  }
  b.local(X,k,Z,-.41)
  b.drum(walnut,0,.444,0,.39,.071,.39,24)
  b.drum(bronze,0,1.53,0,.324,.196,.298,24)
  b.drum(foil,0,1.606,0,.33,.051,.324,24)
  const t=.682
  const point=(v,a=0,r=0)=>[r*cos(a),1.924+v*sin(t)+r*sin(a)*cos(t),v*cos(t)-r*sin(a)*sin(t)]
  for(const [v,V,r,R,f] of [[-1.359,-.987,.087,.09,bronze],[-.99,-.598,.11,.125,leather],[-.598,.39,.154,.211,m.brass],[.39,1.49,.241,.271,m.blue],[1.49,1.87,.287,.336,bronze]]){
    b.rod(f,point(v),point(V),r,R,40)
    for(const [a,q] of [[v,r],[v+.061,r],[V-.04,R],[V,R]])b.ring(foil,...point(a),q+.012,.019,[-t,0,0],32)
    if(f===m.blue)for(let j=0;j<12;j++){
      const a=j*tau/12
      const line=every(10,u=>point(v+.13+.83*u,a+.161*sin(tau*u),.257+.026*u))
      b.line(foil,line,.005,14,4)
      b.ball(foil,...line[5],.022)
    }
  }
  for(const j of sides){
    b.rod(m.brass,[j*.31,1.54,0],[j*.31,1.92,0],.113,.083,12)
    b.rod(foil,[j*.137,1.924,0],[j*.417,1.924,0],.075,.092,16)
    for(const R of [.31,.359])b.ring(foil,j*.361,1.924,0,R,.021,[0,half,0],40)
    for(let i=0;i<24;i++){
      const a=tau*i/24
      b.rod(bronze,[j*.361,1.924+.308*cos(a),.308*sin(a)],[j*.361,1.924+.359*cos(a),.359*sin(a)],.013)
    }
  }
  b.rod(nebula,point(1.847),point(1.872),.315,.315,32)
  for(const u of [.522,1.128])b.rod(foil,point(u,half,.21),point(u,half,.391),.028)
  b.rod(walnut,point(.19,half,.391),point(1.31,half,.391),.055,.093,14)
  for(const u of [.282,.48,1.25])b.ring(m.gold,...point(u,half,.391),u<1?.066:.095,.014,[-t,0,0])
  b.local()

  // Clock-driven model of the skies suspended above the telescope.
  const mobile=group(root,'Noon orrery',14.92,k+4.38,2.17)
  const q=bench(mobile)
  q.drum(bronze,0,1.49,0,.029,3,.029,8)
  q.ball(sun,0,0,0,.299,.299,.299,32)
  for(let i=0;i<5;i++){
    const R=.81+i*.489,A=i*2.39,Y=.11*i-.18,X=R*sin(A),Z=R*cos(A),size=[.084,.176,.129,.237,.191][i]
    q.ring(foil,0,Y,0,R,.014,flat,72)
    q.rod(foil,[0,.52,0],[X,Y,Z],.011)
    q.rod(bronze,[0,.52,0],[-X,Y,-Z],.009)
    q.ball([beatenCopper,teal,moon,nebula,m.ochre][i],X,Y,Z,size,size,size,20)
    if(i===4)q.ring(foil,X,Y,Z,.292,.036,[1.333,.34,.17],40)
  }
  q.end()
  tick.push(t=>mobile.rotation.y=t*.033)
}

// The façade pipes start at the sound chest below the rear passage. The
// broadwood line, ivory keys and pierced leaf work repeat on the console.
function concert(b,{x=-12.55,pitch=2.056,curtainWidth=10.75}={}){
  const scale=pitch/2.056
  b.local(x,c,-13.484)
  for(const [h,H,D,w,f] of [[.46,.92,.778,8.6,walnut],[.21,.153,.823,8.74,m.ebony],[.857,.097,.829,8.76,mahogany],[.925,.039,.871,8.87,foil]]){
    b.box(f,0,h,0,w,H,D)
  }
  for(let i=-5;i<=5;i++){
    const X=i*.748
    b.box(mahogany,X,.543,.389,.68,.486,.061)
    b.box(walnut,X,.543,.423,.592,.419,.041)
    star(b,foil,X,.541,.452,.14,8)
  }
  for(let i=-2;i<=2;i++){
    const X=i*pitch,H=i%2?6:8.36
    b.box(walnut,X,H/2,-.305,1.969*scale,H,.201)
    b.box(walnut,X,1.38,.215,1.994*scale,.766,.39)
    for(let j=-9;j<=9;j++){
      b.box(m.oak,X+j*.096*scale,1.395,.448,.038,.414,.043)
      b.box(foil,X+j*.096*scale,1.63,.466,.038,.048,.051)
    }
    const crest=every(22,t=>[X+(t-.5)*2.067*scale,H-.536+.94*sin(pi*t),.26])
    b.line(walnut,crest,.137,24,7)
    b.line(m.gold,crest.map(([x,y,z])=>[x,y-.05,z+.13]),.028,25,6)
    for(const j of sides){
      b.box(walnut,X+j*1.016*scale,H/2-.18,.195,.123,H-.37,.164)
      b.box(foil,X+j*1.016*scale,H/2-.18,.288,.036,H-.37,.028)
    }
    star(b,m.gold,X,H+.322,.408,.34)
  }
  b.local()
  block(x,c,-13.58,8.84,.906,0,8.37)
  silk(b,x,c+1.21,-12.997,curtainWidth,11.12,0,claret)
  silk(b,-18.59,c+.2,-7.32,3.52,7.64,half,claret)
  // Pendant lights float on delicate suspension chains beside the music.
  for(const j of sides){
    const u=x+j*3.52
    pendant(b,u,c+3.73,-9.13,j<0?f:g)
    fern(b,u,c,-10.86,.472)
  }
}

function landingChest(b,x,y,z,w){
  b.local(x,y,z)
  b.box(walnut,0,.303,0,w,.54,.592)
  b.box(mahogany,0,.611,0,w+.083,.095,.66)
  b.box(foil,0,.564,0,w+.088,.026,.661)
  for(const i of [-1,0,1]){
    b.box(mahogany,i*w*.321,.329,.297,w*.299,.404,.036)
    b.box(walnut,i*w*.321,.329,.323,w*.264,.322,.024)
    b.ring(m.gold,i*w*.321,.32,.382,.064,.012)
    b.ball(m.brass,i*w*.321,.368,.365,.046)
  }
  b.local()
  block(x,y,z,w+.09,.758)
}

export function furnishedWings(root,tick,design){
  const east=design?.east??{c,d,e,g,k,r,offset:0}
  const b=bench(group(root,'The travelling collection'))
  // Batch the finer joinery in its original smaller unit to preserve the
  // weave, book tooling, embroidery and turned legs of the older house.
  const details=group(root,'Silk and porcelain'),S=1.68
  details.scale.setScalar(S)
  const fine=bench(details)
  function seat(x,y,z,w,a=0){
    const count=w>1.99?3:1
    // The sofa builder works in its own reference frame. Raise its complete
    // bench using a shared frame per floor.
    const deck=seats.get(y)||bench(group(details,'Buttoned upholstery',0,y/S,0))
    seats.set(y,deck)
    chesterfield(deck,[x/S,z/S,w/S,.544,a],count)
    block(x,y,z,w,.995,a)
  }
  const seats=new Map()
  function tea(x,y,z,a=0){
    b.drum(walnut,x,y+.09,z,.316,.122,.211,12)
    b.drum(mahogany,x,y+.299,z,.094,.418,.063,12)
    b.drum(foil,x,y+.484,z,.408,.041,.417,24)
    b.drum(walnut,x,y+.523,z,.425,.049,.421,24)
    fine.local(x/S,y/S+.027,z/S,a)
    service(fine)
    fine.local()
    block(x,y,z,.843,.843)
  }
  function books(x,y,z,n){
    fine.local(x/S,y/S,z/S)
    deskBooks(fine,0,0,0,n,rand)
    fine.local()
  }
  // Library. The lacquered map table remains reachable from both sides.
  seat(-13.231,.018,.089,1.14,.854)
  seat(-7.81,0,1.23,1.21,-1.49)
  tea(-7.237,0,2.667,.19)
  chartLadder(b,-10.407,0,-2.218,5.37)
  b.rod(bronze,[-14.61,5.27,-2.156],[-6.03,5.27,-2.156],.053)
  for(const x of [-14.61,-11.95,-9.07,-6.32])b.rod(foil,[x,5.27,-2.54],[x,5.27,-2.14],.062)
  for(const x of [-13.35,-10.44,-7.55]){
    b.box(walnut,x,7.03,-2.441,2.869,.32,.821)
    b.box(foil,x,6.875,-2.039,2.901,.053,.053)
    star(b,foil,x,7.001,-1.982,.142)
  }
  silk(b,-10.45,5.98,-1.891,8.79,1.851,0,peony)
  fern(b,-13.68,0,3.994,.364)
  fern(b,-13.69,4.923,4.597,.403,7.94)
  for(const j of sides){
    const x=-10.61+j*2.61
    for(const h of [3.415,3.569,3.79])b.ring(m.gold,x,h,-.456,.48+(h-3.41)*.52,.036,flat,32)
    pendant(b,x,3.17,-.456,7.94)
  }

  // The book stair and loft frame the nocturnal collection below.
  silk(b,20.47,.16,1.5,9.74,7.46,-half,moss)
  chartLadder(b,14.769,0,-3.128,4.836)
  fern(b,18.49,0,-3.069,.417)
  seat(12.081,3.43,6.08,1.74,pi)
  tea(13.45,3.43,6.092,.021)
  silk(b,design?17.27:16.58,3.52,6.67,design?6.12:7.58,4.06,pi,peony)
  pendant(b,18.86,2.49,3.77,3.09)
  pendant(b,12.67,2.53,3.21,3.09)

  concert(b,design?.organ)
  tea(-14.491,c,-3.906,.123)
  seat(-17.968,c,-4.878,2.16,half)
  rug(b,merlot,-17.159,c,-4.878,2.474,3.29)
  landingChest(b,-12.792,c,4.979,2.883)
  books(-13.621,c+.661,4.96,7)
  fine.local(-12.64/S,(c+.661)/S-.445,5.039/S,pi)
  folio(fine)
  fine.local()
  light(b,-11.755,c+1.069,5.011,1.12)
  silk(b,-26.498,e+.16,2,6.908,5.72,half,moss)
  fern(b,-26.013,e,.316,.52)
  fern(b,-20.223,e,-.96,.356)
  for(const x of [-25.94,-23.42,-20.35])fern(b,x,e+3.985,4.58,.368,e+6.314)
  for(const x of [-25.25,-23.55])pendant(b,x,e+2.94,1.794,e+6.329)
  b.rod(m.brass,[-24.48,e+3.44,-.135],[-24.48,e+6.331,-.135],.012)

  // Herbarium. Drawers in changing widths suggest the two cabinets were
  // brought aboard separately, then adapted with the same hand-painted tiles.
  cupboard(b,15.474,east.c,-13.287,4.911,0,'herbs')
  cupboard(b,21.739,east.c,-6.803,2.742,-half,'herbs')
  cupboard(b,15.16,east.c,5.174,2.05,pi,'herbs')
  const works=design?.glassworks
  silk(b,16.2,east.c+1.34,-13.719,10.571,works?4.85:9.796,0,pine)
  for(const [x,ceiling] of [[12.45,22.22],[15.024,22.85],[17.824,23.55],[20.09,18.99]]){
    fern(b,x,east.c+4.675,-11.51,.462,works?ceiling:24.417+east.offset)
    // Anchor the light to the underside of the suspended bowl.
    pendant(b,x,east.c+3.544,-11.51,east.c+4.688)
    b.drum(foil,x,east.c+4.66,-11.51,.063,.037,.121,16)
  }
  for(const x of [13.35,18.67])fern(b,x,east.c,-6.212,.453)
  fern(b,21.672,east.c,-8.647,.55)
  for(const x of [12.95,14.53,16.312,18.66]){
    const z=-9.474
    b.rod(bronze,[x,east.c+3.58,z],[x,east.c+6.2,z],.024)
    b.drum(walnut,x,east.c+3.629,z,.06,.193,.09,8)
    const herbs=climbers()
    for(let i=0;i<20;i++){
      const a=i*2.37
      herbs.leaf(x,east.c+3.55,z,a,.171+rand()*.28,-.34-rand()*.52,.074,i%2?0x62893c:0x344721,i%3?'laurel':'ribbon')
    }
    herbs.end(b)
  }
  b.rod(walnut,[10.21,east.c+6.186,-9.474],[22.34,east.c+6.186,-9.474],.085)
  seat(12.047,east.d,5.23,2.34,pi)
  seat(-7.91,d,5.22,2.242,pi)
  for(const x of [-8,12])landingChest(b,x,x>0?east.g:g,-11.214,2.264)
  for(const x of [-7.676,12.544])books(x,(x>0?east.g:g)+.67,-11.211,4)

  // Heated bath. The floor is one tiled mosaic below a raised travertine rim.
  b.box(tiles,27.223,east.c+.016,-9.48,9.298,.028,8.907)
  for(const R of [2.214,2.315,2.688])b.ring(foil,28.026,east.c+.036,-10.094,R,.026,flat,68)
  silk(b,26.81,east.c+.107,-13.86,7.964,5.382,0,moss)
  for(const [x,z] of [[23.64,-8.42],[31.227,-8.982],[29.926,-5.793]])fern(b,x,east.c,z,.5)
  for(const [x,z] of [[24.887,-12.119],[30.662,-11.544],[29.94,-6.056]])pendant(b,x,east.c+2.974,z,east.c+5.68)
  fern(b,25.244,east.c+3.788,-9.806,.433,east.c+5.62)
  fern(b,31.03,east.c+3.915,-7.653,.428,east.c+5.62)
  // Wheelhouse, with a pair of navigators' binnacles and a place for tea.
  seat(27.646,east.e,5.194,2.364,pi)
  tea(25.755,east.e,5.121)
  silk(b,26.99,east.e+.21,-2.661,7.68,5.11,0,pine)
  for(const z of [-1.774,4.748]){
    fern(b,30.013,east.e,z,.446)
    pendant(b,27.08,east.e+2.81,z,east.e+5.35)
  }
  cupboard(b,25.683,east.e,-2.104,1.806,0,'atlas')

  // Glass promenade. Three little conversation bays and a procession of
  // flowering baskets, keeping the full-width line between the doors.
  if(design?.seating)design.seating({b,seat,tea,fern,books})
  else {
    for(const x of [-2.45,2.04,6.52]){
      seat(x,k,4.984,2.35,pi)
      tea(x-1.604,k,4.96,.27)
      fern(b,x,k+2.83,-.349,.346,r-.366)
      fern(b,x+.427,k+2.915,5.367,.319,r-.366)
      b.box(tiles,x,k+.373,-.012,3.082,.246,.03)
    }
    for(const x of [-4.312,.098,4.119,8.154])fern(b,x,k,-.283,.408)
  }
  seat(-16.49,k,8.21,2.369,pi)
  tea(-14.48,k,8.284)
  for(const x of [-15.431,-12.679,-10.951])books(x,k+1.936,6.099,4)
  for(const x of [-17.769,-15.384,-11.589])fern(b,x,k+4.369,7.95,.363,k+7.591)
  fern(b,-17.931,l,3.476,.419)
  if(!design?.seating){
    for(const x of [-3.8,7.9])seat(x,r,5.29,2.715,pi)
    for(const x of [-1.61,5.668])tea(x,r,5.37)
    for(const [x,z] of [[-4.766,1.038],[-2.293,.743],[6.808,.753],[9.073,.782]])fern(b,x,r,z,.389)
    for(const x of [-5.519,-.331,4.51,9.399]){
      b.drum(walnut,x,r+.922,5.68,.062,1.84,.051,8)
      b.drum(m.gold,x,r+1.789,5.68,.087,.164,.082,8)
      light(b,x,r+2.139,5.68,1.039)
    }
  }
  telescope(root,b,tick,east.k)
  cupboard(b,20.819,east.k,-.954,2.66,0,'atlas')
  cupboard(b,15.613,east.k,-.893,2.339,0,'atlas')
  silk(b,18.472,east.k+1.843,-1.333,7.271,2.312,0,pine)
  for(const x of [11.136,19.917])pendant(b,x,east.k+2.923,.091,east.r)
  seat(21.671,east.k,1.901,2.112,-half)
  tea(21.86,east.k,3.681)
  for(const z of [6.555,8.121])fern(b,15.186,east.k,z,.314)
  for(const x of [10.515,21.937])fern(b,x,east.k,7.46,.397)
  fine.end()
  for(const s of seats.values())s.end()
  b.end()
}
