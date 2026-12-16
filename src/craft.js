import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const V = (x,y,z) => new T.Vector3(x,y,z)
export const pi = Math.PI
export function seed(n) {
  return () => ((n = Math.imul(1664525,n)+1013904223 | 0) >>> 0) / 4294967296
}

export function painted(w,h,draw) {
  const canvas = document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}

// Periodic multiscale noise, including the warping of the growth rings.
export function makeKit(){
  const rng=seed(15)
  const data=Float32Array.from({length:256*256},()=>rng()-.5)
  const smooth=t=>t*t*(3-2*t)
  function noise(u,v,w,h) {
    let x=u*w, y=v*h, i=Math.floor(x), j=Math.floor(y)
    x=smooth(x-i)
    y=smooth(y-j)
    const a=i&(w-1), b=(i+1)&(w-1), c=(j&(h-1))*256, d=((j+1)&(h-1))*256
    return (data[a+c]*(1-x)+data[b+c]*x)*(1-y)+(data[a+d]*(1-x)+data[b+d]*x)*y
  }
  function texture(kind) {
    return painted(512,512,(ctx,w,h)=>{
      const image=ctx.createImageData(w,h)
      let i=0
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const u=x/w,v=y/h
        let l=224+noise(u,v,8,8)*16+noise(u,v,32,32)*13+(rng()-.5)*23
        let stain=0
        if(kind==='wood'){
          const g=v+.048*noise(u,v,4,8)+.01*noise(u,v,8,32)+.014*Math.sin(u*pi*2)
          const ring=Math.sin(g*179+9*noise(u,g,4,16))
          const fibre=noise(u,g+.002*ring,8,128)
          l+=noise(u,g,4,32)*56+fibre*60+noise(u,g,16,256)*37
          l-=14+37*Math.pow(.5+.5*ring,6)+65*Math.pow(Math.abs(2*fibre),6)
          stain=noise(u,v,4,16)*19
        }else{
          const vein=noise(u,v,8,8)+.54*noise(u,v,16,16)+.37*noise(u,v,64,64)
          l+=noise(u,v,128,128)*54+noise(u,v,4,4)*32+vein*51-14
          if(kind==='metal'){
            l+=29*noise(u,v,16,256)
            stain=-Math.max(0,vein-.108)*136
          }else{
            l-=Math.max(0,.19-Math.abs(vein))*135
            stain=vein*26
          }
        }
        image.data[i++]=l+stain
        image.data[i++]=l-.28*stain
        image.data[i++]=l-.47*stain
        image.data[i++]=255
      }
      ctx.putImageData(image,0,0)
      if(kind==='metal'){
        ctx.lineWidth=.67
        for(let i=0;i<1700;i++){
          const x=rng()*w,y=rng()*h,a=rng()*pi,len=2+18*rng()
          ctx.strokeStyle=i%3?'#20130b37':'#fff2b968'
          ctx.beginPath()
          ctx.moveTo(x,y)
          ctx.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len)
          ctx.stroke()
        }
      }
      if(kind==='wood'){
        for(let i=0;i<2000;i++){
          const x=rng()*512,y=rng()*512
          ctx.strokeStyle=rng()>.5?'#45291526':'#fff9e62b'
          ctx.lineWidth=rng()*.9
          ctx.beginPath()
          ctx.moveTo(x,y)
          ctx.lineTo(x+rng()*90,y+rng()*2-1)
          ctx.stroke()
        }
      }
    })
  }
  const grain=texture('wood'), plaster=texture('plaster'), patina=texture('metal')
  const upright=grain.clone()
  upright.rotation=pi/2
  const mats=new Map()
  function material(key,settings){
    if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial(settings))
    return mats.get(key)
  }
  return {
    wood(color,axis='x'){
      const map=axis==='x'?grain:upright
      return material('w'+axis+color,{color,map,bumpMap:map,bumpScale:.016,roughness:.54,metalness:.03})
    },
    stone(color){
      return material('s'+color,{color,map:plaster,bumpMap:plaster,bumpScale:.036,roughness:.94})
    },
    metal(color=0xc38b45){
      return material('m'+color,{color,map:patina,bumpMap:patina,bumpScale:.008,roughness:.388,metalness:.69})
    }
  }
}

export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z)
  parent.add(g)
  return g
}

// Static pieces are combined per finish; moving assemblies each keep a local pivot.
export function workshop(parent) {
  const batches=new Map()
  const up=V(0,1,0)
  // Local frames let repeating bays share a single batch per finish.
  const basis=new T.Matrix4()
  function frame(x=0,y=0,z=0,yaw=0){
    basis.makeRotationY(yaw).setPosition(x,y,z)
  }
  function place(mat,geo,x,y,z,rotation) {
    if(rotation?.isQuaternion) geo.applyQuaternion(rotation)
    else if(rotation) geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    geo.translate(x,y,z)
    if(!basis.equals(identity))geo.applyMatrix4(basis)
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push(geo)
    return geo
  }
  function box(m,x,y,z,w,h,d,r=0,rot){
    return place(m,r ? new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z,rot)
  }
  function ball(m,x,y,z,w,h=w,d=w,s=12,rot){
    return place(m,new T.SphereGeometry(1,s,Math.ceil(s*.63)).scale(w,h,d),x,y,z,rot)
  }
  function rod(m,a,b,r,top=r,s=12){
    const dir=V(...b).sub(V(...a)), mid=V(...a).addScaledVector(dir,.5)
    return place(m,new T.CylinderGeometry(top,r,dir.length(),s),...mid.toArray(),new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function pipe(m,points,r=.02,s=20,closed=false){
    const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)),closed)
    return place(m,new T.TubeGeometry(curve,s,r,7,closed),0,0,0)
  }
  function ring(m,x,y,z,r,tube,rot,scaleY=1){
    return place(m,new T.TorusGeometry(r,tube,8,36).scale(1,scaleY,1),x,y,z,rot)
  }
  function finish(){
    for(const [m,gs] of batches){
      const geometry=mergeGeometries(gs.map(g=>g.index?g.toNonIndexed():g))
      const mesh=new T.Mesh(geometry,m)
      mesh.castShadow=!m.transparent && !m.isMeshBasicMaterial
      mesh.receiveShadow=true
      parent.add(mesh)
    }
    batches.clear()
  }
  return {place,box,ball,rod,pipe,ring,finish,frame}
}

const identity=new T.Matrix4()
