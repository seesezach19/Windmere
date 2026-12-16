import * as T from 'three'
import {blade,veining} from './botany.js'
import {bench} from './studio.js'
import {fillPot,fillBox} from './loam.js'
import {bronze as alloy,wood} from './finishes.js'

const {sin,cos,PI}=Math, tau=PI*2
const V=(x,y,z)=>new T.Vector3(x,y,z)
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
const polar=(a,r,y,t=0)=>V(r*sin(a)+t*cos(a),y,r*cos(a)-t*sin(a))
const colors={
  gold:0xe9b35c,sun:0xffda84,bronze:0xae6b32,copper:0xb77b44,dark:0x60422d,
  enamel:0x216263,verdigris:0x39827d,ebony:0x302524,
  walnut:0x734127,oak:0xa5683e,cream:0xe9c896,blue:0x213458
}
const {gold,sun,bronze,copper,dark,enamel,verdigris,ebony,walnut,oak,cream,blue}=colors

// The painted colour varies by casting. Maps add detail across each patch
// without splitting the batches or introducing a separate loader.
function foundry(parent,prefix){
  const parts=[]
  let value=291733
  const rnd=()=>((value=Math.imul(value,1664525)+1013904223>>>0)/4294967296)
  function finish(name,properties){
    const material=new T.MeshStandardMaterial({vertexColors:true,...properties})
    material.name=prefix+' · '+name
    const part={p:[],c:[],idx:[],material,uv:material.map?[]:null}
    parts.push(part)
    return part
  }
  const brass=finish('Oil-rubbed brass',{metalness:.61,roughness:.43,...alloy})
  const solid=finish('Carved wood and enamel',{metalness:.07,roughness:.56,...wood})
  const pane=finish('Mouth-blown glass',{metalness:.24,roughness:.136,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide})
  const sky=finish('Cobalt roof glass',{metalness:.21,roughness:.145,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide})
  const honey=finish('Amber lantern glass',{metalness:.07,roughness:.28,emissive:0xff9824,emissiveIntensity:.29,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide})
  const flame=finish('Lamplight',{emissive:0xffc26a,emissiveIntensity:2,roughness:.47})
  const leaves=finish('Late roses and ivy',{roughness:.51,side:T.DoubleSide,map:veining,
    emissive:0x244216,emissiveIntensity:.09,emissiveMap:veining})
  const palette=new Map()
  function vertex(m,p,tint){
    m.p.push(p.x,p.y,p.z)
    if(!palette.has(tint))palette.set(tint,new T.Color(tint))
    const c=palette.get(tint)
    m.c.push(c.r,c.g,c.b)
  }
  function patch(m,color,n,k,fn,texture){
    const start=m.p.length/3
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/k
      vertex(m,fn(u,v,i,j),typeof color==='function'?color(u,v,i,j):color)
      if(m.uv){
        if(texture)m.uv.push(...texture(u,v))
        else m.uv.push(u,v)
      }
      if(i===n||j===k)continue
      const a=start+i+j*(n+1),b=a+n+1
      m.idx.push(a,a+1,b,b,a+1,b+1)
    }
  }
  function lathe(m,c,origin,profile,n=12,axis=Y){
    const ex=axis.clone().cross(Math.abs(axis.z)>.92?X:Z).normalize()
    const ez=ex.clone().cross(axis)
    patch(m,c,n,profile.length-1,(u,v,i,j)=>{
      const [r,y]=profile[j]
      return origin.clone().addScaledVector(axis,y).addScaledVector(ex,r*sin(u*tau)).addScaledVector(ez,r*cos(u*tau))
    })
  }
  function shaft(m,c,a,b,r,s=r,n=8,caps=false){
    const axis=b.clone().sub(a),h=axis.length()
    lathe(m,c,a,caps?[[0,0],[r,0],[s,h],[0,h]]:[[r,0],[s,h]],n,axis.normalize())
  }
  function bead(m,c,p,r,s=r,n=7){
    const shape=n<=6?[[.01*r,-s],[r,0],[.01*r,s]]:[[.01*r,-s],[r*.78,-s*.67],[r,0],[r*.78,s*.67],[.01*r,s]]
    lathe(m,c,p,shape,n)
  }
  function sweep(m,c,pts,r,n=6){
    const nodes=pts.map(p=>p.clone())
    const tangents=nodes.map((p,i)=>nodes[Math.min(nodes.length-1,i+1)].clone().sub(nodes[Math.max(0,i-1)]).normalize())
    let right=tangents[0].clone().cross(Math.abs(tangents[0].z)>.84?X:Z).normalize()
    const axes=tangents.map(d=>{
      const front=right.clone().cross(d).normalize()
      right=d.clone().cross(front).normalize()
      return [right,front]
    })
    patch(m,c,n,pts.length-1,(u,v,i,j)=>{
      const [ex,ez]=axes[j]
      const radius=typeof r==='function'?r(v):r
      return pts[j].clone().addScaledVector(ex,radius*sin(u*tau)).addScaledVector(ez,radius*cos(u*tau))
    })
  }
  function path(m,c,pts,r,count=12,n=5){
    sweep(m,c,new T.CatmullRomCurve3(pts).getPoints(count),r,n)
  }
  function wheel(m,c,center,r,t,normal=Y,n=28){
    const sides=r<.15?4:5
    const profile=Array.from({length:sides+1},(_,i)=>[r+t*cos(tau*i/sides),t*sin(tau*i/sides)])
    lathe(m,c,center,profile,n,normal)
  }
  function stone(m,c,origin,w,h,d,angle=0){
    const p=(x,y,z)=>polar(angle,z*d*.5,y*h*.5,x*w*.5).add(origin)
    for(const s of [-1,1]){
      patch(m,c,1,1,(u,v)=>p(s*(2*u-1),2*v-1,s))
      patch(m,c,1,1,(u,v)=>p(s,2*v-1,-s*(2*u-1)))
      patch(m,c,1,1,(u,v)=>p(2*u-1,s,-s*(2*v-1)))
    }
  }
  function bake(){
    for(const {p,c,idx,uv,material} of parts){
      if(!idx.length)continue
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
      if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      // At the poles of a turned surface, omit the collapsed half-quads.
      const position=geo.attributes.position
      const clean=[],a=V(),b=V(),c1=V()
      for(let i=0;i<idx.length;i+=3){
        a.fromBufferAttribute(position,idx[i])
        b.fromBufferAttribute(position,idx[i+1]).sub(a)
        c1.fromBufferAttribute(position,idx[i+2]).sub(a)
        if(c1.cross(b).lengthSq()>1e-17)clean.push(idx[i],idx[i+1],idx[i+2])
      }
      geo.setIndex(clean)
      geo.computeVertexNormals()
      const normals=geo.attributes.normal
      for(let j=0;j<normals.count;j++)if(a.fromBufferAttribute(normals,j).lengthSq()<.25)normals.setXYZ(j,0,1,0)
      const mesh=new T.Mesh(geo,material)
      mesh.name=material.name
      mesh.castShadow=!material.transparent && material.emissive.r===0
      mesh.receiveShadow=!material.transparent
      parent.add(mesh)
    }
  }
  return {solid,brass,flame,pane,sky,honey,leaves,patch,lathe,shaft,bead,sweep,path,wheel,stone,rnd,bake}
}

