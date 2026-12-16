import * as T from 'three'
import {m,vec,tau,pi,sin,cos} from './studio.js'
import {swatch} from './timber.js'
import {finish} from './enamel.js'

// Thick coloured glass. Bake the liquid line, mass of the foot and the
// little paper marks into one atlas so rows of vials need no sorted layers.
const tinctures=[[184,72,131],[22,167,137],[59,177,202],[222,130,32],[50,104,208]]
const vialMap=swatch('Apothecary • handwritten tinctures',640,192,(u,v,rng)=>{
  const id=Math.floor(5*u),x=5*u-id-.5,y=v-.363
  const {abs}=Math
  const line=v-.568-.039*sin(7*id)-.006*cos(tau*x)
  const glint=Math.exp(-((x+.162-.026*sin(5*v))**2)*9214)
  const light=.67+.384*sin(v*pi)+.083*cos(x*tau*6)+.044*rng()
  const edge=abs(line)<.009||abs(v-.073)<.008
  const mark=abs(x)*4.8+abs(y)*1.71
  if(mark<.352){
    if(mark>.314||mark<.213&&mark>.192)return [118,66,28]
    if(abs(y)<.069&&abs(x)<.008||abs(x)<.025&&abs(y)<.016)return [82,38,21]
    return [246,209,143]
  }
  return tinctures[id].map(c=>c*(light-(line>0?.38:0))+(edge?52:0)+97*glint)
})
const vial=finish('Tinctures • blown glass',0xffffff,.17,.163,
  {map:vialMap,emissiveMap:vialMap,emissive:0xfff4ff,emissiveIntensity:.46})
const flasks=tinctures.map((_,i)=>{
  const shoulder=[
    [[.83,.233],[1,.876],[.948,1.356],[.67,1.812],[.343,2.024]],
    [[.781,.29],[.764,1.51],[.728,1.714],[.543,1.904],[.343,1.98]],
    [[.962,.258],[.942,.657],[.77,1.134],[.432,1.832],[.343,2.026]]
  ][i%3]
  const profile=[[0,0],[.57,0],[.715,.077],...shoulder,[.314,2.39],[.402,2.439],[.398,2.611],[.273,2.634]]
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),14,pi)
  const {position,uv}=g.attributes
  for(let j=0;j<uv.count;j++)uv.setXY(j,(i+.009+.982*uv.getX(j))/5,.004+.371*position.getY(j))
  return g
})
export function flask(b,i,x,y,z,r){
  b.put(vial,flasks[i],x,y,z,[0,.206*sin(25*x),0],vec(r,r,r))
  b.drum(m.gold,x,y+2.443*r,z,r*.395,r*.109,r*.433,12)
  b.drum(m.oak,x,y+2.774*r,z,r*.295,r*.349,r*.364,9)
}
