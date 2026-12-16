import * as T from 'three'
import {bench,grid,group,m,vec,sin,cos,half,pi,tau,seed} from './studio.js'
import {upperY} from './plan.js'
import {walnut,mahogany,leather,parchment,swatch} from './timber.js'
import {woven,material} from './finishes.js'
import {illuminatedLeaf} from './illumination.js'
import {kindle} from './kindle.js'
import {taper} from './beeswax.js'

const {abs,floor,max,min}=Math
const cases=[[.268,2.934,1.036,.364,pi],[3.112,2.934,2.156,.364,pi],[.002,-2.013,1.794,.383,half]]
const desk=[3.806,1.192,1.44,.698,-half]
const wing=[3.189,.634,.427,.403,half-.98]
const globe=[3.53,-2.591,.59,.59,0]
const hearth=[1.41,2.706,1.251,.782,pi]
const ladder=[3.765,2.479,.337,.659,pi]
export const libraryFootprints=[...cases,desk,wing,globe,hearth,ladder]
const flat=[half,0,0]
const finish=(name,color,extra)=>new T.MeshStandardMaterial({name,color,roughness:.61,...extra})
const ink=finish('Iron gall ink',0x29120d)
const iron=finish('Blackened iron',0x201c18,{metalness:.47})
const limestone=finish('Hearthstone',0xb18d65,{map:m.ashlar.map})
const umber=finish('Oiled chestnut',0x351812,{map:walnut.map})
const coal=finish('Embers',0x421503,{emissive:0xff5008,emissiveIntensity:1.15})
const firebrick=finish('Smoked firebrick',0x49271e,{map:m.ashlar.map,roughness:.96})

// Forty-eight individually tooled bindings. The ridges and gilt lettering
// wrap around the curved spines instead of requiring thousands of extra meshes.
const palette=[[106,33,22],[87,48,30],[49,59,38],[72,26,26],[57,30,22],[131,72,31],
  [55,34,26],[57,43,37],[38,46,56],[106,53,21],[99,41,17],[89,62,44],[87,22,24],
  [32,57,96],[37,89,88],[145,61,47],[118,93,48],[44,74,57],[46,68,117]]
