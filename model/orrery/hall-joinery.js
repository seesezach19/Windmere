import * as T from 'three'
import {m,pi,half,cos,sin,tau,grid,seed} from '../../keep/studio.js'
import {walnut,mahogany,swatch,parchment,leather} from '../../keep/timber.js'
import {foil,flat,star,velvet} from '../../keep/enamel.js'
import {deskBooks} from '../../keep/library.js'
import {sides} from './joinery.js'
import {b as landing,c} from './plan.js'

const rng=seed(481)
// Engraved chart. These contours and the compass network share the same
// UV field on the sloped desk, the end rolls and the framed studies.
const engraving=new T.MeshStandardMaterial({
  name:'Cartographer’s vellum',color:0xc9bbab,roughness:.996,side:T.DoubleSide,
  map:swatch('Coast soundings',768,512,(x,z,random)=>{
    const u=x-.5,v=z-.5
    const edge=Math.min((.5-Math.abs(u))*1.45,.5-Math.abs(v))
    const coastline=sin(16*x+sin(13*z))+cos(7*z+sin(11*x))+sin(12*z+8*x)+
      .36*sin(48*x+6*cos(24*z))+sin(96*x+7*z)*sin(81*z)*.16
    const grain=random()*14+sin(417*x)*3+sin(28*z)*6
    const sea=coastline<.51
    const R=Math.hypot((u+.284)*1.45,v-.196)
    const A=Math.atan2(v-.196,(u+.284)*1.45)
    const rose=R<.104&&R<.063+.038*cos(A*8)
    const line=(Math.abs(R-.118)<.0021||rose||Math.abs(coastline-.51)<.046||
      Math.abs(edge-.025)<.003||Math.abs(edge-.035)<.0018)
    const guide=Math.abs(sin(A*16))*R<.0012||Math.abs(sin(38*x))<.049||Math.abs(sin(32*z))<.049
    const pigment=edge<.02?[193,125,68]:line?[84,46,24]:guide?[131,91,59]:sea?[107,145,143]:[213,173,110]
    return pigment.map(t=>t+grain+coastline*5)
  })
})
export function mapTable(b){
  for(const s of sides){
    b.box(walnut,0,.817,s*.483,2.21,.226,.106)
    b.box(m.brass,0,.719,s*.535,2.21,.016,.012)
    for(const j of sides){
      const z=s*.46,x=j*1.12
      b.drum(walnut,x,.47,z,.061,.94,.119,12)
      for(const [h,r] of [[.062,.112],[.182,.083],[.651,.119],[.772,.147]]){
        b.drum(mahogany,x,h,z,r,.087,r*.963,12)
        b.drum(m.brass,x,h+.034,z,r+.003,.018,r+.001,12)
      }
      b.ball(walnut,x,.327,z,.132,.183,.132,12)
      b.box(mahogany,j*.521,.818,s*.551,.946,.151,.038)
      b.ball(m.brass,j*.521,.803,s*.588,.044)
    }
  }
  b.box(mahogany,0,.94,0,2.72,.145,1.2)
  b.box(foil,0,.914,0,2.739,.037,1.223)
  b.box(leather,0,1.017,0,1.907,.011,1.061)
  const ramp=(x,z)=>[x,1.197+(z-.014)*.273,z]
  b.box(walnut,0,1.163,0,1.693,.057,1.027,[-.266,0,0])
  for(const s of sides){
    b.drum(m.brass,.716*s,1.137,.403,.034,.246,.034,9)
    b.rod(m.brass,ramp(s*.876,-.468),ramp(s*.876,.468),.048,.048,10)
    b.rod(m.gold,ramp(s*.876,-.494),ramp(s*.876,-.446),.063,.061,10)
  }
  b.put(engraving,grid(36,8,(u,v)=>{
    const x=(u-.5)*1.58,z=(.5-v)*.93
    const [X,Y,Z]=ramp(x,z)
    return [X,Y+.012+.009*cos(7*u+4*v)+.068*(2*u-1)**16,Z]
  }))
  b.rod(parchment,[-.855,1.113,-.491],[.855,1.113,-.491],.048,.049,16)
  for(const s of sides)b.rod(m.brass,[.682*s,1.113,-.491],[.739*s,1.113,-.491],.052)
  deskBooks(b,-1.161,1.016,.334,3,rng)
  deskBooks(b,1.133,1.016,-.301,4,rng)
  for(let i=0;i<3;i++){
    const x=1.04+.053*i
    b.rod(i?m.oak:m.copper,[x,1.033,.14],[x+.037,1.033,.463],.018,.014)
  }
}
export function frame(b,x,y,z,w,h){
  b.box(walnut,x,y,z,w,h,.134)
  b.put(engraving,new T.PlaneGeometry(w-.141,h-.141),x,y,z+.072)
  for(const s of sides){
    b.box(m.brass,x+s*(w-.132)*.5,y,z+.077,.024,h-.114,.023)
    b.box(m.brass,x,y+s*(h-.132)*.5,z+.077,w-.114,.024,.023)
    b.rod(leather,[x,y+h/2+.209,z],[x+s*w*.408,y+h/2,z],.009)
  }
  b.ball(foil,x,y+h/2+.209,z,.039)
}
export function carving(b,top,H,X,Z,R,design){
  frame(b,.13,4.906,-7.633,1.559,1.104)
  frame(b,2.064,5.138,-7.633,1.283,.914)
  frame(b,.034,3.835,-7.633,.821,.657)
  // The arch of the gallery bears on the two stone columns, with the
  // gold arris and turned brackets returning under the projecting deck.
  for(const s of sides){
    const x=s<0?3.61:9.56
    for(const [y,r,h,f] of [[.12,.369,.198,m.ash],[2.832,.252,.143,m.ash],[2.961,.302,.077,m.brass],[3.079,.372,.117,m.ash],[3.292,.389,.134,walnut]]){
      b.drum(f,x,y,-3.5,r,h,r+.034,10)
    }
    const path=[[x,3.192,-3.466],[x-s*.21,4.119,-3.466],[x-s*1.102,4.914,-3.466],[6.585,5.176,-3.466]]
    b.line(walnut,path,.212,26,8)
    b.line(m.gold,path.map(([u,v,w])=>[u,v-.055,w+.193]),.041,24)
    b.line(mahogany,[[x,3.21,-3.5],[x,4.467,-4.036],[x,5.131,-5.507],[x,5.234,-7.99]],.139)
    for(let j=0;j<3;j++)b.ring(m.brass,x-s*(.66+.397*j),4.827+.137*j,-3.38,.257-.071*j,.033,undefined,16)
  }
  b.box(walnut,6.62,landing-.285,-3.167,6.762,.574,.272)
  b.box(velvet,6.62,landing-.26,-3.018,6.635,.329,.038)
  for(const h of [-.532,-.435,-.083,-.017])b.box(m.gold,6.62,landing+h,-2.989,6.791,.041,.054)
  for(let i=0;i<17;i++){
    const u=3.541+i*.384
    if(i%2===0)star(b,foil,u,landing-.261,-2.973,.137)
    else b.box(m.gold,u,landing-.26,-2.969,.357,.022,.027)
  }
  // A deep rosewood cove meets the window heads. The starry ceiling below
  // the dome repeats the eight-spoked motif of the floor dial.
  for(const [y,span,mat] of [[H-.376,.142,walnut],[H-.288,.046,m.gold],[H-.125,.281,mahogany],[H+.073,.064,m.gold]]){
    for(const j of sides){
      const lip=mat===m.gold ? .024:0
      top.box(mat,2,y,j*7.819,16,span,.35+lip)
      top.box(mat,2+j*7.82,y,0,.383+lip,span,15.94)
    }
  }
  for(const [r,w,mat] of [[R+.098,.171,walnut],[R-.021,.037,foil],[R+.341,.033,m.gold]]){
    top.ring(mat,X,H-.156,Z,r,w,flat,92)
  }
  for(let j=0;j<48;j++){
    const A=tau*j/48,U=cos(A),V=sin(A)
    const D=Math.min(Math.abs(((U>0?10:-6)-X)/U),Math.abs(((V>0?8:-8)-Z)/V))
    const pos=(r,y)=>[X+r*U,y,Z+r*V]
    if(j%3===0){
      const p=pos(R+.088,H-.171)
      top.ball(m.brass,...p,.194,.134,.194,12)
      top.ring(foil,p[0],p[1]-.077,p[2],.159,.019,flat,18)
      top.ball(m.gold,p[0],p[1]-.13,p[2],.069,.081,.069)
    }
    top.rod(m.brass,pos(R,H+.44),pos(R,H+1.157),.026)
    if(j%3===0){
      top.ring(m.gold,...pos(R,H+.81),.229,.024,[0,half-A,0],16)
      top.ball(m.lamp,...pos(R,H+.81),.084)
    }
    for(let n=0;n<5;n++){
      const r=R+.238+rng()*(D-R-.584)
      if(r<R+.165)continue
      const p=pos(r,H-.144)
      if(n===1)top.solid(foil,[[0,.182],[.028,.032],[.121,0],[.028,-.032],[0,-.182],[-.028,-.032],[-.121,0],[-.028,.032]],.023,...p,flat)
      else top.ball(m.thread,...p,.017+rng()*.026,.023,.027,6)
    }
  }
  // Lantern brackets return across each north bay. Leave the central
  // sightline open towards the organ rather than obstructing the stair.
  if(!design?.north){
    for(const x of [-6,-2.8,.4,3.6,6.8,10]){
      top.box(walnut,x,c+3.843,-12.473,.213,.194,3.094)
      for(const s of sides){
        const path=[[x,c+2.393,-12.464+s*1.296],[x,c+3.137,-12.464+s*1.14],[x,c+3.557,-12.464+s*.759],[x,c+3.742,-12.464]]
        top.line(walnut,path,.106,17)
        top.line(m.brass,path.map(([u,v,w])=>[u,v-.106,w]),.026,18)
      }
    }
    for(const s of sides){
      const z=-12.464+s*1.296
      top.box(walnut,2,c+2.352,z,16.08,.243,.236)
      top.box(m.brass,2,c+2.297,z,16.17,.027,.261)
      for(const x of [-6,-2.8,.4,3.6,6.8,10]){
        top.drum(m.gold,x,c+2.341,z,.162,.072,.176,8)
        top.ball(mahogany,x,c+2.197,z,.125,.126,.126)
      }
    }
  }
  b.local(2,0,-8,pi)
  b.box(walnut,0,3.201+c,.32,16.17,.135,.342)
  b.box(mahogany,0,2.816+c,.32,16.17,.206,.347)
  b.box(m.brass,0,2.727+c,.32,16.17,.021,.395)
  for(let i=0;i<16;i++)b.box(walnut,i-7.5,3.452+c,.31,.086,.913,.111)
  for(const [x,y,w,h] of [[-2.95,9.13,.58,.641],[3.93,10.102,1.68,1.682],[1.942,10.269,1.34,.898]]){
    frame(b,x,y,.381,w,h)
  }
  b.local()
}

