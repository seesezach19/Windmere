import * as T from 'three'
import {foil,ice,night,teal,star,thread,spark} from './enamel.js'
import {minerals} from './mineral.js'
import {swatch,walnut,mahogany,parchment,leather} from './timber.js'
import {bronze as hammered} from './finishes.js'
import {bench,group,grid,m,pi,half,tau,sin,cos,vec,seed} from './studio.js'

// Design units match the drive. The walk controller converts these to metres.
export const deckY=1.22, heartY=2.703, bearing=.365, bays=10, wall=2.94
const step=tau/bays, corner=wall/cos(step/2)
const flat=[half,0,0]
const at=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const metal=(name,color,metalness,roughness,extra)=>new T.MeshStandardMaterial({name,color,metalness,roughness,...extra})
const cobalt=metal('Midnight enamel',0x16213c,.41,.305,{map:m.ashlar.map})
const bronze=metal('Burnished fittings',0xb37746,.61,.44,hammered)
const dark=metal('Blued cast iron',0x313033,.51,.484,hammered)
const flag=metal('Polished basalt',0x41415e,.31,.232,{map:m.ashlar.map})
const sky=metal('Smoked blue glazing',0x589acb,.27,.135,{transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide})
const oilerGlass=sky.clone()
oilerGlass.name='Oiler glass'
const glow=metal('Sapphire light',0x80c3d3,.13,.135,{emissive:0x299bef,emissiveIntensity:1.27})
const fire=metal('Lantern flame',0xffcc63,.06,.23,{emissive:0xff971f,emissiveIntensity:1.39})
const amber=metal('Honey coloured machine oil',0xbf6614,.17,.21,{emissive:0x884b05,emissiveIntensity:.42})
// Enamel pressure plates, read from inside the engine room. Engraved
// minor marks and Roman indices sit below a separate moving-depth pointer.
const numerals=['I','II','III','IV','V','VI','VII','VIII','IX']
const dialFace=metal('Ivory pressure scale',0xffffff,.13,.39,{map:swatch('Calibrated ivory',320,320,(u,v,rng)=>{
  const x=2*u-1,y=2*v-1,a=Math.atan2(x,y),r=Math.hypot(x,y)
  const ink=a>1.62?[139,26,20]:[54,29,18]
  const t=a/.542,k=Math.round(t)
  if(r>.932||Math.abs(r-.743)<.007||Math.abs(r-.315)<.008)return [168,109,53]
  if(Math.abs(t)<4.01&&r>.836&&Math.abs(t*10-Math.round(t*10))<.084)return ink
  if(Math.abs(k)<=4&&r>.405&&r<.681){
    const word=numerals[k+4],q=(t-k)*1.92+word.length/2
    const j=Math.floor(q),w=Math.abs(q-j-.5)
    const h=(r-.405)/.276
    if(j>=0&&j<word.length){
      if(word[j]==='I'?w<.122||h<.072||h>.928:
        Math.abs(w-.383*(word[j]==='V'?h:Math.abs(2*h-1)))<.102)return ink
    }
  }
  const age=245-29*r**6+15*(rng()-.5)
  return [age+12,age-6,age-29]
})})

