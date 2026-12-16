import * as T from 'three'
import {bench,grid,group,m,half,pi,tau,cos,sin,seed} from './studio.js'
import {climbers} from './climbers.js'

// The mill grew out of the masonry between the library and cartographer's
// turrets. Heights are measured from its landing, depths from the gable face.
const flat=[half,0,0], both=[-1,1], axle=3.25
function stain(base,name,color){
  return Object.assign(base.clone(),{name,color:new T.Color(color)})
}
const limewash=stain(m.stone,'Warm ochre limewash',0xffcf8f)
const green=stain(m.oak,'Faded linden paint',0x407671)
const madder=stain(m.sail,'Madder sail patches',0xb44c31)
const flax=stain(m.sail,'Hemp sail patches',0xd5ae76)

function roof(b,rng){
  const ridge=4.86, slope=1.69, run=1.48, front=.325, back=-2.94
  const height=x=>ridge-slope*Math.abs(x)
  // Staggered courses of round-ended baked clay. Each tile rises from the
  // dark roof bed and rolls into a separate, shaded nose above the next row.
  const clay=[0xd0633c,0xc05936,0xba4a32,0xa94b32,0xb65439,0x933b23,0xd8744e]
  const spans=13,rows=13,step=run/rows,pitch=(front-back)/spans
  for(const s of both){
    const theta=Math.atan(slope)
    b.box(m.ebony,s*run/2,height(run/2),.5*(front+back),run/Math.cos(theta),.118,front-back,
      [0,0,-s*theta])
    for(let j=0;j<rows;j++)for(let k=0;k<spans+(j%2);k++){
      const left=Math.max(0,k-.5*(j%2)),right=Math.min(spans,k+1-.5*(j%2))
      const cap=.133+.019*rng(),tilt=.012*(rng()-.5),slip=.009*(rng()-.5)
      const tile=grid(4,3,(u,v)=>{
        const z=back+pitch*(left+(right-left)*(.009+.982*u))
        const tip=.13+.235*sin(pi*u)+slip
        const x=step*(j+(v===0?-.52:v<.5?.47:1+tip))
        const bevel=v===1?.015:cap+.058*v-.018*Math.abs(2*u-1)**5+tilt*u
        return [s*x,height(x)+bevel,z]
      })
      if(s<0){
        // Opposite eave has opposite winding.
        const indices=tile.index.array
        for(let i=0;i<indices.length;i+=3)[indices[i],indices[i+1]]=[indices[i+1],indices[i]]
        tile.computeVertexNormals()
      }
      const tint=new T.Color(clay[Math.floor(rng()*clay.length)])
      const colors=[]
      for(let n=0;n<20;n++){
        const f=(n<5?.53:n>=15?.36:1)*(.93+.16*rng())
        colors.push(tint.r*f,tint.g*f,tint.b*f)
      }
      tile.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      b.put(m.ashlar,tile)
    }
    b.rod(m.oak,[0,ridge,front],[s*run,height(run),front],.092,.117,8)
    b.rod(m.copper,[0,ridge,front+.084],[s*run,height(run),front+.084],.022)
    b.rod(m.oak,[s*run,height(run),back],[s*run,height(run),front],.113,.113,8)
    b.rod(green,[s*(run+.053),height(run)+.096,back],[s*(run+.053),height(run)+.096,front],.062,.062,10)
    for(let j=0;j<6;j++){
      const z=front-(j+.5)*(front-back)/6
      b.rod(m.ebony,[s*1.046,1.919,z],[s*run,height(run),z],.074,.048)
      b.ring(m.brass,s*(run+.053),height(run)+.096,z,.064,.011,undefined,10)
    }
  }
  for(let i=0;i<10;i++){
    const p=i*.34+back
    b.rod(m.copper,[0,ridge+.09,p],[0,ridge+.09,p+.37],.098,.126,10)
  }
  b.ball(m.brass,0,ridge+.09,front+.15,.134,.134,.071,10)
}

