import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tempo,loopBars,orchestration} from '../src/music/orchestra/score.js'
import {openBank,orchestra} from '../src/music/orchestra/players.js'
import {createOrchestra,lengths} from '../src/music/orchestra/render.js'

const bank=readFileSync(new URL('../src/music/orchestra/players.bin',import.meta.url)).buffer

test('Every section has playable notes and fits on the stereo stage',()=>{
  const parts=orchestration()
  assert.equal(parts.length,loopBars+2)
  assert.equal(tempo.length,parts.length)
  assert.deepEqual(parts.at(-1),[])
  const play=orchestra(openBank(bank))
  const widest=new Map()
  for(const event of parts.flat()){
    const {voice,note,time,length,pan,gain}=event
    assert.ok(Number.isInteger(note)&&note>=0&&note<128)
    assert.ok(time>=0&&time<12&&length>0&&length<=12)
    assert.ok(gain>0)
    if(!widest.has(voice)||Math.abs(pan)>Math.abs(widest.get(voice).pan))widest.set(voice,event)
  }
  for(const event of widest.values()){
    play(event,1,(data,pan)=>{
      assert.ok(Math.abs(pan)<=1,event.voice)
      assert.ok(data.every(Number.isFinite)&&data.some(x=>Math.abs(x)>1e-5),event.voice)
    })
  }
})

test('Orchestral tempo changes schedule complete bars with an identical concert opening',()=>{
  const next=createOrchestra(bank)
  const [left,right]=next()
  assert.equal(left.length,lengths[0])
  assert.notDeepEqual(left,right)
  assert.deepEqual([left,right],createOrchestra(bank,false)())
  assert.notEqual(lengths[0],lengths[1])
  assert.equal(next()[0].length,lengths[1])
  assert.equal(Math.round(lengths.reduce((a,b)=>a+b)/44100),192)
})
