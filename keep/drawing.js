import {peacock,star,foil,wine,frieze} from './enamel.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {bench,group,grid,pi,tau,half,sin,cos,m,vec,seed} from './studio.js'
import {mainY} from './plan.js'
import {leather,mahogany,walnut,parchment,swatch} from './timber.js'
import {glass,saucer} from './porcelain.js'
import {climbers} from './climbers.js'

// Both rooms sit on the actual parquet. The chair legs are turned in at
// 45 degrees to leave the path to the balcony and glasshouse clear.
const sofa=[3.13,2.43,1.537,.604,pi]
const chair=[3.35,.658,.705,.598,-.243]
const tea=[3.1,1.5,1.021,.494,0]
const dinner=[2.93,-1.57,1.212,1.212,0]
const chairs=Array.from({length:4},(_,i)=>{
  const a=pi/4+i*half
  return [dinner[0]+.739*sin(a),dinner[1]+.739*cos(a),.354,.378,a+pi]
})
export const hallFootprints=[sofa,chair,tea,dinner,...chairs]

const material=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,roughness:.57,...extra})
const porcelain=material('Old ivory porcelain',0xf9ead2,{roughness:.195})
const malachite=material('Malachite glaze',0x175b53,{roughness:.22})
const gilding=material('Patinated ormolu',0xba803d,{roughness:.34,metalness:.71})
const caramel=material('Corded gilt leather',0x9f552e,{roughness:.56})
const claret=material('Dyed cordovan',0x4a1a15,{map:leather.map})
const bottle=material('Forest silk',0x183735,{roughness:.89,map:leather.map})
const flax=material('Flax damask',0xe5c791,{roughness:.81,map:leather.map})
const brass=m.brass,gold=m.gold
const teaLeaf=material('Black tea',0x50200a,{roughness:.12})
const orange=material('Clementine',0xe57825)
const plum=material('Red plum',0x773448,{roughness:.33})
const pear=material('Golden pear',0xb0a034)
const silver=material('Sheffield plate',0xc6beb2,{roughness:.245,metalness:.78})
const ivory=material('Beeswax',0xffe1a1)
const goldFlame=material('Candlelight',0xffdf80,{emissive:0xffbc40,emissiveIntensity:3.33})
const cloth=material('Ochre and madder checks',0xffffff,{side:T.DoubleSide,roughness:.95,
  map:swatch('Sunday linen',256,512,(u,v,rng)=>{
    const selvedge=Math.min(u,1-u)
    const line=x=>Math.abs(x-Math.round(x))
    const dark=selvedge<.016||line(selvedge-.063)<.011||line(v*2)<.022
    const check=(line(u*6)<.193?1:0)+(line(v*12)<.193?1:0)
    const w=.914+.126*rng()+.055*cos(85*tau*u)*sin(v*145*tau)
    return (dark?[131,54,33]:[253-19*check,225-51*check,182-47*check]).map(c=>c*w)
  })})
