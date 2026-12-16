// Metres in the hull frame. X runs from stern to bow, positive Z faces the mill.
// Wall segments, drawing outlines and the walk use the same chamfered footprints.
export const options=[
  {name:'High Arch',letter:'A',aft:-6.5,fore:13.5,depth:4.6,
   story:'The tall arch frames the clock. Cross the glass walk to the telescope or climb the aft spire to the cherry tree.'},
  {name:'Music Court',letter:'B',aft:-5.6,fore:11.6,depth:5.4,
   story:'A second crossing through the music salon leads to the helm. The observatory moves aft above the piano.'},
  {name:'Orchard Loop',letter:'C',aft:-8.3,fore:12.8,depth:8,
   story:'Both stairs reach the planted roof. Walk around the tree and down the other side. The telescope has its own projecting bay.'}
]
export const levels=[28.54,34.48,40.42,44.8,49.2]
export const roman=['IV','V','VI','VII','VIII']
export const names={aft:'Aft stair',fore:'Fore stair',entry:'Library stair',passage:'Chart landing',map:'Chart room',lab:'Alchemy',bath:'Bathhouse',salon:'Music salon',vault:'Curiosities',attic:'Secret attic',helm:'Captain’s bridge',bell:'Belfry',owl:'Owlery',walk:'Glass walk',sky:'Observatory',garden:'Roof garden',terrace:'Tea terrace',porch:'Lookout',arc:'Sky balcony'}
export function shape(x0,x1,z0,z1,clip=.45){
  const c=Math.min((x1-x0)/2-.05,(z1-z0)/2-.05,clip)
  return c<=0?[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]:
    [[x0+c,z0],[x1-c,z0],[x1,z0+c],[x1,z1-c],[x1-c,z1],[x0+c,z1],[x0,z1-c],[x0,z0+c]]
}
export function contains(r,x,z) {
  return r.points.every(([a,b],i)=>{
    const [c,d]=r.points[(i+1)%r.points.length]
    return (c-a)*(z-b)-(d-b)*(x-a)>=-1e-6
  })
}
export function layout(index){
  const opt=options[index],{aft:a,fore:f,depth}=opt,b=index===1,c=index===2,L=a+4,R=f-4
  const floors=levels.map((y,i)=>({i,y,h:levels[i+1]?levels[i+1]-y:3.65,rooms:[],doors:[],walls:[],blocks:[],fittings:[]}))
  let level
  function room(id,x0,x1,z0,z1,clip=.52,extra={}){
    const points=shape(x0,x1,z0,z1,clip),x=(x0+x1)/2,z=(z0+z1)/2
    const area=points.reduce((s,[u,v],j)=>{const [p,q]=points[(j+1)%points.length];return s+u*q-v*p},0)/2
    const r={id,title:names[id],x0,x1,z0,z1,x,z,w:x1-x0,d:z1-z0,points,area,...extra}
    level.rooms.push(r)
    return r
  }
  function join(axis,x,z,width=1.86){level.doors.push({axis,x,z,width})}
  const east=(x,z=0,width)=>join('x',x,z,width),south=(x,z,width)=>join('z',x,z,width)
  function tower(id,x){
    const obs=level.i===3&&!c&&id===(b?'aft':'fore')
    const r=room(id,x-4,x+4,-4,4,1.46,{tower:true,stair:true,obs})
    if(obs)r.title=names.sky
  }
  function pair(){tower('aft',a);tower('fore',f)}
  function bow(id,width,depth,shift=0){room(id,f+4,f+4+width,shift-depth/2,shift+depth/2,1.2);east(f+4)}
  function stern(id,width,d=7){room(id,a-4-width,a-4,-d/2,d/2,1.02);east(a-4)}
  function split(north,southName,w,d,attic=false){
    const edge=a-4-w
    room(north,edge,a-4,-d,0,.38)
    room(southName,edge-.34,a-4,0,d+.3,.38)
    east(a-4,-1.35,1.72);east(a-4,1.35,1.72)
    if(attic){room('attic',edge-5.4,edge,-d/2-2.8,-d/2+2.8,.79);east(edge,-d/2,1.64)}
  }
  level=floors[0]
  pair()
  room('passage',L,R,-2.7,.24,0)
  east(L,-1.16);east(R,-1.16)
  room('entry',.03,5.73,-10.75,-2.7,.86,{stair:true});south(2.88,-2.7,2.1)
  const mid=(L+R)/2
  room('map',mid-4.2,mid+4.2,.24,8.64,2.26);south(mid,.24,2.22)
  if(b)stern('bath',9,9)
  else stern('lab',8)
  if(c){bow('salon',8.9,9);room('bath',f-4.5,f+4.5,-13,-4,2.2);south(f,-4)}
  else if(b)bow('terrace',6.6,8)
  else {room('bath',f-4.5,f+4.5,-13,-4,2.2);south(f,-4)}
  level=floors[1]
  pair();split('vault',b?'lab':c?'owl':'salon',8.4,7,true)
  bow('helm',b?8:6.4,9)
  if(b){
    room('salon',L,R,-4.7,3.7,.6);east(L,1.6);east(R,1.6)
  }
  level=floors[2]
  pair()
  if(b||c){
    stern('bell',7.25,7.3)
    if(b)bow('owl',6.8,7.7)
    else bow('terrace',6.9,8.2)
  }else split('bell','owl',7.6,6.7)
  level=floors[3]
  pair();room('walk',L,R,-depth/2,depth/2,0);east(L,0,2.32);east(R,0,2.32)
  if(c)bow('sky',7.5,8)
  const end=b?a-4:c?f+11.5:f+4
  const p=b?-1:1,ox=b?a:c?f+7.75:f
  // A continuous horseshoe deck wraps the three exposed faces of the lantern.
  const outer=end+p*2.13,inner=ox-p*(c?3.75:4)
  room('arc',Math.min(end,outer),Math.max(end,outer),-4,4,.11,{open:true});east(end,0,2.2)
  for(const sign of [-1,1]){
    const id=sign<0?'lake':'mill'
    room(id,Math.min(inner,outer),Math.max(inner,outer),sign<0?-6.16:4,sign<0?-4:6.16,.11,{open:true,title:sign<0?'Lake balcony':'Mill balcony'})
    south((end+outer)/2,sign*4,1.88)
    south(ox,sign*4,1.9)
  }
  level=floors[4]
  if(!b)tower('aft',a)
  if(b||c)tower('fore',f)
  room('garden',L,R,-depth/2,depth/2,0,{open:true})
  if(!b)east(L);if(b||c)east(R)
  for(const floor of floors){edges(floor);furnish(floor,index)}
  return {...opt,index,floors,L,R,mid}
}

