import * as T from 'three'
import {m,pi,half,tau,grid,cos,sin} from '../../keep/studio.js'
import {walnut} from '../../keep/timber.js'
import {foil,star} from '../../keep/enamel.js'
import {sides,glass} from '../orrery/joinery.js'
import {brass,seq} from '../orrery/craft.js'
import {c} from '../orrery/plan.js'

// Return the flanking ribs onto the faces of the new stone piers. The
// clock case itself carries the south span in place of a rib over the dial.
export function hallRib(j,curve){
  if(j===4)return false
  if(j===3||j===5){
    curve[0]=[j===3?5.12:-1.12,7.65,7.61]
    curve[1]=[curve[0][0],9.12,7.49]
  }
  if(j===9||j===10){
    curve[0]=[-5.43,8.17,j===9?-3.31:-7.69]
    curve[1]=[-5.36,9.25,curve[0][2]]
  }
  return true
}

// The music salon starts behind this bay. Finish the window at the
// underside of its joist, then panel over the back of the salon wall.
export function seatWindow(b,H){
  const top=c-.42,sill=.76
  b.local(-6,0,-5.5,half)
  b.box(m.stone,0,sill/2,0,4.1,sill,.32)
  b.box(m.ash,0,sill,0,4.38,.15,.49)
  b.box(glass,0,(top+sill)/2,0,4.1,top-sill,.019)
  for(const x of [-1.025,0,1.025]){
    b.box(m.ebony,x,(top+sill)/2,0,.061,top-sill,.1)
    b.box(m.brass,x,(top+sill)/2,.055,.019,top-sill,.021)
  }
  for(let y=sill+1.42;y<top;y+=1.42)b.box(m.brass,0,y,0,4.1,.046,.066)
  for(const s of sides){
    b.box(m.stone,s*2.275,top/2,0,.45,top,.31)
    b.box(m.ash,s*2.05,top/2,0,.16,top,.42)
    b.box(m.ash,s*2.5,top/2,0,.25,top,.46)
    b.box(m.chalk,s*2.05,top-.13,0,.275,.2,.52)
  }
  b.box(m.cream,0,(top+H)/2,.23,5,H-top-.08,.34)
  for(const y of [top+.17,H-.31]){
    b.box(walnut,0,y,.26,5,.34,.45)
    b.box(foil,0,y-.114,.489,5,.029,.028)
  }
  for(const s of sides)b.box(m.ash,s*2.19,(top+H)/2,.406,.29,H-top-.08,.126)
  for(let i=-1;i<=1;i++){
    const x=1.31*i,y=(top+H)/2-.08
    b.box(walnut,x,y,.411,1.24,2.04,.05)
    b.box(m.blue,x,y,.438,1.067,1.86,.034)
    for(const s of sides){
      b.box(brass,x+s*.535,y,.456,.023,1.88,.036)
      b.box(brass,x,y+s*.93,.456,1.09,.023,.036)
    }
    star(b,foil,x,y,.462,i?.23:.393)
  }
  b.local()
}

// The glazing, curved reveal and gilded border share one pointed profile.
// The stone around it continues up behind the dial without a flat cut
// through the crown. Local +Z faces the hall.
export function clockWindow(b,zodiac){
  b.local(2,0,8,pi)
  const R=2.91,spring=3.38,rise=2.92,sill=.17
  const point=(t,s,d=0)=>[s*(R-d)*(1-t*t),spring+(rise-d)*t*(1.36-.36*t)]
  const head=[...seq(32,t=>point(t,1)),...seq(32,t=>point(1-t,-1)).slice(1)]
  b.solid(m.stone,[[-3.04,0],[-3.04,12.79],[3.04,12.79],[3.04,0],[R,0],...head,[-R,0]],.42,0,0,-.21)
  b.box(walnut,0,6.55,.217,6.04,.16,.14)
  b.box(foil,0,6.55,.289,6.05,.038,.023)
  zodiac(b,0,8.73,.309,1.91)
  b.put(glass,new T.ShapeGeometry(new T.Shape([[R,sill],...head,[-R,sill]].map(p=>new T.Vector2(...p)))))
  const blue=glass.clone()
  blue.color.setHex(0x348ca7)
  blue.emissive.setHex(0x0c465c)
  blue.opacity=.68
  b.box(walnut,0,sill/2,0,6.02,sill,.51)
  b.box(foil,0,sill,.23,6.03,.043,.07)
  for(const s of sides){
    for(const [d,z,r,mat] of [[0,.2,.103,walnut],[.078,.258,.024,foil],[.104,.04,.034,brass],[.305,.04,.034,brass]]){
      b.line(mat,seq(32,t=>[...point(t,s,d),z]),r,42,8)
      b.box(mat,s*(R-d),(spring+sill)/2,z,2*r,spring-sill,2*r)
    }
    b.put(blue,grid(32,1,(t,v)=>[...point(t,s,.104+.201*v),.021]))
    b.put(blue,new T.PlaneGeometry(.201,spring-sill),s*(R-.205),(spring+sill)/2,.021)
    for(let i=0;i<8;i++){
      const edge=d=>[...point(i/8,s,d),.04]
      b.rod(foil,edge(.104),edge(.305),.022)
    }
    const high=point(Math.sqrt(1-1.75/(R-.305)),s,.305)[1]
    for(const [x,h] of [[.58,4.55],[1.75,high]]){
      b.box(m.ebony,s*x,(sill+h)/2,.045,.06,h-sill,.09)
      b.box(foil,s*x,(sill+h)/2,.094,.021,h-sill,.018)
    }
    b.line(brass,[[s*2.6,spring,.057],[s*1.75,4.16,.057],[s*.58,3.51,.057],[0,3.19,.057]],.034,26,7)
    b.line(brass,[[s*1.75,high,.057],[s*1.13,4.64,.057],[s*.58,4.55,.057]],.034,14,7)
    b.ball(foil,s*1.75,4.16,.068,.071)
    b.box(brass,s*R,spring,.195,.26,.102,.243)
  }
  b.ball(foil,0,3.19,.057,.094,.123,.069,12)
  for(const y of [1.24,2.31])b.box(brass,0,y,.032,2*R,.037,.046)
  // A small rose of radial lights echoes the clock, above the lake view.
  const y=4.85
  b.put(blue,new T.CircleGeometry(.658,48),0,y,.035)
  for(const r of [.65,.55])b.ring(foil,0,y,.084,r,.029,undefined,48)
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8
    b.rod(brass,[0,y,.072],[.65*cos(a),y+.65*sin(a),.072],.022)
    b.ball(foil,.606*cos(a),y+.606*sin(a),.088,.048)
  }
  b.rod(brass,[0,y+.65,.075],[0,6.01,.075],.027)
  star(b,foil,0,y,.101,.539)
  b.ball(m.lamp,0,y,.156,.158,.158,.076,16)
  b.local()
}
