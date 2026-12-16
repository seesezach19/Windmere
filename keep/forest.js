import * as T from 'three'
import {seed,tau,sin,cos} from './studio.js'
import {air} from './shore.js'
import {breeze,sprigAtlas} from './copsecards.js'
import {rootMap} from './root-shade.js'

const pt=(x,y,z)=>new T.Vector3(x,y,z)
const side=(p,a,r,h)=>pt(p.x+r*cos(a),p.y+h,p.z+r*sin(a))

// Island Tree 01, measured in the 1024 px source mask, from top left.
// Each crop starts at the petiole, including the asymmetric and eaten leaves.
// [left, right, tip, base, stem x]. Leave a gutter around the silhouettes.
const leafCrops=[
  [10,157,13,410,96],[160,353,14,400,282],[359,505,23,369,422],
  [521,677,42,370,610],[699,845,12,422,769],[8,198,636,997,93],
  [210,376,582,1004,323],[422,586,608,1005,505]
]

// Build each level from the same skeleton. Individual shoots and roots
// disappear first, leaving a crown with the same outline and branching habit.
function sapling(broad,detail){
  const xyz=[],finish=[],uv=[],index=[],rng=seed(broad?128:639),texture=seed(932),leaves=seed(471)
  const leafNormals=[],stems=seed(4723),ridges=seed(801),buds=seed(812)
  const near=detail===3,mid=detail>=2
  const rings=[],seams=[],pendants=[],blades=[],shoot=near&&broad?[]:null
  const tips=[],twigs=seed(9523),laterals=[],growth=seed(97061)
  let tier=0,crownIndices
  function vertex(x,y,z,tone,u=-1,v=-1,girth=0){
    xyz.push(x,y,z)
    uv.push(u,v)
    finish.push(tone)
    rings.push(girth,tier)
    if(shoot)shoot.push(0,0,0,0)
    return xyz.length/3-1
  }
  const scale=24,depth=36,stride=depth*depth
  const cells=detail?new Float32Array(depth*stride):null
  function cell(x,y,z){
    const clamp=a=>Math.min(depth-2,Math.max(1,Math.floor(a)))
    return clamp(x*scale+18)+depth*clamp(z*scale+18)+stride*clamp(4+y*scale)
  }
  // Split selected sprays down the spine to keep their silhouette when
  // viewed edge on. Thin side branchlets can still use a single quad.
  function spray(p,a,lift,len,width,tilt,tone,fold=0){
    const tile=leaves()<.5?0:1
    const aim=pt(cos(a),lift,sin(a)).normalize()
    const across=pt(-sin(a),0,cos(a)).applyAxisAngle(aim,tilt)
    const face=across.clone().cross(aim)
    if(face.y<0)face.negate()
    const steps=fold?2:1,start=finish.length
    const rows=near&&fold?2:1
    const w=width*.5,up=aim.clone().multiplyScalar(len)
    for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
      const u=i/steps,o=u*2-1,v=j/rows
      const q=p.clone().addScaledVector(across,w*o).addScaledVector(up,v)
      if(fold){
        const bend=v*(1-v)
        q.addScaledVector(face,fold*w*(Math.abs(o)+.56*o*v)-len*bend*(broad?.32:.51))
        q.addScaledVector(across,w*bend*.53*sin(a*5.))
      }
      const id=vertex(q.x,q.y,q.z,tone*(.63+v*.62+.061*o),tile+.009+.982*u,v)
      const n=aim.clone().multiplyScalar(.57).addScaledVector(face,.57).addScaledVector(across,o*(.42-fold))
      n.y+=.46*v
      leafNormals.push([id,n.normalize()])
      if(i&&v){
        const k=start+(steps+1)*j+i
        index.push(k-steps-2,k-steps-1,k-1,k-1,k-steps-1,k)
      }
    }
    // Splat distributed foliage area, independent of the number of quads
    // used to represent it, then integrate it once for the entire prototype.
    if(!detail)return
    for(const x of [-.41,.41])for(const y of [.32,.77]){
      const sample=p.clone().addScaledVector(across,w*x).addScaledVector(up,y)
      cells[cell(sample.x,sample.y,sample.z)]+=width*len*scale*scale*.043
    }
  }
  function rosette(p,orientation,r,n,tone,lean=0,stem){
    // Stagger the shoots along their supporting wood. A common pivot
    // makes the sprays read as a star when looking up through the crown.
    for(let i=0;i<n;i++){
      const angle=orientation+2.399*i+leaves()*.93
      const lift=-1.29+2.95*(i+.5)/n+.43*leaves()+lean
      const reach=r*(.58+.55*leaves())
      const base=stem?p.clone().lerp(stem,((i*.618+.17)%1)*.76):p
      const roll=(i%3===1?1.16:0)+1.96*(leaves()-.5)
      const fold=near&&i%2===0?-.38-.37*leaves():detail===2&&i%3===0?-.32:0
      const width=reach*(.72+.43*leaves()),value=tone*(.87+.26*leaves()+lift*.071)
      // Keep fine sprays in the shaded core. Every third shoot carries
      // separate leaf blades out beyond the end of its shorter spray.
      const outer=near&&i%3===1
      if(outer)laterals.push([tier,base,angle,lift,reach,value])
      spray(base,angle,lift,reach*(outer?.68:1),width*(outer?.55:near?.89:1),roll,value,fold)
    }
  }
  // Fold each blade about its midrib. Keep offsets in metres so a 48 m
  // veteran has the same leaf scale as a young tree. The prototype is
  // shown at 12 m, but only the stem anchor follows the full tree warp.
  function blade(p,a,lift,tone,tip,size=1,rows=2){
    const [left,right,top,bottom,stem]=leafCrops[Math.floor(buds()*leafCrops.length)]
    const aim=pt(cos(a),lift,sin(a)).normalize()
    const across=pt(-sin(a),0,cos(a)).applyAxisAngle(aim,(buds()-.5)*2.22)
    const face=across.clone().cross(aim)
    const length=(.089+.063*buds())*size,width=tip?length*.65:length*(right-left)/(bottom-top)
    const droop=.05+.24*buds(),twist=(buds()-.5)*.71,fold=.16+.26*buds()
    for(let j=0;j<=rows;j++)for(let i=0;i<=2;i++){
      const u=i*.5,v=j/rows,o=i-1
      const x=left+(right-left)*u
      const acrossStem=tip?u-.5:u-.5+(.5-(stem-left)/(right-left))*(1-v)
      const d=aim.clone().multiplyScalar(v*length).addScaledVector(across,acrossStem*width)
      d.addScaledVector(face,.5*width*(fold*Math.abs(o)*Math.min(1,v*2)+twist*o*v)-length*droop*v*v)
      const id=vertex(p.x+d.x/12,p.y+d.y/12,p.z+d.z/12,tone*(.75+.45*v+.07*o),
        tip?3.009+.982*u:2+x/1024,tip?v:1-(bottom+(top-bottom)*v)/1024)
      shoot[4*id]=d.x;shoot[4*id+1]=d.y;shoot[4*id+2]=d.z;shoot[4*id+3]=v
      if(i&&j)blades.push(id-4,id-3,id-1,id-1,id-3,id)
    }
  }
  // Alternate leaves up each new shoot. The first few emerge along the
  // stem, the youngest curl around the growing tip. One fold costs four
  // triangles, with a second lengthwise segment on the pendant shoots.
  function lateral(p,a,lift,reach,value){
    const axis=pt(cos(a),lift,sin(a)).normalize()
    const end=p.clone().addScaledVector(axis,reach*(.91+.24*growth()))
    const elbow=side(p.clone().lerp(end,.56),a+1.57,reach*(growth()-.5)*.38,-reach*.093)
    bough([p,elbow,end],[.00084,.00044,.000085],3)
    const roll=1.8*(growth()-.5)
    for(let i=0;i<11;i++){
      const t=i===10?1:.32+.067*i+growth()*.025
      const q=t<.56?p.clone().lerp(elbow,t/.56):elbow.clone().lerp(end,(t-.56)/.44)
      const angle=a+(i%2?1:-1)*(1.44-.83*t+.46*growth())+roll*(1-t)
      const rise=.31*lift+.8*(growth()-.49)+.64*(t-.73)
      blade(q,angle,rise,value*(.74+.44*t+.26*growth()),i%3===1||i===10,.74+.28*growth(),1)
    }
  }
  function terminal(p,dir,tone,pendant=false,scale=1,outer=false){
    const end=side(p,dir,scale*(.029+.016*buds()),scale*(-.014-.037*buds()))
    // Leave the twig endpoints in place as the new growth bends out to
    // the light. Position blades on the internodes, including the kinks.
    const steps=outer?8:pendant||scale<1?4:2
    const phase=twigs()*tau,radii=[],path=[]
    for(let i=0;i<=steps;i++){
      const t=i/steps,node=p.clone().lerp(end,t)
      const curve=sin(t*Math.PI)*scale
      const bend=curve*(.0035*sin(t*4.8+phase)+.0021*(twigs()-.5))
      path.push(side(node,dir+Math.PI*.5,bend,curve*(.003*cos(phase+t*7)+.0013)))
      radii.push((.00011+.00054*(1-t)**1.26)*Math.sqrt(scale))
    }
    bough(path,radii,outer?4:3)
    function node(t){
      const i=Math.floor(t*steps)
      return path[i].clone().lerp(path[i+1],t*steps-i)
    }
    if(pendant){
      pendants.push([tier,node(.34),dir-.95,tone*.93,outer])
      pendants.push([tier,node(.64),dir+1.31,tone*1.07,outer])
    }
    for(let j=0;j<7;j++){
      const base=node(.21+j*.123)
      const a=dir+(j%2?1:-1)*(.47+.81*buds())
      blade(base,a,buds()-.76,tone*(.82+.36*buds()),false)
    }
    blade(end,dir,-.49,tone*1.13,true)
    if(outer)for(let i=0;i<10;i++){
      const t=.104+.092*i+.03*(twigs()-.5)
      const a=dir+(i%2?1:-1)*(.62+.81*twigs())
      const start=node(t)
      const spur=side(start,a,.0024+.0029*twigs(),.004*(twigs()-.56))
      tips.push([tier,start,spur,a,tone])
    }
  }
  function connect(start,sides,seam=false){
    const stride=sides+Number(seam)
    for(let i=0;i<sides;i++){
      const a=start+i,b=start+(i+1)%stride
      index.push(a,a+stride,b,b,a+stride,b+stride)
    }
  }
  function ring(n){
    if(mid)seams.push(finish.length,finish.length+n)
  }
  // Tapered limbs. Negative tones identify wood in the shared shader.
  function limb(start,end,r0,r1,n){
    const axis=end.clone().sub(start).normalize()
    const a=axis.clone().cross(Math.abs(axis.x)>.84?pt(0,0,1):pt(1,0,0)).normalize()
    const b=a.clone().cross(axis),base=xyz.length/3
    const seam=detail>1
    for(const root of [start,end]){
      ring(n)
      for(let i=0;i<n+Number(seam);i++){
        const angle=tau*i/n,r=root===start?r0:r1
        const p=root.clone().addScaledVector(a,r*cos(angle)).addScaledVector(b,r*sin(angle))
        vertex(p.x,p.y,p.z,-(.63+.45*texture()),-1-i/n,root===start?0:start.distanceTo(end),tau*r0)
      }
    }
    connect(base,n,seam)
  }

  // Transport the ring along a bent limb so its bark stays continuous
  // at the crook. A fluted root flare dissolves into the trunk.
  function bough(path,radii,n){
    let across=pt(0,0,1),length=0
    const seam=detail>1,phase=ridges()*tau
    // Round the larger wood through its joints. Keep thin shoots simple.
    const steps=detail===3&&broad?(n>=9?3:n>=6?2:1):1
    if(steps>1){
      path=new T.CatmullRomCurve3(path).getPoints((path.length-1)*steps)
      radii=path.map((p,i)=>{
        const a=Math.floor(i/steps)
        return T.MathUtils.lerp(radii[a],radii[a+1]??radii[a],(i%steps)/steps)
      })
    }
    for(let j=0;j<path.length;j++){
      const p=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)]
      const axis=b.clone().sub(a).normalize()
      if(Math.abs(axis.dot(across))>.993)across=pt(1,0,0)
      const up=axis.clone().cross(across).normalize()
      across=up.clone().cross(axis)
      const base=finish.length
      if(j)length+=a.distanceTo(p)
      ring(n)
      for(let i=0;i<n+Number(seam);i++){
        const angle=tau*i/n
        const roll=angle+.56*length+.086*sin(phase+length*8)
        const channel=cos(4*angle+phase+.87*j/steps)*.57+cos(7*angle-.32*j/steps)*.4+.27*sin(3*roll)
        const r=radii[j]*(1+(n>=9?.236:.097)*channel)
        const v=p.clone().addScaledVector(up,cos(roll)*r).addScaledVector(across,sin(roll)*r)
        vertex(v.x,v.y,v.z,-(.86+.29*channel),-1-i/n,length,tau*radii[0])
      }
      if(j)connect(base-n-Number(seam),n,seam)
    }
  }
  const root=pt(0,0,0),trunk=pt(.012,.18,-.011),fork=pt(-.047,.337,.019)
  if(near||mid&&broad){
    // Share the knuckles across the two foreground levels. The base of a
    // planted tree is already 55–76 cm below the sampled turf.
    const roots=seed(2491),w=broad?1:.64
    for(let i=0;i<7;i++){
      const a=i*tau/7+.52*roots(),r=w*(.141+.079*roots())
      const deflect=roots()-.5
      const flare=side(root,a+.13,.024*w,(.089+.046*roots())*w)
      const heel=side(root,a-.09,.084*w,.046*w)
      const bend=side(root,a+deflect*.37,r*.76,(.011+.022*roots())*w)
      const tip=side(root,a+deflect,r,-.073)
      bough([flare,heel,bend,tip],[.039*w,.028*w,.015*w,.003],near?7:4)
      if(near&&broad&&i%2)bough([heel,side(heel,a+1.17,r*.24,-.01),side(heel,a+.91,r*.56,-.069)],[.016,.01,.002],5)
    }
  }
  if(broad){
    const joint=pt(.038,.511,.023)
    if(mid){
      bough([pt(0,-.19,0),root,pt(-.013,.078,.007),trunk,pt(-.013,.238,-.014),fork,
        pt(-.022,.421,.028),joint],[.084,.078,.058,.046,.048,.043,.035,.019],near?23:9)
      // The companion stem twists behind the trunk and carries two arms.
      bough([pt(.046,-.07,.041),pt(.034,.048,.045),pt(.078,.147,.01),
        pt(.076,.214,-.035),pt(.022,.297,-.038),pt(.001,.384,-.015),joint],
        [.042,.034,.023,.022,.029,.027,.011],near?14:6)
      if(near){
        bough([pt(-.064,-.07,-.004),pt(-.043,.083,.027),pt(-.006,.141,.042),
          pt(.034,.187,.012),pt(.024,.251,-.041),fork],[.038,.026,.02,.017,.013,.008],9)
        bough([pt(-.01,.244,.009),pt(-.063,.276,.042),pt(-.075,.296,.047)],
          [.022,.019,.012],9)
      }
    }else if(detail)bough([pt(0,-.2,0),root,pt(0,.099,0),fork,joint],[.082,.083,.049,.044,.026],4)
    else bough([pt(0,-.2,0),fork,joint],[.063,.044,.026],4)
    for(let i=0;i<9;i++){
      tier=-1-i
      const a=i*2.399+.39*rng(),h=[.448,.568,.502,.64,.656,.752,.855,.727,.956][i]+.047*rng()
      const r=(.421-.283*(i/8)**2)*(.74+.31*rng())
      const source=i<2?fork:i<4?pt(-.022,.421,.028):joint
      const sweep=.48*sin(a*3.71+.86)
      const bend=side(source,a+sweep,r*.39,(h-source.y)*.29+.02+.046*rng())
      const tip=side(root,a,r,h)
      const elbow=side(root,a-sweep*.45,r*.74,h-.063-.066*cos(a*2.76))
      const w=.143+.051*rng(),tint=.82+.29*rng()
      if(!detail&&i%3===1)continue
      if(mid){
        const crook=side(bend.clone().lerp(elbow,.48),a+1.19,.041,-.032)
        bough([source,bend,crook,elbow,tip],[.027,.019,.016,.011,.002],near?9:5)
        // Short branches break out below the crown, bridging the gaps
        // between the high leader and the older horizontal scaffolds.
        const spur=side(crook,a+1.26,.102,.043)
        const wrist=side(crook,a+1.04,.056,.002)
        bough([crook,wrist,spur],[.009,.005,.0009],near?5:3)
        rosette(spur,a+1.26,w*.85,near?23:7,tint*.85,-.34,wrist)
        rosette(elbow,a-.58,w*.87,near?24:8,tint*.91,-.52,crook)
      }
      else if(detail)bough([source,elbow,tip],[.024,.014,.004],3)
      else limb(source,tip,.022,.006,3)
      if(!detail){
        rosette(tip,a,w*2.08,6,tint*.87)
        continue
      }
      // No opaque canopy filler, even on distant hillsides. Older
      // branches show through the pockets between younger flowering wood.
      rosette(tip,a,w*(near?.68:mid?1.06:1.61),near?19:mid?14:16,tint,0,mid?elbow:null)
      if(!mid)continue
      for(let j=0;j<6;j++){
        const dir=a+2.4*j+1.34
        const drop=j%3===0
        const bud=side(tip,dir,w*(.49+.57*stems()),w*(stems()-.38-(drop?.37:0))*1.05)
        const offshoot=elbow.clone().lerp(tip,j*.157)
        const crook=side(offshoot.clone().lerp(bud,.54),dir+1.08,.027,drop?.012:-.02)
        bough([offshoot,crook,bud],[.0073,.004,.001],near?4:3)
        const value=tint*(.76+.43*stems())
        rosette(bud,dir,w*(near?.55:.78),near?14:8,value,drop?-.72:.04,crook)
        const secondary=side(crook,dir+1.2,.05,.045)
        limb(crook,secondary,.003,.00067,3)
        rosette(secondary,dir,.075,near?8:3,value,0,crook)
        if(!near)continue
        terminal(bud,dir-.23,value)
        if(drop){
          // A low, pendant shoot leaves individual blades and flower
          // clusters visible from underneath the crown as well as above.
          const knee=side(bud,dir,.031,-.035)
          const weep=side(knee,dir+.48,.012,-.038-.032*buds())
          bough([bud,knee,weep],[.0023,.0016,.00056],3)
          rosette(weep,dir,.058,8,value,-1.4,bud)
          // The exposed fourth arm is the focal point in the glade.
          terminal(weep,dir+.28,value,true,1,i===3&&j===0)
        }
        if(j===2||j===4)terminal(secondary,dir+1.2,value)
      }
    }
    // Retained lower limbs on the old wood. One sweeps down under its own
    // weight, the other broke back and sent out a pair of climbing shoots.
    if(mid)for(const [source,a,reach,t] of [[fork,3.47,.26,-1],[trunk,.82,.19,-3]]){
      tier=t
      const shoulder=side(source,a-.37,.072,.054)
      const knee=side(source,a+.13,reach*.64,.029)
      const end=side(source,a,reach,.065)
      bough([source,shoulder,knee,end],[.025,.021,.013,.005],near?6:4)
      for(const sign of [-1,1]){
        const dir=a+.79*sign,start=sign<0?knee:end
        const curl=side(start,dir,.054,.017)
        const bud=side(curl,dir+sign*.43,.032,.069)
        bough([start,curl,bud],[.008,.004,.0008],4)
        spray(curl,dir,.64,.087,.068,.34*sign,.85,-.31)
        spray(bud,dir+.7,1.16,.082,.076,1.24*sign,.98)
        spray(bud,dir-.82,.32,.073,.063,.57*sign,.89)
      }
    }
    // The lowest twigs are silhouetted against open sky. Add the two
    // smaller forks after laying out the crown so its anchors stay put.
    for(const [branch,p,dir,tone,outer] of pendants){
      tier=branch
      terminal(p,dir,tone,false,.57,outer)
    }
    for(const [branch,start,spur,dir,tone] of tips){
      tier=branch
      limb(start,spur,.00014,.00007,3)
      blade(spur,dir,twigs()-.71,tone*(1+.39*twigs()),false,.57+.24*twigs())
      blade(start.clone().lerp(spur,.52),dir+1.41,twigs()-.36,tone*1.19,false,.49+.25*twigs())
    }
    // A separate growth pass keeps the supporting wood, the study twig
    // and the random sequence identical across changes in leaf density.
    crownIndices=index.length
    for(const [branch,p,dir,lift,reach,tone] of laterals){
      tier=branch
      lateral(p,dir,lift,reach,tone)
    }
  }else{
    // Pale new growth spirals around the last few centimetres of a
    // spruce branch. Each needle is a tapered triangle on a woody tip.
    function leader(p,dir,rise,value){
      const aim=pt(cos(dir),rise,sin(dir)).normalize()
      const across=pt(-sin(dir),0,cos(dir)),up=across.clone().cross(aim)
      const len=.009+.008*growth(),phase=tau*growth()
      const end=p.clone().addScaledVector(aim,len)
      limb(p,end,.00039,.00012,3)
      for(let i=0;i<32;i++){
        const t=(i+.4)/32,a=phase+i*2.4
        const normal=across.clone().multiplyScalar(cos(a)).addScaledVector(up,sin(a))
        const base=p.clone().lerp(end,t)
        const side=normal.clone().cross(aim).multiplyScalar(.00015+.000085*growth())
        const r=(.0015+.0015*growth())*(1-.42*t)
        const q=base.clone().addScaledVector(normal,r).addScaledVector(aim,r*(.5+t))
        const shade=value*(.72+.48*t+.27*growth())
        const k=finish.length
        for(const v of [base.clone().sub(side),base.clone().add(side),q]){
          const tip=v===q
          const id=vertex(v.x,v.y,v.z,shade*(tip?1.65:.95),5,tip?1:0)
          leafNormals.push([id,normal])
        }
        index.push(k,k+1,k+2)
      }
    }
    if(near){
      bough([pt(0,-.19,0),pt(0,.015,0),pt(0,.159,0),pt(0,.58,0),pt(0,.96,0)],
        [.05,.042,.025,.013,.002],14)
      // The lower dead whorls remain attached below the rising skirt.
      for(let i=0;i<9;i++){
        const h=.095+i*.023,dir=i*2.4+.71*buds(),len=.052+.066*buds()
        const base=pt(0,h,0),knuckle=side(base,dir,len*.58,-.022)
        bough([base,knuckle,side(base,dir+.07,len,-.042)],[.007,.004,.00072],3)
        if(i%2)limb(knuckle,side(knuckle,dir+.73,.034,-.017),.002,.0003,3)
      }
    }
    // A high-skirted distant tree needs a trunk wider than one pixel.
    else limb(pt(0,-.19,0),pt(0,.96,0),detail?.033:.067,.002,mid?5:3)
    if(!detail)for(let i=0;i<22;i++){
      const k=i/21,a=2.399*i
      const reach=.335-.218*k
      tier=.247+.658*k
      spray(pt(0,tier,0),a,-.26+k*.94,reach,reach*1.36,
        (i%2?1:-1)*(1.18+.44*leaves()),.68+k*.47)
    }
    // Layer the pendulous spruce fans along each rib, leaving windows of
    // sky between whorls and a tuft of upright leaders at the crown.
    if(detail){
      for(let i=0;i<10;i++){
        const k=i/9,a=i*2.399
        for(let j=0;j<5;j++){
          const dir=a+j*tau/5+rng()*.51
          const h=.246+.686*k+.067*(rng()-.5)
          const len=(.239-.184*k)*(.74+.5*rng())
          const p=pt(0,h,0)
          const fall=(.12+.24*rng()-.55*k)*len
          const tone=.73+.38*k+.26*rng()
          if(!mid&&j%2)continue
          tier=h
          const tip=side(p,dir,len,-fall)
          const elbow=side(p,dir+.138*sin(dir*3.6+i),len*.58,-fall*.71-(.116-.062*k)*len)
          if(near)bough([p,elbow,tip],[.0068,.0038,.001],4)
          else if(mid&&k<.45)bough([p,elbow,tip],[.0068,.0038,.001],3)
          else if(mid)limb(p,tip,.006,.001,3)
          if(near){
            leader(tip,dir,.33+.46*k,tone)
            const fork=side(tip,dir+.92,.015,.008)
            limb(tip,fork,.00076,.00027,3)
            leader(fork,dir+.87,.32+.52*k,tone)
          }
          // Lay short, rising tips along the outer rib. The drooping
          // secondaries carry the bulk of the foliage on mature spruce.
          if(mid){
            spray(elbow,dir,.19-fall/len,len*.66,len*.48,.48-leaves(),tone*1.13,near?-.53:0)
            if(near)spray(tip,dir+.28,.41+.28*k,len*.31,len*.19,1.16,tone*1.18)
          }else spray(p,dir,-fall/len,len*1.23,len*1.36,.25*leaves(),tone)
          const pairs=near?5:mid?3:1
          for(let f=0;f<pairs;f++){
            for(const sign of [-1,1]){
              const t=(f+.32+.38*leaves())/pairs
              const start=t<.58?p.clone().lerp(elbow,t/.58):elbow.clone().lerp(tip,(t-.58)/.42)
              const span=len*(near?.78:mid?.94:1.24)*(1-.4*t)*(.8+.4*leaves())
              const a=dir+sign*(.91+.33*leaves()-.46*t)
              const lift=-1.53+.72*leaves()+k*.69+t*.44
              const roll=sign*(.37+leaves()*1.34)
              spray(start,a,lift,span,span*(near?.81:mid?.95:1.26),roll,tone*(.74+.44*t),near?-.45:mid&&f===1?-.39:0)
              if(near&&f!==1){
                const r=span*(.28+.31*leaves())/Math.hypot(1,lift)
                const twig=side(start,a,r,r*lift)
                spray(twig,a+sign*.58,lift-1.15,span*.73,span*.45,roll+1.52,tone*.95)
              }
            }
          }
        }
      }
      tier=.922
      for(let i=0;i<10;i++)spray(pt(0,tier,0),i*2.399,1.16+leaves(),.092,.039,leaves()*2,1.21)
    }
  }
  // Each cell gathers a cone of incident sky, attenuated by the mass of
  // sprays overhead. Include the wood below the tree in the same bake.
  if(detail){
    for(let slice=depth-2;slice>=0;slice--)for(let j=depth;j<stride-depth;j++){
      const i=slice*stride+j
      const u=i+stride
      cells[i]+=.29*cells[u]+.143*(cells[u+1]+cells[u-1]+cells[u-depth]+cells[u+depth])
    }
    for(let i=0;i<finish.length;i++){
      const k=cell(xyz[3*i],xyz[3*i+1],xyz[3*i+2])
      const shade=.33*cells[k]+.37*cells[k+stride]+.3*cells[k+1]
      finish[i]*=.27+.82/(1+shade*1.12)
    }
  }
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('tone',new T.Float32BufferAttribute(finish,1))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setAttribute('ring',new T.Float32BufferAttribute(rings,2))
  if(shoot)geometry.setAttribute('shoot',new T.Float32BufferAttribute(shoot,4))
  // The main stems and sprays are contiguous. When an entire batch is
  // too far for individual leaves the renderer can skip their vertices.
  geometry.userData.crownIndices=crownIndices??index.length
  geometry.setIndex(shoot?index.concat(blades):index)
  geometry.computeVertexNormals()
  const normal=geometry.attributes.normal
  for(let i=0;i<seams.length;i+=2){
    const a=seams[i],b=seams[i+1]
    const n=pt().fromBufferAttribute(normal,a).add(pt().fromBufferAttribute(normal,b)).normalize()
    normal.setXYZ(a,n.x,n.y,n.z)
    normal.setXYZ(b,n.x,n.y,n.z)
  }
  for(const [i,v] of leafNormals)geometry.attributes.normal.setXYZ(i,v.x,v.y,v.z)
  return geometry
}

