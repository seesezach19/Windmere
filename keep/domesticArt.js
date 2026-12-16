import * as T from 'three'
import {grid,pi,tau,sin,cos} from './studio.js'
import {swatch} from './timber.js'

// UV artwork is generated once and travels with the furnishings in the GLB.
const {abs,max,min,floor,sqrt,atan2}=Math
const paint=(name,color,map,roughness,extra={})=>
  new T.MeshStandardMaterial({name,color,map,roughness,...extra})

// TubeGeometry normally samples equal arc lengths. Along a pleated hem we
// need the exact cloth vertices, with a tube cross-section at every fold.
export function piping(b,f,edge,radius,segments){
  const line=new T.Curve()
  line.getPoint=(t,target=new T.Vector3())=>target.fromArray(edge(t))
  line.getUtoTmapping=t=>t
  b.put(f,new T.TubeGeometry(line,segments,radius,5))
}

// A lozenge of paired gold leaves. Two frames of the lattice cross each
// swatch so the drapes can repeat it along their much longer vertical axis.
function damask(name,[r,g,b]){
  const map=swatch(name+' • acanthus',256,256,(u,v,rng)=>{
    const x=u+v,y=v-u
    const a=x-Math.round(x),c=y-Math.round(y)
    const d=abs(a)+abs(c),k=sqrt(a*a+c*c),theta=atan2(a,c)
    const twist=.22+.055*cos(4*theta)
    const flower=abs(k-twist)<.011||abs(k-twist*.71)<.009
    const bud=(k<.096+.032*cos(theta*4)&&k>.04)||k<.024
    const chain=abs(d-.5)<.009||abs(d-.465)<.006
    const thread=sin(tau*64*u)*cos(tau*64*v),silk=cos(4*theta-.8)*11+thread*9+15*(rng()-.5)
    if(bud||flower){
      const glint=.84+.12*thread+.12*cos(theta*4)
      return [206*glint,163*glint,91*glint]
    }
    const light=(chain?.67:k<twist?1.32:1)+.11*cos(4*pi*u)*cos(4*pi*v)
    return [r*light+silk,g*light+silk*.65,b*light+silk]
  })
  return paint(name,0xffffff,map,.56,{side:T.DoubleSide})
}
export const claret=damask('Garnet silk',[148,57,49])
export const pine=damask('Kingfisher brocade',[60,92,74])

// Small-scale gingham napkins, hangings and the lining of the quilt.
export const check=paint('Wild strawberry gingham',0xffffff,swatch('Homespun checks',192,192,(u,v,rng)=>{
  const dye=(u*4%1<.5?1:0)+(v*4%1<.5?1:0)
  const light=14*(rng()-.5)+11*cos(64*tau*u)*sin(64*tau*v)
  return [251+light-39*dye,232+light-78*dye,199+light-67*dye]
}),.85,{side:T.DoubleSide})

// Flying geese and eight-point stars cut from old shirts. Stipple only
// selected panels, and leave a double line of tiny running stitches.
export const scraps=paint('Quilt of a hundred winters',0xffffff,swatch('Pieced cotton',512,512,(u,v,rng)=>{
  const i=floor(4*u),j=floor(4*v),x=4*u-i-.5,y=4*v-j-.5
  const a=max(abs(x),abs(y)),b=min(abs(x),abs(y)),corner=a+b>.69
  const shade=(i*7+j*3)%5
  const colors=[[82,119,115],[157,63,51],[204,129,64],[73,88,95],[115,136,88]]
  const patch=(i+j)%2?b<.25&&a+b<.49&&a-b<.275:a+b<.46&&a<.31
  let cloth=patch?colors[shade]:corner?colors[(shade+3)%5]:[239,211,166]
  if(abs(a-.46)<.006&&(x+y+1)*22%1<.52)cloth=[113,84,55]
  const dot=(i+j)%2&&sin(9*tau*x)*sin(9*tau*y)>.89?32:0
  const s=dot+29*(rng()-.5)+9*cos(tau*128*u)*cos(tau*128*v)-38*max(0,(a-.465)*27)
  return [cloth[0]+s,cloth[1]+s,cloth[2]+s]
}),.87,{side:T.DoubleSide})

const faience=swatch('Cobalt sprigs and saffron flowers',384,192,(u,v,rng)=>{
  const x=8*u-Math.round(8*u),y=(v-.328)*3.1
  const d=sqrt(x*x+y*y),a=atan2(y,x)
  const stem=.13*sin(x*tau)
  const leaf=abs(y-stem)<.035+.055*sin(x*tau)**2
  const w=6*(rng()-.5)+2*sin(21*tau*u)*sin(43*tau*v)
  if(d<.061||abs(y)>.4&&abs(abs(y)-.439)<.016)return [201+w,128+w,37+w]
  if(d<.152+.041*cos(6*a)||leaf||abs(abs(y)-.385)<.009)return [26+w,61+w,109+w]
  return [253+w,238+w,204+w]
})
export const china=paint('Cobalt hand-painted china',0xffffff,faience,.21)

// The copper has faint peening marks in staggered rings with a darker
// oxidised base. Keep large coherent specular highlights on the curved pans.
const peening=swatch('Hammered finish',256,128,(u,v,rng)=>{
  const x=u*23+(floor(11*v)%2)*.5,y=v*11
  const a=x-floor(x)-.5,b=y-floor(y)-.5
  const mark=max(0,1-4.4*(a*a+b*b))
  const light=213+(a-b)*mark*83+18*sin(3*tau*v)+15*(rng()-.5)
  return [light+19,light,light-6]
})
export const beatenCopper=paint('Tinned copperware',0xf8874d,peening,.296,{metalness:.66})

