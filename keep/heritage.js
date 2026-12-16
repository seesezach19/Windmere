import {bench,group,m,half,pi,tau,sin,cos,seed} from './studio.js'
import {frame,lap,outlines,stops} from './circuit.js'
import {climbers} from './climbers.js'

// The miniature in the centre of the instrument is the actual shoreline.
// The peripheral scale measures travel time, which varies independently of
// the geographic angle. A sapphire traces the footpath inside the clock.
const scale=.00138
const brassFace=[half,0,0]
function lakeDial(mount){
  const b=bench(mount)
  b.drum(m.ebony,0,0,.077,1.082,.19,1.065,72,brassFace)
  b.drum(m.brass,0,0,.167,1.039,.094,1.014,72,brassFace)
  b.drum(m.night,0,0,.213,.991,.066,.991,72,brassFace)
  b.drum(m.blue,0,0,.252,.598,.033,.598,72,brassFace)
  for(const [r,z,w,f] of [[1.066,.117,.04,m.ash],[1.016,.203,.043,m.gold],[.959,.249,.019,m.brass],
    [.752,.268,.016,m.gold],[.627,.277,.024,m.gold],[.578,.279,.007,m.brass]]){
    b.ring(f,0,0,z,r,w,undefined,72)
  }
  function cloisonne(ring,skip,mat,z){
    const path=ring.filter((_,i)=>i%skip===0).map(([x,v])=>[x*scale,-v*scale])
    b.solid(mat,path,.015,0,0,z)
    b.line(m.gold,[...path,path[0]].map(([x,y])=>[x,y,z+.015]),.009,path.length*2)
  }
  cloisonne(outlines.lake,4,m.jewel,.27)
  cloisonne(outlines.westIslet,4,m.gold,.286)
  cloisonne(outlines.floatingGarden,3,m.night,.286)
  // Enamel compass at the centre of the lake. Split each ray on the ridge.
  b.ring(m.gold,0,0,.296,.11,.008,undefined,32)
  for(let i=0;i<8;i++){
    const a=tau*i/8,ray=i%2?.098:i===0?.203:.16
    for(const side of [-1,1]){
      const edge=a+side*pi/8
      b.solid(side>0?m.gold:m.night,[[0,0],[.051*sin(edge),.051*cos(edge)],
        [ray*sin(a),ray*cos(a)]],.015,0,0,.299)
    }
  }
  b.ball(m.gold,0,0,.324,.023,.023,.018)
  for(let i=0;i<96;i++){
    const {x,z}=frame(lap.distance*i/96)
    b.ball(m.pearl,x*scale,-z*scale,.312,.008,.008,.006,6)
  }
  // Twelve points, with a fine line every five seconds.
  for(let i=0;i<144;i++){
    const a=tau*i/144,at=r=>[r*sin(a),r*cos(a),.269]
    if(i%12===0){
      b.box(m.light,...at(.969),.065,.065,.055,[0,0,pi/4-a])
      b.box(m.gold,...at(1.035),.076,.129,.064,[0,0,-a])
    }else b.rod(m.brass,at(i%6?.912:.861),at(.956),.008,.009,5)
  }
  for(const stop of stops){
    const a=tau*stop.s/lap.distance
    b.local(.826*sin(a),.826*cos(a))
    b.drum(m.gold,0,0,.281,.116,.055,.116,24,brassFace)
    b.drum(m.blue,0,0,.312,.103,.017,.103,24,brassFace)
    // Small raised pictograms cut in ivory. All stay upright as the hand passes.
    const stroke=(...xy)=>b.line(m.pearl,xy.map(([x,y])=>[x,y,.339]),.011,10)
    switch(stop.id){
      case 1: // Bellflower
        for(let j=0;j<5;j++){
          const k=tau*j/5
          b.ball(m.pearl,.05*sin(k),.05*cos(k),.338,.021,.038,.014,8,[0,0,-k])
        }
        b.ball(m.lamp,0,0,.339,.021)
        break
      case 2: // Bridge
        b.box(m.pearl,0,.042,.337,.163,.02,.019)
        for(const x of [-.04,.04])stroke([x-.034,-.037],[x,.026],[x+.034,-.037])
        break
      case 3: // Columns
        for(let j=0;j<3;j++)b.box(m.pearl,.049*(j-1),.016*j-.017,.34,.029,.077+.032*j,.021)
        break
      case 4: // Orchard
        b.box(m.gold,0,-.013,.342,.018,.099,.021)
        b.ball(m.pearl,0,.024,.347,.059,.048,.018)
        stroke([-.053,-.05],[0,-.064],[.053,-.05])
        break
      case 5: // Falls
        for(const x of [-.045,0,.045])stroke([x-.024,.055],[x,.033],[x,-.038],[x+.023,-.055])
        break
      case 6: // Natural arch
        stroke([-.07,-.046],[-.04,.044],[.036,.054],[.068,-.046])
        b.box(m.gold,0,.054,.349,.042,.04,.019)
        break
      case 7: // Fir
        for(const y of [0,.044])b.solid(m.pearl,[[-.064,y-.043],[0,y+.037],[.064,y-.043]],.018,0,0,.332+y*.1)
        b.box(m.gold,0,-.054,.334,.018,.046,.018)
        break
      case 8: // Heron
        stroke([-.078,.042],[-.033,.037],[0,.006],[.036,.037],[.078,.042])
        stroke([-.069,-.037],[0,-.031],[.069,-.037])
        break
    }
  }
  b.end()
  const needle=group(mount,'Lake minute hand')
  const n=bench(needle)
  n.solid(m.gold,[[0,.538],[-.062,.656],[0,.717],[.062,.656]],.028,0,0,.335)
  n.ball(m.lamp,0,.654,.365,.037,.037,.022)
  n.end()
  const gem=group(mount,'Road sapphire')
  const stone=bench(gem)
  stone.ring(m.gold,0,0,0,.041,.011,undefined,16)
  stone.ball(m.light,0,0,.005,.035,.035,.024,10)
  stone.end()
  return (station)=>{
    needle.rotation.z=-tau*station.s/lap.distance
    gem.position.set(station.x*scale,-station.z*scale,.389)
  }
}

