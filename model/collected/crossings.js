import {m,pi,half,cos,sin} from '../../keep/studio.js'
import {walnut} from '../../keep/timber.js'
import {foil,flat} from '../../keep/enamel.js'
import {wall,light,rug,sides} from '../orrery/joinery.js'
import {b as landing,c,k,r,block} from '../orrery/plan.js'
import {bed} from '../orrery/flora.js'
import {windowFlowers} from '../../keep/house-plants.js'
import {runner,rose} from '../orrery/runners.js'
import {lightBay,seq,sea,slate,brass,black,pane} from '../orrery/craft.js'
import {northRise,bridgeRise,gardenRise,east,foyerTower} from './layout.js'
import {shaft} from './spiral.js'
import {dovecote} from './dovecote.js'
import {loft,cover} from './refinements.js'
import {stage} from './opera.js'
import {clockWindow,seatWindow,hallRib} from './hall-windows.js'
import {glassworks} from './glassworks.js'

// Vertical mullions with sloping spandrels. Each light has its own spring
// height so the rising cornice matches the treads from either side.
function arcade(q,stations,z,datum,foot,head,sign,frame=black){
  for(const [i,x] of stations.entries()){
    const y=datum+foot(x),T=datum+head(x)
    q.box(frame,x,(T+y)/2,z,.235,T-y+.38,.41)
    q.box(foil,x,(T+y)/2,z+sign*.21,.037,T-y+.37,.04)
    for(const h of [y+.36,T-.34])q.box(brass,x,h,z,.33,.127,.5)
    if(!i)continue
    const X=stations[i-1],Y=datum+foot(X),U=datum+head(X),L=x-X
    const low=Math.max(y,Y)+.25,H=Math.min(T,U)-low-.12
    q.solid(frame,[[X,Y-.19],[x,y-.19],[x,low],[X,low]],.28,0,0,z-.14)
    q.solid(frame,[[X,U+.12],[x,T+.12],[x,low+H-.03],[X,low+H-.03]],.28,0,0,z-.14)
    lightBay(q,(x+X)/2,low,z,L-.18,H,2,false,frame)
    for(const [a,b,rad,material,dy] of [[Y,y,.18,black,-.18],[Y,y,.063,foil,-.36],[U,T,.18,sea,-.06],[U,T,.068,m.gold,.12]]){
      q.rod(material,[X,a+dy,z+sign*.22],[x,b+dy,z+sign*.22],rad,rad,8)
    }
  }
}

