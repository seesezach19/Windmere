import {m,pi,half,tau,cos,sin,grid} from '../../keep/studio.js'
import {foil,flat,star} from '../../keep/enamel.js'
import {walnut} from '../../keep/timber.js'
import {bowX as X,bowZ as Z,bowR as R,bowD as D,foyerDoor} from './layout.js'
import {c,block} from '../orrery/plan.js'
import {wall,light,windowBay,sides,wine,rug} from '../orrery/joinery.js'
import {bed} from '../orrery/flora.js'
import {silk} from '../orrery/furnished-wings.js'
import {rose} from '../orrery/runners.js'
import {support} from '../orrery/silhouette.js'
import {sea,slate,brass,black,ivory,pin,seq,arc,lightBay} from '../orrery/craft.js'

export function stage(b,x,end,y,height){
  // The west end is a solid return. Carry the banquette's walnut and
  // claret panelling round to the last window on the foyer side.
  b.local(x+1.065,y,-14,pi)
  b.box(walnut,0,2.06,0,2.13,4.12,.32)
  for(const j of sides){
    b.box(walnut,j*.948,2.06,0,.194,4.12,.46)
    b.box(brass,j*.89,2.06,.233,.026,3.86,.021)
    b.box(walnut,0,.14,j*.188,2.13,.28,.12)
    b.box(brass,0,.277,j*.223,2.13,.036,.064)
    b.box(walnut,0,3.99,j*.183,2.13,.26,.13)
  }
  for(const [Y,H] of [[.68,.57],[2.37,2.64]]){
    b.box(wine,0,Y,.165,1.55,H,.049)
    for(const j of sides){
      b.box(brass,j*.747,Y,.195,.033,H,.026)
      b.box(brass,0,Y+j*(H/2-.02),.195,1.52,.033,.026)
    }
  }
  star(b,foil,0,2.39,.204,.298,8)
  b.ring(brass,0,2.39,.208,.387,.024,undefined,40)
  b.local()
  // The organ case ends flush with its chest. Open the remaining 2.67 m
  // to the foyer, including the return that used to mask the entrance.
  const left=x+2.13,right=end-foyerDoor
  wall(b,right,-14,end,-14,y,4.12,1,'stone',0)
  b.box(walnut,(left+right)/2,y+2.06,-14,right-left,4.12,.32)
  wall(b,x,-14,end,-14,y+4.12,height-4.12,3,'stone')

  // Keep a single wall between the salon and the north gallery. The
  // clerestory begins above the gallery roof, clear of both arched bays.
  wall(b,end,-14,end,-11,y,4,1,'wood',0)
  wall(b,end,-14,end,-8,y+4,height-4,2)
  wall(b,end,-8,end,-1.65,y+4,height-4,2)
  const head=y+4
  b.box(m.cream,end,(11.25+head)/2,-4.825,.32,head-11.25,6.35)
  for(const z of [-8,-3]){
    b.box(walnut,end-.192,y+2,z,.179,4,.314)
    for(const h of [y+.15,head-.22]){
      b.box(m.oak,end-.206,h,z,.212,.273,.383)
      b.box(brass,end-.216,h+.111,z,.241,.037,.408)
    }
  }
  b.box(walnut,end-.18,11.273,-4.825,.149,.157,6.35)
  b.box(foil,end-.26,11.24,-4.825,.037,.028,6.35)
  // The rectangular sofa window below ends at the salon floor. Finish
  // its solid back in the same wine velvet and gilt as the foyer.
  b.local(end,y,-5.5,-half)
  b.box(walnut,0,1.398,.046,4.77,2.8,.268)
  for(const h of [.14,.92,2.646]){
    b.box(m.oak,0,h,.197,4.74,.119,.087)
    b.box(foil,0,h+.027,.245,4.743,.024,.029)
  }
  for(const i of [-1,0,1]){
    const u=i*1.495
    b.box(m.oak,u,.545,.19,1.39,.533,.041)
    b.box(walnut,u,.545,.219,1.297,.457,.042)
    b.box(wine,u,1.78,.185,1.39,1.45,.047)
    for(const j of sides){
      b.box(brass,u+j*.652,1.78,.213,.022,1.379,.026)
      b.box(brass,u,1.78+j*.678,.213,1.312,.022,.026)
    }
    if(i===0)lyre(b,u,1.476,.226,.42)
    else{
      b.ring(brass,u,1.78,.228,.381,.018,undefined,36)
      star(b,foil,u,1.78,.225,.347,8)
    }
  }
  b.local()
  b.box(walnut,end-.214,11.53,-5.5,.21,.64,.42)
  b.rod(brass,[end-.28,11.67,-5.5],[end-.54,11.67,-5.5],.048)
  light(b,end-.54,11.47,-5.5,1.02)
  // Match the transom to the gallery roof edge behind the upper windows.
  b.box(walnut,end-.219,head,-7.825,.21,.19,12.35)
  b.box(foil,end-.331,head-.059,-7.825,.036,.029,12.35)
}

