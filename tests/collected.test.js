import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PerspectiveCamera,Vector3} from 'three'
import {firstPerson} from '../keep/walk.js'
import {rainfall} from '../keep/squall.js'
import {batchShadows} from '../keep/shadow-batches.js'
import {buildKeep,vents,hallHeight} from '../keep/orrery.js'
import {frame,lap} from '../keep/circuit.js'
import {mapPoint} from '../keep/chart-relief.js'
import {voyager,destinations} from '../keep/aboard.js'
import {acousticShelter} from '../keep/acoustics.js'
import {surface,dining,k,r,l} from '../model/orrery/plan.js'
import {windward} from '../keep/breezework.js'
import {checkRoute,route,decks,east,stand} from '../model/collected/layout.js'
import {steamOutlets} from '../model/collected/silhouette.js'
import {skyArch} from '../model/collected/crossings.js'
import {black} from '../model/orrery/craft.js'
import {bench} from '../keep/studio.js'

const {shell,pose}=buildKeep()
test('Walk aboard resumes the same local view or piano seat until a viewpoint is chosen',t=>{
  const original=globalThis.addEventListener
  const events=new EventTarget()
  globalThis.addEventListener=events.addEventListener.bind(events)
  t.after(()=>{
    if(original)globalThis.addEventListener=original
    else delete globalThis.addEventListener
  })
  const camera=new PerspectiveCamera(71,390/844)
  const stick={firstElementChild:{style:{}}}
  let visitor
  const controller=firstPerson(new EventTarget(),camera,stick,1,(...args)=>visitor=voyager(...args))
  controller.set(true)
  assert.equal(controller.place,'hall')
  visitor.look(.28,-.14)
  visitor.move(.45,.65,.21)
  controller.update(.04)
  function roundTrip(){
    const view={...controller.view},place=controller.title
    const pos=camera.position.clone(),rotation=camera.quaternion.clone()
    controller.tour(false)
    controller.set(false)
    camera.position.set(50,60,-42)
    camera.lookAt(0,24,0)
    controller.set(true)
    assert.equal(controller.title,place)
    assert.deepEqual(controller.view,view)
    assert.ok(camera.position.equals(pos)&&camera.quaternion.equals(rotation))
  }
  roundTrip()
  controller.set(true,'music')
  controller.sit(true)
  visitor.look(.36,.13)
  controller.update(.04)
  roundTrip()
  assert.equal(controller.seated,true)
  controller.set(false)
  controller.set(true,'vault')
  assert.equal(controller.place,'vault')
  assert.equal(controller.seated,false)
})

test('The castle has unit surface normals, including pole vertices and bent window trims',()=>{
  const checked=new Set()
  shell.traverse(o=>{
    if(!o.isMesh||checked.has(o.geometry))return
    checked.add(o.geometry)
    const n=o.geometry.attributes.normal.array
    for(let j=0;j<n.length;j+=3){
      const length2=n[j]*n[j]+n[j+1]*n[j+1]+n[j+2]*n[j+2]
      assert.ok(Math.abs(length2-1)<.001,o.name)
    }
  })
})
test('The library miniature tracks station and heading through pauses, jumping and lap wrap',()=>{
  const pin=shell.getObjectByName('maproom').getObjectByName('Where we are')
  for(const distance of [0,352,1344,1344,61,lap.distance-.1,lap.distance,lap.distance+125]){
    const p=frame(distance)
    for(const clock of [1,1234]){
      pose(0,p,clock)
      assert.deepEqual(pin.position.toArray(),mapPoint(p))
      assert.equal(pin.rotation.y,p.angle)
    }
  }
  pose(0,null,0)
})

test('Ambient sound follows both sides of every open doorway without a step at the seam',()=>{
  const doors=[
    [-14.88,2,0,-1,0],[-8.36,0,dining,-1,0],[3.56,6.04,dining,0,1],
    [17.38,0,dining,1,0],[-8.56,6,k,0,1],
    [12.6,6,east.k,0,1],[19.9,6,east.k,0,1],[-10.35,3.9,r,1,0]
  ]
  for(const [x,z,h,dx,dz] of doors){
    let previous
    for(let i=-35;i<=35;i++){
      const d=i*.04
      const view={x:x+dx*d,z:z+dz*d,height:h}
      if(h===r&&d<0)view.height+=d*(r-l)/3.6
      const deck=surface(view.x,view.z,view.height)
      assert.ok(deck)
      const shelter=acousticShelter(view,deck.name)
      if(previous!==undefined)assert.ok(shelter<=previous&&previous-shelter<.02,deck.name)
      if(i===-35)assert.ok(shelter>.6)
      if(i===35)assert.ok(shelter<.05)
      previous=shelter
    }
  }
  assert.equal(acousticShelter(null,''),0)
  assert.ok(acousticShelter({x:-12,z:2,height:0},'The Library')>.85)
  assert.equal(acousticShelter({x:3.56,z:6.04,height:0},'Astrological Hall'),1)
  const behindGlass=acousticShelter({x:16.25,z:5.6,height:east.k},'Observatory')
  assert.ok(behindGlass>acousticShelter({x:12.6,z:5.6,height:east.k},'Observatory'))
})

