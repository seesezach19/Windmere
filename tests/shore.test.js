import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {drive} from '../keep/drive.js'
import {stride,speed,keepScale,loopDistance} from '../keep/model.js'
import {frame,grade,deck,lap,landmarks,outlines,stops} from '../keep/circuit.js'
import {basin,fracture,groundGeometry} from '../keep/shore.js'
import {brook} from '../keep/landforms.js'
import {skerries} from '../keep/crags.js'
import {channel} from '../keep/hanging-island.js'
import {meadows} from '../keep/flora.js'

const land=basin()
function edge(p,w){
  return [p.x+p.h*w,p.z+p.c*w]
}

test('The 12 minute walk reaches all eight surveyed stops and closes without a turn or speed jump',()=>{
  assert.equal(lap.distance,2304)
  assert.equal(lap.distance/speed,720)
  assert.equal(lap.distance/stride,320)
  assert.equal(stops.length,8)
  for(const {s,x,z,bearing,seconds,name} of stops){
    const p=frame(seconds*speed)
    assert.equal(p.s,s)
    assert.ok(Math.hypot(x-p.x,z-p.z)<.001,name)
    assert.ok(Math.abs(Math.cos(p.angle+(bearing-90)*Math.PI/180)-1)<1e-7,name)
  }
  for(let s=0;s<lap.distance;s+=.5){
    const p=frame(s),q=frame(s+.5)
    assert.deepEqual(p,frame(s-lap.distance))
    assert.deepEqual(p,frame(s+lap.distance))
    assert.ok(Math.abs(Math.hypot(q.x-p.x,q.z-p.z)-.5)<.001)
    assert.ok((q.x-p.x)*p.c-(q.z-p.z)*p.h>.499)
    assert.ok(Math.abs(q.y-p.y)<.045)
    assert.ok(Math.hypot(q.c-p.c,q.h-p.h)<.01)
  }
})

test('Coastline keeps the lake and outlet submerged, the western islet dry and the approaches level across both tracks',()=>{
  const {islandCenter,outletBridge,archOpening,twinFalls}=landmarks
  for(const {x,z} of [islandCenter,outletBridge,...twinFalls]){
    assert.ok(land.shore(x,z)<-5)
    assert.ok(land.sample(x,z).y<0)
  }
  for(const [x,z] of outlines.outlet)assert.ok(land.shore(x,z)<0)
  assert.ok(land.shore(-259,53)>5)
  assert.ok(land.path(archOpening.x,archOpening.z).d<.5)
  assert.ok(land.path(outletBridge.x,outletBridge.z).d<.5)
  for(let s=0;s<lap.distance;s++){
    const p=frame(s)
    if(s>292&&s<416)continue
    for(const w of [-20,-14,0,14,20]){
      const ground=land.sample(...edge(p,w))
      assert.ok(ground.q>0)
      assert.ok(Math.abs(ground.d-Math.abs(w))<.1)
      assert.equal(ground.y,grade(ground.s))
      if(w)assert.equal(ground.side,Math.sign(w))
    }
  }
})

test('A continuous bank slopes from Garden Overlook to the shallows beside Veil Falls',()=>{
  for(let s=730;s<=1160;s+=2){
    const p=frame(s)
    let previous=land.sample(...edge(p,-22)),water=false
    for(let d=23;d<=110;d++){
      const point=land.sample(...edge(p,-d)),{q,y}=point
      assert.ok(previous.y-y<2.1&&y-previous.y<.6,'abrupt step at '+[s,d])
      if(q<=0){
        const crossing=d-1+previous.q/(previous.q-q)
        const surface=land.sample(...edge(p,-crossing))
        assert.ok(crossing>=46&&Math.abs(surface.y)<.75,'bank cut short at '+[s,d])
        water=true
        break
      }
      previous=point
    }
    assert.ok(water,'missing waterline at '+s)
  }
  const {x,z}=landmarks.waterfallBase
  assert.ok(land.shore(x,z+25)<-10,'plunge pool filled in')
})