function rotunda(room){
  const b=bench(group(room,'Compass pavement and keel'))
  // The taper brings the room back to the old lower bearing.
  for(const [y,r,top,h,f] of [
    [.685,.61,.94,.16,m.brass],[.774,1.01,1.83,.13,dark],[.864,1.85,2.58,.108,bronze],
    [.969,2.58,3.168,.147,cobalt],[1.046,3.18,3.18,.059,m.gold],
    [1.119,3.151,3.151,.11,dark],[1.178,3.132,3.132,.084,flag]]){
    b.drum(f,0,y,0,r,h,top,60)
  }
  for(let i=0;i<20;i++){
    const a=bearing+i*pi/10
    b.line(bronze,[at(a,.787,.671),at(a,1.88,.823),at(a,2.58,.877),at(a,3.145,1.042)],.042,9)
    b.ball(m.gold,...at(a,3.151,1.116),.039)
  }
  // Chamfered ring tiles with a compass rose inlaid between the two brass tracks.
  const rng=seed(147)
  for(const [r,R,n] of [[1.21,1.47,40],[1.48,2.334,30],[2.354,2.62,40],[2.64,3.049,30]]){
    for(let i=0;i<n;i++){
      const a=tau*i/n+bearing,k=pi/n-.002
      const points=[[a-k,r],[a-k,R],[a,R],[a+k,R],[a+k,r],[a,r]].map(([u,v])=>[v*sin(u),-v*cos(u)])
      b.solid((r<1.46||r===2.354)?cobalt:rng()>.24?flag:dark,points,.019,0,deckY-.014,0,[-half,0,0])
    }
  }
  for(const r of [1.25,1.447,1.49,2.31,2.35,2.598,2.65,2.824]){
    b.ring(r===1.25||r===2.35?m.gold:bronze,0,deckY+.003,0,r,.012,flat,100)
  }
  for(let i=0;i<100;i++){
    const a=bearing+i*tau/100
    b.local(0,deckY+.009,0,a)
    for(const z of [1.34,2.47]){
      if(i%5)b.box(bronze,0,0,z,.011,.01,i%2?.078:.052)
      else b.box(i%10?m.gold:teal,0,0,z,.063,.011,.063,[0,pi/4,0])
    }
    if(i%5)continue
    const tip=i%10?1.922:2.259
    for(const d of [-1,1]){
      b.solid(d===1?m.gold:bronze,[[0,-1.499],[d*.106,-1.587],[0,-tip]],.008,0,-.002,0,[-half,0,0])
    }
    b.line(bronze,[[-.294,0,1.48],[-.182,0,1.589],[0,0,tip+.041],[.182,0,1.589],[.294,0,1.48]],.009,12)
  }
  b.local()
  for(const r of [1.415,2.291,2.663])b.ring(foil,0,deckY+.011,0,r,.005,flat,128,5)
  for(let i=0;i<40;i++){
    b.local(0,deckY+.013,0,bearing+i*tau/40)
    b.box(bronze,0,0,2.469,.005,.003,i%2?.102:.334)
    if(i%2)b.rod(foil,[0,0,1.492],[0,0,2.294],.004)
    if(i%4===0)b.box(teal,0,0,2.466,.044,.004,.044,[0,pi/4,0])
  }
  b.end()
}

function lantern(b,x,y,z){
  b.drum(fire,x,y,z,.069,.263,.079,8)
  for(const s of [-1,1]){
    b.drum(m.gold,x,y+s*.136,z,.099,.027,.099,8)
    b.drum(dark,x,y+s*.187,z,s>0?.118:.038,.082,s>0?.038:.106,8)
    b.ball(bronze,x,y+s*.229,z,.041)
  }
  for(let i=0;i<5;i++)b.drum(bronze,x+.075*sin(i*tau/5),y,z+.075*cos(i*tau/5),.007,.26,.007,5)
  for(const s of [-1,1])b.ring(m.gold,x,y+s*.087,z,.079,.004,flat,16,4)
}

function windowBay(b){
  // A single continuous pane behind the bronze tracery closes each opening.
  b.put(sky,grid(1,1,(u,v)=>[(u-.5)*1.915,1.48+v*2,0]))
  for(const s of [-1,1]){
    const arch=[[s*.846,1.49,0],[s*.845,2.655,0],[s*.783,2.958,0],
      [s*.531,3.177,0],[s*.245,3.315,0],[0,3.48,0]]
    b.line(dark,arch,.072,20,8)
    for(const d of [-1,1]){
      b.line(m.gold,arch.map(([x,y])=>[x,y,d*.066]),.015,20)
    }
    b.line(bronze,[[s*.842,2.71,0],[s*.63,3.002,0],[s*.444,3.083,0],[s*.399,3.246,0]],.026,9)
    b.line(m.brass,[[s*.544,1.531,0],[s*.548,2.472,0],[s*.603,2.794,0],[s*.833,2.93,0]],.019,12)
    b.ring(m.gold,s*.674,3.221,0,.11,.022,undefined,16)
    b.ball(m.jewel,s*.674,3.221,0,.056,.074,.043)
    b.box(bronze,s*.713,1.871,0,.245,.245,.023,[0,0,pi/4])
    b.box(cobalt,s*.713,1.871,0,.179,.179,.028,[0,0,pi/4])
  }
  b.box(m.brass,0,1.738,0,1.792,.034,.054)
  b.box(m.gold,0,1.759,0,1.815,.009,.057)
}

