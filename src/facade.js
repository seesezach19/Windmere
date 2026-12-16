import * as T from 'three'
import {group,workshop,pi,seed,painted} from './craft.js'
import {block,curve,extrude,projectStone} from './masonry.js'
import {bays,stepAngle} from './towerPlan.js'
import {clockFace} from './interiorArt.js'
import {wildwall} from './wildwall.js'

export function facade(parent,kit,masonry){
  const g=group(parent)
  const w=workshop(g)
  const growth=wildwall(g)
  const {ivy,moss}=growth
  const frame=(...args)=>{ w.frame(...args);growth.frame(...args) }
  const {box,rod,ball,pipe,ring,place}=w
  const rnd=seed(615)
  const iron=kit.metal(0x292c2c),gilt=kit.metal(0xc59554),copper=kit.metal(0x79543c)
  const timber=kit.wood(0x362e27,'y'),oak=kit.wood(0x4b382c)
  const trim=kit.stone(0x9c9683),dark=kit.stone(0x5e5b50)
  const soot=kit.stone(0x38342d)
  const fire=new T.MeshBasicMaterial({color:new T.Color(5.7,1.95,.37)})
  const halo=new T.MeshBasicMaterial({
    map:painted(128,128,c=>{
      const grad=c.createRadialGradient(64,64,2,64,64,64)
      grad.addColorStop(0,'#ff9a28d8')
      grad.addColorStop(.32,'#ff741930')
      grad.addColorStop(1,'#ff590600')
      c.fillStyle=grad
      c.fillRect(0,0,128,128)
    }),transparent:true,depthWrite:false,blending:T.AdditiveBlending
  })
  const light=new T.MeshBasicMaterial({
    map:painted(192,384,(c,w,h)=>{
      const grad=c.createRadialGradient(98,208,6,96,197,206)
      grad.addColorStop(0,'#ffbf59ea')
      grad.addColorStop(.49,'#d77b2ba1')
      grad.addColorStop(1,'#5a262121')
      c.fillStyle=grad;c.fillRect(0,0,w,h)
      for(let j=0;j<82;j++){
        c.fillStyle='#2b1a0c16'
        c.fillRect(rnd()*w,200+rnd()*160,4+rnd()*17,230)
      }
    }),color:new T.Color(1.62,1.18,.78),transparent:true,depthWrite:false,opacity:.69
  })
  function lantern(x,y,z){
    const a=z+.38
    rod(iron,[x,y+.624,z-.084],[x,y+.624,a+.084],.03,.031,8)
    pipe(iron,[[x,y+.24,z-.06],[x,y+.54,z+.128],[x,y+.607,a+.038]],.022,8)
    rod(iron,[x,y+.26,a],[x,y+.621,a],.016,.017,6)
    rod(fire,[x,y-.19,a],[x,y+.163,a],.115,.145,6)
    for(let i=0;i<6;i++){
      const f=i*pi/3
      rod(iron,[x+.116*Math.sin(f),y-.193,a+.116*Math.cos(f)],
        [x+.151*Math.sin(f),y+.175,a+.151*Math.cos(f)],.014,.015,5)
    }
    rod(iron,[x,y+.158,a],[x,y+.33,a],.212,.036,6)
    rod(gilt,[x,y+.151,a],[x,y+.178,a],.201,.211,6)
    rod(iron,[x,y-.308,a],[x,y-.177,a],.032,.158,6)
    ball(gilt,x,y-.305,a,.046,.061,.046,6)
    place(halo,new T.PlaneGeometry(1.22,1.34),x,y,a+.169)
  }
  // A deep, shouldered pier with a weathering stone above each setback.
  function buttress(x){
    const outline=[[.022,-.107],[.91,-.107],[.89,.673],[.726,.943],[.707,2.18],
      [.576,2.41],[.555,3.051],[.334,3.357],[.314,4.254],[.022,4.254]]
    place(masonry,projectStone(extrude(outline,.553,.017)),x+.276,0,0,[0,-pi/2,0])
    for(const [y,d] of [[.083,.91],[.623,.891],[2.13,.721],[3.016,.552]]){
      box(dark,x,y-.053,d*.5,.638,.123,d+.093,.009)
      box(trim,x,y+.023,d*.5,.642,.076,d+.123,.012)
      moss(x,y+.064,d+.023,.59)
    }
    for(const k of [-1,1]){
      rod(trim,[x+k*.231,.749,.711],[x+k*.231,2.088,.711],.052,.052,7)
      box(trim,x+k*.224,1.993,.724,.131,.076,.132)
    }
    const recess=[[-.134,0],...curve(.134,.235,8).map(([u,v])=>[u,v+.697]),[.134,0]]
    place(soot,extrude(recess,.021),x,1.015,.705)
    rod(copper,[x,1.077,.733],[x,1.735,.733],.025,.011,6)
    box(gilt,x,1.709,.741,.108,.108,.034,0,[0,0,pi*.25])
    ivy(x,2.21,.79,1.16,2,.42)
  }
  // The iron frame of the engine locks into the corners of the stone and timber hall.
  for(const side of [-1,1]){
    frame(side*4.746,0,0,side*pi/2)
    if(side===1){
      block(w,masonry,-1.853,2.143,0,4.416,4.517,.074)
      block(w,masonry,3.757,2.143,0,.741,4.517,.074)
      block(w,masonry,1.875,.321,0,3.045,.764,.074)
      block(w,masonry,1.875,3.982,0,3.045,.751,.074)
    }else{
      block(w,masonry,0,2.143,0,8.29,4.517,.071)
      // The hearth flue rises out of the western wall.
      block(w,masonry,-1.55,2.255,.25,1.64,4.725,.557)
      for(let i=0;i<4;i++)box(trim,-1.55,4.36+.133*i,.247,1.822-i*.25,.144,.713-i*.092,.015)
      for(const x of [-1.758,-1.342]){
        rod(copper,[x,4.72,.289],[x,6.147,.289],.164,.184,16)
        for(const h of [4.92,5.934,6.133])rod(iron,[x,h-.061,.289],[x,h+.061,.289],.217,.225,16)
        rod(copper,[x,6.185,.289],[x,6.435,.289],.279,.049,12)
      }
    }
    for(const x of [-3.998,-.04,3.998]){
      box(timber,x,2.111,.104,.235,4.48,.213,.017)
      for(const y of [.43,3.84])box(gilt,x,y,.134,.261,.133,.233,.012)
    }
    for(const s of [-1,1]){
      const x=side===1?-2:2
      rod(timber,[x,2.921,.091],[x+s*1.91,4.19,.091],.115,.115,6)
      rod(timber,[x,1.131,.091],[x+s*1.91,.077,.091],.102,.115,6)
      box(oak,x,2.136,.114,.218,4.247,.14,.009)
      // Projecting carved buttresses carry the load past the join between floors.
      const a=x+1.15*s
      buttress(a)
      rod(iron,[a,3.177,.269],[a,4.297,.679],.141,.178,8)
      ivy(a,3.244,.582,1.697,4,.68,.43)
      if(s<0)lantern(a,2.728,.657)
    }
    for(const y of [.121,4.071]){
      box(oak,0,y,.15,8.415,.243,.213)
      box(copper,0,y+.129,.151,8.462,.052,.251)
    }
    ivy(3.727,4.422,.203,2.204,6)
    ivy(-3.719,4.419,.232,1.372,5)
  }
  for(const side of [-1,1]){
    frame(0,0,side*4.249,side>0?0:pi)
    if(side>0){
      for(const [a,b] of [[-4.8,1.623],[3.244,4.795]])block(w,masonry,(a+b)/2,2.14,.017,b-a,4.47,.045)
    }
    for(const x of [-4.567,4.567]){
      box(timber,x,2.192,.048,.206,4.415,.268)
      for(const y of [.217,3.744,3.99])box(gilt,x,y,.071,.231,.082,.291)
      if(side<0)ivy(x,4.187,.089,1.825,4)
    }
    box(oak,0,4.134,.021,9.488,.226,.231)
  }
  frame()
  for(const [y,a,b,d,m] of [[-.203,9.83,.282,8.716,timber],[-.064,9.794,.053,8.792,copper],
      [4.297,9.893,.22,8.743,oak],[4.424,10.12,.083,8.846,gilt],[4.513,10.308,.158,9.04,dark],
      [4.632,10.386,.111,9.146,trim]]){
    box(m,0,y,0,a,b,d,.021)
  }
  const clock=clockFace(rnd)
  const face=new T.MeshStandardMaterial({map:clock,emissiveMap:clock,emissive:0xffb262,emissiveIntensity:.96,roughness:.67})
  for(const {angle,index,x,z,kind} of bays){
    frame(x,0,z,angle+pi)
    if(index===5||index===6)continue
    const offset=.39
    for(const y of [5.048,9.945])box(trim,0,y,offset,2.531,.128,.166,.013)
    box(dark,1.222,7.46,offset,.213,5.041,.292,.012)
    for(let j=0;j<11;j++){
      box(j%4?trim:dark,1.222+rnd()*.008,5.35+j*.417,.501,.236+rnd()*.03,.401,.181+rnd()*.05,.008)
    }
    for(const h of [5.2,9.724]){
      box(trim,1.222,h,.491,.32,.241,.317,.011)
      box(dark,1.222,h+.137,.493,.36,.062,.359)
    }
    for(let i=-2;i<=2;i++)box(oak,i*.481,10.112,.565,.12,.267,.56,.009,[.339,0,0])
    if(kind==='window'){
      // One-sided transmitted lamplight sits inside the stone reveal and
      // leaves the outward view from the playable interior unobstructed.
      const arch=[[-.8,0],...curve(.8,1.302).map(([u,v])=>[u,v+2.531]),[.8,0]]
      const pane=new T.ShapeGeometry(new T.Shape(arch.map(([u,v])=>new T.Vector2(u,v))))
      const {position,uv}=pane.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/1.6,position.getY(i)/3.833)
      place(light,pane,0,5.513,.161)
      moss(0,5.509,.566,1.823)
      ivy(.663,5.488,.523,1.157,3,.413,.63)
    }
    if(index===11){
      // A mechanical dial beneath the dormers.
      const y=7.816
      rod(timber,[0,y,.368],[0,y,.541],1.112,1.092,48)
      place(face,new T.CircleGeometry(1.024,56),0,y,.559)
      ring(copper,0,y,.571,1.057,.076)
      ring(gilt,0,y,.642,1.061,.021)
      for(let j=0;j<12;j++)ball(gilt,Math.sin(j*pi/6)*1.05,y+Math.cos(j*pi/6)*1.05,.65,.04,.04,.04,8)
      for(const a of [-1.01,.94]){
        const l=a<0?.705:.528
        rod(iron,[-.175*Math.sin(a),y-.175*Math.cos(a),.631],[Math.sin(a)*l,y+l*Math.cos(a),.631],.052,.018,8)
      }
      ball(gilt,0,y,.709,.096)
      const arch=curve(1.117,1.591,16).map(([u,v])=>[u,v+y+.094,.63])
      pipe(dark,arch,.128,24)
      pipe(trim,arch.map(([u,v])=>[u,v+.091,.703]),.064,24)
      pipe(gilt,arch.map(([u,v])=>[u,v-.058,.74]),.018,24)
      ring(copper,0,y+1.292,.576,.127,.026)
      box(gilt,0,y+1.292,.589,.108,.108,.051,0,[0,0,pi*.25])
      for(const s of [-1,1]){
        rod(trim,[s*1.11,5.219,.563],[s*1.11,y+.103,.563],.081,.089,7)
        box(trim,s*1.111,y+.105,.561,.246,.214,.274,.01)
        rod(copper,[s*.787,5.231,.445],[s*.787,y-.709,.445],.048)
        rod(gilt,[s*.787,5.785,.445],[s*.787,6.206,.445],.108)
      }
      lantern(0,5.992,.451)
    }
    if(index!==10&&index!==3){
      ivy(1.08,10.088,.54,1.05+rnd()*3.37,4,.48,.21)
      if(index%2===0)ivy(-1.049,5.419,.521,1.709,4,.56,.58)
      if(index%3!==1)moss(.553,10.12,.633,1.724)
    }
  }
  frame()
  // The tracery of this bow front sits below the casement swing.
  const p=(a,r,y)=>[r*Math.sin(a),y,-r*Math.cos(a)]
  const from=-2.9*stepAngle,to=1.27*stepAngle
  const point=(t,r,y)=>p(from+t*(to-from),r,y)
  for(const [h,r,thick,m] of [[4.311,5.534,.089,oak],[4.38,5.54,.029,copper],[4.474,5.527,.088,dark],[4.608,5.539,.038,trim],[5.386,5.475,.064,oak],[5.328,5.475,.018,gilt],[4.733,5.475,.037,iron]]){
    pipe(m,Array.from({length:40},(_,i)=>point(i/39,r,h)),thick,56)
  }
  const walk=new T.RingGeometry(4.36,5.561,58,1,pi/2-to,to-from)
  const paving=trim.clone()
  paving.side=T.DoubleSide
  place(paving,walk,0,4.588,0,[-pi/2,0,0])
  for(let i=0;i<=30;i++){
    const u=i/30,a=from+(to-from)*u
    rod(iron,point(u,5.475,4.58),point(u,5.475,5.351),.026,.027,8)
    ball(gilt,...point(u,5.475,5.269),.034,.063,.034,7)
    if(i%3===0){
      rod(timber,point(u,4.34,4.012),point(u,5.519,4.37),.088,.091,8)
      ball(copper,...point(u,5.477,5.44),.075,.108,.075,9)
    }
    if(i===30)break
    rod(iron,point((i+.5)/30,5.475,4.733),point((i+.5)/30,5.475,5.344),.012,.012,6)
    place(iron,new T.TorusGeometry(.149,.022,5,14).scale(1,1.48,1),...point((i+.5)/30,5.475,5.031),[0,-a,0])
    ball(gilt,...point((i+.5)/30,5.475,5.031),.043,.057,.043,8)
  }
  growth.frame(0,0,0,pi,5.503)
  for(let j=0;j<11;j++){
    const x=(from+(to-from)*(j+.5)/11)*5.503
    moss(x,4.704,.032,.95)
    if(j%3!==1)ivy(x,4.739,.03,.55+.834*rnd(),4,.642,.72)
  }
  growth.finish()
  w.finish()
  return g
}
