import * as T from 'three'
import {group,bench,m,pi,tau,half,sin,cos,grid,seed} from '../../keep/studio.js'
import {walnut} from '../../keep/timber.js'
import {cushion} from '../../keep/courses.js'
import {foil,star,flat} from '../../keep/enamel.js'
import {lightBay,brass,black,sea,ivory,slate,seq,fold,balcony,dome,pane,pin,facet,gableEnd} from '../orrery/craft.js'
import {light,sides} from '../orrery/joinery.js'
import {bed} from '../orrery/flora.js'
import {support} from '../orrery/silhouette.js'
// Keep the lip coordinates in house space for the lake's wind-aware smoke.
const stacks=[
  [11.56,-10.61,27.99,7.17,-1.65,-.28,.507],
  [13.77,-10.79,27.99,5.2,-1.23,-.53,.351],
  [20.86,-9.68,27.99,3.82,1.18,.68,.43]
]
const throat=1.01,capHeight=.051
export const steamOutlets=stacks.map(([x,z,y,h,dx,dz,r])=>[x+dx,y+h+throat+capHeight/2,z+dz,r])
const tiles=[0xa45234,0x8d4126,0x994526,0xb5542b,0x823c2a].map(c=>new T.Color(c))
const clay=m.shingle.clone()
clay.name='Kiln pantiles'
clay.bumpMap=clay.map
clay.bumpScale=.016
clay.roughness=.8
clay.metalness=.026
clay.side=T.DoubleSide
const lining=black.clone()
lining.side=T.DoubleSide
const lichen=new T.Color(0x7d8436)
// A swept, slightly twisted roof. The ridgeline rises towards the hawk finial,
// with a different slope and eave length on each side.
function kilnRoof(b,x,y,z,w,d,H,lean){
  const W=w*.5,rng=seed(17114)
  for(const j of sides){
    const roof=(u,v,q=0)=>[x+j*W*(1-u)+lean*u*u+v*.45+j*q*.51,
      y+H*(.51*u+.49*u*u)+1.07*u*(1-v)**4+1.59*v*v+.41*(1-u)**6*cos(v*tau)+q,
      z-d*v+.69*u**4+.23*(1-u)*(1-2*v)]
    b.put(lining,grid(22,14,(u,v)=>roof(u,j<0?v:1-v,-.06)))
    const n=Math.ceil(Math.hypot(H,W)*2.2),K=Math.ceil(d*1.76)
    // Keep the established pitch and gable joins. The low point of the
    // swept copper gutter holds moss, the return by the flues holds soot.
    const trough=.395+.05*j
    for(let i=0;i<n;i++){
      const shift=i%2*.5
      for(let l=0;l<K+(i%2);l++){
        const v=Math.max(0,(l-shift)/K),V=Math.min(1,(l+1-shift)/K),q=.074+.047*rng()
        const mid=(v+V)*.5,tilt=(rng()-.5)*.085,chip=.16*rng()**4
        const g=grid(3,4,(s,a)=>{
          const t=Math.max(0,(s*3-1)/2)
          const cut=.145*(a*2-1)**4+chip*a**5+tilt*a
          return roof((i+t*1.13-.118+cut*(1-t)+(s===0?.025:0))/n,
            v+(V-v)*(j>0?1-a:a),(q+.011*sin(a*pi))*(1-t)-(s===0?.048:0))
        })
        const damp=Math.max(0,1-i/7-3*Math.abs(mid-trough)+.13*cos(39*mid+i))
        const ash=Math.max(0,(mid-.63)-i*.042)
        const repair=Math.hypot(i/n-.55,mid-.25)<.08+rng()*.048
        const paint=tiles[Math.floor(rng()*tiles.length)].clone()
          .lerp(lichen,damp*(.29+.39*rng())).multiplyScalar((repair?1.46:.9+.2*rng())-ash)
        const {uv}=g.attributes,ox=rng(),oy=rng(),colors=[]
        for(let k=0;k<uv.count;k++){
          const shade=k%4===0?.35:k%4===1?1.13:k%4===2?1:.7
          colors.push(paint.r*shade,paint.g*shade,paint.b*shade)
          uv.setXY(k,ox+.65*uv.getX(k),oy+.69*uv.getY(k))
        }
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        b.put(clay,g)
        if(rng()<damp*.55){
          cushion(b,j*(921+i*K+l),(u,s,h)=>roof((i+.24-s/.46)/n,mid+u/d,.061+h),
            .43+.39*rng(),.29,.104)
        }
      }
    }
    for(const v of [0,1]){
      const path=seq(20,t=>roof(t,v,.023))
      b.line(walnut,path,.211,29,7)
      b.line(foil,path.map(([u,h,z])=>[u,h+.08,z+(v?-.17:.17)]),.063,29)
    }
    b.line(sea,seq(21,v=>roof(0,v,.021)),.17,26)
    for(let i=-2;i<=2;i++){
      cushion(b,872+j*53+i,(u,t,h)=>{
        const [X,Y,Z]=roof(0,trough+.051*i+u/d)
        return [X+t,Y+.169+h,Z]
      },.45+.39*rng(),.27,.085+.11*rng())
    }
    b.line(brass,seq(21,v=>roof(.046,v,.047)),.061,24)
    for(let i=1;i<14;i+=2){
      b.line(brass,[roof(.026,i/14,-.17),roof(-.013,i/14,-.16),roof(-.016,i/14,.071)],.044,8)
    }
    if(j===1){
      b.line(foil,seq(22,t=>roof(1,t,.098)),.139,29)
      for(let i=0;i<=14;i++)pin(b,...roof(1,i/14,.026),i===0?2:i===14?1.47:.41)
    }
  }
}
function gable(b,W,y,H,lean,back=false){
  const edge=(t,j)=>[W*j*(1-t)+lean*t*t,y+H*(.51*t+.49*t*t)+(back?0:.37*t)]
  b.solid(m.ochre,[...seq(20,t=>edge(t,-1)),...seq(20,t=>edge(1-t,1)).slice(1)],.38,0,0,-.39)
  for(const j of sides){
    b.line(walnut,seq(22,t=>[...edge(t,j),.05]),.164,28)
    b.rod(walnut,[W*.86*j,y,.06],[lean*.61,y+H*.48,.06],.127)
    b.rod(walnut,[W*.49*j,y,.06],[lean*.86,y+H*.68,.06],.111)
  }
  b.rod(walnut,[0,y,.04],[lean,y+H+(back?-.13:.25),.04],.18)
  b.box(walnut,0,y+.1,.06,W*2,.31,.37)
  const x=lean*.24
  if(back){
    lightBay(b,x,y+1.36,.28,1.57,2.15,3,true)
    b.box(walnut,x,y+1.32,.29,1.82,.122,.29)
    b.box(brass,x,y+1.36,.44,1.86,.056,.052)
  }else{
    lightBay(b,x,y+.48,.28,1.76,2.83,3,true)
    bed(b,x,y+.31,.57,2.21,.51,.59,26,true)
  }
}
// Three swan-neck flues share a pressure manifold. The smoke is made of
// translucent ragged puffs expanding along the wind, with no network textures.
function smoke(parent,tick,x,y,z,S){
  if(typeof document==='undefined')return
  const rng=seed(Math.round(9621*x))
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d')
  for(let i=0;i<68;i++){
    const a=tau*rng(),R=rng()*29,u=48+R*cos(a),v=48+R*sin(a)
    const g=ctx.createRadialGradient(u,v,0,u,v,11+9*rng())
    g.addColorStop(0,'#ffefe1a0');g.addColorStop(1,'#fff0d600')
    ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
  }
  const map=new T.CanvasTexture(c)
  for(let i=0;i<13;i++){
    const mat=new T.SpriteMaterial({map,transparent:true,depthWrite:false,toneMapped:false})
    const puff=new T.Sprite(mat),phase=rng()*tau
    parent.add(puff)
    tick.push(t=>{
      const u=(t*.218+i/13)%1
      puff.position.set(x-S*(7.3*u*u+.39*u*sin(phase+t)),y+S*(4.57*u+u*sin(phase*.6+t)*.44),z+.68*u*cos(phase+t*.43))
      puff.scale.setScalar(S*(.63+2.44*u))
      mat.rotation=phase+u*1.3
      mat.opacity=.23*(1-u)**1.8*Math.min(1,u*14)
    })
  }
}
const patina=sea.clone()
patina.name='Kiln flues'
patina.vertexColors=true
function flue(b,x,z,y,h,dx,dz,r){
  const u=x+dx,v=z+dz,Y=y+h
  const path=[[x,y,z],[x,y+h*.42,z],[x+dx*.13,y+h*.51,z+dz*.13],[u-dx*.13,y+h*.64,v-dz*.13],[u,y+h*.71,v],[u,Y,v]]
  // Copper darkens just under each joint. Mineral streaks run along the
  // tube and turn sooty violet where the neck meets the bell.
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),36,r,14)
  const {position,uv}=tube.attributes,color=[]
  for(let i=0;i<position.count;i++){
    const a=tau*uv.getY(i),p=(position.getY(i)-y)/h
    const stripe=sin(5*a+x+p*.7)*.12+cos(3*a+z)*.13
    const heat=Math.max(0,1-(1-p)*h/(.83+.21*cos(6*a)-stripe))
    const joint=Math.min(1,Math.min(Math.abs(p-.42),Math.abs(p-.71))*h*2.5)
    const k=.76+.27*joint+stripe
    color.push(k*(1-.53*heat),k*(1-.86*heat),k*(1-.7*heat))
    uv.setX(i,uv.getX(i)*h/2.37)
  }
  tube.setAttribute('color',new T.Float32BufferAttribute(color,3))
  b.put(patina,tube)
  for(const p of [0,1,4,5]){
    const [X,H,Z]=path[p]
    for(const d of [-.12,.12])b.drum(brass,X,H+d,Z,r*1.173,.113,r*1.173,14)
    b.drum(black,X,H,Z,r*1.094,.142,r*1.094,14)
  }
  b.drum(m.copper,u,Y+.49,v,r*1.12,.81,r*1.46,16)
  b.drum(foil,u,Y+.92,v,r*1.52,.17,r*1.52,16)
  b.drum(m.steel,u,Y+throat,v,r*1.28,capHeight,undefined,16)
  for(let i=0;i<8;i++){
    const a=i*tau/8
    b.ball(brass,u+r*1.436*sin(a),Y+.791,v+r*1.436*cos(a),.048)
  }
}
function cutter(b,x,y,z,rad,H){
  // Flared bay, hanging from the old lab like a ship's stern.
  const ring=seq(10,t=>[x+rad*sin(t*tau),z+rad*cos(t*tau)])
  for(let i=1;i<=10;i++)facet(b,ring[i-1],ring[i],y,H,1)
  for(const [h,d,q,f] of [[y-.29,.45,1.06,black],[y-.14,.083,1.11,m.gold],[y+H,.24,1.11,walnut],[y+H+.11,.11,1.12,brass]]){
    b.drum(f,x,h,z,q*rad,d,q*rad,10)
  }
  b.drum(sea,x,y-1.06,z,.31,1.53,rad*1.035,10)
  b.drum(foil,x,y-1.83,z,.417,.18,.457,10)
  b.ball(brass,x,y-2.1,z,.23,.36,.23)
  for(let i=0;i<10;i++){
    const a=tau*i/10
    b.line(m.gold,[[x+.26*sin(a),y-1.87,z+.26*cos(a)],[x+rad*.69*sin(a),y-.89,z+rad*.69*cos(a)],[x+rad*1.08*sin(a),y-.24,z+rad*1.08*cos(a)]],.061,10)
  }
  light(b,x,y+H*.57,z,2.74)
  b.rod(brass,[x,y+H*.57,z],[x,y+H,z],.061)
  dome(b,x,y+H+.12,z,rad*1.17,rad*.75,12,sea)
  balcony(b,x,y+.13,z,rad+.41,rad+.41,{closed:true,knees:0})
}

