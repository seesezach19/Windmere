import * as T from 'three'
import {air} from './shore.js'
import {ease} from './circuit.js'

const {sin,cos,atan2}=Math
const shoulder=new T.Vector3(.43,1.105,0),poll=new T.Vector3(.725,0,0)
const cream=0xffe9c0,umber=0x69392c,hoof=0x322629,coal=0x211721

// Cross sections follow each bone. The first radius lies in the sagittal
// plane, the second runs across the back. The poll is local to the neck.
function coat(age){
  const stag=age==='stag',young=age==='fawn'
  const russet=stag?0xb16137:young?0xd97638:0xcd773f
  const shade=stag?0x7b3c27:0xa5542d
  const xyz=[],rgb=[],bones=[],index=[]
  const paint=new T.Color(),tangent=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
  let bone=0
  function loft(rings,colour,n=10){
    const line=rings.map(r=>new T.Vector3(...r))
    rings.forEach(([x,y,z,h,w=h,tint],i)=>{
      tangent.subVectors(line[i+1]||line[i],line[i-1]||line[i]).normalize()
      u.set(-tangent.y,tangent.x,0).normalize()
      v.crossVectors(tangent,u)
      const k=bones.length
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n,c=cos(a),s=sin(a)
        xyz.push(x+h*c*u.x+w*s*v.x,y+h*c*u.y+w*s*v.y,z+h*c*u.z+w*s*v.z)
        paint.setHex(tint??(typeof colour==='function'?colour(c,s,i):colour))
        rgb.push(paint.r,paint.g,paint.b)
        bones.push(bone)
        if(i){
          const p=k+j,q=k+(j+1)%n
          index.push(p-n,q-n,p,p,q-n,q)
        }
      }
      if(i===0||i===rings.length-1)for(let j=2;j<n;j++){
        if(i)index.push(k,k+j-1,k+j)
        else index.push(k,k+j,k+j-1)
      }
    })
  }
  function oval(x,y,z,rx,ry,rz,tint){
    loft([-.99,-.69,0,.69,.99].map(t=>{
      const r=Math.sqrt(1-t*t)
      return [x+t*rx,y,z,r*ry,r*rz]
    }),tint,8)
  }
  // High haunch, tucked flank, deeper rib cage and rounded brisket.
  loft([[-.79,1.072,0,.063,.092],[-.733,1.076,0,.196,.186],[-.61,1.08,0,.28,.243],
    [-.46,1.069,0,.305,.26],[-.235,1.059,0,.276,.229],[-.062,1.037,0,.28,.238],
    [.192,1.018,0,.325,.253],[.391,1.04,0,.34,.248],[.521,1.037,0,.293,.215],
    [.634,1.043,0,.201,.156],[.673,1.067,0,.087,.085]],
  (c,s,i)=>i<2&&c<.56?cream:c<-.78?0xffd89a:c<-.49?0xea9a58:c>.94?shade:russet,16)
  for(const side of [-1,1]){
    const d=side*(young?-.066:.076),l=.148*side
    for(const hind of [true,false]){
      const foot=(hind?-.52:.418)+d*(hind?-1:1)
      // Stifle and hock break in opposite directions. Offset the near
      // pair in the stance and keep each pair of toes on the ground.
      const thigh=hind?[[-.494,1.26,l*.61,.111,.12],[-.532,1.052,l*.61,.228,.181],
        [-.48,.839,l*.78,.192,.141],[-.405,.692,l,.106,.085],
        [foot-.067,.487,l,.055,.048],[foot-.092,.431,l,.054,.044]]:
        [[.36,1.224,l*.62,.112,.099],[.41,1.002,l*.69,.17,.151],
          [.345,.802,l,.112,.089],[.366,.641,l,.069,.058],
          [foot-.014,.448,l,.041,.042],[foot,.396,l,.048,.043]]
      loft([...thigh,[foot-.018,.214,l,.031],[foot-.021,.147,l,.039],
        [foot+.005,.072,l,.031,.033,umber]],(c,s,i)=>i>3?shade:s*side<-.51?0xe79859:russet)
      for(const toe of [-1,1])loft([[foot,.097,l+.018*toe,.028,.019],
        [foot+.013,.051,l+.02*toe,.051,.024],[foot+.039,-.016,l+.021*toe,.047,.023]],hoof,6)
    }
  }
  bone=1
  loft([[-.102,0,0,.18,.18],[.021,0,0,.24,.194],[.152,0,0,.215,.172],
    [.322,0,0,.178,.137],[.536,0,0,.131,.109],[.695,0,0,.108,.102],[.767,0,0,.073,.07]],
    (c,s,i)=>c<-.6&&i>3?cream:c>.83?umber:stag?0x87412c:russet,12)
  bone=2
  // The muzzle narrows above a pale jaw. Both ears have a dark rim.
  loft([[-.093,.027,0,.047,.054],[-.041,.016,0,.132,.113],[.034,.01,0,.158,.138],
    [.119,.006,0,.141,.121],[.171,-.018,0,.115,.095],[.26,-.05,0,.095,.071],
    [.345,-.067,0,.077,.072],[.398,-.074,0,.05,.059]],
    (c,s,i)=>c<-.57?cream:i>4&&c<.32?0xffcf91:c>.88?shade:russet,12)
  oval(.393,-.06,0,.038,.039,.067,coal)
  for(const side of [-1,1]){
    bone=2
    oval(.098,.06,.119*side,.061,.044,.018,0xf5bc77)
    oval(.126,.029,.116*side,.053,.04,.022,umber)
    bone=3
    oval(.12,.039,.131*side,.036,.032,.02,0x201322)
    oval(.133,.048,.15*side,.009,.01,.005,0xfff9e2)
    bone=4
    loft([[-.018,.091,.068*side,.021,.027],[-.058,.134,.14*side,.053,.062],
      [-.099,.18,.222*side,.051,.076],[-.127,.227,.272*side,.031,.046],
      [-.149,.278,.307*side,.004,.006]],c=>c<-.54?0xe5a182:c<-.27?cream:c<.14?umber:shade,10)
    if(!stag)continue
    bone=2
    const branch=points=>loft(points.map(([x,y,z,r])=>[x,y,z*side,r]),(c,s,i)=>
      i===points.length-1?cream:i>=points.length-2?0xf4c38a:c>.2?0x906046:0x64382a,7)
    branch([[.05,.098,.074,.047],[.046,.205,.102,.04],[-.043,.324,.172,.033],
      [-.193,.442,.239,.029],[-.277,.562,.289,.024],[-.302,.658,.287,.019],
      [-.276,.78,.247,.011],[-.241,.834,.225,.002]])
    branch([[.041,.198,.097,.029],[.172,.306,.114,.02],[.237,.405,.111,.002]])
    branch([[-.076,.342,.18,.026],[-.11,.465,.206,.019],[-.072,.606,.185,.012],[.009,.699,.161,.002]])
    branch([[-.265,.549,.28,.02],[-.416,.646,.312,.015],[-.47,.731,.313,.002]])
  }
  bone=5
  loft([[-.671,1.235,0,.047,.055],[-.784,1.192,0,.065,.093],
    [-.846,1.084,0,.052,.077],[-.857,.966,0,.008,.013]],c=>c<-.49?shade:cream)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('bone',new T.Float32BufferAttribute(bones,1))
  g.setIndex(index)
  g.computeVertexNormals()
  g.boundingSphere=new T.Sphere(new T.Vector3(.26,1.31,0),1.94)
  return g
}

