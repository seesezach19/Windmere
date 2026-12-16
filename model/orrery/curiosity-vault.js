import * as T from 'three'
import {bench,group,m,grid,seed,vec,pi,tau,half,sin,cos} from '../../keep/studio.js'
import {flat,finish,foil,teal,peacock,velvet,star,bright,moon,night,armillary,crescent,ice} from '../../keep/enamel.js'
import {swatch,walnut,mahogany,leather,parchment} from '../../keep/timber.js'
import {folio,deskBooks} from '../../keep/library.js'
import {block} from './plan.js'
import {sides,rug,glass} from './joinery.js'
import {lapis} from './runners.js'
import {loftFinery,writingCorner,cabinetStories,tinyDrawer} from './moth-house.js'

// The nocturnal collection. The moon moth folds its forewings independently
// of the trailing pair. Both pairs use the same pigment atlas as the pinned
// specimens in the two glass cases, so no cutout planes or alpha sorting.
const {hypot,abs,exp,pow}=Math
function scales(){
  const map=swatch('Gossamer • scales and ocelli',512,512,(u,v,rng)=>{
    const lower=v<.5
    v=lower?v*2:v*2-1
    const grain=18*(rng()-.5)+5*cos(530*u+3*sin(71*v))+3*sin(780*v)
    const vein=v*8+.312*u+.12*sin(13*u+v)+.78*(1-u)*(v-.5)
    const scallop=.843+.029*sin(vein*tau)
    const ring=hypot((u-(lower?.565:.61))*(lower?1.19:1.59),v-(lower?.44:.584))
    const rim=Math.min(1-u,v*.51,(1-v)*.51)
    const spot=hypot((u-.924)*2.7,(vein%1)-.5)
    const k=(.48+.55*sin(u*pi))*(1-.35*pow(1-v,2))
    let rgb=lower?[48*k,168*k,167*k]:[128*k,226*k,195*k]
    if(abs(sin(pi*vein))<.09)rgb=lower?[25,99,111]:[72,138,126]
    if(u>scallop)rgb=[24,75,93]
    if(abs(u-scallop)<.012||spot<.095)rgb=[246,207,125]
    if(ring<.147)rgb=[48,43,61]
    if(ring<.126)rgb=[248,180,79]
    if(ring<.093)rgb=[122,54,54]
    if(ring<.067)rgb=[14,32,53]
    if(ring<.031)rgb=[241,248,200]
    if(rim<.028)rgb=rim<.009?[161,92,44]:[255,220,144]
    return rgb.map(c=>c+grain)
  })
  return finish('Moon moth • iridescent silk',0xfffaff,.13,.41,
    {map,side:T.DoubleSide,emissive:0xb2fff1,emissiveMap:map,emissiveIntensity:.46})
}

function wing(side,hind,pinned=false){
  const geo=grid(pinned?16:32,pinned?8:14,(u,v)=>{
    const w=pow(Math.max(0,sin(u*pi)),.68)
    const y=hind?-.02-.21*u-.77*u**4+.59*w*(v-.62)*(1-.88*u**5):.086+.603*u**1.57+.731*w*(v-.55)
    const x=hind?.06+.552*u+.262*w+.318*w*(v-.5)-.12*sin(u*pi*2):.043+1.02*u+.114*w*(v-.5)
    return [side*x,y,(hind?-.034:.015)+.094*w-.17*u*u+.027*sin(pi*8*v)*u*u]
  })
  const uv=geo.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,.004+.992*uv.getX(j),(hind?0:.5)+.004+.492*uv.getY(j))
  return geo
}

