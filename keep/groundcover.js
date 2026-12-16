import * as T from 'three'
import {air} from './shore.js'
import {breeze} from './copsecards.js'
import {seed,tau} from './studio.js'
import {meadowLight,meadowMotion} from './meadow-light.js'
import {landmarks} from './circuit.js'
import {footpaths} from './doorsteps.js'

// One reusable square of individually tapered ribbons. Keep the same roots,
// lean and width at every resolution. Far blades are a scattered subset.
export function ribbons(tier,mobile,straight=false){
  const random=seed(91849),p=[],traits=[],lean=[],index=[]
  const count=mobile?14:18
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
    const x=(i+random())/count,z=(j+random())/count
    const a=tau*random(),spread=.065+.37*random()
    const h=.63+.57*random(),w=(.025+.026*random())*(mobile?1.13:1)
    const tint=random(),spin=(random()-.5)*1.68
    const survivor=(j%4===0&&i%4===0)?2:(j%2===0&&i%2===0)?1:0
    if(tier>=2&&survivor<tier-1)continue
    const n=p.length/3
    function vertex(t,side){
      p.push(x,t,z)
      traits.push(h,w*side,tint,survivor)
      lean.push(Math.cos(a),Math.sin(a),spread,spin)
    }
    const segments=straight?1:tier===0?4:tier===1?2:1
    for(let k=0;k<segments;k++){
      vertex(k/segments,-1);vertex(k/segments,1)
      const v=n+k*2
      index.push(v,v+1,v+2)
      if(k+1<segments)index.push(v+2,v+1,v+3)
    }
    vertex(1,0)
  }
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('traits',new T.Float32BufferAttribute(traits,4))
  g.setAttribute('lean',new T.Float32BufferAttribute(lean,4))
  return g
}

// Distances are measured at the root. Each coarser mesh reuses a subset
// of these roots. Wait a tile radius after a fade before dropping them.
const denseEnd=54,fringeEnd=102,reach=224
const vertex=breeze+meadowMotion+footpaths+`
  attribute vec4 tile,heights,roadway,coast,traits,lean;
  uniform mat4 lightMatrix;
  varying vec3 grass,source,sunCoord;
  void main(){
    vec2 uv=fract(position.xz+tile.zw);
    // Interpolate along the same diagonal as the terrain mesh.
    float k=max(0.,uv.x+uv.y-1.);
    vec4 weights=vec4(1.-uv.x-uv.y+k,uv.x-k,uv.y-k,k);
    source=vec3(tile.x+2.*uv.x,dot(heights,weights),tile.y+2.*uv.y);
    vec3 view=lakeEye-source;
    float d=length(view);
    vec3 eye=view/max(.001,d);
    float fade=1.-smoothstep(36.,${denseEnd}.,d);
    float presence=traits.w<.5?fade:traits.w<1.5?1.-smoothstep(67.,${fringeEnd}.,d):1.-smoothstep(141.,${reach}.,d);
    vec2 p=source.xz+source.y*vec2(.62,-.44);
    vec2 f=texture2D(grain,p*.031).rg;
    float g=texture2D(grain,p*.24).r;
    float wear=max(trackWear(dot(roadway,weights),f.r,g),laneWear(source.xz,f.r,g));
    vec2 slope=.5*mix(heights.yz-heights.xx,heights.ww-heights.zy,step(1.,uv.x+uv.y));
    float grade=inversesqrt(1.+dot(slope,slope))+.24*(f.r-.5)+.18*(g-.5);
    float lawn=smoothstep(.63,.89,grade)*(1.-shoreline(dot(coast,weights),f.r));
    lawn*=1.-smoothstep(57.,81.,dot(roadway,weights));
    float size=presence*lawn*(1.-smoothstep(.36,.99,wear));
    float age=smoothstep(.23,.84,.74*f.r+.26*f.g);
    float h=traits.x*(.27+.33*age)*size;
    float t=position.y;
    float wave=windRow(source.xz,weather.w);
    float ripple=sin(4.7*time-dot(source.xz,vec2(1.67,.78))+traits.z*1.43);
    float gust=wind*(.16+1.08*wave+.21*ripple)+.28*crest(source.xz);
    vec2 curl=lean.xy*lean.z+airflow*(.13+.65*gust);
    curl*=inversesqrt(1.+dot(curl,curl));
    // Bend the midrib without stretching the tip. Straighten at distance
    // so the middle joint meets the single triangle before we drop it.
    float straight=smoothstep(24.,32.,d);
    float bend=mix(t*t,t,straight);
    vec3 stem=vec3(curl.x*bend,t-.51*dot(curl,curl)*bend,curl.y*bend)*h;
    vec3 load=pressure(source);
    flatten(stem,load);
    vec2 across=vec2(-lean.y,lean.x)+lean.xy*(t-.34)*lean.w;
    // A small view-facing bias keeps even edge-on leaves legible.
    vec2 right=vec2(eye.z,-eye.x);
    across=normalize(across);
    across+=right*sign(dot(across,right))*.34;
    float taper=mix(1.-t*t,1.-t,straight);
    vec2 offset=across*traits.y*taper*size*(1.+.43*straight+.55*smoothstep(48.,90.,d)+.63*smoothstep(95.,183.,d));
    vec3 point=source+stem+vec3(offset.x,dot(slope,offset)-.024+.017*load.z,offset.y);
    vec3 n=normalize(vec3(lean.x-.64*curl.x,.28+t,lean.y-.64*curl.y));
    float incidence=abs(dot(n,sunDir));
    float reverse=max(0.,-dot(eye,sunDir));
    float through=reverse*reverse*daylight;
    float sheen=max(0.,dot(reflect(-sunDir,n),eye));
    sheen*=sheen;sheen*=sheen;
    float ripe=clamp(.59*age+.52*traits.z-.11*f.g+.29*wear,0.,1.);
    vec3 bottom=mix(vec3(.016,.070,.034),vec3(.107,.135,.026),ripe);
    vec3 tip=mix(vec3(.076,.339,.074),vec3(.47,.56,.108),ripe);
    tip+=vec3(.196,.202,.059)*wave*wind;
    grass=mix(bottom,tip,t*(1.48-.48*t))*(.68+.47*incidence);
    grass+=t*t*(vec3(.82,.61,.119)*through*(.36+.98*twilight)
               +vec3(.184,.204,.074)*sheen*sheen*daylight);
    grass*=1.-.31*load.z;
    vec4 pos=modelMatrix*vec4(point,1.);
    sunCoord=(lightMatrix*pos).xyz;
    gl_Position=projectionMatrix*viewMatrix*pos;
  }
`

