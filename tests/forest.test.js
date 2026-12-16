import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {forest} from '../keep/forest.js'
import {seed} from '../keep/studio.js'

test('All tree distances preserve the cutout canopy and feed the same shadow pass',()=>{
  const world=new T.Group()
  let capture
  const shared={setupGrove:(trees,groups,material)=>{capture={trees,groups,material}}}
  const woods=forest(world,shared,seed(475))
  for(const kind of [1,4])for(const x of [8,110,280,330])woods.tree(x,0,0,10,kind)
  woods.finish()
  woods.cull(new T.Vector3(),false)
  const {groups,material}=capture
  assert.equal(groups.length,2)
  for(const levels of groups){
    let triangles=0
    for(const {mesh} of levels){
      const g=mesh.geometry,{position,normal,uv,tone}=g.attributes
      assert.equal(g.instanceCount,1)
      assert.ok(g.index.count/3>triangles)
      triangles=g.index.count/3
      for(const attribute of [position,normal,uv,tone])assert.ok(attribute.array.every(Number.isFinite))
      let foliage=0
      for(let i=0;i<tone.count;i++){
        const leaf=tone.getX(i)>0
        assert.equal(leaf,uv.getX(i)>=0,'Only woody vertices can omit the foliage tile')
        if(leaf)foliage++
      }
      assert.ok(foliage>0&&foliage<tone.count)
      assert.equal(mesh.material.uniforms.leaves.value,material.uniforms.leaves.value)
    }
    assert.ok(levels[0].mesh.geometry.index.count/3<=128)
    assert.equal(levels[1].mesh.material,material)
    assert.equal(levels[2].mesh.material,material)
  }
  const {uv}=groups[1][3].mesh.geometry.attributes
  assert.ok(uv.array.some(u=>u>2),'Foreground shoots include curved individual leaves')
  for(const [level,{mesh}] of groups[0].entries()){
    const {geometry:g}=mesh
    const tex=g.attributes.uv
    let needles=0
    for(let i=0;i<tex.count;i++)if(tex.getX(i)===5)needles++
    assert.equal(needles/3,level===3?3200:0,'Only the closest spruces have individual needles')
    assert.ok(g.index.count/3<11000)
  }
  const {image:{data,width,height}}=material.uniforms.leaves.value
  assert.equal(width,2*height)
  const side=height/2
  for(let k=0;k<8;k++){
    const x0=k%4*side,y0=Math.floor(k/4)*side
    let occupied=0
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const alpha=data[4*((y0+y)*width+x+x0)+3]
      if(alpha)occupied++
      if(!x||!y||x===side-1||y===side-1)assert.equal(alpha,0,'Cells need a transparent gutter')
    }
    const area=occupied/(side*side)
    assert.ok(area>.23&&area<.68,'Each twig tile has foliage and sky openings')
  }
})

test('Eight photographic leaf crops are folded around fixed stem anchors at physical scale',()=>{
  const world=new T.Group()
  let groups
  const shared={setupGrove:(_,batches)=>{groups=batches},viewHeight:{value:720}}
  const woods=forest(world,shared,seed(85))
  woods.tree(120,149,-150,48,4)
  woods.finish()
  const {geometry:g,material}=groups[1][3].mesh
  assert.equal(material.defines.INDIVIDUAL,1)
  assert.ok(groups[1].slice(0,3).every(({mesh})=>!mesh.geometry.attributes.shoot))
  assert.ok(groups[0].every(({mesh})=>!mesh.geometry.attributes.shoot))
  const {position,uv,shoot,ring}=g.attributes
  for(const attr of [shoot,ring])assert.ok(attr.array.every(Number.isFinite))
  const crops=new Set()
  let curved=0,folded=0,tips=0
  const offset=i=>new T.Vector3().fromBufferAttribute(shoot,i)
  const anchor=i=>new T.Vector3().fromBufferAttribute(position,i).addScaledVector(offset(i),-1/12)
  for(let i=0;i<uv.count;i++){
    if(uv.getX(i)<2)continue
    const tip=uv.getX(i)>3
    if(tip)tips++
    else crops.add(uv.getX(i))
    // The final row has a free tip, the optional middle row bends at half length.
    const vertices=shoot.getW(i+3)===1?6:9
    if(vertices===9)curved++
    else folded++
    const base=anchor(i)
    for(let j=i;j<i+vertices;j++){
      assert.ok(anchor(j).distanceTo(base)<1e-6,'Blade vertices share a stem')
      if(tip)assert.ok(uv.getX(j)>3&&uv.getX(j)<4&&uv.getY(j)>=0&&uv.getY(j)<=1)
      else assert.ok(uv.getX(j)>2&&uv.getX(j)<3&&uv.getY(j)>0&&uv.getY(j)<1)
    }
    const length=offset(i+1).distanceTo(offset(i+vertices-2))
    assert.ok(length>.04&&length<.162,'Blades stay within the real leaf size range in metres')
    const fold=offset(i+3).lerp(offset(i+5),.5).distanceTo(offset(i+4))
    assert.ok(fold>.0004,'The midrib stands off the edges')
    i+=vertices-1
  }
  assert.equal(crops.size,8)
  assert.ok(curved>=1000&&folded>=7000,'Detailed shoots and lighter outer leaves both survive batching')
  assert.ok(curved+folded-tips>5400,'Cherry crowns include real green leaves as well as blossom clusters')
  assert.ok(g.index.count/3<66000,'Keep the entire close crown under 66k triangles')
  assert.ok(g.userData.crownIndices/3<20000,'Distant veteran trees skip the fine twigs as well as blades')
  const camera=new T.PerspectiveCamera(55,16/9,.1,1000)
  function show(z,mirror=false){
    camera.position.set(120,164,z)
    camera.lookAt(120,164,-150)
    woods.cull(camera.position,mirror,camera)
  }
  show(150)
  assert.equal(g.instanceCount,1,'Ancient cherry retains the close bough silhouette')
  assert.equal(g.drawRange.count,g.userData.crownIndices)
  assert.ok(g.drawRange.count<g.index.count-3*(8*curved+4*folded),'Skip subpixel leaves and lateral shoots')
  show(-141)
  assert.equal(g.drawRange.count,g.index.count)
  show(-141,true)
  assert.equal(g.instanceCount,0)
  assert.equal(groups[1][1].mesh.geometry.instanceCount,1)
})

