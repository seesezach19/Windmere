import {seed,tau} from './studio.js'
import {frame,ease} from './circuit.js'
import {field,pass,riverEdge} from './shore.js'
import {wear,ledgestone} from './stonebridge.js'
import {brook,brookEdge} from './landforms.js'

const {min,max,sin,cos,abs,hypot}=Math

// Rounded shoulders share the fractured bedding of the Stone Arch. Each
// row is a fraction of the height and the footprint at that height. Most
// of the mass is in the buried skirt. The last rings close on a small,
// off-centre crown where the root of a ledge tree can be planted.
const section=[[0,0],[.02,.92],[.24,1.07],[.42,1],[.56,.93],[.68,.85],
  [.76,.81],[.82,.7],[.89,.63],[.94,.5],[.98,.29],[1,0]]
const chip=[[0,0],[.08,.86],[.43,1],[.68,.87],[.89,.57],[.972,.29],[1,0]]
export function outcrops({land,tree,surface,finish,cliff}){
  let rand=seed(409412)
  function bed(x,z,heading,width,depth,top,base,tilt,near,plant){
    const a=sin(heading),b=cos(heading),phase=tau*rand()
    const shear=rand()*.48-.24,lean=.14+.27*rand(),pitch=.08+.24*rand()
    const tone=.84+.22*rand(),rise=top-base
    const ledge=.16+.23*sin(phase),lip=.12*sin(phase*3)
    const rings=near?section:chip,scale=min(width,depth)
    const relief=min(1,scale*.103)
    surface(near?23:12,rings.length-1,cliff,(u,v,i,j)=>{
      const phi=u*tau,[t,r]=rings[j],c=cos(phi),s=sin(phi)
      // Split only a few faces, keeping broad uninterrupted planes.
      const cut=1-ease(.01,.24,abs(sin(1.5*phi+.71*t+phase)))
      const face=1+ledge*ease(.76,.95,t)
      const radius=r*face*(1+.115*sin(3*phi+phase)+.055*cos(5*phi-1.4*t)-.19*cut)
      const across=radius*s,along=radius*(c+shear*s)
      const l=width*(along-lean*(1-t)),w=depth*across
      const px=x+b*l-a*w,pz=z+a*l+b*w
      const h=base+rise*t+tilt*l+pitch*w+lip*scale*radius*sin(2*phi+phase)
      const [erosion,tint]=wear(px,h,pz)
      const delta=radius*relief*erosion*.48
      return [px+delta*(b*c-a*s),h+.44*delta,pz+delta*(a*c+b*s),
        tint*(.69+.33*t-.16*cut*r)]
    },tone)
    if(plant)tree(x,top-.56,z,plant,rand()<.13?5:rand()<.6?0:1)
  }

  // Irregular exposures along the north and east banks. Each seam starts
  // in the slope and breaks into smaller stones downhill. Leave long
  // stretches of grass and gravel between the groups.
  const coast=seed(4135),slab=ledgestone(surface,cliff,seed(45711),{waveWorn:true})
  function seam(x,z,size){
    const site=land.sample(x,z)
    const dx=land.sample(x+4,z).y-land.sample(x-4,z).y
    const dz=land.sample(x,z+4).y-land.sample(x,z-4).y
    const slope=hypot(dx,dz)/8
    const angle=Math.atan2(dz,dx)+.48+.72*coast()
    const c=cos(angle),s=sin(angle)
    for(let i=0;i<10;i++){
      const along=i?(coast()-.72)*size*2.9:0
      const side=i?(coast()-.5)*size*2:0
      const px=x+c*along-s*side,pz=z+s*along+c*side
      const w=size*(i===0?1:i<4?.37+.38*coast():.08+.26*coast())
      const {y,d,q}=i?land.sample(px,pz):site
      if(d<25+w*1.65||q< -w*.61||y< -w*.42)continue
      const deep=.42+.37*coast()
      const h=w*(.16+.17*coast()+.09*min(1,slope))
      const twist=.54*(coast()-.5)
      if(w>2.5){
        // Cut diagonally through the bank. Sink the low end in the
        // shallows, and tuck the far end into the actual uphill slope.
        const a=angle+twist,u=w*cos(a)*.84,v=w*sin(a)*.84
        const toe=min(y,land.sample(px-u,pz-v).y)
        const heel=land.sample(px+u,pz+v).y
        slab([px-u,toe-w*.37,pz-v],[px+u,min(heel,y+h)-h*.25,pz+v],
          w*.46,w*deep,twist+.27,.95)
      }else{
        bed(px,pz,angle+twist,w,w*deep,y+h,y-w*1.14,
          min(.49,.44*slope),false,0)
      }
    }
  }
  for(let s=442;s<1146;s+=11+coast()*19){
    const p=frame(s)
    // Work from the surveyed waterline, including the winding inlet
    // below the bluffs where adjacent road normals can cross.
    let w=24
    while(w<142&&land.shore(p.x-p.h*w,p.z-p.c*w)>0)w+=2
    if(w>=142)continue
    const reach=w-24
    const off=w-reach*(.05+.61*coast())
    const x=p.x-p.h*off,z=p.z-p.c*off
    const size=4+10*field(x,z,39)
    seam(x,z,size)
    if(coast()<.58)seam(p.x-p.h*w,p.z-p.c*w,size*.46)
    // Sheltered clumps, anchored directly in the bank above the water.
    if(field(z,x,33)<.42)continue
    for(let i=0;i<8;i++){
      const px=x+coast()*23-11,pz=z+coast()*21-10
      const {d,y,q}=land.sample(px,pz)
      if(d<32||q<4||y<2.2||hypot(px-x,pz-z)<size*.75)continue
      if(abs(land.sample(px+1,pz-1).y-y)>1.26)continue
      tree(px,y-.55,pz,3.1+coast()*8,coast()<.21?6:coast()<.56?1:0)
    }
  }
  // Low reefs on the quieter western shore, half buried in the beach.
  for(let s=1300;s<2057;s+=13+coast()*23){
    const p=frame(s),w=31+coast()*53,x=p.x-p.h*w,z=p.z-p.c*w
    const q=land.shore(x,z)
    if(q< -3||q>13)continue
    seam(x,z,2+coast()*4)
  }
  finish('Lake bank and wave-cut reefs')

  // A succession of angled rock steps, with a wooded gap between the
  // cliffs on each side. Only expose rock above the sampled ground.
  function bank(s,side,dist,width,depth,height,heading,treeChance){
    const p=frame(s)
    const x=p.x+side*p.h*dist,z=p.z+side*p.c*dist
    const site=land.sample(x,z)
    if(site.d<27||site.q<1||site.y>222)return
    const angle=-p.angle+heading
    const px=x+cos(angle)*width*.59,pz=z+sin(angle)*width*.59
    const tip=land.sample(px,pz)
    const foot=land.sample(2*x-px,2*z-pz)
    const reserve=min(tip.d,foot.d,site.d)-24
    if(reserve<3)return
    const half=min(depth,reserve*.66)
    const tilt=min(.39,max(-.39,(tip.y-foot.y)/width*.55+.12))
    const crown=site.y+height,base=min(site.y,foot.y,tip.y)-height*.65-5
    const trees=crown<159&&rand()<treeChance?6+rand()*12:0
    bed(x,z,angle,width,half,crown,base,tilt,true,trees)
  }
  for(const side of [-1,1]){
    for(let s=1549;s<1737;s+=6+rand()*10){
      const cut=field(s,81*side,39)
      if(cut<.24)continue
      const off=36+rand()*7+8*cut
      bank(s,side,off,7+cut*12,6+6*rand(),7+cut*17,.14+rand()*.29,.63)
      bank(s+7,side,off+13,12+cut*10,8+8*rand(),10+cut*16,.19,.53)
      for(let i=0;i<5;i++)
        bank(s+rand()*14,side,29+rand()*8,2+rand()*5,3+3*rand(),1+rand()*6,.25,.11)
    }
  }
  finish('Elderwood ledges')

  // The outlying ridges expose sheets along contour lines. Reject cliffs
  // whose toes could hang above a hollow, pale river bed or the arch.
  const distant=ledgestone(surface,cliff,seed(91172),{distant:true})
  for(let sector=0;sector<8;sector++){
    for(let k=0;k<54;k++){
      const a=(sector+rand())*tau/8,r=473+222*rand()
      const x=r*cos(a),z=r*sin(a)
      const {d,y}=land.sample(x,z)
      if(y>209||y<38||d<127||pass(x,z)>.4||z< -355&&riverEdge(x,z)<65)continue
      const gx=land.sample(x+10,z).y-land.sample(x-10,z).y
      const gz=land.sample(x,z+10).y-land.sample(x,z-10).y
      if(hypot(gx,gz)<9)continue
      const angle=Math.atan2(gx,-gz)+.32*(rand()-.5)
      const tilt=.25*(rand()-.5),size=13+rand()*18
      for(let j=0;j<3;j++){
        const u=x+size*(j-1)*cos(angle),v=z+size*(j-1)*sin(angle)
        const site=land.sample(u,v)
        if(site.d<135||site.y>204||abs(site.y-y)>37)continue
        const height=site.y+4+rand()*13
        const width=size*(.48+rand()*.51),depth=5+rand()*8
        if(j===1){
          bed(u,v,angle,width,depth,height,site.y-23,tilt,false,
            height<146&&rand()<.54?10+12*rand():0)
        }else{
          // Split off parallel ribs that die into the hillside. The
          // lower sample anchors each toe, even across a steep ravine.
          const axis=angle-.53+tilt,dx=width*cos(axis),dz=width*sin(axis)
          const toe=land.sample(u-dx,v-dz)
          if(toe.d<100||toe.y<12||abs(site.y-toe.y)>58)continue
          distant([u-dx,min(site.y-19,toe.y-14),v-dz],
            [u+.32*dx,height-4,v+.32*dz],width*.64,depth,.3+2*tilt)
        }
      }
    }
    finish('Exposed beds '+(sector+1))
  }

  // On the lake side of the pass, the spring drops down three steps.
  // Sink the sides of its mesh into the banks and the tail into the lake.
  // Keep the stream stable when the number of distant beds changes.
  rand=seed(30376)
  surface(12,174,9,(u,v)=>{
    const x=-287+144*v,{z,y,width}=brook(x),w=(u*2-1)*1.3
    const side=z+w*width
    const outlet=ease(1,-5,land.shore(x,side))
    return [x,y+.04*sin(x*2+w*2)-1.1*ease(.78,1.3,abs(w))-.93*outlet,side,w]
  },1,true)
  for(let k=0;k<126;k++){
    const x=-337+rand()*155,z=-146+rand()*131
    const site=land.sample(x,z)
    if(site.d<65||site.q<3||site.y<5||brookEdge(x,z)<15)continue
    const gx=land.sample(x+6,z).y-land.sample(x-6,z).y
    const gz=land.sample(x,z+6).y-land.sample(x,z-6).y
    if(hypot(gx,gz)<6)continue
    const angle=Math.atan2(gx,-gz)+.27*(rand()-.5)
    // The stream bends around the cliff. A clear centre can still put
    // a projecting toe across the next bend. Fit the whole outcrop to
    // the closest part of the channel, allowing for lean and erosion.
    let room=34
    for(let u=max(-287,x-34);u<=min(-142,x+34);u+=2){
      const flow=brook(u)
      room=min(room,hypot(u-x,flow.z-z)-flow.width)
    }
    if(room<5)continue
    const width=6+rand()*11,depth=4+rand()*6
    const scale=min(1,room/(1.8*max(width,depth)))
    bed(x,z,angle,width*scale,depth*scale,site.y+(3+rand()*11)*scale,site.y-24,.21,true,
      rand()<.48?6+rand()*9:0)
  }
  for(let k=0;k<89;k++){
    const x=-275+rand()*107,{z,width,y}=brook(x)
    const p=z+(k%2?1:-1)*(width+rand()*6)
    const cap=max(y,land.sample(x,p).y)+.41+rand()*2.8
    bed(x,p,.49*rand(),1+rand()*2,.75+rand()*1.61,cap,cap-7,-.22,false,
      abs(p-z)>width+3&&rand()<.27?4+rand()*5:0)
  }
  // A slab, wedged between the two shoulders, shades the spring mouth.
  bed(-281,-64,1.91,15,9.5,85,67.6,-.29,true,8)
  bed(-275,-74,1.3,6,6,77,45,-.25,true,6)
  bed(-277,-54,1.3,5,6,80,49,-.17,true,0)
  bed(-275,-71,1.06,4.4,4.8,76,57,.41,true,0)
  bed(-272,-58,2.28,3.9,4.7,68,45,-.38,true,0)
  bed(-279,-66,1.75,7.2,5.6,86,71,.35,true,0)
  finish('Elderwood spring')

  // Shingle fans along the low southern bank. Colonies of small trees
  // stop short of the two open beaches and the Bellflower sightline.
  for(let x=-224;x<162;x+=9+rand()*14){
    let z=302
    while(z>138&&land.shore(x,z)>0)z-=2
    if(z<=138||abs(x+46)<25||abs(x-71)<19)continue
    const size=1+field(x,z,25)*4
    for(let i=0;i<10;i++){
      const a=x+rand()*20-10,b=z+rand()*22-7
      const {q,d,y}=land.sample(a,b)
      if(d<53||q< -5)continue
      const w=.53+size*(rand()**2)
      bed(a,b,.6*sin(.039*a)+rand()*.27,w,w*.73,y+w*.78,y-w*1.7,.23,false,0)
    }
    for(let i=0;i<6;i++){
      const a=x+rand()*19-9,b=z+rand()*21+10
      const {q,d,y}=land.sample(a,b)
      if(q<4||d<47||y<1.4||y>17||abs(land.sample(a+2,b+1).y-y)>1.54)continue
      tree(a,y-.52,b,5+rand()*9,rand()<.65?6:rand()<.51?5:1)
    }
  }
  finish('South shore gravel bars')
}
