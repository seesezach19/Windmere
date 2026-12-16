import * as T from 'three'
import {marble} from './finishes.js'
import {fillBox} from './loam.js'
import {birdBowl,springWater} from './spring-water.js'
import {bench,group,m,pi,half,tau,sin,cos,seed} from './studio.js'

const wall=-4.84
const broad={left:-7.36,back:-3.58,front:4.65,height:7.045}
const ivory=new T.MeshStandardMaterial({
  name:'Veined paving',color:0xf8e6c6,roughness:.41,...marble
})
const spindle=new T.LatheGeometry([
  [.041,0],[.041,.038],[.033,.048],[.054,.094],[.042,.135],
  [.019,.211],[.023,.274],[.043,.341],[.045,.369],[.036,.385]
].map(p=>new T.Vector2(...p)),9)

function rose(b,x,z,r){
  b.local(x,0,z)
  for(const [radius,y,f] of [[1,-.003,m.brass],[.939,-.0025,m.pearl],[.861,-.002,m.gold],[.82,-.0015,m.blue]]){
    b.drum(f,0,y-.005,0,radius*r,.01,radius*r,40)
  }
  for(const k of [.31,.59,.787,.91]){
    b.ring(k===.59?m.brass:m.gold,0,-.0018,0,r*k,.0019,[-half,0,0],72,4)
  }
  for(let i=0;i<12;i++){
    const a=tau*i/12
    const at=(k,t=0)=>[k*r*sin(a+t),-k*r*cos(a+t)]
    for(const s of [-1,1]){
      b.solid(s>0?m.gold:m.chalk,[at(.09),at(.26,s*.239),at(i%2?.48:.756)],.005,0,-.006,0,[-half,0,0])
    }
    if(i%2)b.box(m.gold,r*.684*sin(a),-.003,r*.684*cos(a),r*.064,.006,r*.064,[0,a+pi/4,0])
    for(const s of [-1,1]){
      const tip=a+s*pi/12
      const tessera=(u,v)=>[r*u*sin(tip+v),-r*u*cos(tip+v)]
      b.solid(s===1?m.brass:ivory,[tessera(.23,0),tessera(.41,s*.1),tessera(.689,0)],
        .003,0,-.0037,0,[-half,0,0])
      if(s===1)for(let j=0;j<4;j++){
        const t=tip+j*pi/24
        b.box(m.blue,r*.881*sin(t),-.0027,r*.881*cos(t),r*.032,.002,r*.032,[0,t+pi/4,0])
      }
    }
  }
  b.drum(m.pearl,0,-.002,0,.113*r,.005,.113*r,24)
  b.local()
}

// The deck is set just below the two stone thresholds. The thin underside at
// the forward corner leaves clearance for the knee as the leg swings forward.
function pavement(b,plan){
  const {left,back,front}=plan
  const span=wall-left,length=front-back,cx=(left+wall)*.5,cz=(back+front)*.5
  for(const [inset,y,h,f] of [[.15,-.181,.053,m.oak],[.091,-.139,.032,m.brass],
    [.045,-.108,.062,m.ash],[.016,-.056,.022,m.gold],[0,-.035,.019,m.slate]]){
    b.box(f,cx,y+h/2,cz,span-inset*2,h,length-2*inset)
  }
  const across=5,along=Math.ceil(length/.54)
  const rng=seed(702),dw=span/across,dl=length/along
  for(let i=0;i<across;i++)for(let j=0;j<along;j++){
    b.box(rng()>.19?ivory:m.ash,left+(i+.5)*dw,-.012,back+(j+.5)*dl,dw-.004,.014,dl-.004)
  }
  // Each run mitres against the adjoining border instead of crossing it.
  for(const [x,z,w,a] of [[cx,front,span,0],[left,cz,length,-half],
    [cx,back,span,pi],[wall,cz,length,half]]){
    b.local(x,0,z,a)
    for(const [start,end,f] of [[.154,.166,m.gold],[.166,.239,m.blue],[.239,.255,m.gold],[.268,.276,m.brass]]){
      const p=w/2
      b.solid(f,[[-p+start,start],[p-start,start],[p-end,end],[-p+end,end]],.006,0,-.01,0,[-half,0,0])
    }
    const n=Math.floor((w-.45)/.182)
    for(let i=0;i<n;i++){
      const t=((i+.5)/n-.5)*(w-.45)
      b.box(i%2?m.gold:m.chalk,t,-.006,-.202,.034,.006,.034,[0,pi/4,0])
      const pitch=(w-.45)/n
      for(const s of [-1,1]){
        b.box(m.pearl,t+s*pitch*.27,-.004,-.202,pitch*.28,.002,.006)
        b.box(m.gold,t+s*.032,-.004,-.202,.004,.002,.025,[0,pi/4,0])
      }
    }
  }
  b.local()
  rose(b,cx,-1.911,.594)
  rose(b,cx,2.587,.594)
  // Reuse the old mast step as the base of a little birdbath.
  b.local(-6.66,0,.29)
  for(const [r,y,h,top,f] of [[.29,.031,.062,.26,m.brass],[.234,.09,.067,.153,m.chalk],
    [.12,.21,.22,.065,m.ash],[.11,.32,.032,.11,m.gold]]){
    b.drum(f,0,y,0,r,h,top,24)
  }
  birdBowl(b)
  b.ring(m.brass,0,.432,0,.267,.009,[half,0,0],64)
  b.ring(m.gold,0,.457,0,.274,.012,[half,0,0],64)
  b.local()
}

