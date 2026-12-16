import * as T from 'three'
import {group,workshop,pi,V,seed} from './craft.js'
import {archWall,block,curve,dressing,extrude,lancet} from './masonry.js'
import {bays,writingDesk,wallRadius,halfBay,floorHeight} from './towerPlan.js'
import {stacks} from './stacks.js'
import {scrivener} from './scrivener.js'
import {relics} from './relics.js'
import {furnish} from './reading.js'

const half=pi/2
const radius=.811, sill=.648, spring=3.19, rise=1.32
const lead=new T.MeshStandardMaterial({color:0x282928,metalness:.47,roughness:.54})
const glass=new T.MeshStandardMaterial({color:0x92bbd3,metalness:.26,roughness:.157,side:T.DoubleSide,transparent:true,opacity:.134,depthWrite:false})
const amber=new T.MeshStandardMaterial({color:0xe5a23e,emissive:0xa95511,emissiveIntensity:.6,side:T.DoubleSide,transparent:true,opacity:.77,depthWrite:false})

// Each leaf is hinged beyond the reveal. The leading, latch and glazing all move together.
function casement(parent,bay,bronze){
  const root=group(parent,bay.x,0,bay.z)
  root.rotation.y=bay.angle
  const win={open:0,target:0,r:radius,upper:true,panes:[],pos:root.localToWorld(V(0,1.42,0))}
  for(const sign of [-1,1]){
    const pivot=group(root,sign*(radius-.016),sill,-.36)
    const w=workshop(pivot)
    const width=radius-.023,h=spring-sill-.01,m=-sign*width/2
    w.place(glass,new T.PlaneGeometry(width,h),m,h*.5,0)
    for(const x of [-.018,.018-width])w.box(lead,x*sign,h*.5,0,.036,h,.053)
    for(const y of [.022,h-.022])w.box(lead,m,y,0,width,.044,.059)
    const d=width/2,b=h/8
    for(let row=0;row<8;row++){
      if(row&&row%4===0)w.box(lead,m,b*row,0,width,.023,.028)
      for(let j=0;j<2;j++)for(const dir of [-1,1]){
        const x=-sign*j*d
        const y=row*b
        w.rod(lead,[x,dir<0?y:y+b,.006],[x-sign*d,dir<0?y+b:y,.006],.008,.008,5)
      }
      if(row%2===1){
        w.box(bronze,m,b*row,.009,.055,.055,.026,0,[0,0,pi/4])
      }
    }
    w.rod(bronze,[m*1.93,.69,.028],[m*1.93,.69,.124],.017)
    w.rod(bronze,[m*1.93,.69,.124],[m*1.93,.54,.128],.015,.022)
    w.finish()
    win.panes.push({pivot,sign})
  }
  return win
}

function tracery(w,stone,bronze){
  const z=-.301
  const line=(x,y,r,h,width,material)=>{
    for(let s=0;s<2;s++){
      const p=Array.from({length:13},(_,i)=>{
        const [a,b]=lancet((s+i/12)/2,r,h)
        return [x+a,y+b,z]
      })
      w.pipe(material,p,width,12)
    }
  }
  const pane=curve(radius,rise)
  w.place(glass,extrude(pane,.004),0,spring,z-.021)
  line(0,spring,radius,rise,.051,stone)
  line(0,spring,radius-.064,rise-.14,.022,bronze)
  w.box(stone,0,spring,z,radius*2,.094,.143,.01)
  for(const d of [-1,1]){
    const x=d*.382
    line(x,spring,.382,.644,.049,stone)
    line(x,spring,.327,.541,.016,lead)
    w.rod(lead,[x,spring,z],[x,spring+.544,z],.012)
    for(const a of [-1,1])w.rod(lead,[x,spring+.362,z],[x+a*.238,spring+.18,z],.011)
    w.place(amber,new T.OctahedronGeometry(.102).scale(.64,1,.11),x,spring+.221,z)
  }
  const y=spring+.851
  w.ring(stone,0,y,z,.318,.051)
  w.ring(bronze,0,y,z,.262,.018)
  for(let i=0;i<6;i++){
    const a=i*pi/3
    w.ring(lead,.143*Math.sin(a),y+.143*Math.cos(a),z,.08,.013,[0,0,-a],1.35)
  }
  w.place(amber,new T.CylinderGeometry(.085,.085,.027,16),0,y,z,[half,0,0])
  w.ring(bronze,0,y,z,.085,.018)
}