function wheel(b,x,y,z,r,spokes){
  b.ring(bronze,x,y,z,r,.031,undefined,36)
  b.ring(m.gold,x,y,z-.023,r,.009,undefined,36)
  b.drum(dark,x,y,z,r*.31,.137,r*.31,12,flat)
  b.ball(m.gold,x,y,z-.086,r*.21,r*.21,.048)
  for(let i=0;i<spokes;i++){
    const a=i*tau/spokes+.16
    b.rod(bronze,[x,y,z],[x+r*sin(a),y+r*cos(a),z],.029,.019)
    b.box(m.gold,x+r*sin(a),y+r*cos(a),z,.056,.071,.062,[0,0,-a])
  }
}

function escapement(b,x,y,r,phase){
  const z=-.181
  b.ring(m.brass,x,y,z,r,.014,undefined,24,5)
  b.ring(m.gold,x,y,z-.012,r-.006,.004,undefined,24,4)
  b.drum(dark,x,y,z,.038,.099,.038,12,flat)
  b.ball(m.gold,x,y,z-.056,.021)
  for(let i=0;i<20;i++){
    const a=phase+tau*i/20
    b.box(bronze,x+(r+.012)*sin(a),y+(r+.012)*cos(a),z,.021,.029,.026,[0,0,-a])
    if(i%4===0)b.rod(m.gold,[x,y,z],[x+r*sin(a),y+r*cos(a),z],.011,.008,5)
  }
}

// The spare pinion and brake wheel on the bench share the tooth counts
// of the flour mill. The smaller one is part-way through a refit.
function spare(b,x,y,z,r,n){
  b.ring(dark,x,y,z,r,.014,undefined,n)
  b.ring(bronze,x,y,z+.012,r,.007,undefined,n)
  b.ring(m.brass,x,y,z,r*.226,.014,undefined,16)
  for(let i=0;i<n;i++){
    const a=i*tau/n
    b.box(bronze,x+(r+.016)*sin(a),y+(r+.016)*cos(a),z,.023,.029,.027,[0,0,-a])
    if(i%(n/6)===0){
      b.rod(m.brass,[x+r*.226*sin(a),y+r*.226*cos(a),z],[x+r*sin(a),y+r*cos(a),z],.012,.008,6)
    }
  }
  b.drum(dark,x,y,z-.052,.013,.144,.013,8,flat)
  b.ball(m.copper,x,y,z+.031,.018)
}

// A glass reservoir and a copper pump can share a shallow keeper's tray.
function oiler(b,x,y,z,fill){
  const r=.064
  b.drum(bronze,x,y+.014,z,r+.012,.028,r+.012,16)
  b.drum(amber,x,y+.022+fill/2,z,r-.006,fill,r-.006,16)
  b.drum(oilerGlass,x,y+.111,z,r,.178,r,16)
  for(const d of [-1,1])b.drum(m.brass,x+d*r,y+.118,z,.008,.186,.008,6)
  b.drum(m.copper,x,y+.213,z,.077,.054,.027,16)
  b.drum(bronze,x,y+.245,z,.029,.033,.029,12)
  b.line(bronze,[[x,y+.241,z],[x-.031,y+.302,z],[x-.152,y+.359,z],[x-.186,y+.392,z]],.011,12)
  b.rod(m.brass,[x-.166,y+.366,z],[x-.195,y+.4,z],.015,.007)
  b.line(m.copper,[[x+.061,y+.182,z],[x+.113,y+.18,z],[x+.127,y+.099,z],[x+.059,y+.037,z]],.013,10)
}

