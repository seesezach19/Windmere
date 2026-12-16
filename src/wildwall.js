import * as T from 'three'
import {painted, seed} from './craft.js'

const {cos,sin,PI}=Math
let herbarium

// Small sprays of related leaves rather than a flat hedge. Each individual
// stem in this atlas has a dark back layer, sunlit margins and pale veins.
function botanicalAtlas(){
  const rnd=seed(431)
  return painted(1024,512,c=>{
    function blade(x,y,angle,r,tone){
      c.save()
      c.translate(x,y)
      c.rotate(angle)
      c.scale(r,r)
      const light=c.createLinearGradient(-1,0,.7,.2)
      light.addColorStop(0,'#81875b')
      light.addColorStop(.49,tone)
      light.addColorStop(.51,'#879479')
      light.addColorStop(1,tone)
      c.beginPath()
      c.moveTo(0,.07)
      c.quadraticCurveTo(-.61,.26,-.74,-.07)
      c.lineTo(-.52,-.29)
      c.lineTo(-.77,-.62)
      c.lineTo(-.31,-.55)
      c.lineTo(-.14,-.84)
      c.lineTo(.01,-1.21)
      c.lineTo(.34,-.53)
      c.lineTo(.77,-.62)
      c.lineTo(.51,-.24)
      c.lineTo(.69,.03)
      c.quadraticCurveTo(.3,.18,0,.07)
      c.fillStyle=light
      c.fill()
      c.strokeStyle='#ded997aa'
      c.lineWidth=.032
      c.stroke()
      c.beginPath()
      for(const a of [-1,0,1]){
        c.moveTo(0,.031)
        c.lineTo(a*.571,a?-.489:-.96)
      }
      c.stroke()
      c.restore()
    }
    for(let cell=0;cell<8;cell++){
      c.save()
      c.translate(cell%4*256,Math.floor(cell/4)*256)
      c.beginPath()
      c.rect(4,4,248,248)
      c.clip()
      if(cell<4){
        for(let i=0;i<20;i++){
          const a=i*2.39+cell,d=i<13?48+rnd()*35:rnd()*36
          blade(128+d*cos(a),128+d*sin(a),a+PI/2+.81*(rnd()-.5),23+25*rnd(),
            i<9?'#71745c':rnd()>.34?'#edefc4':'#b5c991')
        }
      }else if(cell===4){
        blade(128,45,PI,145,'#cfd9af')
      }else{
        const hue=cell===5?'#d49cf3':cell===6?'#ffa3bc':'#ffe098'
        for(let i=0;i<100;i++){
          const t=rnd(), y=27+t*193, x=128+sin(t*8)*12+(rnd()-.5)*(1-t*.84)*178
          const r=(1.25-t*.65)*(8+10*rnd())
          c.fillStyle=i%3===0?'#fff3d2':hue
          c.globalAlpha=.78+rnd()*.22
          c.beginPath()
          c.ellipse(x,y,r*.72,r,-.52+rnd(),0,2*PI)
          c.fill()
          c.fillStyle='#602133ab'
          c.beginPath()
          c.ellipse(x,y+r*.38,r*.5,r*.38,0,0,PI)
          c.fill()
        }
      }
      c.restore()
    }
  })
}

export function wildwall(parent,number=617){
  herbarium??=botanicalAtlas()
  const vertices=[],uv=[],indices=[],colors=[]
  const random=seed(number)
  const tint=new T.Color()
  const greens=[0x53763d,0x7d8d44,0x345532,0x97a444,0x738844,0x3e6432,0x617b3a]
  const blushing=[0xf8afff,0xe17e95,0xffdb84]
  let x0=0,y0=0,z0=0,yaw=0,radius=0
  function frame(x=0,y=0,z=0,a=0,r=0){
    x0=x;y0=y;z0=z;yaw=a;radius=r
  }
  function card(x,y,z,w,h,cell,color,roll,tilt,twist,light){
    const start=vertices.length/3
    const a=yaw+(radius?x/radius:0)
    const bx=x0+sin(a)*(z+radius)+(radius?0:x*cos(a))
    const bz=z0+cos(a)*(z+radius)-(radius?0:x*sin(a))
    const ax=a+twist
    const c=cos(roll),s=sin(roll)
    tint.set(color).multiplyScalar(light)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      const f=w*(u-.5), g=h*(v-.5)
      const across=c*f-s*g,up=s*f+c*g
      const out=up*sin(tilt)
      vertices.push(bx+cos(ax)*across+sin(ax)*out,y0+y+up*cos(tilt),bz-sin(ax)*across+cos(ax)*out)
      const k=.74+.26*v
      colors.push(tint.r*k,tint.g*k,tint.b*k)
      uv.push((cell%4+.019+.962*u)*.25,1-(Math.floor(cell/4)+.981-.962*v)*.5)
    }
    indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  // Roots on masonry are dark and broad. Thin runners become progressively
  // sparser and terminate in a few undersized leaves. Flowering tips hang free.
  function ivy(x,y,z,length,count,spread=.64,bloom=.28){
    for(let k=0;k<count;k++){
      const base=x+spread*(random()-.5),h=length*(.36+.69*random())
      const p=random()*6,wander=(random()-.5)*.38
      const size=.25+random()*.176
      const n=Math.ceil(h*6.4)
      for(let j=0;j<=n;j++){
        const t=j/n
        const u=base+.086*sin(7*t+p)+t*wander+.084*sin(13*t+p)
        const v=y-t*h
        const d=z+.054+.094*random()+.046*cos(7*t+p)
        const w=size*(1-.67*t)*(.83+.39*random())
        const tone=greens[Math.floor(random()*greens.length)]
        card(u,v,d,w,w*1.08,j===n?4:k%4,tone,random()-.5,-.66+random()*.84,
          random()*1.51-.755,.91+random()*.57)
        if(j===0||j===1){
          card(u,v+.048,d-.044,w*1.36,w*1.18,(k+1)%4,0x32482d,p,-.73,.23,.87)
        }
        if(j===1&&random()<bloom){
          const flower=random()>.76?1:0
          for(let m=0;m<3;m++){
            const dy=(.22+random()*.36)
            card(u+(random()-.5)*.36,v+.092-dy*.39,d+.12+random()*.079,
              .143+random()*.087,dy,5+flower,blushing[flower],(random()-.5)*.34,-.23,random()-.45,1.79)
          }
        }
      }
    }
  }
  function moss(x,y,z,w){
    for(let j=0;j<w*10;j++){
      const u=x+w*(random()-.5)
      const s=.104+random()*.206
      card(u,y+.033*sin(15*u),z+random()*.103,s,s*.64,j%4,greens[j%7],random()-.5,
        -.39-random()*.997,random()-.5,.85+random()*.77)
      if(random()<.094)card(u,y+.081,z+.088,.185,.167,7,blushing[2],PI,-.4,.091,1.5)
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const leaves=new T.Mesh(g,new T.MeshLambertMaterial({
      color:0xffffff,vertexColors:true,map:herbarium,alphaTest:.36,side:T.DoubleSide,
      emissive:0x101506,emissiveMap:herbarium
    }))
    leaves.receiveShadow=true
    leaves.name='Ivy, roses and flowering wisteria'
    parent.add(leaves)
  }
  return {frame,ivy,moss,finish}
}