function moth(root,wings){
  const body=bench(root),pins=[]
  body.ball(m.pearl,0,.073,0,.092,.167,.083,14)
  body.ball(foil,0,.217,0,.069,.062,.062,12)
  for(let j=0;j<9;j++){
    const r=.07-.004*j
    body.ball(j%3?m.pearl:foil,0,-.071-.041*j,-.002*j,r,.054,r,10)
  }
  for(const s of sides){
    body.ball(teal,s*.047,.23,.033,.028)
    const feeler=u=>[s*(.039+.232*u**1.36),.243+.263*sin(1.71*u),.038+.031*u]
    body.line(foil,[0,.22,.53,.76,1].map(feeler),.008)
    for(let i=1;i<12;i++){
      const t=i/12,[x,y,z]=feeler(t)
      body.rod(m.pearl,[x,y,z],[x+s*(.024+.047*sin(pi*t)),y+.028,z],.006,.002,5)
    }
    for(const pair of wings.filter(p=>p.s===s)){
      const pin=new T.Mesh(pair.geo,pair.mat)
      pin.name=pair.hind?'Silk streamers':'Luna forewing'
      pin.receiveShadow=true
      root.add(pin)
      pins.push({...pair,pin})
    }
  }
  body.end()
  return time=>{
    const slow=sin(1.52*time)
    root.position.y=2.51+.053*slow
    root.rotation.z=.052*sin(time*.83)
    for(const {pin,s,hind} of pins){
      const t=1.52*time-(hind?.47:0)
      pin.rotation.y=-s*(.29+.154*sin(t)+.037*sin(3*t))*(hind?.63:1)
      pin.rotation.z=s*(hind?.029:.061)*sin(t-.7)
    }
  }
}

// One circular cabinet, aligned to the view from the bottom of the loft
// stair. The face sits behind the moving wings. The back is also finished
// because the passage is open on all sides.
function nocturne(root,b,wings){
  const X=16.32,Z=.38,A=-1.21
  const axis=group(root,'Nocturne • moon dial',X,0,Z,A)
  b.local(X,0,Z,A)
  rug(b,lapis,0,0,0,4.56,4.3)
  for(const [y,r,h,top,f] of [
    [.079,1.174,.125,1.157,walnut],[.149,1.155,.037,1.114,foil],[.211,1.114,.096,1.024,mahogany],
    [.29,1.024,.086,.934,m.brass],[.563,.924,.485,.825,teal],[.842,.841,.084,.951,walnut],
    [.931,.939,.102,1.067,mahogany],[1.028,1.065,.111,1.065,walnut],[1.091,1.04,.024,1.04,velvet]
  ])b.drum(f,0,y,0,r,h,top,48)
  for(const [y,r] of [[.227,1.055],[.34,.92],[.806,.838],[.971,1.056],[1.074,1.065],[1.105,.814]])
    b.ring(foil,0,y,0,r,.017,flat,48)
  for(let i=0;i<32;i++){
    const a=i*tau/32
    b.rod(m.brass,[.931*sin(a),.335,.931*cos(a)],[.836*sin(a),.818,.836*cos(a)],.013,.011,6)
    if(i%2===0)b.ball(foil,.899*sin(a),.564,.899*cos(a),.035,.087,.035,7)
  }
  // The orb is recessed into a spun walnut housing. Gold tick marks, an
  // ecliptic and scattered pinholes follow the edge of the enameled chart.
  const Y=2.445
  b.drum(walnut,0,Y,-.255,1.346,.177,1.346,80,flat)
  for(const s of sides){
    b.put(night,new T.CircleGeometry(1.285,72),0,Y,-.255+s*.094,[0,s<0?pi:0,0])
    for(const [r,w,f] of [[1.342,.026,m.brass],[1.273,.035,foil],[1.137,.012,moon],[1.098,.006,foil]])
      b.ring(f,0,Y,-.255+s*.103,r,w,undefined,72)
    for(let i=0;i<96;i++){
      const a=i*tau/96,R=1.202
      b.box(i%8?foil:bright,R*sin(a),Y+R*cos(a),-.255+s*.105,.014,i%8?.048:.109,.013,[0,0,-a])
    }
    const bracket=[[.744,1.092,-.204],[1.116,1.303,-.204],[1.39,1.751,-.204],[1.416,Y,-.204]]
      .map(([x,y,z])=>[s*x,y,z])
    b.line(walnut,bracket,.074,26,9)
    b.line(foil,bracket.map(([x,y,z])=>[x,y,z+.067]),.021,24)
    b.rod(foil,[s*1.262,Y,-.232],[s*1.532,Y,-.232],.074,.057,12)
    b.ball(m.brass,s*1.42,Y,-.218,.113)
    b.ball(moon,s*1.42,Y,-.131,.064)
  }
  const random=seed(312)
  for(let i=0;i<76;i++){
    const a=random()*tau,r=.33+.739*random()
    if(i%7===0)star(b,moon,r*sin(a),Y+r*cos(a),-.142,.041,4)
    else b.ball(i%2?moon:foil,r*sin(a),Y+r*cos(a),-.144,.004+.011*random(),undefined,undefined,5)
  }
  crescent(b,moon,0,Y+.826,-.137,.195,-half)
  star(b,bright,0,Y+.865,-.11,.083)
  crescent(b,moon,0,Y,-.38,.635,.27)
  for(const h of [3.8,3.913])b.drum(foil,0,h,-.25,.114,.093,.081,12)
  b.ball(teal,0,3.869,-.25,.137)
  b.ball(moon,0,4.06,-.25,.083,.144,.083,12)
  // Four inscribed bars approximate a circular plinth in the walk solver.
  for(let j=0;j<4;j++)block(X,0,Z,2.16,.899,j*pi/4)
  block(X-.25*sin(A),0,Z-.25*cos(A),2.974,.272,A)
  b.local()
  const specimen=group(axis,'Moth of the dreaming hours',0,2.51,.125)
  return moth(specimen,wings)
}

