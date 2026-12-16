import * as T from 'three'
import {air} from './shore.js'
import {seed,tau,sin,cos} from './studio.js'

// One static mesh per clearing. The same stripped oak bark runs along the
// bent wood and its roots. The fractures get separate end-grain coordinates.
export function windfall(world,shared,ground,fern){
  const random=seed(4368),patches=[]
  const material=new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    vertexShader:`
      attribute float contact;
      varying vec3 p,N;
      varying vec2 tex;
      varying float depth,foot;
      void main(){
        p=position;
        N=normal;
        tex=uv;
        foot=contact;
        vec4 site=modelMatrix*vec4(position,1.);
        depth=distance(cameraPosition,site.xyz);
        gl_Position=projectionMatrix*viewMatrix*site;
      }`,
    fragmentShader:air+`
      uniform sampler2D barkOak;
      varying vec3 p,N;
      varying vec2 tex;
      varying float depth,foot;
      void main(){
        vec3 n=normalize(N);
        vec2 fleck=texture2D(grain,p.xz*1.12+p.y*vec2(.63,-.77)).rg;
        vec3 pigment=texture2D(barkOak,tex).rgb*vec3(1.17,.99,.79);
        float moss=smoothstep(.43,.86,.48*n.y+.64*fleck.g+.31*fleck.r);
        pigment=mix(pigment,vec3(.127,.19,.036)*(.49+fleck.r),moss);
        if(tex.x<0.){
          float r=length(tex+vec2(2.,0.))+.064*fleck.r;
          float rings=sin(79.*r)*max(0.,1.-19.*fwidth(r));
          pigment=mix(vec3(.35,.159,.056),vec3(.63,.412,.186),smoothstep(.49,.93,r));
          pigment*=.63+.39*fleck.g+.16*rings;
        }
        float direct=max(0.,dot(n,sunDir))*sunPath(p+.09*n);
        vec3 light=localFill(p,n)*1.38+vec3(1.38,1.18,.84)*direct;
        vec3 c=pigment*light*foot*treeLight(p)*cloudShade(p);
        gl_FragColor=vec4(aerial(c,depth,p.y),1.);
      }`
  })
  const pt=(x,y,z)=>new T.Vector3(x,y,z)
  function clearing(name,build){
    const xyz=[],uv=[],contact=[],idx=[]
    function vertex(p,u,v){
      xyz.push(p.x,p.y,p.z)
      uv.push(u,v)
      contact.push(.33+.67*T.MathUtils.smoothstep(p.y-ground(p.x,p.z),-.08,.42))
    }
    function branch(path,width,n,split=false){
      const last=path.length-1,phase=tau*random()
      let run=0,across=pt(0,1,0),previous
      for(let j=0;j<=last;j++){
        const p=path[j],prev=path[Math.max(0,j-1)]
        const axis=path[Math.min(last,j+1)].clone().sub(prev).normalize()
        if(Math.abs(axis.dot(across))>.99)across=pt(1,0,0)
        const side=axis.clone().cross(across).normalize()
        across=side.clone().cross(axis)
        run+=p.distanceTo(prev)
        const section=[],start=contact.length
        const broken=split&&(!j||j===last)
        for(let i=0;i<=n;i++){
          const angle=tau*i/n
          const r=width[j]*(1+.071*cos(5*angle+phase+j*.27)+.039*sin(angle*3+j*.49))
          const q=p.clone().addScaledVector(across,r*cos(angle)).addScaledVector(side,r*sin(angle))
          if(broken){
            if(i===n)q.copy(section[0])
            else q.addScaledVector(axis,r*(random()**3-.27)*(j?1:-1))
            section.push(q)
          }
          const k=contact.length
          vertex(q,i/n*Math.max(1,Math.round(tau*width[0])),run)
          if(j&&i)idx.push(previous+i-1,previous+i,k-1,k-1,previous+i,k)
        }
        previous=start
        if(broken){
          // A duplicate rim keeps the normals sharp where the wood split.
          const center=contact.length
          vertex(p,-2,0)
          for(let i=0;i<=n;i++){
            const a=tau*i/n,k=contact.length
            vertex(section[i],-2+cos(a),sin(a))
            if(i)idx.push(center,j?k-1:k,j?k:k-1)
          }
        }
      }
    }
    function log(x,z,a,length,r){
      const at=(u,v,h)=>{
        const px=x+u*cos(a)-v*sin(a),pz=z+u*sin(a)+v*cos(a)
        return pt(px,ground(px,pz)+h,pz)
      }
      const path=[],radii=[]
      for(let i=0;i<8;i++){
        const t=i/7,w=r*(1-.37*t)
        path.push(at(length*t,.28*r*sin(7*t),w*(.64+.21*sin(5*t))))
        radii.push(w)
      }
      branch(path,radii,16,true)
      for(const i of [1,3,5,6]){
        const p=path[i],w=radii[i],s=i%3===0?-1:1
        const elbow=at(length*i/7+.61*w,s*1.18*w,w*1.69)
        const tip=at(length*i/7+1.26*w,s*2.4*w,w*(i===5?3.2:1.81))
        branch([p,elbow,tip],[w*.45,w*.32,w*.18],7,true)
        const tuft=at(length*i/7,-s*1.21*w,0)
        fern(tuft.x,tuft.y,tuft.z,1.1+1.58*random())
      }
    }
    function buttress(x,z,r){
      for(let i=0;i<6;i++){
        const a=tau*i/6+random()*.51,span=r*(3.1+1.91*random())
        const path=[]
        for(const [u,v,h] of [[.08,0,1.31],[.28,.07,.42],[.52,-.05,.18],[.81,.08,.035],[1,.13,-.27]]){
          const px=x+span*u*cos(a+v),pz=z+span*u*sin(a+v)
          path.push(pt(px,ground(px,pz)+r*h,pz))
        }
        branch(path,[.53*r,.42*r,.28*r,.12*r,.04*r],8)
        if(i%2)fern(path[3].x,ground(path[3].x,path[3].z),path[3].z,1.7+random())
      }
    }
    build(log,buttress)
    const g=new T.BufferGeometry()
    g.setIndex(idx)
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('contact',new T.Float32BufferAttribute(contact,1))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.name=name
    patches.push(mesh)
    world.add(mesh)
  }
  clearing('Glade windfall',(log,roots)=>{
    roots(-21.11,371.61,1.09)
    log(-41.3,357.1,.97,4.85,.52)
  })
  return {clearing,cull(eye,mirror){
    for(const mesh of patches)mesh.visible=!mirror&&mesh.geometry.boundingSphere.distanceToPoint(eye)<155
  }}
}