// Cache only plantable survey indices. Reject a whole 24 m square before
// reading individual heights or filling the dynamic instance buffers.
function meadowBlocks(ground){
  const width=ground.userData.gridWidth,mid=(width-1)/2
  const {position,survey}=ground.attributes
  const fall=landmarks.waterfallBase,blocks=[],span=12
  const edge=Math.min(256,mid)
  for(let z0=-edge;z0<edge;z0+=span)for(let x0=-edge;x0<edge;x0+=span){
    const cells=[]
    let floor=Infinity,roof=-Infinity
    for(let j=z0;j<Math.min(z0+span,edge);j++)for(let i=x0;i<Math.min(x0+span,edge);i++){
      const a=i+mid+(j+mid)*width
      const s=survey.getZ(a),d=survey.getX(a)
      if(d>84||d<1.7||s>289&&s<422||survey.getY(a)<-2)continue
      const x=2*i+1,z=2*j+1
      if(z>fall.z-14&&z<fall.z+34&&Math.abs(x-fall.x)<38)continue
      const h=position.getY(a),u=position.getY(a+1),v=position.getY(a+width),w=position.getY(a+width+1)
      const lo=Math.min(h,u,v,w),hi=Math.max(h,u,v,w)
      if(hi<.28||lo>145||hi-lo>3.3)continue
      floor=Math.min(floor,lo)
      roof=Math.max(roof,hi)
      cells.push(a,(lo+hi)*.5,2.2+.5*(hi-lo))
    }
    if(!cells.length)continue
    const center=new T.Vector3(2*x0+span,(floor+roof)*.5,2*z0+span)
    const cover=new T.Sphere(center,Math.hypot(span,span,(roof-floor)*.5)+2.2)
    blocks.push({cover,cells:Float32Array.from(cells)})
  }
  return blocks
}

const attrs=[['tile',4],['heights',4],['roadway',4],['coast',4]]
export function groundcover(world,ground,uniforms,mobile,batch){
  const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:vertex,fragmentShader:air+meadowLight})
  const width=ground.userData.gridWidth
  const {position,survey}=ground.attributes
  const patch=new T.Sphere(),blocks=meadowBlocks(ground),range=reach+3
  const capacity=blocks.reduce((sum,b)=>sum+b.cells.length/3,0)
  const tiers=[
    ['Meadow blades',0,16],
    ['Meadow swath',1,35],
    ['Straight grasses',1,denseEnd+3],
    ['Meadow fringe',2,fringeEnd+3],
    ['Distant stems',3,range]
  ].map(([name,level,radius],i)=>{
    const size=Math.min(capacity,(radius+2)**2)
    const mesh=batch(ribbons(level,mobile,i>=2),16*size,attrs,material,name)
    const buffer=mesh.geometry.attributes.tile.data
    buffer.setUsage(T.DynamicDrawUsage)
    world.add(mesh)
    return {mesh,buffer,used:0,radiusSq:radius*radius}
  })
  return (eye,mirror,frustum)=>{
    if(!mirror)for(const {cover,cells} of blocks){
      if(eye.distanceToSquared(cover.center)>(range+cover.radius)**2||frustum&&!frustum.intersectsSphere(cover))continue
      for(let n=0;n<cells.length;n+=3){
        const a=cells[n],b=a+1,c=a+width,e=c+1
        const x=position.getX(a),z=position.getZ(a)
        patch.center.set(x+1,cells[n+1],z+1)
        const dist=patch.center.distanceToSquared(eye)
        if(dist>=range*range)continue
        patch.radius=cells[n+2]
        if(frustum&&!frustum.intersectsSphere(patch))continue
        let i=0
        while(dist>=tiers[i].radiusSq)i++
        const tier=tiers[i]
        const arr=tier.buffer.array,k=tier.used
        // Two independent coprime offsets break up repeats across borders.
        arr[k]=x;arr[k+1]=z;arr[k+2]=(a*271%997)/997;arr[k+3]=(a*541%983)/983
        arr[k+4]=position.getY(a);arr[k+5]=position.getY(b);arr[k+6]=position.getY(c);arr[k+7]=position.getY(e)
        arr[k+8]=survey.getX(a);arr[k+9]=survey.getX(b);arr[k+10]=survey.getX(c);arr[k+11]=survey.getX(e)
        arr[k+12]=survey.getY(a);arr[k+13]=survey.getY(b);arr[k+14]=survey.getY(c);arr[k+15]=survey.getY(e)
        tier.used+=16
      }
    }
    for(const tier of tiers){
      const {mesh,buffer,used}=tier
      mesh.visible=used>0
      mesh.geometry.instanceCount=used/16
      if(used){
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0,used)
        buffer.needsUpdate=true
      }
      tier.used=0
    }
  }
}
