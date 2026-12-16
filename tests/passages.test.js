import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walker} from '../keep/walk.js'
import {keepScale} from '../keep/model.js'
import {deckY,bearing} from '../keep/chamber.js'
import {shaft,upperY,skyY,mainY,greenX,seats} from '../keep/plan.js'
import {chartY,stillY,wingZ,highStair} from '../keep/high-plan.js'
import {route,upperRoute} from './routes.js'
import {walkHeight,places,where} from '../keep/passages.js'

test('Every viewpoint starts on a valid surface in its own space',()=>{
  for(const [id,[,,x,z,h]] of Object.entries(places)){
    assert.equal(walkHeight(x,z,h),h,id)
    assert.equal(where(x,z,h),id)
  }
})

test('The porch has three usable chairs and returns you to the original floor',()=>{
  const w=walker(keepScale,'gallery')
  assert.equal(w.seat.name,'Lake')
  for(const seat of seats){
    const x=seat.x+.65*Math.sin(seat.yaw),z=seat.z+.65*Math.cos(seat.yaw)
    assert.equal(walkHeight(x,z,upperY),upperY)
    assert.equal(walkHeight(seat.x,seat.z,upperY),null)
    Object.assign(w.view,{x:x*keepScale,z:z*keepScale})
    assert.equal(w.seat,seat)
    const height=w.eye
    w.sit()
    for(let i=0;i<60;i++)w.move(0,0,1/60)
    assert.ok(w.seated&&w.eye<height)
    assert.equal(w.view.x,seat.x*keepScale)
    assert.equal(w.view.z,seat.z*keepScale)
    w.look(.3,.062)
    w.move(0,0,.14)
    assert.ok(Math.abs(Math.cos(w.view.yaw-seat.yaw-.3)-1)<1e-6)
    w.sit()
    for(let i=0;i<60;i++)w.move(0,0,1/60)
    assert.ok(!w.seated)
    assert.equal(w.eye,height)
    assert.equal(w.view.x,x*keepScale)
    assert.equal(w.view.z,z*keepScale)
  }
  w.sit(true)
  w.reset('hall')
  assert.ok(!w.seated&&!w.seat)
})

