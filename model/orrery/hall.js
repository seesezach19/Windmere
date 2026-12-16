import {m,group,bench,grid,pi,tau,half,sin,cos} from '../../keep/studio.js'
import {dial,star,armillary,foil,ember,flat,sun,night,fabric} from '../../keep/enamel.js'
import {walnut,mahogany} from '../../keep/timber.js'
import {boundBook} from '../../keep/library.js'
import {lightBay} from './craft.js'
import {lapis} from './runners.js'
import {carpet} from '../../keep/loom.js'
import {carving,mapTable} from './hall-joinery.js'
import {tapestry,heron} from './hall-atelier.js'
import {meridian} from './meridian-nook.js'
import {fittings,enamelGlobe} from './hall-fittings.js'
import {masonry} from '../../keep/courses.js'
import {bed} from './flora.js'
import {a,b as level,c,block} from './plan.js'
import {wall,doorway,light,glass,sides,rand,rug,navy,sconce} from './joinery.js'
import {floweringPot as pot} from '../../keep/house-plants.js'

// Occasional sets of matching volumes stand together between editions.
function bookRow(w,place){
  let u=-w*.5+.11,volume,run=0,H0,T0
  while(u<w*.5-.18){
    const p=.058+rand()*.092,hb=.21+rand()*.135,t=.278+rand()*.064
    const edition=Math.floor(rand()*48)
    if(!run){
      volume=edition
      H0=hb
      T0=t
      run=edition%5===1?3+edition%3:1
    }
    const height=.94*H0+.06*hb,front=.86*T0+.14*t
    const width=Math.min(p-.007,w*.5-.096-u)
    if(width>.032)place(u+width/2,width,height,front,volume)
    run--
    u+=p
  }
}