function shell(b,x,h){
  // Raised growth bands wrap a logarithmic coil with a flared final lip.
  const tube=(u,v)=>{
    const a=pi*(4.36*u-.28),r=.293*exp(3.15*(u-1))
    const w=(.011+r*.601)*(1+.044*sin(157*u))
    return [x+(r+w*cos(v*tau))*cos(a),h+(r+w*cos(v*tau))*sin(a),w*sin(v*tau)]
  }
  b.put(m.pearl,grid(98,12,tube))
  for(let j=1;j<=21;j++){
    const u=.16+.04*j
    b.line(j===21?foil:m.copper,Array.from({length:13},(_,i)=>tube(u,i/12)),.003+.005*u,13,4)
  }
  b.drum(walnut,x,.965,0,.227,.053,.189,16)
  b.drum(foil,x,1.129,0,.055,.29,.042,9)
}

function curiosity(b,x,i,wings){
  // Individual collectibles sit on ledges inside the glazed arches.
  if(i===0){
    const y=1.657
    b.box(mahogany,x,y,-.179,.923,1.145,.065)
    b.box(parchment,x,y,-.132,.846,1.065,.041)
    for(const side of sides){
      b.box(foil,x+side*.425,y,-.106,.022,1.107,.027)
      b.box(foil,x,y+side*.539,-.106,.866,.021,.027)
    }
    for(const j of sides){
      const R=j>0?.294:.207
      for(const p of wings)b.put(p.mat,p.pinned,x,y+j*.232,-.038,undefined,vec(R,R,R))
      b.ball(foil,x,y+j*.232,-.028,.025,.11,.018)
    }
    for(const j of sides){
      const h=j>0?.222:.17
      b.drum(j>0?teal:leather,x+j*.247,.94+h/2,.108,.079,h,.077,10)
      b.drum(foil,x+j*.247,.966+h,.108,.074,.053,.04,10)
      b.ball(moon,x+j*.247,1.01+h,.108,.034)
    }
  }else if(i===1){
    armillary(b,x,1.56,.011,.302)
    b.drum(foil,x,1.085,0,.106,.276,.054,12)
    b.drum(walnut,x,.981,0,.201,.067,.19,16)
    b.ring(foil,x,1.024,0,.184,.016,flat,18)
    star(b,bright,x,2.133,-.172,.104)
  }else if(i===2){
    shell(b,x,1.488)
    for(let j=0;j<5;j++)star(b,foil,x+(j-2)*.154,2.159-.046*(j-2)**2,-.211,j===2?.103:.051)
  }else if(i===3){
    // An engraved copper moon globe with a slightly tilted axle.
    b.drum(walnut,x,1.014,0,.259,.147,.136,20)
    b.drum(foil,x,1.15,0,.071,.164,.05,12)
    b.ring(foil,x,1.602,0,.392,.022,undefined,36)
    b.rod(foil,[x-.202,1.207,0],[x+.202,1.997,0],.021)
    b.ball(moon,x,1.602,0,.271,.271,.271,28)
    for(const j of [-1,0,1])b.ring(m.brass,x,1.602+j*.14,0,j?.233:.272,.008,flat)
    for(const j of sides)b.ring(m.brass,x,1.602,0,.272,.007,[0,pi*j/6,0])
    for(const j of sides)star(b,bright,x+.26*j,2.121,-.188,.053)
  }else if(i===4){
    // One specimen, living crystal branches grown over a malachite root.
    b.drum(walnut,x,1.012,0,.321,.137,.281,18)
    b.ring(foil,x,1.075,0,.283,.018,flat,18)
    b.ball(teal,x,1.121,0,.257,.109,.174,10)
    const branch=(u,h,z,size,a,depth)=>{
      const U=u+.69*size*sin(a),H=h+size*cos(a)
      b.rod(m.copper,[u,h,z],[U,H,z],.107*size,.056*size,6)
      if(depth){
        branch(U,H,z+.019,size*.759,a-.593,depth-1)
        branch(U,H,z-.019,size*.881,a+.336,depth-1)
      }else b.ball(ice,U,H,z,.023,.048,.023,7,[0,0,-a])
    }
    branch(x,1.144,0,.308,.079,4)
    for(const j of sides)branch(x,1.154,.046*j,.222,j*.776,3)
  }else{
    // Porcelain vessels with gilt-edged shoulders and star stoppers.
    for(const j of [-1,0,1]){
      const U=x+j*.301,H=j?.555:.874,R=j?.122:.165
      b.drum(m.brass,U,.968,0,R,.049,.833*R,16)
      b.ball(j?teal:night,U,.938+H*.354,0,R,H*.346,R,17)
      b.drum(foil,U,.938+H*.727,0,R*.362,H*.249,R*.424,12)
      b.ring(foil,U,.938+H*.354,0,R,.009,flat,15)
      b.ball(moon,U,.938+H*.938,0,.049,.084,.049,9)
    }
    crescent(b,foil,x,2.197,0,.134,-half)
    star(b,moon,x,2.202,.024,.062)
  }
}