function north(b,top){
  // The turret's amber lancet fills the first bay. Its frame projects
  // into the gallery, so start the clear glazing at its eastern jamb.
  const lanternJamb=foyerTower.x+.92
  b.box(walnut,(lanternJamb-6)/2,c+2,-14.16,lanternJamb+6,4,.15)
  arcade(b,[lanternJamb,-3.13,-.27,2.6,4.4,6.2,8,10],-14,c,northRise,x=>4+northRise(x),-1,walnut)
  // The two flights cross in elevation. Stop the sills on the lower
  // stringer and the window heads just below the upper stringer.
  const foot=x=>(c-landing)*Math.max(0,(5.5-x)/4.35)-.08
  const head=x=>c-landing+northRise(x)-.26
  const jambs=[2.6,4.4,6.2,8,10]
  arcade(b,jambs,-11,landing,foot,head,-1,walnut)
  // Finish the last panel on the stair pitch, continuing the arcade's
  // walnut and brass lower edge up to the gallery landing.
  const end=1.15,first=jambs[0],y=landing+foot(end),Y=landing+foot(first)
  b.solid(walnut,[[end,y-.19],[first,Y-.19],[first,c],[end,c]],.28,0,0,-11.14)
  b.rod(black,[end,y-.18,-11.22],[first,Y-.18,-11.22],.18,.18,8)
  b.rod(foil,[end,y-.36,-11.22],[first,Y-.36,-11.22],.063,.063,8)
  // The rising roof stands over the stair only. The descending return opens
  // back to the atlas landing, under the narrower flat roof.
  top.box(walnut,-1.7,c+4.14,-11.03,8.63,.27,6.38)
  top.box(walnut,6.3,c+4.14,-9.48,7.43,.27,3.31)
  for(const [x,X] of [[2.6,8],[8,10]]){
    const y=c+northRise(x),Y=c+northRise(X)
    top.solid(sea,[[x,y+4.28],[X,Y+4.28],[X,Y+4],[x,y+4]],3.61,0,0,-14.46)
    b.solid(walnut,[[x,y-.22],[X,Y-.22],[X,Y+4.04],[x,y+4.04]],.16,0,0,-11.07)
    top.solid(walnut,[[x,y+4],[X,Y+4],[X,Y+3.95],[x,y+3.95]],3.34,0,0,-14.31)
    for(let j=0;j<5;j++){
      const u=x+(X-x)*j/5
      top.box(walnut,u,c+northRise(u)+3.93,-12.53,.14,.21,3.09)
      top.box(foil,u,c+northRise(u)+3.83,-12.53,.049,.033,3.11)
      top.box(brass,u,c+northRise(u)+4.32,-12.66,.074,.092,3.66)
    }
  }
  for(const x of [-4.64,-1.78,.998,4.46,7.85,9.57]){
    const y=c+northRise(x)
    light(b,x,y+2.89,-12.53,1.3)
    b.rod(m.brass,[x,y+3.14,-12.53],[x,y+4.02,-12.53],.028)
    top.box(walnut,x,y+3.94,-12.47,.18,.18,3.24)
    if(x>2)continue
    b.box(walnut,x,c+.43,-13.53,2,.86,.42)
    b.box(m.brass,x,c+.88,-13.53,2.07,.08,.47)
    windowFlowers(b,x,c+.925,-13.53,1.86,.309,.48)
    block(x,c,-13.53,2.11,.54)
  }
  rug(b,runner,-1.62,c,-12.25,8.12,1.71)
}
function crossing(b,face,top,prop){
  for(const x of [-6,10]){
    const y=k+bridgeRise(x)
    wall(b,x,-1.65,x,.38,y,r-k,1)
    wall(b,x,.38,x,4.04,y,r-k,1,'wood',0)
    wall(b,x,4.04,x,6,y,r-k,1)
  }
  const posts=[-6,-3.75,-1.5,-.15,1.2,2.8,4.15,5.5,7.75,10]
  for(const j of sides)arcade(j===1?face:b,posts,j===1?6:-1.65,k,bridgeRise,x=>r-k+gardenRise(x),j)
  for(const x of posts.slice(1,-1)){
    const y=k+bridgeRise(x),H=r+gardenRise(x)
    b.line(walnut,[[x,y,-1.51],[x,y+2.54,-1.51],[x,H-.59,-.06],[x,H-.59,4.42],[x,y+2.54,5.84],[x,y,5.84]],.112,26)
    light(b,x,H-1.06,2.16,.97)
    b.drum(m.brass,x,H-.67,2.16,.031,.58)
  }
  for(const x of [-3.75,7.75]){
    const y=k+bridgeRise(x)
    rug(b,runner,x,y,2.2,3.76,2.55)
    prop('planter',x,y,-.79,3.08,1.13)
  }
  prop('tree',5.91,east.r,.39,3.11,3.05)
  for(const x of [-4.08,8.83])prop('planter',x,r+gardenRise(x),-.73,1.81,.91)
}
function seating({b,seat,tea,fern,books}){
  // Leave the line between the two organ doors clear for the interval crowd.
  seat(-12.5,c,-20.26,2.21)
  for(const j of sides){
    tea(-12.5+j*1.74,c,-19.65,j*.34)
    fern(b,-12.5+j*3.16,c,-19.32,.49)
    fern(b,-12.5+j*5.41,c,-17.18,.36)
  }
  books(-14.84,c+.58,-14.83,3) // A forgotten score on the banquette.
  for(const x of [-3.65,7.88]){
    const y=k+bridgeRise(x),H=r+gardenRise(x)
    seat(x,y,5.11,2.34,pi)
    tea(x-1.62,y,5.01,.25)
    fern(b,x,y+2.68,-.41,.39,H-.38)
    fern(b,x+.27,y+2.67,5.23,.36,H-.38)
    seat(x,H,5.18,2.17,pi)
    tea(x-1.54,H,5.32)
  }
  for(const x of [-5.54,-2.46,3.69,9.39]){
    const y=r+gardenRise(x)
    b.drum(walnut,x,y+.93,5.68,.07,1.86,.057,8)
    b.drum(foil,x,y+1.79,5.68,.094,.165,.08,8)
    light(b,x,y+2.14,5.68,1.07)
    fern(b,x,y,1.05,.349)
  }
}
export const design={cover,loft,projection:.68,shaft,north,crossing,stage,east,bridgeRise,northRise,seating,workshop:true,
  dovecote,glassworks,
  organ:{x:-13.17,pitch:1.73,curtainWidth:8.72},
  clockWindow,seatWindow,hallRib,
  clockBayDrop:.5,
  lamps:[[-12.5,11.73,-17.54,43,9],[-15.86,14.78,-16.46,24,8],[6.51,c+northRise(6.51)+2.87,-12.53,20,7],
    [2.6,c+2.87,-12.53,11,6],
    [17.45,22.84,-14.77,18,7],[17.6,22.67,-10.04,10,6],[20.55,17.35,-15.58,8,6]],
  halos:[[-12.5,11.75,-18.27],[-16,15.74,-20.64],[-9,15.74,-20.64]]}

