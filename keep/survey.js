import * as T from 'three'
import {bench,group,m,pi,tau,sin,cos,grid,seed} from './studio.js'
import {swatch,walnut,mahogany,parchment,leather} from './timber.js'
import {outlines,stops,lap,frame} from './circuit.js'
import {finish,flat} from './enamel.js'

// A hand-coloured survey, in the same orientation as the brass lake dial.
// Both the inked course and the tiny moving pin are sampled from the actual route.
const span=920,leaf=.526
const paper=finish('Survey of the drifting orchard',0xffffff,0,.84,{side:T.DoubleSide,
  map:swatch('Worn linen chart',384,384,(x,y,rng)=>{
    const age=Math.exp(-24*Math.min(x,y,1-x,1-y))
    const crease=Math.exp(-219*Math.abs(x-.501))+.6*Math.exp(-187*Math.abs(y-.35))
    const hatch=Math.min(Math.abs(x*10-Math.round(x*10)),Math.abs(y*10-Math.round(y*10)))
    const tint=199-43*age+14*rng()-23*crease+3*cos(y*364)+3*sin(x*367)+6*cos(31*x)*sin(21*y)-(hatch<.011?36:0)
    return [tint+22,tint,tint-50]
  })})
const lake=finish('Indigo lake ink',0x387679,.04,.78)
const ink=finish('Sepia survey ink',0x5e3724,0,.8)
const orchard=finish('Verdigris island wash',0x939543,0,.82)
const wax=finish('Seal of the pilot',0xa33125,0,.45)
const unit=leaf/span
export function survey(room,x,z){
  const cabinet=group(room,'Observatory • the travelling chart',x,0,z,Math.atan2(-x,-z))
  const b=bench(cabinet)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      b.rod(walnut,[s*.249,.021,t*.152],[s*.204,.516,t*.129],.021,.026,8)
      b.drum(m.brass,s*.249,.022,t*.152,.028,.033,.024,8)
    }
    b.box(mahogany,s*.221,.162,0,.04,.04,.302)
    b.box(m.oak,0,.432,.169*s,.465,.092,.031)
    b.box(m.brass,0,.461,.186*s,.374,.009,.008)
    b.ball(m.brass,0,.424,s*.193,.018)
  }
  b.box(walnut,0,.48,0,.593,.041,.405)
  b.box(leather,0,.502,0,.553,.007,.368)
  // Books, loose leaves and calipers under the drawing board.
  for(let j=0;j<3;j++){
    const rot=[0,.133*sin(j*3.7),0],h=.509+j*.037
    b.box(parchment,-.172,h+.019,.047,.171,.028,.164,rot)
    for(const y of [h+.004,h+.033])b.box([m.blue,leather,walnut][j],-.172,y,.047,.183,.006,.172,rot)
  }
  for(let j=0;j<4;j++){
    const u=-.023+.015*sin(j*2)
    b.box(parchment,u,.507+.004*j,.056,.118,.003,.165,[0,.107*j,0])
  }
  for(const s of [-1,1])b.rod(m.brass,[.033,.543,-.017],[.014+.026*s,.524,.121],.006,.002,6)
  b.ring(m.brass,.032,.546,-.019,.012,.004,flat,12)
  b.drum(m.night,.162,.546,.033,.054,.089,.036,8)
  b.drum(m.brass,.162,.598,.033,.031,.018,.034,12)
  for(let i=-1;i<=1;i++){
    const a=[.162,.592,.033],q=[.165+.051*i,.76-.031*i*i,.044]
    b.rod(i?m.oak:ink,a,q,.006,.004)
    b.rod(m.gold,q,[q[0]+.006*i,q[1]+.023,q[2]],.004,.002)
  }
  for(const s of [-1,1])b.rod(m.oak,[s*.212,.487,-.139],[s*.212,1.137,-.189],.018,.017,9)
  b.end()
  const board=group(cabinet,'Log of eight landings',0,.875,-.128)
  board.rotation.x=-.127
  const k=bench(board)
  k.box(walnut,0,0,-.017,.558,.558,.031)
  k.put(paper,grid(1,1,(u,v)=>[(u-.5)*leaf,(v-.5)*leaf,0]))
  for(const s of [-1,1]){
    k.rod(mahogany,[-.303,s*.262,.009],[.303,s*.262,.009],.018,.018,14)
    for(const d of [-1,1])k.ball(m.brass,d*.302,s*.262,.009,.017,.023,.023)
    k.box(ink,.242*s,0,.001,.0015,.483,.001)
    k.box(ink,0,.242*s,.001,.483,.0015,.001)
  }
  for(const [i,key] of ['lake','westIslet','floatingGarden'].entries()){
    const pts=outlines[key].filter((_,n)=>n%3===0).map(([a,c])=>[a*unit,-c*unit])
    k.solid(i?orchard:lake,pts,.001,0,0,.001+i*.0015)
    k.line(ink,[...pts,pts[0]].map(([a,c])=>[a,c,.003+i*.0015]),.0009,pts.length*2,4)
  }
  const position=s=>{const {x,z}=frame(s);return [x*unit,-z*unit]}
  for(let i=0;i<120;i++){
    const pt=k=>[...position(lap.distance*k/120),.006]
    k.rod(wax,pt(i),pt(i+.58),.0013,.0013,4)
  }
  for(const {s} of stops)k.ring(ink,...position(s),.006,.007,.0016,undefined,14,4)
  k.ring(ink,.187,.18,.003,.033,.001,undefined,26,4)
  for(let i=0;i<8;i++){
    const r=i%2?.019:.042
    k.rod(i%2?ink:wax,[.187,.18,.004],[.187+r*sin(i*pi/4),.18+r*cos(i*pi/4),.004],.006,.0003,4)
  }
  const rnd=seed(4901)
  for(let j=0;j<6;j++)for(let i=0;i<9;i++){
    k.box(ink,-.221+i*.009,-.171-j*.008,.004,.005+.003*rnd(),.001+.003*rnd(),.001,[0,0,rnd()-.5])
  }
  k.end()
  const pin=group(board,'Rowan on the chart',0,0,.013)
  const point=bench(pin)
  point.ball(wax,0,0,0,.012,.012,.008,14)
  point.ring(m.brass,0,0,.004,.011,.0022,undefined,18,6)
  point.ball(m.light,0,0,.008,.0055)
  point.end()
  return (phase,station,seconds)=>{
    const [u,v]=position(station?.s??(seconds===undefined?lap.distance*phase/tau:seconds*lap.speedMps))
    pin.position.set(u,v,.013)
  }
}
