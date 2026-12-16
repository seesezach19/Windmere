import * as T from 'three'
import {seed,tau} from './studio.js'
import {air,field,riverEdge} from './shore.js'
import {landmarks,ease} from './circuit.js'
import {brook,brookEdge} from './landforms.js'
import {channel} from './hanging-island.js'

const {min,max,abs,hypot,sin,cos,floor}=Math
const {x:fallX,z:fallZ}=landmarks.waterfallBase
const {x:islandX,z:islandZ}=landmarks.islandCenter
const stride=12

// Pack a seamless bed of tiny radial leaf crowns into the unused alpha
// channel before the grain map's first upload. No extra terrain sampler.
export function mossGrain(map){
  const {width:n,data}=map.image,rng=seed(56811)
  for(let i=3;i<data.length;i+=4)data[i]=.32*data[i-1]
  for(let i=0;i<4600;i++){
    const x=n*rng(),y=n*rng(),r=2.4+4.7*rng(),phase=tau*rng()
    const value=126+129*rng()
    for(let k=0;k<8;k++){
      const a=phase+k*2.4,c=cos(a),s=sin(a)
      const length=r*(.47+.71*rng()),w=.73+.9*rng()
      const power=value*(.62+.38*rng())
      for(let j=0;j<length;j+=.74){
        const h=j/length,px=x+c*j,py=y+s*j
        const blade=power*(.62+.8*h-.64*h*h)
        for(let side=-1;side<=1;side++){
          const u=floor(px-s*side*w*sin(h*Math.PI)+n)%n
          const v=floor(py+c*side*w*sin(h*Math.PI)+n)%n
          const ix=4*(u+v*n)+3
          data[ix]=max(data[ix],side?.64*blade:blade)
        }
      }
    }
  }
  return map
}

// The limestone material and the raised nap share the same pigment.
// Growth in spray stays cool and dark, while sun-facing tips turn gold.
export const mossColour=`
  vec4 mossPattern(vec3 p,vec3 normal){
    vec3 w=normal*normal;
    w*=w;
    w/=max(.0001,w.x+w.y+w.z);
    return texture2D(grain,p.zy)*w.x+texture2D(grain,p.xz)*w.y+texture2D(grain,p.xy)*w.z;
  }
  vec3 mossPalette(float wet,vec4 colony,vec4 tuft,float fleck){
    float hue=clamp(.26*colony.r+.61*tuft.r+.16*fleck,0.,1.);
    float youth=smoothstep(.22,.83,hue);
    vec3 dry=mix(vec3(.043,.095,.009),vec3(.316,.428,.059),youth);
    vec3 damp=mix(vec3(.009,.062,.019),vec3(.15,.303,.036),youth);
    float leaf=.49+.39*tuft.g+.29*tuft.b+.21*colony.g;
    float pile=clamp(.17+colony.a*.64+tuft.a*1.41,.27,1.87);
    return mix(dry,damp,wet)*leaf*pile;
  }
`

// Rain gathers on shelves and drains down fractures. The darker tints
// baked into chipped edges and tree wells also mark sheltered pockets.
function valleyBed(bed,i,x,y,z,up,tone,basalt){
  if(up<-.53||y>218||y<.7)return
  const shade=ease(1.06,.58,tone)
  let spray=0,limit=ease(.7,2.5,y)*ease(218,126,y)
  if(basalt&&abs(x-islandX)<104&&abs(z-islandZ)<75){
    limit*=ease(94,136,y)
    for(const fall of landmarks.twinFalls){
      spray=max(spray,ease(42,8,hypot(x-fall.x,z-fall.z)))
      if(z>islandZ+9&&z<fall.z){
        const [centre,water,width]=channel(fall,z)
        if(y<water+.2)limit*=ease(-.45,.65,abs(x-centre)-width)
      }
    }
  }else{
    const bank=brookEdge(x,z)
    if(bank<25){
      const height=y-brook(x).y
      spray=ease(25,2,bank)*ease(31,2,abs(height))
      limit*=max(ease(-.3,1.4,bank),ease(.12,1.3,height))
    }
    spray=max(spray,ease(94,19,hypot(x-fallX,z-fallZ-13))*ease(159,119,y))
    if(z<fallZ+5&&y>130)limit*=ease(.5,5,riverEdge(x,z))
  }
  const wet=min(1,.15+.39*shade+.68*spray+.58*ease(29,2,y))
  const clump=field(x+.37*y,z+.62*y,16)
  const run=field(x+.35*z,.28*y,4.7)
  const vein=basalt?.21*y:y+.094*x-.037*z
  const split=field(.45*x+z,vein,3.1)
  const habitat=.27*wet+.12*shade+.32*ease(-.39,.44,up)+.25*up+
    .52*(clump-.45)+.35*(run-.44)+.21*(split-.5)
  bed.setXY(i,min(1,max(0,habitat))*limit,wet)
}

