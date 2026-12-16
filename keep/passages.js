import {atlasStands,scope} from './sidereal.js'
import {wingPlaces,walkWing,roomHere,inWatch,watchHeight,onLink,landingZ,highStair} from './high-plan.js'
import {readingFootprints} from './reading.js'
import {libraryFootprints} from './library.js'
import {kitchenFootprints,quartersFootprints} from './domestic.js'
import {hallFootprints} from './drawing.js'
import {herbFootprints} from './herbarium.js'
import {onOrchard} from './apple-deck.js'
import {deckY,bearing} from './chamber.js'
import {mainY,upperY,skyY,greenX,shaft,spiral,helmX,bowWidth,onPorch,porchFurniture} from './plan.js'
import {half,pi,tau,sin,cos} from './studio.js'

const {abs,hypot}=Math
const doorAngle=.42+Math.PI*2/5
const pots=[-.843,-.272,.141,1.033,2.187,2.963,3.734].map(a=>[greenX+1.83*sin(a),1.83*cos(a)])
export const mainFurniture=[...kitchenFootprints,...hallFootprints,...herbFootprints]
export const upperFurniture=[...quartersFootprints,...libraryFootprints,...readingFootprints,...porchFurniture]
// A 31 cm clearance around the actual, oriented pieces. Round each corner
// so a diagonal approach can slide cleanly around a table or chair.
function occupied(x,z,furniture){
  return furniture.some(([u,v,w,d,a=0])=>{
    const dx=x-u,dz=z-v
    const ex=Math.max(0,abs(dx*cos(a)-dz*sin(a))-w/2)
    const ez=Math.max(0,abs(dx*sin(a)+dz*cos(a))-d/2)
    return ex*ex+ez*ez<.155**2
  })
}
const close=(a,b)=>abs(a-b)<1e-5

// The stair turns continuously, with a flat wedge at each landing. In the
// stacked region only the tread adjacent to the walker's feet can be reached.
const S=spiral
export const stairPoint=(a,r=.712)=>[S.x+r*sin(S.axis+a),S.z+r*cos(S.axis+a)]
const stairAngle=(x,z)=>Math.atan2(x-S.x,z-S.z)-S.axis
export function landing(x,z,y){
  const r=hypot(x-S.x,z-S.z)
  if(r>1.647||r<.42||cos(stairAngle(x,z))<cos(.466))return -1
  return [deckY,mainY,upperY].findIndex(h=>close(h,y))
}
function stairHeight(x,z,y,r){
  const a=(stairAngle(x,z)+tau)%tau
  if(r<.415)return null
  if(r>.87){
    if(landing(x,z,y)===-1)return null
    return y
  }
  const t=Math.max(0,Math.min(1,(a-S.half)/(tau-2*S.half)))
  for(let j=0;j<3;j++){
    const start=S.levels[j],end=S.levels[j+1]
    const target=start+t*(end-start)
    if(abs(target-y)<.14)return target
  }
  if(t===0&&close(y,upperY)&&a<.444)return upperY
  if(t===1&&close(y,deckY))return deckY
  return null
}

