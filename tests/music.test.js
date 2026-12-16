import test from 'node:test'
import assert from 'node:assert/strict'
import {bpm,score,loopBars,concertBars} from '../src/music/score.js'
import {createRenderer,barFrames,rate} from '../src/music/render.js'
import {perform} from '../src/music/instruments.js'

test('The repeating score and its concert cadence fit their bar lines',()=>{
  assert.equal(barFrames*concertBars/rate,144)
  assert.equal(concertBars-loopBars,2)
  const parts=score()
  const voices=new Map()
  for(const event of parts){
    assert.ok(event.beat>=0&&event.beat<concertBars*4)
    assert.ok(event.length>0&&event.length<12)
    assert.ok(Number.isInteger(event.note)&&event.note>=0&&event.note<128)
    assert.ok(Math.abs(event.pan)<=1&&event.level>0)
    if(!voices.has(event.voice)||Math.abs(event.pan)>Math.abs(voices.get(event.voice).pan))
      voices.set(event.voice,event)
  }
  assert.ok(parts.some(e=>e.beat===loopBars*4&&e.voice==='glass'))
  // Exercise the widest pan of each instrument, including stereo pairs.
  for(const event of voices.values()){
    perform(event,(data,pan)=>{
      assert.ok(Math.abs(pan)<=1,event.voice)
      assert.ok(data.length&&data.every(Number.isFinite),event.voice)
    })
  }
})

test('Viewer and WAV start with the same stereo mix',()=>{
  const [l,r]=createRenderer()()
  assert.equal(l.length,rate*4*60/bpm)
  assert.equal(r.length,l.length)
  assert.deepEqual([l,r],createRenderer(false)())
  assert.notDeepEqual(l,r)
  for(const channel of [l,r]){
    assert.ok(channel.every(s=>Math.abs(s)<1))
    assert.ok(channel.some(s=>Math.abs(s)>.1))
  }
})
