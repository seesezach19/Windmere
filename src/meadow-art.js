import * as T from 'three'

const tau = Math.PI * 2
const { sin, cos, floor, abs, PI:pi } = Math

function paintTiles(resolution, columns, rows, paint) {
  const canvas = document.createElement('canvas')
  canvas.width=columns*resolution
  canvas.height=rows*resolution
  const ctx = canvas.getContext('2d')
  for(let i=0;i<columns*rows;i++){
    ctx.save()
    ctx.translate((i%columns)*resolution,floor(i/columns)*resolution)
    ctx.scale(resolution/256,resolution/256)
    ctx.beginPath()
    ctx.rect(2,2,252,252)
    ctx.clip()
    paint(ctx,i)
    ctx.restore()
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.flipY = false
  return map
}
function ellipse(ctx,color,x,y,w,h,angle=0) {
  ctx.beginPath()
  ctx.ellipse(x,y,w,h,angle,0,tau)
  ctx.fillStyle=color
  ctx.fill()
}

export function pastureAtlas(random) {
  return paintTiles(256,4,4,(g,tile) => {
    const tip = ['#ad8953','#d4b373','#deac68','#a6a073'][tile%4]
    const stems=['#8a7040','#826640','#7d6240','#7b7242'].map(base=>{
      const stem = g.createLinearGradient(25,226,0,64)
      stem.addColorStop(0,base)
      stem.addColorStop(1,tip)
      return stem
    })
    for (let i=0;i<(tile<4 ? 27 : 9);i++) {
      const x = 128+(random()-.5)*(53+tile%4*18)
      const y = 218-(tile<4 ? 188 : 105)*(.18+.82*random())
      const root=250-random()*37
      const lean = (x-128)*.85+random()*60-24
      const w = 1.5+random()*4
      g.beginPath()
      g.moveTo(x-w,root)
      g.quadraticCurveTo(x-2,y+23,x+lean,y)
      g.quadraticCurveTo(x+w*1.5,y+33,x+w,root-random()*16)
      g.fillStyle=stems[i%4]
      g.fill()
      if(tile===2 && i%4===1){
        ellipse(g,'#e3bc7a',x+lean,y,4,17,.4)
      }
    }
    if(tile<4) return
    const kind=floor((tile-4)/3)
    const count=3+tile%3
    for(let i=0;i<count;i++) {
      const x=42+(i+random())/count*172
      const y=54+random()*104
      const base=x*.69+38
      g.lineWidth=3
      g.strokeStyle='#847340'
      g.beginPath()
      g.moveTo(base,248)
      g.quadraticCurveTo(base-18,y+54,x,y)
      g.stroke()
      ellipse(g,'#827a47',base-16,196,7,26,-.69)
      ellipse(g,'#69532e',base+4,176,6,24,.63)
      if(kind===3) {
        for(let b=0;b<19;b++)
          ellipse(g,['#927989','#ac89a1','#c3a6ab'][floor(b/7)],x+sin(b*3.6)*7,y+38-b*4.2,6,7)
        continue
      }
      const petals=[10,6,5][kind], r=[11,15,10][kind]*(.78+.41*random())
      for(let j=0;j<petals;j++) {
        const a=tau*j/petals
        const hue = [['#eee3c7','#e8d9cc'],['#ecb38c','#dda076'],['#e6c389','#dfcd9d']][kind][j%2]
        ellipse(g,hue,x+cos(a)*r*.9,y+sin(a)*r*.72,r,r*[.42,.88,.75][kind],a)
      }
      ellipse(g,['#986127','#662e2c','#a56839'][kind],x,y,r*.62,r*.47)
    }
  })
}

// A repeating map of overlapping treetops. Shading is painted in depth order,
// with the light biased to the upper left, wrapping the outermost crowns.
export function woodedSlopes(r){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='#545454'
  g.fillRect(0,0,512,512)
  const bands=['#2b2b2b','#444444','#676767','#888888','#999999','#adadad','#bfbfbf','#d8d8d8','#efefef']
  for(let i=-2;i<29;i++)for(let j=0;j<26;j++){
    const x=(j+r())*512/26,y=(i+r())*512/27
    const radius=12+r()*11
    const crown=[]
    for(let k=0;k<64;k++){
      const a=tau*r(), d=Math.sqrt(r())
      const u=d*cos(a), v=d*sin(a)
      const lum=3.35-u*1.6-v*2.55+r()*1.7
      crown.push([x+u*radius,y+v*radius*.88,2+r()*4,Math.max(0,Math.min(8,floor(lum)))])
    }
    crown.sort((a,b)=>a[3]-b[3])
    for(const [xx,yy,w,tint] of crown){
      const h=yy%512
      for(const y1 of [h,h>256?h-512:h+512]){
        if(y1< -w||y1>512+w)continue
        ellipse(g,bands[tint],xx,y1,w,w*.8)
        if(xx<w)ellipse(g,bands[tint],xx+512,y1,w,w*.8)
        if(xx>512-w)ellipse(g,bands[tint],xx-512,y1,w,w*.8)
      }
    }
  }
  const tex=new T.CanvasTexture(canvas)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.flipY=false
  return tex
}

// Individual crowns, mature oaks and bent firs share one atlas. The lowest
// row contains twig silhouettes that keep the forest edge porous in winter.
function groveAtlas(r) {
  return paintTiles(384,4,4,(g,tile)=>{
    const leaf = [
      ['#211d1c','#392524','#603126','#93462c','#c9703b','#e49e64'],
      ['#162225','#252e2b','#3f4434','#68693e','#9c9053','#c2a466'],
      ['#261d1b','#432619','#64341c','#924f2e','#bc7938','#d7a259'],
      ['#111b1d','#192523','#29372d','#424f37','#656943','#8b8858']
    ][tile%4]
    const pigment=n=>leaf[Math.min(5,Math.max(0,floor(n)))]
    function branch(x,y,xx,yy,w,c){
      g.lineWidth=w
      g.strokeStyle=c
      g.beginPath()
      g.moveTo(x,y)
      g.quadraticCurveTo((x+xx)/2+3*sin(yy),y*.62+yy*.38,xx,yy)
      g.stroke()
    }
    if(tile>=8&&tile<12){
      const fir=['#0d1519','#131f20','#22302b','#354033','#565337','#91703b']
      const curve=y=>128+4*sin(y*.034+tile)+9*sin(tile)*(1-y/265)
      for(let y=249;y>8;y-=3)branch(curve(y),y,curve(y-4),y-4,1+y*.041,'#271e1b')
      for(let j=0;j<112;j++){
        const side=j%2===0?1:-1
        const y=188-j*1.6+r()*8, x=curve(y)
        const tiers=.81+.18*cos(y*.244+tile)
        const width=(.5+r()*.47)*(.56*y+4)*tiers
        const drop=(width/7)*(.76+1.83*sin(j+tile))
        const back=r()>.45
        branch(x,y,x+side*width,y+drop,1.2,fir[0])
        for(let k=0;k<36;k++){
          const f=k/36
          const u=x+side*width*f
          const v=y+drop*f+(8+tile%3*6)*sin(pi*f)*y/245
          const length=(.072*y+2.5)*(.39+r()*.92)*(1-f*.64)
          const lit=Math.min(5,floor((back?.9:2.2)+r()*1.3+f*.94+(side<0?.36:0)))
          ellipse(g,fir[lit-1<0?0:lit-1],u,v+length*.21,3.2,length,-side*.48)
          ellipse(g,fir[lit],u,v-length*.38,1.2+r()*1.4,length*.56,side*.67)
        }
      }
      return
    }
    const buds=[]
    function fork(x,y,len,angle,depth){
      const xx=x+sin(angle)*len, yy=y-cos(angle)*len
      branch(x,y,xx,yy,.57+depth**2*.33,'#2d211e')
      if(depth===0){buds.push([xx,yy]);return}
      const bend=(r()-.5)*.72
      fork(xx,yy,len*(.60+r()*.13),angle*.81-.47+bend,depth-1)
      fork(xx,yy,len*(.62+r()*.1),angle*.85+.49+bend,depth-1)
      if(depth<4 && r()<.6)fork(xx,yy,len*.58,angle*.67+.14,depth-1)
    }
    if(tile>=4){
      fork(126,252,78,.077*sin(tile),5)
      fork(125,194,36,-.9,4)
      fork(128,188,35,.96,4)
      if(tile>=12)return
    } else for(let i=0;i<107;i++){
      const a=r()*tau, d=Math.sqrt(r())*(.83+.17*sin(tile+a*5))
      buds.push([128+99*d*cos(a),128+94*d*sin(a)])
    }
    buds.sort((a,b)=>b[1]-a[1])
    for(const [x,y] of buds){
      const light=1.31+(128-y)*.011+(134-x)*.007+r()*1.77
      const radius=(tile<4?18:12)*(r()*.62+.76)
      ellipse(g,pigment(light-1.01),x,y,radius*.82,radius*.71)
      for(let j=0;j<47;j++){
        const a=r()*tau, d=Math.sqrt(r())
        const xx=x+radius*d*cos(a)*1.26, yy=y+radius*d*sin(a)
        const lit=light-.89*sin(a)-.72*cos(a)+r()-.55
        ellipse(g,pigment(lit),xx,yy,1.5+r()*2.3,2.6+r()*2.2,a)
        if(j%4===0)ellipse(g,pigment(lit+1.05),xx-1.6,yy-2.3,1.3,1.9,a)
      }
    }
  })
}

// Batch the silhouettes, stepped stonework and deeply recessed windows.
function sculpture() {
  const p=[],n=[],c=[]
  const tint = new T.Color()
  const v = new T.Vector3()
  function add(geometry, shade,x,y,z,rx=0,ry=0,rz=0) {
    tint.set(shade)
    geometry.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z)
    const {position,normal} = geometry.attributes
    const count = geometry.index?.count || position.count
    for(let i=0;i<count;i++) {
      const j = geometry.index ? geometry.index.getX(i) : i
      v.fromBufferAttribute(position,j)
      p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j)
      n.push(v.x,v.y,v.z)
      c.push(tint.r,tint.g,tint.b)
    }
    geometry.dispose()
  }
  function box(col,x,y,z,w,h,d,rz=0,rx=0) {
    add(new T.BoxGeometry(w,h,d),col,x,y,z,rx,0,rz)
  }
  // Tapered bark strips have no hidden end caps. Neighbouring segments
  // overlap a little so the knot stays closed at sharp bends.
  const axis=new T.Vector3(), bx=new T.Vector3(), bz=new T.Vector3()
  function limb(a,b,r1,r2){
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
    bx.set(.2,0,.98).cross(axis).normalize()
    bz.crossVectors(axis,bx)
    function vertex(pt,r,i,sign){
      const angle=i*tau/6
      v.copy(bx).multiplyScalar(cos(angle)).addScaledVector(bz,sin(angle))
      n.push(v.x,v.y,v.z)
      v.multiplyScalar(r).addScaledVector(axis,r*.43*sign)
      p.push(pt[0]+v.x,pt[1]+v.y,pt[2]+v.z)
      const k=i%2?.71:1
      c.push(.098*k,.062*k,.043*k)
    }
    for(let i=0;i<6;i++){
      vertex(a,r1,i,-1);vertex(a,r1,i+1,-1);vertex(b,r2,i+1,1)
      vertex(a,r1,i,-1);vertex(b,r2,i+1,1);vertex(b,r2,i,1)
    }
  }
  function finish() {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(n,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
    return geometry
  }
  return {box,add,limb,finish}
}
const plaster=0xa4927a, roof=0x34383e, wood=0x52392b, dark=0x231e1e
const windowLight=0xff3703

