import * as T from 'three'
import {wood,marble,bronze,woven,limestone,plaster} from './finishes.js'
export const pi=Math.PI, tau=2*pi, half=pi/2, {sin,cos}=Math
export const vec=(...v)=>new T.Vector3(...v)
export const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
export function group(parent,name,x=0,y=0,z=0,yaw=0){
  const o=new T.Group()
  o.name=name
  parent.add(o)
  o.position.set(x,y,z)
  o.rotation.y=yaw
  return o
}

// Fine grain only. Courses, chips and overlapping lips are geometry in courses.js.
function slateSurface(){
  const w=512, bytes=new Uint8Array(w*w*4), rng=seed(789)
  const wave=Float32Array.from({length:256*256},()=>rng()-.5)
  function noise(x,y,n){
    const i=Math.floor(x*n), j=Math.floor(y*n),u=x*n-i, v=y*n-j
    const v0=(j&(n-1))*256,v1=((j+1)&(n-1))*256,l=i&(n-1),r=(i+1)&(n-1)
    return (wave[v0+l]*(1-u)+wave[v0+r]*u)*(1-v)+(wave[v1+l]*(1-u)+wave[v1+r]*u)*v
  }
  const byte=v=>Math.max(0,Math.min(255,v))
  for(let j=0,p=0;j<w;j++)for(let i=0;i<w;i++){
    const x=i/w,y=j/w,vein=noise(x,y,8)+.44*noise(x,y,32)
    const granules=noise(x,y,128)+.44*noise(x,y,256)
    const layer=noise(x,y*6+.12*vein,32)
    const fleck=rng()<.013?-47:0
    const value=220+fleck+vein*36+layer*28+granules*32+(rng()-.5)*24
    const stain=19*noise(x,y,4)+vein*13
    bytes[p++]=byte(value+stain)
    bytes[p++]=byte(value)
    bytes[p++]=byte(value-stain)
    bytes[p++]=255
  }
  const tex=new T.DataTexture(bytes,w,w)
  tex.name='Overlapping slate'
  tex.colorSpace=T.SRGBColorSpace
  tex.generateMipmaps=true
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=8
  tex.needsUpdate=true
  return tex
}
const std=(name,color,metalness=0,roughness=.7,extra={})=>new T.MeshStandardMaterial({name,color,metalness,roughness,...extra})
export const m={
  stone:std('Lime mortar',0x998675,0,.91,{map:limestone.map}),
  ashlar:std('Hand-cut limestone',0xffffff,.014,.84,{...limestone,vertexColors:true}),
  ash:std('Warm carved stone',0xdac7ab,0,.77,marble),chalk:std('Travertine',0xffedcf,0,.63,marble),
  ochre:std('Apricot limewash',0xd98359,0,.96,plaster),cream:std('Ivory limewash',0xffe0aa,0,.93,plaster),
  slate:std('Slate underlay',0x20213a,.14,.57),
  shingle:std('Split indigo slate',0xffffff,.17,.49,{map:slateSurface(),vertexColors:true}),
  pearl:std('Brushed ivory',0xffe4b6,.26,.42,marble),gold:std('Bright gilding',0xedb764,.7,.415,bronze),
  brass:std('Engraved bronze',0xc48039,.65,.45,bronze), copper:std('Antique copper',0xb16139,.6,.51,bronze),
  oak:std('Polished oak',0x80472b,.07,.56,wood),ebony:std('Smoked beams',0x40272b,.1,.6,wood),
  steel:std('Gunmetal',0x323243,.58,.51,bronze),blue:std('Lapis enamel',0x1f4077,.38,.38,marble),
  cloth:std('Royal blue damask',0x1a3781,0,.8,{...woven,side:T.DoubleSide}),
  sail:std('Sunbleached sailcloth',0xfff4d8,0,.91,{...woven,side:T.DoubleSide}),
  ink:std('Umber embroidery',0x5a3020,.03,.67,{side:T.DoubleSide}),
  thread:std('Gold embroidery',0xffcb60,.35,.45,{side:T.DoubleSide}),
  lamp:std('Amber glass',0xffc272,.18,.27,{emissive:0xff9137,emissiveIntensity:.85}),
  light:std('Sun glass',0xffe5ab,.1,.26,{emissive:0xffc25d,emissiveIntensity:1.31}),
  night:std('Peacock glass',0x143160,.54,.19,{emissive:0x13297b,emissiveIntensity:.45}),
  jewel:std('Azure crystal',0x36acfa,.28,.2,{emissive:0x226add,emissiveIntensity:.99}),
  leaves:std('Garden',0xffffff,0,.81,{side:T.DoubleSide,vertexColors:true})
}
// UVs need separate vertices at a pole. A collapsed edge can leave the
// last vertex with no area from which to calculate its normal. Recover
// that normal from the rest of its fan, keeping the UV seam intact.
export function surfaceNormals(g){
  g.computeVertexNormals()
  const {normal:n,position:p}=g.attributes
  for(let i=0;i<n.count;i++){
    if(n.getX(i)||n.getY(i)||n.getZ(i))continue
    const sum=vec(),v=vec()
    for(let j=0;j<p.count;j++){
      if(p.getX(j)===p.getX(i)&&p.getY(j)===p.getY(i)&&p.getZ(j)===p.getZ(i))
        sum.add(v.fromBufferAttribute(n,j))
    }
    sum.normalize()
    n.setXYZ(i,sum.x,sum.y,sum.z)
  }
}
export function grid(n,k,fn){
  const v=[],uv=[],idx=[]
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const x=i/n,y=j/k
    v.push(...fn(x,y));uv.push(x,y)
    if(i<n&&j<k){const a=j*(n+1)+i;idx.push(a,a+1,a+n+1,a+n+1,a+1,a+n+2)}
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);surfaceNormals(g)
  return g
}
const cube=new T.BoxGeometry(), shapes=new Map()
const cached=(key,make)=>{if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
const up=vec(0,1,0),unit=vec(1,1,1)
const rotation=r=>r?.isQuaternion?r:new T.Quaternion().setFromEuler(new T.Euler(...(r||[0,0,0])))
export function bench(parent,{boxStep=Infinity}={}){
  const batches=new Map(), frame=new T.Matrix4()
  const mat=new T.Matrix4(),normalMatrix=new T.Matrix3(),pt=vec()
  function local(x=0,y=0,z=0,yaw=0){frame.makeRotationY(yaw).setPosition(x,y,z)}
  function put(f,g,x=0,y=0,z=0,rot,scale=unit,repeat){
    if(!batches.has(f))batches.set(f,{pos:[],norm:[],uv:[],ind:[],col:[]})
    const {pos,norm,uv,ind,col}=batches.get(f),first=pos.length/3
    mat.compose(pt.set(x,y,z),rotation(rot),scale).premultiply(frame)
    normalMatrix.getNormalMatrix(mat)
    const a=g.attributes
    const span=f.map?.userData.span
    const tube=span&&g.type==='TubeGeometry'?g.parameters:null
    const run=tube&&tube.path.getLength()/span[1]
    const girth=tube&&Math.max(1,Math.round(tau*tube.radius/span[0]))
    const offset=span?x*3.371+y*7.111+z*1.913:0
    const offsetY=span?x*2.193-y*4.871-z*6.329:0
    for(let i=0;i<a.position.count;i++){
      pt.fromBufferAttribute(a.position,i).applyMatrix4(mat)
      pos.push(pt.x,pt.y,pt.z)
      pt.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMatrix)
      norm.push(pt.x,pt.y,pt.z)
      if(f.vertexColors)col.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i))
      if(f.map){
        let u=a.uv.getX(i),v=a.uv.getY(i)
        if(g===cube||g.userData.segmentedBox){
          const side=a.normal.getX(i)?0:a.normal.getY(i)?1:2
          const w=side===0?scale.z:scale.x,h=side===1?scale.z:scale.y
          if(span){
            // Run fibres along the longest dimension, even on horizontal rails.
            if(f.map===wood.map&&w>h)uv.push(offset+v*h/span[0],offsetY-u*w/span[1])
            else uv.push(offset+u*w/span[0],offsetY+v*h/span[1])
          }else uv.push(u*w/4,v*h/3.1)
        }else if(span&&g.type==='CylinderGeometry'){
          if(Math.abs(a.normal.getY(i))>.9999){
            uv.push(offset+a.position.getX(i)*scale.x/span[0],offsetY+a.position.getZ(i)*scale.z/span[1])
          }else uv.push(offset+u*Math.max(1,Math.round(tau*scale.x/span[0])),offsetY+v*scale.y/span[1])
        }else if(tube){
          // The sweep's u axis runs down its spine. Keep fibres parallel
          // to the handrail and wrap whole turns of grain around it.
          uv.push(offset+v*girth,offsetY-u*run)
        }else if(span&&g.type==='ExtrudeGeometry'){
          uv.push(offset+u/span[0],offsetY+v/span[1])
        }else{
          uv.push(u*(repeat?.[0]||1),v*(repeat?.[1]||1))
        }
      }
    }
    if(g.index){for(const i of g.index.array)ind.push(first+i)}
    else for(let i=0;i<a.position.count;i++)ind.push(first+i)
  }
  // Only curved assemblies subdivide long members before bending. Keep
  // the original timber UVs continuous from sill to lintel.
  function box(f,x,y,z,w,h,d,r){
    const steps=Math.ceil(h/boxStep)
    const shape=steps>1?cached('box'+steps,()=>{
      const g=new T.BoxGeometry(1,1,1,1,steps,1)
      g.userData.segmentedBox=true
      return g
    }):cube
    put(f,shape,x,y,z,r,vec(w,h,d))
  }
  function ball(f,x,y,z,w,h=w,d=w,n=8,rot){
    const geo=cached('b'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.ceil(n*.57))))
    put(f,geo,x,y,z,rot,vec(w,h,d))
  }
  function drum(f,x,y,z,r,h,top=r,n=32,rot){
    const geo=cached('c'+n+':'+top/r,()=>new T.CylinderGeometry(top/r,1,1,n))
    put(f,geo,x,y,z,rot,vec(r,h,r),[Math.max(1,Math.round(r*tau/4)),h/3.1])
  }
  function rod(f,p,q,r,tip=r,n=7){
    const dir=vec(...q).sub(vec(...p)),h=dir.length()
    if(h<.00001)return
    drum(f,(q[0]+p[0])/2,(q[1]+p[1])/2,(q[2]+p[2])/2,r,h,tip,n,
      new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function ring(f,x,y,z,r,tube,rot,n=32,sides=6){
    put(f,new T.TorusGeometry(r,tube,sides,n),x,y,z,rot)
  }
  function line(f,points,r=.025,count=16,sides=5){
    put(f,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>vec(...p))),count,r,sides))
  }
  function solid(f,points,depth,x=0,y=0,z=0,rot){
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)))
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
    put(f,g,x,y,z,rot,unit,[.25,.322])
  }
  function end(){
    for(const [f,a] of batches){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(a.pos,3))
      g.setAttribute('normal',new T.Float32BufferAttribute(a.norm,3))
      if(f.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(a.col,3))
      if(f.map)g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2))
      g.setIndex(a.ind)
      const mesh=new T.Mesh(g,f)
      mesh.name=parent.name+' • '+f.name
      mesh.castShadow=mesh.receiveShadow=true
      parent.add(mesh)
    }
    batches.clear()
  }
  return {put,box,drum,rod,ring,line,ball,local,solid,end}
}
