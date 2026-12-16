import {group,bench,m,half,pi,tau,cos,sin,seed} from './studio.js'
import {masonry,spireTiles,cushion,runoff} from './courses.js'

// Carved lancets share one spring line for glass, tracery, keystone and drip mould.
export function lancet(b,x,y,z,w,h,lit=1,trim=m.ash){
  const r=w*.5, rise=r*1.3,post=h-rise,top=y+post
  const p=(d,t,offset=0,depth=0)=>[x+d*(r+offset)*(1-t*t),top+(rise+offset)*(t*1.25-.25*t*t),z+depth]
  const pts=[[x-r,y],[x+r,y]]
  for(const d of [1,-1])for(let i=0;i<7;i++){
    const v=p(d,d===1?i/7:1-i/7)
    pts.push(v.slice(0,2))
  }
  b.solid(lit===1?m.lamp:lit===2?m.light:m.night,pts,.04,0,0,z)
  const thickness=.056+w*.042
  for(const d of [-1,1]){
    b.box(trim,x+d*(r+thickness*.45),y+post/2,z,w*.056+.054,post,.251)
    b.box(m.brass,x+d*(r-.029),y+post/2,z+.061,.057,post,.068)
    b.box(m.chalk,x+d*(r+thickness*.45),top,z,.19*w+.072,.092,.324)
    b.line(trim,[0,.22,.52,.76,1].map(t=>p(d,t,thickness*.51,.037)),thickness*.78,8,6)
    b.line(m.brass,[0,.22,.52,.76,1].map(t=>p(d,t,-.025,.075)),.034,7,5)
    b.line(m.copper,[[x+d*r,top-.21*w,z+.058],[x+d*r*.51,top+.06*w,z+.058],[x,top-.18*w,z+.058]],.03,8)
  }
  b.box(m.brass,x,y+h*.497,z+.06,.056,h,.08)
  b.box(m.copper,x,y+.435*post,z+.065,w,.052,.082)
  b.box(trim,x,y-.045,z,w+.34,.125,.41)
  b.box(m.brass,x,y-.118,z,w+.18,.047,.33)
  b.ball(m.gold,x,top+rise+.049,z+.069,.092,.124,.096,6)
}
export function finial(b,y,size=1){
  b.drum(m.brass,0,y,0,.208*size,.31*size,.089*size,12)
  b.ball(m.gold,0,y+.161*size,0,.142*size,.193*size,.142*size)
  b.drum(m.gold,0,y+.59*size,0,.064*size,.807*size,.004,9)
  b.drum(m.gold,0,y+.285*size,0,.133*size,.057*size,.154*size,12)
}
// Keep the copper moon and the arrow on the bent tip of the tiled roof.
function moonVane(b,y){
  b.drum(m.brass,0,y+.47,0,.046,1.04,.031,10)
  b.ball(m.gold,0,y+.235,0,.105)
  b.rod(m.gold,[-1.36,y+.49,0],[1.05,y+.49,0],.033)
  b.solid(m.gold,[[.79,.315],[1.296,.49],[.79,.665],[.889,.49]],.062,0,y,-.031)
  for(let i=0;i<3;i++){
    const x=-.685-i*.279
    b.solid(m.gold,[[x-.397,.246],[x-.206,.246],[x,.49],[x-.206,.734],
      [x-.397,.734],[x-.188,.49]],.051,0,y,-.0255)
  }
  const arc=[]
  for(let i=0;i<=20;i++)arc.push([.334*cos(.37*pi+i*1.26*pi/20),.974+.334*sin(.37*pi+i*1.26*pi/20)])
  for(let i=1;i<16;i++)arc.push([.141-.301*sin(i*pi/16),.974-.302*cos(i*pi/16)])
  b.solid(m.gold,arc,.082,0,y,-.041)
  b.ball(m.light,.116,y+.964,0,.084)
}
export function turret(parent,name,x,z,bottom,top,r,spire,windows,lean){
  const tower=group(parent,name,x,0,z)
  const b=bench(tower)
  b.drum(m.stone,0,(bottom+top)/2,0,r,top-bottom,r,48)
  const key=Math.round(371*x+429*z+712*top)
  const damp=name==='Clock court',rand=seed(72*key+491)
  const drips=[]
  if(damp){
    for(const [from,,w,n,offset=0] of windows){
      for(let j=0;j<n;j++){
        const a=tau*j/n+offset
        const side=rand()<.5?-1:1
        drips.push([a*r+side*(w/2+.061),from-.39,.2+.18*rand(),.71+rand()*1.62])
        if(rand()<.43)continue
        const angle=a+side*.38*w/r
        cushion(b,Math.round(313*a+19*from+key),(x,z,h)=>{
          const radius=r+.107+z,t=angle+x/r
          return [radius*sin(t),from+.004+h,radius*cos(t)]
        },.27+rand()*.36,.17,.072)
      }
    }
    for(let i=0;i<7;i++)drips.push([r*tau*i/7,top-.48,.24,1.2+rand()])
  }
  masonry(b,tau*r,bottom,top,r,key,true,0,damp?runoff(drips,tau*r):null)
  for(const [y,s,h,f] of [[bottom,.99,.27,m.ash],[bottom+.123,1.047,.121,m.gold],
    [top-.54,1.025,.103,m.ash],[top-.373,1.04,.082,m.brass],[top-.169,1.155,.297,m.ash]]){
    b.drum(f,0,y,0,r*s,h,r*s,40)
  }
  for(const [from,h,w,n,offset=0] of windows){
    for(let i=0;i<n;i++){
      const a=tau*i/n+offset
      b.local(r*sin(a),0,r*cos(a),a)
      lancet(b,0,from,from>=16.75?.092:.014,w,h,i%3===2?0:i%2?2:1)
    }
    b.local()
    // A rough oak dormer band interrupts the masonry on the two oldest towers.
    if(from===16.75||from===16.848){
      const height=h+.375
      b.drum(name==='Library spire'?m.ochre:m.cream,0,from+h/2,0,r+.061,height,r+.061,48)
      for(let j=0;j<n;j++){
        const a=(j+.5)*tau/n+offset
        b.local((r+.078)*sin(a),0,(r+.078)*cos(a),a)
        b.box(m.ebony,0,from+h/2,0,.106,height,.121)
        for(const s of [-1,1])b.rod(m.oak,[0,from+.015,0],[s*.204,from+.294,0],.048,.046)
      }
      b.local()
      for(const y of [from-.155,from+h+.149])b.drum(m.ebony,0,y,0,r+.116,.119,r+.116,48)
    }
    for(const [yy,dy,mat] of [[-.29,.15,m.ash],[-.402,.069,m.brass],[-.49,.085,m.chalk]]){
      b.drum(mat,0,from+yy,0,r+.065,dy,r+.078,40)
    }
  }
  for(let i=0;i<16;i++){
    const a=tau*i/16
    b.local(r*sin(a),0,r*cos(a),a)
    b.box(m.oak,0,top-.43,.108,.149,.248,.263,[-.48,0,0])
    b.ball(m.gold,0,top-.48,.232,.056)
  }
  b.local()
  if(spire){
    const bend=lean??.216*sin(key)
    spireTiles(b,top,r*1.30,spire,key,bend,damp)
    if(name==='Library spire'){
      const vane=bench(group(tower,'Lunar weather vane',bend,top+spire,.08*sin(key)))
      moonVane(vane,0)
      vane.end()
    }else finial(b,top+spire,Math.min(1,r*.91))
  }
  b.end()
}
export function chimney(parent,x,z,base,top,r){
  const b=bench(group(parent,'Flue',x,0,z))
  b.drum(m.stone,0,(top+base)/2,0,r,top-base,r,24)
  masonry(b,tau*r,base,top,r,Math.round(top*139),true)
  for(const h of [base+.38,top-1.2,top-.9,top-.32]){
    b.drum(m.copper,0,h,0,r+.061,.131,r+.095,16)
    b.drum(m.gold,0,h+.08,0,r+.101,.037,r+.101,16)
  }
  b.drum(m.steel,0,top,0,r*.89,.59,r*.85,12)
  for(let i=0;i<8;i++)b.drum(m.brass,sin(i*pi/4)*r,top+.08,cos(i*pi/4)*r,.052,.62,.043,6)
  b.drum(m.slate,0,top+.54,0,r*1.6,.53,.081,16)
  finial(b,top+.79,.52)
  b.end()
}