// Four real pointed openings crown the roofless bell tower. Uneven capstones
// and a broken run of cloister arches let the dusk show between the piers.
function abbey() {
  const {box,add,finish}=sculpture()
  const ash=0x746757, cap=0xa0957b
  box(ash,0,3.12,0,5.42,11.6,5.42)
  box(cap,0,8.93,0,5.73,.39,5.73)
  box(ash,0,9.29,0,5.48,.35,5.48)
  for(const sign of [-1,1]) {
    for(const side of [-1,1]) {
      const h=14.74+sign*.41+side*.23
      box(ash,2.21*sign,(h-2)/2,2.21*side,1.17,h+2,1.17)
      box(cap,2.21*sign,h,2.21*side,1.31,.26,1.31)
      box(ash,2.21*sign,h+.41,2.21*side,.97,.61,.97)
      box(ash,2.68*sign,2,2.18*side,1.18,9.8,1.39,-.087*sign)
      box(ash,2.19*sign,2,2.77*side,1.31,9.8,1.19,0,.087*side)
      box(cap,2.29*sign,7,2.29*side,1.67,.46,1.67)
      box(cap,2.21*sign,10.88,2.21*side,1.28,.25,1.28)
      for(let n=0;n<4;n++){
        const angle=(n+.5)*.29
        const u=1.66-.72*angle-.66*angle*angle, y=11.22+2.62*angle
        box(n%2?cap:ash,sign*u,y,side*2.21,.84,.99,.95,angle*sign*.67)
        box(n%2?ash:cap,side*2.21,y,sign*u,.95,.99,.84,0,-angle*sign*.67)
      }
    }
    box(ash,0,14.23,2.23*sign,4.38,.72,.96)
    if(sign<0)box(ash,sign*2.23,14.23,0,.96,.78,4.38)
    box(dark,0,4.9,2.719*sign,.44,2.55,.058)
    box(dark,sign*2.719,5,0,.058,2.55,.44)
  }
  // Eroded side aisle.
  for(let i=0;i<4;i++){
    const x=-2.8-3.95*i
    const h=[7.71,6.65,5.87,2.99][i]
    box(ash,x,h/2-1,1.9,1.16,h+2,1.41)
    box(cap,x,Math.min(h,4.16),1.9,1.41,.28,1.69)
    if(i<2) {
      for(let j=0;j<9;j++){
        const a=(j+.5)*Math.PI/9
        box(j%3?ash:cap,x-1.975+1.96*cos(a),4.22+1.96*sin(a),1.9,.99,.81,1.23,a)
      }
    }
  }
  return finish()
}

