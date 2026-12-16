import {frame} from './hall-joinery.js'
import {bench,group,m,pi,half} from '../../keep/studio.js'
import {walnut,mahogany} from '../../keep/timber.js'
import {domestic,kitchenFootprints,quartersFootprints} from '../../keep/domestic.js'
import {drawing,hallFootprints} from '../../keep/drawing.js'
import {herbarium,herbFootprints} from '../../keep/herbarium.js'
import {lagoon,lapis} from './runners.js'
import {carpet} from '../../keep/loom.js'
import {carve,opening} from '../../keep/apertures.js'
import {floors,rail,light,rug,navy} from './joinery.js'
import {dining,core,cuts,block,loft,lowerDecks} from './plan.js'
import {upperY} from '../../keep/plan.js'
import {foil,star} from '../../keep/enamel.js'

// Fit the oak reveal to the underside of the flight above the glasshouse
// threshold. The pointed arch meets the soffit at its original centre height.
function stairReveal(b,flight){
  const soffit=z=>flight.at(flight.x,z)-.19
  const spring=-2.57,span=1.063
  const crown=soffit(0)
  const halfArch=s=>Array.from({length:17},(_,i)=>{
    const t=i/16,u=1-t*t
    return [-s*span*u,crown-.69*u-.084*(1-t)]
  })
  const right=halfArch(1),left=halfArch(-1)
  const opening=[[-span,spring-.02],...right,...left.slice(0,-1).reverse(),[1.18,spring-.02]]
  b.local(8.47,0,0,half)
  b.solid(m.oak,[[1.18,soffit(-1.18)+.042],[-flight.Z,soffit(flight.Z)+.042],
    [-flight.Z,spring-.02],...opening],.62)
  // Return the liner behind the stringer to meet the original outer arch.
  b.solid(m.oak,[[1.18,-1.13],[-1.18,-1.13],[-1.18,spring-.02],...opening],.09,0,0,.62)
  for(const arc of [right,left]){
    b.line(walnut,arc.map(([x,y])=>[x,y+.056,-.04]),.049,22,8)
    b.line(m.gold,arc.map(([x,y])=>[x,y+.014,-.069]),.012,22)
    b.line(m.brass,arc.map(([x,y])=>[x,y+.027,.71]),.021,22)
  }
  b.box(walnut,-1.8,spring,-.04,1.35,.098,.149)
  b.box(m.gold,-1.8,spring+.026,-.117,1.35,.017,.024)
  b.local()
}

// The rear stair crosses the inside face of the old pier. Finish the
// newly exposed face between the lancet and the glasshouse arch, then
// return the stone cap into both casements below the continuous lintel.
function landingPier(b){
  b.local(9.135,0,-2.28,-half)
  b.box(walnut,0,-2.066,-.102,2.104,2.184,.389)
  b.box(m.ash,0,-1.18,-.058,2.194,.135,.396)
  b.box(m.brass,0,-1.265,.107,2.169,.047,.092)
  b.box(m.ash,0,-2.98,-.062,2.175,.177,.42)
  b.box(navy,0,-2.081,.094,1.64,1.364,.04)
  for(const j of [-1,1]){
    b.box(mahogany,j*.934,-2.095,.116,.175,1.637,.131)
    b.box(foil,j*.814,-2.081,.121,.033,1.386,.033)
    b.box(foil,0,-2.081+j*.677,.121,1.616,.032,.032)
  }
  b.ring(m.brass,0,-2.081,.132,.48,.021,undefined,48)
  star(b,foil,0,-2.081,.128,.439)
  b.ball(m.gold,0,-2.081,.156,.059)
  b.local()
  b.box(walnut,9.405,-.843,-3.478,.796,.554,4.96)
  b.box(m.ash,9.394,-1.078,-3.478,.811,.086,4.964)
  b.box(foil,9.017,-1.022,-3.478,.081,.033,4.954)
  // Return the recessed lancet to the corner masonry at the foot of the well.
  b.box(walnut,8.981,-3.01,-6.129,.709,5.04,.61)
  b.box(walnut,8.836,-.821,-5.113,.45,.529,2.174)
}

