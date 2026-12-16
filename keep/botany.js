import * as T from 'three'
import {sin,cos,pi,tau} from './studio.js'
import {swatch} from './timber.js'

// Leaf coordinates run from stem to tip. The ribs curve outwards and
// branch into finer veins. Both the brushwork and the shape follow the fold.
export const veining=swatch('Palm house • leaf ribs',256,384,(u,t,rng)=>{
  const d=Math.abs(2*u-1)
  const arch=t-.088*d-.091*d*d+.012*sin(tau*(t*3+d))+.018*(u-.5)
  const vein=.5+.5*cos(arch*tau*7)
  const fork=Math.abs((arch*7+12.5)%1-.5)
  const hair=.5+.5*cos(tau*(11*d-2.7*fork+.181*sin(65*arch)))
  const wax=10*sin(21*t+5*d)+6*cos(28*t-11*d)+6*cos(42*d+6*t)
  const ribs=vein**33*43+vein*15+sin(arch*tau*49)*5+hair**9*13
  const spine=Math.max(0,1-(8+17*t)*d),edge=d**12
  const v=193+ribs+62*spine+22*edge+wax+14*(rng()-.5)
  return [v+17*spine+9*edge,v+3,v-14*spine-6*edge]
})

// Three vertices per interior station: one on either margin and one on
// the folded rib. Shape the silhouette independently of the vein texture.
const lobes=[[.12,.78],[.235,.57],[.358,1.16],[.497,.512],[.69,.413]]
const scallops=[[.174,.48],[.31,.97],[.363,.77],[.514,1.08],[.57,.91],[.753,.82]]
const ovate=[[.17,.54],[.4,1],[.68,.84],[.822,.47]]
// Leatherleaf and laurel are seen close to the lens from the armchairs.
// Keep the narrow petiole, smooth shoulder and tapered point distinct.
const laurel=[[.08,.055],[.19,.49],[.38,.91],[.55,1],[.69,.86],[.86,.48],[.95,.16]]
const shield=[[.073,.136],[.144,.91],[.25,1],[.43,.834],[.71,.554],[.85,.33]]
const ribbon=[[.13,.46],[.31,.824],[.52,1],[.75,.79],[.91,.429]]
const tint=new T.Color()
export function blade({p,c,uv,idx},x,y,z,a,length,rise,width,shade,kind){
  tint.set(shade)
  const u=sin(a),v=cos(a),base=p.length/3
  const ivy=kind==='ivy',broad=kind==='prayer',fern=kind==='fern'
  const profile=ivy?lobes:kind==='apple'?ovate:kind==='rose'?scallops:
    kind==='laurel'?laurel:kind==='shield'?shield:kind==='ribbon'?ribbon:null
  const angle=17*x+9*z+3*a+6*y
  const twist=sin(angle),curl=cos(3*angle)
  const bow=((kind==='ribbon'?.435:.168)+.074*curl)*length+.143*Math.abs(rise)
  const skew=(.045+.16*twist)*length
  const cup=(ivy?.29:fern?.12:.23)+.125*curl
  const warm=1+.12*twist
  function pt(t,s,k,light){
    const w=s*k*width*(1+.131*s*twist)
    const reach=t*length+w*(.106*twist+.071*curl)
    const arc=sin(t*pi)
    const roll=twist*(.115+.542*t)+.161*sin(8*t+angle)
    const side=w+skew*arc
    const h=t*rise+bow*arc+w*roll-Math.abs(w)*cup
    p.push(x+u*reach+v*side,y+h,z+v*reach-u*side)
    // Bands on the apothecary's prayer plants and pale ivy venation.
    const ink=broad?Math.max(0,cos(7*pi*t-1.66*Math.abs(s)))**2:.0
    const silver=(ivy&&s===0?.056:0)+ink*.136+(kind==='shield'&&s===0?.088:0)
    c.push(Math.min(1,tint.r*light*warm+silver),Math.min(1,tint.g*light+silver),
      Math.min(1,tint.b*light*(2-warm)+silver*.78))
    uv.push(.5+.489*s,.01+.98*t)
  }
  pt(0,0,0,.46)
  const rows=profile?.length??(broad?9:kind==='small'?1:length>.185||width>.06?3:2)
  for(let j=1;j<=rows;j++){
    const t=profile?profile[j-1][0]:j/(rows+1)
    const k=profile?profile[j-1][1]:sin(t*pi)**(fern?.85:.69)*(1.24-.5*t)
    pt(t,-1,k,.66+.42*t+.14*curl)
    pt(t,0,k,1+.31*t)
    pt(t,1,k,.66+.43*t-.14*curl)
    const i=base+j*3-2
    if(j===1)idx.push(base,i,i+1,base,i+1,i+2)
    else for(const n of [i,i+1])idx.push(n-3,n,n+1,n-3,n+1,n-2)
  }
  const end=p.length/3
  pt(1,0,0,1.31)
  idx.push(end-3,end,end-2,end-2,end,end-1)
}