function lodge(){
  const {box,add,finish}=sculpture()
  const stone=0x857360
  box(stone,0,.7,0,8.7,5.8,5.1)
  box(0x554c42,0,-.81,0,8.95,3.47,5.32)
  box(dark,0,7.42,0,9.74,.3,.43)
  for(const sign of [-1,1]) {
    box(roof,0,5.13,1.61*sign,9.63,.33,5.53,0,.949*sign)
    box(dark,0,2.96,3.19*sign,9.67,.28,.33)
    box(wood,0,2.86,2.57*sign,9,.22,.31)
    for(const x of [-4.04,-1.37,1.37,4.04]){
      box(wood,x,1.83,2.57*sign,.23,2.55,.21)
    }
    for(const x of [-2.68,2.68]) {
      box(dark,x,1.86,2.57*sign,1.27,1.61,.21)
      if(x>0 || sign<0)box(windowLight,x,1.86,2.69*sign,.91,1.26,.049)
      box(wood,x,1.9,2.73*sign,1.16,.117,.11)
      box(wood,x,1.86,2.74*sign,.086,1.42,.12)
      box(wood,x,.99,2.74*sign,1.72,.2,.48)
    }
    box(dark,0,1.25,2.57*sign,1.33,2.55,.11)
    box(roof,0,2.75,3.13*sign,2.42,.21,1.46,0,.49*sign)
    for(const x of [-1,1]) box(wood,x,.98,3.7*sign,.156,2.96,.156)
    box(dark,4.37*sign,4.56,0,.17,1.47,1.28)
    box(windowLight,4.47*sign,4.56,0,.04,1.15,.88)
    box(wood,4.51*sign,4.56,0,.13,1.24,.13)
  }
  const gable=new T.Shape()
  gable.moveTo(-2.55,0)
  gable.lineTo(0,3.64)
  gable.lineTo(2.55,0)
  gable.closePath()
  add(new T.ExtrudeGeometry(gable,{depth:8.7,bevelEnabled:false}),plaster,-4.35,3.58,0,0,Math.PI/2)
  box(stone,2.81,6.26,.7,.91,4.9,.91)
  box(dark,2.81,8.67,.7,1.14,.32,1.14)
  return finish()
}

