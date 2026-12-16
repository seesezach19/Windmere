import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { V, pi, seed, painted } from './craft.js'

const tau=2*pi, half=pi/2, up=V(0,1,0)
const {sin,cos}=Math
const gold=0xffc663, ivory=0xffe0a9, cord=0x98302f, dark=0x592b23
const elixirs=[0x00cda5,0xff4339,0x8f48ff,0xf9a51a,0x21a6ff,0xf6358f]

// Letterpress labels. Each bottle presents its own botanical or celestial seal.
function tickets(){
  const names=['Verdure','Ember','Nocturne','Solstice','Zephyr','Briar']
  return painted(1536,256,c=>{
    for(let i=0;i<6;i++){
      c.save()
      c.translate(128+i*256,128)
      c.fillStyle='#ffebbd'
      c.fillRect(-128,-128,256,256)
      c.strokeStyle='#885327'
      for(const offset of [118,108]){
        c.lineWidth=offset===118?6:2
        c.strokeRect(-offset,-offset,2*offset,2*offset)
      }
      for(const x of [-91,91]) for(const y of [-91,91]){
        c.fillStyle='#a86826'
        c.beginPath()
        c.moveTo(x,y-12)
        c.lineTo(x+8,y)
        c.lineTo(x,y+12)
        c.lineTo(x-8,y)
        c.fill()
      }
      const ink=['#276451','#973321','#592562','#a65912','#124366','#903053'][i]
      c.fillStyle=ink
      c.textAlign='center'
      c.font='bold italic 40px Georgia, serif'
      c.fillText(names[i],0,56,193)
      c.fillRect(-55,71,110,3)
      c.fillRect(-26,81,52,2)
      c.translate(0,-40)
      c.strokeStyle=ink
      c.lineWidth=4
      if(i===2){
        c.beginPath()
        c.arc(0,0,44,-1.33,1.14,true)
        c.bezierCurveTo(-29,0,-25,-15,10,-43)
        c.fill()
      } else if(i%2){
        for(let k=0;k<10;k++){
          c.rotate(tau/10)
          c.beginPath()
          c.ellipse(0,27,7,21,0,0,tau)
          c.fill()
        }
        c.beginPath()
        c.arc(0,0,12,0,tau)
        c.fill()
      } else {
        c.rotate(.46)
        c.fillRect(-2,-51,4,96)
        for(let j=0;j<3;j++)for(const s of [-1,1]){
          c.beginPath()
          c.ellipse(15*s,j*25-30,22,9,s*.82,0,tau)
          c.fill()
        }
      }
      c.restore()
    }
  })
}

