import * as T from 'three'
import {m,pi,grid,cos,sin} from '../../keep/studio.js'
import {walnut,swatch} from '../../keep/timber.js'
import {foil,flat} from '../../keep/enamel.js'
import {wall,sides} from '../orrery/joinery.js'
import {brass,sea,black,pane,seq} from '../orrery/craft.js'
import {greenX} from '../../keep/plan.js'

// Line the glasshouse beneath the cabinet floor. The twelve corners sit
// on the same posts as the herb drying rack, just below the hull beams.
export function glasshouseCeiling(b){
  const y=-.86,step=pi/6
  b.local(greenX*2,y,0)
  const at=(a,r,h=0)=>[r*sin(a),h,r*cos(a)]
  const rim=seq(12,t=>at((12*t+.5)*step,4.37))
  b.solid(m.cream,rim.slice(0,-1).map(([x,,z])=>[x,z]),.112,0,.112,0,flat)
  for(const [r,w,f] of [[4.09,.094,walnut],[3.96,.04,foil],[3.34,.029,brass],
                         [1.43,.065,sea],[1.33,.027,foil],[.51,.04,brass]]){
    b.ring(f,0,-.024,0,r,w,flat,72,8)
  }
  b.drum(sea,0,-.023,0,1.41,.062,1.41,72)
  for(let i=0;i<12;i++){
    const a=(i+.5)*step
    b.rod(walnut,rim[i],rim[i+1],.084,.084,8)
    b.rod(sea,at(a,1.43),at(a,4.11),.046,.069,8)
    b.rod(foil,at(a,1.43,-.045),at(a,4.11,-.068),.015,.023)
    // Gilded leaves around an opal boss, one per window bay.
    const u=a+step/2
    for(const j of sides){
      b.line(foil,[at(u,.33,-.067),at(u+j*.19,.76,-.071),
                   at(u+j*.12,1.02,-.071),at(u,1.26,-.067)],.018,14)
    }
    b.ball(brass,...at(a,3.34,-.052),.087,.069,.087)
  }
  b.drum(brass,0,-.079,0,.374,.09,.409,32)
  b.ball(m.light,0,-.124,0,.32,.107,.32,28)
  b.local()
}

// An oil miniature of the lake at first light. The data texture also
// renders in the offline viewer without fetching an external asset.
function landscape(){
  const map=swatch('The ferryman at dawn',512,384,(x,y,rng)=>{
    const light=Math.hypot(1.32*(x-.62),y-.618)
    const daub=(rng()-.5)*14+sin(483*y+4*sin(40*x))*3
    const glint=1-Math.min(1,Math.abs(x-.62)*3.5)
    let color=[255-168*(y-.46),174-86*(y-.46),105+53*(y-.46)]
    if(light<.083)color=[255,244,181]
    const water=y<.32
    const v=water?.64-y+.018*sin(y*198+x*6)+.023*rng():y
    for(let j=0;j<4;j++){
      const u=x+1.22*j
      const ridge=.52+.55*Math.abs(x-.52)-.095*j+.072*sin(11*u)+.034*cos(31*u)+.009*sin(73*u)+.004*rng()
      if(v<ridge)color=j===0&&v>ridge-.023?[255,200,139]:[166-42*j,106-18*j,96-13*j]
    }
    if(water){
      const shine=glint**9*(rng()>.75?181:66)
      color=color.map((a,i)=>a*.54+[39,64,69][i]+shine)
    }
    for(const s of sides){
      const u=s===1?x:1-x
      if(u>.51)continue
      const ground=.245-.67*u+.017*sin(34*u)
      const k=Math.floor(u*23),t=(y-ground)/(.09+.43*(1-u*2)*(.55+.45*sin(k*31+s*25)))
      if(y<ground||t<1&&Math.abs(u*23-k-.5)<(.64+.25*sin(122*t))*(1-t))color=[32,48,43]
    }
    return color.map(a=>a+daub)
  })
  return new T.MeshStandardMaterial({map,roughness:.82,emissiveMap:map,emissive:0x715039})
}
export function loft(b,x,X,h){
  const w=(X-x)/3,low=3.43
  wall(b,x,7,x+w,7,0,low,1)
  wall(b,x+w,7,X,7,0,h,2)
  b.local(x+w*.5,0,7,pi)
  b.box(m.cream,0,(low+h)*.5,0,w,h-low,.33)
  b.box(walnut,0,3.96,.18,w,1.08,.073)
  for(const y of [3.53,4.45,7.81])b.box(walnut,0,y,.208,w,.131,.13)
  for(const j of sides){
    b.box(walnut,j*w/2,(low+h)/2,0,.253,h-low,.47)
    b.box(m.brass,j*w/2,h-.27,0,.33,.094,.51)
    b.box(walnut,j*1.06,5.87,-.189,.135,4.92,.113,[0,0,j*.31])
  }
  const y=5.86
  b.box(walnut,0,y,.227,2.49,1.92,.108)
  b.put(landscape(),new T.PlaneGeometry(2.242,1.682),0,y,.29)
  for(const s of sides){
    for(const [r,z,mat,d] of [[.112,.296,brass,.062],[.047,.324,foil,.026],[0,.309,foil,.03]]){
      b.box(mat,0,y+s*(.84+r),z,2.24+2*r+d,d,d)
      b.box(mat,s*(1.12+r),y,z,d,1.68+2*r,d)
    }
    b.ball(foil,s*1.19,y+.91,.325,.05)
    b.ball(foil,s*1.19,y-.91,.325,.05)
    b.rod(brass,[0,7.32,.196],[s*.966,6.79,.2],.016)
  }
  b.ball(foil,0,7.32,.198,.063)
  b.local()
}