const bindings=swatch('Morocco bindings and gold leaf',512,1024,(u,v,rand)=>{
  const i=floor(u*8),j=floor(v*6),n=i+8*j,x=u*8-i,y=v*6-j
  const c=palette[n%palette.length]
  const cloth=n%4===1?.063*cos(tau*24*x)*sin(tau*51*y):0
  const k=.68+.42*sin(pi*x)+.16*(rand()-.5)+cloth
  const line=abs(y-.688),dx=abs(x-.5)
  const ribs=min(abs(y-.068),abs(y-.922),abs(line-.121),abs(y-.231))
  if(ribs<.005||abs(ribs-.021)<.0028)return [221*k,169*k,89*k]
  if(ribs<.017)return c.map(w=>w*k*(.65+26*ribs))
  if(dx<.393&&line<.081){
    if(dx>.352||line>.073)return [186*k,123*k,62*k]
    if(line<.058&&line*25%1<.37&&rand()<.78&&dx<.295-.102*sin(n+floor(line*25)))return [232,188,103]
    return [47*k,22*k,18*k]
  }
  const ornament=abs(y-(.36+.027*sin(n)))
  if(n%3&&abs(dx+ornament*4-.224)<.03||n%2&&dx+ornament*5<.107)return [213*k,155*k,69*k]
  return c.map(w=>w*k)
})
const binding=finish('Tooled bindings',0xffffff,{map:bindings})
const volumes=Array.from({length:48},(_,n)=>{
  const pts=[],uv=[],indices=[]
  const rim=[[-.5,-.5,0],[-.5,.457,0],[-.295,.49,.19],[0,.5,.5],[.295,.49,.81],[.5,.457,1],[.5,-.5,1]]
  for(const [x,z,t] of rim){
    for(const s of [-1,1]){
      pts.push(x,.5*s,z)
      uv.push((n%8+.03+t*.94)/8,(floor(n/8)+.5+s*.486)/6)
    }
    const k=pts.length/3-4
    if(k>=0)indices.push(k,k+2,k+1,k+1,k+2,k+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
})

// Pitted freestone and streaks of smoke above the mantle.
const worn=swatch('Aged Caen stone',384,384,(u,v,rand)=>{
  const x=tau*u,y=tau*v
  const grain=sin(9*x+2*sin(5*y))+sin(7*y+3*cos(6*x))+cos(17*x+11*y)
  const stain=cos(2*x+4*sin(3*y))+sin(y+3*cos(x))
  const k=172+23*grain+28*stain+65*(rand()-.5)-(rand()<.073?85:0)
  return [k+5,k+2,k-7]
})
const stucco=finish('Smoke-stained plaster',0x927c62,{map:worn,roughness:.93})
const bronze=finish('Old bronze',0x815532,{metalness:.53,map:worn,roughness:.449})
const urn=finish('Black basalt ware',0x211a17,{metalness:.18,roughness:.375})
const glasses=[0x513722,0x253636,0x716044,0x445435].map(color=>finish('Antique glass',color,{roughness:.157,metalness:.24}))
const chart=swatch('World atlas',512,256,(x,y,rand)=>{
  const u=tau*x,v=pi*y
  const coast=sin(3*u+sin(13*v))+cos(5*v+sin(6*u))+sin(5*u+3*v)*.6+.25*cos(16*v+sin(13*u))+.14*rand()
  if(x*24%1<.043||y*14%1<.054)return [146,92,41]
  if(abs(coast-.35)<.087)return [71,52,25]
  const k=.82+.18*rand()
  return (coast>.35?[224,172,95]:[68,107,104]).map(c=>c*k)
})
const atlas=finish('Painted copper globe',0xffffff,{map:chart})
const cover=[walnut,leather,umber,finish('Olive leather',0x464233,{map:leather.map}),mahogany]
const edgePaper=finish('Deckled page edges',0xd9b689,{map:parchment.map})
const tooling=finish('Antique tooling',0xad7946,{metalness:.57,roughness:.43})
const plane=grid(1,1,(u,v)=>[u-.5,v-.5,0])
// The top and fore-edge sit just inside the leather casing. The flat base
// sits on its shelf, with the outward curve of the spine facing local +Z.
export function boundBook(b,x,baseY,spineZ,width,height,depth,index){
  const z=spineZ-depth*.5
  b.put(binding,volumes[index%volumes.length],x,baseY+.5*height,z,undefined,vec(width,height,depth))
  b.put(parchment,plane,x,baseY+height-.001,z,[-half,0,0],vec(width*.94,depth*.956,1))
  b.put(parchment,plane,x,baseY+.5*height,z-depth*.49,[0,pi,0],vec(width*.94,height*.98,1))
}

function cabinet(b,[x,z,w,d,a],random){
  // Separate cornices follow the changing height under the diagonal ribs.
  if(z>0&&w>1){
    for(const i of [-1,0,1])cabinet(b,[x+i*w/3,z,w/3,d,a],random)
    return
  }
  b.local(x,0,z,a)
  const bays=z>0?1:3,dx=(w-.084)/bays
  const target=z<0?2.112:x<1?1.975:x<2.9?2.246:x<3.7?2.043:1.962
  const drop=2.112-target
  b.box(umber,0,1.017-drop/2,-.081,w-.062,2.024-drop,.102)
  for(const [h,r,t,f] of [[.046,0,.086,walnut],[.103,.031,.036,mahogany],
    [.342,.018,.045,walnut],[.367,0,.016,m.brass],[1.947,.045,.104,mahogany],
    [2.014,.023,.046,umber],[2.044,0,.018,m.brass],[2.081,-.013,.062,walnut]]){
    b.box(f,0,h>1?h-drop:h,0,w-r,t,d-r)
  }
  for(let j=0;j<=bays;j++){
    const u=(j-bays/2)*dx
    b.box(walnut,u,1.022-drop/2,.024,.066,1.971-drop,d-.088)
    b.box(mahogany,u,1.118-drop/2,.172,.055,1.561-drop,.045)
    for(const s of [-1,1])b.box(m.brass,u+s*.016,1.112-drop/2,.198,.005,1.488-drop,.009)
    for(const h of [.388,1.862-drop,1.923-drop])b.box(umber,u,h,.154,.092,.044,.106)
    b.box(m.gold,u,1.954-drop,.168,.052,.052,.026,[0,0,pi/4])
    if(j===bays)continue
    for(const s of [-1,1]){
      const c=u+dx*(.5+.211*s)
      b.box(walnut,c,.212,.059,dx*.416,.213,.166)
      b.box(umber,c,.216,.143,dx*.374,.172,.019)
      b.box(mahogany,c,.216,.154,dx*.316,.144,.013)
      b.ball(m.gold,c-s*.057,.22,.179,.014,.014,.019,6)
    }
    const rows=target>2.15?9:8,pitch=(1.525-drop)/rows
    for(let row=0;row<rows;row++){
      const base=.375+row*pitch
      b.box(walnut,u+dx/2,base,.049,dx-.063,.021,.231)
      b.box(mahogany,u+dx/2,base,.167,dx-.063,.012,.013)
      let left=u+.04,tome=floor(random()*48)
      const end=u+dx-.04,uniform=random()<.39
      const h0=.135+.031*random()
      while(left<end-.015){
        const w=min(.019+.026*random(),end-left)
        const h=(uniform?h0:.112+.055*random())*(pitch-.021)/.17
        const tilt=!uniform&&left+w<end-.045&&random()<.073?.19:0
        const across=sin(tilt)*h
        const cx=left+.5*(w+across),cy=base+.011+.5*h
        const front=.065+(uniform?.004:.019)*random()
        b.put(binding,volumes[tome],cx,cy,front,[0,0,tilt],vec(w-.001,h,.166))
        b.put(parchment,plane,cx-across*.5,cy+.5*h,front,[-half,0,tilt,'ZXY'],vec(w*.82,.152,1))
        left+=w+across
        if(!uniform&&random()<.59)tome=floor(random()*48)
      }
    }
    for(let i=0;i<10;i++)b.box(mahogany,u+(i+.5)*dx/10,1.991-drop,.17,.028,.035,.051)
    if(z>0){
      for(let i=1;i<6;i++){
        const x=u+i*dx/6,h=1.939-drop
        b.ring(umber,x,h,.164,.041,.012,undefined,12,5)
        for(const s of [-1,1])b.box(m.brass,x,h,.176,.011,.064,.008,[0,0,s*pi/4])
        b.ball(m.gold,x,h,.185,.011,.011,.009,6)
      }
      for(const s of [-1,1]){
        const h=1.87-drop,x=u+(s===1?dx:0)
        b.line(walnut,[[x,h-.14,.177],[x-s*.049,h-.053,.176],[x-s*.179,h+.021,.164]],.026,12)
        b.line(m.brass,[[x,h-.133,.204],[x-s*.049,h-.055,.204],[x-s*.158,h+.009,.193]],.005,10)
      }
    }
  }
}

function candle(b,x,y,z,h,stem){
  b.drum(m.brass,x,y+.012,z,.051,.024,.042,9)
  b.drum(m.gold,x,y+stem/2,z,.021,stem,.008,8)
  b.ball(m.brass,x,y+.56*stem,z,.023,.031,.023,6)
  b.drum(m.gold,x,y+stem,z,.013,.038,.043,9)
  taper(b,x,y+stem+.018,z,.019,h)
}

function turned(b,f,x,y,z,profile,n=16){
  b.put(f,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),x,y,z)
}

// Each fired tile has a raised edge and slightly pooled, uneven glaze.
// Leaves and flowers stand proud so they catch the flicker at grazing angles.
const enamel=material('Peacock glaze',256,null,.096,(u,v,fleck)=>{
  const x=tau*u,y=tau*v
  const cloud=sin(x+sin(y*3))+.5*cos(3*y+.8*sin(2*x))+.32*cos(13*x+4*sin(7*y))
  const d=min(u,v,1-u,1-v)
  const edge=1-T.MathUtils.smoothstep(d,.006,.096)
  const k=cloud*.12+.09*fleck-.24*edge
  return [56+53*k,147+121*k,125+109*k,.14*cloud+.12*fleck+edge,179+31*cloud]
})
const glaze=[0xb2d5da,0xafdacd,0x82c8de,0xa6beb3].map(color=>
  finish('Peacock green • kiln glaze',color,{...enamel,roughness:.34,emissive:0x073e37,emissiveIntensity:.56}))
const petal=finish('Ivory slip',0xffdeb1,{roughness:.28,emissive:0x492100,emissiveIntensity:.28})
const verdigris=finish('Willow green slip',0x91c68e,{roughness:.3,emissive:0x173b26,emissiveIntensity:.44})
const rim=finish('Fire brass',0xe3ac54,{metalness:.62,roughness:.29})
const square=grid(10,10,(u,v)=>{
  const d=min(u,v,1-u,1-v)
  return [u-.5,v-.5,.008*T.MathUtils.smoothstep(d,0,.13)]
})
function tile(b,x,y,z,w,h,i){
  b.put(glaze[Math.abs(i)%4],square,x,y,z,undefined,vec(w-.004,h-.004,1))
}
function dogwood(b,x,y,z,r){
  for(let k=0;k<5;k++){
    const a=k*tau/5+.14
    b.ball(petal,x+.61*r*sin(a),y+.61*r*cos(a),z,r*.314,r*.51,r*.147,10,[0,0,-a])
  }
  b.ball(rim,x,y,z+.004,r*.35,r*.35,r*.21,12)
}
function tendril(b,x,y,z,h,s){
  const stem=t=>[x+s*.028*sin(t*tau*1.48),y+t*h,z]
  b.line(rim,Array.from({length:21},(_,i)=>stem(i/20)),.0036,30,5)
  for(let j=0;j<8;j++){
    const [X,Y]=stem(.071+.111*j),side=j%2?1:-1
    b.ball(verdigris,X+.016*side,Y+.018,z,.013,.028,.005,11,[0,0,-side*.74])
  }
  for(const t of [.217,.556,.899])dogwood(b,...stem(t),.034)
}
function surround(b){
  // Basalt hearth, iron fireback and a broad oak shelf with a brass reveal.
  for(const [h,w,t,d,f] of [[.036,1.638,.072,.778,urn],[.077,1.622,.012,.762,bronze],
    [.101,1.669,.047,.802,urn],[.128,1.61,.012,.754,iron],
    [1.011,1.529,.044,.59,walnut],[1.04,1.556,.022,.628,bronze],
    [1.079,1.619,.062,.705,walnut],[1.112,1.642,.009,.718,rim],[1.127,1.664,.022,.738,walnut]]){
    b.box(f,0,h,0,w,t,d)
  }
  b.rod(rim,[-.825,.113,.4],[.825,.113,.4],.005,.005,8)
  b.box(iron,0,.044,.39,.895,.076,.016)
  b.box(bronze,0,.044,.399,.87,.057,.007)
  b.box(urn,0,.044,.403,.856,.045,.008)
  for(const s of [-1,1]){
    b.ball(rim,s*.092,.044,.412,.011,.011,.009,9)
    b.ball(bronze,s*.403,.044,.408,.006,.006,.005,8)
  }
  b.line(rim,[[-.092,.044,.411],[-.071,.038,.437],[.071,.038,.437],[.092,.044,.411]],.006,14,6)
  // The opening, the voussoirs and the raised mouldings share one ellipse.
  const arch=(a,r)=>[r*cos(a),.535+(.229+r-.441)*sin(a)]
  const span=(start,end,r,n)=>Array.from({length:n+1},(_,i)=>arch(start+(end-start)*i/n,r))
  b.solid(iron,[[-.739,.131],[-.439,.131],...span(pi,0,.439,42),[.439,.131],
    [.739,.131],[.739,1.005],[-.739,1.005]],.479,0,0,-.252)
  for(let i=0;i<17;i++){
    const a=i*pi/17+.004,d=(i+1)*pi/17-.004
    b.solid(glaze[(3*i)%4],[...span(a,d,.493,4),...span(d,a,.584,4)],.028,0,0,.226)
    const [x,y]=arch((a+d)/2,.54)
    b.box(i%2?rim:verdigris,x,y,.253,.028,.028,.012,[0,0,pi/4])
  }
  for(const [r,t,f] of [[.443,.018,iron],[.466,.006,rim],[.491,.01,bronze],
    [.584,.008,rim],[.609,.014,iron]]){
    const points=[[-r,.127],...span(pi,0,r,44),[r,.127]]
    b.line(f,points.map(([x,y])=>[x,y,.261]),t,76,8)
  }
  for(let i=-4;i<=4;i++){
    const x=i*.133
    tile(b,x,.953,.237,.133,.084,i+3)
    if(i)dogwood(b,x,.953,.252,.027)
  }
  for(const y of [.909,.996])b.box(rim,0,y,.25,1.21,.006,.021)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)tile(b,s*.537,.202+j*.133,.244,.087,.133,3*j+s)
    for(let j=0;j<6;j++)tile(b,s*.678,.208+j*.143,.253,.134,.143,j+2*s)
    tendril(b,s*.678,.159,.267,.761,s)
    b.box(walnut,s*.767,.556,.07,.052,.861,.433)
    b.box(rim,s*.737,.558,.269,.006,.833,.012)
    for(const h of [.159,.931]){
      b.box(walnut,s*.696,h,.067,.196,.077,.471)
      b.box(bronze,s*.696,h+.04,.067,.202,.012,.48)
    }
    // Ribbed metal spandrels between the round intrados and the flat lintel.
    for(let j=0;j<7;j++){
      const a=.14+.17*j,[x,y]=arch(a,.634)
      b.rod(bronze,[s*x,y,.23],[s*(.58-.058*j),.89,.23],.006,.004,6)
    }
    for(let j=0;j<4;j++)b.ball(rim,s*.454,.192+.098*j,.254,.008,.008,.01,9)
  }
  // A single star sits at the crown under the mantel.
  b.drum(iron,0,.942,.266,.077,.026,.077,32,flat)
  b.ring(rim,0,.942,.281,.071,.005,undefined,36)
  for(let i=0;i<8;i++){
    const a=i*pi/4,r=i%2?.039:.061
    b.rod(rim,[0,.942,.285],[r*cos(a),.942+r*sin(a),.285],.013,.001,5)
  }
}

