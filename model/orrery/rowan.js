import {Group} from 'three'
import {group,bench,m,tau} from '../../keep/studio.js'
import {drive} from '../../keep/drive.js'
import {manor} from '../../keep/manor.js'
import {chamber} from '../../keep/chamber.js'
import {heritage} from '../../keep/heritage.js'
import {lookoutFace} from '../../keep/lookout-face.js'
import {shoulders} from '../../keep/shoulders.js'
import {foredeck} from '../../keep/foredeck.js'
import {orchard} from '../../keep/orchard.js'
import {carve,opening} from '../../keep/apertures.js'
import {upperY} from '../../keep/plan.js'
import {walnut} from '../../keep/timber.js'
import {brass,black,slate} from './craft.js'
import {banner} from '../../keep/rigging.js'
import {light} from './joinery.js'
import {lowerInterior} from './service.js'
import {bed} from './flora.js'

// The original hull uses the deck of the old living quarters as its datum.
// The new astrological hall starts precisely there, in world metres.
const scale=2
export const ground=-upperY*scale
export function lower(tick,rooms,gear,design){
  const base=new Group()
  base.name='Old Rowan • lower house'
  base.position.y=ground
  const stride=drive(base,scale)
  const house=group(base,'Lower house')
  house.scale.setScalar(scale)
  const walls=group(house,'Existing manor')
  // Keep the three balcony lancets below the deepened walnut cornice.
  const birdbath=manor(walls,(design?.clockBayDrop??0)/scale,design ? .62/scale : 0)
  const birds=heritage(house)
  // These functions share the swallow's actual position. Keep the order
  // so each eye tracks this frame's bird before the copper lids close.
  const face=lookoutFace(house)
  const turn=chamber(house)
  const helm=foredeck(house)
  shoulders(house)
  let boat=design?null:orchard(house)
  // Cut only the prototype's own meshes. The high arch supplies the new
  // superstructure, sun clock and mill, above this original stone storey.
  for(const name of ['Astronomical lantern','High watch','Cartographer','East bell','Chamber spire','Lake clock','Sun clock • enamel and gilt']){
    walls.getObjectByName(name)?.removeFromParent()
  }
  for(const flag of walls.getObjectsByProperty('name','Royal standard'))flag.removeFromParent()
  // Keep the animated swallows out of the architectural cut.
  const flock=house.children.filter(o=>o.name==='Swallow')
  for(const bird of flock)bird.removeFromParent()
  carve(house,[opening(-50,50,upperY-.036,100,-50,50)])
  if(design)boat=orchard(house,design.dovecote)
  for(const bird of flock)house.add(bird)
  tick.push(seconds=>{
    if(!base.visible)return
    birdbath(seconds)
    const phase=(seconds*.43+1.03)%tau
    birds(phase,undefined,seconds)
    // Sweep around the new, deeper conservatory on the high part of the
    // loop. Keep the low pass across Rowan's nose in its original place.
    for(const bird of flock){
      const t=Math.min(1,Math.max(0,(bird.position.y-6.1)/2.89))
      bird.position.x+=3.82*t*t*(3-2*t)
    }
    face(phase)
    helm(phase)
    boat(phase)
    turn(seconds*.015)
  })
  const cornice=group(base,'Hull cornice',0,-ground,0)
  const b=bench(cornice)
  banner(cornice,-2.11,-.43,9.28,.14,.9)
  for(const [x,z] of [[1.62,7.92],[5.3,7.92],[12.29,3.73],[12.29,-3.73],[-10.63,2.91],[-10.63,-2.97]]){
    light(b,x,-2.21,z,1.11)
    b.rod(brass,[x,-1.91,z],[x,-.31,z],.033)
  }
  // The rear apple-deck ledge and its davits sit just below the gallery.
  if(!design){
    for(let i=0;i<4;i++)bed(b,-7.82+i*1.65,-.036,-14.91,1.63,.27,.54,28,true)
    b.box(walnut,-5.01,-.134,-14.9,6.45,.435,.57)
    b.box(m.brass,-5.01,.061,-15.17,6.48,.078,.056)
  }
  for(const [h,H,d,f] of [[-.46,.44,15.68,walnut],[-.58,.094,15.87,brass],[-.28,.24,15.92,slate],[-.13,.086,16.11,m.gold]]){
    b.box(f,0,h,0,21.53+(d-15.68)*.5,H,d)
  }
  // Curving knees carry the library and east wing to the old gunwales.
  for(const j of [-1,1]){
    for(const z of j<0?[-1.68,2,5.45]:[-3.84,5.62]){
      const u=j<0?-21.44:20.66
      const start=j<0?-15.06:9.19
      // Start the aft knee on the solid corner post behind the starboard
      // lancet, then sweep forward to the same bearing under the vault.
      const aft=design&&j>0&&z<0
      const path=[[start,-6.37,aft?-6.08:z*.91],[start+j*.51,-3.87,aft?-6.09:z*.97],
        [u*.68+start*.32,-1.44,aft?-5.31:z],[u,-.45,z]]
      b.line(black,path,.314,18,8)
      b.line(brass,path.map(([x,y,z])=>[x+j*.09,y-.176,z+.239]),.074,18)
      if(!design||j>0)b.rod(walnut,[start,-1.18,aft?-6.08:z],[u,-.42,z],.158,.26)
      b.drum(brass,start,-6.32,path[0][2],.453,.32,.392,10)
      if(j<0){
        if(design){
          b.box(walnut,-16.19,-.45,z,11.09,.36,.43)
          b.box(brass,-16.19,-.631,z,11.08,.047,.434)
          for(const x of [-21.31,-19.8,-14.95,-10.89]){
            b.box(black,x,-.46,z,.25,.43,.48)
            b.box(m.gold,x,-.46,z,.076,.47,.49)
          }
        }else b.box(walnut,-17.91,-.45,z,8.27,.29,.34)
        b.rod(walnut,[-10,-6.62,z*.91],[start,-6.62,z*.91],.27)
        b.drum(walnut,start,-6.57,z*.91,.29,.57,.36,10)
        b.drum(m.gold,start,-6.19,z*.91,.396,.066,.39,10)
        b.line(brass,[[start,-6.74,z*.91],[-14,-7.04,z*.91],[-10.45,-7.46,z*.91]],.072,10)
      }
    }
  }
  b.end()
  const suite=lowerInterior(base,house,cornice,tick,design)
  if(rooms){
    rooms.add(suite)
    suite.position.y=0
  }
  // The hull rides the body's suspension. The leg solver stays in road
  // coordinates so a planted shoe cannot slide as the decks rock.
  if(gear){
    gear.engine=base.getObjectByName('Marching engine')
    gear.advance=stride
    gear.engine.removeFromParent()
  }
  return base
}