function weatheredMasonry() {
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 masonryPos;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nmasonryPos=position;')
    shader.fragmentShader='varying vec3 masonryPos;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       float y = masonryPos.y;
       float u = (masonryPos.x+.82*masonryPos.z);
       float tiles = step(diffuseColor.r*1.11,diffuseColor.b);
       float line = y*mix(2.1,4.3,tiles);
       vec2 cell = vec2(u*mix(1.34,3.3,tiles)+.5*mod(floor(line),2.),line);
       float mortar = smoothstep(.86,1.,max(fract(cell.x),fract(cell.y)));
       float dither = fract(52.98*fract(dot(floor(cell),vec2(.06711,.00583))));
       float age = .18*sin(u*7.4+y*1.7)+.36*sin(y*2.1-u*1.8);
       diffuseColor.rgb *= .85 + .29*dither + .21*age - (.19+.11*tiles)*mortar;
       diffuseColor.rgb *= .47+.53*smoothstep(.0,5.5,y);`).replace(
       '#include <emissivemap_fragment>',
       `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(3.8,1.04,.17)*step(.91,vColor.r)*step(vColor.b,.02);`)
  }
  return mat
}

function billboardMaterial(map, time) {
  const mat=new T.MeshBasicMaterial({alphaTest:.44,map,vertexColors:true,toneMapped:false})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.clock=time
    shader.vertexShader='attribute vec2 corner; uniform float clock;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vec3 right = vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);
       transformed += right*(corner.x+.006*corner.y*sin(position.z*.7-clock*1.23)) + vec3(0.,corner.y,0.);`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
      `#if defined(USE_FOG) && defined(FOG_EXP2)
         float veil=mix(.45,1.05,smoothstep(112.,188.,vFogDepth));
         float fogFactor=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*veil);
         gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
       #else
         #include <fog_fragment>
       #endif`)
  }
  return mat
}
function groveBatch() {
  const p=[], uv=[], tint=[], offsets=[], idx=[]
  function spray(x,y,z,w,h,tile,brightness) {
    const base = p.length/3
    for(let i=0;i<4;i++) {
      const a=i%2,b=i>>1
      p.push(x,y,z)
      const value=brightness*(b===0?.45:1.16)
      tint.push(value,value,value)
      offsets.push(w*(a-.5),h*(b-.5))
      uv.push((tile%4+a)*.25,(floor(tile/4)+1-b)*.25)
    }
    idx.push(base,base+1,base+2,base+1,base+3,base+2)
  }
  function finish() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('corner',new T.Float32BufferAttribute(offsets,2))
    g.setIndex(idx)
    return g
  }
  return {spray,finish}
}