export function apothecary(root,kit) {
  const r=seed(701)
  const metal=kit.metal(0xffffff).clone()
  const matte=kit.stone(0xffffff).clone()
  const gloss=new T.MeshStandardMaterial({roughness:.18,metalness:.1,envMapIntensity:1.38})
  const glass=new T.MeshStandardMaterial({
    roughness:.085,metalness:.24,transparent:true,depthWrite:false,opacity:.29,envMapIntensity:2.15
  })
  const glowing=new T.MeshStandardMaterial({roughness:.16,metalness:.12})
  const printed=new T.MeshStandardMaterial({map:tickets(),roughness:.71})
  const fine=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.7})
  const pulse={value:0}
  glowing.onBeforeCompile=shader=>{
    shader.uniforms.apothecaryPulse=pulse
    shader.fragmentShader='uniform float apothecaryPulse;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       totalEmissiveRadiance += vColor.rgb * apothecaryPulse *
         (.38 + .62 * pow(max(0.,dot(normal,normalize(vViewPosition))),2.));`)
  }
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      `float rimLight=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
       diffuseColor.a += .45*rimLight;
       outgoingLight += rimLight*vec3(.57,.53,.41);
       #include <opaque_fragment>`)
  }

  const batches=new Map(), sparks=[]
  let parent=new T.Matrix4()
  function at(x,y,z,angle,fn){
    const prev=parent
    parent=parent.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z))
    fn()
    parent=prev
  }
  function piece(m,geo,color,x=0,y=0,z=0,rotation){
    if(rotation) geo.applyQuaternion(rotation)
    geo.translate(x,y,z).applyMatrix4(parent)
    if(!geo.attributes.color){
      const rgb=new T.Color(color)
      const tint=new Float32Array(geo.attributes.position.count*3)
      for(let k=0;k<tint.length;k+=3)rgb.toArray(tint,k)
      geo.setAttribute('color',new T.BufferAttribute(tint,3))
    }
    if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*2),2))
    if(!batches.has(m)) batches.set(m,[])
    batches.get(m).push(geo.index?geo.toNonIndexed():geo)
  }
  function rod(m,color,a,b,radius,end=radius,sides=8){
    const dir=V(...b).sub(V(...a))
    const mid=V(...a).addScaledVector(dir,.5)
    piece(m,new T.CylinderGeometry(end,radius,dir.length(),sides),color,...mid.toArray(),
      new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function disk(m,col,y,h,radius,end=radius,n=14){
    rod(m,col,[0,y,0],[0,y+h,0],radius,end,n)
  }
  function ball(m,col,x,y,z,w,h=w,d=w){
    piece(m,new T.SphereGeometry(1,8,5).scale(w,h,d),col,x,y,z)
  }
  function lathe(m,col,outline,radius,height,sides=14){
    piece(m,new T.LatheGeometry(outline.map(([a,b])=>new T.Vector2(a*radius,b*height)),sides),col)
  }
  function dust(x,y,z,n){
    for(let j=0;j<n;j++){
      const p=V(x+(r()-.5)*.16,y+(r()-.5)*.12,z+r()*.046).applyMatrix4(parent)
      sparks.push(p.x,p.y,p.z)
    }
  }
  function phial(x,y,z,radius,h,id,shape=0){
    at(x,y,z,(r()-.5)*.73,()=>{
      const hue=new T.Color(elixirs[id])
      const narrow=shape===1, bulb=shape===2
      const neck=narrow?.32:bulb?.39:.55
      const shoulder=narrow?.58:bulb?.49:.66
      const fill=.41+r()*(shoulder-.4)
      const foot=bulb?.63:.89
      const outline=[[0,.01],[foot,.01],[1,bulb?.18:.07],[1,shoulder],
        [.94,shoulder+.048],[neck,.74],[neck,.83],[neck+.095,.84],[neck+.095,.88],[0,.88]]
      lathe(glass,hue.clone().lerp(new T.Color(0xffffff),.59),outline,radius,h,18)
      lathe(glowing,hue,[[0,.042],[foot*.9,.042],[.915,bulb?.195:.1],[.915,fill],[0,fill-.008]],radius,h,16)
      disk(gloss,hue.clone().multiplyScalar(1.16),fill*h-.001,.002,.922*radius)
      disk(metal,gold,.005*h,.034*h,foot*radius*1.04)
      disk(metal,gold,h*.79,h*.029,radius*(neck+.055))
      disk(matte,0xa66739,h*.858,h*.127,radius*neck*.86,radius*neck,11)
      if(shape!==1) disk(metal,gold,h*.986,h*.013,radius*neck)
      if(shape===2){
        disk(metal,gold,h*.537,h*.024,radius*.989)
        ball(gloss,hue,0,h*.94,0,radius*neck*1.05,h*.059,radius*neck*1.05)
      }
      const span=bulb?1.28:1.68
      const label=new T.CylinderGeometry(radius*1.012,radius*1.012,h*(bulb?.25:.315),8,1,true,-span/2,span)
      const uv=label.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setX(i,(id+.011+.978*uv.getX(i))/6)
      piece(printed,label,0xffffff,0,h*(bulb?.337:.31),0)
      if(narrow) {
        rod(matte,cord,[0,h*.812,radius*neck],[.015,h*.621,.86*radius],.002)
        ball(gloss,cord,.015,h*.62,.884*radius,.013,.015,.006)
      }
      if(bulb)dust(0,.73*h,.36*radius,5)
    })
  }

  // Individually shaded crystal faces, with pale translucent-looking tips.
  function geode(x,y,z,s,hue){
    at(x,y,z,0,()=>{
      disk(metal,gold,0,.019,s*.93,s*1.03,10)
      disk(matte,0x564050,.018,.029,s*.99,s*.69,9)
      for(let j=0;j<8;j++){
        const a=j*tau/7
        const h=s*(j===0?2.26:.64+r()*.94), radius=s*(j===0?.288:.164+.131*r())
        const base=j===0?0:s*.57, tilt=j===0?.091:.18+r()*.34
        const p=[], colors=[]
        const tip=[0,h,0]
        const ring=(k,level)=>[radius*cos(k*tau/6),h*level,radius*sin(k*tau/6)]
        for(let k=0;k<6;k++){
          const lo=ring(k,0),hi=ring(k,.7),next=ring(k+1,.7),bottom=ring(k+1,0)
          const color=new T.Color(elixirs[hue]).multiplyScalar(.53+.72*r())
          for(const pt of [lo,hi,next,lo,next,bottom,hi,tip,next]) {
            p.push(...pt)
            const c=color.clone().lerp(new T.Color(0xfff4ec),pt===tip?.88:.16*pt[1]/h)
            if(!pt[1])c.multiplyScalar(.29)
            colors.push(c.r,c.g,c.b)
          }
        }
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(p,3))
        g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        g.computeVertexNormals()
        g.rotateX(tilt).rotateY(a)
        piece(glowing,g,0xffffff,base*sin(a),.027,base*cos(a))
      }
      dust(0,1.73*s,.057,11)
    })
  }

  function scroll(x,y,z,length,radius,angle,tie=cord){
    at(x,y,z,angle,()=>{
      const l=length/2
      const line=(m,c,a,b,w)=>rod(m,c,[a,0,0],[b,0,0],w,w,15)
      line(matte,ivory,-l,l,radius)
      line(matte,tie,-.018,.018,radius+.0015)
      line(metal,gold,-.003,.003,radius+.002)
      for(const side of [-1,1]){
        const end=l*side
        line(matte,0xaf7045,end*.916,end*.953,radius+.0009)
        line(matte,0xc18d56,end,end+side*.001,radius*.84)
        line(matte,ivory,end,end+side*.002,radius*.73)
        line(matte,dark,end,end+side*.003,radius*.38)
        rod(matte,tie,[0,.54*radius,.87*radius],[side*.032,-.36*radius,radius],.0035)
      }
      ball(gloss,cord,0,radius*.55,.9*radius,.017,.013,.008)
      ball(metal,gold,0,radius*.55,1.09*radius,.005)
    })
  }
  function scrollStack(x,y,z,length=.29,radius=.04){
    scroll(x,y+radius,z-radius,length,radius,.016)
    scroll(x,y+radius,z+radius,length*.91,radius,-.027,0x256862)
    scroll(x-.012,y+radius*2.76,z,length*.96,radius,-.11)
  }
  at(4.48,0,1.78,-half,()=>{
    for(let i=0;i<8;i++){
      const xx=(i%4-1.5)*.95
      const y=i<4?1.264:2.084
      at(xx,y,0,0,()=>{
        if(i===0 || i===3 || i===5) {
          const sign=i===3?-1:1
          geode(-sign*.26,0,.311,.111,i===0?2:i===3?0:4)
          phial(-sign*.039,0,.256,.077,.333,(i+1)%6,1)
          phial(sign*.126,0,.38,.061,.171,i%6,0)
          phial(sign*.289,0,.308,.089,.268,(i+3)%6,2)
        }else if(i===1 || i===7) {
          const sign=i===1?1:-1
          scrollStack(-sign*.222,0,.346,.329,.049)
          phial(sign*.058,0,.273,.084,.256,i===1?2:0,0)
          phial(sign*.235,0,.28,.073,.325,i===1?3:2,1)
          phial(sign*.327,0,.387,.052,.129,i===1?0:5,2)
        }else{
          for(let j=0;j<5;j++){
            const k=(j+i)%5
            const rad=[.054,.08,.067,.069,.075][k]
            phial((j-2)*.156,0,j%2?.256:.37,rad,[.147,.31,.196,.322,.241][k],(i+j*5)%6,k%3)
          }
        }
      })
    }
  })
  at(-4.48,.409,-1.55,half,()=>{
    phial(.50,2.056,.858,.119,.331,0,2)
    phial(-.52,2.056,.858,.097,.372,2,1)
  })

  function quill(){
    disk(metal,gold,0,.013,.085,.079)
    lathe(gloss,0x241735,[[.83,0],[1,.27],[.95,.61],[.6,.78],[.54,1],[.41,1],[.39,.74]],.077,.125)
    disk(metal,gold,.118,.013,.046)
    disk(gloss,0x170b21,.131,.002,.034)
    for(let i=0;i<12;i++)ball(metal,gold,.074*sin(tau*i/12),.054,.074*cos(tau*i/12),.006)
    const shaft=t=>V(.16*t+.152*t*t,.125+.665*t-.094*t*t,.104*t-.079*t*t)
    const path=new T.CatmullRomCurve3(Array.from({length:13},(_,j)=>shaft(j/12)))
    piece(metal,new T.TubeGeometry(path,18,.0045,6),0xffde8f)
    // Curved overlapping barbs, cut along both sides of the central rib.
    for(const sign of [-1,1])for(let i=0;i<84;i++){
      const t=i/84
      const len=(.25+.75*sin(pi*t)**.7)*(1-t**6)*(.94+.12*r())*(i%19===0?.63:1)
      const w=sign*(sign===1?.086:.068)*len
      const start=.16+t*.82
      const p=[],c=[]
      const tint=new T.Color(sign===1?0x843bb9:0x562589)
      tint.lerp(new T.Color(0xd384ff),.45*t+.16*r())
      for(const d of [0,.017]) for(const f of [0,.44,1]) {
        const v=shaft(start+d)
        v.x+=w*f+.042*len*f
        v.y+=.087*len*f-.51*w*f
        v.z-=.014*sin(pi*f)+.012*f
        p.push(v.x,v.y,v.z)
        const col=tint.clone().lerp(new T.Color(0xf0bfed),f*.19)
        c.push(col.r,col.g,col.b)
      }
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
      geo.setIndex([0,1,3,1,4,3,1,2,4,2,5,4])
      geo.computeVertexNormals()
      piece(fine,geo,0xffffff)
    }
  }
  at(3.897,.798,-1.865,-half,()=>{
    at(-.527,0,-.247,0,quill)
    phial(.104,0,-.291,.071,.224,0,2)
    phial(.279,0,-.283,.057,.272,2,1)
    scrollStack(.829,0,.299,.308,.032)
  })

  function herbs(x,lavender){
    at(x,3.785,.33,0,()=>{
      piece(metal,new T.TorusGeometry(.044,.007,6,12).rotateY(half),gold)
      rod(metal,gold,[0,0,.038],[0,-.076,.257],.008)
      rod(matte,0xc88c46,[0,-.076,.257],[0,-.61,.257],.006)
      const knot=lavender?-.61:-.55
      for(let i=0;i<11;i++){
        const a=i*tau/11, dx=(.052+.082*r())*sin(a), dz=.101*cos(a)
        const len=.416+.269*r()
        const stem=t=>[dx*t,knot-len*t,.257+dz*t]
        rod(matte,0x828337,stem(-.26),stem(1),.004,.003,5)
        for(let j=1;j<8;j++) {
          const u=.09+.097*j, side=j%2?1:-1
          const point=V(...stem(u))
          const g=new T.SphereGeometry(1,5,3).scale(.021,.084,.009)
          g.rotateZ(side*(.45+.41*r())).rotateY(a)
          const tint=[0x597434,0x7a973e,0x9b9e4c,0x498056][(i+j)%4]
          piece(matte,g,tint,point.x+side*.02*cos(a),point.y-.041,point.z-side*.02*sin(a))
        }
        for(let b=0;b<9;b++){
          const [xx,yy,zz]=stem(.83+b*.027)
          const hue=lavender?[0x9849b8,0xb878e4,0xe6bcff]:[0xe9831e,0xffc03c,0xffdc73]
          const g=new T.IcosahedronGeometry(.015+r()*.008,0)
          piece(matte,g,hue[b%3],xx+.015*sin(b*2.4),yy,zz+.015*cos(b*2.4))
        }
      }
      rod(matte,cord,[0,knot-.028,.257],[0,knot+.029,.257],.034,.034,10)
      rod(metal,gold,[0,knot-.005,.257],[0,knot+.005,.257],.035)
      for(const s of [-1,1]){
        piece(matte,new T.TorusGeometry(.029,.005,6,15).scale(1.45,.6,1).rotateZ(.34*s),cord,s*.039,knot+.013,.294)
        rod(matte,cord,[0,knot,.296],[.076*s,knot-.122,.317],.006)
      }
    })
  }
  at(4.5,0,0,-half,()=>{herbs(-3.023,true); herbs(-.761,false)})

  for(const [m,parts] of batches) {
    m.vertexColors=true
    const batch=new T.Mesh(mergeGeometries(parts),m)
    batch.castShadow=!m.transparent && m!==printed
    batch.receiveShadow=true
    root.add(batch)
  }
  const particles=new T.BufferGeometry()
  const position=new T.Float32BufferAttribute(sparks,3)
  particles.setAttribute('position',position)
  const glints=new T.Points(particles,new T.PointsMaterial({
    size:.008,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:new T.Color(2.6,1.74,.74)
  }))
  root.add(glints)
  return t=>{
    pulse.value=.38+.048*sin(t*1.33)
    glints.material.opacity=.62+.3*cos(t*2.6)
    for(let i=0;i<position.count;i++)position.setY(i,sparks[3*i+1]+.022*sin(t*1.36+i*3.14))
    position.needsUpdate=true
  }
}