const soft=new RoundedBoxGeometry(1,1,1,1,.218)
const flat=[half,0,0],sides=[-1,1]
function pad(b,f,x,y,z,w,h,d,rotation){b.put(f,soft,x,y,z,rotation,vec(w,h,d))}
function turn(b,f,x,y,z,profile,n=12){
  b.put(f,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
}
function trim(b,f,x,y,z,r,w=.003,n=12){b.ring(f,x,y,z,r,w,flat,n,4)}
function nail(b,x,y,z,r=.007){
  b.ball(gilding,x,y,z,r,r,r*.75,5)
}
function foot(b,x,z,h){
  b.drum(walnut,x,(h+.021)/2,z,.018,h-.021,.022,8)
  b.ball(mahogany,x,.053,z,.033,.032,.033,6)
  b.drum(gilding,x,.024,z,.027,.023,.023,8)
}

// The pleats of the rolled back converge at alternating recessed buttons.
// Only the upholstery is displaced. Welt, frame and nailheads are separate.
function tufting(b,w){
  const n=Math.round(w/.095)
  function face(u,v){
    const i=u*n,j=v*4
    const dx=i-Math.round(i),dy=j-Math.round(j)
    const rx=Math.abs(i%1-.5),ry=Math.abs(j%1-.5)
    const pinch=Math.exp(-33*Math.min(dx*dx+dy*dy,rx*rx+ry*ry))
    const a=sin(pi*(i+j)),c=sin(pi*(i-j))
    const bulge=.032*Math.abs(a*c)**.42-.013*pinch
    return [(u-.5)*w,.206+.287*v,-.171-.033*v+bulge]
  }
  const upholstery=grid(n*7,28,face)
  const uv=upholstery.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*1.8,uv.getY(i)*.58)
  b.put(peacock,upholstery)
  for(let j=2;j<8;j++)for(let i=0;i<n;i++){
    const u=(i+(j%2)*.5)/n
    if(u<.037||u>.963)continue
    const [x,y,z]=face(u,j/8)
    nail(b,x,y,z+.007,.011)
  }
}

export function chesterfield(b,where,count){
  const [x,z,width,,angle]=where
  b.local(x,0,z,angle)
  const w=width-.243
  for(const s of sides)for(const t of sides)foot(b,s*(width/2-.083),t*.199,.153)
  b.box(walnut,0,.122,0,width-.087,.087,.516)
  frieze(b,0,.118,.262,width-.094,.055,Math.round(width*7))
  pad(b,peacock,0,.158,.011,width-.045,.123,.529)
  b.box(mahogany,0,.101,.264,width-.134,.026,.022)
  pad(b,claret,0,.328,-.246,width-.087,.372,.101,[-.092,0,0])
  tufting(b,w)
  b.rod(peacock,[-width/2+.082,.488,-.227],[width/2-.082,.488,-.227],.074,.074,16)
  b.rod(claret,[-width/2+.061,.44,-.179],[width/2-.061,.44,-.179],.007,.007,6)
  const studs=count===1?11:33
  for(let i=0;i<=studs;i++)nail(b,w*(i/studs-.5),.142,.276)
  for(const d of sides){
    const u=d*(width/2-.086)
    pad(b,peacock,u,.308,.016,.142,.314,.528)
    b.drum(peacock,u,.439,.012,.084,.551,.084,14,flat)
    // Turned scrolls, dark piping, and individually set brass tacks.
    b.ring(claret,u,.439,.287,.077,.008,undefined,15,5)
    b.drum(claret,u,.439,.289,.044,.008,.044,12,flat)
    for(let j=0;j<12;j++)nail(b,u+.064*sin(tau*j/12),.439+.064*cos(tau*j/12),.29)
    for(let j=0;j<6;j++)nail(b,u+d*.034,.157+j*.034,.277)
    nail(b,u,.439,.299,.016)
    b.rod(claret,[u,.501,-.215],[u,.501,.252],.012,.012,6)
  }
  for(let j=0;j<count;j++){
    const size=(w-.048)/count,u=size*(j-(count-1)/2)
    pad(b,peacock,u,.239,.058,size-.003,.11,.443)
    b.box(claret,u,.251,.279,size-.049,.008,.006)
    for(const d of sides)b.box(claret,u+d*(size/2-.003),.251,.051,.007,.006,.395)
  }
  if(count===3){
    for(const d of sides){
      const u=d*(w/2-.178)
      const tilt=[-.267,-d*.136,d*.223,'YXZ']
      pad(b,flax,u,.393,-.05,.249,.243,.097,tilt)
      const at=(x,y,z)=>vec(x,y,z).applyEuler(new T.Euler(...tilt)).add(vec(u,.393,-.05)).toArray()
      const cord=Array.from({length:25},(_,i)=>{
        const t=tau*i/24,f=k=>Math.sign(k)*Math.pow(Math.abs(k),.42)
        return at(.123*f(cos(t)),.121*f(sin(t)),.011)
      })
      b.line(caramel,cord,.003,28,4)
      b.ring(gilding,...at(0,0,.049),.049,.0025,tilt,24,4)
      for(let j=0;j<12;j++){
        const a=j*pi/6,r=j%2?.054:.077
        b.rod(gilding,at(0,0,.051),at(sin(a)*r,cos(a)*r,.051),.007,.001,4)
      }
      nail(b,...at(0,0,.055),.014)
    }
  }
}