// Bundles of dried flowers and herbs tied to a rack just outside the kitchen.
// The plants hang above head height and off to the side of the open portal.
function herbRack(b,rng){
  const leaves=climbers()
  b.local(-5.25,9.245,2.056,-half)
  b.rod(m.oak,[-1.142,0,0],[1.142,0,0],.032)
  for(const side of [-1,1]){
    b.rod(m.brass,[side,0,-.452],[side,0,.023],.027)
    b.rod(m.brass,[side,0,-.019],[side,.243,-.457],.018)
    b.ball(m.gold,1.145*side,0,0,.05)
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*.305+.066*rng(),y=-.117-.091*rng()
    b.ring(m.thread,x,y*.5,0,.038,.008,[0,half,0],9)
    b.rod(m.brass,[x,.024,0],[x,y,0],.009)
    for(let j=0;j<13;j++){
      const a=j*2.39996,length=.164+.254*rng(),w=.039+.118*rng()
      const at=t=>[x+sin(a)*w*t,y-t*length,cos(a)*w*t]
      b.rod(m.oak,at(-.12),at(1),.006,.003,4)
      for(const t of [.24,.49,.69,.86]){
        leaves.leaf(...at(t),a+2.11*t,.052,-.113,.022,j%2?0x7a8434:0x516733)
      }
      if(i%3!==1){
        for(let k=0;k<7;k++)leaves.petal(...at(1+k*.03),a+k*2.4,.029,.017,-.033,i%3?0xe59937:0xab80e1)
      }
    }
    b.drum(m.thread,x,y-.011,0,.021,.028,.026,7)
  }
  leaves.end(b)
  b.local()
}

function lantern(b,x,y,z){
  b.local(x,y,z)
  b.line(m.brass,[[.63,.23,0],[.258,.256,0],[0,.178,0],[0,.064,0]],.023,12)
  b.line(m.brass,[[.624,-.16,0],[.38,.103,0],[.278,.096,0],[.32,.027,0]],.017,12)
  b.ring(m.gold,0,.016,0,.086,.013,undefined,16)
  b.drum(m.copper,0,-.163,0,.189,.157,.031,8)
  b.drum(m.light,0,-.402,0,.103,.312,.142,8)
  for(const [h,r,f] of [[-.255,.187,m.gold],[-.314,.165,m.brass],[-.566,.134,m.gold],[-.593,.124,m.copper]]){
    b.drum(f,0,h,0,r,.029,r,8)
  }
  for(let j=0;j<8;j++){
    const a=tau*j/8
    b.rod(m.brass,[.119*sin(a),-.566,.119*cos(a)],[.159*sin(a),-.261,.159*cos(a)],.012)
  }
  b.ball(m.gold,0,-.637,0,.046,.082,.046)
  b.local()
}

