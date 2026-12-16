import {climbers} from '../../keep/climbers.js'
import {m,sin,cos,tau,seed} from '../../keep/studio.js'
import {pine} from './joinery.js'

const rng=seed(5578),leaf=[0x204331,0x316536,0x609337,0x80ad42,0x596722,0x849441]
const roses=[0xffb541,0xf98b56,0xffdbbb,0xdc3d58,0xf8c4c0],lilac=[0xf4daff,0xdfbeff,0xb181dd,0x7845a6,0x583679]
export function bed(b,x,y,z,w,d,h,count,trailing=false,indoor=false){
  const plants=climbers()
  for(let i=0;i<count;i++){
    const u=x+w*(rng()-.5),v=z+d*(rng()-.5),H=h*(.4+.62*rng()),a=rng()*tau
    const p=t=>[u+cos(a)*t*.163,y+H*t,v+sin(a)*t*.163]
    b.rod(pine,p(0),p(1),.016,.007,4)
    for(let j=0;j<7;j++){
      const l=indoor?.12+rng()*.16:.16+rng()*.31
      const kind=indoor?(j%3?'laurel':'shield'):(j%3?'small':'ivy')
      plants.leaf(...p(.11+j*.132),a+j*2.38,l,l*(rng()-.24),.32*l,leaf[(i+j)%6],kind)
    }
    if(i%3===0){
      if(indoor)plants.camellia(...p(1),a,.097+.07*rng(),roses[i%5])
      else plants.rose(...p(1),a,.098+.102*rng(),roses[i%5])
    }
    if(trailing&&i%5===0){
      const L=.58+rng()*(h>.57?2.15:1.16)
      const path=t=>[u+.073*sin(t*5+a),y+.16-L*t,z+.52*d+.104*sin(2.8*t)]
      plants.raceme(path,a,32,lilac)
      for(let j=0;j<10;j++)plants.leaf(...path(j*.039),a+j*2.4,.21,-.128,.089,leaf[j%6],'ivy')
    }
  }
  plants.end(b)
}

