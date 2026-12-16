import {skyY,upperY,shaft,spiral} from './plan.js'
import {cloudLayout} from './cloud-suites.js'

// Three stacked galleries share one flight line, one lift and real thresholds.
// The chart table, still and spring are islands with a continuous aisle on all sides.
export const chartY=14.27,stillY=17.24,wingZ=-7.38,landingZ=wingZ+2.17
export const highStair={x:shaft.x,z:wingZ-3.35,levels:[chartY,stillY,skyY],axis:0}
// The lower flight turns one and a half times, so its two doors face
// opposite ways. The next flight returns to that same side of the gallery.
export const watchStair={...shaft,levels:[upperY,chartY,stillY],angles:[0,3*Math.PI,5*Math.PI]}
export const galleryPlans={
  music:[-3.26,chartY,2.5,'Music Salon','Through the arch to the living map'],
  maproom:[1.44,chartY,2.2,'Cartographer’s Chamber','Music to port · Baths to the right · Spiral stair behind the map'],
  bath:[6.14,chartY,2.5,'Celestial Bathhouse','Through the arch to the living map'],
  attic:[-7.39,stillY,1.63,'Secret Attic','Follow the light back through the bookcase'],
  vault:[-3.26,stillY,2.5,'Curiosity Vault','The books at the far end stir when you approach'],
  alchemy:[1.44,stillY,2.2,'Alchemist’s Workshop','Vault to the left · Bridge to the right · Stairs to the garden'],
  bridge:[6.14,stillY,2.5,'Captain’s Bridge','The brass binnacle follows the lake circuit'],
  belfry:[-3.26,skyY,2.5,'Clockwork Belfry','The clock train drives the hour bell'],
  clouds:[1.44,skyY,2.2,'Cloud Garden','Belfry and owlery · Cross the short bridge to the observatory'],
  owlery:[6.14,skyY,2.5,'Owlery','Look past the roost for the flight deck']
}

const local={
  ...cloudLayout,
  maproom:{furniture:[[0,0,1.88,1.4],[-1.44,-1.82,.8,.39],[1.5,1.76,.91,.46]],
    view:[-.59,1.69,-.34,-.185]},
  alchemy:{furniture:[[0,0,1.76,.96],[-1.48,-1.8,1.08,.47],[1.45,-1.81,1.09,.47],[1.46,1.84,1.03,.44]],view:[.65,1.59,.39,-.062]},
  bridge:{furniture:[[1.06,0,.48,1.49],[1.34,-1.42,.62,.72],[1.34,1.42,.62,.72],[-1.4,1.73,1.18,.47]],view:[-.67,.45,-1.32,-.025]},
  attic:{furniture:[[-1.03,-.05,.62,2.21],[.42,1.6,1.31,.62],[-.05,-1.53,.94,.52]],view:[1.14,.37,1.25,-.055]},
  belfry:{furniture:[[-1.35,0,1.25,3.16],[.36,-1.56,1.38,.65],[.54,1.58,1.22,.62]],view:[1.69,.63,1.33,.156]},
  clouds:{furniture:[[0,0,1.17,1.17],[-1.55,-1.47,.72,.84],[1.55,1.47,.72,.84],[-1.61,1.44,.93,.53],[1.61,-1.44,.93,.53]],view:[-.64,1.8,-.3,.018]},
  owlery:{furniture:[[-.55,-1.78,2.93,.57],[-1.27,1.72,1.52,.67],[.53,1.42,.61,.65],[.67,-.81,.71,.38]],view:[-1.89,.55,-1.08,.112]}
}
export const wingRooms=Object.entries(galleryPlans).map(([id,[x,y,w,title,hint]])=>{
  const {furniture,view:[u,v,a,p]}=local[id]
  return {id,x,y,w,title,hint,furniture,place:[title,hint,x+u,wingZ+v,y,a,p]}
})
export const wingPlaces=Object.fromEntries(wingRooms.map(r=>[r.id,r.place]))
wingPlaces.turret=['Wind Stair','The blue runner links the three high galleries',shaft.x,highStair.z+.71,chartY,-.887,.053]

