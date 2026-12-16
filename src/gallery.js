import * as T from 'three'
import {group,workshop,painted,pi} from './craft.js'
import {archWall,dressing,extrude,block} from './masonry.js'
import {floorHeight as top,stair} from './towerPlan.js'

const {x:R,z:Z,count,halfWidth}=stair
const inside=R-halfWidth,outside=R+halfWidth

export function gallery(root,kit,wall){
  const g=group(root),w=workshop(g)
  const {box,rod,ball,place,pipe,ring}=w
  const stone=kit.stone(0x9a8168), pale=kit.stone(0xcfb997)
  const oak=kit.wood(0x573427), gold=kit.metal(0xd9a152), iron=kit.metal(0x453831)
  const slate=kit.metal(0x414656)
  const lamp=new T.MeshBasicMaterial({color:new T.Color(4.8,2.04,.49)})
  const plaque=painted(768,140,c=>{
    c.fillStyle='#2a1d16'
    c.fillRect(0,0,768,140)
    c.fillStyle='#ffe5a4'
    c.textAlign='center'
    c.font='small-caps 88px Georgia, serif'
    c.fillText('Tower Library',384,97)
  })
  const name=new T.MeshStandardMaterial({map:plaque,emissiveMap:plaque,emissive:0x99734c})
  w.frame(R,0,4,pi)
  // The door joins the end of a curved stone gallery.
  archWall(w,wall,.7899,3.127,.789,2.03,1.013,.24)
  dressing(w,stone,pale,.79,2.03,1.013,.025,.138)
  for(const d of [-1,1]){
    block(w,wall,d*.906,1.665,-.59,.225,3.33,.884)
    box(oak,d*.81,1.015,.132,.075,2.03,.092,.009)
  }
  box(oak,0,3.356,.052,1.585,.36,.089,.029)
  box(gold,0,3.356,.104,1.507,.288,.023,.015)
  place(name,new T.PlaneGeometry(1.46,.267),0,3.356,.118)
  box(gold,0,.011,-.073,1.589,.019,.141)
  box(oak,0,3.42,-.639,1.954,.324,1.074)
  w.frame()
  // The final landing meets the angled library door.
  box(stone,R,-.116,4.51,1.71,.231,1.02)
  box(stone,-R,top-.132,4.146,1.736,.262,1.749)
  box(stone,-2.867,top-.136,3.426,.861,.27,1.243)
  box(stone,0,-.364,4.67,6.67,.376,1.14)
  box(oak,0,8.156,4.664,6.723,.213,.726)
  const point=(a,r,y)=>[Math.cos(a)*r,y,Z+Math.sin(a)*r]
  const angle=i=>i*pi/count
  function segment(a,b,start,end,y,d,m){
    const polygon=[[start,a],[end,a],[end,b],[start,b]].map(([r,t])=>[r*Math.cos(t),r*Math.sin(t)])
    place(m,extrude(polygon,d),0,y,Z,[pi/2,0,0])
  }
  // The stair follows the same angular rise as the floor used by navigation.
  for(let j=0;j<count;j++){
    const a=angle(j),b=angle(j+1),y=(j+1)*top/count
    segment(a,b,inside-.08,outside+.044,y-.028,.392,stone)
    segment(a-.006,b,inside-.065,outside+.064,y,.046,j%2?oak:kit.wood(0x71412b))
    rod(gold,point(a,inside,y-.014),point(a,outside+.03,y-.014),.011,.011,6)
    const base=point(a,outside,y)
    rod(iron,base,point(a,outside,y+.929),.027,.021,8)
    for(const dy of [.126,.765])rod(gold,point(a,outside,y+dy),point(a,outside,y+dy+.074),.046,.041,8)
    const mid=(a+b)/2
    const loop=point(mid,outside,y+.531)
    ring(iron,...loop,.124,.012,[0,pi/2-mid,0],1.66)
    rod(iron,point(mid,outside,y+.162),point(mid,outside,y+.939),.011,.011,6)
    ball(gold,...loop,.037,.046,.037,8)
    segment(a,b,1.423,outside+.135,-.188,.361,stone)
    segment(a,b,1.42,outside+.16,8.129,.145,oak)
    if(j%3===1){
      rod(iron,point(mid,1.51,y-1.39),point(mid,outside-.12,y-.26),.105,.082)
    }
  }
  function rail(r,h,m,tube){
    const arc=Array.from({length:count+1},(_,i)=>point(angle(i),r,top*i/count+h))
    pipe(m,arc,tube,60)
  }
  rail(outside,1.02,oak,.063)
  rail(outside,.951,gold,.024)
  rail(outside,.237,iron,.024)
  rail(inside+.053,1.01,gold,.046)
  rail(outside+.05,-.163,iron,.066)
  for(const r of [inside,outside]){
    const endZ=r===inside?4.269:3.124
    rod(oak,[-r,top+1.017,Z],[-r,top+1.017,endZ],.064)
    for(let z=Z;z>endZ;z-=.19)rod(iron,[-r,top,z],[-r,top+1,z],.027)
  }
  const core=new T.CylinderGeometry(inside,inside,8.04,48,1,true,-pi/2,pi)
  const uv=core.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*1.46,uv.getY(i)*8.04/3.5)
  place(wall,core,0,3.92,Z)
  block(w,wall,0,2.015,4.627,3.25,4.38,.676)
  block(w,wall,0,6.178,4.647,3.22,4.058,.636)
  for(let i=0;i<=8;i++){
    const a=i*pi/8
    const r=outside+.028,y=top*i/8
    rod(stone,point(a,r,-.33),point(a,r,8.082),.125,.094,10)
    for(const [h,b,m] of [[-.18,.206,stone],[y+.09,.184,pale],[y+.227,.162,gold],[7.48,.135,gold],[7.622,.18,pale],[7.738,.209,stone]]){
      rod(m,point(a,r,h-.064),point(a,r,h+.064),b,b,10)
    }
    if(i<8){
      const arc=Array.from({length:17},(_,k)=>point(a+pi*k/128,r,6.958+.731*Math.sin(pi*k/16)**.64))
      pipe(stone,arc,.102,24)
      pipe(gold,arc.map(([x,y,z])=>[x,y-.084,z]),.024,24)
    }
    if(i%2===1){
      const p=point(a,inside+.204,y+1.8)
      rod(iron,point(a,inside-.04,y+2.21),point(a,inside+.201,y+2.21),.029)
      rod(gold,point(a,inside+.201,y+2.21),p,.016)
      rod(lamp,[p[0],p[1]-.176,p[2]],[p[0],p[1]+.152,p[2]],.098,.133,6)
      for(const s of [-1,1])rod(iron,[p[0],p[1]+s*.146,p[2]],[p[0],p[1]+s*.259,p[2]],.158,.021,6)
      for(let j=0;j<6;j++){
        const x=p[0]+.102*Math.sin(j*pi/3),z=p[2]+.102*Math.cos(j*pi/3)
        rod(gold,[x,p[1]-.163,z],[x,p[1]+.166,z],.011,.016,6)
      }
    }
  }
  // Cantilevered rear loggia and a swept slate cap.
  for(const x of [-3.26,3.26])rod(iron,[x,4.14,4.27],[x,7.872,Z],.079)
  // Trim each course where the gallery joins the dodecagonal keep. A
  // complete cone here would also cover the reading room and the upper arch.
  function course(m,y,h,bottom,top){
    const geo=new T.CylinderGeometry(top,bottom,h,48,1)
    const p=geo.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i)+Z
      const boundary=Math.min(4.387,(4.387-Math.abs(x)*.5)/Math.cos(pi/6))
      if(z<boundary)p.setZ(i,boundary-Z)
    }
    place(m,geo,0,y+h/2,Z)
  }
  course(oak,8.077,.215,3.45,3.56)
  const radius=k=>.055+3.506*(1-k/22)**1.62
  for(let k=0;k<22;k++){
    const y=8.263+k*.202
    course(slate,y,.224,radius(k)+.073,radius(k+1))
  }
  rod(gold,[0,12.36,Z],[0,13.286,Z],.091,.018)
  ball(gold,0,12.652,Z,.152,.175,.152)
  w.finish()
  return g
}