function gallery(f,r,n,upper){
  const {solid,brass,lathe,shaft,bead,stone,patch,path}=f
  const center=V(0,0,0),k=n*4
  const band=(m,c,y,top,a,b)=>lathe(m,c,center,[[a,y],[b,top]],k)
  lathe(solid,oak,center,[[0,-.35],[r-.19,-.35],[r-.064,-.267],[r-.036,-.08],[r,0],[0,0]],k)
  band(brass,bronze,-.362,-.303,r-.163,r-.077)
  band(brass,gold,-.303,-.277,r-.077,r-.051)
  band(solid,upper?blue:enamel,-.277,-.117,r-.046,r-.029)
  band(brass,bronze,-.119,-.083,r-.029,r+.008)
  band(solid,cream,-.083,-.019,r+.008,r+.008)
  band(brass,sun,-.021,.006,r+.01,r+.009)
  for(let i=0;i<k;i++){
    const a=(i+.5)*tau/k
    stone(brass,gold,polar(a,r-.029,-.191),.115,.017,.037,a)
    stone(brass,gold,polar(a,r-.028,-.191),.031,.124,.049,a)
    bead(brass,bronze,polar(a,r-.014,-.19),.028,.035,5)
  }
  for(let i=0;i<n;i++){
    const a=(i+.5)*tau/n
    if(!upper&&Math.abs(sin(a)+1)<.044)continue
    stone(solid,walnut,polar(a,r-.169,-.413),.169,.199,.226,a)
    stone(brass,bronze,polar(a,r-.158,-.499),.184,.042,.241,a)
    stone(brass,gold,polar(a,r-.156,-.528),.142,.021,.178,a)
    if(upper){
      path(solid,dark,[polar(a,r-.135,-.395),polar(a,r-.236,-.565),polar(a,1.579,-.87)],.089,6)
      path(brass,gold,[polar(a,r-.093,-.395),polar(a,r-.167,-.624),polar(a,1.579,-.974)],.022,8)
    }
  }
  // Bentwood rail and two continuous brass mouldings. The palm-house
  // entry remains open for two bays. Put the grain along the whole sweep.
  const radius=r-.102
  const step=tau/(2*n),H=upper ? .55 : .79
  const u0=upper?0:-PI/2+step
  const count=upper?n*2:n-2
  // The apothecary has two opposite openings. End each rail on a
  // full post, leaving both thresholds free from floor to spring line.
  function rail(material,tint,y,w,h,sides,start){
    const [across,along]=material.material.map.userData.span
    const turns=Math.round(radius*step*count/along)
    patch(material,tint,count*(upper?10:5),sides,(u,v)=>{
      const angle=tau*(v-.25)
      return polar(start+u*step*count,radius+w*cos(angle),y+h*sin(angle))
    },(u,v)=>[v*tau*w/across,turns*u])
  }
  for(const start of upper?[u0]:[u0,u0+PI]){
    rail(brass,dark,.107,.029,.029,8,start)
    rail(solid,walnut,H,.052,.044,upper?18:10,start)
    rail(brass,bronze,H-.042,.04,.016,8,start)
    rail(brass,gold,H-.054,.033,.008,6,start)
  }
  const gap=H-.166,span=radius*step/2
  for(let i=0;i<=(upper?count:2*n-2);i++){
    if(!upper&&i===n-1)continue
    const a=u0+i*step
    if(!upper||i<count){
      const post=polar(a,radius,0),slices=upper?16:10
      lathe(brass,i%2?dark:bronze,post,[[.054,0],[.053,.032],[.035,.048],[.031,.111],
        [.033,.152],[i%2?.019:.026,.21],[.026,H-.116],[.044,H-.071],[.044,H-.034]],slices)
      for(const y of [.112,H-.09])shaft(brass,gold,polar(a,radius,y),polar(a,radius,y+.019),.043,.046,slices)
      if(i%2===0){
        // The turned neck rises from a bronze saddle that cups the oak.
        const crown=polar(a,radius,H)
        lathe(brass,bronze,crown,[[.051,-.063],[.056,-.026],[.057,.019],[.049,.039],[.037,.046],[.021,.063]],slices)
        lathe(brass,upper?blue:enamel,crown,[[.021,.053],[.033,.062],[.043,.078],[.045,.092],
          [.042,.104],[.034,.115],[.018,.128],[.008,.133],[0,.134]],upper?24:12)
        lathe(brass,gold,crown,[[.044,.084],[.047,.087],[.047,.094],[.044,.097]],slices)
        lathe(brass,sun,crown,[[.024,.123],[.018,.132],[.008,.14],[0,.142]],slices)
      }
    }
    if(i===count||(!upper&&i===2*n-2))continue
    const mid=a+step/2
    // Measure the grille between its actual rails, including on the
    // shallower sky balcony. Every bar seats into both curved mouldings.
    const pt=(u,t,d=0)=>polar(mid+u*step/2,radius+d,.11+t*gap)
    for(const s of [-1,1]){
      path(brass,upper?bronze:enamel,[pt(0,0),pt(.184*s,.207),pt(.452*s,.39),pt(.49*s,.5),
        pt(.452*s,.61),pt(.184*s,.793),pt(0,1)],.013,upper?14:8,6)
      shaft(brass,bronze,pt(s*.72,0),pt(s*.72,1),.011,.011,8)
      lathe(brass,gold,pt(s*.72,.5),[[.01,-.044],[.021,-.014],[.024,0],[.021,.014],[.01,.044]],8)
    }
    shaft(brass,dark,pt(0,0),pt(0,1),.009,.009,6)
    const axis=polar(mid,1,0)
    f.wheel(brass,gold,pt(0,.5),.052,.007,axis,16)
    for(let j=0;j<8;j++){
      const t=tau*j/8,h=j%2?.029:.052
      shaft(brass,gold,pt(0,.5),pt(h*sin(t)/span,.5+h*cos(t)/gap),.011,.002,4)
    }
    bead(brass,upper?blue:enamel,pt(0,.5),.018,.024,9)
  }
}