// Palette values are linear, lit in atlas space so sunlit and shadowed
// branches hold their colour as the castle turns and in the reflected view.
function canopy(shared,detailed,individual=false){
  const leafSamples={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{...shared,leafSamples},
    side:T.DoubleSide,
    alphaToCoverage:true,
    defines:individual?{SPRAYS:1,INDIVIDUAL:1}:detailed?{SPRAYS:1}:{},
    vertexShader:breeze+`
      attribute vec4 base,habit;
      attribute float tone;
      attribute vec2 ring;
      #ifdef INDIVIDUAL
        attribute vec4 shoot;
        uniform float viewHeight;
      #endif
      uniform vec3 sunDir;
      varying vec3 p,tint,axis;
      varying vec2 sprig;
      varying float distanceToEye,wood,backlit,roll,species;
      void main(){
        float h=base.w;
        species=habit.z;
        vec3 site=position;
        float vane=uv.y;
        #ifdef INDIVIDUAL
          site-=shoot.xyz/12.;
          if(uv.x>2.)vane=shoot.w;
        #endif
        float y=site.y;
        vec2 turn=habit.xy;
        mat2 turn2=mat2(turn.x,turn.y,-turn.y,turn.x);
        vec2 norm=turn2*normal.xz/max(.25,dot(turn,turn));
        axis=vec3(norm.x,normal.y,norm.y);
        vec2 q=turn2*site.xz;
        float warp=sin(turn.x*7.+turn.y*11.);
        float deciduous=step(3.5,species);
        float spread=deciduous*(1.-step(5.5,species));
        // Whorls lift as a spruce matures. On broadleaves the signed tier
        // identifies the primary fork, held fixed through every detail level.
        if(ring.y>0.){
          float age=smoothstep(9.,23.,h)*(.59+.33*warp);
          #ifdef SPRAYS
            y+=.36*age*(1.-ring.y);
          #else
            y+=.088*age*(1.-ring.y);
          #endif
          float exposure=sin(13.*ring.y+turn.y*4.);
          q*=1.-age*.16+.105*exposure;
          y+=.024*exposure*(1.-ring.y);
        }else if(ring.y<0.){
          float branch=sin(ring.y*2.47+turn.x*7.+turn.y*3.);
          float reach=smoothstep(.084,.49,length(site.xz));
          float curtain=spread*(.61-.38*warp);
          // The glade study twig (fourth scaffold) stays on its surveyed
          // anchor. Other arms can fan sideways as well as up or down.
          float fan=(ring.y==-4.?0.:.24)*reach*branch;
          q+=fan*vec2(-q.y,q.x);
          q*=1.+reach*(.163*branch+.097*curtain);
          y+=reach*(.065*branch-.14*curtain);
        }
        // Blossom trees lean out over the lake, leaving long open arms.
        // Spruces preserve a straighter central leader in the same breeze.
        y+=.12*(q.x*warp+q.y*turn.y)*smoothstep(.04,.25,y);
        y+=deciduous*.044*sin(q.x*7.+q.y*4.)*smoothstep(.19,.64,y);
        y+=.027*deciduous*cos(q.x*11.-q.y*6.+turn.y*2.)*smoothstep(.36,.81,y);
        q.x+=mix(.022,.085,deciduous)*y*sin(3.7*y+turn.y*5.);
        q.y+=mix(.036,.102,deciduous)*y*y*warp;
        q.y*=1.+.15*warp;
        q.x+=deciduous*.014*sin(17.*y+turn.x)*sin(y*4.3);
        q.x+=spread*.119*y*warp;
        p=base.xyz+h*vec3(q.x,y,q.y);
        wood=step(tone,0.);
        // Anchor the root flare and texture coordinates while the tree
        // bends. Small branches lag the trunk and leaves briefly flutter.
        vec3 bent=p;
        float gust=crest(base.xz);
        float bend=gust*smoothstep(.06,1.24,y);
        bent.xz+=airflow*h*bend*mix(.075,.051,deciduous);
        float tip=step(0.,uv.x);
        vec2 cell=vec2(2.*(1.-deciduous),spread);
        if(uv.x>2.){
          cell.y=1.;
          if(uv.x>3.&&spread<.5)cell.x-=1.;
        }
        // Round the number of repeats across the seam, retaining the
        // measured vertical scale of each scan along even twisted limbs.
        float barkScale=species<3.5?.5:species<5.5?.625:1.;
        float turns=max(1.,floor(.5+ring.x*h*barkScale*.81));
        sprig=tip>.5?vec2(.25,.5)*(cell+vec2(uv.x,.006+.988*uv.y)):
          vec2(uv.x*turns,uv.y*h*barkScale+.41*warp+.63*ring.y);
        // The spruce tips have their own silhouette, with no alpha mask.
        if(uv.x>4.)sprig=vec2(-.5,0.);
        #ifdef SPRAYS
          float ripple=sin(time*3.07-dot(p.xz,airflow)*.81+.49*p.y);
          float flutter=sin(time*6.4-p.x*.93-p.z*2.61+turn.x)*tip*vane;
          if(uv.x>4.)flutter*=.08;
          roll=wind*tip*vane*(.51*ripple+.91*flutter);
          float outer=smoothstep(.013,mix(.17,.36,deciduous),length(site.xz));
          // A gust loads each limb from the trunk outwards. The tip
          // trails the fork, dipping downwind and lifting into the wind.
          // Use the stem position for both wood and attached foliage.
          float reach=smoothstep(.07,.55,y)*min(24.,h)*outer;
          float sweep=dot(q,airflow);
          float lag=sin(1.43*time-.192*dot(base.xz,airflow)-1.67*outer+.56*warp);
          float flex=gust*(.61+.39*lag)*reach;
          bent.xz+=airflow*(reach*wind*ripple*.016+flex*.028);
          bent.y+=reach*.011*wind*ripple-flex*(.012+.066*sweep);
          #ifdef INDIVIDUAL
          if(uv.x>2.){
            // Compute screen size at each leaf's anchor, not the distant
            // trunk. Retire blades into the sprays below a few pixels.
            float d=distance((modelMatrix*vec4(bent,1.)).xyz,cameraPosition);
            float pixels=.06*viewHeight*projectionMatrix[1][1]/max(.1,d);
            vec3 offset=shoot.xyz;
            offset.xz=turn2*offset.xz/length(turn);
            if(uv.x<3.)sprig=uv-vec2(1.,0.);
            else if(spread<.5){
              // A broad end blade uses the lower left specimen in place
              // of the cherry's terminal cluster.
              sprig=vec2(1.,0.)+(vec2(8.,27.)+vec2(190.,361.)*vec2(uv.x-3.,uv.y))/1024.;
            }
            // A small rotation about the petiole catches the light on
            // different faces of neighbouring blades. The stem stays fixed.
            float flick=wind*(.24*sin(7.4*time+dot(p,vec3(5.8,3.1,4.6)))+.15*ripple);
            mat2 hinge=mat2(cos(flick),sin(flick),-sin(flick),cos(flick));
            offset.xy=hinge*offset.xy;
            offset.y+=.011*wind*flutter;
            offset.xz+=airflow*.006*wind*flutter;
            offset*=smoothstep(1.4,3.3,pixels);
            bent+=offset;
            p+=offset;
            axis.xz=turn2*normal.xz/length(turn);
            axis.xy=hinge*axis.xy;
            axis.y+=.21*roll;
          }else
          #endif
          {
            bent.xz+=airflow*reach*flutter*.006;
            bent.y+=reach*.006*flutter;
          }
        #endif
        vec4 local=modelMatrix*vec4(bent,1.);
        distanceToEye=distance(local.xyz,cameraPosition);
        backlit=max(0.,dot(normalize(local.xyz-cameraPosition),mat3(modelMatrix)*sunDir));
        backlit*=backlit;
        vec3 albedo=species<.5?vec3(.058,.143,.074):vec3(.094,.181,.058);
        if(uv.x>4.)albedo=vec3(.165,.311,.088);
        if(species>3.5)albedo=mix(vec3(.63,.121,.248),vec3(.943,.335,.398),warp*.5+.5);
        if(species>4.5)albedo=vec3(.695,.557,.453);
        if(species>5.5)albedo=vec3(.121,.229,.048);
        if(species>6.5)albedo=vec3(.196,.309,.059);
        if(spread>.5&&uv.x>2.&&uv.x<3.)albedo=vec3(.177,.269,.063);
        albedo*=vec3(1.+.16*turn.y,1.+.068*turn.x,1.-.14*turn.y);
        albedo=mix(albedo,vec3(.264,.144,.071),wood);
        tint=albedo*abs(tone)*habit.w*(.66+.52*max(0.,y));
        tint*=1.-.41*wood*(1.-smoothstep(.018,.129,y));
        gl_Position=projectionMatrix*viewMatrix*local;
      }`,
    fragmentShader:air+`
      varying vec3 p,tint,axis;
      varying vec2 sprig;
      uniform sampler2D leaves;
      uniform float leafSamples;
      varying float distanceToEye,wood,backlit,roll,species;
      #ifdef INDIVIDUAL
        uniform sampler2D islandLeaf,islandAlpha,islandLeafN;
        uniform vec3 lakeEye;
      #endif
      #ifdef SPRAYS
        uniform sampler2D barkOak,barkOakN,barkPine,barkPineN,barkCherry,barkCherryN;
        // Recover the two scan directions on the deformed branch surface.
        // UV orientation reverses between the bark and some curled blades.
        vec3 relief(vec3 n,vec3 scan,float amount){
          vec3 x=dFdx(p),y=dFdy(p);
          vec2 a=dFdx(sprig),b=dFdy(sprig);
          float flip=sign(a.x*b.y-b.x*a.y);
          vec3 tangent=x*b.y-y*a.y,bitangent=y*a.x-x*b.x;
          tangent*=inversesqrt(max(1.e-20,dot(tangent,tangent)));
          bitangent*=inversesqrt(max(1.e-20,dot(bitangent,bitangent)));
          vec3 normalMap=scan*2.-1.;
          return normalize(n*max(.33,normalMap.z)+flip*amount*(tangent*normalMap.x+bitangent*normalMap.y));
        }
      #endif
      void main(){
        vec3 n=normalize(axis+vec3(0.,.0001,0.));
        float petal=1.,coverage=1.,glint=0.,twigShadow=0.;
        float openSun=sunPath(p+vec3(0.,.86,0.));
        vec3 pigment=tint;
        float leaf=1.-wood;
        #ifdef SPRAYS
          #ifdef INDIVIDUAL
          if(sprig.x>1.){
            // Colour is black outside the mask. Compensate for the dark
            // fringe when the leaf only covers part of the mip footprint.
            vec2 st=sprig-vec2(1.,0.);
            float opacity=texture2D(islandAlpha,st,-.39).r;
            float edge=mix(.001,clamp(.5*fwidth(opacity),.031,.31),leafSamples);
            coverage=smoothstep(.43-edge,.43+edge,opacity);
            vec3 scan=texture2D(islandLeaf,st,-.39).rgb/max(.38,opacity);
            n=relief(n,texture2D(islandLeafN,st).rgb,.71);
            if(coverage<.048)discard;
            pigment*=mix(vec3(1.),scan*vec3(7.14,6.56,13.2),.8);
            if(!gl_FrontFacing){
              n=-n;
              pigment=pigment*vec3(1.11,1.06,1.26)+vec3(.021,.027,.014);
            }
            float through=max(0.,-dot(n,sunDir));
            // Thin tissue transmits warm light. Oblique waxy surfaces
            // flash briefly as the leaf turns through the half vector.
            vec3 viewDir=normalize(lakeEye-p);
            vec3 halfway=normalize(sunDir+viewDir);
            float rim=1.-abs(dot(viewDir,n));
            float sheen=pow(max(0.,dot(n,halfway)),21.);
            twigShadow=dappleLight(p+.08*sunDir,0.);
            float light=daylight*openSun*(1.-twigShadow);
            pigment*=1.+light*(.21+through*vec3(1.73,1.51,.47));
            pigment+=light*through*vec3(.043,.05,.009);
            glint=light*(.14*sheen+.08*rim*rim*(.27+backlit));
          }else
          #endif
          if(sprig.x>=0.){
            vec4 spray=texture2D(leaves,sprig,-.43);
            vec2 dx=dFdx(sprig),dy=dFdy(sprig);
            float area=abs(dx.x*dy.y-dx.y*dy.x);
            float tilt=area/max(1.e-11,dot(dx,dx)+dot(dy,dy));
            float opacity=spray.a*smoothstep(.005,.067,tilt);
            float edge=mix(.001,clamp(.44*fwidth(spray.a),.026,.235),leafSamples);
            float gate=.487-.285*smoothstep(44.,315.,distanceToEye);
            coverage=smoothstep(gate-edge,gate+edge,opacity);
            if(coverage<.048)discard;
            // Undo premultiplication by coverage when sampling the mips.
            vec3 blade=spray.rgb/max(.001,spray.a);
            if(sprig.y>.5&&sprig.x<.5)pigment=mix(pigment,vec3(.159,.243,.041),blade.g*.85);
            if(sprig.y<.5){
              // The atlas stores leaf-to-leaf pigment and pale spring tips
              // on spruce fans, independent of the overall tree colour.
              float young=blade.g;
              pigment*=species<3.5?mix(vec3(.92,1.,1.),vec3(2.64,1.84,1.06),young):
                mix(vec3(.72,.86,1.08),vec3(1.29,1.16,.79),young);
            }
            pigment=mix(pigment,vec3(.147,.081,.041),blade.b);
            petal=.46+1.08*blade.r;
            leaf=clamp(leaf-blade.b,0.,1.);
            float side=gl_FrontFacing?1.:-1.;
            float curl=roll+.63*(blade.r-.5)+.18*side;
            // Each small leaf has its own angle in the spray. Rotate the
            // lighting along the fold instead of lighting a whole fan alike.
            float yaw=leaf*(blade.g-.5);
            vec3 twist=vec3(-n.z,.61,n.x)*yaw;
            n=normalize(vec3(n.x,.47*abs(n.y)+.25,n.z)+curl*vec3(.31,.42,-.18)+twist);
            float gleam=smoothstep(.26,1.07,curl);
            pigment=mix(pigment,pigment.g*vec3(1.02,1.34,.88),gleam*.34*leaf*blade.g);
            glint=leaf*gleam*daylight*(.084+.21*backlit);
            #ifdef INDIVIDUAL
              twigShadow=.64*dappleLight(p+.14*sunDir,0.);
            #endif
          }else if(wood>.5){
            vec2 mottling=texture2D(grain,p.xz*.157+p.y*vec2(.116,-.073)).rg;
            vec2 st=sprig+.082*(mottling-.5);
            vec3 bark,barkN;
            if(species<3.5){
              bark=texture2D(barkPine,st).rgb*vec3(7.52,12.6,21.);
              barkN=texture2D(barkPineN,st).rgb;
            }else if(species<5.5){
              bark=texture2D(barkCherry,st).rgb*vec3(5.,6.46,8.91);
              barkN=texture2D(barkCherryN,st).rgb;
            }else{
              bark=texture2D(barkOak,st).rgb*vec3(3.52,4.72,7.93);
              barkN=texture2D(barkOakN,st).rgb;
            }
            float close=1.-smoothstep(52.,172.,distanceToEye);
            pigment*=mix(vec3(1.),bark,.82*close);
            n=relief(n,barkN,.88*close);
            float crust=texture2D(grain,p.xz*1.78+p.y*vec2(.89,-.71)).r;
            float moss=smoothstep(.52,.72,mottling.g+.34*(crust-.5))*smoothstep(-.25,.71,n.y);
            pigment=mix(pigment,pigment.g*vec3(.91,1.26,.56),moss*.87);
            float lichen=smoothstep(.72,.81,.65*mottling.r+.35*crust+.085*n.y);
            pigment=mix(pigment,vec3(.248,.252,.151)*(.6+.61*crust),lichen*.58*close);
            pigment*=.81+.45*mottling.r;
            // The canopy map covers the same trees as the wood, in lake
            // coordinates. Offset towards the bark surface to avoid acne.
            twigShadow=dappleLight(p+.095*n,0.);
          }
        #else
          // The same twig shapes outline distant ridges. One mip-filtered
          // coverage sample replaces all of the close leaf and bark detail.
          if(sprig.x>=0.){
            float opacity=texture2D(leaves,sprig).a;
            if(opacity<.144)discard;
            coverage=mix(1.,smoothstep(.144,.34,opacity),leafSamples);
            n.y=abs(n.y);
          }
        #endif
        vec2 uv=p.xz+p.y*mix(vec2(.48,-.87),vec2(.082,-.042),wood);
        vec3 dapple=texture2D(grain,uv*.067,-.54).rgb;
        vec3 fleck=texture2D(grain,uv*.358,-.64).rgb;
        float facing=dot(n,sunDir);
        float direct=smoothstep(-.21,.89,facing+.83*(dapple.r-.5));
        float lit=direct*(.52+.48*smoothstep(.12,.62,dapple.r+.25*fleck.g));
        lit*=(1.-twigShadow)*openSun;
        vec3 shade=localFill(p,n)*vec3(1.08,1.21,1.45);
        shade+=wood*vec3(.185,.165,.118);
        vec3 light=shade+lit*vec3(1.47,1.25,.89);
        // Sunlight through the upper growth, with cooler shadows inside.
        light+=leaf*openSun*(vec3(.37,.29,.08)*max(0.,n.y+.23)*smoothstep(.22,.76,dapple.r)
          +vec3(.83,.69,.218)*backlit*backlit*daylight*(.42+.58*fleck.r));
        float detail=.43+.44*dapple.g+.49*fleck.r+.23*fleck.g;
        vec3 colour=pigment*light*detail*petal;
        colour+=vec3(.11,.087,.023)*lit*smoothstep(.59,.894,fleck.g)*leaf;
        colour*=mix(1.,.66+.47*fleck.g+.21*dapple.r,wood);
        colour+=glint*vec3(1.,.94,.75)*(.2+.8*lit)*openSun;
        gl_FragColor=vec4(aerial(colour*cloudShade(p),distanceToEye,p.y),coverage);
      }`
  })
  // The water reflection and phone frame are single-sample, so use
  // a firm cutout there. Desktop MSAA can preserve fine leaf margins.
  material.onBeforeRender=renderer=>{
    leafSamples.value=renderer.getRenderTarget()?.samples>1?1:0
  }
  return material
}