function mantel(b){
  b.box(stucco,0,1.763,-.247,1.66,1.286,.268)
  b.box(walnut,0,2.256,-.177,1.661,.069,.337)
  // A small clock set in the tiled overmantel and a pool of candlelight.
  b.box(walnut,0,1.449,-.062,1.354,.618,.14)
  for(let i=-5;i<=5;i++)for(let j=0;j<5;j++){
    tile(b,i*.119,1.21+.118*j,.011,.119,.118,i*3+j)
  }
  for(const s of [-1,1]){
    b.box(mahogany,s*.679,1.45,-.056,.061,.61,.204)
    b.box(rim,s*.645,1.45,.041,.007,.59,.016)
    tendril(b,s*.538,1.169,.028,.545,s)
  }
  const cy=1.448
  b.drum(urn,0,cy,.061,.244,.087,.244,56,flat)
  b.drum(petal,0,cy,.102,.209,.009,.209,56,flat)
  for(const [r,d] of [[.239,.009],[.215,.009],[.16,.003],[.088,.002]])
    b.ring(rim,0,cy,.109,r,d,undefined,56,6)
  for(let j=0;j<60;j++){
    const a=j*tau/60,k=j%5===0
    b.box(iron,.184*sin(a),cy+.184*cos(a),.109,k?.009:.003,k?.034:.013,.005,[0,0,-a])
  }
  for(const [a,r] of [[-1.04,.119],[.99,.165]]){
    b.rod(iron,[-.035*sin(a),cy-.035*cos(a),.119],[r*sin(a),cy+r*cos(a),.119],.008,.003,7)
    b.ring(iron,.63*r*sin(a),cy+.63*r*cos(a),.119,.013,.004,undefined,12,5)
  }
  b.ball(rim,0,cy,.128,.016,.016,.009,12)
  candle(b,-.552,1.138,.211,.154,.14)
  candle(b,-.403,1.138,.169,.123,.084)
  // A squat pottery jar with a gold lip beside the well-thumbed books.
  turned(b,glaze[1],.599,1.139,.171,[[.067,0],[.069,.014],[.09,.058],[.093,.109],
    [.077,.152],[.043,.171],[.042,.203],[.049,.22],[.034,.221],[.033,.194]],24)
  for(const [h,r] of [[1.161,.073],[1.269,.084],[1.358,.049]])b.ring(rim,.599,h,.171,r,.004,flat,28)
  b.box(walnut,0,1.777,-.008,1.199,.052,.234)
  b.box(mahogany,0,1.789,.119,1.217,.032,.027)
  for(const s of [-1,1]){
    b.line(bronze,[[s*.489,1.624,-.109],[s*.49,1.691,.019],[s*.49,1.759,.07]],.018,8)
    b.ring(rim,s*.491,1.698,-.024,.053,.009,[0,half,0],16)
  }
  for(let i=-4;i<=4;i++){
    const h=.16+.085*cos(i*4.37),x=i*.134
    const r=i%2?.039:.052
    turned(b,glasses[4+i&3],x,1.8,0,[[r*.84,0],[r,.007],[r,h*.592],[r*.93,h*.689],
      [.018,h*.8],[.017,h*.92],[.022,h*.934],[.023,h],[.005,h]],11)
    b.drum(mahogany,x,1.8+h,0,.016,.034,.018,9)
    if(i%3)b.drum(i%2?limestone:parchment,x,1.8+h*.3,0,r+.001,h*.29,r+.001,12)
    b.drum(bronze,x,1.8+h*.915,0,.023,.013,.022,12)
  }
}

