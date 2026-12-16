import * as T from 'three'
import { painted, pi, seed } from './craft.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const half=pi/2, tau=pi*2
const {sin,cos}=Math
const titles=[
  'Asterisms','Star Atlas','Eclipses','The Planets','Lunar Tables','Celestial Tides','The Meridian','Ephemeris',
  'The Bestiary','Night Birds','Old Familiars','Insecta','Field Notes','Aviarium','On Flight','Of Owls',
  'Florilegium','The Herbarium','Wild Roses','Roots & Seeds','The Orchard','The Glasshouse','Mosses','Botanica',
  'Lost Courts','Annals','The Old Kings','The Pale City','The Long Reign','Chronicles','The North','The Last Age',
  'Materia Prima','On Silver','Elixirs','The Crucible','Metalla','The Seven Salts','Mineralia','Distillation',
  'The Old Roads','Lost Valleys','The Four Winds','Terra Incognita','Voyages','The Far Shore','Portolan','Itinerarium',
  'The Veil','On Dreams','Sigils','The Little Key','Divination','Arcana','The Other Sun','The Hidden Door',
  'Vespers','Poems','The Lyre','The Canticles','Songs of Dawn','Book of Hours','The Nocturnes','The Swan'
]
const colors=[
  '#873d2c','#54251e','#31554c','#977044','#68232b','#293d55','#62351f','#a04d2d',
  '#514237','#765536','#2e413c','#78322b','#885237','#454461','#65321d','#402627'
]

// Each cell contains the spine, a continuation of the leather for the covers
// and a separate fore-edge with irregular leaves between the binding boards.
function bindings(){
  const r=seed(835)
  return painted(2048,2048,c=>{
    for(let i=0;i<64;i++){
      const leather=colors[i%16]
      const gold=['#d9a958','#efc785','#dfb675','#bc8844'][i%4]
      c.save()
      c.translate(i%16*128,Math.floor(i/16)*512)
      c.fillStyle=leather
      c.fillRect(0,0,128,512)
      const round=c.createLinearGradient(0,0,112,0)
      for(const [u,v] of [[0,'#0d0101b5'],[.11,'#4e160c51'],[.24,'#ffeaac25'],[.57,'#fff4c811'],[.89,'#1c0a0465'],[1,'#100500d4']]){
        round.addColorStop(u,v)
      }
      c.fillStyle=round
      c.fillRect(0,0,112,449)
      c.fillStyle='#17080350'
      c.fillRect(112,0,16,448)
      const variant=Math.floor(i/16)
      const bands=[[22,61,378,418],[20,91,201,293,357,422],[25,67,142,276,353,412],[22,48,394,420]][variant]
      for(const y of bands){
        const g=c.createLinearGradient(0,y-8,0,y+13)
        g.addColorStop(0,'#25090400')
        g.addColorStop(.21,'#f5bf814d')
        g.addColorStop(.49,'#37100c2c')
        g.addColorStop(.76,'#150302a1')
        g.addColorStop(1,'#25090400')
        c.fillStyle=g
        c.fillRect(5,y-8,103,21)
        c.fillStyle=gold
        c.fillRect(7,y-3,98,2+r()*3)
        if(i%3)c.fillRect(9,y+4,94,1.4)
      }
      c.textAlign='center'
      c.textBaseline='middle'
      c.fillStyle=c.strokeStyle=gold
      if(variant===0||variant===3){
        c.lineWidth=2
        c.strokeRect(14,77,84,286)
        if(i%2)c.strokeRect(19,82,74,276)
        c.save()
        c.translate(56,210)
        c.rotate(-half)
        c.font=i%3?'bold 30px Georgia, serif':'italic 31px Georgia, serif'
        c.fillText(titles[i],0,0,224)
        c.restore()
      }else {
        c.fillStyle=variant===1?'#291514':'#e0b577'
        const y=variant===1?107:156
        c.fillRect(12,y,88,84)
        c.fillStyle=c.strokeStyle=variant===1?gold:'#452511'
        c.strokeRect(16,y+4,80,76)
        const words=titles[i].toUpperCase().split(' ')
        c.font='bold 18px Georgia, serif'
        words.forEach((word,n)=>c.fillText(word,56,y+42+(n-(words.length-1)/2)*19,72))
      }
      c.fillStyle=gold
      c.font='bold 19px Georgia, serif'
      c.fillText(['I','II','III','IV','V','VI','VII'][i%7],56,[347,386,310,346][variant])
      c.translate(56,[108,251,104,109][variant])
      for(let j=0;j<8;j++){
        c.rotate(pi/4)
        c.beginPath()
        c.ellipse(0,12,2.8,9,0,0,tau)
        c.fill()
      }
      c.restore()
      c.save()
      c.translate(i%16*128,Math.floor(i/16)*512)
      c.fillStyle='#d2ab74'
      c.fillRect(10,453,108,59)
      for(let k=0;k<55;k++){
        c.fillStyle=k%2?'#69421e44':'#fff1b866'
        c.fillRect(11+105*r(),453,.43+r(),59)
      }
      for(let k=0;k<330;k++){
        c.fillStyle=k%3?'#1d0c0851':'#f4bf8165'
        c.fillRect(r()*124,r()*445,1+r()*4,.45+r()*1.1)
      }
      c.restore()
    }
  })
}

