import * as T from 'three'
import {m,grid,seed,vec,pi,tau,sin,cos} from '../../keep/studio.js'
import {flat,finish,foil,teal,peacock,bright,moon,night,ice} from '../../keep/enamel.js'
import {swatch,walnut,mahogany,leather,parchment} from '../../keep/timber.js'
import {boundBook} from '../../keep/library.js'
import {flask} from '../../keep/tinctures.js'
import {rug} from './joinery.js'
import {lagoon} from './runners.js'

const {abs,hypot}=Math
const points=(fn,n)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// A repeating bolt of pomegranate silk, shot with narrow metallic weft.
// Both the pendants and the embroidery take their eye markings from the moth.
const silk=finish('Pomegranate silk • woven eyes',0xfffaf1,.14,.59,{side:T.DoubleSide,
  map:swatch('Gilt selvedges and peacock eyes',256,256,(u,v,rand)=>{
    const x=u-.5,y=v-.5,r=hypot(x,y),a=Math.atan2(y,x)
    const twist=sin(tau*(u*108+.17*sin(24*v)))+cos(tau*v*113)
    const k=.89+.1*sin(3*u*tau)+.07*twist+.17*rand()
    const scallop=.273+.054*cos(6*a)
    const edge=abs(y)-.016*cos(2*tau*x)
    const gold=[242,179,75]
    let dye=[149,29,56]
    if(r<scallop)dye=[99,15,43]
    if(abs(r-scallop)<.009||abs(edge-.43)<.008||abs(edge-.477)<.012)dye=gold
    if(edge>.445&&edge<.461)dye=[37,120,117]
    if(hypot(x*1.48,y)<.195)dye=[25,111,113]
    if(hypot(x*1.39,y)<.142||abs(r-.19)<.015&&cos(6*a)>.89)dye=gold
    if(hypot(x*1.45,y)<.1)dye=[33,34,73]
    if(r<.033||abs(x)+abs(y)<.065||hypot(abs(x)-.377,abs(y)-.291)<.021)dye=[255,227,163]
    return dye.map(c=>k*c)
  })})

// Cut prisms with a pale table, coloured pavilion and darker girdle.
// A single opaque vertex-coloured batch avoids sorting against old window glass.
const crystal=finish('Tourmaline pendants',0xffffff,.21,.18,
  {vertexColors:true,flatShading:true,emissive:0x4f2652,emissiveIntensity:.38})
function cut(dye){
  const stone=new T.Color(dye),g=new T.BufferGeometry(),p=[],c=[],idx=[]
  for(const [r,y,s,shift] of [[.03,1.24,.73,.5],[.81,.62,1.53,0],[1,.32,.84,.5],[.51,-.54,1.45,0],[0,-1.35,.95,.5]]){
    for(let j=0;j<6;j++){
      const a=(j+shift)*tau/6,n=p.length/3
      p.push(r*sin(a),y,r*cos(a))
      const light=stone.clone().lerp(new T.Color(0xfff5ce),j%3===1?.33:.045).multiplyScalar(s)
      c.push(...light.toArray())
      if(n>=6){
        const next=j===5?n-5:n+1
        idx.push(n,next,n-6,n-6,next,next-6)
      }
    }
  }
  g.setIndex(idx)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.computeVertexNormals()
  return g
}
const stones=[0x40cac8,0xff6537,0xa862ff,0x73a8ff,0xed3779].map(cut)
function jewel(b,x,y,z,r,id){
  b.put(crystal,stones[id%stones.length],x,y,z,[0,id*2.4,0],vec(r,1.25*r,r))
}

