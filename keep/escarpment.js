import {seed} from './studio.js'
import {fracture} from './shore.js'
import {ledgestone} from './stonebridge.js'

// Discontinuous seam at the foot of the missing rock. Stepped hexagonal
// ribs on the concave side are buried into the actual, eroded hillside.
export function escarpment({surface,tree,finish,land,cliff}){
  const rng=seed(831579),slab=ledgestone(surface,cliff,rng)
  const {sin,cos,min,max}=Math
  for(let x=89;x<238;){
    const r=3.3+4.12*rng()
    const {t}=fracture(x)
    const z=-t-1.4+1.75*cos(.31*x)
    const h=land.sample(x,z).y
    const top=h+2.7+rng()*4.3+2.4*sin(.17*x)
    const run=min(9,3+r*.66+1.9*rng()),dx=run*(.55+.48*sin(.038*x))
    const base=land.sample(x+dx,z+run).y
    slab([x+dx,max(base-8,h-25),z+run],[x,top,z],r,3+r*.46,-.49+.61*rng(),1.09+.29*rng())
    if(r>3.1&&rng()>.62)tree(x,null,z,3+7.2*rng(),rng()<.18?4:1)
    if(rng()<.73){
      const u=x+.94*r,w=z+run+1.4,y=land.sample(u,w).y
      slab([u+2,y-9,w+1],[u,y+2.2+.26*(top-y),w],r*.91,r*.69,.34,1.21)
    }
    x+=r*(.83+.65*rng())
  }
  finish('The broken escarpment')

  // Isolated tilted fins emerging from the meadow above Basalt Bluffs.
  // Keep the green toe of the slope unbroken down to the lake.
  for(const [x,z,scale,count] of [[319,31,1,8],[307,23,.63,5],[329,-19,.86,7],[326,48,.55,4]]){
    for(let i=0;i<count;i++){
      const u=x+i*scale*1.68+2*rng(),v=z-i*scale*2.3+1.8*rng()
      const h=land.sample(u,v).y
      const r=scale*(2.4+rng()*1.4)
      const tip=h+r*(1.02+1.39*sin(Math.PI*i/count)+.84*rng())
      slab([u-r*.9,h-2*r,v+.34*r],[u,tip,v],r*.78,r*1.2,.59,1.23+.21*rng())
    }
  }
  finish('Basalt Bluffs')
}