// Cut paired door openings from both rooms, even when the walls have different lengths.
function edges(floor){
  for(const r of floor.rooms)r.points.forEach(([x,z],i)=>{
    const [u,v]=r.points[(i+1)%r.points.length],len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    let cursor=0
    const part=(a,b,hole=false)=>{
      if(b-a<.001)return
      const x1=x+a*dx,z1=z+a*dz,x2=x+b*dx,z2=z+b*dz
      const mx=(x1+x2)/2,mz=(z1+z2)/2
      const shared=floor.rooms.some(o=>o!==r&&contains(o,mx+dz*.04,mz-dx*.04))
      floor.walls.push({r,x1,z1,x2,z2,mx,mz,dx,dz,len:b-a,hole,shared})
    }
    const cuts=[]
    for(const door of floor.doors){
      const {axis,width}=door
      if(axis==='x'?dx||Math.abs(x-door.x)>.0001:dz||Math.abs(z-door.z)>.0001)continue
      const t=(door.x-x)*dx+(door.z-z)*dz
      if(t<=0||t>=len)continue
      if(t-width/2<-.001||t+width/2>len+.001)throw Error('Narrow reveal in '+r.title)
      cuts.push([t-width/2,t+width/2])
    }
    for(const [a,b] of cuts.sort((a,b)=>a[0]-b[0])){part(cursor,a);part(a,b,true);cursor=b}
    part(cursor,len)
  })
}

function furnish(floor,index){
  for(const r of floor.rooms){
    const {id,w,d,x,z}=r
    function add(type,u,v,width,depth=width,circular=false){
      const f={type,x:x+u,z:z+v,w:width,d:depth,circular,r}
      floor.fittings.push(f);floor.blocks.push(f)
    }
    if(r.stair){
      add('stair',0,id==='entry'?-1.03:r.obs?-1.77:0, r.obs?2.94:3.25,undefined,true)
    }
    if(id==='map')add('map',0,0,3.76,2.8)
    if(id==='lab'){add('still',0,0,3.15,1.9);add('shelf',-.62,-d/2+.6,3.7,.76)}
    if(id==='bath'){add('bath',0,index===1?0:-.5,4.58,undefined,true);add('screen',index===1?2.98:1.92,index===1?1.25:3.21,index===1?.22:1.87,index===1?1.8:.22)}
    if(id==='vault'){add('globe',.25,-1,2.05,undefined,true);add('shelf',0,d/2-.54,4.43,.68)}
    if(id==='attic'){add('desk',-2.09,0,.77,3.2);add('chest',.34,-2.09,1.96,.83)}
    if(id==='helm'){add('wheel',.12,0,.99,3.12);add('chest',-.67,-3.62,2.35,.78)}
    if(id==='salon'){
      add('piano',-.96,-1.16,2.65,2.75);add('stool',-.96,.68,1.28,.54)
      add('sofa',w/2-1.43,index===0?2.2:-2.3,1.13,1.04)
    }
    if(id==='bell'){add('bell',-1,0,2.8,undefined,true);add('shelf',1.27,-d/2+.72,2.95,.81)}
    if(id==='owl'){add('owls',(index===1?1:-1)*(w/2-.83),0,1.03,3.76);add('desk',index===1?-.46:.25,d/2-.76,3.4,.94)}
    if(id==='walk'){add('bench',0,d/2-.6,3.27,.72);if(index===2)add('planter',-2,-2.87,3.25,.93)}
    if(id==='garden'){
      const k=index===1?-1:1
      add('tree',index===2?0:-w*.18*k,index===2?0:.59,index===2?3.03:2.24,undefined,true)
      add('bench',w*.28*k,d/2-.57,2.41,.72)
      add('planter',w*.27*k,-d/2+.35,2.55,.56)
    }
    if(id==='sky'||r.obs)add('scope',.62,1.52,1.96,undefined,true)
    if(id==='terrace'){add('bench',1,2.62,2.8,.77);add('globe',.52,-1.98,1.32,undefined,true)}
  }
}

export const roomAt=(floor,x,z)=>floor.rooms.find(r=>contains(r,x,z))
export function canStand(floor,x,z){
  if(!roomAt(floor,x,z))return false
  for(const f of floor.blocks){
    const dx=Math.abs(x-f.x),dz=Math.abs(z-f.z)
    if(f.circular?Math.hypot(dx,dz)<f.w*.5+.31:Math.hypot(Math.max(0,dx-f.w/2),Math.max(0,dz-f.d/2))<.31)return false
  }
  for(const s of floor.walls)if(!s.hole){
    const u=x-s.x1,v=z-s.z1,t=Math.min(s.len,Math.max(0,u*s.dx+v*s.dz))
    if((u-s.dx*t)**2+(v-s.dz*t)**2<.45**2)return false
  }
  return true
}