// Cuts are defined in metres at the hall threshold and converted to the
// half-scale hull only at this boundary. The pressure casing rides with it.
export function lowerInterior(base,hull,cornice,tick,design){
  const cut=(x,X,y,Y,z,Z)=>opening(x/2,X/2,upperY+y/2,upperY+Y/2,z/2,Z/2)
  hull.add(base.getObjectByName('Pressure vessels and transfer case'))
  const holes=cuts.map(([x,X,z,Z])=>cut(x,X,-2.57,.24,z,Z))
  if(design){
    // Clear the old hall pier down to the landing and under the first
    // three treads. Leave the neighbouring glasshouse arch at full height.
    const landing=lowerDecks.find(s=>s.name==='Supper Landing')
    holes.push(cut(landing.x0,landing.x1,landing.h-.04,-2.56,landing.z0,landing.z1+.82))
  }
  const well=design?.shaft?[design.shaft.bore]:[cut(-7.93,-4.79,core-.39,dining+.15,-6.49,.91),cut(-5.19,-3.38,core-.21,core+2.42,-.64,.86)]
  carve(hull,[...holes,...well])
  carve(cornice,cuts.map(([x,X,z,Z])=>opening(x,X,-3,.1,z,Z)))
  design?.shaft?.build(hull)
  const furnished=group(hull,'Household')
  const cook=domestic(furnished)
  const bedroom=furnished.getObjectByName('Sleeping chamber')
  // Sleeping furniture uses the hull units, fitted to a shallower mezzanine.
  const suite=group(base,'The wizard’s rooms',0,upperY*2)
  suite.add(bedroom)
  carve(bedroom,[opening(-5,1,-1,5,-5,.46)])
  const scale=1.59,bx=20.51,bz=1.861
  bedroom.scale.setScalar(scale)
  bedroom.position.set(bx,loft,bz)
  for(const [x,z,w,d,A] of quartersFootprints)if(z>.46)block(bx+x*scale,loft,bz+z*scale,w*scale,d*scale,A)
  const nook=bench(suite)
  rug(nook,lapis,16.421,loft,4.493,5.796,3.16)
  for(const z of [2.14,6.66]){
    nook.box(walnut,15.49,loft-.38,z,10.72,.26,.206)
    nook.box(m.brass,15.49,loft-.501,z,10.74,.042,.215)
  }
  for(const x of [12.014,15.28,18.78,20.69]){
    nook.box(walnut,x,loft-.423,4.406,.191,.196,4.635)
    nook.drum(walnut,x,5.62,2.159,.068,4.38,.072,10)
    for(const h of [3.51,4.454,7.15])nook.drum(m.brass,x,h,2.159,.108,.123,.084,10)
    nook.line(walnut,[[x,6.807,2.159],[x,7.334,2.433],[x,7.798,4.214]],.089,12)
  }
  nook.box(walnut,16.416,7.62,2.159,8.944,.271,.212)
  nook.box(foil,16.416,7.49,2.159,8.977,.042,.233)
  for(const x of [13.408,19.715]){
    nook.rod(m.brass,[x,6.155,3.267],[x,8.104,3.267],.02)
    light(nook,x,6.155,3.267,.99)
  }
  // A low panelled dado caps the book stair and turns behind the sofa.
  nook.local(10.24,loft,4.56,half)
  nook.box(walnut,0,.578,0,4.61,1.156,.134)
  for(let i=-2;i<=2;i++){
    const x=i*.889
    nook.box(mahogany,x,.612,.074,.766,.875,.036)
    nook.box(walnut,x,.612,.094,.655,.776,.027)
    star(nook,m.brass,x,.612,.115,.111)
  }
  nook.box(mahogany,0,1.161,.01,4.63,.093,.241)
  nook.box(foil,0,1.111,.098,4.61,.024,.043)
  frame(nook,-.64,2.374,0,1.792,1.275)
  for(const a of [-1.889,.609]){
    nook.box(walnut,a,2.37,.069,.237,.729,.124)
    light(nook,a,2.421,.21,.993)
  }
  nook.local()
  nook.end()
  herbarium(furnished)
  const parlour=drawing(furnished)
  // The table and chairs come out of the way of the new stair. Keep the
  // original place settings, dishes and candles together as a single suite.
  const dx=-2.31,dz=3.09
  for(const o of parlour.children){
    const a=o.geometry.attributes.position
    for(let i=0;i<a.count;i++){
      if(a.getZ(i)<0)a.setXYZ(i,a.getX(i)+dx,a.getY(i),a.getZ(i)+dz)
    }
    o.geometry.computeBoundingSphere()
  }
  hallFootprints.forEach(([x,z,w,d,a],i)=>block(2*(x+(i>=3?dx:0)),dining,2*(z+(i>=3?dz:0)),w*2,d*2,a))
  for(const [x,z,w,d,a] of [...kitchenFootprints,...herbFootprints])block(x*2,dining,z*2,w*2,d*2,a)
  tick.push(t=>{if(base.visible)cook(t*.4)})
  const root=group(base,'Stair below the clock',0,upperY*2,0)
  floors(root,true)
  const b=bench(root)
  if(design){
    stairReveal(b,lowerDecks.find(s=>s.name==='Supper Stair'&&s.top===0))
    landingPier(b)
  }
  for(const [x,z,w,d] of [[6.21,3.41,4.01,4.26],[1.28,3.04,3.51,3.35],[-4.9,1.42,5.24,2.42],[13.64,0,2.36,2.02]])rug(b,x<0||x>10?lagoon:carpet,x,dining,z,w,d)
  // Continuous hardwood margin and railing around the L-shaped well.
  const lip=[[7.14,2.49],[7.14,-2.15],[5.68,-2.15],[5.68,-4.02],[8.96,-4.02],[8.96,2.49]]
  for(let i=1;i<lip.length;i++){
    const [u,v]=lip[i-1],[x,z]=lip[i]
    rail(b,u,v,x,z,0)
    const w=Math.abs(u-x),d=Math.abs(v-z)
    b.box(walnut,(x+u)/2,-.37,(z+v)/2,w+.164,.77,d+.164)
    b.box(foil,(x+u)/2,-.061,(z+v)/2,w+.19,.054,d+.19)
  }
  for(const [x,z,X,Z] of [[6.43,-4.02,8.96,-4.02],[8.96,-4.02,8.96,-2.15],[6.43,-2.15,7.14,-2.15]])rail(b,x,z,X,Z,-3)
  for(const x of [6.58,8.83])for(const z of [-3.93,-2.34]){
    b.drum(walnut,x,-4.53,z,.126,2.96,.145,10)
    for(const y of [-5.76,-3.74,-3.49])b.drum(m.brass,x,y,z,.163,.089,.164,10)
  }
  if(design?.shaft){
    b.end()
    return suite
  }
  // A riveted enclosure surrounds the four return flights. Glazed brass
  // panels and landing lamps pick up the machinery below the oak panelling.
  const H=dining-core
  for(const [x,z,w,d] of [[-7.94,-2.78,.21,7.51],[-6.36,-6.52,3.35,.18],[-6.36,.94,3.35,.17],[-4.75,-3.58,.17,5.93]]){
    b.box(navy,x,core+H/2,z,w,H,d)
    for(let j=0;j<5;j++){
      const y=core+j*H/4
      b.box(walnut,x,y-.18,z,w+.16,.284,d+.16)
      b.box(m.brass,x,y-.29,z,w+.18,.048,d+.18)
      if(j)for(let k=0;k<5;k++)b.box(m.brass,x+(w-.2)*(.218*k-.436),y-1.581,z+(d-.2)*(.218*k-.436),w>.3?.041:.256,2.55,d>.3?.041:.256)
    }
  }
  b.box(navy,-4.75,core+2.48+(H-2.48)/2,.105,.17,H-2.48,1.48)
  b.box(walnut,-6.36,core-.199,-2.8,3.32,.36,7.61)
  b.box(m.brass,-6.36,core-.368,-2.8,3.39,.103,7.69)
  b.box(walnut,-6.36,dining-.19,.13,3.32,.32,1.46)
  b.box(walnut,-7.09,dining-.19,-2.83,1.53,.31,4.57)
  for(let i=0;i<4;i++){
    const y=core+i*H/4
    const z=i%2?-6.31:.74
    b.local(-6.35,y,z,i%2?0:pi)
    b.box(mahogany,0,1.532,-.089,1.08,1.99,.134)
    b.ring(m.brass,0,1.442,0,.398,.023)
    star(b,foil,0,1.442,.054,.318)
    light(b,0,2.284,.13,.94)
    b.local()
  }
  for(const [x,z,X,Z] of [[-7.83,-6.4,-4.87,-6.4],[-7.83,-6.4,-7.83,-.64],[-7.83,-.64,-6.35,-.64],[-4.87,-6.4,-4.87,-.64]])rail(b,x,z,X,Z,dining)
  b.box(walnut,-4.41,core-.084,.12,1.24,.166,1.54)
  for(const z of [-.64,.86])b.box(m.brass,-4.69,core+1.147,z,.178,2.34,.129)
  b.end()
  return suite
}
