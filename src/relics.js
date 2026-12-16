import * as T from 'three'
import {workshop,seed,pi,painted,group} from './craft.js'
import {bays} from './towerPlan.js'
import {haloTexture} from './masonry.js'

const tau=2*pi,flat=[pi/2,0,0]

// Etched copperplate illustrations under aged varnish.
function engraving(sky){
  const random=seed(sky?535:463)
  return painted(512,640,(ctx,w,h)=>{
    const g=ctx.createLinearGradient(0,0,0,h)
    g.addColorStop(0,sky?'#1f2b31':'#6e5240')
    g.addColorStop(.48,sky?'#465058':'#d5b27d')
    g.addColorStop(1,'#1a1a16')
    ctx.fillStyle=g
    ctx.fillRect(0,0,w,h)
    ctx.lineWidth=1
    function line(x,y,u,v){
      ctx.beginPath()
      ctx.moveTo(x,y)
      ctx.lineTo(u,v)
      ctx.stroke()
    }
    function disc(x,y,r,fill=false){
      ctx.beginPath()
      ctx.arc(x,y,r,0,tau)
      if(fill)ctx.fill()
      else ctx.stroke()
    }
    ctx.fillStyle='#ffe1ac'
    ctx.strokeStyle='#d7b37b'
    for(let i=0;i<333;i++)disc(random()*w,random()*h*.72,.31+random()**3*1.6,true)
    if(sky){
      for(const r of [37,68,114,160,163,201,203,221])disc(256,265,r)
      disc(256,265,25,true)
      for(let i=0;i<120;i++){
        const a=tau*i/120,x=Math.cos(a),y=Math.sin(a)
        const r=i%10===0?0:i%5===0?204:217
        line(256+x*r,265+y*r,256+x*221,265+y*221)
      }
      for(let i=0;i<8;i++){
        const a=tau*i/8,r=68+46*(i%3)
        disc(256+r*Math.sin(a),265+r*Math.cos(a),6+i*.43,true)
      }
      ctx.textAlign='center'
      ctx.font='26px Georgia'
      ctx.fillText('T A B V L A   L V N A E',256,542)
      for(let j=-3;j<=3;j++){
        const x=256+58*j
        disc(x,582,18,true)
        if(j) {
          ctx.fillStyle='#293439'
          disc(x+Math.sign(j)*(32-Math.abs(j)*9),582,16,true)
          ctx.fillStyle='#ffe1ac'
        }
      }
    }else{
      disc(321,206,70,true)
      for(let i=0;i<6;i++){
        ctx.fillStyle=['#9e8166','#7e7061','#645949','#48423b','#39382e','#272720'][i]
        for(let x=0;x<w;x++){
          const y=301+44*i+38*Math.sin(x*.013+i*3)+13*Math.cos(x*.024+i)+random()*8
          ctx.fillRect(x,y,1,h-y)
        }
      }
      function branch(x,y,a,r,n){
        if(n===0)return
        const v=x+Math.sin(a)*r,z=y-r*Math.cos(a)
        ctx.strokeStyle='#25211b'
        ctx.lineWidth=.26+n*n*.346
        line(x,y,v,z)
        branch(v,z,a+random()*.84-.22,r*(.62+random()*.28),n-1)
        branch(v,z,a-.16-random()*.72,r*(.48+random()*.37),n-1)
      }
      branch(110,581,-.19,151,10)
      branch(472,524,-.37,115,8)
    }
    ctx.strokeStyle='#c3a164'
    ctx.lineWidth=2
    for(let u of [12,20])ctx.strokeRect(u,u,w-2*u,h-2*u)
    const image=ctx.getImageData(0,0,w,h)
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const f=1.02-.18*((i/256-1)**2+(j/320-1)**2)+.29*(random()-.5)
      for(let k=0;k<3;k++)image.data[(j*w+i)*4+k]*=f
    }
    ctx.putImageData(image,0,0)
  })
}

