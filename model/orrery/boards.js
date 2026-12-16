import * as T from 'three'
import {m} from '../../keep/studio.js'
import {decks} from './plan.js'

const hues=[0x865733,0x895839,0x966341,0x784d32,0x7e5231].map(hex=>new T.Color(hex))
function finish(name,roughness){
  const oak=m.oak.clone()
  oak.name=name
  oak.vertexColors=true
  oak.roughness=roughness
  oak.color.setHex(0xffffff)
  return oak
}
const wax=finish('Waxed oak',.57),polish=finish('Foot-polished oak',.37)
const exposed=new Set(['Cloud Garden','Stargazer’s Terrace','Kitchen Terrace','Rose Gallery','Clock Balcony'])

// Three rings give the open joint a dark shoulder and a thin worn bevel.
// The bench copies the buffers at each cut so the same jig serves every deck.
const plank=new T.BufferGeometry(),faces=[0,2,1,0,3,2,8,9,10,8,10,11]
for(let i=0;i<8;i++){
  const j=i%4===3?i-3:i+1
  faces.push(i,j,i+4,i+4,j,j+4)
}
plank.setIndex(faces)
for(const key of ['position','normal','uv','color']){
  const count=key==='uv'?2:3
  plank.setAttribute(key,new T.BufferAttribute(new Float32Array(12*count),count))
}
const {position,normal,uv,color}=plank.attributes
const [width,length]=wax.map.userData.span

function footfall(s,x,z){
  let distance=Math.min(s.x1-s.x0,s.z1-s.z0)>4?4:1.2
  for(const flight of decks){
    if(!flight.len)continue
    if(flight.h===s.h)distance=Math.min(distance,Math.hypot(flight.x-x,flight.z-z))
    if(flight.top===s.h)distance=Math.min(distance,Math.hypot(flight.X-x,flight.Z-z))
  }
  return Math.exp(-.24*distance*distance)
}

export function layPlank(b,s,x,z,w,d,cut){
  const sun=exposed.has(s.name),wear=footfall(s,x,z)
  const oak=hues[Math.floor(cut*hues.length)]
  const top=-.0019*cut,edge=Math.min(.004+.003*cut,w*.14,d*.14)
  const u=cut*9.17,v=x*1.28+z*.719
  for(let i=0;i<12;i++){
    const a=i%4<2?-1:1,c=i%4===0||i%4===3?-1:1
    const X=a*(w*.5-(i>=8?edge:0)),Z=c*(d*.5-(i>=8?edge:0))
    const y=i<4?-.06:i<8?top-.005:top
    position.setXYZ(i,X,y,Z)
    normal.setXYZ(i,i<8?a*.58:a*.027,i<4?-.57:i<8?.57:.999,i<8?c*.58:c*.027)
    uv.setXY(i,u+(w>d?Z:X)/width,v+((w>d?-X:Z)+y)/length)
    const shade=(i<4?.31:i<8?.71:1.02)+.14*wear
    const silver=sun?.031+.021*cut:0
    color.setXYZ(i,oak.r*shade,oak.g*shade+silver,oak.b*shade+silver)
  }
  b.put(wear>.48&&!sun?polish:wax,plank,x,s.h,z)
}