// Small paned windows set proud of the plaster. The shutters fold back
// against the timber frame on long iron hinges.
function windowBay(b,w,h){
  b.box(m.ebony,0,0,.034,w+.117,h+.117,.083)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    b.box(i===1&&j===2?m.light:m.lamp,(i-1)*w/3,(j-1.5)*h/4,.072,w/3-.019,h/4-.019,.022)
  }
  for(const s of both){
    b.box(m.oak,.5*w*s,0,.095,.049,h+.114,.084)
    b.box(m.oak,0,.5*h*s,.095,w+.105,.052,.104)
    const x=s*(w*.75+.064)
    for(let j=0;j<4;j++)b.box(green,x+(j-1.5)*w/8,0,.078,w/8-.004,h,.057)
    for(const y of [-.34*h,.34*h]){
      b.box(m.ebony,x,y,.109,.47*w,.037,.022)
      b.ball(m.brass,x+s*w*.16,y,.124,.017)
    }
    b.box(green,x,0,.111,.044,.73*h,.018,[0,0,s*.45])
  }
  b.box(m.oak,0,-h*.5-.058,.104,w+.251,.066,.238)
  b.box(m.brass,0,-h*.5-.094,.179,w+.184,.022,.076)
}

function workshop(b){
  b.box(limewash,0,1.221,-1.166,2.17,2.39,2.332)
  b.solid(limewash,[[-1.08,2.396],[1.08,2.396],[1.08,3.03],[0,4.854],[-1.08,3.03]],2.918,0,0,-2.918)
  for(const s of both){
    b.box(m.ebony,s*1.06,1.457,.006,.141,2.937,.151)
    b.rod(m.oak,[s*1.08,2.41,.023],[s*.21,1.65,.023],.056,.056,6)
    b.rod(m.oak,[s*1.08,2.45,.018],[s*.36,3.69,.018],.058,.058,6)
    b.rod(m.oak,[s*1.08,2.44,.018],[s*.13,3.129,.018],.051,.051,6)
    b.box(m.ebony,s*1.09,1.214,-1.992,.125,2.415,.146)
    b.box(m.ebony,s*1.09,2.362,-1.438,.125,.15,2.877)
  }
  for(const y of [.096,1.622,2.411])b.box(m.ebony,0,y,.027,2.22,.128,.114)
  b.box(m.ebony,-.142,.821,.025,.117,1.608,.112)
  b.box(m.oak,0,3.578,.036,.142,2.23,.138)
  b.box(m.oak,0,3.39,.043,1.6,.113,.097)
  b.box(m.oak,0,2.958,.043,2.11,.113,.097)
  // Planked entrance with a warm glazed transom.
  b.box(m.ebony,-.611,.791,.041,.76,1.572,.064)
  for(let j=0;j<6;j++)b.box(green,-.611+(j-2.5)*.107,.604,.078,.101,1.176,.064)
  for(let i=0;i<3;i++)b.box(m.lamp,-.611+(i-1)*.213,1.37,.078,.188,.235,.031)
  for(const y of [.181,1.071,1.216])b.box(m.oak,-.611,y,.133,.653,.072,.063)
  b.rod(m.oak,[-.927,.155,.133],[-.294,1.069,.133],.036)
  b.ring(m.brass,-.39,.699,.157,.052,.012,undefined,10)
  b.ball(m.gold,-.39,.745,.156,.021)
  b.local(.445,.924,0)
  windowBay(b,.496,.8)
  b.local(-1.085,1.047,-.982,-half)
  windowBay(b,.804,1.011)
  b.local()
}

function landing(b,rng){
  // Trusses carry the landing down to the stone band above the kitchen.
  b.box(m.ebony,-.174,-1.589,-2.226,2.854,.198,.201)
  for(const x of [-1.438,-.622,.685,1.169]){
    b.box(m.copper,x,-1.582,-2.216,.142,.217,.209)
    b.ball(m.brass,x,-1.577,-2.091,.037)
    b.box(m.ebony,x,-.179,-.746,.142,.159,3.011)
    b.rod(m.oak,[x,-1.59,-2.278],[x,-.223,.287],.124,.101,8)
    b.rod(m.oak,[x,-1.335,-1.805],[x,-.207,-1.805],.081,.071)
    b.rod(m.brass,[x,-.21,-1.83],[x,-.6,-.432],.039)
    b.box(m.brass,x,-.185,.758,.134,.133,.026)
    b.ball(m.gold,x,-.185,.781,.04)
  }
  for(let i=0;i<15;i++){
    const z=.616-.19*i
    b.box(i%4===1?m.ebony:m.oak,-.258,-.04,z,3.157,.08,.185)
  }
  // A narrow balcony returns along the outer wall to the sack hoist.
  for(const [x,z,w,a] of [[-.246,.645,3.02,0],[-1.758,-.746,2.78,-half],[1.264,.228,.836,half]]){
    b.local(x,0,z,a)
    b.box(m.ebony,0,-.104,0,w,.149,.132)
    b.box(m.oak,0,.554,0,w+.081,.056,.071)
    b.box(m.brass,0,.129,0,w,.027,.038)
    const n=Math.ceil(w/.68)
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5)
      b.box(m.ebony,u,.264,0,.064,.592,.079)
      b.drum(m.brass,u,.486,0,.05,.067,.051,8)
      if(i===n)continue
      const v=u+w/n
      for(const s of both)b.rod(green,[u,.34+s*.194,0],[v,.34-s*.194,0],.026)
      b.ball(m.brass,(u+v)*.5,.34,.018,.037)
    }
  }
  b.local(-1.75,0,-.965,-half)
  b.box(m.oak,0,.503,.133,1.265,.173,.241)
  for(const d of both)b.box(m.brass,d*.47,.514,.139,.057,.222,.268)
  b.box(m.ebony,0,.583,.137,1.22,.04,.216)
  const plants=climbers()
  for(let i=0;i<39;i++){
    const x=rng()*1.157-.58,z=.108+rng()*.091,h=.644+rng()*.145
    b.rod(green,[x,.573,z],[x,h,z],.006)
    for(let j=0;j<6;j++)plants.leaf(x,h-.072,z,rng()*tau,.085+rng()*.113,.041-rng()*.183,.057,
      j%3?0x7e9b43:0x3c703a)
    if(i%2===0)plants.rose(x,h,z,i,.051+rng()*.05,i%6?0xe93426:0xffad53)
  }
  plants.end(b)
  b.local()
}

