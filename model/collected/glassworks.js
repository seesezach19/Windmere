import * as T from 'three'
import {group,bench,m,half,pi,tau,sin,cos} from '../../keep/studio.js'
import {walnut,mahogany} from '../../keep/timber.js'
import {foil,flat,star} from '../../keep/enamel.js'
import {wall,windowBay,light,rug,sides} from '../orrery/joinery.js'
import {facet,brass,sea,black,seq,dome} from '../orrery/craft.js'
import {lagoon,lapis} from '../orrery/runners.js'
import {bed} from '../orrery/flora.js'
import {kiln,lantern} from './glass-plan.js'

function deck(b,{outline,y}){
  b.solid(walnut,outline,.34,0,y-.045,0,flat)
  b.solid(m.oak,outline,.05,0,y,0,flat)
  for(const [i,[x,z]] of outline.entries()){
    const [u,v]=outline[(i+1)%outline.length]
    for(const [h,d,f] of [[-.33,.095,black],[-.22,.039,brass],[-.065,.061,walnut]])
      b.rod(f,[x,y+h,z],[u,y+h,v],d,d,8)
  }
}
const curve=[[.46,0],[.74,.05],[.93,.18],[1,.38],[.89,.56],[.41,.71],[.33,.77],[.33,.94],[.52,.97],[.52,1]]
function glass(b,x,y,z,r,h,f){
  b.put(f,new T.LatheGeometry(curve.map(([u,v])=>new T.Vector2(r*u,h*v)),24),x,y,z)
  for(const [u,v] of [[.53,.02],[.94,.2],[.34,.79],[.51,.989]])b.ring(foil,x,y+h*v,z,r*u,.012,flat,24,5)
}
function furnace(root,b,tick){
  const y=kiln.y,z=-15.29
  const hot=m.lamp.clone()
  hot.emissive.setHex(0xff600c)
  const kilnBody=group(root,'Glass kiln',14.93,y,z,half),q=bench(kilnBody)
  // A brick firebox, a hood and a counterweighted shutter. The copper
  // bands continue up through the ceiling to the flues on the tiled roof.
  q.box(black,0,1.02,0,2.06,2.04,1.59)
  for(const j of sides){
    q.box(sea,j*1.037,1.31,0,.041,1.37,1.376)
    for(const k of sides){
      q.box(brass,j*1.065,1.31,k*.632,.033,1.36,.042)
      q.box(brass,j*1.065,1.31+k*.63,0,.033,.043,1.28)
    }
    for(let i=-2;i<=2;i++)q.box(brass,j*1.072,1.31,i*.177,.038,1.06-.104*i*i,.056)
    for(let i=0;i<8;i++)q.box(i%2?m.ochre:m.copper,j*.865,.157+i*.255,.83,.371,.247,.32)
    q.rod(brass,[j*.755,.48,1.054],[j*.755,2.48,1.054],.048)
  }
  for(const h of [.16,.54,2.12]){
    q.box(black,0,h,0,2.28,.184,2.03)
    q.box(foil,0,h-.033,0,2.31,.042,2.06)
  }
  q.drum(m.copper,0,2.48,0,1.024,.68,.54,12)
  q.drum(sea,0,3.35,0,.49,1.24,.478,20)
  for(const [h,r] of [[2.21,1.019],[2.79,.597],[2.92,.516],[3.58,.516],[3.74,.569]])
    q.drum(brass,0,h,0,r,.071,r,24)
  q.box(hot,0,1.185,.821,1.33,1.124,.049)
  for(let i=-4;i<=4;i++)q.box(black,i*.145,.788,.905,.036,.334,.058)
  for(let i=-5;i<=5;i++){
    const a=i*.278
    q.box(brass,.695*sin(a),1.39+.55*cos(a),.951,.179,.198,.232,[0,0,-a])
  }
  q.end()
  const door=group(kilnBody,'Firebox shutter',0,1.254,1.13),d=bench(door)
  d.box(sea,0,0,0,1.382,1.22,.076)
  for(const j of sides){
    d.box(brass,0,j*.55,.046,1.41,.059,.064)
    d.box(brass,j*.63,0,.046,.063,1.12,.064)
    for(const h of [-.46,0,.46])d.ball(foil,j*.631,h,.086,.036)
  }
  d.ring(black,0,0,.065,.363,.07,undefined,32)
  d.drum(hot,0,0,.075,.332,.031,.332,32,flat)
  d.ring(brass,0,0,.102,.333,.028,undefined,32)
  star(d,foil,0,0,.117,.281)
  d.end()
  // A finished vessel on a brass turntable and a collection of samples.
  const X=17.47,Z=-16.69
  for(const [x,z,w,a] of [[X,Z,2.32,0],[21.23,-14.5,2.64,-half]]){
    b.local(x,y,z,a)
    b.box(walnut,0,.484,0,w,.929,.921)
    for(const h of [.1,.905])b.box(foil,0,h,0,w+.038,.044,.961)
    b.box(mahogany,0,.978,0,w+.1,.116,1.013)
    for(const i of [-1,0,1]){
      b.box(m.oak,i*w/3,.505,.472,w/3-.062,.593,.05)
      b.ring(brass,i*w/3,.59,.55,.078,.017,undefined,16)
      b.ball(foil,i*w/3,.663,.536,.034)
    }
    if(a){
      for(const h of [1.034,1.96,2.84]){
        if(h>1.1)b.box(walnut,0,h-.042,-.075,w,.082,.576)
        for(let i=-2;i<=2;i++)glass(b,i*.48,h,-.092,.137+.039*(i%2),.51+.16*sin(5*i+h),[m.jewel,sea,m.lamp,m.blue,m.pearl][i+2])
      }
      for(const j of sides)b.box(walnut,j*1.257,2.17,-.075,.109,2.27,.612)
    }
    b.local()
  }
  b.drum(brass,X,y+1.123,Z,.39,.163,.413)
  b.drum(black,X,y+1.226,Z,.407,.051)
  const wheel=group(root,'Glass turntable',X,y+1.259,Z),v=bench(wheel)
  glass(v,0,0,0,.324,.959,hot)
  for(let i=0;i<8;i++)v.line(foil,seq(24,t=>{
    const h=.18+t*.59,j=curve.findIndex(([,u])=>u>=h)
    const [a,u]=curve[j-1],[b,v]=curve[j]
    const angle=i*pi/4+t,r=.324*(a+(b-a)*(h-u)/(v-u))
    return [r*sin(angle),h*.959,r*cos(angle)]
  }),.011,26)
  v.end()
  const glow=new T.PointLight(0xff7b27,0,4)
  glow.position.set(.06,1.29,1.36)
  kilnBody.add(glow)
  let lit=false,heat=0,last=0
  kilnBody.userData.control={
    label:()=>lit?'Bank the kiln':'Fire the kiln',
    use(){lit=!lit}
  }
  tick.push(t=>{
    const dt=Math.min(.1,Math.max(0,t-last));last=t
    heat+=Math.sign(+lit-heat)*Math.min(Math.abs(+lit-heat),dt*1.22)
    door.position.y=1.254+heat*1.124
    wheel.rotation.y+=dt*heat*1.53
    const pulse=heat*(1+.072*sin(13*t)+.049*cos(21*t))
    hot.emissiveIntensity=.24+2.41*pulse
    glow.intensity=.34+10*pulse
  })
}

