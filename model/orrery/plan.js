// Metres in a single coordinate system. Both the treads and the walk surface
// come from these endpoints, including the closing flight in each wing.
export const decks=[], obstacles=[]
export function room(name,h,x0,x1,z0,z1){
  decks.push({name,h,x0,x1,z0,z1,at:()=>h})
}
export function stair(name,h,top,x,z,X,Z,w,n=16){
  const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
  decks.push({name,h,top,x,z,X,Z,w,n,len,dx,dz,
    x0:Math.min(x,X)-(dz?w/2:0),x1:Math.max(x,X)+(dz?w/2:0),
    z0:Math.min(z,Z)-(dx?w/2:0),z1:Math.max(z,Z)+(dx?w/2:0),
    at:(u,v)=>h+(top-h)*((u-x)*dx+(v-z)*dz)/(len*len)})
}
export function block(x,y,z,w,d,angle=0,H=2.25){
  obstacles.push({x,y,z,w:w/2,d:d/2,c:Math.cos(angle),s:Math.sin(angle),H})
}
export const a=8.45/3,b=a*2,c=8.45,d=11.16,e=13.87,f=16.58,g=19.29,k=22,l=24.2,r=26.4
room('Astrological Hall',0,-6,10,-8,8)
room('The Library',0,-14.88,-6,-3,7)
// Fit Rowan’s clipped-corner porch against the middle library bay.
export const porch={x:-14.88+4.84*1.32,z:2,sx:1.32,sy:1.5,sz:1.5}
const {x:ox,z:oz,sx,sz}=porch
const end=ox-11.05*sx
room('Sunset Porch',0,end,-14.88,oz-2.94*sz,oz+2.94*sz)
for(const j of [-1,1]){
  const wall=oz+j*2.94*sz
  const dx=1.44*sx,dz=1.44*sz
  block(end+dx/2,0,wall-j*dz/2,Math.hypot(dx,dz),.21,-j*Math.atan2(dz,dx))
  block(-14.88,0,oz+j*3.12,.45,3.85)
}
block(end,0,oz,.23,4.56)
room('Curiosity Vault',0,10,21,-4,7)
export const loft=3.43
stair('Cabinet Stair',0,loft,11.05,-2.28,11.05,2.08,1.62,19)
room('Sleeping Loft',loft,10,21,2.08,7)
block(11.05,0,1.41,1.56,1.31,0,.54)
stair('Meridian Stair',0,a,-2.55,2.65,-2.55,-1.7,3)
room('Window Seat',a,-6,-1.05,-8,-1.7)
stair('Meridian Stair',a,b,-1.05,-5.15,3.3,-5.15,2.4)
room('Chart Landing',b,3.3,10,-8,-3.12)
room('Chart Landing',b,5.5,10,-11,-8)
stair('The North Light',b,c,5.5,-9.5,1.15,-9.5,3)
room('North Gallery',c,-6,1.15,-11,-8)
room('North Gallery',c,-6,10,-14,-11)
for(const west of [true,false]){
  const inner=west?-8.05:12.05,outer=west?-16.9:20.4
  const x0=west?-19:10,x1=west?-6:22.5
  const left=west?-10:10,right=west?-6:14,lo=west?-19:18.35,hi=west?-14.35:22.5
  const up=west?-10:14,end=west?-14.35:18.35
  const name=west?'Music Salon':'Alchemy Studio'
  room(name,c,x0,x1,-14,6)
  stair(west?'Minstrel Stair':'Apothecary Stair',c,d,inner,-6,inner,-1.65,2.28)
  room(west?'Listening Bay':'The Herbarium',d,left,right,-1.65,6)
  stair(west?'Organ Loft':'The Herbarium',d,e,up,2.45,end,2.45,2.3)
  room(west?'Organ Loft':'Navigation Deck',e,lo,hi,-1.65,6)
  stair(west?'Choir Stair':'The Zenith Stair',e,f,outer,-1.65,outer,-6,2.32)
  room(west?'The Choir':'Lens Gallery',f,lo,hi,-11.8,-6)
  stair(west?'The Choir':'Lens Gallery',f,g,end,-8,up,-8,2.35)
  room(west?'The Sounding Board':'Star Atlas',g,left,right,-11.8,-6)
  stair(west?'Spire Stair':'The Zenith Stair',g,k,inner,-6,inner,-1.65,2.28)
}
room('Celestial Baths',c,22.5,32,-14,-5)
room('Owlery',e,-27,-19,-2,6)
room('The Helm',e,22.5,31,-3,6)
room('West Lantern',k,-10.35,-6,-1.65,6)
room('Rose Gallery',k,-19,-6,6,8.95)
room('Glass Promenade',k,-6,10,-1.65,6)
room('Observatory',k,10,22.5,-1.65,6)
room('Stargazer’s Terrace',k,10,22.5,6,8.45)
stair('Garden Stair',k,l,-10.35,-.23,-13.95,-.23,2.25,13)
room('The Potting Shed',l,-19,-13.95,-1.65,6)
stair('Garden Stair',l,r,-13.95,3.9,-10.35,3.9,2.25,13)
room('Garden Gate',r,-10.35,-6,2.5,6)
room('Cloud Garden',r,-6,10,-1.65,6)