export function casework(b,x,y,z,w,rows,angle=0){
  b.local(x,y,z,angle)
  const H=.59+rows*.415
  for(const [h,w0,mat,thick] of [[.075,.073,mahogany,.111],[.148,.065,m.brass,.026],[H-.089,.092,walnut,.102],[H-.043,.093,m.gold,.017]]){
    const lip=mat===m.gold ? .014:0
    b.box(mat,0,h,.094,w+w0+lip,thick,.648+lip)
  }
  for(let j=1;j<w/.116;j++)b.box(walnut,-w/2+j*.116,H-.152,.358,.054,.107,.081)
  b.box(m.ebony,0,H/2,0,w,H,.31)
  b.box(walnut,0,.25,.17,w-.04,.49,.33)
  for(const j of sides){
    b.box(walnut,j*w*.49,H/2,.18,.11,H,.32)
    b.box(m.brass,j*w*.49,H/2,.35,.023,H,.028)
    b.box(mahogany,j*w*.24,.26,.347,w*.437,.325,.035)
    b.box(walnut,j*w*.24,.263,.367,w*.389,.241,.023)
    b.box(m.brass,j*w*.24,.321,.383,.165,.058,.017)
    b.ball(m.gold,j*w*.24,.198,.399,.033)
    b.ring(m.brass,j*w*.24,.161,.407,.044,.009,undefined,12)
    b.box(m.oak,0,H+j*.06,.105,w+.16,.082,.62)
  }
  for(let i=0;i<=rows;i++){
    const h=.49+i*.415
    // House each shelf end inside the stile, clear of the back panel edge.
    b.box(walnut,0,h,.16,w-.04,.062,.422)
    b.box(m.brass,0,h,.377,w-.04,.009,.012)
    if(i===rows)break
    bookRow(w,(u,width,height,front,volume)=>boundBook(b,u,h+.032,front,width,height,front-.154,volume))
  }
  b.local()
}
export {pot}
export function skyDome(b,x,y,z,r,h,n=16,mat=glass){
  const point=(u,v)=>[x+cos(u*tau)*cos(v*half)*r,y+h*sin(v*half),z+sin(u*tau)*cos(v*half)*r]
  b.put(mat,grid(n*3,14,point))
  for(const j of [0,.15,.45,.83]){
    const R=cos(j*half)*r,Y=y+h*sin(j*half)
    b.ring(m.brass,x,Y,z,R,j?.077:.24,flat,64)
    b.ring(m.gold,x,Y+.08,z,R+.048,.036,flat,64)
  }
  for(let j=0;j<n;j++){
    const curve=Array.from({length:9},(_,i)=>point(j/n,i/8))
    b.line(j%2?m.brass:walnut,curve,j%2?.061:.12)
    b.line(m.gold,curve.map(([u,v,w])=>[u,v-.08,w]),.022)
    b.ball(m.gold,...point(j/n,.15),.121)
  }
  b.drum(m.brass,x,y+h,z,.5,.46,.28,16)
  b.rod(m.brass,[x,y+h,z],[x,y+h+1.5,z],.14,.028)
  b.ball(m.gold,x,y+h+.91,z,.194)
}
function zodiac(b,x,y,z,R){
  b.drum(night,x,y,z,R,.092,R,60,flat)
  for(const t of [.38,.5,.79,1,1.016])b.ring(t===1?m.oak:foil,x,y,z+.07,R*t,t===1?.122:.031,undefined,76)
  dial(b,x,y,z+.165,R*.95,72)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    b.rod(m.brass,[x+.31*R*sin(a),y+.31*R*cos(a),z+.094],[x+.79*R*sin(a),y+.79*R*cos(a),z+.094],.025)
    star(b,foil,x+.69*R*sin(a),y+.69*R*cos(a),z+.121,R*.072,6)
  }
  star(b,foil,x,y,z+.13,R*.48)
  b.ball(ember,x,y,z+.19,R*.115)
}
function planetarium(root,b,tick,x=3.48){
  const z=.06
  b.drum(walnut,x,.005,z,2.64,.024,2.64,72)
  for(const r of [.48,1.83,2.28,2.35,2.6])b.ring(foil,x,.021,z,r,.018,flat,86)
  for(let j=0;j<48;j++){
    const A=j*tau/48
    b.box(m.gold,x+2.45*sin(A),.024,z+2.45*cos(A),.036,.012,j%3?.12:.238,[0,A,0])
    if(j%3)continue
    const glyph=(offset,R)=>[sin(A+offset)*R,cos(A+offset)*R]
    // Adjacent rays share their root edge at the angular bisector.
    for(const i of sides)b.solid(i===1?m.brass:m.gold,[[0,0],glyph(i*tau/32,.41),glyph(0,j%6?1.5:2.17)],.014,x,.032,z,flat)
  }
  const axle=group(root,'The ecliptic',x,7.31,z)
  const q=bench(axle)
  q.ball(sun,0,0,0,.45,.45,.45,28)
  for(let i=0;i<21;i++){
    const A=i*tau/21
    q.rod(m.gold,[0,0,0],[.91*cos(A),.91*sin(A),0],.072,.003)
  }
  for(const [j,R,angle,mat] of [[0,2.87,1.15,enamelGlobe],[1,1.99,1.79,m.copper],[2,1.19,1.21,m.pearl]]){
    const orbit=group(axle,'Epicycle')
    orbit.rotation.set(angle,.28+j*.51,j*1.42)
    const belt=bench(orbit)
    belt.ring(foil,0,0,0,R,.041,undefined,84)
    belt.ring(m.brass,0,0,0,R-.093,.016,undefined,84)
    for(let i=0;i<60;i++){
      const A=tau*i/60
      belt.ball(i%5?m.gold:ember,cos(A)*R,sin(A)*R,0,i%5?.023:.055)
      if(i%3===0)belt.rod(foil,[cos(A)*R,sin(A)*R,0],[cos(A)*(R-.093),sin(A)*(R-.093),0],.013)
    }
    const radius=.434-j*.121
    belt.ball(mat,R,0,0,radius,radius,radius,24)
    belt.ring(foil,R,0,0,radius+.015,.017,flat)
    if(j===0){
      belt.ring(m.brass,R,0,0,.693,.019,[-.71,.45,.17])
      belt.ball(m.chalk,R+.41,.409,-.39,.101,.101,.101,12)
    }
    belt.end()
    tick.push(t=>orbit.rotation.z=2.89-j*1.97+t*(.093+j*.07))
  }
  q.drum(m.brass,0,4.48,0,.051,8.93)
  for(const h of [1.33,1.39,3.37,3.52,5.88])q.drum(foil,0,h,0,.22,.11,.17)
  q.end()
  const pend=group(root,'Sidereal pendulum',x,7.61,z),p=bench(pend)
  p.drum(foil,0,-3.29,0,.029,6.58)
  p.ball(m.gold,0,-6.55,0,.357,.414,.357,26)
  p.ring(foil,0,-6.55,0,.363,.027,flat)
  p.drum(m.gold,0,-6.99,0,.007,.36,.141)
  for(let i=-1;i<=1;i+=2)p.ring(m.brass,0,-6.55+i*.133,0,.334,.014,flat)
  p.end()
  tick.push(t=>{pend.rotation.z=.158*sin(t*1.27);axle.rotation.y=t*.051})
  block(x,0,z,2.6,.69)
}
export function hall(root,front,roof,tick,design){
  const b=bench(group(root,'Hall • carved stone and walnut')),face=bench(front),top=bench(roof)
  const H=11.25
  wall(b,-6,-8,-1,-8,0,H,1,'stone')
  b.box(m.stone,2.27,H/2,-8,6.54,H,.43)
  b.local(2.27,0,-8)
  masonry(b,6.54,0,H,.226,192)
  b.local()
  zodiac(b,1.59,7.52,-7.61,1.68)
  for(const x of [-.55,3.75]){
    light(b,x,7.58,-7.26,1.27)
    b.rod(m.brass,[x,7.48,-7.8],[x,7.24,-7.26],.052)
  }
  fabric(b,4.72,10,-7.58,1.12,3.21,navy)
  wall(b,5.54,-8,10,-8,0,level,1,'stone')
  doorway(b,5.54,-8,10,-8,level,H-level,3.94)
  if(design?.seatWindow)design.seatWindow(b,H)
  else wall(b,-6,-8,-6,-3,0,H,1,'stone')
  b.box(m.stone,-6,H/2,-.375,.34,H,5.25)
  doorway(b,-6,2.25,-6,6.25,0,H,3.55)
  b.box(m.stone,-6,H/2,7.125,.34,H,1.75)
  // Section of the library wall beside the stair is pierced at the landing.
  wall(b,10,-8,10,-4,0,H,1,'stone')
  b.box(m.stone,10,H/2,.09,.38,H,8.18)
  doorway(b,10,4.18,10,7.04,0,H,2.86)
  b.box(m.stone,10,H/2,7.52,.38,H,.96)
  b.local(10,0,.09,-half)
  masonry(b,8.18,0,H,.215,495)
  b.local(9.74,0,0,-half)
  zodiac(b,0,4.19,0,3.54)
  // Exposed calendar wheels above the clockmaker's stair.
  for(const [u,y,N] of [[-1.411,2.134,24],[.064,1.676,18],[1.236,2.043,15]]){
    const R=N*.037
    b.drum(m.copper,u,y,.248,.162,.217,.153,16,flat)
    b.drum(m.gold,u,y,.377,.103,.111,.128,8,flat)
    b.ring(m.brass,u,y,.341,R,.072,undefined,54)
    b.ring(foil,u,y,.399,R-.016,.019,undefined,54)
    for(let i=0;i<N;i++){
      const A=tau*i/N
      b.box(m.brass,u+(R+.072)*sin(A),y+(R+.072)*cos(A),.337,.109,.129,.119,[0,0,-A])
      if(i%(N===24?4:3)===0)b.rod(m.gold,[u,y,.339],[u+R*sin(A),y+R*cos(A),.339],.054,.034)
    }
  }
  for(const j of sides){
    for(const u of [3.41,3.72])b.line(m.copper,[[j*u,0,.13],[j*u,1.9,.13],[j*(u+.24),2.45,.13],[j*(u+.24),9.76,.13]],.104)
    fabric(b,j*2.44,10.45,.36,1.33,3.28,navy,j===1?'sun':'moon')
  }
  b.local()
  // Recessed portal under the exterior astrolabe.
  for(const [u,v] of [[-6,-1.12],[5.12,10]])wall(face,u,8,v,8,0,12.79,2,'stone')
  if(design?.clockWindow)design.clockWindow(face,zodiac)
  else{
    face.box(m.stone,2,9.57,8,6.27,6.47,.46)
    face.local(2,9.46,7.69,pi)
    zodiac(face,0,0,0,2.49)
    face.local()
    lightBay(face,2,.06,8.14,6.17,6.57,5)
  }
  // Circular aperture in a square ceiling with radial trusses.
  const X=design?2:3.48,Z=.06,R=design?7.15:5.93
  for(const i of sides)for(const j of sides){
    const U=i===1?10:-6,V=j===1?8:-8
    const path=[[U,Z],[U,V],[X,V],...Array.from({length:21},(_,a)=>[X+i*R*sin(a*pi/40),Z+j*R*cos(a*pi/40)])]
    top.solid(navy,path,.31,0,H+.18,0,flat)
  }
  for(const [rad,Y,material] of [[R,H+.33,walnut],[R+.078,H+.83,m.brass],[R,H+1.31,walnut]]){
    top.ring(material,X,Y,Z,rad,.313,flat,66)
  }
  skyDome(top,X,H+1.43,Z,R,3.37,24)
  for(let j=0;j<16;j++){
    const A=tau*j/16,U=cos(A),V=sin(A),D=Math.min(Math.abs(((U>0?10:-6)-X)/U),Math.abs(((V>0?8:-8)-Z)/V))
    const curve=[[X+D*U,H-3.62,Z+D*V],[X+(D-.18)*U,H-2.13,Z+(D-.18)*V],[X+(D*.61+R*.39)*U,H-.71,Z+(D*.61+R*.39)*V],[X+U*(R+.02),H+.071,Z+V*(R+.02)]]
    if(design?.hallRib&&!design.hallRib(j,curve))continue
    top.line(walnut,curve,.181)
    top.line(m.gold,curve.map(([u,v,w])=>[u-U*.135,v-.113,w-V*.135]),.044)
    top.ball(m.brass,...curve[0],.27)
    top.drum(walnut,curve[0][0],curve[0][1]+.211,curve[0][2],.201,.431,.353,10)
    top.drum(foil,curve[0][0],curve[0][1]+.354,curve[0][2],.372,.095,.368,10)
    top.rod(m.brass,curve[0],[curve[0][0],H-.12,curve[0][2]],.066)
  }
  carving(b,top,H,X,Z,R,design)
  planetarium(root,b,tick,X)
  // The tall book-lined pier wraps under the chart stair.
  b.box(m.ebony,-3.52,a/2,-4.83,4.86,a-.31,6.1)
  b.box(walnut,1.08,1.31,-5.25,4.36,2.56,2.38)
  b.solid(walnut,[[-1.05,2.45],[3.3,2.45],[3.3,5.44],[-1.05,2.62]],2.29,0,0,-6.31)
  for(const x of [3.61,9.56]){
    b.drum(m.ash,x,2.707,-3.5,.228,5.414,.211,10)
    for(const y of [.17,.35,3.41,4.96,5.13])b.drum(m.brass,x,y,-3.5,.286,.12,.318,12)
    block(x,0,-3.5,.55,.55,0,5.32)
  }
  fabric(b,4.28,4.98,-3.67,.78,3.36,navy)
  for(const x of [-1.43,.92,3.27]){
    const h=2.56+(x+1.43)*.47
    light(b,x,h,-3.39,1.1)
    b.rod(m.brass,[x,h+.31,-3.39],[x,h+.47,-4.26],.031)
  }
  for(const [u,n] of [[.44,1],[1.42,2],[2.41,4]]){
    casework(b,u,2.37,-4.06,.91,n)
  }
  casework(b,-.91,0,-2.83,1.99,4,half)
  casework(b,1.27,0,-3.96,3.96,4)
  // Take a selection from every old shelf. This preserves the seed sequence
  // for the other rooms without building an inaccessible bookcase.
  const titles=[]
  for(let j=0;j<15;j++)bookRow(4.66,(u,w,height,front,volume)=>{
    if(Math.abs(u)<.27)titles.push({height,front,volume})
  })
  meridian(b,titles)
  tapestry(b)
  heron(b)
  casework(b,-5.65,0,6.94,1.96,11,half)
  casework(b,9.64,level,-5.96,3.13,8,-half)
  for(const [x,z] of [[-5.85,-2.74],[-1.05,-7.82],[5.48,-7.82],[9.73,-3.83],[-5.83,6.01],[9.68,7.4]]){
    for(let i=0;i<16;i++)b.box(i%3?m.ash:m.chalk,x,i*.694+.347,z,.49,.688,.49)
    const trim=x===-5.83?.06:0 // Back of the pier is flush with the library wall.
    for(const y of [.21,2.61,5.51,8.11,10.84]){
      b.box(m.ash,x+trim/2,y,z,.69-trim,.21,.69);b.box(m.brass,x+trim/2,y+.109,z,.71-trim,.041,.71)
    }
    // On the two south piers turn the lamps away from the cabinet and glass.
    const side=x<0?1:-1
    for(const y of [2.22,6.4]){
      if(trim&&y<3){
        // The built-in spans the lower pier. Mount the shade on its stile.
        b.box(walnut,-5.272,y,6.044,.146,1.341,.12)
        sconce(b,-4.91,y,6.044,1.29,-5.249,6.044)
        continue
      }
      const X=x+side*(z>6?.61:.43),Z=z+(z>6?0:.39)
      sconce(b,X,y,Z,1.29,x+side*.219,z+(z>6?0:.209))
    }
  }
  fittings(root,b,top,tick,design)
  for(const x of [-1.76,-5.31]){
    pot(b,x,a,-6.96,.35)
    block(x,a,-6.96,.71,.71)
  }
  for(const x of [-.74,-.1,.54,1.18,1.82,2.46,3.1]){
    bed(b,x,3.01+(x+1)*.63,-3.82,.66,.23,.42,14,true,true)
  }
  // Reading table, sloped map stand, hand-drawn ephemeris.
  b.local(6.36,level,-4.56)
  mapTable(b)
  armillary(b,-1.12,1.38,0,.3);light(b,1.14,1.32,0,.93)
  b.local()
  block(6.36,level,-4.56,2.78,1.28)
  for(const [x,y,z] of [[-4.98,a,-2.37],[8.62,level,-4.1],[8.987,0,-7.22],[9.31,0,3.53]]){
    pot(b,x,y,z,.398)
    block(x,y,z,.8,.8)
  }
  block(-5.65,0,6.94,.8,1.96)
  block(9.64,level,-5.96,.82,3.13)
  rug(b,carpet,-1.28,0,5.42,6.8,3.89)
  rug(b,lapis,6.93,level,-4.71,5.17,2.72)
  // The final run crosses behind the two-storey chamber.
  if(design?.north)design.north(b,top)
  else wall(b,-6,-14,10,-14,c,4,5)
  wall(b,-6,-11,-6,-8,c,4,1)
  wall(b,10,-11,10,-8,level,6.817,1)
  if(!design?.north)wall(b,1.15,-11,10,-11,level,c-level,3)
  if(!design?.north)top.box(walnut,2,c+4.12,-11,16.44,.28,6.3)
  b.end();face.end();top.end()
}