// A shallow fan of bronze glazing bars. The rear flashing follows the
// outside of the parabolic library wall, measured in local porch units.
export function cover(b){
  const wallX=h=>-4.84-4.12/1.32*(h*1.5/7.12)**2
  const high=2.93,heel=wallX(high)-.115
  const stations=[-3.055,-2.29,-1.525,-.763,0,.763,1.525,2.29,3.055]
  const point=(t,z,dy=0)=>{
    const eave=-11.206+Math.max(0,Math.abs(z)-1.525)
    return [heel+(eave-heel)*t,high-.635*t+.106*sin(t*pi)+dy,z]
  }
  const glass=pane.clone()
  glass.color.setHex(0x478891)
  glass.opacity=.54
  for(const [i,z] of stations.entries()){
    const arc=seq(20,t=>point(t,z))
    const r=i%2===0?.074:.046
    b.line(i%2?brass:walnut,arc,r,22,8)
    b.line(foil,seq(20,t=>point(t,z,r*.84)),.021,22)
    if(!i)continue
    const u=stations[i-1]
    b.put(glass,grid(16,2,(t,f)=>point(t,u+f*(z-u))))
    for(const t of [0,.25,.5,.75,1]){
      const end=t===0||t===1
      b.rod(end?sea:brass,point(t,z),point(t,u),end?.093:.022,undefined,10)
      if(end)b.rod(foil,point(t,z,.074),point(t,u,.074),.025)
    }
    b.ball(m.gold,...point(1,z),.062)
  }
  for(const s of sides){
    const z=s*2.94
    b.line(walnut,[[-5.79,2.16,z],[-5.91,2.55,z],[heel,high,z]],.075)
    b.line(foil,[[-5.79,2.25,z],[-6.24,2.48,z],point(.32,z,-.055)],.036)
    b.rod(walnut,[-5.79,.48,z],[wallX(.48),.48,z],.05)
    b.rod(m.gold,[-5.79,.526,z],[wallX(.48),.526,z],.018)
    for(let i=0;i<4;i++)b.rod(brass,[-5.59+i*.19,0,z],[-5.59+i*.19,.48,z],.023)
  }
}

// Slate apron above the lower doorway. A single plane runs from the
// brass transom at the hall wall out to the projecting hull cornice.
export function apron(b){
  const at=(t,u,offset=0)=>[-6.17-4.8*t,2.17-2.08*t-.18*sin(pi*t)+offset,-8.19+4.98*u]
  const under=walnut.clone()
  under.side=T.DoubleSide
  b.put(under,grid(18,4,(t,u)=>at(t,u,-.026)))
  const colors=[0x394866,0x374760,0x2c3b59,0x43526a,0x34425e].map(hex=>{
    const f=m.slate.clone()
    f.map=m.shingle.map
    f.bumpMap=f.map
    f.bumpScale=.037
    f.color.setHex(hex)
    return f
  })
  for(let i=0;i<14;i++){
    const shift=i%2*.5
    for(let j=0;j<10+i%2;j++){
      const u=Math.max(0,(j-shift)/10),v=Math.min(1,(j+1-shift)/10)
      b.put(colors[(i*3+7*j+i*j)%5],grid(3,4,(s,p)=>
        at((i+s*1.097-.09*s*(2*p-1)**4)/14,u+(v-u)*p,.029+.069*s)))
    }
  }
  for(const u of [0,.5,1]){
    b.line(u===.5?brass:walnut,seq(20,t=>at(t,u,.027)),u===.5?.066:.132,24,9)
    b.line(foil,seq(20,t=>at(t,u,.131)),.039,24,7)
  }
  for(const t of [0,1]){
    b.rod(sea,at(t,0),at(t,1),.145,undefined,12)
    b.rod(foil,at(t,0,.124),at(t,1,.124),.047)
  }
  const rake=seq(20,t=>at(t,0).slice(0,2))
  b.solid(walnut,[[-6.17,-.042],...rake,[-10.97,-.042]],.133,0,0,-8.17)
  b.rod(brass,[-6.17,.07,-8.192],[-10.92,.07,-8.192],.059)
  for(let j=1;j<=4;j++){
    const [x,y]=at(j/5,0)
    b.rod(black,[x,.01,-8.17],[x,y,-8.17],.072)
  }
}