function beacon(root,b,tick){
  const {x,y,z}=lantern
  const base=group(root,'Prism lantern',x,y,z-.74),q=bench(base)
  for(const [h,r,R,d,f] of [[.074,.627,.626,.14,walnut],[.16,.61,.56,.07,brass],[.45,.54,.294,.54,sea],
    [.736,.341,.46,.085,foil],[.82,.501,.516,.081,walnut],[.922,.511,.45,.116,brass],[2.21,.43,.512,.12,brass],
    [2.387,.53,.106,.26,sea],[2.56,.103,.024,.24,foil]])q.drum(f,0,h,0,r,d,R,24)
  q.ball(m.gold,0,2.656,0,.076)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    q.rod(foil,[.555*sin(a),.178,.555*cos(a)],[.301*sin(a),.712,.301*cos(a)],.014)
  }
  q.end()
  const filter=group(base,'Rotating lens'),p=bench(filter)
  const lens=m.jewel.clone()
  p.ball(lens,0,1.559,0,.317,.547,.317,24)
  for(let i=-6;i<=6;i++)p.ring(lens,0,1.562+i*.081,0,.392-i*i*.0017,.033,flat,40,7)
  for(const h of [1,1.12,1.991,2.136])p.ring(brass,0,h,0,.451,.029,flat,36)
  for(let i=0;i<4;i++){
    p.local(0,0,0,i*half)
    p.rod(walnut,[0,.957,.459],[0,2.173,.459],.031)
    p.ring(brass,.0,1.566,.472,.129,.016,undefined,24)
    star(p,foil,0,1.566,.489,.112)
  }
  p.end()
  const lamp=new T.PointLight(0xffffff,7,4.7)
  lamp.position.y=1.66;base.add(lamp)
  const palette=[['Sapphire',0x3dbbff],['Amber',0xff9628],['Rose',0xff497e],['Emerald',0x29efaf]]
  let step=0
  function colour(){
    const [,hex]=palette[step%palette.length]
    lens.color.setHex(hex);lens.emissive.setHex(hex);lamp.color.setHex(hex)
  }
  colour()
  base.userData.control={
    label:()=>'Turn lens · '+palette[step%palette.length][0],
    use(){step++;colour()}
  }
  tick.push(()=>{filter.rotation.y+=(step*half-filter.rotation.y)*.16})
  for(let i=0;i<12;i++){
    const a=i*pi/6
    b.ball(lens,x+1.636*sin(a),y+2.868,z+1.636*cos(a),.062)
  }
  return lens
}