const vertexShader=`
  uniform mat3 neck,head;
  uniform vec3 shoulder,poll;
  uniform vec4 gesture;
  attribute float bone;
  varying vec3 pigment,point,N,hide;
  varying float dst;
  void main(){
    vec3 p=position,n=normal;
    hide=bone==0.?p:vec3(0.);
    if(bone==5.){
      p.y+=gesture.x*max(0.,-.67-p.x);
    }else if(bone>0.){
      if(bone==1.){
        p=shoulder+neck*p;
        n=neck*n;
      }else{
        if(bone==3.)p.z*=gesture.y;
        if(bone==4.){
          float a=gesture.z*sign(p.z);
          mat2 flick=mat2(cos(a),sin(a),-sin(a),cos(a));
          vec2 pivot=vec2(.091,.068*sign(p.z));
          p.yz=pivot+flick*(p.yz-pivot);
          n.yz=flick*n.yz;
        }
        p=shoulder+neck*poll+head*p;
        n=head*n;
      }
    }else p.z*=1.+gesture.w*smoothstep(.68,.99,p.y);
    pigment=color;
    point=vec3(modelMatrix*vec4(p,1.));
    N=mat3(modelMatrix)*n;
    vec4 mv=viewMatrix*vec4(point,1.);
    dst=length(mv.xyz);
    gl_Position=projectionMatrix*mv;
  }`