function grove(world,material,broad,n,level){
  const geometry=sapling(broad,level)
  const data=new T.InstancedInterleavedBuffer(new Float32Array(8*n),8)
  data.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('base',new T.InterleavedBufferAttribute(data,4,0))
  geometry.setAttribute('habit',new T.InterleavedBufferAttribute(data,4,4))
  const mesh=new T.Mesh(geometry,material)
  mesh.name=(broad?'Old oaks and orchard blossom':'Silver and mountain spruce')+' · '+level
  // One frustum test per tree, before it goes into a draw batch.
  mesh.frustumCulled=false
  geometry.instanceCount=0
  world.add(mesh)
  return {data,mesh}
}

// A single instanced draw for the petal fall. The mesh is folded through
// the middle and rolls about two axes. Its apparent size follows perspective.
function blossom(world,shared,capacity){
  const rng=seed(8976),g=new T.InstancedBufferGeometry(),positions=[],start=[],flights=[],idx=[]
  const shape=[[0,0,-1],[-.59,.18,-.11],[-.46,.25,.72],[0,.13,1],[.46,.25,.72],[.59,.18,-.11],[0,0,.05]]
  for(let i=0;i<49;i++){
    const turn=rng()*tau,r=.12+.29*rng()
    const x=r*cos(turn),z=r*sin(turn),y=.632+.264*rng()-.32*r
    const offset=rng(),spin=rng()*tau,rate=.062+.076*rng(),size=.051+.076*rng()
    for(const [u,v,w] of shape){
      positions.push(u,v,w)
      start.push(x,y,z,offset)
      flights.push(spin,rate,size)
    }
    const k=i*shape.length
    for(let j=0;j<6;j++)idx.push(k+6,k+j,k+(j+1)%6)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('start',new T.Float32BufferAttribute(start,4))
  g.setAttribute('flight',new T.Float32BufferAttribute(flights,3))
  g.setIndex(idx)
  const attributes=new T.InstancedInterleavedBuffer(new Float32Array(5*capacity),5).setUsage(T.DynamicDrawUsage)
  g.setAttribute('source',new T.InterleavedBufferAttribute(attributes,4,0))
  g.setAttribute('variety',new T.InterleavedBufferAttribute(attributes,1,4))
  const mat=new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    vertexShader:breeze+`
      attribute vec4 start,source;
      attribute vec3 flight;
      attribute float variety;
      varying vec3 centre,pink;
      varying float farDist;
      mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      void main(){
        float seed=dot(source.xz,vec2(.155,.297));
        float age=fract(time*flight.y+start.w+seed);
        float spin=flight.x+seed+time*(2.4+flight.y*11.);
        float fall=age*age*(1.5-.5*age);
        centre=source.xyz+start.xyz*source.w;
        centre.y-=fall*(start.y-.052)*source.w;
        centre.xz+=age*airflow*(source.w*.35+2.1)+vec2(cos(spin*.34),sin(spin*.28))*1.38;
        centre.xz+=airflow*crest(centre.xz)*1.82;
        centre.y+=sin(spin*1.26)*.19;
        vec4 p=modelMatrix*vec4(centre,1.);
        farDist=length(p.xyz-cameraPosition);
        float scale=flight.z*smoothstep(0.,.09,age)*(1.-smoothstep(.82,1.,age));
        scale*=smoothstep(3.,9.,farDist)*(1.-smoothstep(99.,172.,farDist));
        vec3 q=position*scale*min(1.4,source.w*.056);
        q.xy=turn(spin*.7)*q.xy;
        q.yz=turn(spin)*q.yz;
        q.xz=turn(flight.x)*q.xz;
        pink=mix(vec3(1.37,.538,.681),vec3(1.33,1.13,.927),variety);
        pink*=.936+.321*cos(spin)+position.z*.19;
        gl_Position=projectionMatrix*viewMatrix*(p+vec4(q,0.));
      }`,
    fragmentShader:air+`
      varying vec3 centre,pink;
      varying float farDist;
      void main(){gl_FragColor=vec4(aerial(pink*cloudShade(centre),farDist,centre.y),1.);}
    `
  })
  const mesh=new T.Mesh(g,mat)
  mesh.name='Cherry blossom in the breeze'
  mesh.frustumCulled=false
  world.add(mesh)
  let count=0
  return {
    add(item,h){
      g.attributes.source.setXYZW(count,item[0],item[1],item[2],h)
      attributes.array[5*count+4]=item[6]-4
      count++
    },
    flush(){
      mesh.visible=count>0
      g.instanceCount=count
      attributes.clearUpdateRanges()
      if(count){attributes.addUpdateRange(0,count*5);attributes.needsUpdate=true}
      count=0
    }
  }
}