test('Elderwood screens the lake for the length of the pass and opens at both ends',()=>{
  const crest=s=>{
    const p=frame(s)
    let top=-Infinity
    for(let w=26;w<=135;w+=2)top=Math.max(top,land.sample(...edge(p,-w)).y-p.y)
    return top
  }
  for(let s=1570;s<=1710;s+=2)assert.ok(crest(s)>54,'gap in the ridge at '+s)
  for(const s of [1540,1760])assert.ok(crest(s)<5,'blocked overlook at '+s)
})

test('Elderwood spring flows downhill into open water with a submerged bed',()=>{
  let previous=Infinity
  for(let x=-277;x<=-151;x+=.5){
    const {z,y}=brook(x)
    assert.ok(previous>y)
    const bed=land.sample(x,z)
    assert.ok(bed.q<0&&bed.y<y,'dry stream at '+x)
    previous=y
  }
  assert.equal(previous,0)
  assert.ok(land.shore(-151,brook(-151).z)<0)
})

test('The working drive holds three shoes in the atlas frame and reaches every ankle through all 320 strides',()=>{
  const rig=new T.Group(),pose=drive(rig,keepScale)
  const legs=[['Hind port',0],['Hind starboard',.75],['Fore port',.5],['Fore starboard',.25]]
    .map(([name,offset])=>({foot:rig.getObjectByName(name+' shoe'),shin:rig.getObjectByName(name+' greave'),offset}))
  const a=new T.Vector3(),b=new T.Vector3(),point=new T.Vector3()
  const held=new Map(),initial=new Map()
  // Twelve samples per recovery stroke. Check actual output matrices after
  // solving the linkage, including the two extra strides past the last cycle.
  const samples=48
  for(let i=0;i<=lap.strides*samples;i++){
    const distance=i*stride/samples,p=frame(distance)
    pose(distance%loopDistance,p)
    rig.position.set(p.x,p.y,p.z)
    rig.rotation.y=p.angle
    rig.updateMatrixWorld()
    let contacts=0
    for(const {foot,shin,offset} of legs){
      const matrix=foot.matrixWorld
      if(!i)initial.set(foot,matrix.clone())
      if(i===samples*lap.strides)assert.ok(matrix.elements.every((v,k)=>Math.abs(v-initial.get(foot).elements[k])<1e-7))
      a.set(0,1.39,0).applyMatrix4(matrix)
      b.set(4.68,0,0).applyMatrix4(shin.matrixWorld)
      assert.ok(a.distanceTo(b)<1e-7,foot.name+' ankle at '+distance)
      point.setFromMatrixPosition(matrix)
      const surface=land.sample(point.x,point.z)
      assert.ok(surface.d+2.5<lap.designClearWidth/2)
      const ground=surface.s>=292&&surface.s<=416?grade(surface.s)+.064:surface.y+deck(surface.s)
      // Derive the planted interval from the assigned gait, independently
      // of observed altitude so an accidentally floating foot fails.
      const phase=(i/samples+offset)%1
      if(phase>.75){
        assert.ok(point.y>ground-.08)
        held.delete(foot)
        continue
      }
      contacts++
      assert.ok(Math.abs(point.y-ground)<1e-6)
      if(held.has(foot)){
        const fixed=held.get(foot)
        assert.ok(matrix.elements.every((v,k)=>Math.abs(v-fixed.elements[k])<1e-7),foot.name+' slipped at '+distance)
      }else held.set(foot,matrix.clone())
    }
    assert.ok(contacts>=3)
  }
})