// Two normalized bytes per vertex hold the colony boundary and moisture.
// The hollow arch also needs the sky and lake visibility from its ray bake.
function beds(geometry,arch){
  const {position:p,normal:n,uv:access,style}=geometry.attributes
  const bed=new T.Uint8BufferAttribute(new Uint8Array(2*p.count),2,true)
  for(let i=0;i<p.count;i++){
    const kind=style.getX(i)
    if(kind>0)continue
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(!arch||x>40||z< -331){
      valleyBed(bed,i,x,y,z,n.getY(i),style.getY(i),kind===-1)
      if(!arch||x>48||z< -360)continue
    }
    if(y<.85)continue
    const sky=access.getX(i),lake=access.getY(i)
    const light=max(sky,.59*lake)
    if(light<.06)continue
    const up=n.getY(i),hold=ease(-.52,.42,up)
    const spray=ease(88,19,hypot(x-fallX,z-fallZ-13))*ease(150,120,y)
    const shade=ease(.88,.15,sky)
    const wet=min(1,.1+.59*shade+.76*spray+.53*ease(25,1,y))
    // Water runs along the fracture lines and pools above the softer
    // beds. The larger patches cross the seams between separate blocks.
    const vein=y-.65*x+.115*z
    const clump=field(x+.37*y,z+.62*y,16)
    const run=field(x+.35*z,vein*.63,5.3)
    const split=field(.45*x+z,vein,3.1)
    const habitat=.25*wet+.27*hold+.24*up+.59*(clump-.41)+.38*(run-.46)+.22*(split-.5)
    const limit=ease(.82,4.5,y)*ease(.06,.29,light)
    const shore=z<fallZ+5&&y>130?ease(.5,5,riverEdge(x,z)):1
    const cover=min(1,max(0,habitat))*limit*shore
    const blend=ease(48,40,x)*ease(-360,-331,z)
    bed.setXY(i,cover*blend+bed.getX(i)*(1-blend),wet*blend+bed.getY(i)*(1-blend))
  }
  geometry.setAttribute('mossBed',bed)
  return bed
}

// Keep the route, river and falling water free of raised growth.
function canRoot({x,y,z},land,arch){
  if(y<1.5||arch&&(y<2||z< -331||x>40||x< -337))return false
  if(y>128&&z<fallZ+8&&riverEdge(x,z)<3)return false
  if(abs(x-fallX)<26&&z>fallZ-14&&z<fallZ+35)return false
  if(!arch){
    if(brookEdge(x,z)<.7&&y<brook(x).y+.65)return false
    if(abs(x-islandX)<104&&z>islandZ+9)for(const fall of landmarks.twinFalls){
      if(z>fall.z+6)continue
      const [centre,water,width]=channel(fall,z)
      if(abs(x-centre)<width+.8&&(z>fall.z-7||y<water+.7))return false
    }
  }
  return y>=76||land.path(x,z).d>=26
}