// Cut glass and crown tracery. The colour varies with height, even without
// an environment map, to retain the cool sky reflected in the upper panes.
function loggia(f,r,n,spring,top,upper){
  const {solid,brass,sky,honey,pane,patch,lathe,stone,shaft,bead,sweep,wheel}=f
  const step=tau/n,angle=upper ? .42 : -PI/2
  const depth=r*cos(step/2),half=r*sin(step/2),rise=top-spring
  const frame=upper?bronze:enamel
  for(let j=0;j<n;j++){
    const mid=angle+j*step,a=mid-step/2
    const col=polar(a,r,0)
    shaft(brass,frame,col,polar(a,r,top),.064,.047,8)
    shaft(brass,sun,polar(a,r+.058,.183),polar(a,r+.049,spring+.068),.012,.012,5)
    for(const [h,w,t,c] of [[.128,.211,.253,dark],[.282,.179,.051,gold],
      [spring-.072,.155,.099,bronze],[spring+.007,.209,.065,gold],[top-.069,.211,.118,dark]]){
      stone(brass,c,polar(a,r,h),w,t,w,a)
    }
    lathe(brass,copper,col,[[.097,.311],[.07,.387],[.069,.412],[.077,.433],[.059,.474]],8)
    lathe(brass,bronze,col,[[.061,spring-.193],[.079,spring-.137],[.111,spring-.121],[.077,spring-.083]],8)
    const pt=(u,y,d=0)=>polar(mid,depth+d,y,half*u)
    const open=j===0||j===(upper?2:n/2)
    const tint=upper?[0x612608,0xffac34,0xffdc8a,0xffb83e,0x8c491d]:
      [0x1e483e,0x8c9e70,0xc2ceae,0xa5d4dc,0x8bafc7]
    if(!open){
      patch(upper?honey:pane,(u,v,i,k)=>tint[k],2,4,
        (u,v)=>pt(2*u-1,.054+(top-.054)*v,-.025))
      stone(solid,frame,pt(0,.183),half*2,.358,.065,mid)
      stone(brass,gold,pt(0,.369),half*2,.041,.079,mid)
      shaft(brass,dark,pt(0,.27),pt(0,spring+.089),.024,.024,6)
      shaft(brass,bronze,pt(-1,spring-.115),pt(1,spring-.115),.023,.023,6)
      if(!upper)shaft(brass,bronze,pt(-1,1.076),pt(1,1.076),.019,.019,6)
      for(const s of [-1,1]){
        const q=(x,y)=>pt(s*x,spring+y*rise,.026)
        sweep(brass,bronze,[q(0,-.022),q(.083,.197),q(.248,.291),q(.484,.566),
          q(.685,.323),q(.886,.203),q(.93,.063)],.023,6)
        patch(sky,upper?0x6b4d26:0x236b73,1,2,(u,v)=>q(.48+(u-.5)*.27*(1-Math.abs(v*2-1)),.14+.31*v))
      }
    }
    for(const s of [-1,1]){
      const arc=[[-.24,.929],[.031,.903],[.31,.774],[.465,.561],[.671,.276],[.806,0]]
      const path=(k,d)=>arc.map(([y,x])=>pt(s*x,spring+y*rise+k,d))
      sweep(brass,frame,path(0,.031),.048,7)
      sweep(brass,gold,path(.004,.078),.014,5)
      // Corner trefoils and paired gilded spandrels.
      sweep(brass,bronze,[[.94,.23],[.812,.481],[.588,.668],[.395,.823],[.367,.94]]
        .map(([x,y])=>pt(s*x,spring+rise*y,.055)),.017,5)
      wheel(brass,gold,pt(s*.796,spring+.71*rise,.047),.079,.011,polar(mid,1,0),12)
    }
    bead(brass,gold,pt(0,spring+.819*rise,.082),.047,.083,6)
    shaft(brass,bronze,pt(0,spring+.79*rise,.044),pt(0,top,.044),.017,.017,6)
  }
}