function taper(b,x,y,z,h){
  b.drum(gilding,x,y+.022,z,.017,.037,.028,9)
  b.drum(ivory,x,y+h*.5+.031,z,.016,h,.014,9)
  b.drum(m.ebony,x,y+h+.036,z,.002,.017,.002,5)
  b.ball(goldFlame,x,y+h+.065,z,.011,.024,.012,6,[0,0,.111])
}
function candles(b,x,y,z,n){
  turn(b,gilding,x,y,z,[[.001,0],[.074,0],[.081,.017],[.069,.034],[.033,.054],[.019,.093],[.016,.193],[.032,.214],[.027,.244]],12)
  for(const h of [.113,.202])b.ball(gold,x,y+h,z,.029,.026,.029,7)
  for(let j=0;j<n;j++){
    const a=j*tau/n+.103,u=x+.129*cos(a),v=z+.129*sin(a)
    const pt=(r,h)=>[x+r*cos(a),y+h,z+r*sin(a)]
    b.line(gilding,[pt(.012,.138),pt(.066,.11),pt(.109,.126),pt(.129,.192)],.011,9)
    b.drum(gold,u,y+.196,v,.038,.013,.041,10)
    taper(b,u,y+.193,v,n===2?.08:.112)
  }
  taper(b,x,y+.243,z,n===2?.095:.157)
}

