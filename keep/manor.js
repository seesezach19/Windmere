import {m,group,bench,cos,sin,pi,tau,half} from './studio.js'
import {masonry,pitchedTiles} from './courses.js'
import {lancet,turret,finial,chimney} from './stone.js'
import {banner} from './rigging.js'
import {conservatory,observatory} from './crystal.js'
import {garden} from './garden.js'
import {carve} from './apertures.js'
import {mainY,upperY,skyY,greenX,doorCuts} from './plan.js'
import {balcony} from './balcony.js'
import {terraces} from './terraces.js'
import {hallInterior} from './hall.js'
import {glazing} from './glazing.js'

function dial(parent,x,y,z,r,back=false){
  // Both gables face out. The lake side receives the route dial after carving.
  const frame=group(parent,back?'Lake clock':'Sun clock • enamel and gilt',x,y,z)
  frame.scale.setScalar(r)
  if(back)return
  const b=bench(frame), flat=[half,0,0]
  b.drum(m.ebony,0,0,.081,1.078,.19,1.066,60,flat)
  b.drum(m.lamp,0,0,.197,.98,.063,.98,60,flat)
  b.drum(m.night,0,0,.255,.734,.057,.734,60,flat)
  for(const [rad,depth,t,f] of [[1.07,.128,.038,m.ash],[1.015,.193,.055,m.gold],[.961,.236,.015,m.brass],
    [.785,.253,.018,m.brass],[.727,.281,.035,m.gold],[.647,.302,.015,m.gold],
    [.368,.313,.014,m.gold],[.156,.353,.031,m.brass]]){
    b.ring(f,0,0,depth,rad,t,undefined,64)
  }
  for(let i=0;i<60;i++){
    const a=i*tau/60, point=(r,z,t=0)=>[r*sin(a+t),r*cos(a+t),z]
    b.rod(m.copper,point(i%5?.895:.789,.245),point(.96,.245),i%5?.009:.018,.014,5)
    if(i%5)continue
    b.ball(i%10===0?m.light:m.blue,...point(.863,.266,pi/12),.052,.052,.025)
    b.line(m.gold,[point(.17,.313),point(.526,.33,.096),point(.72,.3),point(.531,.312,-.096),point(.17,.313)],.011,12)
    b.rod(i%10?m.gold:m.light,point(.103,.337),point(.502,.341),.055,.002,5)
    b.box(m.brass,...point(1.07,.18),.083,.128,.063,[0,0,-a])
  }
  for(const [name,length,d,f] of [['Hour hand',.635,.399,m.gold],['Minute hand',.864,.491,m.pearl]]){
    const hand=bench(group(frame,name,0,0,d))
    hand.rod(m.ebony,[0,-.18,0],[0,length,0],.054,.017)
    hand.rod(f,[0,-.18,.031],[0,length,.021],.029,.012)
    hand.ring(f,0,length-.089,.024,.052,.016,undefined,12,5)
    hand.ball(f,0,length,.021,.037)
    hand.end()
  }
  b.ball(m.gold,0,0,.527,.119,.119,.075,12)
  b.ball(m.jewel,0,0,.601,.068,.068,.028,10)
  b.end()
}

