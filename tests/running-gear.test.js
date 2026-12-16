import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lap} from '../keep/circuit.js'
import {footfalls} from '../keep/footprints.js'
import {contact,transmission} from '../keep/running-gear.js'
import {sampleRate,voices} from '../keep/foley.js'

test('Every audible touchdown lands on its footprint, including the bridge and lap seam',()=>{
  let onBridge=0
  for(let index=0;index<lap.strides*4;index++){
    const {sole,load,lift,bridge}=contact(index)
    let contacts=0
    footfalls(index*lap.strideMeters/4,(x,z,weight,age,y)=>{
      if(Math.abs(age)>1e-6)return
      contacts++
      assert.ok(Math.hypot(x-sole[0],y-sole[1],z-sole[2])<1e-6)
    })
    assert.equal(contacts,1)
    assert.notDeepEqual(load,lift)
    assert.ok(bridge>=0&&bridge<=1)
    if(bridge===1)onBridge++
  }
  assert.ok(onBridge>0&&onBridge<lap.strides*4)
  const a=contact(0),b=contact(lap.strides*4)
  assert.ok(a.sole.every((x,i)=>Math.abs(x-b.sole[i])<1e-6))
})

test('Doorways continuously muffle the direct path, leaving room-dependent structural sound',()=>{
  const open=transmission('',35,0)
  assert.equal(open.direct,1)
  assert.equal(open.frame,0)
  let last=open
  for(let i=0;i<=100;i++){
    const mix=transmission('The Library',21,i/100)
    assert.ok(mix.direct<last.direct&&mix.cutoff<=last.cutoff)
    assert.ok(mix.frame>last.frame&&mix.timber>last.timber)
    last=mix
  }
  assert.ok(last.direct<.025&&last.cutoff<220)
  const low=transmission('Crystal Chamber',4,1)
  const high=transmission('Glass Promenade',44,1)
  assert.ok(low.frame>last.frame&&last.frame>high.frame)
  assert.ok(low.engine>0&&high.engine===0)
  assert.ok(low.timber<last.timber)
  assert.ok(high.glass>0&&last.glass===0)
})

test('Mechanical voices have headroom, clean ends and a longer, softer response through the frame',()=>{
  const bank=voices()
  const energy=clip=>clip.reduce((sum,v)=>sum+v*v,0)
  for(const variants of Object.values(bank)){
    assert.ok(variants.length>1)
    for(const clip of variants){
      assert.ok(clip.every(v=>Math.abs(v)<.95))
      assert.ok(energy(clip)>.001*sampleRate)
      assert.equal(Math.abs(clip[0]),0)
      assert.equal(Math.abs(clip.at(-1)),0)
    }
  }
  for(const clip of bank.chassis){
    assert.ok(energy(clip.subarray(0,.04*sampleRate))<energy(clip)*.03)
    assert.ok(energy(clip.subarray(.5*sampleRate))>energy(clip)*.02)
  }
})