function flying(scene,rng) {
  const r = rng(291)
  function flock(birds) {
    const total=birds?8:9
    const vertices=birds?30:6
    const pos=new T.BufferAttribute(new Float32Array(total*vertices*3),3)
    const colors=[], c = new T.Color(), list=[]
    for(let i=0;i<total;i++){
      c.set(birds ? 0x14161a : [0xab7d4b,0xb8a079,0xc5af7b,0x8c6a47][i%4])
      for(let j=0;j<vertices;j++) colors.push(c.r,c.g,c.b)
      list.push({x:r()*44-22,y:r()*2.2,z:-7.6-r()*17,phase:r()*tau})
    }
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',pos)
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    const flock=new T.Mesh(geom,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
    flock.frustumCulled=false
    scene.add(flock)
    return (t,travel)=>{
      for(let i=0;i<total;i++) {
        const a=list[i]
        const turn=t*.049+i*.042
        const x=birds?67*sin(turn)+a.x*.14: ((a.x+30000-travel%60+1.8*sin(t+a.phase))%60)-30
        const z=birds?-59+28*cos(turn)+a.z*.22:a.z+sin(t*1.2+a.phase)
        const y=birds?19+a.y*1.5+3*sin(turn*4): -5.45+a.y*2.4+sin(t*2+a.phase)
        const size=birds ? .66 : .108*Math.min(1,(30-abs(x))/7)
        const beat=sin((birds?6:23)*t+a.phase)
        if(birds){
          // Curved, tapering wings follow the flock through a broad turn.
          let k=i*vertices
          const point=(u,v,w)=>pos.setXYZ(k++,x+size*(u*cos(turn)+w*sin(turn)),
            y+v*size,z+size*(w*cos(turn)-u*sin(turn)))
          for(const sign of [-1,1]){
            const shoulder=beat*.31+.18,tip=beat*.69+.12
            point(.4,.03,0);point(-.48,0,.1*sign);point(-.14,-.085,0)
            point(.15,0,0);point(-.24,0,0);point(.07,shoulder,.52*sign)
            point(-.24,0,0);point(-.17,shoulder,.52*sign);point(.07,shoulder,.52*sign)
            point(.07,shoulder,.52*sign);point(-.17,shoulder,.52*sign);point(-.16,tip,sign)
            point(.32,.04,0);point(.42,.06,.04*sign);point(.51,.025,0)
          }
        }else for(let j=0;j<2;j++){
          const sign=2*j-1, k=i*vertices+j*3
          pos.setXYZ(k,x-size*.37,y,z)
          pos.setXYZ(k+1,x+size*.38,y,z)
          pos.setXYZ(k+2,x-size*.22,y+size*(beat*.63+.25),z+sign*size*(.82+beat*.16))
        }
      }
      pos.needsUpdate=true
    }
  }
  const birds=flock(true), moths=flock(false)
  return (t,d) => { birds(t,d); moths(t,d) }
}

export function makeLandmarks(scene,{width,rng,elevation,bank,river,half,time,noise}) {
  const trees=billboardMaterial(groveAtlas(rng(2903)),time)
  const stone=new T.MeshLambertMaterial({vertexColors:true})
  const buildings=weatheredMasonry()
  const tower=abbey(), house=lodge()
  const shadow=paintTiles(128,1,1,g=>{
    const stop=g.createRadialGradient(128,128,0,128,128,125)
    stop.addColorStop(0,'#ffffff')
    stop.addColorStop(.56,'#ffffffc0')
    stop.addColorStop(1,'#ffffff00')
    g.fillStyle=stop
    g.fillRect(0,0,256,256)
  })
  const shade = new T.MeshBasicMaterial({map:shadow,color:0x15141a,transparent:true,opacity:.71,depthWrite:false})
  const flights = flying(scene,rng)
  function strip(index) {
    const group = new T.Group()
    const x0=index*width
    const r=rng(index+1823)
    const grove=groveBatch(), solids=sculpture()
    const verts=[], indices=[], uvs=[]
    const clearings=[]
    function contact(x,z,span,steps=6) {
      const start=verts.length/3
      for(let j=0;j<=steps;j++) for(let i=0;i<=steps;i++) {
        const xx=x+(i/steps-.41)*span
        const zz=z+(j/steps-.32)*span
        verts.push(xx,elevation(x0+xx,zz)+.195,zz)
        uvs.push(i/steps,j/steps)
        if(i<steps&&j<steps) {
          const k=start+j*(steps+1)+i
          indices.push(k,k+steps+1,k+1,k+1,k+steps+1,k+steps+2)
        }
      }
    }
    function building(x,z,ruin) {
      const mesh=new T.Mesh(ruin?tower:house,buildings)
      mesh.position.set(x,elevation(x0+x,z),z)
      mesh.rotation.y=(z>0?Math.PI:0)+.34*(r()>.5?1:-1)
      contact(x,z,14)
      if(ruin)contact(x-7,z,11)
      group.add(mesh)
      clearings.push([x,z,ruin])
    }
    if(index%11===0)building(14,-52-r()*3,true)
    if((index-5)%12===0)building(12,49+r()*8,true)
    if((index-3)%8===0)building(11,-46-r()*5,false)
    if((index+1)%8===0)building(11,39+r()*8,false)

    function clear(x,z){
      return !clearings.some(([xx,zz,ruin])=>abs(z-zz)<11&&abs(x-xx+(ruin?3:0))<(ruin?12:8))
    }
    // Local stands of beech and rust-coloured oak follow the folds of the
    // valley rather than a uniform scattering of unrelated autumn pigments.
    function species(x,z){
      const n=noise((x+x0)*.021,z*.022)+.17*(r()-.5)
      return n<.34?1:n<.61?0:n<.75?2:3
    }
    function tree(x,z,h){
      const base=elevation(x+x0,z)
      const type=species(x,z)
      const limb=solids.limb
      const point=(dx,dy,dz)=>[x+dx*h,base+dy*h,z+dz*h]
      const root=point(0,-.088,0)
      const bend=point((r()-.5)*.086,.157,.014)
      const split=point((r()-.5)*.114,.35,-.019)
      limb(root,bend,h*.061,h*.037)
      limb(bend,split,h*.041,h*.029)
      contact(x,z,h*1.28)
      contact(x+h*.3,z+h*.36,h*.86)
      for(let k=0;k<6;k++){
        const a=tau*k/6+r()*.4
        limb(point(0,.078,0),point(.134*sin(a),-.028,.134*cos(a)),h*.026,h*.004)
        const radial=.136+r()*.19
        const end=.52+r()*.29
        const b=point(.104*sin(a),.38+r()*.13,.101*cos(a))
        const p=point(radial*.78*sin(a+.17),end-.094,radial*.78*cos(a+.17))
        const top=point(radial*sin(a),end,radial*cos(a))
        limb(k===0?bend:split,b,h*.023,h*.015)
        limb(b,p,h*.015,h*.009)
        limb(p,top,h*.009,h*.004)
        for(let side=-1;side<=1;side+=2){
          const fork=point((radial+.06)*sin(a+side*.43),end-.032+r()*.112,(radial+.05)*cos(a+side*.43))
          limb(p,fork,h*.007,h*.002)
          const c=h*(.186+r()*.157)
          grove.spray(...fork,c,c*.91,type,.54-.13*cos(a))
        }
        for(let j=0;j<4;j++){
          const size=h*(.23+r()*.229)
          grove.spray(top[0]+h*(r()-.5)*.14,top[1]+h*(r()-.35)*.123,top[2]+h*(r()-.5)*.22,
            size,size*.84,type,.48+.33*r()-.17*sin(a)-.14*cos(a))
        }
      }
      for(let k=0;k<10;k++){
        grove.spray(...point((r()-.5)*.31,.708+r()*.164,(r()-.5)*.32),h*.39,h*.31,type,.91)
      }
    }
    function stand(x,z,h,form){
      const conifer=form>=8&&form<12, bare=form>=12
      const brightness=.54+r()*.48
      const y=elevation(x0+x,z)
      const w=conifer?.4+.29*r():.82+.43*r()
      grove.spray(x,y+h*(bare||conifer?.45:.413),z,h*w,h,form,brightness)
    }
    for(const side of [-1,1]){
      // One crooked old tree occasionally leans into the travelling path.
      // Keep the central sightline to the ruined tower clear at first light.
      const x=3+r()*18, z=side*(14.5+r()*7)
      if(index!==0 && bank(x+x0,z)>4 && r()<.64){
        tree(x,z,5.5+r()*3.88)
        for(let k=0;k<6;k++){
          const u=x+(r()-.5)*8,v=z+side*r()*2
          if(bank(u+x0,v)>1.6)stand(u,v,1+r()*2.6,4+species(u,v))
        }
      }
      if(index===0&&side===-1)tree(1.43,-17.9,9.8)
      // Alder scrub and bare branchwork along the far bank.
      for(let j=0;j<19;j++){
        const xx=r()*width
        const zz=side<0?river(x0+xx)-half(x0+xx)-2.3-r()*6:24+r()*15
        if(!clear(xx,zz))continue
        const q=noise((xx+x0)*.065,zz*.061)
        if(q<.43)continue
        const size=1.4+q*r()*5.4
        stand(xx,zz,size,r()<.16?12+floor(4*r()):4+species(xx,zz))
        if(j%3===1)contact(xx,zz,size,3)
      }
      for(let j=0;j<4;j++){
        const u=width*r(),v=side*(41+r()*26)
        if(bank(x0+u,v)<4.7||!clear(u,v))continue
        if(j===0)tree(u,v,7+r()*5)
        else {
          const size=7+r()*8.3
          for(let n=0;n<4;n++){
            const xx=u+(r()-.5)*8,zz=v+(r()-.5)*6
            if(clear(xx,zz)&&bank(xx+x0,zz)>3)stand(xx,zz,size*(.52+r()*.51),8+floor(r()*4))
          }
          contact(u,v,size*.83,4)
        }
      }
      // Overlapping crowns climb from the lower copper belt into the dark,
      // wind-pruned spruce forest above. Ragged gaps disclose the rock below.
      for(let j=0;j<255;j++){
        const xx=width*r(),zz=side*(49+121*r())
        if(!clear(xx,zz))continue
        const density=noise((x0+xx)*.031,zz*.041)
        if(density<.19||abs(zz)<62&&density<.41)continue
        const pine=noise((x0+xx)*.019+49,zz*.026)+r()*.32
        const size=(4.8+r()*5.7)*(.78+.31*density)
        if(pine>.82)stand(xx,zz,size*1.48,8+floor(4*r()))
        else stand(xx,zz,size,4+species(xx,zz))
      }
    }
    // Low brambles beyond the carpet of grass, leaving the banks open.
    const bushes=rng(index+76347)
    for(const side of [-1,1])for(let k=0;k<6;k++){
      const xx=bushes()*width, zz=side*(16+28*bushes())
      if(noise((xx+x0)*.062,zz*.087)<.4||!clear(xx,zz))continue
      const size=1.13+1.74*bushes()
      const leaf=side<0?3:Math.floor(bushes()*4)
      for(let j=0;j<8;j++){
        const x=xx+6*(bushes()-.5),z=zz+3*(bushes()-.5)
        if(bank(x0+x,z)<2.2)continue
        const h=size*(.3+bushes()*.7)
        grove.spray(x,elevation(x0+x,z)+.218*h,z,h*1.31,h*.92,leaf,.43+.32*bushes())
      }
    }
    // Pebbles catch sun where the dark banks meet the water.
    for(let k=0;k<45;k++) {
      const x=r()*width, xx=x0+x
      const z=river(xx)+(r()<.5?1:-1)*(half(xx)-.21+r()*.89)
      const size=.15+.49*r()**2.5
      solids.add(new T.IcosahedronGeometry(size,0).scale(1,.59,.81),
        k%3===0?0x898778:0xb1a98b,x,elevation(xx,z)-.04,z,0,r()*tau,.15)
    }
    const ground=new T.BufferGeometry()
    ground.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    ground.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
    ground.setIndex(indices)
    const temporary=[ground,solids.finish(),grove.finish()]
    group.add(new T.Mesh(temporary[0],shade),new T.Mesh(temporary[1],stone),new T.Mesh(temporary[2],trees))
    group.addEventListener('removed',()=>temporary.forEach(g=>g.dispose()))
    group.traverse(o=>o.layers.enable(1))
    scene.add(group)
    return group
  }
  return {strip,update:flights}
}
