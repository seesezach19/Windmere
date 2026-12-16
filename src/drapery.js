import * as T from 'three'
import { painted,pi,seed } from './craft.js'

function brocade(){
  return painted(384,1024,(c,w,h)=>{
    const random=seed(2)
    const velvet=c.createLinearGradient(0,0,0,h)
    velvet.addColorStop(0,'#351719')
    velvet.addColorStop(.39,'#772a2b')
    velvet.addColorStop(.7,'#5d2323')
    velvet.addColorStop(1,'#3c1714')
    c.fillStyle=velvet
    c.fillRect(0,0,w,h)
    function motif(x,y,r){
      c.save()
      c.translate(x,y)
      for(let k=0;k<6;k++){
        c.rotate(pi/3)
        c.beginPath()
        c.moveTo(0,0)
        c.quadraticCurveTo(r*.34,r*.48,0,r)
        c.quadraticCurveTo(-r*.34,r*.48,0,0)
        c.fill()
      }
      c.restore()
    }
    c.fillStyle='#b678513f'
    c.strokeStyle='#ac795343'
    for(let row=0;row<24;row++)for(let col=0;col<9;col++){
      if((row+col)%2)continue
      const x=48*col,y=46*row
      motif(x,y,21)
      c.lineWidth=1.32
      c.beginPath()
      c.moveTo(x,y-45)
      c.bezierCurveTo(x+17,y-19,x+21,y-19,x+46,y)
      c.bezierCurveTo(x+21,y+19,x+17,y+19,x,y+45)
      c.bezierCurveTo(x-17,y+19,x-21,y+19,x-46,y)
      c.bezierCurveTo(x-21,y-19,x-17,y-19,x,y-45)
      c.stroke()
    }
    for(const x of [4,10,35,w-35,w-10,w-5]){
      c.fillStyle='#be945c'
      c.fillRect(x,0,2,h)
    }
    for(const x of [23,w-23])for(let y=0;y<h;y+=24)motif(x,y,11)
    for(let y of [4,10,16,44,h-5,h-11,h-17,h-45]) c.fillRect(0,y,w,2)
    for(let x=24;x<w;x+=24)for(let y of [30,h-30])motif(x,y,11)
    for(let i=0;i<w;i++){
      c.fillStyle='rgba(201,121,87,'+random()*.084+')'
      c.fillRect(i,0,.7,h)
    }
    for(let i=0;i<h;i+=2){
      c.fillStyle='rgba(46,17,19,'+random()*.25+')'
      c.fillRect(0,i,w,.8)
    }
  })
}

export function makeFabric(){
  const damask=brocade()
  const textile=new T.MeshPhysicalMaterial({map:damask,bumpMap:damask,bumpScale:.007,roughness:.89,
    sheen:.48,sheenColor:0xb16452,sheenRoughness:.82,side:T.DoubleSide})
  const voile=new T.MeshStandardMaterial({color:0xad8964,side:T.DoubleSide,
    transparent:true,opacity:.54,roughness:.97,depthWrite:false})
  voile.forceSinglePass=true
  const animation=[]
  function hang(parent,work,x,side,width,bottom,top,window,brass,layer=false) {
    const height=top-bottom
    const g=new T.PlaneGeometry(1,1,52,32)
    const mesh=new T.Mesh(g,layer?voile:textile)
    mesh.castShadow=!layer
    mesh.receiveShadow=true
    parent.add(mesh)
    const pos=g.attributes.position,uv=g.attributes.uv
    const phase=x*2+side
    const z=layer?.19:.36
    const xx=x+side*(layer?.14:0)
    const tie=top-height*.64
    if(!layer){
      for(let i=0;i<8;i++)work.place(brass,new T.TorusGeometry(.055,.008,5,16),xx+side*width*(i/7-.26),top+.035,z,[0,pi*.5,0])
      for(const k of [-.012,.012])work.pipe(brass,
        [[-.18,.09,-.03],[-.097,0,.146],[.072,-.03,.158],[.242,.035,.03]].map(([dx,dy,dz])=>[xx+side*dx,tie+dy+k,z+dz]),.014)
      const tx=xx+side*.1
      work.rod(brass,[tx,tie,z+.124],[tx+.025,tie-.16,z+.12],.008)
      work.ball(brass,tx+.025,tie-.16,z+.12,.032)
      work.rod(brass,[tx+.025,tie-.3,z+.12],[tx+.025,tie-.17,z+.12],.044,.019)
    }
    const rest=[]
    for(let i=0;i<pos.count;i++){
      const u=uv.getX(i),v=1-uv.getY(i),a=u*pi*10+phase
      const pinch=layer?.76:Math.min(1,.455+2.19*Math.pow(Math.abs(v-.64),1.34))
      const w=width*pinch
      const fold=(Math.sin(a+v*1.8)+.23*Math.sin(a*2+v*3.2))*.105*pinch
      const gather=layer?0:Math.sin(pi*Math.min(v/.64,1))
      rest.push({x:xx+side*(w*(u-.26)-.055*Math.sin(pi*v)+.167*u*gather),y:top-v*height+.028*v*Math.cos(a)-.103*u*gather,
        z:z+fold+.088*gather,v,phase:phase+u*2.5-v*6.2,sweep:v*v*(layer?1:.47)*(.55+.45*u)})
    }
    const update=t=>{
      const strength=layer ? .119+.43*window.open : .049+.24*window.open
      for(let i=0;i<rest.length;i++){
        const p=rest[i]
        const billow=p.sweep*strength*(.54+.3*Math.sin(t*1.7+p.phase)+.16*Math.cos(t*2.86+p.phase))
        pos.setXYZ(i,p.x+billow*side*.38,p.y+billow*billow*.54,p.z+billow)
      }
      pos.needsUpdate=true
      g.computeVertexNormals()
    }
    update(0)
    animation.push(update)
  }
  return {hang,update(t){for(const move of animation)move(t)}}
}
