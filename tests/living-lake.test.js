import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {passage,moonray} from '../keep/moonray.js'
import {frame,lap} from '../keep/circuit.js'
import {coastline} from '../keep/shore.js'
import {listener,strikeAt} from '../keep/ambience.js'
import {pianoPresence,pianoLevel,acousticShelter} from '../keep/acoustics.js'
import {voyager} from '../keep/aboard.js'

test('Exterior piano boost fades through the porch door and preserves the indoor mix',()=>{
  const outside=pianoLevel(0,acousticShelter(null,''))
  assert.ok(Math.abs(20*Math.log10(outside/.14)-5)<.1)
  let last=outside
  for(let i=-25;i<=40;i++){
    const view={x:-14.88+i/10,z:2,height:0}
    const level=pianoLevel(pianoPresence(view),acousticShelter(view,i<0?'Sunset Porch':'The Library'))
    assert.ok(level<=last&&last-level<.004)
    last=level
  }
  assert.equal(last,.14)
  assert.ok(Math.abs(pianoLevel(1,1)-1.16)<1e-12)
})

test('The piano swells continuously from the gallery and foyer, without leaking through floors',()=>{
  const music=voyager(1,'music')
  const at=(x,z,height=music.view.height)=>pianoPresence({x,z,height})
  assert.equal(pianoPresence(null),0)
  assert.equal(pianoPresence(voyager(1,'hall').view),0)
  assert.ok(pianoPresence(music.view)>.95)
  music.sit(true)
  assert.equal(pianoPresence(music.view),1)
  for(const path of [s=>at(-6-s,-12.48),s=>at(-7.48,-14+s)]){
    let previous=path(-3.5)
    assert.equal(previous,0)
    for(let i=-34;i<=14;i++){
      const value=path(i/10)
      assert.ok(value>=previous&&value-previous<.04)
      previous=value
    }
    assert.ok(previous>.43)
  }
  assert.equal(at(music.view.x,music.view.z,0),0)
  const loft=at(music.view.x,music.view.z,music.view.height+5.42)
  assert.ok(loft>0&&loft<.5)
})

test('Water sounds attenuate and switch sides correctly on turns',()=>{
  const camera=new T.PerspectiveCamera()
  for(const s of [0,440,1055,1690,2275]){
    const p=frame(s),eye=new T.Vector3(p.x,p.y,p.z)
    camera.rotation.y=0
    camera.updateMatrixWorld()
    const place=listener(eye,p,camera)
    const a=place(p.x+25*p.c,p.y,p.z-25*p.h,25)
    assert.ok(a.pan>.8&&Math.abs(a.level-.5)<1e-5)
    camera.rotation.y=Math.PI
    camera.updateMatrixWorld()
    const b=listener(eye,p,camera)(p.x+250*p.c,p.y,p.z-250*p.h,25)
    assert.ok(b.pan<-.8&&b.level<.01)
  }
  assert.equal(strikeAt(lap.distance),lap.strides*4)
  assert.equal(strikeAt(1.79),0)
  assert.equal(strikeAt(1.8),1)
})

test('Moonray follows open water at night, dives away and stays hidden in daylight',()=>{
  const {shore}=coastline()
  const world=new T.Group(),daylight={value:0}
  const visit=moonray(world,{daylight}),eye=new T.Vector3(145,44,285)
  const mesh=world.children[0]
  for(let t=0;t<lap.seconds;t+=.25){
    visit(t,eye)
    const q=passage(t)
    assert.equal(mesh.visible,!!q)
    if(!q)continue
    assert.ok(q.depth>5.1&&q.depth<20)
    for(const side of [-25,0,25]){
      const x=q.x-Math.sin(q.course)*side,z=q.z+Math.cos(q.course)*side
      assert.ok(shore(x,z)<-18)
    }
  }
  assert.ok(passage(60))
  assert.equal(passage(lap.seconds+60),null)
  daylight.value=1
  visit(60,eye)
  assert.ok(!mesh.visible)
})

test('Sunset Porch can open on its lake seat and the visitor can still stand up',()=>{
  const walk=voyager(1,'gallery')
  walk.sit(true,'lake')
  assert.equal(walk.seat.name,'Lake')
  assert.ok(walk.seated)
  walk.sit(true)
  assert.ok(!walk.seated)
})