function lanternShell(b,top,lens){
  const {x,y,z,r,outline,entry}=lantern,H=3.14
  deck(b,lantern)
  // Omit the facet facing the flight. The two short cheeks close the gap
  // between the decagon and the straight gallery wall.
  for(let i=1;i<outline.length;i++)facet(b,outline[i-1],outline[i],y,H,1,walnut,lens)
  for(const j of sides){
    b.box(walnut,x+j*.807,y+1.48,(entry-14)/2,.189,2.96,-14-entry)
    b.box(foil,x+j*.711,y+1.48,(entry-14)/2,.023,2.96,.051)
  }
  b.box(walnut,x,y+2.987,(entry-14)/2,1.79,.304,-14-entry)
  top.drum(walnut,x,y+H,z,r*1.054,.197,r*1.054,40)
  top.drum(brass,x,y+H+.12,z,r*1.069,.095,r*1.069,40)
  dome(top,x,y+H+.154,z,r*1.086,1.677,12,sea)
  for(const R of [.632,1.636,2.271])top.ring(brass,x,y+H-.138,z,R,.047,flat,48)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    top.rod(foil,[x+.635*sin(a),y+H-.144,z+.635*cos(a)],[x+2.26*sin(a),y+H-.144,z+2.26*cos(a)],.023)
  }
  top.ball(m.light,x,y+H-.171,z,.349,.112,.349)
  b.ring(brass,x,y+.022,z,2.09,.022,flat,48)
  rug(b,lapis,x,y,z,2.64,3.12)
  // The original hanging bay tapers to a suspended copper finial.
  for(const [h,R,d,f] of [[-.18,2.799,.36,walnut],[-.33,2.834,.081,foil],[-.52,2.712,.33,sea],[-.69,2.75,.079,brass]])
    b.drum(f,x,y+h,z,R,d,R,36)
  b.drum(sea,x,y-2.11,z,.39,2.86,2.69,24)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    b.rod(foil,[x+.39*sin(a),y-3.54,z+.39*cos(a)],[x+2.69*sin(a),y-.69,z+2.69*cos(a)],.053)
  }
  b.drum(brass,x,y-3.55,z,.368,.209,.483)
  b.ball(foil,x,y-3.81,z,.198,.32,.198)
  // The trailing flowers hang from two matching sill brackets outside
  // the panes. Each box faces out along the normal of its own facet.
  for(const j of sides){
    b.local(x,y,z,pi+j*pi/5)
    for(const s of sides)b.rod(brass,[s*.42,-.43,2.62],[s*.42,.024,3.36],.053)
    b.box(walnut,0,.143,3.068,1.308,.332,.82)
    b.box(brass,0,.284,3.068,1.353,.063,.863)
    bed(b,0,.314,3.272,.814,.197,.476,17,true)
  }
  b.local()
}