test('The bridge ribs stop inside the piers beside the salon and studio windows',()=>{
  const arch=new Group(),b=bench(arch)
  skyArch(b)
  b.end()
  const beam=arch.children.find(mesh=>mesh.material===black)
  const {min,max}=new Box3().setFromObject(beam)
  // Both piers are 48 cm wide, centred on the ends of the 16 m span.
  assert.ok(min.x>=-6.24&&min.x<-6)
  assert.ok(max.x<=10.24&&max.x>10)
})

test('The Music Salon bench faces the piano and standing returns to the walking route',()=>{
  const walk=voyager(1,'music'),arrival={...walk.view}
  const piano=shell.getObjectByName('Salon grand')
  assert.equal(typeof piano.userData.playhead,'function')
  walk.sit(true)
  assert.equal(walk.seat.name,'Piano')
  const keyboard=piano.localToWorld(new Vector3(0,.425,.414))
  for(const aspect of [16/9,390/844]){
    walk.move(0,0,.01,aspect)
    const {x,z,yaw,pitch}=walk.view
    const look=new Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
    const toKeys=keyboard.clone().sub(new Vector3(x,walk.eye,z)).normalize()
    assert.ok(look.dot(toKeys)>.99)
  }
  walk.sit(true)
  assert.equal(walk.seated,false)
  assert.equal(walk.view.x,arrival.x)
  assert.equal(walk.view.z,arrival.z)
})

test('The raised roof clears the 64 m rock passage throughout a stride',()=>{
  for(const d of [0,1.8,3.6,5.4]){
    pose(d,null,0)
    shell.updateWorldMatrix(true,true)
    const box=new Box3().setFromObject(shell,true)
    assert.ok(box.max.y<64)
    assert.ok(box.min.z> -24&&box.max.z<24)
  }
  pose(0,null,0)
})

test('The lake viewer uses the revised house for all stops and both directions of the guided walk',()=>{
  assert.equal(destinations.length,35)
  for(const [,id] of destinations){
    const walk=voyager(1,id)
    assert.ok(Number.isFinite(walk.eye),id)
  }
  assert.equal(decks.filter(f=>f.winder).length,2)
  assert.equal(voyager(1,'orchardsteps').view.height,east.r)
  assert.equal(voyager(1,'foyer').title,'Opera Foyer')
  assert.equal(voyager(1,'quarters','cat').title,'Sleeping Loft')
  assert.equal(voyager(1,'owlery','owls').title,'Owlery')
  assert.equal(checkRoute().name,'Astrological Hall')
  assert.equal(checkRoute(route.toReversed()).name,'Astrological Hall')
})

test('Interior pace is consistent on the thumb pad, keys and diagonals',()=>{
  for(const [side,forward,fps] of [[0,1,60],[1,1,30],[0,.5,15]]){
    const walk=voyager(1,'hall'),{x,z}=walk.view
    for(let i=0;i<fps;i++)walk.move(side,forward,1/fps)
    const d=Math.hypot(walk.view.x-x,walk.view.z-z)
    assert.ok(Math.abs(d-(forward===.5?.875:1.75))<.001,String(d))
  }
  const walker=voyager(1,'hall')
  walker.tour(true)
  walker.move(0,0,0)
  const {x,z}=walker.view
  walker.move(0,0,1/30)
  assert.ok(Math.hypot(walker.view.x-x,walker.view.z-z)<=1.5/30+.0001)
})

test('Wind stays outdoors even where the glass crossing and roof share flowers',()=>{
  const rooms=new Set(['Hall • carved stone and walnut','Daylit galleries','Fittings','Moon well and rose window',
    'The travelling collection','Glasshouse • apothecary','Drawing room and dining bay'])
  const seen=new Set()
  let roof=false
  windward(shell,{wind:{value:1}})
  shell.traverse(mesh=>{
    const weights=mesh.geometry?.attributes.flex?.array
    if(!weights)return
    const name=mesh.parent.name
    if(rooms.has(name)){
      seen.add(name)
      assert.ok(weights.every(w=>w===0),name)
    }else if(name==='Roof planters'&&weights.some(w=>w>0))roof=true
  })
  assert.deepEqual(seen,rooms)
  assert.ok(roof)
})