// Keep lighting in survey coordinates even when the road rotates.
const fragmentShader=air+`
  uniform float young;
  uniform mat4 lake;
  varying vec3 pigment,point,N,hide;
  varying float dst;
  void main(){
    vec3 site=(lake*vec4(point,1.)).xyz;
    vec3 n=normalize(mat3(lake)*N);
    vec3 paint=pigment;
    if(young>.5&&abs(hide.z)>.106&&hide.y>.93&&hide.x<.35){
      vec2 uv=hide.xy*vec2(6.9,10.);
      uv.x+=.5*floor(uv.y);
      float d=length((fract(uv)-.5)*vec2(1.3,1.));
      paint=mix(paint,vec3(1.,.86,.6),.89*(1.-smoothstep(.13,.31,d)));
    }
    float sun=sunPath(site+vec3(0.,.7,0.))*cloudShade(site)*treeLight(site);
    vec3 eye=normalize(mat3(lake)*(cameraPosition-point));
    float rim=pow(max(0.,1.-max(0.,dot(n,eye))),3.);
    vec3 col=paint*(.57+.16*n.y+1.19*sun*max(0.,dot(n,sunDir)));
    col+=sun*rim*vec3(.26,.16,.073)*max(0.,n.y+.26);
    gl_FragColor=vec4(aerial(col,dst,site.y),1.);
  }`

export function harts(world,land,shared,herds,mobile){
  const models={},animals=[],lake={value:new T.Matrix4()}
  const up=new T.Vector3(),axis=new T.Vector3(),side=new T.Vector3(),basis=new T.Matrix4()
  for(const [x,z,yaw,age,size] of herds){
    const neck=new T.Matrix3(),head=new T.Matrix3(),gesture=new T.Vector4()
    const material=new T.ShaderMaterial({vertexShader,fragmentShader,vertexColors:true,
      uniforms:{...shared,lake,young:{value:+(age==='fawn')},shoulder:{value:shoulder},
        poll:{value:poll},neck:{value:neck},head:{value:head},gesture:{value:gesture}}})
    const mesh=new T.Mesh(models[age]??=coat(age),material)
    mesh.name='Bellflower • '+age
    const y=land.sample(x,z).y
    mesh.position.set(x,y,z)
    mesh.scale.setScalar(size)
    up.set(land.sample(x-.5,z).y-land.sample(x+.5,z).y,1,
      land.sample(x,z-.5).y-land.sample(x,z+.5).y).normalize()
    axis.set(cos(yaw),0,-sin(yaw))
    side.crossVectors(axis,up).normalize()
    axis.crossVectors(up,side)
    mesh.quaternion.setFromRotationMatrix(basis.makeBasis(axis,up,side))
    world.add(mesh)
    animals.push({mesh,yaw,age,neck,head,gesture,offset:animals.length*2.39})
  }
  const rotation=new T.Euler(0,0,0,'YXZ')
  function turn(m,y,z){
    rotation.y=y
    rotation.z=z
    m.setFromMatrix4(basis.makeRotationFromEuler(rotation))
  }
  return (time,station,eye)=>{
    lake.value.copy(world.matrixWorld).invert()
    for(const {mesh,yaw,age,neck,head,gesture,offset} of animals){
      const p=mesh.position
      mesh.visible=p.distanceToSquared(eye)<(mobile?100:163)**2
      if(!mesh.visible)continue
      const x=station.x-p.x,z=station.z-p.z
      const start=age==='stag'?48:age==='doe'?42:35
      const watch=ease(start,start-6,Math.hypot(x,z))
      const target=atan2(-z,x)-yaw,t=time+offset
      const glance=Math.max(-1.22,Math.min(1.22,atan2(sin(target),cos(target))))
      const lift=Math.max(watch,.77*ease(.82,.98,sin(.363*t+offset)))
      const turnTo=watch*glance+(1-watch)*.24*sin(t*.77)
      turn(neck,turnTo*.34,-.847+lift*1.946+.036*sin(t*2.43))
      turn(head,turnTo+.097*sin(t*1.71),-1.14+1.067*lift+.056*sin(t*3.22))
      gesture.set(.97*ease(.86,1,sin(t*1.35)),1-.44*ease(.992,1,cos(t*1.74)),
        .38*ease(.71,1,sin(t*2.65))-.16*lift,.023*sin(t*2.17))
    }
  }
}
