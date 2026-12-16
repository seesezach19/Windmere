import * as T from 'three'
import {group,workshop,pi,seed,painted} from './craft.js'
import {damask,rug} from './interiorArt.js'
import {haloTexture} from './masonry.js'
import {writingDesk,bays} from './towerPlan.js'

const half=pi/2
const flat=[half,0,0]

export function furnish(parent,room,kit){
  const rand=seed(721)
  const brass=kit.metal(0xaf8a5b),gilt=kit.metal(0xd5b77c),iron=kit.metal(0x32261e)
  const oak=kit.wood(0x56321d),walnut=kit.wood(0x3c2118,'y')
  const wax=kit.stone(0xffdc9c)
  const wick=new T.MeshBasicMaterial({color:new T.Color(9.1,3.91,.68)})
  const velvet=new T.MeshStandardMaterial({map:damask(rand),color:0x50262a,side:T.DoubleSide,roughness:.91})
  const book=[0x3c5140,0x542a1f,0x7a3020,0x293139].map(c=>kit.wood(c))
  const halo=new T.SpriteMaterial({map:haloTexture(),blending:T.AdditiveBlending,depthWrite:false})
  const flames=[]
  const f=workshop(parent)
  const {box,rod,ball,ring,pipe,place}=f
  const shade=painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,13,64,64,64)
    g.addColorStop(0,'#130701f3')
    g.addColorStop(.46,'#200e0885')
    g.addColorStop(1,'#190c0200')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  const contact=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
  const shadow=(x,z,a,b,y=.005)=>place(contact,new T.PlaneGeometry(a,b),x,y,z,[-half,0,0])
  function candle(w,host,x,y,z,h,width=.026){
    w.rod(brass,[x,y-.031,z],[x,y+.012,z],width,2.42*width)
    w.rod(wax,[x,y,z],[x,y+h,z],width,width*.91)
    w.rod(iron,[x,y+h,z],[x,y+h+.026,z],.005)
    w.ball(wick,x,y+h+.043,z,.017,.047,.017,9)
    const glow=new T.Sprite(halo)
    glow.position.set(x,y+h+.049,z)
    glow.scale.setScalar(.572)
    host.add(glow)
    flames.push(glow)
  }
  function pile(x,y,z,n){
    for(let i=0;i<n;i++){
      const angle=rand()*.57-.25,m=book[Math.floor(rand()*4)]
      const u=.251+rand()*.083,v=.19+rand()*.06,h=.037+rand()*.041
      box(wax,x,y+h/2,z,u-.016,h-.009,v-.012,0,[0,angle,0])
      for(const d of [0,h])box(m,x,y+d,z,u,.009,v,.003,[0,angle,0])
      box(m,x-v*.475*Math.sin(angle),y+h/2,z-v*.475*Math.cos(angle),u,h,.021,.005,[0,angle,0])
      y+=h+.009
    }
  }

  // Bronze scrolled chandelier and ten little pools of candlelight.
  const crown=group(parent,0,7.20,0)
  const w=workshop(crown)
  const y=-4.19
  w.rod(iron,[0,y-.19,0],[0,0,0],.017)
  for(let i=0;i<26;i++)w.ring(brass,0,-i*.103,0,.039,.011,[0,i*half,0],1.71)
  for(const [h,a,b,mat] of [[-.28,.097,.013,gilt],[-.064,.176,.201,brass],[.168,.106,.094,gilt],[.325,.117,.23,iron],[.65,.042,.243,brass],[.878,.104,.077,gilt],[1.296,.089,.15,brass]]){
    w.ball(mat,0,y+h,0,a,b,a,16)
  }
  for(const h of [-.038,.022,.121])w.ring(h===.022?iron:brass,0,y+h,0,.644,h===.022?.048:.019,flat)
  for(let i=0;i<10;i++){
    const a=i*2*pi/10,s=Math.sin(a),c=Math.cos(a)
    const path=pts=>pts.map(([r,h])=>[r*s,y+h,r*c])
    w.pipe(brass,path([[.02,.22],[.208,.28],[.363,.131],[.486,.024],[.68,.039],[.755,.19],[.749,.268]]),.024,16)
    w.pipe(iron,path([[.17,.17],[.223,-.034],[.38,-.125],[.532,-.094],[.574,.026]]),.018,12)
    if(i%2===0)w.pipe(brass,path([[.052,1.36],[.152,1.022],[.367,.602],[.651,.114]]),.013,11)
    w.ball(gilt,.644*s,y+.031,.644*c,.053,.079,.053,10)
    w.ball(gilt,.433*s,y-.194,.433*c,.027,.101,.027,8)
    candle(w,crown,.749*s,y+.245,.749*c,.201+rand()*.085)
  }
  w.finish()
  // Piles of books, shadows and the faded wool carpet in the central reading space.
  const {x,z,angle}=writingDesk
  f.frame(x,0,z,angle)
  const carpet=new T.MeshStandardMaterial({map:rug(rand),color:0xab9994,roughness:1})
  box(walnut,0,.011,.35,3.536,.02,4.571)
  place(carpet,new T.PlaneGeometry(3.53,4.57),0,.023,.35,[-half,0,0])
  for(const s of [-1,1])for(let j=0;j<107;j++){
    box(wax,(j-53)*.032,.011,.35+s*2.307,.012,.011,.082+.045*rand())
  }
  shadow(0,0,3.81,2.24,.028)
  shadow(.02,.918,1.36,1.475,.029)
  for(let i=0;i<2;i++)pile(.974-i*.302,.029,.754+rand()*.05,5-i*2)
  // The writing chair faces the open folio.
  for(const s of [-1,1])for(const t of [-1,1]){
    const z=.906+t*.201
    rod(walnut,[s*.227,.02,z],[s*.207,.479,z],.021,.034)
    ball(brass,s*.227,.059,z,.029)
    if(t>0){
      rod(walnut,[s*.213,.427,z],[s*.223,1.055,z+.092],.033)
      ball(gilt,s*.223,1.08,z+.092,.037,.044,.037)
    }
  }
  box(oak,0,.452,.906,.53,.081,.48,.024)
  box(velvet,0,.506,.906,.498,.089,.46,.038)
  box(oak,0,.955,1.18,.47,.159,.052,.024,[.146,0,0])
  for(let i=-2;i<=2;i++)rod(walnut,[i*.068,.465,1.113],[i*.068,.911,1.181],.019)
  ring(brass,0,.956,1.21,.054,.007)
  f.frame(-2.9,0,-1.49,1.13)
  shadow(0,0,1.85,1.6)
  for(const s of [-1,1]){
    for(const t of [-1,1])rod(walnut,[s*.388,.002,t*.35],[s*.33,.33,t*.287],.044,.072)
    box(velvet,s*.434,.5,.045,.134,.544,.792,.062)
    ball(velvet,s*.434,.707,.082,.11,.114,.428)
    box(velvet,s*.398,1.036,-.243,.131,.672,.343,.06,[0,-s*.22,0])
    for(let i=0;i<8;i++)ball(gilt,s*.434,.338+.053*i,.444,.012,.012,.012,6)
  }
  box(oak,0,.28,0,.98,.218,.969,.074)
  box(velvet,0,.439,.053,.823,.183,.816,.083)
  box(velvet,0,.93,-.359,.882,1.051,.223,.1,[-.125,0,0])
  for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
    ball(brass,.18*j+(i%2?-.064:.024),.67+i*.15,-.211-.019*i,.022,.022,.014,8)
  }
  f.frame(-3.23,0,-.473)
  shadow(0,0,.98,.94)
  rod(oak,[0,.531,0],[0,.588,0],.316,.337,24)
  rod(walnut,[0,.077,0],[0,.543,0],.077,.048)
  rod(oak,[0,.011,0],[0,.113,0],.256,.066)
  pile(-.046,.598,.016,3)
  f.frame()
  candle(f,parent,-3.077,.616,-.605,.327,.039)
  pile(-2.672,.006,-.609,5)
  pile(-.76,.005,-3.537,7)
  pile(-.492,.005,-3.423,4)
  for(const b of bays){
    f.frame(b.x,0,b.z,b.angle)
    shadow(0,.23,3.43,1.64)
    if(b.kind!=='window')continue
    pile(-.512,.659,-.019,2)
    if(b.index===0||b.index===2||b.index===9){
      for(const s of [-1,1]){
        if(b.index===2&&s===1)continue
        if(b.index===0&&s===-1)continue
        const geo=new T.PlaneGeometry(1,1,26,30)
        const p=geo.attributes.position
        for(let i=0;i<p.count;i++){
          const u=p.getX(i)+.5,t=p.getY(i)+.5
          const fold=Math.sin(u*29+.85*Math.cos(t*6))
          const width=.28+.47*Math.pow(Math.abs(t-.41)*1.7,1.3)
          p.setXYZ(i,s*(1.067-u*width),.066+t*4.608+.026*fold,.262+.067*fold+.105*t*t)
        }
        geo.computeVertexNormals()
        place(velvet,geo,0,0,0)
        ring(gilt,s*.97,1.95,.251,.151,.023,flat,.8)
        pipe(brass,[[s*1.02,1.953,.329],[s*.922,1.84,.411],[s*.876,1.708,.404]],.011,8)
        rod(gilt,[s*.876,1.708,.404],[s*.883,1.542,.408],.024,.048)
      }
      rod(brass,[-1.071,4.71,.285],[1.071,4.71,.285],.026)
    }
  }
  f.finish()

  const chandelier=new T.PointLight(0xffba63,9.3,5.75)
  chandelier.position.set(0,3.04,.027)
  const deskLight=new T.PointLight(0xffb453,2.26,2.94)
  deskLight.position.set(-.819,1.383,-.866)
  const windows=new T.PointLight(0x9ab5db,4.7,5.1)
  windows.position.set(-1.78,2.262,-3.02)
  const stacks=new T.PointLight(0xffb46c,2.2,3.7)
  stacks.position.set(1.068,2.22,-2.535)
  room.add(chandelier,deskLight,windows,stacks)
  return t=>{
    stacks.intensity=2.27+.146*Math.cos(t*8.9)
    chandelier.intensity=7.44+.22*Math.cos(t*7)+.24*Math.sin(8.42*t)
    deskLight.intensity=1.76+.14*Math.sin(7.338*t)
    crown.rotation.x=.012*Math.sin(t*1.19)
    crown.rotation.z=.019*Math.sin(t*1.27+.74)
    for(let i=0;i<flames.length;i++)flames[i].scale.setScalar(.67+.076*Math.sin(t*9+i*3))
  }
}