function vault(room,w,kit){
  const rim=4.2/Math.cos(pi/12)
  const dark=kit.stone(0x685e52),gold=kit.metal(0xa78c5e)
  const lining=kit.stone(0x464a4b)
  const vertices=[],uv=[],indices=[]
  // Curves follow the web of a twelve-part vault, with lower bosses at the ribs.
  function point(angle,t,u){
    const r=(1-t)
    const x=halfBay*u*r,z=-wallRadius*r
    const y=4.59+2.82*Math.pow(t,.55)+.49*(1-u*u)*r
    return [x*Math.cos(angle)+z*Math.sin(angle),y,z*Math.cos(angle)-x*Math.sin(angle)]
  }
  for(const {angle} of bays){
    for(let v=0;v<=16;v++)for(let k=0;k<=8;k++){
      const j=vertices.length/3
      vertices.push(...point(angle,v/16,k/4-1))
      uv.push(k/8,v/4)
      if(v<16&&k<8)indices.push(j,j+1,j+9,j+9,j+1,j+10)
    }
    const rib=Array.from({length:20},(_,i)=>point(angle,(i/19)**1.5,-1))
    w.pipe(dark,rib,.121,27)
    w.pipe(gold,rib.map(([x,y,z])=>[x*.983,y-.084,z*.983]),.023,27)
    const border=Array.from({length:21},(_,i)=>point(angle,0,i*.1-1))
    w.pipe(dark,border,.115,24)
    w.pipe(gold,border.map(([x,y,z])=>[x*.986,y-.081,z*.986]),.018,24)
    const a=angle+pi/12,x=-Math.sin(a)*(rim-.18),z=-Math.cos(a)*(rim-.18)
    w.rod(dark,[x,.07,z],[x,4.72,z],.133,.132,10)
    for(const [y,r,h,m] of [[.22,.203,.38,dark],[.44,.179,.06,gold],[4.14,.157,.052,gold],[4.31,.172,.276,dark],[4.5,.213,.11,gold],[4.59,.241,.103,dark]]){
      w.rod(m,[x,y-h*.5,z],[x,y+h*.5,z],r,r*1.04,10)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  room.add(new T.Mesh(geo,lining))
  w.rod(gold,[0,7.11,0],[0,7.4,0],.218,.465,12)
  w.ball(gold,0,7.088,0,.16)
}

export function tower(root,kit,masonry){
  const room=group(root,0,floorHeight,0)
  const w=workshop(room)
  const stone=kit.stone(0x777571),trim=kit.stone(0xada899),gold=kit.metal(0xb49762)
  const windows=[]
  const random=seed(441)
  const boards=[0x59443a,0x655144,0x4e3b31,0x604738,0x534339].map(c=>kit.wood(c))
  // A dodecagonal deck carries the oak planks and gives the upper storey a deep stone sill.
  w.place(stone,new T.CylinderGeometry(4.79,4.88,.301,12),0,-.2345,0,[0,pi/12,0])
  const floorShape=Array.from({length:12},(_,i)=>{
    const a=pi/12+i*pi/6
    return [4.54*Math.cos(a),4.54*Math.sin(a)]
  })
  w.place(stone,extrude(floorShape,.096),0,-.109,0,[-half,0,0])
  for(let j=-16;j<16;j++){
    const z=(j+.5)*.267
    const limit=Math.min(...bays.filter(b=>b.x>1).map(b=>(4.38-z*b.z/wallRadius)*wallRadius/b.x))
    for(let x=-limit;x<limit;){
      const len=Math.min(2.2+random()*2.6,limit-x)
      w.box(boards[Math.floor(random()*boards.length)],x+len/2,-.038,z,len-.003,.076,.266,.003)
      x+=len
    }
  }
  vault(room,w,kit)
  for(const bay of bays){
    const {kind,angle,x,z,index}=bay
    w.frame(x,0,z,angle)
    const span=1.224
    if(kind==='window'){
      archWall(w,masonry,span,5.43,radius,spring,rise,.36,index*.613)
      block(w,masonry,0,sill*.5,-.18,radius*2,sill,.36,index*.613)
      dressing(w,stone,trim,radius,spring,rise,.01)
      dressing(w,stone,trim,radius,spring,rise,-.371)
      for(const [y,b,d] of [[.521,.163,.665],[.617,.069,.81]]){
        w.box(stone,0,y,-.17,1.96,b,d,.013)
      }
      tracery(w,trim,gold)
      windows.push(casement(room,bay,gold))
    }else if(kind==='entry'){
      archWall(w,masonry,span,5.43,.858,2.04,1.095,.36,index*.613)
      dressing(w,stone,trim,.858,2.04,1.095,.015)
      dressing(w,stone,trim,.858,2.04,1.095,-.398)
    }else{
      block(w,masonry,0,2.715,-.18,span*2,5.43,.36,index*.613)
    }
    w.box(stone,0,5.29,-.187,2.57,.27,.639,.012)
    w.box(trim,0,5.115,-.352,2.566,.079,.221,.01)
  }
  w.finish()
  const collection=group(room)
  stacks(collection,kit,bays.filter(b=>b.kind==='shelves'))
  const desk=group(collection,writingDesk.x,0,writingDesk.z)
  desk.rotation.y=writingDesk.angle
  const study=scrivener(desk,kit)
  const candles=furnish(collection,room,kit)
  const wicks=relics(collection,kit)
  return {room,collection,windows,update(t,dt){
    for(const win of windows){
      win.open=T.MathUtils.damp(win.open,win.target,4,dt)
      for(const {pivot,sign} of win.panes)pivot.rotation.y=-sign*win.open*1.24
    }
    if(collection.visible){study(t);candles(t);wicks(t)}
  }}
}