function charm(b,x,y,z,i,k){
  const f=i%4
  if(f===0){
    b.drum(foil,x,y-.028*k,z,.089*k,.08*k,.039*k,10)
    b.drum(m.brass,x,y-.091*k,z,.124*k,.054*k,.086*k,10)
    b.ring(foil,x,y-.116*k,z,.121*k,.012*k,flat,10,4)
    b.ball(moon,x,y-.132*k,z,.041*k,.041*k,.041*k,6)
  }else if(f===1){
    b.ring(foil,x,y-.127*k,z,.13*k,.014*k,[0,-.79,0],13,4)
    b.ring(foil,x,y-.127*k,z,.14*k,.009*k,[0,.54,.5],13,4)
    b.ball(bright,x,y-.127*k,z,.053*k,.053*k,.053*k,6)
    b.rod(m.brass,[x,y,z],[x,y-.243*k,z],.008*k)
  }else{
    b.drum(foil,x,y-.023*k,z,.062*k,.053*k,.025*k,7)
    jewel(b,x,y-.156*k,z,.093*k,i)
    if(f===3)b.ring(foil,x,y-.139*k,z,.192*k,.01*k,[0,-1.18,0],18,4)
  }
}
function garland(b,start,end,sag,count,depth,seedValue){
  const rng=seed(seedValue)
  const cord=t=>start.map((v,i)=>v+(end[i]-v)*t-(i===1?sag*4*t*(1-t):0))
  b.line(foil,points(cord,10),.012,16,4)
  for(const [x,y,z] of [start,end])b.ball(foil,x,y,z,.048,.04,.048,7)
  for(let j=0;j<count;j++){
    const t=(j+.5+.28*(rng()-.5))/count,[x,y,z]=cord(t)
    const drop=.05+depth*(.12+.88*rng()),k=(.61+.52*rng())*(depth>.6?1:.68)
    b.rod(m.brass,[x,y,z],[x,y-drop,z],.008,.006,4)
    b.ball(foil,x,y,z,.029,.035,.029,5)
    if(drop>.36){
      const h=y-.34*drop
      jewel(b,x,h,z,.043*k,j+seedValue)
      b.ball(moon,x,h-.095,z,.024*k,.032*k,.024*k,5)
    }
    charm(b,x,y-drop,z,j+seedValue,k)
  }
}

// Sew the two differently weighted drapes to the actual loft fascia.
// Keeping the fringe above eye level preserves the route under the loft.
function valance(b,x,X,i){
  const relief=i===1?.54:.397
  for(const outer of [false,true]){
    const panel=(u,v)=>{
      const belly=Math.max(0,sin(pi*u))**.62
      const fold=sin(u*9*tau+.53*v+.26*sin(10*u))
      const fall=.14+belly*(relief+(outer?0:.127))
      return [x+(X-x)*u,3.485-v*fall-.019*v*fold,
        1.962-(outer?.072:0)-.041*fold-.049*sin(v*pi)-.032*belly]
    }
    b.put(outer?silk:peacock,grid(54,6,panel),0,0,0,undefined,undefined,[i===2?4:8,1])
    b.line(foil,points(t=>panel(t,1),50),outer?.014:.019,50,4)
    if(!outer){
      for(let j=1;j<17;j++){
        const [a,h,z]=panel(j/17,1)
        b.drum(j%2?foil:m.brass,a,h-.043,z,.016,.093,.009,5)
      }
    }
  }
  // An even number in the deep centre swag straddles the dial's axle.
  garland(b,[x,3.455,1.79],[X,3.455,1.79],relief+.239,[7,6,4][i],.206,871+i)
}

function shade(b){
  // A bent copper crook carries the pressed-glass shade off the beam.
  const x=15.75,y=2.78,z=3.25
  b.line(m.copper,[[15.28,2.958,z],[15.38,2.879,z],[15.71,2.889,z],[x,2.834,z]],.031,11)
  b.drum(foil,x,y+.044,z,.106,.103,.064,12)
  const panel=(u,v)=>{
    const a=tau*u,r=.067+.27*sin(v*1.59)
    return [x+r*sin(a),y-.203*v-.031*v*v*cos(12*a),z+r*cos(a)]
  }
  b.put(m.lamp,grid(60,6,panel))
  b.line(foil,points(t=>panel(t,1),60),.015,60,4)
  for(let i=0;i<12;i++){
    const t=i/12,[a,h,c]=panel(t,1)
    b.line(m.brass,points(u=>panel(t,u),5),.009,6,4)
    jewel(b,a,h-.048,c,.038,i)
  }
  b.ball(bright,x,y-.165,z,.161,.125,.161,16)
}