function benchBay(b,a){
  b.local(...at(a,wall,0),a+pi)
  // Slatted oak tool board over the original bolted iron inspection hatch.
  for(let i=-4;i<=4;i++)b.box(i%3?walnut:mahogany,i*.157,2.347,.133,.153,1.308,.059)
  for(const s of [-1,1]){
    b.box(dark,s*.69,2.375,.165,.042,1.29,.039)
    for(const y of [1.781,2.398,2.968])b.ball(bronze,s*.69,y,.191,.016)
  }
  for(const y of [2.795,2.043])b.box(bronze,0,y,.189,1.374,.033,.024)
  b.box(walnut,0,1.659,.191,1.399,.231,.193)
  b.box(mahogany,0,1.797,.202,1.474,.067,.313)
  b.box(m.brass,0,1.808,.358,1.481,.012,.014)
  for(let i=-1;i<=1;i++){
    b.box(mahogany,i*.456,1.668,.289,.447,.167,.027)
    b.box(bronze,i*.456,1.693,.31,.148,.075,.018)
    b.box(parchment,i*.456,1.693,.322,.12,.046,.008)
    b.line(m.brass,[[i*.456-.075,1.646,.301],[i*.456-.061,1.627,.339],
      [i*.456+.061,1.627,.339],[i*.456+.075,1.646,.301]],.009,9)
  }
  spare(b,.336,2.523,.227,.201,24)
  spare(b,.503,2.191,.227,.096,12)
  // Ring spanners hung in size order, with a bare hook between the largest.
  for(let j=0;j<5;j++){
    const x=-.558+.143*j
    b.rod(bronze,[x,2.795,.172],[x,2.808,.278],.012)
    if(j===3)continue
    const y=2.443-j*.055
    b.ring(m.steel,x,2.772,.23,.041,.016,undefined,12)
    b.rod(m.steel,[x,2.734,.23],[x,y,.23],.018,.023,7)
    b.rod(leather,[x,2.672,.23],[x,y+.048,.23],.024,.028,8)
    b.line(m.steel,[[x-.057,y-.07,.23],[x-.05,y-.014,.23],[x,y,.23],
      [x+.049,y-.015,.23],[x+.053,y-.07,.23]],.021,9,6)
  }
  oiler(b,-.494,1.83,.247,.094)
  // Low wooden parts bin, loose washers, and the missing spanner.
  b.box(walnut,.412,1.847,.265,.435,.033,.181)
  for(const d of [-1,1]){
    b.box(mahogany,.412,1.872,.265+d*.089,.439,.064,.018)
    b.box(mahogany,.412+d*.216,1.872,.265,.019,.064,.181)
  }
  for(let i=0;i<7;i++)for(let j=0;j<=i%3;j++){
    b.ring(i%2?m.copper:m.brass,.247+.054*i,1.875+.019*j,.261+.032*sin(3*i),.018,.009,flat,10)
  }
  b.ring(dark,-.261,1.853,.283,.038,.013,flat,12)
  b.rod(m.steel,[-.221,1.857,.277],[.147,1.857,.234],.016)
  b.rod(leather,[-.193,1.857,.273],[.067,1.857,.243],.024)
  b.line(dark,[[.163,1.86,.199],[.103,1.86,.229],[.134,1.86,.275],[.178,1.86,.28]],.015,9)
  b.box(walnut,0,3.006,.211,1.476,.072,.251)
  b.box(fire,0,2.968,.27,1.219,.024,.049)
}