test('Extended meadows keep one tile per patch, cull offscreen beds and skip reflections',()=>{
  const ground=groundGeometry(land),world=new T.Group()
  const plants=meadows(world,land,{},null,{ground})
  plants.finish()
  const p=frame(0),eye=new T.Vector3(p.x,p.y+2,p.z)
  const patches=world.children.filter(m=>m.geometry?.attributes.tile)
  const distant=['Far seed heads','Distant flowerbeds','Outcrops and lichen'].map(name=>world.getObjectByName(name))
  const all=[...patches,...distant]
  plants.cull(eye,false)
  const tiles=new Set(),point=new T.Vector3()
  let reach=0
  for(const mesh of patches){
    const {instanceCount,attributes:{tile,heights}}=mesh.geometry
    assert.ok(instanceCount>0&&instanceCount<=tile.count,mesh.name)
    for(let i=0;i<instanceCount;i++){
      const x=tile.getX(i),z=tile.getY(i),key=x+','+z
      assert.ok(!tiles.has(key),'Grass was submitted twice at '+key)
      tiles.add(key)
      const d=eye.distanceTo(point.set(x+1,heights.getX(i),z+1))
      reach=Math.max(d,reach)
      assert.ok(d<230)
    }
  }
  assert.ok(reach>210)
  for(const mesh of distant){
    const {instanceCount,attributes:{base}}=mesh.geometry
    assert.ok(instanceCount>0&&instanceCount<=base.count,mesh.name)
    let furthest=0
    for(let i=0;i<instanceCount;i++)furthest=Math.max(furthest,eye.distanceTo(point.fromBufferAttribute(base,i)))
    assert.ok(furthest>290,mesh.name)
  }
  const counts=()=>all.map(m=>m.geometry.instanceCount)
  const initial=counts()
  const camera=new T.PerspectiveCamera(40,1,.1,500)
  camera.position.copy(eye)
  camera.updateMatrixWorld()
  plants.cull(eye,false,camera)
  assert.ok(counts().every((n,i)=>n<initial[i]))
  plants.cull(eye,true,camera)
  assert.ok(all.every(m=>!m.visible&&m.geometry.instanceCount===0))
  plants.cull(eye,false)
  assert.deepEqual(counts(),initial)
})

test('Trees remain volumetric at every distance and both trunks and boulders clear the shoes',()=>{
  const world=new T.Group(),plants=meadows(world,land,{},null)
  plants.finish()
  const p=frame(0)
  plants.cull(new T.Vector3(p.x,p.y,p.z),false)
  let trees=0,rocks=0
  world.traverse(mesh=>{
    const g=mesh.geometry,base=g?.attributes.base
    if(!base)return
    const rock=mesh.name==='Outcrops and lichen'
    if(!rock&&!g.attributes.tone)return
    if(rock)rocks+=g.instanceCount
    else{
      trees+=g.instanceCount
      g.computeBoundingBox()
      const size=g.boundingBox.getSize(new T.Vector3())
      assert.ok(Math.min(size.x,size.y,size.z)>.1)
      assert.ok(g.index.count>24)
    }
    for(let i=0;i<g.instanceCount;i++){
      const {d}=land.path(base.getX(i),base.getZ(i))
      assert.ok(rock?d-base.getW(i)>19:d>24)
    }
  })
  assert.ok(trees>0&&rocks>0)
})

test('The cut in the cliff frames the island heel from Spillway Bridge',()=>{
  const bridge=frame(352)
  const lip=fracture(165)
  const ratio=(bridge.z+lip.t)/(bridge.z+145.46)
  assert.ok(Math.abs(bridge.x+(204.81-bridge.x)*ratio-165)<5)
  const bed=land.sample(165,-lip.t).y
  assert.ok(Math.abs(bed-(45+(49-45)*ratio))<10)
  for(const x of [117,217])assert.ok(land.sample(x,-fracture(x).t).y>bed+48)
})

