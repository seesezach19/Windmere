import {libraryClear,stair} from './towerPlan.js'

// Coordinates are local to the room, with +X along the castle's path.
export const views={
  room:[1.86,2.53,.56,-.033],
  balcony:[0,-6.04,0,.028],
  fire:[-1.36,-1.44,1.524,-.225],
  window:[-.48,-3.28,.46,-.14],
  back:[1.03,-3.48,3.24,-.125],
  desk:[.87,-.715,-1.2,-.18],
  library:[-2.26,1.98,-.527,.049,true],
  stacks:[.49,3.265,.234,.095,true],
  stairs:[2.42,.953,Math.PI,.124]
}

export function navigation(obstacles,windows=[]){
  const playerRadius=.204
  const bounds=[...obstacles,
    [-4.6,.075,-4.27,-3.86],[2.34,4.6,-4.27,-3.86],
    [-4.6,-4.39,-6.5,4],[4.39,4.6,-6.5,4],[-4.6,stair.x-stair.halfWidth,3.925,5],[stair.x+stair.halfWidth,4.6,3.925,5],
    [-4.6,4.6,-6.6,-6.34]]
  function free(x,z,upstairs=false){
    if(z>=stair.z)return Math.abs(Math.hypot(x,z-stair.z)-stair.x)<stair.halfWidth-playerRadius
    if(upstairs)return libraryClear(x,z)
    if(z>3.93)return Math.abs(x-stair.x)<stair.halfWidth-playerRadius
    for(const [a,b,c,d] of bounds){
      const dx=Math.max(a-x,0,x-b)
      const dz=Math.max(c-z,0,z-d)
      if(dx*dx+dz*dz<playerRadius**2)return false
    }
    if(z<-4)for(const win of windows){
      if(!win.front)continue
      for(const {pivot,sign} of win.panes){
        const dx=x-pivot.position.x,dz=z-(pivot.position.z-4)
        const c=Math.cos(pivot.rotation.y),s=Math.sin(pivot.rotation.y)
        const along=Math.min(win.r-.036,Math.max(0,sign*(-c*dx+s*dz)))
        if(Math.hypot(dx+sign*c*along,dz-sign*s*along)<playerRadius+.04)return false
      }
    }
    return true
  }
  function walk(pos,dx,dz){
    const parts=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.065))
    for(let i=0;i<parts;i++){
      if(free(pos.x+dx/parts,pos.z,pos.upstairs))pos.x+=dx/parts
      const next=pos.z+dz/parts
      const upper=pos.z>=stair.z?pos.x<0:pos.upstairs
      if(free(pos.x,next,upper)){
        pos.z=next
        pos.upstairs=upper
      }
    }
  }
  // Transport the player's heading along the stair. Walk remains an ordinary
  // world-space sweep for floor plans and approaching either end of the arcade.
  function travel(pos,yaw,forward,side){
    const dx=side*Math.cos(yaw)-forward*Math.sin(yaw)
    const dz=-forward*Math.cos(yaw)-side*Math.sin(yaw)
    if(pos.z<stair.z&&pos.z+dz<stair.z){
      walk(pos,dx,dz)
      return 0
    }
    const start=Math.atan2(Math.max(0,pos.z-stair.z),pos.x)
    if(pos.z>=stair.z&&pos.z+dz>=stair.z){
      const c=Math.cos(start),s=Math.sin(start)
      const r=Math.hypot(pos.x,pos.z-stair.z)
      const limit=stair.halfWidth-playerRadius-.015
      const radius=Math.min(stair.x+limit,Math.max(stair.x-limit,r+c*dx+s*dz))
      const a=Math.min(Math.PI,Math.max(0,start+(c*dz-s*dx)/r))
      pos.x=radius*Math.cos(a)
      pos.z=stair.z+radius*Math.sin(a)
      pos.upstairs=pos.x<0
    }else walk(pos,dx,dz)
    const end=Math.atan2(Math.max(0,pos.z-stair.z),pos.x)
    return start-end
  }
  return {free,walk,travel}
}