// Every coordinate here is relative to the actual Architecture node.
// Adjacent surfaces share a threshold, including the steps behind the engine.
export function walkHeight(x,z,y){
  if(inWatch(x,z,y))return watchHeight(x,z,y)
  if(y>=highStair.levels[0]&&(!close(y,skyY)||z<landingZ+.45||onLink(x,z,y)))return walkWing(x,z,y,occupied)
  if(close(y,skyY)){
    const dx=x-1.67,dz=z+1.92,r=hypot(dx,dz)
    const out=dx*sin(doorAngle)+dz*cos(doorAngle)
    const along=dx*cos(doorAngle)-dz*sin(doorAngle)
    if(r>2.79||atlasStands.some(([u,v])=>hypot(dx-u,dz-v)<.388))return null
    // Both unglazed bays are real doors. Leave a path underneath the
    // elevated objective and reserve only the tripod's actual footprint.
    const forward=dx*sin(scope.aim)+dz*cos(scope.aim)
    const side=dx*cos(scope.aim)-dz*sin(scope.aim)
    if(r>1.91&&r<2.46&&!(out>0&&abs(along)<.419||forward>0&&abs(side)<.419))return null
    if(hypot(side,forward-scope.offset)<scope.foot+.228)return null
    return skyY
  }
  const radius=hypot(x-S.x,z-S.z)
  if(radius<1.266)return stairHeight(x,z,y,radius)
  if(close(y,deckY)){
    const r=hypot(x,z)
    return r>=1.41-1e-7&&r<=2.425+1e-7?deckY:null
  }
  const lower=close(y,mainY)
  if(!lower&&!close(y,upperY))return null
  if(!lower&&abs(x-shaft.x)<.39&&z< -2.646&&z>=shaft.z+1.18)return upperY
  if(occupied(x,z,lower?mainFurniture:upperFurniture))return null
  if(!lower&&z< -2.885)return onOrchard(x,z)?upperY:null
  if(x< -4.02){
    if(abs(z)<.323&&x>=-5.13)return y
    if(x> -5.08)return null
    if(lower)return x>=-7.12&&z>=-3.34&&z<=4.41&&hypot(x+6.66,z-.29)>.419?y:null
    return onPorch(x,z)?y:null
  }
  if(x>4.02){
    if(!lower)return null
    if(abs(z)<.31&&x<=greenX-1.14)return y
    if(x>greenX+1.53){
      if(x<9.73)return abs(z)<.302?y:null
      if(x>11.49||abs(z)>bowWidth(x+.135)-.213)return null
      if(abs(x-helmX)<.284&&abs(z)<.554)return null
      return y
    }
    if(hypot(x-greenX,z)>1.855||pots.some(([u,v])=>hypot(u-x,v-z)<.49))return null
    return y
  }
  if(z>2.885){
    if(!lower)return null
    const u=x-1.78
    if(z<=4.448)return abs(u)<.47?y:null
    return (u/1.835)**2+((z-4.2)/1.283)**2<1?y:null
  }
  if(z< -2.885)return null
  if(abs(x+.42)<.29&&abs(z)>.857&&abs(z-2)>.358)return null
  return y
}

// A viewpoint only changes the camera. Floors, equipment and the drive
// remain in the same world throughout the walk.
export const places={
  ...wingPlaces,
  chamber:['Crystal Chamber','Pass behind the sapphire to reach the stairs',2.425*sin(bearing),2.425*cos(bearing),deckY,bearing,.183],
  stairs:['Spiral Stair','Follow the blue runner around the central post',...stairPoint(0,.812),mainY,S.axis-half+.409,.21],
  kitchen:['Kitchen & Stores','Spiral stair in the corner · Side arch to the garden',-1.17,-.51,mainY,2.66,-.045],
  hall:['Great Hall','Central arch to the balcony · Side arch to the glasshouse',.47,.15,mainY,-1.51,-.055],
  balcony:['Clock Balcony','Through the clock arch to the hall',1.78,4.307,mainY,pi,-.211],
  garden:['Garden Terrace','Through the arch to the kitchen',-5.55,-2.546,mainY,2.93,-.103],
  helm:['Pilot’s Deck','Through the glasshouse to the Great Hall',9.895,.046,mainY,-half,-.163],
  laboratory:['Glasshouse Laboratory','Around the herb table to the pilot’s deck',greenX-.98,0,mainY,-half,-.055],
  quarters:['Living Quarters','Side arch to the porch · Arch by the stair to the orchard',-1.17,-.51,upperY,2.66,.045],
  orchard:['Apple Orchard','Through the arch to the living quarters',-1.03,-4.5,upperY,1.046,.221],
  gallery:['Sunset Porch','Walk to a seat or return through the arch to the living quarters',-5.49,-.17,upperY,1.465,-.113],
  library:['Library & Study','Spiral stair by the rear clock to the high galleries',.604,-2.425,upperY,-pi+.396,0],
  observatory:['Observatory','Follow the balcony to the cloud garden and spiral stair',-.104,-1.624,skyY,-1.79,.272],
  lookout:['Sky Balcony','Through the open arch to the telescope',1.67+2.613*sin(doorAngle),-1.92+2.613*cos(doorAngle),skyY,-.116,-.052]
}
export function where(x,z,y){
  if(inWatch(x,z,y))return 'watch'
  if(y>=highStair.levels[0]){
    const id=roomHere(x,z,y)
    if(id)return id
  }
  if(close(y,skyY))return hypot(x-1.67,z+1.92)>2.2?'lookout':'observatory'
  if(hypot(x-S.x,z-S.z)<S.r)return 'stairs'
  if(close(y,deckY))return 'chamber'
  if(close(y,upperY))return z< -3.604?'orchard':x< -4.837?'gallery':x<-.42?'quarters':'library'
  if(x< -4.837)return 'garden'
  if(x>9.395)return 'helm'
  if(x>4.837)return 'laboratory'
  if(z>4.175)return 'balcony'
  return x<-.42?'kitchen':'hall'
}
