import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {drive} from '../keep/drive.js'
import {frame,lap} from '../keep/circuit.js'
import {footfalls,treadMap} from '../keep/footprints.js'
import {ribbons} from '../keep/groundcover.js'
import {surveyCamera} from '../keep/vistas.js'

test('Pressed grass stays under the actual loaded shoes through bends and the lap seam',()=>{
  const rig=new T.Group(),pose=drive(rig,2)
  const point=new T.Vector3()
  for(let s=.2;s<=lap.distance+1;s+=7.47){
    const station=frame(s),marks=[]
    rig.position.set(station.x,station.y,station.z)
    rig.rotation.y=station.angle
    pose(s%(lap.strideMeters*6),station)
    rig.updateMatrixWorld()
    footfalls(station.s,(x,z,w)=>{if(w===1)marks.push([x,z])})
    assert.equal(marks.length,3)
    for(const [name,phase] of [['Hind port',0],['Hind starboard',.75],['Fore port',.5],['Fore starboard',.25]]){
      if((s/lap.strideMeters+phase)%1>=.75)continue
      point.setFromMatrixPosition(rig.getObjectByName(name+' shoe').matrixWorld)
      assert.ok(marks.some(([x,z])=>Math.hypot(point.x-x,point.z-z)<1e-6),name+' near '+s)
    }
  }
})

test('A footprint spreads outwards, holds, relaxes and disappears without leaving marks after a jump',()=>{
  const {update,uniforms}=treadMap(),map=uniforms.tread.value
  const {data,width}=map.image,bounds=uniforms.treadBounds.value
  const marks=[]
  footfalls(0,(x,z,w)=>marks.push({x,z,w}))
  const {x,z}=marks[0]
  function value(s,dx=0,channel=2){
    update(frame(s))
    const i=Math.floor((x+dx-bounds.x)*bounds.z*width)
    const j=Math.floor((z-bounds.y)*bounds.z*width)
    return data[(j*width+i)*4+channel]
  }
  assert.equal(value(-.5),0)
  assert.ok(value(-.15)>0&&value(-.15)<255)
  assert.equal(value(0),255)
  const version=map.version
  assert.ok(value(0,-1,0)<128&&value(0,1,0)>128)
  assert.equal(map.version,version)
  assert.equal(value(5),255)
  assert.ok(value(8)>value(14)&&value(14)>value(20))
  assert.equal(value(23),0)
  update(frame(1133))
  const snapshot=data.slice()
  update(frame(55))
  update(frame(1133))
  assert.deepEqual(data,snapshot)
  assert.equal(value(lap.distance),255)
})

test('Detailed and distant ribbons keep identical surviving roots and valid tapered geometry',()=>{
  for(const mobile of [false,true]){
    let roots,previous=Infinity
    for(const [i,straight] of [[0,false],[1,false],[1,true],[2,true],[3,true]]){
      const g=ribbons(i,mobile,straight)
      const {position,traits}=g.attributes
      const here=new Set()
      for(let j=0;j<position.count;j++){
        if(position.getY(j)===0)here.add(position.getX(j)+','+position.getZ(j))
        if(position.getY(j)===1)assert.equal(traits.getY(j),0)
      }
      assert.ok(g.index.array.every(k=>k<position.count))
      assert.ok(g.index.count<previous)
      if(roots)assert.ok([...here].every(key=>roots.has(key)))
      if(i===1)assert.equal(here.size,roots.size)
      assert.ok(here.size>0)
      roots=here;previous=g.index.count
    }
  }
})

test('Giant Footsteps rides beside the keep and can return to a lake overlook',()=>{
  const camera=new T.PerspectiveCamera(32,1.78,.12,3200)
  const controls={target:new T.Vector3(),minDistance:1.4,maxDistance:232,update(){}}
  const survey=surveyCamera(camera,controls)
  survey.start('footsteps',frame(83))
  assert.equal(survey.anchored,false)
  const eye=camera.position.clone(),aim=controls.target.clone()
  for(const station of [115,720,1133,2291,0]){
    survey.follow(frame(station))
    assert.ok(camera.position.equals(eye)&&controls.target.equals(aim))
  }
  survey.start('glade',frame(0))
  assert.equal(survey.anchored,true)
  survey.stop()
  assert.equal(survey.anchored,false)
})