wingPlaces.watch=['Library Stair','Follow the blue runner up to the map and alchemy lab',shaft.x,shaft.z+.712,upperY,-.887,.053]

const {abs,hypot}=Math
export const inWatch=(x,z,y)=>y>=upperY&&y<=stillY&&hypot(x-shaft.x,z-shaft.z)<1.195
export function watchHeight(x,z,y){
  const u=x-shaft.x,v=z-shaft.z,r=hypot(u,v)
  if(r<.422)return null
  if(r>.87){
    const opening=v>0?y===upperY:y===chartY||y===stillY
    return opening&&abs(u)<.399?y:null
  }
  const theta=Math.atan2(u,v),{angles,levels}=watchStair
  for(let j=0;j<levels.length-1;j++){
    const start=angles[j],end=angles[j+1]
    for(let rev=0;rev<=3;rev++){
      const a=theta+2*Math.PI*rev
      if(a<start-spiral.half||a>end+spiral.half)continue
      if(j===0&&a<-.441||j===1&&a>end+.441)continue
      const t=Math.min(1,Math.max(0,(a-start-spiral.half)/(end-start-2*spiral.half)))
      const h=t===1?levels[j+1]:levels[j]+(levels[j+1]-levels[j])*t
      if(abs(h-y)<.146)return h
    }
  }
  return null
}
export const inHighStair=(x,z)=>hypot(x-shaft.x,z-highStair.z)<1.19
export const onHighDeck=y=>highStair.levels.includes(y)
export const onLink=(x,z,y)=>onHighDeck(y)&&abs(x-shaft.x)<.412&&
  z>=landingZ-.33&&z<=(y===skyY?-3.41:shaft.z-1.13)

export function roomHere(x,z,y){
  if(inWatch(x,z,y))return 'watch'
  if(inHighStair(x,z))return 'turret'
  if(z<landingZ+.02&&onHighDeck(y))
    return wingRooms.find(r=>r.y===y&&abs(x-r.x)<=r.w+.00001)?.id
  if(y===chartY||y===stillY)return y===chartY?'maproom':'alchemy'
}
export function walkWing(x,z,y,occupied){
  const u=x-shaft.x,v=z-highStair.z
  if(inHighStair(x,z)){
    const r=hypot(u,v),a=(Math.atan2(u,v)+2*Math.PI)%(2*Math.PI)
    if(r<.42||r>.87&&(v<0||abs(u)>.408))return null
    if(r>.87)return onHighDeck(y)?y:null
    const t=Math.min(1,Math.max(0,(a-spiral.half)/(2*Math.PI-2*spiral.half)))
    for(let j=0;j<2;j++){
      const h=t===1?highStair.levels[j+1]:highStair.levels[j]+t*2.97
      if(abs(h-y)<.145)return h
    }
    if(y===skyY&&a<=spiral.half&&a<.443)return y
    if(y===chartY&&a>2*Math.PI-.443)return y
    return null
  }
  if(onLink(x,z,y))return y
  const localZ=z-wingZ,d=abs(localZ)
  if(localZ< -1.91&&v>0&&abs(u)<.403&&onHighDeck(y))return y
  if(d>1.91)return null
  const space=wingRooms.find(r=>r.y===y&&abs(x-r.x)<=r.w+.00001)
  if(!space)return null
  const dx=x-space.x,edge=space.w-abs(dx)
  if(edge<.253){
    if(d>.426||!wingRooms.some(r=>r!==space&&r.y===y&&abs(r.x-space.x-Math.sign(dx)*(space.w+r.w))<.001))return null
  }
  if(d>1.49+edge)return null
  return occupied(dx,localZ,space.furniture)?null:y
}
