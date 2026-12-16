export const floorHeight=4.86
export const wallRadius=4.2
export const stepAngle=Math.PI/6
export const halfBay=wallRadius*Math.tan(stepAngle/2)
export const stair={x:2.42,z:4.96,halfWidth:.795,count:29}
export const writingDesk={x:-.42,z:-.72,angle:.39}
export const bays=Array.from({length:12},(_,index)=>{
  const angle=index*stepAngle
  const kind=index===5?'entry':[0,1,2,9].includes(index)?'window':'shelves'
  return {index,angle,kind,x:-wallRadius*Math.sin(angle),z:-wallRadius*Math.cos(angle)}
})

function local(x,z,{x:cx,z:cz,angle}){
  const c=Math.cos(angle),s=Math.sin(angle)
  return [(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
}

export function libraryClear(x,z){
  const [across,depth]=local(x,z,bays[5])
  // The angled doorway cuts across the planes of the two adjoining shelves.
  // Keep the landing connected to its actual reveal instead of extending
  // those shelf planes through the passage.
  if(depth<-.34)return Math.abs(x+stair.x)<.58
  if(depth<-.06&&Math.abs(x+stair.x)>=.58)return false
  if(depth<.24)return Math.abs(across)<.617
  for(const bay of bays){
    if(bay.kind==='entry')continue
    const [u,v]=local(x,z,bay)
    if(v<.24)return false
    if(Math.abs(u)<1.145&&v<(bay.kind==='window'?.38:.685))return false
    if(bay.index===10&&Math.abs(u-.35)<.54&&v<1.19)return false
  }
  const [u,v]=local(x,z,writingDesk)
  if(Math.abs(u)<1.225&&Math.abs(v)<.67)return false
  if(Math.abs(u)<.48&&Math.abs(v-.85)<.49)return false
  if(Math.hypot(x+2.9,z+1.49)<.78||Math.hypot(x+3.18,z+.49)<.49)return false
  return true
}

export function floorAt({x,z,upstairs}){
  if(z<stair.z)return upstairs?floorHeight:0
  return floorHeight*Math.atan2(z-stair.z,x)/Math.PI
}
