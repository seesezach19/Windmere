import {stairTower} from '../../keep/stairtower.js'
import {mainY,spiral,upperY} from '../../keep/plan.js'
import {stairBore} from '../../keep/apertures.js'
import {replaceEngineStairs,engineLoop} from '../orrery/plan.js'

const {sin,cos,atan2,hypot,PI}=Math,tau=PI*2
const X=2*spiral.x,Z=2*spiral.z,R=2*spiral.r,A=spiral.axis,B=spiral.half
const levels=spiral.levels.slice(0,3)
const heights=levels.map(h=>2*(h-upperY))
const floors=[]
const polar=(x,z)=>[(atan2(x-X,z-Z)-A+tau)%tau,hypot(x-X,z-Z)]
const point=(a,r=1.31)=>[X+r*sin(A+a),Z+r*cos(A+a)]
const bounds={x0:X-R,x1:X+R,z0:Z-R,z1:Z+R,customFloor:true}
for(const [i,h] of heights.entries()){
  floors.push({...bounds,name:'Engine Landing',h,at:()=>h,contains(x,z){
    const [a,r]=polar(x,z)
    return r>=.55&&r<=(i===1?1.94:R)&&(a<=B||a>=tau-B)
  }})
  if(i===0)continue
  const lo=heights[i-1]
  floors.push({...bounds,name:'Engine Stair',winder:true,h:lo,top:h,
    contains(x,z){
      const [a,r]=polar(x,z)
      return r>=.55&&r<=1.93&&a>=B&&a<=tau-B
    },
    at:(x,z)=>lo+(h-lo)*(polar(x,z)[0]-B)/(tau-2*B)})
}

export const shaft={
  bore:stairBore({...spiral,levels}),build:hull=>stairTower(hull,mainY),
  hole:(x,z)=>hypot(x-X,z-Z)<=R,floors
}
export const stairStop=[...point(-.25),heights[2],-A+.49-PI/2,-.82]
export function fitSpiral(){
  const curve=Array.from({length:81},(_,i)=>point(-i*tau/40))
  const path=[[-3.06,0],point(0,2.83),...curve,point(0,2.76)]
  // Leave a shoulder's width outside the barrel at the closest pass.
  for(const p of engineLoop){
    const f=3.88/4.06
    p[0]*=f;p[1]*=f
  }
  path.push([engineLoop[0][0],0])
  replaceEngineStairs(shaft,path)
}