function firebox(b,root,random){
  // Keep the fireback forward of the library plaster in the deep alcove.
  b.box(iron,0,.495,-.104,.995,.753,.032)
  for(let j=0;j<8;j++)for(let i=-2;i<=2;i++){
    const x=i*.23+(j%2?.1:0)
    const l=max(-.49,x-.112),r=min(.49,x+.112)
    if(r>l)b.box(firebrick,(l+r)/2,.178+j*.092,-.081,r-l,.086,.017)
  }
  // Ash and coals sit below the split logs and the iron basket.
  for(let i=0;i<86;i++){
    const x=random()*.728-.364,z=random()*.29-.127
    b.ball(random()<.47?coal:iron,x,.156+.029*random(),z,.032+.028*random(),.024,.035,7)
  }
  for(let i=-4;i<=4;i++){
    b.rod(iron,[i*.087,.138,.181],[i*.091,.259,.209],.012)
    b.ball(iron,i*.091,.26,.209,.017,.02,.016)
  }
  b.rod(iron,[-.394,.243,.205],[.394,.243,.205],.016)
  for(let i=0;i<30;i++)b.ball(i%3?coal:iron,random()*.76-.38,.164,.117+.058*random(),.023,.013,.02,6)

  return kindle(root,hearth[0],hearth[1])
}