// Ribbed glass over the palm house, overlapping courses of blue slate above
// the observatory. Both spring from the same coved copper eaves.
function cupola(f,r,n,eave,rise,peak,upper){
  const {solid,brass,sky,patch,lathe,shaft,stone,sweep,wheel,bead,rnd}=f
  const origin=V(0,eave,0),step=tau/n,angle=(upper ? .42 : -PI/2)-step/2
  const mould=(m,c,profile)=>lathe(m,c,origin,profile.map(([offset,h])=>[r+offset,h]),n*6)
  mould(solid,ebony,[[-.584,-.108],[-.171,-.108],[-.097,-.073],[.038,-.041],[0,.108]])
  mould(brass,bronze,[[-.138,-.101],[-.102,-.064],[.04,-.041],[.071,.006],[.071,.041],[0,.118]])
  mould(brass,sun,[[.071,-.003],[.084,.005],[.078,.028],[.067,.039]])
  mould(brass,gold,[[.014,.11],[.005,.137]])
  const panel=(a,t,d=0)=>{
    const theta=1.44*t
    return polar(a,r*cos(theta)+d*cos(theta),eave+.107+(rise-.107)*sin(theta)+d*sin(theta))
  }
  const blueGlass=[0x547296,0x8ab7d6,0x6a99ce,0x5a80ae,0x41638b,0x364870,0x4a75a3,0x7a9ec3,0x87a5c5]
  const tiles=[0x213860,0x324674,0x2f4270,0x384e83,0x314a7a,0x4a5989]
  if(upper){
    lathe(solid,blue,origin,Array.from({length:18},(_,i)=>{
      const p=panel(0,i/17,-.025)
      return [p.z,p.y-eave]
    }),n*5)
    for(let row=0;row<10;row++){
      const count=row<5?n*4:row<8?n*3:n*2
      for(let tile=0;tile<count;tile++){
        const color=tiles[Math.floor(rnd()*tiles.length)]
        patch(solid,(u,v)=>v===1?blue:color,3,2,(u,v)=>{
          const t=(row+v+.021*(1-v)*(2*u-1)**4)/10
          const a=(tile+u+row*.5)*tau/count
          return panel(a,t,.034*(1-v)+.004)
        })
      }
    }
  }
  for(let i=0;i<n;i++){
    const a=angle+i*step
    if(!upper)patch(sky,(u,v,j,k)=>blueGlass[k],5,8,(u,v)=>panel(a+step*u,v))
    const arc=(d,off=0)=>Array.from({length:15},(_,j)=>panel(a+off,j/14,d))
    sweep(brass,upper?bronze:dark,arc(.015),v=>.057-.026*v,7)
    sweep(brass,sun,arc(.061),v=>.023-.009*v,6)
    if(!upper)sweep(brass,bronze,arc(.006,step/2),.012,5)
    stone(brass,bronze,polar(a,r+.02,eave-.021),.155,.162,.192,a)
    stone(solid,walnut,polar(a,r-.264,eave-.094),.122,.081,.528,a)
    stone(brass,gold,polar(a,r-.211,eave-.139),.036,.016,.391,a)
    bead(brass,gold,polar(a,r+.086,eave+.079),.058,.097,6)
    if(i%2===0){
      shaft(brass,gold,polar(a,r+.071,eave+.121),polar(a,r+.048,eave+.326),.025,.004,6)
      bead(brass,sun,polar(a,r+.065,eave+.193),.034,.043,6)
    }
  }
  for(const t of upper?[.714]:[.317,.684]){
    const p=panel(0,t,upper ? .03 : .003)
    wheel(brass,upper?bronze:gold,V(0,p.y,0),p.z,upper ? .019 : .015,Y,n*6)
  }
  const H=eave+rise
  const apex=V(0,H,0),w=r*.17
  lathe(brass,bronze,apex,[[0,-.123],[w,-.123],[w,.007],[w*.9,.072],[w*.55,.146],[0,.162]],n*3)
  wheel(brass,gold,apex,w,.024,Y,n*3)
  lathe(solid,upper?blue:verdigris,apex,[[w*.84,.076],[w*.671,.18],[w*.442,.23],[.072,.282],[0,.303]],n*2)
  for(let i=0;i<n;i++){
    const a=i*tau/n
    sweep(brass,gold,[[w,.017],[w*.772,.122],[w*.611,.218],[.058,.282]].map(([u,v])=>polar(a,u,H+v)),.014,5)
  }
  bead(brass,gold,V(0,H+.287,0),.1,.087,9)
  shaft(brass,sun,V(0,H+.297,0),V(0,peak,0),.039,.002,9)
  // A pierced compass vane and a balanced East-West needle.
  const center=V(0,(peak+H+.267)*.5,0),diameter=(peak-H-.305)*.35
  const axis=polar(.412,1,0),perp=polar(.412,0,0,1)
  wheel(brass,gold,center,diameter,.017,axis,26)
  const at=(u,y=0)=>center.clone().addScaledVector(perp,u).addScaledVector(Y,y)
  shaft(brass,sun,at(-.329),at(.313),.014,.014,7)
  shaft(brass,sun,at(.277),at(.411),.047,0,7,true)
  for(const sign of [-1,1])shaft(brass,gold,at(-.226),at(-.361,sign*.083),.022,.008,6)
  bead(brass,sun,center,.043,.049,7)
}

