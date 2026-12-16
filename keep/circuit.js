import plan from '../model/Landscape/Map/route.json' with {type:'json'}

export const {stops,landmarks,outlines,lap}=plan
const {route}=plan
const {sin,cos,floor,PI,min,max}=Math
export function wrap(s){return s-lap.distance*floor(s/lap.distance)}
export function ease(lo,hi,x){
  const a=min(1,max(0,(x-lo)/(hi-lo)))
  return a*a*(3-2*a)
}
// Level decks across the outlet and under the arch. All slopes are eased
// into the next terrace, including the join through the southern meadow.
const grades=[[0,28],[65,28],[306,17],[400,17],[718,40],[943,26],
  [1152,17],[1412,17],[1630,32],[1920,11],[1990,11],[2240,28],[2304,28]]
export function grade(s){
  s=wrap(s)
  let i=1
  while(grades[i][0]<s)i++
  const [a,y]=grades[i-1],[b,v]=grades[i]
  // Ease the first and last sixth of a climb, holding a steady grade in
  // between. The steepest pitch stays below the leg rig's 9% limit.
  const u=(s-a)/(b-a)
  const ramp=u<1/6?3*u*u:u>5/6?5/6-3*(1-u)**2:u-1/12
  return y+(v-y)*ramp*1.2
}

export function bridgeWeight(s){return ease(289,292,s)*(1-ease(416,419,s))}
export function deck(s){return .064*bridgeWeight(s)}

export function frame(distance){
  const s=wrap(distance),k=s/lap.sampleStep,i=floor(k),u=k-i
  const p=route[i],q=route[(i+1)%route.length]
  const angle=(90-p.bearing-u*((q.bearing-p.bearing+540)%360-180))*PI/180
  const x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u
  return {s,x,z,y:grade(s),angle,c:cos(angle),h:sin(angle)}
}

// Find a station on the polyline near a known address. Also works across 0.
export function project(x,z,around,span){
  let s=0,d=Infinity,side=0
  const i=floor(wrap(around)/2)
  for(let j=i-span;j<=i+span;j++){
    const a=route[(j+route.length)%route.length],b=route[(j+1+route.length)%route.length]
    const dx=b.x-a.x,dz=b.z-a.z,u=x-a.x,v=z-a.z
    const k=max(0,min(1,(u*dx+v*dz)/(dx*dx+dz*dz)))
    const r=(u-dx*k)**2+(v-dz*k)**2
    if(r<d){d=r;s=a.s+2*k;side=dx*v-dz*u}
  }
  return {s,d:Math.sqrt(d),side:Math.sign(side)}
}

// A shoe is planted relative to the rig at the midpoint of its own stance.
// Only the return stroke advances its station. Transform the anchor back
// into the moving ship frame for the original two-link knee solver.
export function foothold(base,delta,sx,sz,scale){
  const a=frame(base.s+delta)
  // The outer leg travels a longer arc in the switchbacks. Tuck in the
  // stance slightly to keep even a downhill swing within the 8.08 m linkage.
  const f=sx*9.76*scale,w=sz*6.9*scale
  const x=a.x+a.c*f+a.h*w,z=a.z-a.h*f+a.c*w
  const station=project(x,z,a.s,22).s
  const y=grade(station)+deck(station)
  return {station,x:((x-base.x)*base.c-(z-base.z)*base.h)/scale,
    z:((x-base.x)*base.h+(z-base.z)*base.c)/scale,
    y:(y-base.y)/scale,yaw:a.angle-base.angle}
}
export function makePath(){
  // A four-metre lookup gives a starting station for the exact projection.
  // The two sweeps propagate nearest sites across the floodplain grid.
  const w=257,dist=new Float32Array(w*w).fill(Infinity)
  const nearest=new Uint16Array(w*w)
  function consider(i,x,z,k){
    const p=route[k],d=(x-p.x)**2+(z-p.z)**2
    if(d<dist[i]){dist[i]=d;nearest[i]=k}
  }
  route.forEach(({x,z},k)=>{
    const u=Math.round(x/4),v=Math.round(z/4)
    consider((v+128)*w+u+128,u*4,v*4,k)
  })
  for(const step of [1,-1]){
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){
      const a=step===1?j*w+i:w*w-1-j*w-i
      const x=step*(i-128)*4,z=step*(j-128)*4
      if(i)consider(a,x,z,nearest[a-step])
      if(j)consider(a,x,z,nearest[a-w*step])
      if(i&&j)consider(a,x,z,nearest[a-step*(w+1)])
      if(i<w-1&&j)consider(a,x,z,nearest[a-step*(w-1)])
    }
  }
  const idx=x=>max(0,min(256,128+Math.round(x/4)))
  return (x,z)=>project(x,z,nearest[idx(z)*w+idx(x)]*2,7)
}