// Hall ends use an arched glazing bay and a separate pitched timber gable.
function hall(parent,back){
  const g=group(parent,back?'East gallery':'Great hall',1.78,0,back?-3.77:3.86,back?pi:0)
  const b=bench(g),w=2.36
  b.box(m.stone,0,9.773,-.37,2*w,7.18,.91)
  masonry(b,2*w,6.23,13.352,.085,back?33:81)
  masonry(b,2*w,13.352,15.917,.079,back?164:201,false,1.726)
  b.solid(m.stone,[[-w,13.29],[w,13.29],[1.38,14.76],[0,15.916],[-1.38,14.76]],1.64,0,0,-1.561)
  for(const d of [-1,1]){
    b.box(m.ash,d*(w-.196),9.585,.133,.321,6.459,.387)
    b.box(m.oak,d*(w-.422),9.64,.165,.137,6.11,.179)
    b.box(m.gold,d*(w-.42),10.1,.269,.041,5.32,.043)
    for(const y of [6.53,7.07,9.58,12.29,12.81]){
      b.box(m.chalk,d*(w-.193),y,.152,.445,.218,.48)
      b.box(m.brass,d*(w-.193),y+.118,.152,.494,.068,.511)
    }
    const eave=[[-.014*d,16.23,.178],[d*1.31,15.337,.199],[d*2.06,14.38,.206],[d*2.67,13.12,.213]]
    b.line(m.oak,eave,.182,16,8)
    b.line(m.gold,eave.map(([x,y,z])=>[x,y+.034,z+.171]),.036,16)
    b.line(m.brass,eave.map(([x,y,z])=>[x*.941,y-.276,z+.087]),.057,16)
    const arc=[0,.28,.49,.67,.84,1].map(t=>[d*(1.774-1.774*t*t),11.63+2.171*(1.53*t-.53*t*t),.282])
    b.line(m.ash,arc,.182,20,8)
    b.line(m.brass,arc.map(([x,y])=>[x*.95,y-.116,.391]),.074,18)
    b.box(m.ash,d*1.764,9.216,.269,.313,4.877,.334)
    b.box(m.brass,d*1.624,9.225,.32,.089,4.836,.247)
    b.box(m.ash,d*1.774,11.51,.292,.493,.204,.464)
    b.ball(m.gold,d*1.765,11.29,.538,.113,.168,.106,7)
  }
  for(const y of [6.82,9.99,10.16]){
    b.box(m.oak,0,y,.321,3.29,.167,.255)
    b.box(m.gold,0,y+.083,.459,3.29,.043,.037)
  }
  for(let i=-1;i<=1;i++)lancet(b,i*.561,13.905,.11,.403,1.427-.47*Math.abs(i),i?0:1,m.oak)
  for(const d of [-1,1])b.rod(m.brass,[d*1.676,13.18,.21],[d*.874,14.905,.21],.065)
  b.local(0,0,.153)
  finial(b,16.319,.92)
  b.local()
  b.end()
  dial(g,0,11.698,.345,1.459,back)
  if(back)return
  const a=bench(group(g,'Clock balcony supports'))
  const pos=(t,y,r=1)=>[2.086*r*sin(t),y,.34+1.478*r*cos(t)]
  // The original support cap was flush with the lapis, obscuring both the
  // compass and the outer mosaic. Keep the substrate below the marble bed.
  for(const [y,mat,h,r] of [[6.71,m.brass,.12,1.024],[6.85,m.ash,.176,1.036],[6.97,m.chalk,.129,1.048]]){
    const shape=Array.from({length:25},(_,i)=>{const [x,,z]=pos((i/24-.5)*pi,0,r);return [x,-z]})
    shape.push([2.12,.083],[-2.12,.083])
    a.solid(mat,shape,h,0,y-h/2,0,[-half,0,0])
  }
  for(let i=-3;i<=3;i++){
    const t=pi*i/6
    a.line(m.brass,[pos(t,6.704),pos(t,6.419,.61),pos(t,5.916,.16)],.094,9)
  }
  a.end()
}
function shell(parent){
  const b=bench(group(parent,'Hull • stone and timber'))
  for(const [y,w,d,h,mat] of [[6.04,10.64,7.6,.465,m.oak],[6.198,11.21,7.85,.172,m.brass],
    [6.314,11.337,7.939,.117,m.gold],[6.436,10.97,7.845,.193,m.chalk],
    [9.538,9.664,7.28,6.186,m.stone],[9.735,9.987,7.57,.227,m.oak],
    [9.915,9.945,7.52,.132,m.ash],[12.636,10.253,7.821,.207,m.oak],
    [12.764,10.343,7.937,.071,m.gold]]){
    b.box(mat,0,y,0,w,h,d)
  }
  for(const side of [-1,1]){
    b.local(side*4.837,0,0,side*half)
    masonry(b,7.28,6.46,12.59,-.005,1632+side)
    for(const x of [-3.29,-1.14,1.14,3.29]){
      b.box(m.oak,x,9.51,.092,.184,6.227,.206)
      b.box(m.brass,x,9.524,.194,.063,6.227,.037)
      b.line(m.oak,[[x,11.79,.129],[x,12.27,.338],[x,12.58,.631]],.092,9)
      b.box(m.chalk,x,9.762,.131,.307,.251,.237)
    }
    // Half-timbered end gables and glazed roundels above the side galleries.
    b.solid(side>0?m.ochre:m.cream,[[-3.875,12.85],[0,15.508],[3.875,12.85]],.164,0,0,.019)
    b.box(m.ebony,0,12.943,.249,7.628,.159,.17)
    for(const d of [-1,1]){
      b.rod(m.ebony,[.938*d,13,.223],[2.046*d,14.075,.223],.061,.061,8)
      b.rod(m.ebony,[2.57*d,12.997,.223],[2.028*d,13.745,.223],.064,.064,8)
    }
    b.drum(m.night,0,13.927,.192,.713,.097,.713,36,[half,0,0])
    b.ring(m.gold,0,13.927,.277,.696,.057)
    b.ring(m.ash,0,13.927,.181,.816,.124)
    b.ball(m.light,0,13.927,.287,.116,.116,.037)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      b.rod(m.brass,[0,13.927,.26],[.692*sin(a),13.927+.692*cos(a),.26],.027)
      b.ring(m.brass,.446*sin(a),13.927+.446*cos(a),.252,.158,.023,undefined,12,5)
    }
    for(const d of [-1,1]){
      b.rod(m.oak,[d*3.912,12.828,.23],[0,15.474,.23],.13)
      for(const u of [1.19,1.92,2.66])b.box(m.oak,d*u,14.155-.341*u,.229,.123,2.693-.68*u,.126)
    }
    b.local(0,0,side*3.647,side<0?pi:0)
    masonry(b,9.664,6.46,12.59,-.007,5123+side)
    for(const x of [-3.73,-2.37,-.98,1.8,3.13,4.39]){
      if(x*side>-.71&&x*side<4.1)continue
      for(const y of [6.944,10.22])lancet(b,x,y,.027,.886,2.08,1)
    }
    for(let i=0;i<23;i++){
      const x=(i-11)*.433
      b.box(m.brass,x,12.448,.148,.174,.311,.316,[-.55,0,0])
      b.box(m.oak,x,6.127,.227,.278,.405,.366,[-.55,0,0])
    }
  }
  b.local()
  // Hipped slate mantle and the saddle of the great hall.
  for(const sign of [-1,1]){
    const shape=[[0,15.56],[sign*3.847,12.93],[sign*4.06,12.79],[0,12.701]]
    b.solid(m.ebony,shape,9.606,-4.803,0,0,[0,half,0])
    b.box(m.slate,0,14.072,sign*2.072,10.327,.17,5.03,[sign*.591,0,0])
    b.box(m.brass,0,12.778,sign*4.146,10.387,.179,.19)
    b.box(m.gold,0,12.858,sign*4.168,10.422,.046,.195)
    b.box(m.slate,1.78+sign*1.327,14.667,.064,4.096,.177,8.428,[0,0,-sign*.869])
    b.box(m.gold,1.78+sign*2.667,13.146,.064,.113,.163,8.465)
    pitchedTiles(b,sign,false)
    pitchedTiles(b,sign,true)
    for(let i=-3;i<=3;i++)b.rod(m.brass,[1.78,16.283,i*1.27],[1.78+sign*2.68,13.146,i*1.27],.029)
  }
  b.rod(m.gold,[1.78,16.253,-4.16],[1.78,16.253,4.19],.11)
  b.end()
}
export function manor(parent,clockBayDrop=0,landingInset=0){
  shell(parent)
  hall(parent,false)
  hall(parent,true)
  turret(parent,'Library spire',-1.32,3.043,6.425,18.452,1.529,6.624,[
    [7.1,2.32,.877,5,.903],[10.638,1.88,.833,6,.413],[13.89,2.224,.886,6,.413],
    [16.75,.942,.477,10,.25]],-1.143)
  turret(parent,'Cartographer',-3.875,1.49,12.393,15.16,1.279,3.65,[[12.996,1.529,.742,5,.06]],-.597)
  turret(parent,'Chamber spire',-2.76,-2.746,12.321,15.124,1.424,5.032,[[12.998,1.58,.737,6]],.436)
  turret(parent,'East bell',4.115,-1.771,12.42,14.97,1.047,3.127,[[13.04,1.36,.646,5]],.528)
  turret(parent,'High watch',1.67,-1.92,12.41,20.173,1.591,0,[[16.848,2.496,.918,6,.302]])
  chimney(parent,-4.286,-.958,13.01,19.211,.342)
  chimney(parent,3.815,1.128,13.678,16.572,.262)
  banner(parent,-.983,13.231,4.583,.274,1.084)
  banner(parent,4.33,12.493,3.851,.164,.608)
  banner(parent,-4.305,12.752,-3.789,pi,.636)
  garden(parent)

  // Hollow both storeys in the actual hull. Sills, balcony doors and the
  // clock bays are cut through the complete thickness of the exterior.
  carve(parent,doorCuts)
  hallInterior(parent)
  glazing(parent,clockBayDrop,landingInset)
  const water=terraces(parent)
  const terrace=balcony(parent)
  terrace.position.set(1.78,mainY,4.2)
  terrace.scale.setScalar(.5)
  conservatory(group(parent,'Glasshouse',greenX,mainY,0))
  const dome=group(parent,'Astronomical lantern',1.67,skyY,-1.92)
  dome.scale.set(1.495,1,1.495)
  observatory(dome)
  return water
}