test('Actual bridge and arch meshes span the route with enough headroom for the keep',()=>{
  // The tallest Collected House finial reaches 62.63 m. Allow for the
  // springs and lean across the full width of the moving structure.
  const clearance=64
  const world=new T.Group(),trees=[]
  skerries(world,{},land,{tree:(x,y,z)=>trees.push({x,y,z})})
  assert.ok(trees.length>0)
  const sanctuary=world.children.find(m=>m.name.startsWith('The Hanging Gardens'))
  assert.ok(sanctuary?.isMesh)
  for(const mesh of world.children){
    const {position,normal,style}=mesh.geometry.attributes
    for(const array of [position,normal,style])if(array)assert.ok(array.array.every(Number.isFinite),mesh.name)
  }
  // Each source must actually run over the lip of the hanging island.
  const {style,position}=sanctuary.geometry.attributes
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  const spring=world.getObjectByName('Elderwood spring')
  for(let x=-273;x<=-162;x+=.5){
    const {y,z}=brook(x)
    down.ray.origin.set(x,y+4,z)
    const [water]=down.intersectObject(spring)
    assert.equal(spring.geometry.attributes.style.getX(water.face.a),9,'blocked spring at '+x)
    assert.ok(water.point.y>land.sample(x,z).y,'missing water at '+x)
  }
  for(const {x,z} of landmarks.twinFalls){
    let hit=false
    for(let i=0;i<position.count;i++){
      if(style.getX(i)!==9)continue
      if(Math.abs(position.getX(i)-x)<1&&Math.abs(position.getZ(i)-z+6)<2&&
          Math.abs(position.getY(i)-148.4)<1)hit=true
    }
    assert.ok(hit,'missing stream at '+x)
    // Check the actual triangles all the way to the lip. The water must
    // stay above its bed and no turf or flowers may cover the channel.
    for(const d of [5.4,8,13,20,25]){
      const [centre,y]=channel({x,z},z-d)
      down.ray.origin.set(centre,y+8,z-d)
      const [water,bed]=down.intersectObject(sanctuary)
      assert.equal(style.getX(water.face.a),9,'blocked tributary at '+[centre,z-d])
      assert.equal(style.getX(bed.face.a),4,'missing stream bed at '+[centre,z-d])
      assert.ok(water.point.y>bed.point.y&&water.point.y-bed.point.y<1.5)
    }
  }
  for(const {x,y,z} of trees){
    const r=land.path(x,z)
    assert.ok(r.d>20||y>grade(r.s)+clearance)
  }
  // Keep the whole 48 m envelope clear, including on the approach where
  // moving the arch's lake-side foot can put stone in the tower's path.
  const formation=world.children.find(m=>m.name.includes('Stone Arch')).geometry
  const {position:arch,style:material,uv:access}=formation.attributes
  assert.equal(access.count,arch.count)
  assert.equal(access.normalized,true)
  let exposed=0,sheltered=0,reflected=0
  function checkPass(x,y,z){
    const {s,d}=land.path(x,z)
    if(d<lap.designClearWidth/2)assert.ok(y-grade(s)>clearance,'rock in the lane at '+s)
  }
  for(const mesh of world.children){
    if(!/^(Elderwood|Lake bank|Exposed beds|South shore|The broken escarpment|Basalt Bluffs)/.test(mesh.name))continue
    const pos=mesh.geometry.attributes.position
    for(let i=0;i<pos.count;i++)checkPass(pos.getX(i),pos.getY(i),pos.getZ(i))
  }
  for(let i=0;i<arch.count;i++){
    checkPass(arch.getX(i),arch.getY(i),arch.getZ(i))
    if(material.getX(i)!==-2||arch.getY(i)<74)continue
    const sky=access.getX(i),lake=access.getY(i)
    if(sky>.45)exposed++
    if(sky<.13)sheltered++
    if(sky<.35&&lake>.5)reflected++
  }
  assert.ok(exposed&&sheltered&&reflected,'expected open sky, deep shade and reflected lake light')
  // A tilted slab can bridge the lane even when its vertices are clear.
  const faces=formation.index.array
  // The low spur beside the falls is visible from both sides. Check for
  // open sheets even when the material renders both sides of a triangle.
  // Compare positions, since the closing seam has duplicate vertices.
  const edges=new Map()
  const key=i=>[arch.getX(i),arch.getY(i),arch.getZ(i)].map(n=>Math.round(n*1000)).join(',')
  for(let i=0;i<faces.length;i+=3){
    if(material.getX(faces[i])!==-2)continue
    for(let j=0;j<3;j++){
      const a=faces[i+j],b=faces[i+(j+1)%3]
      const x=(arch.getX(a)+arch.getX(b))*.5,z=(arch.getZ(a)+arch.getZ(b))*.5
      const y=(arch.getY(a)+arch.getY(b))*.5
      if(x<6||x>53||z< -237||z> -170||y<1||y>62)continue
      const u=key(a),v=key(b)
      if(u===v)continue
      const id=u<v?u+' '+v:v+' '+u
      edges.set(id,(edges.get(id)??0)+1)
    }
  }
  assert.ok(edges.size>0)
  for(const [edge,count] of edges)assert.ok(count>=2,'open edge at Veil Falls '+edge)
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i],b=faces[i+1],c=faces[i+2]
    const y=(arch.getY(a)+arch.getY(b)+arch.getY(c))/3
    if(y>80)continue
    checkPass((arch.getX(a)+arch.getX(b)+arch.getX(c))/3,y,(arch.getZ(a)+arch.getZ(b)+arch.getZ(c))/3)
  }
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,1,0))
  function above(s,w){
    const p=frame(s),[x,z]=edge(p,w)
    ray.ray.origin.set(x,p.y,z)
    return ray.intersectObjects(world.children)[0]?.distance
  }
  for(const w of [-19,0,19]){
    for(const s of [293,303,328,352,380,400,415]){
      assert.ok(above(s,w)<.1,'missing bridge deck at '+s)
    }
    for(const s of [1188,1216,1248,1278,1308,1344]){
      assert.ok(above(s,w)>clearance,'insufficient tunnel clearance at '+s)
    }
  }
})

