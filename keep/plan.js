import {opening} from './apertures.js'
import {wicket} from './apple-deck.js'

// The architect's units are shared by the hull, floors, stairs and navigation.
// The only conversion to metres is the Architecture node's scale.
export const mainY=7.045,upperY=10.045,skyY=20.21,greenX=7.08
export const spiral={x:-2.735,z:-1.78,r:1.115,axis:Math.atan2(2.735,1.78),half:.646,levels:[1.22,4.1325,mainY,upperY]}
export const shaft={x:1.44,z:-4.015}

// Both the furniture builder and the seated camera use these local coordinates.
// The lake lies to port (-Z) as the keep travels counterclockwise.
export const seats=[
  {name:'Lake',x:-7.92,z:-2.13,yaw:.108,width:.757},
  {name:'Trail',x:-10.06,z:.03,yaw:Math.PI/2,width:1.54},
  {name:'Valley',x:-7.92,z:2.04,yaw:Math.PI-.214,width:.757}
]
export const sideTables=[[-7.311,-2.45],[-10.376,1.174],[-7.298,2.418]]
export const porchFurniture=[
  ...seats.map(({x,z,yaw,width})=>[x,z,width,.61,yaw+Math.PI]),
  ...sideTables.map(([x,z])=>[x,z,.48,.48,0])
]
export const porchEdge=[[-4.84,-2.94],[-9.61,-2.94],[-11.05,-1.5],
  [-11.05,1.5],[-9.61,2.94],[-4.84,2.94]]
export function onPorch(x,z){
  const side=Math.abs(z)
  // Inset the post and handrail centreline, including both clipped corners.
  const [wall,corner,end]=porchEdge
  return x<=wall[0]-.24 && side<=-corner[1]-.25 && x>=end[0]+.25 && side-x<=-end[0]-end[1]-.354
}
// The bow tapers into a curved stem. Hull, rail and collision have
// the same sheer line and a round cut-out for the conservatory sill.
export const helmX=10.94
export function bowWidth(x){
  const t=Math.max(0,(x-9.04)/2.72)
  return 1.702-.207*t-1.327*t*t
}
export const doorCuts=[
  opening(-4.36,4.36,7.024,12.535,-3.2,3.2),
  opening(wicket.x-wicket.r,wicket.x+wicket.r,upperY-.003,upperY+wicket.rise,-3.995,-3.16),
  opening(.25,3.31,7.042,9.94,3.16,4.191),
  opening(.25,3.31,7.042,9.94,-4.19,-3.16)
]
for(const s of [-1,1])for(const z of [-2.28,0,2.28]){
  const left=s===1?4.3:-5.09,right=s===1?5.09:-4.3
  doorCuts.push(opening(left,right,z===0?7.042:7.36,9.48,z-.61,z+.61),
    opening(left,right,z===0&&s<0?10.042:10.22,12.18,z-.61,z+.61))
}