// Fourteen triangles per book. The shallow convex spine catches the light even
// on narrow volumes. The camera never sees the backs against the case.
function bookGeometry(){
  const p=[],uv=[],colors=[],indices=[]
  function face(a,b,c,d,left,top,right,bottom,brightness){
    const k=p.length/3
    p.push(...a,...b,...c,...d)
    uv.push(left,bottom,right,bottom,right,top,left,top)
    for(const shade of brightness)colors.push(shade,shade,shade)
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const slice=[[-.5,0,3],[-.33,.016,21],[.33,.016,91],[.5,0,109]]
  for(let j=0;j<3;j++){
    const [a,z,u]=slice[j], [b,w,v]=slice[j+1]
    face([a,0,z],[b,0,w],[b,1,w],[a,1,z],u,5,v,442,[.73,.73,1,1])
  }
  face([-.5,1,0],[.5,1,0],[.5,1,-1],[-.5,1,-1],3,456,125,508,[.94,.94,.22,.22])
  face([-.5,0,-1],[.5,0,-1],[.5,0,0],[-.5,0,0],3,456,125,508,[.25,.25,.69,.69])
  face([.5,0,0],[.5,0,-1],[.5,1,-1],[.5,1,0],115,7,125,442,[.81,.32,.32,.92])
  face([-.5,0,-1],[-.5,0,0],[-.5,1,0],[-.5,1,-1],115,7,125,442,[.32,.81,.92,.32])
  const geo=new T.BufferGeometry()
  geo.setIndex(indices)
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

function plaques(){
  return painted(1024,1024,c=>{
    const labels=['Astronomia','Bestiarium','Botanica','Historia','Alchimia','Geographia','Arcana','Musica']
    labels.forEach((name,i)=>{
      c.save()
      c.translate(512,64+i*128)
      c.fillStyle='#2c1912'
      c.fillRect(-512,-64,1024,128)
      c.strokeStyle=c.fillStyle='#f1c27b'
      c.lineWidth=3
      c.strokeRect(-497,-54,994,108)
      c.lineWidth=1
      c.strokeRect(-489,-47,978,94)
      c.textAlign='center'
      c.textBaseline='middle'
      c.font='bold 64px Georgia, serif'
      c.fillText(name.toUpperCase().split('').join(' '),0,3,744)
      for(const sign of [-1,1]){
        c.save()
        c.translate(sign*432,0)
        for(let k=0;k<12;k++){
          c.rotate(pi/6)
          c.beginPath()
          c.ellipse(0,18,3,k%3===0?19:12,0,0,tau)
          c.fill()
        }
        c.restore()
      }
      c.restore()
    })
  })
}

export function stacks(parent,kit,bays){
  const r=seed(9131)
  const walnut=kit.wood(0xffffff), upright=kit.wood(0xffffff,'y')
  const bronze=kit.metal(0xffedc5)
  const folios=new T.MeshStandardMaterial({map:bindings(),color:0xe6e0d1,vertexColors:true,roughness:.68,metalness:.07})
  folios.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 shelfTile;\n'+shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv=(uv+shelfTile)/2048.; vMapUv.y=1.-vMapUv.y;')
  }
  const plaque=new T.MeshStandardMaterial({map:plaques(),roughness:.38,metalness:.31})
  plaque.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 shelfTile;\n'+shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv.y=1.-(shelfTile.y+.976-.952*uv.y)/8.;')
  }
  const shade=new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,color:0x160b08,opacity:.7,
    map:painted(256,64,c=>{
      const g=c.createLinearGradient(0,0,0,64)
      g.addColorStop(0,'#ffffff')
      g.addColorStop(.38,'#ffffffbb')
      g.addColorStop(1,'#ffffff00')
      c.fillStyle=g
      c.fillRect(0,0,256,64)
      c.globalCompositeOperation='destination-in'
      const s=c.createLinearGradient(0,0,256,0)
      for(const [u,v] of [[0,'#ffffff00'],[.09,'#ffffff'],[.91,'#ffffff'],[1,'#ffffff00']])s.addColorStop(u,v)
      c.fillStyle=s
      c.fillRect(0,0,256,64)
    })
  })
  const glass=new T.MeshStandardMaterial({color:0xffe8af,transparent:true,opacity:.27,roughness:.14,metalness:.29,depthWrite:false})
  const cube=new T.BoxGeometry(), plane=new T.PlaneGeometry()
  const body=bookGeometry()
  const round=new T.SphereGeometry(.5,8,5)
  const trim=new T.CylinderGeometry(1,1,1,10)
  const cone=new T.CylinderGeometry(1,.12,1,12)
  const softened=new RoundedBoxGeometry(1,1,1,1,.09)
  const dark=0x32241d,oak=0x614738, edge=0x896847, black=0x211910, brass=0xb99b66, patina=0x735332
  const transforms=new T.Object3D(), batches=new Map()
  const basis=new T.Matrix4()
  function add(geo,mat,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,u=0,v=0){
    const key=geo.id+'-'+mat.id
    if(!batches.has(key))batches.set(key,{geo,mat,items:[],tiles:[]})
    const batch=batches.get(key)
    transforms.position.set(x,y,z)
    transforms.scale.set(w,h,d)
    transforms.rotation.set(rx,ry,rz,'YXZ')
    transforms.updateMatrix()
    batch.items.push([basis.clone().multiply(transforms.matrix),new T.Color(color)])
    if(mat===folios || mat===plaque)batch.tiles.push(u,v)
  }
  function timber(x,y,z,w,h,d,color,axis=walnut,rz=0){
    add(cube,axis,color,x,y,z,w,h,d,0,0,rz)
  }
  function stud(x,y,z,s,color=brass){
    add(round,bronze,color,x,y,z,s,s,s*.56)
  }
  function volume(x,y,z,w,h,d,angle,title,yaw=0){
    const tint=.81+.24*r()
    add(body,folios,new T.Color(tint,tint,tint),x,y,z,w,h,d,0,yaw,angle,title%16*128,Math.floor(title/16)*512)
  }
  function hourglass(x,y,h){
    const z=.257
    for(const end of [0,1]){
      const sign=end===0?1:-1
      add(trim,walnut,oak,x,y+.013*sign+h*end,z,.091,.026,.091)
      add(trim,bronze,brass,x,y+.027*sign+h*end,z,.086,.006,.086)
      add(cone,glass,0xffffff,x,y+h*.5-sign*(h-.06)*.25,z,.065,(h-.06)*.5,.065,end===0?pi:0)
      add(cone,bronze,0xe8b267,x,y+.045*sign+h*end,z,.059,.041,.059,end===0?pi:0)
    }
    for(const k of [0,1,2]){
      const a=k*tau/3
      add(trim,bronze,brass,x+.078*sin(a),y+h/2,z+.078*cos(a),.006,h-.036,.006)
    }
    add(trim,bronze,brass,x,y+h/2,z,.0017,h*.59,.0017)
  }

  function fill(y,opening,row,order){
    const hasStack=r()<.42
    const timer=order%3===0 && row===3
    let start=-.753,end=.753
    if(timer) {
      hourglass(end-.108,y,opening*.85)
      end-=.222
    }
    if(hasStack){
      const sign=r()<.5?-1:1
      const x=sign>0?end-.17:start+.17
      if(sign>0)end-=.34
      else start+=.34
      let bottom=y
      for(let i=0;i<5;i++){
        const h=.252+r()*.053, w=.042+r()*.028
        if(bottom+w>y+opening*.87)break
        volume(x-h/2,bottom+w/2,.339+r()*.031,w,h,.212,-half,Math.floor(64*r()),(r()-.5)*.103)
        bottom+=w+.001
      }
    }
    const lean=r()<.66?(.092+.174*r()):0
    const first=start
    const leanAt=first+.11+r()*(end-first-.44)
    let count=0,title=0,height=0,depth=0
    let tilting=false, remaining=0
    while(end-start>.026){
      if(count===0 || r()<.44){
        title=Math.floor(r()*64)
        height=opening*(.67+.293*r())
        depth=.312+r()*.067
        count=1+Math.floor(r()*5)
      }
      if(!tilting && start>=leanAt) {
        tilting=true
        remaining=1+Math.floor(r()*4)
        start+=opening*Math.sin(lean)
      }
      const angle=remaining>0?lean:0
      const w=Math.min(end-start,.027+r()*.054)*Math.cos(angle)
      if(w<.012)break
      const h=Math.min(opening*.961,height+(r()-.5)*.019)
      volume(start+w*.5,y+Math.sin(angle)*w*.5,depth+r()*.02,w-.002,h,.208+r()*.036,angle,title)
      start+=w/Math.cos(angle)
      if(remaining>0)remaining--
      count--
    }
  }

  // A brass-shod ladder hooks onto a rail beneath the top course of books.
  function ladder(){
    const x=.35, bottom=1.05, top=.464, h=3.58
    const length=Math.hypot(h,top-bottom), slope=Math.atan2(top-bottom,h)
    const zAt=y=>bottom+y*(top-bottom)/h
    add(trim,bronze,brass,0,h,.46,.024,1.684,.024,0,0,half)
    for(const s of [-1,1]){
      const xx=x+s*.232
      add(trim,bronze,brass,s*.826,h,.428,.044,.102,.044,half)
      add(softened,upright,edge,xx,h/2+.008,zAt(h/2+.008),.069,length-.016,.093,slope)
      add(cube,upright,oak,xx,h/2,(top+bottom)/2+.046,.019,length-.11,.005,slope)
      for(const y of [.073,h-.069]){
        add(softened,bronze,patina,xx,y,zAt(y),.074,.123,.104,slope)
        for(const dy of [-.052,.052])add(cube,bronze,brass,xx,y+dy,zAt(y+dy),.077,.012,.108,slope)
        stud(xx,y,zAt(y)+.05,.026)
      }
      add(round,bronze,brass,xx,h,.452,.076,.102,.103)
      add(plane,shade,0xffffff,xx,.006,1.089,.144,.207,1,-half)
    }
    for(let j=0;j<12;j++){
      const y=.235+j*.286, z=zAt(y)
      add(softened,walnut,0xb6814f,x,y,z,.443,.045,.095)
      for(const side of [-1,1]){
        add(cube,bronze,brass,x+side*.179,y,z,.026,.047,.097)
        stud(x+side*.232,y,z+.049,.025)
      }
    }
  }

  const levels=[.231,.657,1.089,1.478,1.87,2.213,2.561,2.921,3.255,3.595,3.984]
  for(const [order,bay] of bays.entries()){
    basis.makeRotationY(bay.angle).setPosition(bay.x,0,bay.z)
    timber(0,2.152,.034,1.736,4.3,.068,0x30150f,upright)
    add(plane,shade,0xffffff,0,.004,.512,2.052,.462,1,-half)
    for(const [y,w,h,d,c] of [
      [.04,1.85,.08,.458,dark],[.092,1.824,.027,.446,edge],
      [.137,1.769,.071,.407,oak],[.176,1.811,.021,.423,dark],
      [3.99,1.8,.061,.414,oak],[4.101,1.782,.171,.376,dark],
      [4.182,1.802,.038,.425,edge],[4.225,1.83,.052,.443,oak],
      [4.277,1.85,.057,.46,dark],[4.313,1.843,.014,.458,edge]
    ])timber(0,y,d/2,w,h,d,c)
    for(let j=0;j<levels.length;j++){
      const y=levels[j]
      timber(0,y-.024,.221,1.598,.048,.361,oak)
      timber(0,y-.036,.401,1.59,.025,.022,dark)
      timber(0,y-.012,.407,1.59,.014,.022,edge)
      timber(0,y-.024,.411,1.576,.004,.004,0xba8145,bronze)
      if(j<levels.length-1)fill(y,levels[j+1]-y-.048,j,order)
    }
    // Fluted pilasters terminate in stepped bases and gilded capitals.
    for(const s of [-1,1]){
      const x=s*.817
      timber(x,2.142,.213,.119,4.166,.391,dark,upright)
      timber(x,2.132,.401,.093,3.686,.044,oak,upright)
      for(const step of [-1,0,1]) add(trim,upright,step?oak:edge,x+step*.032,2.126,.427,.015,3.632,.015)
      for(const y of [.248,3.994]){
        const sign=y<1?1:-1
        timber(x,y,.238,.175,.108,.408,oak)
        timber(x,y+sign*.058,.25,.156,.021,.405,edge)
        timber(x,y+sign*.083,.245,.146,.018,.401,brass,bronze)
        timber(x,y+sign*.108,.237,.127,.028,.395,dark)
        stud(x,y,.44,.053)
        for(const offset of [-.056,.056])stud(x+offset,y,.444,.016)
      }
      for(const y of [1.096,2.217,3.247]){
        timber(x,y,.423,.112,.014,.04,patina,bronze)
        stud(x,y,.44,.025)
      }
      for(let k=0;k<8;k++){
        const a=k*tau/8
        add(round,bronze,brass,s*.599+.035*cos(a),4.099+.035*sin(a),.393,.052,.014,.013,0,0,a)
      }
      for(const dx of [-.091,.091])timber(s*.599+dx,4.099,.39,.059,.008,.01,brass,bronze)
      stud(s*.599,4.099,.395,.035)
    }
    timber(0,4.098,.389,.956,.14,.026,patina,bronze)
    add(plane,plaque,0xffffff,0,4.098,.403,.938,.123,1,0,0,0,0,order%8)
    if(bay.index===10)ladder()
  }
  for(const {geo,mat,items,tiles} of batches.values()){
    const geometry=tiles.length?geo.clone():geo
    if(tiles.length)geometry.setAttribute('shelfTile',new T.InstancedBufferAttribute(new Float32Array(tiles),2))
    const mesh=new T.InstancedMesh(geometry,mat,items.length)
    for(const [i,[matrix,color]] of items.entries()){
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,color)
    }
    mesh.castShadow=!mat.transparent && mat!==plaque
    mesh.receiveShadow=!mat.transparent
    parent.add(mesh)
  }
}
