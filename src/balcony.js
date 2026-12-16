import * as T from 'three'
import {group,workshop,pi,seed,painted} from './craft.js'

export function balcony(root,kit) {
  const w=workshop(root)
  const {box,ring,rod,ball,pipe}=w
  const wood=kit.wood(0x725040), rail=kit.wood(0x604739)
  const beam=kit.wood(0x4e3929,'y')
  const verde=kit.metal(0x302f2f),gold=kit.metal(0xb2905a),copper=kit.metal(0x8d613d)
  const random=seed(1012)
  box(verde,0,-.23,-5.26,9.34,.27,2.77,.042)
  for(let i=0;i<14;i++)box(i%3?wood:rail,0,-.058,-4.085-i*.182,9.21,.126,.179,.009)
  for(let i=-4;i<=4;i++){
    box(beam,i,-.36,-5.21,.19,.18,2.89,.016)
    rod(copper,[i,-1.72,-4.02],[i,-.35,-6.46],.094)
  }
  for(const x of [-4.42,4.42]){
    box(beam,x,1.88,-6.34,.205,3.86,.214,.019)
    box(wood,x,3.69,-5.25,.26,.238,2.66,.02)
    for(let h of [.15,1.04,3.35,3.48])box(gold,x,h,-6.34,.248,.079,.248,.01)
    pipe(verde,[[x,2.7,-6.34],[x*.98,3.08,-6.35],[x*.92,3.4,-6.35],[x*.77,3.58,-6.35]],.061)
    const dir=Math.sign(x)
    // Curled iron knee braces and lantern hooks below the glass canopy.
    for(const d of [0,.044]){
      pipe(d?gold:verde,[[x,2.1,-6.306],[x-dir*.08,2.539,-6.306],[x-dir*.394,3.02,-6.306],
        [x-dir*.936,3.322,-6.306],[x-dir*1.824,3.53,-6.306]].map(([xx,y,z])=>[xx,y+d,z]),d?.012:.041,21)
    }
    for(const [u,y,r] of [[.187,2.873,.139],[.41,3.232,.149],[.783,3.425,.104]]){
      ring(copper,x-dir*u,y,-6.31,r,.015)
      ring(verde,x-dir*u,y,-6.31,r*.74,.01)
    }
    for(const t of [-1,1]){
      rod(copper,[x+.095*t,1.12,-6.236],[x+.095*t,3.35,-6.236],.019)
    }
    for(const z of [-4.05,-6.35]){
      pipe(copper,[[x,2.68,z],[x,3.08,z===-4.05?-4.18:-6.25],[x,3.42,z===-4.05?-4.45:-6],[x,3.59,-5.3]],.048)
    }
  }
  // A narrow glass roof keeps the room sunlit.
  const skylight=new T.MeshStandardMaterial({color:0x9db3b6,metalness:.19,roughness:.17,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide})
  box(skylight,0,3.837,-5.31,9.16,.015,2.53)
  box(verde,0,3.7,-6.39,9.4,.205,.194,.022)
  box(copper,0,3.594,-6.39,9.4,.048,.214,.012)
  for(let x=-4;x<=4;x++)box(verde,x,3.775,-5.29,.053,.115,2.516)
  function railing(x,z,angle,length,count){
    const g=group(root,x,0,z)
    g.rotation.y=angle
    const f=workshop(g)
    const step=length/count
    f.box(rail,0,.949,0,length+.12,.106,.159,.033)
    f.box(gold,0,.883,0,length,.026,.088,.005)
    f.box(verde,0,.128,0,length,.051,.069,.008)
    for(let i=0;i<=count;i++){
      const x=i*step-length/2
      f.rod(verde,[x,.01,0],[x,.891,0],.022,.019,8)
      for(const y of [.17,.794]) f.rod(gold,[x,y,0],[x,y+.055,0],.035,.031,8)
      if(i===count)continue
      const mid=x+step/2
      f.place(copper,new T.TorusGeometry(.062,.01,5,18),mid,.522,0)
      f.box(verde,mid,.522,0,.052,.052,.022,.004,[0,0,pi/4])
      for(const s of [-1,1]){
        f.rod(verde,[mid,.873,0],[mid+s*step*.361,.502,0],.011,.011,6)
        f.rod(verde,[mid,.14,0],[mid+s*step*.361,.502,0],.011,.011,6)
        f.pipe(verde,[[mid,.52,0],[mid+s*.16,.704,0],[mid+s*.19,.824,0],[mid+s*.103,.87,0],[mid+s*.058,.817,0],[mid+s*.104,.78,0]],.014,16)
        f.pipe(verde,[[mid,.52,0],[mid+s*.19,.345,0],[mid+s*.174,.19,0],[mid+s*.063,.194,0],[mid+s*.089,.263,0]],.014,12)
      }
    }
    f.finish()
  }
  railing(0,-6.394,0,8.84,16)
  for(const s of [-1,1])railing(s*4.41,-5.24,pi/2,2.3,4)
  const earth=kit.stone(0x302118),pot=kit.stone(0x805541)
  const colliders=[]
  const foliage=[]
  const map=painted(128,128,(c)=>{
    c.fillStyle='white'
    c.beginPath()
    c.moveTo(0,64)
    c.bezierCurveTo(70,-13,119,16,128,64)
    c.bezierCurveTo(119,114,70,141,0,64)
    c.fill()
    c.strokeStyle='#a7b476'
    c.lineWidth=2
    for(let i=0;i<7;i++){
      c.beginPath()
      c.moveTo(i*16,64)
      c.lineTo(i*16+19,17)
      c.moveTo(i*16,64)
      c.lineTo(i*16+19,110)
      c.stroke()
    }
    c.fillStyle='#ffffdc'
    c.fillRect(0,63,128,3)
  })
  function sprig(x,y,z,s,color,angle,tilt){
    foliage.push([x,y,z,s,color,angle,tilt])
  }
  const green=[0x867434,0x715925,0x47482a,0x565d32,0x937433,0x31432d,0xad6028,0x873a20]
  function blooms(x,y,z,hue){
    for(let i=0;i<6;i++){
      const a=i*1.047
      sprig(x+.034*Math.sin(a),y+random()*.032,z+.034*Math.cos(a),.105,hue,a,.73)
    }
    ball(gold,x,y+.036,z,.028,.028,.028,6)
  }
  function stems(x,y,z,n,r,h,colors){
    for(let i=0;i<n;i++){
      const a=random()*pi*2,l=random()*r
      const bx=x+l*Math.cos(a),bz=z+l*Math.sin(a),by=y+h*(.28+.75*random())
      rod(earth,[x+l*.42*Math.cos(a),y,z+l*.42*Math.sin(a)],[bx,by,bz],.005,.003,4)
      for(let j=0;j<6;j++)sprig(bx,by-.036*j,bz,.135+random()*.186,green[Math.floor(random()*green.length)],a+2.27*j,random()*1.6)
      if(random()>.59)blooms(bx,by+.045,bz,colors[Math.floor(random()*colors.length)])
    }
  }
  for(let side of [-1,1]){
    const x=side*3.3
    box(pot,x,.763,-6.187,1.85,.305,.405,.041)
    box(copper,x,.893,-6.187,1.94,.077,.438,.021)
    box(earth,x,.938,-6.19,1.83,.015,.365)
    colliders.push([x-1.01,x+1.01,-6.51,-5.92])
    for(let i=-2;i<=2;i++)stems(x+i*.337,.923,-6.172,14,.298,.516,[0xa02e27,0xb6753e,0x79342d,0xd9ae70])
    for(let a=0;a<15;a++){
      const x=side*(4.4-random()*2.26)
      const len=random()*1.6+.29
      const cord=Array.from({length:8},(_,i)=>[x+Math.sin(i+a)*.065,3.78-i/7*len,-6.29+Math.cos(a+i)*.07])
      pipe(earth,cord,.011)
      for(const [x,y,z] of cord)for(let i=0;i<3;i++){
        sprig(x+random()*.185,y+random()*.128,z,.14+.21*random(),green[Math.floor(random()*green.length)],random()*6,random()*1.42)
      }
    }
  }
  for(const [x,y,z,s] of [[-3.13,.677,-3.617,.72],[-2.76,.677,-3.67,.51],[3.39,.67,-3.646,.74],[3.97,0,-4.74,1.7],[-4.036,0,-4.81,1.19]]){
    rod(pot,[x,y,z],[x,y+.31*s,z],.118*s,.19*s,18)
    rod(copper,[x,y+.245*s,z],[x,y+.302*s,z],.207*s,.208*s,18)
    rod(earth,[x,y+.31*s,z],[x,y+.314*s,z],.17*s,.17*s,18)
    stems(x,y+.306*s,z,17,.248*s,.487*s,[0xb1782a,0xccab6e,0xa98151])
    if(y===0)colliders.push([x-.4,x+.4,z-.39,z+.39])
  }
  w.finish()
  const leaf=new T.MeshStandardMaterial({map,alphaTest:.53,side:T.DoubleSide,roughness:.77})
  const geo=new T.PlaneGeometry(1,.61,4,2)
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setZ(i,.14-.76*p.getX(i)**2-Math.abs(p.getY(i))*.42)
  geo.computeVertexNormals()
  const patch=new T.InstancedMesh(geo,leaf,foliage.length)
  const obj=new T.Object3D()
  foliage.forEach(([x,y,z,size,color,a,b],i)=>{
    obj.position.set(x,y,z)
    obj.scale.setScalar(size)
    obj.rotation.set(b,a,.16+random()*1.1,'YXZ')
    obj.updateMatrix()
    patch.setMatrixAt(i,obj.matrix)
    patch.setColorAt(i,new T.Color(color))
  })
  patch.castShadow=patch.receiveShadow=true
  root.add(patch)
  const clock={value:0}
  leaf.onBeforeCompile=shader=>{
    shader.uniforms.windTime=clock
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      transformed.z += .19 * position.x * sin(windTime * 3. + instanceMatrix[3].x * 2. + instanceMatrix[3].y * 3.);
      #include <project_vertex>`)
  }
  return {colliders,update(t){clock.value=t}}
}