// The haunches follow two different spring lines below a common keystone.
export function skyArch(b){
  for(const j of sides){
    const z=j>0?6.12:-1.77
    // One continuous skew arch. Both feet are tangent to their supporting
    // piers, with small radial struts under the rising section of the deck.
    const arch=x=>15.1+3.29*(x+6)/16+4.56*Math.sqrt(Math.max(0,1-((x-2)/8)**2))
    for(const [mat,rad,drop,depth] of [[black,.34,0,0],[brass,.127,.27,.17],[m.gold,.047,.44,.26],[walnut,.155,-.3,-.18]]){
      b.line(mat,seq(40,t=>{
        const side=cos(pi*t),x=2-8*side
        // The main rib is wider than the piers. Seat each end on the
        // outside shoulder so the tube can't emerge in the window reveal.
        const inset=Math.max(0,rad-.19)*side**9
        return [x+inset,arch(x)-drop,z+j*depth]
      }),rad,52,8)
    }
    b.line(foil,seq(26,t=>[10-8*t,arch(10-8*t)+1.57*sin(pi*t),z]),.066,32)
    for(let i=0;i<13;i++){
      const x=-5.66+i*1.28,y=k+bridgeRise(x),Y=r+gardenRise(x)
      if(i%3!==0)bed(b,x,Y-.03,z+.23*j,1.42,.53,.72,34,true)
      if(i%3===0)bed(b,x,y-.08,z+.28*j,1.44,.54,.55,36,true)
      const sill=arch(x)
      if(y-sill>.59){
        b.rod(brass,[x,sill,z],[x,y-.18,z],.061)
        b.ball(foil,x,sill,z,.115)
      }
    }
    for(const [x,X] of [[-6,-2.1],[-2.1,3.3],[3.3,10]]){
      b.rod(black,[x,r+gardenRise(x)-.21,z],[X,r+gardenRise(X)-.21,z],.205)
      b.rod(foil,[x,r+gardenRise(x)-.02,z+j*.1],[X,r+gardenRise(X)-.02,z+j*.1],.063)
    }
    b.drum(brass,2,21.16,z,.29,.81,.43,8)
    b.ball(m.gold,2,20.7,z,.205,.354,.205)
    b.ring(foil,2,21.22,z+j*.38,.39,.061)
    b.ball(m.jewel,2,21.22,z+j*.38,.28,.28,.089)
  }
}