// Two flights turn below the star clock. Four compact return flights
// straddle the engine drum. No lift, pivot, camera rail or teleport.
export const dining=-6,core=-17.65
export const cuts=[[7.14,8.96,-2.15,2.49],[5.68,8.96,-4.02,-2.15]]
const firstBelow=decks.length
stair('Supper Stair',dining,-3,1.79,-3.06,6.43,-3.06,1.82,17)
room('Supper Landing',-3,6.43,8.96,-4.02,-2.15)
stair('Supper Stair',-3,0,8.05,-2.15,8.05,2.49,1.82,17)
for(let i=0;i<4;i++){
  const odd=i%2,y=core+i*2.9125,x=odd?-5.61:-7.09
  stair('Engine Stair',y,y+2.9125,x,odd?-4.96:-.64,x,odd?-.64:-4.96,1.48,17)
  if(i===0||odd)room('Engine Landing',y,-7.83,-4.87,i===0?-.64:-6.42,i===0?.86:-4.96)
  else room('Engine Landing',y,-7.83,-4.87,-.64,.86)
}
export const lowerDecks=decks.slice(firstBelow)
room('Supper Room',dining,-.84,8.34,-6.04,6.04)
room('Kitchen & Stores',dining,-8.36,-.84,-6.04,6.04)
room('Clock Balcony',dining,2.29,4.83,6.04,8.84)
room('Clock Balcony',dining,.47,6.65,8.84,10.66)
room('Kitchen Terrace',dining,-10.5,-8.36,-.79,.79)
room('Kitchen Terrace',dining,-14.45,-10.5,-6.76,8.9)
room('Glasshouse',dining,8.34,10.86,-.79,.79)
room('Glasshouse',dining,10.86,17.38,-3.93,3.93)
room('Pilot’s Deck',dining,17.38,19.55,-.79,.79)
room('Pilot’s Deck',dining,19.55,23.3,-3.1,3.1)
room('Crystal Chamber',core,-5.18,5.18,-5.18,5.18)
function inOpening(s,x,z){
  if(s.opening)return s.opening(x,z)
  if(s.name==='Astrological Hall')return cuts.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
  if(s.name==='Kitchen & Stores')return x>-7.83&&x< -4.87&&z<-.64
  if(s.name==='Crystal Chamber')return Math.hypot(x,z)<2.98||Math.hypot(x,z)>5.03
  if(s.name==='Glasshouse'&&s.x0===10.86)return Math.abs(z)>.79&&Math.hypot(x-14.16,z)>3.94
  if(s.name==='Pilot’s Deck'&&x>19.56){const t=(x/2-9.04)/2.72;return Math.abs(z)>3.294-.414*t-2.654*t*t}
  if(s.name==='Clock Balcony'&&z>8.84)return ((x-3.56)/3.39)**2+((z-8.4)/2.47)**2>1
  return false
}
block(21.88,dining,0,.61,1.18)
for(const [z0,z1] of [[-6.1,-1.74],[1.71,3.21],[4.73,6.09]])block(-.84,dining,(z0+z1)/2,.36,z1-z0,0,5)
for(const [x,z,w,D] of [[8.96,-.77,.17,6.4],[7.14,.21,.17,4.57],[6.41,-2.15,1.46,.16],[5.68,-3.05,.15,1.86],[7.32,-4.02,3.3,.15]]){
  block(x,0,z,w,D,0,1.22)
}
// Keep a reference to just the four well edges and centre divider.
const wellStart=obstacles.length
for(const [x,z,w,D] of [[-7.83,-3.32,.12,5.49],[-4.87,-3.48,.12,5.66],[-6.35,-6.32,3.04,.17],[-7.09,-.64,1.48,.12]]){
  block(x,dining,z,w,D,0,1.22)
}
block(-6.35,core,-2.81,.09,4.23,0,11.44)
const wellObstacles=obstacles.slice(wellStart)
export function replaceEngineStairs(shaft,path){
  for(const s of lowerDecks.slice())if(s.name.startsWith('Engine ')){
    for(const list of [decks,lowerDecks])list.splice(list.indexOf(s),1)
  }
  for(const o of wellObstacles)obstacles.splice(obstacles.indexOf(o),1)
  for(const deck of decks)if(deck.name==='Kitchen & Stores'||deck.name==='Crystal Chamber'){
    const inside=(x,z)=>shaft.hole(x,z)
    deck.opening=deck.h===core?(x,z)=>inside(x,z)||Math.hypot(x,z)<2.98||Math.hypot(x,z)>5.03:inside
  }
  decks.push(...shaft.floors)
  const from=route.indexOf(descent[0]),to=route.lastIndexOf(descent[0])
  descent.splice(4,descent.length-4,...path)
  route.splice(from,to-from+1,...descent,...engineLoop,...descent.toReversed())
}
block(5.59,dining,-3.06,2.71,2.07,0,.12)
block(7.68,dining,-3.16,2.41,2.12,0,1.57)