// Sample by true triangle area. A clump has one contact with a real facet,
// independent of the camera, the animation clock and the active LOD.
function mossPatches(geometry,land,close,arch,mobile){
  const bed=beds(geometry,arch),{position,uv,style}=geometry.attributes,indices=geometry.index.array
  const cells=new Map()
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3()
  const point=new T.Vector3(),random=seed(159406),tiles=new Map()
  for(let k=0;k<indices.length;k+=3){
    const i=indices[k],j=indices[k+1],l=indices[k+2]
    const left=bed.getX(i),right=bed.getX(j),tip=bed.getX(l)
    if(max(left,right,tip)<.55)continue
    a.fromBufferAttribute(position,i)
    if(arch&&(a.z< -335||a.x>42))continue
    b.fromBufferAttribute(position,j).sub(a)
    c.fromBufferAttribute(position,l).sub(a)
    n.crossVectors(b,c)
    const area=n.length()*.5
    if(area<.005)continue
    n.multiplyScalar(.5/area)
    if(n.y<-.24)continue
    // Retain indices, not thousands of extra tuft transforms. Only
    // resolve the fine growth within reach of the camera.
    if(!arch||max(uv.getX(i),uv.getY(i))>.25){
      const key=floor(a.x/18)+floor(a.z/18)*128+floor(a.y/18)*16384
      if(!cells.has(key))cells.set(key,{geometry,arch,box:new T.Box3(),faces:[]})
      const cell=cells.get(key)
      cell.faces.push(k)
      cell.box.expandByPoint(a).expandByPoint(point.addVectors(a,b)).expandByPoint(point.addVectors(a,c))
    }
    // Wide, remote slabs still receive the full bed and close rosettes.
    // Reserve the densest cushions for the walk and the lakeshore.
    const density=arch?.84:a.x*a.x+a.z*a.z>460*460?.055:.48
    const count=floor(density*(mobile?.47:1)*area+random())
    for(let t=0;t<count;t++){
      const span=Math.sqrt(random()),v=span*random(),u=span-v,w=1-span
      const cover=w*left+u*right+v*tip
      if(cover<.54||random()>ease(.52,.85,cover))continue
      const {x,y,z}=point.copy(a).addScaledVector(b,u).addScaledVector(c,v)
      const open=arch?w*uv.getX(i)+u*uv.getX(j)+v*uv.getX(l):style.getY(i)
      const side=arch?w*uv.getY(i)+u*uv.getY(j)+v*uv.getY(l):0
      if(max(open,side)<.36||!canRoot(point,land,arch))continue
      const wet=w*bed.getY(i)+u*bed.getY(j)+v*bed.getY(l)
      const r=(.23+1.02*random()**1.4)*(.74+.45*cover)*(arch?1:.55+.39*ease(1,9,y))
      const id=floor(x/48)+floor(z/48)*32+floor(y/48)*1024
      if(!tiles.has(id))tiles.set(id,[])
      tiles.get(id).push(x,y,z,r,n.x,n.y,n.z,tau*random(),
        wet,.37+.41*random(),.33+.56*random(),.61+.45*open+.23*side)
    }
  }
  close.push(...cells.values())
  return tiles
}

