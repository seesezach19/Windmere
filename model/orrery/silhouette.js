import {carve,opening} from '../../keep/apertures.js'
import {group,bench,m,half,tau,pi,sin,cos} from '../../keep/studio.js'
import {turret,chimney} from '../../keep/stone.js'
import {masonry,runoff,cushion} from '../../keep/courses.js'
import {banner} from '../../keep/rigging.js'
import {walnut} from '../../keep/timber.js'
import {flat,foil,star} from '../../keep/enamel.js'
import {bed} from './flora.js'
import {sides,light} from './joinery.js'
import {balcony,seq,brass,black,ivory,oak,slate,flame,lightBay,fold,gableEnd,pin,facet} from './craft.js'
import {west} from './west.js'
import {finishing} from './eaves.js'
import {east} from './east.js'

function astrolabe(parent,tick){
  const clock=group(parent,'The golden meridian',2,9.48,9.14)
  const b=bench(clock)
  b.drum(black,0,0,0,3.31,.95,3.29,72,flat)
  b.drum(m.gold,0,0,.57,3.06,.25,2.99,72,flat)
  b.drum(slate,0,0,.71,2.65,.127,2.65,72,flat)
  for(const [r,t,mat] of [[3.26,.163,m.ash],[3.06,.062,foil],[2.91,.066,brass],[2.58,.081,m.gold],[2.42,.036,foil],[1.97,.068,m.gold],[1.84,.027,foil],[.71,.027,foil],[.465,.064,brass]])
    b.ring(mat,0,0,.796,r,t,undefined,80,7)
  for(let i=0;i<60;i++){
    const a=tau*i/60,p=(r,da=0,z=.832)=>[sin(a+da)*r,cos(a+da)*r,z]
    b.rod(brass,p(i%5===0?2.02:2.26),p(2.39),.024)
    if(i%5)continue
    b.line(m.gold,[p(.24),p(1.27,.132),p(1.91),p(1.27,-.132),p(.24)],.039,17,5)
    b.rod(m.gold,p(.231),p(1.814),.11,.009)
    b.ball(m.light,...p(2.17,.23),.066)
    b.box(brass,...p(3.13),.168,.352,.23,[0,0,-a])
    b.ball(m.jewel,...p(3.13,0,.945),.069)
  }
  b.ball(foil,0,0,1.014,.328)
  b.ball(m.jewel,0,0,1.29,.146)
  for(const [h,L] of [[0,1.48],[1,2.254]]){
    const arm=group(clock,'Sun hand',0,0,.97+h*.091),q=bench(arm)
    q.rod(foil,[0,-.42,0],[0,L,0],.074,.03)
    q.ring(foil,0,L-.16,0,.097,.033)
    q.end()
    tick.push(t=>arm.rotation.z=h?-.86-t*.019:1.16-t*.00159)
  }
  b.end()
}
export function clockFront(parent,b,tick,projection=0){
  astrolabe(parent,tick)
  // Two nested archivolts form the feet of the round clock case.
  for(const j of sides){
    for(const [z,r,mat] of [[8.47,.352,m.ash],[8.87,.194,walnut],[9,.08,m.gold]]){
      const profile=[[2+j*3.14,0,z],[2+j*3.14,3.46,z],[2+j*2.84,4.92,z],[2+j*1.53,6.54,z],[2,7.37,z]]
      b.line(mat,profile,r,24,7)
    }
    const x=2+j*4.81
    b.local(x,0,8.08+projection)
    b.box(m.stone,0,6.34,.23-projection/2,2.91,12.68,.71+projection)
    masonry(b,2.91,.06,12.77,.583,214+j,false,0,
      runoff([[-1.09*j,6.67,.36,2.45],[.83*j,6.67,.47,1.57],
        [.07,4.98,.24,1.74],[.66*j,1.37,.49,1.39],[1.12*j,12.46,.53,2.73]]))
    for(const k of sides){
      b.box(ivory,k*1.38,6.4,.63,.27,12.8,.25)
      b.box(brass,k*1.41,6.4,.778,.054,12.82,.046)
    }
    for(const h of [.33,.61,6.68,12.47,12.86])b.box(h===12.47?brass:m.ash,0,h,.55-projection/2,3.31,.18,.88+projection)
    for(const [a,Y,L] of [[-1.19,.7,.79],[-.55,.7,.48],[1.21,.7,.51],[.91,6.77,.71],[-1.33,6.77,.53],[-1.17,12.95,.55]]){
      cushion(b,Math.round(97*a+62*Y+j),(dx,dz,h)=>[a*j+dx,Y+h,.892+dz],L,.303,.107)
    }
    b.local()
    light(b,x,4.07,9.15+projection,1.99)
    b.rod(m.ebony,[x,4.66,9.16+projection],[x,5.08,8.67+projection],.085)
    banner(parent,x,12.81,8.74+projection,0,1.29)
    banner(parent,2+j*6.6,7.53,9.06,0,.83)
  }
  b.box(walnut,2,12.48,8.27,15.86,.69,.41)
  b.box(brass,2,12.94,8.27,15.97,.162,.71)
  b.box(slate,2,12.67,7.16,16.14,.416,2.55)
  for(let x=-5.8;x<10;x+=.54)b.box(m.gold,x,12.19,8.49,.15,.24,.27)
  balcony(b,2,.26,8.34,3.57,2.18,{knees:0,flowers:!projection})
  // Keep all three boxes out on the bow, clear of the deeper clock piers.
  if(projection)for(const t of [.25,.5,.75]){
    const x=2-3.57*cos(pi*t),z=8.34+2.18*sin(pi*t)
    b.box(walnut,x,.315,z,1.02,.28,.42,[0,Math.atan2(-2.18*cos(pi*t),3.57*sin(pi*t)),0])
    bed(b,x,.415,z,.91,.37,.43,19,true)
  }
  for(let j=-3;j<=3;j++)bed(b,2+j*.81,.911,10.12-.068*j*j,.93,.43,.425,15,true)
  // Stone shoulders project past the nave toward the two flanking bays.
  for(const [x,W] of [[-8.08,3.69],[12.27,4.37]]){
    b.local(x,0,7.34)
    b.box(m.ash,0,2.71,.08,W,5.48,.7)
    masonry(b,W,.1,5.52,.45,74,false,0,
      runoff([[-1.25,5.42,.51,2.02],[1.5,5.42,.46,2.97],[-.87,.76,.47,.71]]))
    lightBay(b,0,.66,.591,1.91,4.41,3,true,m.ash)
    b.box(ivory,0,5.49,.41,W+.21,.23,.68)
    b.local()
  }
}
export function tower(root,b,x,z,y,h,R,spire,lights,s=1.32,lean=0,base="braced"){
  const stem=group(root,'Limestone turret',x,y,z)
  stem.scale.setScalar(s)
  const windows=lights.map(([u,H,w,n=5])=>[u/s,H/s,w/s,n])
  turret(stem,'Clock court',0,0,0,(h-y)/s,R/s,spire/s,windows,lean/s)
  if(y>.1&&base!=="shaft"){
    b.drum(m.ash,x,y-.37,z,R*.77,.711,R*1.038,28)
    b.drum(brass,x,y-.63,z,R*.808,.114,R*.84,28)
    b.drum(oak,x,y-1.25,z,.224,1.23,R*.79,24)
    b.ball(m.gold,x,y-1.94,z,.18,.27,.18)
    if(base==="braced")b.line(walnut,[[x,y-1.52,z],[x,y-2,z-.37],[x,y-2.8,z-1.6]],.23)
  }
}
function bridge(b){
  // Tangent ribs open into a tall sky court between the two stair wings.
  for(const v of [-1.63,6.08]) {
    const sign=v>0?1:-1
    for(const j of sides){
      const u=j===-1?-6:10
      for(const [drop,dz,r,mat] of [[-.3,0,.26,black],[.02,.07,.145,oak],[.33,0,.057,brass],[.18,.146,.047,foil]]){
        const a=v+sign*dz
        b.line(mat,[[u,15.37,a],[u-j*.18,18.26-drop,a],[u-j*1.48,20.39-drop,a],[u-j*4.2,21.34-drop,a],[2,21.61-drop,a]],r,28,7)
      }
      for(let i=0;i<4;i++)b.ring(brass,u-j*(.57+i*.561),20.96+i*.171,v,.516-.113*i,.057)
    }
    for(const [Y,mat,w] of [[21.73,walnut,.31],[21.946,brass,.069],[26.07,black,.27],[26.29,foil,.08]])
      b.box(mat,2,Y,v,16.2,w,.67)
    for(let i=0;i<=8;i++){
      const x=-6+i*2
      b.box(black,x,24.14,v,.18,4.224,.49)
      b.box(m.gold,x,24.14,v+sign*.25,.033,4.245,.07)
      if(i%3!==1){
        bed(b,x,26.35,v+.206*sign,1.74,.46,.65,40,true)
        if(i!==4)bed(b,x+.13,21.92,v+.32*sign,1.45,.42,.61,34,true)
      }
    }
    for(const x of [-4.55,8.77])bed(b,x,22.03,v+.45*sign,1.84,.56,1,54,true)
  }
}
export function support(b,x,y,z,X,Y,Z){
  const path=[[x,y,z],[x+.135*(X-x),y+.47*(Y-y),z+.28*(Z-z)],[x+.483*(X-x),Y-.91,z+.69*(Z-z)],[X,Y,Z]]
  b.line(black,path,.421,18,8)
  b.line(oak,path.map(([u,v,w])=>[u,v+.37,w]),.234)
  const d=Math.hypot(X-x,Z-z),dx=(Z-z)/d,dz=(x-X)/d
  for(const j of sides)b.line(foil,path.map(([u,v,w])=>[u+dx*j*.39,v-.127,w+dz*j*.39]),.056)
  for(const point of [path[0],path[1],path[2]]){
    const [u,v,w]=point
    b.rod(brass,[u-dx*.445,v,w-dz*.445],[u+dx*.445,v,w+dz*.445],.177,.177,10)
    for(const j of sides)b.ball(m.gold,u+dx*j*.445,v,w+dz*j*.445,.106)
  }
  b.rod(walnut,path[1],[X,Y-.23,Z],.17,.142)
  b.drum(brass,X,Y-.15,Z,.32,.54,.43,10)
  b.drum(m.gold,x,y,z,.544,.14,.567,10)
}
function substructure(b){
  for(const v of [-3,7.12]){
    const curve=[[-14.38,-.29,v],[-14.91,2.82,v],[-16.41,5.24,v],[-18.84,6.66,v]]
    b.line(black,curve,.257,22,8)
    b.line(brass,curve.map(([X,Y,Z])=>[X-.156,Y,Z+.175]),.065,19)
  }
  // Brackets under the organ loft and owlery. The outer edge of the
  // library inclines, so start at the wall above the porch canopy.
  for(const z of [-1.87,2,5.91]){
    support(b,-19.11,8.26,z,-26.9,13.54,z)
  }
  // The two rear projections are carried on the OUTSIDE of the vault and
  // library. A diagonal starting at the motor would pierce both rooms.
  for(const [x,z,X] of [[-14.46,-3.31,-18.85],[20.66,-4.23,22.45]]){
    for(const Z of [-8.52,-13.64])support(b,x,.16,z,X,8.12,Z)
    b.box(black,X,7.98,-8.88,.58,.4,10.41)
    b.box(brass,X,7.765,-8.88,.59,.055,10.5)
  }
  for(const [x,X,z,Z,y] of [[-14.91,21,-3,7,0],[-19,-6,-14,6,8.45],[10,22.5,-14,6,8.45],[-6,10,-14,-11,8.45]]){
    for(const [h,H,mat] of [[-.26,.42,walnut],[-.43,.072,brass],[-.083,.065,m.gold]]){
      for(const v of [z,Z])b.box(mat,(x+X)/2,y+h,v,X-x+.44,H,.47)
      for(const u of [x,X])b.box(mat,u,y+h,(z+Z)/2,.473,H,Z-z)
    }
    for(let u=x+.29;u<X;u+=.94)b.box(walnut,u,y-.47,Z,.19,.46,.51,[-.4,0,0])
    // The hall projects a metre past both flanking sills. Continue the
    // planter line only along the outer faces of the rooms.
    for(let u=x+1.12;u<X-.91;u+=3.8){
      if(Z<0 || (y===0 && u>-7.16 && u<11.16))continue
      bed(b,u,y+.023,Z+.51,1.83,.28,.37,19,true)
    }
  }
}
function north(root,b){
  // A compass on the wall below the rear stair landing.
  b.local(2,3.19,-8.42,pi)
  b.drum(black,0,0,0,2.34,.32,2.35,48,flat)
  b.drum(slate,0,0,.162,2.17,.132,2.17,48,flat)
  for(const R of [2.28,2.05,1.67,.52])b.ring(foil,0,0,.263,R,.055,undefined,48)
  star(b,foil,0,0,.294,1.87)
  b.ball(m.jewel,0,0,.43,.28)
  for(let i=0;i<24;i++)b.box(m.gold,1.88*sin(i*pi/12),1.88*cos(i*pi/12),.26,.063,i%3?.129:.249,.084,[0,0,-i*pi/12])
  b.local()
  // Inner gallery and return wings are inferred from the plan. Eaves face
  // outward, away from the walking line behind the chart landing.
  fold(b,2,12.61,-8.71,16.44,6.15,2.18,-.55,.26)
  gableEnd(b,2,12.61,-14.49,16.4,2.14,-.55)
  balcony(b,2,8.43,-14.15,6.77,-2.14,{knees:0})
  // Carry the gallery back to its two masonry corner piers. Keep the
  // chart landing open all the way to the diagonal under the stair.
  for(const x of [-5.71,9.85]){
    const left=x<0
    const post=left?-6.25:10.3
    support(b,post,.13,-7.95,post,8.08,-13.98)
    b.box(walnut,post,7.94,-11.09,.68,.55,6.2)
    const u=left?-4.06:8.06
    b.line(walnut,[[post,5.86,-11.7],[post,7.17,-13.76],[u,8.12,-15.04]],.26)
    b.box(walnut,u,8.12,-14.53,.53,.45,1.17)
    b.drum(brass,u,8,-15.04,.284,.22,.311,10)
  }
  for(const j of sides){
    const x=2+j*8.44
    b.box(walnut,x,14.91,-14.286,.49,13.36,.5)
    banner(root,x,20.67,-14.38,pi,1.36)
  }
  for(const [x,z,y,H] of [[-17.51,-7.74,23.9,29.2],[-15.81,-9.16,24,28.57],[20.9,-10.51,24,29.63],[22.5,-11.75,13.1,20.32]]){
    const p=group(root,'Chimney',x,y,z)
    p.scale.setScalar(1.29)
    chimney(p,0,0,0,(H-y)/1.29,.391)
  }
  for(const [x,y,z,r] of [[-12.4,21.61,-14.24,6.46],[16.23,21.61,-14.24,6.3]]){
    balcony(b,x,y,z,r,-1.41,{knees:0})
    // The brackets land on mullions instead of disappearing into panes.
    for(const j of sides){
      const p=x+j*r/3
      b.line(walnut,[[p,y-2.89,z+.13],[p,y-1.38,z-.24],[p,y-.43,z-1.21]],.183)
      b.line(m.gold,[[p,y-2.87,z-.047],[p,y-1.39,z-.417],[p,y-.58,z-1.33]],.045)
      const u=x+j*4.23
      light(b,u,y+1.46,z-.44,1.74)
      b.rod(brass,[u,y+1.93,z-.44],[u,y+3.12,z-.44],.047)
      b.rod(brass,[u,y+3.12,z-.44],[u,y+3.12,z+.33],.087)
    }
  }
}
export function tracery(parent,tick=[]){
  const b=bench(group(parent,'Clock court'))
  bridge(b)
  clockFront(parent,b,tick)
  substructure(b)
  north(parent,b)
  finishing(b)
  // From the mill toward the glasshouses, each spire has its own sill,
  // spring, lantern band and finial. The paired gate piers ground the dial.
  tower(parent,b,-21.39,7.57,14.08,24.18,1.574,6.91,[[.7,2.91,1.11],[4.66,2.73,1.01],[8,1.43,.91]],1.86,.13)
  tower(parent,b,-5.86,9.51,7.16,25.61,1.974,6.34,[[1.02,3.56,1.35],[7.96,3.21,1.42],[14.77,2.88,1.24]],1.52,-.15)
  tower(parent,b,10.51,8.19,5.83,16.74,1.94,4.76,[[1.43,2.84,1.28],[6.88,3.17,1.41]],1.67,.04)
  tower(parent,b,20.18,9.58,7.03,16.75,1.57,5.09,[[1.41,2.58,1.06],[5.95,2.71,1.14]],1.13,.12)
  for(const j of sides){
    tower(parent,b,2+j*7.63,9.16,.01,10.43,1.23,2.65,[[1.12,3.68,.94],[6.84,2.88,1.02]],1.23,-.083)
    tower(parent,b,2+j*10.44,7.73,5.52,11.74,1.05,2.86,[[.72,2.68,.79],[3.92,1.57,.83]],1.17,.088)
  }
  b.end()
  // The bowed roof needs the window's matching curved rake. A straight
  // timber infill would break through the two slopes beside the rose.
  west(parent,tick,{curvedRake:true})
  east(parent)
  // Trim ornamental ribs flush with the south glazing beside the four-poster.
  carve(parent,[opening(10.11,20.87,3.39,7.97,5.58,6.897)])
}