function hoist(b){
  const z=-1.796
  b.box(m.oak,-1.673,1.992,z,1.505,.125,.129)
  b.rod(m.ebony,[-1.12,1.121,z],[-2.063,1.973,z],.064,.051,8)
  b.box(m.brass,-2.24,1.981,z,.095,.164,.179)
  for(const y of [1.811,.548]){
    b.drum(m.ebony,-2.24,y,z,.116,.097,.116,16,flat)
    b.ring(m.brass,-2.24,y,z+.045,.095,.018,undefined,14)
    b.ball(m.gold,-2.24,y,z+.058,.034)
    for(const s of both)b.box(m.copper,-2.24,y+s*.089,z+s*.069,.057,.234,.03)
  }
  for(const x of [-2.345,-2.135])b.rod(flax,[x,.548,z],[x,1.81,z],.013)
  b.line(flax,[[-2.24,1.916,z],[-1.656,.983,z],[-1.63,.117,z]],.012,8)
  b.line(m.steel,[[-2.24,.487,z],[-2.24,.325,z],[-2.156,.232,z],[-2.234,.117,z],
    [-2.363,.159,z],[-2.341,.238,z]],.026,14)
  // Flour waiting to be hoisted in through the side window.
  for(const [x,depth,a] of [[-1.404,-.234,.14],[-1.397,-.568,-.2]]){
    b.ball(flax,x,.217,depth,.161,.221,.155,9,[0,0,a])
    b.drum(flax,x-a*.205,.423,depth,.028,.1,.089,8)
    b.ring(m.copper,x-a*.205,.401,depth,.058,.011,flat,8)
  }
}

function gear(parent,name,teeth,r){
  const wheel=group(parent,name)
  const b=bench(wheel)
  b.ring(m.ebony,0,0,0,r-.079,.061,undefined,teeth*2)
  b.ring(m.brass,0,0,.042,r-.069,.023,undefined,teeth*2)
  for(let j=0;j<teeth;j++){
    const a=j*tau/teeth
    b.box(m.copper,r*cos(a),r*sin(a),0,.071,.049,.079,[0,0,a])
    if(j%(teeth/6))continue
    b.rod(m.oak,[0,0,0],[(r-.063)*cos(a),(r-.063)*sin(a),0],.046,.031,6)
    b.ball(m.gold,(r-.07)*cos(a),(r-.07)*sin(a),.063,.021)
  }
  b.drum(m.brass,0,0,0,.123,.173,.091,12,flat)
  b.end()
  return wheel
}