// Sweep a solid carved beam along an arch in the vertical plane through
// the keep. Twin inlaid edge bands catch the light under the gallery.
function cantilever(f){
  const {brass,solid,patch,shaft,lathe,stone,bead,wheel,path,sweep}=f
  for(const side of [-1,1]){
    const root=V(-1.84,-2.073,.65*side)
    const along=V(1,0,.137*side).normalize()
    const normal=V(-along.z,0,along.x)
    const at=(x,y,d=0)=>root.clone().addScaledVector(along,x).addScaledVector(Y,y).addScaledVector(normal,d)
    const curve=t=>[3.78*(1-cos(PI*t/2)),1.72*sin(PI*t/2)]
    const point=(t,v,d)=>{
      const [x,y]=curve(t)
      return at(x,y+v*(1.72-y),d)
    }
    // A flared quarter arch carries the outer edge by compression.
    for(const s of [-1,1]){
      patch(solid,walnut,24,1,(t,v)=>point(s>0?t:1-t,v,s*.128))
      const line=Array.from({length:24},(_,i)=>point(i/23,0,s*.126))
      sweep(brass,bronze,line,.052,7)
      sweep(brass,sun,line.map(p=>p.clone().addScaledVector(normal,s*.053)),.016,6)
      shaft(brass,copper,at(0,1.608,s*.141),at(2.18,1.608,s*.141),.038,.038,7)
      // A scroll, a sunburst pin and a small recessed enamel panel.
      const scroll=[[.084,.36],[.291,.935],[.747,1.326],[1.064,1.461],[.761,1.571],
        [.412,1.466],[.338,1.266],[.529,1.227],[.578,1.352],[.479,1.347]]
      path(brass,gold,scroll.map(([x,y])=>at(x,y,.141*s)),.028,24)
      wheel(brass,copper,at(.241,1.013,.134*s),.136,.024,normal,18)
      bead(brass,gold,at(.241,1.013,.139*s),.065,.072,8)
    }
    patch(solid,dark,24,1,(t,v)=>point(t,0,(v-.5)*.258))
    stone(solid,ebony,root.clone().addScaledVector(Y,.8),.273,1.826,.447)
    for(const k of [.002,.192,1.56]){
      stone(brass,bronze,at(0,k),.392,.117,.491)
      stone(brass,gold,at(0,k+.06),.416,.032,.521)
    }
    const pts=[at(0,.069),at(.482,.546),V(-.721,-.854,side*1.89),V(-.21,-.356,side*2.306)]
    path(solid,walnut,pts,.123,16,8)
    path(brass,gold,pts.map(p=>p.clone().addScaledVector(X,.119)),.026,14)
  }
  // A suspended, riveted belly pan beneath the paving.
  lathe(solid,ebony,V(0,0,0),[[0,-.654],[1.23,-.654],[1.624,-.524],[2.284,-.321]],36)
  wheel(brass,bronze,V(0,-.632,0),1.257,.041,Y,36)
  for(let i=0;i<12;i++)shaft(brass,copper,polar(i*tau/12,1.22,-.653),polar(i*tau/12,2.248,-.367),.029,.018,6)
}