function swallowsNest(b,rng){
  b.local(5.161,12.313,-2.88)
  b.box(m.ebony,-.131,-.093,0,.658,.064,.532)
  b.drum(m.ebony,0,-.034,0,.111,.126,.224,16)
  for(let i=0;i<41;i++){
    const a=i*2.4,y=rng()*.132-.084,r=.212+y*.47
    const point=t=>[r*sin(a+t),y+.04*t,r*cos(a+t)]
    b.line(i%5?m.oak:m.brass,[point(-.68),point(0),point(.85)],.009,5,4)
  }
  for(let i=0;i<3;i++){
    const a=tau*i/3
    b.ball(m.pearl,.074*sin(a),.033,.074*cos(a),.041,.062,.041)
  }
  b.local()
}

function swallow(parent){
  const body=group(parent,'Swallow')
  const b=bench(body)
  b.ball(m.slate,0,0,0,.049,.052,.164,10)
  b.ball(m.pearl,0,-.029,-.032,.043,.037,.105,10)
  b.ball(m.blue,0,.009,-.136,.057,.053,.065,10)
  b.ball(m.copper,0,-.018,-.162,.043,.032,.038)
  b.rod(m.slate,[0,0,-.191],[0,0,-.234],.021,.002)
  for(const side of [-1,1]){
    b.solid(m.slate,[[0,-.085],[side*.038,-.078],[side*.118,-.344],[0,-.168]],
      .009,0,0,0,[-half,0,0])
    const wing=bench(group(body,'Swept wing',side*.019,0,0))
    const plan=[[-.009,.089],[.142,.124],[.283,.054],[.458,-.103],[.298,-.061],
      [.201,-.082],[.113,-.073],[-.009,-.077]]
    wing.solid(m.blue,plan.map(([x,y])=>[side*x,y]),.012,0,0,0,[-half,0,0])
    wing.solid(m.pearl,[[.059,.082],[.156,.098],[.328,-.013],[.158,.059]].map(([x,y])=>[side*x,y]),
      .017,0,-.003,0,[-half,0,0])
    wing.end()
  }
  b.end()
  return body
}

// The birds pitch and bank along the tangent of their separate looping paths.
// The first one dips right in front of the binoculars once per six strides.
function flight(bird,offset){
  const [left,right]=bird.getObjectsByProperty('name','Swept wing')
  return phase=>{
    const t=phase-offset
    bird.position.set(10.63+.48*cos(t)+.665*sin(2*t)+offset*.35,
      9.267-3.45*cos(t)+.29*sin(3*t)+offset*.67,-6.85*sin(t))
    const dx=-.48*sin(t)+1.33*cos(2*t),dy=3.45*sin(t)+.87*cos(3*t),dz=-6.85*cos(t)
    bird.rotation.set(Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(-dx,-dz),-.611*sin(t),'YXZ')
    const flap=.196+.162*cos(4*t)+.782*sin(53*t)*(.5+.5*cos(5*t))
    left.rotation.z=-flap
    right.rotation.z=flap
  }
}

export function heritage(shell){
  const hour=shell.getObjectByName('Hour hand'),minute=shell.getObjectByName('Minute hand')
  const dial=lakeDial(shell.getObjectByName('Lake clock'))
  const flags=shell.getObjectsByProperty('name','Rowan pennon')
  const b=bench(group(shell,'The kitchen eaves')),rng=seed(813)
  herbRack(b,rng)
  lantern(b,-5.479,9.37,1.13)
  lantern(b,-5.479,9.37,-1.13)
  swallowsNest(b,rng)
  b.end()
  const bird=swallow(shell),mate=bird.clone()
  mate.scale.setScalar(.864)
  shell.add(mate)
  const lead=flight(bird,0),follow=flight(mate,.436)
  return (phase,station,seconds)=>{
    // Clocks stop when walking is paused. Only the exported six-stride
    // clip compresses one complete circuit into its 13.5-second loop.
    const time=seconds??(station?station.s/lap.speedMps:0)
    const minutes=10*60+4+time/60
    hour.rotation.z=-tau*minutes/720
    minute.rotation.z=-tau*minutes/60
    dial(station??frame(seconds===undefined?phase*lap.distance/tau:seconds*lap.speedMps))
    lead(phase)
    follow(phase)
    for(let i=0;i<flags.length;i++){
      const t=phase+i*2.17
      flags[i].rotation.x=-.057+.036*sin(4*t)+.017*cos(11*t)
      flags[i].rotation.z=.012*cos(3*t)+.007*sin(6*t)
    }
  }
}