function bulkhead(b,j,room,pointers){
  b.box(cobalt,0,2.489,0,1.94,2.03,.124)
  for(const d of [-1,1]){
    // Recessed exterior service panels and a boss at the end of each shaft.
    b.box(dark,0,2.423,d*.078,1.54,1.601,.046)
    b.box(teal,0,2.416,d*.108,1.343,1.451,.038)
    for(const k of [-1,1]){
      b.line(bronze,[[k*.739,1.637,d*.12],[k*.741,2.72,d*.12],[k*.664,3.001,d*.12],[0,3.316,d*.12]],.049,13)
    }
  }
  b.drum(m.brass,0,2.479,.142,.548,.074,.531,36,flat)
  b.drum(dark,0,2.479,.191,.465,.061,.465,36,flat)
  wheel(b,0,2.479,.237,.385,8)
  b.ball(m.jewel,0,2.479,.32,.094)
  const angle=bearing+step*j
  if(j===7){
    benchBay(b,angle)
    return
  }
  // Paired copper manifolds, ivory pressure dials and a stop wheel.
  const s=j%2?1:-1
  for(let i=0;i<4;i++){
    const x=s*(.102+.148*i)
    b.drum(i%2?bronze:m.copper,x,2.46,-.203,.063,1.711,.063,12)
    for(const y of [1.734,2.239+i*.087,3.101]){
      b.drum(dark,x,y,-.203,.078,.065,.078,12)
      b.drum(m.gold,x,y+.031,-.203,.079,.011,.079,12)
    }
    if(i===1||i===3){
      const y=i===1?2.721:2.063
      b.drum(teal,x,y,-.203,.071,.252,.071,12)
      for(const d of [-1,1])b.drum(m.gold,x,y+d*.138,-.203,.078,.023,.078,12)
      const level=.07+.118*(.5+.5*sin(j*4+i))
      b.box(dark,x,y,-.273,.055,.222,.008)
      b.box(amber,x,y-.104+level*.5,-.278,.038,level,.009)
      b.box(m.pearl,x-.011,y,-.283,.004,.192,.003)
      for(let n=-3;n<=3;n++)b.box(foil,x+.023,y+.026*n,-.275,n%2?.018:.031,.006,.006)
    }
    // Old canvas lagging repaired with copper wire. Unequal wraps,
    // leaving the inspection glasses and union collars visible.
    if(i===2||i===0&&j%2){
      const y=i===2?2.532:1.78, turns=i===2?9:6
      for(let k=0;k<turns;k++){
        b.drum(k%4===0?m.ash:parchment,x,y+k*.052,-.203,.073,.064,.076,12,[.17,0,.097])
      }
      for(const h of [y,y+(turns-1)*.052])b.ring(dark,x,h,-.203,.077,.009,flat,12)
    }
  }
  const x=-.348*s,y=2.695
  b.drum(m.brass,x,y,-.19,.286,.154,.286,36,flat)
  b.drum(m.pearl,x,y,-.273,.241,.02,.241,36,flat)
  b.ring(m.gold,x,y,-.267,.256,.02)
  b.put(dialFace,new T.CircleGeometry(.241,48),x,y,-.284,[0,pi,0])
  for(let i=0;i<12;i++){
    const a=tau*i/12
    b.ball(m.gold,x+.275*sin(a),y+.275*cos(a),-.268,.009,.009,.008,6)
  }
  for(let i=-8;i<=8;i++){
    const a=i*.271
    b.box(i<-5?m.copper:dark,x+.204*sin(a),y+.204*cos(a),-.289,.008,i%2?.024:.045,.011,[0,0,-a])
  }
  const pivot=group(room,'Pressure dial '+j,...at(angle,wall,y),angle)
  const hand=group(pivot,'Gauge needle',x,0,-.302)
  const pointer=bench(hand)
  pointer.rod(dark,[0,-.064,0],[0,.174,0],.015,.004)
  pointer.ball(dark,0,-.057,0,.019)
  pointer.end()
  pointers.push({hand,j})
  b.ball(bronze,x,y,-.308,.033)
  escapement(b,x+s*.193,2.326,.104,.073)
  escapement(b,x-s*.012,2.315,.067,.206)
  wheel(b,x,1.977,-.252,.223,6)
}