// Walls meeting a continuous walkable surface have an explicit door cut.
export function partition(x,z0,z1,y,low,high,H=6){
  for(const [p,q] of [[z0,low],[high,z1]])if(q>p)block(x,y,(p+q)/2,.3,q-p,0,H)
}
partition(-6,-8,8,0,2.78,5.7)
partition(10,-8,8,0,4.25,6.96)
partition(-6,-14,6,c,-13.8,-11.1)
partition(10,-14,6,c,-13.8,-11.1)
partition(22.5,-14,-5,c,-12,-9,5)
partition(-19,-2,6,e,.9,3.95)
partition(22.5,-3,6,e,.9,3.95)
partition(-6,-1.65,6,k,.7,3.7,4.1)
partition(10,-1.65,6,k,.7,3.7,4.1)
partition(-6,2.5,6,r,2.72,5.5)
block(-6.03,k,9.24,3.93,3.49,0,4.21)
for(const [p,q] of [[-6,6],[9.3,10]]) block((p+q)/2,b,-8,q-p,.32,0,4)
for(const [p,q] of [[10,11.1],[14.1,18.4],[21.4,22.5]]) block((p+q)/2,k,6,q-p,.3,0,5)
// Solid joinery below the first two lower flights. No head clipping under steps.
block(-2.55,0,-4.87,6.7,6.34)
block(1.13,0,-5.15,4.35,2.4)
for(const x of [-8,12])block(x,c,2.19,3.9,7.62)
const inside=(s,x,z)=>x>=s.x0-1e-6&&x<=s.x1+1e-6&&z>=s.z0-1e-6&&z<=s.z1+1e-6
export function surface(x,z,y,tolerance=.16){
  let best=null,delta=tolerance
  for(const s of decks)if(inside(s,x,z)&&(!s.contains||s.contains(x,z))&&!inOpening(s,x,z)){
    const dy=Math.abs(s.at(x,z)-y)
    if(s.len && dy<tolerance)return s
    if(dy<delta){delta=dy;best=s}
  }
  return best
}
const radius=.275
export function stand(x,z,y){
  const s=surface(x,z,y)
  if(!s)return
  const h=s.at(x,z)
  for(const q of obstacles){
    if(h>q.y+q.H||h+1.79<q.y)continue
    const u=x-q.x,v=z-q.z
    const du=Math.max(0,Math.abs(q.c*u-q.s*v)-q.w),dv=Math.max(0,Math.abs(q.s*u+q.c*v)-q.d)
    if(du*du+dv*dv<radius*radius)return
  }
  for(const [dx,dz] of [[radius,0],[-radius,0],[0,radius],[0,-radius]])
    if(!surface(x+dx,z+dz,h,.26))return
  for(const q of decks)if(q.len&&inside(q,x,z)&&h<q.at(x,z)-.21&&h>q.at(x,z)-2.15)return
  return {x,z,y:h,name:s.name}
}
export function move(p,dx,dz){
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06))
  for(let j=0;j<n;j++){
    p=stand(p.x+dx/n,p.z,p.y)||p
    p=stand(p.x,p.z+dz/n,p.y)||p
  }
  return p
}
// A guided walk uses exactly the same collision and stair follower as free walk.
export const descent=[[8.05,4.13],[8.05,-3.06],[.32,-3.06],[.32,0],[-5.61,0],
  [-5.61,-5.72],[-7.09,-5.72],[-7.09,.1],[-5.61,.1],
  [-5.61,-5.72],[-7.09,-5.72],[-7.09,.1],[-3.91,.1]]
export const engineLoop=Array.from({length:49},(_,i)=>[-4.06*Math.cos(i*Math.PI/24),4.06*Math.sin(i*Math.PI/24)])
const stairsFromHall=[[0,6.7],[8.05,5.65],...descent]
export const route=[
  [0,6.7],[-2.55,3.91],[-2.55,-5.15],[4.05,-5.15],[4.45,-6.72],[7.56,-6.72],[7.56,-9.5],
  [0,-9.5],[0,-12.48],[-8.05,-12.48],[-8.05,2.45],[-16.9,2.45],[-16.9,-8],[-8.05,-8],[-8.05,2.18],
  [-8.35,-.23],[-16,-.23],[-16,3.9],[-4,3.9],[2,4.36],[6.7,3.82],[2,4.36],[-4,3.9],[-16,3.9],[-16,-.23],
  [-8.35,-.23],[-8.05,2.18],[12.05,2.18],[12.05,-8],[20.4,-8],[20.4,2.45],[12.05,2.45],
  [12.05,-12.48],[0,-12.48],[0,-9.5],[7.56,-9.5],[7.56,-6.72],[4.45,-6.72],[4.05,-5.15],[-2.55,-5.15],[-2.55,3.91],
  ...stairsFromHall,...engineLoop,...stairsFromHall.toReversed()
]
export function checkRoute(path=route){
  let p=stand(...path[0],0)
  for(const [x,z] of path){
    p=move(p,x-p.x,z-p.z)
    if(Math.hypot(p.x-x,p.z-z)>.01)throw Error('Blocked on approach to '+x+','+z+' at '+JSON.stringify(p))
  }
  return p
}