test('A study tree keeps its pose and distance level through mirror updates and small camera motions',()=>{
  let trees,groups
  const shared={setupGrove:(t,g)=>{trees=t;groups=g}}
  const woods=forest(new T.Group(),shared,seed(913))
  woods.tree(0,-4.4,0,10,6,[-1.07,.24,1.14])
  woods.tree(.01,-4.4,0,10,6)
  woods.tree(0,205,0,10,1)
  woods.tree(40,18,0,10,1,null,false)
  woods.finish()
  assert.equal(trees[1].length,1,'No random tree overlaps the fixed specimen')
  assert.equal(trees[0].length,0,'The meadow tree line also applies to elevated spurs')
  assert.deepEqual(trees[1][0].slice(4),[-1.07,.24,6,1.14])
  function level(z,mirror=false){
    woods.cull(new T.Vector3(0,0,z),mirror)
    return groups[1].findIndex(({mesh})=>mesh.visible)
  }
  assert.equal(level(34),3)
  assert.equal(level(35),3)
  assert.equal(level(100,true),0)
  assert.equal(level(35.7),3)
  assert.equal(level(36.8),2)
  assert.equal(level(34),2)
  assert.equal(level(32.5),3)
  assert.equal(level(110),2)
  assert.equal(level(280),1)
  assert.equal(level(280,true),0)
  assert.equal(level(330),0)
})

test('Orbiting past a foreground grove keeps every visible trunk rooted and full size',()=>{
  const world=new T.Group()
  let groups
  const woods=forest(world,{setupGrove:(_,g)=>{groups=g}},seed(83))
  // A spruce and a broadleaf directly between the orbit camera and the keep.
  woods.tree(0,0,44,24,1)
  woods.tree(5,0,50,27,6)
  woods.finish()
  const camera=new T.PerspectiveCamera(60,16/9,.1,1000)
  for(const x of [-22,0,18]){
    camera.position.set(x,28,90)
    camera.lookAt(0,19,0)
    woods.cull(camera.position,false,camera)
    for(const [family,expected] of [[0,[0,0,44,24]],[1,[5,0,50,27]]]){
      const visible=groups[family].filter(({mesh})=>mesh.visible)
      assert.equal(visible.length,1)
      assert.deepEqual(Array.from(visible[0].data.array.subarray(0,4)),expected)
    }
  }
})

test('Tall trees drop the individual leaf batch when their branches are beyond reach',()=>{
  let levels
  const shared={viewHeight:{value:720},setupGrove:(_,g)=>{levels=g[1]}}
  const woods=forest(new T.Group(),shared,seed(67))
  woods.tree(0,0,0,35,6)
  woods.finish()
  const camera=new T.PerspectiveCamera(55,16/9,.1,1000)
  camera.position.set(0,15,90)
  camera.lookAt(0,15,0)
  woods.cull(camera.position,false,camera)
  assert.equal(levels[2].mesh.geometry.instanceCount,1)
  camera.position.z=35
  woods.cull(camera.position,false,camera)
  assert.equal(levels[3].mesh.geometry.instanceCount,1)
})