test('Roof cherry is rooted in the high garden and catches the same wind as the valley',()=>{
  const tree=shell.getObjectByName('The wind cherry')
  assert.equal(tree.position.y,east.r)
  assert.equal(stand(tree.position.x,tree.position.z,east.r),undefined)
  assert.ok(stand(tree.position.x,3.8,east.r))
  windward(shell,{wind:{value:.7}})
  const bark=tree.children.find(o=>o.material?.name==='Flowering cherry bark')
  const {position,flex,color}=bark.geometry.attributes
  assert.equal(position.count,color.count)
  assert.ok(bark.customDepthMaterial)
  for(let i=0;i<position.count;i++){
    if(position.getY(i)<2)assert.equal(flex.getX(i),0)
  }
  const crown=tree.getObjectByName('Cherry sprays')
  assert.equal(crown.customDepthMaterial,bark.customDepthMaterial)
  assert.ok(crown.geometry.attributes.flex.array.some(w=>w>170))
  const drift=tree.getObjectByName('Petals in the updraft').geometry.attributes
  const start=drift.position.array.slice()
  pose(0,null,3)
  assert.ok(drift.position.array.every(Number.isFinite))
  assert.ok(drift.normal.array.every(Number.isFinite))
  assert.notDeepEqual(drift.position.array,start)
  pose(0,null,0)
  assert.deepEqual(drift.position.array,start)
})

test('Both workshops work on a paused journey and vent at the raised flues',()=>{
  assert.equal(vents.length,3)
  for(const [i,{x,y,z,r}] of vents.entries()){
    const [X,Y,Z,R]=steamOutlets[i]
    assert.ok(Math.hypot(x*2-X,2*y-hallHeight-Y,2*z-Z,2*r-R)<1e-5)
  }
  const kiln=shell.getObjectByName('Glass kiln').userData.control
  const wheel=shell.getObjectByName('Glass turntable')
  const lantern=shell.getObjectByName('Prism lantern').userData.control
  assert.equal(kiln.label(),'Fire the kiln')
  const start=lantern.label()
  lantern.use()
  assert.notEqual(lantern.label(),start)
  kiln.use()
  for(let i=1;i<=12;i++)pose(0,null,0,i*.1)
  assert.ok(wheel.rotation.y>.5)
  assert.equal(kiln.label(),'Bank the kiln')
  kiln.use()
})

test('Rain follows the suspended roof and clears every enclosed walking surface',()=>{
  const world=new Group(),house=shell.parent
  const shower=rainfall(world,{weather:{},daylight:{}},true,house)
  batchShadows(shell)
  const sheet=world.getObjectByName('Passing shower')
  const {cover,bounds,toHouse}=sheet.material.uniforms
  shower(0)
  assert.equal(sheet.visible,false)
  assert.equal(cover.value,null)
  shower(1)
  assert.equal(sheet.visible,true)
  const map=cover.value
  const {width,height,data}=map.image
  const {x:left,y:back,z:w,w:d}=bounds.value
  function roof(x,z){
    const i=Math.floor((x-left)*width/w),j=Math.floor((z-back)*height/d)
    return data[i+j*width]-hallHeight
  }
  const exposed=new Set(['Stargazer’s Terrace','Clock Balcony','Cloud Garden','Orchard Steps'])
  for(const deck of decks){
    if(exposed.has(deck.name))continue
    for(let x=deck.x0+.05;x<deck.x1;x+=.125)for(let z=deck.z0+.05;z<deck.z1;z+=.125){
      if(deck.contains&&!deck.contains(x,z))continue
      assert.ok(roof(x,z)>deck.at(x,z)+2.3,deck.name+' at '+x+', '+z)
    }
  }
  assert.ok(roof(14.92,2.17)>east.k+6)
  assert.ok(roof(16.3,7.36)<east.k+.6)
  assert.ok(roof(1,3)<east.r)
  for(const d of [1.8,3.6,5.4]){
    pose(d,null,0)
    shower(.14)
    assert.equal(cover.value,map)
    const p=new Vector3(15,47,2)
    assert.ok(p.clone().applyMatrix4(house.matrixWorld).applyMatrix4(toHouse.value).distanceTo(p)<1e-6)
  }
  pose(0,null,0)
  shower(0)
  assert.equal(sheet.visible,false)
})