function cabinet(b,x,z,a,wings,first){
  b.local(x,0,z,a)
  const width=3.74,pitch=1.202
  for(const s of sides)for(const j of sides){
    b.drum(walnut,s*1.65,.113,j*.263,.082,.216,.117,10)
    b.drum(foil,s*1.65,.041,j*.263,.112,.052,.091,10)
  }
  b.box(m.ebony,0,.53,0,width,.712,.76)
  b.box(walnut,0,1.778,-.317,width,1.788,.142)
  for(const [y,w,d,h,f] of [[.161,width+.12,.892,.091,walnut],[.222,width+.04,.85,.024,foil],
    [.87,width+.111,.883,.084,mahogany],[.925,width+.13,.882,.031,foil],
    [2.639,width+.023,.82,.114,mahogany],[2.716,width+.148,.894,.062,foil],
    [2.779,width+.218,.923,.087,walnut]]){
    b.box(f,0,y,0,w,h,d)
  }
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const U=(i-2.5)*pitch/2,V=.329+j*.199
    const pull=j===2&&i===(first?2:4)?.216:j===1&&i===(first?4:1)?.092:0
    if(pull)tinyDrawer(b,U,V,pull)
    b.box(mahogany,U,V,.389+pull,.586,.187,.055)
    b.box(walnut,U,V,.42+pull,.534,.141,.023)
    b.box(m.brass,U,V,.44+pull,.229,.095,.018)
    b.box(parchment,U,V+.014,.451+pull,.176,.043,.008)
    b.ball(foil,U,V-.026,.459+pull,.024,.024,.024,6)
  }
  for(let i=0;i<4;i++){
    const U=(i-1.5)*pitch
    b.box(walnut,U,1.782,0,.105,1.71,.74)
    b.drum(mahogany,U,1.742,.369,.065,1.546,.055,9)
    for(const h of [1.059,2.083,2.413])b.drum(foil,U,h,.369,.088,.072,.081,10)
  }
  for(let i=0;i<3;i++){
    const U=(i-1)*pitch
    b.box(i===1?teal:velvet,U,1.771,-.237,1.09,1.662,.027)
    b.box(glass,U,1.76,.311,1.093,1.623,.015)
    const arc=Array.from({length:23},(_,j)=>[U+.572*cos(j*pi/22),2.082+.438*sin(j*pi/22),.381])
    b.line(walnut,arc,.053,26,8)
    b.line(foil,arc.map(([x,y,z])=>[x,y-.02,z+.042]),.015,26)
    b.box(m.lamp,U,2.568,.088,1.056,.03,.069)
    for(const side of sides)star(b,foil,U+.459*side,2.463,.335,.067,4)
    curiosity(b,U,first+i,wings)
  }
  cabinetStories(b,first)
  b.local()
  block(x,0,z,width+.141,.967,a)
}