// Inky script, a little transit diagram and a foxed deckle. The same
// field notes are pinned by the window and tucked into the open drawers.
const notes=finish('Ephemeris • iron gall',0xfff2dc,0,.81,{side:T.DoubleSide,
  map:swatch('The moon moth’s return',576,256,(u,v,rng)=>{
    const panel=Math.floor(3*u)
    u=u*3-panel
    const x=(u-.5)*.85,y=v-.663,r=hypot(x,y),a=Math.atan2(y,x)
    const stain=18*sin(17*u+cos(v*32))+22*(rng()-.5)-30*(Math.min(u,v,1-u,1-v)<.036)
    const ink=[89,42,31]
    if(panel===0){
      if(abs(r-.198)<.005||abs(r-.168)<.004||abs(r-.063)<.006||
        r<.208&&abs(sin(6*a))<.035||abs(x)<.089&&abs(r-.118)<.005)return ink
      if(hypot(x-.117,y-.118)<.019||r<.035)return [167,55,35]
    }else if(panel===1){
      // Sepia field sketch of the specimen, annotated on the margin.
      const X=abs(x)
      const wing=hypot((X-.162)*1.47,y-.595*X)<.135||
        hypot((X-.127-.27*y)*1.42,(y+.083)*.87)<.115
      if(X<.013&&abs(y)<.134||wing&&abs(sin(9*a))<.18)return ink
      if(hypot(X-.203,y-.118)<.046)return [175,59,36]
      if(wing)return [65,108,105]
    }else{
      for(let j=0;j<3;j++){
        const R=hypot(x+.166*(j-1),y+.119*(j%2)-.024)
        if(R<.048){
          if(R>.041||j===1||hypot(x+.134*(j-1),y-.012)>.037)return ink
        }
      }
      if(abs(x)<.302&&abs(y+.178-.093*cos(12*x))<.004)return [167,55,35]
    }
    const q=v*22-.24,row=Math.floor(q),t=q-row
    const pen=sin(u*104+2*sin(u*73+row)+row*5)
    if(row>0&&row<9&&u>.109&&u<.843+.042*cos(row*11)&&cos(41*u+row)<.83&&
      abs(t-.47-.195*pen-.068*sin(14*u+row))<.11)return ink
    return [246+stain,212+stain,149+stain]
  })})
const sheets=[0,1,2].map(i=>{
  const paper=grid(4,5,(u,v)=>[u-.5,v-.5,.088*(1-v)**3+.021*cos(u*4+v*3)])
  const {uv}=paper.attributes
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+.012+.976*uv.getX(j))/3)
  return paper
})
function note(b,x,y,z,k,tilt,i){
  b.put(notes,sheets[i],x,y,z,[0,0,tilt],vec(k*.77,k,k))
  b.ball(foil,x-.445*k*sin(tilt),y+.445*k*cos(tilt),z+.009,.019,.019,.013,6)
}

export function tinyDrawer(b,u,h,pull){
  // Only the shallow brass tray projects past the existing collision envelope.
  // Its back remains in the shadow of the carcase.
  for(const s of [-1,1])b.box(walnut,u+s*.26,h-.021,.353+pull*.5,.023,.118,pull+.049)
  b.box(mahogany,u,h-.073,.352+pull*.5,.531,.019,pull+.048)
  for(let j=0;j<4;j++){
    const x=u+(j-1.5)*.105
    if(j%2||pull<.1)jewel(b,x,h-.064+(pull<.1?.048:.071),.362+.56*pull,pull<.1?.029:.043,j+3)
    else b.put(notes,sheets[j],x,h+.003,.362+.5*pull,[-.69,.12,.16],vec(.087,.174,.124))
  }
}