export function glassworks(root,b,top,tick,c,ceiling){
  const {y,z,door,outline}=kiln
  // Split the tall rear glazing at each new floor so neither flight
  // encounters a window, curtain or ornamental rail across the opening.
  wall(b,10,-14,22.5,-14,c,lantern.y-c,3)
  const sill=y-.38,head=lantern.y+3.13
  wall(b,10,-14,19.31,-14,lantern.y,sill-lantern.y,3)
  wall(b,19.31,-14,21.79,-14,lantern.y,head-lantern.y,1,'wood',0)
  const panel=(sill+head)/2
  b.box(walnut,20.55,panel,-14,2.48,sill-head,.3)
  b.box(sea,20.55,panel,-13.841,2.246,1.931,.073)
  for(const j of sides){
    b.box(brass,20.55+j*1.091,panel,-13.79,.041,1.894,.039)
    b.box(brass,20.55,panel+j*.925,-13.79,2.219,.041,.039)
  }
  b.ring(brass,20.55,panel,-13.764,.669,.038,undefined,44)
  star(b,foil,20.55,panel,-13.754,.582)
  const lens=beacon(root,b,tick)
  b.ball(lens,20.55,panel,-13.72,.128)
  b.box(m.cream,22.145,(sill+lantern.y)/2,-14,.71,sill-lantern.y,.29)
  wall(b,10,-14,13.485,-14,sill,ceiling-sill,1)
  b.box(walnut,22.34,(sill+ceiling)/2,-14,.415,ceiling-sill,.327)
  b.box(walnut,16.25,sill-.181,-14,12.51,.412,.497)
  b.box(foil,16.25,sill-.285,-13.74,12.51,.048,.055)
  lanternShell(b,top,lens)

  deck(b,kiln)
  top.solid(walnut,outline,.24,0,27.879,0,flat)
  const H=27.681-y
  for(let i=0;i<3;i++){
    const [x,v]=outline[i],[X,V]=outline[i+1]
    wall(b,x,v,X,V,y,H,i===1?4:2,'wood')
  }
  // A centered arch on the landing, with two lights on either side.
  b.local(door,y,z)
  windowBay(b,0,0,2.52,H,true,'wood')
  for(const j of sides){
    const end=j<0?door-outline[0][0]:outline[3][0]-door
    windowBay(b,j*(1.26+end)*.5,0,end-1.26,H,false,'wood')
    for(const u of [1.265,end]){
      b.box(walnut,j*u,H*.5,0,.211,H,.48)
      for(const h of [.17,H-.25])b.box(brass,j*u,h,0,.29,.086,.515)
    }
    light(b,j*1.27,2.13,.375,.994)
  }
  b.local()
  for(const x of [15.27,17.43,19.62]){
    const end=outline[1][1]+(x-outline[1][0])*Math.tan(.204)
    top.box(walnut,x,27.517,(end+z)/2,.184,.309,z-end)
    top.box(foil,x,27.357,(end+z)/2,.06,.025,z-end)
    if(x===15.27)continue
    top.rod(brass,[x,27.54,-14.58],[x,26.966,-14.58],.024)
    light(top,x,26.72,-14.58,1.182)
  }
  rug(b,lagoon,18.256,y,-14.457,3.98,3.014)
  furnace(root,b,tick)
}