// Hand-painted stove tiles with daisy medallions in sage and cream.
function glaze(name,base){
  const map=swatch(name,192,192,(u,v,rng)=>{
    const x=u-.5,y=v-.5,k=sqrt(x*x+y*y),a=atan2(x,y),d=max(abs(x),abs(y))
    const cloud=sin(7*x+3*y+.47*cos(18*y))+cos(17*y+11*x)+.61*cos(49*x+sin(25*y))
    const flower=abs(d-.424)<.012||abs(k-.295)<.009||
      k<.064+.19*Math.pow(.5+.5*cos(6*a),.68)
    const light=1+.056*cloud-.115*(d>.45)+.061*(rng()-.5)
    return (k<.067?[215,143,60]:flower?[61,110,93]:base).map(c=>c*light)
  })
  return paint(name,0xffffff,map,.24,{metalness:.16})
}
const glazes=[glaze('Ivory rose tile',[249,232,192]),glaze('Jade rose tile',[176,205,173])]
const tile=grid(3,3,(u,v)=>{
  const step=t=>t===0||t===1?t:t<.5?.038:.962
  return [step(u)-.5,step(v)-.5,u*v*(1-u)*(1-v)===0?0:.007]
})
const corners=tile.attributes.position
for(let k=0;k<corners.count;k++)tile.attributes.uv.setXY(k,corners.getX(k)+.5,corners.getY(k)+.5)
export function backsplash(b){
  const pitch=.159,side=pitch-.004
  for(let i=0;i<10;i++)for(let j=0;j<6;j++){
    b.put(glazes[(i+j)%2],tile,(i-4.5)*pitch,.642+j*pitch,-.286,undefined,new T.Vector3(side,side,1))
  }
}

const peel=swatch('Orchard blush',128,96,(u,v,rng)=>{
  const blush=sin(tau*u+.17*cos(27*u*tau+5*v))*.5+.5
  const gold=74*blush**2+65*(2*v-1)**4
  const speck=rng()<.014?68:0
  return [171+gold*.78+speck+12*rng(),18+gold+speck,29+gold*.21+speck]
})
export const apple=paint('Russet pippin',0xffffff,peel,.33)

// Both the baked color and the actual surface recess along each diagonal
// slash. The bottom is squashed where the risen loaf rests on the board.
function scores(x,z,top){
  const key=2.68*(x+.21*z)
  const d=abs(key-Math.round(key))
  return max(0,1-d*6.4)*max(0,top)**2
}
const crumb=swatch('Floured crust',384,256,(u,v,rng)=>{
  const a=(u-.5)*pi*.996,t=(v-.5)*tau
  const x=sin(a),z=-sin(t)*cos(a)**.7,top=cos(t)*cos(a)
  const cut=scores(x+.012*sin(47*z)+.009*rng(),z,top)
  const flour=max(0,top)*(.49+.18*sin(27*x+9*z)+.14*sin(34*z+3*x)+.3*rng())
  const pores=rng()<.038?-60:0
  const crust=24*sin(29*z+sin(x*34))+20*cos(64*x+10*z)+42*(rng()-.5)
  if(cut>.153)return [247+crust*.4+pores,185+crust+pores,104+crust+pores]
  const shade=pores+crust*.51-76*cut
  return [169+shade+100*flour,73+shade+149*flour,21+shade+171*flour]
})
const rye=paint('Split-crust miche',0xffffff,crumb,.87)
const miche=grid(76,32,(u,v)=>{
  const a=(u-.5)*pi*.996,t=(v-.5)*tau
  const x=sin(a),r=cos(a)**.7,z=-sin(t)*r
  const cut=scores(x+.012*sin(47*z),z,cos(t)*cos(a))
  const h=cos(t)*r-.175*cut+.013*sin(x*32+4*z)+.012*sin(12*z)
  return [.222*x,.042+.097*max(-.431,h),.143*z]
})
export function loaf(b,x,y,z){
  b.put(rye,miche,x,y,z,[0,-.128,0])
}

// Four independent bindings share one small atlas. Each crown and gilt
// double rule follows a spine's own dimensions, even on the narrowest tomes.
const bindings=[[30,63,74],[104,40,28],[48,45,90],[103,29,48]]
const atlas=swatch('Tooling and title panels',256,192,(u,v,rng)=>{
  const i=floor(4*u),x=4*u-i-.5,y=v-.5
  const [r,g,b]=bindings[i]
  const panel=abs(y-.108)<.094&&abs(x)<.397
  const dx=x*1.6,dy=(y+.102)*6
  const k=sqrt(dx*dx+dy*dy)
  const gilded=abs(abs(y)-.302)<.008||abs(abs(y)-.443)<.013||
    abs(abs(y)-.405)<.006||abs(abs(x)-.416)<.027||
    k<.245+.15*cos((4+i*2)*atan2(dx,dy))||abs(k-.487)<.024||
    (panel&&(abs(x)>.334||abs(y-.108)>.078||abs(x)<.243&&sin(157*y)>.68))
  const grain=21*(rng()-.5)-36*x*x
  if(gilded)return [231+grain,173+grain,86+grain]
  const light=panel?.37:1
  return [r*light+grain,g*light+grain,b*light+grain]
})
const binding=paint('Gilt book spines',0xffffff,atlas,.42)
const spines=bindings.map((_,i)=>{
  const g=grid(5,1,(u,v)=>[u-.5,v,.009*sin(u*pi)])
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,(i+.02+.96*uv.getX(j))*.25)
  return g
})
export function spine(b,x,y,z,w,h,index){
  b.put(binding,spines[index],x,y,z,undefined,new T.Vector3(w,h,1))
}