function planting(f,upper,parent){
  const soil=bench(parent)
  const {solid,brass,leaves,rnd,lathe,shaft,sweep,stone,bead}=f
  const greens=[0x20643d,0x4c912c,0xaaca4b,0x499045,0x9ab248,0x277158,0x82aa37]
  const flowers=[0xe64ab8,0xfc6772,0xffd8a7,0xf1a4c9,0xb480ff,0xa254eb]
  const choose=list=>list[Math.floor(rnd()*list.length)]
  // Folded, differently oriented leaf blades with a lighter growing tip.
  function leaf(p,a,length,dy,tint,width=.38){
    blade(leaves,p.x,p.y,p.z,a,length,dy,length*width,tint,width>.45?'shield':length>.19?'laurel':'apple')
  }
  function bloom(p,r){
    const tint=choose(flowers)
    for(let j=0;j<5;j++){
      const a=j*tau/5
      const delta=r*(.75+.4*rnd())
      blade(leaves,p.x,p.y,p.z,a,delta,delta*.25,r*.41,tint,'apple')
      blade(leaves,p.x,p.y,p.z,a+.628,delta*.65,delta*.44,r*.25,tint,'apple')
    }
    bead(brass,sun,p.clone().addScaledVector(Y,.011),r*.24,r*.18,5)
  }
  const radius=upper?2.051:2.448
  const h=upper ? .570 : .823
  const locs=upper?[1.33,-.78,3.21]:[-.68,.107,.995,2.356,3.064]
  for(const [j,a] of locs.entries()){
    const width=upper ? .586 : .751
    stone(brass,bronze,polar(a,radius,h-.079),width,.16,.211,a)
    stone(brass,gold,polar(a,radius,h-.025),width+.035,.035,.232,a)
    fillBox(soil,width,.2,(u,v)=>polar(a,radius+(v-.5)*.2,h-.006,(u-.5)*width).toArray())
    const count=upper?11:21
    for(let i=0;i<count;i++){
      const p=polar(a,radius+(rnd()-.5)*.16,h-.02,width*(rnd()-.5))
      for(let k=0;k<6;k++){
        leaf(p,tau*rnd(),.051+.126*rnd(),.04+rnd()*.154,choose(greens))
      }
      if(i%2===0)bloom(p.clone().addScaledVector(Y,.104+rnd()*.057),.046+rnd()*.031)
    }
    // Ivy spills over the copper troughs. The longest strands trail down
    // the outside of the bracket rather than through the glazed interior.
    for(let k=0;k<(upper?3:6);k++){
      const x=(rnd()-.5)*width
      const l=(.235+rnd()*.925+(k===0 ? .419 : 0))*(upper ? .56 : 1)
      const trail=t=>polar(a,radius+.057+.113*sin(Math.min(1,t*4)*PI/2)+.042*t,h-t*l,x+sin(12*t+3*k)*.049)
      sweep(solid,0x405121,Array.from({length:8},(_,i)=>trail(i/7)),.009,3)
      for(let i=0;i<l*18;i++){
        const t=i/(l*18)
        leaf(trail(t),a+(i%2?1:-1)*1.256,.093+rnd()*.067-.052*t,-rnd()*.065,choose(greens),.56)
        if(!upper&&i%5===1&&j%2===0)bloom(trail(t).add(polar(a,.057,.012)),.056)
      }
    }
  }
  if(upper){soil.end();return}
  for(const [a,height] of [[-.843,1.415],[-.272,.88],[.141,1.29],[1.033,.984],
    [2.187,1.261],[2.963,1.723],[3.734,1.661]]){
    const center=polar(a,1.83,.001)
    lathe(solid,choose([0x995539,0x2a7e7b,0xc08045]),center,
      [[.157,0],[.184,.008],[.184,.036],[.177,.049],[.198,.081],[.221,.239],[.228,.338],
        [.247,.361],[.248,.393],[.244,.401],[.226,.401],[.219,.352]],32)
    fillPot(soil,center.x,.385,center.z,.23)
    lathe(brass,gold,center,[[.223,.28],[.228,.284],[.229,.302],[.225,.307]],32)
    for(const y of [.044,.344,.397])f.wheel(brass,y===.044?bronze:gold,center.clone().addScaledVector(Y,y),y===.044?.185:.243,.008,Y,22)
    for(let i=0;i<11;i++){
      const t=(i+.5)*tau/11
      sweep(brass,bronze,[[.208,.114],[.246,.21],[.239,.332]].map(([r,y])=>center.clone().add(polar(t,r,y))),.007,4)
      bead(brass,gold,center.clone().add(polar(t,.24,.213)),.014,.031,5)
    }
    for(let j=0;j<9;j++){
      const origin=center.clone().addScaledVector(Y,.391)
      const angle=tau*j/9
      const end=origin.clone().add(polar(angle,.293*rnd(),height*(.34+.65*rnd())))
      shaft(solid,0x43582f,origin,end,.012,.006,4)
      for(let i=0;i<6;i++){
        const p=origin.clone().lerp(end,.25+i*.15)
        const dir=angle+sin(5*i)*1.03
        // Leaves near the glazing turn into the light along the pane.
        const reach=.185+.223*rnd()
        const limit=.193+Math.max(0,1.83-Math.hypot(p.x,p.z))
        leaf(p,cos(dir-a)>.6?a+(sin(dir-a)>0?1:-1)*1.53:dir,
          Math.min(reach,limit+.183),.07+.153*rnd(),choose(greens),.34)
      }
      if(j%3===0)bloom(end,.111)
    }
  }
  soil.end()
}

