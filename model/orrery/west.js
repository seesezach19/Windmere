import {Group} from 'three'
import {m,bench,group,grid,pi,tau,half,sin,cos} from '../../keep/studio.js'
import {armillary,foil,star} from '../../keep/enamel.js'
import {mill} from '../../keep/mill.js'
import {walnut} from '../../keep/timber.js'
import {light,sides,libraryX} from './joinery.js'
import {bed} from './flora.js'
import {lightBay,facet,balcony,fold,gableEnd,seq,brass,black,slate,oak,pane,flame} from './craft.js'

// A mullioned front rising through two landings. Outside it reads as one
// pointed arch. Inside it lights the book gallery and both garden stairs.
function greatWindow(b,x,Y,z,fit){
  const W=6.39,H=12.4,rise=6.96,spring=Y+H-rise
  const apex=(t,j,offset=0)=>[x+j*(W+offset)*(1-t*t),spring+(rise+offset)*(1.48*t-.48*t*t),z]
  for(const j of sides){
    for(const [off,rad,mat,depth] of [[.28,.197,black,.06],[.098,.051,foil,.225],[-.025,.12,oak,.03],[-.164,.041,m.gold,.141]]){
      const path=seq(16,t=>apex(t,j,off)).map(([X,h,v])=>[X,h,v+depth])
      b.line(mat,path,rad,20,7)
      b.rod(mat,[path[0][0],Y,z+depth],path[0],rad,rad,8)
    }
    const edge=seq(18,t=>apex(t,j)).map(([X,h])=>[X,h])
    const rake=fit?seq(24,t=>[x+j*(W+.35)*(1-t)+.27*t*t,28.88+5.12*(.63*t+.37*t*t)]):
      [[x+j*(W+.35),28.91],[x-.05,34.21]]
    b.solid(oak,[[x+j*(W+.35),Y],...rake,...edge.reverse(),[x+j*W,Y]],.27,0,0,z-.35)
  }
  const head=seq(22,t=>apex(t,-1)).concat(seq(22,t=>apex(1-t,1)).slice(1))
  b.solid(pane,head.map(([X,H])=>[X,H]),.021,0,0,z-.093)
  b.box(black,x,32.35,z-.027,.24,2.77,.33)
  star(b,foil,x,32.16,z+.17,.67)
  for(const j of sides){
    b.rod(black,[x+j*.11,31.42,z],[x+j*3.81,30.53,z],.103)
    b.rod(brass,[x+j*.12,31.42,z+.091],[x+j*3.79,30.53,z+.091],.031)
    b.line(black,[[x+j*2.14,spring+2.88,z+.12],[x+j*1.78,spring+4.33,z+.12],[x,spring+6.64,z+.12]],.072)
  }
  for(let i=-1;i<=1;i++){
    const u=x+i*4.21,high=spring+(i?3.18:3.78)
    // Allow room for both jambs and a single shaft at each meeting.
    lightBay(b,u,Y,z,4.02,high-Y,4)
    for(const j of sides){
      if(i===0||i===j){
        b.drum(walnut,u+j*2.105,(Y+high-.61)/2,z+.037,.123,high-Y-.61,.093,8)
        for(const h of [Y+.15,spring,spring+.23])b.drum(foil,u+j*2.105,h,z+.037,.164,.13,.194,8)
      }
      b.line(brass,[[u+j*2.08,high-.61,z],[u+j*1.48,high+.132,z],[u,high+.97,z]],.054)
    }
  }
  // A circular eight petal rose in the gable.
  const y=Y+10.054
  for(const [r,f] of [[1.6,black],[1.42,brass],[1.26,oak],[.52,foil],[.3,flame]])b.ring(f,x,y,z+.27,r,.083,undefined,42)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    const p=(r,t)=>[x+r*sin(a+t),y+r*cos(a+t),z+.24]
    b.line(foil,[p(.35,0),p(.873,.29),p(1.22,0),p(.873,-.29),p(.35,0)],.068,12)
    b.ball(m.lamp,...p(.88,0),.144)
  }
  b.box(walnut,x,Y-.21,z,13.66,.413,.54)
  b.box(m.gold,x,Y-.143,z+.27,13.66,.051,.086)
}
export function west(parent,tick,design){
  const shell=group(parent,'West • rose window and mill'),b=bench(shell)
  // Faceted side casing gives the gallery actual depth behind the glass.
  for(const j of sides){
    const X=j<0?-19:-6
    b.box(walnut,X,23.57,7.51,.32,10.98,3.2)
    b.box(m.brass,X,18.47,7.51,.38,.21,3.22)
    b.box(m.brass,X,28.66,7.51,.38,.21,3.22)
    b.rod(walnut,[X,17.05,6],[X,18.36,8.99],.294,.19)
  }
  b.box(black,-12.5,18.31,7.56,13.11,.36,3.19)
  greatWindow(b,-12.5,18.52,9.04,design)
  // Ceiling tracery seen from the landing.
  for(const z of [.13,4.89,8.41])for(const j of sides){
    const curve=[[-12.5+6.4*j,26.55,z],[-12.5+5.32*j,29.04,z],[-12.5+2.1*j,31.77,z],[-12.5,33.51,z]]
    b.line(walnut,curve,.168)
    b.line(m.gold,curve.map(([x,y,v])=>[x,y-.153,v]),.042)
  }
  fold(b,-12.49,28.91,9.61,14.99,12.31,5.19,.27)
  gableEnd(b,-12.49,28.91,-2.59,14.57,5.19,.27)
  if(!design?.stage){
    fold(b,-12.4,24.78,-1.95,14.54,12.95,5.67,-.73,.48)
    gableEnd(b,-12.4,24.78,-2.46,14.33,5.67,-.73)
    gableEnd(b,-12.4,24.78,-14.36,14.33,5.67,-.73)
  }
  // Lower glazed sound chamber, below the library window.
  facet(b,[-19,6.19],[-6,6.19],8.4,9.92,4)
  for(let i=0;i<5;i++){
    const u=-19+i*3.25
    b.rod(black,[u,15.36,6.27],[u,18.26,8.95],.18,.11,7)
    b.line(brass,[[u,15.34,6.37],[u,17.16,7],[u,18.21,9.12]],.062)
  }
  balcony(b,-12.47,18.21,8.94,6.76,1.32,{knees:0})
  balcony(b,-13.01,6.72,7.11,7.08,2.04,{knees:0})
  // Return the gallery brackets onto the curving window piers. Short
  // radial knees left a row of open tubes in the view from the desk.
  for(const i of [0,1,2]){
    const y=2.81,x=libraryX(-19+13*i/3,y)
    const a=pi*(.22+.245*i),u=-13.01-6.93*cos(a),z=7.11+1.97*sin(a)
    const path=[[x,y,7.208],[x,3.82,7.516],[(x+u)*.5,5.66,z-.491],[u,6.514,z]]
    b.box(walnut,x,y,7.242,.378,.716,.24)
    for(const j of sides)b.box(brass,x,y+.281*j,7.252,.393,.064,.273)
    b.line(black,path,.158,21,8)
    b.line(brass,path.map(([p,h,q])=>[p,h-.066,q+.137]),.028,21)
  }
  for(const [x,y,z] of [[-18.51,6.83,8.47],[-16.92,6.83,8.92],[-18.49,18.35,9.74],[-11.71,18.35,10.31],[-14.97,.23,7.5]]){
    bed(b,x,y,z,1.94,.55,.94,43,true)
  }
  for(const u of [-17,-13,-9]){
    lightBay(b,u,7.14,7.29,3.78,3.72,3)
  }
  b.box(black,-12.93,7.98,7.43,13.77,.3,.39)
  b.line(black,[[-13.43,0,7.19],[-14.26,3.18,7.41],[-17.86,6.37,7.78]],.24)
  b.line(brass,[[-13.43,0,7.39],[-14.26,3.18,7.61],[-17.86,6.37,7.98]],.049)
  // A smaller leaded roof and a lifted pair of eaves over the owl roost.
  fold(b,-22.88,20.414,6.72,9.85,9.28,4.54,.68,.16)
  gableEnd(b,-22.88,20.414,6.39,9.52,4.46,.68)
  gableEnd(b,-22.88,20.414,-2.22,9.52,4.46,.68)
  lightBay(b,-22.45,20.46,6.58,2.78,2.99,3,true)
  facet(b,[-27,5.99],[-19,5.99],13.87,6.56,3)
  balcony(b,-23.14,14.1,6.1,4.68,1.57,{knees:2.18})
  // Offset timber oriel with an illuminated tellurion.
  balcony(b,-10.17,18.58,9.07,1.47,.94,{knees:0,rail:false,flowers:false})
  armillary(b,-10.46,20.77,8.12,1.26)
  b.drum(brass,-10.46,19.13,8.12,.52,1.13,.27,12)
  for(const X of [-17.12,-13.7,-10.51]){
    light(b,X,24,8.31,1.17)
    b.rod(brass,[X,24.41,8.31],[X,24.41,9.08],.049)
  }
  b.end()
  // Keep the actual meshed gearing and hand-stitched sails. The old mill
  // house is replaced by the lower bay of the reading gallery.
  const gears=group(shell,'Windshaft',-13.54,12.41,10.55)
  const tmp=new Group()
  const turn=mill(tmp),bearing=tmp.getObjectByName('Mill bearings')
  gears.add(bearing)
  bearing.position.set(0,0,0)
  gears.scale.setScalar(1.69)
  const mount=bench(gears)
  mount.rod(black,[0,0,-2.62],[0,0,-.18],.81,.49,12)
  for(const j of sides){
    mount.rod(walnut,[j*1.87,-1.86,-2.52],[0,0,-.44],.12)
    mount.rod(foil,[j*1.87,-1.8,-2.4],[0,.063,-.39],.031)
  }
  mount.end()
  tick.push(t=>turn(.014+.057*t))
}