function casket(b,x,y,z,w,h,d,f){
  b.box(f,x,y+h*.5,z,w,h,d)
  b.box(foil,x,y+h*.814,z,w+.008,.015,d+.008)
  for(const s of [-1,1])b.box(m.brass,x+s*w*.31,y+h*.5,z,.026,h+.012,d+.014)
  b.box(foil,x,y+h*.69,z+d*.5,.058,.069,.015)
  b.ball(m.ink,x,y+h*.69,z+d*.5+.008,.009,.017,.006,5)
}

function pocketBooks(b,x,y,z,w,count){
  for(let i=0;i<count;i++){
    const a=.207*sin(27*i+x),h=w*(.178+.05*cos(i*7)),d=.696*w
    const cover=[teal,mahogany,leather,walnut][i%4]
    b.box(parchment,x,y+.5*h,z,.954*w,h-.01,.972*d,[0,a,0])
    for(const H of [y+.003,y+h-.003])b.box(cover,x,H,z,w,.006,d,[0,a,0])
    b.box(cover,x+.5*d*sin(a),y+.5*h,z+.5*d*cos(a),w,h,.009,[0,a,0])
    for(const k of [-.34,.34]){
      const X=x+.5*d*sin(a)+k*w*cos(a),Z=z+.5*d*cos(a)-k*w*sin(a)
      b.box(foil,X,y+.5*h,Z,.009,h,.013,[0,a,0])
    }
    y+=h
    w*=.974
  }
  return y
}

function rolls(b,x,z){
  for(let j=0;j<3;j++){
    const a=z+(j===2?.034:j*.068),h=.975+(j===2?.057:0),w=.099+j*.011
    b.rod(parchment,[x-w,h,a],[x+w,h,a],.033,.033,9)
    b.rod(j===2?teal:leather,[x-.029,h,a],[x+.012,h,a],.035,.035,10)
    b.rod(m.brass,[x+.012,h,a],[x+.021,h,a],.036,.036,10)
    for(const s of [-1,1])b.rod(m.ink,[x+s*w,h,a],[x+s*(w+.002),h,a],.018,.018,8)
  }
}