function pier(b,x){
  b.box(m.ash,x,.308,0,.132,.565,.132)
  for(const [y,w,h,f] of [[.052,.186,.093,m.chalk],[.112,.162,.025,m.brass],
    [.474,.156,.036,m.gold],[.553,.181,.082,m.chalk],[.599,.163,.019,m.gold]]){
    b.box(f,x,y,0,w,h,w)
  }
  for(const s of [-1,1]){
    b.box(m.brass,x,.29,s*.067,.092,.092,.012,[0,0,pi/4])
    b.box(m.blue,x,.29,s*.077,.072,.072,.011,[0,0,pi/4])
    b.ball(m.pearl,x,.29,s*.083,.024,.024,.016)
  }
  b.drum(m.brass,x,.623,0,.049,.043,.033,8)
  b.ball(m.gold,x,.672,0,.051,.064,.051,9)
}

function rail(b,x,z,w,a,start=true,finish=true,planted=false){
  b.local(x,0,z,a)
  for(const [y,h,d,f] of [[.032,.071,.147,m.ash],[.068,.015,.15,m.brass],
    [.087,.026,.154,m.chalk],[.49,.019,.109,m.brass],[.521,.054,.147,m.chalk],
    [.557,.021,.152,m.gold]]){
    b.box(f,0,y,0,w,h,d)
  }
  const bays=Math.max(1,Math.round(w/1.27)),size=w/bays
  const n=Math.ceil(size/.191)
  for(let i=0;i<=bays;i++){
    const x0=i*size-w/2
    if((i>0||start)&&(i<bays||finish))pier(b,x0)
    if(i===bays)break
    if(planted){
      // Copper troughs sit outside the guardrail, with a pair of saddle
      // brackets in each bay. The rose stems emerge from the soil line.
      const center=x0+size*.5
      b.box(m.copper,center,.423,.162,size-.048,.161,.204)
      fillBox(b,size-.067,.18,(u,v)=>[center+(u-.5)*(size-.067),.507,.162+(v-.5)*.18])
      for(const h of [.36,.495])b.box(m.brass,center,h,.162,size-.032,.021,.219)
      for(const s of [-1,1]){
        const u=center+s*size*.33
        b.line(m.brass,[[u,.487,.288],[u,.33,.285],[u,.323,.083],[u,.498,.049]],.014,10,6)
        b.ball(m.gold,u,.46,.293,.023,.023,.016)
      }
    }
    for(let j=1;j<n;j++){
      const x=x0+size*j/n
      b.put(j%3?m.chalk:ivory,spindle,x,.099,0)
      b.drum(m.brass,x,.151,0,.041,.014,.04,8)
      b.drum(m.gold,x,.426,0,.039,.018,.045,8)
    }
  }
  b.local()
}

function brackets(b,plan){
  const {left,back}=plan
  const zEnd=3.43,n=6
  const outer=left+.21,anchor=-5.18
  for(let j=0;j<=n;j++){
    const z=back+.31+(zEnd-back-.31)*j/n
    b.local(outer,0,z)
    const run=anchor-outer,rise=1.222
    b.box(m.oak,run*.5,-.211,0,run+.172,.124,.149)
    b.box(m.brass,run*.5,-.271,0,run+.174,.037,.157)
    b.box(m.chalk,0,-.303,0,.201,.181,.193)
    b.box(m.gold,0,-.394,0,.218,.038,.208)
    b.ball(m.brass,0,-.452,0,.071,.092,.071)
    for(const s of [-1,1]){
      const path=[[0,-.279],[.44,-.344],[.765,-.535],[.927,-.819],[1,-1]]
        .map(([x,y])=>[run*x,rise*y,s*.043])
      b.line(m.oak,path,.059,13,7)
      b.line(m.gold,path.map(([x,y,z])=>[x,y,z+s*.056]),.012,13)
    }
    const r=.145
    b.ring(m.brass,.827*run,-.29-r,0,r,.026,undefined,20)
    b.rod(m.brass,[.536*run,-.217,0],[run,-rise*.88,0],.037,.045,8)
  }
  b.local()
}

export function terraces(parent){
  const {left,front,back,height}=broad
  const deck=group(parent,'West promenade',0,height)
  const b=bench(deck)
  pavement(b,broad)
  brackets(b,broad)
  const railX=left+.078,xEnd=wall-.078
  const far=back+.078,near=front-.078
  rail(b,railX,(far+near)/2,near-far,-half,true,true,true)
  rail(b,(xEnd+railX)/2,far,xEnd-railX,pi,true,false,true)
  rail(b,(xEnd+railX)/2,near,xEnd-railX,0,false,true,true)
  rail(b,xEnd,(near+3.58)/2,near-3.58,half,false,true)
  b.end()
  return springWater(deck,-6.66,.449,.29,.259)
}
