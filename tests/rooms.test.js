import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildKeep,keepScale,stride} from '../keep/model.js'
import {mainY,upperY,skyY,shaft,greenX,seats} from '../keep/plan.js'
import {frame,lap} from '../keep/circuit.js'
import {sneezeAt} from '../keep/lookout-face.js'
import {places,walkHeight,where,mainFurniture,upperFurniture} from '../keep/passages.js'
import {walker} from '../keep/walk.js'
import {route,upperRoute} from './routes.js'

const {model,house,shell,pose}=buildKeep()
const ray=new T.Raycaster()
const down=new T.Vector3(0,-1,0)
function trace(x,y,z,dir,distance){
  ray.set(new T.Vector3(x,y,z),dir)
  ray.ray.applyMatrix4(shell.matrixWorld)
  ray.far=distance*keepScale
  return ray.intersectObject(model)[0]
}

test('The new deck has clear seated views and a continuous floor out to the chairs',()=>{
  pose(0);model.updateMatrixWorld()
  for(const {x,z,yaw} of seats){
    for(const a of [yaw-.24,yaw,yaw+.24]){
      const dir=new T.Vector3(-Math.sin(a),-.105,-Math.cos(a)).normalize()
      const hit=trace(x,upperY+.655,z,dir,9)
      assert.ok(!hit,'blocked by '+hit?.object.name)
    }
  }
  for(const [x,z] of [[-5.11,0],[-6.79,.37],[-8.45,-.54],[-9.15,0],[-10.23,-1.48]]){
    const hit=trace(x,upperY+1,z,down,1.05)
    assert.ok(Math.abs(hit.distance/keepScale-1)<.04&&hit.object.parent.name==='Sunset Porch')
  }
})

test('The wheel has a clear approach through the real forward glasshouse bay',()=>{
  for(const t of [0,.25,.5,.75]){
    pose(stride*t);model.updateMatrixWorld()
    for(const z of [-.18,0,.18]){
      for(const h of [.093,.82,1.07]){
        const hit=trace(8.445,mainY+h,z,new T.Vector3(1,0,0),2.086)
        assert.ok(!hit,'blocked at '+[h,z]+' by '+hit?.object.name)
      }
      for(const x of [9.28,9.571,9.63,10.018,10.45]){
        const hit=trace(x,mainY+1.16,z,down,1.205)
        assert.ok(hit&&Math.abs(hit.distance/keepScale-1.16)<.025,'check threshold at '+[x,z])
      }
    }
  }
  assert.equal(walkHeight(10.94,0,mainY),null)
  assert.equal(walkHeight(11.59,.514,mainY),null)
  assert.equal(walkHeight(9.471,.49,mainY),null)
  assert.equal(where(10,.1,mainY),'helm')
})

test('The ferry and the mill remain in motion, the chart tracks the route and the magic stays restrained',()=>{
  const part=name=>shell.getObjectByName(name)
  for(const key of ['The last apple tree','The weather office','Pilot’s Deck','Flying volume 1'])assert.ok(part(key),key)
  for(const key of ['Supper in orbit','Loose manuscript','Flying volume 2'])assert.ok(!part(key),key)
  const moved=['The ferryman’s wheel','The Sunday skiff','Mill brake wheel','Mill pinion','Three copper cups','The pilot’s lantern']
  pose(0,frame(0))
  const rot=moved.map(name=>part(name).quaternion.clone())
  const a=frame(805)
  pose(.183*stride,a)
  const pin=part('Rowan on the chart').position
  assert.ok(Math.abs(pin.x-.526*a.x/920)<1e-6&&Math.abs(pin.y+.526*a.z/920)<1e-6)
  moved.forEach((name,i)=>assert.ok(rot[i].angleTo(part(name).quaternion)>.0001,name))
  pose(0)
})

test('Lake clock and lookout respond to the actual station along the trail',()=>{
  const part=name=>shell.getObjectByName(name)
  assert.equal(part('West rig • oak and flax'),undefined)
  const eye=part('Port copper rain shutter'),bell=part('Port bell')
  const at=s=>pose(0,frame(s),s/lap.speedMps)
  at(0)
  const relaxed=bell.rotation.z
  assert.ok(eye.rotation.x<0)
  at(882)
  assert.ok(bell.rotation.z>relaxed+.14)
  assert.ok(Math.abs(part('Lake minute hand').rotation.z+Math.PI*2*882/lap.distance)<1e-6)
  at(1216)
  assert.ok(eye.rotation.x>1.5)
  at(sneezeAt)
  assert.ok(eye.rotation.x>1.5&&bell.rotation.z>relaxed+.24)
  at(1360)
  assert.ok(eye.rotation.x<0)
  pose(0)
})

test('All levels and balconies are permanently present on the same swaying hull',()=>{
  const parts=['Furnished rooms','Manor exterior','Spiral stair','Sunset Porch','The forward lookout','The whistling roof','Lake clock','West promenade','Glasshouse',
    'Clock hall and upper arcade','The overlook • hanging garden','Crystal chamber','Library stair','The high galleries','Astronomical lantern']
  const initial=new Map()
  for(let k=0;k<8;k++){
    pose(stride*k/8)
    model.updateMatrixWorld()
    const inv=house.matrixWorld.clone().invert()
    for(const name of parts){
      const o=shell.getObjectByName(name)
      assert.ok(o,name)
      o.traverseAncestors(a=>assert.ok(a.visible,a.name))
      o.traverse(a=>assert.ok(a.visible,a.name))
      const now=inv.clone().multiply(o.matrixWorld)
      if(!k)initial.set(o,now)
      else assert.ok(now.elements.every((v,i)=>Math.abs(initial.get(o).elements[i]-v)<1e-5),name)
    }
  }
})