function codex(b,x,y,z,angle,f){
  const rot=[0,angle,0]
  for(const d of sides)b.box(f,x,y+.024+d*.019,z,.228,.008,.157,rot)
  b.box(parchment,x,y+.024,z,.214,.031,.144,rot)
  const pt=(u,v,h)=>[x+u*cos(angle)+v*sin(angle),y+h,z+v*cos(angle)-u*sin(angle)]
  b.rod(f,pt(-.111,-.074,.023),pt(.111,-.074,.023),.022,.022,8)
  for(const u of [-.086,-.072,.072,.086])b.rod(gilding,pt(u,-.074,.023),pt(u+.006,-.074,.023),.023,.023,8)
  b.box(gilding,x,y+.048,z,.087,.003,.058,rot)
  b.box(f,x,y+.05,z,.078,.002,.049,rot)
}
export function service(b){
  // A porcelain service on a brass tray with its raised gallery and handles.
  b.box(gilding,0,.308,0,.366,.016,.372)
  b.box(walnut,0,.317,0,.345,.006,.357)
  for(const d of sides){
    b.box(brass,.18*d,.324,0,.012,.021,.367)
    b.box(brass,0,.324,.179*d,.368,.021,.01)
    b.ring(gilding,0,.325,d*.19,.04,.006,flat,10,4)
  }
  const x=.04,z=.067
  turn(b,porcelain,x,.32,z,[[.001,0],[.048,0],[.052,.008],[.048,.015],[.073,.032],[.082,.047],
    [.085,.067],[.084,.081],[.078,.097],[.064,.113],[.042,.124]],24)
  trim(b,malachite,x,.394,z,.084,.008,24)
  for(const y of [.384,.403])trim(b,gold,x,y,z,.085,.002,24)
  for(let i=0;i<16;i++){
    const a=tau*i/16
    b.box(gold,x+.092*sin(a),.394,z+.092*cos(a),.009,.009,.002,[0,a,pi/4,'YXZ'])
  }
  b.drum(gold,x,.449,z,.051,.007,.049,20)
  b.drum(porcelain,x,.462,z,.049,.02,.024,20)
  b.ball(gilding,x,.481,z,.013,.015,.013,7)
  b.line(porcelain,[[x-.048,.347,z],[x-.098,.383,z],[x-.113,.431,z],[x-.16,.439,z]],.015,9)
  b.ring(gold,x-.16,.439,z,.013,.003,[0,half,0],9,4)
  b.line(gilding,[[x+.046,.429,z],[x+.104,.449,z],[x+.118,.407,z],[x+.075,.369,z]],.009,9)
  for(const d of sides){
    const u=d*.089,v=-.084
    b.drum(porcelain,u,.326,v,.051,.013,.069,24)
    saucer(b,u,.333,v,.069)
    turn(b,porcelain,u,.333,v,[[.001,0],[.024,0],[.024,.009],[.038,.022],[.044,.045],[.047,.059],[.043,.059],[.037,.035]],20)
    trim(b,gilding,u,.392,v,.045,.0025,20)
    trim(b,malachite,u,.367,v,.041,.0025,20)
    b.drum(teaLeaf,u,.384,v,.04,.002,.042,20)
    b.ring(gold,u+d*.042,.364,v,.018,.005,undefined,9,4)
  }
}
function lowTable(b,r){
  const [x,z,w,d]=tea
  b.local(x,0,z)
  for(const s of sides)for(const t of sides){
    const pt=(u,h)=>[s*(.441+u),h,t*(.171+u)]
    b.line(walnut,[pt(.011,.031),pt(-.01,.105),pt(.021,.191),pt(.003,.253)],.025,11,7)
    b.ball(gilding,...pt(.011,.031),.031,.02,.027,7)
    b.ball(mahogany,...pt(.019,.191),.037,.042,.037,7)
  }
  b.box(walnut,0,.121,0,.912,.024,.365)
  for(let j=-1;j<=1;j++)codex(b,j*.262,.134,.037,.284*(r()-.5),j?leather:bottle)
  for(const [f,h,dy,off] of [[mahogany,.222,.067,-.077],[walnut,.261,.026,-.041],
    [gilding,.276,.008,-.027],[walnut,.29,.02,0]]){
    b.box(f,0,h,0,w+off,dy,d+off)
  }
  for(const s of sides){
    b.box(gilding,s*(w/2-.029),.3,0,.008,.004,d-.057)
    b.box(gilding,0,.3,s*(d/2-.029),w-.05,.004,.008)
    for(let j=-3;j<=3;j++)b.box(gilding,j*.098,.222,.212*s,.029,.029,.012,[0,0,pi/4])
    for(const y of [.201,.245]){
      b.box(gilding,0,y,.209*s,.856,.005,.006)
      b.box(gilding,.474*s,y,0,.006,.005,.334)
    }
    for(let j=-2;j<=2;j++){
      const r=j===0?.017:.014
      b.drum(foil,s*.474,.222,.051*j,r,.006,r,14,[0,half,0])
      if(j)b.drum(walnut,s*.478,.222,.051*j+.004*j,.013,.005,.013,14,[0,half,0])
    }
  }
  candles(b,0,.301,.01,2)
  for(let i=0;i<3;i++)codex(b,.326,.301+.048*i,-.049,i*.118-.083,[leather,bottle,mahogany][i])
  codex(b,.341,.301,.13,-.084,claret)
  // He left his spectacles on the atlas when the tart came out.
  for(const d of sides){
    trim(b,gilding,.32+.035*d,.458,-.055,.027,.0027,18)
    b.line(gilding,[[.32+d*.062,.458,-.055],[.321+d*.027,.461,-.025],
      [.32-d*.032,.462,-.013],[.32-d*.041,.466,-.022]],.0023,8,4)
  }
  b.rod(gilding,[.311,.458,-.055],[.329,.458,-.055],.003)
  b.local(x-.303,0,z)
  service(b)

  // A checked throw lies across the cushion and spills over the seat.
  b.local(sofa[0]+.057,0,sofa[1],pi)
  const drop=(u,v)=>{
    const t=2*u-1,swell=.011*sin(29*u+3*v)+.006*cos(46*u-5*v)
    const x=.16*t+.069*v-.011*sin(8*v)
    if(v<.5)return [x,.317+swell+.012*cos(t*5-v*13),-.052+.64*v]
    const bend=Math.min(1,(v-.5)*10)*half
    return [x,.317-.053*(1-cos(bend))-.184*Math.max(0,v-.6)/.4+swell*cos(bend)+.012*sin(t*6)*v,
      .268+(.053+swell)*sin(bend)+.014*v]
  }
  b.put(cloth,grid(36,30,drop))
  for(let j=0;j<=26;j++){
    const p=drop(j/26,1)
    b.rod(flax,p,[p[0]+.008,p[1]-.029+.006*sin(j),p[2]+.008],.003,.0018,4)
  }
}

