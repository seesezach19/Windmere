// From the project root run node model/Landscape/Research/count-plants.mjs
// Count submitted plant geometry after the real placement and culling steps.
// This is a static survey in lake coordinates. No renderer or GPU is used.
import * as T from 'three'
import {basin} from '../../../keep/shore.js'
import {meadows} from '../../../keep/flora.js'
import {skerries} from '../../../keep/crags.js'
import {herbs,reed} from '../../../keep/wild-herbs.js'
import {understory} from '../../../keep/understory.js'
import {vistas} from '../../../keep/vistas.js'

const world = new T.Group(), land = basin()
let trees, groups
const shared = {
  viewHeight: {value:720},
  setupGrove(items, batches) { trees = items; groups = batches }
}
const plants = meadows(world, land, shared, null)
skerries(world, shared, land, plants)
plants.finish()
world.updateMatrixWorld(true)
const aspect = 16/9
const lens = T.MathUtils.radToDeg(2 * Math.atan(Math.max(.518,.607/aspect)))
const camera = new T.PerspectiveCamera(lens, aspect, .12, 3200)
const grass = new Set(['Bentgrass','Wind meadow'])
const flowers = new Set(['Bellflowers and lupines',...herbs,reed,...understory.slice(0,2)])
const rocks = new Set(['Outcrops and lichen',...understory.slice(2)])
const tris = g => (g.index?.count ?? g.attributes.position.count) / 3
console.table(groups.map((levels,i) => ({
  family:i ? 'Broadleaf' : 'Spruce', planted:trees[i].length,
  ...Object.fromEntries(levels.map(({mesh},j) => ['level'+j,tris(mesh.geometry)]))
})))
const views = []
for (const [name,[,eye,target]] of Object.entries(vistas)) {
  camera.position.fromArray(eye)
  camera.lookAt(...target)
  camera.updateMatrixWorld(true)
  plants.cull(camera.position,false,camera)
  const row = {view:name, trees:0, treeTris:0, grassTris:0, flowerFernTris:0, petalTris:0, rockTris:0}
  world.traverseVisible(obj => {
    const g = obj.geometry
    if (!g?.isInstancedBufferGeometry) return
    const count = Math.min(tris(g), g.drawRange.count/3) * g.instanceCount
    if (g.attributes.habit && g.attributes.tone) {
      row.trees += g.instanceCount
      row.treeTris += count
    } else if (grass.has(obj.name)) row.grassTris += count
    else if (flowers.has(obj.name)) row.flowerFernTris += count
    else if (rocks.has(obj.name)) row.rockTris += count
    else if (obj.name === 'Cherry blossom in the breeze') row.petalTris += count
  })
  row.plantTris = row.treeTris + row.grassTris + row.flowerFernTris + row.petalTris
  views.push(row)
}
console.table(views)
