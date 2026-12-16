import * as T from 'three'
import {group,workshop,pi,painted,seed} from './craft.js'

export function lanterns(root,kit){
  const brass=kit.metal(0xcb9555), patina=kit.metal(0x574034)
  const flame=new T.MeshBasicMaterial({color:new T.Color(5.7,2.47,.49)})
  const enamel=kit.metal(0x433d30)
  const halo=painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [p,a] of [[0,.62],[.18,.28],[.5,.065],[1,0]])g.addColorStop(p,'rgba(255,165,64,'+a+')')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  const glow=new T.SpriteMaterial({map:halo,depthWrite:false,blending:T.AdditiveBlending})
  const lights=[]
  function pendant(x,y,z,chain,s){
    const lamp=group(root,x,y,z)
    const f=workshop(lamp)
    const {rod,ring,ball}=f
    lamp.scale.setScalar(s)
    chain/=s
    for(let i=0;i<chain-.04;i+=.075)ring(patina,0,-i,0,.035,.009,[0,i*21,0],1.5)
    rod(patina,[0,-.097,0],[0,0,0],.063,.19,20)
    const h=-chain
    ball(brass,0,h+.046,0,.079,.1,.079)
    rod(enamel,[0,h-.015,0],[0,h+.084,0],.209,.045,14)
    ball(flame,0,h-.202,0,.178,.218,.178,24)
    for(const a of [0,.055,.369,.418])ring(brass,0,h-a,0,a>.26?.159:.2,.021,[pi/2,0,0])
    for(let i=0;i<10;i++){
      const a=i*pi*.2
      f.pipe(brass,[[.18,0],[.198,.136],[.192,.25],[.154,.387]].map(([r,d])=>[Math.sin(a)*r,h-d,Math.cos(a)*r]),.012,9)
      ball(patina,.201*Math.sin(a),h-.165,.201*Math.cos(a),.021,.052,.021,8)
    }
    rod(patina,[0,h-.49,0],[0,h-.401,0],.047,.176,16)
    ball(brass,0,h-.532,0,.046,.072,.046)
    ring(brass,0,h-.612,0,.051,.009)
    f.finish()
    const sprite=new T.Sprite(glow)
    sprite.scale.setScalar(1.78)
    sprite.position.y=h-.23
    lamp.add(sprite)
    lights.push(lamp)
    return lamp
  }
  const random=seed(147)
  const wax=kit.stone(0xf2d9aa)
  const wick=kit.stone(0x2b1b14)
  const hot=new T.MeshBasicMaterial({color:new T.Color(8.5,5.18,1.58)})
  // A matched set of wax tapers, drips, catch pans and turned stems.
  // The whole halo field renders in one point batch per moving fixture.
  function candles(parent){
    const w=workshop(parent),points=[]
    const {rod,pipe,ball,box}=w
    const rim=(m,x,y,z,r,t)=>w.place(m,new T.TorusGeometry(r,t,4,16),x,y,z,[pi/2,0,0])
    function taper(x,y,z,h,r=.04,stand=0){
      if(stand){
        rod(patina,[x,y,z],[x,y+.031,z],r*2.24,r*1.33)
        rod(brass,[x,y+.022,z],[x,y+stand,z],r*.377,r*.5,8)
        ball(brass,x,y+.031,z,r,r*.55,r,7)
        ball(patina,x,y+stand*.71,z,r*.88,r,r*.88,7)
      }
      y+=stand
      rod(patina,[x,y,z],[x,y+.027,z],r*1.19,r*1.92)
      rim(brass,x,y+.028,z,r*1.91,.005)
      rod(wax,[x,y+.028,z],[x,y+h,z],r,r*.93,12)
      for(let i=0;i<6;i++){
        const a=i*pi/3,k=(.31+random()*1.06)*r
        ball(wax,x+r*.86*Math.sin(a),y+h-k,z+r*.86*Math.cos(a),r*.18,k,r*.18,5)
      }
      rod(wick,[x,y+h,z],[x,y+h+.021,z],.003,.002,5)
      ball(flame,x,y+h+.034,z,.016,.034,.015,7,[0,0,random()*.31-.16])
      ball(hot,x,y+h+.025,z,.011,.02,.017,6)
      points.push(x,y+h+.04,z)
    }
    function sconce(x,y,z,s){
      box(patina,x,y,z,.042,.356,.096,.011)
      ball(brass,x,y+.164,z,.03,.065,.034,8)
      pipe(brass,[[x,y-.119,z],[x+s*.119,y-.195,z],[x+s*.221,y-.154,z],[x+s*.211,y-.025,z]],.015,10)
      rod(patina,[x,y+.048,z],[x+s*.213,y-.04,z],.017)
      taper(x+.213*s,y-.03,z,.231,.033)
    }
    function finish(){
      w.finish()
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(points,3))
      const aura=new T.Points(g,new T.PointsMaterial({
        map:halo,color:new T.Color(1.64,1.29,.77),size:1.08,transparent:true,
        depthWrite:false,blending:T.AdditiveBlending
      }))
      parent.add(aura)
      return aura
    }
    return {taper,sconce,w,rim,finish}
  }
  const main=group(root,-.65,4.15,-.28)
  const {taper,w,rim,finish}=candles(main)
  const {rod,pipe,ball}=w
  for(let j=0;j<9;j++){
    w.place(patina,new T.TorusGeometry(.029,.008,5,12).scale(1,1.57,1),0,-.054-j*.065,0,[0,j*pi/2,0])
  }
  const axis=(y,t,r,u,m)=>rod(m,[0,y,0],[0,t,0],r,u,16)
  axis(0,-.12,.185,.058,patina)
  axis(-.57,-1.46,.038,.068,brass)
  for(const [y,r] of [[-.604,.073],[-.824,.106],[-1.14,.077],[-1.323,.152],[-1.522,.055]]){
    ball(patina,0,y,0,r,r*1.16,r,12)
    rim(brass,0,y,0,r,.009)
  }
  axis(-.73,-.8,.066,.172,brass)
  axis(-1.247,-1.34,.18,.108,brass)
  axis(-1.4,-1.565,.093,.015,patina)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    const at=(r,y)=>[r*Math.cos(a),y,r*Math.sin(a)]
    pipe(patina,[at(.036,-1.221),at(.208,-1.09),at(.316,-1.271),
      at(.478,-1.321),at(.633,-1.272),at(.649,-1.099)],.028,19)
    pipe(brass,[at(.105,-1.2),at(.193,-1.233),at(.247,-1.34),at(.36,-1.35),at(.364,-1.298)],.012,10)
    pipe(brass,[at(.065,-.833),at(.202,-.872),at(.29,-1.01),at(.452,-1.165),
      at(.529,-1.114),at(.493,-1.032),at(.452,-1.051)],.016,16)
    for(const [r,y] of [[.365,-1.298],[.452,-1.051],[.479,-1.337]]){
      ball(brass,...at(r,y),.031,.043,.031,7)
    }
    taper(...at(.65,-1.109),.199+random()*.106,.034)
    rod(brass,at(.485,-1.33),at(.485,-1.423),.006,.006,6)
    ball(brass,...at(.485,-1.453),.025,.058,.025,8)
  }
  const innerHalo=finish()
  const firelight=new T.PointLight(0xffab5a,5.42,5.83)
  firelight.position.y=-1.12
  main.add(firelight)
  lights.push(main)
  const room=candles(root)
  for(const [x,y,z,h,r,b] of [
    [-2.21,.675,-3.833,.34,.052,.21],[-2.01,.675,-3.783,.269,.047,0],
    [-1.841,.675,-3.862,.128,.033,0],[-2.374,.675,-3.766,.136,.035,0],
    [3.727,.675,-3.808,.278,.043,.101],[3.902,.675,-3.73,.146,.039,0],
    [-3.37,2.466,-.882,.303,.041,.22],[-3.46,2.466,-.731,.179,.05,0],
    [-3.5,2.466,-.565,.169,.031,0],[-3.394,2.466,-1.413,.128,.041,0],
    [-1.927,.603,-.036,.171,.034,.055],[-1.815,.603,.09,.111,.036,0],
    [4.298,.784,-2.995,.216,.046,.087],[4.273,.784,-2.871,.111,.026,0],
    [-3.299,.22,-2.963,.38,.047,0],[-3.143,.22,-2.979,.226,.032,0],
    [-3.245,.22,-2.817,.132,.023,0]
  ])room.taper(x,y,z,h,r,b)
  for(const z of [1.403,2.497])room.sconce(-3.952,1.737,z,1)
  for(const z of [.83,2.73])room.sconce(3.952,1.736,z,-1)
  const roomHalo=room.finish()
  const sill=new T.PointLight(0xffa247,.79,2.79)
  sill.position.set(-2.08,1.13,-3.55)
  root.add(sill)
  pendant(3.88,3.54,-4.94,1.05,.84)
  pendant(-3.88,3.54,-4.94,1.05,.84)
  return (t,d)=>{
    const burn=.96+.052*Math.cos(t*9)+.037*Math.cos(t*15.2)
    innerHalo.material.opacity=burn
    roomHalo.material.opacity=burn*.88
    flame.color.g=2.47*burn
    sill.intensity=.79*burn
    firelight.intensity=5.42*(.72+.28*burn)
    for(const [i,lamp] of lights.entries()){
      lamp.rotation.z=.034*Math.cos(d*2.094+i*.61)+.021*Math.sin(t*1.56+i)
      lamp.rotation.x=.035*Math.sin(t*1.46-i)
    }
  }
}