function enclosure(room,pointers){
  const b=bench(group(room,'Arcades and pressure gauges'))
  for(let i=0;i<bays;i++){
    const a=bearing+i*step,post=a+step/2
    b.local(...at(a,wall,0),a)
    for(const [y,h,d,f] of [[1.366,.338,.232,cobalt],[1.269,.077,.329,bronze],
      [1.494,.089,.292,m.brass],[1.547,.033,.322,m.gold],[3.533,.242,.256,dark],
      [3.433,.073,.282,m.brass],[3.609,.098,.293,bronze]]){
      b.box(f,0,y,0,2.015,h,d)
    }
    for(const d of [-1,1])for(let k=-3;k<=3;k++){
      b.box(m.brass,k*.236,1.381,d*.122,.086,.086,.024,[0,0,pi/4])
    }
    if([0,1,4,6,9].includes(i))windowBay(b)
    else bulkhead(b,i,room,pointers)
    b.local(...at(post,corner,0),post)
    b.drum(dark,0,2.433,0,.177,2.428,.139,12)
    for(const x of [-.125,.125]){
      b.drum(bronze,x,2.403,-.117,.041,2.05,.046,8)
    }
    for(const [y,r,h,f] of [[1.39,.234,.312,bronze],[1.576,.197,.059,m.gold],[1.667,.18,.092,m.brass],
      [2.923,.18,.063,m.gold],[3.064,.187,.16,bronze],[3.24,.219,.122,m.gold],[3.406,.253,.192,m.brass]]){
      b.drum(f,0,y,0,r,h,r,10)
    }
    b.box(m.gold,0,2.311,.164,.032,1.398,.029)
    b.line(bronze,[[0,1.069,.008],[0,1.65,.169],[0,2.854,.163],[0,3.477,.304],[0,3.768,.51]],.069,14,8)
    b.box(m.brass,0,2.733,-.151,.151,.073,.372)
    b.rod(m.gold,[0,2.769,-.321],[0,2.578,-.321],.019)
    lantern(b,0,2.384,-.321)
  }
  b.end()

  const v=bench(group(room,'Ribbed star vault'))
  // Inward-facing continuous vault, sealed to the ten-sided cornice.
  const vault=(a,t)=>at(a,3.128-2.493*t,3.579+.731*(1-(1-t)**2))
  const lining=grid(80,9,(u,t)=>vault(-u*tau,t))
  const {position,uv}=lining.attributes
  for(let k=0;k<uv.count;k++)uv.setXY(k,.5+position.getX(k)/6.31,.5+position.getZ(k)/6.31)
  v.put(night,lining)
  v.drum(dark,0,4.313,0,.761,.13,.761,40)
  for(let i=0;i<bays;i++){
    const a=bearing+(i+.5)*step
    const rib=[0,.12,.25,.43,.67,.89,1].map(t=>vault(a,t))
    v.line(bronze,rib,.068,16,8)
    v.line(m.gold,rib.map(([x,y,z])=>[x,y-.054,z]),.017,16)
    for(const d of [-1,1]){
      const arc=[0,.1,.21,.32,.46,.59].map(t=>vault(a+d*step*t*.85,t))
      v.line(m.brass,arc,.029,10)
    }
    v.ball(m.light,...vault(a+step/2,.586),.083)
    const center=a+step/2
    const chart=(angle,r)=>vault(center+r*cos(angle)/2.235,.36+r*sin(angle)/2.493)
    for(const r of [.227,.257])thread(v,foil,t=>{
      const [x,y,z]=chart(t*tau,r)
      return [x,y-.022,z]
    },.004,32)
    const [x,y,z]=chart(0,0)
    for(let j=0;j<12;j++){
      const [u,h,w]=chart(j*tau/12,j%3?.123:.217)
      v.rod(foil,[x,y-.026,z],[u,h-.026,w],.019,.001,4)
    }
    spark(v,foil,x,y-.035,z,.027)
  }
  for(const t of [.16,.58,.89]){
    const [,y,r]=vault(0,t)
    v.ring(m.gold,0,y-.018,0,r,.029,flat,64)
  }
  // An outer, load-bearing skirt. Its faces stop well above the glazed bays.
  v.put(dark,grid(60,5,(u,t)=>at(u*tau,3.188-t*.762,3.631+t*.801)))
  // Telescoping collar overlaps the fixed transmission through the whole gait.
  v.drum(dark,0,5.123,0,2.439,1.494,2.298,60)
  for(const y of [4.43,4.56,4.69,4.82,4.95,5.08,5.21,5.34]){
    v.ring(bronze,0,y,0,2.445-(y-4.43)*.083,.048,flat,60)
  }
  for(const [y,r,f] of [[3.648,3.162,m.gold],[3.771,3.057,bronze],[4.197,2.641,bronze]]){
    v.ring(f,0,y,0,r,.051,flat,60)
  }
  v.end()
}