function lanterns(f,upper){
  const {brass,flame,lathe,shaft,wheel,bead,sweep}=f
  const points=upper?[1.24,-.681,2.723,3.992]:[-.89,.21,.995,2.192,2.996,3.889]
  for(const a of points){
    const center=polar(a,upper?1.091:1.686,upper?1.376:1.602)
    const head=center.clone().addScaledVector(Y,.371)
    lathe(brass,bronze,center,[[.009,-.087],[.061,-.048],[.113,-.017],[.113,.017],[.086,.041]],8)
    lathe(flame,0xffbd61,center,[[0,.017],[.086,.017],[.118,.263],[0,.293]],8)
    lathe(brass,gold,center,[[.145,.257],[.145,.278],[.086,.329],[.05,.38],[0,.396]],8)
    for(const [r,y] of [[.117,.009],[.096,.031],[.139,.257],[.148,.28],[.073,.344]]){
      wheel(brass,sun,center.clone().addScaledVector(Y,y),r,.005,Y,16)
    }
    for(let k=0;k<8;k++){
      const u=k*tau/8
      const pt=(r,y,delta=0)=>center.clone().add(polar(u+delta,r,y))
      shaft(brass,dark,pt(.09,.003),pt(.125,.277),.008,.012,6)
      shaft(brass,gold,pt(.143,.278),pt(.027,.391),.006,.003,5)
      sweep(brass,bronze,[pt(.11,.14),pt(.118,.185,.19),pt(.118,.202,PI/8),pt(.118,.185,.596),pt(.11,.14,PI/4)],.004,4)
      bead(brass,sun,pt(.118,.202,PI/8),.008,.017,5)
      shaft(brass,sun,pt(.011,-.087),pt(.108,-.021),.005,.003,4)
    }
    bead(brass,gold,center.clone().addScaledVector(Y,-.091),.019,.027,7)
    shaft(brass,bronze,head,polar(a,upper?1.091:1.686,upper?3.439:3.986),.011,.011,5)
    bead(brass,gold,head,.052,.057,6)
  }
}

export function conservatory(parent){
  const f=foundry(parent,'Palm house')
  gallery(f,2.53,12,false)
  cantilever(f)
  planting(f,false,parent)
  f.bake()
  const gimbal=new T.Group()
  gimbal.name='Gimballed glasshouse'
  parent.add(gimbal)
  const canopy=foundry(gimbal,'Palm house')
  loggia(canopy,2.185,12,2.094,2.926,false)
  cupola(canopy,2.429,12,2.926,1.425,5.2,false)
  lanterns(canopy,false)
  canopy.bake()
}

export function observatory(parent){
  const f=foundry(parent,'Star lantern')
  gallery(f,2.12,10,true)
  loggia(f,1.486,10,1.633,2.379,true)
  cupola(f,1.923,10,2.379,1.263,4.55,true)
  lanterns(f,true)
  planting(f,true,parent)
  f.bake()
}