function workbench(root,b){
  const X=14.51,Z=5.941
  b.local(X,0,Z,pi)
  for(const s of sides)for(const j of sides){
    b.drum(walnut,s*1.028,.402,j*.394,.054,.784,.093,10)
    for(const y of [.092,.602])b.drum(foil,s*1.028,y,j*.394,.094,.042,.092,10)
  }
  b.box(walnut,0,.708,0,2.302,.198,.948)
  b.box(foil,0,.809,0,2.398,.031,1.06)
  b.box(mahogany,0,.864,0,2.444,.087,1.124)
  b.box(leather,0,.916,.026,1.311,.016,.883)
  for(const i of [-1,0,1]){
    b.box(mahogany,i*.712,.71,.479,.672,.151,.046)
    b.ball(foil,i*.712,.71,.511,.034)
  }
  // A matching turned stool leaves an unobstructed line from the double
  // doors to the book stair. Every furnishing has its own collision volume.
  b.drum(walnut,0,.077,.975,.267,.122,.177,16)
  b.drum(foil,0,.148,.975,.179,.044,.115,16)
  b.drum(mahogany,0,.254,.975,.115,.191,.084,16)
  b.drum(foil,0,.343,.975,.085,.035,.131,16)
  b.drum(walnut,0,.401,.975,.131,.092,.318,16)
  b.drum(foil,0,.469,.975,.332,.063,.33,18)
  b.ball(peacock,0,.516,.975,.344,.081,.344,22)
  b.ring(foil,0,.516,.975,.342,.009,flat)
  writingCorner(b)
  b.local()
  block(X,0,Z,2.46,1.127)
  block(X,0,Z-.975,.675,.675)
  const desk=group(root,'Night watch • field journal',X,.924,Z,pi),fine=bench(desk)
  desk.scale.setScalar(1.743)
  fine.local(0,-.445,0)
  folio(fine)
  fine.local()
  const random=seed(631)
  deskBooks(fine,-.513,-.009,.089,5,random)
  deskBooks(fine,-.459,-.009,-.093,2,random)
  // A brass hand lens above a pair of specimen cards.
  for(const j of sides)fine.box(parchment,.46,.009+j*.003,.087,.236,.005,.164,[0,j*.23,0])
  fine.rod(mahogany,[.497,.031,.103],[.625,.03,.226],.012,.018,8)
  fine.ring(foil,.456,.031,.063,.061,.007,flat,23)
  fine.drum(glass,.456,.03,.063,.056,.007,.056,20)
  fine.drum(walnut,.555,.013,-.156,.108,.031,.087,16)
  fine.drum(foil,.555,.134,-.156,.044,.211,.024,12)
  fine.drum(m.lamp,.555,.326,-.156,.15,.198,.087,22)
  for(const [y,r] of [[.227,.151],[.426,.089]])fine.ring(foil,.555,y,-.156,r,.008,flat)
  fine.ball(foil,.555,.453,-.156,.021,.038,.021)
  fine.end()
}

export function curiosityVault(root){
  const b=bench(root),pigment=scales()
  const wings=sides.flatMap(s=>[false,true].map(hind=>({
    s,hind,geo:wing(s,hind),pinned:wing(s,hind,true),mat:pigment
  })))
  const animate=nocturne(root,b,wings)
  cabinet(b,19.79,-.922,-half,wings,0)
  cabinet(b,17.913,6.087,pi,wings,3)
  workbench(root,b)
  loftFinery(b)
  b.end()
  return animate
}
