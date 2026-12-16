import {MathUtils} from 'three'
import {porch} from '../model/orrery/plan.js'
import {stand,move,route,stops} from '../model/collected/layout.js'
import {seats} from './plan.js'
import {pianoSeat} from './grand-piano.js'
import {hallHeight} from './orrery.js'
import {walkingPace,tourPace} from './pace.js'
const {atan2,hypot,sin,cos,exp}=Math
const ids=['hall','window','charts','library','vault','north','music','owlery','bridge','clouds',
  'observatory','lookout','watch','alchemy','bath','rose','gallery','supper','kitchen','laboratory',
  'helm','chamber','balcony','garden','stairs','engine','quarters','fire',
  'foyer','stillroom','orchardsteps','atlas','glassworks','lens','lantern']
const levels=['III','III','III','III','III','IV','IV','V','VI','VII','VI','VI','V','IV','IV','VI','III','II','II','II','II','I','II','II','III','II','III','III',
  'IV','IV','VII','VI','VI','V','V']
const hints=[
  'Climb toward the windows · Descend beneath the clock',
  'Up to the charts · Down to the hall','Stairs beyond the chart desk',
  'Through the shelves to the Sunset Porch','Take the stair by the books to the sleeping loft',
  'Opera west · Climb east to alchemy','Foyer to the north · Stairs to the organ loft','Return through the arch to the organ loft',
  'Observatory east · Garden stairs west','Garden stair at the west end',
  'Step through either arch to the terrace','Through the arches to the observatory',
  'Return through the arch to the navigation deck','Baths through the side arch · Climb to the herbarium',
  'Return through the arch to the studio','West lantern and garden stairs at the far end',
  'Return through the library arch','Glasshouse east · Kitchen west · Stairs to the hall',
  'Follow the blue runner down to the crystal','Walk around the bench to the pilot’s deck',
  'Return through the glasshouse','Loop around the crystal · Take the stairs to the kitchen',
  'Through the clock arch to supper','Return through the arch to the kitchen',
  'Down to supper · Up to the hall','Kitchen above · Crystal chamber below',
  'Take the stairs back to the vault','Through the shelves to the Sunset Porch',
  'Through the arch to the Music Salon','Alchemy east · Down to the North Gallery',
  'Follow the steps down to the garden gate','Up to the glassworks · Down to the lenses',
  'Return by the kiln stair to the Star Atlas','Down to the lantern · Up to the Star Atlas',
  'Take the stairs back to the Lens Gallery'
]
export const places=Object.fromEntries(stops.map(([name,...pose],i)=>[ids[i],[name,hints[i],...pose]]))
export const destinations=ids.map((id,i)=>[levels[i],id]).sort(([a],[b])=>floorsRank(a)-floorsRank(b))
function floorsRank(level){return ['I','II','III','IV','V','VI','VII'].indexOf(level)}
const aliases={maproom:'library',orchard:'garden',belfry:'charts',attic:'quarters',loft:'quarters',turret:'watch',
  opera:'foyer',kiln:'glassworks',lanternroom:'lantern'}
