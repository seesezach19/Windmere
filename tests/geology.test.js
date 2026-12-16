import {test} from 'node:test'
import assert from 'node:assert/strict'
import {LinearMipmapLinearFilter,RepeatWrapping} from 'three'
import {stoneTexture} from '../keep/geology.js'
import {garland} from '../keep/garlands.js'
import {basin,course,bank,level} from '../keep/shore.js'

test('The shared relief map preserves detail across both wrapping boundaries',()=>{
  const map=stoneTexture()
  assert.equal(stoneTexture(),map)
  assert.equal(map.minFilter,LinearMipmapLinearFilter)
  assert.equal(map.generateMipmaps,true)
  assert.equal(map.wrapS,RepeatWrapping)
  assert.equal(map.wrapT,RepeatWrapping)
  const {data,width,height}=map.image
  // Compare the change in ambient occlusion and mineral tint between
  // neighbouring texels along the seam to the average across the interior.
  for(const alongX of [false,true]){
    let whole=0,border=0
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=4*(x+y*width)
      const j=4*(alongX?(x+1)%width+y*width:x+((y+1)%height)*width)
      const delta=Math.abs(data[i+2]-data[j+2])+Math.abs(data[i+3]-data[j+3])
      if(i>j)border+=delta
      whole+=delta
    }
    assert.ok(whole>width*height)
    assert.ok(border*(alongX?width:height)<whole*1.5)
  }
})

test('Trailing growth is attached at the crown and moves most at the free end',()=>{
  const stem=[]
  function surface(m,n,paint,vertex){
    if(stem.length)return
    for(let i=0;i<=n;i++)stem.push(vertex(0,i/n,0,i))
  }
  garland(surface,8,.71,t=>[2,20-14*t,9,1-t])
  assert.equal(stem[0][4],0)
  assert.equal(stem.at(-1)[4],1)
  for(let j=1;j<stem.length;j++)assert.ok(stem[j][4]>stem[j-1][4])
})

test('The mountain pass stays open past the arch, framed by higher shoulders',()=>{
  const land=basin()
  for(let z=-600;z>=-900;z-=50){
    const centre=(z-420)*.203
    const floor=land.sample(centre,z).y
    assert.ok(floor<90)
    for(const side of [-1,1]){
      const shoulder=land.sample(centre+side*220,z).y
      assert.ok(shoulder>floor+32)
    }
  }
})

test('The high ridges join both sides of the arch and enclose the headwaters',()=>{
  const land=basin()
  for(let z=-376;z>=-525;z--){
    const x=course(z),width=bank(z),h=level(z)
    const channel=land.sample(x,z)
    assert.ok(channel.y<h&&channel.q<0,'dry stream at '+z)
    for(const side of [-1,1]){
      const bankTop=land.sample(x+side*(width+10),z)
      assert.ok(bankTop.y>h&&bankTop.q>0,'open edge at '+z)
    }
  }
  assert.ok(land.sample(course(-550),-550).y>level(-550))
  for(let x=40;x<=420;x+=10){
    const z=-354-.45*x+21*Math.sin(x*.022)
    assert.ok(land.sample(x,z).y>112,'gap in the eastern arm at '+x)
  }
  for(let z=-345;z>=-605;z-=10){
    const x=-246+.49*(z+330)+21*Math.sin(z*.023)
    assert.ok(land.sample(x,z).y>112,'gap in the western arm at '+z)
  }
})
