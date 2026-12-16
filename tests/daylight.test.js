import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {lap,frame} from '../keep/circuit.js'
import {lightPreset,presets,daylight} from '../keep/daylight.js'
import {toLake,toChassis,surveyCamera,vistas} from '../keep/vistas.js'

test('Three fixed lights, with legacy clock links mapped to the matching mood',()=>{
  assert.deepEqual(Object.keys(presets),['day','golden','night'])
  for(const [value,key] of [[null,'day'],['dawn','golden'],['day','day'],['dusk','golden'],['17.5','golden'],
    ['-1','night'],['not-valid','day'],['0','night'],['night','night'],['golden','golden']]){
    assert.equal(lightPreset(value),key)
  }
  const sky=daylight()
  assert.equal(sky.update(presets.day).daylight.value,1)
  assert.ok(sky.update(presets.golden).twilight.value>.45)
  assert.equal(sky.update(presets.night).daylight.value,0)
})
test('Light directions stay fixed while the walk and weather advance',()=>{
  const sky=daylight()
  for(const preset of Object.values(presets)){
    const {sunDir,solar,moon,tonality}=sky.update(preset)
    const direction=sunDir.value.clone()
    assert.ok(direction.y>0)
    assert.ok(Math.abs(direction.length()-1)<1e-9)
    assert.deepEqual(direction,preset.level?solar.value:moon.value)
    for(let t=0;t<lap.seconds*2;t+=1){
      tonality.value.multiplyScalar(.45)
      sky.update(preset)
      assert.deepEqual(sunDir.value,direction)
      assert.deepEqual(tonality.value.toArray(),preset.light)
    }
  }
})
test('Each vista stays anchored to the lake across the walk and a camera orbit',()=>{
  const p=frame(0),eye=new T.PerspectiveCamera(50,1.78,.1,3200)
  const orbit={target:new T.Vector3(),minDistance:1.4,maxDistance:186,update(){}}
  const survey=surveyCamera(eye,orbit)
  for(const [name,[,position,target]] of Object.entries(vistas)){
    survey.start(name,p)
    const look=new T.Vector3(...target),at=new T.Vector3(...position)
    assert.ok(eye.position.distanceTo(orbit.target)>orbit.minDistance)
    assert.ok(eye.position.distanceTo(orbit.target)<orbit.maxDistance)
    for(let d=0;d<=lap.distance;d+=4){
      const station=frame(d)
      survey.follow(station)
      if(d===60){
        eye.position.add(new T.Vector3(2,4,0))
        at.add(new T.Vector3(2*station.c,4,-2*station.h))
      }
      assert.ok(eye.position.distanceTo(toChassis(at.clone(),station))<1e-8)
      assert.ok(look.distanceTo(toLake(orbit.target.clone(),station))<1e-8)
    }
    survey.stop()
    assert.equal(survey.current,'')
    assert.equal(orbit.minDistance,1.4)
    assert.equal(orbit.maxDistance,186)
  }
})

test('Switching directly between closeups preserves the chase camera limits',()=>{
  const orbit={target:new T.Vector3(),minDistance:1.4,maxDistance:232,update(){}}
  const camera=new T.PerspectiveCamera(60,.5,.12,3200)
  const survey=surveyCamera(camera,orbit)
  for(const id of ['shore','canopy']){
    survey.start(id,frame(0))
    const eye=toLake(camera.position.clone(),frame(0))
    assert.ok(eye.distanceTo(new T.Vector3(...vistas[id][1]))<1e-7)
  }
  survey.start('lake',frame(0))
  const overlook=toLake(camera.position.clone(),frame(0))
  assert.ok(overlook.z<260&&overlook.y>60,'narrow view stays in front of the southern forest')
  survey.start('island',frame(0))
  const island=toLake(camera.position.clone(),frame(0))
  assert.ok(island.z<200&&island.y>=44,'portrait camera keeps both plunge pools visible')
  survey.stop()
  assert.equal(orbit.minDistance,1.4)
  assert.equal(orbit.maxDistance,232)
})