function chimneypiece(b,root,random){
  b.local(hearth[0],0,hearth[1],pi)
  b.box(iron,0,.539,-.308,1.55,1.071,.109)
  surround(b)
  mantel(b)
  deskBooks(b,.248,1.138,.156,3,random)
  return firebox(b,root,random)
}
export function deskBooks(b,x,y,z,n,random){
  for(let i=0;i<n;i++){
    const w=.179+.063*random(),h=.016+.022*random(),d=w*.684
    const angle=(random()-.5)*.76,f=cover[floor(random()*cover.length)]
    const piece=(mat,height,depth,width,t,span)=>b.box(mat,x+depth*sin(angle),y+height,z+depth*cos(angle),width,t,span,[0,angle,0])
    piece(f,.003,0,w,.006,d)
    piece(f,h-.003,0,w,.006,d)
    piece(edgePaper,h/2,0,w-.013,h-.011,d-.009)
    const deckle=Math.min(.0016,(h-.012)*.16)
    for(let j=1;j<5;j++)piece(j%3?edgePaper:parchment,.006+(h-.012)*j/5,.001,w-.011,deckle,d-.008)
    for(const s of [-1,1]){
      const trim=(u,v,wide,long)=>b.box(tooling,x+u*cos(angle)+v*sin(angle),y+h+.0008,z-u*sin(angle)+v*cos(angle),wide,.0017,long,[0,angle,0])
      trim(s*(w*.5-.012),0,.002,d-.024)
      trim(0,s*(d*.5-.012),w-.024,.002)
      for(const t of [-1,1])trim(s*(w*.5-.02),t*(d*.5-.019),.008,.008)
    }
    b.ring(tooling,x,y+h+.001,z,.029,.002,flat,13,4)
    piece(f,h/2,-d/2,w,h,.009)
    for(const s of [-1,1]){
      const v=s*.37*w
      b.box(tooling,x+v*cos(angle)-d*.525*sin(angle),y+.5*h,z-v*sin(angle)-d*.525*cos(angle),.006,h,.009,[0,angle,0])
    }
    y+=h
  }
}