export function cabinetStories(b,first){
  const rng=seed(361+first)
  const h=.942
  for(let i=0;i<3;i++){
    const x=(i-1)*1.202,k=i+first
    // Reagents, journals and fragments tied to the display beside each.
    // The inside face of the glass is at .3035. Keep the lip clear.
    if(i===0||k===2){
      const u=x+(first?.398:-.423)
      b.drum(teal,u,h+.035,.177,.08,.071,.092,14)
      b.ring(foil,u,h+.07,.177,.092,.009,flat,12,4)
      for(let j=0;j<5;j++)jewel(b,u+.097*(rng()-.5),h+.09+.051*rng(),.18+.091*(rng()-.5),.036,j+k)
    }
    if(i===1||k===5)rolls(b,x+(k===4?-.413:.408),.159)
    if(i===1){
      const u=k===4?.428:-.391
      const top=pocketBooks(b,u,h,.114,k===4?.193:.247,4)
      flask(b,k,u,top,.114,.059)
    }else if(k===5){
      pocketBooks(b,x-.286,h,.214,.231,2)
    }else{
      const s=k===3?-1:1
      flask(b,k,x+s*.435,h,-.04,.093)
      flask(b,k+1,x+s*.42,h,.148,.066)
      if(k>0)flask(b,3,x+s*.272,h,.212,.061)
    }
    if(k!==2){
      const height=.178+.052*rng(),a=.35*rng()-.216
      note(b,x+(k===4?-.164:.296),.923-.445*height*cos(a),.446,height,a,[1,0,2,2,1,0][k])
    }
  }
  // A watch chain and a tourmaline necklace, left on the drawer pulls.
  const hook=first?-.601:.601
  const path=t=>[hook*(1+.5*t),.921-.419*t-.223*sin(pi*t),.444+.108*t]
  b.line(foil,points(path,12),.009,12,4)
  for(let i=0;i<13;i++)b.ball(i%2?foil:moon,...path(i/13),.016,.019,.016,5)
  const [watch,y,z]=path(.705)
  b.ring(foil,watch,y-.016,z,.019,.005,undefined,10,4)
  if(first){
    b.drum(foil,watch,y-.111,z,.082,.023,.086,16,flat)
    b.drum(parchment,watch,y-.111,z+.015,.069,.011,.069,16,flat)
    for(const t of [-1,.74])b.rod(walnut,[watch,y-.111,z+.023],[watch+.044*sin(t),y-.111+.05*cos(t),z+.023],.006,.003,4)
  }else{
    b.ring(foil,watch,y-.109,z,.077,.008,undefined,16,4)
    jewel(b,watch,y-.106,z,.048,0)
  }
  // The high cabinet is open to the whole height of the window. The other
  // has only a handspan between its cornice and the loft joists.
  if(first)return
  const top=2.823
  for(let i=0;i<8;i++)boundBook(b,-1.756+i*.116,top,.201+rng()*.05,.11,.397+rng()*.271,.396,i*5)
  casket(b,-.475,top,0,.726,.216,.431,leather)
  casket(b,-.491,top+.217,-.017,.652,.167,.384,peacock)
  for(let j=0;j<5;j++){
    const x=.163+j*.348,r=.082+.068*rng(),h=.15+.27*rng()
    b.drum(j%2?teal:night,x,top+h*.5,0,r,h,r*.87,12)
    b.drum(foil,x,top+h+.023,0,r,.048,.61*r,12)
    b.ball(j%2?ice:moon,x,top+h+.066,0,.036,.053,.036,8)
    b.ring(m.brass,x,top+.049,0,r+.001,.012,flat,12,4)
  }
}

function deskTextiles(b){
  rug(b,lagoon,0,0,1.182,2.423,1.326)
  for(const s of [-1,1])for(let j=0;j<39;j++){
    const z=.544+.0334*j
    b.rod(parchment,[s*1.194,.015,z],[s*(1.269+.011*sin(j)),.009,z+.013*cos(23*j)],.013,.007,4)
  }
  // Gathered velvet on a stool. Fold the cover over the existing cushion.
  const seat=grid(32,9,(u,v)=>{
    const a=-tau*u,r=.353*sin(1.58*v)*(1+.009*sin(a*16))
    return [r*sin(a),.516+.11*cos(1.58*v)-.027*(1-v)**6,.975+r*cos(a)]
  })
  b.put(silk,seat,0,0,0,undefined,undefined,[8,1])
  b.ball(foil,0,.614,.975,.037,.014,.037)

  // A travel chest and a map quiver beneath the writing surface.
  casket(b,-.471,.008,.156,.783,.284,.524,leather)
  pocketBooks(b,-.556,.292,.177,.425,3)
  const x=.638,z=.195
  b.drum(teal,x,.215,z,.171,.409,.204,16)
  for(const y of [.043,.081,.382,.413])b.drum(foil,x,y,z,.173+.09*y,.014,.176+.09*y,16)
  for(let j=0;j<6;j++){
    const a=tau*j/6,X=x+.124*sin(a),Z=z+.124*cos(a),h=.521+.06*cos(j*7.236),r=.044+.012*sin(j*4)
    b.drum(parchment,X,(.417+h)*.5,Z,r,h-.417,r,10)
    b.drum(m.ink,X,h,Z,.56*r,.005,.56*r,8)
    b.drum(j%2?leather:m.brass,X,h-.049,Z,r+.002,.019,r+.002,10)
  }
}