test('The real masonry has unobstructed portals, including the arch under the clock',()=>{
  pose(stride*.25);model.updateMatrixWorld()
  const alongX=new T.Vector3(1,0,0),alongZ=new T.Vector3(0,0,1)
  for(const h of [mainY,upperY]){
    for(const u of [-.18,0,.18])for(const dy of [.14,.825,1.08]){
      const portals=[[-5.3,h+dy,u,alongX,1.48],
        [-.97,h+dy,u,alongX,1.12],[-.97,h+dy,2+u,alongX,1.12]]
      if(h===mainY)portals.push([3.82,h+dy,u,alongX,1.88],[1.78+u,h+dy,2.48,alongZ,2.46])
      else portals.push([-1.19+u,h+dy,-4.14,alongZ,1.66])
      for(const p of portals){
        const hit=trace(...p)
        assert.ok(!hit,'blocked by '+hit?.object.name+' from '+p.slice(0,3))
      }
    }
  }
  // A sightline from outside reaches the inside of the hall through glass.
  for(const y of [mainY+.825,upperY+.825]){
    const pane=trace(-5.22,y,2.46,alongX,2.5)
    assert.ok(pane?.object.material.transparent,pane?.object.name)
  }
})

test('Real treads and deck surfaces support the routes under a standing player',()=>{
  pose(.85*stride);model.updateMatrixWorld()
  const points=Object.values(places).map(([,,x,z,h])=>[x,z,h])
  for(const [p,h] of [[route,1.22],[upperRoute,mainY]]){
    let height=h
    for(let j=1;j<p.length;j++){
      const [a,b]=p[j-1],[u,v]=p[j]
      const steps=Math.ceil(Math.hypot(u-a,v-b)/.096)
      for(let i=0;i<=steps;i++){
        const x=a+(u-a)*i/steps,z=b+(v-b)*i/steps
        height=walkHeight(x,z,height)
        assert.notEqual(height,null)
        if((j===1||j===p.length-1||j%6===0)&&i===steps)points.push([x,z,height])
      }
    }
  }
  for(const point of [[1.78,4,mainY],[-4.54,0,mainY],[-4.54,0,upperY],[4.52,0,mainY],[greenX,0,mainY]])points.push(point)
  for(const [x,z,h] of points){
    const hit=trace(x,h+1.1,z,down,1.172)
    assert.ok(hit&&Math.abs(hit.distance/keepScale-1.1)<.067,
      'check floor or obstruction at '+[x,h,z]+' '+hit?.object.name+' '+hit?.distance)
  }
})

test('Both new staircases clear the original hull, treads, rafters and handrails',()=>{
  pose(0)
  model.updateMatrixWorld()
  for(const start of ['watch','turret']){
    const person=walker(keepScale,start)
    for(const dir of [1,1,-1,-1]){
      const landing=person.landing
      person.climb(dir)
      assert.ok(person.moving)
      let i=0
      while(person.moving&&i++<150){
        person.move(0,0,.116)
        const {x,z,height}=person.view
        const p=[x/keepScale,height/keepScale+1.085,z/keepScale]
        const hit=trace(...p,down,1.156)
        assert.ok(hit&&Math.abs(hit.distance/keepScale-1.085)<.071,
          'stair obstruction at '+p+' '+hit?.object.name+' '+hit?.distance)
      }
      assert.equal(person.landing,landing+dir)
    }
  }
})

test('The clock balcony inlay is proud of its support across the compass and border',()=>{
  pose(0)
  model.updateMatrixWorld()
  for(const [x,z] of [[1.78,4.9],[1.9,4.8],[2.13,5.14],[2.104,5.4]]){
    ray.set(new T.Vector3(x,mainY+.2,z),down)
    ray.ray.applyMatrix4(shell.matrixWorld)
    ray.far=.55
    const hits=ray.intersectObject(model)
    const support=hits.find(hit=>hit.object.parent.name==='Clock balcony supports')
    assert.ok(support)
    assert.equal(hits[0].object.parent.name,'The overlook • hanging garden')
    assert.ok(support.distance-hits[0].distance>.005)
  }
})

test('Both decks, laboratory and observatory have spacious reachable floor areas',()=>{
  // Sample on a 20 cm grid. Count only positions reachable from that deck.
  const areas={}
  for(const id of ['hall','library','observatory']){
    const [,,x,z,y]=places[id],queue=[[0,0]],seen=new Set(['0,0'])
    for(const [i,j] of queue){
      const u=x+i*.1,v=z+j*.1,place=where(u,v,y)
      if(place==='stairs'||walkHeight(u,v,y)!==y)continue
      areas[place]=(areas[place]||0)+.04
      for(const p of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
        if(seen.has(String(p)))continue
        queue.push(p)
        seen.add(String(p))
      }
    }
  }
  for(const [id,min] of Object.entries({hall:76,kitchen:43,quarters:39,library:56,laboratory:24,observatory:29,
      garden:49,gallery:14,lookout:15,balcony:9})){
    assert.ok(areas[id]>=min,id+' has '+areas[id]+' square metres')
  }
})

test('Furniture blocks movement even while the house is in motion',()=>{
  for(const [h,pieces] of [[mainY,mainFurniture],[upperY,upperFurniture]]){
    assert.ok(pieces.length>15)
    for(const [x,z] of pieces)assert.equal(walkHeight(x,z,h),null,[x,z,h].join(','))
  }
})