export function folio(b){
  const y=.454
  b.box(leather,0,y,.039,.491,.018,.342)
  for(const s of [-1,1]){
    b.box(parchment,s*.118,y+.023,.039,.231,.032,.326)
    const page=(u,v,h=0)=>[s*.232*u,y+.041+.024*sin(u*pi)+h,.039+(v-.5)*.321]
    illuminatedLeaf(b,s,page)
    // Bound sections curve down to meet the end paper, even from desk height.
    for(const t of [-1,1])b.put(parchment,grid(16,3,(u,v)=>page(s===t?1-u:u,t<0?0:1,-.024*v*sin(pi*u)-.003*v)))
    for(const u of [.087,.921])b.box(m.brass,...page(u,.5,.001),.0012,.0012,.277)
  }
  b.put(m.cloth,grid(2,12,(u,v)=>[-.024+.016*(u-.5)+.011*sin(v*4),y+.051-.049*v**4,.143+.123*v]))
}

export function writingDesk(b,random){
  b.local(desk[0],0,desk[1],desk[4])
  for(const [h,w,t,d,f] of [[.337,1.341,.108,.593,walnut],[.392,1.397,.023,.641,mahogany],
    [.409,1.411,.011,.656,m.brass],[.424,1.44,.021,.698,walnut],[.436,1.384,.007,.642,mahogany],
    [.441,.739,.006,.509,leather]]){
    b.box(f,0,h,0,w,t,d)
  }
  for(const s of [-1,1]){
    b.box(m.brass,s*.353,.444,0,.004,.002,.486)
    b.box(m.brass,0,.444,s*.241,.708,.002,.004)
    const x=s*.492
    b.box(umber,x,.195,0,.319,.308,.542)
    for(const t of [-1,1]){
      const z=t*.281
      b.box(walnut,x,.052,0,.358,.047,.582)
      b.box(mahogany,x,.087,0,.337,.021,.558)
      for(const d of [-1,1]){
        const u=x+d*.145
        b.drum(mahogany,u,.208,z,.023,.264,.019,8)
        for(const y of [.111,.291])b.drum(m.brass,u,y,z,.027,.026,.025,8)
        b.ball(walnut,u,.031,z,.028,.031,.028,7)
      }
      for(let j=0;j<4;j++){
        const h=.138+j*.067
        b.box(mahogany,x,h,z,.237,.062,.029)
        b.box(walnut,x,h,z+t*.016,.211,.046,.011)
        b.box(m.brass,x,h,z+t*.024,.059,.027,.006)
        b.ball(m.gold,x,h,z+t*.034,.014,.012,.012,6)
      }
      b.box(mahogany,0,.338,z,.601,.068,.049)
      b.ball(m.gold,s*.104,.338,z+t*.037,.016,.014,.012)
    }
  }
  folio(b)
  deskBooks(b,-.532,.441,.144,6,random)
  deskBooks(b,-.471,.441,-.098,3,random)
  deskBooks(b,.526,.441,.112,4,random)
  deskBooks(b,.328,.442,.193,5,random)
  candle(b,.579,.441,-.174,.135,.134)
  candle(b,.426,.441,-.179,.161,.202)
  b.drum(iron,.284,.479,-.103,.044,.068,.041,9)
  b.drum(m.brass,.284,.515,-.103,.042,.012,.033,10)
  b.drum(ink,.284,.524,-.103,.022,.02,.026,9)
  const shaft=t=>[.284-.026*t-.115*t*t,.51+.293*t,-.103-.087*t]
  b.line(m.pearl,[shaft(0),shaft(.5),shaft(1)],.0027,8,5)
  for(let i=0;i<16;i++)for(const d of [-1,1]){
    const t=.16+i*.051,p=shaft(t)
    const k=sin(t*pi)*.032*(i%6?.984:.61)
    b.rod(parchment,p,[p[0]+(d-.591)*k,p[1]+(1.27+d*.49)*k,p[2]-.012],.007,.002,4)
  }
}

