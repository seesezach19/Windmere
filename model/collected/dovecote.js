import {bench,grid,group,m,pi,tau,cos,sin,seed} from '../../keep/studio.js'
import {spireTiles} from '../../keep/courses.js'
import {finial} from '../../keep/stone.js'
import {walnut} from '../../keep/timber.js'
import {finish,foil} from '../../keep/enamel.js'
import {sea,black,seq} from '../orrery/craft.js'

// The landing boards project past the eaves. Keep a clear flight path
// on the three faces that overlook the skiff.
const cere=finish('Dove • feet and bill',0xc28c86,0,.64)
function dove(b,x,y,z,side){
  // A continuous outline from the tucked tail to the breast and crown.
  const profile=[[-.079,.039,.012,.019],[-.037,.058,.061,.079],
    [-.01,.104,.074,.122],[.019,.146,.064,.094],[.043,.192,.05,.055],
    [.049,.224,.042,.049],[.053,.251,.03,.039],[.052,.26,.001,.003]]
  b.put(m.pearl,grid(24,28,(u,v)=>{
    const i=Math.min(6,Math.floor(7*v)),t=v*7-i
    const [dx,h,w,d]=profile[i].map((a,k)=>a*(1-t)+t*profile[i+1][k])
    return [x+side*(dx+d*cos(tau*u)),y+h,z-side*w*sin(tau*u)]
  }))
  for(const j of [-1,1]){
    const Z=z+j*.024
    b.rod(cere,[x,y,Z],[x-side*.018,y+.062,Z],.005,.009,8)
    for(const k of [-1,0,1])b.rod(cere,[x,y+.004,Z],[x+side*.035,y+.003,Z+k*.016],.004,.002,6)
    b.ball(black,x+side*.069,y+.23,z+j*.037,.0067,.0067,.004,9)
    b.ball(m.chalk,x-side*.033,y+.126,z+j*.055,.104,.046,.023,14,[0,0,side*.407])
    for(let i=0;i<5;i++){
      b.ball(m.pearl,x-side*(.094+.009*i),y+.104-i*.009,z+j*(.064-.009*i),
        .082,.011,.009,10,[0,0,side*(.49-.032*i)])
      b.ball(m.chalk,x-side*.146,y+.053,z+j*.008*i,.082,.008,.012,9,[0,-side*j*i*.029,side*.341])
    }
  }
  b.rod(cere,[x+side*.089,y+.218,z],[x+side*.131,y+.199,z],.012,.002,9)
  b.ball(m.pearl,x+side*.099,y+.219,z,.012,.006,.009,8,[0,0,-side*.43])
}

export function dovecote(parent,x,z){
  const stand=group(parent,'The skiff dovecote',x,.85,z,pi)
  const b=bench(stand),random=seed(1163)
  b.drum(walnut,0,.39,0,.098,.82,.073,12)
  for(const [h,r] of [[.063,.149],[.123,.114],[.406,.101],[.69,.165]]){
    b.drum(sea,0,h,0,r,.065,r*.96,12)
    b.drum(foil,0,h+.032,0,r,.016,r,12)
  }
  const radius=.525,ap=radius*cos(pi/6),w=radius/2
  for(const [h,r,d,f] of [[.736,.54,.059,walnut],[.777,.62,.028,foil],[.818,.632,.06,sea],
    [.858,.628,.019,m.gold],[1.334,.568,.075,walnut],[1.373,.587,.024,foil]]){
    b.drum(f,0,h,0,r,d,r,6,[0,pi/6,0])
  }
  const arch=(r,z)=>seq(16,t=>[r*cos(pi*t),1.088+r*sin(pi*t),z])
  const front=[[-w,.861],[-.109,.861],...arch(.109,0).reverse().map(([u,v])=>[u,v]),
    [.109,.861],[w,.861],[w,1.335],[-w,1.335]]
  for(let i=0;i<6;i++){
    const a=i*tau/6
    b.local(0,0,0,a)
    b.line(walnut,[[0,.35,.074],[0,.568,.173],[0,.68,.327],[0,.744,.462]],.037,12)
    b.line(foil,[[0,.33,.09],[0,.531,.19],[0,.648,.345],[0,.716,.468]],.009,12)
    // Each arched opening goes through a real wall into its own chamber.
    b.solid(m.cream,front,.048,0,0,ap-.048)
    b.box(walnut,w,1.09,ap,.061,.487,.066)
    for(const h of [.914,1.267])b.box(foil,w,h,ap,.073,.024,.073)
    for(const [r,d,f] of [[.126,.024,walnut],[.155,.009,foil]]){
      b.line(f,[[r,.878,ap],...arch(r,ap),[-r,.878,ap]],d,24,7)
    }
    b.box(walnut,0,.883,.552,.356,.04,.273)
    b.box(foil,0,.877,.686,.364,.012,.015)
    b.ball(m.gold,0,1.28,ap+.015,.03)
    for(let j=0;j<18;j++){
      const angle=random()*tau,h=.916+random()*.047
      b.line(j%3?m.oak:m.brass,seq(5,t=>{
        const u=angle+t*1.95,r=.107+random()*.013
        return [r*sin(u),h+.012*sin(3*u),.346+r*cos(u)]
      }),.006,6,4)
    }
    if(i===0||i===2)dove(b,0,.904,.59,i?1:-1)
    b.local(0,0,0,a+pi/6)
    b.box(walnut,0,1.091,.233,.023,.46,.47)
  }
  b.end()
  const roof=group(stand,'Verdigris cap',0,1.425)
  roof.scale.setScalar(.179)
  const tiles=bench(roof)
  spireTiles(tiles,0,3.66,3.64,193,.04)
  finial(tiles,3.64,1.18)
  tiles.end()
}
