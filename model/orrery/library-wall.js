import * as T from 'three'
import {m,half,pi} from '../../keep/studio.js'
import {foil,teal,star,flat} from '../../keep/enamel.js'
import {walnut,mahogany} from '../../keep/timber.js'
import {atlas,panorama} from './cartography.js'

const sides=[-1,1]

// x measures south from the hearth along the library face of the shared
// wall. The stone opening is centred on 4.25 and springs at 2.4145 m.
function picture(b,art,x,y,w,h){
  b.box(walnut,x,y,.103,w+.216,h+.217,.119)
  b.put(art,new T.PlaneGeometry(w,h),x,y,.168)
  for(const s of sides){
    for(const [f,d,t,z] of [[foil,.008,.035,.18],[m.ebony,.045,.063,.191],
      [mahogany,.089,.065,.18],[m.gold,.113,.021,.159]]){
      b.box(f,x+s*(w/2+d),y,z,t,h+2*d+t,.054)
      b.box(f,x,y+s*(h/2+d),z,w+2*d-t,t,.054)
    }
    for(const j of sides){
      const u=x+s*(w/2+.054),v=y+j*(h/2+.054)
      b.box(m.brass,u,v,.216,.142,.142,.027,[0,0,pi/4])
      b.ball(foil,u,v,.237,.047,.047,.022,10)
    }
  }
}

export function libraryWall(b){
  b.local(-6.18,0,0,-half)
  // Stop the dado at both door jambs. Run its cap and brass stringing
  // through the end pilasters, leaving the walk opening unobstructed.
  for(const [left,right,count] of [[-2.29,2.65,5],[5.85,6.97,1]]){
    const x=(left+right)/2,w=right-left,d=w/count
    b.box(walnut,x,.62,.032,w,1.24,.104)
    for(let j=0;j<count;j++){
      const u=left+(j+.5)*d
      b.box(mahogany,u,.638,.096,d-.1,.986,.055)
      b.box(m.brass,u,.638,.124,d-.17,.905,.018)
      b.box(walnut,u,.638,.14,d-.195,.88,.032)
    }
    for(const [f,y,h,z] of [[m.ebony,.079,.134,.16],[mahogany,1.18,.084,.146],[m.brass,1.246,.039,.168],[walnut,1.294,.064,.185]]){
      b.box(f,x,y,z*.5,w,h,z)
    }
  }
  const x=.12
  b.box(m.cream,x,2.736,.014,4.64,2.953,.061)
  picture(b,atlas,x,2.73,3.966,2.202)
  // One long painted frieze across the cornice, with the gilded disc
  // directly above the arch. The hearth shelves terminate at the left stile.
  b.box(walnut,2.28,6.015,.019,9.41,3.71,.082)
  picture(b,panorama,2.28,5.695,8.86,2.492)
  for(const [y,h,d,f] of [[4.165,.066,.157,m.gold],[4.25,.124,.234,walnut],[4.335,.051,.251,mahogany],
    [7.144,.103,.227,mahogany],[7.21,.041,.255,foil],[7.347,.228,.29,walnut],[7.519,.144,.35,m.ebony]]){
    b.box(f,2.28,y,d/2,9.32,h,d)
  }
  for(let j=0;j<39;j++)b.box(m.oak,-2.172+j*.234,7.337,.163,.09,.151,.087)
  for(const u of [-2.135,2.437,6.072,6.751]){
    b.box(walnut,u,2.093,.083,.235,4.177,.184)
    b.box(mahogany,u,2.14,.183,.147,3.91,.054)
    for(const s of sides)b.box(m.brass,u+s*.057,2.266,.216,.013,3.579,.017)
    for(const [y,h,d,f] of [[.11,.197,.247,m.ebony],[.228,.039,.243,m.gold],[1.263,.122,.231,walnut],
      [3.845,.12,.21,mahogany],[3.943,.061,.23,foil],[4.066,.193,.268,walnut]]){
      b.box(f,u,y,d/2,.11+d,h,d)
    }
    b.box(teal,u,2.63,.229,.151,.151,.04,[0,0,pi/4])
    star(b,foil,u,2.63,.252,.093)
  }
  // Wall-mounted brass gallery lamp. The narrow shade is reflected along
  // the chart's upper moulding, with a matching pool in golden-hour.js.
  for(const s of sides){
    const u=x+s*.814
    b.drum(m.brass,u,4.168,.181,.076,.103,.088,16,flat)
    b.line(m.brass,[[u,4.168,.196],[u,4.176,.442],[u,4.094,.558],[u,3.984,.58]],.026)
    b.rod(foil,[u,4.16,.216],[u,4.039,.556],.014)
    b.rod(m.gold,[x+s*1.137,3.967,.58],[x+s*1.19,3.967,.58],.084,.084,16)
  }
  b.rod(m.brass,[x-1.16,3.967,.58],[x+1.16,3.967,.58],.071,.071,20)
  b.rod(m.light,[x-1.1,3.931,.55],[x+1.1,3.931,.55],.048,.048,14)
  b.local()
}
