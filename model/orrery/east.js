import {bench,group,m,pi,tau,sin,cos,half,grid} from '../../keep/studio.js'
import {flat,foil,crescent,armillary} from '../../keep/enamel.js'
import {walnut} from '../../keep/timber.js'
import {sides,light} from './joinery.js'
import {bed} from './flora.js'
import {facet,balcony,dome,fold,gableEnd,seq,brass,black,slate,sea,oak,pane,lightBay} from './craft.js'

// A convex end to a rectangular landing. Keep the existing doors at the
// inboard edge and sweep the far side into a continuous glazed drum.
function oriel(b,x,z,y,w,d,h,rise,steps,material,pierZ,shortReturn=false){
  const u=x+w*.39,v=z+d/2,R=w*.61+1.11,D=d/2+1.12
  // Keep even the outboard corners of the room beneath glass. An ellipse
  // sliced across the rectangular walking deck and exposed both corners.
  const rimPoint=(a,dr=0)=>{
    const s=sin(a),c=cos(a),k=(s**4+c**4)**(-.25)
    return [u+(R+dr)*k*s,v+(D+dr)*k*c]
  }
  const end=seq(steps,t=>rimPoint(pi*t))
  const outline=[[x,z+d],...end,[x,z]]
  for(let i=1;i<outline.length;i++)facet(b,outline[i-1],outline[i],y,h,1)
  const footprint=outline
  for(const [a,mat,H] of [[-.042,black,.26],[h,material===pane?pane:walnut,.15]]){
    b.solid(mat,footprint,H,0,y+a+.02,0,flat)
    b.line(m.gold,footprint.map(([X,Z])=>[X,y+a,Z]),.078,34)
  }
  // The circular lantern sits on a beaten-copper flashing. Split each
  // quadrant into radial leaves to follow the polygonal wall plate.
  for(let i=0;i<steps;i++){
    const a=end[i],q=end[i+1]
    const flash=(t,s)=>{
      const angle=(i+t)*pi/steps
      return [(1-s)*(u+R*sin(angle))+s*(a[0]*(1-t)+q[0]*t),y+h+.234-.095*s,
        (1-s)*(v+D*cos(angle))+s*(a[1]*(1-t)+q[1]*t)]
    }
    b.put(brass,grid(6,1,flash))
    b.rod(m.gold,flash(0,1),flash(1,1),.097,.097,8)
  }
  // A ring of inner rafters radiates from a carved boss, following the
  // actual wall stations rather than a regular ceiling grid.
  for(const [X,Z] of outline){
    const cap=[X,y+h-.28,Z]
    b.rod(walnut,[u,y+h-.29,v],cap,.136,.092,8)
    b.rod(brass,[u,y+h-.406,v],[X,y+h-.37,Z],.031)
    for(const [Y,r] of [[y+.44,.217],[y+h-.29,.293],[y+h-.58,.208]]){
      b.drum(brass,X,Y,Z,r,.122,r+.029,8)
    }
  }
  for(const [r,f] of [[.59,walnut],[.82,foil],[1.34,brass]])b.ring(f,u,y+h-.362,v,r,.046,flat,36,6)
  b.drum(black,u,y+h-.31,v,.59,.36,.742,12)
  b.ball(m.lamp,u,y+h-.493,v,.478,.201,.478,12)
  // Bring the baths roof back to its own wall beneath the Lantern Stair.
  dome(b,u,y+h+.201,v,R,rise,18,material,D,shortReturn?u-x-.17:R)
  const rim=seq(24,t=>rimPoint(pi*t,.56))
  b.solid(walnut,rim,.352,0,y-.051,0,flat)
  for(const [h,mat,r] of [[-.36,brass,.086],[0,black,.118],[.15,brass,.039],[.97,brass,.071]])b.line(mat,rim.map(([X,Z])=>[X,y+h,Z]),r,34)
  // A tucked-in belly around the keel carries each ray of the balcony.
  // Align the helm bracket with the lantern pier, outside the studio glass.
  const back=z<-4, rootX=back?20.57:pierZ===undefined?22.63:x+.63, rootZ=back?-4.22:pierZ??v
  const height=back?4.75:5.01
  const seat=(a,t)=>{
    const [xx,zz]=rimPoint(a,.32)
    return [rootX+(xx-rootX)*(1-cos(half*t)),y-height+(height-.29)*sin(half*t),rootZ+(zz-rootZ)*(1-cos(half*t))]
  }
  b.put(slate,grid(28,12,(s,t)=>seat(s*pi,.22+.78*t)))
  for(const [level,r] of [[.66,.062],[.87,.071],[.952,.103]])b.line(brass,seq(24,t=>seat(pi*t,level)),r,30)
  b.box(walnut,rootX,y-height+.44,rootZ,.83,1.76,.94)
  b.drum(brass,rootX,y-height,rootZ,.58,.23,.53,10)
  for(const [j,[X,Z]] of rim.entries()){
    b.drum(brass,X,y+.51,Z,.037,1,.037,6)
    if(j%3===0)b.ball(m.gold,X,y+1.04,Z,.088)
    if(j%4===1){
      bed(b,X,y+.11,Z,.52,.56,.5,17,true)
    }
    if(j%3===0){
      const a=j*pi/24
      const rib=seq(14,t=>seat(a,t))
      b.line(walnut,rib,.185,17,8)
      b.line(m.gold,rib.map(([p,h,q])=>[p+.145*sin(a),h-.129,q+.145*cos(a)]),.043,17)
      b.ball(brass,X,y-.255,Z,.143,.239,.143)
    }
    if(j){
      const [x1,z1]=rim[j-1]
      b.line(m.gold,[[x1,y+.24,z1],[(X+x1)*.5,y+.77,(Z+z1)*.5],[X,y+.24,Z]],.03,6)

    }
  }
}
function belvedere(b,x,z,y,R){
  // Lantern crown offset above the terrace. The gallery remains open below.
  b.drum(black,x,y-.19,z,R+.34,.52,R+.51,44)
  for(const h of [y-.44,y+.03,y+3.45])b.ring(m.gold,x,h,z,R+.35,.078,flat,52)
  balcony(b,x,y,z,R+.64,R+.64,{closed:true,knees:0,flowers:false})
  const points=seq(12,t=>[x-R*cos(t*tau),z+R*sin(t*tau)])
  for(let i=1;i<points.length;i++){
    facet(b,points[i-1],points[i],y,3.58,1)
    const [X,Z]=points[i]
    b.line(brass,[[X,y-.12,Z],[x+(X-x)*.91,y-.96,z+(Z-z)*.91],[x+(X-x)*.81,y-1.47,z+(Z-z)*.81]],.117)
  }
  armillary(b,x,y+1.56,z,1.32)
  dome(b,x,y+3.56,z,R+.57,1.85,16,slate)
  b.ring(foil,x,y+3.48,z,R+.62,.092,flat,54)
  const H=y+5.51
  b.drum(brass,x,H+.52,z,.042,1.11)
  b.rod(foil,[x-1.25,H+.74,z],[x+1.47,H+.74,z],.036)
  for(let j=0;j<3;j++)b.box(m.gold,x-.85-j*.218,H+.74,z,.142,.37,.06,[0,0,-.36])
  b.solid(foil,[[1.24,.58],[1.71,.74],[1.24,.87]],.1,x,H,z)
  crescent(b,m.gold,x,H+1.33,z,.43,.32)
}
export function east(parent,design){
  const b=bench(group(parent,'East • tiered glasshouses and sky watch',0,design?.east.offset??0,0))
  const low=design?bench(group(parent,'Vault • glazed alcove')):b
  // The deep apothecary and helm occupy different depths in plan.
  oriel(b,22.5,-14,8.45,9.5,9,5.67,2.89,8,sea,undefined,!!design?.glassworks)
  oriel(b,22.5,-3,13.87,8.5,9,5.38,2.86,9,pane,design?2:undefined)
  // A projecting glazed herb loft meets the taller observatory tower.
  const X=25.94,Z=5.06,R=3.41,D=3.28,Y=19.95
  const curve=seq(10,t=>[X-R*cos(pi*t),Z+D*sin(pi*t)])
  facet(b,[X+R,Z],[X-R,Z],Y,3.11,3)
  for(let i=1;i<curve.length;i++)facet(b,curve[i-1],curve[i],Y,3.11,1)
  balcony(b,X,Y,Z,R+.43,D+.46,{knees:1.9})
  dome(b,X,Y+3.09,Z,R+.12,2.19,14,pane,D)
  for(let i=0;i<9;i++){
    const a=pi*i/8
    bed(b,X-2.9*cos(a),Y+.06,Z+3.02*sin(a),.84,.7,1.97,35)
  }
  // The dome over the projecting plant room returns to a solid D-shaped
  // ledge at its rear. A circular dome over an open half-drum left a gap.
  b.solid(walnut,seq(21,t=>[X+R*cos(pi*t),Z-D*sin(pi*t)]),.215,0,Y+3.1,0,flat)
  b.line(brass,seq(23,t=>[X+R*cos(pi*t),Y+3.03,Z-D*sin(pi*t)]),.12,24)
  // Redundant brackets are deliberately avoided at both terrace doors.
  facet(b,[10,6],[22.5,6],8.46,5.38,4)
  facet(b,[10,6],[22.5,6],13.87,8.13,3)
  for(const y of [8.45,13.87,22]){
    b.box(walnut,16.22,y-.25,6.12,12.57,.46,.58)
    b.box(brass,16.22,y-.046,6.425,12.66,.056,.071)
  }
  balcony(b,16.24,8.29,6.54,6.53,2.26,{knees:3.32})
  balcony(b,16.24,13.93,6.33,5.97,1.23,{knees:2.17})
  for(const [x,z] of [[12.85,8.49],[14.4,8.75],[17.75,8.76],[19.35,8.52]]){
    bed(b,x,8.56,z,1.52,.53,.85,36,true)
  }
  // A lower conservatory embracing the cabinet of curiosities.
  const bay=seq(8,t=>[15.64-5.58*cos(pi*t),7.12+2.16*sin(pi*t)])
  for(let j=1;j<bay.length;j++)facet(low,bay[j-1],bay[j],0,3.91,1)
  low.solid(walnut,bay,.31,0,-.021,0,flat)
  low.solid(slate,bay,.229,0,3.94,0,flat)
  low.line(foil,bay.map(([x,z])=>[x,3.96,z]),.094,27)
  // Spring from the two end posts of the conservatory. The old, wider
  // balustrade and its first flower box passed through the hall window.
  balcony(low,15.64,.22,7.13,5.58,3.18,{knees:0})
  // Allow for the full leaf spread between the glass and the bay windows.
  for(const x of [12.13,13.16,14.1,15.4,16.8,17.7,18.46,19.15])bed(low,x,.12,8.04,.84,.41,1.63,20)
  for(const x of [12.37,15.61,18.85])lightBay(low,x,4.39,7.33,2.99,3.46,2)
  if(!design?.workshop){
    // Roofs return past the back wall of the alchemy studio.
    fold(b,16.19,24.73,-2.23,13.59,12.51,2.73,.7,.3)
    gableEnd(b,16.19,24.73,-14.36,13.6,2.73,.7)
    gableEnd(b,16.19,24.73,-2.55,13.6,2.73,.7)
  }
  // Copper apron on the observatory. Its curved inner edge sits below
  // the glass bead and its outer edge turns down into a timber cornice.
  const center=[14.92,2.17],corners=[[9.72,-1.94],[22.94,-1.94],[22.94,6.33],[9.72,6.33]]
  for(let i=0;i<4;i++){
    const a=corners[i],c=corners[(i+1)%4],sections=i%2===0?21:13
    const apron=(s,t)=>{
      const u=a[0]+(c[0]-a[0])*s-center[0],v=a[1]+(c[1]-a[1])*s-center[1]
      const f=(1-t)*3.73/Math.hypot(u,v)+t
      return [center[0]+u*f,26.523+.32*(1-t)**2,center[1]+v*f]
    }
    b.put(sea,grid(sections,5,apron))
    for(let j=0;j<sections;j++)b.line(brass,seq(5,t=>apron(j/sections,t)),.029,6)
    for(const [h,r,f] of [[26.51,.082,foil],[26.41,.161,walnut],[26.23,.059,brass]])
      b.rod(f,[a[0],h,a[1]],[c[0],h,c[1]],r,r,8)
  }
  b.ring(black,center[0],26.675,center[1],3.74,.178,flat,52)
  b.ring(foil,center[0],26.85,center[1],3.73,.059,flat,52)
  // Finish the exposed vault wall with an herb trough and an outward
  // bowed balustrade at the prow, leaving the lower helm unobscured.
  low.local(21.26,.03,1.54,half)
  balcony(low,0,.14,0,5.58,1.72,{knees:0})
  for(const s of sides){
    low.box(black,s*5.41,3.94,.008,.44,7.91,.33)
    for(const y of [.38,.81,6.79,7.9])low.box(brass,s*5.41,y,0,.51,.125,.41)
    for(const offset of [0,1]){
      const u=s*(1.52+1.82*offset),v=offset?1.34:1.62
      low.box(sea,u,.49,v,1.59,.55,.45)
      low.box(m.gold,u,.73,v,1.61,.09,.48)
      bed(low,u,.795,v,1.59,.44,.91,24,true)
    }
  }
  low.box(black,0,7.89,0,11.22,.44,.32)
  low.box(brass,0,7.71,.091,11.21,.094,.318)
  low.local()
  // A separate sky lantern on the far side of the observing floor.
  const x=20.37,z=-5.4
  b.drum(oak,x,25.875,z,2.83,3.06,3.11,16)
  for(const h of [24.53,26.42,27.12])b.ring(brass,x,h,z,3.04,.14,flat)
  for(let j=0;j<10;j++){
    const a=tau*j/10
    b.local(x+2.915*sin(a),0,z+2.915*cos(a),a)
    lightBay(b,0,25.12,0,1.51,1.82,2,true)
  }
  b.local()
  belvedere(b,x,z,27.53,3.19)
  // Little pitched dormer emerging from the middle band of windows.
  gableEnd(b,15.64,11.08,7.39,6.22,2.34,-.3)
  fold(b,15.64,11.11,7.56,6.58,1.59,2.34,-.3)
  lightBay(b,15.4,11.13,7.6,1.46,1.72,2,true)
  for(const j of sides){
    low.rod(brass,[15.6+j*5.9,3.67,7.57],[15.6+j*6.91,3.67,7.57],.052)
    light(low,15.6+j*6.84,3.18,7.57,1.42)
  }
  if(low!==b)low.end()
  b.end()
}