export function workshop(parent,tick,emitSmoke=true){
  const b=bench(group(parent,'The stepped distillery'))
  // The furnished room and its window bays are built with the upper floors.
  const shop=group(parent,'The orange kiln',17.91,0,-15.04,pi-.204),w=bench(shop)
  w.box(m.ochre,0,28.08,-.11,8.88,.81,5.74)
  for(const j of sides){
    w.rod(walnut,[j*4.3,23.79,2.82],[j*4.61,28.61,2.93],.179,.214,8)
    w.rod(foil,[j*4.31,23.79,3.01],[j*4.61,28.61,3.12],.047)
    light(w,j*4.39,25.16,3.21,1.32)
    w.rod(brass,[j*4.39,25.47,3.21],[j*4.39,25.98,2.77],.059)
  }
  w.local(0,0,2.97)
  gable(w,4.89,28.43,5.36,-1.34)
  w.local()
  // The two roofs have different bearings. Lift the return over the
  // slate ridge and close its cheeks with a tapered half-timbered curb.
  for(const j of sides){
    const x=4.428*j
    const curb=t=>[x,28.43+1.42*t*t,2.78-5.84*t]
    const soffit=m.cream.clone()
    soffit.side=T.DoubleSide
    w.put(soffit,grid(16,2,(t,u)=>[x,28.31+u*(.12+1.42*t*t),2.78-5.84*t]))
    w.line(walnut,seq(18,curb),.151,22,8)
    for(let i=1;i<=5;i++){
      const [X,Y,Z]=curb(i/5)
      w.rod(walnut,[X,28.41,Z],[X,Y,Z],.081)
    }
  }
  w.box(m.ochre,0,29.1,-2.861,8.84,1.77,.42)
  w.local(.37,0,-3.03,pi)
  gable(w,4.59,29.82,4.96,1.32,true)
  w.local()
  kilnRoof(w,0,28.43,3.44,10.51,7.37,5.56,-1.39)
  balcony(w,0,23.71,2.54,4.97,1.63,{knees:0})
  for(const i of [1.66,3.54]){
    w.line(black,[[i,18.59,-1.72],[i,21.06,.13],[i,22.56,2.18],[i,23.42,3.65-i*.26]],.237)
    w.line(brass,[[i,18.59,-1.49],[i,21.05,.35],[i,22.48,2.47],[i,23.31,3.71-i*.26]],.063)
  }
  w.end()
  // Side workshop roof, valve stacks, tea-drying tower and suspended glass cells.
  fold(b,16.23,27.9,-1.87,13.83,12.79,3.07,.72,.46)
  gableEnd(b,16.2,27.96,-2.44,13.5,3.01,.6)
  gableEnd(b,16.23,27.84,-13.88,13.42,2.96,.72,undefined,false)
  for(const stack of stacks)flue(b,...stack)
  if(emitSmoke)for(const [x,y,z,r] of steamOutlets)smoke(parent,tick,x,y,z,r*2.47)
  cutter(b,11.68,9.34,-14.99,2.09,5.36)
  // Keep the full copper dome and its moulding outside the studio sill.
  const bayX=25.36
  cutter(b,bayX,6.41,1.69,2.04,4.82)
  // Return the flues through the balcony bed and the fascia above it,
  // keeping their elbows out of the lower gallery glass.
  for(const [x,z] of [[11.14,-15.28],[13.75,-15.03],[15.91,-15.03]]){
    const head=x<14?[x-.52,23.24,-14.04]:[x-.52,23.73,z-.37]
    b.line(m.copper,[[x,17.98,z],[x,19.14,z],[x,20.2,z],[x-.57,21.86,z-.38],[x-.52,22.92,z-.37],head],.273,29,12)
    for(const h of [18.14,18.44,19.68])b.drum(brass,x,h,z,.325,.131,.322,12)
  }
  // A covered gallery projecting into the cove, with deep scalloped brackets.
  balcony(b,13.94,18.09,-14.21,3.88,-2.06,{knees:2.73})
  for(const z of [-5.34,5.12])support(b,20.97,3.76,z,23.74,11.36,z)
  // Seat both curved braces on the masonry pier behind the vault lantern.
  // Their toes share a single bolted shoe outside the glass, and the heads
  // land on the underside of the cutter's ten-sided ring beam.
  const pierZ=1.5
  b.box(walnut,21.331,2.82,pierZ,.312,1.31,.887)
  b.box(black,21.49,2.82,pierZ,.127,1.14,.812)
  for(const j of sides){
    b.box(brass,21.373,2.82+.556*j,pierZ,.384,.093,.918)
    for(const s of sides)b.ball(foil,21.556,2.82+.431*s,pierZ+.272*j,.052)
    const z=1.69+1.37*j,x=bayX-1.264
    const path=[[21.48,2.79,pierZ+.19*j],[22.074,3.026,pierZ+.396*j],
      [23.49,4.057,1.69+1.081*j],[x,5.33,z],[x,6.096,z]]
    b.line(black,path,.193,22,10)
    b.line(brass,path.map(([u,v,w])=>[u,v,w+j*.181]),.033,22)
    b.drum(brass,x,5.874,z,.237,.115,.249,12)
    b.drum(walnut,x,6.003,z,.247,.18,.35,12)
  }
  b.end()
}