// A violin-shaped apron and the arcaded concert foyer. The balcony wraps
// the same nine facets as the windows. Its end boxes turn back to the stage.
const bow=(t,s=0)=>[X-(R+s)*cos(pi*t),Z-(D+s)*sin(pi*t)]
const outline=s=>[[X-R-s,-14],...seq(9,t=>bow(t,s)),[X+R+s,-14]]
function lyre(b,x,y,z,s){
  const p=(u,v)=>[x+u*s,y+v*s,z]
  for(const j of sides){
    b.line(foil,[p(0,0),p(.73*j,.25),p(.62*j,.97),p(.92*j,1.4),p(1.06*j,1.34)],.091*s,20,8)
    b.ball(m.gold,...p(.97*j,1.33),.12*s)
  }
  b.rod(m.gold,p(-.88,1.24),p(.88,1.24),.067*s)
  for(let i=-3;i<=3;i++)b.rod(foil,p(i*.143,.13),p(i*.143,1.27),.021*s)
  b.rod(m.gold,p(-.62,.03),p(.62,.03),.096*s)
}
function pier(b,x,y,z,H,r){
  b.drum(ivory,x,y+H*.5,z,r,H-.12,r*.78,16)
  for(const [h,A,B,t,f] of [[.17,1.57,1.51,.37,m.ash],[.41,1.49,1.1,.16,ivory],[.5,1.19,1.17,.065,brass],[H-.53,.98,.97,.11,brass],[H-.31,.94,1.56,.3,ivory],[H-.1,1.69,1.69,.17,m.ash]]){
    b.drum(f,x,y+h,z,r*A,t,r*B,12)
  }
  for(let i=0;i<8;i++){
    const a=tau*i/8
    b.rod(m.ash,[x+r*sin(a),y+.49,z+r*cos(a)],[x+r*.802*sin(a),y+H-.49,z+r*.802*cos(a)],.033,.024,5)
    b.ball(foil,x+1.28*r*sin(a),y+H-.234,z+1.28*r*cos(a),.067,.108,.067)
  }
}
function chandelier(b,x,y,z){
  b.drum(brass,x,y+2.41,z,.047,4.94)
  for(const [h,r] of [[.16,.42],[.51,.89],[1.1,.51],[1.62,.21]]){
    b.ring(foil,x,y+h,z,r,.051,flat,36)
    for(let i=0;i<9;i++){
      const a=i*tau/9
      b.line(m.gold,[[x,y+1.81,z],[x+r*.65*sin(a),y+h+.3,z+r*.65*cos(a)],[x+r*sin(a),y+h,z+r*cos(a)]],.024,9)
      if(h!==.51)continue
      b.ball(m.light,x+r*sin(a),y+h+.15,z+r*cos(a),.072,.177,.072)
      b.ball(m.pearl,x+r*sin(a),y+h-.18,z+r*cos(a),.049,.172,.049)
    }
  }
  b.ball(m.light,x,y+.38,z,.32,.47,.32)
}
export function opera(b){
  const floor=outline(0),cornice=outline(.51),ceiling=c+8.12
  b.solid(walnut,floor,.38,0,c,0,flat)
  b.solid(walnut,floor,.21,0,ceiling+.14,0,flat)
  // Inlay, padded banquette, lyric panels and organ screens.
  for(const [s,h,mat] of [[-.39,.018,foil],[-.53,.018,brass]])b.line(mat,seq(40,t=>[bow(t,s)[0],c+h,bow(t,s)[1]]),.027,44)
  rug(b,rose,X,c,-17.76,7.41,2.87)
  b.local(X,c,-14.23,pi)
  for(let i=-2;i<=2;i++){
    const x=i*1.53
    b.box(wine,x,2.33,0,1.45,3.41,.13)
    for(const j of sides){
      b.box(brass,x+j*.68,2.33,.11,.045,3.28,.04)
      b.box(m.gold,x,2.33+j*1.61,.11,1.37,.042,.04)
    }
    lyre(b,x,1.85,.19,.52)
    star(b,foil,x,3.23,.15,.19,8)
    if(i%2===0)light(b,x,1.34,.31,1.15)
  }
  b.box(walnut,0,.24,.44,7.64,.44,.82)
  for(let i=-4;i<=4;i++){
    b.ball(wine,i*.826,.491,.44,.469,.118,.458,12)
    b.ball(wine,i*.826,.79,.15,.448,.479,.15,12)
    b.ball(m.gold,i*.826,.79,.298,.04)
  }
  b.local()
  block(X,c,-14.71,7.71,1.13)
  chandelier(b,X,c+3.38,-17.81)
  for(const [rad,h,mat] of [[2.31,.076,walnut],[2.22,.052,foil],[1.61,.03,brass],[.48,.07,m.gold]]){
    b.ring(mat,X,ceiling-.145,-17.81,rad,h,flat,60)
  }
  for(let j=0;j<9;j++){
    const a=tau*j/9
    b.line(foil,[[.41,0],[1.27,-.28],[2.16,0],[1.27,.28],[.41,0]].map(([r,d])=>
      [X+r*cos(a+d),ceiling-.147,-17.81+r*sin(a+d)]),.035,21)
  }
  for(let j=0;j<18;j++){
    const a=tau*j/18
    b.rod(brass,[X,ceiling-.12,-17.81],[X+4.77*sin(a),ceiling-.12,-17.81+2.81*cos(a)],.037)
  }
  for(const [y,ext,h,mat] of [[c-.46,.52,.18,brass],[c-.31,.74,.17,black],[c-.14,.48,.16,m.ash],[c+4.93,.87,.23,m.ash],[c+5.13,.84,.16,ivory],[ceiling,.57,.31,ivory],[ceiling+.29,.77,.14,m.gold]]){
    const pts=outline(ext)
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[u,v]=pts[i],a=Math.atan2(z-v,u-x)
      b.box(mat,(x+u)/2,y,(z+v)/2,Math.hypot(u-x,z-v)+.29,h,.48,[0,a,0])
    }
  }
  for(const [i,[x,z]] of floor.entries()){
    // The turret itself forms the last pier and the return to the stage.
    if(i===floor.length-1)break
    const [u,v]=cornice[i]
    pier(b,u,c-.06,v,5.02,.231)
    pier(b,u,c+5.16,v,2.97,.159)
    pin(b,u,ceiling+.25,v,.96)
    if(!i)continue
    const [x0,z0]=floor[i-1],W=Math.hypot(x-x0,z-z0)
    b.local(x,c,z,Math.atan2(z-z0,x0-x))
    // The last bay dies into the round turret. Keep the mullions, glass
    // and curtains clear of the projecting stone window surrounds.
    const inset=i===floor.length-2?.52:0
    if(inset)b.box(m.stone,inset/2,4.09,0,inset,8.18,.29)
    windowBay(b,(W+inset)/2,0,W-inset,5.05,false,'stone')
    windowBay(b,(W+inset)/2,5.05,W-inset,3.13,false,'stone')
    const yaw=Math.atan2(z0-z,x-x0)
    if(!inset)silk(b,(x+x0)/2+.246*sin(yaw),c+.16,(z+z0)/2+.246*cos(yaw),W-.38,4.69,yaw)
    b.local(x,c,z,Math.atan2(z-z0,x0-x))
    b.box(walnut,W/2,5,.46,W+.13,.23,1.12)
    b.box(m.gold,W/2,5.96,1.02,W+.14,.089,.088)
    for(let j=0;j<=8;j++){
      const a=W*j/8
      b.drum(m.ash,a,5.46,1.02,.047,.92,.044,6)
      b.ball(ivory,a,5.43,1.02,.083,.194,.083,6)
    }
    if(i%2)bed(b,W/2,5.18,1.13,W*.82,.48,.54,30,true)
    else light(b,W*.5,4.32,.42,1.11)
    b.local()
  }

  // Shell roof over the bow. Radial copper seams converge at a gilded lyre.
  const hood=(t,u)=>[X-(R+.91)*(1-.42*u)*cos(t*pi),ceiling+.31+2.43*u+.39*sin(pi*u),Z+2.75*u-(D+.93)*(1-.33*u)*sin(pi*t)]
  b.put(sea,grid(60,12,(s,t)=>hood(1-s,t)))
  for(let i=0;i<=24;i++)b.line(i%3?brass:foil,seq(12,t=>hood(i/24,t)),i%3?.041:.073,15)
  b.line(foil,seq(44,t=>hood(t,1)),.115,48)
  for(const j of sides){
    b.solid(m.ash,[[X+j*R,ceiling],[X+j*(R+.91),ceiling+.29],[X+j*4.32,ceiling+2.74],[X+j*R,ceiling+2.74]],2.5,0,0,Z)
    support(b,X+j*5.82,3.01,-7.31,X+j*5.92,c-.64,-16.96)
  }
  // Stage house, projecting portico and a shallow classical pediment.
  b.local(X,0,-14,pi)
  b.box(m.ash,0,20.81,1.33,11.66,8.07,2.78)
  b.box(m.stone,0,20.78,2.74,10.82,6.88,.27)
  for(let i=-2;i<=2;i++){
    const x=i*2.04
    lightBay(b,x,19.17,2.92,1.66,4.29,3,true,black)
    b.box(m.gold,x,18.96,2.94,1.69,.23,.26)
    b.box(wine,x,18.24,2.94,1.68,1.05,.2)
    star(b,foil,x,18.26,3.12,.37,8)
  }
  for(let i=-2.5;i<=2.5;i++)pier(b,2.04*i,18.82,3.42,5.21,.247)
  for(const [y,w,h,f] of [[18.69,11.96,.38,m.ash],[18.93,11.81,.14,m.gold],[23.99,11.58,.21,m.ash],[24.35,11.82,.52,ivory],[24.68,12.34,.17,foil]]){
    b.box(f,0,y,3.16,w,h,1.49)
  }
  b.solid(ivory,[[-6.14,24.74],[0,27.31],[6.14,24.74]],3.94,0,0,-.09)
  b.solid(m.ash,[[-5.13,24.92],[0,26.98],[5.13,24.92]],.14,0,0,3.86)
  for(const j of sides){
    b.rod(foil,[0,27.45,3.94],[6.38*j,24.77,3.94],.123)
    b.rod(m.chalk,[0,27.27,3.98],[6.23*j,24.62,3.98],.128)
    for(let i=1;i<6;i++)star(b,m.gold,j*(.98+i*.55),25.32,4.04,.39-i*.044,7)
    pin(b,j*5.74,24.92,3.87,1.54)
  }
  lyre(b,0,25.07,4.11,1.09)
  for(let i=-11;i<=11;i++)b.box(m.ash,i*.495,24.15,4,.224,.16,.28)
  b.local()
  // Fly loft with a broken mansard set across the tall gable of the library.
  const loft=(x,y,z,w,d,up)=>{
    const a=seq(4,t=>[x+w*(t===0||t>.74?-1:1),z+d*(t<.5||t===1?-1:1)])
    for(let j=0;j<4;j++){
      const sheet=(s,t)=>[x+(a[j][0]*(1-s)+a[j+1][0]*s-x)*(1-.37*t**.68),y+t*up,z+(a[j][1]*(1-s)+a[j+1][1]*s-z)*(1-.54*t**.69)]
      b.put(sea,grid(18,10,(s,t)=>sheet(1-s,t)))
      for(let i=0;i<=15;i++)b.line(i%5?brass:foil,seq(11,t=>sheet(i/15,t)),i%5?.035:.077)
      b.rod(m.gold,sheet(0,0),sheet(1,0),.13)
      b.rod(black,sheet(0,1),sheet(1,1),.14)
    }
    b.box(slate,x,y+up,z,w*1.27,.23,d*.926)
  }
  loft(X,24.87,-8.46,7.23,6.98,4.61)
  for(const j of sides){
    for(const z of [-11.64,-5.32])pin(b,X+4.46*j,29.54,z,1.91)
    for(const z of [-12.62,-9.17,-5.84]){
      b.local(X+j*6.31,25.11,z,j*half)
      b.box(m.ash,0,1.12,-.18,1.73,2.5,1.71)
      lightBay(b,0,.19,.73,1.2,1.96,2,true)
      b.drum(sea,0,2.65,0,1.51,1,.25,6)
      b.local()
    }
  }
}

