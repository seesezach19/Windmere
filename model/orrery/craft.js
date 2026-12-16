// Shared exterior joinery. All dimensions are metres in the walking model.
import * as T from 'three'
import {m,bench,group,seed,grid,pi,half,tau,sin,cos} from '../../keep/studio.js'
import {foil,flat} from '../../keep/enamel.js'
import {walnut} from '../../keep/timber.js'
import {cushion} from '../../keep/courses.js'
import {light,tint,sides,oldGlass} from './joinery.js'
import {bed} from './flora.js'

export const black=tint(m.ebony,0x321e23),oak=tint(m.oak,0x723b20),brass=tint(m.brass,0xc38c4b)
export const slate=tint(m.blue,0x202e47),sea=tint(m.copper,0x428582),ivory=tint(m.ash,0xffe7bb)
const slates=[0x2a3a54,0x41506a,0x304662,0x25334b,0x33455e].map(c=>new T.Color(c))
const hewn=m.slate.clone()
hewn.color.setHex(0xffffff)
hewn.vertexColors=true
hewn.name='Stormwashed slate'
hewn.map=hewn.bumpMap=m.shingle.map
hewn.bumpScale=.013
hewn.roughness=.74
hewn.metalness=.11
const lichen=new T.Color(0x808446)
const soffit=walnut.clone()
soffit.side=T.DoubleSide
const lead=new T.MeshStandardMaterial({...oldGlass,color:0x354e6a,name:'Leaded panes',roughness:.21,metalness:.32,emissive:0xc46309,emissiveIntensity:.2,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.19})
export const pane=lead
export const flame=new T.MeshStandardMaterial({color:0xffba52,emissive:0xff810b,emissiveIntensity:2.24})
export const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
export const arc=(x,y,z,rx,ry,n=24)=>seq(n,t=>[x+rx*cos(pi*t),y+ry*sin(pi*t),z])
export function pin(b,x,y,z,H=1){
  b.drum(brass,x,y+H*.38,z,H*.087,H*.87,.015,9)
  b.ball(m.gold,x,y+H*.33,z,H*.126,H*.16,H*.126)
  b.drum(m.gold,x,y+H*.8,z,.044*H,.45*H,.004,6)
}
// Pointed windows sharing a spring line. The lower part of each pane
// remains transparent, allowing the upper rooms to be read through them.
export function lightBay(b,x,y,z,w,h,n=3,lit=false,frame=walnut,jewel){
  const R=w*.5,H=Math.min(h*.51,R*1.33),spring=y+h-H
  const point=(t,j=1,u=R,v=H)=>[x+j*u*(1-t*t),spring+v*(1.36*t-.36*t*t),z]
  b.box(lit?m.lamp:pane,x,(y+spring)/2,z,w,spring-y,.025)
  const head=seq(10,t=>point(t)).concat(seq(10,t=>point(1-t,-1)).slice(1))
  b.solid(lit?m.lamp:pane,head.map(([x,y])=>[x,y]),.027,0,0,z)
  const edge=Math.min(.131,.039+w*.017)
  for(const j of sides){
    const curve=seq(12,t=>point(t,j))
    b.line(frame,curve,edge,16,6)
    b.line(brass,curve.map(([X,Y,Z])=>[X,Y,Z+edge*.91]),.028,16,5)
    b.box(frame,x+j*R,(spring+y)/2,z,edge*1.64,spring-y,edge*1.93)
    b.box(brass,x+j*R,(spring+y)/2,z+edge,.037,spring-y,.053)
    b.box(m.gold,x+j*R,spring,z,edge*2.61,.137,edge*2.5)
  }
  for(let i=1;i<n;i++){
    const u=-1+2*i/n
    const top=point(Math.sqrt(1-Math.abs(u)))[1]
    b.box(black,x+u*R,(top+y)/2,z+.016,.058,top-y,.079)
    b.box(m.brass,x+u*R,(top+y)/2,z+.06,.02,top-y,.018)
  }
  for(let j=1;j<Math.ceil((spring-y)/1.37);j++)b.box(brass,x,y+(spring-y)*j/Math.ceil((spring-y)/1.37),z+.04,w,.039,.053)
  for(const j of sides)b.line(brass,[[x+j*R,spring-.08,z+.043],[x+j*R*.61,spring+H*.34,z+.043],[x,spring-H*.14,z+.043]],.033,8,4)
  const iris=Math.min(R*.22,H*.21)
  b.ring(m.brass,x,spring+H*.56,z+.024,iris,.026,undefined,18)
  // The upper tracery catches colour. Leave the eye-level lights clear.
  if(jewel){
    const Y=spring+H*.56
    b.ball(jewel,x,Y,z+.019,iris*.58,iris*.58,iris*.53,14)
    for(let i=0;i<8;i++){
      const a=i*pi/4
      b.rod(foil,[x,Y,z+.02],[x+iris*sin(a),Y+iris*cos(a),z+.02],.012)
    }
  }else if(!lit&&R>.69){
    for(const j of sides){
      const p=(u,v)=>[x+j*R*u,spring+H*v]
      b.solid(j>0?sea:slate,[p(.14,.46),p(.36,.74),p(.49,.56),p(.33,.39)],.057,0,0,z-.027)
      b.line(brass,[[.14,.46],[.36,.74],[.49,.56],[.33,.39],[.14,.46]].map(([u,v])=>[...p(u,v),z+.031]),.021,9,5)
    }
    b.ball(m.lamp,x,spring+H*.56,z,.57*iris,.57*iris,.064)
  }
  b.box(frame,x,y,z,w+.14,.14,.23)
  b.box(foil,x,y+.074,z+.052,w+.15,.042,.17)
}
export function facet(b,a,p,y,h,panes=2,frame=walnut,jewel){
  const [x,z]=a,[X,Z]=p,L=Math.hypot(X-x,Z-z)
  b.local(x,y,z,Math.atan2(z-Z,X-x))
  const w=L/panes
  for(let i=0;i<panes;i++){
    const u=(i+.5)*w
    lightBay(b,u,.38,0,w-.21,h-.56,2,false,walnut,jewel)
    b.box(frame,u,.177,0,w,.354,.23)
    b.box(frame,u,h-.163,0,w,.32,.25)
    b.box(brass,u,h-.252,.148,w,.055,.036)
    // Filled spandrels above the curved heads.
    for(const j of sides){
      const rise=Math.min((h-.56)*.51,(w-.21)*.665)
      const contour=seq(11,t=>[u+j*(w-.21)*.5*(1-t*t),h-.18-rise*(1-1.36*t+.36*t*t)])
      b.solid(frame,[[u+j*w*.5,h],[u+j*w*.5,h-rise-.18],...contour,[u,h]],.11,0,0,-.089)
      // Neighbouring lights share one upright and its brass fillet.
      if(i===0||j>0){
        b.box(frame,u+j*w/2,h/2,0,.213,h,.31)
        b.box(brass,u+j*w/2,h/2,.165,.028,h,.03)
      }
    }
  }
  b.local()
}
// Swept balcony. The same ellipse describes slab, banding, balustrade,
// planters and the ends of the radiating curved knees.
export function balcony(b,x,y,z,R,D,options={}){
  const {closed=false,knees=2.64,flowers=true,rail=true,style=walnut}=options
  const angle=closed?tau:pi,N=(closed?2:1)*Math.max(8,Math.round(R*3.25))
  const pos=(t,h=0,s=1)=>[x-R*cos(angle*t)*s,y+h,z+D*sin(angle*t)*s]
  const contour=seq(N,t=>pos(t)).map(([x,_,z])=>[x,z])
  b.solid(style,closed?contour.slice(0,-1):contour,.311,0,y-.016,0,flat)
  for(const [off,r,m0] of [[-.35,.074,brass],[-.14,.147,black],[-.017,.062,m.gold],...(rail?[[.15,.045,brass],[.92,.083,walnut],[1,.024,m.gold]]:[])])
    b.line(m0,seq(N,t=>pos(t,off)),r,N*2,6)
  for(let i=0;i<=N;i++){
    const t=i/N
    if(rail){
      b.rod(brass,pos(t),pos(t,.94),i%4?.032:.071)
      if(i%4===0)b.ball(m.gold,...pos(t,1.049),.094)
      if(i<N){
        b.line(brass,[pos(t,.26),pos(t+.5/N,.803),pos(t+1/N,.26)],.024,6,4)
        b.ball(m.gold,...pos(t+.5/N,.801),.054)
      }
    }
    if(i%2===0)b.rod(black,pos(t,-.12,.97),pos(t,-.55,.91),.136,.083)
    if(flowers&&i%5===2){
      const [u,v,w]=pos(t,.055)
      b.box(walnut,u,v,w,1.02,.28,.42,[0,angle*t-half,0])
      bed(b,u,v+.1,w,1.04,.37,.43,19,true)
    }
    if(knees&&i%3===1){
      const path=[pos(t,-.31,.976),pos(t,-.55,.72),pos(t,-knees*.56,.46),pos(t,-knees,.38),[pos(t,-knees,.38)[0],y-knees-.126,z]]
      b.line(black,path,.173,14,7)
      b.line(brass,path.map(([u,v,w])=>[u-.145*cos(angle*t),v-.07,w+.145*sin(angle*t)]),.039,14)
    }
  }
}
export function dome(b,x,y,z,R,H,n=14,mat=lead,D=R,inboard=R){
  const at=(a,t,dr=0)=>[x+((cos(a)<0?inboard:R)+dr)*cos(t*half)*cos(a),y+H*sin(t*half),z+(D+dr)*cos(t*half)*sin(a)]
  b.put(mat,grid(n*3,18,(u,v)=>at(-u*tau,v)))
  for(const [h,t,m0] of [[0,.154,black],[.056,.082,m.gold],[.37,.054,brass],[.825,.061,foil]])
    b.line(m0,seq(n*3,u=>at(tau*u,h,.033)),t,n*3,6)
  for(let j=0;j<n;j++){
    const a=tau*j/n
    b.line(j%2?brass:m.gold,seq(10,t=>at(a,t,.042)),j%2?.047:.077,14)
    b.ball(foil,...at(a,.074,.057),.092)
  }
  b.drum(brass,x,y+H,z,.32,.24,.225,14)
  pin(b,x,y+H,z,1.04)
}
// Curved gabled slate roofs. Ridges run back from the visible gable.
// Each course laps the previous one and has a slightly uneven tiled edge.
export function fold(b,x,y,z,w,d,h,lean=0,hip=0){
  const W=w/2,N=Math.ceil(Math.hypot(W,h)/.37)
  const key=Math.round(1763*x+825*y+172*z),age=seed(key),rng=seed(key+2417)
  const tile=(j,t,v,offset=0)=>{
    const rise=.63*t+.37*t*t
    // The old ridge bows between the two gables. Keep the perimeter fitted.
    const bow=sin(pi*v)*(.24+sin(pi*t)*(.051*sin(11*v+t*3+j)-.125))
    return [x+j*(1-t)*W+lean*t*t+j*offset*.49,y+h*rise+bow+offset,z-d*v-hip*t*(1-2*v)+.274*(1-t)**4*(1-2*v)]
  }
  for(const j of sides){
    const wet=.19+age()*.59,repair=.18+age()*.61
    b.put(soffit,grid(16,12,(t,v)=>tile(j,t,j>0?1-v:v,-.08)))
    for(let i=0;i<5;i++){
      const path=seq(17,t=>tile(j,t,.085+i*.206,-.183))
      b.line(black,path,.11,18,6)
      b.line(brass,path.map(([x,y,z])=>[x,y-.106,z]),.027,18,5)
    }
    for(let i=0;i<N;i++){
      const t=i/N,num=Math.ceil((d-2*t*hip)/.527),delta=(i%2?.48:0)
      for(let k=0;k<num+(i%2);k++){
        const v=Math.max(0,(k-delta)/num),V=Math.min(1,(k+1-delta)/num)
        const d0=.076+.028*rng(),m0=slates[Math.floor(rng()*5)]
        // Split edge, glancing highlight and thin return under the lip.
        const notch=rng()*.09+.112,chip=.14*age()**4,tilt=(age()-.5)*.073
        const mid=(v+V)/2,drift=(age()-.5)*.074+.048*sin(mid*18+i)
        const g=grid(3,3,(a,f)=>{
          const u=a===0?0:(3*a-1)/2
          const edge=(1-u)*(drift+tilt*f+notch*(2*f-1)**4+chip*f**5)
          return tile(j,(i+u*1.117-.101+edge+(a===0?.024:0))/N,
            v+(V-v)*(j>0?1-f:f),d0-.072*u-.041*edge-(a===0?.039:0))
        })
        // Individual stone grain, a patch of newer repairs, lichen gathering
        // where the valleys shed water. All slates share one draw.
        const damp=Math.max(0,1-2.62*t-Math.abs(mid-wet)*4+.14*sin(41*mid+4*t))
        const fresh=Math.hypot(t-.59,mid-repair)<.092+age()*.04
        const pigment=m0.clone().lerp(lichen,damp*(.14+.58*age())).multiplyScalar(fresh?1.52:.91+.22*age())
        const {uv}=g.attributes,ox=age(),oy=age(),col=[]
        for(let q=0;q<uv.count;q++){
          const shade=q%4===0?.39:q%4===1?1.16:q%4===2?1:.73
          col.push(pigment.r*shade,pigment.g*shade,pigment.b*shade)
          uv.setXY(q,ox+.56*uv.getX(q),oy+.74*uv.getY(q))
        }
        g.setAttribute('color',new T.Float32BufferAttribute(col,3))
        b.put(hewn,g)
        if(mid>.09&&mid<.91&&age()<damp*damp*.44){
          cushion(b,key+j*(i*691+k),(u,v,r)=>tile(j,(i+.27-v/.37)/N,mid+u/d,d0-.029+r),
            .38+age()*.63,.18+age()*.18,.073+age()*.061)
        }
      }
    }
    for(const v of [0,1]){
      const e=seq(18,t=>tile(j,t,v,.037))
      b.line(black,e,.174,19,7)
      b.line(foil,e.map(([u,h,z])=>[u,h+.062,z+(v?-.137:.137)]),.051,20,6)
    }
    // A half-round rain gutter is carried on hooked brackets.
    const eave=seq(18,v=>tile(j,0,v))
    b.line(walnut,eave,.191,18)
    b.line(sea,eave.map(([X,Y,Z])=>[X+.163*j,Y-.08,Z]),.119,19,9)
    if(d>3)for(let k=0;k<5;k++){
      const v=wet+(age()-.5)*1.63/d
      cushion(b,key+j*(39+k),(u,s,h)=>{
        const [X,Y,Z]=tile(j,0,v+u/d)
        return [X+j*(.16+s),Y+.049+h,Z]
      },.37+age()*.6,.24,.13+age()*.08)
    }
    for(let i=1;i<18;i+=3){
      const [X,Y,Z]=eave[i]
      b.line(brass,[[X-.27*j,Y-.196,Z],[X+.14*j,Y-.217,Z],[X+.293*j,Y-.071,Z]],.037,8,6)
    }
    b.line(brass,seq(14,v=>tile(j,.024,v,.119)),.052,17)
  }
  b.line(brass,seq(16,v=>tile(1,1,v,.085)),.119,16,8)
  for(let j=0;j<=Math.floor(d/.49);j++){
    const v=j/Math.floor(d/.49)
    pin(b,...tile(1,1,v),v===0||v===1?1.61:.446)
  }
}
export function gableEnd(b,x,y,z,w,h,lean=0,material=oak,posts=true){
  const profile=seq(18,t=>[x-(1-t)*w/2+lean*t*t,y+h*(.63*t+.37*t*t)])
  const other=seq(18,t=>[x+(1-t)*w/2+lean*t*t,y+h*(.63*t+.37*t*t)])
  b.solid(material,profile.concat(other.reverse().slice(1)),.24,0,0,z-.24)
  b.box(walnut,x,y,z,w,.31,.49)
  if(z<0){
    const R=h*.243,u=x+lean*.31,H=y+.357*h
    b.drum(black,u,H,z-.29,R*1.17,.15,R*1.17,32,flat)
    b.drum(m.lamp,u,H,z-.39,R,.11,R,32,flat)
    for(const r of [1.09,.93,.33])b.ring(foil,u,H,z-.46,R*r,.057,undefined,32)
    for(let k=0;k<8;k++){
      const a=k*tau/8,p=(r,da=0)=>[u+R*r*sin(a+da),H+R*r*cos(a+da),z-.49]
      b.line(walnut,[p(.21),p(.57,-.35),p(.94),p(.57,.35),p(.21)],.054,12,5)
    }
  }
  for(const j of sides){
    b.line(walnut,seq(14,t=>[x+j*(1-t)*w/2+lean*t*t,y+h*(.63*t+.37*t*t),z]),.158,15)
    for(const sign of sides){
      const v=z+sign*.18-.115
      b.rod(brass,[x+j*w*.4,y+.036,v],[x+lean,y+.836*h,v],.074)
      if(posts)b.rod(black,[x+j*w*.23,y+.036,v],[x+j*w*.23+lean*.22,y+.39*h,v],.094)
      b.line(m.gold,seq(14,t=>[x+j*(1-t)*w*.472+lean*t*t,y+h*(.57*t+.37*t*t),v]),.053,15)
    }
  }
}

