import {group,bench,m,grid,pi,half,tau,cos,sin} from '../../keep/studio.js'
import {flat,foil,star} from '../../keep/enamel.js'
import {walnut} from '../../keep/timber.js'
import {banner} from '../../keep/rigging.js'
import {lancet} from '../../keep/stone.js'
import {masonry,runoff,cushion} from '../../keep/courses.js'
import {carve,opening} from '../../keep/apertures.js'
import {cuts} from '../orrery/plan.js'
import {clockFront,tower,support} from '../orrery/silhouette.js'
import {west} from '../orrery/west.js'
import {east} from '../orrery/east.js'
import {sides,light} from '../orrery/joinery.js'
import {bed} from '../orrery/flora.js'
import {fold,gableEnd,balcony,facet,seq,lightBay,dome,pane,pin,sea,black,brass,slate,ivory} from '../orrery/craft.js'
import {workshop} from './workshop.js'
export {steamOutlets} from './workshop.js'
import {apron,glasshouseCeiling} from './refinements.js'
import {opera} from './opera.js'
import {design,skyArch} from './crossings.js'
import {east as levels,c,offset,northRise,foyerTower} from './layout.js'

// Plant in the recess of a drip mould. Use the ledge radius rather than
// a projected plane so the edges stay seated around the turn of the pier.
function ledgeMoss(b,key,a,y,r,w){
  cushion(b,key,(u,v,h)=>{
    const t=a+u/r
    return [(r+v)*sin(t),y+h,(r+v)*cos(t)]
  },w,.176,.099)
}
function undercroft(b){
  glasshouseCeiling(b)
  for(const z of [-1.87,2,5.91])support(b,-19.11,8.26,z,-26.9,13.54,z)
  for(const [x,z,X,y] of [[-14.46,-3.31,-18.85,c],[20.66,-4.23,22.45,levels.c],[-6.28,-8.3,-6.28,c],[10.28,-8.3,10.28,levels.c]]){
    // Include the oak cap in the bearing depth below the parquet.
    for(const Z of [-8.57,-13.68])support(b,x,.16,z,X,y-.64,Z)
    b.box(black,X,y-.47,-8.88,.58,.4,10.41)
    b.box(brass,X,y-.69,-8.88,.59,.055,10.5)
  }
  for(const [x,X,z,Z,y] of [[-14.91,21,-3,7,0],[-19,-6,-14,6,c],[10,22.5,-14,6,levels.c]]){
    for(const [h,H,mat] of [[-.26,.42,walnut],[-.43,.072,brass],[-.083,.065,m.gold]]){
      // The two metal courses stand proud of the walnut on both faces.
      const relief=mat===walnut?0:.032
      for(const v of [z,Z])b.box(mat,(x+X)/2,y+h,v,X-x+.44+relief,H,.47+relief)
      for(const u of [x,X])b.box(mat,u,y+h,(z+Z)/2,.473+relief,H,Z-z)
    }
    for(let u=x+.29;u<X;u+=.94)b.box(walnut,u,y-.47,Z,.19,.46,.51,[-.4,0,0])
  }
  for(const z of [-3,7.12]){
    const curve=[[-14.38,-.29,z],[-14.91,2.82,z],[-16.41,5.24,z],[-18.84,6.66,z]]
    b.line(black,curve,.257,22,8)
    b.line(brass,curve.map(([X,Y,Z])=>[X-.156,Y,Z+.175]),.065,19)
  }
  // The new height over the loft makes space for a flared, copper-lined cove.
  b.box(walnut,15.54,8.16,1.5,11.41,.34,11.26)
  const from=[[10,-4],[21,-4],[21,7],[10,7],[10,-4]]
  const to=[[10,-6],[22.5,-6],[22.5,6],[10,6],[10,-6]]
  for(let i=0;i<4;i++){
    const cove=(s,t)=>{
      const v=j=>from[j].map((q,h)=>q+(to[j][h]-q)*t*t)
      const [x,z]=v(i),[u,w]=v(i+1)
      return [x+s*(u-x),8.22+3.18*t,z+s*(w-z)]
    }
    b.put(slate,grid(16,12,(s,t)=>cove(1-s,t)))
    for(let j=0;j<9;j++)b.line(j%2?brass:walnut,seq(12,t=>cove(j/9,t)),j%2?.075:.154)
    for(const t of [.05,.21,.76,.92])b.rod(m.gold,cove(0,t),cove(1,t),.077)
  }
}
function back(b){
  b.local(2,3.19,-8.42,pi)
  b.drum(black,0,0,0,2.34,.32,2.35,48,flat)
  b.drum(slate,0,0,.162,2.17,.132,2.17,48,flat)
  for(const R of [2.28,2.05,1.67,.52])b.ring(foil,0,0,.263,R,.055,undefined,48)
  star(b,foil,0,0,.294,1.87)
  b.ball(m.jewel,0,0,.43,.28)
  for(let i=0;i<24;i++)b.box(m.gold,1.88*sin(i*pi/12),1.88*cos(i*pi/12),.26,.063,i%3?.129:.249,.084,[0,0,-i*pi/12])
  b.local()
  apron(b)
  // Hold the ridge and right eave fixed. Set the left pitch and gutter
  // behind the Music Salon clerestory, including the hooked brackets.
  fold(b,-1.28,12.74,-8.71,8.31,6.15,2.46,-1.21,.12)
  gableEnd(b,-1.28,12.68,-14.4,7.9,2.34,-1.21,undefined,false)
  // Bury the west finial inside the pier, clear of the foyer arch.
  const center=-1.74,radius=4.37
  balcony(b,center,8.44,-14.12,radius,-2.24,{knees:0})
  for(const x of [-4.83,-1.79,1.2]){
    const reach=2.24*Math.sqrt(1-((x-center)/radius)**2)
    support(b,x,6.36,-8.23,x,7.814,-13.98-reach)
  }
  // Brackets tie the outer stringer to the tall jambs of the return.
  // Keep both sides of the glass clear even at the low end of the run.
  for(const x of [2.6,4.4,6.2,8,10]){
    const y=c+northRise(x)
    const path=[[x,y-1.27,-11.17],[x,y-.82,-11.56],[x,y-.53,-12.53],[x,y-.36,-14.11]]
    b.line(black,path,.14,16,8)
    b.line(brass,path.map(([X,Y,Z])=>[X,Y-.13,Z]),.041,16)
    b.box(walnut,x,y-.296,-12.57,.295,.239,3.26)
    b.box(brass,x,y-1.19,-11.187,.361,.23,.296)
    b.ball(foil,x,y-1.19,-11.35,.069)
  }
  for(let j=0;j<9;j++){
    const x=2.6+j*.87,h=c+northRise(x)
    if(j%2===0)bed(b,x,h+.025,-14.42,1.38,.37,.43,22,true)
  }
}
// Four faces give the foyer and gallery a complete lancet each. The
// lower windows clear the plinth and the upper ones end below the ceiling.
function operaBox(parent,shell){
  const {x,z,r:base}=foyerTower,ledge=12.97
  tower(parent,shell,x,z,7.32,18.52,1.45,5.26,[[1.62,3.09,1.23,4],[6.14,2.58,1.12,4]],1.3,.17,'capped')
  const trim=group(parent,'Opera box'),b=bench(trim)
  b.local(x,0,z)
  for(const [h,r,R,d,mat] of [
    [c+.083,base,base,.166,walnut],[c+.201,1.746,1.66,.07,brass],
    [c+.266,1.659,1.61,.082,ivory],
    [ledge-.492,1.56,1.67,.124,ivory],[ledge-.323,1.67,2.027,.22,m.ash],
    [ledge-.119,2.084,2.084,.219,walnut],
    [16.26,1.53,1.65,.14,ivory],[16.398,1.65,1.791,.143,walnut],
    [16.526,1.79,1.88,.12,ivory]
  ])b.drum(mat,0,h,0,r,d,R,48)
  // Closed rings avoid a broken seam on the side facing the foyer.
  for(const [h,r,d,f] of [[-.434,1.67,.04,brass],[-.231,2.032,.065,foil],
    [-.131,2.068,.096,black],[-.021,2.093,.04,m.gold],[.13,2,.035,brass],
    [.86,2,.066,walnut],[.914,2,.026,foil],[16.327-ledge,1.654,.036,foil]]){
    b.ring(f,0,ledge+h,0,r,d,flat,64)
  }
  for(const [a,w] of [[1.84,.59],[2.08,.34],[3.69,.39],[4.06,.78]]){
    ledgeMoss(b,Math.round(a*83),a,16.585,1.761,w)
  }
  const pos=(i,h)=>[2*cos(i*tau/20),ledge+h,2*sin(i*tau/20)]
  for(let i=0;i<20;i++){
    b.rod(brass,pos(i,-.04),pos(i,.86),i%5?.031:.062)
    if(i%5===0)b.ball(foil,...pos(i,.936),.081)
    b.line(brass,[pos(i,.23),pos(i+.5,.75),pos(i+1,.23)],.021,9,5)
    b.ball(m.gold,...pos(i+.5,.75),.046)
  }
  b.end()
  // Stop the ring and its rails within the wall instead of continuing
  // through the clerestory on the other side of the stage.
  carve(trim,[opening(x-2.3,x+2.3,ledge-.62,ledge+1.1,-14,-12)])
}
export function tracery(parent,tick=[],emitSmoke=true){
  const b=bench(group(parent,'The collected house'))
  clockFront(parent,b,tick,design.projection)
  skyArch(b)
  undercroft(b)
  back(b)
  opera(b)
  workshop(parent,tick,emitSmoke)
  // A pencil-thin library spire and two shorter suspended turrets. The
  // masonry starts above the swept porch roof, keeping its walk clear.
  tower(parent,b,-20.59,-5.49,10.94,29.26,1.92,11.57,[[1.45,3.9,1.26],[7.34,2.66,1.31],[13.18,3.91,1.1]],1.6,-.42,'capped')
  operaBox(parent,b)
  tower(parent,b,19.99,9.69,5.72,14.96,1.39,4.71,[[1.34,2.88,1.12],[5.44,2.57,1.16]],1.24,.14,'capped')
  banner(parent,-20.71,22.48,-7.36,pi,1.29)
  for(const z of [-6.06,-4.81])support(b,-18.79,8.04,z,-20.59,10.71,z)
  for(const x of [-16.47,-12.56,-8.58])support(b,x,6.37,-13.38,x,8.03,-21.26+Math.abs(x+12.5)*.46)
  resonator(b)
  for(const x of [-17.41,-7.61])bed(b,x,8.34,-20.09,1.69,.56,.61,41,true)
  for(const [x,y,z] of [[-20.84,15.56,-5.6],[19.99,10.19,9.69]]){
    balcony(b,x,y,z,2.33,2.24,{knees:0,closed:true})
  }
  west(parent,tick,design)
  east(parent,design)
  tower(parent,b,-21.39,7.57,14.08,23.61,1.574,6.91,[[.7,2.91,1.11],[4.66,2.73,1.01],[8,1.43,.91]],1.86,.13,'capped')
  // A single masonry shaft carries each flared crown. Dress the reduced
  // diameter at street level with lancets below the stone corbel courses.
  for(const [x,z,h,R] of [[-5.86,9.51,7.16,1.974],[9.98,9.43,5.83,1.94]]){
    const r=1.46
    b.local(x,0,z)
    b.drum(m.stone,0,h/2,0,r,h,r,48)
    // A few dark trails descend from the broad corbel where rain collects
    // between the lancets. Vary their lengths on the two different shafts.
    const key=287+Math.round(x),wet=[]
    for(const i of [-2,-1,0,1]){
      const a=(i+.52)*tau/6+.029*cos(i+key)
      wet.push([a*r,h-1.34,.25+.06*sin(i+key),1.8+.84*cos(2*i+key)])
      if(sin(i+key)>.38)continue
      ledgeMoss(b,key+31*i,a,.466,1.517,.38+.21*cos(3*i+key))
    }
    masonry(b,tau*r,0,h-1.08,r,key,true,0,runoff(wet,tau*r))
    for(const [y,th,ra,rb,mat] of [
      [.08,.36,1.65,1.65,m.ash],[.31,.16,1.63,1.52,m.chalk],[.43,.08,1.54,1.53,brass],
      [h-1.28,.18,1.49,1.57,m.ash],[h-1.1,.19,1.57,1.55,m.chalk],
      [h-.72,.63,1.55,R*.97,m.ash],[h-.41,.09,R*.97,R,brass],
      [h-.22,.29,R,R*1.044,m.chalk]
    ])b.drum(mat,0,y,0,ra,th,rb,40)
    for(let i=-2;i<=2;i++){
      const a=tau*i/6
      b.local(x+r*sin(a),0,z+r*cos(a),a)
      lancet(b,0,.8,.014,1.06,h-2.43,i===0?2:1)
      if(cos(i*3+key)<.41){
        cushion(b,key+57*i,(u,v,q)=>[u+.41*sin(key+i),.815+q,.154+v],.51,.17,.088)
      }
    }
    b.local()
  }
  tower(parent,b,-5.86,9.51,7.16,25.61,1.974,7.57,[[1.02,3.56,1.35],[7.96,3.21,1.42],[14.77,2.88,1.24]],1.52,-.15,'shaft')
  tower(parent,b,9.98,9.43,5.83,16.74,1.94,4.76,[[1.43,2.84,1.28],[6.88,3.17,1.41]],1.67,.04,'shaft')
  b.end()
  // Trim the undercroft beam and both metal bands to the Supper Stair well.
  carve(parent,[opening(10.11,20.87,3.39,7.97,5.58,6.897),
    ...cuts.map(([x,X,z,Z])=>opening(x,X,-1,.05,z,Z))])
}