test('Walk from the engine to every room and outdoor deck and back without a camera jump',()=>{
  const player=walker(keepScale)
  player.look(-player.view.yaw,0)
  const seen=new Set()
  const v=player.view
  const point=()=>[v.x/keepScale,v.z/keepScale]
  function go([x,z]){
    const [px,pz]=point(),dx=x-px,dz=z-pz,len=Math.hypot(dx,dz)
    if(len<1e-6)return
    const n=Math.ceil(len/.043)
    for(let i=0;i<n;i++){
      player.move(dx/len,-dz/len,len*keepScale/n/2.32)
      seen.add(player.place)
    }
    assert.ok(Math.hypot(x-point()[0],z-point()[1])<.0001,'blocked walking to '+[x,z]+' at '+point()+' y='+v.height/keepScale)
  }
  function roundTrip(...points){
    const back=[point(),...points]
    points.forEach(go)
    back.reverse().forEach(go)
  }
  function climb(dir,height){
    player.climb(dir)
    assert.ok(player.moving,'no stair at '+point())
    for(let i=0;i<721&&player.moving;i++){
      player.move(0,0,1/60)
      seen.add(player.place)
    }
    assert.equal(v.height,height*keepScale,'stopped at '+point())
    assert.ok(!player.moving)
    player.look(-v.yaw,-v.pitch)
  }
  const around=Array.from({length:19},(_,i)=>{
    const a=bearing+i*Math.PI/18
    return [2*Math.sin(a),2*Math.cos(a)]
  })
  around.forEach(go);route.forEach(go)
  assert.equal(v.height,mainY*keepScale)
  roundTrip([-1.32,0],[-5.58,0],[-5.65,-2.67],[-6.97,-2.66])
  roundTrip([-1.32,0],[1.78,0],[greenX,0],[greenX,.946],[greenX+1.021,.946],[greenX+1.19,.409],[greenX+1.224,0],[10.46,0])
  roundTrip([-1.32,2],[1.78,2],[1.78,4.92],[2.914,4.92])
  upperRoute.forEach(go)
  assert.equal(v.height,upperY*keepScale)
  roundTrip([-1.32,0],[-5.48,0],[-5.48,2.53],[-5.48,0],[-8.61,0],[-8.61,-2.57])
  roundTrip([-1.22,0],[-1.19,-3.96],[-1.03,-4.5],[-1.03,-6.69],[-2.42,-6.69])
  const path=[point(),[-1.32,0],[shaft.x,0],[shaft.x,shaft.z+.71]]
  path.forEach(go)
  climb(1,chartY)
  const near=wingZ+1.02,far=wingZ-1.02
  const cross=(side=.187)=>[[shaft.x,near],[side,near],[side,far],[shaft.x,far],[shaft.x,highStair.z+.712]]
  for(const floor of [chartY,stillY,skyY]){
    if(floor===stillY)climb(1,stillY)
    if(floor===skyY){cross().forEach(go);climb(1,skyY);cross(.52).slice(0,-1).reverse().forEach(go)}
    const left=floor===skyY?.52:.187,right=2*shaft.x-left
    roundTrip([shaft.x,near],[left,near],[left,wingZ],[floor===stillY?-6.68:-1.58,wingZ])
    roundTrip([shaft.x,near],[right,near],[right,wingZ],[4.33,wingZ])
  }
  go([shaft.x,-2.38])
  const a=.42+Math.PI*2/5
  roundTrip(...[1.44,2.63].map(r=>[1.67+r*Math.sin(a),-1.92+r*Math.cos(a)]),
    ...Array.from({length:65},(_,i)=>[1.67+2.63*Math.sin(a+i*Math.PI/32),-1.92+2.63*Math.cos(a+i*Math.PI/32)]))
  cross(.52).forEach(go)
  climb(-1,stillY)
  climb(-1,chartY)
  cross().slice(0,-1).reverse().forEach(go)
  go([shaft.x,shaft.z-.71])
  climb(-1,upperY)
  path.slice(0,-1).reverse().forEach(go)
  for(const points of [upperRoute,route])points.slice().reverse().forEach(go)
  around.reverse().forEach(go)
  assert.equal(v.height,deckY*keepScale)
  for(const id of Object.keys(places))assert.ok(seen.has(id),id+' never reached')
})

test('Piers, birdbath, telescope, glazed bays and balcony rails form solid boundaries',()=>{
  for(const [x,z,y] of [[-1.32,-3.6,mainY],[-1.895,-3.6,upperY],[-.42,1.29,mainY],[-6.66,.29,mainY],[1.78,5.67,mainY],
    [-7.32,-.34,mainY],[-10.97,.3,upperY],[-10.38,-2.25,upperY],[1.98,-1.22,skyY],[4.57,-1.92,skyY],
    [2,3.3,upperY],[4.38,0,upperY],[4.3,2.28,mainY],[1.78,-3.37,mainY]]){
    assert.equal(walkHeight(x,z,y),null,String([x,z,y]))
  }
  const w=walker(keepScale,'hall')
  w.climb(1)
  assert.ok(!w.moving)
})

test('Assisted ascent and descent stay on the physical walking band',()=>{
  const w=walker(keepScale,'stairs')
  for(const [dir,stop] of [[1,2],[-1,1],[-1,0],[1,1]]){
    w.climb(dir)
    assert.ok(w.moving)
    let frames=0
    while(w.moving&&frames++<220){
      const prev=w.view.height
      w.move(0,0,.121)
      const {x,z,height}=w.view
      assert.ok(Math.abs(prev-height)<.18)
      assert.equal(walkHeight(x/keepScale,z/keepScale,height/keepScale),height/keepScale)
    }
    assert.equal(w.landing,stop)
  }
})