test('Terrain patches share indexed vertices and continuously cover the walking surface',()=>{
  const g=groundGeometry(land)
  const {position,normal,survey,meadow}=g.attributes
  for(const attr of [position,normal,survey])assert.ok(attr.array.every(Number.isFinite))
  const used=new Uint8Array(position.count)
  let end=0
  for(const {start,count} of g.groups){
    assert.equal(start,end)
    assert.equal(count%3,0)
    end+=count
    for(let i=start;i<end;i++)used[g.index.array[i]]=1
  }
  assert.equal(end,g.index.count)
  // Test both diagonals of the graded, eroded mesh away from the track.
  // Soil sampling for object placement must agree with rendered faces.
  let checked=0
  for(let i=0;i<end;i+=3*907){
    const [a,b,c]=g.index.array.subarray(i,i+3)
    if(survey.getX(a)<36)continue
    const centroid=axis=>(position[axis](a)+position[axis](b)+position[axis](c))/3
    const surface=land.sample(centroid('getX'),centroid('getZ'))
    assert.ok(Math.abs(surface.y-centroid('getY'))<.001,'terrain lookup at face '+i/3)
    checked++
  }
  assert.ok(checked>500)
  let flowering=0
  for(let i=0;i<used.length;i++){
    const s=survey.getZ(i)
    if(meadow.getY(i)>0){
      const d=survey.getX(i)
      assert.ok(d>3&&d<52&&Math.abs(d-13.8)>2)
      assert.ok(s<290||s>421)
      assert.ok(survey.getY(i)>.4)
      flowering++
    }
    if(s>=292&&s<=416||survey.getX(i)>20)continue
    assert.ok(used[i])
    assert.ok(normal.getY(i)>.97)
    assert.ok(Math.abs(position.getY(i)-grade(s))<.001)
  }
  assert.ok(flowering>0)
})