// A low cushion with an irregular margin. Sample the nap directly from
// the triangulated top so even the finest stems meet their parent mat.
function cushion(){
  const rng=seed(9501),p=[],normal=[],indices=[],tip=[],anchor=[]
  const origin=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3()
  const vertex=(x,y,z,n,t=0)=>{
    normal.push(n.x,n.y,n.z)
    tip.push(t)
    if(t>0)anchor.push(origin.x,origin.y,origin.z)
    else anchor.push(x,y,z)
    return p.push(x,y,z)/3-1
  }
  const up=new T.Vector3(0,1,0),n=new T.Vector3()
  const steps=9
  vertex(-.06,.235,.08,up)
  for(let band=0;band<2;band++)for(let i=0;i<steps;i++){
    const angle=tau*(i+.16*band)/steps
    const r=(.71+rng()*.56)*(band?1:.6)
    const x=cos(angle)*r,z=sin(angle)*r
    vertex(x,(band?-.13:.093)+.095*(rng()-.5),z,n.set(x,band?1.07:1.63,z).normalize())
  }
  for(let i=1;i<=steps;i++){
    const j=1+i%steps
    indices.push(0,j,i,i,j,i+steps,i+steps,j,j+steps)
  }
  const top=indices.length
  const bottom=vertex(0,-.33,0,n.set(0,-1,0))
  for(let i=1;i<=steps;i++)indices.push(bottom,i+steps,1+i%steps+steps)
  const coarse=indices.length
  const weights=new T.Vector3(),leaf=new T.Vector3()
  for(let i=0;i<265;i++){
    const k=3*floor(rng()*top/3)
    const h=Math.sqrt(rng()),v=rng()*h
    weights.set(1-h,h-v,v)
    origin.set(0,0,0);n.set(0,0,0)
    for(let j=0;j<3;j++){
      const offset=indices[k+j]*3,f=weights.getComponent(j)
      origin.addScaledVector(a.fromArray(p,offset),f)
      n.addScaledVector(b.fromArray(normal,offset),f)
    }
    if(origin.y<-.02)continue
    n.normalize()
    const angle=rng()*tau,dx=cos(angle),dz=sin(angle)
    const width=.008+.012*rng(),length=.04+.102*rng()
    const base=vertex(origin.x-width*dx,origin.y-.003,origin.z-width*dz,n,.05)
    vertex(origin.x+width*dx,origin.y-.003,origin.z+width*dz,n,.05)
    leaf.copy(origin).addScaledVector(n,length)
    vertex(leaf.x-dz*.041,leaf.y+.032,leaf.z+dx*.041,n,.68+.32*rng())
    indices.push(base,base+1,base+2)
  }
  const full=indices.length
  // A disk of little star-shaped shoots fills the gaps between cushions.
  // Each rosette opens from a common foot on the parent triangle.
  for(let i=0;i<17;i++){
    const r=Math.sqrt(rng()),angle=tau*rng(),height=.073+.18*rng()
    origin.set(r*cos(angle),-.024,r*sin(angle))
    for(let j=0;j<6;j++){
      const t=angle+j*2.4,x=cos(t),z=sin(t),reach=.04+.11*rng(),w=.018+.023*rng()
      n.set(x,.62+rng(),z).normalize()
      const base=vertex(origin.x-z*w,-.017,origin.z+x*w,n,.02)
      vertex(origin.x+z*w,-.017,origin.z-x*w,n,.02)
      vertex(origin.x+x*reach,height*(.52+.67*rng()),origin.z+z*reach,n,.57+.43*rng())
      indices.push(base,base+1,base+2)
    }
  }
  return {
    position:new T.Float32BufferAttribute(p,3),normal:new T.Float32BufferAttribute(normal,3),
    anchor:new T.Float32BufferAttribute(anchor,3),tip:new T.Float32BufferAttribute(tip,1),
    index:new T.Uint16BufferAttribute(indices,1),coarse,full
  }
}

