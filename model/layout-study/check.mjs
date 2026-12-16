// Flood the player center from the library entrance using 12.5 cm cells.
import {layout,canStand,roomAt} from './plans.js'
import assert from 'node:assert/strict'
for(const i of [0,1,2]){
  const p=layout(i)
  const nodes=new Map(),lookup=new Map()
  let number=0
  for(const floor of p.floors){
    const point=(x,z)=>Math.round(x*8)*1000+Math.round(z*8)+500
    const grid=new Set()
    for(let u=-216;u<=216;u++)for(let v=-108;v<=72;v++)
      if(canStand(floor,u/8,v/8))grid.add(point(u/8,v/8))
    for(const door of floor.doors){
      assert.ok(grid.has(point(door.x,door.z)),p.name+' '+floor.i+' blocked '+JSON.stringify(door))
      const panels=floor.walls.filter(s=>s.hole&&Math.abs(s.mx-door.x)+Math.abs(s.mz-door.z)<.01)
      assert.equal(panels.length,2,'Door must connect two open faces')
    }
    const counts=[]
    while(grid.size){
      const origin=grid.values().next().value,q=new Set([origin]),key=number++,ids=new Set()
      grid.delete(origin)
      for(const cell of q){
        const x=Math.floor(cell/1000)/8,z=(cell-x*8000-500)/8
        const r=roomAt(floor,x,z)
        ids.add(r.id)
        for(const step of [1,-1,1000,-1000])if(grid.delete(cell+step))q.add(cell+step)
      }
      counts.push([q.size,...ids])
      assert.ok(q.size>120,'Isolated pocket in '+p.name+' '+floor.i+' '+Array.from(ids).join(', '))
      {
        nodes.set(key,new Set())
        for(const id of ids){
          const name=floor.i+':'+id
          assert.ok(!lookup.has(name),name+' has disconnected areas')
          lookup.set(name,key)
        }
      }
    }
    console.log(p.letter,floor.i+4,counts.map(q=>q[0]+' cells '+q.slice(1).join(',')).join(' | '))
  }
  for(const id of ['aft','fore'])for(let l=0;l<4;l++){
    const a=lookup.get(l+':'+id),b=lookup.get((l+1)+':'+id)
    if(a!==undefined&&b!==undefined){nodes.get(a).add(b);nodes.get(b).add(a)}
  }
  const visited=new Set([lookup.get('0:entry')])
  for(const a of visited)for(const b of nodes.get(a))visited.add(b)
  for(const floor of p.floors)for(const r of floor.rooms)assert.ok(visited.has(lookup.get(floor.i+':'+r.id)),p.letter+' unreachable '+r.id)
}