export function deck(b,x,y,z,w,d){
  const step=.34
  for(const [yy,extra,h,f] of [[-.314,-.41,.235,m.oak],[-.212,-.14,.08,m.gold],[-.13,0,.141,m.ash],[-.027,.074,.084,m.chalk]]){
    b.box(f,x,y+yy,z,w+extra,h,d+extra)
  }
  for(const side of [-1,1]){
    for(const edge of [0,1]){
      const width=edge?d:w
      const px=edge?x+side*(w/2-.09):x,pz=edge?z:z+side*(d/2-.09)
      b.local(px,y,pz,edge?side*half:side<0?pi:0)
      b.box(m.ash,0,.087,0,width,.154,.176)
      b.box(m.chalk,0,.923,0,width,.12,.192)
      b.box(m.gold,0,1.008,0,width+.04,.061,.207)
      const count=Math.ceil((width-.27)/step)
      for(let j=0;j<=count;j++){
        const u=(j/count-.5)*(width-.21)
        if(j===0||j===count){
          b.box(m.ash,u,.48,0,.252,.99,.252)
          b.ball(m.gold,u,1.086,0,.108,.144,.108,6)
        }else{
          b.drum(m.ash,u,.313,0,.063,.33,.11,7)
          b.drum(m.chalk,u,.667,0,.092,.385,.045,7)
          b.drum(m.ash,u,.46,0,.119,.083,.119,7)
        }
      }
      for(let j=1;j<=Math.floor(width/1.44);j++){
        const u=width*(j/(1+Math.floor(width/1.44))-.5)
        b.line(m.brass,[[u,-.24,-.07],[u,-.415,-.335],[u,-.735,-.769],[u,-1.39,-1.076]],.091,9)
        b.rod(m.oak,[u,-.31,-.062],[u,-.316,-1.22],.109)
        b.ring(m.gold,u,-.645,-.325,.216,.028,[0,half,0],14,5)
      }
    }
  }
  b.local()
}