export function destination(name){
  if(Object.hasOwn(places,name))return name
  if(Object.hasOwn(aliases,name))return aliases[name]
  return /^\d+$/.test(name)?ids[Number(name)]:null
}
const seatsOnDeck=seats.map(s=>({...s,x:porch.x+porch.sx*s.x,z:porch.z+porch.sz*s.z}))
const nearestId=new Map(stops.map(([name],i)=>[name,ids[i]]))
// Portrait links start on the same floor, with normal collision and controls.
const portraits={cat:['quarters',15.62,3.13,-2.02,-.702],owls:['owlery',-22.85,1.59,.705,.153]}
export function voyager(scale,id='hall',portrait){
  const [name,,X,Z,y,A,P]=places[id]
  const pose=portraits[portrait]
  const [,x,z,yaw,pitch]=pose?.[0]===id?pose:[id,X,Z,A,P]
  let p=stand(x,z,y),rest=null,next=0
  if(!p)throw Error('No walkable floor at '+name)
  let eye=p.y
  const standName=p.name
  const view={x,z,yaw:-yaw,pitch,height:p.y}
  function seat(){
    if(rest)return rest.seat
    if(p.name==='Music Salon')return pianoSeat
    if(p.name!=='Sunset Porch')return null
    return seatsOnDeck.reduce((a,b)=>hypot(a.x-p.x,a.z-p.z)<hypot(b.x-p.x,b.z-p.z)?a:b)
  }
  function settle(dt,aspect){
    const r=rest
    r.t=MathUtils.clamp(r.t+(r.leaving?-dt:dt)/.83,0,1)
    const s=MathUtils.smoothstep(r.t,0,1)
    view.x=MathUtils.lerp(r.from.x,r.seat.x,s)
    view.z=MathUtils.lerp(r.from.z,r.seat.z,s)
    // Pull back along the sightline on narrow phones to keep both hands in view.
    if(r.seat===pianoSeat){
      const back=s*MathUtils.clamp(1.04/aspect-.71,0,.88)
      view.x+=back*sin(pianoSeat.yaw)
      view.z+=back*cos(pianoSeat.yaw)
      r.lift=back*Math.tan(-pianoSeat.pitch)
    }
    if((!r.leaving&&!r.arrived)||(r.seat===pianoSeat&&r.leaving&&!r.turned)){
      const delta=r.seat.yaw-r.from.yaw
      view.yaw=r.from.yaw+atan2(sin(delta),cos(delta))*s
      view.pitch=MathUtils.lerp(r.from.pitch,r.seat.pitch??-.058,s)
      r.arrived=r.t===1
    }
    if(r.leaving&&r.t===0)rest=null
  }
  function sit(instant,preferred){
    const available=seat()
    if(!available)return
    if(rest)rest.leaving=!rest.leaving
    else{
      const chosen=p.name==='Sunset Porch'?seatsOnDeck.find(s=>s.name.toLowerCase()===preferred):null
      rest={from:{...view},seat:chosen??available,t:0}
    }
    if(instant)settle(1,1.78)
  }
  function follow(dt){
    const [X,Z]=route[next],u=X-p.x,v=Z-p.z,L=hypot(u,v)
    if(L<.001){next=(next+1)%route.length;return}
    const angle=atan2(u,-v)
    let aim=angle
    if(L<1.38&&next+1<route.length){
      const [a,b]=route[next+1],bend=atan2(a-X,Z-b)-angle
      aim+=atan2(sin(bend),cos(bend))*.53*(1-MathUtils.smoothstep(L,.12,1.38))
    }
    const turn=aim+view.yaw
    view.yaw-=atan2(sin(turn),cos(turn))*(1-exp(-5.7*dt))
    const factor=Math.min(1,dt*tourPace/L*Math.max(.053,cos(angle+view.yaw)))
    const dest=move(p,u*factor,v*factor)
    const slope=(dest.y-p.y)/Math.max(.001,L*factor)
    view.pitch+=(MathUtils.clamp(slope*.71,-.56,.35)+.021-view.pitch)*(1-exp(-4.5*dt))
    p=dest
  }
  function advance(side,forward,dt,aspect=1.78){
    if(side||forward)next=0
    if(rest){
      if(side||forward)rest.leaving=true
      settle(dt,aspect)
      return
    }
    if(next&&dt>0)follow(dt)
    else if(side||forward){
      const step=dt*walkingPace/Math.max(1,hypot(side,forward))
      p=move(p,(side*cos(view.yaw)-forward*sin(view.yaw))*step,
        -(side*sin(view.yaw)+forward*cos(view.yaw))*step)
    }
    eye+=(p.y-eye)*(1-exp(-15*dt))
    view.x=p.x;view.z=p.z;view.height=p.y
  }
  return {
    view,sit,move:advance,
    get eye(){return hallHeight+eye+1.65-(rest ? .38*rest.t : 0)+(rest?.lift??0)},
    get seat(){return seat()},get seated(){return !!rest&&!rest.leaving},
    get place(){return p.name===standName?id:nearestId.get(p.name)||'hall'},
    get title(){return p.name},
    get guided(){return !!next},
    tour(on){next=on?1:0;if(on){rest=null;p=stand(...route[0],0);eye=p.y}},
    look(a,b){
      if(a||b)next=0
      if(rest?.arrived&&(a||b))rest.turned=true
      view.yaw+=a;view.pitch=MathUtils.clamp(view.pitch+b,-1.49,1.49)
    }
  }
}