export function forest(world,shared,rng){
  const trees=[[],[]],groups=[],specimens=[]
  const clip=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere()
  const mirrorEye=new T.Vector3()
  const lastEye=new T.Vector3(Infinity,0,0)
  let petals,history
  function tree(x,y,z,h,kind,habit,rooted=true){
    const broad=kind>=4
    if(habit){
      const [u,v,tone]=habit
      specimens.push({x,z,radius:h*.48})
      trees[+broad].push([x,y,z,h,u,v,kind,tone])
      return
    }
    const a=rng()*tau,w=(.76+rng()*.39)*(kind===4?1.21:kind===7?.69:1)
    const tone=.74+.53*rng()
    // Use the meadow tree line on isolated rock spurs as well.
    if(y>192||!rooted)return
    // Keep open ground around hand-planted specimens without changing
    // the seed sequence of the surrounding forest.
    for(const p of specimens)if((p.x-x)**2+(p.z-z)**2<p.radius**2)return
    trees[+broad].push([x,y,z,h,w*cos(a),w*sin(a),kind,tone])
  }
  return {tree,finish(){
    history=trees.map(items=>new Uint8Array(items.length))
    if(shared.rootContact)shared.rootContact.value=rootMap(trees)
    const uniforms={...shared,leaves:{value:sprigAtlas()}}
    const material=canopy(uniforms,true),remote=canopy(uniforms,false),close=canopy(uniforms,true,true)
    petals=blossom(world,shared,trees[1].length)
    for(const [broad,items] of trees.entries())
      groups.push([0,1,2,3].map(i=>{
        const shader=!i?remote:broad&&i===3?close:material
        return grove(world,shader,broad,items.length,i)
      }))
    shared.setupGrove?.(trees,groups,material)
  },cull(eye,mirror,camera){
    if(camera){
      camera.updateWorldMatrix(true,false)
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(world.matrixWorld)
      frustum.setFromProjectionMatrix(clip)
      if(mirror)eye=world.worldToLocal(camera.getWorldPosition(mirrorEye))
    }
    // Allow a few percent of motion across each threshold before switching
    // back. Camera cuts start afresh and the mirror never alters this state.
    const steady=!mirror&&lastEye.distanceToSquared(eye)<25
    if(!mirror)lastEye.copy(eye)
    const bladeRange=camera&&shared.viewHeight?.value?
      .06*shared.viewHeight.value*camera.projectionMatrix.elements[5]/1.4:Infinity
    // A tall tree can fill the view while the nearest branch is still
    // too far away for individual blades. Limit ordinary trees to the
    // distance where a 12 cm leaf spans about three pixels.
    const closeRange=Number.isFinite(bladeRange)?T.MathUtils.clamp(bladeRange*1.4/3,23,32):Infinity
    for(const [broad,items] of trees.entries()){
      const levels=groups[broad]
      const counts=[0,0,0,0]
      let showBlades=false
      for(let j=0;j<items.length;j++){
        const item=items[j]
        const h=item[3]
        sphere.center.set(item[0],item[1]+h*.44,item[2])
        sphere.radius=h*(broad?1.02:.69)
        if(camera&&!frustum.intersectsSphere(sphere))continue
        const rangeSq=sphere.center.distanceToSquared(eye),d=rangeSq/(h*h)
        const ancient=broad&&item[1]>135&&item[0]>92&&item[0]<280&&item[2]<-92&&item[2]>-200
        const old=steady?history[broad][j]:0
        const nearby=!broad||rangeSq<(closeRange+.71*h+(!old?0:old>3?2:-2))**2
        // Keep the middle tiers out to 12 and 30 tree heights, with a
        // hysteresis band for moving cameras. Reflections stay inexpensive.
        const level=mirror?(d<90?1:0):ancient&&h>=25?3:
          nearby&&d<(!old?12:old>3?13.2:10.8)?3:
          d<(!old?144:old>2?158.4:129.6)?2:
          d<(!old?900:old>1?990:810)||ancient?1:0
        if(!mirror)history[broad][j]=level+1
        if(broad&&level===3&&rangeSq<(bladeRange+1.4*h)**2)showBlades=true
        const array=levels[level].data.array,i=8*counts[level]++
        array.set(item,i)
        if(!mirror&&broad&&item[6]<6&&h>11&&d*h*h<(181+h)**2)petals.add(item,h)
      }
      for(let i=0;i<4;i++){
        const {data,mesh}=levels[i],n=counts[i]
        mesh.visible=n>0
        mesh.geometry.instanceCount=n
        if(!n)continue
        if(broad&&i===3){
          const g=mesh.geometry
          g.setDrawRange(0,showBlades?g.index.count:g.userData.crownIndices)
        }
        data.clearUpdateRanges()
        data.addUpdateRange(0,n*8)
        data.needsUpdate=true
      }
    }
    petals.flush()
  }}
}
