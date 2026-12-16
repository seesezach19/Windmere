import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {navigation,views} from '../src/walk.js'
import {makeRoom} from '../src/room.js'
import {createInterior} from '../src/interior.js'
import {hearth} from '../src/hearth.js'
import {floorAt,floorHeight,stair,bays} from '../src/towerPlan.js'
import {tower} from '../src/tower.js'
import {gallery} from '../src/gallery.js'
import {stonework} from '../src/masonry.js'
import {spires} from '../src/spires.js'
import {facade} from '../src/facade.js'
import {createMeadow,elevation} from '../src/meadow.js'
import {wayside} from '../src/wayside.js'
import {createMechanics} from '../src/mechanics.js'

// No WebGL or pixel output is needed for testing the geometry and fixed-step simulation.
const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const gradient=()=>({addColorStop(){}})
const context=new Proxy({
  createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h),
  createLinearGradient:gradient,createRadialGradient:gradient
},{get:(c,k)=>c[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>context})}
const material=()=>new T.MeshStandardMaterial()
const kit={metal:material,wood:material,stone:material}

test('All camera starts and the walk from the sitting room to the railing are clear',()=>{
  const g=new T.Group()
  const room=makeRoom(g,kit)
  const interior=createInterior(g,kit)
  const nav=navigation([...room.colliders,...interior.colliders],room.windows)
  for(const [name,[x,z,,,upper]] of Object.entries(views))assert.ok(nav.free(x,z,upper),name)
  const p={x:views.room[0],z:views.room[1]}
  nav.walk(p,1.22-p.x,0)
  nav.walk(p,0,-20)
  assert.ok(p.z<-6.04&&p.z>-6.15,'stops against railing')
  nav.walk(p,0,8)
  assert.ok(p.z>1.8,'can return to room')
  nav.walk(p,0,-5)
  nav.walk(p,-9,0)
  assert.ok(p.x>-.9,'chair is solid')
  nav.walk(p,0,-3)
  assert.ok(p.z>-3.66,'window sill stops movement')
  assert.equal(room.windows.length,3)
  for(const win of room.windows)win.target=1
  room.update(3,3,6)
  for(const w of room.windows)for(const pane of w.panes)assert.ok(Math.abs(pane.pivot.rotation.y)>1)
  assert.equal(nav.free(-.9,-4.91),false,'open pane blocks walking')
  for(const win of room.windows)win.target=0
  room.update(6,3,12)
  assert.equal(nav.free(-.9,-4.91),true,'casement closes')
})

test('Both landings, the curved staircase, the library and its casements connect',()=>{
  const root=new T.Group()
  const stone=stonework()
  const room=makeRoom(root,kit),interior=createInterior(root,kit)
  const upstairs=tower(root,kit,stone)
  const roof=spires(root,kit,stone)
  gallery(root,kit,stone)
  facade(root,kit,stone)
  const nav=navigation([...room.colliders,...interior.colliders],[...room.windows,...upstairs.windows])
  const path=[[views.room[0],views.room[1]],[stair.x,views.room[1]],[stair.x,stair.z]]
  for(let i=1;i<=96;i++){
    const a=i*Math.PI/96
    path.push([stair.x*Math.cos(a),stair.z+stair.x*Math.sin(a)])
  }
  path.push([-stair.x,2.43],[.49,2.43],views.library.slice(0,2))
  const p={x:path[0][0],z:path[0][1]}
  for(const sign of [1,-1]){
    for(const [x,z] of path){
      const before=floorAt(p)
      nav.walk(p,x-p.x,z-p.z)
      assert.ok(Math.hypot(x-p.x,z-p.z)<.0001,'clear landing at '+[x,z])
      const rise=sign*(floorAt(p)-before)
      assert.ok(rise>=-1e-6&&rise<.06,'continuous climb or descent')
    }
    assert.equal(floorAt(p),sign===1?floorHeight:0)
    path.reverse()
  }
  const user={x:views.stairs[0],z:views.stairs[1],upstairs:false}
  let yaw=views.stairs[2]
  for(let i=0;i<418;i++)yaw+=nav.travel(user,yaw,.032,0)
  assert.ok(user.upstairs&&user.z<3.45&&Math.abs(yaw)<.015,'walking forward follows the bend')
  for(let i=0;i<418;i++)yaw+=nav.travel(user,yaw,-.032,0)
  assert.ok(!user.upstairs&&user.z<1.1,'can back down to the room')
  assert.equal(nav.free(stair.x+.78,stair.z+.1),false)
  assert.equal(nav.free(-.42,-.72,true),false)
  assert.equal(upstairs.windows.length,4)
  for(const win of upstairs.windows){
    const bay=bays.find(b=>Math.hypot(b.x-win.pos.x,b.z-win.pos.z)<.01)
    assert.ok([0,.81,-.81].some(u=>nav.free(.766*bay.x+u*Math.cos(bay.angle),
      .766*bay.z-u*Math.sin(bay.angle),true)),'approach each window within reach of the latch')
    win.target=1
  }
  upstairs.update(2,2)
  for(const win of upstairs.windows){
    for(const {pivot} of win.panes)assert.ok(Math.abs(pivot.rotation.y)>1)
    win.target=0
  }
  upstairs.update(5,3)
  roof(5)
  for(const win of upstairs.windows)assert.ok(win.open<.001)
  root.updateMatrixWorld()
  root.traverse(item=>{
    if(item.isMesh&&item.geometry.attributes.position) {
      item.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(item.geometry.boundingSphere.radius),'finite bounds for '+item.name)
    }
  })
})

