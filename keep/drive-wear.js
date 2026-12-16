import * as T from 'three'
import {material} from './finishes.js'
import {seed} from './studio.js'

const {abs,cos,floor,max,min,hypot}=Math
const clamp=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const rng=seed(38226)
const cells=Float32Array.from({length:256*256},()=>rng()-.5)
function noise(x,y,w,h){
  const u=x*w,v=y*h,i=floor(u),j=floor(v)
  const a=i&(w-1),b=(i+1)&(w-1),c=(j&255)*256,d=((j+1)&255)*256
  const t=u-i,s=v-j
  return mix(mix(cells[a+c],cells[b+c],t),mix(cells[a+d],cells[b+d],t),s)
}

// A single continuous wrap shared by the eight toe plates. Wet clay sits
// low down, with a broken tide mark and droplets above the pressed layer.
// The dry grains, oil and mud affect both the polish and normal maps.
let boot
export function shoeMetal(){
  if(boot)return boot
  const wrap=material('Meadow clay and rubbed iron',512,[1,2.16],.47,(u,v,fleck)=>{
    const y=2.16*v-.08
    const coarse=noise(u,v,16,8),grit=noise(u,v,128,64)+.56*fleck
    const ripple=noise(u,v,64,16),scuff=noise(u,v,16,256)
    const drip=noise(u,v,128,8)+.52*ripple
    const dirt=clamp((.244-y+.33*coarse+.21*ripple+.138*grit)*18)
    const spat=clamp((grit+.35*ripple-.39)*13)*clamp(2.7-3.96*y)
    const mud=max(dirt,spat)
    const dry=clamp(2.4*y+.19+1.12*grit)
    const oil=clamp(.62+1.2*drip-6*abs(y-.84))*clamp((.9-y)*30)
    const scratch=clamp(9*(scuff+.25*grit-.37))
    const metal=221+27*coarse+27*ripple+27*grit+13*scuff+34*scratch-107*oil
    const soil=125+72*dry+37*grit
    return [mix(metal,soil,mud),mix(metal,soil*.671,mud),mix(metal,soil*.369,mud),
      mix(.153*grit+.18*scuff-.28*scratch,.77+.61*grit,mud),
      mix(123+27*grit-51*oil-24*scratch,118+134*dry,mud),255-250*mud]
  })
  boot=new T.MeshStandardMaterial({name:'The lake circuit • walking iron',
    vertexColors:true,roughness:.91,metalness:.56,...wrap})
  return boot
}

// Bake contact shadows, oil and abraded metal into the original vertex
// colours once, in the local coordinates of each moving casting.
export function rub(g,part){
  const {position:p,normal:n,color}=g.attributes
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const glaze=noise(x+.64*z,y-.48*x,8,8)
    const pit=noise(x+.37*y,z-.31*y,64,64)
    const gold=color.getX(i)>color.getZ(i)*1.48
    let oil=0,burnish=0
    if(part==='boot'){
      const r=hypot(x,y-1.39)
      oil=clamp(1-8*abs(r-.496))*clamp((abs(z)-.46)*6)
      burnish=gold&&y>.466?.32:0
    }else if(part==='shin'||part==='beam'){
      const joint=part==='shin'?min(x-.85,3.97-x):min(x-.48,2.89-x)
      oil=clamp(.76-1.62*joint)
      burnish=gold?clamp(.38+.4*cos(7*x)+.7*pit):0
    }else if(part==='hull'){
      oil=.49*clamp(1-5*abs(y-5.35))
      burnish=gold?.29:0
    }else{
      const r=hypot(x,y)
      const hub=part==='wheel'?.35:part==='hip'?.42:.84
      oil=clamp(.94-4.4*abs(r-hub))+.25*clamp(-1.4*y)
      burnish=gold?clamp(.6+glaze-1.24*oil):0
    }
    const face=n.getY(i)
    const shade=(.97+.24*glaze+.116*pit+.095*face)*(1-.58*clamp(oil+.47*glaze))
    const shine=burnish*(.071+.08*glaze)
    color.setXYZ(i,min(1,color.getX(i)*shade+shine),
      min(1,color.getY(i)*shade+.86*shine),min(1,color.getZ(i)*shade+.62*shine))
  }
}

// Torn turf wedged into the trailing corners of selected toe plates.
// Keep every tip above the sole plane, even on the outside of a chamfer.
export function turf(b,sole){
  const rand=seed(94749)
  for(const i of [0,2,3,5,7]){
    const side=rand()<.5?-1:1
    for(let j=0;j<5;j++){
      const y=.187+rand()**2*.105
      const w=side*(.179+.051*rand())
      const root=sole(i,w,y,.001)
      const r=.017+.019*rand()
      b.sphere(j%3===0?0x966138:0x714427,root,[r,r*.7,.89*r],4)
      if(j>3)continue
      const tip=sole(i,w+side*(.048+.072*rand()),y+.021+rand()*.09,.044)
      const bend=sole(i,w+side*.053,y+.064,.032)
      const right=sole(i,w+.017,y,.007)
      const leaf=j%2?0x92a139:0x627928
      for(const [a,c,d] of [[root,right,bend],[right,tip,bend]]){
        b.face(leaf,a,c,d)
        b.face(leaf,a,d,c)
      }
    }
  }
}
