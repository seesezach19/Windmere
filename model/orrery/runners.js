import * as T from 'three'
import {swatch} from '../../keep/timber.js'

// Woven in repeats measured across the width, so a long gallery runner
// keeps the same scale of sprigs and stars as the short landing rugs.
const {sin,cos,abs,hypot,atan2,round}=Math
const cream=[202,169,109],flax=[162,128,82],ink=[29,33,43]
function dye(name,field,leaf,flower,n=1){
  const map=swatch(name,n===1?512:1152,n===1?512:288,(u,v,rand)=>{
    const x=(u-.5)*n*2,y=v*2-1
    const d=Math.min(n-abs(x),1-abs(y))
    const along=n-abs(x)<1-abs(y)?y:x
    let c=field
    if(d<.21){
      c=ink
      if(abs(d-.036)<.008||abs(d-.194)<.011)c=flax
      const k=along*Math.PI*8
      const a=d-.113-.042*sin(k)
      if(abs(a)<.006)c=cream
      else if(abs(a-.033*cos(k))<.019)c=leaf
      if(hypot(d-.11,along-round(4*along)/4)<.023)c=flower
    }else{
      const X=x-2*round(x/2)
      const r=hypot(X,y),A=atan2(y,X)
      const ray=r*(1+.165*cos(8*A))
      if(ray<.296||ray>.58&&ray<.621)c=leaf
      if(ray<.186||abs(ray-.47)<.032)c=ink
      if(ray<.071||abs(ray-.31)<.014||abs(ray-.515)<.011)c=cream
      const q=r-.402+.034*cos(8*A)
      if(abs(q)<.009)c=flax
      if(hypot(r-.374,.22*sin(4*A))<.052)c=flower
      if(r>.712){
        const p=hypot(abs(X)-.822,y-round(y*2)/2)
        c=p<.034?flax:p<.091?flower:p<.126?leaf:field
      }
    }
    const thread=.87+.21*rand()+.041*sin(63*y+2*sin(8*x))+.068*cos(740*y)+.027*cos(601*x)
    return c.map(v=>v*thread+5)
  })
  return new T.MeshStandardMaterial({name,map,roughness:.97})
}
export const lagoon=dye('Water lilies on a peacock field',[26,77,78],[78,110,93],[178,83,52])
export const lapis=dye('Eight winds on indigo',[38,55,84],[56,99,108],[196,139,79])
export const runner=dye('Promenade • the evening star',[32,59,68],[68,107,86],[178,87,68],5)
export const rose=dye('Rose gallery • dog roses',[102,35,49],[118,88,54],[187,115,98],5)