function mossMaterial(shared,reach){
  return new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    vertexShader:`
      uniform vec3 lakeEye;
      attribute vec3 anchor;
      attribute vec4 root,axis,habit;
      attribute float tip;
      varying vec3 p,N;
      varying vec4 colour;
      void main(){
        vec3 up=axis.xyz;
        vec3 right=normalize(cross(up,abs(up.y)>.95?vec3(0.,0.,1.):vec3(0.,1.,0.)));
        vec3 front=cross(right,up);
        vec3 east=cos(axis.w)*right+sin(axis.w)*front;
        mat3 basis=mat3(east,up,cross(east,up));
        float d=distance(lakeEye,root.xyz);
        bool close=habit.y<0.;
        float fade=close?1.:1.-smoothstep(${(reach*.58).toFixed(1)},${reach.toFixed(1)},d);
        float fuzz=close?1.-smoothstep(6.,11.,d):1.-smoothstep(19.,39.,d);
        vec3 scale=vec3(1.,abs(habit.y),habit.z);
        vec3 local=mix(anchor,position,fuzz)*scale;
        local.y-=close?0.:.021;
        p=root.xyz+basis*local*root.w*fade;
        N=basis*(normal/scale);
        colour=vec4(habit.x,habit.w,close?.58+.63*tip:.94+.15*smoothstep(-.03,.16,local.y),tip*fuzz);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:air+mossColour+`
      uniform vec3 lakeEye;
      varying vec3 p,N;
      varying vec4 colour;
      void main(){
        vec3 eye=lakeEye-p,n=normalize(N);
        float dist=length(eye);
        eye/=max(.001,dist);
        vec4 patchGrain=mossPattern(p*.045,n);
        vec4 fine=mossPattern(p*.237,n);
        vec4 tips=mossPattern(p*.84,n);
        float height=colour.w;
        vec3 leaf=mossPalette(colour.x,patchGrain,fine,tips.r);
        leaf*=.33+.4*tips.g+.23*tips.b+.85*tips.a;
        leaf=mix(leaf,vec3(.33,.49,.054),height*.37);
        vec3 tuft=normalize(n+.5*(tips.gbr-.5)+.25*(fine.rgb-.5));
        float rim=pow(1.-abs(clamp(dot(n,eye),-1.,1.)),3.);
        float shade=cloudShade(p)*ridgeSun(p,n);
        float sun=.12+.88*max(0.,dot(tuft,sunDir));
        float through=max(0.,-dot(sunDir,eye));
        vec3 light=localFill(p,n)+shade*sun*vec3(1.22,1.1,.905);
        vec3 c=leaf*light*colour.y*colour.z;
        c+=shade*vec3(.228,.268,.056)*(rim*.47+height*.57)*(.31+through*through);
        c*=1.-weather.y*.23;
        c+=shade*vec3(.42,.52,.25)*pow(max(0.,dot(eye,reflect(-sunDir,tuft))),27.)
          *(.04+.18*colour.x+.36*weather.y);
        gl_FragColor=vec4(aerial(c,dist,p.y),1.);
      }`
  })
}

// A small moving set of fine shoots. Seed by face so plants remain in
// place during orbit and camera jumps. The extra two metres let the set
// move in whole-metre increments outside the visible fade.
function closeGrowth(world,land,close,cap,mat,mobile){
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3()
  const p=new T.Vector3(),eye0=new T.Vector3(Infinity,Infinity,Infinity)
  const data=new Float32Array(stride*(mobile?4608:16000))
  const mesh=patchMesh(data,cap,mat),g=mesh.geometry
  const buffer=g.attributes.root.data
  buffer.setUsage(T.DynamicDrawUsage)
  g.setDrawRange(cap.full,cap.index.count-cap.full)
  g.boundingSphere=new T.Sphere(eye0,14)
  mesh.name='Moss shoots on nearby ledges'
  world.add(mesh)
  return eye=>{
    if(eye.distanceToSquared(eye0)<1)return
    eye0.copy(eye)
    let at=0
    fill:for(const {box,faces,arch,geometry} of close){
      if(box.distanceToPoint(eye)>13)continue
      const {position,mossBed:bed,uv,style}=geometry.attributes,indices=geometry.index.array
      for(const k of faces){
        const i=indices[k],j=indices[k+1],l=indices[k+2]
        a.fromBufferAttribute(position,i)
        b.fromBufferAttribute(position,j).sub(a)
        c.fromBufferAttribute(position,l).sub(a)
        if(a.distanceTo(eye)>13+max(b.length(),c.length()))continue
        n.crossVectors(b,c)
        const area=n.length()*.5
        n.multiplyScalar(.5/area)
        const rand=seed(Math.imul(k+1,2654435761))
        const count=floor((mobile?5:13)*area+rand())
        for(let r=0;r<count;r++){
          const span=Math.sqrt(rand()),v=span*rand(),u=span-v,w=1-span
          const radius=.104+.224*rand(),angle=rand()*tau
          const cover=w*bed.getX(i)+u*bed.getX(j)+v*bed.getX(l)
          if(cover<.54)continue
          p.copy(a).addScaledVector(b,u).addScaledVector(c,v)
          if(eye.distanceToSquared(p)>144)continue
          if(n.dot(eye)-n.dot(p)<-1.25||!canRoot(p,land,arch))continue
          const {x,y,z}=p
          const wet=w*bed.getY(i)+u*bed.getY(j)+v*bed.getY(l)
          const open=arch?w*uv.getX(i)+u*uv.getX(j)+v*uv.getX(l):style.getY(i)
          data[at++]=x;data[at++]=y;data[at++]=z;data[at++]=radius
          data[at++]=n.x;data[at++]=n.y;data[at++]=n.z;data[at++]=angle
          data[at++]=wet;data[at++]=-cover;data[at++]=.93;data[at++]=.69+.49*open
          if(at>=data.length)break fill
        }
      }
    }
    mesh.visible=at>0
    g.instanceCount=at/stride
    if(at){
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,at)
      buffer.needsUpdate=true
    }
  }
}

function patchMesh(data,cap,mat){
  const g=new T.InstancedBufferGeometry()
  const buffer=new T.InstancedInterleavedBuffer(data,stride)
  g.setIndex(cap.index)
  for(const key of ['position','normal','anchor','tip'])g.setAttribute(key,cap[key])
  for(const [key,offset] of [['root',0],['axis',4],['habit',8]])
    g.setAttribute(key,new T.InterleavedBufferAttribute(buffer,4,offset))
  g.instanceCount=buffer.count
  return new T.Mesh(g,mat)
}

// Hundreds of scattered rock groups share two draws. Pack the nearest
// cushions first so the filament pass can reuse a prefix of the same buffer.
function valleyGrowth(world,tiles,cap,mat,reach,mobile){
  if(!tiles.length)return ()=>{}
  const data=new Float32Array(stride*(mobile?3072:10240))
  const mesh=patchMesh(data,cap,mat),g=mesh.geometry
  const buffer=g.attributes.root.data
  buffer.setUsage(T.DynamicDrawUsage)
  const nap=new T.InstancedBufferGeometry()
  nap.setIndex(cap.index)
  for(const [name,attribute] of Object.entries(g.attributes))nap.setAttribute(name,attribute)
  g.setDrawRange(0,cap.coarse)
  nap.setDrawRange(cap.coarse,cap.full-cap.coarse)
  const shoots=new T.Mesh(nap,mat),eye0=new T.Vector3(Infinity,Infinity,Infinity)
  g.instanceCount=nap.instanceCount=0
  mesh.visible=shoots.visible=false
  g.boundingSphere=new T.Sphere(eye0,reach+3)
  nap.boundingSphere=new T.Sphere(eye0,42)
  mesh.name='Moss on the valley crags'
  shoots.name='Fine moss on the valley crags'
  world.add(mesh,shoots)
  const p=new T.Vector3(),local=[]
  return eye=>{
    if(eye.distanceToSquared(eye0)<1)return
    eye0.copy(eye)
    local.length=0
    for(const tile of tiles){
      tile.d=tile.box.distanceToPoint(eye)
      if(tile.d<reach+1)local.push(tile)
    }
    local.sort((a,b)=>a.d-b.d)
    let at=0
    for(const near of [true,false]){
      const radius=near?40:reach+1
      for(const tile of local){
        if(at>=data.length||tile.d>radius)break
        const src=tile.data
        for(let i=0;i<src.length&&at<data.length;i+=stride){
          const d=p.fromArray(src,i).distanceToSquared(eye)
          if(d>radius*radius||!near&&d<=1600)continue
          for(let k=0;k<stride;k++)data[at++]=src[i+k]
        }
      }
      if(near)nap.instanceCount=at/stride
    }
    g.instanceCount=at/stride
    mesh.visible=at>0
    shoots.visible=nap.instanceCount>0
    if(at){
      buffer.clearUpdateRanges()
      buffer.addUpdateRange(0,at)
      buffer.needsUpdate=true
    }
  }
}

export function archMoss(world,arch,shared,land,rocks=[],mobile=false){
  const close=[],cap=cushion(),reach=mobile?116:179
  const mat=mossMaterial(shared,reach),archMat=mobile?mat:mossMaterial(shared,257)
  const shoots=closeGrowth(world,land,close,cap,mat,mobile)
  const tiles=[],valley=[]
  const point=new T.Vector3()
  for(const geometry of new Set([arch,...rocks])){
    const onArch=geometry===arch
    const cells=mossPatches(geometry,land,close,onArch,mobile)
    for(const data of cells.values()){
      const box=new T.Box3()
      for(let i=0;i<data.length;i+=stride)box.expandByPoint(point.fromArray(data,i))
      box.expandByScalar(2)
      if(!onArch){
        valley.push({box,data:new Float32Array(data),d:0})
        continue
      }
      const mesh=patchMesh(new Float32Array(data),cap,archMat)
      mesh.geometry.boundingSphere=box.getBoundingSphere(new T.Sphere())
      mesh.name='Moss on the Stone Arch'
      world.add(mesh)
      tiles.push({box,mesh,range:mobile?reach:257})
    }
  }
  const crags=valleyGrowth(world,valley,cap,mat,reach,mobile)
  // Only the nearest tiles draw individual filaments. The baked colony
  // stays on the underlying stone at every distance and in the lake.
  return eye=>{
    shoots(eye)
    crags(eye)
    for(const {mesh,box,range} of tiles){
      const d=box.distanceToPoint(eye)
      mesh.visible=d<range
      mesh.geometry.setDrawRange(0,d<39?cap.full:cap.coarse)
    }
  }
}