export function relics(parent,kit){
  const rnd=seed(1404),w=workshop(parent)
  const {place,pipe,box,ball,rod,ring}=w
  const gold=kit.metal(0xc89f5c),bronze=kit.metal(0x896343),iron=kit.metal(0x38302b)
  const stone=kit.stone(0x817d71),wood=kit.wood(0x33251c)
  const marble=kit.stone(0xb1a694),wax=kit.stone(0xf6e4c7)
  const lit=new T.MeshBasicMaterial({color:new T.Color(7,2.61,.61)})
  const wick=kit.wood(0x191013),halo=new T.SpriteMaterial({map:haloTexture(),blending:T.AdditiveBlending,depthWrite:false})
  const pictures=[false,true].map(v=>new T.MeshStandardMaterial({map:engraving(v),roughness:.68}))
  const glow=[]
  const leaves=[0x595934,0x3a4932,0x384332,0x76713a].map(c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide}))
  function candle(b,x,y,z,r,h){
    rod(bronze,[x,y-.012,z],[x,y+.012,z],r*1.58,r*1.76)
    rod(wax,[x,y+.01,z],[x,y+h,z],r,r*.952)
    for(let k=0;k<6;k++){
      const len=.017+rnd()*.058
      ball(wax,x+.963*r*Math.sin(k),y+h-len*.85,z+.963*r*Math.cos(k),.005,len,.005,6)
    }
    rod(wick,[x,y+h,z],[x,y+h+.032,z],.003)
    ball(lit,x,y+h+.05,z,.014,.041,.013,9,[0,0,-.127])
    const light=new T.Sprite(halo)
    const p=Math.cos(b.angle),q=Math.sin(b.angle)
    light.position.set(b.x+p*x+q*z,y+h+.05,b.z-q*x+p*z)
    glow.push(light)
    parent.add(light)
  }
  function ivy(x,y,z,len){
    for(let i=0;i<3;i++){
      const path=[],phase=rnd()*pi
      const bias=x+(rnd()-.5)*.25
      const count=Math.ceil(len*(8+8*rnd()))
      for(let j=0;j<count;j++){
        const u=j/count
        const p=bias+.12*Math.sin(phase+u*6)+.05*Math.cos(11*u)
        const h=y-j*.069,d=z+.04*Math.cos(u*5)
        path.push([p,h,d])
        const r=(.061+.05*rnd())*(1-.58*u)
        const leaf=new T.CircleGeometry(1,7)
        const points=leaf.attributes.position
        for(let k=0;k<points.count;k++){
          const v=points.getY(k)
          points.setXYZ(k,r*points.getX(k)*(v<-.35?.7:1),r*(v<-.55?v*1.46:v),k?0:r*.32)
        }
        place(leaves[Math.floor(4*rnd())],leaf,p+(j%2?1:-1)*r*.62,h,d+.012,[rnd()*.8-.4,rnd()*1.4-.7,j%2?.73:-.71])
      }
      pipe(wood,path,.007,count)
    }
  }
  function framed(x,y,z,r,m,tilt){
    const art=group(parent)
    const f=workshop(art)
    const h=r*1.25
    f.box(wood,0,0,0,r+.135,h+.135,.073,.011)
    f.box(bronze,0,0,.04,r+.087,h+.087,.037,.009)
    f.box(wood,0,0,.06,r+.048,h+.048,.034,.008)
    f.place(m,new T.PlaneGeometry(r,h),0,0,.079)
    for(const s of [-1,1]){
      f.rod(gold,[s*r*.5,-h*.5,.086],[s*r*.5,h*.5,.086],.009)
      f.rod(gold,[-r*.5,s*h*.5,.086],[r*.5,s*h*.5,.086],.009)
      for(const t of [-1,1])f.ball(gold,s*(r*.5+.027),t*(h*.5+.027),.072,.024,.024,.014,9)
    }
    f.finish()
    art.rotation.set(-.077,0,tilt)
    art.position.set(x,y,z)
    return art
  }
  for(const b of bays){
    w.frame(b.x,0,b.z,b.angle)
    const x=-1.061
    // Bundled shafts and leaf capitals frame each lancet.
    for(const s of [-1,1]){
      const p=x+.064*s
      rod(stone,[p,.03,.15],[p,4.339,.15],.058,.055,9)
      for(const h of [.22,.45,2.098,4.19])rod(h<1?marble:bronze,[p,h-.025,.15],[p,h+.025,.15],.071,.069,9)
    }
    for(let i=-2;i<=2;i++){
      pipe(marble,[[x,4.16,.15],[x+i*.036,4.33,.235],[x+i*.058,4.475,.261],[x+i*.065,4.51,.305]],.025,8)
      ball(stone,x+i*.065,4.51,.31,.049,.047,.035,7)
    }
    if(b.kind==='window'){
      const s=b.index===1?-1:1
      for(let j=0;j<3;j++){
        const u=s*(.65-j*.109),d=.122+.048*Math.sin(3*j+1)
        const height=j===0?.338:j===1?.169:.037
        rod(bronze,[u,.662,d],[u,.716+height,d],.019,.014,10)
        ball(gold,u,.675+height*.68,d,.041,.055,.041)
        rod(iron,[u,.65,d],[u,.682,d],.074,.047)
        candle(b,u,.72+height,d,.034,.126+rnd()*.149)
      }
      if(b.index!==2)ivy(b.index===1?-.94:.95,4.578,.393,1.621+rnd()*1.22)
    }
    if([3,6,8,11].includes(b.index)){
      const s=b.index===11?1:-1
      const art=framed(.39*s,2.525,.502,.531,pictures[b.index%2],.061*s)
      const panel=group(parent,b.x,0,b.z)
      panel.rotation.y=b.angle
      panel.add(art)
      for(const d of [-1,1])rod(iron,[s*.39,3.264,.431],[s*.39+d*.236,2.922,.485],.004)
      const u=-s*.851
      rod(iron,[u,1.48,.417],[u,1.896,.417],.064,.042,10)
      pipe(bronze,[[u,1.52,.43],[u,1.542,.613],[u,1.697,.679],[u,1.76,.643]],.022)
      candle(b,u,1.745,.643,.044,.357)
      ivy(-.61*s,4.378,.464,.749+rnd()*.755)
    }
  }
  w.finish()
  return t=>{
    for(let i=0;i<glow.length;i++)glow[i].scale.setScalar(.661+.113*Math.sin(t*6.31+i*4.223)+.047*Math.sin(t*13+i))
  }
}