function diningChair(b,[x,z,w,d,a]){
  b.local(x,0,z,a)
  for(const s of sides){
    for(const t of sides)foot(b,s*.126,t*.127,.233)
    b.drum(mahogany,s*.137,.434,-.141,.018,.483,.014,8)
    b.ball(gilding,s*.137,.684,-.141,.021,.041,.021,6)
    b.drum(gold,s*.137,.638,-.141,.021,.011,.021,8)
    b.rod(walnut,[s*.124,.122,-.137],[s*.124,.122,.121],.013,.012,6)
  }
  b.box(walnut,0,.219,0,w-.024,.056,d-.079)
  pad(b,leather,0,.265,.01,w-.016,.075,d-.058)
  b.box(walnut,0,.497,-.146,.267,.291,.041)
  b.box(wine,0,.497,-.191,.219,.224,.004)
  star(b,foil,0,.497,-.201,.096,12)
  b.ring(foil,0,.497,-.202,.058,.003)
  b.ball(gold,0,.497,-.204,.021,.021,.008,9)
  for(const s of sides){
    b.box(foil,s*.106,.497,-.195,.004,.221,.004)
    b.box(foil,0,.497+s*.109,-.195,.213,.004,.004)
    for(const t of sides){
      star(b,foil,s*.088,.497+.089*t,-.2,.018,4)
      b.ring(gilding,s*.088,.497+.089*t,-.196,.012,.002,undefined,10,4)
    }
    b.box(gilding,0,.233,s*.151,.301,.008,.006)
    for(let j=-5;j<=5;j++)nail(b,j*.023,.232,s*.156,.004)
  }
  for(const s of sides){
    pad(b,leather,0,.496,-.146+s*.022,.223,.239,.039)
    for(const d of sides){
      b.box(gilding,d*.107,.495,-.146+s*.041,.008,.219,.007)
      b.box(gilding,0,.495+d*.109,-.146+s*.041,.213,.009,.007)
    }
    b.box(gold,0,.495,-.146+s*.046,.052,.052,.011,[0,0,pi/4])
  }
  b.line(mahogany,[[-.137,.641,-.141],[-.068,.653,-.141],[0,.682,-.141],[.068,.653,-.141],[.137,.641,-.141]],.023,10)
  b.ball(gilding,0,.689,-.141,.028,.031,.026,6)
}
// Each fan of apple slices folds over the preceding one. Leave one
// eighth of the round free and serve that exact wedge at the near seat.
const crust=material('Butter pastry',0xd88b3e,{roughness:.89})
const filling=material('Apricot glaze',0xa9441b,{roughness:.39})
function tart(b,x,y,z,slice){
  const start=slice?0:pi*1.625,arc=slice?pi/4:pi*1.75
  const center=[x,-z],pieces=slice?1:7
  const at=(a,r)=>[x+sin(a)*r,-z-cos(a)*r]
  const sector=r=>[center,...Array.from({length:pieces*7+1},(_,i)=>at(start+i*pi/28,r))]
  b.solid(crust,sector(.122),.024,0,y,0,[-half,0,0])
  b.solid(filling,sector(.115),.008,0,y+.024,0,[-half,0,0])
  for(let i=0;i<pieces*6;i++){
    const a=start+arc*(i+.5)/(pieces*6),[u,v]=at(a,.119)
    b.ball(crust,u,y+.027,-v,.012,.01,.011,6,[0,a,0])
  }
  for(const [n,r,w] of [[4,.087,.026],[2,.041,.024]]){
    for(let i=0;i<n*pieces;i++){
      const a=start+arc*(i+.5)/(n*pieces),[u,v]=at(a,r)
      b.ball(i%4?ivory:orange,u,y+.035,-v,.012,.006,w,8,[0,a,.32,'YXZ'])
    }
  }
}
function meadowJug(b){
  const flowers=climbers(),r=seed(530)
  turn(b,malachite,0,.444,0,[[.001,.001],[.063,.001],[.094,.042],[.095,.089],
    [.058,.15],[.046,.172],[.046,.205],[.061,.217],[.045,.219],[.04,.192]],24)
  for(const [h,w] of [[.012,.073],[.094,.094],[.163,.05],[.216,.06]])trim(b,brass,0,.444+h,0,w,.004,22)
  b.line(malachite,[[0,.631,.045],[0,.65,.117],[0,.597,.142],[0,.538,.089]],.011,11,6)
  for(let j=0;j<21;j++){
    const a=j*2.39996,h=.326+.178*r(),w=.044+.131*r()
    const pt=t=>[sin(a)*w*t*t-.056*t*t*t,.541+h*t,cos(a)*w*t*t]
    b.line(bottle,[pt(0),pt(.32),pt(.7),pt(1)],.0029,8,4)
    for(let i=0;i<6;i++)flowers.leaf(...pt(.405+.094*i),a+1.436*(i%2?1:-1),.063,.054,.016,
      [0x4d752d,0x648a3a,0x87a239][i%3],'laurel')
    const [x,y,z]=pt(1)
    const tint=[0xffe5c3,0xe95332,0xffcd37,0x7d86ff,0xfffcda][j%5]
    if(j%3===0)flowers.camellia(x,y,z,a,.053,tint)
    else{
      for(let i=0;i<8;i++)flowers.petal(x,y,z,a+tau*i/8,.053,.022,.017+.044*sin(a+i*.785),tint)
      b.ball(orange,x,y+.009,z,.017,.014,.017,7)
    }
  }
  flowers.end(b)
}
function sundayLunch(b){
  // Overhang follows the circular edge rather than the chord.
  const clothAt=(u,v)=>{
    const z=(u-.5)*.253,limit=Math.sqrt(.607**2-z*z),t=2*v-1
    const length=.847*Math.abs(t),tail=Math.max(0,length-limit)
    const fold=.011*sin(u*27+2*v)+.005*cos(u*48+6*v)
    return [Math.sign(t)*(Math.min(length,limit)+Math.min(1,tail*25)*(.025+fold)),
      .446-.96*tail+.102*tail*sin(7*u),z]
  }
  b.put(cloth,grid(32,66,clothAt))
  for(const v of [0,1])for(let i=0;i<21;i++){
    const [x,y,z]=clothAt(i/20,v)
    b.rod(flax,[x,y,z],[x,y-.028+.005*cos(i),z+.003],.0024,.0018,4)
  }
  meadowJug(b)
  const x=-.31
  b.drum(porcelain,x,.457,0,.122,.019,.148,36)
  trim(b,malachite,x,.468,0,.14,.004,36)
  trim(b,gilding,x,.468,0,.149,.003,36)
  tart(b,x,.466,0,false)
  for(let i=0;i<9;i++){
    const a=-1.16+.25*sin(2*i),r=.058+.008*i
    b.ball(crust,x+r*sin(a),.469,r*cos(a),.004,.003,.004,5)
  }
}
function place(b,a,served){
  b.local(dinner[0]+.438*sin(a),.444,dinner[1]+.438*cos(a),a)
  b.drum(malachite,0,.008,0,.103,.013,.128,32)
  b.drum(porcelain,0,.019,0,.106,.013,.113,32)
  saucer(b,0,.026,0,.113)
  trim(b,gilding,0,.026,0,.112,.002,32)
  if(served)tart(b,-.029,.027,-.058,true)
  else{
    pad(b,flax,0,.038,0,.074,.02,.15,[0,-.4,0])
    b.drum(gilding,0,.043,0,.045,.027,.045,10,[half,-.4,0,'YXZ'])
  }
  b.box(silver,-.147,.009,.028,.012,.008,.129)
  b.box(silver,-.147,.009,-.037,.029,.008,.024)
  for(const i of [-1,0,1])b.box(silver,-.147+.012*i,.011,-.064,.005,.008,.043)
  b.box(silver,.147,.01,.057,.013,.011,.094)
  b.box(silver,.141,.01,-.037,.021,.007,.105)
  const x=.12,z=-.132
  b.drum(silver,x,.008,z,.035,.008,.035,9)
  b.drum(silver,x,.044,z,.006,.069,.006,6)
  b.drum(plum,x,.097,z,.011,.038,.041,10)
  turn(b,glass,x,0,z,[[.003,.078],[.039,.099],[.047,.125],[.041,.172]],10)
  trim(b,gilding,x,.172,z,.041,.003,10)
}
function table(b,r){
  const [x,z]=dinner
  b.local(x,0,z)
  turn(b,walnut,0,0,0,[[.016,.017],[.171,.017],[.188,.058],[.085,.136],[.076,.257],[.158,.326],[.33,.359],[.33,.386]],20)
  for(let i=0;i<4;i++){
    const p=(r,h)=>[r*sin(i*half),h,r*cos(i*half)]
    b.line(mahogany,[p(.068,.184),p(.17,.122),p(.27,.061),p(.327,.06)],.04,9)
    b.ball(gilding,...p(.327,.039),.038,.021,.038,6)
  }
  for(const y of [.122,.247])trim(b,gilding,0,y,0,.092,.013,16)
  for(const [f,y,h,r] of [[walnut,.371,.077,.528],[gilding,.394,.016,.559],[mahogany,.419,.049,.606]]){
    b.drum(f,0,y,0,r,h,r,48)
  }
  for(const size of [.202,.231,.561,.581])trim(b,gilding,0,.441,0,size,.005,44)
  for(let j=0;j<24;j++){
    const a=j*tau/24
    b.box(gold,.543*sin(a),.444,.543*cos(a),.017,.003,.017,[0,a+pi/4,0])
  }
  sundayLunch(b)
  {
    const u=.308
    turn(b,malachite,u,.444,0,[[.003,0],[.074,0],[.048,.024],[.093,.05],[.135,.07],[.14,.084],[.117,.08],[.074,.059],[.006,.059]],12)
    trim(b,gold,u,.526,0,.139,.006,14)
    for(let i=0;i<9;i++){
      const radius=i<6?.076:.034,a=tau*i/6+r()*.19
      const x=u+radius*sin(a),z=radius*cos(a),y=i<6?.534:.593
      const f=[pear,orange,plum][(i+2)%3]
      const h=f===pear?.05:.039
      b.ball(f,x,y,z,.039,h,.039,10)
      b.rod(walnut,[x,y+h-.006,z],[x+.008,y+h+.014,z],.003,.002,4)
      if(i%2)b.ball(bottle,x+.017,y+h+.01,z,.019,.004,.009,6,[0,a,.38])
    }
  }
  for(const c of chairs){
    diningChair(b,c)
    place(b,c[4]-pi,c===chairs[3])
  }
}

export function drawing(parent){
  const root=group(parent,'Drawing room and dining bay',0,mainY)
  const b=bench(root),r=seed(4113)
  chesterfield(b,sofa,3)
  chesterfield(b,chair,1)
  lowTable(b,r)
  table(b,r)
  b.end()
  for(const o of root.children)if(o.material===glass)o.castShadow=false
  return root
}