export function writingCorner(b){
  deskTextiles(b)
  // A window pinboard on the back of the desk. The centre stays clear
  // for the open journal and sight lines into the conservatory.
  for(const x of [-1.149,1.149]){
    b.rod(walnut,[x,.898,-.486],[x,2.409,-.486],.028,.022)
    for(const h of [.952,2.31])b.drum(foil,x,h,-.486,.042,.093,.044,8)
    b.ball(foil,x,2.412,-.486,.047)
  }
  b.rod(m.brass,[-1.152,2.32,-.485],[1.152,2.32,-.485],.021)
  for(let i=0;i<5;i++){
    const u=(i-2)*.407,h=2.03-.127*cos(i*4+.08),k=.326+.036*sin(i)
    const a=.115*sin(i*8-.22),X=u-.445*k*sin(a),H=h+.445*k*cos(a)
    b.rod(m.brass,[X,2.326,-.474],[X,H,-.475],.006,.006,4)
    note(b,u,h,-.477,k,a,i%3)
  }
  // A half-assembled balance and an unfinished feather quill.
  const X=.42,Z=-.361
  b.drum(walnut,X,.969,Z,.124,.091,.091,14)
  b.drum(foil,X,1.217,Z,.034,.415,.017,9)
  b.ring(foil,X,1.356,Z,.119,.012,undefined,20,4)
  b.ball(teal,X,1.421,Z,.041)
  for(const s of [-1,1]){
    const x=X+s*.213,h=1.417+s*.06
    b.rod(m.brass,[X,1.414,Z],[x,h,Z],.012)
    for(const j of [-1,1])b.rod(foil,[x,h,Z],[x+j*.083,h-.197,Z],.005,.004,4)
    b.drum(foil,x,h-.21,Z,.041,.036,.093,12)
    if(s<0)jewel(b,x,h-.14,Z,.045,2)
  }
  b.drum(teal,-.569,1.004,-.311,.082,.159,.068,10)
  b.ring(foil,-.569,1.073,-.311,.069,.011,flat,12,4)
  b.line(m.pearl,[[-.57,1.015,-.311],[-.62,1.357,-.317],[-.848,1.638,-.34]],.009,10,4)
  for(const j of [-1,1]){
    const plume=grid(12,2,(u,v)=>{
      const w=j*.057*v*sin(pi*u)**.7
      return [-.595-.254*u*u+w,1.246+.389*u+w*.564,-.326-.025*v]
    })
    b.put(m.sail,plume)
  }
}

export function loftFinery(b){
  const posts=[12.014,15.28,18.78,20.69]
  for(let i=0;i<posts.length-1;i++)valance(b,posts[i],posts[i+1],i)
  for(const x of posts){
    b.rod(m.brass,[x,3.412,2.152],[x,3.412,1.746],.042)
    b.ball(foil,x,3.412,1.783,.088)
    b.rod(foil,[x,3.419,1.786],[x,2.79,1.786],.019)
    b.ball(teal,x,2.779,1.786,.063,.086,.063)
    b.drum(foil,x,2.715,1.786,.087,.056,.065,8)
    b.drum(silk,x,2.546,1.786,.114,.293,.074,12)
  }
  // The two constellations pass above the moth. Lower strings belong to
  // the flanking bookcase, the loft uprights and the mullions by the desk.
  garland(b,[12.014,6.041,2.159],[15.295,6.30,-3.218],.617,10,1.16,82)
  garland(b,[16.643,6.30,-3.218],[18.78,6.033,2.159],1.052,12,1.08,131)
  garland(b,[15.28,5.747,2.159],[18.78,6.013,2.159],.525,8,.351,62)
  // Hold the long pendants clear of the book spines and shelf noses.
  const hook=(x,y)=>{
    b.rod(m.brass,[x,y,-3.244],[x,y,-3.011],.027,.016,6)
    return [x,y,-3.011]
  }
  garland(b,hook(12.09,4.64),hook(14.17,5.47),.483,6,.673,66)
  garland(b,hook(15.491,5.47),hook(17.695,5.885),1.14,7,1.339,93)
  garland(b,[20.516,2.977,2.141],[20.514,2.979,6.67],.326,9,.412,84)
  shade(b)
}
