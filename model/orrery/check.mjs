import * as T from 'three'
import assert from 'node:assert/strict'
import {hall} from './hall.js'
import {floors} from './joinery.js'
import {wings} from './rooms.js'
import {tracery} from './silhouette.js'
import {lower,ground} from './rowan.js'
import {route,move,stand,checkRoute,decks,c,e,k,descent as down,engineLoop} from './plan.js'
const house=new T.Group(),front=new T.Group(),roof=new T.Group()
house.add(front,roof)
floors(house);hall(house,front,roof,[]);wings(house,front,roof,[]);tracery(house)
const tick=[],rowan=lower(tick,house)
house.add(rowan)
house.updateMatrixWorld()
checkRoute();checkRoute(route.toReversed())
// Test both the walk surface and the triangles of the structure. Cast along
// each line of travel, subdividing at every change in grade.
const porchPath=[[-4.76,4.26],[-9.9,4.5],[-12.11,3.65],[-12.11,2.24],[-19.85,2.24]]
const bedroom=[[8.82,5.65],[12.565,5.65],[12.565,-2.748],[11.05,-2.748],[11.05,2.556],[18.544,2.556],[18.544,4.56]]
const walks=[
  [-17.65,engineLoop],
  [0,bedroom,3.43],[3.43,bedroom.toReversed(),0],
  [-6,[[.32,0],[-12.5,0],[-12.5,-4.8]]],
  [-6,[[.32,0],[12.47,0],[12.47,1.68],[16.68,1.68],[16.68,0],[20.55,0]]],
  [-6,[[.32,0],[3.56,0],[3.56,9.17]]],
  [0,down,-17.65],[-17.65,down.toReversed(),0],
  [0,route],[0,[[0,6.7],[-4.76,4.26],[-8.3,4.26]]],
  [0,porchPath],[0,porchPath.toReversed()],
  [0,[[0,6.7],[9,5.65],[10.7,5.65]]],
  [c,[[12.05,-12.48],[20.6,-12.48],[20.6,-10.6],[24,-10.6]]],
  [e,[[-16.9,2.45],[-20.48,2.45]]],[e,[[20.4,2.45],[24.51,2.45]]],
  [k,[[-8.05,2.18],[-8.6,4.25],[-8.6,7.29],[-14,7.29]]],
  [k,[[12.05,2.18],[12.05,7.28],[20.22,7.28],[20.22,2.18]]]
]
const rays=[],rc=new T.Raycaster()
for(const [y,path,expected=y] of walks){
  let p=stand(...path[0],y)
  assert.ok(p,'No start '+path[0])
  for(const [u,v] of path.slice(1)){
    const n=Math.ceil(Math.hypot(u-p.x,v-p.z)/.55)
    const dx=(u-p.x)/n,dz=(v-p.z)/n
    for(let i=1;i<=n;i++){
      const next=move(p,dx,dz)
      for(const H of [.48,1.63,1.94]){
        const o=new T.Vector3(p.x,p.y+H,p.z),dir=new T.Vector3(dx,next.y-p.y,dz)
        const len=dir.length()
        rays.push({o,dir:dir.normalize(),len})
      }
      p=next
    }
    assert.ok(Math.hypot(p.x-u,p.z-v)<.005,'Blocked at '+JSON.stringify(p)+' heading to '+u+','+v)
  }
  assert.ok(Math.abs(p.y-expected)<.005,`Arrived at ${p.y}, expected ${expected}`)
}
let overlaps=0
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),hit=new T.Vector3()
const bounds=new T.Box3(),end=new T.Vector3()
house.traverse(obj=>{
  if(!obj.isMesh)return
  const geo=obj.geometry,pos=geo.attributes.position,index=geo.index?.array
  geo.computeBoundingBox()
  const bb=geo.boundingBox.clone().applyMatrix4(obj.matrixWorld)
  const near=rays.filter(({o,dir,len})=>{end.copy(o).addScaledVector(dir,len);return bounds.makeEmpty().expandByPoint(o).expandByPoint(end).intersectsBox(bb)})
  if(!near.length)return
  // Bin each segment in world coordinates to avoid a full triangle scan per ray.
  const cells=new Map()
  const key=(x,y,z)=>Math.floor(x/2)*1e6+Math.floor(y/2)*1e3+Math.floor(z/2)
  function eachCell(box,fn){
    for(let x=box.min.x;x<=box.max.x+2;x+=2)for(let y=box.min.y;y<=box.max.y+2;y+=2)for(let z=box.min.z;z<=box.max.z+2;z+=2)fn(key(x,y,z))
  }
  for(const ray of near){
    const {o,dir,len}=ray
    end.copy(o).addScaledVector(dir,len)
    eachCell(bounds.makeEmpty().expandByPoint(o).expandByPoint(end),id=>{
      if(!cells.has(id))cells.set(id,[])
      cells.get(id).push(ray)
    })
  }
  function point(v,i){return v.fromBufferAttribute(pos,index?index[i]:i).applyMatrix4(obj.matrixWorld)}
  let fail=false
  const scan=id=>{
    if(fail||!cells.has(id))return
    for(const {o,dir,len} of cells.get(id)){
      rc.ray.set(o,dir)
      if(rc.ray.intersectTriangle(A,B,C,false,hit)&&hit.distanceTo(o)<=len){
        console.log('Intersected',obj.parent.name,obj.name,hit.toArray().map(n=>n.toFixed(2)));overlaps++;fail=true;return
      }
    }
  }
  for(let i=0;i<(index?.length||pos.count)&&!fail;i+=3){
    point(A,i);point(B,i+1);point(C,i+2)
    eachCell(bounds.makeEmpty().expandByPoint(A).expandByPoint(B).expandByPoint(C),scan)
  }
})
console.log(decks.filter(q=>q.len).length+' flights, '+walks.length+' routes, '+rays.length+' clearance checks.')
assert.equal(overlaps,0)

const part=name=>rowan.getObjectByName(name)
assert.ok(part('The forward lookout')&&part('Pilot’s Deck')&&part('Crystal chamber'))
// Check foot contact on the articulated drive before the birds take flight.
assert.ok(Math.abs(new T.Box3().setFromObject(part('Marching engine'),true).min.y-ground)<.002)
function expression(t){
  for(const animate of tick)animate(t)
  return [part('Breathing grille').scale.y,part('Starboard lens').rotation.y,part('Port lens').rotation.y,
    part('Starboard copper rain shutter').rotation.x,part('Port copper rain shutter').rotation.x]
}
const open=expression(0),blink=expression((1.44-1.03)/.43)
for(let i=0;i<open.length;i++)assert.ok(Math.abs(open[i]-blink[i])>.001)
assert.ok(blink[3]>1.4&&blink[4]>1.4)
console.log('Hull, feet, both eyes, blink and grille passed.')