function chair(b){
  b.local(wing[0],0,wing[1],wing[4])
  b.box(walnut,0,.183,0,.463,.091,.406)
  b.ball(leather,0,.228,.013,.233,.072,.216,16)
  const tuft=(u,v)=>{
    const x=.403*(u-.5),y=.237+.547*v
    const q=cos(8*pi*u)*cos(10*pi*v)
    return [x,y,-.112-.095*v+.062*(2*u-1)**2-.053*(.5+.5*q)**4]
  }
  b.put(leather,grid(40,48,tuft))
  b.box(umber,0,.515,-.196,.403,.565,.069,[-.169,0,0])
  for(let i=1;i<8;i++)for(let j=1;j<10;j++){
    if((i+j)%2)continue
    const [x,y,z]=tuft(i/8,j/10)
    b.ball(m.brass,x,y,z+.012,.009,.009,.007,5)
  }
  for(const d of [-1,1]){
    const u=d*.215
    for(const s of [-1,1]){
      b.rod(walnut,[d*.204,.012,s*.184],[d*.188,.175,s*.142],.02,.033,8)
      b.ball(m.brass,d*.204,.024,s*.184,.024,.019,.024,6)
    }
    b.ball(leather,u,.533,-.11,.057,.276,.128,14)
    b.ball(leather,u,.386,.058,.061,.069,.193,14)
    b.rod(walnut,[u,.157,.146],[u,.386,.176],.025,.028,8)
    b.ring(m.brass,u,.39,.246,.037,.006,undefined,16,4)
    b.ball(m.gold,u,.39,.249,.015)
    b.line(walnut,[[0,.813,-.239],[u*.674,.819,-.179],[u,.752,-.187],[u,.468,-.175],[u,.239,-.144]],.021,12,7)
    for(let j=0;j<11;j++)b.ball(m.gold,u,.425+j*.03,.018-.032*((j-4)/6)**2,.006,.006,.006,5)
  }
}

function terrestrial(b){
  b.local(globe[0],0,globe[1])
  b.ball(atlas,0,.585,0,.217,.217,.217,32,[.146,.319,.392])
  b.ring(m.brass,0,.585,0,.235,.012,[0,.675,.355],48,6)
  b.ring(walnut,0,.585,0,.263,.022,flat,48,7)
  b.ring(m.gold,0,.603,0,.273,.006,flat,48,5)
  b.rod(m.gold,[-.094,.81,0],[.093,.352,0],.01)
  for(let j=0;j<4;j++){
    b.local(globe[0],0,globe[1],j*half+.345)
    b.line(mahogany,[[0,.011,.23],[0,.173,.155],[0,.362,.208],[0,.564,.259]],.021,12,8)
    b.ball(m.brass,0,.022,.23,.026,.021,.026,7)
    b.rod(walnut,[0,.167,.159],[0,.131,0],.017)
  }
  b.ball(mahogany,0,.139,0,.047,.072,.047,9)
}

