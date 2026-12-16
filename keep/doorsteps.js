import {frame} from './circuit.js'

// The foundation, planting exclusion and worn earth all use the same
// doorway orientation. Local +z points down the steps into the meadow.
export function plot(s,d,turn){
  const p=frame(s),angle=p.angle+(d>0?Math.PI:0)+turn
  return {x:p.x+d*p.h,z:p.z+d*p.c,angle}
}
export const potter=[210,38,.27],dyer=[2012,-36,-.21]
const lanes=[potter,dyer].map(args=>{
  const {x,z,angle}=plot(...args)
  return {x,z,c:Math.cos(angle),h:Math.sin(angle)}
})

// Filter after planting so remote flowers and boulders retain their seeds.
export function onFootpath(x,z){
  const lane=x>0?lanes[0]:lanes[1],dx=x-lane.x,dz=z-lane.z
  if(Math.abs(dx)>42||Math.abs(dz)>42)return false
  const t=dx*lane.h+dz*lane.c
  if(t<2||t>40)return false
  const side=dx*lane.c-dz*lane.h
  const bend=Math.min(1,Math.max(0,(t-6)*.14))
  return Math.abs(side+bend*1.23*Math.sin(.31*t))<1.59-.62*bend
}

const pose=lane=>'vec4('+[lane.x,lane.z,lane.c,lane.h].map(n=>n.toFixed(7)).join(',')+')'
export const footpaths=`
  float laneWear(vec2 site,float patchNoise,float grit){
    vec4 pose=site.x>0.?${pose(lanes[0])}:${pose(lanes[1])};
    vec2 delta=site-pose.xy;
    if(max(abs(delta.x),abs(delta.y))>42.)return 0.;
    float t=dot(delta,pose.wz);
    float side=dot(delta,vec2(pose.z,-pose.w));
    if(t<2.||t>40.||abs(side)>4.)return 0.;
    float bend=clamp((t-6.)*.14,0.,1.);
    float edge=abs(side+bend*1.23*sin(.31*t))+.62*bend+.74*(patchNoise-.5)+.52*(grit-.5);
    return (1.-smoothstep(.97,1.99,edge))*smoothstep(2.,3.8,t)*(1.-smoothstep(36.,40.,t));
  }
`