function pedestal(room){
  const b=bench(group(room,'Armillary cradle'))
  for(const [y,rad,upper,h,f] of [
    [1.254,1.219,1.206,.078,bronze],[1.315,1.115,1.077,.074,dark],
    [1.362,1.048,.96,.045,m.gold],[1.421,.962,.749,.094,cobalt],
    [1.492,.842,.847,.055,bronze],[1.538,.763,.614,.061,cobalt],
    [1.581,.53,.51,.046,glow],[1.635,.473,.297,.07,m.brass],
    [4.237,.841,.917,.131,bronze],[4.114,.732,.801,.122,dark],
    [4.016,.531,.711,.099,m.gold],[3.949,.422,.624,.059,cobalt],[3.902,.31,.368,.043,glow]]){
    b.drum(f,0,y,0,rad,h,upper,48)
  }
  for(const [r,y,f,tube] of [[1.159,1.304,m.gold,.014],[.922,1.412,m.brass,.021],
    [.784,1.535,m.gold,.019],[.625,1.579,glow,.013],[.31,1.672,glow,.023],
    [.762,4.133,m.gold,.032],[.452,3.937,glow,.012]]){
    b.ring(f,0,y,0,r,tube,flat,56)
  }
  for(let i=0;i<30;i++){
    b.local(0,0,0,bearing+i*tau/30)
    b.box(i%3?bronze:m.gold,0,1.434,.866,.055,.063,.213,[.44,0,0])
    b.ball(i%3?m.gold:m.jewel,0,1.311,1.118,.029)
    b.box(bronze,0,4.124,.761,.055,.178,.062)
    b.box(foil,0,1.457,.857,.041,.041,.009,[.44,0,pi/4])
    for(const s of [-1,1]){
      thread(b,m.gold,t=>[s*(.086*t+.033*sin(t*pi)),1.542+.019*sin(t*tau),.727-.009*t],.0035,8)
    }
    if(i%3)continue
    b.line(bronze,[[0,1.327,1.077],[0,1.541,.884],[0,1.66,.807],[0,1.823,.832]],.043,10,7)
    b.drum(m.gold,0,1.864,.832,.064,.163,.007,7)
    b.ball(m.jewel,0,1.796,.832,.044)
  }
  b.local()
  b.ring(bronze,0,heartY,0,1.174,.053,[0,bearing,0],72,8)
  b.ring(m.gold,0,heartY,0,1.11,.014,[0,bearing,0],72)
  for(let i=0;i<48;i++){
    const a=i*tau/48
    b.local(0,heartY,0,bearing)
    const x=1.174*cos(a),y=1.174*sin(a)
    if(i%4) b.drum(m.gold,x,y,0,.021,.122,.021,8,flat)
    else {
      b.drum(m.gold,x,y,0,.071,.112,.071,10,flat)
      for(const z of [-.059,.059])b.ball(teal,x,y,z,.042,.042,.026)
    }
  }
  b.end()
}

function sapphire(room){
  const turn=minerals(room,heartY)
  const orbit=group(room,'Counter-rotating meridians',0,heartY,0)
  const g=bench(orbit)
  const zodiac=group(orbit,'Gilded zodiac',0,0,0,bearing)
  zodiac.rotation.order='YXZ'
  zodiac.rotation.z=.329
  zodiac.rotation.x=.083
  const belt=group(zodiac,'The hour band')
  const band=bench(belt)
  band.put(cobalt,new T.CylinderGeometry(.967,.967,.141,96,1,true))
  for(const y of [-.075,.075,-.061,.061])band.ring(foil,0,y,0,.97,.007,flat,96)
  for(let j=0;j<64;j++){
    band.local(0,0,0,j*tau/64)
    if(j%4===0){
      star(band,foil,0,0,.97,.054,8)
      band.ball(foil,0,0,.977,.009)
    }else{
      band.box(foil,0,0,.97,.03,.03,.009,[0,0,pi/4])
      for(const s of [-1,1])band.box(foil,s*.036,0,.97,.004,.069,.004,[0,0,s*.24])
    }
  }
  band.end()
  const tilt=[1.323,0,-.569,'ZXY']
  g.ring(m.gold,0,0,0,1.031,.018,tilt,84)
  g.ring(ice,0,0,0,.998,.005,tilt,84)
  const rotation=new T.Euler(...tilt)
  for(let i=0;i<18;i++){
    const a=i*tau/18
    const p=vec(1.031*cos(a),1.031*sin(a),0).applyEuler(rotation)
    spark(g,i%3?foil:ice,p.x,p.y,p.z,.023)
  }
  g.end()
  return cycle=>{
    turn(tau*cycle)
    orbit.rotation.y=.212*sin(tau*cycle)
    belt.rotation.y=tau*cycle
  }
}

export function chamber(root){
  const room=group(root,'Crystal chamber')
  rotunda(room)
  const pointers=[]
  enclosure(room,pointers)
  pedestal(room)
  const turn=sapphire(room)
  return cycle=>{
    turn(cycle)
    const t=tau*cycle
    for(const {hand,j} of pointers){
      hand.rotation.z=-sin(12*j)+.081*sin(t*6+j)+.033*cos(t*12+j)
    }
  }
}