// The old round-headed windows are deep enough for the wizard's drying
// papers. The bookcloth is sun-faded along the garden-facing folds.
const wool=finish('Old green baize',0x465f4b,{...woven,side:T.DoubleSide,roughness:.83})
const cord=finish('Madder ties',0x8d3c27,{...woven,side:T.DoubleSide})
function readingWindow(root,b){
  b.local(4.127,0,0,-half)
  const drapes=[]
  b.rod(walnut,[-.862,2.073,0],[.862,2.073,0],.017)
  for(const s of [-1,1]){
    b.rod(iron,[.736*s,2.073,-.178],[.736*s,2.073,0],.019)
    b.ball(bronze,.871*s,2.073,0,.053,.039,.039)
    const panel=group(root,'Curtain in the lake breeze',4.127,2.048,0,-half)
    const c=bench(panel)
    const cloth=(u,v)=>{
      const gather=(v-.624)**2
      const r=.665-.403*gather+(.192+.846*gather)*u
      return [s*r,-(1.964+.012*cos(22*u))*v,.032*sin(24*u+2*v)+.029+.251*gather+.028*cos(v*7)]
    }
    c.put(wool,grid(44,22,cloth))
    for(const u of [.036,.087,.961]){
      c.line(bronze,Array.from({length:23},(_,i)=>cloth(u,i/22)),.004,22)
    }
    for(let i=0;i<8;i++){
      const [x]=cloth(i/7,0)
      b.ring(bronze,x,2.043,.011,.037,.005,[0,half,0],14,5)
      b.rod(wool,[x,2.035,.009],[x,2.047,cloth(i/7,0)[2]],.009)
    }
    c.line(cord,[[s*.874,-1.188,-.036],[s*.915,-1.233,.046],[s*.816,-1.289,.104],
      [s*.69,-1.304,.11],[s*.641,-1.28,.03],[s*.704,-1.246,-.045]],.019,20)
    c.drum(cord,s*.684,-1.392,.108,.042,.151,.005,12)
    c.ball(bronze,s*.684,-1.316,.108,.026)
    c.end()
    drapes.push(panel)
  }
  // A folded shawl and letters waiting to be delivered. The middle
  // mullion remains clear, including the direct view through the window.
  b.local(4.269,0,0,-half)
  b.box(walnut,0,.262,0,1.073,.04,.194)
  b.box(wool,.24,.313,.018,.419,.055,.182)
  for(const u of [.125,.146,.341,.364])b.box(bronze,u,.326,.017,.006,.033,.193)
  for(let j=0;j<6;j++){
    const h=.285+.011*j,a=j*.41
    b.box(parchment,-.158,h,0,.162,.011,.108,[0,.08*cos(a),0])
  }
  b.drum(cord,-.151,.353,0,.017,.007,.018,10)
  for(let j=0;j<6;j++){
    const x=-.457+j*.03,h=.148+.053*cos(j*2.2)
    b.box(cover[j%5],x,.282+h/2,-.017,.029,h,.142,[0,0,.043])
    for(const d of [.027,h-.023])b.box(bronze,x,.282+d,.055,.027,.004,.004)
  }
  return t=>drapes.forEach((g,i)=>{g.rotation.x=-.01-.012*sin(t+i)-.007*cos(3*t+i)})
}

export function library(parent){
  const root=group(parent,'The scholars’ library',0,upperY,0)
  const b=bench(root),random=seed(8691)
  for(const dimensions of cases)cabinet(b,dimensions,random)
  b.local(ladder[0],0,ladder[1],ladder[4])
  for(const s of [-1,1]){
    b.rod(walnut,[s*.141,.015,.313],[s*.141,1.768,-.316],.019,.016,8)
    b.ball(m.brass,s*.141,.021,.313,.026,.022,.026,7)
  }
  for(let i=1;i<=11;i++)b.box(mahogany,0,i*.149,.317-.0534*i,.294,.024,.051)
  writingDesk(b,random)
  terrestrial(b)
  const breeze=readingWindow(root,b)
  b.end()
  const seat=group(root,'Window chair',wing[0]*.267,0,wing[1]*.267)
  seat.scale.set(.733,.707,.733)
  const carvedSeat=bench(seat)
  chair(carvedSeat)
  carvedSeat.end()
  const chimney=group(root,'Carved chimneypiece',hearth[0]*.245,0,0)
  chimney.scale.set(.755,.932,1)
  const fireplace=bench(chimney)
  const flame=chimneypiece(fireplace,chimney,random)
  fireplace.end()
  return t=>{flame(t);breeze(t)}
}