function sails(b){
  // Broad canvas on one side of each stock, exposed ladder-like battens
  // on the other. The cloth twists along the stock and billows between ties.
  for(let j=0;j<4;j++){
    const a=j*half
    const polar=(x,y,z)=>[x*cos(a)-y*sin(a),y*cos(a)+x*sin(a),z]
    const start=.721+.082*sin(j*4)
    const at=(u,v,d=0)=>{
      const y=start+(3.584-start)*v
      const width=.428+.328*v+.045*sin(v*pi)
      const x=width*u
      const z=x*(.321-.199*v)+.012*sin(v*tau)
      return polar(x,y,z+d)
    }
    b.rod(m.ebony,polar(0,.124,0),polar(0,3.701,0),.09,.042,8)
    for(const u of [-.254,.268,1])b.line(m.oak,[0,.28,.56,.81,1].map(v=>at(u,v,0)),.019,11)
    for(let k=0;k<=11;k++){
      const v=k/11
      b.rod(m.oak,at(-.335,v),at(1.032,v),.018,.013,5)
      if(k%3===0||k===11)b.rod(m.brass,at(0,v-.011),at(0,v+.011),
        .084-.039*v,.082-.039*v,8)
    }
    const cloth=(u,v,d=0)=>at(.056+.921*u-.024*sin(11*pi*v)**2*u**4,
      v-.019*sin(u*pi)*v**10,d+.029+sin(pi*u)*(.088+.018*sin(11*pi*v)**2))
    b.put(m.sail,grid(10,44,cloth),0,0,0,undefined,undefined,[1.25,4])
    for(const v of [.04,.872,.913])b.put(madder,grid(10,2,(x,y)=>cloth(x,v+.023*y,.006)))
    for(const u of [.011,.989]){
      b.line(flax,Array.from({length:45},(_,k)=>cloth(u,k/44,.006)),.011,44,5)
      for(let i=0;i<=11;i++)b.rod(flax,cloth(u,i/11,.014),at(u>.5?1.022:0,i/11),.008,.009,5)
    }
    for(let i=0;i<(j%2?1:2);i++){
      const x=.193+.33*i,v=.283+.333*i+.155*cos(j*4+i)
      const patch=(u,t,d)=>cloth(x+.254*u+.026*t,v+.089*t-.017*u,d)
      b.put(flax,grid(4,4,(u,t)=>patch(u,t,.009)))
      for(const t of [0,1])for(let k=0;k<5;k++){
        b.rod(m.ink,patch((k+.33)/5,t-.038,.014),patch((k+.61)/5,t+.038,.014),.003,.003,4)
      }
    }
    b.rod(m.brass,polar(0,3.609,0),polar(0,3.697,0),.052,.046,8)
    b.rod(m.copper,polar(0,.325,0),polar(0,.435,0),.108,.093,8)
    b.rod(m.brass,polar(0,.677,0),polar(-.12,1.433,-.025),.019,.014)
  }
  for(const [z,r,h,f] of [[0,.322,.188,m.oak],[.091,.289,.076,m.copper],
    [.132,.233,.056,green],[.177,.116,.086,m.brass]])b.drum(f,0,0,z,r,h,r,12,flat)
  b.ring(m.gold,0,0,.156,.221,.016)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    b.rod(m.gold,[0,0,.173],[.213*sin(a),.213*cos(a),.173],.043,.002,5)
  }
  b.ball(m.gold,0,0,.229,.091,.091,.054,12)
}

export function mill(shell){
  const house=group(shell,'The hanging flour mill',-3.64,11.04,5.91)
  const b=bench(house),rng=seed(245)
  workshop(b)
  roof(b,rng)
  landing(b,rng)
  hoist(b)
  // The windshaft runs uphill through the bearing. A 24-tooth wheel turns
  // a 12-tooth pinion at twice its speed, in the opposite direction.
  const drive=group(house,'Mill bearings',0,axle,.207)
  drive.rotation.x=-.052
  const fixed=bench(drive)
  for(const [y,r] of [[0,.228],[-.864,.144]]){
    fixed.drum(m.ebony,0,y,0,r*1.25,.277,r,12,flat)
    fixed.drum(m.brass,0,y,.113,r,.118,r*.82,12,flat)
  }
  fixed.drum(m.steel,0,-.864,.252,.071,.531,.069,10,flat)
  fixed.ball(m.gold,0,-.864,.522,.057)
  fixed.end()
  b.end()
  const shaft=gear(drive,'Mill brake wheel',24,.576)
  const pinion=gear(drive,'Mill pinion',12,.288)
  shaft.position.z=.302
  pinion.position.set(0,-.864,.302)
  const rotor=bench(group(shaft,'Mended canvas sweeps',0,0,.868))
  rotor.drum(m.ebony,0,0,-.534,.092,1.14,.096,12,flat)
  for(const z of [-.736,-.276])rotor.drum(m.brass,0,0,z,.122,.119,.12,10,flat)
  sails(rotor)
  rotor.end()
  return phase=>{
    const angle=.61+phase+.078*sin(phase*2)
    shaft.rotation.z=angle
    pinion.rotation.z=pi/12-2*angle
  }
}