test('The living fire greets each approach and the swinging kettle clears the woodpile',()=>{
  const g=new T.Group()
  const update=hearth(g,kit)
  const kettle=g.getObjectByName('Iron kettle')
  const flame=g.getObjectByName('Living fire')
  const {joy,blink}=flame.material.uniforms
  const camera=new T.PerspectiveCamera()
  const place=([x,z])=>camera.position.set(x,1.56,z)
  place(views.room)
  update(0,camera)
  assert.ok(joy.value<.01)
  const initialYaw=flame.parent.rotation.y
  place(views.fire)
  update(1,camera)
  assert.equal(joy.value,1)
  assert.equal(blink.value,0)
  const bounds=new T.Box3()
  for(let i=1;i<=100;i++){
    update(1+i/10,camera)
    kettle.updateWorldMatrix(true,false)
    bounds.setFromObject(kettle,true)
    assert.ok(bounds.min.y>.7,'bottom of kettle clears top row of logs')
  }
  assert.ok(Math.abs(flame.parent.rotation.y-initialYaw)>.3)
  assert.ok(joy.value<.01)
  place(views.room)
  update(12,camera)
  place(views.fire)
  update(13,camera)
  assert.equal(joy.value,1)
})

test('Knee link lengths and sole contact stay fixed during stance over three kilometres',()=>{
  const g=new T.Group()
  const machine=createMechanics(g,kit)
  const parts=name=>g.getObjectByName('Walking engine').children.filter(c=>c.name===name).map(c=>c.position)
  const ankles=parts('foot'), hips=parts('upper'), knees=parts('lower')
  assert.equal(ankles.length,4)
  const feet=g.getObjectByName('Walking engine').children.filter(c=>c.name==='foot')
  const last=[], offsets=[.5,0,.75,.25], point=new T.Vector3()
  for(let i=0;i<=30000;i++){
    const d=i/10
    machine.update(d/2,d,.05)
    for(let k=0;k<4;k++){
      assert.ok(Math.abs(hips[k].distanceTo(knees[k])-3.27)<1e-6)
      assert.ok(Math.abs(knees[k].distanceTo(ankles[k])-6.02)<1e-6)
      if(T.MathUtils.euclideanModulo(d/6-offsets[k],1)>.68){
        last[k]=null
        continue
      }
      point.set(0,-.625,0).applyQuaternion(feet[k].quaternion)
      point.add(ankles[k])
      point.x+=d
      assert.ok(Math.abs(point.y-elevation(point.x,point.z))<.00001)
      if(last[k])assert.ok(last[k].distanceTo(point)<.00001)
      else last[k]=point.clone()
    }
  }
})

test('Rune stones stay grounded and drifting lights recycle beyond the player',()=>{
  const g=new T.Scene()
  const move=wayside(g,kit)
  const motes=g.children.find(o=>o.isPoints)
  const stones=g.children.filter(o=>o.name==='Rune stone')
  assert.equal(stones.length,6)
  for(const d of [12,146.49,146.51,667,44000]){
    move(d*.5,d)
    for(const stone of stones){
      const {x,y,z}=stone.position
      assert.ok(Math.abs(x)<=146.5&&Math.abs(z)>12)
      assert.equal(y,elevation(d+x,z))
    }
    for(const attr of Object.values(motes.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
  }
})

test('Landscape chunks recycle with matching positions, UVs, colors and normals',()=>{
  const g=new T.Scene()
  const land=createMeadow(g)
  for(const d of [0,22,23.99,24,74,915,3333,24000]){
    land.update(d/2,d)
    const strips=g.children.filter(o=>o.material?.isMeshLambertMaterial&&o.material.map).sort((a,b)=>a.position.x-b.position.x)
    assert.equal(strips.length,19)
    for(let i=1;i<strips.length;i++){
      const a=strips[i-1],b=strips[i]
      for(const attr of ['position','uv','normal','color']){
        const left=a.geometry.attributes[attr],right=b.geometry.attributes[attr]
        const rows=left.count/21
        for(let j=0;j<rows;j++)for(let k=0;k<left.itemSize;k++){
          const edgeDelta=attr==='position'&&k===0?a.position.x-b.position.x:0
          assert.ok(Math.abs(left.getComponent(left.count-rows+j,k)-right.getComponent(j,k)+edgeDelta)<.0001)
        }
      }
    }
  }
})