// The pipe organ empties into a ribbed sound box below the projecting salon.
// A bronze case returns toward the library rather than ending on a flat slab.
function resonator(b){
  const x=-12.5,y=8.03,z=-16.38
  const at=(a,t)=>[x+(6.87-.64*t)*sin(a)*Math.sqrt(1-t*t*.98),y-3.16*t,z-(5.07-.51*t)*cos(a)*Math.sqrt(1-t*t*.98)]
  b.put(slate,grid(56,13,(u,v)=>at(tau*u,v)))
  for(let i=0;i<18;i++){
    const a=i*tau/18
    b.line(i%2?brass:walnut,seq(13,t=>at(a,t)),i%2?.087:.177,16)
    b.line(foil,seq(13,t=>{
      const [u,v,w]=at(a,t)
      return [u+.09*sin(a),v-.151,w-.09*cos(a)]
    }),.041,17)
  }
  for(const t of [.1,.21,.76,.91])b.line(m.gold,seq(45,p=>at(tau*p,t)),.077,56)
  b.drum(brass,x,4.89,z,.49,.62,1.91,18)
  b.drum(foil,x,4.61,z,.51,.16,.64,18)
  b.ball(m.lamp,x,4.27,z,.314,.446,.314)
  b.ball(brass,x,3.86,z,.237,.212,.237)
  for(const j of sides){
    const X=x+j*1.88
    const path=[[X,.42,-3.23],[X,1.55,-4.1],[X,3.29,-8.96],[X,5.55,-14.24],[X,6.37,-17.14]]
    b.line(walnut,path,.23,28)
    b.line(brass,path.map(([u,v,w])=>[u,v-.16,w+.14]),.052,28)
    b.box(black,X,.402,-3.31,.64,.61,.58)
    b.box(brass,X,.54,-3.31,.68,.11,.62)
  }
}
