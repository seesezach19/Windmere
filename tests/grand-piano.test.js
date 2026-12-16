import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,MeshStandardMaterial,Matrix4} from 'three'
import {keyboard} from '../keep/grand-piano.js'
import {pianoRoll,travel} from '../keep/piano-roll.js'

const roll=pianoRoll(readFileSync(new URL('../soundtrack/A Waltz for Old Rowan.mid',import.meta.url)))

test('Windmere uses the original attacks, releases and sustain changes',()=>{
  assert.equal(roll.slice(0,88).flat().length,1013)
  assert.equal(roll[88].length,123)
  const first=roll[50-21][0]
  assert.equal(first.start,0)
  assert.ok(Math.abs(first.end-2.2863)<.001)
  assert.equal(travel(roll[50-21],.3),1)
  assert.equal(travel(roll[88],.3),1)
  assert.equal(travel(roll[88],0),0)
  for(const lane of roll){
    assert.ok(lane.every(s=>s.end>s.start&&s.end<=180))
    assert.equal(travel(lane,181),0)
  }
})

test('The shorter recordings preserve separate attacks and pedal movements through the last bar',()=>{
  for(const [file,notes,pedals,rate,length] of [
    ['80 - The Lake Keeps the Stars',458,54,1,120],
    ['128 - Swallow Post',834,100,127/128,120.945]
  ]){
    const lanes=pianoRoll(readFileSync(new URL('../soundtrack/'+file+'.mid',import.meta.url)))
    assert.equal(lanes.slice(0,88).flat().length,notes)
    assert.equal(lanes[88].length,pedals)
    const last=Math.max(...lanes.flat().map(n=>n.end))/rate
    assert.ok(last>length-1&&last<length)
  }
})

test('A grand has A0 through C8, with a separate pedal and no stuck keys on seek',()=>{
  const root=new Group(),mat=new MeshStandardMaterial()
  keyboard(root,mat,mat,mat)
  const [white,black,pedal]=root.children
  assert.equal(white.count,52)
  assert.equal(black.count,36)
  const transform=(mesh,i)=>{
    const matrix=new Matrix4()
    mesh.getMatrixAt(i,matrix)
    return matrix.elements
  }
  const spans=Array.from({length:89},()=>[])
  for(const i of [0,1,87,88])spans[i].push({start:10,end:11,velocity:90})
  root.userData.playhead(spans,10.5)
  assert.ok(transform(white,0)[6]>0&&transform(white,51)[6]>0)
  assert.ok(transform(black,0)[6]>0)
  assert.equal(transform(white,1)[6],0)
  assert.ok(transform(white,0)[12]<transform(black,0)[12]&&transform(black,0)[12]<transform(white,1)[12])
  assert.ok(pedal.rotation.x>0)
  root.userData.playhead(spans,3)
  assert.equal(transform(black,0)[6],0)
  root.userData.playhead(roll,.2)
  assert.ok(pedal.rotation.x>0)
  root.userData.playhead(null)
  assert.equal(pedal.rotation.x,0)
  for(const mesh of [white,black])for(let i=0;i<mesh.count;i++)assert.equal(transform(mesh,i)[6],0)
})

test('MIDI tempo changes, running status, velocity-zero releases and rapid repeats',()=>{
  const track=[0,144,60,96,96,60,0,0,255,81,3,15,66,64,0,144,62,88,96,128,62,90,0,255,47,0]
  const score=pianoRoll(Uint8Array.of(77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,0,0,0,track.length,...track))
  assert.equal(score[39][0].end,.5)
  assert.equal(score[41][0].end,1.5)
  const repeat=[{start:0,end:.08,velocity:50},{start:.08,end:.17,velocity:40}]
  assert.equal(travel(repeat,0),1)
  assert.ok(travel(repeat,.05)<.1)
  assert.equal(travel(repeat,.08),1)
})
